import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { noMissingKeys, open, pass, screen, shot, watchErrors } from './helpers';

test.skip(!existsSync('src/story/index.ts') || !existsSync('content/story/pro.json'), 'chưa có src/story hoặc content/story/pro.json');

test('chơi mới hiện thoại đầu, lưu được, sao và xóa ô', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  await page.keyboard.press('Enter');
  const slots = screen(page, 'slots');
  await expect(slots.locator('li')).toHaveCount(4);
  await page.keyboard.press('Enter');
  await expect(screen(page, 'difficulty')).toBeVisible();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__paradox.step() !== null);
  await expect(page.locator('.talk .line, .manip-panel, .choice').first()).toBeVisible();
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
