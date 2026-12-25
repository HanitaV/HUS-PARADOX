/**
 * Bộ vẽ quái: mỗi khung là một lần gọi draw(d, p); mọi khối được VẼ LẠI ở tư thế của nó (không xoay ảnh), nên nét luôn là điểm ảnh nguyên
 * và ánh sáng luôn từ trên xuống. compile() gộp các hình trùng nhau thành bộ phận ẩn/hiện của rig.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { save } from '../lib.mjs';

const REPO = resolve(import.meta.dirname, '../../../..');
/** Khóa game có hỏi. State chưa có trong bảng kê thì không ghi ra (chờ bảng kê thêm). */
const ASKED = new Set(JSON.parse(readFileSync(`${REPO}/assets/gfx/inventory.json`, 'utf8')).items.map((i) => i.key));

// ───── Màu: dải năm bậc, tối → sáng, lấy theo tên trong content/art/palette.json ─────
const ramp = (k) => [`${k}:1`, `${k}.b:0`, `${k}:0`, `${k}.b:1`, `${k}:2`];
export const RAMPS = { pa: ramp('c.beast.giay'), st: ramp('c.beast.thep'), gt: ramp('c.beast.gt'), ds: ramp('c.beast.ds'), xs: ramp('c.beast.xs'), lab: ramp('c.beast.lab') };
const COLORS = { ink: 'ink', slot: 'c.beast.khe:0', glow: 'c.beast.khe:2', dim: 'c.beast.khe:1', eye: 'c.beast.mat:0', eyeD: 'c.beast.mat:1', rose: 'c.beast.mat:2', blue: 'c.beast.giay.b:2',
  ...Object.fromEntries(Object.entries(RAMPS).flatMap(([n, r]) => r.map((c, i) => [n + i, c]))) };

const L = [0.28, -0.8, 0.53];
/** Nền phòng sáng (L* ≈ 87): bậc sáng nhất chỉ là đốm bắt sáng nhỏ. */
const TH = [0.04, 0.38, 0.76, 1.04];
const tone = (r, v) => (r.length > 3 || !RAMPS[r] ? r : r + (v < TH[0] ? 0 : v < TH[1] ? 1 : v < TH[2] ? 2 : v < TH[3] ? 3 : 4));
/** Đổi bậc sáng của một màu trong dải. */
export const shift = (c, n) => { const m = /^([a-z]+)([0-4])$/.exec(c); return m && RAMPS[m[1]] ? m[1] + Math.max(0, Math.min(4, Number(m[2]) + n)) : c; };
const K = (x, y) => (y + 512) * 2048 + x + 1024;

export class Px {
  constructor() { this.m = new Map(); }
  put(x, y, c, o) { const k = K(x, y); if ((o?.clip && !this.m.has(k)) || (o?.under && this.m.has(k))) return this; if (c) this.m.set(k, c); else this.m.delete(k); return this; }
  has(x, y) { return this.m.has(K(x, y)); }
  get(x, y) { return this.m.get(K(x, y)); }
  each(f) { for (const [k, c] of this.m) f((k % 2048) - 1024, Math.floor(k / 2048) - 512, c); }
  scan(x0, y0, x1, y1, f) { for (let y = Math.floor(y0); y < Math.ceil(y1); y++) for (let x = Math.floor(x0); x < Math.ceil(x1); x++) f(x, y, x + 0.5, y + 0.5); return this; }
  R(c, x, y, w = 1, h = 1, o) { return this.scan(x, y, x + w, y + h, (i, j) => this.put(i, j, c, o)); }
  /** Bầu dục có khối. r: tên dải màu (đổ bóng) hoặc tên màu. lift: cộng độ sáng. */
  E(r, cx, cy, rx, ry = rx, o = {}) {
    return this.scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (px - cx) / rx, ny = (py - cy) / ry, d = nx * nx + ny * ny; if (d > 1) return;
      this.put(x, y, tone(r, nx * L[0] + ny * L[1] + Math.sqrt(1 - d) * L[2] + 0.28 + (o.lift ?? 0)), o);
    });
  }
  /** Ống thon qua các điểm [x, y, r], đổ bóng theo khối tròn. */
  T(r, pts, o = {}) {
    const q = o.raw ? pts : smooth(pts, o.n ?? 6);
    let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
    for (const [x, y, w] of q) { x0 = Math.min(x0, x - w); y0 = Math.min(y0, y - w); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + w); }
    return this.scan(x0 - 1, y0 - 1, x1 + 1, y1 + 1, (x, y, px, py) => {
      let best = 1e9, bx = 0, by = 0;
      for (let i = 0; i + 1 < q.length; i++) {
        const [ax, ay, ar] = q[i], [cx, cy, cr] = q[i + 1]; const dx = cx - ax, dy = cy - ay, l = dx * dx + dy * dy;
        const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; const w = Math.max(0.5, ar + (cr - ar) * t);
        const ux = (px - ax - dx * t) / w, uy = (py - ay - dy * t) / w, d = ux * ux + uy * uy; if (d < best) { best = d; bx = ux; by = uy; }
      }
      if (best <= 1.02) this.put(x, y, tone(r, bx * L[0] + by * L[1] + Math.sqrt(Math.max(0, 1 - best)) * L[2] + 0.28 + (o.lift ?? 0)), o);
    });
  }
  P(c, p, o) {
    const xs = p.filter((_, i) => i % 2 === 0), ys = p.filter((_, i) => i % 2);
    return this.scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let hit = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > py !== p[j + 1] > py && px < ((p[j] - p[i]) * (py - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) hit = !hit;
      if (hit) this.put(x, y, c, o);
    });
  }
  /** Nét 1 px qua các ô nguyên. */
  S(c, p, o) { for (const [x, y] of trace(p)) this.put(x, y, c, o); return this; }
  /** Tranh ASCII; '.' trống. */
  A(rows, legend, x, y, o) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && ch !== ' ') this.put(x + i, y + j, legend[ch] ?? (() => { throw new Error(`legend ${ch}`); })(), o); })); return this; }
  /** Mép trên bắt sáng, mép dưới tối: áp cho điểm có màu thuộc danh sách. */
  rim(c, only) { const e = []; this.each((x, y, v) => { if (!this.has(x, y - 1) && (!only || only.includes(v))) e.push([x, y]); }); for (const [x, y] of e) this.put(x, y, c); return this; }
  under(c, only) { const e = []; this.each((x, y, v) => { if (!this.has(x, y + 1) && (!only || only.includes(v))) e.push([x, y]); }); for (const [x, y] of e) this.put(x, y, c); return this; }
  /** Hạ/nâng bậc sáng ở các điểm f(x, y) trả số. */
  tint(f) { const e = []; this.each((x, y, c) => { const n = f(x, y, c); if (n) e.push([x, y, shift(c, n)]); }); for (const [x, y, c] of e) this.put(x, y, c); return this; }
  cut(f) { const e = []; this.each((x, y, c) => { if (f(x, y, c)) e.push([x, y]); }); for (const [x, y] of e) this.put(x, y, null); return this; }
  add(o, dx = 0, dy = 0, opt) { o.each((x, y, c) => this.put(x + dx, y + dy, c, opt)); return this; }
  /** Khe đen dọc đường p, bề dày w. f 0..1: phần đã sáng; 'blink': chỉ con trỏ; null: tắt. */
  slit(p, f, w = 3) {
    const d = trace(p); const a = -Math.floor(w / 2);
    for (const [x, y] of d) for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) this.put(x + a + i, y + a + j, 'slot');
    if (f === null) return this;
    const inn = Math.max(1, w - 2), b = -Math.floor(inn / 2), n = Math.max(1, Math.round(d.length * f));
    d.slice(0, n).forEach(([x, y], k) => { for (let i = 0; i < inn; i++) for (let j = 0; j < inn; j++) this.put(x + b + i, y + b + j, k >= n - 2 ? 'glow' : 'dim'); });
    return this;
  }
}
export function trace(p) {
  const out = []; const q = p.map(Math.round);
  for (let i = 0; i + 3 < q.length; i += 2) { const [x0, y0, x1, y1] = q.slice(i, i + 4); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = i ? 1 : 0; k <= n; k++) out.push([Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n)]); }
  return out;
}
function smooth(p, n) {
  if (p.length < 3) return p; const out = [];
  for (let i = 0; i + 1 < p.length; i++) { const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1, 2].map((j) => { const [q, r, s, u] = [a[j], b[j], c[j], d[j]].map((v) => v ?? 1); return 0.5 * (2 * r + (s - q) * t + (2 * q - 5 * r + 4 * s - u) * t * t + (3 * r - q - 3 * s + u) * t * t * t); })); } }
  out.push(p[p.length - 1]); return out;
}
/** Gộp điểm ảnh thành rect, vẽ màu nhiều trước: rect của màu trước được phép trùm lên chỗ mà màu sau sẽ vẽ đè. */
function rects(px) {
  const n = new Map(); for (const c of px.m.values()) n.set(c, (n.get(c) ?? 0) + 1);
  const rank = new Map([...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([c], i) => [c, i])); const keys = [...px.m.keys()].sort((a, b) => a - b); const out = [];
  for (const [c, r] of rank) { const left = new Set(keys.filter((k) => px.m.get(k) === c)); const ok = (k) => (rank.get(px.m.get(k)) ?? -1) >= r;
    for (const k of keys) { if (!left.has(k)) continue; let best = null, w = 0, max = 99;
      for (let h = 0; h < 60 && max > 0; h++) { w = 0; while (w < max && ok(k + h * 2048 + w)) w++; if (!w) break; max = Math.min(max, w); let hit = 0, ww = 0; for (let i = 0; i < max; i++) { let any = 0; for (let j = 0; j <= h; j++) if (left.has(k + j * 2048 + i)) any++; hit += any; if (any) ww = i + 1; } if (!best || hit > best.hit) best = { hit, w: ww, h: h + 1 }; }
      for (let j = 0; j < best.h; j++) for (let i = 0; i < best.w; i++) left.delete(k + j * 2048 + i);
      out.push({ t: 'rect', c, x: (k % 2048) - 1024, y: Math.floor(k / 2048) - 512, w: best.w, h: best.h }); } }
  return out;
}

// ───── Tư thế ─────
const EASE = { lin: (u) => u, in: (u) => u * u, out: (u) => 1 - (1 - u) ** 2, io: (u) => u * u * (3 - 2 * u), hold: () => 0, snap: () => 1 };
/** Nội suy mốc: [[t, {tham số}, kiểu?]…]; kiểu áp cho đoạn ĐI TỚI mốc đó. Tham số vắng = giá trị gốc. */
export function pose(base, keys, t) {
  let i = keys.length - 1; while (i > 0 && keys[i][0] > t) i--;
  const a = { ...base, ...keys[i][1] }; const nx = keys[i + 1]; if (!nx || t <= keys[i][0]) return a;
  const b = { ...base, ...nx[1] }; const u = EASE[nx[2] ?? 'io']((t - keys[i][0]) / (nx[0] - keys[i][0])); const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const [p, q] = [a[k] ?? b[k], b[k] ?? a[k]]; out[k] = typeof p === 'number' && typeof q === 'number' ? p + (q - p) * u : u >= 1 ? q : p; }
  return out;
}
export const sin = (u) => Math.sin(u * Math.PI * 2);
export const q = (v, s = 1) => { const r = Math.round(v / s) * s; return Math.abs(r) < 1e-9 ? 0 : Number(r.toFixed(3)); };

/**
 * def: { key, note, hitbox, order: [id…] (dưới → trên), draw(d, p, t), base, anims: { state: { ticks, step, loop, keys | f(t, u), events } } }
 * d.at(id, x, y, fn, ...args): đặt hình fn(px, ...args) với gốc ở (x, y) so với điểm neo (giữa chân, y xuống).
 */
export function beast(def) {
  const variants = new Map(); const byId = new Map(); const anims = {}; let box0 = null; const used = new Set();
  const cache = new Map();
  const frame = (p, t) => { const list = []; def.draw({ at(id, x, y, fn, ...args) {
    if (!def.order.includes(id)) throw new Error(`${def.key}: ${id} not in order`);
    const name = `${id}|${fn.name}|${JSON.stringify(args)}`; let px = cache.get(name); if (!px) { px = new Px(); fn(px, ...args); cache.set(name, px); }
    x = Math.round(x); y = Math.round(y); let nm = name;
    if (!def.fly) { let low = -99; px.each((_, j) => { low = Math.max(low, j); }); if (low + y > 0) { nm = `${name}@${y}`; let c = cache.get(nm); if (!c) { c = new Px().add(px); c.cut((_, j) => j + y > 0); cache.set(nm, c); } px = c; } } // không thò xuống dưới sàn
    if (px.m.size) list.push({ id, x, y, name: nm, px });
  } }, p, t); return list; };
  const flat = (list) => { const o = new Px(); for (const id of def.order) for (const e of list) if (e.id === id) o.add(e.px, e.x, e.y); return o; };
  const all = { ...def.anims };
  if (!all.spawn) { // máy điền dần từ chân lên: bóng đặc dâng, hàng trên cùng là con trỏ
    const idle = all.idle; const body = flat(frame(at(def, idle, 0), 0)); let [y0, y1] = [99, -99]; body.each((_, y) => { y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const rise = (px, k) => { const top = Math.round(y1 + 1 - (y1 + 1 - y0) * k); body.each((x, y, c) => { if (y >= top) px.put(x, y, y <= top + 1 ? 'glow' : y <= top + 3 ? 'dim' : ['slot', 'glow', 'dim'].includes(c) ? 'slot' : 'st1'); }); };
    all.spawn = { ticks: 24, step: 4, raw: (t) => (t >= 20 ? frame(at(def, idle, 0), 0) : [{ id: 'spawn', x: 0, y: 0, name: `spawn|${t}`, px: (() => { const p = new Px(); rise(p, 0.18 + (t / 16) * 0.82); return p; })() }]) };
  }
  const order = [...def.order, 'spawn'];
  for (const [state, a] of Object.entries(all)) {
    if (!ASKED.has(`${def.key}/${state}`)) continue;
    const step = a.step ?? 4, n = Math.max(1, Math.ceil(a.ticks / step)); const keys = []; let prev = {}; let b = null;
    for (let i = 0; i < n; i++) {
      const t = !a.loop && n > 1 && i === n - 1 ? a.ticks : i * step; const list = a.raw ? a.raw(t) : frame(at(def, a, t), t); const now = {}; const parts = {};
      for (const e of list) {
        if (now[e.id]) throw new Error(`${def.key}/${state}: ${e.id} drawn twice`);
        let v = variants.get(e.name); if (!v) { const g = byId.get(e.id) ?? []; v = { id: `${e.id}.${g.length}`, shapes: rects(e.px) }; g.push(v); byId.set(e.id, g); variants.set(e.name, v); for (const s of v.shapes) used.add(s.c); }
        now[e.id] = { v: v.id, x: e.x, y: e.y };
        e.px.each((x, y) => { x += e.x; y += e.y; b ??= [x, y, x, y]; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); });
      }
      for (const id of new Set([...Object.keys(prev), ...Object.keys(now)])) { const [o, w] = [prev[id], now[id]];
        if (o && o.v !== w?.v) parts[o.v] = { show: false };
        if (w && o?.v !== w.v) parts[w.v] = { show: true };
        if (w && (o?.x !== w.x || o?.y !== w.y)) parts[id] = { x: w.x, y: w.y }; }
      prev = now; if (i === 0 || Object.keys(parts).length) keys.push({ t: i * step, ease: 'step', parts });
    }
    for (const e of a.events ?? []) { used.add(e.c); if (e.kind === 'slash') { b[0] = Math.min(b[0], e.x - 2); b[2] = Math.max(b[2], e.x + e.r + 1); b[1] = Math.min(b[1], e.y - e.r * (e.flat ?? 1)); b[3] = Math.max(b[3], e.y + 2); } else { b[0] = Math.min(b[0], e.x - 14); b[2] = Math.max(b[2], e.x + 14); } }
    const half = Math.max(-b[0], b[2] + 1) + 3, up = Math.ceil(-b[1]) + 3, down = Math.max(1, Math.ceil(b[3]) + 2); const w = Math.ceil(half) * 2;
    if (w * n > 4096) throw new Error(`${def.key}/${state}: strip ${w * n}px`);
    anims[state] = { ticks: a.ticks, ...(a.loop ? { loop: true } : {}), ...(/\.(startup|active|recovery)$/.test(state) ? { phase: state.split('.').pop() } : {}), step, size: [w, up + down], anchor: [w / 2, up], ...(a.events ? { events: a.events } : {}), keys };
    if (state === 'idle') box0 = anims[state];
  }
  const parts = []; order.forEach((id, z) => { const g = byId.get(id); if (!g) return; parts.push({ id, pivot: [0, 0], z, shapes: [] }); for (const v of g) parts.push({ id: v.id, parent: id, pivot: [0, 0], z, hidden: true, shapes: v.shapes }); });
  save({ v: 1, key: def.key, note: def.note, size: box0.size, anchor: box0.anchor, hitbox: def.hitbox, palette: Object.fromEntries(Object.entries(COLORS).filter(([k]) => used.has(k))), parts, anims });
}
const at = (def, a, t) => (a.f ? { ...def.base, ...a.f(t, t / a.ticks) } : pose(def.base, a.keys, t));
