/** Thanh hành động: người mới thấy ngay phím nào làm gì, cái gì đang hồi còn bao lâu. */
import { expect, test, type Page } from '@playwright/test';
import { Btn } from '../src/contract/sim';
import { SETTINGS_VERSION, defaultKeys } from '../src/app/settings';
import { PRESETS, defaultBindings, presetKeys } from '../src/input/bindings';
import { nodes } from './content';
import { entered, noMissingKeys, open, openAt, screen, shot, watchErrors } from './helpers';

/** [mã phím, nhãn trên ô], lấy từ bố cục mặc định của game: đổi bố cục thì bảng này tự theo. */
const label = (code: string): [string, string] => [code, code === 'Space' ? 'Cách' : code.replace(/^(Key|Digit)/, '').replace(/^Numpad(?=\d)/, 'N')];
const story = presetKeys(PRESETS[0]).bindings;
const KEYS = {
  attack: label(story.Attack[0]),
  skill1: label(story.Skill1[0]),
  dodge: label(story.Dodge[0]),
  guard: label(story.Guard[0]),
  jump: label(story.Jump[0]),
  tag: label(story.Tag[0]),
  assist: label(story.Assist[0]),
  tool: label(story.Tool[0]),
  attackP1: label(defaultBindings()[0].Attack[0]),
  attackP2: label(defaultBindings()[1].Attack[0]),
};
const node = (room: string) => nodes.find((n) => n.type === 'room' && n.roomId === room)?.id as string;
const kit = { runTools: ['tool.thuoc_dai', 'tool.gie_lau'], runUpgrades: ['up.thuoc_chia_khoang', 'up.day_keo_dai'], companion: 'quang' };
/** Đã chọn bố cục phím từ trước, để màn chọn không chắn đường. */
const picked = { v: SETTINGS_VERSION, keys: { ...defaultKeys(), story: { ...defaultKeys().story, chosen: true } } };
const settings = (page: Page, s: object) => page.addInitScript((v) => { if (!localStorage.getItem('paradox.settings.v1')) localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant', ...v })); }, { ...picked, ...s });
const slot = (page: Page, id: string, side = 0) => page.locator(`.actionbar.t${side} [data-slot="${id}"]`);
const tick = (page: Page) => page.evaluate(() => window.__paradox.battle()?.tick ?? 0);
const ALL = ['attack', 'skill1', 'skill2', 'ultimate', 'dodge', 'guard', 'jump', 'tag', 'assist'];

/** Ô, phím, tên: không đè nhau, không đè phần HUD khác, không tràn khung, không cắt chữ. */
const layout = (page: Page) => page.evaluate(() => {
  const seen = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > 0);
  const f = (document.querySelector('#frame') as HTMLElement).getBoundingClientRect();
  const hit = (a: Element, b: Element) => {
    const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
    return p.left < q.right - 0.5 && q.left < p.right - 0.5 && p.top < q.bottom - 0.5 && q.top < p.bottom - 0.5;
  };
  const name = (e: HTMLElement) => `${e.closest<HTMLElement>('.act')?.dataset.slot ?? ''} ${e.className || e.tagName} ${e.textContent?.slice(0, 20)}`;
  const others = seen('.minimap, .goal, .timer, .bossbar, .member, .res, .traits, .sheets, .form, .clock, .hud-hint, .caption, .toast, .fiction-badge, .bark, .prompt');
  const out: string[] = [];
  for (const sel of ['.act, .chip', '.act kbd', '.act .name', '.act-why']) {
    const list = seen(sel);
    list.forEach((a, i) => {
      const r = a.getBoundingClientRect();
      if (r.left < f.left || r.right > f.right || r.bottom > f.bottom) out.push(`${name(a)} ngoài khung`);
      for (const b of [...list.slice(i + 1), ...others]) if (hit(a, b)) out.push(`${name(a)} đè ${name(b)}`);
      if (a.tagName === 'KBD' && a.scrollWidth > a.clientWidth + 1) out.push(`cắt phím ${a.textContent}`);
    });
  }
  for (const t of seen('.act .tally')) if (t.scrollWidth > t.clientWidth + 1) out.push(`tràn số ${t.textContent}`);
  return out;
});
const replay = (page: Page, members: [string[], string[]], inputs: number[][]) => page.evaluate(([m, list]) => localStorage.setItem('paradox.replay.v1', JSON.stringify({
  contract: 1, inputs: list, checkpoints: [], config: { mode: 'duel', difficulty: 'normal', seed: 3, roomId: 'arena.phong_hamic', teams: [{ control: 'p1', members: m[0] }, { control: 'p2', members: m[1] }] },
})), [members, inputs] as const);

for (const scale of ['normal', 'huge'] as const) {
  test(`truyện (${scale}): đủ ô, có phím, có tên; đếm ngược bằng số`, async ({ page }) => {
    const clean = watchErrors(page);
    await settings(page, { textScale: scale });
    await openAt(page, node('room.pro.gt'), kit);
    await expect(screen(page, 'battle')).toBeVisible();
    for (const id of [...ALL, 'tool0', 'tool1', 'flask']) {
      await expect(slot(page, id).locator('.glyph :is(svg, canvas)'), id).toBeVisible();
      await expect(slot(page, id).locator('kbd'), id).not.toBeEmpty();
      await expect(slot(page, id).locator('.name'), id).not.toBeEmpty();
    }
    await expect(slot(page, 'ultimate').locator('.tally')).toHaveText(/^\d+\/75$/);
    await expect(page.locator('.bossbar')).toBeVisible();
    await page.waitForTimeout(500);
    expect(await layout(page)).toEqual([]);
    await shot(page, `80-actionbar-story-${scale}`);
    await noMissingKeys(page);
    clean();
  });

  test(`khu rộng (${scale}): nhiều ô cùng hồi, số giảm dần rồi dùng lại được`, async ({ page }) => {
    const clean = watchErrors(page);
    await settings(page, { textScale: scale });
    await openAt(page, node('room.pro.zone_t1') ?? 'pro.khu.02', kit, { difficulty: 'normal' });
    await expect(screen(page, 'battle')).toBeVisible();
    await page.waitForTimeout(300);
    expect(await layout(page)).toEqual([]);
    await shot(page, `80-actionbar-zone-${scale}`);
    await page.keyboard.press(KEYS.tag[0], { delay: 60 });
    await expect(slot(page, 'tag').locator('.time')).toHaveText(/^\d,\d$/);
    await page.waitForTimeout(300);
    await entered(page); // lần đầu đổi người có hoạt cảnh ngắn; phím bấm trong lúc đó chỉ bỏ qua cảnh
    await page.keyboard.press(KEYS.assist[0], { delay: 60 });
    await expect(slot(page, 'assist').locator('.time')).toHaveText(/^1\d$/);
    await page.keyboard.press(KEYS.tool[0], { delay: 60 });
    await expect(slot(page, 'tool0')).toHaveClass(/cooling/);
    await page.waitForTimeout(700);
    await page.keyboard.press(KEYS.skill1[0], { delay: 60 });
    await expect(slot(page, 'skill1').locator('.time')).toHaveText(/^\d,\d$/);
    await page.waitForTimeout(700);
    await page.keyboard.press(KEYS.dodge[0], { delay: 30 });
    await expect(slot(page, 'dodge').locator('.time')).toHaveText(/^0,\d$/);
    await shot(page, `81-actionbar-cooling-${scale}`);
    // Bấm lại lúc chưa hồi: rung và nói lý do.
    await page.keyboard.press(KEYS.assist[0], { delay: 60 });
    await expect(page.locator('.act-why')).toHaveText('Đang hồi');
    await expect(slot(page, 'assist')).toHaveClass(/nope/);
    await page.waitForTimeout(300); // hết rung rồi mới đo
    expect(await layout(page)).toEqual([]);
    await shot(page, `82-actionbar-denied-${scale}`);
    await expect(slot(page, 'tag')).not.toHaveClass(/cooling/, { timeout: 15_000 });
    await expect(slot(page, 'tag')).toHaveClass(/ready/);
    await noMissingKeys(page);
    clean();
  });

  test(`đối kháng (${scale}): mỗi bên một thanh, cùng đủ ô`, async ({ page }) => {
    await settings(page, { textScale: scale });
    await open(page);
    const at: Record<number, number> = { 150: Btn.Tag, 180: Btn.Assist, 200: Btn.Skill1, 260: Btn.Dodge, 275: Btn.Attack };
    await replay(page, [['dat', 'quang'], ['quyen', 'an']], Array.from({ length: 1500 }, (_, i) => { const b = Object.entries(at).find(([k]) => i >= +k && i < +k + 5)?.[1] ?? 0; return [b, b]; }));
    await page.goto('/?debug=1&replay=last');
    for (const side of [0, 1]) for (const id of ALL) await expect(slot(page, id, side).locator('kbd'), `${side} ${id}`).not.toBeEmpty();
    await expect(slot(page, 'attack', 0).locator('kbd')).toHaveText(KEYS.attackP1[1]);
    await expect(slot(page, 'attack', 1).locator('kbd')).toHaveText(KEYS.attackP2[1]);
    await page.waitForTimeout(600);
    expect(await layout(page)).toEqual([]);
    await shot(page, `80-actionbar-duel-${scale}`);
    await expect(slot(page, 'dodge', 1)).toHaveClass(/cooling/, { timeout: 15_000 });
    await shot(page, `81-actionbar-duel-cooling-${scale}`);
    for (const side of [0, 1]) for (const id of ['tag', 'assist', 'skill1']) await expect(slot(page, id, side), `${side} ${id}`).toHaveClass(/cooling/);
    expect(await layout(page)).toEqual([]);
  });

  test(`đối thủ trong truyện (${scale}): thanh đối thủ gọn, không phím`, async ({ page }) => {
    await settings(page, { textScale: scale });
    await openAt(page, node('room.b2.cai_hop'), { ...kit, recruited: ['quang'] });
    await expect(page.locator('.hud')).toHaveClass(/rival/);
    await expect(slot(page, 'skill1', 1)).toBeVisible();
    await expect(slot(page, 'attack', 1)).toBeHidden();
    await expect(page.locator('.actionbar.t1 kbd:visible')).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await layout(page)).toEqual([]);
    await shot(page, `80-actionbar-rival-${scale}`);
  });
}

test('không có đồng đội, hết trà: ô gạch chéo và nói lý do khi bấm', async ({ page }) => {
  await settings(page, { textScale: 'huge' });
  await open(page);
  const press = (i: number) => (i >= 60 && i < 65 ? Btn.Tag : i >= 140 && i < 150 ? Btn.Down | (i > 142 ? 1 << 14 : 0) : 0);
  await page.evaluate((inputs) => localStorage.setItem('paradox.replay.v1', JSON.stringify({
    contract: 1, inputs, checkpoints: [], config: { mode: 'story', seed: 5, roomId: 'room.pro.zone_t1', difficulty: 'normal', storyFlags: {}, tools: ['tool.hop_phan'], flask: 2, teams: [{ control: 'p1', members: ['an'], upgrades: [] }], zone: { layoutSeed: 4, flask: 0, energy: 100 } },
  })), Array.from({ length: 1500 }, (_, i) => [press(i)]));
  await page.goto('/?debug=1&replay=last');
  for (const id of ['tag', 'assist', 'flask']) await expect(slot(page, id), id).toHaveClass(/blocked/);
  await expect(slot(page, 'ultimate')).toHaveClass(/ready/);
  await expect(slot(page, 'ultimate').locator('.tally')).toHaveText('100/75');
  await expect(page.locator('.act-why')).toHaveText('Không có đồng đội');
  await shot(page, '83-actionbar-blocked');
  await expect(page.locator('.act-why')).toHaveText('Hết trà');
  expect(await layout(page)).toEqual([]);
});

test('bấm đúng phím thì ô sáng, kể cả khi giảm chớp', async ({ page }) => {
  await settings(page, { reduceFlash: true });
  await openAt(page, node('room.pro.zone_t1') ?? 'pro.khu.02', kit);
  await expect(screen(page, 'battle')).toBeVisible();
  for (const [key, id] of [[KEYS.attack[0], 'attack'], [KEYS.jump[0], 'jump'], [KEYS.guard[0], 'guard']] as const) {
    await page.keyboard.down(key);
    await expect(slot(page, id), id).toHaveClass(/pressed/);
    await page.keyboard.up(key);
    await expect(slot(page, id), id).not.toHaveClass(/pressed/);
  }
  await page.keyboard.press(KEYS.dodge[0], { delay: 60 });
  await expect(slot(page, 'dodge')).not.toHaveClass(/cooling/, { timeout: 5000 });
  expect(await slot(page, 'dodge').locator('.face').evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});

test('cài đặt: Đầy đủ → Gọn → Ẩn, nhớ sau khi tải lại', async ({ page }) => {
  await settings(page, {});
  await open(page);
  const zone = node('room.pro.zone_t1') ?? 'pro.khu.02';
  const pick = async (times: number) => {
    await page.keyboard.press('ArrowUp');
    await screen(page, 'main-menu').getByRole('button', { name: 'Cài đặt' }).click();
    const b = screen(page, 'settings').locator('[data-id="actionBar"]');
    for (let i = 0; i < times; i++) await b.click();
    return b;
  };
  await expect(await pick(1)).toHaveText('Gọn');
  await openAt(page, zone, kit);
  await expect(page.locator('.actionbar.compact')).toBeVisible();
  await expect(page.locator('.act .name:visible')).toHaveCount(0);
  await expect(slot(page, 'attack').locator('kbd')).toHaveText(KEYS.attack[1]);
  expect(await layout(page)).toEqual([]);
  await shot(page, '84-actionbar-compact');
  await open(page);
  await expect(await pick(1)).toHaveText('Ẩn');
  await openAt(page, zone, kit);
  await expect(screen(page, 'battle')).toBeVisible();
  await expect(page.locator('.actionbar')).toBeHidden();
  await expect(page.locator('.team.t0 .res .cd').first()).toBeVisible();
});

for (const [w, h] of [[960, 540], [1180, 700], [1366, 768]] as const) test(`vừa khung ở cửa sổ ${w}×${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  await settings(page, { textScale: 'huge' });
  await openAt(page, node('room.pro.gt'), kit);
  await expect(slot(page, 'attack')).toBeVisible();
  await page.waitForTimeout(500);
  expect(await layout(page)).toEqual([]);
  await shot(page, `85-actionbar-${w}`);
  expect(await tick(page)).toBeGreaterThan(0);
});
