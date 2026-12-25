// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/**
 * Bộ khung chung của năm đại diện khoa (minh, vy, duong, lam, phong). Hình của từng người nằm ở tệp riêng.
 * Luật giữ nét, theo bản An đã duyệt: đầu và thân KHÔNG xoay; nghiêng người = trượt ba khúc thân từng px nguyên; chỉ ngã (lie) mới xoay.
 * Cây tay trước có bản sao đuôi "O" nằm sau đầu; make() tự đổi sang bản sao ở khung nào vũ khí đi qua mặt.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, build, spr, rot, poseAt, D2R, type Anim, type Pose, type Def } from '../an_quang/lib';
import { runner } from '../an_quang/an';
import { rigFrame, tickOfFrame } from '../../../../src/gfx/rig';
export { rot, D2R };
export type { Pose };
export const R = (c: string, x: number, y: number, w: number, h: number) => ({ t: 'rect', c, x, y, w, h });
export const P = (c: string, ...p: number[]) => ({ t: 'poly', c, p });
export const L = (c: string, w: number, ...p: number[]) => ({ t: 'line', c, p, w });
/** Lưới chữ trong hệ đầu của An: ô (5,12) là khớp cổ; (x0,y0) = ô góc trên trái của lưới. */
export const H = (map: Record<string, string>, x0: number, y0: number, rows: string[]) => spr(rows, 5 - x0, 12 - y0, map);
/** Lưới chữ trong hệ hông: hàng đầu ở y0, cột đầu ở x0. */
export const B = (map: Record<string, string>, x0: number, y0: number, rows: string[]) => spr(rows, -x0, -y0, map);
export const slash = (t: number, life: number, x: number, y: number, r: number, a0: number, a1: number, w = 4, flat?: number) => ({ t, life, kind: 'slash', c: 'arc', x, y, r, a0, a1, w, ...(flat ? { flat } : {}) });
export const dust = (t: number, life: number, x: number, n: number, dir: number) => ({ t, life, kind: 'dust', c: 'dust', x, y: 0, n, dir });

// ── mặt: cùng khuôn với An ──
export const FACE = (chin = true) => [R('skin', -3, -10, 9, 7), R('skin', -2, -3, 7, chin ? 2 : 1), R('skinDark', -2, -2, 2, 1), R('skin', 6, -6, 1, 2), R('blush', -1, -5, 2, 1), R('blush', 5, -5, 1, 1)];
export const eyes = (o: { brow?: string; hurt?: boolean } = {}) => {
  const c = (n: string, x: number, y: number, w = 1, h = 1) => R(n, x - 5, y - 12, w, h);
  return [
    { id: 'eyes', parent: 'head', pivot: [0, 0], z: 31, shapes: [c('white', 5, 5), c('eyeLight', 6, 5), c('eye', 6, 6), c('eyeLight', 9, 5), c('eye', 9, 6)] },
    { id: 'eyesShut', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: [c('eye', 5, 6, 2, 1), c('eye', 8, 6, 2, 1)] },
    { id: 'eyesFierce', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: [c('white', 5, 5), c('eye', 6, 5, 1, 2), c('eye', 9, 5, 1, 2), c('eyeLight', 8, 9)] },
    { id: 'eyesHurt', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: [c('eye', 5, 6), c('eye', 6, 5), c('eye', 8, 5), c('eye', 9, 6), c('eyeLight', 7, 9, 2, 1)] },
    { id: 'eyesHappy', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: [c('eye', 5, 6), c('eye', 6, 5), c('eye', 7, 6), c('eye', 9, 5), c('eye', 10, 6), c('blush', 8, 8), c('eyeLight', 7, 9, 2, 1)] },
  ];
};
const ALL = ['eyes', 'eyesShut', 'eyesFierce', 'eyesHurt', 'eyesHappy'];
export const face = (n: string, more: any = {}) => ({ ...Object.fromEntries(ALL.map((e) => [e, e === n])), ...more });
const OK = 'eyes', SHUT = 'eyesShut', FIERCE = 'eyesFierce', HURT = 'eyesHurt';
export const blinkShow = (ticks: number, more: any = {}): any[] => [[0, face(OK, more)], [Math.floor(ticks * 0.42 / 8) * 8, face(SHUT)], [Math.floor(ticks * 0.42 / 8) * 8 + 8, face(OK)]];

export const legParts = (o: { th: [string, string]; sh: [string, string]; hi?: string; shoe: [string, string]; toe?: string; sole: string; w: number; l: number; pf: number; pb: number }) => (['B', 'F'] as const).flatMap((s) => { const i = s === 'F' ? 0 : 1, z = s === 'F' ? 20 : 10, w = o.w, x = w === 2 ? -1 : -1.5; return [
  { id: 'thigh' + s, parent: 'hip', pivot: [i ? o.pb : o.pf, 0], z, shapes: [R(o.th[i], x, -0.5, w, o.l + 0.9)] },
  { id: 'shin' + s, parent: 'thigh' + s, pivot: [0, o.l], z: z + 1, shapes: [R(o.sh[i], x, -0.6, w, o.l + 0.8), ...(o.hi && !i ? [R(o.hi, x + w - 1, -0.6, 1, o.l)] : [])] },
  { id: 'foot' + s, parent: 'shin' + s, pivot: [0, o.l], z: z + 2, shapes: [R(o.shoe[i], -2, 0, 4, 1), ...(i || !o.toe ? [] : [R(o.toe, 1, 0, 1, 1)]), R(o.sole, -2, 1, 5, 1)] }]; });

export interface Cfg {
  id: string; note: string; hitbox: [number, number]; pal: any; hipY: number; neckY: number; leg: number; feet: [number, number]; sh: { f: [number, number]; b: [number, number]; u: number; l: number };
  /** Lưới thân, cắt ba khúc trượt; hàng cuối ở y = torsoEnd. */
  body: any[][]; low: any[]; parts: any[]; arm: any[]; chains?: any[]; rest: Pose; v: number;
  /** Vật cứng tay trước / tay sau: dài về phía mũi và phía cán. */
  tool?: { id: string; len: number; back?: number }; toolB?: { id: string; len: number };
  whip?: { ids: string[]; len: number };
  extra?: (p: Pose) => any; anims: (k: any) => void; slide?: string[]; headBox?: [number, number, number, number]; lean?: number;
}
const r1 = (n: number) => Math.round(n * 10) / 10 + 0;
export const BASE: Pose = { hx: 0, hy: 0, T: 0, ty: 0, hd: 0, hdx: 0, hdy: 0, af: 80, ff: 76, ab: 95, fb: 95, fx: 3, fy: 0, fa: 0, bx: -3, by: 0, ba: 0, ru: 66, rb: 110, cv: 0, wy: 0, free: 0, lie: 0, tx: 0, front: 0, bare: 0 };

export function make(c: Cfg): void {
  const A: Record<string, Anim> = {}; const groups: string[][] = []; const rest = { ...BASE, ...c.rest };
  const add = (n: string, a: any) => { A[n] = a; groups.push([n]); };
  /** Ba pha nối nhau; vis = vật bật tắt suốt đòn (mỗi pha thêm được qua x.vis). */
  const move = (n: string, s: any, a: any, r: any, vis: any = {}) => {
    const mk = (ph: string, [ticks, ks, x]: any): Anim => ({ ticks, phase: ph, step: ticks > 30 ? 4 : 2, wave: 0.6, ...(x ?? {}), show: (x?.show ?? (ph === 'recovery' && ticks > 7 ? [[0, face(FIERCE, { ...vis, ...(x?.vis ?? {}) })], [Math.floor(ticks / 2), face(OK)]] : [[0, face(x?.face ?? FIERCE, { ...vis, ...(x?.vis ?? {}) })]])), keys: ks.map(([t, p, e]: any) => ({ t, p, e: e ?? 'out' })) });
    A[n + '.startup'] = mk('startup', s); A[n + '.active'] = mk('active', [a[0], a[1], { step: a[0] > 30 ? 4 : a[0] > 8 ? 2 : 1, ...(a[2] ?? {}) }]); A[n + '.recovery'] = mk('recovery', r); groups.push([n + '.startup', n + '.active', n + '.recovery']);
  };
  c.anims({ A, add, move, rest });

  const upper = (p: Pose, x: number, y: number): [number, number] => { const q = rot(x, y, p.T!); return [p.hx! + p.tx! + q[0], c.hipY + p.hy! + p.ty! + q[1]]; };
  const handOf = (p: Pose, s: 'f' | 'b'): [number, number] => { const S = upper(p, ...c.sh[s]); const a = rot(0, c.sh.u, p['a' + s]! - 90), b = rot(0, c.sh.l, p['f' + s]! - 90); return [S[0] + a[0] + b[0], S[1] + a[1] + b[1]]; };
  const stylise = (p: Pose): Pose => {
    const q = { ...p }; for (const k of ['hx', 'hy', 'hdx', 'hdy', 'ty']) q[k] = Math.round(p[k]!);
    if (p.free! < 0.5) q.hy = Math.max(0, q.hy!); const foot = (a: number) => (Math.abs(a) < 40 ? 0 : 90 * Math.sign(a)); q.fa = foot(p.fa!); q.ba = foot(p.ba!); q.tx = 0;
    if (p.lie && Math.abs(p.T!) > 35) return q;
    q.lie = 0; q.tx = Math.max(-5, Math.min(6, Math.round(11 * Math.sin(p.T! * D2R)))); q.ty += Math.round(8 * (1 - Math.cos(p.T! * D2R))); q.T = 0;
    q.hdx += Math.max(-2, Math.min(1, Math.round(p.hd! / 9))); q.hdy += p.hd! > 9 ? 1 : 0; q.hd = 0; return q;
  };
  for (const a of Object.values(A)) { const fn = a.fn; a.fn = (t, p) => stylise(fn ? fn(t, p) : p); }

  /** Không cho mũi hay cán cắm qua sàn. */
  const floor = (hy: number, ru: number, len: number, back: number, wy: number, free = 0): [number, number] => {
    const s = Math.sin(ru * D2R), G = free > 0.5 ? 9 : -0.6; let y = wy; const down = s > 0 ? len : back, k = Math.abs(s);
    const low = hy + y * s + down * k; if (low <= G) return [ru, y];
    if (k > 0.9) return [ru, y - Math.min(len + back, (low - G) / k) * Math.sign(s)];
    const lim = Math.asin(Math.max(0, Math.min(1, (G - hy) / down))) / D2R; const m = s > 0 ? lim : -lim; return [Math.cos(ru * D2R) >= 0 ? m : 180 - m, y];
  };
  const tree = c.arm.map((p: any) => p.id); const O = (id: string) => (tree.includes(id) ? id + 'O' : id);
  const arm2 = c.arm.map((p: any) => ({ ...p, id: p.id + 'O', parent: O(p.parent), z: p.id === 'armF' || p.id === 'foreF' ? 29 : p.zO ?? 28, hidden: p.id === 'armF' ? true : p.hidden }));
  const clean = ({ zO, ...p }: any) => p;
  const whipAng = (p: Pose) => { let y = handOf(p, 'f')[1]; return (c.whip?.ids ?? []).map((_, i) => { let a = p.ru! + i * p.cv!; const room = Math.max(-1, Math.min(1, (-1.5 - y) / c.whip!.len)); if (Math.sin(a * D2R) > room) { const lim = Math.asin(room) / D2R, turn = Math.floor((a + 90) / 360) * 360; a = turn + (Math.cos(a * D2R) >= 0 ? lim : 180 - lim); } y += Math.sin(a * D2R) * c.whip!.len; return a; }); };
  /** Vật cầm trượt dọc chính nó y px. */
  const along = (r: number, y: number) => { const q = rot(0, y, r); return { r: r1(r), x: r1(q[0]), y: r1(q[1]) }; };
  const extra = (p: Pose) => {
    const k = (f: number) => ({ r: p.T!, x: Math.round(p.tx! * f), y: Math.round(p.ty! * f) }); const o: any = { torso: { r: p.T!, x: p.tx!, y: p.ty! }, belly: k(0.66), waist: k(0.33), low: { r: p.lie ? p.T! : 0 } };
    o.armF = { r: r1(p.af! - 90 - p.T!) }; o.foreF = { r: r1(p.ff! - p.af!) };
    if (c.tool) { const [ru, y] = floor(handOf(p, 'f')[1], p.ru!, c.tool.len, c.tool.back ?? 0, p.wy!, p.lie ? 0 : p.free!); o[c.tool.id] = along(ru - p.ff!, y); }
    if (c.toolB) { const [ru, y] = floor(handOf(p, 'b')[1], p.rb!, c.toolB.len, 0, 0, p.lie ? 0 : p.free!); o[c.toolB.id] = along(ru - p.fb!, y); }
    if (c.whip) { let prev = p.ff!; whipAng(p).forEach((a, i) => { o[c.whip!.ids[i]!] = { r: r1(a - prev) }; prev = a; }); }
    Object.assign(o, c.extra?.(p) ?? {}); for (const id of tree) if (o[id]) o[id + 'O'] = { ...o[id] }; return o;
  };

  const hb = c.headBox ?? [-8, -13, 7, -2];
  const over = (p: Pose): boolean => {
    if (p.lie || p.front! > 0.5) return false; const [x, y] = handOf(p, 'f'); const pts: [number, number][] = [[x, y]];
    if (c.tool && !p.bare) { const [ru, wy] = floor(y, p.ru!, c.tool.len, c.tool.back ?? 0, p.wy!, p.free!); for (let d = -(c.tool.back ?? 0); d <= c.tool.len; d += 2) pts.push([x + Math.cos(ru * D2R) * (d + wy), y + Math.sin(ru * D2R) * (d + wy)]); }
    if (c.whip && !p.bare) { let q: [number, number] = [x, y]; for (const a of whipAng(p)) { q = [q[0] + Math.cos(a * D2R) * c.whip.len, q[1] + Math.sin(a * D2R) * c.whip.len]; pts.push(q); } }
    const n = upper(p, 0, c.neckY - c.hipY); const hx = n[0] + p.hdx!, hy = n[1] + p.hdy!; return pts.some(([a, b]) => a > hx + hb[0] && a < hx + hb[2] && b > hy + hb[1] && b < hy + hb[3]);
  };
  for (const a of Object.values(A)) {
    a.show = (a.show ?? []).map(([t, s]) => [t, Object.fromEntries(Object.entries(s).flatMap(([id, v]) => (tree.includes(id) ? [[id, v], [id + 'O', v]] : [[id, v]])))]);
    const n = Math.max(1, Math.ceil(a.ticks / a.step)); let was = false;
    for (let i = 0; i < n; i++) { const t = !a.loop && n > 1 && i === n - 1 ? a.ticks : i * a.step; const now = over(poseAt(a, t, rest)); if (now === was) continue; was = now; const e = a.show.find(([q]) => q === t); const v = { armF: !now, armFO: now }; if (e) Object.assign(e[1], v); else a.show.push([t, v]); }
    a.show.sort((x, y) => x[0] - y[0]);
  }
  const chains = (c.chains ?? []).flatMap((h: any) => { const q = { hang: 0, wave: 1.5, period: 64, parentAngle: (p: Pose) => p.T!, ...h, at: typeof h.at === 'function' ? h.at : (p: Pose) => upper(p, h.at[0], h.at[1]) }; return h.ids.some((i: string) => tree.includes(i)) ? [q, { ...q, ids: h.ids.map(O) }] : [q]; });
  const body = (id: string, z: number, i: number) => ({ id, parent: 'hip', pivot: [0, 0], z, shapes: c.body[i] });
  const def: Def = {
    rest, legs: { hipY: c.hipY, fx: c.feet[0], bx: c.feet[1], l1: c.leg, l2: c.leg, ank: -2 }, neck: [0, c.neckY - c.hipY], sh: c.sh, chains, extra, anims: A, groups,
    file: { key: `actor/${c.id}`, note: c.note + ' Đuôi O = bản sao tay trước nằm sau đầu. Sinh từ tools/gfx/actors/khoa.', size: [112, 72], anchor: [50, 62], hitbox: c.hitbox, palette: c.pal, parts: [{ id: 'hip', pivot: [0, c.hipY], z: 0, shapes: [] }, { id: 'low', parent: 'hip', pivot: [0, 0], z: 24, shapes: c.low }, body('waist', 25, 2), body('belly', 26, 1), body('torso', 27, 0), ...c.parts, ...c.arm.map(clean), ...arm2.map(clean)] },
    out: `${ROOT}/assets/gfx/rigs/actor/${c.id}.rig.json`,
  };
  build(def); finish(def.out, c.slide ?? []);
}
/** Tóc, mầm, vạt trễ nhịp bằng trượt px nguyên; bỏ khóa thừa; khung vẽ vừa hình. */
function finish(out: string, slide: string[]): void {
  const rig = JSON.parse(readFileSync(out, 'utf8')); const pal = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../../../content/art/palette.json'), 'utf8')); const known = new Map(rig.parts.map((p: any) => [p.id, p]));
  const hiddenRoot = (id: string, on: Set<string>): boolean => { for (let p: any = known.get(id); p; p = known.get(p.parent)) if (p.hidden && !on.has(p.id)) return true; return false; };
  for (const a of Object.values(rig.anims) as any[]) {
    const on = new Set<string>(); for (const k of a.keys) for (const [id, v] of Object.entries(k.parts) as any) if (v.show) on.add(id);
    for (const k of a.keys) { for (const id of Object.keys(k.parts)) { const v = k.parts[id]; if (!known.has(id) || (hiddenRoot(id, on) && v.show === undefined)) { delete k.parts[id]; continue; } if (slide.includes(id) && v.r !== undefined) { v.x = Math.round(-v.r * 12) / 100 + 0; delete v.r; } if (v.show === false && (known.get(id) as any).hidden && !on.has(id)) delete v.show; if (!Object.keys(v).length) delete k.parts[id]; } }
    a.keys = a.keys.filter((k: any, i: number) => i === 0 || Object.keys(k.parts).length);
  }
  const big = { size: [560, 300], anchor: [280, 220] }; const boxes: Record<string, number[]> = {};
  for (const [n, a] of Object.entries(rig.anims) as any) { const b = [0, 0, 0, 0]; const f = Math.max(1, Math.ceil(a.ticks / a.step)); for (let i = 0; i < f; i++) { const m = rigFrame({ ...rig, anims: { [n]: { ...a, ...big } } }, n, tickOfFrame(a, i), pal); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.data[(y * m.w + x) * 4 + 3]) { b[0] = Math.max(b[0]!, 280 - x); b[1] = Math.max(b[1]!, x - 279); b[2] = Math.max(b[2]!, 220 - y); b[3] = Math.max(b[3]!, y - 219); } } boxes[n] = b.map((v) => v + 2); }
  for (const [n, b] of Object.entries(boxes)) { const [l, r, u, d] = b as [number, number, number, number]; const a = rig.anims[n]; if (l > 50 || r > 62 || u > 62 || d > 10) { const w = Math.max(l, 50) + Math.max(r, 62), h = Math.max(u, 62) + Math.max(d, 10); a.size = [w + (w % 2), h + (h % 2)]; a.anchor = [Math.max(l, 50), Math.max(u, 62)]; } }
  const J = JSON.stringify; const { parts: ps, anims, palette, ...top } = rig;
  writeFileSync(out, [J(top).slice(0, -1) + ',', ' "palette": ' + J(palette) + ',', ' "parts": [', ps.map((p: any) => '  ' + J(p)).join(',\n'), ' ],', ' "anims": {', Object.entries(anims).map(([n, a]: any) => { const { keys, ...h } = a; return `  ${J(n)}: ${J(h).slice(0, -1)}, "keys": [\n${keys.map((k: any) => '   ' + J(k)).join(',\n')}\n  ]}`; }).join(',\n'), ' }', '}', ''].join('\n'));
}

/**
 * Các dáng ai cũng có. `s` = phần riêng của từng người: s.p[<dáng>] là mảng tư thế đè lên từng khóa (thiếu thì lặp cái cuối), s.show[<dáng>] = vật bật tắt thêm.
 */
export function common(k: any, s: { v: number; p: Record<string, any>; show?: Record<string, any>; idleTicks?: number; runT?: number; bob?: number; runFn?: (s: number, t: number) => Pose }): void {
  const { add, move } = k; const ov = (n: string, i: number): Pose => { const l = s.p[n]; if (!l) return {}; return Array.isArray(l) ? l[Math.min(i, l.length - 1)] : l; };
  const K = (n: string, ks: [number, Pose, string?][]) => ks.map(([t, p, e], i) => ({ t, p: { ...p, ...ov(n, i) }, e: e ?? 'io' })); const m = (n: string) => s.show?.[n] ?? {};
  const N = s.idleTicks ?? 192;
  add('idle', { ticks: N, step: 8, loop: true, keys: K('idle', [[0, {}], [N / 4, { ty: 1 }], [N / 2, {}], [(3 * N) / 4, { ty: 1 }]]), show: blinkShow(N, m('idle')) });
  const run = runner(s.v, 16, 5, 6.2, 5), lean = s.runT ?? 13, bb = s.bob ?? 1.3;
  add('run', { ticks: 16, step: 2, loop: true, vx: s.v, vy: 0.25, wave: 1.5, keys: [{ t: 0, p: {} }], show: [[0, face(OK, m('run'))]], events: [dust(4, 5, -7, 3, -1), dust(12, 4, -7, 3, -1)], fn: (t, p) => {
    const [f, b] = run(t); const w = (t / 16) * Math.PI * 2, c = Math.cos(w - 0.35), bob = Math.cos(((t - 1.6) / 8) * Math.PI * 2);
    return { ...p, hx: 1, hy: 0.1 + bb * bob, T: lean + 2 * bob, hd: 2, hdx: 1, hdy: bob > 0.6 ? 1 : 0, fx: f[0] + 1, fy: Math.max(0, f[1]), fa: f[1] > 3.5 && f[0] < -4 ? f[2] : 0, bx: b[0] + 1, by: Math.max(0, b[1]), ba: b[1] > 3.5 && b[0] < -4 ? b[2] : 0, af: 100 + 52 * c, ff: 62 + 48 * c, ab: 100 - 44 * c, fb: 40 - 40 * c, ...(s.runFn?.(c, t) ?? {}) }; } });
  add('jump', { ticks: 16, step: 4, vy: -4, vx: 1, show: [[0, face(OK, m('jump'))]], keys: K('jump', [[0, { hy: -1, T: 8, ab: -40, fb: -70, fx: 3, fy: 1, fa: 50, bx: -5, by: 0, ba: 55, free: 1 }], [8, { hy: -1, T: 6, ab: -10, fb: -50, fx: 5, fy: 7, fa: 20, bx: -5, by: 2, ba: 60, free: 1 }]]) });
  add('fall', { ticks: 16, step: 4, loop: true, vy: 4, vx: 3, show: [[0, face(OK, m('fall'))]], keys: K('fall', [[0, { hy: -2, T: -3, ab: 10, fb: -40, fx: 5, fy: 4, fa: 15, bx: -5, by: 3, ba: 35, free: 1 }], [8, { hy: -2, T: -2, ab: 4, fb: -48, fx: 5, fy: 5, fa: 20, bx: -6, by: 3, ba: 40, free: 1 }]]) });
  const G: Pose = { hx: -1, hy: 2, T: -5, ab: 50, fb: 0, fx: 4, bx: -6, front: 1 };
  add('guard', { ticks: 24, step: 2, show: [[0, face(FIERCE, m('guard'))]], keys: K('guard', [[0, { ...G, hx: 0, hy: 1, T: 0 }, 'out'], [2, G], [24, { ...G, hy: 2.4 }]]) });
  add('parry', { ticks: 10, step: 2, show: [[0, face(FIERCE, m('guard'))]], keys: K('parry', [[0, { ...G, hx: 2, T: 8, fx: 6 }, 'out'], [4, { ...G, hx: 1, T: 4, fx: 6 }], [10, { ...G, hx: 0, T: 0, fx: 5 }]]), events: [slash(0, 7, 6, -18, 18, -60, 50, 3)] });
  add('blockstun', { ticks: 16, step: 2, show: [[0, face(SHUT, m('guard'))]], keys: K('blockstun', [[0, { ...G, hx: -4, T: -14, bx: -8, fx: 3 }, 'out'], [16, { ...G, hx: -2, T: -8, fx: 3, bx: -7 }]]), events: [dust(0, 10, -8, 3, -1)] });
  add('guardbreak', { ticks: 48, step: 4, show: [[0, face(HURT, m('guardbreak'))]], keys: K('guardbreak', [[0, { hx: -2, T: -20, hd: -10, ab: -20, fb: -60, bx: -7 }], [8, { hx: -4, T: -26, hd: -14, ab: -30, fb: -75, bx: -8 }], [18, { hy: 2, T: 22, hd: 12, hdy: 1, ab: 92, fb: 84, bx: -4 }], [32, { hx: -1, hy: 3, T: 26, hd: 16, hdy: 1, ab: 86, fb: 78, bx: -4 }], [48, { hy: 2, T: 18, hd: 8, ab: 94, fb: 80, bx: -4 }]]) });
  add('hitstun', { ticks: 24, step: 3, show: [[0, face(HURT, m('hitstun'))]], keys: K('hitstun', [[0, { hx: -3, T: -24, hd: -14, ab: 40, fb: 0, fx: 4, fy: 1, bx: -5 }, 'out'], [4, { hx: -4, hy: 1, T: -28, hd: -16, ab: 60, fb: 20, fx: 4, fy: 1, bx: -6 }], [14, { hx: -2, hy: 2, T: 14, hd: 6, hdy: 1, ab: 84, fb: 50, bx: -5 }], [24, { hx: -2, hy: 2, T: 12, hd: 5, ab: 86, fb: 54, bx: -5 }]]) });
  const lie: Pose = { hx: -7, hy: 8, T: -90, hd: -90, hdx: 3, af: 10, ff: -4, ru: 0, rb: 0, ab: 150, fb: 170, fx: 3, fy: 1, fa: -90, bx: 2, by: 0, ba: -80, free: 1, lie: 1 };
  add('ko', { ticks: 48, step: 3, show: [[0, face(HURT, m('ko'))], [9, m('ko9')], [18, face(SHUT)]], events: [dust(15, 9, -14, 5, -1), dust(15, 9, 2, 4, 1)], keys: K('ko', [
    [0, { hx: -2, T: -20, hd: -14, ab: 30, fb: -10, fx: 4, fy: 2, bx: -4, free: 1, lie: 1 }, 'lin'], [8, { hx: -5, hy: 3, T: -52, hd: -44, ab: 10, fb: -40, fx: 5, fy: 6, fa: -50, bx: -1, by: 2, ba: -30, free: 1, lie: 1 }, 'in'],
    [14, { hx: -6, hy: 7, T: -90, hd: -90, hdx: 2, ab: -60, fb: -70, fx: 4, fy: 7, fa: -80, bx: 3, by: 4, ba: -70, free: 1, lie: 1 }, 'out'], [18, { ...lie, hy: 6, fy: 4 }, 'in'], [24, lie], [48, lie]]) });
  add('getup', { ticks: 24, step: 3, show: [[0, face(SHUT, { ...m('ko9'), ...m('getup') })], [9, Object.fromEntries(Object.entries(m('ko9')).map(([i, v]) => [i, !v]))], [15, face(OK)]], events: [dust(9, 8, -6, 3, -1)], keys: K('getup', [[0, lie, 'in'], [6, { ...lie, T: -62, hd: -40, hy: 7, ab: 140, fb: 120, fx: 5, fy: 2 }, 'lin'], [9, { hx: -3, hy: 6, T: -8, hd: 6, ab: 120, fb: 100, fx: 5, bx: -5 }], [16, { hx: -1, hy: 5, T: 22, hd: 10, ab: 70, fb: 50, fx: 5, bx: -5 }], [24, {}]]) });
  const D: Pose = { hy: 4, T: 46, hd: 8, hdx: 1, hdy: 1, ab: 150, fb: 170, fx: 8, bx: -9, ba: 35 };
  add('dodge', { ticks: 22, step: 2, vx: 3, show: [[0, face(FIERCE, m('dodge'))], [18, face(OK)]], events: [dust(0, 8, -9, 5, -1), dust(8, 7, -10, 3, -1), dust(16, 6, 6, 3, 1)], keys: K('dodge', [[0, { ...D, hy: 3, T: 28, fx: 5, bx: -7 }, 'out'], [3, D, 'lin'], [14, { ...D, hy: 4.4, T: 42 }], [18, { hy: 3, T: 14, ab: 60, fb: 20, fx: 6, bx: -7 }], [22, { hy: 1, T: 5, bx: -4 }]]) });
  add('tag_in', { ticks: 14, step: 2, vx: 3, show: [[0, face(FIERCE, m('tag_in'))], [8, face(OK)]], events: [dust(0, 7, -8, 4, -1), dust(4, 8, 7, 4, 1)], keys: K('tag_in', [[0, { hx: -3, hy: 3, T: 26, ab: 150, fb: 160, fx: 5, bx: -8 }, 'out'], [5, { hx: 1, hy: 4, T: -8, ab: 40, fb: 10, fx: 7, bx: -5 }], [14, {}]]) });
  add('tag_out', { ticks: 14, step: 2, vx: -3, show: [[0, face(OK, m('tag_out'))]], events: [dust(3, 8, 5, 4, 1)], keys: K('tag_out', [[0, { hy: 2, T: 8 }, 'out'], [5, { hx: -2, hy: 2, T: -16, ab: 40, fb: 0, fx: 5, bx: -6 }], [14, { hx: -4, hy: 0, T: -20, ab: -10, fb: -50, fx: 4, fy: 5, bx: -7, by: 3, ba: 50, free: 1 }]]) });
  const th: Pose = { hx: 2, hy: 1, T: 12, af: 6, ff: -6, ab: 150, fb: 160, fx: 7, bx: -6, ba: 15 }; const nt = m('tool');
  move('tool', [8, K('toolS', [[0, { af: 120, ff: 60 }], [5, { hx: -2, T: -10, af: 200, ff: 240, ab: 40, fb: 0, bx: -6 }], [8, { hx: -2, T: -11, af: 204, ff: 246, ab: 40, fb: 0, bx: -6 }]]).map((q) => [q.t, { bare: 1, ...q.p }, 'out'] as any), { show: [[0, face(OK, nt)]] }],
    [4, [[0, { ...th, bare: 1 }], [4, { ...th, af: 10, ff: 0, bare: 1 }]], { show: [[0, face(FIERCE, nt)]] }], [12, [[0, { ...th, af: 12, ff: 4, bare: 1 }, 'io'], [12, { bare: 1 }]], { step: 3, show: [[0, face(OK, nt)]] }]);
}
/** Uống bình: cup hiện, ba pha. d = tư thế lúc ngửa cổ. */
export const flask = (k: any, nt: any, d: Pose = {}): void => {
  const up: Pose = { T: -11, hd: -14, af: 34, ff: -100, bare: 1, front: 1, ...d };
  k.move('flask', [26, [[0, { af: 90, ff: 40, bare: 1, front: 1 }], [8, { af: 70, ff: -20, bare: 1, front: 1 }, 'io'], [14, { ...up, T: -8, hd: -8 }, 'io'], [26, up]], { step: 4, show: [[0, face(OK, nt)], [12, face(SHUT)]] }], [2, [[0, up]], { step: 2, show: [[0, face(SHUT, nt)]] }],
    [14, [[0, { ...up, T: -10, hd: -10 }, 'io'], [6, { hy: 1, T: 3, af: 70, ff: 10, bare: 1, front: 1 }, 'io'], [14, { front: 1, bare: 1 }]], { step: 3, show: [[0, face(SHUT, nt)], [6, face('eyesHappy')]] }]);
};
export { OK, SHUT, FIERCE, HURT };
