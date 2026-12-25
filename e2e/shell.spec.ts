import { expect, test } from '@playwright/test';
import { noMissingKeys, open, pass, screen, shot, watchErrors } from './helpers';
import { KEY } from './keys';

test('khởi động sạch, menu đúng năm mục, đi được bằng phím', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  await expect(page).toHaveTitle(/\S/);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('vi');
  const items = screen(page, 'main-menu').getByRole('button');
  // Năm mục: Hướng dẫn và Giới thiệu thêm theo yêu cầu của chủ dự án.
  await expect(items).toHaveCount(5);
  await expect(items.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(1)).toBeFocused();
  await page.keyboard.press(KEY.Down);
  await expect(items.nth(2)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(3)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(4)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(0)).toBeFocused();
  await shot(page, '01-menu');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(screen(page, 'settings')).toBeVisible();
  await shot(page, '02-settings');
  await page.keyboard.press('Escape');
  await expect(screen(page, 'settings')).toHaveCount(0);
  await expect(items.nth(2)).toBeFocused();
  await noMissingKeys(page);
  clean();
});

test('canvas phóng vừa khít cửa sổ và giữ tỉ lệ', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 700 });
  await open(page);
  const box = await page.locator('#view').boundingBox();
  expect(box?.height).toBe(700);
  expect(box?.width).toBeCloseTo(700 * 16 / 9, 1); // trình duyệt làm tròn theo 1/64 điểm ảnh
});

test('đổi phím rồi tải lại vẫn giữ, trùng phím thì tráo', async ({ page }) => {
  await open(page);
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  const panel = screen(page, 'settings');
  await panel.locator('.tabs button').nth(1).click();
  const attack = panel.locator('[data-id="Attack-0"]');
  const skill = panel.locator('[data-id="Skill1-0"]');
  const before = await attack.textContent();
  await attack.click();
  await page.keyboard.press(KEY.Skill1); // đang là Chiêu một
  await expect(attack).toHaveText('U');
  await expect(skill).toHaveText(before ?? '');
  await expect(attack).toBeFocused();
  await shot(page, '03-rebind');
  await page.reload();
  await pass(page);
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await panel.locator('.tabs button').nth(1).click();
  await expect(attack).toHaveText('U');
  const raw = await page.evaluate(() => JSON.stringify(localStorage));
  expect(raw).not.toMatch(/[À-ỹ]/);
});

test('chữ trong game không bôi đen, không sao chép được', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Control+A');
  await page.mouse.move(200, 200);
  await page.mouse.down();
  await page.mouse.move(1200, 700, { steps: 5 });
  await page.mouse.up();
  expect(await page.evaluate(() => String(getSelection()))).toBe('');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#frame button') ?? document.querySelector('#frame')!).userSelect)).toBe('none');
});
