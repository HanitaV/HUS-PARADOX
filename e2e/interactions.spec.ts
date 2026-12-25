import { expect, test, type Page } from '@playwright/test';
import type { InteractionKind } from '../src/contract/story';
import { firstInteract, firstOf } from './content';
import { KEYBOARD, MOUSE, holdKey } from './manual';
import { noMissingKeys, openAt, screen, shot, watchErrors } from './helpers';
import { KEY } from './keys';

for (const [way, table] of [['phím', KEYBOARD], ['chuột', MOUSE]] as const) {
  for (const [kind, act] of Object.entries(table) as [InteractionKind, (p: Page) => Promise<void>][]) {
    const node = firstInteract(kind);
    test(`thao tác ${kind} bằng ${way}`, async ({ page }) => {
      test.skip(!node, `nội dung chưa có thao tác ${kind}`);
      const clean = watchErrors(page);
      await openAt(page, node as string);
      await expect(screen(page, `interact-${kind}`)).toBeVisible();
      await page.waitForTimeout(150);
      if (way === 'phím') await shot(page, `10-ix-${kind}`);
      // Bảng "xong" chỉ hiện 650 ms: canh trước khi làm.
      const finished = page.waitForSelector('.manip-panel.finished', { timeout: 20_000 });
      await act(page);
      await finished;
      if (way === 'phím') await shot(page, `11-ix-${kind}-done`);
      await page.waitForFunction((n) => window.__paradox.step()?.nodeId !== n, node);
      await noMissingKeys(page);
      clean();
    });
  }
}

test('nhả giữa chừng thì chưa tính', async ({ page }) => {
  const node = firstInteract('hold');
  test.skip(!node, 'nội dung chưa có thao tác hold');
  await openAt(page, node as string);
  await holdKey(page, KEY.Interact, 500);
  await page.waitForTimeout(600);
  await expect(page.locator('.manip-panel.finished')).toHaveCount(0);
});

test('lựa chọn có hệ quả phải xác nhận lần hai', async ({ page }) => {
  const node = firstOf('choice', (n) => n.type === 'choice' && n.options.some((o) => !!o.previewKeys?.length));
  test.skip(!node, 'nội dung chưa có lựa chọn kèm previewKeys');
  await openAt(page, node as string);
  await page.waitForTimeout(350);
  const at = await page.evaluate(() => {
    const s = window.__paradox.step();
    return s?.kind === 'choice' ? s.options.findIndex((o) => o.previewKeys?.length) : -1;
  });
  await page.locator('.choice .stack .btn').nth(at).click();
  await expect(page.locator('.choice li').first()).toBeVisible();
  expect(await page.evaluate(() => window.__paradox.step()?.nodeId)).toBe(node);
  await shot(page, '12-choice-preview');
  await page.locator('.choice .pair .btn').last().click();
  await page.waitForFunction((n) => window.__paradox.step()?.nodeId !== n, node);
});

test('phần thưởng đưa ba thẻ và nhận được', async ({ page }) => {
  const node = firstOf('reward');
  test.skip(!node, 'nội dung chưa có nút reward');
  await openAt(page, node as string);
  await expect(page.locator('.card')).toHaveCount(3);
  await shot(page, '13-reward');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.waitForFunction((n) => window.__paradox.step()?.nodeId !== n, node);
  await noMissingKeys(page);
});

for (const scope of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']) {
  test(`màn kết ${scope} rồi credits rồi về menu`, async ({ page }) => {
    const node = firstOf('ending', (n) => n.id.startsWith(`${scope}.`));
    test.skip(!node, `chưa có nút kết ${scope}`);
    await openAt(page, node as string);
    await expect(screen(page, 'ending')).toBeVisible();
    await shot(page, `14-ending-${scope}`);
    await page.keyboard.press('Enter');
    await expect(screen(page, 'credits')).toBeVisible();
    if (scope === 'a1') await shot(page, '15-credits');
    await page.keyboard.press('Enter');
    await expect(screen(page, 'main-menu')).toBeVisible();
    await noMissingKeys(page);
  });
}
