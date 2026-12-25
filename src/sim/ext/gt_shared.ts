/** Phần dùng chung của trùm Giải tích: tham số, vùng nguy hiểm theo id, bay trên hố. */
import type { SignalId } from '../../contract/sim';
import type { Ent, Hazard } from '../types';
import { cxOf, feetOf, type World } from '../world';
import { clamp } from '../math';

export const BOSS = 'boss.gt';
export const BRIDGE = 'g.c1.limit_bridge';
export const ROLLER = 'g.a2.roller_partition';

export const param = (w: World, k: string): number => {
  const v = w.d.enemies[BOSS]?.params[k];
  if (v === undefined) throw new Error(`sim: boss.gt param missing: ${k}`);
  return v;
};
export const onBridge = (w: World): boolean => w.spec.boss?.gimmick === BRIDGE;
/** Mức hướng dẫn bật bằng params["easy.<scope>"], scope lấy từ ID phòng. */
export const isEasy = (w: World): boolean => (w.d.enemies[BOSS]?.params[`easy.${w.spec.id.split('.')[1] ?? ''}`] ?? 0) > 0;

export const hazardById = (w: World, id: number): Hazard | undefined => w.s.hazards.find((h) => h.id === id);
export function dropHazards(w: World, ids: readonly number[]): void {
  if (ids.length) w.s.hazards = w.s.hazards.filter((h) => !ids.includes(h.id));
}
/** Hình báo thuần (không gây đòn). */
export const mark = (w: World, src: Ent | null, signal: SignalId, r: { x: number; y: number; w: number; h: number }, warn: number, style: Hazard['style'] = 'dashed'): Hazard =>
  w.hazard({ ...r, warn, signal, style, src, hit: null, moveId: `${BOSS}.mark` });

/** Đặt vận tốc dọc sao cho SAU trọng lực của tick này thực thể đi đúng `vy`. */
export function hover(w: World, e: Ent, vy = 0): void {
  const P = w.d.rules.physics;
  const g = e.status['float'] ? P.gravity * 0.22 : P.gravity;
  e.vy = vy - g * P.fallMul > 0 ? vy - g * P.fallMul : vy - g;
}
export function flyTo(w: World, e: Ent, x: number, feet: number, sp: number): void {
  e.vx = clamp(x - cxOf(e), -sp, sp);
  hover(w, e, clamp(feet - feetOf(e), -sp, sp));
}
/** Đoạn nền đặc dưới x (cầu: đúng bậc đó; sân: cả sân). */
export function laneAt(w: World, x: number): { x: number; w: number } {
  let best = { x: 0, w: w.s.room.w };
  let bd = Infinity;
  for (const r of w.s.room.solids) {
    const d = x < r.x ? r.x - x : x > r.x + r.w ? x - r.x - r.w : 0;
    if (d < bd) { bd = d; best = { x: r.x, w: r.w }; }
  }
  return best;
}
