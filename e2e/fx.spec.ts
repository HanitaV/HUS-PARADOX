/** Cắt cảnh tuyệt kỹ, né chậm và đếm ngược, báo sắp trúng, phản đòn. Dữ liệu vào dựng bằng chính sim rồi phát lại, nên mỗi lượt y hệt nhau. */
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import type { ContentDb } from '../src/contract/content';
import { Btn, type Sim, type SimConfig, type SimEvent, type SimSnapshot } from '../src/contract/sim';
import { createSim } from '../src/sim';
import { SETTINGS_VERSION, defaultKeys } from '../src/app/settings';
import { noMissingKeys, shot, watchErrors } from './helpers';

const db: ContentDb = { files: Object.fromEntries(readdirSync('content', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.json')).map((f) => [`content/${f.replace(/\\/g, '/')}`, JSON.parse(readFileSync(`content/${f}`, 'utf8'))])) };
const texts: Record<string, string> = Object.assign({}, ...readdirSync('locales/vi/content').map((f) => JSON.parse(readFileSync(`locales/vi/content/${f}`, 'utf8'))));
const ULTS = Object.entries(texts).filter(([k]) => /^move\..+\.ultimate$/.test(k)).map(([, v]) => v);
interface Tape { config: SimConfig; inputs: number[][]; at: Record<string, number> }
/** Chạy sim với một người lái, ghi đầu vào và tick của các mốc. */
function tape(config: SimConfig, ticks: number, drive: (s: SimSnapshot, sim: Sim) => number[], mark: (e: SimEvent[], s: SimSnapshot, at: Record<string, number>) => void): Tape {
  const sim = createSim(config, db);
  const inputs: number[][] = [];
  const at: Record<string, number> = {};
  for (let i = 0; i < ticks; i++) {
    const input = drive(sim.snapshot(), sim);
    inputs.push(input);
    sim.step(input);
    mark(sim.drainEvents(), sim.snapshot(), at);
  }
  return { config, inputs, at };
}
const active = (s: SimSnapshot, t: number) => s.entities.find((e) => e.id === s.teams[t]!.members[s.teams[t]!.active]!.entityId)!;
/** Áp sát, đánh cho đủ năng lượng rồi ra tuyệt kỹ, hai lần. */
function ultTape(who: string, foe = 'son'): Tape {
  const other = who === 'quang' ? 'an' : 'quang';
  return tape({ mode: 'duel', difficulty: 'normal', seed: 3, roomId: 'arena.phong_hamic', teams: [{ control: 'p1', members: [who, other] }, { control: 'p2', members: [foe, 'linh'] }] }, 2600, (s) => {
    const [me, it] = [active(s, 0), active(s, 1)];
    const dx = it.x - me.x;
    const toward = dx < 0 ? Btn.Left : Btn.Right;
    if (Math.abs(dx) > 28) return [toward, 0];
    const tap = s.tick % 8 < 2;
    if (s.teams[0]!.energy >= 75 && me.state === 'idle') return [Btn.Ultimate, 0];
    return [s.teams[0]!.energy >= 75 ? 0 : (tap ? Btn.Attack : 0) | (dx * me.facing < 0 ? toward : 0), 0];
  }, (ev, s, at) => { for (const e of ev) if (e.type === 'ultimate') at[at['ult'] ? 'ult2' : 'ult'] ??= s.tick; });
}
const drill = (difficulty: SimConfig['difficulty'] = 'normal'): SimConfig => ({ mode: 'story', difficulty, seed: 3, roomId: 'room.tut.khien', teams: [{ control: 'p1', members: ['an'] }] });
/** Đứng chờ, né khi còn 4 tick thì trúng. */
const dodgeTape = (difficulty?: SimConfig['difficulty']): Tape => tape(drill(difficulty), 2400, (s) => [active(s, 0).threat?.ticks === 4 && !s.slow?.left ? Btn.Dodge : 0], (ev, s, at) => {
  if (active(s, 0).threat) at['threat'] ??= s.tick;
  for (const e of ev) if (e.type === 'slow') at[e.phase] ??= s.tick;
});
/** Giữ Đỡ cho đủ chuỗi rồi bấm Đánh giữa cửa. */
const counterTape = (difficulty?: SimConfig['difficulty']): Tape => tape(drill(difficulty), 3000, (s) => {
  const it = s.entities.find((e) => e.kind === 'enemy');
  const left = (s.counter?.ready ?? 0);
  if (left) return [left <= 25 && left > 20 ? Btn.Attack : 0];
  return [Btn.Guard | (it && it.x < active(s, 0).x ? Btn.Left : Btn.Right)];
}, (ev, s, at) => { for (const e of ev) if (e.type === 'counter') at[e.phase === 'step' ? `step${e.n}` : e.phase] ??= s.tick; });

const settings = (page: Page, s: object) => page.addInitScript((v) => localStorage.setItem('paradox.settings.v1', JSON.stringify(v)), { v: SETTINGS_VERSION, keys: { ...defaultKeys(), story: { ...defaultKeys().story, chosen: true } }, ...s });
async function play(page: Page, t: Tape, until: number): Promise<void> {
  await page.goto('/?e2e=1');
  await page.evaluate((r) => localStorage.setItem('paradox.replay.v1', JSON.stringify(r)), { contract: 1, config: t.config, inputs: t.inputs, checkpoints: [] });
  await page.goto('/?e2e=1&replay=last');
  await page.waitForFunction(() => window.__paradox?.battle());
  await to(page, 40);
  await page.waitForTimeout(700); // hình và biểu tượng nạp lười
  await to(page, until);
}
/** Tua tới đúng tick này rồi dừng. */
async function to(page: Page, until: number): Promise<void> {
  await page.evaluate((u) => window.__paradox.autoplay({ speed: 12, until: u }), until);
  await page.waitForFunction((u) => window.__paradox.battle()!.tick >= u, until);
}
/** Chạy tốc độ thật tới khi cảnh ở tick `t`, rồi dừng hình. */
const cutAt = (page: Page, t: number) => page.evaluate(() => window.__paradox.autoplay({ speed: 1 })).then(() => page.waitForFunction((n) => {
  const el = document.querySelector<HTMLElement>('.cutin:not([hidden])');
  if (!el || Number(el.dataset.t) < n) return false;
  window.__paradox.autoplay({ speed: 0 });
  return true;
}, t));
const cut = (page: Page) => page.locator('.cutin');
const slot = (page: Page, id: string) => page.locator(`.actionbar.t0 [data-slot="${id}"]`);
/** Thẻ chữ nằm gọn trong khung, không cắt. */
const fits = (page: Page) => page.evaluate(() => {
  const f = document.querySelector('#frame')!.getBoundingClientRect();
  return [...document.querySelectorAll<HTMLElement>('.cutin .emblem, .cutin .cut-tape, .cutin .cut-who, .cutin .cut-move')].filter((e) => e.checkVisibility()).filter((e) => { const r = e.getBoundingClientRect(); return r.left < f.left || r.right > f.right || r.top < f.top || r.bottom > f.bottom || e.scrollWidth > e.clientWidth + 1; }).map((e) => e.className);
});

for (const [who, foe] of [['an', 'son'], ['quang', 'son'], ['giang', 'son'], ['linh', 'minh']] as const) for (const textScale of ['normal', 'huge'] as const) {
  test(`cắt cảnh đầy đủ: ${who} (${textScale})`, async ({ page }) => {
    const clean = watchErrors(page);
    const t = ultTape(who, foe);
    await settings(page, { textScale });
    await play(page, t, t.at['ult']! - 2);
    await cutAt(page, 26);
    await expect(cut(page)).toHaveClass(/full/);
    await expect(cut(page).locator('.cut-move')).toBeVisible();
    await expect(page.locator('.cutin + [role="status"]')).toContainText(await cut(page).locator('.cut-move').innerText());
    await expect(cut(page).locator('.emblem img')).toHaveCount(who === 'an' ? 1 : 0);
    await expect(cut(page).locator('.emblem svg')).toHaveCount(who === 'an' ? 0 : 1);
    expect(await fits(page)).toEqual([]);
    expect(await page.evaluate(() => window.__paradox.battle()!.tick)).toBe(t.at['ult']);
    await shot(page, `fx-cut-${who}-${textScale}`);
    // Tên tuyệt kỹ của mọi đấu sĩ đều vừa thẻ, ở cả cỡ chữ lớn nhất
    for (const name of ULTS) {
      await cut(page).locator('.cut-move').evaluate((el, v) => { el.textContent = v; }, name);
      expect(await fits(page), name).toEqual([]);
    }
    await noMissingKeys(page);
    clean();
  });
}

test('lần sau thì ngắn; hết cảnh thì trận chạy tiếp ngay', async ({ page }) => {
  const t = ultTape('an');
  await settings(page, {});
  await play(page, t, t.at['ult']! + 1);
  await expect(cut(page)).toBeHidden();
  await to(page, t.at['ult2']! - 2);
  await cutAt(page, 10);
  await expect(cut(page)).toHaveClass(/short/);
  await expect(cut(page).locator('.cut-who')).toBeHidden();
  expect(await fits(page)).toEqual([]);
  await shot(page, 'fx-cut-short');
});

test('cài đặt: luôn ngắn, tắt; kết quả trận không đổi', async ({ browser }) => {
  const t = ultTape('an');
  const hashes: number[] = [];
  for (const ultCut of ['full', 'short', 'off'] as const) {
    const page = await browser.newPage();
    await settings(page, { ultCut });
    await play(page, t, t.at['ult']! - 1);
    if (ultCut === 'off') {
      await page.evaluate(() => window.__paradox.autoplay({ speed: 1 }));
      await page.waitForFunction((n) => { if (document.querySelector('.cutin:not([hidden])')) throw new Error('cut shown'); return window.__paradox.battle()!.tick > n; }, t.at['ult']! + 30);
    } else {
      await cutAt(page, 4);
      await expect(cut(page)).toHaveClass(new RegExp(ultCut));
    }
    await to(page, t.at['ult']! + 200);
    hashes.push(await page.evaluate(() => window.__paradox.battle()!.hash));
    await page.close();
  }
  expect(new Set(hashes).size).toBe(1);
});

test('giảm chớp: thẻ đứng yên từ tick đầu tới tick cuối', async ({ page }) => {
  const t = ultTape('an');
  await settings(page, { reduceFlash: true });
  await play(page, t, t.at['ult']! - 2);
  const at = async (n: number) => { await cutAt(page, n); return page.evaluate(() => { const el = document.querySelector('.cutin')!; return el.querySelector('canvas')!.toDataURL() + el.querySelector('.cut-card')!.getAttribute('style'); }); };
  const first = await at(2);
  expect(await at(47)).toBe(first);
  await shot(page, 'fx-cut-calm');
});

for (const reduceFlash of [false, true]) {
  test(`né đúng lúc: chậm, đếm trên ô Né, rồi hồi${reduceFlash ? ' (giảm chớp)' : ''}`, async ({ page }) => {
    const clean = watchErrors(page);
    const t = dodgeTape();
    await settings(page, { reduceFlash });
    await play(page, t, t.at['threat']! + 12);
    await expect(slot(page, 'dodge')).toHaveAttribute('data-threat', '1');
    await expect(slot(page, 'dodge')).toHaveAttribute('aria-label', /sắp trúng đòn/);
    await shot(page, `fx-threat${reduceFlash ? '-calm' : ''}`);
    await to(page, t.at['start']! + 40);
    await expect(slot(page, 'dodge')).toHaveAttribute('data-slow', '1');
    await expect(slot(page, 'dodge').locator('.fx-count')).toHaveText(/^1,[89]$/);
    await shot(page, `fx-slow${reduceFlash ? '-calm' : ''}`);
    await to(page, t.at['end']! + 60);
    await expect(slot(page, 'dodge')).not.toHaveAttribute('data-slow', '1');
    await expect(slot(page, 'dodge').locator('.fx-cdnum')).toHaveText('12');
    await shot(page, `fx-slow-cooldown${reduceFlash ? '-calm' : ''}`);
    await noMissingKeys(page);
    clean();
  });
}

test('báo né: tắt thì ô Né không đổi; thanh ẩn thì dấu ngay cạnh người', async ({ browser }) => {
  const t = dodgeTape();
  for (const s of [{ dodgeHint: false }, { actionBar: 'off' }, { actionBar: 'off', dodgeHint: false }]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
    await settings(page, s);
    await play(page, t, t.at['threat']! + 12);
    await expect(page.locator('.mark-dodge')).toBeVisible({ visible: s.actionBar === 'off' && s.dodgeHint !== false });
    if (s.actionBar !== 'off') expect(await slot(page, 'dodge').locator('.face').evaluate((e) => getComputedStyle(e, '::before').content)).toBe('none');
    if (s.actionBar === 'off' && s.dodgeHint !== false) await shot(page, 'fx-threat-hidden-bar');
    await page.close();
  }
});

for (const difficulty of ['normal', 'paradox'] as const) {
  test(`phản đòn (${difficulty}): đếm nấc, báo sẵn sàng, ra đòn`, async ({ page }) => {
    const clean = watchErrors(page);
    const t = counterTape(difficulty);
    const need = difficulty === 'paradox' ? 5 : 3;
    await settings(page, {});
    await play(page, t, t.at[`step${need - 1}`]! + 3);
    await expect(slot(page, 'guard').locator('.fx-pips i')).toHaveCount(need);
    await expect(slot(page, 'guard')).toHaveAttribute('aria-label', new RegExp(`Chuỗi đỡ: ${need - 1} trên ${need}`));
    await expect(slot(page, 'guard').locator('.fx-pips i.on')).toHaveCount(need - 1);
    await shot(page, `fx-chain-${difficulty}`);
    await to(page, t.at['ready']! + 10);
    for (const id of ['guard', 'attack']) await expect(slot(page, id)).toHaveAttribute('data-riposte', '1');
    await expect(page.locator('.mark-riposte')).toBeVisible();
    await expect(slot(page, 'guard')).toHaveAttribute('aria-label', /phản đòn được/);
    await expect(page.locator('.fx-marks [role="status"]')).toContainText('Phản đòn');
    // Nhãn tinh nhuệ không đè nhau, không đè dấu phản đòn
    expect(await page.evaluate(() => {
      const r = [...document.querySelectorAll<HTMLElement>('.hud .elite, .mark-riposte')].filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect());
      return r.some((a, i) => r.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
    })).toBe(false);
    await shot(page, `fx-counter-ready-${difficulty}`);
    await to(page, t.at['hit']! + 5);
    await expect(page.locator('.mark-riposte')).toBeHidden();
    await shot(page, `fx-counter-hit-${difficulty}`);
    await noMissingKeys(page);
    clean();
  });
}
