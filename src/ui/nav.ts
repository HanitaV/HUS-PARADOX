/** Chỉ đường trong khu rộng: đường theo ô tới cửa kế tiếp, và chỗ đặt mũi tên trên màn. Hàm thuần trên snapshot. */
import type { SimSnapshot } from '../contract/sim';
import { CELL_H, CELL_W, type Side, type ZoneMapView } from '../contract/zone';
import type { MapCell } from '../render/nav-marks';

const STEP: Readonly<Record<Side, readonly [number, number]>> = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
export function neighbor(z: ZoneMapView, c: MapCell, side: Side): MapCell | undefined {
  const [dx, dy] = STEP[side];
  return z.cells.find((n) => n.cx === c.cx + dx && n.cy === c.cy + dy);
}

/** Các ô từ `from` tới `to` theo lối thông, kể cả hai đầu. Trống = không có đường. */
export function routeOf(z: ZoneMapView, from: number, to: number): number[] {
  const back = new Map<number, number>([[from, from]]);
  const queue = [from];
  for (let i = queue.shift(); i !== undefined && !back.has(to); i = queue.shift()) {
    const c = z.cells.find((v) => v.i === i);
    for (const side of c?.open ?? []) {
      const n = neighbor(z, c as MapCell, side);
      if (n && !back.has(n.i)) { back.set(n.i, i); queue.push(n.i); }
    }
  }
  if (!back.has(to)) return [];
  const out = [to];
  while (out[0] !== from) out.unshift(back.get(out[0] as number) as number);
  return out;
}

/** Ô vẽ được trên bản đồ: đã thấy, hoặc thông thẳng với một ô đã thấy. */
export function knownCells(z: ZoneMapView): MapCell[] {
  const edge = new Set(z.cells.filter((c) => c.seen).flatMap((c) => c.open.flatMap((s) => neighbor(z, c, s)?.i ?? [])));
  return z.cells.filter((c) => c.seen || edge.has(c.i));
}

/** `dir`: hướng mũi tên; 'here' = cửa ở ngay trong màn. x, y: đầu mũi tên theo khung 480×270. */
export interface Pointer { dir: Side | 'here'; x: number; y: number }
const EDGE = 12;
/** Giữa ống leo của ô (assemble.ts: SHAFT_X 192, rộng 96). */
const SHAFT = 240;
const TOP = 96;
const BOTTOM = 206;

/** Mũi tên đi theo lối thông chứ không chỉ thẳng qua tường: tới chỗ rẽ hoặc ống leo gần nhất, rồi mới tới cửa. */
export function pointerOf(s: Pick<SimSnapshot, 'zone' | 'camera'>, route: readonly number[]): Pointer | null {
  const z = s.zone;
  if (!z || !route.length) return null;
  const cell = (i: number) => z.cells.find((c) => c.i === i) as MapCell;
  const { x: cx, y: cy } = s.camera;
  const put = (x: number, y: number, dir: Pointer['dir']): Pointer => {
    const [sx, sy] = [x - cx, y - cy];
    const side = sx < EDGE ? 'l' : sx > CELL_W - EDGE ? 'r' : dir;
    return { dir: side, x: Math.max(EDGE, Math.min(CELL_W - EDGE, sx)), y: Math.max(TOP, Math.min(BOTTOM, sy)) };
  };
  for (let k = 0; k + 1 < route.length; k++) {
    const [a, b] = [cell(route[k] as number), cell(route[k + 1] as number)];
    const [ox, oy] = [a.cx * CELL_W, a.cy * CELL_H];
    if (b.cy < a.cy) return put(ox + SHAFT, oy + 120, 'u');
    if (b.cy > a.cy) return put(ox + SHAFT, oy + 196, 'd');
    const x = ox + (b.cx > a.cx ? CELL_W : 0);
    if (x < cx + EDGE || x > cx + CELL_W - EDGE) return put(x, oy + 140, b.cx > a.cx ? 'r' : 'l');
  }
  const { door } = cell(route[route.length - 1] as number);
  if (!door) return null;
  const inside = door.x >= cx + EDGE && door.x <= cx + CELL_W - EDGE;
  return inside && door.y > cy + 60 && door.y < cy + CELL_H + 10 ? { dir: 'here', x: door.x - cx, y: door.y - cy } : put(door.x, door.y - 96, door.y < cy + 60 ? 'u' : 'd');
}

/** Cửa chính còn phải qua trước cửa ra của khu. */
export const tasksLeft = (z: ZoneMapView): number => z.cells.filter((c) => c.role === 'landmark' && !c.optional && !c.done).length;
/** Khu còn cửa dẫn tới người nhập đội. */
export const allyAhead = (z: ZoneMapView | undefined): boolean => !!z?.cells.some((c) => c.mark === 'ally' && !c.done);
