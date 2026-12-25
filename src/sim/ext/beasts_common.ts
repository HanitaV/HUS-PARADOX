/** Đồ dùng chung của các họ quái trong docs/design/bestiary.md. Trạng thái luôn nằm ở e.data; số liệu ở content/combat/enemies_bestiary.json. */
import type { EnemyDef, Ent, MoveDef } from '../types';
import { cxOf, feetOf, overlap, type World } from '../world';
import { approach, clamp } from '../math';
import { enemies, type EnemyImpl } from './registry';

/** EnemyId trong contract là danh sách đóng của địch trong phòng truyện; quái của khu đăng ký thẳng vào bảng. */
export const beast = (id: string, impl: EnemyImpl): void => { enemies.set(id, impl); };

export const def = (w: World, e: Ent): EnemyDef => w.d.enemies[e.defId] as EnemyDef;
export const par = (w: World, e: Ent, k: string): number => {
  const v = def(w, e).params[k];
  if (v === undefined) throw new Error(`sim: ${e.defId} missing param ${k}`);
  return v;
};
export const moveOf = (w: World, e: Ent, slot = 'attack'): MoveDef => w.d.moves[def(w, e).moves[slot] as string] as MoveDef;
/** Tinh nhuệ: nét riêng của từng loài (dòng "Tinh nhuệ" trong bestiary.md). */
export const elite = (e: Ent): boolean => !!e.data['elite'];
export const ready = (e: Ent, slot = 'attack'): boolean => (e.cds[slot] ?? 0) === 0;
export const alive = (e: Ent | undefined): e is Ent => !!e && !e.dead && e.hp > 0;
export const dist = (a: Ent, b: Ent): number => Math.abs(cxOf(a) - cxOf(b));
export const level = (a: Ent, b: Ent, by = 40): boolean => Math.abs(feetOf(a) - feetOf(b)) < by;
export const face = (e: Ent, t: Ent): void => { e.facing = cxOf(t) < cxOf(e) ? -1 : 1; };
export const brake = (e: Ent, by = 0.3): void => { e.vx = approach(e.vx, 0, by); };

/** Mặt đất dưới x, gần độ cao `feet`; null khi là hố hoặc lệch tầng. Ưu tiên mặt ngang tầm chân, rồi mới tới bậc cao hơn. */
export function groundAt(w: World, x: number, feet: number, tol = 44): number | null {
  for (const from of [feet - 6, feet - tol]) {
    const g = w.groundBelow(x, from);
    if (g !== null && Math.abs(g - feet) <= tol) return g;
  }
  return null;
}
const walled = (w: World, x: number, y: number, bw: number, h: number): boolean => w.s.room.solids.some((r) => overlap(r, { x, y, w: bw, h }));
/** Độ cao chân nếu thân `e` đứng lọt ở x; không đứng được thì null. */
export function standSpot(w: World, e: Ent, x: number, feet: number): number | null {
  if (x < e.w || x > w.s.room.w - e.w) return null;
  const g = groundAt(w, x, feet);
  return g === null || groundAt(w, x - e.w / 2, g, 4) === null || groundAt(w, x + e.w / 2 - 0.5, g, 4) === null || walled(w, x - e.w / 2, g - e.h, e.w, e.h - 1) ? null : g;
}
/** Không có tường giữa hai điểm ở tầm thân. */
export const clearPath = (w: World, x0: number, x1: number, feet: number): boolean => !walled(w, Math.min(x0, x1), feet - 24, Math.max(1, Math.abs(x1 - x0)), 14);

/** Bỏ các vùng còn đang báo của `e` (bị đánh gãy đòn); `all` thì bỏ cả vùng đang chạy. */
export function dropHazards(w: World, e: Ent, all = false): void {
  w.s.hazards = w.s.hazards.filter((h) => h.src !== e.id || !(all || h.warn > 0));
}
/** Người chơi vừa trúng một nhịp thì các nhịp còn lại của `e` tan: chuỗi vùng không bao giờ thành khóa choáng. */
export function mercy(w: World, e: Ent): void {
  const p = w.player();
  if (p && p.stun > 0 && w.s.hazards.some((h) => h.src === e.id)) dropHazards(w, e, true);
}
/** Bị đánh gãy đòn thì vùng đang báo cũng tắt. Tinh nhuệ có giáp lúc lấy đà nên không gãy. */
export const breakable: NonNullable<EnemyImpl['onHit']> = (w, e) => { if (!e.move) dropHazards(w, e); };

/** Đi bộ giữ khoảng [lo, hi] với mục tiêu; không tự rơi hố, không húc tường. */
export function keepRange(w: World, e: Ent, t: Ent, lo: number, hi: number): void {
  const s = def(w, e).speed;
  const d = dist(e, t);
  face(e, t);
  if (e.status['root']) { e.vx = 0; return; }
  let v = d > hi ? s * e.facing : d < lo ? -s * e.facing : 0;
  if (v !== 0 && e.ground && groundAt(w, cxOf(e) + Math.sign(v) * (e.w / 2 + 8), feetOf(e)) === null) v = 0;
  e.vx = approach(e.vx, v, 0.2);
  w.setState(e, Math.abs(e.vx) > 0.2 ? 'run' : 'idle');
}
/** Bạn cùng bầy còn sống trong tầm (không tính chính nó). */
export const pack = (w: World, e: Ent, r: number): Ent[] =>
  w.s.ents.filter((o) => o !== e && o.kind === 'enemy' && alive(o) && o.state !== 'spawn' && dist(o, e) <= r && level(o, e, 110));
/** Con mới do `e` sinh ra: cùng ô khu, cùng lớp, cùng đợt của phòng. */
export function adopt(w: World, e: Ent, c: Ent): void {
  if (e.data['home'] !== undefined) c.data['home'] = e.data['home'];
  c.data['awake'] = 1;
  c.layer = e.layer;
  w.s.room.waves.find((v) => v.ids.includes(e.id))?.ids.push(c.id);
}
/** Đang nghỉ/ngửa bụng: đếm lùi `key`, đứng yên. true = còn nghỉ. */
export function resting(w: World, e: Ent, key = 'rest'): boolean {
  if (!(e.data[key] > 0)) return false;
  e.data[key]--;
  brake(e);
  w.setState(e, 'rest');
  return true;
}
export const safeX = (w: World, x: number, m = 14): number => clamp(x, m, w.s.room.w - m);
