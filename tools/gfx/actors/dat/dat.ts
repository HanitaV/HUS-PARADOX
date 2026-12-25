// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
// npx tsx tools/gfx/actors/dat/dat.ts  →  rigs/actor/dat.rig.json và rigs/prop/obj.dat_plane.rig.json
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ROOT, build, spr, rot, type Anim, type Pose, type Def } from '../an_quang/lib';
import { runner } from '../an_quang/an';
const pal = {
  shirt: 'c.dat:0', shirtDark: 'c.dat:1', shirtLight: '#5cbcec', paper: 'c.dat:2', paperLight: '#fff6dc', paperDark: '#c9a566', line: '#6f8fae', lineSoft: '#b9c6cf',
  pants: '#8b94a3', pantsLight: '#b3bbc8', pantsDark: '#6f7787', white: '#f2f5f7', whiteDark: '#a9b3c0', sole: '#4d566b',
  hair: '#5a5068', hairLight: '#9a8fb0', hairDark: '#3a3344', skin: '#f3c79e', skinDark: '#c98d68', blush: '#e89a7c', eye: '#1c1430', arc: '#b9e3f7', dust: '#8e9bb3', leaf: '#58c08a',
};
const M: Record<string, string> = { b: 'shirt', B: 'shirtDark', i: 'shirtLight', p: 'paper', q: 'paperLight', P: 'paperDark', l: 'line', H: 'hair', h: 'hairLight', k: 'hairDark', S: 'skin', s: 'skinDark', r: 'blush', e: 'eye', w: 'white', W: 'whiteDark', g: 'leaf' };
// Tóc rẽ mềm, phẳng hơn Quang; đúng một chỏm vểnh (part tuft) ở đỉnh sau.
const head = [
  '....hhhhh.....',
  '..hhHHHhhHHh..',
  '.hHHhHHHHhHHH.',
  '.hHhHHHHHHhHHH',
  'HHHhHHkHHHHkHH',
  'HHHHHkHHkHHkHH',
  'HHHkHksSHHsSkH',
  '.HHksSSSSSSSS.',
  '.HkSSSSSSSSSS.',
  '.HkSrSSSSSSrSS',
  '..ksSSSSSSSSS.',
  '...ssSSSSSSS..',
  '.....ssss.....'];
const HP: [number, number] = [7, 13];
const face = (cells: [number, number, string, number?, number?][]) => cells.map(([x, y, c, w, h]) => ({ t: 'rect', c: M[c], x: x - HP[0], y: y - HP[1], w: w ?? 1, h: h ?? 1 }));
// Áo nỉ thụng: vai xuôi, thân loe xuống gấu.
const torso = [
  '....iiiiii....',
  '..iibBBBBbi...',
  '.ibbbbbbbbbi..',
  '.bbbbbbbbbbb..',
  'BBbbbbbbbbbb..',
  'BBbbbbbbbbbbb.',
  'BBbbbbbbbbbbb.',
  'BBBbbbbbbbbbb.',
  'BBBbbbbbbbbbb.',
  'BBBBbbbbbbbbb.',
  '.BBBBbbbbbbB..',
  '..BBBBBBBBB...'];
const R = (c: string, x: number, y: number, w: number, h: number) => ({ t: 'rect', c, x, y, w, h });
const L = (c: string, p: number[], w: number) => ({ t: 'line', c, p, w });
const legP = (s: 'F' | 'B', px: number, z: number) => { const F = s === 'F'; return [
  { id: 'thigh' + s, parent: 'hip', pivot: [px, 0], z, shapes: [R(F ? 'pants' : 'pantsDark', -1.5, -0.5, 3, 5.5)] },
  { id: 'shin' + s, parent: 'thigh' + s, pivot: [0, 4.6], z: z + 1, shapes: [R(F ? 'pants' : 'pantsDark', -1.5, -0.5, 3, 4.5), ...(F ? [R('pantsLight', 0.5, -0.5, 1, 4.5)] : []), R(F ? 'skin' : 'skinDark', -1, 4, 2, 1)] },
  { id: 'foot' + s, parent: 'shin' + s, pivot: [0, 4.6], z: z + 2, shapes: [R(F ? 'skin' : 'skinDark', -1, -1, 4, 2), R(F ? 'white' : 'whiteDark', 0, -1, 2, 2), R(F ? 'white' : 'whiteDark', -2, 1, 6, 1)] }]; };
/** Tờ rời 7×9: A sạch, dòng kẻ mờ; B là tờ sai, có nếp gấp ngang và quăn hai góc. Không chữ, không dấu chéo. */
const leafA = spr(['qqqqqq.', 'qqqqqqp', 'qmmmmmp', 'qqqqqqp', 'qmmmmmp', 'qqqqqqp', 'qmmmqqp', 'qqqqqqp', 'pppppPP'], 3.5, 4.5, { ...M, m: 'lineSoft' });
const leafB = spr(['..ppppp', '.Pppppp', 'PPppppp', 'ppppppp', 'PPPPPPP', 'qqqqqqq', 'qqqqqqq', 'qqqqqPP', 'qqqqqP.'], 3.5, 4.5, M);
const NS = 24; const SN = Array.from({ length: NS }, (_, i) => 'n' + (i + 1));
const ZL = 32; // chiều dài lò xo giấy ở tư thế gốc
const zig: any[] = [{ t: 'repeat', nx: 1, ny: 8, dx: 0, dy: 4, shapes: [{ t: 'poly', c: 'paperLight', p: [-4.5, 0, 0.5, 0, 4.5, 2.1, -0.5, 2.1] }, { t: 'poly', c: 'paperDark', p: [-0.5, 2, 4.5, 2, 0.5, 4.1, -4.5, 4.1] }] }];
const blade = (a: number, c: string, len = 18): any => { const u = (q: number, r: number) => { const v = rot(0, r, q); return [v[0], v[1]]; }; return { t: 'poly', c, p: [0, 0, ...u(a - 11, len - 1), ...u(a, len + 0.5), ...u(a + 11, len - 1)] }; };
const parts: any[] = [
  { id: 'hip', pivot: [0, -11], z: 0, shapes: [] },
  ...legP('B', -2, 10),
  { id: 'armB', parent: 'torso', pivot: [3, -8], z: 14, shapes: [L('shirtDark', [0, 0, 0, 3.4], 4)] },
  ...legP('F', 1.5, 20),
  { id: 'edge', parent: 'belly', pivot: [2, 3], z: 23, shapes: spr(['qqqqq', '.pppp', '..pP.'], 2, 0, M) },
  { id: 'torso', parent: 'hip', pivot: [0, 0], z: 26, shapes: spr(torso, 7, 10, M) },
  { id: 'belly', parent: 'torso', pivot: [3.5, -2.5], z: 27, shapes: spr(['..iiii..', '.bbbbbi.', 'bbbbbbbi', 'bbbbbbbbi', 'bbbbbbbbb', 'bbbbbbbbB', '.bbbbbBB.', '..BBBBB..'], 3, 4.5, M) },
  { id: 'pen', parent: 'torso', pivot: [2, -8.5], z: 28, shapes: [R('whiteDark', -0.5, 0, 1, 3), R('white', -1, 3, 2, 3), R('shirtDark', -1, 5, 2, 1)] },
  { id: 'roll', parent: 'foreF', pivot: [0, 4.6], z: 28, outline: true, shapes: [R('paper', -2, -1.5, 4, 16.5), R('paperLight', -1, -1.5, 1, 16.5), R('paperDark', 1, -1.5, 1, 16.5), R('line', -2, 4, 4, 1), R('paperLight', -2, 14, 4, 1), R('paperDark', -1, 14, 2, 1)] },
  { id: 'rollB', parent: 'foreB', pivot: [0, 4.6], z: 13, hidden: true, shapes: [R('paper', -2, -4, 4, 19), R('paperDark', 1, -4, 1, 19), R('line', -2, 4, 4, 1), R('paperLight', -2, 14, 4, 1)] },
  { id: 'rollG', pivot: [0, 0], z: 34, hidden: true, outline: true, shapes: [R('paper', -2, -9, 4, 18), R('paperLight', -1, -9, 1, 18), R('paperDark', 1, -9, 1, 18), R('line', -2, -2, 4, 1)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 4.2], z: 25, outline: true, shapes: [L('shirtDark', [0, 0, 0, 3], 3.6)] },
  { id: 'handB', parent: 'foreB', pivot: [0, 4.6], z: 29, hidden: true, shapes: [R('skinDark', -1.5, -1, 3, 3)] },
  { id: 'cuffB', parent: 'foreB', pivot: [0, 3.6], z: 29, shapes: [R('shirtDark', -2, -1, 4, 4), R('shirt', -2, 2, 3, 1)] },
  { id: 'head', parent: 'torso', pivot: [0.5, -9], z: 30, shapes: spr(head, HP[0], HP[1], M) },
  { id: 'tuft1', parent: 'head', pivot: [-4.5, -10], z: 29, shapes: [R('hair', -1.5, -1, 3, 4), R('hairLight', 0.5, 0.5, 1, 2.5)] },
  { id: 'tuft2', parent: 'tuft1', pivot: [0, 2.5], z: 29, shapes: [R('hair', -1, -0.5, 2, 3), R('hairLight', 0, 0.5, 1, 1.5)] },
  { id: 'eyes', parent: 'head', pivot: [0, 0], z: 31, shapes: face([[6, 7, 'e', 1, 2], [10, 7, 'e', 1, 2], [5, 6, 'k', 3, 1], [10, 6, 'k', 3, 1], [7, 8, 'k'], [11, 8, 'k'], [8, 10, 's', 2, 1]]) },
  { id: 'eyesShut', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face([[5, 8, 'e', 2, 1], [10, 8, 'e', 2, 1], [8, 10, 's', 2, 1]]) },
  // Tập trung: mí hạ ngang, khóe miệng nhếch 1 px. Không nghiến răng.
  { id: 'eyesFocus', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face([[5, 7, 'k', 2, 1], [11, 7, 'k', 2, 1], [6, 8, 'e', 2, 1], [10, 8, 'e', 2, 1], [8, 10, 's', 2, 1], [10, 9, 's']]) },
  { id: 'eyesHurt', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face([[5, 7, 'e'], [6, 8, 'e'], [11, 7, 'e'], [10, 8, 'e'], [8, 10, 'e', 2, 1]]) },
  { id: 'collar', parent: 'head', pivot: [0, 0], z: 32, hidden: true, shapes: face([[2, 9, 'i', 11, 1], [2, 10, 'b', 11, 3], [2, 10, 'B', 2, 3]]) },
  { id: 'battery', parent: 'head', pivot: [2, -22], z: 50, hidden: true, shapes: [R('white', -5, -3, 9, 1), R('white', -5, 1, 9, 1), R('white', -5, -3, 1, 5), R('white', 3, -3, 1, 5), R('white', 4, -2, 1, 3), R('hairDark', -4, -2, 7, 3), R('blush', -3, -1, 1, 1)] },
  { id: 'zig', pivot: [0, 0], z: 36, hidden: true, shapes: zig },
  { id: 'fan', parent: 'foreF', pivot: [0, 4.6], z: 39, hidden: true, outline: true, shapes: [blade(-44, 'paperDark'), blade(-26, 'paperLight'), blade(-8, 'paper'), blade(10, 'paperLight'), blade(28, 'paper'), blade(46, 'paperLight'), ...[-35, -17, 1, 19, 37].map((a) => { const u = rot(0, 5, a), v = rot(0, 17, a); return L('paperDark', [u[0], u[1], v[0], v[1]], 1); })] },
  { id: 'pad', parent: 'foreF', pivot: [0, 4.6], z: 39, hidden: true, outline: true, shapes: spr(['qqqqqqP', 'qqqqqpP', 'qqqqqpP', 'qqqqqpP', 'qqqqqpP', 'qqqqqpP', 'qqqqqpP', 'qqqqqpP', 'qqqqqpP', 'qqqqqpP', 'qqqqqpP', 'llllllP', 'qqqqqpP', 'PPPPPPP'], 3, 7, M) },
  { id: 'card', parent: 'foreF', pivot: [0, 4.6], z: 39, hidden: true, outline: true, shapes: spr(['qqqqqqq', 'qqqqqqp', 'qlllqqp', 'qqqqqqp', 'qllllqp', 'qqqqqqp', 'qqqqqqp', 'qqqqqPP', 'qqqqPPb'.replace('b', '.'), 'ppppP..'], 3.5, 1, M) },
  { id: 'dart', parent: 'foreF', pivot: [0, 4.6], z: 39, hidden: true, outline: true, shapes: [{ t: 'poly', c: 'paperLight', p: [-3, -3, 0, 10, 4, -3] }, { t: 'poly', c: 'paperDark', p: [-3, -3, 0, 10, 0, -2] }] },
  { id: 'armF', parent: 'torso', pivot: [-2, -8], z: 40, outline: true, shapes: [L('shirt', [0, 0, 0, 3.4], 4.4), R('shirtLight', -1, -2, 2, 2)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 4.2], z: 42, shapes: [L('shirt', [0, 0, 0, 3], 4)] },
  { id: 'handF', parent: 'foreF', pivot: [0, 4.6], z: 43, hidden: true, shapes: [R('skin', -1.5, -1, 3, 3), R('skinDark', -1.5, 1, 1, 1)] },
  { id: 'cuffF', parent: 'foreF', pivot: [0, 3.4], z: 44, shapes: [R('shirt', -2, -1.5, 4, 5), R('shirtDark', -2, 2.5, 4, 1), R('shirtLight', 1, -1, 1, 3)] },
  { id: 'cup', parent: 'foreF', pivot: [0, 5], z: 45, hidden: true, shapes: [R('whiteDark', -2, -1, 4, 5), R('white', -2, -1, 1, 5), R('shirt', -2, 3, 4, 1)] },
  { id: 'big', pivot: [0, 0], z: 46, hidden: true, outline: true, shapes: [R('paperLight', -6, -9, 12, 18), R('paper', 4, -9, 2, 18), R('paperDark', -6, 8, 12, 1), R('line', -4, -5, 7, 1), R('line', -4, -1, 5, 1), R('line', -4, 3, 7, 1)] },
  { id: 'bead', pivot: [0, 0], z: 47, hidden: true, outline: true, shapes: spr(['..i..', '.iwi.', 'iwiib', 'iiibb', '.bbb.'], 2.5, 2.5, M) },
  { id: 'sprout', pivot: [0, 0], z: 48, hidden: true, shapes: spr(['gg..gg', '.gggg.', '..gg..', '..gg..'], 3, 4, M) },
  ...SN.map((id, i) => ({ id, pivot: [0, 0], z: 8, hidden: true, outline: true, shapes: i % 3 === 1 ? leafB : leafA })),
];
const loose: Pose = {}; SN.forEach((n) => { loose[n + 'x'] = 4; loose[n + 'y'] = -12; loose[n + 'r'] = 0; loose[n + 'w'] = 1; loose[n + 'h'] = 1; });
/** ru, rb: hướng tuyệt đối của vật ở tay trước / tay sau. bl, bs: bụng áo nảy / phồng. */
const rest: Pose = { hx: 1, hy: 0, T: -3, ty: 0, hd: 0, hdx: 0, hdy: 0, af: 102, ff: -62, ab: 62, fb: 98, fx: 4, fy: 0, fa: 0, bx: -2, by: 0, ba: 0, ru: 203, rb: 120, bl: 0, bs: 1, free: 0, flip: 1, ex: 0,
  zx: 10, zy: -14, gx: 0, gy: -2, gr: 90, Bx: 8, By: -16, Bw: 1, dx: 0, dy: 0, px: 0, py: 0, ph: 1, ...loose };
const A: Record<string, Anim> = {}; const groups: string[][] = [];
const add = (n: string, a: Anim) => { A[n] = a; groups.push([n]); };
const move = (n: string, s: [number, any[], any?], a: [number, any[], any?], r: [number, any[], any?]) => {
  const mk = (ph: string, [ticks, ks, x]: any): Anim => ({ ticks, phase: ph, step: 2, wave: 0.6, ...(x ?? {}), keys: ks.map(([t, p, e]: any) => ({ t, p, e: e ?? 'out' })) });
  A[n + '.startup'] = mk('startup', s); A[n + '.active'] = mk('active', a); A[n + '.recovery'] = mk('recovery', r); groups.push([n + '.startup', n + '.active', n + '.recovery']);
};
const foc = { eyes: false, eyesFocus: true }, cut = { eyes: false, eyesShut: true }, ow = { eyes: false, eyesHurt: true };
const on = (...ids: string[]) => Object.fromEntries(ids.map((i) => [i, true]));
const sh = (o: any, ...more: [number, any][]): [number, any][] => [[0, o], ...more];
const back = (t: number, o: any = {}): [number, any][] => [[0, { ...foc, ...o }], [t, { eyesFocus: false, eyes: true }]];
const slash = (t: number, life: number, x: number, y: number, r: number, a0: number, a1: number, w = 4, flat?: number) => ({ t, life, kind: 'slash', c: 'arc', x, y, r, a0, a1, w, ...(flat ? { flat } : {}) });
const dust = (t: number, life: number, x: number, n: number, dir: number) => ({ t, life, kind: 'dust', c: 'dust', x, y: 0, n, dir });
const sheet = (i: number, x: number, y: number, r = 0, w = 1, h = 1): Pose => ({ [`n${i}x`]: x, [`n${i}y`]: y, [`n${i}r`]: r, [`n${i}w`]: w, [`n${i}h`]: h });

// ── dáng thường ──
add('idle', { ticks: 192, step: 8, loop: true, keys: [
  { t: 0, p: {} }, { t: 32, p: { hy: 0.6, bl: 0.6, ff: -59 } }, { t: 64, p: {} }, { t: 88, p: { hy: 0.6, bl: 1, ff: -59 } },
  { t: 104, p: { bl: 1.6, ab: 64, fb: 76, hd: 7 } }, { t: 112, p: { bl: -2, ab: 22, fb: 98, hd: 7 } }, { t: 124, p: { bl: -1.6, ab: 26, fb: 98, hd: 5 } }, { t: 136, p: { bl: 0.4 } }, { t: 164, p: { hy: 0.6, bl: 0.6, ff: -59 } }],
  show: [[0, { eyes: true, eyesShut: false }], [40, { eyes: false, eyesShut: true }], [48, { eyes: true, eyesShut: false }], [152, { eyes: false, eyesShut: true }], [160, { eyes: true, eyesShut: false }]] });
const run = runner(2.6, 16, 4, 5.4, 4.5);
add('run', { ticks: 16, step: 2, loop: true, vx: 2.6, keys: [{ t: 0, p: {} }], show: sh({ eyes: true }), events: [dust(4, 5, -7, 3, -1), dust(12, 4, -7, 3, -1)],
  fn: (t, p) => { const [f, b] = run(t); const w = (t / 16) * Math.PI * 2, s = Math.cos(w - 0.35); const bob = Math.cos(((t - 1.6) / 8) * Math.PI * 2), late = Math.cos(((t - 3.6) / 8) * Math.PI * 2);
    return { ...p, hx: 1, hy: 0.2 + 1.2 * bob, T: 10 + 2 * bob, hd: 0, hdx: 1, hdy: bob > 0.6 ? 1 : 0, bl: 0.9 * late, fx: f[0] + 1, fy: Math.max(0, f[1]), fa: f[2], bx: b[0] + 1, by: Math.max(0, b[1]), ba: b[2], af: 104 + 24 * s, ff: 10 + 34 * s, ru: 186 + 7 * late, ab: 50 - 8 * s, fb: 122 - 10 * s }; } });
add('jump', { ticks: 16, step: 4, vy: -4, vx: 1, keys: [
  { t: 0, p: { hy: -1, T: 6, bl: 1.5, af: 90, ff: -40, ru: 200, fx: 3, fy: 1, fa: 45, bx: -4, by: 0, ba: 50, free: 1 } },
  { t: 8, p: { hy: -1, T: 4, bl: 0.6, af: 84, ff: -52, ru: 205, fx: 5, fy: 6, fa: 15, bx: -4, by: 2, ba: 50, free: 1 } }] });
add('fall', { ticks: 16, step: 4, loop: true, vy: 4, vx: 2, keys: [
  { t: 0, p: { hy: -2, T: -5, bl: -1.4, af: 176, ff: 226, ru: 240, ab: 52, fb: 126, fx: 5, fy: 4, fa: 10, bx: -4, by: 3, ba: 30, free: 1 } },
  { t: 8, p: { hy: -2, T: -4, bl: -2, af: 182, ff: 234, ru: 234, ab: 50, fb: 130, fx: 5, fy: 5, fa: 15, bx: -5, by: 3, ba: 35, free: 1 } }] });
const pad = { roll: false, pad: true, handF: true };
const G: Pose = { hx: -1, hy: 1, T: -4, hd: 2, af: 48, ff: -4, ru: 84, ab: 30, fb: 60, fx: 4, bx: -5 };
add('guard', { ticks: 24, step: 2, keys: [{ t: 0, p: { ...G, hx: 0, T: 0, af: 60, ff: 0, ru: 60 }, e: 'out' }, { t: 2, p: G }, { t: 24, p: { ...G, hy: 1.4 } }], show: sh({ ...foc, ...pad }) });
add('parry', { ticks: 8, step: 2, keys: [{ t: 0, p: { ...G, hx: 1, T: 5, af: 24, ff: 6, ru: 94 }, e: 'out' }, { t: 4, p: { ...G, hx: 1, T: 5, af: 20, ff: 0, ru: 84 } }, { t: 8, p: G }], show: sh({ ...foc, ...pad }), events: [slash(0, 6, 9, -17, 13, -65, 50, 3)] });
add('blockstun', { ticks: 16, step: 2, keys: [{ t: 0, p: { ...G, hx: -3, T: -12, bl: 1.5, af: 50, ff: -30, ru: 70, bx: -7, fx: 2 }, e: 'out' }, { t: 5, p: { ...G, hx: -3, T: -10, bl: -1, af: 46, ff: -28, ru: 74, bx: -7, fx: 2 } }, { t: 16, p: { ...G, hx: -2, T: -6, fx: 2, bx: -7 } }], show: sh({ ...foc, ...pad }), events: [dust(0, 10, -8, 3, -1)] });
add('guardbreak', { ticks: 48, step: 4, keys: [
  { t: 0, p: { hx: -2, T: -16, hd: -10, bl: -2, af: 170, ff: 214, ab: 10, fb: -30, fx: 3, bx: -6, gx: -14, gy: -30, gr: 40, ...sheet(1, 12, -14, 10), ...sheet(2, 9, -18, -20) }, e: 'lin' },
  { t: 8, p: { hx: -3, T: -22, hd: -14, bl: 1, af: 180, ff: 232, ab: 0, fb: -50, fx: 3, bx: -7, gx: 4, gy: -42, gr: 220, ...sheet(1, 21, -22, 50, 0.7), ...sheet(2, 16, -30, -50, 0.6) }, e: 'io' },
  { t: 18, p: { hx: 0, hy: 2, T: 14, hd: 12, hdy: 1, bl: 1.6, af: 96, ff: 84, ab: 84, fb: 88, fx: 4, bx: -4, gx: 13, gy: -14, gr: 400, ...sheet(1, 25, -11, 20, 0.9), ...sheet(2, 20, -16, -10, 0.8) }, e: 'in' },
  { t: 24, p: { hx: 0, hy: 2.4, T: 17, hd: 15, hdy: 1, bl: 1, af: 94, ff: 86, ab: 84, fb: 90, fx: 4, bx: -4, gx: 14, gy: -2, gr: 450, ...sheet(1, 27, -2, 88, 0.3), ...sheet(2, 19, -3, 85, 0.35) }, e: 'io' },
  { t: 38, p: { hx: 1, hy: 4, T: 40, hd: 6, hdy: 1, bl: 1, af: 70, ff: 60, ab: 90, fb: 100, fx: 5, bx: -5, gx: 14, gy: -2, gr: 450, ...sheet(1, 27, -2, 88, 0.3), ...sheet(2, 19, -3, 85, 0.35) }, e: 'io' },
  { t: 48, p: { hy: 1, T: 8, ru: 30, af: 80, ff: 30, gx: 14, gy: -2, gr: 450, ...sheet(1, 27, -2, 88, 0.3), ...sheet(2, 19, -3, 85, 0.35) } }],
  show: sh({ ...ow, roll: false, rollG: true, n1: true, n2: true, handF: true }, [40, { rollG: false, roll: true, eyesHurt: false, eyes: true }]) });
add('hitstun', { ticks: 24, step: 3, keys: [
  { t: 0, p: { hx: -2, T: -20, hd: -10, bl: -2, af: 150, ff: 220, ru: 212, ab: 20, fb: 0, fx: 4, fy: 1, fa: -15, bx: -5, ...sheet(1, 11, -13, 20), ...sheet(2, 9, -10, -30) }, e: 'out' },
  { t: 5, p: { hx: -3, hy: 1, T: -24, hd: -12, bl: 1.5, af: 130, ff: 190, ru: 200, ab: 30, fb: 20, fx: 4, fy: 1, fa: -18, bx: -6, ...sheet(1, 18, -21, 60, 0.7), ...sheet(2, 15, -14, -60, 0.8) }, e: 'io' },
  { t: 14, p: { hx: -1, hy: 1.4, T: 10, hd: 6, hdy: 1, af: 70, ff: 10, ru: 190, ab: 56, fb: 110, fx: 4, bx: -5, ...sheet(1, 21, -10, 30, 0.9), ...sheet(2, 17, -5, -80, 0.6) }, e: 'in' },
  { t: 24, p: { hx: -1, hy: 1.4, T: 8, hd: 5, af: 72, ff: 14, ru: 190, ab: 50, fb: 120, fx: 4, bx: -5, ...sheet(1, 23, -2, 86, 0.3), ...sheet(2, 17, -2, -88, 0.3) } }], show: sh({ ...ow, n1: true, n2: true }) });
// Hết pin: ngồi phịch, chân duỗi, kéo cổ áo lên tới mũi. Không ngã sấp.
const litter: Pose = { ...sheet(1, -17, -2, 84, 0.35), ...sheet(2, 20, -2, 95, 0.4), ...sheet(3, -11, -1.5, 100, 0.3), ...sheet(4, 27, -1.5, 86, 0.3) };
const up4: Pose = { ...sheet(1, -8, -30, 20, 0.8), ...sheet(2, 10, -32, -30, 0.7), ...sheet(3, -3, -36, 60, 0.6), ...sheet(4, 16, -26, 10, 0.8) };
const K: Pose = { hx: -4, hy: 7.4, T: 2, hd: 12, hdy: 1, bs: 0.4, bl: 0, af: 104, ff: 60, ab: 76, fb: 72, fx: 9, fy: 1, fa: -84, bx: 6, by: 1, ba: -78, free: 1, gx: -16, gy: -2, gr: 90, ...litter };
add('ko', { ticks: 48, step: 3, keys: [
  { t: 0, p: { hx: -1, T: -14, hd: -8, bl: -2, af: 0, ff: -50, ab: 10, fb: -20, fx: 4, fy: 1, fa: -15, bx: -4, gx: -14, gy: -25, gr: 30, ...sheet(1, 5, -14), ...sheet(2, 7, -14), ...sheet(3, 4, -16), ...sheet(4, 8, -12) }, e: 'in' },
  { t: 9, p: { ...K, hy: 6, T: -10, hd: -4, bs: 0.9, bl: -2, af: 40, ff: -10, ab: 30, fb: 10, fx: 7, fy: 4, fa: -40, bx: 4, by: 2, gx: -11, gy: -22, gr: -40, ...up4 }, e: 'in' },
  { t: 13, p: { ...K, hy: 8, T: 8, hd: 14, bl: 2, gx: -15, gy: -8, gr: -80, ...sheet(1, -14, -20, 50, 0.8), ...sheet(2, 16, -22, 40, 0.8), ...sheet(3, -8, -26, 80, 0.5), ...sheet(4, 23, -17, 50, 0.7) }, e: 'out' },
  { t: 18, p: { ...K, hy: 7, gr: -90, ...sheet(1, -17, -6, 70, 0.6), ...sheet(2, 20, -8, 70, 0.6), ...sheet(3, -11, -11, 90, 0.4), ...sheet(4, 27, -4, 70, 0.5) } },
  { t: 24, p: { ...K, gr: -90, af: 50, ff: -40 } }, { t: 33, p: { ...K, gr: -90, af: 26, ff: -62, hd: 6 } }, { t: 42, p: { ...K, gr: -90, T: 4, hd: 16, af: 70, ff: 60 } }, { t: 48, p: { ...K, gr: -90, T: 4, hd: 16, af: 70, ff: 60 } }],
  show: sh({ ...ow, roll: false, rollG: true, edge: false, ...on('n1', 'n2', 'n3', 'n4') }, [15, { eyesHurt: false, eyes: true }], [33, { collar: true, eyes: false, eyesShut: true }], [39, { battery: true }]), events: [dust(12, 9, -8, 5, -1), dust(12, 9, 6, 4, 1)] });
add('getup', { ticks: 24, step: 3, keys: [
  { t: 0, p: { ...K, free: 0, T: 4, hd: 16, af: 70, ff: 60 }, e: 'in' }, { t: 9, p: { hx: 0, hy: 4.5, T: 30, hd: 6, bs: 0.8, af: 120, ff: 100, ru: 80, ab: 70, fb: 80, fx: 5, bx: -4 }, e: 'io' },
  { t: 14, p: { hy: 1, T: 14, hd: 8, af: 118, ff: 128, ru: 150, ab: 80, fb: 110, bx: -3 }, e: 'io' }, { t: 18, p: { hy: 1, T: 11, hd: 6, af: 108, ff: 104, ru: 150, ab: 76, fb: 110, bl: -1 }, e: 'io' }, { t: 24, p: {} }],
  show: sh({ ...cut, collar: true }, [6, { collar: false, eyesShut: false, eyes: true }]), events: [dust(14, 8, -6, 3, -1)] });
add('tag_in', { ticks: 14, step: 2, vx: 2, keys: [{ t: 0, p: { hx: -2, hy: 0, T: 8, af: 80, ff: 40, ru: 380, fx: 7, fy: 2, fa: -15, bx: -7, ba: 20, bl: -1 }, e: 'out' }, { t: 5, p: { hx: 1, hy: 1.4, T: 6, bl: 1.4, af: 60, ff: -30, ru: 290, fx: 5, bx: -5 }, e: 'io' }, { t: 14, p: {} }], show: sh({ eyes: true }), events: [dust(1, 7, 7, 4, 1)] });
add('tag_out', { ticks: 14, step: 2, keys: [{ t: 0, p: { flip: -1, af: 80, ff: 40, ru: 120, ab: 60, fb: 100 }, e: 'out' }, { t: 5, p: { flip: -1, T: 2, af: 196, ff: 256, ru: 262, fx: 4, bx: -3 }, e: 'io' }, { t: 10, p: { flip: -1, T: 3, hy: -0.6, af: 202, ff: 240, ru: 244, fx: 5, bx: -4, by: 1, ba: 20 } }, { t: 14, p: { flip: -1, T: 4, af: 196, ff: 256, ru: 262, fx: 6, fy: 1, bx: -5, ba: 30 } }], show: sh(cut) });
// Lách: ngả người ra sau, dép trượt đi trước. Không lao đầu, không lăn.
const D: Pose = { hx: -3, hy: 4, T: -32, hd: -14, hdx: -1, bl: 1, af: 80, ff: 20, ru: 190, ab: 40, fb: 130, fx: 8, fa: -14, bx: 1, by: 0, ba: 8 };
add('dodge', { ticks: 22, step: 2, vx: 3, keys: [
  { t: 0, p: { ...D, hx: -1, hy: 2, T: -14, fx: 6 }, e: 'out' }, { t: 3, p: D, e: 'lin' }, { t: 14, p: { ...D, T: -28, hy: 3.6, bl: -0.6 }, e: 'io' }, { t: 18, p: { hx: 0, hy: 2, T: 4, bl: -1.4, fx: 6, bx: -3 }, e: 'io' }, { t: 22, p: { hy: 0.6 } }],
  show: back(18), events: [dust(0, 8, -4, 5, -1), dust(8, 7, -4, 4, -1), dust(16, 6, 8, 3, 1)] });

// ── chuỗi đòn ──
const hand = { handF: true };
const w1: Pose = { hx: 0, hy: 0.6, T: -10, hd: 2, af: 168, ff: 236, ru: 236, ab: 44, fb: 130, fx: 4, bx: -4 };
const h1: Pose = { hx: 4, hy: 1, T: 12, hd: -4, bl: -1, af: 2, ff: 0, ru: 361, ab: 50, fb: 134, fx: 8, bx: -5, ba: 20 };
move('attack', [5, [[0, { ...w1, T: -5, af: 130, ff: 250, ru: 210 }], [3, w1], [5, { ...w1, T: -12 }]], { show: sh({ ...foc, ...hand }) }],
  [3, [[0, h1], [3, { ...h1, af: 8, ff: 8, ru: 368 }]], { step: 1, vx: 1, kick: 3, show: sh({ ...foc, ...hand }), events: [slash(0, 5, 5, -16, 25, -62, 6, 4), dust(0, 5, -7, 2, -1)] }],
  [11, [[0, { ...h1, af: 10, ff: 10, ru: 372 }], [4, { hx: 3, hy: 1, T: 8, bl: 1, af: 34, ff: 20, ru: 384, fx: 7, bx: -4 }, 'io'], [11, { hx: 1.5, fx: 5 }]], { show: back(6, hand), events: [slash(-3, 5, 5, -16, 25, -62, 6, 4)] }]);
const w2: Pose = { hx: 0, hy: 2, T: 14, hd: 0, af: 128, ff: 142, ru: 130, ab: 40, fb: 130, fx: 5, bx: -5 };
const h2: Pose = { hx: 5, hy: 0.4, T: 4, hd: -2, bl: -1.4, af: 0, ff: -10, ru: -8, ab: 46, fb: 136, fx: 9, bx: -5, ba: 25 };
move('attack2', [6, [[0, { ...w2, T: 9, af: 96, ff: 90, ru: 96 }], [4, w2], [6, w2]], { show: sh({ ...foc, ...hand }) }],
  [3, [[0, h2], [3, { ...h2, af: -14, ff: -26, ru: -28 }]], { step: 1, vx: 1, kick: 3, show: sh({ ...foc, ...hand }), events: [slash(0, 5, 6, -15, 26, 44, -14, 4), dust(0, 5, -7, 2, -1)] }],
  [12, [[0, { ...h2, af: -16, ff: -30, ru: -34 }], [5, { hx: 3, hy: 0.4, T: 0, bl: 1, af: 0, ff: -60, ru: -80, fx: 7, bx: -4 }, 'io'], [12, { hx: 1.5, fx: 5, ru: -157 }]], { show: back(7, hand), events: [slash(-3, 5, 6, -15, 26, 44, -14, 4)] }]);
const fan = { roll: false, fan: true, handF: true };
const w3: Pose = { hx: -2, hy: 1.4, T: -18, hd: 6, af: 178, ff: 206, ru: 206, ab: 20, fb: 60, fx: 4, fy: 1.5, fa: -12, bx: -5 };
const h3: Pose = { hx: 6, hy: 2.4, T: 22, hd: -6, hdx: 1, bl: -1.6, af: 6, ff: 2, ru: 356, ab: 120, fb: 150, fx: 11, bx: -5, ba: 32 };
move('attack3', [10, [[0, { ...w3, T: -4, hx: 1, fy: 0, af: 120, ff: 200, ru: 220 }], [5, w3, 'lin'], [10, { ...w3, hx: -3, T: -21, ru: 198 }]], { show: sh({ ...foc, ...hand }, [4, fan]) }],
  [4, [[0, { ...h3, ru: 336 }], [2, h3], [4, { ...h3, hy: 3, T: 24, af: 12, ff: 8, ru: 364 }]], { step: 1, vx: 2, kick: 4, show: sh({ ...foc, ...fan }), events: [slash(0, 6, 8, -16, 32, -98, 26, 7), dust(0, 8, 12, 5, 1), dust(0, 8, -7, 3, -1)] }],
  [19, [[0, { ...h3, hy: 3, T: 24, af: 14, ff: 10, ru: 368 }], [8, { ...h3, hy: 3, T: 22, bl: 1, af: 24, ff: 14, ru: 366, ab: 70, fb: 100, bx: -5, ba: 10 }, 'io'], [14, { hx: 3, hy: 1, T: 8, af: 50, ff: 10, ru: 340, fx: 7, bx: -4 }, 'io'], [19, { hx: 1.5, fx: 5 }]], { show: sh({ ...foc, ...fan }, [12, { fan: false, roll: true, eyesFocus: false, eyes: true }]), events: [slash(-4, 6, 8, -16, 32, -98, 26, 7)] }]);
const aw: Pose = { hy: -2, T: -10, hd: 4, bl: -1.4, af: 196, ff: 250, ru: 252, ab: 40, fb: 130, fx: 5, fy: 6, fa: 10, bx: -3, by: 5, ba: 45, free: 1 };
const ah: Pose = { hx: 1, hy: -2, T: 24, hd: 0, bl: 1.6, af: 26, ff: 36, ru: 402, ab: 60, fb: 126, fx: 5, fy: 3, fa: 25, bx: -6, by: 6, ba: 60, free: 1 };
move('air', [6, [[0, { ...aw, T: 0, af: 150, ff: 240, ru: 220 }], [4, aw], [6, aw]], { vy: 1, show: sh({ ...foc, ...hand }) }],
  [4, [[0, ah], [4, { ...ah, af: 58, ff: 68, ru: 438 }]], { step: 1, vy: 2, show: sh({ ...foc, ...hand }), events: [slash(0, 6, 3, -15, 26, -80, 66, 6)] }],
  [10, [[0, { ...ah, af: 62, ff: 74, ru: 446 }], [10, { hy: -2, T: 0, af: 90, ff: -30, ru: 563, fx: 5, fy: 4, bx: -4, by: 3, ba: 35, free: 1 }]], { vy: 3, show: sh({ eyes: true }) }]);

// ── bốn tờ nháp: rút từ bụng áo ──
const card = { roll: false, rollB: true, card: true, handF: true };
const draw: Pose = { hx: 0, hy: 0.6, T: 5, hd: 8, bl: -1, af: 64, ff: 34, ru: 60, ab: 110, fb: 150, rb: 200, fx: 4, bx: -4 };
const ts: Pose = { hx: -3, hy: 2.4, T: 6, hd: 0, af: 150, ff: 172, ru: 176, ab: 90, fb: 130, rb: 196, fx: 4, bx: -7 };
const th: Pose = { hx: 7, hy: 3, T: 34, hd: -12, hdx: 1, bl: 1, bs: 0.85, af: -8, ff: -12, ru: -14, ab: 150, fb: 170, rb: 178, fx: 13, bx: -6, ba: 40 };
move('toan', [8, [[0, draw], [4, ts, 'lin'], [8, { ...ts, hx: -4, T: 9 }]], { show: sh({ ...foc, ...card }) }],
  [4, [[0, th], [4, { ...th, af: -22, ff: -28, ru: -34 }]], { step: 1, vx: 5, kick: 5, show: sh({ ...foc, ...card }), events: [slash(0, 6, 6, -14, 36, 38, -46, 9, 0.8), dust(0, 8, -7, 6, -1)] }],
  [15, [[0, { ...th, af: -26, ff: -36, ru: -46 }], [6, { ...th, hy: 2, T: 14, af: 0, ff: -44, ru: -60, fx: 10, bx: -4, ba: 10, ab: 120, fb: 140, rb: 170 }, 'io'], [15, { hx: 2, af: 60, ff: 20, ru: 30, rb: 190, fx: 6 }]], { step: 3, show: sh({ ...foc, ...card }, [9, { eyesFocus: false, eyes: true, card: false, rollB: false, roll: true }]), events: [slash(-4, 6, 6, -14, 36, 38, -46, 9, 0.8), dust(0, 8, 10, 4, 1)] }]);
A['toan.recovery'].keys[2]!.p.ru = -163; A['toan.recovery'].keys[2]!.p.af = 102; A['toan.recovery'].keys[2]!.p.ff = -62;
const zig0 = { roll: false, rollB: true, zig: true, handF: true };
const lh: Pose = { hx: 3, hy: 1, T: 12, hd: -4, af: 2, ff: -4, ab: 120, fb: 150, rb: 186, fx: 8, bx: -5, ba: 15, ex: 2.5 };
const lp: Pose = { hx: -4, hy: 3, T: -22, hd: 6, bs: 0.85, af: 90, ff: 10, ab: 130, fb: 170, rb: 190, fx: 6, fy: 1, fa: -14, bx: -7 };
move('ly', [11, [[0, { ...draw, zx: 11, zy: -11 }], [5, { ...ts, T: -8, zx: -14, zy: -9 }, 'in'], [8, { ...lh, zx: 58, zy: -18 }, 'out'], [11, { ...lh, T: 14, zx: 98, zy: -15 }]], { show: sh({ ...foc, ...zig0 }) }],
  [6, [[0, { ...lh, zx: 98, zy: -15 }, 'io'], [2, { ...lp, T: -14, zx: 78, zy: -17 }, 'lin'], [6, { ...lp, zx: 26, zy: -18 }]], { step: 1, show: sh({ ...foc, ...zig0 }), events: [slash(0, 5, 74, -17, 26, -36, 36, 4), slash(3, 5, 34, -17, 24, -36, 36, 4), dust(0, 8, 6, 4, 1)] }],
  [16, [[0, { ...lp, zx: 18, zy: -17 }], [7, { ...lp, T: -10, hy: 2, af: 70, ff: 10, zx: 9, zy: -14 }, 'io'], [16, { rb: 200 }]], { step: 3, show: sh({ ...foc, ...zig0 }, [9, { eyesFocus: false, eyes: true, zig: false, rollB: false, roll: true }]) }]);
// Hóa: búng giọt từ mép giấy, không cần nhìn.
const hs: Pose = { hx: 0, hy: 0.6, T: -4, hd: -6, af: 50, ff: 0, ru: 20, ab: 110, fb: 140, rb: 190, fx: 4, bx: -3, dx: 17, dy: -15 };
const hh: Pose = { ...hs, hx: 2, T: 4, bs: 0.85, ex: 2, af: 10, ff: -14, ru: -46, fx: 5, dx: 24, dy: -27 };
const cardB = { ...card, bead: true };
move('hoa', [9, [[0, { ...draw, dx: 15, dy: -10 }], [4, hs, 'io'], [9, { ...hs, T: -6, af: 60, ff: 14, ru: 34, dx: 16, dy: -8 }]], { show: sh({ ...cut, ...cardB }) }],
  [2, [[0, hh], [2, { ...hh, dx: 30, dy: -31 }]], { step: 1, kick: 2, show: sh({ ...cut, ...cardB }), events: [slash(0, 5, 6, -16, 18, 30, -48, 3)] }],
  [14, [[0, { ...hh, dx: 33, dy: -31 }, 'in'], [6, { ...hh, af: 10, ff: -20, ru: -40, dx: 46, dy: -5 }, 'io'], [14, { ru: -157, rb: 190, dx: 46, dy: -5 }]], { show: sh({ ...cut, ...cardB }, [8, { bead: false, card: false, rollB: false, roll: true, eyesShut: false, eyes: true }]) }]);
// Sinh: ấn tờ giấy xuống đất bằng hai ngón rồi để nó trượt đi.
const ss: Pose = { hx: 0, hy: 0, T: -6, hd: 4, af: 190, ff: 238, ru: 256, ab: 110, fb: 140, rb: 200, fx: 4, bx: -4 };
const sp: Pose = { hx: 4, hy: 5, T: 44, hd: -22, hdx: 1, hdy: 1, bs: 0.85, bl: 1, af: 56, ff: 62, ru: 80, ab: 160, fb: 190, rb: 205, fx: 9, bx: -5, ba: 45, px: 0, ...sheet(1, 19, -2, 90, 0.45, 1.3) };
const seedS = { roll: false, rollB: true, handF: true, n1: true };
move('sinh', [9, [[0, draw], [5, ss, 'in'], [9, { ...sp, hy: 3.4, T: 34, af: 40, ff: 40, ru: 60 }]].map((k: any, i) => (i ? k : [0, { ...draw, af: 110, ff: 110, ru: 110 }])), { show: sh({ ...foc, ...card }) }],
  [2, [[0, sp]], { step: 1, show: sh({ ...foc, ...seedS }), events: [dust(0, 7, 20, 5, 1), dust(0, 7, 14, 4, -1)] }],
  [13, [[0, sp], [4, { ...sp, af: 50, ff: 50, ...sheet(1, 34, -2, 90, 0.45, 1.3) }, 'io'], [13, { rb: 200, ...sheet(1, 34, -2, 90, 0.45, 1.3) }]], { show: sh({ ...foc, ...seedS }, [8, { n1: false, eyesFocus: false, eyes: true, rollB: false, roll: true }]), events: [dust(-2, 7, 20, 5, 1)] }]);
// Lật trang: tờ lớn lật ngang chỗ đòn vừa tới, người đã lùi một bước.
const fl: Pose = { hx: -4, hy: 2, T: -16, hd: 4, af: 30, ff: -10, ru: 0, ab: 40, fb: 134, fx: 4, fy: 1, fa: -12, bx: -7 };
const page = { big: true, handF: true };
move('skill2', [3, [[0, { hx: 1, T: 2, af: 40, ff: 0, ru: 240, Bx: 9, By: -15, Bw: 0.3 }], [3, { ...fl, hx: -1, T: -6, ru: 230, Bx: 13, By: -16, Bw: 1 }]], { step: 1, vx: -3, show: sh({ ...foc, ...page }) }],
  [2, [[0, { ...fl, af: 10, ff: -24, ru: 226, Bx: 15, By: -17, Bw: 0.5 }], [2, { ...fl, af: -10, ff: -50, ru: 222, Bx: 11, By: -20, Bw: -0.4 }]], { step: 1, vx: -4, show: sh({ ...foc, ...page }), events: [slash(0, 6, 2, -17, 24, 40, -56, 4), dust(0, 7, 4, 4, 1)] }],
  [9, [[0, { ...fl, af: -20, ff: -70, ru: 220, Bx: 7, By: -22, Bw: -1 }], [4, { ...fl, hx: -2, T: -8, hy: 1, bl: -1.5, af: 40, ff: -20, ru: 205, Bx: 5, By: -13, Bw: -0.35 }, 'io'], [9, { bl: 1, Bx: 5, By: -12, Bw: -0.3 }]], { step: 1, show: sh({ ...foc, ...page }, [5, { big: false, handF: false, eyesFocus: false, eyes: true }]) }]);

// ── Nộp cả nháp ──
const RINGS: [number, number, number, number, number][] = [[0, 6, 27, 25, 0], [6, 8, 54, 36, 11], [14, 10, 82, 47, 22]]; // từ tờ, số tờ, rx, ry, tick mở
const bez = (k: number) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;
const HANDX = 13, HANDY = -18;
const rings = (t: number, p: Pose): Pose => { const q = { ...p };
  for (const [from, n, rx, ry, at] of RINGS) for (let i = 0; i < n; i++) { const id = from + i + 1; const open = bez((t - at + 1) / 7); const dir = from === 6 ? -1 : 1;
    const a = (i / n) * Math.PI * 2 - Math.PI / 2 + (dir * (t - at) * 1.15) / Math.sqrt(rx); const shut = Math.max(0, Math.min(1, (t - 31 - (i % 3) * 0.5) / 6.5)) ** 1.4;
    let x = Math.cos(a) * rx * open, y = -30 + Math.sin(a) * ry * open + (1 - open) * 12; x += (HANDX - x) * shut; y += (HANDY - y) * shut;
    q[`n${id}x`] = x; q[`n${id}y`] = Math.min(-5, y); q[`n${id}r`] = (Math.sin(a) * Math.cos(a) * 50 + 12 * Math.sin(t * 0.3 + i)) * (1 - shut); q[`n${id}w`] = 0.8 + 0.2 * Math.cos((t - at) * 0.3 + i * 1.7); q[`n${id}h`] = 1; }
  return q; };
const ringsOn = (from: number, n: number, v: boolean) => Object.fromEntries(SN.slice(from, from + n).map((s) => [s, v]));
const stream = (t: number, p: Pose): Pose => { const q = { ...p }; for (let i = 0; i < 6; i++) { const k = bez((t - 5 - i * 1.4) / 9); const a = (i / 6) * Math.PI * 2 - Math.PI / 2; q[`n${i + 1}x`] = 6 + (Math.cos(a) * 7 - 6) * k; q[`n${i + 1}y`] = -12 + (-28 + Math.sin(a) * 4) * k; q[`n${i + 1}r`] = i * 40 - 60 * (1 - k); q[`n${i + 1}w`] = 0.4 + 0.5 * k; } return q; };
const U1: Pose = { hx: 0, hy: 0, T: -5, hd: -4, bs: 0.35, af: 196, ff: 236, ru: 0, ab: -20, fb: -56, fx: 4, bx: -4 };
const HB = { handF: true, handB: true, roll: false, edge: false };
move('ultimate', [18, [[0, { T: 8, hd: 10, af: 66, ff: 40, ab: 60, fb: 110, bl: 0 }], [6, { hy: 1.4, T: 12, hd: 10, bl: 1, af: 64, ff: 44, ab: 60, fb: 104, fx: 5, bx: -4 }, 'in'], [12, { ...U1, bs: 0.6 }], [18, { ...U1, hy: -0.4, T: -8, bs: 0.35, af: 206, ff: 250, ab: -34, fb: -66 }]], { step: 2, show: sh({ ...cut, roll: false, handF: true, handB: true }, [6, { n1: true, n2: true, edge: false }], [8, { n3: true, n4: true }], [12, { n5: true, n6: true }]), fn: stream }],
  [44, [[0, { ...U1, hy: 0.6, T: 0, af: 176, ff: 186, ab: 4, fb: -6 }, 'out'], [8, { ...U1, af: 184, ff: 220, ab: -6, fb: -40 }, 'io'], [11, { ...U1, T: 5, af: 170, ff: 170, ab: 14, fb: 4 }, 'out'], [19, { ...U1, T: 0, af: 186, ff: 226, ab: -10, fb: -46 }, 'io'], [22, { ...U1, T: -8, hd: -6, af: 200, ff: 214, ab: -24, fb: -38 }, 'out'], [31, { ...U1, hy: -0.6, T: -9, hd: -6, af: 216, ff: 238, ab: -40, fb: -62 }, 'in'], [36, { hx: 4, hy: 2.4, T: 12, hd: 0, bs: 0.35, af: 22, ff: 10, ru: 88, ab: 14, fb: 10, fx: 8, bx: -6, ba: 20 }], [44, { hx: 4, hy: 2.4, T: 10, hd: 0, bs: 0.35, af: 24, ff: 12, ru: 88, ab: 18, fb: 14, fx: 8, bx: -6, ba: 20 }]],
    { step: 3, fn: rings, wave: 1.6, show: sh({ ...cut, ...HB, ...ringsOn(0, 6, true) }, [12, { eyesShut: false, eyes: true, ...ringsOn(6, 8, true) }], [21, ringsOn(14, 10, true)], [36, { eyes: false, eyesFocus: true, pad: true }], [39, Object.fromEntries(SN.map((s) => [s, false]))]),
      events: [slash(0, 9, 0, -30, 33, -170, -20, 3, 0.95), slash(12, 9, 0, -30, 61, -10, -160, 3, 0.7), slash(21, 9, 0, -30, 90, -170, -20, 3, 0.6), slash(36, 8, 4, -16, 88, -80, 0, 8, 0.6), slash(36, 8, 4, -16, 88, -100, -180, 8, 0.6), dust(36, 8, 14, 8, 1), dust(36, 8, -6, 8, -1)] }],
  [22, [[0, { hx: 4, hy: 2.4, T: 10, bs: 0.35, af: 24, ff: 12, ru: 88, ab: 18, fb: 14, fx: 8, bx: -6, ba: 20 }], [8, { hx: 3, hy: 1.4, T: 4, hd: 4, bs: 0.35, af: 30, ff: -6, ru: 86, ab: 30, fb: 20, fx: 7, bx: -5 }, 'io'], [14, { hx: 1, hy: 0.6, T: 5, hd: 8, bs: 0.5, bl: -1, af: 66, ff: 40, ru: 80, ab: 50, fb: 110 }, 'io'], [18, { T: 2, hd: 4, bs: 1, bl: -1.4, af: 66, ff: 30, ru: 160 }, 'io'], [22, {}]],
    { step: 2, show: sh({ ...foc, ...HB, pad: true }, [8, { eyesFocus: false, eyesShut: true }], [14, { pad: false, edge: true, handB: false }], [18, { roll: true, handF: false, eyesShut: false, eyes: true }]) }]);
// Nhắc bài: phóng máy bay giấy, mắt nhắm, không nhìn theo.
const pl = { roll: false, rollB: true, dart: true, handF: true };
const as: Pose = { hx: -1, hy: 0.6, T: -10, hd: 4, af: 196, ff: 236, ru: 340, ab: 100, fb: 140, rb: 190, fx: 4, bx: -5 };
const ah2: Pose = { hx: 3, hy: 1, T: 10, hd: -8, ex: 3, af: 4, ff: -2, ru: -4, ab: 110, fb: 150, rb: 190, fx: 7, bx: -5, ba: 18 };
move('assist', [9, [[0, { ...as, T: 0, af: 140, ff: 190 }], [5, as, 'lin'], [9, { ...as, T: -13, hx: -2 }]], { show: sh({ ...foc, ...pl }) }],
  [2, [[0, ah2]], { step: 1, kick: 3, show: sh({ ...cut, ...pl, dart: false }), events: [slash(0, 5, 5, -19, 22, -50, 0, 3)] }],
  [14, [[0, { ...ah2, hd: -12 }], [6, { ...ah2, T: 0, hd: -12, hx: 1, af: 20, ff: -30, fx: 5, bx: -3, ba: 0 }, 'io'], [14, { rb: 200 }]], { show: sh({ ...cut, ...pl, dart: false }, [8, { rollB: false, roll: true, handF: false }], [12, { eyesShut: false, eyes: true }]) }]);
// Vòng đời của giọt và mầm: renderer vẽ bằng tín hiệu vùng; đây là dáng chờ phòng khi khóa được hỏi tới.
move('drop', [12, [[0, { ...hh, dx: 34, dy: -30 }, 'in'], [8, { ...hh, dx: 46, dy: -5 }], [12, { ...hs, dx: 46, dy: -5 }]], { step: 3, show: sh({ ...cut, ...cardB }) }], [1, [[0, { ...hs }]], { step: 1, show: sh({ ...cut, ...card }) }], [1, [[0, {}]], { step: 1 }]);
const kneel: Pose = { ...sp, T: 26, hd: -8, hy: 4.4, af: 50, ff: 20, ab: 60, fb: 110, ...sheet(1, 24, -2, 90, 0.45, 1.3), px: 25, py: -3, ph: 0.3 };
const seedK = { n1: true, sprout: true, roll: false, rollB: true, handF: true };
move('seed', [24, [[0, kneel], [24, { ...kneel, ph: 1 }]], { step: 4, show: sh({ eyes: true, ...seedK }) }], [130, [[0, { ...kneel, ph: 1 }, 'io'], [65, { ...kneel, hy: 5, ph: 1.2 }, 'io'], [130, { ...kneel, ph: 1 }]], { step: 10, show: sh({ eyes: true, ...seedK }) }], [1, [[0, {}]], { step: 1 }]);
const noR = { roll: false };
move('tool', [8, [[0, { af: 120, ff: 120 }], [5, { hx: -1, hy: 1, T: -9, af: 190, ff: 232, fx: 4, bx: -5 }], [8, { hx: -1, hy: 1, T: -11, af: 194, ff: 240, fx: 4, bx: -5 }]], { show: sh({ ...noR, ...hand }) }],
  [4, [[0, { hx: 2, hy: 1, T: 10, ex: 3, af: 0, ff: -6, fx: 7, bx: -5, ba: 15 }], [4, { hx: 2, hy: 1, T: 10, ex: 3, af: 8, ff: 4, fx: 7, bx: -5, ba: 15 }]], { show: sh({ ...foc, ...noR, ...hand }) }],
  [12, [[0, { hx: 2, hy: 1, T: 10, ex: 3, af: 12, ff: 8, fx: 7, bx: -5 }, 'io'], [12, {}]], { step: 3, show: sh({ ...noR, ...hand }, [9, { roll: true, handF: false }]) }]);
move('flask', [26, [[0, { T: 4, hd: 6, af: 70, ff: 36 }], [8, { T: 0, af: 40, ff: -20 }, 'io'], [14, { T: -7, hd: -8, af: 12, ff: -86 }, 'io'], [26, { T: -10, hd: -14, af: 6, ff: -96 }]], { step: 4, show: sh({ ...noR, cup: true }, [12, cut]) }],
  [2, [[0, { T: -11, hd: -15, af: 4, ff: -98 }]], { step: 2, show: sh({ ...noR, cup: true, ...cut }) }],
  [14, [[0, { T: -9, hd: -10, af: 10, ff: -88 }, 'io'], [6, { T: 2, af: 50, ff: 0 }, 'io'], [14, {}]], { step: 3, show: sh({ ...noR, cup: true, ...cut }, [6, { eyesShut: false, eyes: true }], [12, { cup: false, roll: true }]) }]);

const HY = -11;
const at = (p: Pose, x: number, y: number): [number, number] => { const q = rot(x, y, p.T!); return [p.hx! + q[0], HY + p.hy! + q[1]]; };
const headTop = (p: Pose): [number, number] => { const n = at(p, 0.5, -9), h = rot(-4.5, -10, p.hd!); return [n[0] + p.hdx! + h[0], n[1] + p.hdy! + h[1]]; };
const wrist = (p: Pose, s: 'f' | 'b'): [number, number] => { const o = at(p, s === 'f' ? -2 : 3, -8), a = rot(0, 4.2, p['a' + s]! - 90), b = rot(0, 3.5, p['f' + s]! - 90); return [o[0] + a[0] + b[0], o[1] + a[1] + b[1]]; };
const cuff = (id: string, s: 'f' | 'b', rate: number) => ({ ids: [id], at: (p: Pose) => wrist(p, s), rate: [rate], hang: 0, drag: 0.5, wave: 9, period: 64, lo: -75, hi: 75, parentAngle: (p: Pose) => p['f' + s]! - 90 });
const r1 = (n: number) => Math.round(n * 10) / 10 + 0, r2 = (n: number) => Math.round(n * 100) / 100 || 0.01;
const def: Def = {
  rest, legs: { hipY: HY, fx: 1.5, bx: -2, l1: 4.6, l2: 4.6, ank: -2, slide: 3 }, neck: [0.5, -9], sh: { f: [-2, -8], b: [3, -8], u: 4.2, l: 4.6 },
  chains: [
    { ids: ['tuft1', 'tuft2'], at: headTop, rate: [0.4, 0.26], hang: 138, drag: 0.3, wave: 6, period: 64, lo: -999, hi: 999, parentAngle: (p) => p.hd! },
    cuff('cuffF', 'f', 0.42), cuff('cuffB', 'b', 0.36),
    { ids: ['pen'], at: (p) => at(p, 2, -8.5), rate: [0.3], hang: 0, drag: 0.25, wave: 3, period: 64, lo: -40, hi: 40, parentAngle: (p) => p.T! }],
  extra: (p, w) => { const [x, y] = w.hand;
    // tập đề không cắm xuống sàn khi chân đang chạm đất
    let ru = p.ru!; { const lim = Math.max(-1, Math.min(1, (-3 - y) / 15)); if (p.free! < 0.5 && Math.sin((ru * Math.PI) / 180) > lim) { const a = Math.asin(lim) * 180 / Math.PI, base = Math.floor((ru + 90) / 360) * 360; ru = base + (Math.cos((ru * Math.PI) / 180) >= 0 ? a : 180 - a); } } const zl = Math.hypot(p.zx! - x, p.zy! - y); const o: any = {
    hip: { x: r1(p.hx!), y: r1(p.hy!), sx: p.flip! }, roll: { r: r1(ru - p.ff!) }, rollB: { r: r1(p.rb! - p.fb!) }, foreF: { y: r1(p.ex!) }, belly: { y: r1(p.bl!), sx: r2(p.bs!) },
    zig: { x: r1(x), y: r1(y), r: r1(Math.atan2(-(p.zx! - x), p.zy! - y) * 180 / Math.PI), sy: r2(Math.max(0.12, zl / ZL)) }, battery: { r: r1(-p.hd!) }, rollG: { x: r1(p.gx!), y: r1(p.gy!), r: r1(p.gr!) },
    big: { x: r1(p.Bx!), y: r1(p.By!), sx: r2(p.Bw!) }, bead: { x: r1(p.dx!), y: r1(p.dy!) }, sprout: { x: r1(p.px!), y: r1(p.py!), sy: r2(p.ph!) } };
    for (const id of ['fan', 'pad', 'card', 'dart']) o[id] = { r: id === 'pad' ? r1(p.ru! - p.ff!) : r1(p.ru! - p.ff!) };
    for (const n of SN) o[n] = { x: r1(p[n + 'x']!), y: r1(p[n + 'y']!), r: r1(p[n + 'r']!), sx: r2(p[n + 'w']!), sy: r2(p[n + 'h']!) };
    return o; },
  anims: A, groups,
  file: { key: 'actor/dat', note: 'Đạt, học sinh chuyên (HSGS). Sinh từ tools/gfx/actors/dat/dat.ts. belly = bụng áo giấu nháp (sx nhỏ = đã rút hết), edge = mép giấy thò ra; roll/rollB = tập đề cuộn ở tay trước/tay sau; fan, pad, card, dart, zig, big = các dạng của giấy; n1-n24 = tờ rời gắn vào điểm neo; tuft, cuff, pen trễ nhịp; eyes* = nét mặt.', size: [112, 68], anchor: [44, 58], hitbox: [13, 27], palette: pal, parts },
  out: `${ROOT}/assets/gfx/rigs/actor/dat.rig.json`,
};
/** Dáng vươn xa có khung riêng. */
const FRAME: Record<string, [number, number, number, number]> = { 'ly.startup': [160, 68, 44, 58], 'ly.active': [160, 68, 44, 58], 'ultimate.active': [206, 100, 103, 92] };
build(def);
/** Bỏ mọi khóa của bộ phận không bao giờ hiện trong dáng đó, bỏ sx/sy luôn bằng 1, rồi ghi khung riêng. */
{ const rig = JSON.parse(readFileSync(def.out, 'utf8')); const hid = new Set(rig.parts.filter((p: any) => p.hidden).map((p: any) => p.id));
  for (const [n, a] of Object.entries(rig.anims) as any) { const seen = new Set<string>(); for (const k of a.keys) for (const [id, v] of Object.entries(k.parts) as any) if (v.show) seen.add(id);
    for (const k of a.keys) for (const [id, v] of Object.entries(k.parts) as any) { if (hid.has(id) && !seen.has(id)) { delete k.parts[id]; continue; }
      for (const c of ['sx', 'sy']) if (v[c] === 1 && a.keys.every((q: any) => (q.parts[id]?.[c] ?? 1) === 1)) (k.drop ??= []).push([id, c]); }
    for (const k of a.keys) { for (const [id, c] of k.drop ?? []) { delete k.parts[id]?.[c]; } delete k.drop; for (const id of Object.keys(k.parts)) if (!Object.keys(k.parts[id]).length) delete k.parts[id]; }
    a.keys = a.keys.filter((k: any, i: number) => i === 0 || Object.keys(k.parts).length);
    const f = FRAME[n]; if (f) { a.size = [f[0], f[1]]; a.anchor = [f[2], f[3]]; } }
  const J = JSON.stringify; const { parts: ps, anims, palette, ...top } = rig;
  writeFileSync(def.out, [J(top).slice(0, -1) + ',', ' "palette": ' + J(palette) + ',', ' "parts": [', ps.map((p: any) => '  ' + J(p)).join(',\n'), ' ],', ' "anims": {', Object.entries(anims).map(([n, a]: any) => { const { keys, ...h } = a; return `  ${J(n)}: ${J(h).slice(0, -1)}, "keys": [\n${keys.map((k: any) => '   ' + J(k)).join(',\n')}\n  ]}`; }).join(',\n'), ' }', '}', ''].join('\n')); }
// Máy bay giấy: thân dài 16, mũi phải, cánh gập; cánh sau tối hơn. Nhấp nhô 1 px.
mkdirSync(`${ROOT}/assets/gfx/rigs/prop`, { recursive: true });
const plane = { v: 1, key: 'prop/obj.dat_plane', note: 'Máy bay giấy của Đạt (Nhắc bài). Sinh từ tools/gfx/actors/dat/dat.ts.', size: [28, 24], anchor: [14, 18], hitbox: [16, 12], palette: { light: pal.paperLight, mid: pal.paper, dark: pal.paperDark, line: pal.line, blue: pal.shirt },
  parts: [{ id: 'far', parent: 'body', pivot: [0, 0], z: 0, shapes: [{ t: 'poly', c: 'dark', p: [9, 0, -7, -7, -4, 0] }] }, { id: 'body', pivot: [0, -6], z: 1, shapes: [{ t: 'poly', c: 'mid', p: [9, 0, -6, 0, -3, 6] }, { t: 'poly', c: 'dark', p: [9, 0, -3, 6, -1, 2] }] }, { id: 'wing', parent: 'body', pivot: [0, 0], z: 2, shapes: [{ t: 'poly', c: 'light', p: [9, 0.5, -9, -4, -6, 2] }, { t: 'rect', c: 'line', x: -6, y: -2, w: 4, h: 1 }] }],
  anims: { base: { ticks: 24, loop: true, step: 6, keys: [{ t: 0, parts: { body: { r: 0, y: 0 }, wing: { sy: 1 } } }, { t: 6, parts: { body: { r: -4, y: -1 }, wing: { sy: 1.2 } } }, { t: 12, parts: { body: { r: 0, y: 0 }, wing: { sy: 1 } } }, { t: 18, parts: { body: { r: 4, y: 1 }, wing: { sy: 0.8 } } }] } } };
writeFileSync(`${ROOT}/assets/gfx/rigs/prop/obj.dat_plane.rig.json`, JSON.stringify(plane, null, 1) + '\n');
