/** Khu rộng biết đi đâu: bản đồ có phòng chưa vào, biển trên cửa, mũi tên chỉ đường, chỗ trống của đồng đội, màn chú giải. */
import { expect, test, type Page } from '@playwright/test';
import { nodes } from './content';
import { noMissingKeys, openAt, screen, shot, watchErrors } from './helpers';

const zoneNode = nodes.find((n) => n.type === 'room' && n.roomId === 'room.pro.zone_t1')?.id ?? 'pro.khu.02';
const settings = (page: Page, s: object) => page.addInitScript((v) => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant', ...v })), s);
const alone = { companion: null, recruited: [], zones: { 'zone.pro.t1': { layoutSeed: 1 } } };
/** Đã qua hai cửa đầu: cửa kế tiếp là cửa có người nhập đội. */
const later = { ...alone, flags: { 'pro.khu.t1_di': true, 'pro.khu.chieu_nghi': true } };
const zone = (page: Page) => page.evaluate(() => window.__paradox.snapshot()?.zone);
const nodeAt = async (page: Page, i: number | undefined) => (await zone(page))?.cells.find((c) => c.i === i)?.nodeId;

/** Bản đồ, mũi tên, tên nơi: không ra ngoài khung, không đè lên phần HUD khác. */
const clashes = (page: Page) => page.evaluate(() => {
  const seen = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > 0);
  const f = (document.querySelector('#frame') as HTMLElement).getBoundingClientRect();
  const out: string[] = [];
  const all = seen('.minimap, .goal, .member, .deck, .extras > *, .hud-hint, .caption, .coach, .fiction-badge, .nav-label, .nav-arrow, .prompt');
  all.forEach((a, i) => {
    const r = a.getBoundingClientRect();
    if (r.left < f.left - 1 || r.right > f.right + 1 || r.top < f.top - 1 || r.bottom > f.bottom + 1) out.push(`${a.className} ngoài khung`);
    if (a.matches('.minimap, .goal, .vacant') && a.scrollWidth > a.clientWidth + 1) out.push(`${a.className} tràn chữ`);
    for (const b of all.slice(i + 1)) {
      if (a.contains(b) || b.contains(a)) continue;
      const q = b.getBoundingClientRect();
      if (r.left < q.right - 0.5 && q.left < r.right - 0.5 && r.top < q.bottom - 0.5 && q.top < r.bottom - 0.5) out.push(`${a.className} đè ${b.className}`);
    }
  });
  return out;
});
async function walkTo(page: Page, prefer: string, done: (page: Page) => Promise<boolean>): Promise<void> {
  await page.evaluate((p) => window.__paradox.autoplay({ prefer: p, speed: 4 }), prefer);
  await expect.poll(() => done(page), { timeout: 60_000, intervals: [30] }).toBe(true);
  await page.evaluate(() => window.__paradox.autoplay({ speed: 1, idle: true }));
}

for (const scale of ['normal', 'huge'] as const) {
  test(`mới vào khu: thấy phòng chưa vào, nơi cần tới, chỗ tìm đồng đội (${scale})`, async ({ page }) => {
    const clean = watchErrors(page);
    await settings(page, { textScale: scale });
    await openAt(page, zoneNode, alone, { difficulty: 'easy' });
    await expect(page.locator('.minimap rect.at')).toHaveCount(1);
    const z = await zone(page);
    // Mỗi ô kề một ô đã thấy có đúng một ô dấu hỏi; ô xa hơn thì không lộ.
    const at = z!.cells.find((c) => c.i === z!.at)!;
    await expect(page.locator('.minimap rect.unknown')).toHaveCount(at.open.length);
    await expect(page.locator('.minimap .glyph.ask')).toHaveCount(at.open.length);
    expect(await nodeAt(page, z?.goal)).toBe('t1_di');
    await expect(page.locator('.goal')).toContainText('Tới: Đầu hành lang T1');
    await expect(page.locator('.nav-label')).toHaveText('Đầu hành lang T1');
    await expect(page.locator('.member.vacant')).toContainText('Tìm cửa dấu người');
    await page.waitForTimeout(300);
    await shot(page, `nav-1-enter-${scale}`);
    expect(await clashes(page)).toEqual([]);
    await noMissingKeys(page);
    clean();
  });

  test(`đi tiếp: mũi tên ở mép, rồi biển và tên trên cửa (${scale})`, async ({ page }) => {
    test.setTimeout(120_000);
    await settings(page, { textScale: scale });
    await openAt(page, zoneNode, later, { difficulty: 'easy' });
    expect(await nodeAt(page, (await zone(page))?.goal)).toBe('cho_loa');
    await expect(page.locator('.nav-arrow')).toBeVisible();
    await walkTo(page, 'cho_loa', async (p) => ((await zone(p))?.cells.filter((c) => c.seen).length ?? 0) >= 4);
    await page.waitForTimeout(200);
    await shot(page, `nav-2-explored-${scale}`);
    expect(await clashes(page)).toEqual([]);
    await walkTo(page, 'cho_loa', (p) => p.evaluate(() => {
      const s = window.__paradox.snapshot();
      const d = s?.zone?.cells.find((c) => c.i === s.zone?.goal)?.door;
      return !!s && !!d && s.zone?.at === s.zone?.goal && d.x > s.camera.x + 60 && d.x < s.camera.x + 420;
    }));
    await page.waitForTimeout(200);
    await shot(page, `nav-3-door-${scale}`);
    await expect(page.locator('.nav-arrow')).toBeHidden();
    expect(await clashes(page)).toEqual([]);
  });
}

test('màn tạm dừng có bản đồ lớn và chú giải đủ loại', async ({ page }) => {
  const clean = watchErrors(page);
  await settings(page, { textScale: 'huge' });
  const cells = Array.from({ length: 40 }, (_, i) => i);
  await openAt(page, zoneNode, { ...later, zones: { 'zone.pro.t1': { layoutSeed: 1, seenCells: cells } } }, { difficulty: 'easy' });
  await shot(page, 'nav-4-all-seen');
  await page.keyboard.press('Escape');
  await expect(screen(page, 'pause')).toBeVisible();
  await shot(page, 'nav-5-pause');
  await screen(page, 'pause').locator('[data-id="zone-map"]').click();
  const map = screen(page, 'zone-map');
  await expect(map.locator('.map-legend li')).toHaveCount(12);
  for (const kind of ['door', 'exit', 'ally', 'side', 'shortcut', 'shop']) await expect(map.locator(`rect[data-kind="${kind}"]`).first(), kind).toBeAttached();
  await expect(map.locator('rect[data-state="locked"]').first()).toBeAttached();
  await expect(map.locator('rect[data-state="done"]').first()).toBeAttached();
  await shot(page, 'nav-6-map-huge');
  expect(await map.locator('.panel').evaluate((e) => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  await noMissingKeys(page);
  await page.keyboard.press('Escape');
  await expect(map).toHaveCount(0);
  await expect(screen(page, 'pause')).toBeVisible();
  clean();
});

test('tắt Chỉ đường: hết mũi tên và đường tô, vẫn còn dấu hỏi và mục tiêu', async ({ page }) => {
  await settings(page, { guide: false });
  await openAt(page, zoneNode, { ...alone, companion: 'quang', recruited: ['quang'] }, { difficulty: 'easy' });
  await expect(page.locator('.minimap rect.unknown').first()).toBeAttached();
  await expect(page.locator('.goal')).toContainText('Tới:');
  await expect(page.locator('.nav-arrow, .nav-label')).toHaveCount(2);
  await expect(page.locator('.nav-arrow')).toBeHidden();
  await expect(page.locator('.nav-label')).toBeHidden();
  await expect(page.locator('.minimap .way')).toHaveCount(0);
  await expect(page.locator('.vacant')).toHaveCount(0);
});

test('khu giảng đường, cỡ chữ lớn nhất: biển, mũi tên, bản đồ không đè nhau', async ({ page }) => {
  await settings(page, { textScale: 'huge' });
  const dark = nodes.find((n) => n.type === 'room' && n.roomId === 'room.pro.zone_t5')?.id ?? 'pro.khu.22';
  await openAt(page, dark, {}, { difficulty: 'easy' });
  await expect(page.locator('.minimap rect.at')).toHaveCount(1);
  await page.waitForTimeout(300);
  expect(await clashes(page)).toEqual([]);
  await shot(page, 'nav-7-t5');
});
