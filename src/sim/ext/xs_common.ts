/** Dùng chung cho trùm Xác suất thống kê và hai cơ chế trận cuối của nó. Mọi trạng thái nằm trong e.data / room.gimmick. */
import { Btn, type SignalId } from '../../contract/sim';
import type { Data, Ent, Hazard } from '../types';
import { cxOf, cyOf, feetOf, overlap, type World } from '../world';
import { approach } from '../math';
import { hazardHits } from '../objects';

export const XS = 'boss.xs';
export const CHAIR = 'prop.xs.ghe_trong';
export const ABSENT = 'prop.xs.ghe_vang';
export const SEATED = 'prop.xs.ghe_nguoi';
export const COPY = 'prop.xs.mau_trung';
export const SOURCE = 'prop.xs.nguon';
/** moveId của mọi vùng xác suất. */
export const SAMPLE = 'xs.sample';
const LINK_TICKS = 120;

export function num(w: World, k: string): number {
  const v = w.d.enemies[XS]?.params[k];
  if (v === undefined) throw new Error(`sim: boss.xs missing param ${k}`);
  return v;
}

export const setSignal = (e: Ent, s: SignalId | null): void => { if (s) e.data['signal'] = s; else delete e.data['signal']; };

// ───────── Đường nối thấy được (hazard không có đòn, tự làm mới) ─────────

export function link(w: World, d: Data, key: string, a: { x: number; y: number }, b: { x: number; y: number }, hot: boolean): void {
  const links = (d['links'] ??= {}) as Record<string, number>;
  let h = w.s.hazards.find((q) => q.id === links[key]);
  if (!h) {
    h = w.hazard({ shape: 'line', x: a.x, y: a.y, warn: LINK_TICKS, signal: 'sig.objective', moveId: 'xs.link' });
    links[key] = h.id;
  }
  h.x = a.x; h.y = a.y; h.x2 = b.x; h.y2 = b.y;
  h.style = hot ? 'pulse' : 'dashed';
  h.warn = hot ? LINK_TICKS / 3 : LINK_TICKS; // warn nhỏ hơn = nét dày hơn
}
export function unlink(w: World, d: Data, key: string): void {
  const links = (d['links'] ?? {}) as Record<string, number>;
  const id = links[key];
  if (id === undefined) return;
  w.s.hazards = w.s.hazards.filter((h) => h.id !== id);
  delete links[key];
}

/** Vật vừa bị đánh? Máu được trả lại ngay: đánh không làm nó mất đi. */
export function struck(e: Ent): boolean {
  if (e.hp >= e.maxHp) return false;
  e.hp = e.maxHp;
  return true;
}

// ───────── Ghế ─────────

/** Đứng cạnh ghế để tính chỗ đó vào mẫu; giữ Interact thì nhanh gấp đôi, rời đi thì tụt dần. true = đủ. */
export function fillSeat(w: World, seat: Ent, need: number): boolean {
  const p = w.player();
  const on = !!p && p.hp > 0 && p.stun === 0 && p.ground && Math.abs(cxOf(p) - cxOf(seat)) <= num(w, 'seatR') && Math.abs(feetOf(p) - feetOf(seat)) < 6;
  const v = Math.max(0, (seat.data['hold'] ?? 0) + (on ? ((w.team(0).held & Btn.Interact) !== 0 ? 2 : 1) : -1));
  seat.data['hold'] = Math.min(need, v);
  seat.data['meter'] = Math.min(1, v / need);
  return v >= need;
}

// ───────── Lộ điểm yếu ─────────

/** Bỏ mọi vùng lấy mẫu chưa nổ. */
export function clearSample(w: World): void { w.s.hazards = w.s.hazards.filter((h) => h.moveId !== SAMPLE || h.warn === 0); }

/** Khe hở ngắn: đòn trúng đau hơn trong `ticks` tick, trùm vẫn hành động. */
export function crack(b: Ent, ticks: number): void {
  if (b.hp <= 0 || b.data['sealed']) return;
  b.data['open'] = Math.max(b.data['open'] ?? 0, ticks);
  setSignal(b, 'sig.objective');
}
/** Gộp hoặc xoá một bản trùng. */
export function mergeCopy(w: World, b: Ent, c: Ent): void {
  c.dead = true;
  unlink(w, b.data, `c${c.id}`);
  w.cue('cue.sim.xs_merge', cxOf(c), cyOf(c));
  w.shake(3);
}

/** Trùm lộ điểm yếu `ticks` tick: mất lớp bản trùng, đòn trúng đau hơn; `stagger` tick đầu đứng khựng. */
export function expose(w: World, b: Ent, ticks: number, stagger: number): void {
  if (b.hp <= 0) return;
  for (const c of w.objects(1, COPY)) { unlink(w, b.data, `c${c.id}`); c.dead = true; }
  clearSample(w);
  b.data['sealed'] = false;
  b.data['open'] = Math.max(b.data['open'] ?? 0, ticks);
  b.data['act'] = 'stagger';
  b.data['t'] = stagger;
  b.inv = 0;
  b.move = null;
  setSignal(b, 'sig.objective');
  w.setState(b, 'stagger');
  w.cue('cue.sim.xs_open', cxOf(b), cyOf(b));
}

// ───────── Việc riêng của trận cuối ─────────

/** Cơ chế trận cuối còn dang dở: trùm chưa thể gục hẳn. */
export function pendingGoal(w: World): boolean {
  const g = w.s.room.gimmick;
  return (g['xsNeed'] ?? 0) > (g['xsHave'] ?? 0);
}
export function goalStep(w: World, d: Data, have: number): void {
  d['xsHave'] = have;
  w.events.push({ type: 'objective', tick: w.s.tick, objectiveType: 'boss', progress: have, goal: d['xsNeed'] });
}

// ───────── Công bằng khi một loạt vùng nổ ─────────

/** Gọi trước stepHazards: mỗi mục tiêu chỉ ăn một vùng mỗi loạt; ghế trống che được một lần; người đang đỡ cạnh vật thì vật được che. */
export function settle(w: World): void {
  const chairs = w.objects(-1, CHAIR).filter((c) => c.on); // trong Trang Riêng ghế của phòng đang ẩn
  const live = w.s.hazards.filter((h) => h.moveId === SAMPLE && h.warn === 0 && h.live > 0);
  if (!live.length) {
    for (const c of chairs) if (c.data['used']) { c.dead = true; w.cue('cue.sim.break', cxOf(c), cyOf(c)); }
    return;
  }
  const spare = (hs: Hazard[], id: number): void => { for (const h of hs) if (!h.hitIds.includes(id)) h.hitIds.push(id); };
  const p = w.player();
  for (const t of w.s.ents) {
    if (!w.hittable(t, 1)) continue;
    if (live.some((h) => h.hitIds.includes(t.id))) { spare(live, t.id); continue; }
    const on = live.filter((h) => hazardHits(h, t));
    if (!on.length) continue;
    if (t.id === w.s.room.protect && p && p.state === 'guard' && Math.abs(cxOf(p) - cxOf(t)) <= num(w, 'guardR')) {
      spare(live, t.id);
      w.cue('cue.sim.block', cxOf(t), cyOf(t));
      continue;
    }
    const cover = chairs.find((c) => overlap(c, t));
    if (cover) { cover.data['used'] = true; spare(live, t.id); w.cue('cue.sim.blocked_shot', cxOf(cover), cyOf(cover)); continue; }
    const mid = (h: Hazard): number => Math.abs(h.x + h.w / 2 - cxOf(t));
    const nearest = live.reduce((a, h) => (mid(h) < mid(a) ? h : a), on[0] as Hazard);
    spare(live.filter((h) => h !== nearest), t.id);
  }
}

export const slow = (v: number, by: number): number => approach(v, 0, by);
