/** Hệ mới của vỏ: lời ghi hư cấu, mức khó, vòng lặp, quầy trang nháp, sổ manh mối. */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { nodes } from './content';
import { noMissingKeys, open, openAt, pass, screen, shot, watchErrors } from './helpers';
import { KEY, layoutChosen } from './keys';

const nodeOf = (room: string) => nodes.find((n) => n.type === 'room' && n.roomId === room)?.id as string;
const profile = (page: Page) => page.evaluate(() => window.__paradox.profile());

test('lời ghi hư cấu: lần đầu chờ bấm, lần sau rút gọn', async ({ page }) => {
  const clean = watchErrors(page);
  await layoutChosen(page);
  await page.goto('/?e2e=1');
  const notice = screen(page, 'notice');
  await expect(notice).toContainText('hư cấu');
  await expect(notice).toContainText('CLB Toán Tin HAMIC'); // lời ghi nay ghi CLB bảo trợ, tên trường viết gọn là ĐHQGHN
  await page.waitForTimeout(3200);
  await expect(notice).toBeVisible();
  await shot(page, '30-notice');
  await page.keyboard.press('Enter');
  await expect(screen(page, 'main-menu')).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-screen="notice"][data-short="true"]')).toBeVisible();
  await expect(screen(page, 'main-menu')).toBeVisible({ timeout: 8000 });
  await noMissingKeys(page);
  clean();
});

test('chọn mức khó khi tạo bản lưu, đổi ở HAMIC, truyền vào sim; đối kháng chọn mức máy', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  await page.keyboard.press('Enter');
  await expect(screen(page, 'slots')).toBeVisible();
  await page.keyboard.press('Enter');
  const dialog = screen(page, 'difficulty');
  await expect(dialog.locator('.level')).toHaveCount(4);
  await expect(dialog.locator('[data-id="diff-normal"]')).toBeFocused();
  await expect(dialog.locator('[data-id="diff-paradox"]')).toHaveAttribute('aria-disabled', 'true');
  await shot(page, '31-difficulty');
  await dialog.locator('[data-id="diff-easy"]').click();
  await page.waitForFunction(() => window.__paradox.step() !== null);
  expect((await profile(page))?.difficulty).toBe('easy');

  await openAt(page, nodeOf('room.pro.hamic'), {}, { difficulty: 'hard', unlocks: ['unlock.map_shop', 'unlock.start_thuoc_dai'] });
  await expect(screen(page, 'battle')).toBeVisible();
  await expect(page.locator('.hud .clock')).toContainText('vòng 1');
  await page.waitForFunction(() => (window.__paradox.battle()?.tick ?? 0) > 5);
  expect(await page.evaluate(() => window.__paradox.replay()?.config)).toMatchObject({ difficulty: 'hard', tools: ['tool.thuoc_dai'] });
  await expect(page.locator('.hud .toolbar [data-tool="tool.thuoc_dai"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await screen(page, 'pause').locator('[data-id="difficulty"]').click();
  await screen(page, 'difficulty').locator('[data-id="diff-normal"]').click();
  expect((await profile(page))?.difficulty).toBe('normal');
  await screen(page, 'pause').getByRole('button').last().click();
  await expect(screen(page, 'main-menu')).toBeVisible();

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const pick = screen(page, 'team-select');
  await pick.locator('[data-id="ai"]').click();
  await pick.locator('[data-id="start"]').click();
  await page.waitForFunction(() => (window.__paradox.battle()?.tick ?? 0) > 5);
  expect(await page.evaluate(() => window.__paradox.replay()?.config.difficulty)).toBe('hard');
  await noMissingKeys(page);
  clean();
});

test('tử trận: sang vòng mới, giữ một nửa trang nháp, lời không lặp, mua ở quầy', async ({ page }) => {
  test.setTimeout(150_000);
  const clean = watchErrors(page);
  await openAt(page, nodeOf('room.pro.gt'), {}, { currency: 61 });
  // Số vòng lấy từ StoryState.deaths.
  const die = async () => {
    await expect(screen(page, 'battle')).toBeVisible();
    await page.evaluate(() => window.__paradox.autoplay({ speed: 16, idle: true }));
    await screen(page, 'wake').waitFor({ timeout: 60_000 });
    await page.evaluate(() => window.__paradox.autoplay(null));
  };
  await die();
  expect(await profile(page)).toMatchObject({ currency: 30 });
  expect(await page.evaluate(() => window.__paradox.state()?.deaths)).toBe(1);
  const wake = screen(page, 'wake');
  await expect(wake).toContainText('vòng 2');
  const first = await wake.locator('.lines p').allTextContents();
  expect(first).toHaveLength(1); // truyện tự kể cảnh tỉnh dậy ở HAMIC ngay sau: màn này rút gọn
  await shot(page, '32-wake');

  await wake.locator('[data-id="wake-shop"]').click();
  const shop = screen(page, 'shop');
  await expect(shop.locator('[data-id="unlock.flask_1"]')).toHaveAttribute('data-state', 'ready');
  await expect(shop.locator('[data-id="unlock.map_secret"]')).toHaveAttribute('data-state', 'locked');
  await expect(shop.locator('[data-id="unlock.shortcut_pro"]')).toHaveAttribute('data-state', 'poor');
  await expect(shop.locator('[data-id="unlock.keep_40"]')).toHaveCount(0); // mức thường đã giữ sẵn một nửa
  await shop.locator('[data-id="unlock.map_shop"]').click();
  await screen(page, 'confirm-buy').getByRole('button').last().click();
  await expect(shop.locator('[data-id="unlock.map_shop"]')).toHaveAttribute('data-state', 'owned');
  await expect(shop.locator('[data-id="unlock.map_shop"]')).toBeFocused();
  await shot(page, '33-shop');
  expect(await profile(page)).toMatchObject({ currency: 10, unlocks: ['unlock.map_shop'] });
  await page.keyboard.press('Escape');
  await wake.locator('[data-id="go"]').click();

  // Gục lần nữa: không câu nào lặp.
  for (let i = 0; i < 80 && !(await screen(page, 'battle').count()); i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await die();
  const second = await wake.locator('.lines p').allTextContents();
  expect(second.filter((line) => first.includes(line))).toEqual([]);
  const lines = (await profile(page))?.lines ?? [];
  expect(new Set(lines).size).toBe(lines.length);
  await noMissingKeys(page);
  clean();
});

test('thắng phòng đánh được thưởng trang nháp; xuất bản lưu kèm hồ sơ', async ({ page }) => {
  test.setTimeout(150_000);
  await openAt(page, nodeOf('room.pro.t1_danh'), {}, { currency: 1 });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.evaluate(() => window.__paradox.autoplay({ speed: 16 }));
  await expect.poll(async () => (await profile(page))?.currency ?? 0, { timeout: 90_000 }).toBeGreaterThan(1);
  await page.evaluate(() => window.__paradox.autoplay(null));
  expect((await profile(page))?.currency).toBe(5);
  await page.reload();
  await pass(page);
  await page.keyboard.press('Enter');
  const wait = page.waitForEvent('download');
  await screen(page, 'slots').locator('[data-id="export-slot1"]').click();
  const file = JSON.parse(readFileSync(await (await wait).path(), 'utf8')) as { profile: unknown };
  expect(file.profile).toMatchObject({ currency: 5 });
});

test('sổ manh mối: ba mức, dây chỉ nối khi đủ, dấu mới, đọc được ở cỡ chữ lớn nhất', async ({ page }) => {
  const clean = watchErrors(page);
  await page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textScale: 'huge' })));
  await openAt(page, 'pro.ham.02', { evidence: { 'ev.msg_from_an': 'confirmed', 'ev.two_clocks': 'inferred' } });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.keyboard.press(KEY.Journal);
  const book = screen(page, 'journal');
  await expect(book.locator('[data-id="clue.tin_0003"]')).toHaveAttribute('data-level', '2');
  await expect(book.locator('[data-id="clue.hours"]')).toHaveAttribute('data-level', '1');
  await expect(book.locator('[data-id="clue.two_buttons"]')).toHaveAttribute('data-level', '0');
  await expect(book.locator('[data-id="clue.ranking"]')).toHaveCount(0);
  await expect(book.locator('.wires line')).toHaveCount(1);
  await expect(book.locator('.clue.new')).toHaveCount(2);
  await expect(book.locator('.clue:focus')).toHaveCount(1);
  await shot(page, '34-journal');
  const before = await book.locator('.clue:focus').getAttribute('data-id');
  await page.keyboard.press('ArrowRight');
  expect(await book.locator('.clue:focus').getAttribute('data-id')).not.toBe(before);
  expect(await book.locator('.panel').evaluate((e) => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(book).toHaveCount(0);
  await page.keyboard.press('Escape');
  await screen(page, 'pause').locator('[data-id="journal"]').click();
  await expect(book.locator('.clue')).not.toHaveCount(0);
  await expect(book.locator('.clue.new')).toHaveCount(0);
  // Cả giữa lời thoại.
  await openAt(page, nodes.find((n) => n.type === 'line' && n.id.startsWith('pro.'))?.id as string);
  await expect(screen(page, 'story')).toBeVisible();
  await page.keyboard.press(KEY.Journal);
  await expect(book).toBeVisible();
  await page.keyboard.press(KEY.Journal);
  await expect(book).toHaveCount(0);
  await noMissingKeys(page);
  clean();
});

test('khu rộng: bản đồ thu nhỏ vẽ từ snapshot.zone', async ({ page }) => {
  // Truyện chưa dẫn tới khu nào: mở thẳng bằng bản ghi phát lại (chỉ có ở ?debug=1).
  const clean = watchErrors(page);
  await open(page);
  await page.evaluate(() => localStorage.setItem('paradox.replay.v1', JSON.stringify({
    contract: 1, inputs: Array.from({ length: 1200 }, () => [0]), checkpoints: [],
    config: { mode: 'story', seed: 5, roomId: 'room.a.zone_luu_tru', teams: [{ control: 'p1', members: ['an'] }], storyFlags: {} },
  })));
  await page.goto('/?debug=1&replay=last');
  await expect(page.locator('.hud .minimap rect.at')).toHaveCount(1);
  await shot(page, '35-minimap');
  clean();
});

test('cài đặt âm thanh: ba thanh âm lượng, mono, giảm âm chói, giữ qua tải lại', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  const panel = screen(page, 'settings');
  const openSettings = () => screen(page, 'main-menu').getByRole('button').nth(2).click();
  await openSettings();
  await expect(panel.locator('input[type="range"]')).toHaveCount(3);
  await panel.locator('[data-id="musicVolume"]').fill('25');
  await panel.locator('[data-id="mono"]').click();
  await panel.locator('[data-id="softSound"]').click();
  await page.reload();
  await pass(page);
  await openSettings();
  await expect(panel.locator('[data-id="musicVolume"]')).toHaveValue('25');
  expect(await page.evaluate(() => window.__paradox.settings())).toMatchObject({ musicVolume: 0.25, mono: true, softSound: true });
  await noMissingKeys(page);
  clean();
});
