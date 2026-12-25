import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { noMissingKeys, open, openAt, pass, screen, shot, watchErrors } from './helpers';
import { KEY } from './keys';

async function toSlots(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await screen(page, 'pause').getByRole('button').last().click();
  await expect(screen(page, 'main-menu')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(screen(page, 'slots')).toBeVisible();
}
async function importFile(page: Page, text: string): Promise<void> {
  const chooser = page.waitForEvent('filechooser');
  await page.locator('[data-id="import"]').click();
  await (await chooser).setFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(text, 'utf8') });
}

test('xuất ra tệp rồi nhập vào ô khác, chơi tiếp đúng nút', async ({ page }) => {
  const clean = watchErrors(page);
  await openAt(page, 'pro.ham.02', { companion: null, recruited: [] });
  await toSlots(page);
  const slots = screen(page, 'slots');
  const wait = page.waitForEvent('download');
  await slots.locator('[data-id="export-slot1"]').click();
  const file = await wait;
  expect(file.suggestedFilename()).toBe('hus-paradox-ô1.json');
  const text = readFileSync(await file.path(), 'utf8');
  expect(JSON.parse(text)).toMatchObject({ format: 'hus-paradox-save', formatVersion: 1, state: { saveVersion: 1, nodeId: 'pro.ham.02' } });
  await expect(page.locator('.toast').first()).toBeVisible();
  await importFile(page, text);
  await screen(page, 'import-slot').getByRole('button').nth(2).click();
  await expect(slots.locator('[data-id="continue-slot3"]')).toBeFocused();
  await shot(page, '22-slots-import');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__paradox.step()?.nodeId === 'pro.ham.02');
  await noMissingKeys(page);
  clean();
});

test('tệp hỏng, tệp lạ, tệp của bản mới hơn đều bị từ chối và không đụng ô nào', async ({ page }) => {
  await openAt(page, 'pro.ham.02', { companion: null, recruited: [] });
  await toSlots(page);
  const rows = () => page.locator('.slotrow .info').allTextContents();
  const before = await rows();
  for (const bad of ['{oops', '{"hello":1}', '{"format":"hus-paradox-save","formatVersion":1,"state":{"saveVersion":1}}', '{"format":"hus-paradox-save","formatVersion":1,"state":{"saveVersion":99}}']) {
    const n = await page.locator('.toast.error').count();
    await importFile(page, bad);
    await expect(page.locator('.toast.error')).toHaveCount(n + 1);
    await expect(screen(page, 'import-slot')).toHaveCount(0);
  }
  expect(await rows()).toEqual(before);
  await shot(page, '23-import-refused');
  await noMissingKeys(page);
});

test('xin giữ bản lưu đúng một lần, sau lần lưu đầu, rồi báo trạng thái', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { asked: number };
    w.asked = 0;
    navigator.storage.persisted = async () => false;
    navigator.storage.persist = async () => { w.asked++; return true; };
  });
  const asked = () => page.evaluate(() => (window as unknown as { asked: number }).asked);
  await open(page);
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-storage="unknown"]')).toBeVisible();
  expect(await asked()).toBe(0);
  await page.keyboard.press('Enter');
  await expect(screen(page, 'difficulty')).toBeVisible();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__paradox.step() !== null);
  await expect.poll(asked).toBe(1);
  await toSlots(page);
  await expect(page.locator('[data-storage="persisted"]')).toBeVisible();
  expect(await asked()).toBe(1);
});

test('?debug=1: nút phát lại trận gần nhất nằm ở màn Đối kháng, menu chính đúng bốn mục, chạy đúng băm', async ({ page }) => {
  await openAt(page, 'pro.ham.02', { companion: null, recruited: [] });
  await page.keyboard.down(KEY.Right);
  await page.waitForTimeout(1500);
  await page.keyboard.up(KEY.Right);
  await toSlots(page);
  await page.goto('/?debug=1');
  await pass(page);
  await expect(screen(page, 'main-menu').getByRole('button')).toHaveCount(5); // năm từ khi có Hướng dẫn và Giới thiệu
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await screen(page, 'team-select').locator('[data-id="replay-last"]').click();
  await expect(screen(page, 'battle')).toBeVisible();
  await page.waitForFunction(() => (window.__paradox.battle()?.tick ?? 0) > 80);
  expect(await page.evaluate(() => window.__paradox.battle()?.mismatches)).toBe(0);
});
