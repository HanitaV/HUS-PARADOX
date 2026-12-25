/** Màn tỉnh dậy đọc cờ truyện, manh mối bị mất, Đạt đi cùng. */
import { expect, test, type Page } from '@playwright/test';
import { nodes } from './content';
import { noMissingKeys, openAt, screen, shot, watchErrors } from './helpers';
import { KEY } from './keys';

const boss = nodes.find((n) => n.type === 'room' && n.roomId === 'room.pro.gt')?.id as string;
const die = (page: Page) => page.evaluate(() => window.__paradox.autoplay({ speed: 16, idle: true }));
const huge = (page: Page) => page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textScale: 'huge', textSpeed: 'instant' })));

test('sau cảnh lộ: số vòng cộng mười một, "Khởi động lại" phải giữ', async ({ page }) => {
  const clean = watchErrors(page);
  await huge(page);
  await openAt(page, boss, { flags: { 'a1.biet_dung_khi': true } });
  await expect(screen(page, 'battle')).toBeVisible();
  await die(page);
  const wake = screen(page, 'wake');
  await expect(wake).toBeVisible({ timeout: 60_000 });
  await page.evaluate(() => window.__paradox.autoplay(null));
  await expect(wake.locator('h2')).toContainText('vòng 13');
  const go = wake.locator('[data-id="go"]');
  await expect(go).toHaveText('Khởi động lại');
  await expect(go).toBeFocused();
  await shot(page, '61-wake-restart');
  await page.keyboard.press('Enter', { delay: 80 });
  await page.waitForTimeout(400);
  await expect(wake).toBeVisible();
  await page.keyboard.down('Enter');
  await expect(wake).toHaveCount(0, { timeout: 5_000 });
  await page.keyboard.up('Enter');
  await noMissingKeys(page);
  clean();
});

test('máy thu cạn pin rồi: gục thì không còn màn tỉnh dậy, không có câu băng', async ({ page }) => {
  await openAt(page, boss, { flags: { 'b1.biet_dung_khi': true, 'b1.het_pin': true } });
  await expect(screen(page, 'battle')).toBeVisible();
  const woke = page.evaluate(() => new Promise<boolean>((done) => {
    const id = setInterval(() => {
      if (window.__paradox.screens().includes('wake')) { clearInterval(id); done(true); }
      // Đã sang vòng sau và truyện đi tiếp mà không qua màn tỉnh dậy.
      else if ((window.__paradox.state()?.deaths ?? 0) > 0 && ['battle', 'story'].includes(window.__paradox.screens().at(-1) ?? '')) { clearInterval(id); done(false); }
    }, 16);
  }));
  await die(page);
  expect(await woke).toBe(false);
  expect(await page.evaluate(() => window.__paradox.profile()?.lines.filter((l) => /^loop\.(wake|tape|hamic)/.test(l)))).toEqual([]);
});

test('manh mối bị khóa trong ngăn 240: vẫn nhớ, hình khác, chữ khác', async ({ page }) => {
  const clean = watchErrors(page);
  await huge(page);
  await openAt(page, 'pro.ham.02', { flags: { 'a1.trong_ngan': true }, evidence: { 'ev.msg_from_an': 'confirmed', 'ev.two_clocks': 'confirmed' } });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.keyboard.press(KEY.Journal);
  const book = screen(page, 'journal');
  const tin = book.locator('[data-id="clue.tin_0003"]');
  await expect(tin).toHaveAttribute('data-lost', 'locked');
  await expect(tin).toHaveAttribute('data-level', '2');
  await expect(book.locator('[data-id="clue.hours"]')).not.toHaveAttribute('data-lost', /./);
  await expect(book.locator('[data-id="clue.two_buttons"]')).not.toHaveAttribute('data-lost', /./); // chưa biết thì chưa mất
  await tin.focus();
  await expect(book.locator('.detail')).toContainText('ngăn 240');
  await shot(page, '62-journal-lost');
  expect(await book.locator('.panel').evaluate((e) => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  await noMissingKeys(page);
  clean();
});

test('Đạt được chọn đi cùng như ba người kia và ra sân cùng An', async ({ page }) => {
  await openAt(page, 'pro.doi.04', { recruited: ['quang', 'linh', 'son', 'dat'], companion: null });
  const pick = screen(page, 'story');
  await expect(pick.getByRole('button', { name: /Đạt/ })).toBeVisible();
  await shot(page, '63-story-team');
  await page.waitForTimeout(350); // bảng chọn bỏ qua cú bấm trong 300 ms đầu
  await pick.getByRole('button', { name: /Đạt/ }).click();
  await expect.poll(() => page.evaluate(() => window.__paradox.state()?.companion)).toBe('dat');
  await openAt(page, boss, { recruited: ['dat'], companion: 'dat' });
  await expect(screen(page, 'battle')).toBeVisible();
  expect(await page.evaluate(() => window.__paradox.snapshot()?.teams[0]?.members.map((m) => m.defId))).toEqual(['an', 'dat']);
  await expect(page.locator('.actionbar [data-slot="tag"]')).toHaveAttribute('data-icon', 'icon/face.dat');
});

/** Chưa có nút truyện nào dùng `rewind` hay `{loop}`: thay ngay trong gói đã dựng, tại c1.mat.19 và câu trước nó. */
const patched = (page: Page, cap: number) => page.route(/\.(js|json)(\?|$)/, async (route) => {
  const res = await route.fetch();
  const body = (await res.text())
    .replace(/(["']?)clear\1:\s*(["'`])runUpgrades\2/g, `rewind:${cap}`)
    .replace(/((["'`])dlg\.c1\.mat\.17\2:\s*)(["'`])[^"'`]*\3/, '$1"Vòng {loop}, phiếu {ticket}."');
  await route.fulfill({ response: res, body });
});

test('effect rewind: An tự tua băng thì qua vòng thật, tới trần thì thôi; {loop} và {ticket} có số', async ({ page }) => {
  await patched(page, 1);
  await openAt(page, 'c1.mat.17', { runUpgrades: ['up.an.margin_note'] });
  const text = screen(page, 'story');
  await expect(text).toContainText('Vòng 1, phiếu 12.');
  const wake = screen(page, 'wake');
  // Chỉ bấm khi còn ở câu thoại. Bấm mãi thì một phím Enter đến sau nhịp lặng sẽ đóng luôn màn tỉnh dậy trước khi kịp thấy nó.
  await expect(async () => {
    if (await page.evaluate(() => window.__paradox.step()?.nodeId) === 'c1.mat.17') await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.__paradox.step()?.nodeId)).not.toBe('c1.mat.17');
  }).toPass({ timeout: 15_000 });
  await expect(wake).toBeVisible({ timeout: 15_000 });
  await expect(wake.locator('h2')).toContainText('vòng 2');
  expect(await page.evaluate(() => { const s = window.__paradox.state(); return [s?.deaths, s?.runUpgrades]; })).toEqual([1, []]);
  // Vòng đã tới trần: cùng nút đó không làm gì nữa.
  await openAt(page, 'c1.mat.17', { deaths: 1 });
  await expect(text).toContainText('Vòng 2, phiếu 13.');
  await expect(async () => { await page.keyboard.press('Enter'); expect(await page.evaluate(() => window.__paradox.state()?.flags['c1.dat_bac'])).toBe(true); }).toPass({ timeout: 15_000 });
  await expect(wake).toHaveCount(0);
  expect(await page.evaluate(() => window.__paradox.state()?.deaths)).toBe(1);
});
