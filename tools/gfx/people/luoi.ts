// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/**
 * LƯỚI ĐIỂM ẢNH cho lô người (cast và NPC). Vẽ từng mảng lên lưới bằng mặt nạ (đa giác, đường cong), tự tô ba sắc theo hướng sáng
 * phía trước-trên, tự kẻ nét tối ở chỗ mảng này đè mảng kia, rồi nén thành các rect nguyên px cho rig.
 * Tọa độ: gốc ở giữa bàn chân, y âm là lên, nhìn sang phải; giống hệ của rig.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT } from '../scan';

export const OUT = process.env.GFX_OUT ?? ROOT;
type Pt = [number, number];
const key = (x: number, y: number) => (y + 200) * 512 + x + 200;
const un = (k: number): Pt => [(k % 512) - 200, Math.floor(k / 512) - 200];
export type Mask = Set<number>;

/** Đường cong kín qua các điểm (Catmull–Rom). Điểm có phần tử thứ ba = 1 là góc nhọn. */
export function curve(p: any[], n = 6): Pt[] {
  const out: Pt[] = [], N = p.length;
  for (let i = 0; i < N; i++) {
    const b = p[i], c = p[(i + 1) % N], a = b[2] ? b : p[(i + N - 1) % N], d = c[2] ? c : p[(i + 2) % N];
    for (let j = 0; j < n; j++) { const t = j / n, f = (k: number) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); out.push([f(0), f(1)]); }
  }
  return out;
}
export function fillPoly(p: Pt[]): Mask {
  const m: Mask = new Set(), ys = p.map((v) => v[1]), xs = p.map((v) => v[0]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
    const [px, py] = [x + 0.5, y + 0.5]; let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > py !== p[j][1] > py && px < ((p[j][0] - p[i][0]) * (py - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
    if (hit) m.add(key(x, y));
  }
  return m;
}
export const blob = (...p: any[]): Mask => fillPoly(curve(p));
export const poly = (...p: any[]): Mask => fillPoly(p);
export const box = (x: number, y: number, w: number, h: number): Mask => { const m: Mask = new Set(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m.add(key(x + i, y + j)); return m; };
export const oval = (x: number, y: number, rx: number, ry: number): Mask => { const m: Mask = new Set(); for (let j = Math.floor(y - ry); j <= y + ry; j++) for (let i = Math.floor(x - rx); i <= x + rx; i++) if (((i + 0.5 - x) / rx) ** 2 + ((j + 0.5 - y) / ry) ** 2 <= 1) m.add(key(i, j)); return m; };
/** Ống thuôn qua các điểm, bán kính r0 → r1. */
export function tube(p: Pt[], r0: number, r1 = r0): Mask {
  const m: Mask = new Set(); const len = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), all = len.reduce((a, b) => a + b, 0) || 1; let done = 0;
  for (let i = 0; i < len.length; i++) { for (let s = 0; s <= len[i] * 2; s++) { const t = s / (len[i] * 2 || 1), r = r0 + (r1 - r0) * ((done + len[i] * t) / all), x = p[i][0] + (p[i + 1][0] - p[i][0]) * t, y = p[i][1] + (p[i + 1][1] - p[i][1]) * t; for (const k of oval(x, y, r, r)) m.add(k); } done += len[i]; }
  return m;
}
export const line = (...p: Pt[]): Mask => { const m: Mask = new Set(); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let t = 0; t <= n; t++) m.add(key(Math.round(a[0] + ((b[0] - a[0]) * t) / n), Math.round(a[1] + ((b[1] - a[1]) * t) / n))); } return m; };
export const join2 = (...a: Mask[]): Mask => new Set(a.flatMap((m) => [...m]));
export const cut = (a: Mask, b: Mask): Mask => new Set([...a].filter((k) => !b.has(k)));
export const both = (a: Mask, b: Mask): Mask => new Set([...a].filter((k) => b.has(k)));
export const move = (a: Mask, dx: number, dy: number): Mask => new Set([...a].map((k) => k + dy * 512 + dx));

export class Lop {
  px = new Map<number, string>();
  /** below: các lớp đã vẽ phía dưới, để biết chỗ nào cần nét ngăn. */
  constructor(public below: Lop[] = [], public always = false) {}
  under(k: number): boolean { return this.px.has(k) || this.below.some((l) => l.px.has(k)); }
  /** Tô mặt nạ một màu. inside: chỉ tô lên phần đã có hình của lớp này. */
  put(m: Mask, c: string, inside = false): this { for (const k of m) if (!inside || this.px.has(k)) this.px.set(k, c); return this; }
  on(m: Mask, c: string): this { return this.put(m, c, true); }
  /**
   * Mảng ba sắc. n = tên dải màu: n (giữa), n+'D' (tối), n+'L' (sáng), n+'K' (nét). Sáng từ phía trước-trên.
   * d: bề dày bóng phía sau; b: bóng dưới; l: vệt sáng; edge: nét ngăn ở chỗ đè lên mảng khác.
   */
  mass(m: Mask, n: string, o: { d?: number; b?: number; l?: number; edge?: boolean } = {}): this {
    const { d = 3, b = 2, l = 1, edge = true } = o; const has = (k: number, dx: number, dy: number) => m.has(k + dy * 512 + dx);
    const line = edge ? [...m].filter((k) => [[-1, 0], [1, 0], [0, 1], [0, -1]].some(([x, y]) => { const q = k + y * 512 + x; return !m.has(q) && (this.always || this.under(q)); })) : [];
    for (const k of m) {
      let c = n;
      if (l && (!has(k, l, -l) || !has(k, 0, -l - 1)) && has(k, -d - 1, 0)) c = n + 'L';
      if ((d && !has(k, -d, 0)) || (d && !has(k, -d + 1, d - 1)) || (b && !has(k, 0, b))) c = n + 'D';
      this.px.set(k, c);
    }
    for (const k of line) this.px.set(k, n + 'K');
    return this;
  }
  /** Lưới chữ. */
  art(x: number, y: number, rows: string[], map: Record<string, string>): this { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (map[ch]) this.px.set(key(x + i, y + j), map[ch]); else if (ch === '_') this.px.delete(key(x + i, y + j)); })); return this; }
  dot(x: number, y: number, c: string, w = 1, h = 1): this { return this.put(box(x, y, w, h), c); }
  cutOut(m: Mask): this { for (const k of m) this.px.delete(k); return this; }
  get mask(): Mask { return new Set(this.px.keys()); }
  /** Nén: màu nhiều tô trước, được tràn xuống dưới màu tô sau. */
  rects(): any[] {
    const n = new Map<string, number>(); for (const c of this.px.values()) n.set(c, (n.get(c) ?? 0) + 1);
    const order = [...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([c]) => c), rank = new Map(order.map((c, i) => [c, i]));
    const out: any[] = [];
    for (const [i, c] of order.entries()) {
      const need = new Set([...this.px].filter(([, v]) => v === c).map(([k]) => k)); const ok = (k: number) => this.px.has(k) && (rank.get(this.px.get(k)) as number) >= i;
      while (need.size) {
        const k = Math.min(...need); const [x, y] = un(k); let best = { a: 0, w: 1, h: 1, x };
        let x0 = 0; while (ok(k - x0 - 1)) x0++;
        for (const s of new Set([0, x0])) { let w = 0, wMax = 999; for (let h = 1; h <= 140; h++) { w = 0; while (w < wMax && ok(k - s + (h - 1) * 512 + w)) w++; if (w <= s) break; wMax = w; let a = 0; for (let q = 0; q < h; q++) for (let p = 0; p < w; p++) if (need.has(k - s + q * 512 + p)) a++; if (a > best.a) best = { a, w, h, x: x - s }; } }
        out.push({ t: 'rect', c, x: best.x, y, w: best.w, h: best.h });
        for (let q = 0; q < best.h; q++) for (let p = 0; p < best.w; p++) need.delete(key(best.x + p, y + q));
      }
    }
    return out;
  }
}
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (v: number[]) => '#' + v.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number): string => { const [p, q] = [rgb(a), rgb(b)]; return hex(p.map((v, i) => v + (q[i] - v) * t)); };
/** Dải bốn sắc từ một màu: bóng ngả tím than, sáng ngả kem. Ghi đè bằng mảng [giữa, tối, sáng, nét]. */
export function ramp(name: string, c: string | string[]): Record<string, string> {
  const [m, d, l, k] = Array.isArray(c) ? c : [c]; const dd = d ?? mix(m, '#2a1f4a', 0.32);
  return { [name]: m, [name + 'D']: dd, [name + 'L']: l ?? mix(m, '#fff3da', 0.42), [name + 'K']: k ?? mix(dd, '#1a1430', 0.5) };
}
/** Bỏ màu không dùng, ghi tệp rig. */
export function writeRig(f: any): void {
  const used = new Set(f.parts.flatMap((p: any) => p.shapes.map((s: any) => s.c)));
  for (const c of used) if (!(c in f.palette)) throw new Error(`${f.key}: màu ${c} chưa khai`);
  f.palette = Object.fromEntries(Object.entries(f.palette).filter(([k]) => used.has(k)));
  // Tên màu ngắn trong tệp; ghi chú giữ được nghĩa qua script này.
  const short = new Map(Object.keys(f.palette).map((k, i) => [k, i < 26 ? String.fromCharCode(97 + i) : 'z' + i]));
  f.palette = Object.fromEntries(Object.entries(f.palette).map(([k, v]) => [short.get(k), v]));
  const parts = f.parts.map((p: any) => JSON.stringify({ ...p, shapes: p.shapes.map((s: any) => ({ ...s, c: short.get(s.c) })) }));
  const anims = Object.entries(f.anims).map(([k, a]) => `  ${JSON.stringify(k)}: ${JSON.stringify(a)}`);
  const { parts: _p, anims: _a, ...head } = f;
  const path = join(OUT, 'assets/gfx/rigs', `${f.key}.rig.json`); mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(head).slice(0, -1)},"parts":[\n${parts.join(',\n')}\n],"anims":{\n${anims.join(',\n')}\n}}\n`);
}
