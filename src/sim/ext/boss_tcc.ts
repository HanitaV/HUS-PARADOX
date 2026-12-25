/**
 * Trùm cuối "Toán Cao Cấp": ba môn gộp lại dưới một cái nhãn (docs/design/trum_cuoi_toan_cao_cap.md).
 * Mỗi phòng hai pha, lấy từ RoomSpec.boss.phases:
 *   gd Lưới Giãn (GT×ĐS) · dx Trục Dài (ĐS×XS) · xg Diện Tích Đầy (XS×GT) · hoi Hội Tụ (cả ba).
 * Nhịp: hết một chuỗi đòn thì trùm xẹp xuống, hở `open` tick. Toán của từng đòn ở tcc_math.ts.
 * Mọi kết quả ngẫu nhiên quyết ngay khi báo; mỗi đòn trúng mỗi người tối đa một lần (nhát trục ngắn tính riêng).
 * e.data: k = chỉ số pha trong phòng, pair = pha đang chạy, st/t = trạng thái và tick của nó, q = các đòn còn lại của chuỗi,
 *         no = số thứ tự đòn (tên nhóm vùng), hist = chỗ người chơi vừa đứng, who = người đang trên sân.
 */
import type { SummitPhase } from '../../contract/content';
import type { SignalId } from '../../contract/sim';
import type { Data, Ent, EnemyDef, Hazard, MoveDef } from '../types';
import { cxOf, cyOf, feetOf, type HazardSpec, type World } from '../world';
import { approach, clamp, turnSin } from '../math';
import { registerBoss } from './registry';
import { soak } from './nhot';
import { flyTo, hazardById, hover } from './gt_shared';
import { ABSENT, fillSeat } from './xs_common';
import { MIN_WARN } from '../difficulty';
import { cloudOf, jumpFrom, jumpRow, openGap, quantile, riemann, stretchTiles } from './tcc_math';

export const TCC = 'boss.tcc';
const DOT = 'prop.tcc.diem';
const PIECE = 'prop.tcc.quan';
const NEST = 'prop.tcc.o';

type Act = 'o_gian' | 'lao' | 'yen_ngua' | 'truc_chinh' | 'nhay_o' | 'nua_dien_tich' | 'chia_min' | 'hoi_tu' | 'ba_nhat' | 'cham' | 'chieu' | 'go';
const STAB: readonly Act[] = ['cham', 'chieu', 'go'];
const COMBO: Record<Exclude<SummitPhase, 'hoi'>, readonly (readonly Act[])[]> = {
  gd: [['o_gian', 'cham', 'lao'], ['lao', 'o_gian', 'cham']],
  dx: [['truc_chinh', 'chieu', 'nhay_o'], ['nhay_o', 'truc_chinh', 'chieu']],
  xg: [['nua_dien_tich', 'go', 'chia_min'], ['chia_min', 'nua_dien_tich', 'go']],
};
/** Đòn lớn của mỗi cặp, quay lại trong pha Hội Tụ. */
const BIG: Record<Exclude<SummitPhase, 'hoi'>, Act> = { gd: 'o_gian', dx: 'truc_chinh', xg: 'nua_dien_tich' };

const par = (w: World, k: string): number => {
  const v = w.d.enemies[TCC]?.params[k];
  if (v === undefined) throw new Error(`sim: boss.tcc param missing: ${k}`);
  return v;
};
const phasesOf = (w: World): readonly SummitPhase[] => w.spec.boss?.phases ?? ['gd', 'dx'];
/** Số thứ tự pha trên cả trận, 1..4. */
const ordinal = (w: World, k: number): number => (phasesOf(w).includes('hoi') ? 3 : 1) + k;
const share = (w: World): number => (w.d.enemies[TCC] as EnemyDef).hp / (par(w, 'hp1') + par(w, 'hp2'));
const go = (d: Data, st: string): void => { d['st'] = st; d['t'] = 0; };
/** Báo trước: pha đầu trận dài hơn, đòn mở màn mỗi pha dài hơn nữa. */
const warnOf = (w: World, e: Ent, k: string): number => Math.max(MIN_WARN, Math.round(par(w, k) * (e.data['mul'] as number)));
const setSignal = (e: Ent, s: SignalId | null): void => { if (s) e.data['signal'] = s; else delete e.data['signal']; };
const target = (w: World): Ent | undefined => { const p = w.player(); return p && w.hittable(p, 1) ? p : undefined; };

// ───────── vùng của trùm ─────────

const groupOf = (e: Ent): string => `tcc.${e.data['no'] as number}`;
/** Vùng gây đòn. `alone`: tính riêng, không chung lượt trúng với phần còn lại của đòn. */
function blow(w: World, e: Ent, atk: Act, o: Omit<HazardSpec, 'src' | 'live' | 'hit'> & { damage: number; up?: number }, alone = false): Hazard {
  const { damage, up, ...rest } = o;
  // live + 1: tick cuối do `carry` cắt, để không cú trúng nào kịp mất dấu trước nhịp sau
  const h = w.hazard({ ...rest, live: par(w, 'live') + 1, src: e, moveId: `${TCC}.${atk}`, group: alone ? `${groupOf(e)}b` : groupOf(e), hit: { damage: Math.round(damage * par(w, 'power')), hitstun: 20, kb: [2, up ?? 3], hitstop: 6, poise: 22 } });
  if (!alone) h.hitIds.push(...(e.data['hitIds'] as number[]));
  return h;
}
/** Hình báo thuần, không gây đòn. */
const mark = (w: World, e: Ent, o: Omit<HazardSpec, 'src' | 'live' | 'hit'>): Hazard => w.hazard({ ...o, src: e, hit: null, moveId: `${TCC}.mark` });

/** Một đòn nhiều nhịp chỉ trúng mỗi người một lần: nhớ ai đã trúng, chép sang mọi vùng cùng đòn. */
function carry(w: World, e: Ent): void {
  const all = e.data['hitIds'] as number[];
  const own = w.s.hazards.filter((h) => h.group === groupOf(e));
  for (const h of own) for (const id of h.hitIds) if (!all.includes(id)) all.push(id);
  for (const h of own) for (const id of all) if (!h.hitIds.includes(id)) h.hitIds.push(id);
  w.s.hazards = w.s.hazards.filter((h) => h.src !== e.id || !h.hit || h.warn > 0 || h.live > 1);
}
function wipe(w: World, e: Ent): void {
  w.s.hazards = w.s.hazards.filter((h) => h.src !== e.id);
  drop(w, PIECE);
  drop(w, NEST);
}
function drop(w: World, id: string): void { for (const o of w.objects(-1, id)) o.dead = true; }

// ───────── đám điểm: người chơi vừa đứng ở đâu ─────────

const showsDots = (e: Ent): boolean => e.data['pair'] === 'dx' || e.data['pair'] === 'hoi';
function sample(w: World, e: Ent, t: Ent): void {
  const D = e.data;
  if (D['who'] !== t.id) { // người vừa vào là một mẫu mới
    D['who'] = t.id;
    D['hist'] = [];
    D['ht'] = 0;
    drop(w, DOT);
  }
  if (D['ht']-- > 0) return;
  D['ht'] = par(w, 'every') - 1;
  const h = D['hist'] as [number, number][];
  h.push([cxOf(t), cyOf(t)]);
  if (h.length > par(w, 'span')) h.shift();
  if (showsDots(e)) w.spawn(DOT, -1, cxOf(t), cyOf(t) + 2);
}

/** Dải dọc theo hướng (ux, uy) qua (x, y). */
const band = (x: number, y: number, ux: number, uy: number, long: number, thick: number): { shape: 'line'; x: number; y: number; x2: number; y2: number; thick: number } =>
  ({ shape: 'line', x: x - (ux * long) / 2, y: y - (uy * long) / 2, x2: x + (ux * long) / 2, y2: y + (uy * long) / 2, thick });

// ───────── các đòn: start đặt vùng, step trả true khi xong ─────────

interface Impl { start(w: World, e: Ent, t: Ent): void; step(w: World, e: Ent, t: Ent): boolean }
const until = (e: Ent): boolean => e.data['t'] >= e.data['end'];

/** Cầu 1: ô giãn thì cột mực thấp, ô co thì cột cao; mỗi ô cùng một diện tích. */
const oGian: Impl = {
  start(w, e) {
    const warn = warnOf(w, e, 'oWarn');
    for (const q of stretchTiles(w.s.room.w, par(w, 'oWide'), par(w, 'oNarrow'), par(w, 'oLow'), (e.data['no'] as number) % 2 === 0)) {
      blow(w, e, 'o_gian', { x: q.x, y: w.s.room.floor - q.h, w: q.w, h: q.h, warn, signal: 'sig.zone', style: 'hatch', damage: par(w, 'oDamage'), up: 4 });
    }
    w.cue('cue.sim.tcc_axis', cxOf(e), cyOf(e));
    e.data['end'] = warn + par(w, 'live') + 2;
  },
  step: (_w, e) => until(e),
};

/** Lao dọc đúng trục vừa báo. Lượt chẵn trục nằm ngang sát đất, lượt lẻ trục chéo từ trên xuống. */
const lao: Impl = {
  start(w, e, t) {
    const D = e.data;
    const gap = par(w, 'laoDist');
    let side = cxOf(e) < cxOf(t) ? -1 : 1;
    if (Math.abs(clamp(cxOf(t) + side * gap, 24, w.s.room.w - 24) - cxOf(t)) < gap * 0.6) side = -side;
    D['hx'] = clamp(cxOf(t) + side * gap, 24, w.s.room.w - 24);
    D['up'] = D['laps']++ % 2 && feetOf(t) > w.s.room.floor - 24 ? 0 : par(w, 'laoHigh');
    D['aim'] = warnOf(w, e, 'laoWarn');
    D['lock'] = Math.max(MIN_WARN, par(w, 'laoLockWarn'));
    D['hz'] = blow(w, e, 'lao', { shape: 'line', x: cxOf(e), y: cyOf(e), x2: cxOf(t), y2: feetOf(t) - 12, thick: par(w, 'laoThick'), warn: D['aim'] + D['lock'], signal: 'sig.strike', damage: par(w, 'laoDamage') }).id;
    D['ax'] = mark(w, e, { shape: 'line', x: 0, y: 0, x2: 0, y2: 0, thick: 3, warn: D['aim'], signal: 'sig.zone', style: 'pulse' }).id;
    w.cue('cue.sim.tcc_axis', cxOf(e), cyOf(e));
    w.setState(e, `move:${TCC}.lao:startup`);
  },
  step(w, e, t) {
    const D = e.data;
    const F = w.s.room.floor;
    const h = hazardById(w, D['hz']);
    const T = D['t'] as number;
    if (T < D['aim']) {
      flyTo(w, e, D['hx'], F - D['up'], 5);
      e.facing = cxOf(t) < cxOf(e) ? -1 : 1;
      if (h) { h.x = cxOf(e) + e.vx; h.y = cyOf(e); h.x2 = cxOf(t); h.y2 = D['up'] ? feetOf(t) - 12 : cyOf(e); }
      const ax = hazardById(w, D['ax']);
      if (ax && h) { const dx = h.x2 - h.x; const dy = h.y2 - h.y; ax.x = h.x - dx * 3; ax.y = h.y - dy * 3; ax.x2 = h.x + dx * 5; ax.y2 = h.y + dy * 5; }
      return false;
    }
    if (T < D['aim'] + D['lock']) {
      e.vx = 0;
      hover(w, e);
      if (T > D['aim']) return false;
      // Nhịp gõ: trục khóa vào chỗ người chơi SẼ tới nếu giữ nguyên vận tốc
      const x = clamp(cxOf(t) + t.vx * (D['lock'] + 1), t.w / 2, w.s.room.w - t.w / 2);
      D['px'] = clamp(x + (D['up'] ? 0 : e.facing * 40), e.w / 2, w.s.room.w - e.w / 2);
      D['pf'] = D['up'] ? w.groundBelow(x, feetOf(t) - 2) ?? F : F;
      if (h) { h.x = cxOf(e); h.y = D['up'] ? cyOf(e) : F - 14; h.x2 = D['px']; h.y2 = D['up'] ? D['pf'] - 12 : F - 14; h.style = 'pulse'; }
      w.telegraphEvent('sig.strike', TCC);
      w.cue('cue.sim.gt_tap', x, D['pf']);
      return false;
    }
    const n = T - D['aim'] - D['lock'];
    const left = par(w, 'laoTicks') - n;
    if (n === 0) { w.setState(e, `move:${TCC}.lao:active`); w.cue('cue.sim.dash', cxOf(e), cyOf(e)); }
    if (left > 0) {
      e.drop = 3;
      e.vx = (D['px'] - cxOf(e)) / left;
      hover(w, e, (D['pf'] - feetOf(e)) / left);
      return false;
    }
    e.vx = 0;
    if (left === 0) {
      e.x = clamp(D['px'] - e.w / 2, 0, w.s.room.w - e.w);
      e.y = D['pf'] - e.h;
      hover(w, e);
      w.shake(4);
      w.cue('cue.sim.rumble', D['px'], D['pf']);
      w.setState(e, `move:${TCC}.lao:recovery`);
    }
    return n >= par(w, 'laoTicks') + par(w, 'laoStuck');
  },
};

/** Cầu 2: theo chiều ngang là đáy (bị kéo vào), theo chiều dọc là đỉnh (cột phóng lên). */
const yenNgua: Impl = {
  start(w, e, t) {
    const warn = warnOf(w, e, 'yenWarn');
    const W = par(w, 'yenW');
    const side = cxOf(t) < w.s.room.w / 2 ? 1 : -1;
    e.data['px'] = clamp(cxOf(t) + side * par(w, 'yenOff'), W / 2, w.s.room.w - W / 2);
    e.data['pull'] = warn;
    e.data['end'] = warn + par(w, 'live') + 2;
    blow(w, e, 'yen_ngua', { x: e.data['px'] - W / 2, y: 0, w: W, h: w.s.room.floor, warn, signal: 'sig.unblockable', style: 'hatch', damage: par(w, 'yenDamage'), up: 5 });
    w.cue('cue.sim.tcc_axis', e.data['px'], w.s.room.floor);
  },
  step(w, e, t) {
    const by = e.data['px'] - cxOf(t);
    if (e.data['t'] < e.data['pull'] && t.state !== 'dodge') t.x = clamp(t.x + clamp(by, -par(w, 'yenPull'), par(w, 'yenPull')), 0, w.s.room.w - t.w);
    return until(e);
  },
};

/** Cầu 3: elip theo đám điểm người chơi vừa đứng; chém trục dài, rồi trục ngắn. */
function slashAxes(w: World, e: Ent, warn: number): void {
  const c = cloudOf(e.data['hist']);
  const long = clamp(4 * c.long, par(w, 'trucMin'), par(w, 'trucMax'));
  const thick = clamp(4 * c.short, par(w, 'trucThin'), par(w, 'trucThick'));
  blow(w, e, 'truc_chinh', { ...band(c.x, c.y, c.ux, c.uy, long, thick), warn, signal: 'sig.strike', damage: par(w, 'trucDamage') });
  let end = warn;
  if (par(w, 'shortAxis')) {
    end += par(w, 'trucGap');
    blow(w, e, 'truc_chinh', { ...band(c.x, c.y, -c.uy, c.ux, clamp(4 * c.short, par(w, 'trucMin'), par(w, 'trucMax')), par(w, 'trucThin')), warn: end, signal: 'sig.strike', damage: par(w, 'trucDamage2') }, true);
  }
  e.data['end'] = end + par(w, 'live') + 2;
  w.cue('cue.sim.tcc_axis', c.x, c.y);
}
const trucChinh: Impl = {
  start(w, e) { e.data['n'] = par(w, 'again'); slashAxes(w, e, warnOf(w, e, 'trucWarn')); },
  step(w, e) {
    if (!until(e)) return false;
    if (e.data['n']-- <= 0) return true;
    // Lần chém thứ hai với điểm mới là một đòn khác
    e.data['no']++;
    e.data['hitIds'] = [];
    e.data['t'] = 0;
    slashAxes(w, e, warnOf(w, e, 'trucWarn'));
    return false;
  },
};

/** Cầu 5: quân nhảy giữa ba ổ; cột trên mỗi ổ đúng bằng hàng của Pᵏ. Đường đi đã rút xong ngay lúc báo. */
const nhayO: Impl = {
  start(w, e, t) {
    const D = e.data;
    const F = w.s.room.floor;
    const gap = par(w, 'oGap');
    const mid = clamp(cxOf(t), gap + 40, w.s.room.w - gap - 40);
    const xs = [mid - gap, mid, mid + gap];
    let at = w.randInt(3);
    const path = [at];
    for (let i = 0; i < 4; i++) path.push((at = jumpFrom(at, w.rand())));
    D['xs'] = xs;
    D['path'] = path;
    D['row'] = [0, 1, 2].map((i) => (i === path[0] ? 1 : 0));
    const warn = 4 * par(w, 'hopStep') + par(w, 'hopLock');
    D['end'] = warn + par(w, 'live') + 2;
    D['hzs'] = xs.map((x, i) => blow(w, e, 'nhay_o', {
      x: x - par(w, 'hopW') / 2, y: F - 20, w: par(w, 'hopW'), h: 20, warn, signal: 'sig.probable', probability: D['row'][i], willHit: i === at, certainAt: par(w, 'hopLock'), damage: par(w, 'hopDamage'),
    }).id);
    drop(w, NEST);
    for (const x of xs) w.spawn(NEST, -1, x, F);
    D['pc'] = w.spawn(PIECE, -1, xs[path[0] as number] as number, F - 6).id;
    this.step(w, e, t);
  },
  step(w, e) {
    const D = e.data;
    const S = par(w, 'hopStep');
    const F = w.s.room.floor;
    const T = D['t'] as number;
    const k = Math.min(4, Math.floor(T / S));
    if (T % S === 0 && T > 0 && T <= 4 * S) {
      D['row'] = jumpRow(D['row']);
      w.cue('cue.sim.tcc_hop', D['xs'][D['path'][k]], F);
    }
    (D['hzs'] as number[]).forEach((id, i) => {
      const h = hazardById(w, id);
      if (!h) return;
      const p = D['row'][i] as number;
      h.probability = p;
      h.h = h.warn <= h.certainAt + 1 && h.willHit ? par(w, 'hopH') : 16 + (par(w, 'hopH') - 16) * p;
      h.y = F - h.h;
    });
    const o = w.ent(D['pc']);
    if (o) {
      const a = D['xs'][D['path'][k]] as number;
      const b = D['xs'][D['path'][Math.min(4, k + 1)]] as number;
      const f = k >= 4 ? 0 : (T % S) / S;
      o.x = a + (b - a) * f - o.w / 2;
      o.y = F - 6 - o.h - 96 * f * (1 - f);
    }
    if (!until(e)) return false;
    drop(w, PIECE);
    drop(w, NEST);
    return true;
  },
};

/** Cầu 6: mực dâng từ trái sang phải dưới các cột; đầy đúng một nửa diện tích ở đâu thì nổ ở đó. */
const nuaDienTich: Impl = {
  start(w, e, t) {
    const D = e.data;
    const n = par(w, 'nuaCols');
    const W = w.s.room.w / n;
    const F = w.s.room.floor;
    // Đỉnh ở cột người chơi hoặc cột kề; hai đỉnh thì chỗ chia đôi rơi vào khoảng giữa hai đỉnh
    const top = clamp(Math.floor(cxOf(t) / W) + w.randInt(3) - 1, 0, n - 1);
    const other = par(w, 'twin') && w.randInt(2) ? clamp(top + (top < n / 2 ? 3 : -3), 0, n - 1) : top;
    const cols = Array.from({ length: n }, (_, i) => 14 + Math.round(76 / (1 + Math.min(Math.abs(i - top), Math.abs(i - other)))) + w.randInt(9));
    const warn = warnOf(w, e, 'nuaWarn');
    D['cols'] = cols;
    D['fill'] = warn - par(w, 'nuaLock');
    D['px'] = clamp(quantile(cols, W, 0.5), par(w, 'nuaW') / 2, w.s.room.w - par(w, 'nuaW') / 2);
    D['end'] = warn + par(w, 'live') + 2;
    const all = cols.reduce((a, b) => a + b, 0);
    cols.forEach((c, i) => mark(w, e, { x: i * W, y: F - c, w: W, h: c, warn: D['fill'], signal: 'sig.probable', probability: Math.round((c / all) * 100) / 100, certainAt: 0 }));
    D['ax'] = mark(w, e, { shape: 'line', x: 0, y: F, x2: 0, y2: F - 104, thick: 4, warn: D['fill'], signal: 'sig.zone', style: 'pulse' }).id;
    w.cue('cue.sim.tcc_fill', cxOf(e), cyOf(e));
  },
  step(w, e) {
    const D = e.data;
    const ax = hazardById(w, D['ax']);
    if (ax) ax.x = ax.x2 = quantile(D['cols'], w.s.room.w / par(w, 'nuaCols'), Math.min(0.5, (0.5 * (D['t'] + 1)) / D['fill']));
    if (D['t'] === D['fill']) {
      const H = par(w, 'nuaH');
      blow(w, e, 'nua_dien_tich', { x: D['px'] - par(w, 'nuaW') / 2, y: w.s.room.floor - H, w: par(w, 'nuaW'), h: H, warn: par(w, 'nuaLock'), signal: 'sig.certain', style: 'solid', damage: par(w, 'nuaDamage'), up: 4 });
      w.cue('cue.sim.xs_missed_beat', D['px'], w.s.room.floor);
    }
    return until(e);
  },
};

/** Tổng Riemann: cùng một đường cong, chia 4 rồi 8 rồi 16 cột. Cột cao quá vạch thì nổ. */
function cutColumns(w: World, e: Ent, t: Ent, n: number, warn: number): void {
  const D = e.data;
  const F = w.s.room.floor;
  const W = w.s.room.w / n;
  const line = par(w, 'chiaH');
  const v = riemann(D['cells'], n);
  const hot = openGap(v.map((x) => x > 0.5), W, cxOf(t), par(w, 'chiaReach'), par(w, 'chiaGap'));
  hot.forEach((on, i) => {
    const h = Math.round(clamp(on ? line + 6 + (v[i] as number) * 30 : (v[i] as number) * 2 * line, 10, on ? 120 : line - 14));
    if (on) blow(w, e, 'chia_min', { x: i * W, y: F - h, w: W, h, warn, signal: 'sig.zone', style: 'hatch', damage: par(w, 'chiaDamage'), up: 4 });
    else mark(w, e, { x: i * W, y: F - h, w: W, h, warn, signal: 'sig.safe' });
  });
  mark(w, e, { shape: 'line', x: 0, y: F - line, x2: w.s.room.w, y2: F - line, thick: 2, warn, signal: 'sig.zone', style: 'pulse' });
  w.cue('cue.sim.gt_split', cxOf(t), F);
  D['end'] = warn + par(w, 'live') + 2;
}
const chiaMin: Impl = {
  start(w, e, t) {
    // Sóng rộng quyết cột lớn, sóng hẹp lộ ra khi chia nhỏ; chỗ người chơi đứng luôn ở lưng sóng cao
    const at = (cxOf(t) / w.s.room.w) * 16;
    const own = Math.floor(clamp(at, 0, 15) / 4) * 4 + 1.5;
    const f = 0.09 + w.randInt(3) * 0.02;
    const g = w.rand();
    e.data['cells'] = Array.from({ length: 16 }, (_, i) => clamp(0.5 + 0.34 * turnSin(0.25 + (i - own) * f) + 0.24 * turnSin(g + i * 0.31), 0, 1));
    e.data['n'] = 4;
    cutColumns(w, e, t, 4, warnOf(w, e, 'chiaWarn'));
  },
  step(w, e, t) {
    if (!until(e)) return false;
    if (e.data['n'] >= par(w, 'chiaMax')) return true;
    e.data['n'] *= 2;
    e.data['t'] = 0;
    cutColumns(w, e, t, e.data['n'], warnOf(w, e, 'chiaNextWarn'));
    return false;
  },
};

/** Cầu 7: elip quanh trung bình; mỗi lần số mẫu gấp bốn thì mọi bán trục còn một nửa. */
function converge(w: World, e: Ent): void {
  const D = e.data;
  const n = D['n'] as number;
  const c = cloudOf(D['hist']);
  if (n === 0) { D['ux'] = c.ux; D['uy'] = c.uy; }
  else if (par(w, 'turn')) [D['ux'], D['uy']] = [(D['ux'] - D['uy']) * 0.70710678, (D['ux'] + D['uy']) * 0.70710678];
  const k = n === 0 ? 1 : n === 1 ? 0.5 : 0.25;
  const warn = warnOf(w, e, ['hoiWarn', 'hoiWarn2', 'hoiWarn3'][n] as string);
  blow(w, e, 'hoi_tu', { ...band(c.x, c.y, D['ux'], D['uy'], 2 * par(w, 'hoiLong') * k, 2 * par(w, 'hoiShort') * k), warn, signal: 'sig.strike', damage: par(w, ['hoiDamage', 'hoiDamage2', 'hoiDamage3'][n] as string) });
  D['end'] = warn + par(w, 'live') + 2;
  w.cue('cue.sim.tcc_axis', c.x, c.y);
}
const hoiTu: Impl = {
  start(w, e) { e.data['n'] = 0; converge(w, e); },
  step(w, e) {
    if (!until(e)) return false;
    if (++e.data['n'] >= par(w, 'hoiBeats')) return true;
    e.data['t'] = 0;
    converge(w, e);
    return false;
  },
};

// ───────── nhát đỡ được ─────────

function chase(w: World, e: Ent, t: Ent, reach: number): number {
  const d = w.d.enemies[TCC] as EnemyDef;
  const dx = cxOf(t) - cxOf(e);
  e.facing = dx < 0 ? -1 : 1;
  if (e.ground && feetOf(e) < feetOf(t) - 20) e.drop = 12;
  e.vx = approach(e.vx, Math.abs(dx) > reach ? d.speed * e.facing : 0, 0.2);
  w.setState(e, Math.abs(e.vx) > 0.2 ? 'run' : 'idle');
  return Math.abs(dx);
}
function swing(w: World, e: Ent, slot: string): void {
  e.vx = 0;
  e.data['mv'] = (w.d.enemies[TCC] as EnemyDef).moves[slot];
  e.data['mt'] = 0;
  if (slot.startsWith('chieu')) { // trục đứng qua trùm; nhát đâm vuông góc với nó
    mark(w, e, { shape: 'line', x: cxOf(e), y: w.s.room.floor - 110, x2: cxOf(e), y2: w.s.room.floor, thick: 3, warn: (w.d.moves[e.data['mv']] as MoveDef).startup, signal: 'sig.zone', style: 'pulse' });
  }
  w.startMove(e, e.data['mv'], { scale: par(w, 'power') });
}
/** Chiêu vừa hết: true nếu hết giữa chừng, tức bị đỡ đúng lúc. */
const cutShort = (w: World, e: Ent): boolean => e.data['mt'] < (w.d.moves[e.data['mv']] as MoveDef).total - 1;

const stab = (slot: Act): Impl => ({
  start(_w, e) { e.data['mv'] = ''; },
  step(w, e, t) {
    const D = e.data;
    if (e.move) { D['mt'] = e.move.t; return false; }
    if (D['mv']) {
      if (cutShort(w, e)) D['bonus'] = par(w, 'parryOpen');
      return true;
    }
    const far = chase(w, e, t, (w.d.enemies[TCC] as EnemyDef).range - 8);
    if (far <= (w.d.enemies[TCC] as EnemyDef).range && e.ground) swing(w, e, slot);
    else if (D['t'] > par(w, 'approach')) return true; // chạy mãi thì chuyển sang đòn vùng
    return false;
  },
});
/** Nhát chấm, nhát chiếu, gõ bút nối nhau. Đỡ cả ba thì hở dài. */
const baNhat: Impl = {
  start(w, e) { Object.assign(e.data, { mv: '', n: 0, got: 0, gap: par(w, 'tripleGap') }); },
  step(w, e, t) {
    const D = e.data;
    if (e.move) { D['mt'] = e.move.t; return false; }
    if (D['mv']) {
      if (cutShort(w, e)) D['got']++;
      D['mv'] = '';
      D['gap'] = par(w, 'tripleGap');
      if (++D['n'] === 3) {
        if (D['got'] === 3) D['bonus'] = par(w, 'tripleOpen');
        return true;
      }
    }
    chase(w, e, t, 36);
    if (--D['gap'] <= 0) swing(w, e, `${STAB[D['n']] as string}3`);
    return false;
  },
};

const IMPL: Record<Act, Impl> = {
  o_gian: oGian, lao, yen_ngua: yenNgua, truc_chinh: trucChinh, nhay_o: nhayO, nua_dien_tich: nuaDienTich, chia_min: chiaMin, hoi_tu: hoiTu, ba_nhat: baNhat,
  cham: stab('cham'), chieu: stab('chieu'), go: stab('go'),
};

// ───────── nhịp trận ─────────

/** Chuỗi đòn kế tiếp của pha đang chạy. */
function nextCombo(w: World, e: Ent): Act[] {
  const D = e.data;
  const i = D['lap']++;
  const pair = D['pair'] as SummitPhase;
  if (pair === 'hoi') {
    const echo = w.spec.boss?.echo;
    return e.hp <= e.maxHp * D['floor'] * 0.5 && echo && echo !== 'hoi' ? ['hoi_tu', BIG[echo], 'ba_nhat'] : ['hoi_tu', 'ba_nhat'];
  }
  const list = [...(COMBO[pair][i % 2] as readonly Act[])];
  if (pair === 'gd' && par(w, 'yen') === 1 && i % 2) list[1] = 'yen_ngua';
  if (pair === 'gd' && par(w, 'yen') === 2) list.splice(list.indexOf('o_gian') + 1, 0, 'yen_ngua');
  return list;
}
function begin(w: World, e: Ent, t: Ent): void {
  const D = e.data;
  if (!(D['q'] as Act[]).length) D['q'] = nextCombo(w, e);
  const act = (D['q'] as Act[]).shift() as Act;
  D['no']++;
  D['hitIds'] = [];
  D['bonus'] = 0;
  D['mul'] = (ordinal(w, D['k']) === 1 ? par(w, 'leadMul') : 1) * (D['fresh'] ? par(w, 'firstMul') : 1);
  D['fresh'] = false;
  e.vx = 0;
  e.facing = cxOf(t) < cxOf(e) ? -1 : 1;
  go(D, act);
  if (act !== 'lao' && act !== 'ba_nhat' && !STAB.includes(act)) w.setState(e, `cast:${act}`);
  IMPL[act].start(w, e, t);
}
/** Xẹp xuống thành một vạch: đây là lúc đánh. */
function expose(w: World, e: Ent, ticks: number, mul = 1): void {
  go(e.data, 'open');
  e.data['end'] = ticks;
  e.data['soft'] = mul;
  e.vx = 0;
  setSignal(e, 'sig.objective');
  w.setState(e, 'open');
  w.cue('cue.sim.tcc_open', cxOf(e), cyOf(e));
}
function finishAct(w: World, e: Ent): void {
  const D = e.data;
  if (D['bonus'] > 0 || !(D['q'] as Act[]).length) expose(w, e, D['q'].length ? D['bonus'] : par(w, 'open') + D['bonus']);
  else pause(w, e);
}
/** Nghỉ giữa hai đòn, dài ngắn lệch nhau vài tick để không thuộc lòng theo đồng hồ. */
function pause(w: World, e: Ent): void {
  go(e.data, 'rest');
  e.data['end'] = par(w, 'rest') + w.randInt(par(w, 'restVar'));
}
function enterPhase(w: World, e: Ent, k: number): void {
  const D = e.data;
  wipe(w, e);
  drop(w, ABSENT);
  drop(w, DOT);
  e.move = null;
  e.stun = 0;
  setSignal(e, null);
  Object.assign(D, { k, pair: phasesOf(w)[k], q: [], lap: 0, fresh: true, bonus: 0, soft: 1, seat: 0, floor: nextFloor(w, e) });
  go(D, 'phase');
  w.setState(e, 'phase');
  w.events.push({ type: 'phase', tick: w.s.tick, bossId: TCC, phase: ordinal(w, k) });
  w.cue('cue.sim.tcc_knot', cxOf(e), cyOf(e));
}

/** Ghế trống của pha Diện Tích Đầy: lấp đủ cả hai thì tổng khớp lại, trùm khựng và hở. Không bắt buộc. */
function stepSeats(w: World, e: Ent): void {
  const D = e.data;
  if (D['pair'] !== 'xg') return;
  const seats = w.objects(-1, ABSENT);
  if (!seats.length) {
    if (D['seat']-- > 0) return;
    for (const at of [0.08, 0.92]) {
      const s = w.spawn(ABSENT, -1, w.s.room.w * at, w.s.room.floor);
      s.state = 'absent';
      setSignal(s, 'sig.objective');
    }
    return;
  }
  for (const s of seats) {
    if (s.data['full'] || !fillSeat(w, s, par(w, 'seatHold'))) continue;
    s.data['full'] = true;
    setSignal(s, 'sig.safe');
    w.setState(s, 'counted');
    w.cue('cue.sim.xs_seat', cxOf(s), cyOf(s));
  }
  if (e.move || !seats.every((s) => s.data['full'])) return;
  drop(w, ABSENT);
  D['seat'] = par(w, 'seatBack');
  wipe(w, e);
  D['q'] = [];
  expose(w, e, par(w, 'seatOpen'), par(w, 'seatMul'));
}

registerBoss(TCC, {
  alwaysTick: true,
  init(w, e) {
    const two = ordinal(w, 0) === 3;
    e.hp = e.maxHp = Math.round((par(w, two ? 'hp3' : 'hp1') + par(w, two ? 'hp4' : 'hp2')) * share(w));
    Object.assign(e.data, { k: 0, no: 0, laps: 0, hist: [], ht: 0, who: 0, hitIds: [], mul: 1, mv: '', mt: 0, done: false });
    enterPhase(w, e, 0);
  },
  tick(w, e) {
    const D = e.data;
    D['t']++;
    carry(w, e);
    const t = target(w);
    if (D['st'] === 'end') { // nút lỏng ra: phòng I xong
      e.inv = 2;
      e.vx = approach(e.vx, 0, 0.3);
      w.setState(e, 'open');
      if (D['t'] >= par(w, 'loosen')) D['done'] = true;
      return;
    }
    if (D['k'] === 0 && e.hp <= Math.round(e.maxHp * nextFloor(w, e))) enterPhase(w, e, 1);
    if (t) sample(w, e, t);
    if (D['st'] === 'phase') {
      e.inv = 2;
      e.vx = approach(e.vx, 0, 0.3);
      if (feetOf(e) < w.s.room.floor - 20) e.drop = 12;
      w.setState(e, 'phase');
      if (D['t'] >= par(w, 'phaseTicks')) pause(w, e);
      return;
    }
    if (!t) { // không còn ai để ngắm: dừng, không để sót hình báo
      e.vx = approach(e.vx, 0, 0.3);
      if (!e.move && D['st'] !== 'rest' && D['st'] !== 'open') { wipe(w, e); D['q'] = []; pause(w, e); }
      return;
    }
    stepSeats(w, e);
    if (D['st'] === 'open') {
      e.vx = approach(e.vx, 0, 0.3);
      w.setState(e, 'open');
      if (D['t'] < D['end']) return;
      setSignal(e, null);
      D['soft'] = 1;
      pause(w, e);
      return;
    }
    if (D['st'] === 'rest') {
      chase(w, e, t, 70);
      if (until(e)) begin(w, e, t);
      return;
    }
    const act = D['st'] as Act;
    if (act !== 'lao' && act !== 'ba_nhat' && !STAB.includes(act)) e.vx = approach(e.vx, 0, 0.3);
    if (IMPL[act].step(w, e, t)) finishAct(w, e);
  },
  onHit(w, e, p, damage) {
    const D = e.data;
    if (D['soft'] > 1) e.hp = Math.max(0, e.hp - soak(w, e, p.moveId, Math.round(damage * (D['soft'] - 1))));
    if (D['k'] === 0) { e.hp = Math.max(e.hp, Math.round(e.maxHp * nextFloor(w, e))); return; } // không ai bỏ qua được pha sau
    if (ordinal(w, 1) === 4 || e.hp > 0) return;
    // Phòng I không hạ trùm: nút chỉ lỏng ra một vòng
    e.hp = 1;
    e.inv = 2;
    e.move = null;
    wipe(w, e);
    drop(w, ABSENT);
    drop(w, DOT);
    setSignal(e, null);
    go(D, 'end');
    w.cue('cue.sim.tcc_apart', cxOf(e), cyOf(e));
  },
  onDeath(w, e) {
    drop(w, PIECE);
    drop(w, NEST);
    drop(w, DOT);
    drop(w, ABSENT);
    w.cue('cue.sim.tcc_apart', cxOf(e), cyOf(e));
  },
  outcome: (_w, e) => (e.hp <= 0 || e.data['done'] ? 'win' : null),
});

/** Phần máu còn lại khi pha đầu của phòng kết thúc. */
function nextFloor(w: World, e: Ent): number {
  return (par(w, ordinal(w, 0) === 1 ? 'hp2' : 'hp4') * share(w)) / e.maxHp;
}
