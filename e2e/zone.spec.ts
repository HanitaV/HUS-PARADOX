/** Khu rộng ở vỏ: quầy đổi đồ, bình trà, lưu giữa khu, dấu trên HUD, dụng cụ trên tay cầm. */
import { expect, test, type Page } from '@playwright/test';
import { nodes } from './content';
import { noMissingKeys, open, openAt, pass, screen, shot, watchErrors } from './helpers';

const zoneNode = nodes.find((n) => n.type === 'room' && n.roomId === 'room.pro.zone_t1')?.id ?? 'pro.khu.02';
const snap = (page: Page) => page.evaluate(() => window.__paradox.snapshot());
const profile = (page: Page) => page.evaluate(() => window.__paradox.profile());
const state = (page: Page) => page.evaluate(() => window.__paradox.state());
const hurt = (hp: number, more: object = {}) => ({ zones: { 'zone.pro.t1': { layoutSeed: 1, party: [{ id: 'an', hp, grey: 0 }], ...more } } });
const huge = (page: Page) => page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textScale: 'huge', textSpeed: 'instant' })));
const fakePad = (page: Page) => page.addInitScript(() => {
  const pad = { index: 0, id: 'fake', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  Object.assign(window, { fakePad: pad });
  navigator.getGamepads = () => [pad as unknown as Gamepad];
});
type Pad = { axes: number[]; buttons: { pressed: boolean; value: number }[] };
const axis = (page: Page, i: number, v: number) => page.evaluate(([a, b]) => { (window as unknown as { fakePad: Pad }).fakePad.axes[a as number] = b as number; }, [i, v]);
const press = async (page: Page, i: number, hold = 70): Promise<void> => {
  const set = (v: boolean) => page.evaluate(([a, b]) => { (window as unknown as { fakePad: Pad }).fakePad.buttons[a as number] = { pressed: !!b, value: b ? 1 : 0 }; }, [i, v] as const);
  await set(true);
  await page.waitForTimeout(hold);
  await set(false);
  await page.waitForTimeout(90);
};
async function toShop(page: Page, extra: Record<string, unknown>, currency: number): Promise<void> {
  await openAt(page, zoneNode, extra, { currency, difficulty: 'easy' });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.evaluate(() => window.__paradox.autoplay({ prefer: 'zone.door.shop', speed: 16 }));
  await expect(screen(page, 'market')).toBeVisible({ timeout: 60_000 });
  await page.evaluate(() => window.__paradox.autoplay(null));
}
const inside = (page: Page) => page.evaluate(() => {
  const f = document.querySelector('#frame')?.getBoundingClientRect();
  return [...document.querySelectorAll('.market-panel, .market-panel .head, .market-panel .btn')].filter((e) => {
    const r = e.getBoundingClientRect();
    const across = f && r.left >= f.left - 1 && r.right <= f.right + 1 && e.scrollWidth <= e.clientWidth + 1;
    const down = e.closest('.market') || (f && r.top >= f.top - 1 && r.bottom <= f.bottom + 1);
    return !across || !down;
  }).map((e) => e.className);
});

test('quầy trong khu: xem, đổi nâng cấp, thay dụng cụ, lấy lại, rồi truyện đi tiếp với đồ mới', async ({ page }) => {
  test.setTimeout(120_000);
  const clean = watchErrors(page);
  await huge(page);
  await toShop(page, { runTools: ['tool.gie_lau', 'tool.hop_phan'], runUpgrades: ['up.thuoc_chia_khoang'] }, 90);
  const shop = screen(page, 'market');
  const have = (await profile(page))?.currency as number;
  await expect(shop.locator('.item-row').first()).toBeFocused();
  await shot(page, '40-market');
  expect(await inside(page)).toEqual([]);

  const up = shop.locator('.item-row[data-id^="up."]').first();
  const upId = await up.getAttribute('data-id') as string;
  await up.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(shop.locator(`[data-id="${upId}"]`)).toHaveAttribute('data-state', 'owned');

  const tool = shop.locator('.item-row[data-id^="tool."][data-state="ready"]').first();
  const toolId = await tool.getAttribute('data-id') as string;
  await tool.focus();
  await page.keyboard.press('Enter');
  await expect(screen(page, 'market-slot')).toBeVisible();
  await shot(page, '41-market-slot');
  await page.keyboard.press('Enter'); // đặt món thứ nhất xuống
  await expect(shop.locator('[data-id="tool.gie_lau"]')).toHaveAttribute('data-state', 'ready');
  await shop.locator('[data-id="tool.gie_lau"]').scrollIntoViewIfNeeded();
  await shot(page, '42-market-after');
  expect(await inside(page)).toEqual([]);
  await noMissingKeys(page);
  await page.keyboard.press('Escape');
  await page.waitForFunction((n) => window.__paradox.step()?.nodeId !== n, zoneNode);
  const s = await state(page);
  expect(s?.runTools).toEqual([toolId, 'tool.hop_phan']);
  expect(s?.runUpgrades).toContain(upId);
  expect((await profile(page))?.currency).toBeLessThan(have);
  // Tắt máy ngay sau khi rời quầy: đồ và trang nháp cùng còn.
  const left = (await profile(page))?.currency;
  await page.waitForTimeout(400);
  await page.reload();
  await pass(page);
  await page.keyboard.press('Enter');
  await screen(page, 'slots').locator('[data-id="continue-slot1"]').click();
  await page.waitForFunction(() => window.__paradox.step() !== null);
  expect((await state(page))?.runTools).toEqual([toolId, 'tool.hop_phan']);
  expect((await profile(page))?.currency).toBe(left);
  clean();
});

test('quầy trong khu: chỉ dùng tay cầm', async ({ page }) => {
  test.setTimeout(120_000);
  await fakePad(page);
  await toShop(page, {}, 60);
  const shop = screen(page, 'market');
  const first = shop.locator('.item-row').first();
  await expect(first).toBeFocused();
  await press(page, 13);
  await expect(shop.locator('.item-row').nth(1)).toBeFocused();
  await press(page, 12);
  await press(page, 0);
  await expect(screen(page, 'confirm-buy')).toBeVisible();
  await press(page, 13);
  await press(page, 0);
  await expect(first).toHaveAttribute('data-state', 'owned');
  await press(page, 1);
  await page.waitForFunction((n) => window.__paradox.step()?.nodeId !== n, zoneNode);
});

test('tay cầm: cần phải lên dùng dụng cụ, xuống đổi ô, giữ xuống + lên uống trà', async ({ page }) => {
  const clean = watchErrors(page);
  await fakePad(page);
  await openAt(page, zoneNode, { runTools: ['tool.thuoc_dai', 'tool.gie_lau'], companion: null, ...hurt(30) }, { difficulty: 'normal' });
  await expect(screen(page, 'battle')).toBeVisible();
  await expect(page.locator('.hud-hint')).toBeVisible();
  await expect(page.locator('.hud .flask')).toHaveAttribute('data-left', '1');
  await shot(page, '43-flask-hint');
  await page.waitForTimeout(300);
  await axis(page, 3, 1);
  await expect.poll(async () => (await snap(page))?.tools?.selected).toBe(1);
  await axis(page, 3, 0);
  await page.waitForTimeout(100);
  await axis(page, 3, -1);
  await expect.poll(async () => (await snap(page))?.tools?.slots[1]?.cd ?? 0).toBeGreaterThan(0);
  await axis(page, 3, 0);
  await page.waitForTimeout(900);
  await axis(page, 1, 1);
  await page.waitForTimeout(100);
  await axis(page, 3, -1);
  await expect.poll(async () => (await snap(page))?.flask?.left).toBe(0);
  await axis(page, 3, 0);
  await axis(page, 1, 0);
  expect((await snap(page))?.teams[0]?.members[0]?.hp).toBeGreaterThan(30);
  await expect(page.locator('.hud .flask')).toHaveAttribute('data-left', '0');
  await noMissingKeys(page);
  clean();
});

test('thoát giữa khu rồi vào lại: đúng ô, đúng máu, đúng dụng cụ, đúng số trà', async ({ page }) => {
  test.setTimeout(120_000);
  const clean = watchErrors(page);
  await openAt(page, zoneNode, { runTools: ['tool.gie_lau'], ...hurt(61) }, { difficulty: 'easy', currency: 5 });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.evaluate(() => window.__paradox.autoplay({ prefer: 'zone.door.exit', speed: 8, until: 900 }));
  await page.waitForFunction(() => (window.__paradox.battle()?.tick ?? 0) >= 900, null, { timeout: 60_000 });
  const before = (await snap(page))?.zoneSave;
  const money = (await profile(page))?.currency;
  expect(before?.seenCells?.length).toBeGreaterThan(1);
  await page.keyboard.press('Escape');
  await screen(page, 'pause').getByRole('button').last().click();
  await expect(screen(page, 'main-menu')).toBeVisible();
  await page.reload();
  await pass(page);
  await page.keyboard.press('Enter');
  await screen(page, 'slots').locator('[data-id="continue-slot1"]').click();
  await expect(screen(page, 'battle')).toBeVisible();
  await page.waitForFunction(() => (window.__paradox.battle()?.tick ?? 0) > 2);
  const now = await snap(page);
  const an = now?.entities.find((e) => e.id === now.teams[0]?.members[now.teams[0].active]?.entityId);
  expect(Math.abs((an?.x ?? 0) + (an?.w ?? 0) / 2 - (before?.at?.x ?? 0))).toBeLessThan(12);
  expect(Math.abs((an?.y ?? 0) + (an?.h ?? 0) - (before?.at?.y ?? 0))).toBeLessThan(12);
  expect(now?.zone?.cells.filter((c) => c.seen).map((c) => c.i)).toEqual(expect.arrayContaining(before?.seenCells ?? []));
  // Người đã gục vào lại với 20% máu (src/sim/ext/README.md); người còn đứng giữ đúng số máu.
  const members = now?.teams[0]?.members ?? [];
  expect(members.map((m) => m.hp)).toEqual(before?.party?.map((m, i) => m.hp || Math.ceil((members[i]?.maxHp ?? 0) * 0.2)));
  expect(now?.flask?.left).toBe(before?.flask);
  expect(now?.tools?.slots[0]?.id).toBe('tool.gie_lau');
  expect((await profile(page))?.currency).toBe(money);
  clean();
});

test('HUD: cộng hưởng, tinh nhuệ, cửa có kẻ canh', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  // Đứng sẵn trước cửa có kẻ canh ở mức khó (bố cục 4: cửa x=860, tinh nhuệ x=912).
  await page.evaluate(() => localStorage.setItem('paradox.replay.v1', JSON.stringify({
    contract: 1, inputs: Array.from({ length: 4000 }, () => [0]), checkpoints: [],
    config: {
      mode: 'story', seed: 5, roomId: 'room.pro.zone_t1', difficulty: 'hard', storyFlags: {}, tools: ['tool.hop_phan', 'tool.gie_lau'], flask: 3,
      teams: [{ control: 'p1', members: ['an'], upgrades: ['up.thuoc_chia_khoang', 'up.day_keo_dai'] }], zone: { layoutSeed: 4, flask: 1, at: { x: 810, y: 236 } },
    },
  })));
  await page.goto('/?debug=1&replay=last');
  await expect(page.locator('.toolbar .resonant')).toHaveCount(1);
  await expect(page.locator('.toolbar .resonant')).toHaveAttribute('data-tool', 'tool.hop_phan');
  await expect(page.locator('.flask .tally')).toHaveText('1/3');
  await expect(page.locator('.hud .prompt.locked')).toContainText('Có kẻ canh cửa');
  await expect(page.locator('.hud .elite:visible').first()).toHaveText('Tinh nhuệ');
  await expect(page.locator('.hud .prompt.locked .cap')).toBeHidden();
  await shot(page, '44-guarded');
  await noMissingKeys(page);
  clean();
});

test('HUD: Vy và Phong có dòng trạng thái riêng, Quang có thanh đà', async ({ page }) => {
  await open(page);
  await page.evaluate(() => localStorage.setItem('paradox.replay.v1', JSON.stringify({
    contract: 1, inputs: Array.from({ length: 4000 }, () => [0, 0]), checkpoints: [],
    config: { mode: 'duel', seed: 5, roomId: 'arena.phong_hamic', teams: [{ control: 'p1', members: ['vy', 'an'] }, { control: 'p2', members: ['phong', 'quang'] }] },
  })));
  await page.goto('/?debug=1&replay=last');
  await expect(page.locator('.extras.t0 .form')).toHaveText('Dạng rễ');
  await expect(page.locator('.extras.t1 .form')).toHaveText('Còn nhảy trên không');
  await expect(page.locator('.form .gauge')).toHaveCount(0);
  await shot(page, '45-forms');
});

test('bàn HAMIC sau khi gục có quầy trang nháp; rời quầy thì vẫn ở bàn', async ({ page }) => {
  const clean = watchErrors(page);
  await huge(page);
  await openAt(page, 'pro.sap.02', { deaths: 1 }, { currency: 20 });
  const desk = screen(page, 'interact-press');
  await expect(desk).toBeVisible();
  await shot(page, '46-desk');
  await desk.locator('[data-id="desk-shop"]').click();
  await expect(screen(page, 'shop')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(screen(page, 'shop')).toHaveCount(0);
  await expect(desk.locator('[data-id="desk-shop"]')).toBeFocused();
  expect(await desk.locator('.panel').evaluate((e) => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
  await desk.locator('.device-buttons .btn').nth(1).click();
  await page.waitForFunction(() => window.__paradox.step()?.nodeId !== 'pro.sap.02');
  clean();
});
