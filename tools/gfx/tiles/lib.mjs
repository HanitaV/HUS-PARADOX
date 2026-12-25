import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
const ROOT = `${process.env['GFX_OUT'] ?? resolve(import.meta.dirname, '../../..')}/assets/gfx/shapes/`;
export const h = (a, b = 0) => { let n = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; };
export class Art {
  constructor(key, render, note, pal, extra = {}) {
    this.f = { v: 1, key, note, render, size: render === 'nine' ? [48, 48] : render === 'three' ? [48, 12] : render === 'layer' ? [480, 270] : extra.size, ...(render === 'nine' || render === 'three' ? { slice: 16 } : {}), ...extra, palette: pal, shapes: [] };
    this.to = this.f.shapes; this.x = 0; this.y = 0;
  }
  push(s) { this.to.push(s); return this; }
  R(c, x, y, w, h) { if (w > 0 && h > 0) this.push({ t: 'rect', c, x: x + this.x, y: y + this.y, w, h }); return this; }
  P(c, ...p) { return this.push({ t: 'poly', c, p: p.map((v, i) => v + (i % 2 ? this.y : this.x)) }); }
  L(c, p, w = 1) { return this.push({ t: 'line', c, p: p.map((v, i) => v + (i % 2 ? this.y : this.x)), ...(w > 1 ? { w } : {}) }); }
  E(c, x, y, rx, ry = rx, line) { return this.push({ t: 'ellipse', c, x: x + this.x, y: y + this.y, rx, ry, ...(line ? { line } : {}) }); }
  /** lặp: fn vẽ cụm gốc */
  N(nx, ny, dx, dy, fn) { const keep = this.to; const shapes = []; this.to = shapes; fn(this); this.to = keep; return this.push({ t: 'repeat', nx, ny, dx, dy, shapes }); }
  at(x, y, fn) { const [a, b] = [this.x, this.y]; this.x += x; this.y += y; fn(this); this.x = a; this.y = b; return this; }
  /** nền: vẽ vật rộng w tại x, tự nối qua mép 480 */
  W(x, y, w, fn) { this.at(x, y, fn); if (x + w > 480) this.at(x - 480, y, fn); if (x < 0) this.at(x + 480, y, fn); return this; }
  box(line, fill, x, y, w, h, t = 1) { this.R(line, x, y, w, h); if (fill) this.R(fill, x + t, y + t, w - 2 * t, h - 2 * t); return this; }
  variant(weight, fn) { (this.f.variants ??= []).push({ weight, shapes: [] }); const keep = this.to; this.to = this.f.variants.at(-1).shapes; fn(this); this.to = keep; return this; }
  save() {
    // bỏ màu không dùng
    const used = new Set(); const walk = (l) => l.forEach((s) => (s.t === 'repeat' ? walk(s.shapes) : used.add(s.c)));
    walk(this.f.shapes); (this.f.variants ?? []).forEach((v) => walk(v.shapes));
    const miss = [...used].filter((c) => !(c in this.f.palette)); if (miss.length) throw new Error(this.f.key + ' màu thiếu ' + miss);
    this.f.palette = Object.fromEntries(Object.entries(this.f.palette).filter(([k]) => used.has(k)));
    const { shapes, variants, ...head } = this.f;
    const list = (l, pad) => '[\n' + l.map((s) => pad + JSON.stringify(s)).join(',\n') + '\n' + pad.slice(2) + ']';
    let out = '{\n' + Object.entries(head).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + `,\n  "shapes": ${list(shapes, '    ')}`;
    if (variants) out += `,\n  "variants": [\n${variants.map((v) => `    {"weight":${v.weight},"shapes":${list(v.shapes, '      ')}}`).join(',\n')}\n  ]`;
    const file = ROOT + this.f.key + '.shape.json'; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, out + '\n}\n'); return this;
  }
}
