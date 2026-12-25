// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
import { ROOT, build, type Anim, type Pose, type Def } from './lib';
import { chains, extra, legs, overShoulder, palette, parts, sh, slideNotSpin, stylise } from './an_design';
const rest: Pose = { hx: 0, hy: 0, T: 0, ty: 0, hd: 0, hdx: 0, hdy: 0, af: 76, ff: 76, ab: 95, fb: 95, fx: 3, fy: 0, fa: 0, bx: -3, by: 0, ba: 0, ru: 66, free: 0, lie: 0 };
const A: Record<string, Anim> = {}; const groups: string[][] = [];
const add = (n: string, a: Anim) => { A[n] = a; groups.push([n]); };
/** Ba pha nối nhau. */
const move = (n: string, s: [number, any[], any?], a: [number, any[], any?], r: [number, any[], any?]) => {
  const mk = (ph: string, [ticks, ks, x]: any): Anim => ({ ticks, phase: ph, step: 2, wave: 0.6, ...(x ?? {}), keys: ks.map(([t, p, e]: any) => ({ t, p, e: e ?? 'out' })) });
  A[n + '.startup'] = mk('startup', s); A[n + '.active'] = mk('active', a); A[n + '.recovery'] = mk('recovery', r); groups.push([n + '.startup', n + '.active', n + '.recovery']);
};
const F = 'eyesFierce', fierce: [number, any][] = [[0, { eyes: false, eyesFierce: true }]], hurt: [number, any][] = [[0, { eyes: false, eyesHurt: true }]], shut: [number, any][] = [[0, { eyes: false, eyesShut: true }]];
/** Thế đỡ: hiện cả hai đầu ngoặc của thước. */
const bracket = (face: string): [number, any][] => [[0, { eyes: false, [face]: true, hook: true }]];
const slash = (t: number, life: number, x: number, y: number, r: number, a0: number, a1: number, w = 4) => ({ t, life, kind: 'slash', c: 'paper', x, y, r, a0, a1, w });
const dust = (t: number, life: number, x: number, n: number, dir: number) => ({ t, life, kind: 'dust', c: 'dust', x, y: 0, n, dir });

add('idle', { ticks: 192, step: 8, loop: true, keys: [
  { t: 0, p: {} }, { t: 48, p: { ty: 1, af: 73, ff: 73, ab: 97, fb: 97 } }, { t: 96, p: {} }, { t: 144, p: { ty: 1, af: 74, ff: 74, ab: 96, fb: 96 } }],
  show: [[0, { eyes: true, eyesShut: false }], [72, { eyes: false, eyesShut: true }], [80, { eyes: true, eyesShut: false }], [168, { eyes: false, eyesShut: true }], [176, { eyes: true, eyesShut: false }]] });
/** Chạy: bàn chân đặt đất lùi đúng tốc độ thật. */
export const runner = (v: number, C: number, plant: number, front: number, lift: number) => (t: number) => {
  const foot = (u: number): [number, number, number] => { u = ((u % C) + C) % C; if (u <= plant) { const k = u / plant; return [front - v * u, k > 0.7 ? (k - 0.7) * 6 : 0, k > 0.7 ? (k - 0.7) * 100 : k < 0.15 ? -8 : 0]; }
    const k = (u - plant) / (C - plant); const s = k * k * (3 - 2 * k); const back = front - v * plant; return [back - 3 * Math.sin(Math.min(1, k * 2.2) * Math.PI) + (front - back) * s, 1.8 + lift * Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.95) * (1 - k * 0.35) - 1.8 * k, 30 + 45 * Math.sin(k * Math.PI) - 45 * k]; };
  return [foot(t), foot(t + C / 2)] as const;
};
const run = runner(2.6, 16, 5, 6.2, 5);
add('run', { ticks: 16, step: 2, loop: true, vx: 2.6, vy: 0.25, wave: 1.5, keys: [{ t: 0, p: {} }], show: [[0, { eyes: true }]], events: [dust(4, 5, -7, 3, -1), dust(12, 4, -7, 3, -1)],
  fn: (t, p) => { const [f, b] = run(t); const w = (t / 16) * Math.PI * 2, s = Math.cos(w - 0.35); const bob = Math.cos(((t - 1.6) / 8) * Math.PI * 2);
    return { ...p, hx: 1, hy: 0.1 + 1.3 * bob, T: 13 + 2 * bob, hd: 2, hdx: 1, hdy: bob > 0.6 ? 1 : 0, fx: f[0] + 1, fy: Math.max(0, f[1]), fa: f[1] > 3.5 && f[0] < -4 ? f[2] : 0, bx: b[0] + 1, by: Math.max(0, b[1]), ba: b[1] > 3.5 && b[0] < -4 ? b[2] : 0, af: 100 + 52 * s, ff: 62 + 48 * s, ru: 170 + 6 * s, ab: 100 - 44 * s, fb: 40 - 40 * s }; } });
add('jump', { ticks: 16, step: 4, vy: -4, vx: 1, keys: [
  { t: 0, p: { hy: -1, T: 8, af: 60, ff: 30, ru: 150, ab: -40, fb: -70, fx: 3, fy: 1, fa: 50, bx: -5, by: 0, ba: 55, free: 1 } },
  { t: 8, p: { hy: -1, T: 6, af: 120, ff: 90, ru: 158, ab: -10, fb: -50, fx: 5, fy: 7, fa: 20, bx: -5, by: 2, ba: 60, free: 1 } }] });
add('fall', { ticks: 16, step: 4, loop: true, vy: 4, vx: 3, keys: [
  { t: 0, p: { hy: -2, T: -3, af: 160, ff: 200, ru: 215, ab: 10, fb: -40, fx: 5, fy: 4, fa: 15, bx: -5, by: 3, ba: 35, free: 1 } },
  { t: 8, p: { hy: -2, T: -2, af: 166, ff: 208, ru: 222, ab: 4, fb: -48, fx: 5, fy: 5, fa: 20, bx: -6, by: 3, ba: 40, free: 1 } }] });
const G: Pose = { hx: -1, hy: 2, T: -5, af: 40, ff: -14, ru: -78, ab: 50, fb: 0, fx: 4, bx: -6 };
add('guard', { ticks: 24, step: 2, keys: [{ t: 0, p: { ...G, hx: 0, hy: 1, T: 0, af: 60, ff: 10, ru: -30 }, e: 'out' }, { t: 2, p: G }, { t: 24, p: { ...G, hy: 2.4 } }], show: bracket(F) });
add('blockstun', { ticks: 16, step: 2, keys: [{ t: 0, p: { ...G, hx: -4, T: -14, hdx: 0, af: 60, ff: 0, ru: -96, bx: -8, fx: 3 }, e: 'out' }, { t: 16, p: { ...G, hx: -2, T: -8, fx: 3, bx: -7 } }], show: bracket('eyesShut'), events: [dust(0, 10, -8, 3, -1)] });
add('guardbreak', { ticks: 48, step: 4, keys: [
  { t: 0, p: { hx: -2, T: -20, hd: -10, af: 190, ff: 215, ru: -120, ab: -20, fb: -60, fx: 3, bx: -7 } }, { t: 8, p: { hx: -4, T: -26, hd: -14, af: 205, ff: 232, ru: -98, ab: -30, fb: -75, fx: 3, fy: 0, bx: -8 }, e: 'io' },
  { t: 18, p: { hx: 0, hy: 2, T: 22, hd: 12, hdy: 1, af: 116, ff: 84, ru: 18, ab: 92, fb: 84, fx: 3, bx: -4 }, e: 'io' }, { t: 32, p: { hx: -1, hy: 3, T: 26, hd: 16, hdy: 1, af: 108, ff: 80, ru: 24, ab: 86, fb: 78, fx: 3, bx: -4 }, e: 'io' }, { t: 48, p: { hy: 2, T: 18, hd: 8, af: 94, ff: 76, ru: 28, ab: 94, fb: 80, fx: 3, bx: -4 } }], show: hurt });
add('hitstun', { ticks: 24, step: 3, keys: [
  { t: 0, p: { hx: -3, T: -24, hd: -14, af: 30, ff: -20, ru: -60, ab: 40, fb: 0, fx: 4, fy: 1, fa: -15, bx: -5 }, e: 'out' }, { t: 4, p: { hx: -4, hy: 1, T: -28, hd: -16, af: 50, ff: 10, ru: -20, ab: 60, fb: 20, fx: 4, fy: 1, fa: -18, bx: -6 }, e: 'io' },
  { t: 14, p: { hx: -2, hy: 2, T: 14, hd: 6, hdy: 1, af: 100, ff: 66, ru: 30, ab: 84, fb: 50, fx: 3, bx: -5 } }, { t: 24, p: { hx: -2, hy: 2, T: 12, hd: 5, af: 102, ff: 70, ru: 28, ab: 86, fb: 54, fx: 3, bx: -5 } }], show: hurt });
add('ko', { ticks: 48, step: 3, keys: [
  { t: 0, p: { hx: -2, T: -20, hd: -14, af: 20, ff: -30, ru: -70, ab: 30, fb: -10, fx: 4, fy: 2, fa: -20, bx: -4, free: 1, lie: 1 }, e: 'lin' },
  { t: 8, p: { hx: -5, hy: 3, T: -52, hd: -44, af: -20, ff: -60, ru: -60, ab: 10, fb: -40, fx: 5, fy: 6, fa: -50, bx: -1, by: 2, ba: -30, free: 1, lie: 1 }, e: 'in' },
  { t: 14, p: { hx: -6, hy: 7, T: -88, hd: -86, hdx: 2, af: -40, ff: -50, ru: -20, ab: -60, fb: -70, fx: 4, fy: 7, fa: -80, bx: 3, by: 4, ba: -70, free: 1, lie: 1 }, e: 'out' },
  { t: 18, p: { hx: -7, hy: 5, T: -92, hd: -92, hdx: 3, af: -10, ff: 0, ru: -4, ab: 170, fb: 170, fx: 3, fy: 4, fa: -85, bx: 3, by: 1, ba: -80, free: 1, lie: 1 }, e: 'in' },
  { t: 24, p: { hx: -7, hy: 7, T: -90, hd: -90, hdx: 3, af: 10, ff: -4, ru: 0, ab: 150, fb: 170, fx: 3, fy: 1, fa: -90, bx: 2, by: 0, ba: -80, free: 1, lie: 1 } },
  { t: 48, p: { hx: -7, hy: 7, T: -90, hd: -90, hdx: 3, af: 10, ff: -4, ru: 0, ab: 150, fb: 170, fx: 3, fy: 1, fa: -90, bx: 2, by: 0, ba: -80, free: 1, lie: 1 } }], show: [[0, { eyes: false, eyesHurt: true }], [18, { eyesHurt: false, eyesShut: true }]], events: [dust(15, 9, -14, 5, -1), dust(15, 9, 2, 4, 1)] });
const D: Pose = { hx: 0, hy: 4, T: 46, hd: 8, hdx: 1, hdy: 1, af: 168, ff: 182, ru: 184, ab: 150, fb: 170, fx: 8, fa: 0, bx: -9, by: 0, ba: 35 };
add('dodge', { ticks: 22, step: 2, vx: 3, keys: [
  { t: 0, p: { ...D, hy: 3, T: 28, fx: 5, bx: -7 }, e: 'out' }, { t: 3, p: D, e: 'lin' }, { t: 14, p: { ...D, hy: 4.4, T: 42 }, e: 'io' }, { t: 18, p: { hy: 3, T: 14, af: 130, ff: 110, ru: 130, ab: 60, fb: 20, fx: 6, fa: -8, bx: -7 }, e: 'io' }, { t: 22, p: { hy: 1, T: 5, fx: 3, bx: -4, ru: 30 } }],
  show: [[0, { eyes: false, eyesFierce: true }], [18, { eyesFierce: false, eyes: true }]], events: [dust(0, 8, -9, 5, -1), dust(8, 7, -10, 3, -1), dust(16, 6, 6, 3, 1)] });

// ── chuỗi đòn ──
const h1: Pose = { hx: 3, hy: 2, T: 15, hd: 2, af: 2, ff: -2, ru: -5, ab: 160, fb: 190, fx: 8, bx: -7, ba: 20 };
const w1: Pose = { hx: -3, hy: 1, T: -13, af: 212, ff: 262, ru: 218, ab: 40, fb: 0, fx: 3, bx: -7 };
move('attack', [5, [[0, { ...w1, hx: -1, T: -6, af: 170, ff: 210, ru: 170 }], [3, w1], [5, { ...w1, T: -14 }]], { show: fierce }],
  [3, [[0, h1], [3, { ...h1, af: 12, ff: 10, ru: 8 }]], { step: 1, vx: 1, kick: 3, show: fierce, events: [slash(0, 5, 4, -18, 27, -58, 8, 5), dust(0, 5, -8, 2, -1)] }],
  [9, [[0, { ...h1, af: 12, ff: 12, ru: 12 }], [4, { hx: 2, hy: 1, T: 8, af: 45, ff: 35, ru: 40, ab: 130, fb: 120, fx: 6, bx: -5 }, 'io'], [9, { fx: 4, bx: -3 }]], { show: [[0, { eyes: false, eyesFierce: true }], [8, { eyesFierce: false, eyes: true }]], events: [slash(-3, 5, 4, -18, 27, -58, 8, 5)] }]);
const w2: Pose = { hx: -1, hy: 3, T: 16, hd: 6, af: 128, ff: 150, ru: 150, ab: 20, fb: -30, fx: 5, bx: -6 };
const h2: Pose = { hx: 5, hy: 1, T: 8, hd: -2, af: -4, ff: -10, ru: 2, ab: 120, fb: 150, fx: 9, bx: -7, ba: 28 };
move('attack2', [5, [[0, { ...w2, T: 10, af: 100, ff: 125, ru: 135 }], [3, w2], [5, w2]], { show: fierce }],
  [3, [[0, h2], [3, { ...h2, af: -22, ff: -28, ru: -20 }]], { step: 1, vx: 1, kick: 3, show: fierce, events: [slash(0, 5, 5, -17, 32, 36, -14, 5), dust(0, 5, -8, 2, -1)] }],
  [11, [[0, { ...h2, af: -24, ff: -32, ru: -30 }], [5, { hx: 3, hy: 1, T: 2, af: -10, ff: -50, ru: -70, ab: 110, fb: 100, fx: 7, bx: -5 }, 'io'], [11, { fx: 4, bx: -3, af: 80, ff: 40, ru: 10 }]], { show: [[0, { eyes: false, eyesFierce: true }], [8, { eyesFierce: false, eyes: true }]], events: [slash(-3, 5, 5, -17, 32, 36, -14, 5)] }]);
const w3: Pose = { hx: -4, hy: 0, T: -20, hd: -4, af: -110, ff: -140, ru: -142, ab: -100, fb: -130, fx: 4, fy: 3, fa: -20, bx: -6 };
const h3: Pose = { hx: 5, hy: 3, T: 24, hd: 6, hdx: 1, af: 0, ff: 6, ru: 4, ab: 14, fb: 0, fx: 11, bx: -7, ba: 35 };
move('attack3', [8, [[0, { ...w3, hx: -1, T: -6, af: -24, ff: -50, ru: -70, ab: -30, fb: -70, fy: 0 }], [4, w3, 'lin'], [8, { ...w3, hx: -5, T: -22, ru: -148 }]], { show: fierce }],
  [4, [[0, h3], [4, { ...h3, hy: 4, T: 27, af: 14, ff: 22, ru: 24, ab: 26, fb: 16 }]], { step: 1, vx: 2, kick: 4, show: fierce, events: [slash(0, 6, 7, -17, 33, -100, 24, 7), dust(0, 8, 10, 5, 1), dust(0, 8, -8, 3, -1)] }],
  [16, [[0, { ...h3, hy: 4, T: 27, af: 16, ff: 26, ru: 34, ab: 28, fb: 18 }], [6, { hx: 4, hy: 4, T: 25, hd: 8, af: 30, ff: 40, ru: 46, ab: 60, fb: 50, fx: 10, bx: -6, ba: 10 }, 'io'], [16, { hx: 1, fx: 5, bx: -3 }]], { step: 2, show: [[0, { eyes: false, eyesFierce: true }], [6, { eyesFierce: false, eyesShut: true }], [12, { eyesShut: false, eyes: true }]], events: [slash(-4, 6, 7, -17, 33, -100, 24, 7)] }]);
const aw: Pose = { hy: -2, T: -10, af: -120, ff: -150, ru: -160, ab: 20, fb: -20, fx: 5, fy: 7, fa: 10, bx: -3, by: 5, ba: 50, free: 1 };
const ah: Pose = { hx: 1, hy: -2, T: 26, hd: 8, af: 22, ff: 30, ru: 22, ab: 190, fb: 210, fx: 5, fy: 3, fa: 25, bx: -7, by: 6, ba: 70, free: 1 };
move('air', [5, [[0, { ...aw, T: -2, af: -22, ff: -46, ru: -70 }], [3, aw], [5, aw]], { vy: 1, show: fierce }],
  [5, [[0, ah], [5, { ...ah, af: 60, ff: 72, ru: 72 }]], { step: 1, vy: 2, show: fierce, events: [slash(0, 6, 3, -17, 26, -110, 62, 6)] }],
  [8, [[0, { ...ah, af: 64, ff: 80, ru: 84 }], [8, { hy: -2, T: 6, af: 120, ff: 130, ru: 140, ab: 20, fb: -30, fx: 5, fy: 4, bx: -5, by: 3, ba: 35, free: 1 }]], { vy: 3 }]);
move('small', [3, [[0, { hx: -1, T: -4, af: 150, ff: 100, ru: 60, ab: 60, fb: 30, fx: 4, bx: -5 }], [3, { hx: -2, hy: 1, T: -6, af: 168, ff: 80, ru: 30, ab: 60, fb: 20, fx: 4, bx: -5 }]], { step: 1, show: fierce }],
  [3, [[0, { hx: 1, hy: 1, T: 6, af: 16, ff: 4, ru: 2, ab: 130, fb: 140, fx: 6, bx: -5 }], [3, { hx: 1, hy: 1, T: 7, af: 16, ff: 6, ru: 6, ab: 130, fb: 140, fx: 6, bx: -5 }]], { step: 1, show: fierce, events: [slash(0, 4, 2, -17, 24, -40, 8, 4)] }],
  [6, [[0, { hx: 1, hy: 1, T: 6, af: 20, ff: 12, ru: 12, ab: 130, fb: 130, fx: 6, bx: -5 }], [6, { fx: 4 }]]]);
const cw: Pose = { hx: -3, hy: 3, T: -8, af: 170, ff: 190, ru: 200, ab: 20, fb: -20, fx: 4, bx: -7 };
const ch: Pose = { hx: 6, hy: 3, T: 22, hd: 4, hdx: 1, af: -4, ff: -2, ru: -2, ab: 175, fb: 182, fx: 12, bx: -7, ba: 35 };
move('counter', [4, [[0, { ...cw, hx: -1 }], [2, cw], [4, cw]], { show: fierce, step: 1 }],
  [5, [[0, { ...ch, ru: -14 }], [5, { ...ch, af: 10, ff: 10, ru: 10 }]], { step: 1, vx: 3, kick: 4, show: fierce, events: [slash(0, 7, 6, -17, 36, -52, 12, 8), slash(0, 5, 4, -14, 16, 215, 150, 5), dust(0, 8, -8, 5, -1)] }],
  [18, [[0, { ...ch, af: 12, ff: 14, ru: 16 }], [7, { ...ch, hy: 4, af: 30, ff: 36, ru: 40, ab: 150, fb: 140, ba: 15 }, 'io'], [18, { hx: 1, fx: 5, bx: -3 }]], { show: [[0, { eyes: false, eyesFierce: true }], [10, { eyesFierce: false, eyes: true }]], events: [slash(-5, 7, 6, -17, 36, -52, 12, 8)] }]);
// ── chiêu ──
move('skill1', [6, [[0, { hx: -1, T: -4, af: 70, ff: 10, ru: -60, ab: 60, fb: 10 }], [4, { hx: -3, hy: 1, T: -13, af: 58, ff: 12, ru: -78, ab: 130, fb: 40, fx: 3, bx: -7 }], [6, { hx: -3, hy: 1, T: -14, af: 58, ff: 10, ru: -80, ab: 132, fb: 40, fx: 3, bx: -7 }]], { show: shut }],
  [2, [[0, { hx: 3, hy: 1, T: 12, af: 8, ff: -4, ru: -90, ab: 14, fb: -6, fx: 8, bx: -7, ba: 20 }]], { step: 1, vx: 3, show: fierce, events: [slash(0, 6, 0, -18, 22, -70, 60, 3), dust(0, 6, -7, 3, -1)] }],
  [12, [[0, { hx: 3, hy: 1, T: 12, af: 8, ff: -4, ru: -92, ab: 14, fb: -6, fx: 8, bx: -7, ba: 20 }], [4, { hx: 3, hy: 1, T: 10, af: 14, ff: 0, ru: -86, ab: 30, fb: 0, fx: 8, bx: -6 }, 'io'], [12, { fx: 4, bx: -3 }]], { show: [[0, { eyes: false, eyesFierce: true }], [6, { eyesFierce: false, eyes: true }]] }]);
const pl: Pose = { hx: 0, hy: 5, T: 18, hd: 4, hdx: 0, af: 22, ff: 8, ru: 90, ab: 40, fb: 10, fx: 6, bx: -7, ba: 40 };
move('skill2', [5, [[0, { hy: 1, T: 4, af: 0, ff: -40, ru: 60, ab: -60, fb: -40, fx: 4 }], [3, { hy: -1, T: -6, af: -24, ff: -58, ru: 74, ab: -120, fb: -60, fx: 4, bx: -4 }], [5, { hy: -1, T: -6, af: -26, ff: -60, ru: 76, ab: -122, fb: -64, fx: 4, bx: -4 }]], { show: fierce }],
  [1, [[0, pl]], { step: 1, show: fierce, events: [dust(0, 5, 14, 5, 1)] }],
  [6, [[0, pl], [2, pl], [6, { hy: 1, fx: 4 }]], { events: [dust(-1, 7, 14, 5, 1)] }]);
move('recall', [6, [[0, { hx: -1, T: -10, af: 60, ff: 0, ru: -50, ab: 50, fb: 0 }], [4, { hx: -4, hy: 1, T: -26, hd: -10, af: 30, ff: -20, ru: -70, ab: 40, fb: 0, fx: 6, fy: 5, fa: -30, bx: -5 }], [6, { hx: -5, hy: 1, T: -28, hd: -10, af: 26, ff: -24, ru: -76, ab: 36, fb: -4, fx: 6, fy: 6, fa: -34, bx: -5 }]], { vx: -3, show: shut }],
  [1, [[0, pl]], { step: 1, vx: -4, show: fierce, events: [dust(0, 6, -6, 4, -1)] }],
  [9, [[0, pl], [3, pl, 'io'], [9, { fx: 4 }]], { events: [dust(-1, 7, 10, 4, 1)] }]);
const U: Pose = { hx: 0, hy: 1, T: -2, af: -6, ff: 2, ru: 0, ab: 176, fb: 180, fx: 5, bx: -6 };
move('ultimate', [12, [[0, { T: -4, af: 40, ff: -20, ru: -60, ab: 60, fb: -10 }], [6, { hy: -1, T: -10, hd: -6, af: -20, ff: -62, ru: -84, ab: -126, fb: -80, fx: 3, bx: -4 }, 'lin'], [12, { hy: -1, T: -11, hd: -6, af: -22, ff: -64, ru: -86, ab: -128, fb: -82, fx: 3, bx: -4 }]], { show: shut }],
  [44, [[0, U, 'io'], [22, { ...U, hy: 2, ru: -2 }, 'io'], [44, U]], { step: 4, wave: 2.6, vy: 1.2, show: fierce, events: [slash(0, 9, 3, -19, 27, -92, 4, 4), slash(14, 9, 3, -19, 27, -92, 4, 3), slash(29, 9, 3, -19, 27, -92, 4, 3), dust(0, 10, -7, 4, -1), dust(0, 10, 7, 4, 1)] }],
  [18, [[0, U], [7, { hx: 1, hy: 3, T: 16, hd: 8, af: 80, ff: 70, ru: 54, ab: 96, fb: 80, fx: 5, bx: -5 }, 'io'], [18, {}]], { step: 3, show: [[0, { eyes: false, eyesShut: true }], [12, { eyesShut: false, eyes: true }]] }]);
const as: Pose = { hx: -1, hy: 1, T: -4, af: 14, ff: -4, ru: -90, ab: 178, fb: 188, fx: 4, bx: -6 };
move('assist', [3, [[0, { ...as, hx: 2, T: 12, af: 60, ff: 30, ru: -30 }], [3, as]], { step: 1, vx: 3, show: fierce, events: [dust(0, 6, 6, 4, 1)] }],
  [40, [[0, as, 'io'], [20, { ...as, hy: 2, ru: -87, fb: 184 }, 'io'], [40, as]], { step: 5, wave: 1.6, vx: 0.8, show: fierce }],
  [12, [[0, as, 'io'], [12, {}]], { step: 3 }]);
const noR = { ruler: false };
move('tool', [8, [[0, { af: 120, ff: 60 }], [5, { hx: -2, T: -10, af: 200, ff: 240, ab: 40, fb: 0, fx: 3, bx: -6 }], [8, { hx: -2, T: -11, af: 204, ff: 246, ab: 40, fb: 0, fx: 3, bx: -6 }]], { show: [[0, noR]] }],
  [4, [[0, { hx: 2, hy: 1, T: 12, af: 6, ff: -6, ab: 150, fb: 160, fx: 7, bx: -6, ba: 15 }], [4, { hx: 2, hy: 1, T: 12, af: 10, ff: 0, ab: 150, fb: 160, fx: 7, bx: -6, ba: 15 }]], { show: [[0, { ...noR, eyes: false, eyesFierce: true }]] }],
  [12, [[0, { hx: 2, hy: 1, T: 12, af: 12, ff: 4, ab: 150, fb: 160, fx: 7, bx: -6 }, 'io'], [12, {}]], { step: 3, show: [[0, noR]] }]);
move('flask', [26, [[0, { af: 90, ff: 40 }], [8, { af: 70, ff: -20, hy: 0 }, 'io'], [14, { T: -8, hd: -8, af: 40, ff: -86, hy: 0 }, 'io'], [26, { T: -11, hd: -14, af: 34, ff: -100, hy: 0 }]], { step: 4, show: [[0, { ...noR, cup: true }], [12, { eyes: false, eyesShut: true }]] }],
  [2, [[0, { T: -12, hd: -15, af: 32, ff: -104 }]], { step: 2, show: [[0, { ...noR, cup: true, eyes: false, eyesShut: true }]] }],
  [14, [[0, { T: -10, hd: -10, af: 38, ff: -90 }, 'io'], [6, { hy: 1, T: 3, af: 70, ff: 10 }, 'io'], [14, {}]], { step: 3, show: [[0, { ...noR, cup: true, eyes: false, eyesShut: true }], [6, { eyesShut: false, eyes: true }]] }]);

for (const n of ['fall', 'attack.startup', 'attack3.startup', 'air.startup']) overShoulder(A[n]);
overShoulder(A['tool.startup'], false); overShoulder(A['guardbreak'], true, 16);
for (const a of Object.values(A)) { const fn = a.fn; a.fn = (t, p) => stylise(fn ? fn(t, p) : p); }
const def: Def = {
  rest, legs, neck: [0, -13], sh, chains, extra, anims: A, groups,
  file: { key: 'actor/an', note: 'An, nữ, CLB HAMIC. Hình chép từ spikes/an_design (bản đã duyệt), xem tools/gfx/actors/an_quang/an_design.ts. strip1-6 = dải giấy can trễ nhịp; eyes* = bốn nét mặt, bật tắt bằng show; torso/belly/waist = ba khúc thân trượt px nguyên khi nghiêng.', size: [112, 72], anchor: [50, 62], hitbox: [14, 30], palette: { ...palette, dust: '#8e9bb3' }, parts },
  out: `${ROOT}/assets/gfx/rigs/actor/an.rig.json`,
};
if (process.argv[1]?.endsWith('an.ts')) { build(def); slideNotSpin(def.out); }
