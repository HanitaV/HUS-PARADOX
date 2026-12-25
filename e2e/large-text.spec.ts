import { expect, test } from '@playwright/test';
import { firstOf, nodes } from './content';
import { entered, open, openAt, screen, shot } from './helpers';

test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textScale: 'huge', textSpeed: 'instant' }))));

const fits = (sel: string) => {
  const f = document.querySelector('#frame')?.getBoundingClientRect();
  return [...document.querySelectorAll(sel)].every((e) => {
    const r = e.getBoundingClientRect();
    return f && r.left >= f.left - 1 && r.right <= f.right + 1 && r.top >= f.top - 1 && r.bottom <= f.bottom + 1 && e.scrollWidth <= e.clientWidth + 1;
  });
};

test('cỡ chữ lớn nhất: chọn đội không tràn khung', async ({ page }) => {
  await open(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(screen(page, 'team-select')).toBeVisible();
  await shot(page, '22-huge-team');
  expect(await page.evaluate(fits, '.panel, .panel footer .btn, .fighter')).toBe(true);
  const [panel, foot] = await Promise.all([page.locator('.duel-pick').boundingBox(), page.locator('.duel-pick footer').boundingBox()]);
  expect((foot?.y ?? 0) + (foot?.height ?? 0)).toBeLessThan((panel?.y ?? 0) + (panel?.height ?? 0));
});

test('cỡ chữ lớn nhất: phần thưởng không tràn khung', async ({ page }) => {
  const node = firstOf('reward');
  test.skip(!node, 'nội dung chưa có nút reward');
  await openAt(page, node as string);
  await expect(page.locator('.card')).toHaveCount(3);
  await shot(page, '23-huge-reward');
  expect(await page.evaluate(fits, '.panel, .card')).toBe(true);
});
test('cỡ chữ lớn nhất: tạm dừng trong trận không tràn khung', async ({ page }) => {
  await open(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await screen(page, 'team-select').locator('[data-id="start"]').click();
  await expect(screen(page, 'battle')).toBeVisible();
  await entered(page);
  await page.waitForTimeout(400);
  await shot(page, '24-huge-hud');
  await page.keyboard.press('Escape');
  await expect(screen(page, 'pause')).toBeVisible();
  await shot(page, '25-huge-pause');
  expect(await page.evaluate(fits, '.panel, .panel .btn')).toBe(true);
});

for (const [textScale, width, height] of [['huge', 1440, 810], ['huge', 960, 540], ['large', 960, 540], ['normal', 960, 540]] as const) {
  test(`lời ghi đầu game vừa khung (${textScale}, ${width}×${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript((v) => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textScale: v })), textScale);
    await page.goto('/?e2e=1');
    await expect(page.locator('.notice p')).toHaveCount(4);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(fits, '.notice, .notice > *')).toBe(true);
    const [panel, go] = await Promise.all([page.locator('.notice').boundingBox(), page.locator('.notice .btn').boundingBox()]);
    expect((go?.y ?? 0) + (go?.height ?? 0)).toBeLessThan((panel?.y ?? 0) + (panel?.height ?? 0));
    // Nút không bị ép thấp hơn chữ của nó.
    expect(await page.locator('.notice .btn').evaluate((e) => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
  });
}

test('bảng lựa chọn: nhóm mang tên câu hỏi, bước xác nhận mô tả bằng hệ quả', async ({ page }) => {
  const node = nodes.find((n) => n.type === 'choice' && n.promptKey && n.options.some((o) => o.previewKeys?.length));
  test.skip(!node, 'nội dung chưa có lựa chọn kèm hệ quả');
  await openAt(page, node!.id);
  const ask = page.locator('.choice[role="group"]');
  await expect(ask).toHaveAccessibleName(await page.locator('.choice h2').innerText());
  await page.waitForTimeout(400);
  const opt = node!.type === 'choice' ? node!.options.find((o) => o.previewKeys?.length)!.id : '';
  await page.locator(`.choice [data-id="${opt}"]`).click();
  await expect(page.locator('.choice ul li').first()).toBeVisible();
  await expect(page.locator('.choice .btn').first()).toBeFocused();
  await expect(page.locator('.choice .btn').first()).toHaveAccessibleDescription(await page.locator('.choice ul li').first().innerText().then((x) => new RegExp(x.slice(0, 12).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))));
});
