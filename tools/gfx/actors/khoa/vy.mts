// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/** VY, Sinh học: thấp, khối tóc xoăn tròn to hơn vai có mầm cây trên đỉnh, áo len xòe chuông, bình tưới; đánh bằng rễ mọc từ tay áo, dạng cánh có hai lá lớn sau lưng. */
import { B, FACE, FIERCE, H, L, OK, P, R, SHUT, common, dust, eyes, face, flask, legParts, make, slash, type Pose } from './kit';
const pal = {
  main: '#2fb98a', dark: '#1c8468', light: '#74e0b6', deep: '#12544e', pink: '#f3b6c4', pinkDark: '#d0849c', cream: '#fbf3e2',
  hair: '#7a4a35', hairLight: '#b57a4c', hairDark: '#56322c', skin: '#f6d2ae', skinDark: '#dba380', blush: '#f08f8a', eye: '#2a1420', eyeLight: '#6a4030', white: '#fbf6ea',
  leaf: '#8be36a', leafDark: '#3f9a4a', root: '#a8794a', rootLight: '#d9ad72', rootDark: '#74502f', tin: '#c8d6e0', tinDark: '#8497aa', arc: '#c9f2dc', dust: '#8e9bb3',
};
const M = { v: 'main', V: 'dark', u: 'light', g: 'deep', w: 'cream', p: 'pink' }, Hr = { h: 'hair', l: 'hairLight', d: 'hairDark' };
const top = ['VVvvvvuu', 'VVvvvvuvv', 'VVvvvvuvv', 'VVvvvvvuv', 'VVvvvvvuv'];
const parts = [
  { id: 'field', pivot: [0, 0], z: 50, hidden: true, shapes: [[-52, 9, 0], [-42, 13, 1], [-31, 7, 0], [-21, 10, 1], [20, 9, 0], [30, 14, 1], [41, 8, 0], [51, 12, 1], [61, 7, 0]].flatMap(([x, h, k]) => [R('leafDark', x, -h, 1, h), R('leaf', x - 3, -4, 3, 2), R('leaf', x + 1, -3, 3, 2), ...(k ? [R('pink', x - 3, -h - 2, 7, 3), R('pink', x - 1, -h - 4, 3, 7), R('pink', x - 2, -h - 3, 5, 5), R('pinkDark', x - 1, -h + 1, 3, 1), R('cream', x, -h - 1, 1, 1)] : [R('light', x - 2, -h - 2, 5, 3), R('cream', x - 1, -h - 3, 3, 3), R('pinkDark', x, -h - 2, 1, 1)])]) },
  { id: 'wingB', parent: 'torso', pivot: [-2, -8], z: 3, hidden: true, shapes: [P('leafDark', 0, 0, -5, -8, -13, -13, -17, -11, -13, -4, -5, 1), L('leaf', 1, 0, 0, -14, -10)] },
  { id: 'wingF', parent: 'torso', pivot: [-2, -7], z: 6, hidden: true, shapes: [P('leaf', 0, 0, -6, -7, -15, -10, -20, -6, -14, 0, -6, 3), L('leafDark', 1, 0, 0, -17, -5), L('leafDark', 1, -7, -2, -9, -6), L('leafDark', 1, -11, -3, -13, -7)] },
  ...legParts({ th: ['skin', 'skinDark'], sh: ['light', 'main'], shoe: ['pink', 'pinkDark'], toe: 'cream', sole: 'cream', w: 3, l: 5.1, pf: 1, pb: -2 }),
  { id: 'hem', parent: 'hip', pivot: [0, 0], z: 23, shapes: B(M, -7, 1, ['VVvvvvvvvvvvuu', 'VVVvvvvvvvvvvuv', 'gwgwgwgwgwgwgwg']) },
  { id: 'wingA', parent: 'torso', pivot: [1, -7], z: 45, hidden: true, shapes: [P('leaf', 0, 0, 6, -6, 16, -9, 24, -4, 16, 2, 6, 4), P('leafDark', 0, 0, 24, -4, 16, 2, 6, 4), L('leaf', 1, 4, 2, 18, -1)] },
  { id: 'bloom', parent: 'sprout', pivot: [0, -6], z: 34, hidden: true, shapes: [R('pink', -5, -3, 11, 5), R('pink', -3, -6, 7, 10), R('pinkDark', -5, 1, 3, 1), R('pinkDark', 3, 1, 3, 1), R('pinkDark', -2, 3, 5, 1), R('cream', -1, -3, 3, 3), R('light', 0, -2, 1, 1)] },
  { id: 'neck', parent: 'torso', pivot: [0, -9], z: 28, shapes: [R('light', -3, -1, 7, 2), R('main', -3, -1, 2, 2)] },
  { id: 'armB', parent: 'torso', pivot: [-3, -8], z: 1, shapes: [R('dark', -1, -1, 3, 5)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 3.6], z: 2, shapes: [R('dark', -1, -0.5, 3, 3.5), R('skinDark', -1, 3, 2, 1.6)] },
  { id: 'puff', parent: 'head', pivot: [0, 0], z: 29, shapes: H(Hr, -4, -4, [
    '......hhhh.hhhh.....', '....hhhllhhhllhh....', '..hhhllhhhhhhhhhhh..', '..hllhhhhhhhhhhllh..', '.hhlhhhhhhhhhhhhhhh.', '.hhhhhhhhhhhhhhhhhh.', '..hhhhhhhhhhhhhhhh..', '.hlhhhhhhhhhhhhhhhh.', '.hhhhhhhhhhhhhhhhhh.', '.dhhhhhhhhhhhhhhhh..', '..dhhhhhhhhhhhhhhhh.', '.dhlhhhhhhhhhhhhhhd.', '.ddhhhhhhhhhhhhhhd..', '...dhhdddd..ddhdd...']) },
  { id: 'head', parent: 'torso', pivot: [0, -9], z: 30, shapes: [...FACE()] },
  ...eyes(),
  { id: 'curl', parent: 'head', pivot: [0, 0], z: 32, shapes: [...H(Hr, -1, 0, ['..hhhllhhhhhhh..', '.hhllhhhhhllhhh.', 'hhhhhhhhhhhhhhhh', 'hhhh.hhh..hhh.hh', 'hhh...h....h..hh', 'hhh...........hh', 'hh............hh', 'hlh............h', 'hhh............h', 'dhh...........h.']), R('pink', -5, -8, 3, 3), R('cream', -4, -7, 1, 1)] },
  { id: 'sprout', parent: 'head', pivot: [0, -16], z: 33, shapes: [R('leafDark', 0, -4, 1, 5), P('leaf', 0, -4, -6, -8, -6, -5, -3, -3), P('leaf', 1, -4, 6, -9, 7, -6, 4, -3), R('leafDark', -3, -5, 3, 1), R('leafDark', 1, -5, 3, 1)] },
];
const seg = (i: number, n: number) => ({ id: 'w' + (i + 1), parent: i ? 'w' + i : 'foreF', pivot: [0, i ? 6 : 3], z: 41 - i, zO: 28 - i, hidden: i === 0, shapes: i === n - 1 ? [P('root', -1.6, -0.5, 1.6, -0.5, 0.6, 8, -0.6, 8), R('leaf', -2, 3, 2, 2)] : [R('root', -1.6, -0.6, 3.2, 7), R('rootLight', 0, -0.6, 1.2, 7), ...(i % 2 ? [R('leaf', -3, 2, 2, 2), R('leafDark', -3, 4, 1, 1)] : [R('rootDark', -2, 3, 1, 2)])] });
const N = 5;
const arm = [
  { id: 'can', parent: 'foreF', pivot: [0, 4], z: 40, shapes: [] },
  ...Array.from({ length: N }, (_, i) => seg(i, N)),
  { id: 'armF', parent: 'torso', pivot: [2, -8], z: 43, shapes: [R('light', -1, -1, 3, 1), R('main', -1, 0, 3, 4)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 3.6], z: 42, shapes: [R('main', -1, -0.5, 3, 3.2), R('light', -1, 2, 3, 1), R('skin', -1, 3, 2, 1.8)] },
  { id: 'cup', parent: 'foreF', pivot: [0, 4], z: 44, hidden: true, shapes: [] },
];
const can = [R('tinDark', -3, 1, 6, 6), R('tin', -2, 1, 5, 5), R('white', 1, 2, 1, 3), R('tinDark', -2, 0, 4, 1), L('tin', 1, 3, 5, 7, 1), R('tinDark', 6, 0, 3, 2)];
(arm[0] as any).shapes = can; (arm.at(-1) as any).shapes = [R('tinDark', -2, -2, 4, 5), R('tin', -2, -2, 2, 5), R('leaf', -1, -3, 3, 1)];
arm.push({ id: 'pod', parent: 'foreF', pivot: [0, 5], z: 44, hidden: true, shapes: [R('leafDark', -2, -2, 5, 4), R('leaf', -2, -2, 3, 2), R('pink', -1, 1, 3, 2)] }, { id: 'pot', parent: 'foreF', pivot: [0, 5], z: 44, hidden: true, shapes: [P('root', -4, 0, 5, 0, 4, 7, -3, 7), R('rootLight', -4, 0, 9, 2), R('leafDark', 0, -4, 1, 4), P('leaf', 0, -3, -5, -7, -4, -3), P('leaf', 1, -3, 6, -7, 5, -3), R('pink', -1, -6, 3, 3), R('cream', 0, -5, 1, 1)] });
const rest: Pose = { af: 60, ff: 24, ru: 90, ab: 100, fb: 95, fx: 3, bx: -3, cg: 0, gr: 0.05, wf: 0, wb: 0, wa: 0 };
make({ id: 'vy', note: 'Vy, Khoa Sinh học.', hitbox: [14, 29], pal, hipY: -12, neckY: -21, leg: 5.1, feet: [1, -2], sh: { f: [2, -8], b: [-3, -8], u: 3.6, l: 3.6 }, headBox: [-6, -12, 7, -2],
  body: [B(M, -4, -9, top.slice(0, 3)), B(M, -4, -6, top.slice(3, 5)), B(M, -4, -4, ['VVvvvvvuv'])], low: B(M, -5, -4, ['VVvvvvvvuv.', 'VVvvvvvvvuv', 'VVvvvvvvvuv', 'VVvvvvvvvvuv', 'VVvvvvvvvvuv']), parts, arm, rest, v: 2.2, whip: { ids: Array.from({ length: N }, (_, i) => 'w' + (i + 1)), len: 6 },
  slide: ['sprout', 'puff', 'hem'],
  extra: (p) => ({ field: { sy: Math.round(p.gr * 100) / 100 }, can: { r: Math.round(p.cg - (p.ff - 90) - p.T) }, pot: { r: Math.round(90 - p.ff) }, wingF: { r: Math.round(p.wf - p.T) }, wingB: { r: Math.round(p.wb - p.T) }, wingA: { r: Math.round(p.wa - p.T) } }),
  chains: [{ ids: ['sprout'], at: [0, -16], rate: [0.25], drag: 0.3, wave: 5, lo: -20, hi: 24, parentAngle: (p) => p.hd }, { ids: ['puff'], at: [0, -14], rate: [0.4], drag: 0.15, lo: -8, hi: 10, parentAngle: (p) => p.hd }, { ids: ['hem'], at: [0, 0], rate: [0.35], drag: 0.2, lo: -10, hi: 16, parentAngle: () => 0 }],
  anims: (k) => {
    const { move, add } = k; const noCan = { can: false }, W = { can: false, w1: true }, wing = { can: false, wingB: true, wingF: true };
    common(k, { v: 2.2, runT: 9, bob: 1.2, runFn: (c) => ({ af: 84 + 24 * c, ff: 50 + 20 * c }), show: { tool: noCan, guard: W, ko: noCan, getup: noCan, dodge: noCan }, p: {
      idle: [{}, { cg: -4 }, {}, { cg: 6 }],
      jump: [{ af: 20, ff: -20 }, { af: 40, ff: 10 }], fall: [{ af: -20, ff: -40, ab: 190, fb: 220 }, { af: -26, ff: -46, ab: 196, fb: 226 }],
      guard: [{ af: 30, ff: 10, ru: 70, cv: -20 }, { af: 40, ff: 20, ru: 50, cv: -33, hy: 3 }], parry: { af: 30, ff: 10, ru: 36, cv: -33 }, blockstun: { af: 50, ff: 30, ru: 56, cv: -38 },
      guardbreak: [{ af: -40, ff: -60 }, { af: -30, ff: -50 }, { af: 110, ff: 90 }, { af: 104, ff: 84 }, { af: 90, ff: 60 }], hitstun: [{ af: 20, ff: -30 }, { af: 40, ff: 0 }, { af: 100, ff: 66 }],
      ko: [{ af: 20, ff: -30 }, { af: -20, ff: -60 }, { af: -40, ff: -50, hdx: 6 }, { hdx: 7 }], getup: [{ hdx: 7 }, { af: 40, ff: 30 }, { af: 50, ff: 80 }, { af: 60, ff: 60 }, {}],
      dodge: [{ af: 160, ff: 170 }, { af: 165, ff: 178 }, { af: 165, ff: 178 }, { af: 120, ff: 60 }, {}], tag_in: [{ af: 150, ff: 150 }, { af: 20, ff: -20 }, {}], tag_out: [{}, { af: 20, ff: -40 }, { af: -40, ff: -70 }],
    } });
    flask(k, { can: false, cup: true });
    const w1: Pose = { hx: -3, hy: 1, T: -12, af: 210, ff: 230, ru: 206, cv: 13, ab: 40, fb: 10, bx: -6 }, h1: Pose = { hx: 3, hy: 2, T: 14, af: 2, ff: 0, ru: -4, cv: 2, ab: 160, fb: 170, fx: 7, bx: -6, ba: 20 };
    move('attack', [7, [[0, { ...w1, hx: -1, T: -4 }], [4, w1], [7, { ...w1, T: -14 }]]], [3, [[0, h1], [3, { ...h1, ru: 0 }]], { kick: 3, events: [slash(0, 4, 10, -17, 34, -34, 2, 4), dust(0, 5, -7, 2, -1)] }], [11, [[0, { ...h1, ru: 4, cv: 5 }], [5, { hx: 1, hy: 1, T: 6, af: 50, ff: 40, ru: 50, cv: 18, fx: 5, bx: -4 }, 'io'], [11, { af: 60, ff: 40, ru: 80, cv: 40 }]], { show: [[0, face(FIERCE, W)], [8, face(OK, { w1: false, can: true })]] }], W);
    const w2: Pose = { hx: -1, hy: 3, T: 10, af: 130, ff: 150, ru: 160, cv: -8, ab: 30, fb: 0, fx: 5, bx: -6 }, h2: Pose = { ...h1, hx: 4, ru: 6, cv: -4 };
    move('attack2', [7, [[0, { ...w2, T: 4 }], [4, w2], [7, w2]]], [3, [[0, h2], [3, { ...h2, ru: -2, cv: -5 }]], { kick: 3, events: [slash(0, 4, 12, -16, 34, 30, -14, 4), dust(0, 5, -7, 2, -1)] }], [12, [[0, { ...h2, ru: -8, cv: -8 }], [6, { hx: 1, hy: 1, T: 4, af: 20, ff: 0, ru: -30, cv: -20, fx: 5, bx: -4 }, 'io'], [12, { af: 40, ff: 10, ru: 0, cv: 40 }]], { show: [[0, face(FIERCE, W)], [8, face(OK, { w1: false, can: true })]] }], W);
    const w3: Pose = { hx: 0, hy: 5, T: 24, hd: 10, af: 70, ff: 84, ru: 80, cv: -20, ab: 60, fb: 70, fx: 5, bx: -7 }, h3: Pose = { hx: 6, hy: 1, T: 22, af: -12, ff: -16, ru: -10, cv: -4, ab: 20, fb: 0, fx: 9, bx: -7, ba: 20 };
    move('attack3', [11, [[0, { ...w3, hy: 2, T: 10 }], [5, w3], [11, { ...w3, hx: -2, hy: 6, T: 26 }]], { events: [dust(3, 8, 10, 4, 1)] }], [4, [[0, h3], [4, { ...h3, ru: -18, T: 18 }]], { kick: 4, events: [slash(0, 6, 14, -14, 38, 44, -26, 6), dust(0, 9, 16, 5, 1), dust(0, 8, -8, 3, -1)] }], [18, [[0, { ...h3, ru: -22, cv: -6 }], [8, { hx: 2, hy: 1, T: 0, af: 0, ff: -20, ru: -50, cv: -24, fx: 6, bx: -5 }, 'io'], [18, { af: 50, ff: 20, ru: 20, cv: 40 }]], { show: [[0, face(FIERCE, W)], [14, face(OK, { w1: false, can: true })]] }], W);
    const fly: Pose = { hy: -2, fx: 4, fy: 6, fa: 20, bx: -4, by: 4, ba: 50, free: 1 }, ah: Pose = { ...fly, T: 8, af: 34, ff: 34, ru: 30, cv: 4, ab: 190, fb: 200 };
    move('air', [8, [[0, { ...fly, T: -4, af: -40, ff: -70, ru: -100, cv: -12 }], [8, { ...fly, T: -10, af: -70, ff: -110, ru: -140, cv: -10, ab: 30, fb: 0 }]], { vy: 1 }], [4, [[0, ah], [4, { ...ah, ru: 46, cv: 6 }]], { vy: 2, events: [slash(0, 5, 3, -17, 32, -50, 34, 5)] }], [12, [[0, { ...ah, ru: 50, cv: 8 }], [12, { ...fly, af: 60, ff: 50, ru: 80, cv: 20 }]], { vy: 3 }], W);
    // dạng cánh
    const fw = (wa: number, o: Pose = {}): Pose => ({ hx: 3, hy: 1, T: 16, af: 130, ff: 150, ab: 150, fb: 160, fx: 7, bx: -6, ba: 20, wa, wf: 20, wb: 30, ...o }), bk: Pose = { hx: -3, hy: 2, T: -10, af: 60, ff: 20, ab: 60, fb: 30, bx: -6, wf: 40, wb: 50, wa: -80 }, A = { ...wing, wingA: true };
    move('wing_attack', [5, [[0, { ...bk, hx: -1 }], [5, bk]], { vis: { wingF: true } }], [3, [[0, fw(-8)], [3, fw(6)]], { vx: 1, vis: A, events: [slash(0, 4, 3, -16, 27, -60, 4, 4), dust(0, 5, -7, 2, -1)] }], [9, [[0, fw(12)], [9, { wf: -10, wb: 0, wa: 60 }]], { vis: { wingA: false } }], wing);
    move('wing_attack2', [5, [[0, { ...fw(40), T: 6 }], [5, { hx: 0, hy: 4, T: 8, af: 120, ff: 130, fx: 5, bx: -6, wf: -40, wb: -30 }]]], [3, [[0, fw(10, { hx: 4 })], [3, fw(-10, { hx: 4 })]], { vx: 1, vis: A, events: [slash(0, 4, 4, -14, 28, 44, -10, 4), dust(0, 5, -7, 2, -1)] }], [10, [[0, fw(-16, { hx: 4 })], [10, { wf: -10 }]], { vis: { wingA: false } }], wing);
    move('wing_attack3', [8, [[0, { ...bk, hy: 3, T: 4 }], [8, { hx: -2, hy: 6, T: 20, af: 130, ff: 150, ab: 140, fb: 150, fx: 5, bx: -7, wf: -40, wb: -46 }]]], [4, [[0, fw(-20, { hx: 5, hy: -1, T: 14, wf: 30 })], [4, fw(-40, { hx: 5, hy: -1, T: 8, wf: 40 })]], { vx: 2, vis: A, events: [slash(0, 6, 6, -14, 30, 50, -50, 6), dust(0, 8, 8, 4, 1)] }], [15, [[0, fw(-46, { hx: 5, T: 8 })], [15, { wf: -10 }]], { vis: { wingA: false } }], wing);
    move('wing_air', [6, [[0, { ...fly, wf: 30, wb: 40, T: -4 }], [6, { ...fly, wf: 60, wb: 64, T: -8, af: 40, ff: 0 }]], { vy: 1 }], [5, [[0, { ...fly, T: 20, wf: -20, wb: -10, wa: 10, af: 140, ff: 160 }], [5, { ...fly, T: 20, wf: -40, wb: -30, wa: 40, af: 140, ff: 160 }]], { vis: A, events: [slash(0, 6, 1, -14, 26, -56, 44, 4)] }], [9, [[0, { ...fly, T: 14, wf: -40, wb: -30 }], [9, { ...fly, wf: 10, wb: 20 }]], { vis: { wingA: false }, vy: 2 }], wing);
    const pod = { can: false, pod: true };
    move('skill1', [12, [[0, { af: 60, ff: 0 }], [6, { hx: -1, T: -6, hd: 4, af: 60, ff: -50, ab: 60, fb: -20, front: 1 }, 'io'], [12, { hx: -1, T: -8, hd: 4, af: 58, ff: -54, ab: 60, fb: -24, front: 1 }]], { vis: pod, face: SHUT }], [2, [[0, { hx: 3, hy: 5, T: 26, hd: 6, af: 40, ff: 50, ab: 60, fb: 50, fx: 7, bx: -7, ba: 20 }]], { vis: { pod: false }, events: [dust(0, 5, 14, 4, 1)] }], [14, [[0, { hx: 3, hy: 5, T: 26, hd: 6, af: 40, ff: 50, ab: 60, fb: 50, fx: 7, bx: -7, ba: 20 }], [5, { hx: 2, hy: 4, T: 20, af: 50, ff: 50, fx: 6, bx: -6 }, 'io'], [14, {}]], { vis: { pod: false } }], pod);
    move('skill2', [14, [[0, { hy: 2 }], [7, { hy: 5, T: 12, hd: 10, af: 60, ff: -40, ab: 70, fb: -30, front: 1 }, 'io'], [14, { hy: 6, T: 14, hd: 10, af: 60, ff: -50, ab: 70, fb: -40, front: 1 }]], { face: SHUT, vis: noCan }], [2, [[0, { hy: -1, T: 0, af: -20, ff: -40, ab: 200, fb: 220, fx: 5, bx: -5, wf: 24, wb: 30, wa: -30 }]], { vis: A, events: [slash(0, 6, 0, -22, 30, -152, -28, 5), dust(0, 8, 8, 5, 1), dust(0, 8, -8, 5, -1)] }], [12, [[0, { hy: -1, af: -10, ff: -30, ab: 190, fb: 200, fx: 5, bx: -5, wf: 24, wb: 30, wa: -30 }, 'io'], [12, { wf: -20, wb: -10, wa: 40 }]], { show: [[0, face('eyesHappy', A)], [6, { wingA: false }]] }]);
    const gd: Pose = { hy: 6, T: 24, hd: 8, af: 60, ff: 84, ab: 70, fb: 90, fx: 6, bx: -7 }, bl: Pose = { hy: -1, T: -2, af: -50, ff: -74, ab: 230, fb: 256, fx: 4, bx: -4 };
    move('ultimate', [20, [[0, { hy: 2, T: 8 }], [8, gd, 'io'], [20, { ...gd, hy: 7 }]], { face: SHUT, vis: noCan, events: [dust(8, 10, 8, 4, 1)] }], [44, [[0, { ...bl, gr: 0.2 }, 'out'], [12, { ...bl, gr: 1.1 }, 'io'], [22, { ...bl, hy: 1, gr: 1 }, 'io'], [44, { ...bl, gr: 1 }]], { step: 4, wave: 2, vis: { can: false, bloom: true, field: true }, face: 'eyesHappy', events: [slash(0, 10, 0, -14, 34, 200, 340, 4), dust(0, 12, 8, 6, 1), dust(0, 12, -8, 6, -1)] }], [20, [[0, { ...bl, gr: 1 }], [8, { hy: 3, T: 12, hd: 8, af: 90, ff: 70 }, 'io'], [20, {}]], { step: 3, show: [[0, face(OK, { can: false, bloom: true, field: true })], [6, { field: false }], [12, { bloom: false, can: true }]] }]);
    const pt: Pose = { hx: 2, hy: 5, T: 22, hd: 6, af: 36, ff: 30, ab: 46, fb: 30, fx: 6, bx: -6 }, pv = { can: false, pot: true };
    move('assist', [10, [[0, { hx: -2, T: -8, af: 50, ff: 0, ab: 60, fb: 10, front: 1 }], [10, { hx: -1, hy: 1, T: -10, af: 40, ff: -14, ab: 50, fb: 0, front: 1 }]], { face: OK }], [2, [[0, pt]], { face: 'eyesHappy', events: [dust(0, 6, 12, 4, 1)] }], [14, [[0, pt, 'io'], [6, { ...pt, hy: 3, T: 10 }, 'io'], [14, {}]], { show: [[0, face('eyesHappy', pv)], [4, { pot: false, can: true }], [9, face(OK)]] }], pv);
    const tend: Pose = { hy: 5, T: 14, hd: 6, af: 40, ff: 14, ab: 80, fb: 40, fx: 5, bx: -6, cg: 34 };
    move('spore', [60, [[0, { cg: 0 }, 'io'], [30, tend, 'io'], [60, tend]], { step: 4, face: OK }], [180, [[0, tend, 'io'], [45, { ...tend, hy: 4 }, 'io'], [90, tend, 'io'], [135, { ...tend, hy: 4 }, 'io'], [180, tend]], { step: 6, face: 'eyesHappy' }], [1, [[0, tend]], { step: 1, face: OK }]);
  } });
