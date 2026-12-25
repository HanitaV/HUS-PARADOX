// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
// Bộ soạn rig: dòng thời gian tư thế -> khóa rig (IK chân, con lắc trễ nhịp, bỏ khóa thừa)
import { writeFileSync } from 'node:fs';
import { resolve as pathOf } from 'node:path';
type Any = any;
/** Nơi ghi: gốc repo, hoặc GFX_OUT khi gfx:gen --check sinh thử ra thư mục tạm. */
export const ROOT = process.env['GFX_OUT'] ?? pathOf(import.meta.dirname, '../../..');
/** ASCII -> rect gộp. ox, oy: tọa độ góc trên trái. */
export function sprite(rows: string[], ox: number, oy: number, map: Record<string, string>): Any[] {
  const g = rows.map((r) => [...r]); const out: Any[] = [];
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) {
    const ch = g[y][x]; if (ch === '.' || ch === ' ') continue;
    if (!map[ch]) throw new Error('no colour for ' + ch);
    let w = 1; while (g[y][x + w] === ch) w++;
    let h = 1; while (g[y + h] && Array.from({ length: w }, (_, i) => g[y + h][x + i]).every((c) => c === ch)) h++;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[y + j][x + i] = '.';
    out.push({ t: 'rect', c: map[ch], x: ox + x, y: oy + y, w, h });
  }
  return out;
}
export const D = Math.PI / 180;
/** Tách phép xiên x' = x + k·y thành xoay(a)·tỉ lệ·xoay(b) để rig hiện có dựng được. */
export function shear(k: number): { a: number; b: number; sx: number; sy: number } {
  if (Math.abs(k) < 1e-6) return { a: 0, b: 0, sx: 1, sy: 1 };
  const [A, B, C, Dd] = [1, 0, k, 1]; // cột: (A,B),(C,D)
  const E = (A + Dd) / 2, F = (A - Dd) / 2, G = (B + C) / 2, H = (B - C) / 2;
  const Q = Math.hypot(E, H), R = Math.hypot(F, G);
  const a1 = Math.atan2(G, F), a2 = Math.atan2(H, E);
  return { a: ((a2 + a1) / 2) / D, b: ((a2 - a1) / 2) / D, sx: Q + R, sy: Q - R };
}
export interface Move { ticks: [number, number, number]; steps?: [number, number, number]; }
export type Pose = Record<string, Any>;
export interface Clip { name: string; total: number; loop?: boolean; phases?: [number, number, number]; step: number | [number, number, number]; keys: Pose[]; events?: Any[]; vel?: (t: number) => number }
const ease = (k: number, e?: string) => e === 'out' ? 1 - (1 - k) ** 2 : e === 'in' ? k * k : e === 'io' ? k * k * (3 - 2 * k) : e === 'hold' ? 0 : k;
export function resolve(base: Pose, keys: Pose[]): Pose[] {
  let cur = { ...base }; delete (cur as Any).e; const out: Pose[] = [];
  for (const k of keys) { const { e, ...r } = k; const from = r['reset'] ? { ...base } : cur; cur = { ...from, ...r }; delete cur['reset']; out.push({ ...cur, e }); }
  return out;
}
export function at(keys: Pose[], t: number, loop: number | null): Pose {
  let i = keys.length - 1; while (i > 0 && keys[i].t > t) i--;
  const a = keys[i]; let b = keys[i + 1]; let bt = b?.t;
  if (!b) { if (loop) { b = keys[0]; bt = loop + keys[0].t; } else return a; }
  const k = bt <= a.t ? 0 : Math.max(0, Math.min(1, (t - a.t) / (bt - a.t))); const q = ease(k, a.e);
  const o: Pose = { ...a };
  for (const n of Object.keys(a)) if (typeof a[n] === 'number' && typeof b[n] === 'number' && n !== 't') o[n] = a[n] + (b[n] - a[n]) * q;
    else if (Array.isArray(a[n]) && Array.isArray(b[n]) && typeof a[n][0] === 'number') o[n] = a[n].map((v: number, j: number) => v + (b[n][j] - v) * q);
  return o;
}
/** Con lắc trễ nhịp: góc theo gia tốc + gió. */
export function pend(n: number, loop: boolean, f: (t: number) => { x: number; y: number; w: number }, k = 0.03, c = 0.16, gx = 9, gy = 4): number[] {
  const out: number[] = []; let th = f(0).w, om = 0;
  const p = (t: number) => f(loop ? ((t % n) + n) % n : Math.max(0, Math.min(n, t)));
  for (let r = 0; r < (loop ? 4 : 1); r++) for (let t = 0; t <= n; t++) {
    const v1 = p(t).x - p(t - 1).x, v0 = p(t - 1).x - p(t - 2).x; const ay = (p(t).y - p(t - 1).y) - (p(t - 1).y - p(t - 2).y);
    om += k * (p(t).w - th) - c * om + gx * Math.max(-2, Math.min(2, v1 - v0)) * 0.5 + gy * v1 * 0.12 + ay * Math.sign(th || 1) * 0.6;
    th += om; out[t] = th;
  }
  return out;
}
export const r1 = (v: number) => { const x = Math.round(v * 10) / 10; return x === 0 ? 0 : x; };
/** IK hai khúc; trả góc (độ, kiểu rig) khúc 1, khúc 2 tương đối, và phần thiếu. */
export function ik(dx: number, dy: number, l1: number, l2: number, bend: number): [number, number, number] {
  const d0 = Math.hypot(dx, dy); const d = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, d0));
  const dir = Math.atan2(-dx, dy); const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const K = Math.PI - Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
  return [(dir - bend * A) / D, (bend * K) / D, d0 - d];
}
const REST: Any = { r: 0, x: 0, y: 0, sx: 1, sy: 1 };
/** poses[i] = {part:{ch:v}} tại mốc ts[i] -> keys tối giản. */
export function toKeys(ts: number[], frames: Record<string, Any>[], hidden: Set<string>, loop: number | null): Any[] {
  const n = ts.length; const keep: Record<string, Any>[] = ts.map(() => ({}));
  const parts = new Set(frames.flatMap((f) => Object.keys(f)));
  const put = (i: number, p: string, ch: string, v: Any) => { (keep[i][p] ??= {})[ch] = v; };
  for (const p of parts) for (const ch of ['r', 'x', 'y', 'sx', 'sy', 'show']) {
    const def = ch === 'show' ? !hidden.has(p) : REST[ch];
    const v = frames.map((f) => f[p]?.[ch] ?? def);
    if (v.every((q) => q === def)) continue;
    if (ch === 'show') { let cur = def; v.forEach((q, i) => { if (q !== cur) { put(i, p, ch, q); cur = q; } }); continue; }
    // đơn giản hóa tuyến tính
    const tol = ch === 'r' ? 0.35 : ch === 'x' || ch === 'y' ? 0.02 : 0.004;
    put(0, p, ch, v[0]); let i = 0;
    while (i < n - 1) { let j = n - 1; for (; j > i + 1; j--) { let ok = true; for (let m = i + 1; m < j && ok; m++) { const q = v[i] + (v[j] - v[i]) * (ts[m] - ts[i]) / (ts[j] - ts[i]); if (Math.abs(q - v[m]) > tol) ok = false; } if (ok) break; }
      if (!(j === n - 1 && v.slice(i).every((q) => q === v[i]) && !loop)) put(j, p, ch, v[j]); i = j; }
  }
  return ts.map((t, i) => ({ t, parts: keep[i] })).filter((k, i) => i === 0 || Object.keys(k.parts).length);
}
export function emit(file: string, rig: Any): void {
  const L: string[] = ['{']; const j = JSON.stringify;
  for (const k of ['v', 'key', 'note', 'size', 'anchor', 'hitbox', 'palette']) L.push(`  ${j(k)}: ${j(rig[k])},`);
  L.push('  "parts": ['); rig.parts.forEach((p: Any, i: number) => L.push(`    ${j(p)}${i < rig.parts.length - 1 ? ',' : ''}`)); L.push('  ],', '  "anims": {');
  const es = Object.entries(rig.anims) as [string, Any][];
  es.forEach(([n, a], i) => { const { keys, ...h } = a; L.push(`    ${j(n)}: ${j(h).slice(0, -1)},"keys":[`); keys.forEach((k: Any, m: number) => L.push(`      ${j(k)}${m < keys.length - 1 ? ',' : ''}`)); L.push(`    ]}${i < es.length - 1 ? ',' : ''}`); });
  L.push('  }', '}'); writeFileSync(file, L.join('\n') + '\n');
}
/** Dựng clip: build(pose, ctx) -> channels. */
export function clips(list: Clip[], base: Pose, hidden: Set<string>, build: (p: Pose, lag: Record<string, number>, name: string, t: number) => Any, lags: (at: (t: number) => Pose, n: number, loop: boolean) => Record<string, number[]>): Any {
  const anims: Any = {};
  for (const c of list) {
    const keys = resolve(base, c.keys); const loop = c.loop ? c.total : null; const f = (t: number) => at(keys, t, loop);
    const L = lags(f, c.total, !!c.loop); const lag = (t: number) => Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v[Math.min(c.total, Math.max(0, Math.round(t)))]]));
    const seg = (name: string, start: number, ticks: number, step: number, phase?: string) => {
      const n = Math.max(1, Math.ceil(ticks / step)); const ts: number[] = [], fr: Any[] = [];
      for (let i = 0; i < n; i++) { const real = start + i * step; ts.push(!c.loop && n > 1 && i === n - 1 ? ticks : i * step); fr.push(build(f(real), lag(real), name, real)); }
      const ev = (c.events ?? []).filter((e) => e.t < start + ticks && e.t + e.life > start && (!phase || true)).map((e) => ({ ...e, t: e.t - start }));
      anims[name] = { ticks, ...(phase ? { phase } : {}), ...(c.loop ? { loop: true } : {}), step, ...(ev.length ? { events: ev } : {}), keys: toKeys(ts, fr, hidden, loop) };
    };
    if (c.phases) { const st = Array.isArray(c.step) ? c.step : [c.step, c.step, c.step]; let s = 0; (['startup', 'active', 'recovery'] as const).forEach((ph, i) => { seg(`${c.name}.${ph}`, s, c.phases![i], st[i], ph); s += c.phases![i]; }); }
    else seg(c.name, 0, c.total, c.step as number);
  }
  return anims;
}
