// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/** LAM, Môi trường: mũ trùm, túi gom tròn to vác sau vai, găng dài tới khuỷu, cuộn dây ở hông; đánh bằng dây leo rất dài. */
import { B, FACE, FIERCE, H, L, OK, P, R, SHUT, common, dust, eyes, face, flask, legParts, make, slash, type Pose } from './kit';
const pal = {
  main: '#6a6cd4', dark: '#4447a0', light: '#a3a6f4', deep: '#2f3278', green: '#2c9a60', greenDark: '#1f7a4a', greenLight: '#6fd69c', mint: '#a9e6c4', red: '#d8505a', cream: '#f4eedc',
  hair: '#5a3f4a', hairLight: '#8d6470', skin: '#f0c8a0', skinDark: '#cf9872', blush: '#e88f80', eye: '#1e1630', eyeLight: '#5b4460', white: '#fbf6ea', vine: '#3fae62', vineLight: '#9be08a', vineDark: '#22693f', arc: '#cdeedd', dust: '#8e9bb3',
};
const M = { v: 'main', V: 'dark', u: 'light', d: 'deep', c: 'cream', r: 'red', g: 'greenDark' }, Hr = { h: 'hair', l: 'hairLight' };
const coat = ['.VVvvvvu.', 'VVvvvvvcu', 'VVvvvvvcu', 'VVvvvvvcu', 'VVvvvvrcu', 'VVvvvvvcu', 'VVvvvvvcu'];
const parts = [
  { id: 'bag', parent: 'torso', pivot: [-4, -9], z: 4, shapes: B({ g: 'green', G: 'greenDark', l: 'greenLight', m: 'mint', c: 'cream' }, -13, -3, ['...........cc...', '.........ccggg..', '.....llllggggg..', '...llmmlggggggg.', '..llmmlgggggggg.', '.llmmlggggggggGG', '.lllllggggggggGG', 'llllgggggggggGGG', 'gllggggggggggGGG', 'ggggggggggggGGG.', 'gggggggggggGGGG.', '.gggggggggGGGGG.', '.GgggggggGGGGG..', '..GGGGGGGGGGG...', '....GGGGGGG.....']) },
  ...legParts({ th: ['deep', 'deep'], sh: ['dark', 'deep'], hi: 'main', shoe: ['green', 'greenDark'], toe: 'greenLight', sole: 'cream', w: 3, l: 5.6, pf: 1, pb: -2 }),
  { id: 'hem', parent: 'hip', pivot: [0, 0], z: 23, shapes: B(M, -7, 0, ['VVvvvvvvvvcu', 'VVvvvvvvvvvcu', 'VVvvvvvvvvvcu', 'ddddddddddddd']) },
  { id: 'bagF', parent: 'torso', pivot: [6, -11], z: 44, hidden: true, shapes: B({ g: 'green', G: 'greenDark', l: 'greenLight', m: 'mint', c: 'cream' }, -4, -4, ['..cc............', '...cggg.........', '..lllggggg......', '.lmmllggggg.....', '.lmmlgggggggg...', 'llmmlggggggggg..', 'llllgggggggggg..', 'lllggggggggggG..', 'ggggggggggggGG..', 'ggggggggggggGG..', '.gggggggggGGGG..', '.GggggggGGGGG...', '..GGggGGGGGG....', '....GGGGGG......']) },
  { id: 'bagG', pivot: [21, -12], z: 8, hidden: true, shapes: B({ g: 'green', G: 'greenDark', l: 'greenLight', m: 'mint', c: 'cream' }, -8, 0, ['..............cc', '......llll..gcc.', '....llmmlgggg...', '..llmmllggggg...', '.llmllgggggggg..', '.lllggggggggGG..', 'llgggggggggggGG.', 'gggggggggggggGG.', 'gggggggggggGGGG.', 'GgggggggggGGGGG.', '.GGGGGGGGGGGGG..', '..GGGGGGGGGGG...']) },
  ...[1, -1].map((s) => ({ id: s > 0 ? 'gvF' : 'gvB', pivot: [0, 0], z: 50, hidden: true, shapes: [R('vineDark', 0, -3, 190, 3), R('vine', 0, -4, 190, 2), ...Array.from({ length: 13 }, (_, i) => ((x, h) => [R('vineDark', x, -4 - h, 1, h), { t: 'ellipse', c: 'vine', x: x - 2.5, y: -5 - h, rx: 3.5, ry: 2 }, { t: 'ellipse', c: 'vineLight', x: x + 3.5, y: -6 - h, rx: 3.5, ry: 2 }, { t: 'ellipse', c: 'vineLight', x: x - 2.5, y: -4 - h / 2, rx: 2.5, ry: 1.5 }])(14 + i * 14, [7, 13, 9, 17, 11, 15, 20, 12, 18, 9, 22, 13, 17][i]!)).flat()] })),
  { id: 'coil', parent: 'hip', pivot: [-2, -1], z: 28, shapes: [R('vineDark', -3, 0, 5, 6), R('vine', -3, 0, 5, 1), R('vineLight', -3, 2, 5, 1), R('vine', -3, 4, 5, 1), R('vineLight', -2, 6, 1, 2)] },
  { id: 'armB', parent: 'torso', pivot: [-3, -8], z: 1, shapes: [R('dark', -1, -1, 3, 5)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 4], z: 2, shapes: [R('greenDark', -1, -0.5, 3, 5.4)] },
  { id: 'head', parent: 'torso', pivot: [0, -9], z: 30, shapes: [...FACE(), ...H(Hr, 2, 2, ['hhhhhhhhhh', 'hhlhhhlhhh', 'hhh.hh..hh', 'hh...h...h', 'h.........'])] },
  ...eyes(),
  { id: 'hood', parent: 'head', pivot: [0, 0], z: 33, shapes: H(M, -3, -4, ['.....vvvv.......', '....vuuuvvvvv...', '...vuuvvvvvvvvv.', '..vvuvvvvvvvvvvv', '..vvvvvvvvvvvvvv', '.vvvvvdddddddddv', '.vvvvd.........d', 'Vvvvvd..........', 'Vvvvvd..........', 'Vvvvvd..........', 'VVvvvd..........', '.VVvvvd.........', '.VVvvvvd........', '..VVvvvvvvvvvvv.', '...VVddddddddd..']) },
];
const N = 6;
const seg = (i: number) => ({ id: 'w' + (i + 1), parent: i ? 'w' + i : 'foreF', pivot: [0, i ? 6 : 4], z: 41 - i, zO: 28 - i, hidden: i === 0, shapes: [R('vine', -1, -0.6, 2, 7), R('vineLight', 0, -0.6, 1, 7), ...(i % 2 ? [P('vineLight', -1, 1, -4, 3, -1, 4)] : [P('vineDark', 1, 2, 4, 4, 1, 5)]), ...(i === N - 1 ? [P('vineLight', -2, 5, 2, 5, 3, 8, 0, 10, -3, 8)] : [])] });
const arm = [
  ...Array.from({ length: N }, (_, i) => seg(i)),
  { id: 'armF', parent: 'torso', pivot: [2, -8], z: 43, shapes: [R('light', -1, -1, 3, 1), R('main', -1, 0, 3, 4)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 4], z: 42, shapes: [R('green', -1, -0.5, 3, 5.4), R('greenLight', -1, -0.5, 3, 1)] },
  { id: 'cup', parent: 'foreF', pivot: [0, 4], z: 44, hidden: true, shapes: [R('greenDark', -2, -2, 4, 6), R('mint', -2, -2, 1, 6), R('cream', -1, -3, 2, 1)] },
];
arm.push({ id: 'long', parent: 'foreF', pivot: [0, 4], z: 41, hidden: true, shapes: [R('vine', -1, 0, 2, 104), R('vineLight', 0, 0, 1, 104), ...Array.from({ length: 9 }, (_, i) => P(i % 2 ? 'vineLight' : 'vineDark', 0, 6 + i * 11, i % 2 ? -5 : 5, 9 + i * 11, 0, 11 + i * 11)), P('vineLight', -3, 98, 3, 98, 5, 104, 0, 108, -5, 104)] });
const rest: Pose = { lg: 0.1, gv: 0.1, hdx: 1, af: 45, ff: -90, ru: 90, ab: 80, fb: 60, fx: 3, bx: -3, front: 1 };
make({ id: 'lam', note: 'Lam, Khoa Môi trường.', hitbox: [15, 30], pal, hipY: -13, neckY: -22, leg: 5.6, feet: [1, -2], sh: { f: [2, -8], b: [-3, -8], u: 4, l: 4 },
  body: [B(M, -4, -9, coat.slice(0, 3)), B(M, -4, -6, coat.slice(3, 5)), B(M, -4, -4, coat.slice(5, 7))], low: B(M, -6, -2, ['VVvvvvvvvcu', 'VVvvvvvvvcu']), parts, arm, rest, v: 2.1, whip: { ids: Array.from({ length: N }, (_, i) => 'w' + (i + 1)), len: 6 }, slide: ['bag', 'hem', 'coil'],
  extra: (p) => ({ long: { r: Math.round(p.ru - p.ff), sy: Math.round(p.lg * 100) / 100 }, gvF: { sx: Math.round(p.gv * 100) / 100, sy: Math.round((0.4 + 0.6 * p.gv) * 100) / 100 }, gvB: { sx: -Math.round(p.gv * 100) / 100, sy: Math.round((0.4 + 0.6 * p.gv) * 100) / 100 } }),
  chains: [{ ids: ['bag'], at: [-4, -9], rate: [0.22], drag: 0.25, wave: 2, lo: -16, hi: 20, parentAngle: (p) => p.T }, { ids: ['hem'], at: [0, 0], rate: [0.35], drag: 0.2, lo: -10, hi: 16, parentAngle: () => 0 }],
  anims: (k) => {
    const { move } = k; const W = { w1: true }, bF = { bag: false, bagF: true };
    common(k, { v: 2.1, runT: 14, bob: 1.2, runFn: (c) => ({ af: 45 + 5 * c, ff: -90 }), show: { guard: bF, ko9: { bag: false, bagG: true } }, p: {
      idle: [{}, {}, { hd: 4 }, {}], jump: [{}, {}], fall: [{ af: -10, ff: -40, front: 0, ab: 190, fb: 210 }, { af: -14, ff: -46, front: 0, ab: 194, fb: 216 }],
      guard: [{ af: 60, ff: 20 }, { af: 50, ff: 10, ab: 60, fb: 20, hy: 3 }], parry: { af: 30, ff: 0 }, blockstun: { af: 70, ff: 20 },
      guardbreak: [{ af: -40, ff: -60, front: 0 }, { af: -30, ff: -50, front: 0 }, { af: 110, ff: 90 }, { af: 104, ff: 84 }, { af: 60, ff: -40 }], hitstun: [{ af: 20, ff: -30, front: 0 }, { af: 40, ff: 0 }, { af: 100, ff: 66 }],
      ko: [{ af: 20, ff: -30 }, { af: -20, ff: -60 }, { af: -40, ff: -50 }, {}], getup: [{}, { af: 40, ff: 30 }, { af: 50, ff: 80 }, { af: 60, ff: 60 }, {}],
      dodge: [{ af: 60, ff: -40 }, { af: 60, ff: -50 }, { af: 60, ff: -50 }, { af: 50, ff: -80 }, {}], tag_in: [{}, { af: 20, ff: -20 }, {}], tag_out: [{}, { af: 20, ff: -40 }, { af: -30, ff: -70, front: 0 }],
    } });
    flask(k, { cup: true });
    const w1: Pose = { hx: -4, hy: 2, T: -14, af: 200, ff: 226, ru: 204, cv: 10, ab: 40, fb: 10, bx: -7, front: 0 }, h1: Pose = { hx: 4, hy: 3, T: 18, af: 2, ff: 0, ru: -2, cv: 1, ab: 30, fb: 10, fx: 9, bx: -7, ba: 20, front: 1 };
    const back = (n: number, e: Pose = {}) => ({ show: [[0, face(FIERCE, W)], [n, face(OK, { w1: false })]] });
    move('attack', [9, [[0, { ...w1, hx: -1, T: -4 }], [5, w1], [9, { ...w1, hx: -5 }]]], [3, [[0, h1], [3, { ...h1, ru: 2 }]], { kick: 3, events: [slash(0, 4, 14, -16, 39, -30, -3, 4), dust(0, 5, -8, 2, -1)] }], [13, [[0, { ...h1, ru: 4, cv: 3 }], [6, { hx: 1, hy: 1, T: 8, af: 50, ff: 40, ru: 40, cv: 14, fx: 6, bx: -5 }, 'io'], [13, { af: 90, ff: 40, ru: 80, cv: 30 }]], back(10)], W);
    const w2: Pose = { hx: -1, hy: 4, T: 8, af: 136, ff: 156, ru: 168, cv: 2, ab: 30, fb: 0, fx: 5, bx: -7, front: 1 }, h2: Pose = { ...h1, hx: 5, ru: 8, cv: -3 };
    move('attack2', [9, [[0, { ...w2, T: 2 }], [5, w2], [9, { ...w2, hx: -2 }]]], [3, [[0, h2], [3, { ...h2, ru: 2 }]], { kick: 3, events: [slash(0, 4, 16, -15, 39, 28, 0, 4), dust(0, 5, -8, 2, -1)] }], [14, [[0, { ...h2, ru: -4, cv: -5 }], [7, { hx: 1, hy: 1, T: 4, af: 20, ff: 0, ru: -20, cv: -14, fx: 6, bx: -5, front: 1 }, 'io'], [14, { af: 90, ff: 20, ru: 30, cv: 34 }]], back(10)], W);
    const w3: Pose = { hx: -5, hy: 0, T: -24, af: -90, ff: -120, ru: -150, cv: -9, ab: -80, fb: -110, fx: 5, fy: 3, bx: -7, front: 0 }, h3: Pose = { hx: 7, hy: 5, T: 28, hd: 6, af: 6, ff: 6, ru: 0, cv: 2, ab: 16, fb: 6, fx: 12, bx: -7, ba: 20, front: 1 };
    move('attack3', [13, [[0, { ...w3, hx: -1, T: -6, fy: 0 }], [7, w3, 'lin'], [13, { ...w3, hx: -6 }]]], [4, [[0, h3], [4, { ...h3, hy: 6, ru: 4 }]], { kick: 4, events: [slash(0, 6, 16, -14, 41, -66, 2, 7), dust(0, 9, 40, 6, 1), dust(0, 8, -8, 3, -1)] }], [20, [[0, { ...h3, hy: 6, ru: 6 }], [9, { hx: 3, hy: 4, T: 20, af: 40, ff: 40, ru: 30, cv: 10, fx: 9, bx: -6 }, 'io'], [20, { af: 90, ff: 40, ru: 80, cv: 30 }]], back(16)], W);
    const fly: Pose = { hy: -2, fx: 4, fy: 6, fa: 20, bx: -4, by: 4, ba: 50, free: 1, front: 0 }, ah: Pose = { ...fly, T: 6, hx: -2, af: 26, ff: 22, ru: 24, cv: 1, ab: 190, fb: 200, front: 1 };
    move('air', [9, [[0, { ...fly, T: -4, af: -40, ff: -70, ru: -110, cv: -12 }], [9, { ...fly, T: -10, af: -80, ff: -116, ru: -150, cv: -8, ab: 30, fb: 0 }]], { vy: 1 }], [4, [[0, ah], [4, { ...ah, ru: 32 }]], { vy: 2, events: [slash(0, 5, 6, -16, 36, -50, 22, 5)] }], [12, [[0, { ...ah, ru: 40, cv: 4 }], [12, { ...fly, af: 60, ff: 50, ru: 80, cv: 16 }]], { vy: 3 }], W);
    const lg = { long: true }, th: Pose = { ...h1, hx: 2, ru: 0, lg: 0.45 };
    move('skill1', [14, [[0, { ...w1, hx: -1 }], [7, { ...w1, hy: 3, cv: 22 }, 'io'], [14, { ...w1, hx: -6, hy: 3, cv: 30 }]], { vis: W }], [6, [[0, th], [2, { ...th, lg: 0.98 }], [6, { ...th, lg: 0.98 }]], { vis: lg, kick: 3, events: [dust(0, 6, -8, 4, -1)] }], [16, [[0, { ...th, lg: 1 }], [6, { ...th, hx: -2, T: -16, af: 20, ff: 10, ab: 30, lg: 0.6, fx: 6, bx: -7 }, 'io'], [16, { lg: 0.1, front: 1 }]], { show: [[0, face(FIERCE, lg)], [10, face(OK, { long: false })]] }]);
    const c0: Pose = { hx: -1, hy: 4, T: 6, af: 30, ff: 40, ru: 30, cv: -4, ab: 150, fb: 140, fx: 7, bx: -7, front: 1 };
    move('skill2', [12, [[0, { ...w1, hx: 0, T: -4 }], [12, { ...w1, hx: -2, hy: 4, T: -10, ru: 170, cv: 3 }]]], [8, [[0, { ...c0 }], [8, { ...c0, T: 4, ru: 14, cv: 0 }]], { events: [slash(0, 9, 0, -10, 45, 178, 6, 9, 0.24), dust(0, 10, 12, 6, 1), dust(0, 10, -12, 6, -1)] }], [16, [[0, { ...c0, T: 4, ru: 10 }], [8, { hy: 3, T: 10, af: 60, ff: 50, ru: 40, cv: 12, fx: 5, bx: -6, front: 1 }, 'io'], [16, { af: 90, ff: 40, ru: 80, cv: 30 }]], back(12)], W);
    const uu: Pose = { hy: -1, T: -6, hd: -4, af: -50, ff: -66, ab: 230, fb: 246, fx: 5, bx: -6, front: 0, ru: 0, lg: 0.8 }, dn: Pose = { hy: 6, T: 20, hd: 6, af: 60, ff: 76, ab: 90, fb: 100, fx: 7, bx: -7, front: 1, lg: 1, ru: 0 };
    move('ultimate', [20, [[0, { hy: 2, T: 8 }], [10, dn, 'io'], [20, { ...dn, hy: 7 }]], { face: SHUT, events: [dust(10, 10, 8, 4, 1), dust(10, 10, -8, 4, -1)] }], [46, [[0, { ...dn, gv: 0.3 }], [6, { ...dn, gv: 1 }, 'io'], [20, { ...dn, gv: 1 }, 'io'], [24, { ...uu, gv: 0.9 }, 'io'], [46, { ...uu, gv: 1 }]], { step: 5, vis: { gvF: true, gvB: true }, events: [slash(0, 14, 0, -4, 188, -8, -84, 14, 0.2), slash(0, 14, 0, -4, 188, -172, -96, 14, 0.2), slash(24, 18, 0, -4, 188, -84, -8, 14, 0.3), slash(24, 18, 0, -4, 188, -96, -172, 14, 0.3), dust(0, 12, 12, 6, 1), dust(0, 12, -12, 6, -1), dust(24, 12, 24, 6, 1), dust(24, 12, -24, 6, -1)] }], [22, [[0, { ...uu, gv: 0.8 }], [10, { hy: 4, T: 18, hd: 9, af: 80, ff: 70, ab: 96, fb: 80, fx: 5, bx: -5, gv: 0.1 }, 'io'], [22, {}]], { step: 3, show: [[0, face(FIERCE, { gvF: true, gvB: true })], [9, face(SHUT, { gvF: false, gvB: false })], [18, face(OK)]] }]);
    move('assist', [8, [[0, { ...w1, hx: 0 }], [8, { ...w1, hy: 4, ru: 172, cv: 2 }]]], [4, [[0, { ...c0, hx: 3, ru: 10, cv: 0 }], [4, { ...c0, hx: 3, ru: 4, cv: 0 }]], { events: [slash(0, 6, 10, -10, 56, 176, 4, 9, 0.2), dust(0, 9, 14, 6, 1), dust(0, 9, -10, 5, -1)] }], [14, [[0, { ...c0, hx: 3, ru: 4 }], [14, { af: 90, ff: 40, ru: 80, cv: 30 }]], back(9)], W);
  } });
