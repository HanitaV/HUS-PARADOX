// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/** DƯƠNG, Địa lý: mũ vành phẳng rất rộng, ống bản đồ chéo lưng nhô hai đầu, cọc mốc cao hơn đầu có cờ. */
import { B, FACE, FIERCE, H, L, OK, P, R, SHUT, common, dust, eyes, face, flask, legParts, make, slash, type Pose } from './kit';
const pal = {
  main: '#3f76a8', dark: '#28527c', light: '#6fa6d4', sand: '#c9a566', sandLight: '#ecd29a', sandDark: '#94733f', sky: '#8fd0f4', white: '#f7f1e2',
  hair: '#4a352e', hairLight: '#7a5a44', skin: '#e3ad7c', skinDark: '#bb7f58', blush: '#d97f64', eye: '#22151a', eyeLight: '#5c3c30', boot: '#7b5236', bootDark: '#5a3b2a',
  pole: '#e9e2d0', poleDark: '#a79c88', steel: '#dfe9f2', arc: '#d3ecfb', dust: '#8e9bb3', strap: '#6d4a32', navy: '#336491', navyDark: '#264d73', paper: '#f3ead7', paperDark: '#cbb994',
};
const M = { v: 'main', V: 'dark', u: 'light', w: 'white', s: 'sand', S: 'sandDark', b: 'strap' }, HT = { s: 'sand', l: 'sandLight', d: 'sandDark', v: 'main', V: 'dark' }, Hr = { h: 'hair', l: 'hairLight' };
const vest = ['.Vvvvwwu.', 'bVvvvvwvu', 'VbvvvvvSu', 'VVbvvvvvu', 'VvvbvvvSu', 'VvvvbvuSu', 'VVuuubvvu', 'VvvVvvbSu', 'VVvvvvvvu', 'bbbbbbsbb'];
const cut = (a: number, b: number) => B(M, -5, -10 + a, vest.slice(a, b));
const parts = [
  { id: 'tube', parent: 'torso', pivot: [-3, -8], z: 5, shapes: [P('paper', -11, -7, -6, -11, 5, 3, 0, 7), P('paperDark', -11, -7, -9, -8.6, 2, 5.4, 0, 7), P('dark', -14, -9.5, -8, -14.3, -5, -10.5, -11, -5.7), P('main', -13, -10, -8.6, -13.5, -6.4, -10.8, -10.8, -7.3), P('strap', -7, -2, -2, -6, -1, -5, -6, -1)] },
  { id: 'tubeG', pivot: [22, -5], z: 8, hidden: true, shapes: [R('paper', -9, 0, 18, 3), R('paperDark', -9, 3, 18, 2), R('main', -11, -1, 3, 6), R('main', 8, -1, 3, 6), R('strap', -1, 0, 2, 5)] },
  { id: 'map', parent: 'torso', pivot: [9, -14], z: 45, hidden: true, shapes: [R('paperDark', -4, -4, 10, 21), R('paper', -3, -4, 9, 20), R('strap', -5, -6, 12, 2), R('strap', -5, 16, 12, 2), P('sky', -3, 6, 1, 4, 3, 8, 1, 12, 4, 16, -3, 16), P('sandLight', 1, -4, 6, -4, 6, 4, 3, 3), P('sand', 3, -4, 6, -4, 6, 0), R('light', -3, 9, 3, 1), R('main', 0, 0, 2, 2)] },
  ...legParts({ th: ['navy', 'navyDark'], sh: ['navy', 'navyDark'], hi: 'main', shoe: ['boot', 'bootDark'], toe: 'sand', sole: 'white', w: 3, l: 6.1, pf: 1, pb: -2 }),
  { id: 'armB', parent: 'torso', pivot: [-3, -9], z: 1, shapes: [R('poleDark', -1, -1, 2, 5)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 4.2], z: 2, shapes: [R('skinDark', -1, -0.5, 2, 5.4)] },
  { id: 'head', parent: 'torso', pivot: [0, -10], z: 30, shapes: [...FACE(), ...H(Hr, 0, 3, ['.hhh.......', 'hhhh.......', 'hhlh.......', 'hhh........', 'hhh........', 'hhh........', '.hh........']), R('skinDark', -1, -9, 7, 1)] },
  ...eyes(),
  { id: 'hat', parent: 'head', pivot: [0, 0], z: 34, shapes: H(HT, -5, -4, ['.......ssssss........', '......slllssss.......', '.....ssllssssss......', '.....sslssssssd......', '.....VvvvvvvvvV......', '..llllllllllllllll...', 'dssssssssssssssssssss', '.ddddddddddddddddddd.']) },
];
const arm = [
  { id: 'pole', parent: 'foreF', pivot: [0, 4], z: 40, shapes: [R('poleDark', -1, -15, 2, 38), R('pole', 0, -15, 1, 38), ...[-9, 5, 13].map((y) => R('main', -1, y, 2, 4)), P('steel', -1, -15, 1, -15, 0, -19), R('sand', -1, 22, 2, 2)] },
  { id: 'flag', parent: 'pole', pivot: [0, 22], z: 39, shapes: [P('sky', -1, 0, 1, 0, 1, 9, -6, 6), R('white', -1, 0, 2, 2)] },
  { id: 'armF', parent: 'torso', pivot: [2, -9], z: 43, shapes: [R('white', -1, -1, 2, 5), R('poleDark', -1, 3, 2, 1)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 4.2], z: 42, shapes: [R('skin', -1, -0.5, 2, 5.4)] },
  { id: 'cup', parent: 'foreF', pivot: [0, 4], z: 44, hidden: true, shapes: [R('dark', -2, -2, 4, 6), R('light', -2, -2, 1, 6), R('steel', -1, -3, 2, 1)] },
];
(arm[1] as any).shapes = [P('sky', -0.5, 0, 8.5, 2.5, -0.5, 6)];
const rest: Pose = { af: 50, ff: 6, ru: -90, ab: 100, fb: 92, fx: 3, bx: -3, front: 1 };
make({ id: 'duong', note: 'Dương, Khoa Địa lý.', hitbox: [15, 31], pal, hipY: -14, neckY: -24, leg: 6.1, feet: [1, -2], sh: { f: [2, -9], b: [-3, -9], u: 4.2, l: 4.2 },
  body: [cut(0, 4), cut(4, 7), cut(7, 10)], low: [R('navy', -4, 0, 7, 2)], parts, arm, rest, v: 2.3, tool: { id: 'pole', len: 23, back: 18 },
  chains: [{ ids: ['flag'], at: (p) => [p.hx + p.tx + 8 + Math.cos(p.ru * Math.PI / 180) * 22, -18 + p.hy + Math.sin(p.ru * Math.PI / 180) * 22], rate: [0.3], hang: 150, drag: 0.8, wave: 12, lo: -999, hi: 999, parentAngle: (p) => p.ru - 90 }],
  anims: (k) => {
    const { move } = k; const noP = { pole: false };
    common(k, { v: 2.3, runT: 11, runFn: (c) => ({ af: 78 + 8 * c, ff: -20 + 6 * c, ru: -162 + 3 * c, front: 0 }), show: { tool: noP, guard: { pole: false, map: true }, ko9: { tube: false, tubeG: true } }, p: {
      jump: [{ af: 30, ff: -30, ru: -70, front: 0 }, { af: 40, ff: -20, ru: -80, front: 0 }], fall: [{ af: -10, ff: -40, ru: 200, front: 0, ab: 190, fb: 220 }, { af: -16, ff: -46, ru: 206, front: 0, ab: 194, fb: 226 }],
      guard: [{ af: 60, ff: 0, ru: -60 }, { af: 34, ff: 6, ab: 50, fb: 20, bare: 1 }], parry: { af: 10, ff: 0, bare: 1 }, blockstun: { af: 60, ff: 10, bare: 1 },
      guardbreak: [{ af: -40, ff: -70, ru: -140, front: 0 }, { af: -30, ff: -60, ru: -160, front: 0 }, { af: 110, ff: 80, ru: 10 }, { af: 104, ff: 76, ru: 14 }, { af: 80, ff: 40, ru: -40 }],
      hitstun: [{ af: 20, ff: -30, ru: -50, front: 0 }, { af: 30, ff: 0, ru: -30 }, { af: 80, ff: 40, ru: -40 }, { af: 76, ff: 36, ru: -50 }],
      ko: [{ af: 20, ff: -30, ru: -60 }, { af: -20, ff: -60, ru: -40 }, { af: -40, ff: -50, ru: -10, hdx: 6 }, { ru: 0, hdx: 7 }], getup: [{ hdx: 7 }, { af: 40, ff: 20, ru: -20 }, { af: 40, ff: 0, ru: -90 }, { af: 40, ff: -10, ru: -90 }, {}],
      dodge: [{ af: 150, ff: 170, ru: 194, front: 0 }, { af: 160, ff: 176, ru: 198, front: 0 }, { af: 160, ff: 176, ru: 198, front: 0 }, { af: 100, ff: 40, ru: 240, front: 0 }, { ru: 270 }], // ru đi lối ngắn 198 → 270: cờ vòng trên đầu, không quệt xuống đất
      tag_in: [{ af: 60, ff: -20, ru: -160, front: 0 }, { af: 30, ff: 10, ru: -90 }, {}], tag_out: [{}, { af: 20, ff: -30, ru: -100 }, { af: 0, ff: -40, ru: -120, front: 0 }],
    } });
    flask(k, { pole: false, cup: true });
    const w1: Pose = { hx: -3, hy: 1, T: -12, af: 200, ff: 230, ru: 218, ab: 60, fb: 10, bx: -7, front: 0 }, h1: Pose = { hx: 4, hy: 2, T: 14, af: 2, ff: 0, ru: 0, ab: 30, fb: 10, fx: 9, bx: -7, ba: 20, front: 1 };
    move('attack', [7, [[0, { ...w1, hx: -1, T: -4, af: 60, ff: -40, ru: -130 }], [4, { ...w1, af: -60, ff: -100, ru: -170 }], [7, { ...w1, af: -70, ff: -110, ru: -176, T: -14 }]]], [3, [[0, h1], [3, { ...h1, ru: 6 }]], { vx: 1, kick: 3, events: [slash(0, 5, 6, -18, 32, -46, 6, 5), dust(0, 5, -8, 2, -1)] }], [12, [[0, { ...h1, ru: 10 }], [6, { hx: 2, hy: 1, T: 6, af: 40, ff: 20, ru: -30, fx: 6, bx: -5 }, 'io'], [12, {}]]]);
    const h2: Pose = { ...h1, hx: 5, ru: 4 };
    move('attack2', [8, [[0, { ...h1, hx: 2, T: 6, ru: 24 }], [5, { hx: -1, hy: 3, T: 4, af: 130, ff: 150, ru: 160, ab: 60, fb: 60, fx: 5, bx: -7, front: 0 }], [8, { hx: -2, hy: 3, T: 2, af: 134, ff: 156, ru: 166, ab: 60, fb: 60, fx: 5, bx: -7, front: 0 }]]], [3, [[0, h2], [3, { ...h2, ru: -8, ff: -6 }]], { vx: 1, kick: 3, events: [slash(0, 5, 7, -17, 33, 40, -8, 5), dust(0, 5, -8, 2, -1)] }], [13, [[0, { ...h2, ru: -14 }], [6, { hx: 2, hy: 1, T: 4, af: 30, ff: 0, ru: -50, fx: 6, bx: -5 }, 'io'], [13, {}]]]);
    const w3: Pose = { hx: -4, hy: -1, T: -20, af: -80, ff: -110, ru: -150, ab: -90, fb: -110, fx: 5, fy: 3, bx: -6, front: 0 }, h3: Pose = { hx: 6, hy: 5, T: 26, hd: 8, af: 12, ff: 10, ru: 14, ab: 24, fb: 14, fx: 12, bx: -7, ba: 20, front: 1 };
    move('attack3', [12, [[0, { ...w3, hx: -1, T: -6, af: 0, ff: -50, ru: -100, fy: 0 }], [6, w3, 'lin'], [12, { ...w3, hx: -5, ru: -156 }]]], [4, [[0, h3], [4, { ...h3, hy: 6, ru: 18 }]], { vx: 2, kick: 4, events: [slash(0, 6, 8, -16, 35, -96, 16, 7), dust(0, 9, 26, 6, 1), dust(0, 9, 20, 4, -1)] }], [18, [[0, { ...h3, hy: 6, ru: 18 }], [8, { ...h3, hx: 4, hy: 5, ru: 22 }, 'io'], [18, {}]]]);
    const ap: Pose = { hy: -2, T: 6, af: 30, ff: 10, ru: 90, wy: -6, ab: 40, fb: 0, fx: 4, fy: 7, fa: 20, bx: -5, by: 5, ba: 60, free: 1 };
    move('air', [8, [[0, { ...ap, af: -20, ff: -50, ru: 60 }], [8, { ...ap, T: -6, af: -40, ff: -60, ru: 82, ab: -50, fb: -60, front: 0 }]], { vy: 1 }], [4, [[0, ap], [4, { ...ap, wy: 0 }]], { vy: 2, events: [slash(0, 5, 6, -13, 24, -34, 74, 5)] }], [11, [[0, { ...ap, wy: 0 }], [11, { ...ap, ru: 40, af: 60, ff: 30, wy: 0 }]], { vy: 3 }]);
    const pl: Pose = { hx: 4, hy: 5, T: 22, hd: 6, af: 30, ff: 14, ru: -90, ab: 40, fb: 10, fx: 9, bx: -7, ba: 20, front: 1 };
    move('skill1', [8, [[0, { af: 30, ff: -10, ru: -90 }], [5, { hx: 0, hy: -1, T: -8, af: -24, ff: -40, ru: -90, wy: 8, ab: -30, fb: -50, front: 1 }], [8, { hx: 0, hy: -1, T: -10, af: -28, ff: -44, ru: -90, wy: 9, ab: -34, fb: -54, front: 1 }]]], [2, [[0, pl]], { vx: 1, events: [slash(0, 5, 14, -14, 28, -56, 24, 5), dust(0, 8, 28, 6, 1), dust(0, 8, 10, 4, -1)] }], [12, [[0, pl], [5, { ...pl, hy: 4 }, 'io'], [12, {}]]]);
    const lo: Pose = { hx: 0, hy: 6, T: 18, hd: 6, af: 60, ff: 60, ru: 0, ab: 80, fb: 70, fx: 6, bx: -7, front: 1 }, hi: Pose = { hx: 0, hy: -1, T: -4, hd: -6, af: -58, ff: -80, ru: 0, wy: -4, ab: -110, fb: -90, fx: 4, bx: -5, front: 0 };
    move('skill2', [12, [[0, { af: 50, ff: 30, ru: -50 }], [7, lo, 'io'], [12, { ...lo, hy: 7 }]]], [2, [[0, hi]], { events: [slash(0, 6, 0, -26, 30, -160, -20, 4, 0.4), dust(0, 8, 8, 5, 1), dust(0, 8, -8, 5, -1)] }], [14, [[0, hi, 'io'], [6, { ...hi, hy: 1 }, 'io'], [14, {}]]]);
    const us: Pose = { ...pl, hx: 2, hy: 3, T: 10, hd: 0, ab: 0, fb: -4, fx: 7 };
    move('ultimate', [18, [[0, { ru: -90 }], [8, { hy: -1, T: -8, hd: -6, af: -50, ff: -70, ru: -88, wy: 4, front: 0, ab: 140, fb: 160 }, 'io'], [18, { hy: -1, T: -10, hd: -6, af: -56, ff: -76, ru: -88, wy: 5, front: 0, ab: 140, fb: 160 }]], { face: SHUT }], [40, [[0, us, 'io'], [18, { ...us, hy: 4 }, 'io'], [22, { ...us, hy: 5, T: 20 }, 'io'], [40, us]], { step: 4, wave: 2.6, events: [dust(0, 10, 10, 6, 1), dust(0, 10, -8, 5, -1), slash(0, 10, 16, -4, 34, -70, -8, 6, 0.4), slash(22, 12, 4, -18, 36, -90, 20, 6), dust(22, 10, 16, 6, 1)] }], [20, [[0, us], [9, { hx: 1, hy: 3, T: 12, hd: 8, af: 50, ff: 20, ru: -90 }, 'io'], [20, {}]], { step: 3 }]);
    const gt: Pose = { hx: 2, hy: 1, T: 8, af: 0, ff: -16, ru: -60, ab: 170, fb: 190, fx: 7, bx: -6, front: 1 };
    move('assist', [8, [[0, { hx: -2, T: -8, ru: -120, front: 0 }], [8, { hx: -3, hy: 2, T: -10, af: 80, ff: 20, ru: -150, front: 0 }]]], [2, [[0, gt]], { events: [slash(0, 6, 6, -18, 30, -110, 30, 5)] }], [14, [[0, gt, 'io'], [6, gt, 'io'], [14, {}]]]);
    move('deck', [1, [[0, pl]], { step: 1 }], [239, [[0, pl, 'io'], [60, { ...pl, hy: 4 }, 'io'], [120, pl, 'io'], [180, { ...pl, hy: 4 }, 'io'], [239, pl]], { step: 8, face: OK }], [1, [[0, pl]], { step: 1, face: OK }]);
  } });
