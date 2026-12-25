import type { Rect } from '../contract/sim';
import { hash2 } from './raster';

/** gx, gy: góc của ô 16 px chứa mảnh, để mọi mảnh của một ô lấy cùng biến thể. */
export interface Piece { sx: number; sy: number; sw: number; sh: number; dx: number; dy: number; gx: number; gy: number }
const inside = (r: Rect, x: number, y: number): boolean => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

/** Cắt một cạnh dài n thành ô `s`; ô cuối ngắn hơn. Ô chạm mép cuối lấy phần cuối của gạch để viền nằm đúng mép. */
function spans(n: number, s: number): { at: number; len: number; first: boolean; last: boolean }[] {
  const out: { at: number; len: number; first: boolean; last: boolean }[] = [];
  if (n <= s) return [{ at: 0, len: n, first: true, last: true }];
  const tail = Math.min(s, n - s);
  for (let at = 0; at < n - tail; at += s) out.push({ at, len: Math.min(s, n - tail - at), first: at === 0, last: false });
  out.push({ at: n - tail, len: tail, first: false, last: true });
  return out;
}
/** Chọn cột/hàng gạch: mép hở thì gạch viền, mép bị khối bên cạnh che thì gạch giữa (không có đường nối). */
const pick = (first: boolean, last: boolean, openA: boolean, openB: boolean): 0 | 1 | 2 => (first && openA ? 0 : last && openB ? 2 : 1);

/** Một chiều của khối: mảnh dài `len` ở `at`, lấy từ cột/hàng gạch `cell`, lệch `off` px trong ô. */
interface Cut { at: number; len: number; cell: 0 | 1 | 2; off: number }
/** Khối mỏng hơn một ô: hở hai phía thì chia đôi để thấy cả hai mép; hở một phía thì lấy đúng mép ấy. */
function thin(n: number, s: number, openA: boolean, openB: boolean): Cut[] {
  if (openA && openB && n > 1) {
    const half = Math.ceil(n / 2);
    return [{ at: 0, len: half, cell: 0, off: 0 }, { at: half, len: n - half, cell: 2, off: s - (n - half) }];
  }
  return [openB ? { at: 0, len: n, cell: 2, off: s - n } : { at: 0, len: n, cell: openA ? 0 : 1, off: 0 }];
}
/** Phần của `list` nằm trong [a, b); điểm ảnh nguồn giữ nguyên chỗ nên cắt nhỏ không làm lệch họa tiết. */
const clip = (list: readonly Cut[], a: number, b: number): Cut[] => list.flatMap((c) => {
  const at = Math.max(a, c.at);
  const end = Math.min(b, c.at + c.len);
  return end > at ? [{ ...c, at, len: end - at, off: c.off + at - c.at }] : [];
});
/** Bục cao tới ngần này đứng trên khối khác thì là đồ vật, không có ruột tối. */
const PEDESTAL = 96;
/** Bề rộng đường viền ở mép gạch, phải tránh khi lấy thân gạch lấp chỗ bị che. */
const RIM = 2;

/**
 * Các mảnh gạch 3×3 cho một khối đặc, tọa độ đích tính từ góc khối.
 * room: khung phòng. Ngoài phòng coi như đặc, nên trần chỉ có mặt dưới và tường trái chỉ có mép phải.
 *
 * Mép bị khối khác che một phần thì cắt đúng chỗ che, không tính cả ô. Ô giữa của gạch là RUỘT SÂU (tối); chỉ dùng khi ô
 * nằm sâu thật trong khối dày từ ba ô (sàn giữa hai tầng dày 34 px là thân gạch, không thành dải đen như hành lang). Ô chỉ bị che (sàn dưới chân cột, chân bục, đoạn mép nửa hở nửa kín) dùng THÂN gạch: ô cạnh bỏ đường viền.
 */
export function ninePieces(r: Rect, all: readonly Rect[], s: number, room?: { w: number; h: number }): Piece[] {
  const solid = (x: number, y: number): boolean => (room !== undefined && (x < 0 || y < 0 || x >= room.w || y >= room.h)) || all.some((o) => inside(o, x, y));
  const [top, bottom, left, right] = [r.y - 1, r.y + r.h + 0.5, r.x - 1, r.x + r.w + 0.5];
  /** Các chỗ tình trạng che có thể đổi dọc một cạnh, tính từ góc khối. */
  const marks = (n: number, vertical: boolean, lines: readonly number[]): number[] => {
    const out = new Set([0, n]);
    const at = vertical ? r.y : r.x;
    const push = (v: number): void => { if (v - at > 0 && v - at < n) out.add(v - at); };
    for (const o of all) {
      if (o === r || !lines.some((l) => (vertical ? l >= o.x && l < o.x + o.w : l >= o.y && l < o.y + o.h))) continue;
      if (vertical) { push(o.y); push(o.y + o.h); } else { push(o.x); push(o.x + o.w); }
    }
    if (room) { push(0); push(vertical ? room.h : room.w); }
    return [...out].sort((a, b) => a - b);
  };
  const xMarks = marks(r.w, false, [top, bottom]);
  const yMarks = marks(r.h, true, [left, right]);
  const parts = (list: readonly number[], at: number, len: number): [number, number][] => {
    const cut = [at, ...list.filter((v) => v > at && v < at + len), at + len];
    return cut.slice(1).map((v, i) => [cut[i] as number, v]);
  };
  const openTop = (o: Rect): boolean => { for (let x = o.x + 1; x < o.x + o.w; x += 4) if (!solid(x, o.y - 1)) return true; return false; };
  const surface = openTop(r);
  const pedestal = r.h <= PEDESTAL && surface && all.some((o) => o !== r && o.y === r.y + r.h && o.x < r.x + r.w && o.x + o.w > r.x && openTop(o));

  const cuts = (n: number, span: ReturnType<typeof spans>[number], openA: boolean, openB: boolean): Cut[] => {
    if (n <= s) return thin(n, s, openA, openB);
    const cell = pick(span.first, span.last, openA, openB);
    return [{ at: span.at, len: span.len, cell, off: cell === 2 ? s - span.len : 0 }];
  };
  const out: Piece[] = [];
  for (const row of spans(r.h, s)) {
    for (const col of spans(r.w, s)) {
      const subX = row.first || row.last ? parts(xMarks, col.at, col.len) : [[col.at, col.at + col.len] as [number, number]];
      const subY = col.first || col.last ? parts(yMarks, row.at, row.len) : [[row.at, row.at + row.len] as [number, number]];
      const list: { x: Cut; y: Cut }[] = [];
      for (const [y0, y1] of subY) for (const [x0, x1] of subX) {
        const [mx, my] = [r.x + (x0 + x1) / 2, r.y + (y0 + y1) / 2];
        const xs = clip(cuts(r.w, col, !solid(left, my), !solid(right, my)), x0, x1);
        const ys = clip(cuts(r.h, row, !solid(mx, top), !solid(mx, bottom)), y0, y1);
        for (const y of ys) for (const x of xs) list.push({ x, y });
      }
      // Cả ô không chạm mép hở nào mới là ruột sâu.
      const deep = !pedestal && r.h >= 3 * s && !(row.first && surface) && list.every((p) => p.x.cell === 1 && p.y.cell === 1);
      const put = (x: Cut, y: Cut, sx: number, len = x.len, dx = x.at): void => { out.push({ sx, sy: y.cell * s + y.off, sw: len, sh: y.len, dx, dy: y.at, gx: col.at, gy: row.at }); };
      for (const { x, y } of list) {
        if (deep || x.cell !== 1 || y.cell !== 1) { put(x, y, x.cell * s + x.off); continue; }
        // Thân gạch: cột trái bỏ viền; vài điểm ảnh ngay chỗ viền lấy từ cột phải.
        const rim = Math.max(0, Math.min(x.len, RIM - x.off));
        if (rim > 0) put(x, y, 2 * s + x.off, rim);
        if (x.len > rim) put(x, y, x.off + rim, x.len - rim, x.at + rim);
      }
    }
  }
  return out;
}
/** Các mảnh gạch 3×1 cho nền một chiều; cao đúng bằng ảnh. */
export function threePieces(w: number, s: number, h: number): Piece[] {
  return spans(w, s).map((p) => {
    const c = pick(p.first, p.last, true, true);
    return { sx: c * s + (c === 2 ? s - p.len : 0), sy: 0, sw: p.len, sh: h, dx: p.at, dy: 0, gx: p.at, gy: 0 };
  });
}
/** Biến thể gạch ở ô thế giới (cx, cy): cùng chỗ luôn ra cùng bản. */
export function variantAt(cx: number, cy: number, count: number, weights?: readonly number[]): number {
  if (count <= 1) return 0;
  const w = weights ?? Array.from({ length: count }, () => 1);
  let n = hash2(cx, cy) % w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < count; i++) { n -= w[i] ?? 0; if (n < 0) return i; }
  return 0;
}

const VIEW = 270;
/** Độ lệch xuống của lớp far. Hệ số dọc 0,1 (trục x là 0,2) và tổng quãng trôi không quá 64 px, để phần soi gương luôn ngắn. */
export function farShift(v: { camY: number; h: number }): number {
  const max = Math.max(0, v.h - VIEW);
  if (!max) return 0;
  return Math.round(Math.max(0, Math.min(max, max - v.camY)) * Math.min(0.1, 64 / max));
}
/**
 * Các lệnh vẽ lớp far theo chiều dọc: ĐÚNG MỘT bản nguyên vẹn, nên trên màn chỉ có một mặt trời.
 * Phần hở phía trên khi camera lên cao kéo dài hàng trên cùng của ảnh (tường, trần, trời), không soi gương.
 */
export function farCuts(v: { camY: number; h: number }): { sy: number; sh: number; dy: number; dh: number }[] {
  const shift = farShift(v);
  const whole = { sy: 0, sh: VIEW, dy: shift, dh: VIEW };
  return shift > 0 ? [whole, { sy: 0, sh: 1, dy: 0, dh: shift }] : [whole];
}
/** Khóa một lớp nền: có bản riêng cho trạng thái của phòng (`bg/hamic/far_dawn`) thì lấy, không thì bản thường. */
export function bgKey(theme: string, layer: string, mood: string | undefined, known: (key: string) => boolean): string {
  const own = `bg/${theme}/${layer}_${mood}`;
  return mood && known(own) ? own : `bg/${theme}/${layer}`;
}
/** Tung độ trên màn hình của từng bản mid/near đang thấy: đáy mỗi bản khớp đáy một tầng có sàn. */
export function floorRows(v: { camY: number; h: number; zone: boolean }): number[] {
  const out: number[] = [];
  for (let y = v.h - VIEW - v.camY; y > -VIEW; y -= VIEW) {
    if (y < VIEW) out.push(y);
    if (!v.zone) break;
  }
  return out;
}
