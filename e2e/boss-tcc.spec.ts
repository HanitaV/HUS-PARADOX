import { expect, test, type Page } from '@playwright/test';
import { noMissingKeys, openAt, screen, shot, watchErrors } from './helpers';

/**
 * Trùm cuối Toán Cao Cấp ở tuyến B2: cảnh giới thiệu → chọn nâng cấp → phòng I → điểm lưu giữa → phòng II → ba sợi rời nhau → cảnh hết băng.
 * Bot chơi hai trận; thoại và nâng cấp bấm bằng phím/chuột.
 */
const node = (page: Page) => page.evaluate(() => window.__paradox.step()?.nodeId ?? '');
const cp = (page: Page) => page.evaluate(() => window.__paradox.state()?.checkpointNodeId);
const bossState = (page: Page) => page.evaluate(() => window.__paradox.snapshot()?.entities.find((e) => e.defId === 'boss.tcc')?.state ?? '');

/** Bấm qua thoại, khoảng lặng và nâng cấp tới nút cho trước. */
async function until(page: Page, target: string, seen: string[] = []): Promise<void> {
  for (let i = 0; i < 60; i++) {
    const at = await node(page);
    if (at === target) return;
    seen.push(at);
    if (await page.locator('.card').count()) await page.locator('.card').first().click();
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
  }
  throw new Error(`không tới ${target}, đang ở ${await node(page)}`);
}
/** Chạy bot chậm rãi tới khi có tín hiệu nguy hiểm trên sân rồi chụp. */
async function catchSignal(page: Page, name: string, want: RegExp): Promise<void> {
  await page.evaluate(() => window.__paradox.autoplay({ speed: 1 }));
  await page.waitForFunction((src) => {
    const s = window.__paradox.snapshot();
    const b = s?.entities.find((e) => e.defId === 'boss.tcc');
    return !!b && new RegExp(src).test(b.state) && (s?.telegraphs.some((t) => t.ticksLeft > 0 && t.ticksLeft < 30) ?? false);
  }, want.source, { timeout: 60_000, polling: 'raf' });
  await shot(page, name);
}
async function win(page: Page, from: string): Promise<void> {
  await page.evaluate(() => window.__paradox.autoplay({ speed: 16 }));
  await page.waitForFunction((n) => window.__paradox.step()?.nodeId !== n, from, { timeout: 90_000, polling: 'raf' });
  await page.evaluate(() => window.__paradox.autoplay(null));
}

test('trùm cuối: giới thiệu, hai phòng, điểm lưu giữa, thắng, vào cảnh hết băng', async ({ page }) => {
  test.setTimeout(6 * 60_000);
  const clean = watchErrors(page);
  await page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant' })));
  await openAt(page, 'b2.mach.12');

  await until(page, 'b2.tcc.03');
  await page.waitForTimeout(300);
  await shot(page, 'tcc-goi-ten');
  await until(page, 'b2.tcc.06');
  await expect(page.locator('body')).toContainText('Ba môn gộp làm một: Giải tích, Đại số tuyến tính, Xác suất thống kê.');
  await page.waitForTimeout(300);
  await shot(page, 'tcc-gioi-thieu');
  await until(page, 'b2.tcc.07');
  await expect(page.locator('body')).toContainText('Ở HUS, ba môn này học riêng từng môn.');

  await until(page, 'b2.tcc.10');
  expect(await cp(page)).toBe('b2.tcc.09');
  await expect(screen(page, 'battle')).toBeVisible();
  await expect.poll(() => bossState(page)).not.toBe('');
  await expect(page.locator('.boss, .hud').filter({ hasText: 'Toán Cao Cấp' }).first()).toBeVisible();
  await expect(page.locator('body')).not.toContainText('???');
  await page.waitForTimeout(500);
  await shot(page, 'tcc-pha-1');
  await catchSignal(page, 'tcc-tin-hieu-1', /^cast:/);
  await catchSignal(page, 'tcc-tin-hieu-do-duoc', /^move:move\.tcc/);
  await win(page, 'b2.tcc.10');

  await until(page, 'b2.tcc.18');
  expect(await cp(page)).toBe('b2.tcc.17');
  await expect(screen(page, 'battle')).toBeVisible();
  await page.waitForTimeout(500);
  await shot(page, 'tcc-pha-3');
  await catchSignal(page, 'tcc-tin-hieu-2', /^cast:truc_chinh/);
  await win(page, 'b2.tcc.18');

  const seen: string[] = [];
  await until(page, 'b2.tcc.20', seen);
  await page.waitForTimeout(300);
  await shot(page, 'tcc-ba-soi');
  await until(page, 'b2.mach.13', seen);
  expect(seen).toContain('b2.tcc.22');
  expect(await page.evaluate(() => window.__paradox.state()?.evidence['ev.common_label'])).toBe('confirmed');
  await noMissingKeys(page);
  clean();
});

test('trùm cuối: thua phòng hai thì về điểm lưu giữa, không đánh lại phòng một', async ({ page }) => {
  test.setTimeout(4 * 60_000);
  const clean = watchErrors(page);
  await page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant' })));
  await openAt(page, 'b2.tcc.17', { seen: ['pro.start', 'b2.tcc.41'] });
  await until(page, 'b2.tcc.18');
  await page.evaluate(() => window.__paradox.autoplay({ speed: 16, idle: true }));
  await expect(screen(page, 'wake')).toBeVisible({ timeout: 90_000 });
  await page.evaluate(() => window.__paradox.autoplay(null));
  await page.waitForTimeout(600); // màn này bỏ qua phím bấm trong 400 ms đầu
  await screen(page, 'wake').locator('[data-id="go"]').click();
  await expect.poll(() => node(page)).toBe('b2.tcc.43');
  await until(page, 'b2.tcc.18');
  expect(await cp(page)).toBe('b2.tcc.17');
  clean();
});
