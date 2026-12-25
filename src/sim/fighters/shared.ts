/** Dùng chung cho năm đại diện khoa. */
import type { Data, Ent } from '../types';
import { cxOf, feetOf, type World } from '../world';
import { clamp } from '../math';

/**
 * Vật tự sống: chạy chiêu `lifeMove` như một thực thể riêng (startup = đang hình thành, active = có tác dụng),
 * nên nó vẫn chín, tắt và tự dọn đúng hạn kể cả khi người đặt đã rời sân hoặc bị hạ.
 */
export function plant(w: World, e: Ent, objId: string, lifeMove: string, cx: number, feet: number, depth: number, data: Data = {}): Ent {
  const g = w.spawn(objId, e.team, cx, feet, { owner: e.owner || e.id, facing: e.facing, depth, data });
  w.startMove(g, lifeMove, { depth });
  return g;
}

/** Điểm trên mặt đất cách `e` một quãng về phía trước. */
export function aheadOf(w: World, e: Ent, dist: number): { x: number; y: number } {
  const x = clamp(cxOf(e) + dist * e.facing, 16, w.s.room.w - 16);
  return { x, y: w.groundBelow(x, feetOf(e) - 20) ?? feetOf(e) };
}

export const ready = (e: Ent, slot: string): boolean => (e.cds[slot] ?? 0) === 0;
