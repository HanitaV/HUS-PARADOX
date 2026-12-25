// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/** Bộ khung chung cho ba đấu sĩ Nhà Khép: chân, tay, dải đòn nhiều đốt, dấu "hai mảnh khít", các dáng nền. Người nào ra người nấy nằm ở quyen.ts, lang.ts, huan.ts. */
import { readFileSync, writeFileSync } from 'node:fs';
import { ROOT, build, spr, rot, D2R, type Anim, type Pose, type Def } from '../an_quang/lib';
import { runner } from '../an_quang/an';
export { ROOT, spr, rot, runner };
export type { Anim, Pose };
export const R = (c: string, x: number, y: number, w: number, h: number) => ({ t: 'rect', c, x, y, w, h });
export const L = (c: string, p: number[], w: number) => ({ t: 'line', c, p, w });
export const P = (c: string, ...p: number[]) => ({ t: 'poly', c, p });
export const tones = (id: string) => ({ main: `c.${id}:0`, dark: `c.${id}:1`, light: `c.${id}:2`, mid: '#d583bd', skin: '#f3c79e', skinDark: '#c98d68', blush: '#e2937f', eye: '#1c1430', white: '#f4eef6', shade: '#b9aec4', arc: '#eec3df', dust: '#8e9bb3' });
/** Dấu "hai mảnh khít": ô 4×4 chia bằng đường bậc thang ba nấc, không hở điểm nào. */
export const seam = (x: number, y: number) => spr(['dddd', 'lddd', 'lldd', 'llld'], -x, -y, { d: 'dark', l: 'light' });
export const on = (...ids: string[]) => Object.fromEntries(ids.map((i) => [i, true]));
export const off = (...ids: string[]) => Object.fromEntries(ids.map((i) => [i, false]));
export const slash = (t: number, life: number, x: number, y: number, r: number, a0: number, a1: number, w = 4, flat?: number) => ({ t, life, kind: 'slash', c: 'arc', x, y, r, a0, a1, w, ...(flat ? { flat } : {}) });
export const dust = (t: number, life: number, x: number, n: number, dir: number) => ({ t, life, kind: 'dust', c: 'dust', x, y: 0, n, dir });
export const sh = (o: any, ...more: [number, any][]): [number, any][] => [[0, o], ...more];
export const face = (HP: [number, number], M: Record<string, string>) => (cells: [number, number, string, number?, number?][]) => cells.map(([x, y, c, w, h]) => R(M[c]!, x - HP[0], y - HP[1], w ?? 1, h ?? 1));

export const BASE: Pose = { hx: 0, hy: 0, T: 0, ty: 0, hd: 0, hdx: 0, hdy: 0, af: 90, ff: 80, ab: 100, fb: 90, fx: 3, fy: 0, fa: 0, bx: -3, by: 0, ba: 0, ru: 90, cv: 0, free: 0, flip: 1, hb: 0, hf: 0, ox: 0, oy: 0, or: 0, gx: 0, gy: -10, gr: 0, gw: 1, gh: 1 };

export interface Cfg {
  id: string; note: string; hitbox: [number, number]; pal: any; rest: Pose; hipY: number; leg: number; feet: [number, number]; neck: [number, number];
  sh: { f: [number, number]; b: [number, number]; u: number; l: number }; parts: any[]; chains: any[]; whip: string[]; whipLen: number; /** Nửa bề rộng dải: giữ mép dưới không cắm qua sàn. */ half: number; frames?: Record<string, [number, number, number, number]>;
  /** Vật cầm chính, gắn vào thân: khớp và điểm đặt tay (so với khớp vật). */
  held?: { id: string; at: [number, number]; b: [number, number]; f: [number, number] };
  extra?: (p: Pose) => any; anims: (k: Kit) => void;
}
export interface Kit { A: Record<string, Anim>; add: (n: string, a: Anim) => void; move: (n: string, s: any, a: any, r: any) => void; rest: Pose }
export const legParts = (o: { th: [string, string]; hi: string; shoe: [string, string]; sole: string; w: number; leg: number; pf: number; pb: number; cuff?: string }) => {
  const one = (s: 'F' | 'B', px: number, z: number) => { const c = o.th[s === 'F' ? 0 : 1], q = o.shoe[s === 'F' ? 0 : 1], w = o.w, l = o.leg; return [
    { id: 'thigh' + s, parent: 'hip', pivot: [px, 0], z, shapes: [R(c, -w / 2, -0.5, w, l + 1)] },
    { id: 'shin' + s, parent: 'thigh' + s, pivot: [0, l], z: z + 1, shapes: [R(c, -w / 2, -0.5, w, l + 0.5), ...(s === 'F' ? [R(o.hi, w / 2 - 1, -0.5, 1, l)] : []), ...(o.cuff ? [R(o.cuff, -w / 2 + 0.5, l - 2, w - 1, 2)] : [])] },
    { id: 'foot' + s, parent: 'shin' + s, pivot: [0, l], z: z + 2, shapes: [R(q, -2, -1, 4, 2), R(q, 1, 0, 3, 1), R(o.sole, -2, 1, 6, 1)] }]; };
  return [...one('B', o.pb, 10), ...one('F', o.pf, 20)];
};
/** Dải đòn: các đốt nối nhau, đốt đầu ở bàn tay trước. ru = hướng tuyệt đối đốt đầu, cv = độ cuốn mỗi đốt sau. */
export const whipParts = (n: number, len: number, z: number, seg: (i: number) => any[]) => Array.from({ length: n }, (_, i) => ({ id: 'w' + (i + 1), parent: i ? 'w' + i : 'foreF', pivot: [0, i ? len : 5], z, hidden: true, ...(i === n - 1 ? {} : {}), shapes: seg(i) }));
const r1 = (n: number) => Math.round(n * 10) / 10 + 0, r2 = (n: number) => Math.round(n * 100) / 100 || 0.01;
/** Hai đốt tay với tới (x, y); khuỷu luôn trĩu xuống. Trả góc tuyệt đối trong hệ của cha. */
function reach(x: number, y: number, u: number, l: number): [number, number] {
  const d = Math.max(Math.abs(u - l) + 0.1, Math.min(u + l - 0.01, Math.hypot(x, y))); const b = Math.atan2(y, x); const a = Math.acos((u * u + d * d - l * l) / (2 * u * d));
  const [p, q] = [b + a, b - a]; const th = Math.sin(p) >= Math.sin(q) ? p : q; const e = Math.atan2(Math.sin(b) * d - Math.sin(th) * u, Math.cos(b) * d - Math.cos(th) * u);
  return [th / D2R, e / D2R];
}
export function make(c: Cfg): void {
  const A: Record<string, Anim> = {}; const groups: string[][] = [];
  const add = (n: string, a: Anim) => { A[n] = a; groups.push([n]); };
  const move = (n: string, s: any, a: any, r: any) => {
    const mk = (ph: string, [ticks, ks, x]: any): Anim => ({ ticks, phase: ph, step: 2, wave: 0.6, ...(x ?? {}), keys: ks.map(([t, p, e]: any) => ({ t, p, e: e ?? 'out' })) });
    A[n + '.startup'] = mk('startup', s); A[n + '.active'] = mk('active', a); A[n + '.recovery'] = mk('recovery', r); groups.push([n + '.startup', n + '.active', n + '.recovery']);
  };
  const rest = { ...BASE, ...c.rest }; c.anims({ A, add, move, rest });
  const mix = (a: number, b: number, k: number) => { while (b - a > 180) b -= 360; while (b - a < -180) b += 360; return a + (b - a) * k; };
  const arm = (p: Pose, s: 'f' | 'b'): [number, number] => {
    const a = p['a' + s]!, f = p['f' + s]!, k = p['h' + s]!; if (!c.held || k <= 0) return [a, f];
    const q = rot(...c.held[s], p.or! - p.T!); const [u, l] = reach(c.held.at[0] + p.ox! + q[0] - c.sh[s][0], c.held.at[1] + p.oy! + q[1] - c.sh[s][1], c.sh.u, c.sh.l);
    return [mix(a, u + p.T!, k), mix(f, l + p.T!, k)];
  };
  const extra = (p: Pose) => {
    const o: any = { hip: { x: r1(p.hx!), y: r1(p.hy!), sx: p.flip! }, g: { x: r1(p.gx!), y: r1(p.gy!), r: r1(p.gr!), sx: r2(p.gw!), sy: r2(p.gh!) } };
    let ff = p.ff!; for (const s of ['f', 'b'] as const) { const [a, f] = arm(p, s), S = s.toUpperCase(); if (s === 'f') ff = f; o['arm' + S] = { r: r1(a - 90 - p.T!) }; o['fore' + S] = { r: r1(f - a) }; }
    const [af] = arm(p, 'f'); const s0 = rot(...c.sh.f, p.T!); let y = c.hipY + p.hy! + p.ty! + s0[1] + Math.sin(af * D2R) * c.sh.u + Math.sin(ff * D2R) * 5, prev = ff;
    c.whip.forEach((id, i) => { const want = p.ru! + i * p.cv!; const room = Math.max(-1, Math.min(1, ((p.free! > 0.5 ? 4 : 0) - c.half - y) / c.whipLen)); let a = want;
      if (Math.sin(a * D2R) > room) { const lim = Math.asin(room) / D2R, turn = Math.floor((a + 90) / 360) * 360; a = turn + (Math.cos(a * D2R) >= 0 ? lim : 180 - lim); }
      o[id] = { r: r1(a - prev) }; prev = a; y += Math.sin(a * D2R) * c.whipLen; });
    if (c.held) o[c.held.id] = { x: r1(p.ox!), y: r1(p.oy!), r: r1(p.or! - p.T!) };
    return { ...o, ...(c.extra ? c.extra(p) : {}) };
  };
  const def: Def = {
    rest, legs: { hipY: c.hipY, fx: c.feet[0], bx: c.feet[1], l1: c.leg, l2: c.leg, ank: -2, slide: 3 }, neck: c.neck, sh: c.sh, chains: c.chains, extra, anims: A, groups,
    file: { key: `actor/${c.id}`, note: c.note, size: [112, 72], anchor: [46, 60], hitbox: c.hitbox, palette: c.pal, parts: [{ id: 'hip', pivot: [0, c.hipY], z: 0, shapes: [] }, ...c.parts] },
    out: `${ROOT}/assets/gfx/rigs/actor/${c.id}.rig.json`,
  };
  build(def); tidy(def.out, c.frames ?? {});
}
/** Bỏ khóa của bộ phận không hiện trong dáng, bỏ sx/sy luôn bằng 1, ghi khung riêng. */
function tidy(out: string, frames: Record<string, [number, number, number, number]>): void {
  const rig = JSON.parse(readFileSync(out, 'utf8')); const hid = new Set(rig.parts.filter((p: any) => p.hidden).map((p: any) => p.id));
  const known = new Set(rig.parts.map((p: any) => p.id));
  for (const [n, a] of Object.entries(rig.anims) as any) {
    const seen = new Set<string>(); for (const k of a.keys) for (const [id, v] of Object.entries(k.parts) as any) if (v.show) seen.add(id);
    const flat = (id: string, ch: string) => a.keys.every((q: any) => (q.parts[id]?.[ch] ?? 1) === 1); const drop: [string, string][] = [];
    for (const id of known) for (const ch of ['sx', 'sy']) if (flat(id as string, ch)) drop.push([id as string, ch]);
    for (const k of a.keys) { for (const id of Object.keys(k.parts)) if (!known.has(id) || (hid.has(id) && !seen.has(id))) delete k.parts[id]; for (const [id, ch] of drop) delete k.parts[id]?.[ch]; for (const id of Object.keys(k.parts)) if (!Object.keys(k.parts[id]).length) delete k.parts[id]; }
    a.keys = a.keys.filter((k: any, i: number) => i === 0 || Object.keys(k.parts).length);
    const f = frames[n]; if (f) { a.size = [f[0], f[1]]; a.anchor = [f[2], f[3]]; }
  }
  const J = JSON.stringify; const { parts: ps, anims, palette, ...top } = rig;
  writeFileSync(out, [J(top).slice(0, -1) + ',', ' "palette": ' + J(palette) + ',', ' "parts": [', ps.map((p: any) => '  ' + J(p)).join(',\n'), ' ],', ' "anims": {', Object.entries(anims).map(([n, a]: any) => { const { keys, ...h } = a; return `  ${J(n)}: ${J(h).slice(0, -1)}, "keys": [\n${keys.map((k: any) => '   ' + J(k)).join(',\n')}\n  ]}`; }).join(',\n'), ' }', '}', ''].join('\n'));
}
/** Điểm trên thân ra tọa độ sân. */
export const onTorso = (hipY: number) => (p: Pose, x: number, y: number): [number, number] => { const q = rot(x, y, p.T!); return [p.hx! + q[0], hipY + p.hy! + p.ty! + q[1]]; };
/** Vạt váy, vạt áo bám nửa góc đùi. */
export const flap = (foot: number, hx: number, h: number, k: number) => r1((-Math.atan2(foot - hx, h) / D2R) * k);
/** Bảng kê đã có `yield` cho người này chưa: có thì sinh luôn state ấy. */
export const wantsYield = (id: string): boolean => readFileSync(`${ROOT.includes('gfx-gen-') ? process.cwd() : ROOT}/assets/gfx/inventory.json`, 'utf8').includes(`"actor/${id}/yield"`);
