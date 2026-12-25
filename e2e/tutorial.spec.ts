import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';
import { expect, test, type Page } from '@playwright/test';
import type { InteractionKind } from '../src/contract/story';
import type { TutorialFile } from '../src/app/tutorial/data';
import type { Settings } from '../src/app/settings';
import { noMissingKeys, open, screen, shot, watchErrors } from './helpers';

const file = JSON.parse(readFileSync('content/tutorial.json', 'utf8')) as TutorialFile;
/** Mọi ảnh của từng bước, chỉ để xem tay: TUT_SHOTS=<thư mục>. */
const ALL = process.env['TUT_SHOTS'];
/** Chỉ chạy từ chặng này (để dò lỗi): TUT_FROM=<id chặng>. */
const FROM = Math.max(0, file.stages.findIndex((s) => s.id === process.env['TUT_FROM']));

/** Chỗ DUY NHẤT biết phím nằm ở đâu trong cài đặt. Hướng dẫn dùng hồ sơ phím Cốt truyện. Đổi cấu trúc bộ phím thì sửa hàm này. */
interface Keys { of: Record<string, string>; journal: string }
const readKeys = (page: Page): Promise<Keys> => page.evaluate(() => {
  const { bindings, journalKey } = (window.__paradox.settings() as unknown as Settings).keys.story;
  return { of: Object.fromEntries(Object.entries(bindings).map(([n, k]) => [n, k[0] || k[1]])), journal: journalKey };
});

const BOT = buildSync({ entryPoints: ['tests/tut-bot.ts'], bundle: true, write: false, format: 'iife', globalName: 'tutBot', target: 'es2022' }).outputFiles[0]?.text ?? '';
/** Bot trong trang: đọc bước đang nhắc và snapshot, rồi phát đúng phím đang gán. Không đụng vào sim. */
async function startBot(page: Page, keys: Keys): Promise<void> {
  await page.addScriptTag({ content: BOT });
  await page.evaluate((of) => {
    const lib = (window as unknown as { tutBot: { makeTutorialBot(): (id: string, s: unknown) => number; BTN: Record<string, number>; BTN_NAMES: string[] } }).tutBot;
    const think = lib.makeTutorialBot();
    const down = new Set<string>();
    const send = (type: 'keydown' | 'keyup', code: string) => { window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true })); };
    let last = -1;
    const loop = () => {
      requestAnimationFrame(loop);
      const step = document.querySelector<HTMLElement>('.coach')?.dataset['step'];
      const s = window.__paradox.snapshot();
      const on = window.__paradox.screens().at(-1) === 'battle' && step && s && !(window as unknown as { botOff?: boolean }).botOff;
      if (on && s.tick === last) return;
      // Sang trận mới thì game quên phím đang giữ: nhả hết rồi bấm lại, như bàn phím thật tự lặp.
      if ((s?.tick ?? 0) < last) { for (const code of down) send('keyup', code); down.clear(); }
      last = s?.tick ?? -1;
      const mask = on ? think(step, s) : 0;
      for (const n of lib.BTN_NAMES) {
        const code = of[n] as string;
        const want = (mask & (lib.BTN[n] as number)) !== 0;
        if (want === down.has(code)) continue;
        if (want) down.add(code); else down.delete(code);
        send(want ? 'keydown' : 'keyup', code);
      }
    };
    loop();
  }, keys.of);
}
const botOff = (page: Page, off: boolean) => page.evaluate((v) => { (window as unknown as { botOff: boolean }).botOff = v; }, off);

async function holdUntil(page: Page, key: string, selector: string): Promise<void> {
  await page.waitForTimeout(120);
  await page.keyboard.down(key);
  await page.waitForSelector(selector, { state: 'attached', timeout: 15_000 });
  await page.keyboard.up(key);
}
/** Một bước lâu hơn ngần này thì coi là kẹt. */
const STUCK_MS = 75_000;
const DONE = '.manip-panel.finished';
const HAND = (n: number) => `.pair.hands > .btn:nth-child(${n}):not([disabled])`;
async function interact(page: Page, kind: InteractionKind, k: Keys): Promise<void> {
  const [left, right] = [k.of['Left'] as string, k.of['Right'] as string];
  switch (kind) {
    case 'press': await page.locator('.device .btn:not(.locked)').first().focus(); return page.keyboard.press('Enter');
    case 'place': await page.keyboard.press('ArrowRight'); return page.keyboard.press('Enter');
    case 'hold': case 'stamp': return holdUntil(page, 'Enter', DONE);
    case 'pair_hold':
      await holdUntil(page, 'Enter', HAND(2));
      await holdUntil(page, k.of['Tag'] as string, HAND(3));
      return holdUntil(page, 'Enter', DONE);
    case 'fold': await holdUntil(page, left, '.manip.match'); return page.keyboard.press('Enter');
    case 'align':
      await page.waitForTimeout(120);
      for (const key of [left, right]) {
        await page.keyboard.down(key);
        await page.waitForSelector('.manip.match', { state: 'attached', timeout: 5000 }).catch(() => null);
        await page.keyboard.up(key);
        if (await page.locator('.manip.match').count()) break;
      }
      return page.keyboard.press('Enter');
  }
}

/** Dòng nhắc không đè thanh máu, thanh hành động, bảng mục tiêu. */
async function clear(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const box = (q: string) => [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
    const c = box('.coach')[0];
    if (!c) return [];
    return ['.member', '.goal', '.actionbar .act', '.minimap'].filter((q) => box(q).some((r) => r.left < c.right - 1 && r.right > c.left + 1 && r.top < c.bottom - 1 && r.bottom > c.top + 1));
  });
}

const stageShot = (stage: string, big: boolean) => `tut-${stage}${big ? '-huge' : ''}`;

for (const big of [false, true]) {
  test(`bot đi hết mọi chặng bằng phím, cỡ chữ ${big ? 'lớn nhất' : 'thường'}`, async ({ page }) => {
    test.setTimeout(900_000);
    const clean = watchErrors(page);
    if (big) await page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('paradox.settings.v1') ?? '{}'), textScale: 'huge' })));
    await open(page);
    const keys = await readKeys(page);
    await screen(page, 'main-menu').getByRole('button').nth(3).click();
    await expect(screen(page, 'tutorial')).toBeVisible();
    await shot(page, stageShot('chon_chang', big));
    await startBot(page, keys);
    await screen(page, 'tutorial').locator(`[data-id="${file.stages[FROM]?.id}"]`).click();
    const times: Record<string, number> = {};
    const overlaps = new Set<string>();
    for (const [i, stage] of file.stages.entries()) {
      if (i < FROM) continue;
      const t0 = Date.now();
      const seen = new Set<string>();
      let taken = false;
      let since = Date.now();
      for (;;) {
        const now = await page.evaluate(() => ({ top: window.__paradox.screens().at(-1) ?? '', step: document.querySelector<HTMLElement>('.coach')?.dataset['step'] ?? '', title: document.querySelector('.manip-panel h2')?.textContent ?? '' }));
        const id = `${now.top}:${now.top === 'battle' ? now.step : now.title}`;
        if (!seen.has(id) && now.top) {
          seen.add(id);
          since = Date.now();
          if (now.top === 'battle') for (const q of await clear(page)) overlaps.add(`${now.step} ${q}`);
          if (ALL) await page.screenshot({ path: `${ALL}/${big ? 'huge' : 'normal'}-${i}-${String(seen.size).padStart(2, '0')}-${now.top}-${now.step}.png` });
          if (!taken && (now.top === 'battle' ? now.step !== 'so_manh_moi' : true)) { taken = true; await shot(page, stageShot(stage.id, big)); }
        }
        if (Date.now() - since > STUCK_MS) {
          throw new Error(`${id}: ${await page.evaluate(() => JSON.stringify([window.__paradox.battle(), window.__paradox.snapshot()?.entities.map((e) => [e.defId, Math.round(e.x), Math.round(e.y), e.state])]))}`);
        }
        if (now.top === 'tutorial-done') break;
        if (now.top === 'battle' && now.step === 'so_manh_moi') { await page.keyboard.press(keys.journal); await page.waitForTimeout(200); } else if (now.top === 'journal') await page.keyboard.press('Escape');
        else if (now.top === 'market') await screen(page, 'market').locator('[data-id="leave"]').click();
        else if (now.top === 'story') { await page.waitForTimeout(350); await page.keyboard.press('Enter'); await page.locator('.choice .pair .btn').last().click(); } else if (now.top === 'tutorial-card') await page.locator('[data-id="go"]').click();
        else if (now.top.startsWith('interact-') && !(await page.locator(DONE).count())) await interact(page, now.top.slice('interact-'.length) as InteractionKind, keys);
        await page.waitForTimeout(80);
      }
      times[stage.id] = Math.round((Date.now() - t0) / 100) / 10;
      if (i + 1 < file.stages.length) await screen(page, 'tutorial-done').getByRole('button').first().click();
    }
    console.log('seconds per stage', JSON.stringify(times), 'total', Math.round(Object.values(times).reduce((a, b) => a + b, 0)));
    expect([...overlaps]).toEqual([]);
    await screen(page, 'tutorial-done').getByRole('button').nth(1).click();
    await expect(screen(page, 'tutorial').locator('.tut-stage.done')).toHaveCount(file.stages.length - FROM);
    await noMissingKeys(page);
    clean();
  });
}

test('lần đầu bấm Cốt truyện: hỏi một lần, Bỏ qua thì vào ô lưu và không hỏi lại', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page, 'e2e=1', true);
  await page.keyboard.press('Enter');
  await expect(screen(page, 'tutorial-first')).toBeVisible();
  await shot(page, 'tut-hoi_lan_dau');
  // Escape là chưa trả lời: về menu, lần sau vẫn hỏi.
  await page.keyboard.press('Escape');
  await page.keyboard.press('Enter');
  await screen(page, 'tutorial-first').getByRole('button').nth(1).click();
  await expect(screen(page, 'slots')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Enter');
  await expect(screen(page, 'slots')).toBeVisible();
  await noMissingKeys(page);
  clean();
});

test('nhận lời mời thì vào thẳng Cơ bản; kẹt thì có nút bỏ qua; thoát giữa chừng không tạo bản lưu', async ({ page }) => {
  test.setTimeout(120_000);
  const clean = watchErrors(page);
  await open(page, 'e2e=1', true);
  const keys = await readKeys(page);
  await page.keyboard.press('Enter');
  await screen(page, 'tutorial-first').getByRole('button').first().click();
  const coach = page.locator('.coach');
  await expect(coach).toHaveAttribute('data-step', 'di');
  const skip = page.locator('[data-id="tut-skip"]');
  await expect(skip).toBeHidden();
  await expect(skip).toBeVisible({ timeout: 25_000 });
  await shot(page, 'tut-bo_qua');
  await page.keyboard.press(keys.journal);
  await expect(coach).toHaveAttribute('data-step', 'nhay');
  await page.keyboard.press('Escape');
  await expect(screen(page, 'pause')).toBeVisible();
  await screen(page, 'pause').locator('[data-id="keys"]').click();
  await expect(screen(page, 'keys').locator('tbody tr:not(.group)')).toHaveCount(Object.keys(keys.of).length + 2);
  await shot(page, 'tut-bang_phim');
  await page.keyboard.press('Escape');
  await screen(page, 'pause').getByRole('button').last().click();
  await expect(screen(page, 'tutorial')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(screen(page, 'main-menu')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(screen(page, 'slots').locator('[data-id^="continue-"]')).toHaveCount(0);
  await noMissingKeys(page);
  clean();
});

test('dòng nhắc theo phím đang gán', async ({ page }) => {
  await page.addInitScript(() => {
    // Đổi một phím như người chơi đã đổi trong Cài đặt, bằng chính cài đặt mặc định của trang.
    const raw = localStorage.getItem('paradox.settings.v1');
    const s = JSON.parse(raw ?? '{}');
    if (s.keys?.story?.bindings) { s.keys.story.bindings.Jump = ['KeyZ', '']; localStorage.setItem('paradox.settings.v1', JSON.stringify(s)); }
  });
  await open(page);
  await page.evaluate(() => localStorage.setItem('paradox.settings.v1', JSON.stringify(window.__paradox.settings())));
  await open(page);
  const keys = await readKeys(page);
  await startBot(page, keys);
  await screen(page, 'main-menu').getByRole('button').nth(3).click();
  await screen(page, 'tutorial').locator('[data-id="co_ban"]').click();
  await expect(page.locator('.coach')).toHaveAttribute('data-step', 'nhay', { timeout: 20_000 });
  await botOff(page, true);
  await expect(page.locator('.coach-text kbd')).toHaveText('Z');
});
