/** Toán của trùm cuối, tách riêng để test: bảy cầu nối ở docs/design/trum_cuoi_toan_cao_cap.md §2. Hàm thuần, không đụng World. */
import { clamp, dsqrt, unit } from '../math';

/** Cầu 1. Ô nền xen kẽ rộng/hẹp phủ kín `span`; ô hẹp k lần thì cột mực cao k lần, diện tích bằng nhau. */
export interface Tile { x: number; w: number; h: number }
export function stretchTiles(span: number, wide: number, narrow: number, low: number, wideFirst: boolean): Tile[] {
  const out: Tile[] = [];
  for (let x = 0, i = wideFirst ? 0 : 1; x < span; i++) {
    const w = Math.min(i % 2 === 0 ? wide : narrow, span - x);
    out.push({ x, w, h: i % 2 === 0 ? low : (low * wide) / narrow });
    x += w;
  }
  return out;
}

/** Cầu 3. Trung bình, hướng trục dài (vectơ riêng ứng với trị riêng lớn) và hai độ lệch chuẩn của đám điểm. */
export interface Cloud { x: number; y: number; ux: number; uy: number; long: number; short: number }
export function cloudOf(pts: readonly (readonly [number, number])[]): Cloud {
  const n = Math.max(1, pts.length);
  let x = 0, y = 0;
  for (const p of pts) { x += p[0] / n; y += p[1] / n; }
  let a = 0, b = 0, d = 0;
  for (const p of pts) { a += ((p[0] - x) * (p[0] - x)) / n; b += ((p[0] - x) * (p[1] - y)) / n; d += ((p[1] - y) * (p[1] - y)) / n; }
  const r = dsqrt(((a - d) / 2) * ((a - d) / 2) + b * b);
  const top = (a + d) / 2 + r;
  // (A − λI)v = 0; b = 0 thì ma trận đã chéo sẵn, hai trị riêng bằng nhau thì lấy trục ngang
  const u = b * b < 1e-9 ? (a >= d ? { x: 1, y: 0 } : { x: 0, y: 1 }) : unit(top - d, b);
  return { x, y, ux: u.x, uy: u.y, long: dsqrt(top), short: dsqrt(Math.max(0, (a + d) / 2 - r)) };
}

/** Cầu 5. Bảng chuyển của quân nhảy ổ (trái, giữa, phải). Phân phối dừng 0,125 / 0,75 / 0,125. */
export const JUMP: readonly (readonly [number, number, number])[] = [[0.3, 0.6, 0.1], [0.1, 0.8, 0.1], [0.1, 0.6, 0.3]];
/** Một bước: hàng xác suất nhân bảng chuyển. */
export const jumpRow = (p: readonly number[]): number[] => [0, 1, 2].map((j) => p.reduce((s, v, i) => s + v * ((JUMP[i] as readonly number[])[j] as number), 0));
/** Ổ kế tiếp từ ổ `i` với số ngẫu nhiên r trong [0,1). */
export function jumpFrom(i: number, r: number): number {
  const row = JUMP[i] as readonly number[];
  return r < (row[0] as number) ? 0 : r < (row[0] as number) + (row[1] as number) ? 1 : 2;
}

/** Cầu 6. Hoành độ mà phần diện tích bên trái (dưới các cột rộng `w`) bằng `share` tổng diện tích. */
export function quantile(h: readonly number[], w: number, share: number): number {
  let left = share * h.reduce((a, b) => a + b, 0);
  for (let i = 0; i < h.length; i++) {
    const v = h[i] as number;
    if (left <= v && v > 0) return (i + left / v) * w;
    left -= v;
  }
  return h.length * w;
}

/** Tổng Riemann: gộp các ô nhỏ thành `n` cột, mỗi cột cao bằng trung bình các ô của nó. */
export function riemann(cells: readonly number[], n: number): number[] {
  const k = cells.length / n;
  return Array.from({ length: n }, (_, i) => cells.slice(i * k, (i + 1) * k).reduce((a, b) => a + b, 0) / k);
}
/** Có khoảng trống liền rộng >= need trong [x − reach, x + reach] không, khi các cột `hot` nổ? */
export function hasGap(hot: readonly boolean[], w: number, x: number, reach: number, need: number): boolean {
  const lo = Math.max(0, x - reach);
  const hi = Math.min(hot.length * w, x + reach);
  let from = lo;
  for (let i = 0; i <= hot.length; i++) {
    if (i < hot.length && !hot[i]) continue;
    if (Math.min(hi, i * w) - from >= need) return true;
    from = Math.max(from, (i + 1) * w);
  }
  return false;
}
/** Bảo đảm chỗ an toàn: nếu quanh người chơi kín cột nổ thì hạ cột gần nhất (không phải cột họ đang đứng, trừ khi chỉ còn cột ấy). */
export function openGap(hot: boolean[], w: number, x: number, reach: number, need: number): boolean[] {
  const out = hot.slice();
  const own = clamp(Math.floor(x / w), 0, hot.length - 1);
  const mid = (i: number): number => Math.abs((i + 0.5) * w - x);
  const order = hot.map((_, i) => i).filter((i) => i !== own).sort((a, b) => mid(a) - mid(b) || a - b);
  for (const i of [...order, own]) {
    if (hasGap(out, w, x, reach, need)) break;
    out[i] = false;
  }
  return out;
}
