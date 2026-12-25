/**
 * Ảnh cho hồ sơ gửi CLB (docs/clb/anh.json → npm run report:docx). Không phải phép thử: chỉ chạy khi đặt CLB_SHOTS=1.
 * npx playwright test -c docs/clb/chup.config.ts
 * Mỗi ảnh một bài riêng, để một cảnh đang sửa dở không kéo theo cảnh khác. Hà không bao giờ có hình, và không chụp câu của Hà.
 */
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import type { ContentDb } from '../src/contract/content';
import { Btn, type SimConfig, type SimEvent, type SimSnapshot } from '../src/contract/sim';
import { SETTINGS_VERSION, defaultKeys } from '../src/app/settings';
import { createSim } from '../src/sim';
import { firstOf, nodes } from './content';
import { open, openAt, screen } from './helpers';
import { KEY } from './keys';

test.skip(!process.env['CLB_SHOTS'], 'chỉ chạy khi đặt CLB_SHOTS=1');
test.setTimeout(150_000);

const DIR = 'docs/clb/anh';
mkdirSync(DIR, { recursive: true });
const snap = async (page: Page, name: string): Promise<void> => {
  await page.waitForLoadState('networkidle'); // hình nạp lười
  await page.waitForTimeout(3500); // thẻ tên phòng tự tắt
  await page.screenshot({ path: `${DIR}/${name}.png` });
};
const settings = (page: Page, s: object = {}) => page.addInitScript((v) => {
  if (!localStorage.getItem('paradox.settings.v1')) localStorage.setItem('paradox.settings.v1', JSON.stringify(v));
}, { v: SETTINGS_VERSION, textSpeed: 'instant', keys: { ...defaultKeys(), story: { ...defaultKeys().story, chosen: true } }, ...s });
const roomNode = (id: string): string => {
  const n = nodes.find((x) => x.type === 'room' && x.roomId === id);
  if (!n) throw new Error(`nội dung không còn phòng ${id}`);
  return n.id;
};
/** Bot chơi tới đúng tick này rồi đứng hình. */
async function runTo(page: Page, tick: number, speed = 4): Promise<void> {
  await expect(screen(page, 'battle')).toBeVisible();
  await page.evaluate(([u, s]) => window.__paradox.autoplay({ speed: s as number, until: u as number }), [tick, speed]);
  await page.waitForFunction((u) => (window.__paradox.battle()?.tick ?? 0) >= u, tick, { timeout: 90_000 });
}
const menu = async (page: Page, i: number) => { await open(page); await screen(page, 'main-menu').getByRole('button').nth(i).click(); };
const kit = { companion: 'quang', recruited: ['quang'], runTools: ['tool.thuoc_dai', 'tool.gie_lau'] };

// ---- Vỏ game
test('loi_ghi_2067', async ({ page }) => {
  await settings(page);
  await page.goto('/?e2e=1');
  await expect(screen(page, 'notice')).toBeVisible();
  await snap(page, 'loi_ghi_2067');
});
test('menu', async ({ page }) => { await settings(page); await open(page); await snap(page, 'menu'); });
test('gioi_thieu', async ({ page }) => {
  await settings(page);
  await menu(page, 4);
  await expect(page.locator('.about-logo')).toBeVisible();
  await snap(page, 'gioi_thieu_hamic');
  await page.locator('.about p').filter({ hasText: 'không dùng logo chính thức' }).evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await snap(page, 'gioi_thieu_ve_logo');
});
test('cai_dat', async ({ page }) => { await settings(page); await menu(page, 2); await expect(screen(page, 'settings')).toBeVisible(); await snap(page, 'cai_dat'); });
test('cai_dat_rat_lon', async ({ page }) => { await settings(page, { textScale: 'huge' }); await menu(page, 2); await expect(screen(page, 'settings')).toBeVisible(); await snap(page, 'cai_dat_rat_lon'); });
test('huong_dan', async ({ page }) => {
  await settings(page);
  await menu(page, 3);
  await expect(screen(page, 'tutorial')).toBeVisible();
  await snap(page, 'huong_dan_chon_chang');
  await screen(page, 'tutorial').locator('[data-id="co_ban"]').click();
  await expect(page.locator('.coach')).toBeVisible();
  await snap(page, 'huong_dan_co_ban');
});
test('chon_bo_cuc_phim', async ({ page }) => {
  await page.goto('/?e2e=1');
  await expect(screen(page, 'notice')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(screen(page, 'layout')).toBeVisible();
  await snap(page, 'chon_bo_cuc_phim');
});
test('chon_muc_kho', async ({ page }) => {
  await settings(page);
  await open(page);
  await page.keyboard.press('Enter');
  await expect(screen(page, 'slots')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(screen(page, 'difficulty')).toBeVisible();
  await snap(page, 'chon_muc_kho');
});
test('tam_dung', async ({ page }) => {
  await settings(page);
  await openAt(page, roomNode('room.pro.zone_t1'), kit);
  await expect(screen(page, 'battle')).toBeVisible();
  await page.waitForTimeout(600);
  await page.keyboard.press('Escape');
  await expect(screen(page, 'pause')).toBeVisible();
  await snap(page, 'tam_dung');
});
test('so_manh_moi', async ({ page }) => {
  await settings(page);
  await openAt(page, 'pro.ham.02', { evidence: { 'ev.msg_from_an': 'confirmed', 'ev.two_clocks': 'inferred' } });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.keyboard.press(KEY.Journal);
  await expect(screen(page, 'journal').locator('.clue')).not.toHaveCount(0);
  await snap(page, 'so_manh_moi');
});
test('credit', async ({ page }) => {
  await settings(page);
  await openAt(page, firstOf('ending', (n) => n.id.startsWith('a1.')) as string);
  await expect(screen(page, 'ending')).toBeVisible();
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  await expect(screen(page, 'credits')).toBeVisible();
  await snap(page, 'credit');
});

// ---- Truyện
test('phong_hamic', async ({ page }) => {
  await settings(page);
  await openAt(page, roomNode('room.pro.hamic'), { companion: null, recruited: [] });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.waitForTimeout(1200);
  await snap(page, 'phong_hamic');
});
test('lua_chon', async ({ page }) => {
  await settings(page);
  await openAt(page, 'pro.quang.09', { companion: null, recruited: [] });
  await expect(page.locator('.choice')).toBeVisible();
  await snap(page, 'lua_chon');
});
test('chon_nguoi_di_cung', async ({ page }) => {
  await settings(page);
  await openAt(page, 'pro.doi.04', { recruited: ['quang', 'linh', 'son', 'dat'] });
  await expect(page.locator('.choice')).toBeVisible();
  await snap(page, 'chon_nguoi_di_cung');
});
test('nhan_don_vi', async ({ page }) => {
  await settings(page);
  await openAt(page, nodes.find((n) => n.type === 'line' && n.speakerId === 'linh' && !n.stage?.mode && n.id.startsWith('pro.'))?.id as string);
  await expect(page.locator('.speaker .unit-tag')).toBeVisible();
  await snap(page, 'nhan_don_vi');
});
/** D1, D2: nhấc vật, mang tới ổ (bàn) đầu tiên, đứng đó để hiện hệ quả. Chưa giữ nút nên chưa chọn gì. */
for (const [name, room] of [['d1_ba_o_cam', 'room.pro.cau_dao'], ['d2_hai_ban', 'room.a.hai_ban']] as const) {
  test(name, async ({ page }) => {
    await settings(page);
    await openAt(page, roomNode(room), kit);
    await expect(screen(page, 'battle')).toBeVisible();
    await expect(page.locator('.hud-hint:visible')).toHaveCount(0, { timeout: 20_000 }); // dòng nhắc trà đè lên bảng hệ quả
    for (const want of ['pickup', 'socket'] as const) await page.waitForFunction((w) => {
      const to = window.__paradox.snapshot()?.interacts.find((i) => !i.id.includes('xem')); // chỗ đặt, không phải chỗ xem
      const s = window.__paradox.snapshot();
      const an = s?.entities.find((e) => e.kind === 'fighter' && !(e.flags & 128));
      if (!s || !an) return false;
      const carrying = (an.flags & 32) !== 0;
      if (w === 'pickup' ? carrying : carrying && to?.inRange) { window.__paradox.inject(0, 0); return true; }
      const prop = s.entities.find((e) => e.kind === 'payload');
      const x = w === 'pickup' ? (prop ? prop.x + prop.w / 2 : an.x) : (to?.x ?? an.x);
      const d = x - (an.x + an.w / 2);
      const tap = w === 'pickup' && Math.abs(d) < 24 && s.tick % 20 < 3 ? 8192 : 0;
      window.__paradox.inject(0, (Math.abs(d) < 8 ? 0 : d > 0 ? 2 : 1) | tap);
      return false;
    }, want, { timeout: 40_000 });
    await expect(page.locator('.preview:not([hidden]) p').first()).toBeVisible();
    await snap(page, name);
  });
}

/** Mỗi chương: một phòng thật (bot chơi tới tick cho trước) và một cảnh thoại của người này. */
const CHAPTERS = [
  ['pro', 'room.pro.t1_danh', 260, 'quang'], ['a', 'room.a.phong_doc', 260, 'thu'], ['a1', 'room.a1.gia_xoay', 320, 'tin'], ['a2', 'room.a2.xuong_in', 260, 'moc'],
  ['b', 'room.b.bo_noi', 520, 'kien'], ['b1', 'room.b1.gian_tin_hieu', 420, 'khoi'], ['b2', 'room.b2.bo_dem', 260, 'lam'],
  ['c', 'room.c.hanh_lang_thu', 260, 'yen'], ['c1', 'room.c1.khong_nhay_thay', 260, 'mai'], ['c2', 'room.c2.vang_chep_bang', 260, 'duy'],
] as const;
for (const [scope, room, tick, who] of CHAPTERS) {
  test(`${scope}: phòng`, async ({ page }) => {
    await settings(page);
    await openAt(page, roomNode(room), kit);
    await runTo(page, tick);
    await snap(page, `phong_${scope}`);
  });
  test(`${scope}: thoại`, async ({ page }) => {
    await settings(page);
    const line = nodes.find((n) => n.type === 'line' && n.speakerId === who && n.id.startsWith(`${scope}.`) && !n.stage?.mode && (n.stage?.cast?.length ?? 0) >= 2);
    if (!line) throw new Error(`không có câu nào của ${who} ở ${scope}`);
    await openAt(page, line.id, kit);
    await expect(page.locator('.talk.full')).toBeVisible();
    await snap(page, `thoai_${scope}`);
  });
}
for (const r of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']) test(`kết ${r}`, async ({ page }) => {
  await settings(page);
  await openAt(page, firstOf('ending', (n) => n.id.startsWith(`${r}.`)) as string);
  await expect(screen(page, 'ending')).toBeVisible();
  await page.waitForTimeout(900);
  await snap(page, `ket_${r}`);
});

// ---- Chiến đấu
test('chon_dau_si', async ({ page }) => {
  await settings(page);
  await menu(page, 1);
  await expect(screen(page, 'team-select')).toBeVisible();
  await snap(page, 'chon_dau_si');
});
const BOSSES = [['gt', 'room.a2.gt_cuoi', 1000], ['ds', 'room.a1.ds_cuoi', 900], ['xs', 'room.b1.xs_cuoi', 900]] as const;
for (const [id, room, tick] of BOSSES) test(`trùm ${id}`, async ({ page }) => {
  await settings(page);
  await openAt(page, roomNode(room), kit, { difficulty: 'normal' });
  await runTo(page, tick);
  await expect(page.locator('.bossbar')).toBeVisible();
  await snap(page, `trum_${id}`);
});
test('trang_rieng', async ({ page }) => {
  await settings(page);
  await openAt(page, roomNode('room.a2.gt_cuoi'), { ...kit, seed: 7 }, { difficulty: 'normal' });
  await expect(screen(page, 'battle')).toBeVisible();
  await page.evaluate(() => window.__paradox.autoplay({ speed: 6 }));
  await page.waitForFunction(() => {
    const s = window.__paradox.snapshot();
    if (s?.nhot?.step !== 'danh') return false;
    window.__paradox.autoplay({ speed: 1, until: s.tick });
    return true;
  }, null, { timeout: 90_000, polling: 'raf' });
  await expect(page.locator('.nhot-piece:visible').first()).toBeVisible();
  await snap(page, 'trang_rieng');
});

/** Trận dựng sẵn bằng chính sim rồi phát lại, để dừng đúng khoảnh khắc (cùng cách với fx.spec.ts). */
const db: ContentDb = { files: Object.fromEntries(readdirSync('content', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.json')).map((f) => [`content/${f.replace(/\\/g, '/')}`, JSON.parse(readFileSync(`content/${f}`, 'utf8'))])) };
interface Tape { config: SimConfig; inputs: number[][]; at: Record<string, number> }
function tape(config: SimConfig, ticks: number, drive: (s: SimSnapshot) => number[], mark: (e: SimEvent[], s: SimSnapshot, at: Record<string, number>) => void): Tape {
  const sim = createSim(config, db);
  const inputs: number[][] = [];
  const at: Record<string, number> = {};
  for (let i = 0; i < ticks; i++) {
    const input = drive(sim.snapshot());
    inputs.push(input);
    sim.step(input);
    mark(sim.drainEvents(), sim.snapshot(), at);
  }
  return { config, inputs, at };
}
const active = (s: SimSnapshot, t: number) => s.entities.find((e) => e.id === s.teams[t]?.members[s.teams[t]?.active ?? 0]?.entityId) as SimSnapshot['entities'][number];
const mustAt = (t: Tape, k: string): number => { const n = t.at[k]; if (n === undefined) throw new Error(`trận dựng sẵn không tới mốc ${k}`); return n; };
async function replay(page: Page, t: Tape, until: number): Promise<void> {
  await settings(page);
  await page.goto('/?e2e=1');
  await page.evaluate((r) => localStorage.setItem('paradox.replay.v1', JSON.stringify(r)), { contract: 1, config: t.config, inputs: t.inputs, checkpoints: [] });
  await page.goto('/?e2e=1&replay=last');
  await page.waitForFunction(() => window.__paradox?.battle());
  await runTo(page, 40, 12);
  await page.waitForTimeout(700);
  await runTo(page, until, 12);
}
const duel = (): Tape => tape({ mode: 'duel', difficulty: 'normal', seed: 3, roomId: 'arena.phong_hamic', teams: [{ control: 'p1', members: ['an', 'quang'] }, { control: 'p2', members: ['son', 'linh'] }] }, 2600, (s) => {
  const [me, it] = [active(s, 0), active(s, 1)];
  const dx = it.x - me.x;
  const toward = dx < 0 ? Btn.Left : Btn.Right;
  if (Math.abs(dx) > 28) return [toward, 0];
  const full = (s.teams[0]?.energy ?? 0) >= 75;
  if (full && me.state === 'idle') return [Btn.Ultimate, 0];
  return [full ? 0 : (s.tick % 8 < 2 ? Btn.Attack : 0) | (dx * me.facing < 0 ? toward : 0), 0];
}, (ev, s, at) => {
  for (const e of ev) { if (e.type === 'ultimate') at['ult'] ??= s.tick; if (e.type === 'hit' && active(s, 0).x > 130 && active(s, 0).x < 330) at['hit'] ??= s.tick; }
});
test('tran_dau', async ({ page }) => { const t = duel(); await replay(page, t, mustAt(t, 'hit') + 7); await snap(page, 'tran_dau'); });
test('cat_canh_tuyet_ky', async ({ page }) => {
  const t = duel();
  await replay(page, t, mustAt(t, 'ult') - 2);
  await page.evaluate(() => window.__paradox.autoplay({ speed: 1 }));
  await page.waitForFunction(() => {
    const el = document.querySelector<HTMLElement>('.cutin:not([hidden])');
    if (!el || Number(el.dataset['t']) < 26) return false;
    window.__paradox.autoplay({ speed: 0 });
    return true;
  });
  await snap(page, 'cat_canh_tuyet_ky');
});
const drill: SimConfig = { mode: 'story', difficulty: 'normal', seed: 3, roomId: 'room.tut.khien', teams: [{ control: 'p1', members: ['an'] }] };
test('ne_cham', async ({ page }) => {
  const t = tape(drill, 2400, (s) => [active(s, 0).threat?.ticks === 4 && !s.slow?.left ? Btn.Dodge : 0], (ev, s, at) => { for (const e of ev) if (e.type === 'slow') at[e.phase] ??= s.tick; });
  await replay(page, t, mustAt(t, 'start') + 40);
  await snap(page, 'ne_cham');
});
test('phan_don', async ({ page }) => {
  const t = tape(drill, 3000, (s) => {
    const it = s.entities.find((e) => e.kind === 'enemy');
    const left = s.counter?.ready ?? 0;
    if (left) return [left <= 25 && left > 20 ? Btn.Attack : 0];
    return [Btn.Guard | (it && it.x < active(s, 0).x ? Btn.Left : Btn.Right)];
  }, (ev, s, at) => { for (const e of ev) if (e.type === 'counter') at[e.phase] ??= s.tick; });
  await replay(page, t, mustAt(t, 'ready') + 10);
  await snap(page, 'phan_don');
});
