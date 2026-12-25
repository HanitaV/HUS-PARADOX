/** Bot chơi thay người cho e2e/debug: bọc bot của sim để nó không đi quẩn trong khu rộng. */
import type { Rect, SimSnapshot } from '../contract/sim';
import { CELL_H, CELL_W, type Side, type ZoneMapView } from '../contract/zone';
import { makeStoryBot, nextSide } from './deps';

const STEP: Readonly<Record<Side, readonly [number, number]>> = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
/** Quá ngần này tick mà không sang ô mới, không mở được gì thì cho bot nhìn lại cả cửa sổ 3×3 ô một lúc. */
const PATIENCE = 1200;
const WIDE_LOOK = 600;
/** Cao hơn mọi cú nhảy. */
const ROOF = 100;

function goalOf(z: ZoneMapView, prefer?: string): number | null {
  const id = prefer?.replace(/^zone\.(door|shortcut)\./, '').replace(/\.(cut|entry)$/, '');
  const node = (id ? z.cells.find((c) => c.nodeId === id) : undefined)
    ?? z.cells.find((c) => c.role === 'landmark' && !c.done && !c.locked) ?? z.cells.find((c) => c.role === 'exit');
  return node?.i ?? null;
}

/**
 * Bot của sim tìm đường trên cả cửa sổ 3×3 ô. Cửa cuốn đang đóng thì nó ra một đường vòng chỉ có khi nhìn từ MỘT ô:
 * bước sang ô bên là đường đó mất, bot quay lại, rồi lặp mãi ở ranh giới thay vì quay tay quay.
 * Chỉ đưa địa hình của ô đang đứng và ô kế tiếp trên đường tới đích, và kê cao mặt lưng của trần ô (chỗ đó vùi trong nền ô trên,
 * không ai đứng được) thì không còn đường vòng nào để chọn.
 */
export function narrow(s: SimSnapshot, prefer?: string): SimSnapshot {
  const z = s.zone;
  const here = z?.cells[z.at];
  const goal = z ? goalOf(z, prefer) : null;
  if (!z || !here || goal === null) return s;
  const side = goal === z.at ? null : nextSide(z, z.at, goal);
  const cells = [[here.cx, here.cy], ...(side ? [[here.cx + STEP[side][0], here.cy + STEP[side][1]]] : [])] as [number, number][];
  const keep = (r: Rect): boolean => cells.some(([x, y]) => Math.floor((r.x + r.w / 2) / CELL_W) === x && Math.floor((r.y + r.h / 2) / CELL_H) === y);
  const covered = (r: Rect): boolean => r.y % CELL_H === 0 && !cells.some(([x, y]) => x === Math.floor((r.x + r.w / 2) / CELL_W) && y === r.y / CELL_H - 1);
  const solids = s.room.solids.filter(keep).map((r) => (covered(r) ? { ...r, y: r.y - ROOF, h: r.h + ROOF } : r));
  return { ...s, room: { ...s.room, solids, platforms: s.room.platforms.filter(keep) } };
}

export function makeAutoplayer(prefer?: string): (s: SimSnapshot) => number {
  const think = makeStoryBot({ prefer });
  let best = '';
  let since = 0;
  return (s) => {
    const z = s.zone;
    if (!z) return think(s);
    const progress = [z.cells.filter((c) => c.seen).length, z.cells.filter((c) => c.cleared).length, s.interacts.filter((i) => i.id.startsWith('zone.crank.')).length].join();
    if (progress !== best) { best = progress; since = s.tick; }
    return think((s.tick - since) % (PATIENCE + WIDE_LOOK) >= PATIENCE ? s : narrow(s, prefer));
  };
}
