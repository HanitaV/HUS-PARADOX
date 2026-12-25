// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
/** Nơi ghi: gốc repo, hoặc GFX_OUT khi gfx:gen --check sinh thử ra thư mục tạm. */
export const ROOT = process.env['GFX_OUT'] ?? resolve(import.meta.dirname, '../../../..');
export type Pose = Record<string, number>;
export type Prim = any;
/** Lưới chữ → các rect ghép; (px,py) = khớp trong lưới. */
export function spr(rows: string[], px: number, py: number, map: Record<string, string>): Prim[] {
  const used = rows.map((r) => [...r].map(() => false)); const out: Prim[] = [];
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) {
    const ch = r[x]!; if (ch === '.' || ch === ' ' || used[y]![x]) continue;
    if (!map[ch]) throw new Error('no colour ' + ch + ' in ' + r);
    let w = 1; while (r[x + w] === ch && !used[y]![x + w]) w++;
    let h = 1; for (;;) { const q = rows[y + h]; if (!q) break; let ok = true; for (let i = 0; i < w; i++) if (q[x + i] !== ch || used[y + h]![x + i]) ok = false; if (!ok) break; h++; }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used[y + j]![x + i] = true;
    out.push({ t: 'rect', c: map[ch], x: x - px, y: y - py, w, h });
  } });
  return out;
}
export const D2R = Math.PI / 180;
export interface Key { t: number; p: Pose; e?: string }
export interface Anim { ticks: number; step: number; loop?: boolean; phase?: string; vx?: number; vy?: number; keys: Key[]; events?: any[]; show?: [number, Record<string, boolean>][]; fn?: (t: number, p: Pose) => Pose; settle?: boolean; wave?: number; /** Chạy trước n tick để thứ trễ nhịp kịp bật ra ở khung trúng. */ kick?: number }
const EASE: Record<string, (k: number) => number> = { lin: (k) => k, out: (k) => 1 - (1 - k) ** 2, in: (k) => k * k, io: (k) => k * k * (3 - 2 * k), hold: () => 0 };
export function poseAt(a: Anim, t: number, rest: Pose): Pose {
  const ks = a.keys; let out: Pose;
  let i = ks.length - 1; while (i > 0 && ks[i]!.t > t) i--;
  const A = ks[i]!; let B = ks[i + 1]; let tb = B?.t ?? 0;
  if (!B && a.loop) { B = ks[0]!; tb = a.ticks; }
  if (!B || t <= A.t) out = { ...rest, ...A.p };
  else { const k = (EASE[A.e ?? 'io']!)(Math.min(1, (t - A.t) / (tb - A.t))); const p = { ...rest, ...A.p }, q = { ...rest, ...B.p }; out = {}; for (const n in q) out[n] = p[n]! + (q[n]! - p[n]!) * k; }
  return a.fn ? a.fn(t, out) : out;
}
export interface Chain { ids: string[]; at: (p: Pose) => [number, number]; rate: number[]; hang: number; drag: number; wave: number; period: number; lo: number; hi: number; parentAngle: (p: Pose) => number; /** Dài mỗi đốt: có thì đốt không chui xuống sàn. */ len?: number; stiff?: (p: Pose) => number | null }
export interface Def {
  rest: Pose; legs: { hipY: number; fx: number; bx: number; l1: number; l2: number; ank: number; slide?: number };
  neck: [number, number]; chains: Chain[]; anims: Record<string, Anim>; groups: string[][];
  extra?: (p: Pose, w: { hipX: number; hipY: number; T: number; hand: [number, number] }) => Record<string, any>;
  sh: { f: [number, number]; b: [number, number]; u: number; l: number };
  file: any; out: string;
}
const r1 = (n: number) => Math.round(n * 10) / 10 + 0;
export const rot = (x: number, y: number, deg: number): [number, number] => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [x * c - y * s, x * s + y * c]; };
function leg(hx: number, hy: number, tx: number, ty: number, l1: number, l2: number): [number, number, number] {
  const dx = tx - hx, dy = ty - hy; const d = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.001, Math.hypot(dx, dy)));
  const over = Math.hypot(dx, dy) - (l1 + l2); const base = Math.atan2(dy, dx); const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const th = base - a; const kx = Math.cos(th) * l1, ky = Math.sin(th) * l1; const e = Math.atan2(Math.sin(base) * d - ky, Math.cos(base) * d - kx);
  return [th / D2R - 90, e / D2R - 90, over];
}
const near = (a: number, ref: number) => { while (a - ref > 180) a -= 360; while (a - ref < -180) a += 360; return a; };
export function build(d: Def): void {
  const anims: Record<string, any> = {};
  const warn: string[] = [];
  for (const g of d.groups) {
    // mô phỏng thứ trễ nhịp suốt cả chuỗi pha
    const st = d.chains.map((c) => c.ids.map(() => c.hang)); const first = d.anims[g[0]!]!;
    let prev = d.chains.map((c) => c.at(poseAt(first, 0, d.rest))); let clock = 0;
    const tick = (a: Anim, t: number, p: Pose) => {
      d.chains.forEach((c, ci) => {
        const q = c.at(p); const vx = Math.max(-7, Math.min(7, q[0] - prev[ci]![0])) + (a.vx ?? 0), vy = Math.max(-7, Math.min(7, q[1] - prev[ci]![1])) + (a.vy ?? 0); prev[ci] = q;
        const dirx = -vx * c.drag - Math.sin(c.hang * D2R), diry = Math.cos(c.hang * D2R) - vy * c.drag;
        const want = Math.atan2(diry, dirx) / D2R - 90; const sp = Math.min(1, Math.hypot(vx, vy) / 2.5);
        let floor = q[1]; c.ids.forEach((_, i) => { const w = want + Math.sin((clock / c.period) * Math.PI * 2 - i * 1.5) * c.wave * (0.55 + 0.6 * sp) * (a.wave ?? 1) + (i ? (i % 2 ? 1 : -1) * c.wave * 0.6 : 0); let v = st[ci]![i]!; v += (near(w, v) - v) * c.rate[i]!; const pa = c.parentAngle(p); st[ci]![i] = i || c.lo === -999 ? v : Math.max(c.lo + pa, Math.min(c.hi + pa, v));
          const fix = c.stiff?.(p); if (fix != null) st[ci]![i] = fix;
          if (c.len) { let r = st[ci]![i]!; const room = Math.max(-1, Math.min(1, (-1.5 - floor) / c.len)); if (Math.cos(r * D2R) > room) { const lim = Math.acos(room) / D2R; r = r < 0 ? -lim : lim; st[ci]![i] = r; } floor += Math.cos(r * D2R) * c.len; } });
      }); clock++;
    };
    for (const name of g) {
      const a = d.anims[name]!; const frames = Math.max(1, Math.ceil(a.ticks / a.step));
      const tof = (i: number) => (!a.loop && frames > 1 && i === frames - 1 ? a.ticks : i * a.step);
      if (a.loop) { const per = a.ticks; for (let k = 0; k < Math.max(3, Math.ceil(120 / per)); k++) for (let t = 0; t < per; t++) tick(a, t, poseAt(a, t, d.rest)); }
      else if (name === g[0] && !/jump|fall|hitstun/.test(name)) for (let t = 0; t < 60; t++) tick({ ...a, vx: 0, vy: 0 }, 0, poseAt(a, 0, d.rest));
      for (let k = 0; k < (a.kick ?? 0); k++) tick({ ...a, vx: 4 }, 0, poseAt(a, 0, d.rest));
      if (a.loop) clock = 0;
      const samples: { t: number; ch: Record<string, Record<string, number>> }[] = [];
      let next = 0; const N = a.loop ? a.ticks : a.ticks + 1;
      for (let t = 0; t < N; t++) {
        const p = poseAt(a, t, d.rest); if (t || a.loop) tick(a, t, p);
        while (next < frames && tof(next) === t) { samples.push({ t, ch: solveFrame(d, p, st, warn, name, t) }); next++; }
      }
      // gọn khóa: bỏ kênh trùng nội suy tuyến tính
      const keys = samples.map((s) => ({ t: s.t, parts: {} as any }));
      const ids = Object.keys(samples[0]!.ch);
      for (const id of ids) for (const ch of Object.keys(samples[0]!.ch[id]!)) {
        const v = samples.map((s) => s.ch[id]![ch]!); const tol = ch === 'sy' ? 0.004 : ch === 'r' ? (/thigh|shin/.test(id) ? 0.35 : 0.6) : 0.04;
        const zero = ch === 'sy' ? 1 : 0; if (v.every((n) => Math.abs(n - zero) < 1e-6)) continue;
        const keep = new Set([0, v.length - 1]);
        const cutAt = (lo: number, hi: number) => { let m = 0, mi = -1; for (let i = lo + 1; i < hi; i++) { const e = Math.abs(v[lo]! + ((v[hi]! - v[lo]!) * (samples[i]!.t - samples[lo]!.t)) / (samples[hi]!.t - samples[lo]!.t) - v[i]!); if (e > m) { m = e; mi = i; } } if (m > tol) { keep.add(mi); cutAt(lo, mi); cutAt(mi, hi); } };
        cutAt(0, v.length - 1); if (v.every((n) => Math.abs(n - v[0]!) < 1e-6) && v.length > 1) keep.delete(v.length - 1);
        for (const i of keep) (keys[i]!.parts[id] ??= {})[ch] = v[i];
      }
      for (const [t, s] of a.show ?? []) { let k = keys.find((q) => q.t === t); if (!k) { k = { t, parts: {} }; keys.push(k); keys.sort((x, y) => x.t - y.t); } for (const [id, on] of Object.entries(s)) (k.parts[id] ??= {}).show = on; }
      anims[name] = { ticks: a.ticks, ...(a.phase ? { phase: a.phase } : {}), ...(a.loop ? { loop: true } : {}), step: a.step, ...(a.events ? { events: a.events } : {}), keys: keys.filter((k, i) => i === 0 || Object.keys(k.parts).length) };
    }
  }
  const f = d.file; const J = JSON.stringify;
  const L = ['{', ` "v": 1, "key": ${J(f.key)},`, ` "note": ${J(f.note)},`, ` "size": ${J(f.size)}, "anchor": ${J(f.anchor)}, "hitbox": ${J(f.hitbox)},`, ' "palette": {', Object.entries(f.palette).map(([k, v]) => `  ${J(k)}: ${J(v)}`).join(',\n'), ' },', ' "parts": [', f.parts.map((p: any) => '  ' + J(p)).join(',\n'), ' ],', ' "anims": {',
    Object.entries(anims).map(([n, a]: any) => { const { keys, ...h } = a; return `  ${J(n)}: ${J(h).slice(0, -1)}, "keys": [\n${keys.map((k: any) => '   ' + J(k)).join(',\n')}\n  ]}`; }).join(',\n'), ' }', '}', ''];
  writeFileSync(d.out, L.join('\n')); console.log(d.out, L.join('\n').length, 'bytes', Object.keys(anims).length, 'states'); [...new Set(warn)].slice(0, 30).forEach((w) => console.log('  ' + w));
}
function solveFrame(d: Def, p: Pose, st: number[][], warn: string[], name: string, t: number): Record<string, Record<string, number>> {
  const o: Record<string, Record<string, number>> = {}; const L = d.legs; const hx = p.hx!, hy = L.hipY + p.hy!;
  o.hip = { x: r1(p.hx!), y: r1(p.hy!) }; o.torso = { r: r1(p.T!), y: r1(p.ty ?? 0) };
  o.head = { r: r1(p.hd! - p.T!), x: r1(p.hdx!), y: r1(p.hdy!) };
  for (const s of ['F', 'B']) { const k = s.toLowerCase(); const px = s === 'F' ? L.fx : L.bx; const free = p['free']! > 0.5;
    // khớp háng trượt trong váy/hông tối đa vài px để bàn chân tới đúng chỗ
    let sx = 0; const reach = L.l1 + L.l2 - 0.05, dy = L.ank - p[k + 'y']! - hy, dx = p[k + 'x']! - hx - px; const maxx = Math.sqrt(Math.max(0, reach * reach - dy * dy));
    if (p.free! < 0.5 && Math.abs(dx) > maxx) sx = Math.sign(dx) * Math.min(L.slide ?? 3, Math.abs(dx) - maxx);
    const [th, sh, over] = leg(hx + px + sx, hy, p[k + 'x']!, L.ank - p[k + 'y']!, L.l1, L.l2);
    if (over > 0.7 && !free) warn.push(`${name}@${t} foot${s} short ${over.toFixed(1)}`);
    o['thigh' + s] = { r: r1(th), x: r1(sx) }; o['shin' + s] = { r: r1(near(sh - th, 0)) }; o['foot' + s] = { r: r1(near(p[k + 'a']! - sh, 0)) }; }
  let hand: [number, number] = [0, 0];
  for (const s of ['F', 'B']) { const k = s.toLowerCase(); const u = p['a' + k]! - 90, f = p['f' + k]! - 90; o['arm' + s] = { r: r1(u - p.T!) }; o['fore' + s] = { r: r1(f - u) };
    if (s === 'F') { const S = rot(d.sh.f[0], d.sh.f[1], p.T!); const A = rot(0, d.sh.u, u), B = rot(0, d.sh.l, f); hand = [hx + S[0] + A[0] + B[0], hy + (p.ty ?? 0) + S[1] + A[1] + B[1]]; } }
  d.chains.forEach((c, ci) => { let par = c.parentAngle(p); c.ids.forEach((id, i) => { o[id] = { r: r1(st[ci]![i]! - par) }; par = st[ci]![i]!; }); });
  if (d.extra) for (const [id, v] of Object.entries(d.extra(p, { hipX: hx, hipY: hy, T: p.T!, hand }))) o[id] = { ...(o[id] ?? {}), ...v };
  return o;
}
