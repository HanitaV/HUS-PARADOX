import { expect, test, type Page } from '@playwright/test';
import { open, screen, shot, watchErrors } from './helpers';
import { DUEL_KEYS } from './keys';

async function startDuel(page: Page, human: boolean): Promise<void> {
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  if (human) await screen(page, 'team-select').locator('[data-id="rival"]').click();
  await screen(page, 'team-select').locator('[data-id="start"]').click();
  await expect(screen(page, 'battle')).toBeVisible();
}
const xs = (page: Page) => page.evaluate(() => {
  const list = window.__paradox.snapshot()?.entities.filter((e) => e.kind === 'fighter' && !(e.flags & 128)) ?? [];
  return [0, 1].map((team) => list.find((e) => e.team === team)?.x ?? NaN);
});

test('hai người chung bàn phím điều khiển hai đội cùng lúc', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  await startDuel(page, true);
  await page.waitForTimeout(300);
  const [a0 = 0, b0 = 0] = await xs(page);
  await page.keyboard.down(DUEL_KEYS[0].Right);
  await page.keyboard.down(DUEL_KEYS[1].Left);
  await page.waitForTimeout(400);
  const [a1 = 0, b1 = 0] = await xs(page);
  await page.keyboard.up(DUEL_KEYS[0].Right);
  await page.keyboard.up(DUEL_KEYS[1].Left);
  expect(a1).toBeGreaterThan(a0);
  expect(b1).toBeLessThan(b0);
  clean();
});

test('tay cầm giả lập: đi được, rút ra giữa trận thì tạm dừng', async ({ page }) => {
  await page.addInitScript(() => {
    const pad = { index: 0, id: 'fake', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    Object.assign(window, { fakePad: pad });
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null];
  });
  await open(page);
  await startDuel(page, false);
  await page.waitForTimeout(300);
  const [a0 = 0] = await xs(page);
  await page.evaluate(() => { (window as unknown as { fakePad: { axes: number[] } }).fakePad.axes[0] = 1; });
  await page.waitForTimeout(300);
  const [a1 = 0] = await xs(page);
  expect(a1).toBeGreaterThan(a0);
  await page.evaluate(() => {
    const pad = (window as unknown as { fakePad: { connected: boolean } }).fakePad;
    pad.connected = false;
    const e = new Event('gamepaddisconnected');
    Object.assign(e, { gamepad: pad });
    window.dispatchEvent(e);
  });
  await expect(screen(page, 'pause')).toBeVisible();
  await expect(page.locator('.toast.error')).toBeVisible();
  await shot(page, '20-pad-lost');
});

test('mất focus thì trận tự dừng', async ({ page }) => {
  await open(page);
  await startDuel(page, false);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(screen(page, 'pause')).toBeVisible();
});

test('trận đi tới màn kết quả rồi đấu lại được', async ({ page }) => {
  test.setTimeout(200_000);
  await open(page);
  await startDuel(page, false);
  await expect(screen(page, 'duel-result')).toBeVisible({ timeout: 150_000 }); // đứng yên cho máy đánh
  await shot(page, '21-duel-result');
  await page.keyboard.press('Enter');
  await expect(screen(page, 'battle')).toBeVisible();
});

test('chuyển mục menu có phát nguồn âm WebAudio', async ({ page }) => {
  await page.addInitScript(() => {
    const starts: number[] = [];
    Object.assign(window, { starts });
    for (const C of [OscillatorNode, AudioBufferSourceNode]) {
      const old = C.prototype.start;
      C.prototype.start = function (this: AudioScheduledSourceNode, at?: number) { starts.push(at ?? 0); old.call(this, at); };
    }
  });
  await open(page);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(300);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => (window as unknown as { starts: number[] }).starts.length)).toBeGreaterThan(0);
});
