/** Bố cục phím: màn chọn lần đầu, ba bộ có sẵn, hồ sơ Cốt truyện và Đối kháng tách nhau, chuyển cài đặt cũ. */
import { expect, test, type Page } from '@playwright/test';
import { PRESETS, defaultBindings, presetKeys, type PresetId } from '../src/input/bindings';
import { nodes } from './content';
import { entered, noMissingKeys, open, openAt, screen, shot, watchErrors } from './helpers';
import { DUEL_KEYS, KEY } from './keys';

const room = nodes.find((n) => n.type === 'room' && n.roomId === 'room.pro.zone_t1')?.id ?? 'pro.khu.02';
const AT = 'paradox.settings.v1';
const card = (page: Page, id: PresetId) => screen(page, 'layout').locator(`.layout-card[data-id="${id}"]`);
/** Mở game mà không đánh dấu sẵn, đứng ở màn ngay sau lời ghi hư cấu. */
async function boot(page: Page, stored?: object): Promise<void> {
  if (stored) await page.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [AT, JSON.stringify(stored)] as const);
  await page.goto('/?e2e=1');
  await expect(screen(page, 'notice')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(screen(page, 'layout').or(screen(page, 'main-menu'))).toBeVisible();
}
const stateOf = (page: Page, team: 0 | 1) => page.evaluate((t) => window.__paradox.snapshot()?.entities.find((e) => e.kind === 'fighter' && e.team === t && !(e.flags & 128))?.state ?? '', team);
/** Giữ phím tới khi người trên sân vào trạng thái cần thấy. */
async function does(page: Page, key: string, state: RegExp, team: 0 | 1 = 0): Promise<void> {
  await expect.poll(() => stateOf(page, team), { message: `${key}: trước khi bấm` }).toMatch(/^(idle|run|walk)/);
  await page.keyboard.down(key);
  await expect.poll(() => stateOf(page, team), { intervals: [15], message: key }).toMatch(state);
  await page.keyboard.up(key);
}
const fits = (page: Page) => screen(page, 'layout').evaluate((root) => {
  const panel = root.querySelector('.panel') as HTMLElement;
  const f = (document.querySelector('#frame') as HTMLElement).getBoundingClientRect();
  const r = panel.getBoundingClientRect();
  const out: string[] = [];
  if (panel.scrollHeight > panel.clientHeight + 1 || panel.scrollWidth > panel.clientWidth + 1) out.push('bảng tràn');
  if (r.top < f.top || r.bottom > f.bottom) out.push('bảng ngoài khung');
  if (r.bottom > (document.querySelector('.fiction-badge') as HTMLElement).getBoundingClientRect().top) out.push('bảng đè dòng hư cấu');
  for (const c of root.querySelectorAll<HTMLElement>('.layout-card')) {
    const b = c.getBoundingClientRect();
    if (c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1) out.push(`thẻ ${c.dataset['id']} tràn`);
    const list = [...c.querySelectorAll('.layout-act')].map((e) => ({ t: e.textContent, r: e.getBoundingClientRect(), last: (e.lastElementChild as HTMLElement).getBoundingClientRect() }));
    for (const x of list) if (x.last.right > b.right || x.r.top < b.top || x.r.bottom > b.bottom || x.r.height > b.height / 6) out.push(`${x.t} lòi khỏi thẻ`);
    list.forEach((x, i) => { for (const y of list.slice(i + 1)) if (x.last.right > y.r.left + 1 && x.r.left < y.r.left && Math.abs(x.r.top - y.r.top) < 2) out.push(`${x.t} đè ${y.t}`); });
  }
  return out;
});

for (const scale of ['normal', 'huge'] as const) {
  test(`lần đầu mở game: chọn bố cục trước menu, bấm thử được (${scale})`, async ({ page }) => {
    const clean = watchErrors(page);
    await boot(page, { textScale: scale });
    const pick = screen(page, 'layout');
    await expect(pick.locator('.layout-card')).toHaveCount(3);
    await expect(card(page, 'hai_tay')).toBeFocused();
    // Phím đánh vốn cũng là phím chọn của menu: ở đây chỉ được sáng lên, không được chọn nhầm.
    await page.keyboard.down(KEY.Attack);
    await expect(card(page, 'hai_tay').locator('.layout-act.lit')).toHaveCount(1);
    await expect(card(page, 'hai_tay').locator('.layout-act.lit')).toContainText('Đánh');
    await expect(card(page, 'co_dien').locator('.layout-act.lit')).toContainText('Sổ manh mối');
    await expect(pick.locator('.layout-try')).toContainText('Đánh');
    expect(await fits(page)).toEqual([]);
    await shot(page, scale === 'huge' ? '90-layout-pick-huge' : '90-layout-pick');
    await page.keyboard.up(KEY.Attack);
    await expect(pick.locator('.lit')).toHaveCount(0);
    for (const key of ['Space', 'Tab', 'KeyF', 'Escape']) await page.keyboard.press(key);
    await expect(pick).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(card(page, 'co_dien')).toBeFocused();
    await noMissingKeys(page);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await expect(screen(page, 'main-menu')).toBeVisible();
    await page.reload();
    await expect(screen(page, 'main-menu')).toBeVisible({ timeout: 8000 });
    await expect(pick).toHaveCount(0);
    clean();
  });
}

for (const id of PRESETS) {
  test(`chọn ${id} rồi vào Cốt truyện: phím đánh ra đòn, phím né ra né`, async ({ page }) => {
    await boot(page);
    await card(page, id).click();
    await expect(screen(page, 'main-menu')).toBeVisible();
    const set = presetKeys(id);
    await openAt(page, room, { companion: 'quang' });
    await expect(screen(page, 'battle')).toBeVisible();
    await does(page, set.bindings.Attack[0], /^move:/);
    await does(page, set.bindings.Dodge[0], /dodge/);
    await page.keyboard.press(set.journalKey);
    await expect(screen(page, 'journal')).toBeVisible();
    await page.keyboard.press(set.journalKey);
    await expect(screen(page, 'journal')).toHaveCount(0);
    await page.keyboard.press('Escape');
    // Trợ giúp ở màn tạm dừng ghi đúng phím đang dùng.
    const label = { hai_tay: 'J', co_dien: 'F', mui_ten: 'X' }[id];
    await expect(screen(page, 'pause').locator('.help kbd').filter({ hasText: new RegExp(`^${label}$`) })).not.toHaveCount(0);
  });
}

const toDuel = async (page: Page) => { await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await expect(screen(page, 'team-select')).toBeVisible(); };

test('Đối kháng: đấu máy dùng phím Cốt truyện, hai người dùng bộ chia đôi', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  await toDuel(page);
  const pick = screen(page, 'team-select');
  await expect(pick.locator('.duel-keys')).toContainText('Hai tay');
  await expect(pick.locator('.duel-keys')).toContainText('đánh J');
  await pick.locator('[data-id="rival"]').click();
  await expect(pick.locator('.duel-keys')).toContainText('đánh F');
  await expect(pick.locator('.duel-keys')).toContainText('đánh Num 1');
  await shot(page, '90-layout-duel');
  await pick.locator('[data-id="start"]').click();
  await expect(screen(page, 'battle')).toBeVisible();
  await entered(page);
  await page.waitForTimeout(300);
  await does(page, DUEL_KEYS[0].Attack, /^move:/, 0);
  await does(page, DUEL_KEYS[1].Attack, /^move:/, 1);
  // K là phím phụ của người chơi 2: người 2 đánh, người 1 không né.
  await expect.poll(() => stateOf(page, 0)).toMatch(/^idle/);
  await does(page, 'KeyK', /^move:/, 1);
  expect(await stateOf(page, 0)).toMatch(/^(idle|hit|stun|move)/);
  await expect(page.locator('.actionbar.t0 [data-slot="attack"] kbd')).toHaveText('F');
  await page.keyboard.press('Escape');
  await screen(page, 'pause').getByRole('button').last().click();
  await toDuel(page);
  await pick.locator('[data-id="rival"]').click();
  await pick.locator('[data-id="start"]').click();
  await expect(screen(page, 'battle')).toBeVisible();
  await expect(page.locator('.actionbar.t0 [data-slot="attack"] kbd')).toHaveText('J');
  await noMissingKeys(page);
  clean();
});

test('tay cầm: màn chọn nói dùng được ngay; người thứ hai cầm tay cầm thì người thứ nhất giữ phím Cốt truyện', async ({ page }) => {
  await page.addInitScript(() => {
    const pad = { index: 0, id: 'fake', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    Object.assign(window, { fakePad: pad });
    navigator.getGamepads = () => [pad as unknown as Gamepad];
  });
  await boot(page, { textScale: 'huge' });
  await expect(screen(page, 'layout').locator('.layout-pad')).toContainText('Dùng được ngay');
  await page.evaluate(() => { const b = (window as unknown as { fakePad: { buttons: { pressed: boolean }[] } }).fakePad.buttons[2]; if (b) b.pressed = true; });
  await expect(screen(page, 'layout').locator('.layout-padkeys .lit')).toContainText('Đánh');
  expect(await fits(page)).toEqual([]);
  await shot(page, '90-layout-pick-pad');
  await page.evaluate(() => { const b = (window as unknown as { fakePad: { buttons: { pressed: boolean }[] } }).fakePad.buttons[2]; if (b) b.pressed = false; });
  await page.keyboard.press('Enter');
  await expect(screen(page, 'main-menu')).toBeVisible();
  await toDuel(page);
  await screen(page, 'team-select').locator('[data-id="rival"]').click();
  await expect(screen(page, 'team-select').locator('.duel-keys')).toContainText('dùng tay cầm');
  await screen(page, 'team-select').locator('[data-id="start"]').click();
  await expect(screen(page, 'battle')).toBeVisible();
  await entered(page);
  await page.waitForTimeout(300);
  await does(page, KEY.Dodge, /dodge/);
  await expect(page.locator('.actionbar.t1 [data-slot="attack"] kbd')).toHaveText('X');
});

test('Cài đặt: đổi bố cục, hỏi trước khi ghi đè phím tự gán, hai trang không lẫn nhau', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  const panel = screen(page, 'settings');
  const tab = (n: number) => panel.locator('.tabs button').nth(n);
  await tab(1).click();
  await expect(panel.locator('[data-id="layout"]')).toHaveText('Hai tay');
  await shot(page, '90-layout-settings');
  // Chưa tự gán gì thì đổi thẳng.
  await panel.locator('[data-id="layout"]').click();
  await expect(card(page, 'hai_tay')).toContainText('Đang dùng');
  await card(page, 'mui_ten').click();
  await expect(panel.locator('[data-id="layout"]')).toHaveText('Mũi tên');
  await expect(panel.locator('[data-id="layout"]')).toBeFocused();
  await expect(panel.locator('[data-id="Attack-0"]')).toHaveText('X');
  // Tự gán một phím: chỉ trang này đổi.
  await panel.locator('[data-id="Attack-0"]').click();
  await page.keyboard.press('KeyP');
  await expect(panel.locator('[data-id="layout"]')).toContainText('đã tự sửa');
  await tab(2).click();
  await expect(panel.locator('[data-id="p1-Attack-0"]')).toHaveText('F');
  await expect(panel.locator('[data-id="p2-Attack-1"]')).toHaveText('K');
  await shot(page, '90-layout-settings-duel');
  await panel.locator('[data-id="p1-Attack-0"]').click();
  await page.keyboard.press('KeyG');
  await expect(panel.locator('[data-id="p1-Skill1-0"]')).toHaveText('F');
  await tab(1).click();
  await expect(panel.locator('[data-id="Attack-0"]')).toHaveText('P');
  // Phím duy nhất của việc khác không bị lấy mất âm thầm.
  await panel.locator('[data-id="Guard-1"]').click();
  await page.keyboard.press('KeyP');
  await expect(page.locator('.toast.error')).toContainText('Đánh');
  await expect(panel.locator('[data-id="Attack-0"]')).toHaveText('P');
  await panel.locator('[data-id="layout"]').click();
  await card(page, 'co_dien').click();
  const sure = screen(page, 'confirm-layout');
  await expect(sure).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(card(page, 'mui_ten')).toBeVisible();
  await card(page, 'co_dien').click();
  await sure.getByRole('button').last().click();
  await expect(panel.locator('[data-id="layout"]')).toHaveText('Cổ điển');
  await expect(panel.locator('[data-id="journalKey"]')).toHaveText('J');
  await tab(2).click();
  await expect(panel.locator('[data-id="p1-Attack-0"]')).toHaveText('G');
  await noMissingKeys(page);
  clean();
});

test('cài đặt cũ: chưa tự đổi phím thì được hỏi, đã đổi thì giữ nguyên', async ({ page, context }) => {
  await boot(page, { textSpeed: 'instant', bindings: defaultBindings(), journalKey: 'KeyJ' });
  await expect(screen(page, 'layout')).toBeVisible();
  const mine = defaultBindings();
  mine[0].Attack = ['KeyP', ''];
  const other = await context.newPage();
  await other.addInitScript(([k, v]) => localStorage.setItem(k, v), [AT, JSON.stringify({ textScale: 'large', bindings: mine, journalKey: 'KeyJ' })] as const);
  await other.goto('/?e2e=1');
  await expect(screen(other, 'main-menu')).toBeVisible({ timeout: 8000 });
  await toDuel(other);
  await expect(screen(other, 'team-select').locator('.duel-keys')).toContainText('đánh P');
  await screen(other, 'team-select').locator('[data-id="rival"]').click();
  await expect(screen(other, 'team-select').locator('.duel-keys')).toContainText('Người chơi 1: đánh P');
});
