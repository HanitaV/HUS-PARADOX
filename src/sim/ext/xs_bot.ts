/** Gợi ý cho bot Story ở trận Xác suất thống kê. Chỉ đọc SimSnapshot. */
import type { EntityView, SimSnapshot } from '../../contract/sim';
import { ABSENT, CHAIR, COPY, SOURCE, XS } from './xs_common';

export interface XsHint { x: number; y: number; act: 'stand' | 'hit' | 'wait' | 'drop'; /** Hướng cần quay mặt khi đánh. */ face: number }

export function xsHint(s: SimSnapshot, cx: number, feet: number): XsHint | null {
  const mid = (e: EntityView): number => e.x + e.w / 2;
  const far = (e: EntityView): number => Math.abs(mid(e) - cx) + Math.abs(e.y + e.h - feet);
  const near = (list: EntityView[]): EntityView | undefined => list.sort((a, b) => far(a) - far(b) || a.id - b.id)[0];
  const stand = (e: EntityView): XsHint => ({ x: mid(e), y: e.y + e.h, act: 'stand', face: 0 });
  const boss = s.entities.find((e) => e.defId === XS && (e.hp ?? 0) > 0);
  if (!boss) return null;
  const down = (): XsHint | null => (boss.y + boss.h > feet + 20 ? { x: cx, y: boss.y + boss.h, act: 'drop', face: 0 } : null);

  const seat = near(s.entities.filter((e) => e.defId === ABSENT && e.signal === 'sig.objective'));
  if (seat) return stand(seat);
  // Nguồn phụ = đầu nhận của một dây
  const wires = s.telegraphs.filter((t) => t.shape === 'line' && t.signal === 'sig.objective');
  const dep = near(s.entities.filter((e) => e.defId === SOURCE && wires.some((t) => Math.abs((t.x2 ?? 0) - mid(e)) < 1)));
  if (dep) return { x: mid(dep) + (cx < mid(dep) ? -12 : 12), y: dep.y + dep.h, act: dep.signal === 'sig.objective' ? 'hit' : 'wait', face: cx < mid(dep) ? 1 : -1 };
  if (!s.entities.some((e) => e.defId === COPY)) return down();
  const chair = near(s.entities.filter((e) => e.defId === CHAIR && e.signal === 'sig.objective'));
  return chair ? stand(chair) : down();
}
