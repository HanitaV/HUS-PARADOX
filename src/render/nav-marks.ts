/** Dấu chỉ nơi chốn của khu rộng. Một bộ hình dùng chung cho bản đồ nhỏ (SVG) và biển trên cửa (canvas): học một lần là nhận ra cả hai chỗ. */
import type { SimSnapshot } from '../contract/sim';
import { CELL_H, CELL_W, type ZoneMapView } from '../contract/zone';
import type { Palette } from './palette';
import { box } from './shapes';

export type MapCell = ZoneMapView['cells'][number];
/** Loại nơi chốn; mỗi loại một hình bao khác nhau, không chỉ khác màu. */
export type NavKind = 'door' | 'exit' | 'ally' | 'side' | 'shortcut' | 'shop' | 'rest';
export type NavState = 'open' | 'locked' | 'done';

/** Nét trên lưới 12×12, tọa độ nguyên, tô theo luật chẵn lẻ. */
export const GLYPH: Readonly<Record<NavKind | 'lock' | 'tick' | 'unknown', string>> = {
  door: 'M1 12V3L4 0H8L11 3V12H9V4L7 2H5L3 4V12Z M5 5L9 8L5 11Z',
  exit: 'M0 4H6V0L12 6L6 12V8H0Z',
  ally: 'M4 0H8L9 1V4L8 5H4L3 4V1Z M0 12V9L3 6H9L12 9V12Z',
  side: 'M6 0L12 6L6 12L0 6Z M6 4L4 6L6 8L8 6Z',
  shortcut: 'M0 2H7V0L12 3L7 6V4H0Z M12 8H5V6L0 9L5 12V10H12Z',
  shop: 'M0 4H12L11 12H1Z M3 4V2L5 0H7L9 2V4H7V2H5V4Z',
  rest: 'M1 0H4V5H11V12H8V8H4V12H1Z',
  lock: 'M1 5H11V12H1Z M2 5V2L4 0H8L10 2V5H8V3L7 2H5L4 3V5Z M5 7V10H7V7Z',
  tick: 'M0 6L2 4L5 7L10 1L12 3L5 11Z',
  unknown: 'M2 4V2L4 0H8L10 2V5L7 7V8H5V6L8 4V2H4V4Z M5 10H7V12H5Z',
};

/** Dấu của một ô đã thấy; null = ô thường. */
export function kindOfCell(c: MapCell): NavKind | null {
  if (c.role === 'shortcut') return 'shortcut';
  if (c.door) {
    if (c.mark === 'ally') return 'ally';
    if (c.role === 'exit' || c.role === 'entry') return 'exit';
    if (c.role === 'shop') return 'shop';
    return c.optional || c.role === 'secret' ? 'side' : 'door';
  }
  return c.rest ? 'rest' : null;
}
/** Đường tắt đã mở là đường dùng được, không phải việc đã xong. */
export function stateOfCell(c: MapCell): NavState {
  if (c.role === 'shortcut') return c.done ? 'open' : 'locked';
  return c.locked ? 'locked' : c.done ? 'done' : 'open';
}

export interface NavSign { kind: NavKind; state: NavState; x: number; y: number; goal: boolean }
/** Biển của mọi cửa, đường tắt, ghế nghỉ đang có trên sân. x, y: chân vật, toạ độ thế giới. */
export function signsOf(s: SimSnapshot, guide: boolean): NavSign[] {
  const z = s.zone;
  if (!z) return [];
  const out: NavSign[] = [];
  for (const e of s.entities) {
    const [family, state = ''] = e.state.split(':');
    const at = { x: Math.round(e.x + e.w / 2), y: Math.round(e.y + e.h) };
    if (family === 'door' && e.defId === 'prop.exit') {
      const [cx, cy] = [Math.floor(at.x / CELL_W), Math.floor((at.y - 2) / CELL_H)];
      const cell = z.cells.find((c) => c.cx === cx && c.cy === cy);
      if (cell) out.push({ kind: kindOfCell(cell) ?? 'door', state: state === 'locked' || state === 'done' ? state : 'open', ...at, goal: guide && cell.i === z.goal });
    } else if (family === 'portal') {
      const shut = s.interacts.some((i) => i.locked && i.id.startsWith('zone.shortcut.') && Math.abs(i.x - at.x) < 1 && Math.abs(i.y - at.y) < 1);
      out.push({ kind: 'shortcut', state: shut ? 'locked' : 'open', ...at, goal: false });
    } else if (family === 'rest' && state !== 'broken') out.push({ kind: 'rest', state: 'open', ...at, goal: false });
  }
  return out;
}

/** Màu nhấn của HUD (--color-accent): biển, tên nơi và đường trên bản đồ của cửa kế tiếp cùng một màu. */
const ACCENT = '#ffc58a';
const paths = new Map<string, Path2D>();
function path(d: string): Path2D {
  let p = paths.get(d);
  if (!p) paths.set(d, p = new Path2D(d));
  return p;
}
/** Tâm biển cách chân vật: vừa trên khung cửa cao 44. Ghế thấp hơn. */
export const signLift = (kind: NavKind): number => (kind === 'rest' ? 42 : 56);

/** Biển treo: tấm mực viền giấy, hai lớp viền tối nên tách khỏi cả nền sáng lẫn nền tối. Cửa kế tiếp của truyện thì đảo màu và có mũi tên trỏ xuống. */
export function drawNavSign(c: CanvasRenderingContext2D, m: NavSign, palette: Pick<Palette, 'ink' | 'paper'>, bob: number): void {
  const { ink, paper } = palette;
  const lit = m.goal && m.state !== 'done';
  const edge = m.state === 'open' ? paper : '#8f9a96';
  const glyph = lit ? ink : edge;
  c.save();
  c.translate(m.x, m.y - signLift(m.kind));
  const plate = lit ? ACCENT : ink;
  // Viền ngoài, viền giấy, mặt biển, cuống trỏ xuống cửa.
  box(c, ink, -11, -11, 22, 22);
  box(c, ink, -4, 11, 8, 2);
  box(c, ink, -2, 13, 4, 2);
  box(c, edge, -10, -10, 20, 20);
  box(c, edge, -3, 10, 6, 2);
  box(c, edge, -1, 12, 2, 2);
  box(c, plate, -9, -9, 18, 18);
  c.fillStyle = glyph;
  c.translate(-6, -6);
  c.fill(path(GLYPH[m.kind]), 'evenodd');
  if (m.state !== 'open') { // khóa hoặc tích ở góc dưới phải, trên nền riêng để không lẫn vào hình
    box(c, paper, 7, 6, 11, 12);
    box(c, ink, 8, 7, 9, 10);
    c.save();
    c.translate(9, 8);
    c.scale(7 / 12, 8 / 12);
    c.fillStyle = paper;
    c.fill(path(GLYPH[m.state === 'locked' ? 'lock' : 'tick']), 'evenodd');
    c.restore();
  }
  if (lit) {
    c.translate(6, -11 + Math.round(bob));
    for (const [color, d] of [[ink, 1], [ACCENT, 0]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(-6 - d * 2, -7 - d); c.lineTo(6 + d * 2, -7 - d); c.lineTo(0, d * 2);
      c.fill();
    }
  }
  c.restore();
}
