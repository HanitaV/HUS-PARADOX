// Bộ vẽ pixel thuần Node (không dependency). Canvas chỉ nhận màu có trong bảng → không thể vượt số màu đã khai.
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export const out = (p) => { const f = resolve(ROOT, p); mkdirSync(dirname(f), { recursive: true }); return f; };

export class Canvas {
  constructor(w, h, pal, { wrap = false } = {}) { this.w = w; this.h = h; this.pal = pal; this.wrap = wrap; this.d = new Array(w * h).fill(null); }
  px(x, y, k) {
    x = Math.round(x); y = Math.round(y);
    if (this.wrap) x = ((x % this.w) + this.w) % this.w;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    if (k !== null && !(k in this.pal)) throw new Error(`Màu ngoài bảng: ${k}`);
    this.d[y * this.w + x] = k;
  }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x]; }
  rect(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, k); }
  frame(x, y, w, h, k, dash = 0) {
    this.line(x, y, x + w - 1, y, k, 1, dash); this.line(x, y + h - 1, x + w - 1, y + h - 1, k, 1, dash);
    this.line(x, y, x, y + h - 1, k, 1, dash); this.line(x + w - 1, y, x + w - 1, y + h - 1, k, 1, dash);
  }
  box(x, y, w, h, fill, line, dash = 0) { this.rect(x, y, w, h, fill); this.frame(x, y, w, h, line, dash); }
  // dash = n: vẽ n điểm, bỏ n điểm (nét chì đứt). dash = 0: mực liền.
  line(x0, y0, x1, y1, k, t = 1, dash = 0) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; const o = Math.floor((t - 1) / 2);
    for (let i = 0; i <= n; i++) {
      if (dash && Math.floor(i / dash) % 2) continue;
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (t === 1) this.px(x, y, k); else this.rect(x - o, y - o, t, t, k);
    }
  }
  poly(pts, k, dither = 0) {
    const ys = pts.map((p) => p[1]); const a = Math.floor(Math.min(...ys)), b = Math.ceil(Math.max(...ys));
    for (let y = a; y < b; y++) {
      const cy = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        if ((y0 <= cy && y1 > cy) || (y1 <= cy && y0 > cy)) xs.push(x0 + (cy - y0) / (y1 - y0) * (x1 - x0));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) if (!dither || DITHER[dither](x, y)) this.px(x, y, k);
    }
  }
  disc(cx, cy, r, k, dither = 0) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6 && (!dither || DITHER[dither](cx + x, cy + y))) this.px(cx + x, cy + y, k); }
  ring(cx, cy, r, k, dash = 0) {
    const n = Math.ceil(r * 7); for (let i = 0; i < n; i++) { if (dash && Math.floor(i * 0.9 / dash) % 2) continue; const a = i / n * Math.PI * 2; this.px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, k); }
  }
  arc(cx, cy, rx, ry, a0, a1, k, t = 1, dash = 0) {
    const n = Math.ceil(Math.max(rx, ry) * Math.abs(a1 - a0) * 1.2); for (let i = 0; i <= n; i++) { if (dash && Math.floor(i / dash) % 2) continue; const a = a0 + (a1 - a0) * i / n; const o = Math.floor((t - 1) / 2); this.rect(Math.round(cx + Math.cos(a) * rx) - o, Math.round(cy + Math.sin(a) * ry) - o, t, t, k); }
  }
  dither(x, y, w, h, k, m) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (DITHER[m](x + i, y + j)) this.px(x + i, y + j, k); }
  stamp(rows, x, y, legend, { flip = false, s = 1 } = {}) {
    rows.forEach((r, j) => [...r].forEach((ch, i) => { const k = legend[ch]; if (k) this.rect(x + (flip ? r.length - 1 - i : i) * s, y + j * s, s, s, k); }));
  }
  blit(src, dx, dy, { sx = 0, sy = 0, w = src.w, h = src.h, flip = false, map = null, s = 1 } = {}) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let k = src.get(sx + i, sy + j); if (k === null) continue; if (map) { k = map(k, i, j); if (!k) continue; } this.rect(dx + (flip ? w - 1 - i : i) * s, dy + j * s, s, s, k); }
  }
  outline(k) { // viền 1 px phía ngoài
    const src = this.d.slice(); const g = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? null : src[y * this.w + x]);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (g(x, y) === null && (g(x - 1, y) || g(x + 1, y) || g(x, y - 1) || g(x, y + 1))) this.px(x, y, k);
  }
  colors() { return [...new Set(this.d.filter(Boolean))]; }
}
export const DITHER = {
  50: (x, y) => (x + y) % 2 === 0,
  25: (x, y) => x % 2 === 0 && y % 2 === 0,
  12: (x, y) => (x % 4 === 0 && y % 4 === 0) || (x % 4 === 2 && y % 4 === 2),
  diag: (x, y) => (((x + y) % 4) + 4) % 4 === 0,
  diag8: (x, y) => (((x + y) % 8) + 8) % 8 < 2,
  row: (x, y) => y % 3 === 0,
};
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
export const lum = (s) => { const [r, g, b] = hex(s).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// Xám theo độ chói tuyến tính rồi mã hóa lại sRGB
export const gray = (s) => { const l = lum(s); const v = Math.round((l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055) * 255); return '#' + v.toString(16).padStart(2, '0').repeat(3); };

const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export const crc32 = (b) => { let c = 0xffffffff; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function savePng(file, c, pal = c.pal, s = 1) {
  const W = c.w * s, H = c.h * s, raw = Buffer.alloc((W * 4 + 1) * H); const cache = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = c.d[Math.floor(y / s) * c.w + Math.floor(x / s)]; if (k === null) continue; const [r, g, b] = cache[k] ??= hex(pal[k]); const o = y * (W * 4 + 1) + 1 + x * 4; raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = 255; }
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]); const l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, e]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
  writeFileSync(out(file), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
// layers: [[id, canvas]]. Mỗi lớp một <g>, mỗi màu một <path> gồm các hình chữ nhật tọa độ nguyên.
export function saveSvg(file, layers, pal = layers[0][1].pal) {
  const { w, h } = layers[0][1]; let s = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">\n`;
  for (const [id, c] of layers) {
    const by = {}, used = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, k = c.d[i]; if (k === null || used[i]) continue;
      let rw = 1; while (x + rw < w && c.d[i + rw] === k && !used[i + rw]) rw++;
      let rh = 1; grow: while (y + rh < h) { for (let q = 0; q < rw; q++) { const j = i + rh * w + q; if (c.d[j] !== k || used[j]) break grow; } rh++; }
      for (let r = 0; r < rh; r++) for (let q = 0; q < rw; q++) used[i + r * w + q] = 1;
      (by[pal[k]] ??= []).push(`M${x} ${y}h${rw}v${rh}h-${rw}z`);
    }
    s += `<g id="${id}">\n${Object.entries(by).map(([f, p]) => `<path fill="${f}" d="${p.join('')}"/>`).join('\n')}\n</g>\n`;
  }
  writeFileSync(out(file), s + '</svg>\n');
}
const F = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
/** Số vùng dạng điểm ảnh (chú thích kỹ thuật của wireframe, không phải chữ của game). */
export function badge(c, n, x, y, bg = 'ink', fg = 'paper1') {
  const s = String(n); c.rect(x, y, s.length * 4 + 1, 7, bg);
  [...s].forEach((d, i) => [...F[d]].forEach((b, j) => { if (b === '1') c.px(x + 1 + i * 4 + (j % 3), y + 1 + Math.floor(j / 3), fg); }));
}
