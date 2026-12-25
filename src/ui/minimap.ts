/** Bản đồ khu bằng SVG, dùng cho góc màn hình và cho màn "Bản đồ khu". 1 đơn vị = 1u. */
import type { Side, ZoneMapView } from '../contract/zone';
import { GLYPH, kindOfCell, stateOfCell, type MapCell } from '../render/nav-marks';
import { svg } from './dom';
import { knownCells, neighbor } from './nav';

const PX = 15;
const PY = 11;
const W = 12;
const H = 8;
/** Bản đồ góc màn chỉ chiếu quanh chỗ đang đứng, để ô không nhỏ đi khi khu mở rộng dần. */
const SPAN_X = 7;
const SPAN_Y = 4;

export function glyph(d: string, x: number, y: number, size: number, cls = ''): SVGElement {
  return svg('path', { d, transform: `translate(${x} ${y}) scale(${size / 12})`, 'fill-rule': 'evenodd', class: `glyph ${cls}`.trim() });
}
/** Khóa hoặc dấu tích ở góc ô. */
export function badge(state: 'locked' | 'done', x: number, y: number): SVGElement[] {
  return [svg('path', { d: `M${x} ${y}h5v5h-5z`, class: 'badge' }), glyph(GLYPH[state === 'locked' ? 'lock' : 'tick'], x + 0.6, y + 0.6, 3.8, 'on-badge')];
}

/** Một khúc [đầu, dài] chứa `at`, không trượt ra ngoài [lo, hi]. */
function span(lo: number, hi: number, at: number, size: number): [number, number] {
  if (hi - lo + 1 <= size) return [lo, hi - lo + 1];
  return [Math.max(lo, Math.min(hi - size + 1, at - Math.floor(size / 2))), size];
}

/** `route`: đường nên đi (chỉ số ô), trống khi tắt chỉ đường. */
export function drawMap(z: ZoneMapView, route: readonly number[], full = false): SVGSVGElement {
  const cells = knownCells(z);
  const here = z.cells.find((c) => c.i === z.at) as MapCell;
  const xs = cells.map((c) => c.cx);
  const ys = cells.map((c) => c.cy);
  const [x0, nx] = span(Math.min(...xs), Math.max(...xs), here.cx, full ? Infinity : SPAN_X);
  const [y0, ny] = span(Math.min(...ys), Math.max(...ys), here.cy, full ? Infinity : SPAN_Y);
  const inside = (c: MapCell) => c.cx >= x0 && c.cx < x0 + nx && c.cy >= y0 && c.cy < y0 + ny;
  const w = nx * PX - (PX - W) + 3;
  const tall = ny * PY - (PY - H) + 3;
  const map = svg('svg', { viewBox: `-1.5 -1.5 ${w} ${tall}` });
  map.style.width = `calc(var(--u) * ${w})`;
  map.dataset['w'] = String(w);
  map.dataset['h'] = String(tall);
  const at = (c: MapCell): [number, number] => [(c.cx - x0) * PX, (c.cy - y0) * PY];
  const link = (c: MapCell, side: Side, cls: string): SVGElement => {
    const [x, y] = at(c);
    const d = side === 'r' ? `M${x + W} ${y + H / 2}H${x + PX}` : side === 'l' ? `M${x} ${y + H / 2}H${x - (PX - W)}`
      : side === 'd' ? `M${x + W / 2} ${y + H}V${y + PY}` : `M${x + W / 2} ${y}V${y - (PY - H)}`;
    return svg('path', { d, class: cls });
  };
  const step = (a: number, b: number): boolean => route.some((v, i) => (v === a && route[i + 1] === b) || (v === b && route[i + 1] === a));
  // Lối thông: chỉ từ ô đã thấy. Lối nằm trên đường nên đi thì dày và sáng.
  for (const c of cells.filter((v) => v.seen && inside(v))) for (const side of c.open) {
    const n = neighbor(z, c, side);
    if (n) map.append(link(c, side, step(c.i, n.i) ? 'link way' : 'link'));
  }
  const cut = z.cells.some((c) => c.role === 'shortcut' && c.done);
  for (const c of cells.filter(inside)) {
    const [x, y] = at(c);
    const way = route.includes(c.i);
    if (!c.seen) {
      map.append(svg('rect', { x: x + 0.5, y: y + 0.5, width: W - 1, height: H - 1, class: `unknown${way ? ' way' : ''}`, 'data-cell': c.i }));
      map.append(glyph(GLYPH.unknown, x + 3.25, y + 1.25, 5.5, way ? 'ask way' : 'ask'));
      continue;
    }
    const me = c.i === z.at;
    const kind = kindOfCell(c) ?? (c.role === 'entry' && cut ? 'shortcut' : null);
    const state = kind === null || c.role === 'entry' ? 'open' : stateOfCell(c);
    map.append(svg('rect', { x: x + 0.5, y: y + 0.5, width: W - 1, height: H - 1, class: me ? 'at' : 'seen', 'data-cell': c.i, ...(kind ? { 'data-kind': kind, 'data-state': state } : {}) }));
    if (kind) map.append(glyph(GLYPH[kind], x + 3, y + 1, 6, `${me ? 'dark' : ''}${state === 'open' ? '' : ' dim'}`));
    else if (me) map.append(svg('path', { d: `M${x + 6} ${y + 1.5}l2.5 2.5l-2.5 2.5l-2.5 -2.5z`, class: 'glyph dark' }));
    if (kind && state !== 'open') map.append(...badge(state, x + W - 4, y + H - 4));
    if (c.i === z.goal && route.length) map.append(svg('path', { d: `M${x + 3.5} ${y - 1.5}h5l-2.5 3z`, class: 'goal-tip' }));
  }
  return map;
}
