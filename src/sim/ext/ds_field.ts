/**
 * Sân đấu của Đại số tuyến tính: trục, nền trượt theo trục, ép chiều và cách mở lại (Tag hoặc kính).
 * Mọi trạng thái nằm ở boss.data:
 *   phase 1|2 · axis 'h'|'v'|'d' · slope ±1 · axisNo (tăng mỗi lần đổi trục) · axisT (tick báo trục còn lại)
 *   sq 0 mở | 1 đang báo | 2 đang ép · sqT đồng hồ của sq · act thành viên trên sân ở tick trước
 */
import type { Ent, Hazard } from '../types';
import { cxOf, feetOf, overlap, type HazardSpec, type World } from '../world';
import { approach, clamp } from '../math';
import { Btn } from '../../contract/sim';

export type Axis = 'h' | 'v' | 'd';
export const AXES: readonly Axis[] = ['h', 'v', 'd'];
export const PROMPT = 'obj.sim.ds.lens';

export const par = (w: World, k: string): number => {
  const v = w.d.enemies['boss.ds']?.params[k];
  if (v === undefined) throw new Error(`sim: boss.ds param missing: ${k}`);
  return v;
};
export const gimmickOf = (w: World): string | undefined => w.spec.boss?.gimmick;

/** Dấu hình của trục nằm ở `state`, màu ở `colorKey`: renderer phải vẽ cả hai. */
export function paint(e: Ent, axis: Axis, prefix = '', suffix = ''): void {
  e.state = `${prefix}axis:${axis}${suffix}`;
  e.data['axis'] = axis;
  e.data['colorKey'] = `c.axis.${axis}`;
}
export const prop = (w: World, id: string, x: number, feet = w.s.room.floor): Ent => w.spawn(id, -1, x, feet);

/** Đòn của trùm. Vật cần bảo vệ chỉ hỏng vì đòn nhắm vào nó (`aim`), không hỏng oan vì đòn quét. */
export function cast(w: World, e: Ent, o: Omit<HazardSpec, 'src'>, aim = false): Hazard {
  const h = w.hazard({ ...o, src: e });
  if (!aim && w.s.room.protect) h.hitIds.push(w.s.room.protect);
  return h;
}

// ───────── Trục ─────────

/** Chọn trục và báo bằng trục sáng. Đòn chỉ ra sau khi trục sáng tắt. */
export function announce(w: World, e: Ent, axis: Axis): void {
  const R = w.s.room;
  const D = e.data;
  const warn = par(w, 'axisWarn');
  const t = w.nearestFoe(e);
  const x = t ? cxOf(t) : R.w / 2;
  D['axis'] = axis;
  D['slope'] = x < R.w / 2 ? -1 : 1;
  D['axisNo']++;
  D['axisT'] = warn;
  const my = R.floor - 60;
  const s = D['slope'] as number;
  const line = axis === 'h' ? { x: 0, y: my, x2: R.w, y2: my } : axis === 'v' ? { x, y: 0, x2: x, y2: R.floor } : { x: x - s * 170, y: my - 170, x2: x + s * 60, y2: my + 60 };
  w.hazard({ shape: 'line', ...line, thick: 4, warn, signal: 'sig.zone', style: 'pulse', src: e, moveId: 'boss.ds.axis' });
  const mark = w.ent(D['mark']);
  if (mark) paint(mark, axis);
  w.cue('cue.sim.ds_axis', cxOf(e), e.y);
  if (D['sq'] !== 0) return;
  // Xoay nền: nền trượt theo trục; chỗ sẽ tới được vẽ trước
  const home = D['home'] as number[][];
  D['goal'] = home.map(([hx = 0, hy = 0, pw = 0], i) => {
    if (axis === 'h') return [hx + 58 * (hx + pw / 2 < R.w / 2 ? 1 : -1), hy];
    return [hx, hy + (axis === 'v' || i % 2 === 0 ? 16 : 0)];
  });
  R.platforms.forEach((p, i) => {
    const g = D['goal'][i];
    if (g && (g[0] !== p.x || g[1] !== p.y)) w.hazard({ x: g[0], y: g[1], w: p.w, h: p.h, warn: warn + par(w, 'platMove'), signal: 'sig.safe', style: 'pulse', src: e, moveId: 'boss.ds.platform' });
  });
}

function slidePlatforms(w: World, e: Ent): void {
  const D = e.data;
  if (D['axisT'] > 0) { D['axisT']--; return; }
  if (D['sq'] === 2) return;
  const n = par(w, 'platMove');
  w.s.room.platforms.forEach((p, i) => {
    const g = D['goal'][i];
    const h = D['home'][i];
    if (!g || !h || (g[0] === p.x && g[1] === p.y)) return;
    const nx = approach(p.x, g[0], 58 / n);
    const ny = approach(p.y, g[1], 16 / n);
    for (const u of w.s.ents) {
      if (!w.isUnit(u) || !u.on || !u.ground || Math.abs(feetOf(u) - p.y) > 0.01 || u.x + u.w <= p.x || u.x >= p.x + p.w) continue;
      u.x = clamp(u.x + nx - p.x, 0, w.s.room.w - u.w);
      u.y += ny - p.y;
    }
    p.x = nx;
    p.y = ny;
  });
}

// ───────── Ép chiều ─────────

export function startSqueeze(w: World, e: Ent): void {
  const R = w.s.room;
  const warn = par(w, 'squeezeWarn');
  e.data['sq'] = 1;
  e.data['sqT'] = warn;
  announce(w, e, 'v');
  w.hazard({ x: 0, y: 0, w: R.w, h: R.floor - par(w, 'lane'), warn, signal: 'sig.zone', style: 'hatch', src: e, moveId: 'boss.ds.squeeze' });
  w.hazard({ x: R.w / 2 - 6, y: R.floor - par(w, 'lane'), w: 12, h: par(w, 'lane'), warn, signal: 'sig.zone', style: 'hatch', src: e, moveId: 'boss.ds.squeeze' });
  w.cue('cue.sim.ds_squeeze', R.w / 2, R.floor);
}

function closeSqueeze(w: World, e: Ent): void {
  const R = w.s.room;
  const p = w.player();
  const top = R.floor - par(w, 'lane');
  const mid = R.w / 2;
  const left = !p || cxOf(p) < mid;
  R.platforms = [];
  const wall = { x: mid - 6, y: top, w: 12, h: R.floor - top };
  // Mái đi cùng tường: hai khối cuối của solids, gỡ theo số lượng khi mở lại
  R.solids.push({ x: 0, y: -400, w: R.w, h: 400 + top }, wall);
  const D = e.data;
  D['sq'] = 2;
  const cell = left ? 1 : -1;
  if ((cxOf(e) - mid) * cell < 40) e.x = mid + cell * 130 - e.w / 2;
  for (const u of w.s.ents) {
    if (!w.isUnit(u) || !u.on) continue;
    if (u.y < top) { u.y = top; u.vy = Math.max(0, u.vy); }
    if (feetOf(u) > R.floor) u.y = R.floor - u.h;
    if (overlap(u, wall)) u.x = cxOf(u) < mid ? wall.x - u.w : wall.x + wall.w;
  }
  const lens = ensureLens(w, e);
  lens.x = mid - cell * 170 - lens.w / 2;
  const entry = prop(w, 'prop.ds.entry', mid + cell * 60);
  entry.layer = e.layer;
  D['entry'] = entry.id;
}

function restore(w: World, e: Ent, inn: Ent | null): void {
  const R = w.s.room;
  const D = e.data;
  R.solids.splice(-2, 2);
  R.platforms = (D['home'] as number[][]).map(([x = 0, y = 0, pw = 0]) => ({ x, y, w: pw, h: 6 }));
  D['goal'] = D['home'];
  D['sq'] = 0;
  D['sqT'] = par(w, 'openTicks');
  const entry = w.ent(D['entry']);
  if (inn && entry) {
    // Người dự bị vào bằng trục độc lập: ở phía bên kia bức tường
    inn.x = cxOf(entry) - inn.w / 2;
    inn.y = R.floor - inn.h;
    inn.vx = inn.vy = 0;
    inn.facing = cxOf(e) < cxOf(inn) ? -1 : 1;
    inn.inv = Math.max(inn.inv, par(w, 'entryInv'));
  }
  if (entry) entry.dead = true;
  if (gimmickOf(w) !== 'g.a1.twin_basis') { const l = w.ent(D['lens']); if (l) l.dead = true; D['lens'] = 0; }
  else { const l = w.ent(D['lens']); if (l) l.x = R.w / 2 - l.w / 2; }
  dropHazards(w, e);
  D['q'] = [];
  D['open'] = 1;
  D['wait'] = par(w, 'restoreOpen');
  w.cue('cue.sim.ds_restore', R.w / 2, R.floor);
  w.shake(4);
}

export function dropHazards(w: World, e: Ent): void { w.s.hazards = w.s.hazards.filter((h) => h.src !== e.id); }

export function ensureLens(w: World, e: Ent): Ent {
  let l = w.ent(e.data['lens']);
  if (!l) {
    l = prop(w, 'prop.ds.lens', w.s.room.w / 2);
    l.data['ix'] = { id: 'ix.sim.ds.lens', promptKey: PROMPT, need: par(w, 'lensHold'), hold: 0, inRange: false };
    e.data['lens'] = l.id;
  }
  return l;
}

/** Đổi trục nhìn: mở chiều đang bị ép; ở A1 pha 2 còn chuyển cả đội sang căn phòng kia. */
function turn(w: World, e: Ent, inn: Ent | null): void {
  if (e.data['sq'] === 2) restore(w, e, inn);
  if (gimmickOf(w) !== 'g.a1.twin_basis' || e.data['phase'] !== 2) return;
  const p = w.player();
  if (!p) return;
  p.layer = 1 - p.layer;
  dropHazards(w, e); // đòn còn treo ở phòng cũ không theo sang
  const mark = w.ent(e.data['mark']);
  if (mark) mark.layer = p.layer;
}

/** Chạy mỗi tick từ gimmick (kể cả khi trùm choáng) và từ trùm; `fieldAt` giữ cho không chạy đôi. */
export function stepField(w: World, e: Ent): void {
  const D = e.data;
  if (D['fieldAt'] === w.s.tick || e.hp <= 0) return;
  D['fieldAt'] = w.s.tick;
  const act = w.team(0).active;
  if (act !== D['act']) {
    D['act'] = act;
    turn(w, e, w.player() ?? null);
  }
  stepLens(w, e);
  const p = w.player();
  if (p) e.layer = p.layer; // thân trùm có mặt ở cả hai phòng
  const mark = w.ent(D['mark']);
  if (mark) { mark.x = cxOf(e) - mark.w / 2; mark.y = e.y - 18; }
  slidePlatforms(w, e);
  if (D['phase'] === 2 && D['sqT'] > 0 && D['sq'] !== 2) {
    D['sqT']--;
    if (D['sq'] === 1 && D['sqT'] === 0) closeSqueeze(w, e);
  }
}

function stepLens(w: World, e: Ent): void {
  const l = w.ent(e.data['lens']);
  const p = w.player();
  if (!l || !p) return;
  const ix = l.data['ix'];
  ix.inRange = p.hp > 0 && p.stun === 0 && !p.move && p.state !== 'dodge' && p.state !== 'guard' && Math.abs(cxOf(p) - cxOf(l)) <= 24 && Math.abs(feetOf(p) - feetOf(l)) <= 34;
  if (!ix.inRange || !(w.team(0).held & Btn.Interact)) { ix.hold = Math.max(0, ix.hold - 0.5); return; } // nhả tay hay trúng đòn thì tụt dần, không mất trắng
  if (++ix.hold < ix.need) return;
  ix.hold = 0;
  w.events.push({ type: 'interact', tick: w.s.tick, interactId: ix.id });
  w.cue('cue.sim.interact', cxOf(l), feetOf(l));
  turn(w, e, null);
}
