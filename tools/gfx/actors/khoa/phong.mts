// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/** PHONG, KTTV và Hải dương: mảnh, tóc thổi dạt về sau, khăn trời dài, áo gió cam; ô cam trắng mở gác vai lúc nghỉ, gập lại thì thành vũ khí. */
import { B, FACE, FIERCE, H, L, OK, P, R, SHUT, common, dust, eyes, face, flask, legParts, make, slash, type Pose } from './kit';
const pal = {
  main: '#ee8420', dark: '#b85c12', light: '#ffb25a', sky: '#8fd0f4', skyDark: '#4f9ccc', umb: '#ee8420', umbDark: '#b85c12', navy: '#7d3d0c', white: '#ffffff', shade: '#cfdbe8', pants: '#3f5590', pantsDark: '#2f4175', pantsHi: '#6880c2',
  hair: '#6b4a3c', hairLight: '#a87a52', skin: '#f4cda4', skinDark: '#d69c74', blush: '#ee8f7c', eye: '#24161e', eyeLight: '#64432f', wood: '#a8703c', steel: '#dfe8f0', arc: '#e4f5ff', dust: '#8e9bb3',
};
const M = { v: 'main', V: 'dark', u: 'light', w: 'white', s: 'sky' }, Hr = { h: 'hair', l: 'hairLight' };
const coat = ['.Vvvvwu.', 'VVvvvwuu', 'VVvvvwvu', 'VVvvvwvu', 'VVvvvwvu', 'VVvvvwvu', 'VVvvvwvu', 'VVVvvwvv', '.VVvvwv.', '.VVVVVV.'];
const cut = (a: number, b: number) => B(M, -4, -10 + a, coat.slice(a, b));
const STRIP = 6, SEG = 3.4;
const parts = [
  ...Array.from({ length: STRIP }, (_, i) => ({ id: 's' + (i + 1), parent: i ? 's' + i : 'torso', pivot: i ? [0, SEG] : [-2, -10], z: 9 - i, shapes: [R(i % 2 ? 'sky' : 'sky', -1.5, -0.4, 3, SEG + 0.8), ...(i === STRIP - 1 ? [R('white', -1.5, SEG - 1.4, 3, 1.6)] : i % 2 ? [R('skyDark', -1.5, 0, 1, SEG)] : [])] })).reverse(),
  { id: 'flap', parent: 'hip', pivot: [-3, -2], z: 9, shapes: [P('dark', 0, 0, 3, 0, 1, 5, -4, 6), R('main', -1, 0, 2, 3)] },
  ...legParts({ th: ['pants', 'pantsDark'], sh: ['pants', 'pantsDark'], hi: 'pantsHi', shoe: ['white', 'shade'], toe: 'sky', sole: 'main', w: 2, l: 6.1, pf: 1, pb: -2 }),
  { id: 'armB', parent: 'torso', pivot: [-3, -9], z: 1, shapes: [R('dark', -1, -1, 3, 5)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 4.2], z: 2, shapes: [R('dark', -1, -0.5, 3, 3.5), R('skinDark', -1, 3, 2, 2)] },
  { id: 'scarf', parent: 'torso', pivot: [0, -10], z: 31, shapes: [R('sky', -4, -2, 8, 3), R('skyDark', -4, 0, 7, 1), R('white', 1, -2, 2, 1)] },
  { id: 'head', parent: 'torso', pivot: [0, -10], z: 30, shapes: [...FACE(), ...H(Hr, 1, 2, ['hhhhhhhhhhh', 'hhhhhhhhh.h', 'hhh.h.hh...', 'hh.........', 'hh.........', 'hh.........', '.h.........'])] },
  ...eyes(),
  { id: 'hair', parent: 'head', pivot: [0, 0], z: 32, shapes: H(Hr, -6, -4, ['...........hhhhh..', '.....hhhhhhllllhh.', '..hhhhhhllllhhhhhh', 'hh...hhlhhhhhhhhhh', '..hhhhhhhhlhhhhhh.', '.hhhhllhhhhhh.....', '....hhhhhh........', '..hhhhhhh.........', '.hh..hhh..........', '.....hh...........']) },
];
const closed = [R('wood', -1, -5, 2, 7), R('wood', -2, -5, 2, 1), P('umbDark', -2, 2, 2, 2, 1, 18, -1, 18), P('umb', 0, 2, 2.5, 2, 1, 17, 0, 17), R('white', -2, 5, 4, 1), R('steel', -0.5, 18, 1, 3)];
const open = [R('wood', -1, -5, 2, 5), R('wood', -2, -5, 2, 1), R('steel', -0.5, 0, 1, 15), P('navy', -14, 13, 14, 13, 13, 16, -13, 16), P('umb', -14, 14, -13, 18, -10, 22, -5, 25, 5, 25, 10, 22, 13, 18, 14, 14), P('white', -9, 14, -7.5, 20, -3, 25, 0, 25, -2, 20, -3, 14), P('white', 9, 14, 7.5, 20, 3, 25, 0, 25, 2, 20, 3, 14), P('umbDark', 14, 14, 13, 18, 10, 22, 5, 25, 7.5, 20, 9, 14), R('steel', -0.5, 24, 1, 4)];
const arm = [
  { id: 'um', parent: 'foreF', pivot: [0, 4], z: 40, shapes: [] },
  { id: 'umShut', parent: 'um', pivot: [0, 0], z: 40, hidden: true, shapes: closed },
  { id: 'umOpen', parent: 'um', pivot: [0, 0], z: 40, shapes: open },
  { id: 'armF', parent: 'torso', pivot: [2, -9], z: 43, shapes: [R('light', -1, -1, 3, 1), R('main', -1, 0, 3, 4)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 4.2], z: 42, shapes: [R('main', -1, -0.5, 3, 3), R('white', -1, 2, 3, 1), R('skin', -1, 3, 2, 2)] },
  { id: 'cup', parent: 'foreF', pivot: [0, 4], z: 44, hidden: true, shapes: [R('skyDark', -2, -2, 4, 6), R('sky', -2, -2, 1, 6), R('white', -1, -3, 2, 1)] },
];
const rest: Pose = { af: 100, ff: -30, ru: -135, wy: 4, ab: 100, fb: 60, fx: 3, bx: -3 };
make({ id: 'phong', note: 'Phong, Khoa Khí tượng Thủy văn và Hải dương học.', hitbox: [14, 30], pal, hipY: -14, neckY: -24, leg: 6.1, feet: [1, -2], sh: { f: [2, -9], b: [-3, -9], u: 4.2, l: 4.2 },
  body: [cut(0, 4), cut(4, 7), cut(7, 10)], low: [R('pants', -3, 0, 6, 2)], parts, arm, rest, v: 2.6, tool: { id: 'um', len: 24, back: 5 }, slide: ['hair', 'flap'],
  chains: [{ ids: Array.from({ length: STRIP }, (_, i) => 's' + (i + 1)), at: [-2, -10], rate: [0.5, 0.38, 0.3, 0.24, 0.2, 0.17], hang: 80, drag: 1, len: SEG, wave: 20, period: 64, lo: -999, hi: 999 }, { ids: ['hair'], at: [0, -16], rate: [0.4], drag: 0.22, lo: -8, hi: 16, parentAngle: (p) => p.hd }, { ids: ['flap'], at: [-3, 0], rate: [0.3], drag: 0.3, lo: -8, hi: 30, parentAngle: () => 0 }],
  anims: (k) => {
    const { move } = k; const C = { umShut: true, umOpen: false }, U = { umShut: false, umOpen: true };
    common(k, { v: 2.6, runT: 15, runFn: (c) => ({ af: 130 + 14 * c, ff: 150 + 10 * c, ru: 176 + 4 * c }), show: { tool: { um: false }, run: C, jump: C, fall: U, dodge: C, hitstun: C, guardbreak: U, ko: C, getup: C, tag_in: U }, p: {
      idle: [{}, { ru: -137 }, { hd: -9 }, { ru: -137 }],
      jump: [{ af: -20, ff: -50, ru: -76 }, { af: -20, ff: -50, ru: -80 }], fall: [{ af: -62, ff: -84, ru: -92, fx: 2, bx: -3, fy: 5, by: 2, T: 0 }, { af: -62, ff: -84, ru: -86, fx: 3, bx: -4, fy: 4, by: 1, T: 0 }],
      guard: [{ af: 110, ff: 40, ru: -30 }, { af: 118, ff: 28, ru: -6, ab: 70, fb: 30 }], parry: { af: 80, ff: 14, ru: -10 }, blockstun: { af: 124, ff: 40, ru: -12 },
      guardbreak: [{ af: -50, ff: -80, ru: -150 }, { af: -40, ff: -70, ru: -170 }, { af: 120, ff: 130, ru: -168 }, { af: 116, ff: 124, ru: -166 }, { af: 100, ff: 60, ru: -160 }],
      hitstun: [{ af: 20, ff: -30, ru: -60 }, { af: 40, ff: 0, ru: -20 }, { af: 100, ff: 80, ru: 50 }], ko: [{ af: 20, ff: -30, ru: -70 }, { af: -20, ff: -60, ru: -60 }, { af: -40, ff: -50, ru: -20 }, { ru: 0 }],
      getup: [{}, { af: 40, ff: 30, ru: 20 }, { af: 40, ff: 50, ru: 84 }, { af: 46, ff: 60, ru: 80 }, { ru: 80, af: 60, ff: 60 }],
      dodge: [{ af: 160, ff: 172, ru: 178 }, { af: 166, ff: 178, ru: 178 }, { af: 166, ff: 178, ru: 178 }, { af: 120, ff: 100, ru: 110 }, { af: 80, ff: 60, ru: 80 }],
      tag_in: [{ hx: 0, hy: -8, T: 0, af: -62, ff: -84, ru: -92, fx: 2, fy: 9, bx: -3, by: 7, free: 1 }, { hy: 3, T: 0, af: -40, ff: -70, ru: -100, fx: 4, bx: -5 }, {}], tag_out: [{}, { af: -40, ff: -70, ru: -96 }, { af: -62, ff: -84, ru: -92, hy: -3, fx: 2, fy: 7, bx: -4, by: 5 }],
    } });
    flask(k, { um: false, cup: true });
    const w1: Pose = { hx: -3, hy: 1, T: -12, af: 190, ff: 170, ru: 4, ab: 40, fb: 0, bx: -7, front: 1 }, h1: Pose = { hx: 0, hy: 2, T: 5, wy: -2, af: 2, ff: 0, ru: 0, ab: 160, fb: 180, fx: 8, bx: -7, ba: 20 };
    const openLate = (n: number) => ({ show: [[0, face(FIERCE, C)], [n, face(OK, U)]] });
    move('attack', [6, [[0, { ...w1, hx: -1, T: -4, af: 130, ff: 100 }], [4, w1], [6, { ...w1, hx: -4 }]]], [3, [[0, h1], [3, h1]], { vx: 1, kick: 3, events: [slash(0, 4, 2, -20, 30, -52, -12, 3), dust(0, 5, -8, 2, -1)] }], [10, [[0, h1], [5, { hx: 1, hy: 1, T: 6, af: 60, ff: 40, ru: 40, fx: 6, bx: -5 }, 'io'], [10, { ru: 200, af: 100, ff: 10 }]], openLate(10)], C);
    const h2: Pose = { hx: 0, hy: 1, T: 5, wy: -2, af: -4, ff: -10, ru: -4, ab: 120, fb: 150, fx: 9, bx: -7, ba: 20 };
    move('attack2', [6, [[0, { ...h1, hx: 1, T: 6, ru: 40 }], [6, { hx: -1, hy: 4, T: 10, af: 130, ff: 140, ru: 150, ab: 20, fb: -20, fx: 5, bx: -6 }]]], [3, [[0, h2], [3, { ...h2, af: -16, ff: -20, ru: -18 }]], { vx: 1, kick: 3, events: [slash(0, 5, 2, -18, 32, 48, -2, 4), dust(0, 5, -8, 2, -1)] }], [11, [[0, { ...h2, ru: -24, af: -18 }], [6, { hx: 2, hy: 1, af: 20, ff: -20, ru: -70, fx: 6, bx: -5 }, 'io'], [11, { ru: -110 }]], openLate(11)], C);
    const w3: Pose = { hx: -3, hy: 6, T: 14, af: 120, ff: 110, ru: 60, ab: 60, fb: 40, fx: 5, bx: -7 }, h3: Pose = { hx: 1, hy: -1, T: 10, hd: -6, af: -30, ff: -40, ru: -46, ab: 130, fb: 150, fx: 8, bx: -6, ba: 20 };
    move('attack3', [10, [[0, { ...w3, hy: 3, T: 6 }], [5, w3], [10, { ...w3, hx: -4, hy: 7 }]], { vis: C }], [4, [[0, h3], [4, { ...h3, ru: -52, hy: -2 }]], { vx: 2, kick: 4, vis: U, events: [slash(0, 6, 4, -18, 32, 50, -34, 6), dust(0, 9, 8, 5, 1), dust(0, 8, -8, 3, -1)] }], [17, [[0, { ...h3, ru: -56 }], [8, { hx: 1, hy: 2, T: 6, af: 10, ff: -30, ru: -80, fx: 6, bx: -5 }, 'io'], [17, {}]], { vis: U }]);
    const fly: Pose = { wy: 0, hy: -2, fx: 4, fy: 7, fa: 20, bx: -5, by: 4, ba: 60, free: 1 };
    move('air', [5, [[0, { ...fly, T: -4, af: -40, ff: -70, ru: -100 }], [5, { ...fly, T: -8, af: -140, ff: -130, ru: -154 }]], { vy: 1 }], [5, [[0, { ...fly, T: 4, hx: -1, wy: -2, af: 10, ff: 10, ru: 6, ab: 190, fb: 200 }], [5, { ...fly, T: 6, af: 60, ff: 70, ru: 76, ab: 200, fb: 210 }]], { vy: 2, events: [slash(0, 6, 1, -17, 27, -78, 2, 5)] }], [8, [[0, { ...fly, T: 12, af: 70, ff: 80, ru: 90 }], [8, { ...fly, af: 80, ff: 60, ru: 60 }]], { vy: 3 }], C);
    const lift: Pose = { hx: 1, hy: -1, T: 4, hd: -9, af: -40, ff: -62, ru: -66, ab: 160, fb: 190, fx: 5, bx: -5 };
    move('skill1', [12, [[0, { ...w3, hy: 3, T: 8, ru: 80 }], [6, { ...w3, hy: 6, T: 18, ru: 60 }], [12, { ...w3, hy: 7, T: 20, ru: 50 }]], { vis: C, face: SHUT }], [2, [[0, lift]], { vis: U, face: 'eyesHappy', events: [slash(0, 6, 10, -20, 26, 56, -40, 5), dust(0, 9, 18, 6, 1)] }], [12, [[0, lift, 'io'], [6, { ...lift, hy: 1 }, 'io'], [12, {}]], { vis: U }]);
    const dv: Pose = { wy: 0, hx: 2, hy: -1, T: 34, hd: 6, af: 50, ff: 52, ru: 52, ab: 210, fb: 214, fx: -4, fy: 7, fa: 80, bx: -8, by: 10, ba: 80, free: 1 };
    move('skill2', [10, [[0, { hy: 4, T: 10, af: 100, ff: 60, ru: 60 }], [5, { ...fly, hy: -2, T: -6, af: -60, ff: -84, ru: -94, fy: 10, by: 8 }, 'io'], [10, { ...fly, hy: -3, T: -10, af: -60, ff: -90, ru: -110, fy: 11, by: 9 }]], { vis: C, events: [dust(1, 8, 0, 5, -1)] }], [10, [[0, dv], [10, dv]], { vx: 5, vy: 5, vis: C, events: [slash(0, 7, 6, -12, 20, -60, 26, 4)] }], [20, [[0, { ...dv, hy: 5, T: 26, fy: 0, by: 0, fx: 5, bx: -7, fa: 0, free: 0, af: 70, ff: 76, ru: 70 }], [9, { hx: 2, hy: 5, T: 20, hd: 8, af: 60, ff: 70, ru: 74, fx: 6, bx: -7 }, 'io'], [20, { ru: 200, af: 100, ff: 10 }]], { ...openLate(18), events: [dust(0, 9, 12, 6, 1), dust(0, 9, -6, 4, -1)] }]);
    const st: Pose = { hx: 0, hy: -5, T: -2, af: -64, ff: -84, ru: -90, ab: 200, fb: 220, fx: 3, fy: 6, fa: 20, bx: -4, by: 3, ba: 50, free: 1 };
    move('ultimate', [20, [[0, { ...w3, hy: 3, T: 6, ru: 80 }], [10, { hy: 6, T: 16, hd: 8, af: 80, ff: 84, ru: 88, ab: 90, fb: 80, fx: 5, bx: -6 }, 'io'], [20, { hy: 7, T: 18, hd: 8, af: 80, ff: 84, ru: 88, ab: 90, fb: 80, fx: 5, bx: -6 }]], { vis: C, face: SHUT }], [48, [[0, { ...st, ru: -100 }, 'io'], [12, { ...st, hy: -7, fy: 8, by: 5, ru: -80 }, 'io'], [24, { ...st, ru: -100 }, 'io'], [36, { ...st, hy: -7, fy: 8, by: 5, ru: -80 }, 'io'], [48, st]], { step: 5, vx: 1, vy: 2, wave: 3, vis: U, face: 'eyesHappy', events: [...[[0, 20, 1], [18, 22, 0.69], [40, 10, 0.38]].flatMap(([t, l, s]) => [slash(t, l, 0, -14, 160 * s, 172, 8, 14, 0.1), slash(t, l, 0, -46, 142 * s, 8, 172, 14, 0.12), slash(t, l, 0, -78, 118 * s, 172, 8, 14, 0.12)]), dust(0, 14, 12, 6, 1), dust(0, 14, -12, 6, -1)] }], [22, [[0, st], [8, { hy: 4, T: 10, hd: 8, af: -40, ff: -70, ru: -110, fx: 5, bx: -6 }, 'io'], [22, {}]], { step: 3, vis: U }]);
    move('assist', [8, [[0, { ...w3, hy: 3 }], [8, { ...w3, hy: 7, T: 18, ru: 40 }]], { vis: C }], [4, [[0, lift], [4, { ...lift, hy: -2, ru: -76 }]], { vis: U, events: [slash(0, 7, 6, -20, 44, 26, -56, 6), slash(0, 7, 0, -4, 46, 176, 110, 8, 0.25), dust(0, 9, 12, 6, 1), dust(0, 9, -12, 6, -1)] }], [14, [[0, { ...lift, ru: -80 }, 'io'], [14, {}]], { vis: U }]);
    move('updraft', [1, [[0, lift]], { step: 1, vis: U }], [149, [[0, lift, 'io'], [36, { ...lift, hy: 1, ru: -70 }, 'io'], [74, lift, 'io'], [110, { ...lift, hy: 1, ru: -70 }, 'io'], [149, lift]], { step: 6, wave: 2, vy: 2, vis: U, face: 'eyesHappy' }], [1, [[0, lift]], { step: 1, vis: U, face: OK }]);
  } });
