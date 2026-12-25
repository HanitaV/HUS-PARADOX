import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { entered, noMissingKeys, open, openAt, pass, screen, shot, watchErrors } from './helpers';

test.skip(!existsSync('src/story/index.ts') || !existsSync('content/story/pro.json'), 'chưa có src/story hoặc content/story/pro.json');

test('chơi mới vào thẳng trận đầu, lưu được, sao và xóa ô', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  await page.keyboard.press('Enter');
  const slots = screen(page, 'slots');
  await expect(slots.locator('li')).toHaveCount(4);
  await page.keyboard.press('Enter');
  await expect(screen(page, 'difficulty')).toBeVisible();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__paradox.step() !== null);
  // Người chơi thử không chịu đọc trước khi đánh: bước đầu tiên của truyện phải là một trận.
  expect(await page.evaluate(() => window.__paradox.step())).toMatchObject({ kind: 'room', nodeId: 'pro.mo.02' });
  await expect(screen(page, 'battle')).toBeVisible();
  await entered(page);
  await page.waitForTimeout(1200);
  await shot(page, '08-story-first');
  await page.keyboard.press('Escape');
  await screen(page, 'pause').getByRole('button').last().click();
  await expect(screen(page, 'main-menu')).toBeVisible();
  await page.reload();
  await pass(page);
  await page.keyboard.press('Enter');
  await expect(slots.locator('[data-id="continue-slot1"]')).toBeFocused();
  await slots.locator('[data-id="copy-slot1"]').click();
  await screen(page, 'copy-slot').getByRole('button').first().click();
  await expect(slots.locator('[data-id="continue-slot2"]')).toBeVisible();
  await slots.locator('[data-id="delete-slot2"]').click();
  await screen(page, 'confirm-delete').getByRole('button').last().click();
  await expect(slots.locator('[data-id="new-slot2"]')).toBeVisible();
  await shot(page, '09-slots');
  await noMissingKeys(page);
  clean();
});

/** Bấm tiếp qua chữ và nhịp lặng tới khi gặp nút cho trước. */
async function readTo(page: Page, nodeId: string): Promise<void> {
  await expect.poll(async () => {
    const at = await page.evaluate(() => window.__paradox.step());
    if (at?.nodeId === nodeId) return at.nodeId;
    if (at?.kind === 'line' || at?.kind === 'narrate') await page.keyboard.press('Enter');
    return at?.nodeId;
  }, { timeout: 60_000, intervals: [150] }).toBe(nodeId);
}
const stepId = (page: Page) => page.evaluate(() => window.__paradox.step()?.nodeId);

test('mở đầu: thắng trận đầu thì tỉnh ở HAMIC, gặp Quang rồi đánh chung', async ({ page }) => {
  test.setTimeout(180_000);
  const clean = watchErrors(page);
  await openAt(page, 'pro.mo.01', { recruited: [], companion: null });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.waitForTimeout(900);
  await shot(page, 'open-1-tran-dau');
  await page.evaluate(() => window.__paradox.autoplay({ speed: 4 }));
  await expect.poll(() => stepId(page), { timeout: 60_000 }).toBe('pro.mo.03');
  await page.evaluate(() => window.__paradox.autoplay(null));
  await page.waitForTimeout(1500);
  await shot(page, 'open-2-tach');
  await readTo(page, 'pro.mo.05');
  await page.waitForTimeout(1500);
  await shot(page, 'open-3-tinh-day');
  await readTo(page, 'pro.nua.30');
  await shot(page, 'open-4-danh-sach');
  await noMissingKeys(page);
  clean();
});

test('mở đầu: gục trận đầu cũng đi tiếp tới HAMIC, không phải đánh lại', async ({ page }) => {
  test.setTimeout(180_000);
  await openAt(page, 'pro.mo.01', { recruited: [], companion: null }, { difficulty: 'paradox' });
  await page.evaluate(() => window.__paradox.autoplay({ speed: 16, idle: true }));
  await expect(screen(page, 'wake')).toBeVisible({ timeout: 90_000 });
  await page.evaluate(() => window.__paradox.autoplay(null));
  await page.waitForTimeout(1200);
  await shot(page, 'open-5-guc');
  await expect.poll(async () => { if (await screen(page, 'wake').count()) await page.keyboard.press('Enter'); return stepId(page); }, { timeout: 30_000, intervals: [400] }).toMatch(/^pro\.(mo\.0[56]|nua\.)/);
});

test('mở đầu: đánh chung với Quang, rủ Quang và được chỉ chỗ tìm người', async ({ page }) => {
  test.setTimeout(180_000);
  const clean = watchErrors(page);
  await openAt(page, 'pro.t1.01', { recruited: [], companion: null });
  await readTo(page, 'pro.quang.61');
  await page.waitForTimeout(600);
  await shot(page, 'open-6-quang-ru');
  await page.locator('.choice button').first().click();
  await expect.poll(() => stepId(page)).toBe('pro.quang.45');
  await entered(page);
  await page.waitForTimeout(900);
  await shot(page, 'open-7-danh-chung');
  expect(await page.evaluate(() => window.__paradox.snapshot()?.teams[0]?.members.length)).toBe(2);
  await page.evaluate(() => window.__paradox.autoplay({ speed: 4 }));
  await expect.poll(() => stepId(page), { timeout: 60_000 }).toBe('pro.quang.08');
  await page.evaluate(() => window.__paradox.autoplay(null));
  await readTo(page, 'pro.mic.02');
  await page.waitForTimeout(1500);
  await shot(page, 'open-8-hoi-tuong');
  await openAt(page, 'pro.quang.49', { recruited: [], companion: null });
  await page.waitForTimeout(600);
  await shot(page, 'open-9-ru-quang');
  await page.locator('.choice button').first().click();
  await readTo(page, 'pro.quang.56');
  await page.waitForTimeout(1800);
  await shot(page, 'open-10-chi-duong');
  expect(await page.evaluate(() => window.__paradox.state()?.recruited)).toEqual(['quang']);
  await noMissingKeys(page);
  clean();
});
