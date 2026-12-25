/**
 * Bộ vẽ điểm ảnh thuần số, không canvas: chạy giống nhau ở trình duyệt, Node và Vitest.
 * Không khử răng cưa: một điểm ảnh thuộc hình khi TÂM của nó nằm trong hình. Thân hình có alpha 255;
 * chỉ hiệu ứng (vệt đòn, bụi) dùng FX_ALPHA, nhờ đó viền mực và phép đo bóng dáng bỏ qua chúng.
 */
export interface Bitmap { w: number; h: number; /** RGBA. */ data: Uint8ClampedArray<ArrayBuffer> }
export type Rgb = readonly [number, number, number];
/** Ma trận 2×3: x' = a·x + c·y + e, y' = b·x + d·y + f. */
export type Mat = readonly [number, number, number, number, number, number];

/** Hình nguyên thủy, tọa độ trong hệ của bộ phận. c = tên màu trong palette của tệp. */
export type Prim =
  | { t: 'rect'; c: string; x: number; y: number; w: number; h: number }
  | { t: 'poly'; c: string; p: number[] }
  /** Tâm (x, y). Có `line` thì chỉ vẽ vành dày ngần ấy px. */
  | { t: 'ellipse'; c: string; x: number; y: number; rx: number; ry: number; line?: number }
  /** Đường gấp khúc dày `w` px (mặc định 1). */
  | { t: 'line'; c: string; p: number[]; w?: number }
  /** Lặp cụm hình theo lưới nx × ny, bước (dx, dy). */
  | { t: 'repeat'; nx: number; ny: number; dx: number; dy: number; shapes: Prim[] };

export const bitmap = (w: number, h: number): Bitmap => ({ w, h, data: new Uint8ClampedArray(w * h * 4) });
export function hexRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const IDENTITY: Mat = [1, 0, 0, 1, 0, 0];
export const mul = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
export const apply = (m: Mat, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

export const FX_ALPHA = 220;
export function put(b: Bitmap, x: number, y: number, [r, g, bl]: Rgb, a = 255): void {
  if (x < 0 || y < 0 || x >= b.w || y >= b.h) return;
  const i = (y * b.w + x) * 4;
  b.data[i] = r; b.data[i + 1] = g; b.data[i + 2] = bl; b.data[i + 3] = a;
}
/** Thuộc thân hình (không tính hiệu ứng). */
export const opaque = (b: Bitmap, x: number, y: number): boolean => x >= 0 && y >= 0 && x < b.w && y < b.h && b.data[(y * b.w + x) * 4 + 3] === 255;

type Test = (x: number, y: number) => boolean;
interface Local { box: [number, number, number, number]; test: Test }

function inPoly(p: readonly number[], x: number, y: number): boolean {
  let hit = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [p[i] as number, p[i + 1] as number, p[j] as number, p[j + 1] as number];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
function nearLine(p: readonly number[], r: number, x: number, y: number): boolean {
  for (let i = 0; i + 3 < p.length; i += 2) {
    const [ax, ay, bx, by] = [p[i] as number, p[i + 1] as number, p[i + 2] as number, p[i + 3] as number];
    const len = (bx - ax) ** 2 + (by - ay) ** 2;
    const k = len ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / len)) : 0;
    if ((x - ax - k * (bx - ax)) ** 2 + (y - ay - k * (by - ay)) ** 2 <= r * r) return true;
  }
  return false;
}
const boxOf = (p: readonly number[], pad = 0): [number, number, number, number] => {
  const xs = p.filter((_, i) => i % 2 === 0);
  const ys = p.filter((_, i) => i % 2 === 1);
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
};
function local(s: Exclude<Prim, { t: 'repeat' }>): Local {
  if (s.t === 'rect') return { box: [s.x, s.y, s.x + s.w, s.y + s.h], test: (x, y) => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h };
  if (s.t === 'poly') return { box: boxOf(s.p), test: (x, y) => inPoly(s.p, x, y) };
  if (s.t === 'line') { const r = Math.max(0.5, (s.w ?? 1) / 2) + 0.01; return { box: boxOf(s.p, r), test: (x, y) => nearLine(s.p, r, x, y) }; }
  const k = (x: number, y: number, rx: number, ry: number): boolean => rx > 0 && ry > 0 && ((x - s.x) / rx) ** 2 + ((y - s.y) / ry) ** 2 <= 1;
  const line = s.line;
  return { box: [s.x - s.rx, s.y - s.ry, s.x + s.rx, s.y + s.ry], test: line ? (x, y) => k(x, y, s.rx, s.ry) && !k(x, y, s.rx - line, s.ry - line) : (x, y) => k(x, y, s.rx, s.ry) };
}

/** Vẽ danh sách hình qua ma trận. color(tên) → RGB. */
export function paint(b: Bitmap, shapes: readonly Prim[], m: Mat, color: (name: string) => Rgb): void {
  for (const s of shapes) {
    if (s.t === 'repeat') {
      for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) paint(b, s.shapes, mul(m, [1, 0, 0, 1, i * s.dx, j * s.dy]), color);
      continue;
    }
    const { box: [x0, y0, x1, y1], test } = local(s);
    const det = m[0] * m[3] - m[1] * m[2];
    if (Math.abs(det) < 1e-6) continue;
    const pts = [apply(m, x0, y0), apply(m, x1, y0), apply(m, x0, y1), apply(m, x1, y1)].flat();
    const [bx0, by0, bx1, by1] = boxOf(pts);
    const rgb = color(s.c);
    for (let y = Math.max(0, Math.floor(by0)); y < Math.min(b.h, Math.ceil(by1)); y++) {
      for (let x = Math.max(0, Math.floor(bx0)); x < Math.min(b.w, Math.ceil(bx1)); x++) {
        const px = x + 0.5 - m[4];
        const py = y + 0.5 - m[5];
        if (test((m[3] * px - m[2] * py) / det, (m[0] * py - m[1] * px) / det)) put(b, x, y, rgb);
      }
    }
  }
}
/** Chép phần có hình của a lên b. */
export function blit(b: Bitmap, a: Bitmap, dx = 0, dy = 0): void {
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
    const i = (y * a.w + x) * 4;
    const al = a.data[i + 3] as number;
    if (al > 0) put(b, x + dx, y + dy, [a.data[i] as number, a.data[i + 1] as number, a.data[i + 2] as number], al);
  }
}
/** Viền 1 px quanh mặt nạ. only: chỉ vẽ ở điểm thỏa điều kiện (viền trong, không làm phình bóng dáng). */
export function outline(b: Bitmap, mask: Bitmap, rgb: Rgb, only: Test = () => true): void {
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (!opaque(mask, x, y) && (opaque(mask, x - 1, y) || opaque(mask, x + 1, y) || opaque(mask, x, y - 1) || opaque(mask, x, y + 1)) && only(x, y)) put(b, x, y, rgb);
  }
}
/** Băm tất định cho biến thể theo vị trí (không dùng số ngẫu nhiên). */
export function hash2(x: number, y: number): number {
  let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
}
