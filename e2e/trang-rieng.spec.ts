/** Trang Riêng (docs/design/tuyet_ky_nhot.md): trùm gấp phòng thành trang giấy, giải một đề bằng phím, rồi ra lại phòng cũ. */
import { expect, test, type Page } from '@playwright/test';
import { SETTINGS_VERSION, defaultKeys } from '../src/app/settings';
import type { NhotView } from '../src/contract/sim';
import { solve } from '../src/sim/ext/nhot_solve';
import { climb, HANG } from '../src/sim/bot_nhot';
import { Btn } from '../src/contract/sim';
import { nodes } from './content';
import { noMissingKeys, openAt, screen, shot, watchErrors } from './helpers';
import { KEY } from './keys';

const NODE = nodes.find((n) => n.type === 'room' && n.roomId === 'room.b2.mach_chuyen')?.id as string;
const settings = (page: Page, s: object) => page.addInitScript((v) => localStorage.setItem('paradox.settings.v1', JSON.stringify(v)),
  { v: SETTINGS_VERSION, textSpeed: 'instant', keys: { ...defaultKeys(), story: { ...defaultKeys().story, chosen: true } }, ...s });

const nhot = (page: Page) => page.evaluate(() => window.__paradox.snapshot()?.nhot ?? null);
const waitStep = (page: Page, step: NhotView['step'], timeout = 60_000) => page.waitForFunction((x) => window.__paradox.snapshot()?.nhot?.step === x, step, { timeout, polling: 'raf' });
/** Bot chơi nhanh tới bước này, rồi đứng hình ở tick thứ `t` của bước. */
async function freeze(page: Page, step: NhotView['step'], t: number): Promise<void> {
  await page.evaluate(([want, at]) => new Promise<void>((done) => {
    const look = (): void => {
      const s = window.__paradox.snapshot();
      const n = s?.nhot;
      if (s && n?.step === want) {
        if (n.t >= at) { window.__paradox.autoplay({ speed: 1, until: s.tick }); requestAnimationFrame(() => requestAnimationFrame(() => done())); return; }
        window.__paradox.autoplay({ speed: 1, until: s.tick + at - n.t });
      } else window.__paradox.autoplay({ speed: n && n.step !== 'danh' ? 1 : 10 });
      requestAnimationFrame(look);
    };
    look();
  }), [step, t] as const);
}

/** Bảng, nhãn mảnh, thanh trùm: trong khung, không đè nhau và không đè phần HUD khác; chữ không bị cắt. */
const layout = (page: Page) => page.evaluate(() => {
  const seen = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0);
  const f = (document.querySelector('#frame') as HTMLElement).getBoundingClientRect();
  const u = f.width / 480;
  const out: string[] = [];
  const mine = seen('.nhot-board, .nhot-piece');
  const others = seen('.goal, .minimap, .timer, .deck, .extras > *, .bossbar, .actionbar .act, .flask, .caption, .prompt, .hud-hint, .bark');
  const hit = (a: HTMLElement, b: HTMLElement) => {
    const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
    return p.left < q.right - 0.5 && q.left < p.right - 0.5 && p.top < q.bottom - 0.5 && q.top < p.bottom - 0.5;
  };
  mine.forEach((a, i) => {
    const r = a.getBoundingClientRect();
    if (r.left < f.left || r.right > f.right || r.top < f.top || r.bottom > f.bottom) out.push(`${a.className} ngoài khung`);
    for (const b of [...mine.slice(i + 1), ...others]) if (hit(a, b)) out.push(`${a.className} đè ${b.className}`);
  });
  for (const e of seen('.nhot-board, .nhot-ask, .nhot-line, .nhot-hint, .nhot-piece')) if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + Math.ceil(2 * u)) out.push(`${e.className} tràn chữ`);
  const board = seen('.nhot-board')[0];
  if (board && board.getBoundingClientRect().height > 68 * u) out.push(`bảng cao ${Math.round(board.getBoundingClientRect().height / u)}`);
  for (const e of seen('.nhot-piece')) if (e.getBoundingClientRect().width < 26 * u - 1 || e.getBoundingClientRect().height < 16 * u - 1) out.push('nhãn mảnh nhỏ hơn 26×16');
  return out;
});

/** Leo qua các bệ tới mảnh `ix` bằng phím thật rồi nhặt; lỡ nhặt mảnh khác trên đường thì đổi ở chỗ mảnh cần. */
async function take(page: Page, ix: number): Promise<void> {
  const KEYS = [[Btn.Left, KEY.Left], [Btn.Right, KEY.Right], [Btn.Down, KEY.Down], [Btn.Jump, KEY.Jump]] as const;
  const mem = { aim: 0 };
  let prev = 0;
  const hold = async (mask: number): Promise<void> => {
    for (const [bit, key] of KEYS) if ((mask ^ prev) & bit) await (mask & bit ? page.keyboard.down(key) : page.keyboard.up(key));
    prev = mask;
  };
  const end = Date.now() + 25_000;
  while (Date.now() < end) {
    const s = await page.evaluate(() => window.__paradox.snapshot());
    const n = s?.nhot;
    const id = s?.teams[0]?.members[s.teams[0].active]?.entityId;
    const me = s?.entities.find((e) => e.id === id);
    const p = n?.pieces.find((x) => x.ix === ix);
    if (!s || !n || !me || !p) throw new Error(`không còn mảnh: ${JSON.stringify(n)}`);
    if (n.held === ix) { await hold(0); return; }
    const there = Math.abs(p.x - me.x - me.w / 2) <= 12 && Math.abs(me.y + me.h - p.y - HANG) < 3;
    if (there && n.lock === 0) { await hold(0); await page.keyboard.press(KEY.Interact, { delay: 50 }); continue; }
    await hold(climb(s, me, prev, p.x, p.y + HANG, mem));
  }
  await hold(0);
  throw new Error('không tới được mảnh');
}
const pieceIx = (n: NhotView, right: boolean): number => {
  const want = String(solve(n.q as NonNullable<NhotView['q']>));
  return n.pieces.find((p) => (String(p.value) === want) === right)?.ix as number;
};

for (const scale of ['normal', 'huge'] as const) {
  test(`vào trang, giải một đề bằng phím, rồi ra lại phòng (${scale})`, async ({ page }) => {
    test.setTimeout(150_000);
    const clean = watchErrors(page);
    // 'Thêm giờ và gợi ý' ở cỡ Rất lớn: bảng đầy nhất (đề + công thức nhắc), và chứng minh cài đặt tới được sim
    await settings(page, { textScale: scale, ...(scale === 'huge' ? { mathHelp: 'time' } : {}) });
    // Seed 7 từng rải một mảnh đúng chỗ người chơi đang đứng: vào đề là cầm luôn, mất câu đọc danh sách mảnh
    await openAt(page, NODE, { companion: 'quang', seed: 7 }, { difficulty: 'normal' });
    await expect(screen(page, 'battle')).toBeVisible();
    await expect(page.locator('.nhot')).toBeHidden();

    await freeze(page, 'bao', 70);
    const room = await page.evaluate(() => JSON.stringify(window.__paradox.snapshot()?.room));
    await expect(page.locator('.nhot-title')).toBeVisible();
    expect(await layout(page)).toEqual([]);
    await shot(page, `tr-01-bao-${scale}`);
    for (const t of scale === 'normal' ? [20, 30, 42, 53, 74] : [74]) {
      await freeze(page, 'vao', t);
      await shot(page, `tr-02-vao-${String(t).padStart(2, '0')}-${scale}`);
    }
    for (const t of scale === 'normal' ? [26, 46] : []) { await freeze(page, 'de', t); await shot(page, `tr-02b-nang-${t}-${scale}`); }
    await freeze(page, 'danh', 2);
    await expect(page.locator('.goal')).toBeHidden();
    await expect(page.locator('.nhot-piece:visible')).toHaveCount(4);
    await expect(page.locator('.nhot-armor')).toHaveAttribute('aria-label', /3/);
    const read = page.locator('.nhot [role="status"]');
    await expect(read).toContainText('Mảnh từ trái sang');
    await expect(read).toContainText(/dưới sàn|trên bệ/);
    expect((await nhot(page))?.held).toBeNull();
    expect(await page.locator('.nhot-ask').getAttribute('aria-hidden')).toBe('true');
    if (scale === 'huge') { await expect(page.locator('.nhot-hint')).toBeVisible(); await expect(page.locator('.nhot-clock')).toBeHidden(); }
    else { await expect(page.locator('.nhot-cap')).toBeVisible(); await expect(page.locator('.nhot-clock')).toBeHidden(); } // Vừa sức: một đồng hồ chung cho cả trang, không còn đồng hồ từng đề
    expect(await layout(page)).toEqual([]);
    await shot(page, `tr-03-de-${scale}`);

    // Từ đây người chơi bấm phím
    const armor = (await nhot(page))?.armor as number;
    await page.evaluate(() => window.__paradox.autoplay(null));
    await take(page, pieceIx(await nhot(page) as NhotView, true));
    await expect(page.locator('.nhot-held')).not.toHaveClass(/empty/);
    expect(await layout(page)).toEqual([]);
    await shot(page, `tr-04-cam-${scale}`);
    await page.keyboard.press(KEY.Attack, { delay: 60 });
    await waitStep(page, 'dung', 5000);
    expect((await nhot(page))?.armor).toBe(armor - 1);
    await shot(page, `tr-05-dung-${scale}`);

    // Bot làm nốt các nấc còn lại
    await freeze(page, 'ra', 20);
    await shot(page, `tr-06-ra-${scale}`);
    await freeze(page, 'thuong', 10);
    expect(await page.evaluate(() => JSON.stringify(window.__paradox.snapshot()?.room))).toBe(room);
    await expect(page.locator('.nhot')).toBeHidden();
    await expect(page.locator('.goal')).toBeVisible();
    await shot(page, `tr-07-thuong-${scale}`);
    await noMissingKeys(page);
    clean();
  });
}

const nodeOf = (room: string): string => nodes.find((n) => n.type === 'room' && n.roomId === room)?.id as string;
const FIELDS = [
  { s: 'ds', node: NODE, scale: 'normal' }, { s: 'ds', node: NODE, scale: 'huge' },
  { s: 'gt', node: nodeOf('room.a2.gt_cuoi'), scale: 'huge' }, { s: 'xs', node: nodeOf('room.b1.xs_cuoi'), scale: 'huge' },
] as const;
for (const { s, node, scale } of FIELDS) {
  test(`${s}: bốn bố cục bệ, nhãn không đè nhau, không đè HUD (${scale})`, async ({ page }) => {
    test.setTimeout(240_000);
    const clean = watchErrors(page);
    await settings(page, { textScale: scale });
    const seen = new Set<string>();
    for (let seed = 7; seed < 15 && seen.size < 4; seed++) {
      await openAt(page, node, { companion: 'quang', seed }, { difficulty: 'hard' });
      for (let k = 0; k < 3; k++) {
        await freeze(page, 'danh', 2);
        const n = await nhot(page) as NhotView;
        await page.waitForTimeout(250); // phụ đề và nhãn đã yên chỗ
        expect(await layout(page), JSON.stringify(n)).toEqual([]);
        const id = n.slabs.map((x) => `${x.w}:${Math.round(x.y)}`).join();
        if (!seen.has(id)) { seen.add(id); await shot(page, s === 'ds' ? `tr-11-bo-cuc-${seen.size}-${scale}` : `tr-${s}-11-bo-cuc-${seen.size}`); }
        if (seen.size === 4) break;
        if (n.armor > 1) await freeze(page, 'dung', 20); else break;
      }
      await page.evaluate(() => window.__paradox.autoplay(null));
    }
    expect(seen.size).toBe(4);
    clean();
  });
}

test('giảm chớp: đổi thẳng sang trang, không ô nào trượt; nộp sai thì hiện đáp số', async ({ page }) => {
  test.setTimeout(150_000);
  const clean = watchErrors(page);
  await settings(page, { reduceFlash: true, shake: false });
  await openAt(page, NODE, { companion: 'quang' }, { difficulty: 'normal' });
  // Phần nền góc trái phía trên thanh hành động, chỗ không có người: phải đứng yên suốt nửa sau lúc vào
  const patch = () => page.evaluate(() => {
    const c = document.querySelector('#view') as HTMLCanvasElement;
    return [...(c.getContext('2d') as CanvasRenderingContext2D).getImageData(150, 70, 60, 60).data].join();
  });
  await freeze(page, 'vao', 20);
  const a = await patch();
  await shot(page, 'tr-08-giam-chop');
  await freeze(page, 'vao', 40);
  expect(await patch()).toBe(a);
  await freeze(page, 'danh', 2);
  const n = await nhot(page) as NhotView;
  await page.evaluate(() => window.__paradox.autoplay(null));
  expect(n.slabs.every((x) => x.kind === 'dung')).toBe(true);
  await take(page, pieceIx(n, false));
  await page.keyboard.press(KEY.Attack, { delay: 60 });
  await waitStep(page, 'sai', 5000);
  await expect(page.locator('.nhot-line.sai')).toBeVisible();
  await expect(page.locator('.nhot [role="status"]')).toContainText('Đáp số đúng là');
  await shot(page, 'tr-09-sai');
  await noMissingKeys(page);
  clean();
});

// Hai trùm còn lại, ở phòng trùm cuối của tuyến mình: cùng một luồng, khác hình, khác đề, khác đòn
const OTHERS = [{ s: 'gt', room: 'room.a2.gt_cuoi' }, { s: 'xs', room: 'room.b1.xs_cuoi' }] as const;
for (const { s, room } of OTHERS) for (const scale of ['normal', 'huge'] as const) {
  test(`${s}: vào trang, xem trùm ra đòn, giải một đề bằng phím, ra lại phòng (${scale})`, async ({ page }) => {
    test.setTimeout(240_000);
    const clean = watchErrors(page);
    await settings(page, { textScale: scale, ...(scale === 'huge' ? { mathHelp: 'time' } : {}) });
    await openAt(page, nodeOf(room), { companion: 'quang', seed: 7 }, { difficulty: 'normal' });
    await freeze(page, 'bao', 70);
    const solids = () => page.evaluate(() => JSON.stringify(window.__paradox.snapshot()?.room.solids));
    const was = await solids();
    expect(await layout(page)).toEqual([]);
    await shot(page, `tr-${s}-01-bao-${scale}`);
    for (const t of scale === 'normal' ? [24, 30, 38, 53] : []) { await freeze(page, 'vao', t); await shot(page, `tr-${s}-02-vao-${t}`); }
    await freeze(page, 'danh', 2);
    const n = await nhot(page) as NhotView;
    expect(n.subject).toBe(s);
    await expect(page.locator('.nhot-piece:visible')).toHaveCount(4);
    expect(await layout(page), JSON.stringify(n)).toEqual([]);
    await shot(page, `tr-${s}-03-de-${scale}`);
    await page.evaluate(() => window.__paradox.autoplay(null));
    await take(page, pieceIx(n, true));
    expect(await layout(page)).toEqual([]);
    if (scale === 'normal') { // đứng yên cầm mảnh tới khi trùm ra đòn
      await page.waitForFunction(() => (window.__paradox.snapshot()?.telegraphs ?? []).some((t) => t.signal !== 'sig.safe' && t.ticksLeft < 40), null, { timeout: 25_000, polling: 'raf' });
      await shot(page, `tr-${s}-04-don-${scale}`);
      const now = await nhot(page) as NhotView;
      if (now.held === null) await take(page, pieceIx(now, true));
    }
    await page.keyboard.press(KEY.Attack, { delay: 60 });
    await waitStep(page, 'dung', 5000);
    await page.waitForTimeout(120);
    await shot(page, `tr-${s}-05-dung-${scale}`);
    // Các đề còn lại: mỗi đề một hình trên tường
    for (let k = 0; k < 2 && ((await nhot(page))?.armor ?? 0) > 0; k++) {
      await freeze(page, 'danh', 2);
      expect(await layout(page), JSON.stringify(await nhot(page))).toEqual([]);
      if (scale === 'normal') await shot(page, `tr-${s}-06-de-${k + 2}`);
      await freeze(page, 'dung', 20);
      if (scale === 'normal') await shot(page, `tr-${s}-06-de-${k + 2}-xong`);
    }
    await freeze(page, 'thuong', 10);
    expect(await solids()).toBe(was);
    await expect(page.locator('.nhot')).toBeHidden();
    await shot(page, `tr-${s}-07-thuong-${scale}`);
    await noMissingKeys(page);
    clean();
  });
}
for (const { s, room } of OTHERS) {
  test(`${s}: giảm chớp thì đổi thẳng sang trang và bệ đứng yên cả ở Thử thách`, async ({ page }) => {
    test.setTimeout(150_000);
    const clean = watchErrors(page);
    await settings(page, { reduceFlash: true, shake: false });
    await openAt(page, nodeOf(room), { companion: 'quang' }, { difficulty: 'hard' });
    const patch = () => page.evaluate(() => {
      const c = document.querySelector('#view') as HTMLCanvasElement;
      return [...(c.getContext('2d') as CanvasRenderingContext2D).getImageData(150, 70, 60, 60).data].join();
    });
    await freeze(page, 'vao', 20);
    const a = await patch();
    await shot(page, `tr-${s}-08-giam-chop`);
    await freeze(page, 'vao', 40);
    expect(await patch()).toBe(a);
    await freeze(page, 'danh', 2);
    expect((await nhot(page))?.slabs.every((x) => x.kind === 'dung')).toBe(true);
    expect(await layout(page)).toEqual([]);
    await shot(page, `tr-${s}-09-giam-chop-de`);
    clean();
  });
}

test('cài đặt Hỗ trợ phép tính: mặc định Tắt, bấm là đổi và được nhớ', async ({ page }) => {
  const clean = watchErrors(page);
  await settings(page, {});
  await page.goto('/?e2e=1');
  if (await page.locator('[data-screen="notice"]').count()) await page.keyboard.press('Escape');
  await expect(screen(page, 'main-menu')).toBeVisible();
  await page.locator('[data-screen="main-menu"] button', { hasText: 'Cài đặt' }).click();
  const row = page.locator('[data-id="mathHelp"]');
  await expect(row).toHaveText('Tắt');
  await row.click();
  await expect(row).toHaveText('Thêm giờ và gợi ý');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('paradox.settings.v1') ?? '{}').mathHelp)).toBe('time');
  await row.scrollIntoViewIfNeeded();
  await shot(page, 'tr-10-cai-dat');
  clean();
});
