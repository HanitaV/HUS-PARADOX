import { test } from '@playwright/test';
import { nodes } from './content';
import { openAt, screen, shot } from './helpers';
import { KEY } from './keys';

/** Phòng tiêu biểu: trùm, trận cuối, gimmick, hộ tống. Bot chơi tới gần tick cho trước rồi dừng để chụp. */
/** Số: tick. Chữ: chờ tới khi có thực thể mang defId hoặc state đó. */
const PICKS: readonly (readonly [string, number | string])[] = [
  ['room.b2.mach_chuyen', 'prop.ds.phantom'], ['room.b1.xs_cuoi', 'emit'], ['room.a1.ds_cuoi', 'prop.ds.lens'], ['room.c2.xs_cuoi', 'absent'], ['room.a2.gian_phoi', 'prop.hold_zone'], ['room.c1.thao_bang', 60],
  ['room.pro.gt', 700], ['room.pro.nga_ba', 60], ['room.pro.tra_cho', 300], ['room.pro.cau_dao', 60], ['room.pro.t1_do', 200],
  ['room.a1.ds_cuoi', 900], ['room.a1.ds_cuoi', 2600], ['room.a2.gt_cuoi', 900], ['room.a2.gt_cuoi', 2600], ['room.b1.xs_cuoi', 900], ['room.b1.xs_cuoi', 2600],
  ['room.b2.mach_chuyen', 900], ['room.b2.mach_chuyen', 2600], ['room.c1.gt_cuoi', 900], ['room.c1.gt_cuoi', 2600], ['room.c2.xs_cuoi', 900], ['room.c2.xs_cuoi', 2600],
  ['room.a1.gia_xoay', 500], ['room.a.hai_ban', 60], ['room.a2.xuong_kham', 60], ['room.b1.soi_duong', 500], ['room.b2.bo_dem', 500], ['room.b.phong_may', 60],
  ['room.c.hanh_lang_thu', 500], ['room.c.lop_1993', 60], ['room.c1.khong_nhay_thay', 500], ['room.c1.xs_dem_nguoi', 700], ['room.a2.ds_ban_kem', 700], ['room.b1.may_phat', 700],
];

test('ảnh tiêu biểu', async ({ page }) => {
  test.skip(process.env.GALLERY !== 'picks', 'chỉ chạy khi đặt GALLERY=picks');
  test.setTimeout(900_000);
  const notes = new Set<string>();
  page.on('console', (m) => { if (m.type() !== 'log' && m.type() !== 'debug') notes.add(m.text()); });
  for (const [room, tick] of PICKS) {
    if (process.env.PICK && !String(tick).match(process.env.PICK)) continue;
    const node = nodes.find((n) => n.type === 'room' && n.roomId === room);
    if (!node) { notes.add(`no node for ${room}`); continue; }
    await openAt(page, node.id);
    await screen(page, 'battle').waitFor({ timeout: 8000 });
    if (tick !== 60) await page.evaluate(() => window.__paradox.autoplay({ speed: 4 }));
    await page.waitForFunction((t) => {
      const s = window.__paradox.snapshot();
      return !!window.__paradox.battle()?.result || (typeof t === 'number' ? (s?.tick ?? 0) >= t : !!s?.entities.some((e) => e.defId === t || e.state === t));
    }, tick, { timeout: 90_000, polling: 'raf' });
    await page.evaluate(() => window.__paradox.autoplay(null));
    if (await page.evaluate(() => !!window.__paradox.battle()?.result)) notes.add(`${room}: over before tick ${tick}`);
    await shot(page, `picks/${room}-${tick}`);
  }
  console.log([...notes].join('\n'));
});

/** Chạy tay: GALLERY=1 (hoặc GALLERY=<một phần ID phòng>) npx playwright test gallery. Mở mọi phòng truyện, chụp ảnh, liệt kê cảnh báo. */
test('mở mọi phòng', async ({ page }) => {
  test.skip(!process.env.GALLERY || process.env.GALLERY === 'picks', 'chỉ chạy khi đặt GALLERY=1');
  test.setTimeout(900_000);
  const notes = new Set<string>();
  page.on('console', (m) => { if (m.type() !== 'log' && m.type() !== 'debug') notes.add(m.text()); });
  page.on('pageerror', (e) => notes.add(String(e)));
  const seen = new Set<string>();
  for (const n of nodes) {
    if (n.type !== 'room' || seen.has(n.roomId) || (process.env.GALLERY !== '1' && !n.roomId.includes(process.env.GALLERY ?? ''))) continue;
    seen.add(n.roomId);
    await openAt(page, n.id);
    try {
      await screen(page, 'battle').waitFor({ timeout: 4000 });
      await page.keyboard.down(KEY.Right);
      await page.waitForTimeout(2600);
      await page.keyboard.up(KEY.Right);
      await shot(page, `rooms/${n.roomId}`);
    } catch (e) {
      notes.add(`${n.id} ${n.roomId}: ${String(e).split('\n')[0]}`);
    }
    for (const k of await page.evaluate(() => window.__paradox.missingKeys())) notes.add(`missing key ${k}`);
  }
  console.log(`rooms: ${seen.size}`);
  console.log([...notes].join('\n'));
});
