// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/** MINH, Toán – Cơ – Tin: cao và hẹp, tóc rẽ phẳng, kính, gi-lê có đuôi, hai lưỡi thước xòe như com-pa. Chỉ có đường thẳng. */
import { B, FACE, FIERCE, H, L, OK, P, R, SHUT, common, dust, eyes, face, flask, legParts, make, slash, type Pose } from './kit';
const pal = {
  main: '#3a7fd6', dark: '#24559c', light: '#7fb4f2', white: '#f7f4ea', shade: '#c3cbdc', pants: '#35508f', pantsDark: '#28407a', pantsHi: '#5674bd', ink2: '#1f3566', brass: '#f0c24a',
  hair: '#3d3a5c', hairLight: '#726fa6', hairDark: '#2b2844', skin: '#f3cfa8', skinDark: '#d49c78', blush: '#e99380', eye: '#1d1830', eyeLight: '#5a4668', lens: '#eef4f2',
  blade: '#f2f9ff', edge: '#8fc2ec', arc: '#cfe6f7', dust: '#8e9bb3',
};
const V = { V: 'dark', v: 'main', u: 'light', w: 'white', s: 'shade', b: 'ink2', y: 'brass' }, Hr = { h: 'hair', l: 'hairLight', d: 'hairDark', s: 'skin' };
const vest = ['Vvvwbwv', 'Vvvvbwv', 'Vvvvvbu', 'Vvvvvvu', 'VvwVvyu', 'VvVVvvu', 'Vvvvvvu', 'Vvvvvyu', 'Vvvvvvv', 'VVvvvvV'];
const cut = (a: number, b: number) => B(V, -3, -10 + a, vest.slice(a, b));
const bladeS = (F: boolean) => [R('ink2', -1, -3, 2, 5), R('brass', -1, -3, 2, 1), R(F ? 'light' : 'main', -2, 2, 4, 1), R('edge', -1, 3, 1, 14), R(F ? 'blade' : 'edge', 0, 3, 1, 17), R(F ? 'blade' : 'light', -1, 16, 1, 1)];
const parts = [
  { id: 'tail', parent: 'hip', pivot: [-3, -1], z: 9, shapes: [P('dark', -1, 0, 3, 0, 1, 8, -2, 8), R('main', -1, 0, 1, 6)] },
  ...legParts({ th: ['pants', 'pantsDark'], sh: ['pants', 'pantsDark'], hi: 'pantsHi', shoe: ['white', 'shade'], sole: 'main', w: 3, l: 6.6, pf: 1, pb: -2 }),
  { id: 'line', parent: 'hip', pivot: [2, 0], z: 28, shapes: [R('white', 0, 0, 1, 4), R('brass', -1, 4, 3, 2), R('brass', 0, 6, 1, 1)] },
  { id: 'collar', parent: 'torso', pivot: [0, -10], z: 28, shapes: [R('white', -2, -1, 5, 1), R('shade', -2, -1, 1, 1)] },
  { id: 'armB', parent: 'torso', pivot: [-2, -9], z: 1, shapes: [R('shade', -1, -1, 2, 6)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 4.4], z: 2, shapes: [R('shade', -1, -0.5, 2, 3.6), R('dark', -1, 2, 2, 1), R('skinDark', -1, 3, 2, 2)] },
  { id: 'bladeB', parent: 'foreB', pivot: [0, 4.4], z: 0, shapes: bladeS(false) },
  { id: 'head', parent: 'torso', pivot: [0, -10], z: 30, shapes: [...FACE(),
    ...H(Hr, 1, -1, ['...hhhhhhh...', '.hhlllhhhhhh.', 'hhlllhhllhhhh', 'hhhhhhshhhhhh', 'hhhh..s...hhh', 'hh.........hh', 'hh..........h', 'dh...........', 'dh...........', '.d...........']),
  ] },
  ...eyes(),
  { id: 'lens', parent: 'head', pivot: [0, 0], z: 30, shapes: [R('lens', 0, -7, 3, 3), R('lens', 4, -7, 2, 3)] },
  { id: 'glass', parent: 'head', pivot: [0, 0], z: 32, shapes: [R('hairDark', 3, -7, 1, 1), R('hairDark', -2, -7, 2, 1), R('skinDark', 0, -8, 6, 1), R('skinDark', 0, -4, 3, 1), R('skinDark', 4, -4, 2, 1)] },
  { id: 'cut1', parent: 'hip', pivot: [0, -4], z: 5, hidden: true, shapes: [L('arc', 2, -16, 14, 30, -11)] },
];
const arm = [
  { id: 'blade', parent: 'foreF', pivot: [0, 4.4], z: 40, shapes: bladeS(true) },
  { id: 'armF', parent: 'torso', pivot: [2, -9], z: 43, shapes: [R('white', -1, -1, 2, 6)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 4.4], z: 42, shapes: [R('white', -1, -0.5, 2, 3.6), R('main', -1, 2, 2, 1), R('skin', -1, 3, 2, 2)] },
  { id: 'cupF', parent: 'foreF', pivot: [0, 4], z: 44, hidden: true, shapes: [R('edge', -2, -1, 4, 5), R('blade', -2, -1, 1, 5), R('main', -1, 1, 2, 2)] },
];
const rest: Pose = { af: 62, ff: 78, ru: 58, ab: 118, fb: 104, rb: 124, fx: 3, bx: -3 };
make({ id: 'minh', note: 'Minh, Khoa Toán – Cơ – Tin học.', hitbox: [14, 30], pal, hipY: -15, neckY: -25, leg: 6.6, feet: [1, -2], sh: { f: [2, -9], b: [-2, -9], u: 4.4, l: 4.4 },
  body: [cut(0, 4), cut(4, 7), cut(7, 10)], low: [R('pants', -3, 0, 6, 2), R('ink2', -3, 0, 6, 1)], parts, arm, rest, v: 2.7, tool: { id: 'blade', len: 20 }, toolB: { id: 'bladeB', len: 20 },
  chains: [{ ids: ['tail'], at: [-3, -1], rate: [0.3], drag: 0.35, lo: -6, hi: 40, parentAngle: () => 0 }, { ids: ['line'], at: [2, 0], rate: [0.18], drag: 0.3, wave: 5, lo: -40, hi: 50, parentAngle: () => 0 }],
  anims: (k) => {
    const { move } = k; const W = { blade: false, bladeB: true };
    common(k, { v: 2.7, runT: 16, runFn: (c) => ({ af: 138 + 8 * c, ff: 156 + 6 * c, ru: 166, ab: 158 - 8 * c, fb: 178 - 6 * c, rb: 186 }), show: { tool: W }, p: {
      jump: [{ af: 110, ff: 130, ru: 128, ab: 130, fb: 150, rb: 150 }, { af: 100, ff: 110, ru: 118, ab: 140, fb: 160, rb: 152 }],
      fall: [{ af: 10, ff: -20, ru: -34, ab: 170, fb: 200, rb: 214 }, { af: 6, ff: -26, ru: -40, ab: 174, fb: 206, rb: 220 }],
      guard: [{ af: 50, ff: 10, ru: -40, ab: 70, fb: 30, rb: 20 }, { af: 44, ff: -14, ru: -84, ab: 60, fb: 12, rb: 4 }],
      parry: [{ af: 20, ff: -14, ru: -70, ab: 40, fb: 0, rb: 14 }, { af: 30, ff: -14, ru: -80, ab: 50, fb: 6, rb: 8 }],
      blockstun: { af: 60, ff: 0, ru: -96, ab: 76, fb: 20, rb: -6 },
      guardbreak: [{ af: -40, ff: -70, ru: -120, ab: 190, fb: 210, rb: 226 }, { af: -30, ff: -60, ru: -104, ab: 196, fb: 216, rb: 236 }, { af: 112, ff: 90, ru: 30, rb: 150 }, { af: 106, ff: 84, ru: 34, rb: 146 }, { af: 90, ff: 80, ru: 44, rb: 136 }],
      hitstun: [{ af: 20, ff: -30, ru: -64, ab: 170, fb: 190, rb: 206 }, { af: 40, ff: 0, ru: -20, ab: 150, fb: 170, rb: 180 }, { af: 96, ff: 70, ru: 40, rb: 140 }],
      ko: [{ af: 20, ff: -30, ru: -70, rb: 200 }, { af: -20, ff: -60, ru: -60, rb: 210 }, { af: -40, ff: -50, ru: -20, rb: 190 }, { ru: 0, rb: 180 }],
      getup: [{ rb: 180 }, { af: 40, ff: 30, ru: 20, rb: 170 }, { af: 40, ff: 60, ru: 78, rb: 150 }, { af: 50, ff: 70, ru: 74, rb: 130 }, {}],
      dodge: [{ af: 160, ff: 172, ru: 174, rb: 186 }, { af: 166, ff: 178, ru: 176, rb: 188 }, { af: 166, ff: 178, ru: 176, rb: 188 }, { af: 120, ff: 100, ru: 100, rb: 150 }, {}],
      tag_in: [{ af: 160, ff: 170, ru: 172, rb: 186 }, { af: 30, ff: 0, ru: -30, ab: 150, fb: 180, rb: 210 }, {}],
      tag_out: [{ rb: 150 }, { af: 40, ff: -30, ru: -80, rb: 170 }, { af: -30, ff: -60, ru: -92, rb: 200 }],
    } });
    flask(k, { ...W, cupF: true });
    const w1: Pose = { hx: -3, hy: 1, T: -13, af: 206, ff: 236, ru: 208, ab: 40, fb: 10, rb: 30, bx: -7 }, h1: Pose = { hx: -1, hy: 2, T: 5, af: 2, ff: -2, ru: -4, ab: 170, fb: 180, rb: 184, fx: 8, bx: -7, ba: 20 };
    move('attack', [4, [[0, { ...w1, hx: -1, T: -6 }], [2, w1], [4, w1]]], [3, [[0, h1], [3, { ...h1, ru: 4 }]], { vx: 1, kick: 3, events: [slash(0, 4, 0, -20, 30, -56, -12, 3), dust(0, 5, -8, 2, -1)] }], [8, [[0, { ...h1, ru: 6 }], [4, { hx: 1, hy: 1, T: 8, af: 40, ff: 30, ru: 36, ab: 140, fb: 140, rb: 150, fx: 6, bx: -5 }, 'io'], [8, {}]]]);
    const h2: Pose = { hx: 2, hy: 2, T: 17, af: 150, ff: 170, ru: 172, ab: 4, fb: 0, rb: 0, fx: 9, bx: -7, ba: 20 };
    move('attack2', [4, [[0, { ...h1, hx: 2, T: 8, ab: 150, rb: 170 }], [4, { hx: 1, hy: 3, T: 4, af: 70, ff: 60, ru: 40, ab: 150, fb: 160, rb: 158, fx: 6, bx: -6 }]]], [3, [[0, h2], [3, { ...h2, rb: -8, fb: -6 }]], { vx: 1, kick: 3, events: [slash(0, 4, 1, -18, 31, 48, 2, 3), dust(0, 5, -8, 2, -1)] }], [10, [[0, { ...h2, rb: -10 }], [5, { hx: 2, hy: 1, T: 6, af: 110, ff: 110, ru: 110, ab: 40, fb: 20, rb: 10, fx: 6, bx: -5 }, 'io'], [10, {}]]]);
    const w3: Pose = { hx: -4, hy: 1, T: -20, af: -70, ff: -96, ru: -112, ab: 110, fb: 80, rb: 70, fx: 4, bx: -7 }, h3: Pose = { hx: 3, hy: 3, T: 12, af: -2, ff: 2, ru: 4, ab: 8, fb: -2, rb: -5, fx: 11, bx: -7, ba: 20 };
    move('attack3', [7, [[0, { ...w3, hx: -1, T: -6 }], [4, w3], [7, { ...w3, hx: -5 }]]], [4, [[0, h3], [4, { ...h3, hy: 4 }]], { vx: 2, kick: 4, events: [slash(0, 6, 4, -18, 32, -84, -10, 5), dust(0, 8, 10, 4, 1), dust(0, 8, -8, 3, -1)] }], [15, [[0, { ...h3, hy: 4 }], [6, { hx: 4, hy: 4, T: 22, hd: 8, af: 30, ff: 40, ru: 40, ab: 50, fb: 50, rb: 62, fx: 9, bx: -6 }, 'io'], [15, {}]]]);
    const a1: Pose = { hy: -2, T: 10, af: 40, ff: 30, ru: 26, ab: 170, fb: 180, rb: 176, fx: 5, fy: 5, fa: 25, bx: -5, by: 7, ba: 70, free: 1 };
    move('air', [5, [[0, { hy: -2, T: -6, af: -60, ff: -90, ru: -110, ab: 190, fb: 200, rb: 210, fx: 5, fy: 6, bx: -4, by: 4, ba: 50, free: 1 }], [5, { hy: -2, T: -8, af: -70, ff: -100, ru: -124, ab: 190, fb: 200, rb: 214, fx: 5, fy: 6, bx: -4, by: 4, ba: 50, free: 1 }]], { vy: 1 }],
      [4, [[0, a1], [4, { ...a1, af: 70, ff: 76, ru: 84, ab: 120, fb: 116, rb: 120 }]], { vy: 2, events: [slash(0, 5, 2, -17, 26, -64, 20, 4)] }], [9, [[0, { ...a1, af: 74, ff: 80, ru: 88, ab: 120, rb: 122 }], [9, { hy: -1, T: 4, af: 80, ff: 80, ru: 70, rb: 130, fx: 5, fy: 3, bx: -5, by: 2, free: 1 }]], { vy: 3 }]);
    const mir: Pose = { hx: 2, hy: 1, T: 10, af: 8, ff: -20, ru: -88, ab: 24, fb: 10, rb: 88, fx: 5, bx: -6, front: 1 };
    move('skill1', [5, [[0, { T: -4, af: 60, ff: 20, ru: -20, ab: 60, fb: 40, rb: 30 }], [5, { hx: -2, hy: 1, T: -10, af: 60, ff: -10, ru: -50, ab: 70, fb: 40, rb: 50, bx: -6 }]], { face: SHUT }], [10, [[0, { ...mir, hx: 1 }], [3, mir], [10, mir]], { events: [slash(0, 8, 6, -19, 24, -56, 40, 3), slash(4, 7, 6, -19, 24, 50, -40, 3)] }], [16, [[0, mir, 'io'], [6, { ...mir, ru: -70, rb: 70 }, 'io'], [16, {}]], { step: 2 }]);
    const ds: Pose = { hx: -4, hy: 5, T: 20, af: 160, ff: 176, ru: 178, ab: 150, fb: 168, rb: 190, fx: 6, bx: -9, ba: 20 }, dh: Pose = { hx: 1, hy: 1, T: 17, af: -14, ff: -16, ru: -16, ab: 164, fb: 164, rb: 164, fx: 6, fy: 3, bx: -10, by: 5, ba: 80, free: 1 };
    move('skill2', [10, [[0, { ...ds, hx: -1, hy: 2, T: 6 }], [5, ds], [10, { ...ds, hx: -5 }]]], [4, [[0, dh], [4, dh]], { vx: 6, kick: 4, vis: { cut1: true }, events: [dust(0, 8, -10, 5, -1)] }], [18, [[0, { ...dh, af: 0, ru: -6 }], [6, { hx: 2, hy: 5, T: 24, hd: 6, af: 60, ff: 70, ru: 70, ab: 150, fb: 150, rb: 156, fx: 8, bx: -7, ba: 20 }, 'io'], [18, {}]], { vis: { cut1: false }, events: [dust(4, 8, 6, 4, 1)] }]);
    const rh: Pose = { ...dh, af: 30, ff: 26, ru: 24, ab: 206, fb: 204, rb: 204, T: 14 };
    move('redirect', [4, [[0, { ...ds, T: 10 }], [4, { ...ds, hx: -2, T: -10, af: 230, ff: 236, ru: 226, rb: 170 }]], { step: 1 }], [4, [[0, rh], [4, rh]], { vx: 5, kick: 3, events: [slash(0, 5, 2, -20, 30, -80, 16, 5), dust(0, 8, -8, 4, -1)] }], [14, [[0, rh], [6, { hx: 1, hy: 4, T: 18, af: 80, ff: 80, ru: 74, rb: 150, fx: 7, bx: -6 }, 'io'], [14, {}]]]);
    const up: Pose = { hy: -1, T: -4, hd: -6, af: -76, ff: -86, ru: -99, ab: -100, fb: -94, rb: -82, bx: -4 }, sp: Pose = { hy: 2, T: 0, af: -10, ff: -24, ru: -40, ab: 190, fb: 204, rb: 220, fx: 5, bx: -6 };
    move('ultimate', [16, [[0, { T: -4 }], [8, up, 'io'], [16, { ...up, T: -6 }]], { face: SHUT }], [40, [[0, sp, 'out'], [12, { ...sp, ru: -30, rb: 210 }, 'io'], [20, { ...h3, hx: 3, T: 16, af: -30, ff: -30, ru: -30, ab: 30, fb: 26, rb: 24 }, 'io'], [28, { ...h3, hx: 4 }, 'io'], [40, { ...h3, hx: 4 }]], { step: 4, events: [slash(0, 10, 4, -20, 32, -72, -40, 4), slash(0, 10, -4, -20, 32, -108, -140, 4), slash(20, 12, 4, -18, 34, -76, -30, 4), dust(0, 10, -7, 4, -1), dust(20, 10, 9, 4, 1)] }], [20, [[0, { ...h3, hx: 4 }], [8, { hx: 1, hy: 3, T: 14, hd: 8, af: 70, ff: 60, ru: 50, ab: 90, rb: 120, fx: 5, bx: -5 }, 'io'], [20, {}]], { step: 3 }]);
    const as: Pose = { hx: 4, hy: 3, T: 22, af: 4, ff: 0, ru: 0, ab: 16, fb: 4, rb: 2, fx: 10, bx: -7, ba: 20 };
    move('assist', [12, [[0, w1], [6, { ...w1, hx: -4, hy: 3, ab: 170, fb: 190, rb: 196 }, 'io'], [12, { ...w1, hx: -5, hy: 3, ab: 170, fb: 190, rb: 196 }]]], [6, [[0, as], [6, as]], { step: 2, vx: 2, kick: 3, events: [slash(0, 7, 0, -10, 42, -90, -12, 6, 0.5), dust(0, 8, -8, 4, -1)] }], [14, [[0, as], [5, { ...as, af: 30, ru: 24, rb: 30 }, 'io'], [14, {}]]]);
  } });
