import { expect, test, type Page } from '@playwright/test';
import { firstOf } from './content';
import { noMissingKeys, openAt, screen, shot, watchErrors } from './helpers';
import { KEY } from './keys';

const hamic = firstOf('room', (n) => n.type === 'room' && n.roomId === 'room.pro.hamic') as string;
const me = (page: Page) => page.evaluate(() => {
  const an = window.__paradox.snapshot()?.entities.find((e) => e.kind === 'fighter');
  return an ? an.x + an.w / 2 : -1;
});
/** Đi bằng phím D/A tới khi điểm tương tác vào tầm. */
async function walkTo(page: Page, id: string): Promise<void> {
  const to = await page.evaluate((i) => window.__paradox.snapshot()?.interacts.find((x) => x.id === i)?.x ?? -1, id);
  const key = to > (await me(page)) ? KEY.Right : KEY.Left;
  await page.keyboard.down(key);
  await page.waitForFunction((i) => window.__paradox.snapshot()?.interacts.find((x) => x.inRange)?.id === i, id, { polling: 'raf' });
  await page.keyboard.up(key);
}
async function readOut(page: Page): Promise<void> {
  await page.waitForFunction(() => window.__paradox.step()?.kind !== 'room');
  for (let i = 0; i < 60 && (await page.evaluate(() => window.__paradox.step()?.kind)) !== 'room'; i++) {
    const kind = await page.evaluate(() => window.__paradox.step()?.kind);
    if (kind === 'line' || kind === 'narrate') await page.keyboard.press('Enter');
    else if (kind === 'interact' && (await page.locator('.manip-panel:not(.finished) .device-buttons .btn').count())) await page.locator('.device-buttons .btn').last().click(); // mục cuối là thôi, không xem nữa
    await page.waitForTimeout(40);
  }
  await expect(screen(page, 'battle')).toBeVisible();
}

test('xem một vật rồi quay lại: đứng đúng chỗ, vật được đánh dấu, đếm tăng', async ({ page }) => {
  const clean = watchErrors(page);
  await openAt(page, hamic, { companion: null, recruited: [], seen: [] });
  await expect(screen(page, 'battle')).toBeVisible();
  await expect(page.locator('.goal')).toContainText('0/');
  await walkTo(page, 'ix.pro.xem_mic');
  await expect(page.locator('.prompt:not(.far) kbd')).toBeVisible();
  await page.waitForTimeout(200);
  const before = await me(page);
  expect(before).toBeGreaterThan(120);
  await shot(page, '20-explore-first');
  await page.keyboard.press(KEY.Interact, { delay: 60 });
  await readOut(page);
  expect(Math.abs((await me(page)) - before)).toBeLessThan(6);
  await expect(page.locator('.goal')).toContainText('1/');
  await expect(page.locator('.room-title')).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(Math.abs((await me(page)) - before)).toBeLessThan(6);
  await shot(page, '21-explore-back');
  // Đi tiếp được ngay từ đó và xem vật thứ hai.
  await walkTo(page, 'ix.pro.xem_ghe');
  await page.keyboard.press(KEY.Interact, { delay: 60 });
  await readOut(page);
  await expect(page.locator('.goal')).toContainText('2/');
  // Vật đã xem vẫn suy được từ bản lưu sau khi tải lại.
  await noMissingKeys(page);
  clean();
});

test('lại gần thì hiện tên vật trước khi chạm tới', async ({ page }) => {
  await openAt(page, hamic, { companion: null, recruited: [], seen: ['pro.ham.11'] });
  await expect(page.locator('.goal')).toContainText('1/'); // đánh dấu suy được từ bản lưu
  await openAt(page, firstOf('room', (n) => n.type === 'room' && n.roomId === 'room.pro.chieu_nghi') as string, { companion: null, recruited: [] });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.keyboard.down(KEY.Right);
  await page.waitForSelector('.prompt.far:not([hidden])');
  await page.waitForSelector('.prompt:not(.far):not([hidden]) kbd');
  await page.keyboard.up(KEY.Right);
});
