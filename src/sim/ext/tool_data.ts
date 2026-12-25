/** Tham số dụng cụ sau cộng hưởng nhóm môn. Tách riêng để combat.ts đọc được mà không vướng vòng import. */
import type { World } from '../world';

/** Đội đang mang đủ nâng cấp cùng nhóm với dụng cụ. */
export function resonant(w: World, toolId: string): boolean {
  const T = w.d.tools[toolId];
  const t = w.s.teams[0];
  if (!T?.resonance || !t) return false;
  let n = 0;
  for (const u of t.upgrades) if (w.d.upgrades[u]?.pools.includes(`pool.${T.group}`)) n++;
  return n >= T.resonance.need;
}

/** Số `k` của dụng cụ: cộng hưởng ghi đè tham số chiêu. `or` dùng cho khóa chung không bắt buộc. */
export function toolPar(w: World, toolId: string, k: string, or?: number): number {
  const T = w.d.tools[toolId];
  const v = (resonant(w, toolId) ? T?.resonance?.params[k] : undefined) ?? w.d.moves[T?.moveId ?? '']?.params[k] ?? or;
  if (v === undefined) throw new Error(`sim: ${toolId} missing param ${k}`);
  return v;
}
