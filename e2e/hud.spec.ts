/** Thanh hành động: đủ ô, số liệu chạy theo sim, nhãn theo thiết bị, không đè phần HUD khác, màn liệt kê đồ. */
import { expect, test, type Page } from '@playwright/test';
import { Btn } from '../src/contract/sim';
import { SETTINGS_VERSION, defaultKeys } from '../src/app/settings';
import { PRESETS, presetKeys } from '../src/input/bindings';
import { nodes } from './content';
import { noMissingKeys, open, openAt, screen, shot, watchErrors } from './helpers';

/** [mã phím, nhãn trên ô], lấy từ bố cục mặc định của game: đổi bố cục thì bảng này tự theo. */
const label = (code: string): [string, string] => [code, code === 'Space' ? 'Cách' : code.replace(/^(Key|Digit)/, '').replace(/^Numpad(?=\d)/, 'N')];
const story = presetKeys(PRESETS[0]).bindings;
const KEYS = {
  skill1: label(story.Skill1[0]),
  dodge: label(story.Dodge[0]),
  assist: label(story.Assist[0]),
  tool: label(story.Tool[0]),
  rebound: label('KeyZ'),
};
const node = (room: string) => nodes.find((n) => n.type === 'room' && n.roomId === room)?.id as string;
const zone = node('room.pro.zone_t1') ?? 'pro.khu.02';
/** Đã chọn bố cục phím từ trước, để màn chọn không chắn đường. */
const picked = { v: SETTINGS_VERSION, keys: { ...defaultKeys(), story: { ...defaultKeys().story, chosen: true } } };
const settings = (page: Page, s: object) => page.addInitScript((v) => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant', ...v })), { ...picked, ...s });
const full = { runTools: ['tool.thuoc_dai', 'tool.gie_lau'], runUpgrades: ['up.thuoc_chia_khoang', 'up.day_keo_dai'], companion: 'quang' };
const slot = (page: Page, id: string) => page.locator(`.actionbar.t0 [data-slot="${id}"]`);
const snap = (page: Page) => page.evaluate(() => window.__paradox.snapshot());

/** Cặp phần tử HUD đang hiện mà đè nhau, ô tràn khung và chữ phím bị cắt. */
const layout = (page: Page) => page.evaluate(() => {
  const seen = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > 0);
  const f = (document.querySelector('#frame') as HTMLElement).getBoundingClientRect();
  const mine = seen('.act, .flask, .chip');
  const others = seen('.minimap, .goal, .timer, .bossbar, .member, .res, .extras > *, .clock, .hud-hint, .caption, .toast, .room-title, .fiction-badge, .prompt, .preview, .sheets');
  const name = (e: HTMLElement) => e.dataset.slot ?? e.className;
  const hit = (a: HTMLElement, b: HTMLElement) => {
    const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
    return p.left < q.right - 0.5 && q.left < p.right - 0.5 && p.top < q.bottom - 0.5 && q.top < p.bottom - 0.5;
  };
  const out: string[] = [];
  mine.forEach((a, i) => {
    const r = a.getBoundingClientRect();
    if (r.left < f.left || r.right > f.right || r.bottom > f.bottom) out.push(`${name(a)} ngoài khung`);
    for (const b of [...mine.slice(i + 1), ...others]) if (hit(a, b)) out.push(`${name(a)} đè ${name(b)}`);
    const key = a.querySelector('kbd');
    if (key && key.scrollWidth > key.clientWidth + 1) out.push(`${name(a)} cắt phím ${key.textContent}`);
  });
  for (const sel of ['.act .name', '.act kbd']) {
    const notes = seen(sel);
    notes.forEach((a, i) => { for (const b of notes.slice(i + 1)) if (hit(a, b)) out.push(`nhãn ${a.textContent} đè ${b.textContent}`); });
  }
  return out;
});

for (const scale of ['normal', 'huge'] as const) {
  test(`đủ ô, hồi chiêu chạy, không đè nhau (${scale})`, async ({ page }) => {
    const clean = watchErrors(page);
    await settings(page, { textScale: scale });
    await openAt(page, zone, full, { difficulty: 'normal' });
    await expect(screen(page, 'battle')).toBeVisible();
    for (const id of ['attack', 'skill1', 'skill2', 'ultimate', 'dodge', 'guard', 'jump', 'tag', 'assist', 'tool0', 'tool1', 'flask']) await expect(slot(page, id), id).toBeVisible();
    await expect(page.locator('.flask')).toBeVisible();
    await expect(page.locator('.chip')).not.toHaveCount(0);
    await expect(slot(page, 'ultimate')).toHaveClass(/poor/);
    await expect(slot(page, 'skill1').locator('kbd')).toHaveText(KEYS.skill1[1]);
    expect(await layout(page)).toEqual([]);
    await shot(page, `50-hud-${scale}`);

    await page.keyboard.press(KEYS.tool[0], { delay: 60 });
    const tool = page.locator('.toolbar .selected');
    await expect.poll(async () => Number(await tool.getAttribute('data-cd'))).toBeGreaterThan(0);
    const first = Number(await tool.getAttribute('data-cd'));
    await expect.poll(async () => Number(await tool.getAttribute('data-cd'))).toBeLessThan(first);
    await page.waitForTimeout(700);
    await page.keyboard.press(KEYS.assist[0], { delay: 60 });
    await expect(slot(page, 'assist')).toHaveClass(/wait/);
    const s = await snap(page);
    expect(s?.teams[0]?.assistCd).toBeGreaterThan(0);
    await shot(page, `51-hud-cd-${scale}`);
    expect(await layout(page)).toEqual([]);
    // Chiêu một và né: vòng hồi lấy từ sim, giảm dần rồi dùng lại được.
    await page.waitForTimeout(900);
    for (const [key, id] of [[KEYS.skill1[0], 'skill1'], [KEYS.dodge[0], 'dodge']] as const) {
      await page.keyboard.press(key, { delay: 60 });
      await expect(slot(page, id), id).toHaveClass(/wait|use/);
      await expect.poll(async () => Number(await slot(page, id).getAttribute('data-cd'))).toBeGreaterThan(0);
      if (id === 'skill1') {
        // Đang ra chiêu và đủ năng lượng: ô đổi người vẫn ở đúng hàng, báo Combo.
        const [a, b] = await Promise.all([slot(page, 'tag').boundingBox(), slot(page, id).boundingBox()]);
        expect(Math.abs((a?.y ?? 0) - (b?.y ?? 99))).toBeLessThan(1);
        expect(await slot(page, 'tag').evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
      }
      if (id === 'skill1') await shot(page, `57-hud-skill-${scale}`);
      await expect(slot(page, id), id).toHaveClass(/ready/, { timeout: 15_000 });
    }
    await noMissingKeys(page);
    clean();
  });
}

test('Đạt: tập nháp bốn tờ hiện ở cả hai bên, chiêu một đổi tên theo môn kế', async ({ page }) => {
  await settings(page, { textScale: 'huge' });
  await open(page);
  // Bên trái bấm chiêu một liên tục, đủ để có tờ gạch hoặc tờ trúng.
  await page.evaluate((btn) => localStorage.setItem('paradox.replay.v1', JSON.stringify({
    contract: 1, inputs: Array.from({ length: 3000 }, (_, i) => [i > 150 && i % 40 < 4 ? btn : 0, 0]), checkpoints: [],
    config: { mode: 'duel', difficulty: 'normal', seed: 3, roomId: 'arena.phong_hamic', teams: [{ control: 'p1', members: ['dat', 'quang'] }, { control: 'p2', members: ['dat', 'son'] }] },
  })), Btn.Skill1);
  await page.goto('/?debug=1&replay=last');
  await expect(page.locator('.actionbar')).toHaveCount(2);
  await expect(page.locator('.sheets:visible')).toHaveCount(2);
  const mine = page.locator('.extras.t0 .sheets');
  await expect(mine.locator('.sheet')).toHaveCount(4);
  await expect(mine.locator('.sheet').nth(0)).toHaveClass(/next/);
  await expect(slot(page, 'skill1')).toHaveAttribute('data-icon', 'icon/skill.move.dat.toan');
  await expect(slot(page, 'skill1')).not.toHaveAttribute('data-icon', 'icon/skill.move.dat.toan', { timeout: 15_000 });
  await expect(mine.locator('.sheet').nth(0)).not.toHaveClass(/next/);
  await expect(mine.locator('.sheet.struck svg, .sheet.hit svg').first()).toBeVisible();
  expect(await layout(page)).toEqual([]);
  await shot(page, '58-hud-dat');
});

test('lời nhắc trà không che người và trùm; phụ đề ẩn khi tạm dừng', async ({ page }) => {
  await settings(page, { textScale: 'huge' });
  await openAt(page, node('room.pro.gt'), full);
  const hint = page.locator('.hud-hint');
  await expect(hint).toBeVisible();
  const covered = await page.evaluate(() => {
    const s = window.__paradox.snapshot();
    const f = (document.querySelector('#view') as HTMLElement).getBoundingClientRect();
    const b = (document.querySelector('.hud-hint') as HTMLElement).getBoundingClientRect();
    const u = f.width / 480;
    return (s?.entities ?? []).filter((e) => (e.kind === 'fighter' || e.kind === 'boss') && f.top + e.y * u < b.bottom && f.top + (e.y + e.h) * u > b.top).map((e) => e.defId);
  });
  expect(covered).toEqual([]);
  await page.waitForTimeout(800);
  await page.keyboard.press(KEYS.assist[0], { delay: 60 });
  await expect(page.locator('.caption').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(screen(page, 'pause')).toBeVisible();
  await expect(page.locator('.caption:visible')).toHaveCount(0);
  await expect(screen(page, 'pause')).toContainText('cần 75 năng lượng');
  await shot(page, '59-pause-captions');
});

test('chọn đội: mỗi người có dòng biệt danh riêng, vừa khung ở cỡ chữ lớn nhất', async ({ page }) => {
  await settings(page, { textScale: 'huge' });
  await open(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const pick = screen(page, 'team-select');
  for (const f of await pick.locator('.pick.t0 .fighter').all()) {
    await f.focus();
    expect(await pick.evaluate((root) => {
      const [title, role, foot] = ['.t0 .epithet', '.t0 .role', 'footer'].map((q) => root.querySelector(q) as HTMLElement);
      return !!title?.textContent && !!role?.textContent && role.getBoundingClientRect().bottom <= (foot?.getBoundingClientRect().top ?? 0) && title.getBoundingClientRect().height < 40;
    })).toBe(true);
  }
  await pick.locator('[data-id="f0-dat"]').focus();
  await expect(pick.locator('.t0 .epithet')).toHaveText('Học sinh giỏi sẵn');
  await expect(pick.locator('.t0 .role')).not.toContainText('Học sinh giỏi sẵn');
  await shot(page, '60-team-title');
});

test('trước trùm: thanh hành động và thanh trùm không chạm nhau', async ({ page }) => {
  await settings(page, { textScale: 'huge' });
  await openAt(page, node('room.pro.gt'), full);
  await expect(page.locator('.bossbar')).toBeVisible();
  await page.waitForTimeout(400);
  expect(await layout(page)).toEqual([]);
  await shot(page, '52-hud-boss');
});

test('nhãn theo phím đã đổi và theo tay cầm', async ({ page }) => {
  await page.addInitScript(() => {
    const pad = { index: 0, id: 'fake', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    Object.assign(window, { fakePad: pad, padOn: false });
    navigator.getGamepads = () => ((window as unknown as { padOn: boolean }).padOn ? [pad as unknown as Gamepad] : []);
  });
  // Đổi phím chiêu 1 ngay trong bản cài đặt đã lưu.
  const story = picked.keys.story;
  await settings(page, { keys: { ...picked.keys, story: { ...story, bindings: { ...story.bindings, Skill1: [KEYS.rebound[0], ''] } } } });
  await openAt(page, zone, full);
  const before = KEYS.rebound[1];
  await expect(slot(page, 'skill1').locator('kbd')).toHaveText(before);
  await page.evaluate(() => {
    const w = window as unknown as { padOn: boolean; fakePad: { axes: number[] } };
    w.padOn = true;
    w.fakePad.axes[0] = 1;
  });
  await expect(slot(page, 'skill1').locator('kbd')).not.toHaveText(before);
  await expect(page.locator('.hud-hint')).not.toContainText(KEYS.tool[1]);
  await page.waitForTimeout(300);
  expect(await layout(page)).toEqual([]);
  await shot(page, '53-hud-pad');
});

test('đấu đôi hai người: mỗi bên một thanh, không đè nhau', async ({ page }) => {
  await settings(page, { textScale: 'huge' });
  await open(page);
  await page.evaluate(() => localStorage.setItem('paradox.replay.v1', JSON.stringify({
    contract: 1, inputs: Array.from({ length: 2000 }, () => [0, 0]), checkpoints: [],
    config: { mode: 'duel', difficulty: 'normal', seed: 3, roomId: 'arena.phong_hamic', teams: [{ control: 'p1', members: ['an', 'quang'] }, { control: 'p2', members: ['linh', 'son'] }] },
  })));
  await page.goto('/?debug=1&replay=last');
  await expect(page.locator('.actionbar')).toHaveCount(2);
  await page.waitForTimeout(600);
  expect(await layout(page)).toEqual([]);
  await shot(page, '54-hud-duel');
});

test('tạm dừng: liệt kê chiêu, dụng cụ, nâng cấp; bàn phím mở và đóng được', async ({ page }) => {
  const clean = watchErrors(page);
  await settings(page, { textScale: 'huge' });
  await openAt(page, zone, full);
  await expect(screen(page, 'battle')).toBeVisible();
  await page.keyboard.press('Escape');
  await screen(page, 'pause').locator('[data-id="loadout"]').focus();
  await page.keyboard.press('Enter');
  const list = screen(page, 'loadout');
  await expect(list).toBeVisible();
  for (const id of [...full.runTools, ...full.runUpgrades]) await expect(list.locator(`[data-id="${id}"]`).first()).toBeAttached();
  await expect(list.locator('[data-id^="move."]').first()).toBeVisible();
  expect(await list.locator('.load-row').evaluateAll((rows) => rows.filter((r) => r.scrollWidth > r.clientWidth + 1).length)).toBe(0);
  await shot(page, '55-loadout');
  // Chỉ bằng phím mũi tên cũng đọc tới được cuối danh sách.
  const rows = await list.locator('.load-row').count();
  for (let i = 0; i < rows; i++) await page.keyboard.press('ArrowDown');
  await expect(list.locator('.load-row').last()).toBeFocused();
  await list.locator('[data-id="tool.thuoc_dai"]').scrollIntoViewIfNeeded();
  await shot(page, '56-loadout-items');
  await noMissingKeys(page);
  await page.keyboard.press('Escape');
  await expect(list).toHaveCount(0);
  await expect(screen(page, 'pause')).toBeVisible();
  clean();
});
