import { expect, test, type Page } from '@playwright/test';
import { BRANCH_OF, ROUTES, type RoomFile, type RoomSpec, type RouteId } from '../src/contract/content';
import type { StepInput, StoryState, StoryStep } from '../src/contract/story';
import { buildGraph } from '../src/story/graph';
import { planRoute } from '../src/story/trace';
import { readContentFromDisk } from '../src/story/node-content';
import { specs } from './content';
import { noMissingKeys, open, pass, screen, shot, watchErrors } from './helpers';
import { KEY } from './keys';
import { KEYBOARD } from './manual';

/**
 * Chơi liền từ Chơi mới tới credits qua giao diện thật. Phòng đấu do bot chơi nhanh; thoại, lựa chọn, thao tác tay,
 * phòng khóa D1/D2 bằng cách mang vật, phần thưởng, tạm dừng, lưu và mở lại đều bấm bằng phím/chuột.
 * ROUTE=A1 để chạy một tuyến.
 */
const { db } = readContentFromDisk('.');
const graph = buildGraph(db);
const rooms = new Map(Object.entries(db.files).filter(([p]) => p.startsWith('content/rooms/')).flatMap(([, f]) => (f as RoomFile).rooms).map((r) => [r.id, r]));
const zones = Object.entries(db.files).filter(([p]) => p.startsWith('content/zones/')).flatMap(([, f]) => (f as { zones?: { id: string; nodes: { id: string; outcome?: string }[] }[] }).zones ?? []);
const SPEED = 24;
const MAX_LOSSES = 12;

const stepOf = (page: Page): Promise<StoryStep | null> => page.evaluate(() => window.__paradox.step());
const stateOf = (page: Page) => page.evaluate(() => window.__paradox.state()) as Promise<StoryState>;
const moved = (page: Page, node: string, timeout = 20_000) =>
  page.waitForFunction((n) => window.__paradox.step()?.nodeId !== n || !window.__paradox.screens().length, node, { timeout, polling: 'raf' });
/** Phòng khóa quyết định bằng cách mang vật tới đích: tự đi, nhấc, giữ nút bằng phím. */
const LOCK_ROOMS = new Set(['room.pro.cau_dao', 'room.a.hai_ban']);

async function carryByKeyboard(page: Page, room: RoomSpec, outcome: string, node: string): Promise<void> {
  const target = room.interacts?.find((i) => i.outcome === outcome) as NonNullable<RoomSpec['interacts']>[number];
  const look = () => page.evaluate((id) => {
    const s = window.__paradox.snapshot();
    const an = s?.entities.find((e) => e.kind === 'fighter' && !(e.flags & 128));
    const box = s?.entities.find((e) => e.kind === 'payload');
    const to = s?.interacts.find((i) => i.id === id);
    return { x: an ? an.x + an.w / 2 : 0, carrying: !!an && (an.flags & 32) !== 0, box: box ? box.x + box.w / 2 : 0, to: to?.x ?? 0 };
  }, target.id);
  const goTo = async (which: 'box' | 'to') => {
    const start = await look();
    const key = start[which] > start.x ? KEY.Right : KEY.Left;
    await page.keyboard.down(key);
    await expect.poll(async () => { const p = await look(); return key === KEY.Right ? p.x >= p[which] - 10 : p.x <= p[which] + 10; }, { intervals: [15], timeout: 30_000 }).toBe(true);
    await page.keyboard.up(key);
  };
  await expect(screen(page, 'battle')).toBeVisible();
  // Nhả phím trễ một khung là đi quá tầm nhấc: chưa cầm được thì đi lại chỗ vật rồi bấm tiếp, như người chơi.
  await expect(async () => {
    await goTo('box');
    await page.keyboard.press(KEY.Interact, { delay: 60 });
    await expect.poll(async () => (await look()).carrying, { timeout: 1500 }).toBe(true);
  }).toPass({ timeout: 20_000 });
  await goTo('to');
  // Nhả sớm thì chưa khóa gì cả.
  await page.keyboard.down(KEY.Interact);
  await page.waitForTimeout(400);
  await page.keyboard.up(KEY.Interact);
  await page.waitForTimeout(200);
  expect((await stepOf(page))?.nodeId).toBe(node);
  await page.keyboard.down(KEY.Interact);
  await moved(page, node, 15_000);
  await page.keyboard.up(KEY.Interact);
}

interface Tally { steps: number; lines: number; choices: number; hands: number; rooms: number; losses: number; lossRooms: string[] }

/** Ấn Tiếp tới khi hết chuỗi thoại liền nhau; trả số nút đã qua. */
async function talk(page: Page, node: string): Promise<void> {
  await page.keyboard.press('Enter');
  if ((await stepOf(page))?.nodeId === node) {
    await page.waitForFunction(() => document.querySelector('.talk.full') !== null, null, { timeout: 8000 });
    if ((await stepOf(page))?.nodeId === node) await page.keyboard.press('Enter');
  }
  await moved(page, node);
}

async function perform(page: Page, step: StoryStep, input: StepInput | undefined, tally: Tally): Promise<void> {
  const node = step.nodeId;
  switch (step.kind) {
    case 'line': case 'narrate':
      tally.lines++;
      return talk(page, node);
    case 'beat':
      await page.keyboard.down('Space');
      await moved(page, node);
      await page.keyboard.up('Space');
      return;
    case 'choice': {
      tally.choices++;
      if (input?.kind !== 'choose') throw new Error(`plan mismatch at ${node}`);
      await page.waitForTimeout(320);
      await page.locator(`.choice [data-id="${input.optionId}"]`).click();
      if (step.options.find((o) => o.id === input.optionId)?.previewKeys?.length) {
        await expect(page.locator('.choice li').first()).toBeVisible();
        expect((await stepOf(page))?.nodeId).toBe(node);
        await page.locator('.choice .pair .btn').last().click();
      }
      await moved(page, node);
      return;
    }
    case 'interact': {
      tally.hands++;
      if (input?.kind !== 'interactResult') throw new Error(`plan mismatch at ${node}`);
      const spec = specs.get(step.interactionId);
      if (!spec) throw new Error(`no spec ${step.interactionId}`);
      await page.waitForSelector(`[data-screen="interact-${spec.kind}"]`);
      const want = spec.targets?.findIndex((t) => (t.outcome ?? spec.outcome ?? t.id) === input.outcome) ?? -1;
      if (input.outcome === 'cancel') await page.locator('.manip-panel .quiet').click();
      else if (spec.kind === 'press' && want >= 0) await page.locator('.device-buttons .btn').nth(want).click();
      else if (spec.kind === 'place' && want >= 0) await page.locator('.slots .slot').nth(want).click();
      else await KEYBOARD[spec.kind](page);
      await moved(page, node);
      return;
    }
    case 'reward':
      await page.locator('.card').first().click();
      await moved(page, node);
      return;
    case 'room': {
      tally.rooms++;
      const room = rooms.get(step.roomId) as RoomSpec;
      const outcome = input?.kind === 'roomResult' ? input.outcome : 'win';
      if (LOCK_ROOMS.has(step.roomId) && /^(plug|dat)\./.test(outcome)) return carryByKeyboard(page, room, outcome, node);
      // Khu rộng: cửa nằm trong đồ thị khu, bot nhận id `zone.door.<nút>`.
      const door = zones.find((z) => z.id === room.zone)?.nodes.find((n) => n.outcome === outcome);
      const prefer = room.zone ? door && `zone.door.${door.id}` : room.interacts?.find((i) => i.outcome === outcome)?.id;
      const deaths = (await stateOf(page)).deaths;
      await page.evaluate((o) => window.__paradox.autoplay(o), { prefer, speed: SPEED });
      await page.waitForFunction(([n, d]) => window.__paradox.step()?.nodeId !== n || (window.__paradox.state()?.deaths ?? 0) > (d as number) || window.__paradox.screens().at(-1) === 'market', [node, deaths] as const, { timeout: 90_000, polling: 'raf' });
      await page.evaluate(() => window.__paradox.autoplay(null));
      if (await screen(page, 'market').count()) {
        await page.keyboard.press('Escape');
        await moved(page, node);
      }
      if ((await stateOf(page)).deaths > deaths) {
        tally.losses++;
        tally.lossRooms.push(step.roomId);
        await screen(page, 'wake').locator('[data-id="go"]').click();
      }
      return;
    }
    case 'ending': return;
  }
}

/** Tạm dừng → về menu → Chơi tiếp cùng ô. */
async function saveAndReload(page: Page): Promise<void> {
  const before = await stateOf(page);
  await page.keyboard.press('Escape');
  await screen(page, 'pause').getByRole('button').last().click();
  await expect(screen(page, 'main-menu')).toBeVisible();
  await page.reload();
  await pass(page);
  await page.keyboard.press('Enter');
  await screen(page, 'slots').locator('[data-id="continue-slot1"]').click();
  await page.waitForFunction(() => window.__paradox.step() !== null);
  const after = await stateOf(page);
  expect({ d1: after.d1, d2: after.d2, seed: after.seed, cp: after.checkpointNodeId, flags: after.flags })
    .toEqual({ d1: before.d1, d2: before.d2, seed: before.seed, cp: before.checkpointNodeId, flags: after.flags });
}

for (const route of ROUTES as readonly RouteId[]) {
  test(`tuyến ${route}: chơi liền từ đầu tới màn kết`, async ({ page }) => {
    test.skip(!!process.env.ROUTE && process.env.ROUTE !== route, 'ROUTE chọn tuyến khác');
    test.setTimeout(20 * 60_000);
    page.setDefaultTimeout(20_000);
    const clean = watchErrors(page);
    const began = Date.now();
    await page.addInitScript(() => {
      const KEY = 'paradox.settings.v1';
      if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify({ textSpeed: 'instant' }));
    });
    await open(page);
    await page.keyboard.press('Enter');
    await expect(screen(page, 'slots')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(screen(page, 'difficulty')).toBeVisible();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__paradox.step() !== null);
    expect((await stepOf(page))?.nodeId.startsWith('pro.')).toBe(true);

    const tally: Tally = { steps: 0, lines: 0, choices: 0, hands: 0, rooms: 0, losses: 0, lossRooms: [] };
    let plan: StepInput[] = [];
    let expectNode: string | null = null;
    let reloads = 0;
    let at = '';
    try {
      for (;;) {
        const step = (await stepOf(page)) as StoryStep;
        at = step.nodeId;
        if (step.kind === 'ending') break;
        const state = await stateOf(page);
        // Khóa: D1/D2 chỉ đi từ trống sang đúng tuyến này.
        expect([null, BRANCH_OF[route]]).toContain(state.d1);
        expect([null, route]).toContain(state.d2);
        // Lưu và mở lại ba lần: ở mở đầu, sau D1, sau D2.
        const due = reloads === 0 ? state.recruited.length > 0 : reloads === 1 ? state.d1 !== null : reloads === 2 && state.d2 !== null;
        if (due && (step.kind === 'line' || step.kind === 'narrate')) {
          await saveAndReload(page);
          reloads++;
          expectNode = null;
          continue;
        }
        if (expectNode === null) plan = planRoute(graph, state, route);
        expectNode = step.nodeId;
        const input = step.kind === 'reward' ? undefined : plan.shift();
        const losses = tally.losses;
        await perform(page, step, input, tally);
        tally.steps++;
        if (tally.losses > losses) expectNode = null; // thua thì đường cũ không còn đúng, lập lại
        if (tally.losses > MAX_LOSSES) throw new Error(`lost ${tally.losses} times: ${tally.lossRooms.join(', ')}`);
      }
    } catch (e) {
      console.log(`route ${route} STUCK at ${at} after ${tally.steps} steps, ${JSON.stringify(tally)}`);
      await shot(page, `routes/${route}-stuck`);
      throw e;
    }
    const state = await stateOf(page);
    expect({ d1: state.d1, d2: state.d2, routeId: state.routeId }).toEqual({ d1: BRANCH_OF[route], d2: route, routeId: route });
    expect(reloads).toBe(3);
    await expect(screen(page, 'ending')).toBeVisible();
    await shot(page, `routes/${route}-ending`);
    await page.keyboard.press('Enter');
    await expect(screen(page, 'credits')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(screen(page, 'main-menu')).toBeVisible();
    await noMissingKeys(page);
    clean();
    console.log(`route ${route}: ${Math.round((Date.now() - began) / 1000)} s, ${JSON.stringify(tally)}`);
  });
}
