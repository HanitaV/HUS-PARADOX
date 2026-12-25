/** Đồ vật: một bảng chất liệu chung cho dụng cụ, đồ nâng cấp, vật trong khu. Sáng từ trên trái, ba sắc mỗi chất liệu. Game tự thêm viền mực 1 px. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { Art } from '../tiles/lib.mjs';
export const M = {
  ink: 'ink', pw: 'c.prop.c.cho_doi:2', pa: 'c.prop.fold:0', pd: 'c.prop.fold:1', pk: 'c.prop.a.to_goc:1', // giấy: trắng, kem, tối, tối hơn
  s2: 'c.scene.metal:2', s1: 'c.scene.metal:0', s0: 'c.scene.glass:1', sk: 'c.scene.metal:1', // thép
  w2: 'c.prop.a1.nua_muc_luc:0', w1: 'c.scene.wood:0', w0: 'c.prop.a1.nua_muc_luc:1', wk: 'c.scene.t5_wood:1', // gỗ
  r2: 'c.kien:2', r1: 'c.prop.a.to_goc:2', r0: 'c.paradox:1', m1: 'c.prop.c.phich_nuoc:0', m0: 'c.prop.c.phich_nuoc:1', // đỏ, đỏ trầm
  y2: 'c.scene.t5_light:2', y1: 'c.son:2', y0: 'c.scene.brass:0', yk: 'c.scene.brass:1', // đồng, sáng đèn
  g2: 'c.linh:2', g1: 'c.scene.t5_roof:0', g0: 'c.scene.t5_roof:1', gl: 'c.prop.ds.lens:0', gd: 'c.prop.ds.lens:1', wh: 'c.prop.ds.lens:2', // lục, kính
  b2: 'c.scene.paper:2', b1: 'c.minh:0', b0: 'c.minh:1', nv: 'c.scene.glass:0', // lam
};
const LEG = { k: 'ink', W: 'pw', P: 'pa', p: 'pd', q: 'pk', S: 's2', s: 's1', d: 's0', D: 'sk', O: 'w2', o: 'w1', w: 'w0', u: 'wk', R: 'r2', r: 'r1', e: 'r0', M: 'm1', m: 'm0', Y: 'y2', y: 'y1', b: 'y0', B: 'yk', G: 'g2', g: 'g1', h: 'g0', L: 'gl', l: 'gd', A: 'b1', a: 'b0', n: 'nv' };
export class Thing extends Art {
  /** Tranh chữ: mỗi ký tự một điểm; '.' trống. more: ký tự → màu riêng. */
  A(x, y, rows, more = {}) { rows.forEach((r, j) => { for (let i = 0; i < r.length;) { const ch = r[i]; let n = 1; while (r[i + n] === ch) n++; if (ch !== '.' && ch !== ' ') { const c = more[ch] ?? LEG[ch]; if (!c) throw new Error(`${this.f.key} ký tự ${ch}`); this.R(c, x + i, y + j, n, 1); } i += n; } }); return this; }
  /** Vòng tròn điểm nguyên. */
  C(c, x, y, r, line) { return this.E(c, x, y, r, r, line); }
}
/** Vẽ theo tọa độ khung, gốc trên trái. */
export const item = (key, note, fn, pal = {}) => { const a = new Thing(key, 'strip', note, { ...M, ...pal }, { size: [24, 24], anchor: [12, 24] }); fn(a); return a.save(); };
/** Vẽ theo điểm neo: (0,0) = giữa chân, y âm là lên. */
export const prop = (key, size, note, fn, pal = {}, anchor = [size[0] / 2, size[1]]) => { const a = new Thing(key, 'strip', note, { ...M, ...pal }, { size, anchor }); a.at(anchor[0], anchor[1], () => fn(a)); return a.save(); };
const RIGS = `${process.env['GFX_OUT'] ?? resolve(import.meta.dirname, '../../..')}/assets/gfx/rigs/`;
/**
 * Vật có khung hình lật: mỗi khung là một bộ phận, hoạt ảnh chỉ bật tắt bộ phận. states: tên dáng → { ticks, frames: [hàm vẽ...] } hoặc một hàm vẽ (đứng yên).
 * under: phần chung vẽ dưới mọi khung.
 */
export function flick(key, size, note, states, { pal = {}, anchor = [size[0] / 2, size[1]], hitbox, flip, under, outline } = {}) {
  const palette = { ...M, ...pal }; const parts = []; const anims = {};
  const draw = (fn) => { const t = new Thing('x', 'strip', '', palette, { size }); fn(t); return t.f.shapes; };
  if (under) parts.push({ id: 'under', pivot: [0, 0], z: 0, shapes: draw(under) });
  const ids = [];
  for (const [name, v] of Object.entries(states)) { const s = typeof v === 'function' ? { ticks: 60, frames: [v] } : v; s.ids = s.frames.map((fn, i) => { const id = `${name.replaceAll('.', '_')}_${i}`; ids.push(id); parts.push({ id, pivot: [0, 0], z: 1, hidden: true, shapes: draw(fn) }); return id; }); anims[name] = s; }
  for (const [name, s] of Object.entries(anims)) { const n = s.ids.length; const step = s.ticks / n; anims[name] = { ticks: s.ticks, loop: true, step: n === 1 ? s.ticks : step, keys: s.ids.map((_, i) => ({ t: i * step, ease: 'step', parts: Object.fromEntries(s.ids.map((id, j) => [id, { show: i === j }])) })) }; }
  const used = new Set(); const walk = (l) => l.forEach((q) => (q.t === 'repeat' ? walk(q.shapes) : used.add(q.c))); parts.forEach((p) => walk(p.shapes));
  const miss = [...used].filter((c) => !(c in palette)); if (miss.length) throw new Error(key + ' màu thiếu ' + miss);
  const head = { v: 1, key, note, size, anchor, ...(hitbox ? { hitbox } : {}), ...(flip === false ? { flip } : {}), ...(outline ? { outline } : {}), palette: Object.fromEntries([...used].map((c) => [c, palette[c]])) };
  const out = '{\n' + Object.entries(head).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + `,\n  "parts": [\n${parts.map((p) => '    ' + JSON.stringify(p)).join(',\n')}\n  ],\n  "anims": {\n${Object.entries(anims).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  }\n}\n`;
  const file = RIGS + key + '.rig.json'; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, out);
}
