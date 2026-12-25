// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
import { ROOT, build, spr, rot, type Anim, type Pose, type Def } from './lib';
import { runner } from './an';
const pal = {
  shirt: '#36aee8', shirtDark: '#14649a', shirtLight: '#8fdcff', band: '#ffe14a', bandDark: '#c9981c', dot: '#c93a3f',
  pants: '#14649a', pantsLight: '#5aa6d6', pantsDark: '#17466f', shoe: '#f4f6f2', shoeDark: '#b4bccb', sole: '#ffe14a',
  hair: '#4a4d74', hairLight: '#8a96cc', hairDark: '#2f3154', skin: '#eebd90', skinDark: '#c07f58', eye: '#1c1430', wrap: '#f3ead7', wrapDark: '#c4b795',
  iron: '#7684a0', ironLight: '#dbe5f3', ironDark: '#475170', spring: '#dbe5f3', springDark: '#7684a0', arc: '#ffe9a0', dust: '#8e9bb3',
};
const M: Record<string, string> = { b: 'shirt', B: 'shirtDark', i: 'shirtLight', y: 'band', Y: 'bandDark', r: 'dot', H: 'hair', h: 'hairLight', k: 'hairDark', S: 'skin', s: 'skinDark', e: 'eye', w: 'wrap', W: 'wrapDark', m: 'iron', l: 'ironLight', d: 'ironDark', p: 'pants', P: 'pantsLight' };
// Tóc dựng ba chỏm vuốt lên-ra sau, băng trán vàng chia đôi đầu.
const head = [
  '.....h............',
  '.....Hh......h....',
  'h....HHh.....Hh...',
  'HHh..HHHh....HHh..',
  '.HHH.HHHHh..HHHHh.',
  '.HHHHhHHHHHhHHHHH.',
  '..HHhhHHHHhhHHHHH.',
  'hHHHhHHHHHhHHHHH..',
  '.HHHHHHHHHHHHkHH..',
  '...YYYYyyyHHHyy...',
  '...YYYyyyyyHHyy...',
  '...HksSssSSHSss...',
  '...HkSSSSSSSSSS...',
  '...HsSSSSSSSSSS...',
  '...kssSSSSSSSSSS..',
  '....ssSSSSSSSSS...',
  '.....ssSSSSSSS....',
  '.......ssss.......'];
const HP: [number, number] = [8, 18];
const face = (cells: [number, number, string, number?, number?][]) => cells.map(([x, y, c, w, h]) => ({ t: 'rect', c: M[c], x: x - HP[0], y: y - HP[1], w: w ?? 1, h: h ?? 1 }));
const torso = [
  '....iiiiiiii....',
  '..BbbbbssBBbbii.',
  '.BBbbbbbBBbbbbi.',
  'BBbbbbbbBBbbbbbi',
  'BBbbbbbBBbbbbbbb',
  '.BBbbbbBBbbbbbB.',
  '..BBbbBBbbbbBB..',
  '..BBbbBBbbbbb...',
  '...BBBBbbbbii...',
  '...BBBBbbbbi....',
  '...BBbbBbbbb....',
  '...BBBbbBbbb....',
  '...BBBBbbbbb....',
  '....YYyyyyyy....'];
const R = (c: string, x: number, y: number, w: number, h: number) => ({ t: 'rect', c, x, y, w, h });
const L = (c: string, p: number[], w: number) => ({ t: 'line', c, p, w });
const legP = (s: 'F' | 'B', px: number, z: number) => { const F = s === 'F'; return [
  { id: 'thigh' + s, parent: 'hip', pivot: [px, 0], z, shapes: [R(F ? 'pants' : 'pantsDark', -2, -1, 4, 7), ...(F ? [R('pantsLight', 1, 0, 1, 6)] : [])] },
  { id: 'shin' + s, parent: 'thigh' + s, pivot: [0, 5.7], z: z + 1, shapes: [R(F ? 'pants' : 'pantsDark', -2, -0.5, 4, 5), R(F ? 'pantsLight' : 'pants', F ? 1 : -2, 0, 1, 4.5), R(F ? 'wrap' : 'wrapDark', -1.5, 4, 3, 1.5)] },
  { id: 'foot' + s, parent: 'shin' + s, pivot: [0, 5.7], z: z + 2, shapes: [R(F ? 'shoe' : 'shoeDark', -2, -1, 5, 2), R(F ? 'shoe' : 'shoeDark', 3, 0, 1, 1), R(F ? 'sole' : 'bandDark', -2, 1, 6, 1)] }]; };
const SL = 16; // chiều dài lò xo ở tư thế gốc
const coil: any[] = [R('springDark', -1.5, 0, 3, SL), { t: 'repeat', nx: 1, ny: 5, dx: 0, dy: 3.2, shapes: [{ t: 'poly', c: 'spring', p: [-2, 0.4, 2, 1.2, 2, 2.8, -2, 2] }] }];
const parts: any[] = [
  { id: 'hip', pivot: [0, -13], z: 0, shapes: [] },
  { id: 'tailB2', parent: 'tailB1', pivot: [0, 6], z: 3, shapes: [R('bandDark', -1, -0.5, 2, 6)] },
  { id: 'tailB1', parent: 'head', pivot: [-4, -8], z: 4, shapes: [R('bandDark', -1, 0, 2, 6.5)] },
  { id: 'tailA2', parent: 'tailA1', pivot: [0, 6], z: 5, shapes: [R('band', -1, -0.5, 2, 6), R('band', -1, 5.5, 1, 1)] },
  { id: 'tailA1', parent: 'head', pivot: [-4, -8], z: 6, shapes: [R('band', -1, 0, 2.6, 6.5)] },
  { id: 'armB', parent: 'torso', pivot: [4, -9.5], z: 8, shapes: [L('shirtDark', [0, 0, 0, 2.4], 4), R('skinDark', -1.5, 3.5, 3, 2)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 5], z: 9, shapes: [L('wrapDark', [0, 0, 0, 3], 3), R('skin', -2, 4, 4, 3), R('skinDark', -2, 4, 1, 3)] },
  ...legP('B', -2, 10), ...legP('F', 1.5, 20),
  { id: 'torso', parent: 'hip', pivot: [0, 0], z: 26, shapes: spr(torso, 7, 12, M) },
  { id: 'watch', parent: 'torso', pivot: [3, 1], z: 27, shapes: [R('ironLight', -1, 0, 3, 3), R('dot', 0, 1, 1, 1)] },
  { id: 'head', parent: 'torso', pivot: [1, -10], z: 30, shapes: spr(head, HP[0], HP[1], M) },
  { id: 'eyes', parent: 'head', pivot: [0, 0], z: 31, shapes: face([[8, 12, 'e', 1, 2], [12, 12, 'e', 1, 2], [7, 11, 'k', 2, 1], [12, 11, 'k', 2, 1], [10, 15, 's', 3, 1]]) },
  { id: 'eyesShut', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face([[7, 13, 'e', 2, 1], [12, 13, 'e', 2, 1], [7, 11, 'k', 2, 1], [12, 11, 'k', 2, 1]]) },
  { id: 'eyesFierce', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face([[8, 12, 'e', 1, 2], [12, 12, 'e', 1, 2], [7, 11, 'k', 2, 1], [9, 12, 'k'], [11, 12, 'k'], [12, 11, 'k', 2, 1], [9, 15, 'e', 4, 1], [10, 15, 'w', 2, 1]]) },
  { id: 'eyesHurt', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face([[7, 12, 'e'], [8, 13, 'e'], [13, 12, 'e'], [12, 13, 'e'], [10, 15, 'e', 2, 1]]) },
  { id: 'spring', pivot: [0, 0], z: 40, shapes: coil },
  { id: 'weight', pivot: [0, 0], z: 41, outline: true, shapes: spr(['...ll...', '.lmmmmm.', 'lllmmmmd', 'yyyyyyyY', 'yyyyyyyY', 'lmmmmmdd', '.mmmddd.', '..dddd..'], 4, 4, M) },
  { id: 'armF', parent: 'torso', pivot: [-3, -9.5], z: 43, outline: true, shapes: [L('shirt', [0, 0, 0, 2.6], 4.4), R('shirtLight', -1, -2, 2, 2), R('skin', -1.5, 4, 3, 2)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 5], z: 44, shapes: [L('wrap', [0, 0, 0, 3], 3.4), R('wrapDark', -1.5, 1.5, 3, 1), R('skin', -2, 4, 4, 3), R('skinDark', -2, 6, 3, 1)] },
  { id: 'cup', parent: 'foreF', pivot: [0, 6], z: 45, hidden: true, shapes: [R('ironLight', -2, -1, 4, 5), R('iron', 1, -1, 1, 5), R('band', -2, 3, 4, 1)] },
];
/** wx, wy: tâm quả nặng so với điểm neo. */
const rest: Pose = { hx: 0, hy: 1, T: 7, ty: 0, hd: 0, hdx: 0, hdy: 0, af: 128, ff: 112, ab: 58, fb: -42, fx: 5, fy: 0, fa: 0, bx: -5, by: 0, ba: 0, wx: -15, wy: -5, free: 0 };
const A: Record<string, Anim> = {}; const groups: string[][] = [];
const add = (n: string, a: Anim) => { A[n] = a; groups.push([n]); };
const move = (n: string, s: [number, any[], any?], a: [number, any[], any?], r: [number, any[], any?]) => {
  const mk = (ph: string, [ticks, ks, x]: any): Anim => ({ ticks, phase: ph, step: 2, wave: 0.6, ...(x ?? {}), keys: ks.map(([t, p, e]: any) => ({ t, p, e: e ?? 'out' })) });
  A[n + '.startup'] = mk('startup', s); A[n + '.active'] = mk('active', a); A[n + '.recovery'] = mk('recovery', r); groups.push([n + '.startup', n + '.active', n + '.recovery']);
};
const fierce: [number, any][] = [[0, { eyes: false, eyesFierce: true }]], hurt: [number, any][] = [[0, { eyes: false, eyesHurt: true }]], shut: [number, any][] = [[0, { eyes: false, eyesShut: true }]];
const back = (t: number): [number, any][] => [[0, { eyes: false, eyesFierce: true }], [t, { eyesFierce: false, eyes: true }]];
const slash = (t: number, life: number, x: number, y: number, r: number, a0: number, a1: number, w = 5) => ({ t, life, kind: 'slash', c: 'arc', x, y, r, a0, a1, w });
const dust = (t: number, life: number, x: number, n: number, dir: number) => ({ t, life, kind: 'dust', c: 'dust', x, y: 0, n, dir });
add('idle', { ticks: 152, step: 8, loop: true, keys: [
  { t: 0, p: {} }, { t: 19, p: { wy: -8 } }, { t: 38, p: { hy: 2, T: 9, af: 132, ff: 116, ab: 62, fb: -38, wy: -4 } }, { t: 57, p: { hy: 1.5, wy: -7 } }, { t: 64, p: { hy: 2, T: 9, af: 126, ff: 108, wx: -16, wy: -4 }, e: 'out' }, { t: 80, p: { af: 142, ff: 134, wx: -18, wy: -17 }, e: 'in' }, { t: 90, p: { hy: 2, af: 130, ff: 112, wx: -16, wy: -4 }, e: 'out' }, { t: 96, p: { wy: -8 }, e: 'in' }, { t: 104, p: { wy: -4 } }, { t: 114, p: { hy: 2, T: 9, af: 131, ff: 115, ab: 62, fb: -36, wy: -4 } }, { t: 133, p: { hy: 1.5, wy: -7 } }],
  show: [[0, { eyes: true, eyesShut: false }], [56, { eyes: false, eyesShut: true }], [64, { eyes: true, eyesShut: false }]] });
const run = runner(2.3, 20, 6, 6.6, 5.5);
add('run', { ticks: 20, step: 2, loop: true, vx: 2.3, keys: [{ t: 0, p: {} }], show: [[0, { eyes: true }]], events: [dust(5, 6, -7, 4, -1), dust(15, 5, -7, 4, -1)],
  fn: (t, p) => { const [f, b] = run(t); const w = (t / 20) * Math.PI * 2, s = Math.cos(w - 0.35); const bob = Math.cos(((t - 2) / 10) * Math.PI * 2), late = Math.cos(((t - 5) / 10) * Math.PI * 2);
    return { ...p, hx: 1, hy: 0.4 + 1.4 * bob, T: 20 + 3 * bob, hd: 4, hdx: 1, hdy: bob > 0.6 ? 1 : 0, fx: f[0] + 1, fy: Math.max(0, f[1]), fa: f[2], bx: b[0] + 1, by: Math.max(0, b[1]), ba: b[2], af: 140 + 22 * s, ff: 128 + 30 * s, ab: 90 - 50 * s, fb: 20 - 40 * s, wx: -22 - 2 * s, wy: -12 + 3 * late }; } });
add('jump', { ticks: 16, step: 4, vy: -4, vx: 1, keys: [
  { t: 0, p: { hy: -1, T: 10, af: 60, ff: 40, ab: -50, fb: -80, fx: 4, fy: 1, fa: 50, bx: -4, by: 0, ba: 60, free: 1, wx: -4, wy: -3 } },
  { t: 8, p: { hy: -1, T: 8, af: 100, ff: 90, ab: -30, fb: -70, fx: 6, fy: 7, fa: 15, bx: -5, by: 2, ba: 60, free: 1, wx: -7, wy: -1 } }] });
add('fall', { ticks: 16, step: 4, loop: true, vy: 4, vx: 3, keys: [
  { t: 0, p: { hy: -2, T: 0, af: 190, ff: 230, ab: -10, fb: -50, fx: 5, fy: 4, fa: 15, bx: -5, by: 3, ba: 35, free: 1, wx: -21, wy: -44 } },
  { t: 8, p: { hy: -2, T: 1, af: 196, ff: 236, ab: -16, fb: -58, fx: 5, fy: 5, fa: 20, bx: -6, by: 3, ba: 40, free: 1, wx: -20, wy: -47 } }] });
const G: Pose = { hx: -2, hy: 3, T: 4, hd: 6, hdx: -1, hdy: 1, af: 62, ff: -20, ab: 30, fb: -50, fx: 5, bx: -7, wx: 17, wy: -19 };
add('guard', { ticks: 24, step: 2, keys: [{ t: 0, p: { ...G, hy: 2, af: 70, ff: -10, wx: 14, wy: -14 }, e: 'out' }, { t: 2, p: G }, { t: 24, p: { ...G, hy: 3.4 } }], show: fierce });
add('blockstun', { ticks: 16, step: 2, keys: [{ t: 0, p: { ...G, hx: -5, T: -8, hdx: 0, bx: -10, fx: 3, wx: 8, wy: -23 }, e: 'out' }, { t: 16, p: { ...G, hx: -4, T: 0, fx: 3, bx: -9, wx: 12 } }], show: shut, events: [dust(0, 10, -10, 4, -1)] });
add('guardbreak', { ticks: 48, step: 4, keys: [
  { t: 0, p: { hx: -2, T: -18, hd: -10, af: 200, ff: 235, ab: -40, fb: -80, fx: 4, bx: -7, wx: -14, wy: -44 } }, { t: 8, p: { hx: -4, T: -24, hd: -14, af: 210, ff: 245, ab: -50, fb: -95, fx: 4, bx: -8, wx: -24, wy: -36 }, e: 'io' },
  { t: 18, p: { hx: 0, hy: 4, T: 28, hd: 14, hdy: 1, af: 98, ff: 88, ab: 90, fb: 82, fx: 5, bx: -5, wx: 9, wy: -4 }, e: 'io' }, { t: 32, p: { hx: -1, hy: 5, T: 32, hd: 18, hdy: 1, af: 90, ff: 82, ab: 84, fb: 76, fx: 5, bx: -5, wx: 10, wy: -4 }, e: 'io' }, { t: 48, p: { hy: 3, T: 22, hd: 8, af: 98, ff: 88, ab: 84, fb: 60, fx: 5, bx: -5, wx: 7, wy: -4 } }], show: hurt });
add('hitstun', { ticks: 24, step: 3, keys: [
  { t: 0, p: { hx: -3, T: -20, hd: -12, af: 60, ff: 20, ab: 20, fb: -20, fx: 5, fy: 1, fa: -15, bx: -6, wx: 14, wy: -10 }, e: 'out' }, { t: 4, p: { hx: -4, hy: 2, T: -24, hd: -14, af: 70, ff: 40, ab: 30, fb: 0, fx: 5, fy: 1, fa: -18, bx: -7, wx: 16, wy: -16 }, e: 'io' },
  { t: 14, p: { hx: -2, hy: 4, T: 18, hd: 8, hdy: 1, af: 80, ff: 40, ab: 70, fb: 20, fx: 5, bx: -7, wx: 12, wy: -4 } }, { t: 24, p: { hx: -2, hy: 4, T: 16, hd: 7, af: 82, ff: 44, ab: 72, fb: 24, fx: 5, bx: -7, wx: 11, wy: -4 } }], show: hurt });
const K: Pose = { hx: -6, hy: 8, T: -90, hd: -90, hdx: 2, hdy: 1, af: -38, ff: 2, ab: 160, fb: 175, fx: 6, fy: 2, fa: -80, bx: 4, by: 0, ba: -70, free: 1, wx: 21, wy: -4 };
add('ko', { ticks: 48, step: 3, keys: [
  { t: 0, p: { hx: -2, T: -18, hd: -12, af: 20, ff: -20, ab: 10, fb: -20, fx: 5, fy: 2, fa: -20, bx: -4, free: 1, wx: 14, wy: -26 }, e: 'lin' },
  { t: 8, p: { hx: -4, hy: 4, T: -52, hd: -44, af: -10, ff: -50, ab: -30, fb: -60, fx: 6, fy: 7, fa: -50, bx: 0, by: 2, ba: -30, free: 1, wx: 16, wy: -36 }, e: 'in' },
  { t: 14, p: { ...K, hy: 8.5, T: -88, hd: -86, af: -40, ff: -50, fy: 9, by: 5, wx: 20, wy: -20 }, e: 'out' }, { t: 18, p: { ...K, hy: 6.5, T: -92, hd: -92, fy: 5, by: 2, wx: 21, wy: -4 }, e: 'in' }, { t: 21, p: { ...K, wy: -7 }, e: 'in' }, { t: 24, p: K }, { t: 48, p: K }],
  show: [[0, { eyes: false, eyesHurt: true }], [18, { eyesHurt: false, eyesShut: true }]], events: [dust(15, 9, -14, 6, -1), dust(18, 8, 18, 4, 1)] });
// ── đứng dậy, đổi người, đỡ đúng lúc ──
add('getup', { ticks: 24, step: 2, keys: [
  { t: 0, p: K, e: 'in' }, { t: 6, p: { ...K, T: -60, hd: -40, hy: 8, af: 20, ff: 20, wx: 19, wy: -4 } }, { t: 9, p: { hx: -3, hy: 7, T: 2, hd: 6, af: 60, ff: 50, ab: 90, fb: 70, fx: 5, bx: -6, wx: 13, wy: -4 }, e: 'io' },
  { t: 16, p: { hx: -1, hy: 5, T: 24, hd: 10, af: 100, ff: 90, ab: 80, fb: 30, fx: 5, bx: -5, wx: -2, wy: -7 }, e: 'io' }, { t: 24, p: {} }],
  show: [[0, { eyes: false, eyesShut: true }], [12, { eyesShut: false, eyes: true }]], events: [dust(8, 8, -6, 3, -1)] });
add('tag_in', { ticks: 14, step: 2, vx: 3, keys: [
  { t: 0, p: { hx: -3, hy: 4, T: 32, hd: 6, af: 160, ff: 170, ab: 40, fb: -10, fx: 6, bx: -8, wx: -27, wy: -14 }, e: 'out' }, { t: 5, p: { hx: 1, hy: 4, T: -6, hd: -2, af: 140, ff: 130, ab: 40, fb: -60, fx: 8, bx: -6, wx: -21, wy: -10 }, e: 'io' }, { t: 14, p: {} }],
  show: back(8), events: [dust(0, 7, -9, 5, -1), dust(4, 8, 8, 5, 1)] });
add('tag_out', { ticks: 14, step: 2, vx: -3, keys: [
  { t: 0, p: {}, e: 'out' }, { t: 5, p: { hx: -2, hy: 4, T: -8, hd: -4, af: 100, ff: 90, ab: 40, fb: -30, fx: 5, bx: -7, wx: -6, wy: -4 }, e: 'out' }, { t: 14, p: { hx: -5, hy: 0, T: -18, hd: -6, af: 60, ff: 40, ab: -10, fb: -60, fx: 3, fy: 5, bx: -8, by: 3, ba: 50, free: 1, wx: 10, wy: -12 } }],
  show: [[0, { eyes: true }]], events: [dust(4, 8, 6, 5, 1)] });
add('parry', { ticks: 7, step: 1, kick: 2, keys: [{ t: 0, p: { ...G, hx: 1, hy: 2, T: 12, hd: 0, af: 40, ff: -40, fx: 8, wx: 21, wy: -26 }, e: 'out' }, { t: 3, p: { ...G, hx: 0, T: 9, hd: 2, af: 48, ff: -30, fx: 7, wx: 20, wy: -23 }, e: 'io' }, { t: 7, p: G }], show: fierce });
const D: Pose = { hx: 1, hy: 6, T: 56, hd: 12, hdx: 1, hdy: 2, af: 170, ff: 180, ab: 40, fb: -10, fx: 9, bx: -10, ba: 40, wx: -26, wy: -13 };
add('dodge', { ticks: 22, step: 2, vx: 3, keys: [
  { t: 0, p: { ...D, hy: 4, T: 34, fx: 6, bx: -8, wx: -22, wy: -8 }, e: 'out' }, { t: 3, p: D, e: 'lin' }, { t: 14, p: { ...D, T: 50, wy: -9 }, e: 'io' }, { t: 18, p: { hx: 0, hy: 5, T: 22, hd: 5, af: 120, ff: 100, ab: 60, fb: 10, fx: 8, fa: -8, bx: -8, wx: -8, wy: -4 }, e: 'io' }, { t: 22, p: { hy: 2, T: 10 } }],
  show: back(18), events: [dust(0, 8, -10, 6, -1), dust(8, 7, -11, 4, -1), dust(16, 6, 8, 4, 1)] });

// ── chuỗi đòn: quả nặng đi sau tay một nhịp ──
const w1: Pose = { hx: -3, hy: 3, T: -12, hd: -2, af: 170, ff: 195, ab: 30, fb: -10, fx: 5, bx: -8, wx: -30, wy: -14 };
const h1: Pose = { hx: 3, hy: 3, T: 20, hd: 4, hdx: 1, af: 6, ff: 0, ab: 150, fb: 180, fx: 9, bx: -8, ba: 25, wx: 31, wy: -17 };
move('attack', [8, [[0, { ...w1, hx: -1, T: 0, af: 150, ff: 150, wx: -22, wy: -5 }], [5, w1, 'lin'], [8, { ...w1, T: -14, wx: -31, wy: -18 }]], { show: fierce }],
  [3, [[0, h1], [3, { ...h1, af: 12, ff: 8, wx: 31, wy: -14 }]], { step: 1, vx: 1, kick: 3, show: fierce, events: [slash(0, 5, 3, -17, 33, -48, 4, 6), dust(0, 5, -9, 3, -1)] }],
  [12, [[0, { ...h1, af: 14, ff: 12, wx: 29, wy: -11 }], [5, { hx: 4, hy: 3, T: 22, hd: 6, af: 50, ff: 44, ab: 110, fb: 80, fx: 9, bx: -6, wx: 20, wy: -4 }, 'io'], [9, { hx: 1, hy: 2, T: 12, af: 100, ff: 90, fx: 6, wx: 2, wy: -7 }, 'io'], [12, { wx: -11 }]], { show: back(8), events: [slash(-3, 5, 3, -17, 33, -48, 4, 6)] }]);
const w2: Pose = { hx: -2, hy: 5, T: 24, hd: 8, af: 140, ff: 150, ab: 20, fb: -30, fx: 6, bx: -8, wx: -26, wy: -4 };
const h2: Pose = { hx: 4, hy: 2, T: 12, hd: -2, af: -6, ff: -12, ab: 130, fb: 160, fx: 10, bx: -8, ba: 30, wx: 33, wy: -22 };
move('attack2', [9, [[0, { ...w2, T: 16, af: 120, ff: 120, wx: -14 }], [5, w2, 'lin'], [9, { ...w2, hy: 6, wx: -28 }]], { show: fierce }],
  [3, [[0, h2], [3, { ...h2, T: 6, af: -30, ff: -36, wx: 29, wy: -33 }]], { step: 1, vx: 1, kick: 3, show: fierce, events: [slash(0, 5, 4, -18, 34, 32, -12, 6), dust(0, 5, -9, 3, -1)] }],
  [13, [[0, { ...h2, T: 4, af: -36, ff: -48, wx: 25, wy: -39 }], [5, { hx: 2, hy: 0, T: -6, hd: -4, af: -100, ff: -120, ab: 100, fb: 80, fx: 7, bx: -6, wx: -6, wy: -50 }, 'io'], [9, { hx: 1, hy: 1, T: 0, af: 200, ff: 180, fx: 6, wx: -24, wy: -24 }, 'in'], [13, { wx: -16, wy: -4 }]].map((k: any, i) => (i === 1 ? [k[0], { ...k[1], af: -120, ff: -130 }, k[2]] : i === 2 ? [k[0], { ...k[1], af: -190, ff: -190 }, k[2]] : i === 3 ? [k[0], { ...k[1], af: -232, ff: -248 }] : k)), { show: back(8), events: [slash(-3, 5, 4, -18, 34, 32, -12, 6)] }]);
const w3: Pose = { hx: -4, hy: 1, T: -20, hd: -4, af: -130, ff: -150, ab: 10, fb: -30, fx: 6, fy: 3, fa: -20, bx: -8, wx: -29, wy: -38 };
const h3: Pose = { hx: 5, hy: 5, T: 32, hd: 8, hdx: 1, hdy: 1, af: 6, ff: 12, ab: 20, fb: 10, fx: 12, bx: -9, ba: 38, wx: 35, wy: -14 };
move('attack3', [13, [[0, { ...w3, hx: 0, T: 8, fy: 0, af: -260, ff: -250, wx: -20, wy: -5 }], [4, { ...w3, hx: 1, T: 4, fy: 0, af: -40, ff: -60, wx: 16, wy: -48 }].map((v: any, i) => (i ? { ...v, af: -200, ff: -190, wx: -31, wy: -18 } : v)), [9, w3, 'lin'], [13, { ...w3, hx: -5, T: -23, af: -122, ff: -140, wx: -26, wy: -46 }]], { show: fierce }],
  [4, [[0, h3], [4, { ...h3, hy: 6, T: 36, af: 22, ff: 30, wx: 34, wy: -5 }]], { step: 1, vx: 2, kick: 4, show: fierce, events: [slash(0, 6, 5, -16, 36, -78, 8, 8), dust(1, 8, 28, 5, 1), dust(0, 8, -9, 4, -1)] }],
  [19, [[0, { ...h3, hy: 6, T: 36, af: 24, ff: 32, wx: 34, wy: -4 }], [8, { hx: 5, hy: 6, T: 38, hd: 12, hdy: 1, af: 50, ff: 48, ab: 80, fb: 70, fx: 11, bx: -7, ba: 10, wx: 28, wy: -4 }, 'io'], [14, { hx: 2, hy: 3, T: 22, af: 96, ff: 84, fx: 7, bx: -5, wx: 8, wy: -7 }, 'io'], [19, { wx: -10 }]], { step: 2, show: [[0, { eyes: false, eyesFierce: true }], [6, { eyesFierce: false, eyesShut: true }], [14, { eyesShut: false, eyes: true }]], events: [slash(-4, 6, 5, -16, 36, -78, 8, 8), dust(-3, 9, 28, 5, 1), dust(-3, 9, 34, 3, -1)] }]);
const aw: Pose = { hy: -2, T: -10, hd: -4, af: -120, ff: -130, ab: 20, fb: -30, fx: 5, fy: 7, fa: 10, bx: -4, by: 6, ba: 50, free: 1, wx: -14, wy: -50 };
const ah: Pose = { hx: 1, hy: -2, T: 34, hd: 10, af: 40, ff: 48, ab: 200, fb: 220, fx: 5, fy: 6, fa: 25, bx: -8, by: 8, ba: 70, free: 1, wx: 23, wy: -5 };
move('air', [8, [[0, { ...aw, T: 0, af: -200, ff: -200, wx: -26, wy: -20 }], [5, aw, 'lin'], [8, { ...aw, wx: -17, wy: -49 }]], { vy: 1, show: fierce }],
  [5, [[0, ah], [5, { ...ah, af: 78, ff: 84, wx: 11, wy: 2 }]], { step: 1, vy: 2, show: fierce, events: [slash(0, 6, 3, -17, 29, -55, 74, 7)] }],
  [10, [[0, { ...ah, af: 84, ff: 90, wx: 8, wy: 2 }], [10, { hy: -2, T: 8, af: 120, ff: 112, ab: 10, fb: -40, fx: 5, fy: 4, bx: -5, by: 3, ba: 35, free: 1, wx: -14, wy: -2 }]], { vy: 3 }]);
// ── chiêu ──
const pr: Pose = { hx: -5, hy: 5, T: -24, hd: -6, af: 150, ff: 185, ab: 160, fb: 185, fx: 7, fy: 1, fa: -12, bx: -9, wx: 12, wy: -16 };
move('skill1', [14, [[0, { ...w1, T: -4 }], [4, w1, 'in'], [8, { ...h1, wx: 70, wy: -18 }, 'out'], [12, { ...h1, T: 24, wx: 128, wy: -14 }, 'lin'], [14, { ...h1, T: 24, wx: 129, wy: -10 }]], { show: fierce, events: [dust(6, 7, -9, 4, -1), dust(12, 6, 128, 4, 1)] }],
  [10, [[0, { ...h1, hx: 0, T: 0, af: 20, ff: 10, wx: 128, wy: -18 }, 'out'], [4, { ...pr, T: -18, wx: 78, wy: -20 }, 'lin'], [10, { ...pr, wx: 26, wy: -20 }]], { step: 1, vx: -1, show: fierce, events: [slash(0, 5, 96, -18, 38, -30, 30, 5), slash(3, 5, 56, -18, 32, -30, 30, 5), slash(6, 5, 24, -18, 26, -30, 30, 5), dust(0, 9, 8, 5, 1)] }],
  [15, [[0, { ...pr, wx: 18, wy: -18 }], [5, { ...pr, T: -14, hy: 4, af: 140, ff: 160, wx: -12, wy: -5 }, 'io'], [15, {}]], { step: 3, show: back(9) }]);
const cs: Pose = { hx: -4, hy: 6, T: 14, hd: 6, hdy: 1, af: 150, ff: 185, ab: 40, fb: -40, fx: 6, bx: -9, ba: 30, wx: -27, wy: -10 };
const cr: Pose = { hx: 2, hy: 5, T: 52, hd: 12, hdx: 2, hdy: 2, af: 176, ff: 186, ab: 20, fb: -60, fx: 10, bx: -10, ba: 45, wx: -34, wy: -19 };
move('skill2', [16, [[0, { ...cs, hy: 3, T: 8 }], [8, cs, 'lin'], [16, { ...cs, hx: -5, hy: 7, T: 18, wx: -28, wy: -12 }]], { show: fierce, events: [dust(4, 7, -10, 3, -1), dust(11, 6, -10, 4, -1)] }],
  [16, [[0, cr]], { step: 2, vx: 6, show: fierce, fn: (t: number, p: Pose) => { const s = Math.sin((t / 8) * Math.PI * 2); return { ...p, hy: 5 + 0.8 * Math.cos((t / 4) * Math.PI * 2), fx: 2 + 9 * Math.cos((t / 8) * Math.PI * 2), fy: Math.max(0, -5 * s), fa: s > 0 ? 10 : 40, bx: 0 - 9 * Math.cos((t / 8) * Math.PI * 2), by: Math.max(0, 5 * s), ba: s < 0 ? 10 : 40, wy: -19 + 2 * s, free: 1 }; }, events: [slash(0, 8, 2, -16, 22, -62, 42, 4), slash(8, 8, 2, -16, 22, -62, 42, 4), dust(0, 8, -10, 6, -1), dust(8, 8, -10, 6, -1)] }],
  [18, [[0, { ...cr, fx: 12, fa: -10, bx: -7, ba: 10, wx: -24, wy: -14 }], [6, { hx: 0, hy: 5, T: -8, hd: -2, af: 60, ff: 30, ab: 40, fb: 0, fx: 11, fa: -12, bx: -6, wx: 20, wy: -10 }, 'io'], [12, { hx: 0, hy: 4, T: 6, af: 90, ff: 80, fx: 8, wx: 6, wy: -4 }, 'io'], [18, {}]], { show: back(9), events: [dust(0, 9, 12, 6, 1)] }]);
const orbit = (t: number, p: Pose): Pose => { const spin = t < 38; const a = (t / 16) * Math.PI * 2 - Math.PI * 0.55; const r = 26 + Math.min(20, t * 1.6);
  if (spin) return { ...p, T: 4 * Math.cos(a), af: -90 + 12 * Math.cos(a), ff: -90 + 26 * Math.cos(a), ab: -80, fb: -96, wx: Math.cos(a) * r, wy: -40 + Math.sin(a) * 13 };
  const k = Math.min(1, (t - 38) / 1.5); return { ...p, hx: 3, hy: 7, T: 38, hd: 10, hdy: 1, af: 30, ff: 46, ab: 40, fb: 50, fx: 11, bx: -9, ba: 30, wx: 22, wy: -20 + 16 * k }; };
move('ultimate', [18, [[0, { T: 0, af: -240, ff: -240, wx: -20 }], [9, { hy: 1, T: -10, hd: -6, af: -118, ff: -96, ab: -70, fb: -100, fx: 7, bx: -7, wx: -5, wy: -58 }, 'lin'], [18, { hy: 0, T: -12, hd: -8, af: -116, ff: -94, ab: -72, fb: -102, fx: 7, bx: -7, wx: -5, wy: -62 }]], { step: 3, show: shut }],
  [46, [[0, { hy: 3, fx: 8, bx: -8 }]], { step: 3, show: fierce, fn: orbit, events: [slash(2, 9, 0, -36, 34, -165, -8, 4), slash(18, 9, 0, -36, 34, -165, -8, 4), slash(38, 8, 2, -10, 50, -110, 0, 9), slash(38, 8, -2, -10, 50, -70, -180, 9), dust(38, 8, 24, 8, 1), dust(38, 8, 18, 8, -1), dust(4, 9, 8, 4, 1), dust(4, 9, -8, 4, -1)] }],
  [22, [[0, { hx: 3, hy: 7, T: 38, hd: 10, hdy: 1, af: 30, ff: 46, ab: 40, fb: 50, fx: 11, bx: -9, ba: 30, wx: 22, wy: -4 }], [9, { hx: 3, hy: 7, T: 40, hd: 14, hdy: 1, af: 50, ff: 60, ab: 60, fb: 60, fx: 10, bx: -8, ba: 10, wx: 20, wy: -4 }, 'io'], [22, { wx: -8 }]], { step: 3, show: [[0, { eyes: false, eyesFierce: true }], [6, { eyesFierce: false, eyesShut: true }], [18, { eyesShut: false, eyes: true }]] }]);
move('assist', [12, [[0, { ...w3, T: -8, af: -150, ff: -170, fy: 0, wx: -30, wy: -22 }], [6, w3, 'lin'], [12, { ...w3, T: -23, wx: -24, wy: -47 }]], { vx: 2, show: fierce, events: [dust(0, 7, 6, 4, 1)] }],
  [8, [[0, { ...h1, T: 26, wx: 114, wy: -20 }, 'out'], [3, { ...pr, T: -14, wx: 76, wy: -22 }, 'lin'], [8, { ...pr, wx: 26, wy: -20 }]], { step: 1, show: fierce, events: [slash(0, 4, 84, -20, 36, -34, 34, 5), slash(3, 4, 44, -20, 30, -34, 34, 5), slash(0, 7, 0, -18, 40, 145, 215, 5), dust(0, 8, 8, 5, 1)] }],
  [16, [[0, { ...pr, wx: 18, wy: -18 }], [6, { ...pr, T: -12, hy: 4, af: 140, ff: 160, wx: -12, wy: -5 }, 'io'], [16, {}]], { step: 3, show: back(9) }]);
const noW = { weight: false, spring: false };
move('tool', [8, [[0, { af: 110, ff: 60 }], [5, { hx: -2, hy: 2, T: -10, af: 190, ff: 235, ab: 40, fb: -10, fx: 5, bx: -7 }], [8, { hx: -2, hy: 2, T: -11, af: 194, ff: 240, ab: 40, fb: -10, fx: 5, bx: -7 }]], { show: [[0, noW]] }],
  [4, [[0, { hx: 3, hy: 2, T: 18, hd: 3, af: 6, ff: -4, ab: 150, fb: 170, fx: 9, bx: -7, ba: 15 }], [4, { hx: 3, hy: 2, T: 18, hd: 3, af: 10, ff: 2, ab: 150, fb: 170, fx: 9, bx: -7, ba: 15 }]], { show: [[0, { ...noW, eyes: false, eyesFierce: true }]] }],
  [12, [[0, { hx: 3, hy: 2, T: 18, af: 12, ff: 4, ab: 150, fb: 170, fx: 9, bx: -7 }, 'io'], [12, {}]], { step: 3, show: [[0, noW]] }]);
move('flask', [26, [[0, { af: 90, ff: 40 }], [8, { T: 2, af: 70, ff: -10, fb: 60 }, 'io'], [14, { T: -8, hd: -8, af: 28, ff: -80, ab: 110, fb: 60 }, 'io'], [26, { T: -12, hd: -14, af: 22, ff: -94, ab: 110, fb: 60 }]], { step: 4, show: [[0, { ...noW, cup: true }], [12, { eyes: false, eyesShut: true }]] }],
  [2, [[0, { T: -13, hd: -15, af: 20, ff: -98, ab: 110, fb: 60 }]], { step: 2, show: [[0, { ...noW, cup: true, eyes: false, eyesShut: true }]] }],
  [14, [[0, { T: -10, hd: -10, af: 26, ff: -86, ab: 110, fb: 60 }, 'io'], [6, { hy: 2, T: 5, af: 70, ff: 10, fb: 50 }, 'io'], [14, {}]], { step: 3, show: [[0, { ...noW, cup: true, eyes: false, eyesShut: true }], [6, { eyesShut: false, eyes: true }]] }]);

const headAt = (p: Pose): [number, number] => { const q = rot(1, -10, p.T!), h = rot(-4, -8, p.hd!); return [p.hx! + q[0] + h[0], -13 + p.hy! + q[1] + h[1]]; };
const tail = (ids: string[], hang: number, rate: number[], period: number) => ({ ids, at: headAt, rate, hang, drag: 1.2, wave: 16, period, lo: -999, hi: 999, len: 6, parentAngle: (p: Pose) => p.hd! });
const q1 = (n: number) => Math.round(n * 10) / 10;
const def: Def = {
  rest, legs: { hipY: -13, fx: 1.5, bx: -2, l1: 5.7, l2: 5.7, ank: -2, slide: 3 }, neck: [1, -10], sh: { f: [-3, -9.5], b: [4, -9.5], u: 5, l: 6 },
  chains: [tail(['tailA1', 'tailA2'], 50, [0.4, 0.24], 50.6), tail(['tailB1', 'tailB2'], 26, [0.32, 0.2], 38)],
  extra: (p, w) => { const [x, y] = w.hand; const wx = p.wx!, wy = p.wy!; const d = Math.hypot(wx - x, wy - y); const len = Math.max(1, d - 2); return { spring: { x: q1(x), y: q1(y), r: q1(Math.atan2(-(wx - x), wy - y) * 180 / Math.PI), sy: Math.round((len / SL) * 100) / 100 }, weight: { x: q1(wx), y: q1(wy) } }; },
  anims: A, groups,
  file: { key: 'actor/quang', note: 'Quang, khoa Vật lý. weight (quả nặng) và spring (lò xo) gắn thẳng vào điểm neo: spring đặt ở bàn tay trước, r và sy kéo tới quả nặng; đổi tay hoặc quả nặng thì phải đổi cả hai. tailA/tailB = đuôi băng trán trễ nhịp; eyes* = bốn nét mặt.', size: [208, 84], anchor: [64, 74], hitbox: [15, 31], palette: pal, parts },
  out: `${ROOT}/assets/gfx/rigs/actor/quang.rig.json`,
};
if (process.argv[1]?.endsWith('quang.ts')) build(def);
