import { expect, test, type Page } from '@playwright/test';
import { Btn } from '../src/contract/sim';
import { firstOf } from './content';
import { noMissingKeys, openAt, screen, shot, watchErrors } from './helpers';

const hold = (page: Page, mask: number) => page.evaluate((m) => window.__paradox.inject(0, m), mask);
const roomNode = (id: string) => firstOf('room', (n) => n.type === 'room' && n.roomId === id);
const leftNode = (page: Page, node: string, timeout = 60_000) =>
  page.waitForFunction((n) => window.__paradox.step()?.nodeId !== n, node, { timeout });

test('phòng đi bộ: tới lối ra thì truyện đi tiếp', async ({ page }) => {
  const node = roomNode('room.pro.t1_di');
  test.skip(!node, 'nội dung chưa có room.pro.t1_di');
  const clean = watchErrors(page);
  await openAt(page, node as string, { companion: null, recruited: [] });
  await expect(screen(page, 'battle')).toBeVisible();
  await hold(page, Btn.Right);
  await page.waitForSelector('.prompt:not([hidden]) kbd');
  await shot(page, '16-room-prompt');
  await leftNode(page, node as string);
  await noMissingKeys(page);
  clean();
});

test('thua phòng: hiện màn sập rồi quay lại truyện', async ({ page }) => {
  test.setTimeout(150_000);
  const node = roomNode('room.pro.gt');
  test.skip(!node, 'nội dung chưa có room.pro.gt');
  const clean = watchErrors(page);
  await openAt(page, node as string, { companion: null, recruited: [] });
  await expect(screen(page, 'battle')).toBeVisible();
  await expect(screen(page, 'collapse')).toBeVisible({ timeout: 120_000 });
  await shot(page, '17-collapse');
  // Sau màn sập là màn tỉnh dậy ở HAMIC. Màn này bỏ qua cú bấm trong 400 ms đầu (chống bấm nhầm).
  await expect(screen(page, 'wake')).toBeVisible();
  await page.waitForTimeout(500);
  await screen(page, 'wake').locator('[data-id="go"]').click();
  await leftNode(page, node as string);
  await noMissingKeys(page);
  clean();
});

test('D1: đứng trước ổ cắm thấy hệ quả, nhả nút thì chưa cắm', async ({ page }) => {
  const node = roomNode('room.pro.cau_dao');
  test.skip(!node, 'nội dung chưa có room.pro.cau_dao');
  const clean = watchErrors(page);
  await openAt(page, node as string);
  await expect(screen(page, 'battle')).toBeVisible();
  // Đi tới bộ lưu điện, nhấc lên, rồi tới ổ cắm đầu tiên.
  const go = (want: 'pickup' | 'socket') => page.waitForFunction((w) => {
    const s = window.__paradox.snapshot();
    const an = s?.entities.find((e) => e.kind === 'fighter' && !(e.flags & 128));
    if (!s || !an) return false;
    const near = s.interacts.find((i) => i.inRange);
    const carrying = (an.flags & 32) !== 0;
    if (w === 'pickup' ? carrying : near && carrying) { window.__paradox.inject(0, 0); return true; }
    const prop = s.entities.find((e) => e.defId === 'prop.bo_luu_dien');
    const socket = s.interacts[0];
    const x = w === 'pickup' ? (prop ? prop.x + prop.w / 2 : an.x) : (socket?.x ?? an.x);
    const d = x - (an.x + an.w / 2);
    const tap = s.tick % 20 < 3 ? 8192 : 0;
    window.__paradox.inject(0, Math.abs(d) < 8 ? tap : (d > 0 ? 2 : 1) | (w === 'pickup' && Math.abs(d) < 24 ? tap : 0));
    return false;
  }, want, { timeout: 40_000 });
  await go('pickup');
  await go('socket');
  await expect(page.locator('.preview:not([hidden]) p').first()).toBeVisible();
  await hold(page, Btn.Interact);
  await page.waitForTimeout(400);
  await shot(page, '18-d1-preview');
  await hold(page, 0);
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.__paradox.step()?.nodeId)).toBe(node);
  await hold(page, Btn.Interact);
  await leftNode(page, node as string, 20_000);
  clean();
});

for (const mode of ['message', 'tape', 'pencil', 'ink'] as const) {
  test(`khung thoại kiểu ${mode}`, async ({ page }) => {
    const node = firstOf('line', (n) => n.type === 'line' && n.stage?.mode === mode) ?? firstOf('narrate', (n) => n.type === 'narrate' && n.stage?.mode === mode);
    test.skip(!node, `nội dung chưa có kiểu ${mode}`);
    await openAt(page, node as string);
    await expect(page.locator(`.talk.mode-${mode}.full`)).toBeVisible();
    await shot(page, `19-talk-${mode}`);
  });
}

test('khoảng lặng: giữ nút thì bỏ qua', async ({ page }) => {
  const node = firstOf('beat', (n) => n.type === 'beat' && n.ms >= 1200);
  test.skip(!node, 'nội dung chưa có beat đủ dài');
  await openAt(page, node as string);
  await expect(page.locator('.talk')).toBeHidden();
  await page.waitForTimeout(80);
  await page.keyboard.down('Space');
  await leftNode(page, node as string, 1000);
  await page.keyboard.up('Space');
});
