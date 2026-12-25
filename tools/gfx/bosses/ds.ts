/**
 * ĐẠI SỐ TUYẾN TÍNH (`boss.ds`): cỗ thú lưới. Chín khối vuông có bề dày xếp ba hàng ba cột, kẹp giữa hai trụ ngoặc vuông làm chân;
 * đường chéo chính luôn sáng, khối giữa là mắt (chỗ đánh). Mọi cử động là một phép biến đổi: đổi hàng, đổi cột, trượt xiên, co về một đường.
 * Cử động bằng bậc và giật cục, không có đường cong nào.
 * Đòn gạt: cả ba hàng phóng ra trước như ngăn kéo. Chiếu: mọi khối ép về một đường mảnh.
 * Pha 2: lưới quay 45 độ thành hình thoi đứng trên một mũi, hai trụ bẻ thành bốn mũi nhọn mở ra ngoài, dưới chân là bóng chiếu dẹt của chính nó.
 */
import { ease, lerp, P, R, round, save, snap, wave, type Clip, type Pose, type RigPart, type Prim } from './kit';

const PALETTE = { deep: 'c.boss.ds.tone:1', dark: 'c.boss.ds:1', mid: 'c.boss.ds.tone:0', main: 'c.boss.ds:0', light: 'c.boss.ds.tone:2', core: 'c.boss.ds:2', white: 'paper', ink: 'ink' };
const parts: RigPart[] = [];
/** Khối vuông mặt trước w×h, bề dày d về phía trên-phải. Gốc = tâm mặt trước. */
const box = (w: number, h: number, d: number, tone: 'lit' | 'dim'): Prim[] => {
  const [x, y] = [-w / 2, -h / 2];
  const [face, hi, side, top] = tone === 'lit' ? ['core', 'white', 'mid', 'light'] as const : ['main', 'light', 'dark', 'light'] as const;
  return [P('deep', x - 1, y - 1, x + d - 1, y - d - 1, x + w + d + 1, y - d - 1, x + w + d + 1, y + h - d + 1, x + w + 1, y + h + 1, x - 1, y + h + 1),
    P(top, x, y, x + d, y - d, x + w + d, y - d, x + w, y), P(side, x + w, y, x + w + d, y - d, x + w + d, y + h - d, x + w, y + h),
    R(face, x, y, w, h), R(hi, x, y, w, 1), R(hi, x, y, 1, h), R(tone === 'lit' ? 'light' : 'mid', x + 1, y + h - 2, w - 1, 2), R(tone === 'lit' ? 'light' : 'mid', x + w - 2, y + 1, 2, h - 1),
    ...(tone === 'lit' ? [R('light', x + 3, y + 3, w - 7, h - 7), R('mid', x + 3, y + 3, w - 7, 1), R('mid', x + 3, y + 3, 1, h - 7)] : [R('mid', x + 3, y + 3, w - 7, h - 7), R('dark', x + 3, y + 3, w - 7, 1), R('dark', x + 3, y + 3, 1, h - 7)])];
};
/** Khối thoi. */
const gem = (r: number, tone: 'lit' | 'dim'): Prim[] => tone === 'lit'
  ? [P('deep', -r - 2, 0, 0, -r - 2, r + 2, 0, 0, r + 2), P('core', -r, 0, 0, -r, r, 0, 0, r), P('light', 0, r, r, 0, 0, 0), P('white', -r, 0, 0, -r, 0, 0)]
  : [P('deep', -r - 2, 0, 0, -r - 2, r + 2, 0, 0, r + 2), P('main', -r, 0, 0, -r, r, 0, 0, r), P('mid', 0, r, r, 0, 0, 0), P('dark', 0, r, -r, 0, 0, 0), P('light', -r, 0, 0, -r, 0, -r + 2, -r + 2, 0)];
const eye: Prim[] = [R('deep', -8, -8, 16, 16), R('dark', -7, -7, 14, 14), R('main', -7, -7, 14, 1), R('main', -7, -7, 1, 14), P('light', -7, 0, 0, -7, 7, 0, 0, 7), P('core', -5, 0, 0, -5, 5, 0, 0, 5)];
const W = 11;
for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
  const id = `${j}${i}`;
  parts.push({ id: `q${id}`, pivot: [0, 0], z: 0, shapes: [] });
  if (i === 1 && j === 1) continue;
  const lit = i === j ? 'lit' : 'dim';
  const z = 10 + (2 - j) + i * 0.1; // khối dưới che bề dày của khối trên
  parts.push({ id: `sq${id}`, parent: `q${id}`, pivot: [0, 0], z: z - (2 - j) * 2 + 4, shapes: box(W, W, 3, lit) });
  parts.push({ id: `gm${id}`, parent: `q${id}`, pivot: [0, 0], z, hidden: true, shapes: gem(7, lit) });
  parts.push({ id: `sh${id}`, pivot: [0, 0], z: 2, hidden: true, shapes: [R('deep', -7, -3, 14, 5), R(lit === 'lit' ? 'core' : 'mid', -6, -2, 12, 2), R('light', -6, -2, lit === 'lit' ? 12 : 4, 1)] });
}
parts.push({ id: 'eyeS', parent: 'q11', pivot: [0, 0], z: 18, shapes: eye });
parts.push({ id: 'eyeG', parent: 'q11', pivot: [0, 0], z: 18, hidden: true, shapes: [P('deep', -11, 0, 0, -11, 11, 0, 0, 11), P('light', -9, 0, 0, -9, 9, 0, 0, 9), P('dark', -7, 0, 0, -7, 7, 0, 0, 7), P('core', -6, 0, 0, -6, 6, 0, 0, 6)] });
parts.push({ id: 'pupil', parent: 'q11', pivot: [0, 0], z: 19, shapes: [R('deep', -1, -2, 3, 4)] });
parts.push({ id: 'shut', parent: 'q11', pivot: [0, 0], z: 20, hidden: true, shapes: [R('dark', -5, -4, 10, 3), R('dark', -5, 1, 10, 3), R('main', -5, -5, 10, 1)] });
/** Trụ ngoặc cao 58, miệng quay phải (B: sau) hoặc trái (F: trước). Gốc = chân trụ. */
const pillar = (dir: 1 | -1): Prim[] => {
  const m = (x: number, w: number): number => (dir === 1 ? x : -x - w);
  const r = (c: string, x: number, y: number, w: number, h: number): Prim => R(c, m(x, w), y, w, h);
  return [
    r('deep', -6, -63, 19, 10), r('deep', -6, -63, 11, 63), r('deep', -7, -10, 21, 10),
    // thân
    r('mid', -5, -58, 9, 54), r('main', dir === 1 ? -5 : -5, -58, 6, 54), r('light', dir === 1 ? -5 : 2, -58, 2, 54), r('dark', dir === 1 ? 2 : -5, -56, 2, 50),
    // móc trên có mặt nghiêng sáng
    r('light', -5, -62, 17, 2), r('main', -5, -60, 17, 4), r('mid', 4, -57, 8, 2), r('core', 9, -60, 3, 5),
    // bàn chân
    r('main', -6, -8, 19, 5), r('light', -6, -9, 19, 1), r('mid', -6, -4, 19, 3), r('core', 10, -8, 3, 7),
    // khấc trên thân
    ...[-48, -38, -28, -18].map((y) => r('dark', -5, y, 5, 1)),
  ];
};
parts.push({ id: 'B', pivot: [0, 0], z: 6, shapes: [] }, { id: 'F', pivot: [0, 0], z: 24, shapes: [] });
parts.push({ id: 'footB', parent: 'B', pivot: [0, 0], z: 6, shapes: pillar(1) }, { id: 'footF', parent: 'F', pivot: [0, 0], z: 24, shapes: pillar(-1) });
/** Pha 2: mũi góc mở ra ngoài. Gốc = đỉnh góc. */
const chev = (dx: 1 | -1, dy: 1 | -1): Prim[] => {
  const q = (c: string, ...p: number[]): Prim => P(c, ...p.map((v, i) => (i % 2 ? v * dy : v * dx)));
  // cánh xiên: từ mũi ngoài (-10, 25) chạy chéo lên đầu nhọn (24, -12)
  return [q('deep', -15, 25, 13, -6, 26, -14, 24, 1, 1, 25), q('main', -11, 23, 14, -4, 23, -10, 21, 0, -1, 23), q(dy > 0 ? 'light' : 'mid', -11, 23, 14, -4, 23, -10, 16, -1, -7, 23), q(dy > 0 ? 'mid' : 'dark', -2, 23, 21, -1, 21, 1, 0, 23), q('dark', -5, 17, -4, 16, 2, 16, 1, 17), q('dark', 2, 9, 3, 8, 9, 8, 8, 9), q('core', 11, 0, 14, -3, 20, -3, 17, 0)];
};
for (const [id, dx, dy] of [['c0', 1, 1], ['c1', -1, 1], ['c2', 1, -1], ['c3', -1, -1]] as const) parts.push({ id, pivot: [0, 0], z: dx > 0 ? 7 : 23, hidden: true, shapes: chev(dx, dy) });
parts.push({ id: 'spike', pivot: [0, 0], z: 8, hidden: true, shapes: [P('deep', -8, -13, 8, -13, 1, 1, -1, 1), P('main', -5, -12, 0, -12, 0, -1), P('mid', 0, -12, 5, -12, 0, -1)] });
/** Vạch chiếu: mọi khối nằm trên một đường. */
parts.push({ id: 'beam', pivot: [0, 0], z: 30, hidden: true, shapes: [R('deep', -3, -64, 7, 64), R('light', -2, -63, 5, 63), R('core', -1, -63, 3, 63)] });

type Pt = readonly [number, number];
/** cell[hàng][cột]; B, F: [x, nhấc]; g: 0 vuông, 1 thoi. corner: bốn mũi pha 2. */
interface S { cell: Pt[]; B: Pt; F: Pt; g: number; corner: Pt[]; sx: number; shadow: number; shut: number; look: Pt; beam: number; sy: number; lie?: number }
const grid = (cx: number, cy: number, dx: number, dy: number, shear = 0): Pt[] => [0, 1, 2].flatMap((j) => [0, 1, 2].map((i) => [cx + (i - 1) * dx + (1 - j) * shear, cy + (j - 1) * dy] as Pt));
const dia = (cx: number, cy: number, d: number): Pt[] => [0, 1, 2].flatMap((j) => [0, 1, 2].map((i) => [cx + (i - j) * d, cy + (i + j - 2) * d] as Pt));
const corners = (cx: number, cy: number, a: number, b: number): Pt[] => [[cx - a, cy - b], [cx + a, cy - b], [cx - a, cy + b], [cx + a, cy + b]];
const IDLE: S = { cell: grid(-1, -30, 14, 15), B: [-29, 0], F: [29, 0], g: 0, corner: corners(0, -32, 34, 26), sx: 1, shadow: 0, shut: 0, look: [1, 0], beam: 0, sy: 1 };
const TWO: S = { ...IDLE, cell: dia(0, -39, 11), g: 1, corner: corners(0, -39, 34, 25), shadow: 1 };
const v2 = (a: readonly Pt[], b: readonly Pt[], k: number): Pt[] => a.map((p, i) => [lerp(p[0], (b[i] as Pt)[0], k), lerp(p[1], (b[i] as Pt)[1], k)]);
const v1 = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const mix = (a: S, b: S, k: number): S => ({ cell: v2(a.cell, b.cell, k), B: v1(a.B, b.B, k), F: v1(a.F, b.F, k), g: k < 0.5 ? a.g : b.g, corner: v2(a.corner, b.corner, k), sx: lerp(a.sx, b.sx, k), shadow: k < 0.5 ? a.shadow : b.shadow, shut: k < 0.5 ? a.shut : b.shut, look: v1(a.look, b.look, k), beam: k < 0.5 ? a.beam : b.beam, sy: lerp(a.sy, b.sy, k), lie: lerp(a.lie ?? 0, b.lie ?? 0, k) });
const move = (s: S, dx: number, dy = 0): S => ({ ...s, cell: s.cell.map(([x, y]) => [x + dx, y + dy]), B: [s.B[0] + dx, s.B[1]], F: [s.F[0] + dx, s.F[1]], corner: s.corner.map(([x, y]) => [x + dx, y + dy]) });
/** Trượt xiên: hàng càng cao càng lệch. */
const shear = (s: S, k: number): S => ({ ...s, cell: s.cell.map(([x, y]) => [x + ((-30 - y) / 15) * k, y]) });

function draw(s: S): Pose {
  const o: Pose = {};
  const sq = s.g < 0.5;
  s.cell.forEach(([x, y], n) => {
    const id = `${Math.floor(n / 3)}${n % 3}`;
    const on = s.beam < 0.5;
    o[`q${id}`] = { x, y, sx: s.sx, sy: s.sy };
    if (n === 4) return;
    o[`sq${id}`] = { show: sq && on };
    o[`gm${id}`] = { show: !sq && on };
    o[`sh${id}`] = { show: s.shadow > 0.5, x: ((n < 4 ? n : n - 1) - 3.5) * 9 + 0.5, y: 0 };
  });
  o['eyeS'] = { show: sq && s.beam < 0.5 }; o['eyeG'] = { show: !sq && s.beam < 0.5 };
  o['pupil'] = { x: s.look[0], y: s.look[1], show: s.shut < 0.5 && s.beam < 0.5 };
  o['shut'] = { show: s.shut > 0.5 && s.beam < 0.5 };
  const two = s.g > 0.5;
  o['B'] = { x: s.B[0], y: -s.B[1] }; o['F'] = { x: s.F[0], y: -s.F[1] };
  const lie = round((s.lie ?? 0) * 6) * 15;
  o['footB'] = { show: !two, r: -lie }; o['footF'] = { show: !two, r: lie };
  s.corner.forEach(([x, y], i) => { o[`c${i}`] = { x, y, show: two, r: (i === 0 || i === 3 ? 1 : -1) * lie / 2 }; });
  const mid = s.cell[8] as Pt;
  o['spike'] = { x: mid[0], y: Math.min(0, mid[1] + 19), show: two && s.shadow > 0.5 && mid[1] > -33 };
  o['beam'] = { x: (s.cell[4] as Pt)[0], show: s.beam > 0.5 };
  return o;
}
const blink = (t: number, at: number): number => (t >= at && t < at + 6 ? 1 : 0);
/** Đổi hai hàng (hoặc cột) cho nhau: trượt theo đường vuông góc, giật từng nấc. */
function swap(s: S, a: number[], b: number[], k: number, out: Pt): S {
  const cell = [...s.cell];
  const bump = Math.sin(k * Math.PI);
  a.forEach((p, i) => { const q = b[i] as number; const [P0, Q0] = [s.cell[p] as Pt, s.cell[q] as Pt]; cell[p] = [lerp(P0[0], Q0[0], k) + out[0] * bump, lerp(P0[1], Q0[1], k) + out[1] * bump]; cell[q] = [lerp(Q0[0], P0[0], k) - out[0] * bump, lerp(Q0[1], P0[1], k) - out[1] * bump]; });
  return { ...s, cell };
}
const idle = (base: S, two: boolean): Clip => ({ ticks: 120, step: 6, loop: true, pose: (t) => {
  const breath = wave(t, 60) > 0 ? 1 : 0;
  let s = { ...base, cell: base.cell.map(([x, y], n) => [x, y - (two ? round(wave(t, 60, n * 0.06) * 2) : breath * (n < 3 ? 2 : n < 6 ? 1 : 0))] as Pt), corner: base.corner.map(([x, y], i) => [x + (i % 2 ? 1 : -1) * breath * 2, y + (i < 2 ? -1 : 1) * breath * 2] as Pt), shut: blink(t, 54), look: [t < 60 ? 1 : 0, 0] as Pt };
  // nửa sau vòng: đổi chỗ hai cột rồi trả lại, đường chéo sáng nhảy theo
  if (t >= 66 && t < 84) s = swap(s, two ? [1] : [0, 3, 6], two ? [3] : [2, 5, 8].map((v) => v), snap(t, 66, 78), [0, two ? -8 : 0]);
  else if (t >= 84 && t < 102) s = swap(s, two ? [1] : [0, 3, 6], two ? [3] : [2, 5, 8], 1, [0, 0]);
  else if (t >= 102) s = swap(s, two ? [1] : [0, 3, 6], two ? [3] : [2, 5, 8], 1 - snap(t, 102, 114), [0, two ? -8 : 0]);
  return draw(s);
} });
const run1: Clip = { ticks: 56, step: 4, loop: true, pose: (t) => {
  const p = (t % 56) / 56;
  const f = p < 0.5 ? Math.sin(p * 2 * Math.PI) : 0;
  const b = p >= 0.5 ? Math.sin((p - 0.5) * 2 * Math.PI) : 0;
  const adv = (q: number): number => 4 * Math.cos(q * Math.PI * 2);
  const s = shear({ ...IDLE, B: [-29 + adv(p + 0.0), b * 7], F: [29 - adv(p + 0.0), f * 7] }, 3 * Math.sin(p * Math.PI * 4));
  return draw({ ...s, cell: s.cell.map(([x, y]) => [x, y - (f + b) * 3]), look: [2, 0] });
} };
const run2: Clip = { ticks: 48, step: 4, loop: true, pose: (t) => { const p = (t / 48) * Math.PI * 2; return draw({ ...move(TWO, 0, -3 - Math.abs(Math.sin(p)) * 5), corner: corners(-3, -42 - Math.abs(Math.sin(p)) * 5, 34 + 3 * Math.cos(p * 2), 25 + 2 * Math.sin(p * 2)), look: [2, 0] }); } };
// ───────── gạt: ba hàng phóng như ngăn kéo ─────────
const PULL: S = { ...shear({ ...IDLE, cell: grid(-20, -34, 12, 14) }, -7), B: [-40, 0], F: [2, 12], look: [2, 0] };
const PUSH: S = { ...IDLE, cell: [[14, -42], [28, -42], [43, -42], [20, -28], [-14, -32], [44, -28], [10, -13], [26, -13], [43, -13]], B: [-31, 0], F: [57, 0], look: [2, 0] };
const PULL2: S = { ...TWO, cell: dia(-26, -41, 7), corner: [[-56, -66], [38, -76], [-56, -17], [38, -15]], look: [2, 0] };
const PUSH2: S = { ...TWO, cell: [[0, -40], [12, -44], [26, -48], [10, -28], [-8, -30], [38, -36], [14, -14], [28, -10], [42, -22]], corner: [[-28, -58], [60, -56], [-28, -16], [60, -15]], look: [2, 0] };
const gap = (from: S, pull: S, push: S): Record<string, Clip> => ({
  'attack.startup': { ticks: 38, phase: 'startup', step: 3, pose: (t) => { const s = mix(from, { ...pull, shut: 0 }, snap(t, 2, 14)); return draw(move(s, t > 20 ? -((Math.floor(t / 3) % 2)) - ease(t, 28, 38) * 2 : 0)); } },
  'attack.active': { ticks: 5, phase: 'active', step: 1, pose: (_t, i) => draw(i === 0 ? mix(pull, push, 0.7) : i === 1 ? { ...push, F: [push.F[0] + 2, 0] } : push), events: [{ t: 0, life: 5, kind: 'dust', c: 'light', x: 40, y: 0, n: 8, dir: 1 }, { t: 0, life: 5, kind: 'dust', c: 'light', x: -30, y: 0, n: 6, dir: -1 }] },
  // thu về từng hàng một: hàng dưới, giữa, trên; mắt hở suốt nửa đầu
  'attack.recovery': { ticks: 46, phase: 'recovery', step: 4, pose: (t) => {
    const s = mix(push, from, ease(t, 34, 46));
    const cell = push.cell.map((p, n) => { const j = Math.floor(n / 3); return v1(p, from.cell[n] as Pt, n === 4 ? ease(t, 36, 46) : snap(t, 14 + (2 - j) * 9, 23 + (2 - j) * 9)); });
    return draw({ ...s, cell, g: from.g, shadow: from.shadow, look: t < 30 ? [0, 2] : [1, 0] });
  } },
});
// ───────── dáng dùng chung hai pha: mọi khối ép về một đường, tách hàng, mở vòng, đổ ─────────
const THIN: S = { ...IDLE, cell: grid(0, -30, 0, 15), sx: 0.3, B: [-9, 0], F: [9, 0], look: [0, 0] };
const FLARE: S = { ...IDLE, cell: grid(0, -31, 22, 17), B: [-42, 0], F: [42, 0] };
const ROWS: S = { ...IDLE, cell: grid(0, -31, 14, 20), B: [-36, 0], F: [36, 0] };
const RINGC: Pt[] = [0, 1, 2].flatMap((j) => [0, 1, 2].map((i) => { if (i === 1 && j === 1) return [0, -33] as Pt; const a = Math.atan2(j - 1, i - 1); return [Math.cos(a) * 25, -33 + Math.sin(a) * 24] as Pt; }));
const HEAP: S = { ...IDLE, cell: [[-20, -22], [-7, -20], [27, -20], [-31, -7], [2, -30], [32, -7], [-16, -7], [0, -7], [16, -7]], B: [-45, -2], F: [46, -2], look: [0, 2] };
const shared: Record<string, Clip> = {
  'cast.project': { ticks: 72, step: 4, pose: (t) => {
    if (t < 56) { const s = mix(IDLE, THIN, ease(t, 4, 40)); return draw({ ...move(s, t > 40 ? (Math.floor(t / 4) % 2) : 0), beam: 0 }); }
    if (t < 64) return draw({ ...THIN, beam: 1, B: [-14, 0], F: [14, 0] });
    return draw(mix(THIN, FLARE, snap(t, 62, 70)));
  } },
  'cast.sweep': { ticks: 88, step: 4, pose: (t) => {
    // hàng trên, giữa, dưới lần lượt phóng ngang ở tick 46, 64, 82
    const s = mix(IDLE, ROWS, snap(t, 0, 14));
    const go = (j: number): number => { const at = 46 + j * 18; return t < at - 10 ? 0 : t < at ? -5 * ease(t, at - 10, at) : 18 * (1 - ease(t, at + 4, at + 14)); };
    return draw({ ...s, cell: s.cell.map(([x, y], n) => [x + go(Math.floor(n / 3)) * (n === 4 ? 0.3 : 1), y - (t > 14 && t < 40 ? (Math.floor(t / 4 + n) % 2) : 0)]), look: [2, 0] });
  } },
  'cast.aim': { ticks: 96, step: 6, pose: (t) => {
    const s = mix(IDLE, { ...IDLE, cell: RINGC, B: [-44, 0], F: [44, 0] }, snap(t, 0, 18));
    const k = Math.floor(ease(t, 18, 84) * 8); // vòng khối quay từng nấc quanh mắt
    const ring = [0, 1, 2, 5, 8, 7, 6, 3];
    const cell = [...s.cell];
    if (t >= 18) ring.forEach((n, i) => { cell[n] = s.cell[ring[(i + k) % 8] as number] as Pt; });
    const shut = t >= 84 && t < 90 ? 1 : 0;
    return draw({ ...s, cell: t > 60 && t < 84 ? cell.map(([x, y], n) => (n === 4 ? [x, y] : [x * 0.85, -33 + (y + 33) * 0.85])) : cell, shut, look: [2, 1] });
  } },
  open: { ticks: 80, step: 8, loop: true, pose: (t) => { const b = wave(t, 80) > 0 ? 1 : 0; return draw({ ...HEAP, cell: HEAP.cell.map(([x, y], n) => [x, y - (n === 4 ? b * 2 : 0)] as Pt), look: [t < 40 ? -2 : 2, 2], shut: blink(t, 64) }); } },
  stagger: { ticks: 40, step: 4, pose: (t) => draw({ ...mix(IDLE, HEAP, snap(t, 0, 16)), look: [Math.floor(t / 8) % 2 ? 2 : -2, 0] }) },
  phase: { ticks: 70, step: 4, pose: (t) => {
    if (t < 20) return draw(shear(IDLE, Math.floor(t / 4) % 2 ? 6 : -6));
    if (t < 34) return draw({ ...mix(IDLE, THIN, snap(t, 18, 30)) });
    if (t < 42) return draw({ ...THIN, beam: 1 });
    const s = mix({ ...TWO, cell: dia(0, -39, 1), corner: corners(0, -39, 4, 25) }, TWO, snap(t, 42, 62));
    return draw({ ...s, g: 1, shadow: 1 });
  }, events: [{ t: 40, life: 12, kind: 'slash', c: 'light', x: 0, y: -36, r: 35, a0: -175, a1: 175, w: 4 }] },
};
// ───────── cùng các đòn ấy ở pha 2: thoi và bốn mũi, không còn trụ ─────────
const THIN2: S = { ...TWO, cell: dia(0, -39, 0).map(([x], n) => [x, -39 + (Math.floor(n / 3) + (n % 3) - 2) * 12] as Pt), sx: 0.4, corner: corners(0, -39, 28, 25), look: [0, 0] };
const FLARE2: S = { ...TWO, cell: dia(0, -40, 15), corner: corners(0, -40, 46, 28) };
const RING2: Pt[] = [0, 1, 2].flatMap((j) => [0, 1, 2].map((i) => { if (i === 1 && j === 1) return [0, -40] as Pt; const a = Math.atan2(j - 1, i - 1) + Math.PI / 8; return [Math.cos(a) * 27, -40 + Math.sin(a) * 24] as Pt; }));
/** Đổ: bốn mũi nằm bẹp hai bên thành hai chồng (không bắt chéo, kẻo giống dấu cấm), các viên rời ra thành đống, mắt nằm trên cùng. */
const HEAP2: S = { ...TWO, cell: [[-26, -10], [-13, -21], [13, -21], [-13, -9], [0, -32], [13, -9], [0, -10], [0, -20], [26, -10]], corner: [[-59, -23], [59, -23], [-53, -4], [53, -4]], lie: 1, shadow: 0, look: [0, 2] };
const shared2: Record<string, Clip> = {
  // tick 60 trúng: viên và mũi cùng ép về một vạch rồi bung rộng
  'cast.project': { ticks: 72, step: 4, pose: (t) => {
    if (t < 56) { const s = mix(TWO, THIN2, ease(t, 4, 40)); return draw({ ...move(s, t > 40 ? Math.floor(t / 4) % 2 : 0), beam: 0 }); }
    if (t < 64) return draw({ ...THIN2, beam: 1, corner: corners(0, -39, 31, 26) });
    return draw(mix(THIN2, FLARE2, snap(t, 62, 70)));
  } },
  // ba hàng chéo lần lượt phóng dọc theo cạnh thoi ở tick 46, 64, 82
  'cast.sweep': { ticks: 88, step: 4, pose: (t) => {
    const s = mix(TWO, FLARE2, snap(t, 0, 14));
    const go = (j: number): number => { const at = 46 + j * 18; return t < at - 10 ? 0 : t < at ? -7 * ease(t, at - 10, at) : 20 * (1 - ease(t, at + 4, at + 14)); };
    return draw({ ...s, cell: s.cell.map(([x, y], n) => { const k = go(Math.floor(n / 3)) * (n === 4 ? 0.25 : 1); return [x + k, Math.min(-9, y + k * 0.7 - (t > 14 && t < 36 ? Math.floor(t / 4 + n) % 2 : 0))] as Pt; }), look: [2, 0] });
  } },
  'cast.aim': { ticks: 96, step: 6, pose: (t) => {
    const s = mix(TWO, { ...TWO, cell: RING2, corner: corners(0, -40, 44, 26) }, snap(t, 0, 18));
    const k = Math.floor(ease(t, 18, 84) * 8);
    const ring = [0, 1, 2, 5, 8, 7, 6, 3];
    const cell = [...s.cell];
    if (t >= 18) ring.forEach((n, i) => { cell[n] = s.cell[ring[(i + k) % 8] as number] as Pt; });
    const tight = t > 60 && t < 84;
    return draw({ ...s, cell: tight ? cell.map(([x, y], n) => (n === 4 ? [x, y] : [x * 0.85, -40 + (y + 40) * 0.85]) as Pt) : cell, corner: tight ? corners(0, -40, 38, 25) : s.corner, shut: t >= 84 && t < 90 ? 1 : 0, look: [2, 1] });
  } },
  open: { ticks: 80, step: 8, loop: true, pose: (t) => { const b = wave(t, 80) > 0 ? 1 : 0; return draw({ ...HEAP2, cell: HEAP2.cell.map(([x, y], n) => [x, y - (n === 4 ? b * 2 : 0)] as Pt), look: [t < 40 ? -2 : 2, 2], shut: blink(t, 64) }); } },
  stagger: { ticks: 40, step: 4, pose: (t) => draw({ ...mix(TWO, HEAP2, snap(t, 0, 16)), look: [Math.floor(t / 8) % 2 ? 2 : -2, 0] }) },
};
const hurt = (from: S): Clip => ({ ticks: 20, step: 4, pose: (t) => { const k = 1 - ease(t, 5, 20); return draw({ ...from, cell: from.cell.map(([x, y], n) => [x - (8 + (n % 3) * 2 + (2 - Math.floor(n / 3)) * 3) * k, y + ((n * 5) % 3 - 1) * 3 * k] as Pt), F: [from.F[0], 5 * k], corner: from.corner.map(([x, y], i) => [x - 5 * k + (i % 2 ? 4 : -4) * k, y] as Pt), shut: k > 0.4 ? 1 : 0 }); } });
/** Gục: từng khối rơi khỏi lưới theo thứ tự hàng, cuối cùng xếp thành một hàng dẹt: hết chiều. */
const fall = (from: S, two: boolean): Clip => ({ ticks: 78, step: 6, pose: (t) => {
  const cell = from.cell.map((p, n) => { const at = 6 + ((n * 4) % 9) * 4; const k = ease(t, at, at + 20) ** 2; const y = lerp(p[1], two ? -9 : -7, k); return [lerp(p[0], (n - 4) * (two ? 9 : 7), k), y - (t > at + 20 && t < at + 28 ? 3 : 0)] as Pt; });
  const k = ease(t, 10, 44);
  return draw({ ...from, cell, sy: t > 66 ? 0.7 : 1, lie: ease(t, 16, 46) ** 2, B: [from.B[0] - 2 * k, 7 * k], F: [from.F[0] + 2 * k, 7 * k], corner: from.corner.map(([x, y], i) => [lerp(x, [-58, 58, -30, 30][i] as number, k), lerp(y, i < 2 ? -22 : -2, k)] as Pt), shut: t > 50 ? 1 : 0, look: [0, 2], shadow: 0 });
} });
const G1 = gap(IDLE, PULL, PUSH);
const G2 = gap(TWO, PULL2, PUSH2);
save('boss/boss.ds', 'Đại số tuyến tính: cỗ thú lưới chín khối giữa hai trụ ngoặc. Sinh từ tools/gfx/bosses/ds.ts.', PALETTE, parts, {
  idle: idle(IDLE, false), run: run1, hitstun: hurt(IDLE), ko: fall(IDLE, false), ...G1, ...shared,
  spawn: { ticks: 48, step: 4, pose: (t) => { if (t < 10) return draw({ ...THIN, beam: 1 }); return draw(mix(THIN, IDLE, snap(t, 10, 36))); } },
});
save('boss/boss.ds.p2', 'Đại số tuyến tính, pha 2: lưới quay thành hình thoi, trụ vỡ thành bốn mũi mở, bóng chiếu dẹt dưới chân. Sinh từ tools/gfx/bosses/ds.ts.', PALETTE, parts, {
  idle: idle(TWO, true), run: run2, hitstun: hurt(TWO), ko: fall(TWO, true), ...G2, ...shared2,
});
// ───────── bóng giả: đúng dáng ấy nhưng rỗng ruột, không mắt, không viên nào sáng; hàng giữa xếp lệch ─────────
{
  const frame = (c: string, hi: string, x: number, y: number, w: number, h: number): Prim[] => [R(hi, x, y, w, 1), R(hi, x, y, 1, h), R(c, x + 1, y + h - 1, w - 1, 1), R(c, x + w - 1, y + 1, 1, h - 1)];
  const cells: Prim[] = [0, 1, 2].flatMap((j) => [0, 1, 2].flatMap((i) => { const x = -21 + i * 14 + (j === 1 ? 4 : 0); const y = -51 + j * 15; return i === 1 && j === 1 ? frame('main', 'light', x - 1, y - 1, 13, 13) : frame('main', i === j ? 'light' : 'main', x, y, 11, 11); }));
  // trụ: chỉ còn mép, ruột là các vạch hở
  const post = (d: 1 | -1): Prim[] => { const r = (c: string, x: number, y: number, w: number, h: number): Prim => R(c, d === 1 ? x : -x - w, y, w, h); return [r('light', -5, -62, 17, 1), r('main', -5, -61, 2, 53), r('main', 2, -56, 1, 48), r('main', 2, -56, 10, 1), r('main', 11, -61, 1, 6), ...[-53, -45, -37, -29, -21, -13].map((y) => r('dark', -3, y, 5, 2)), r('light', -6, -9, 19, 1), r('main', -6, -8, 1, 7), r('main', 12, -8, 1, 7), r('dark', -6, -1, 19, 1)]; };
  save('prop/prop.ds.phantom', 'Bóng giả của Đại số tuyến tính: cùng dáng trùm nhưng chỉ còn khung rỗng, không mắt. Sinh từ tools/gfx/bosses/ds.ts.', { dark: 'c.boss.ds.phantom:1', main: 'c.boss.ds.phantom:0', light: 'c.boss.ds.phantom:2' }, [
    { id: 'pB', pivot: [-29, 0], z: 1, shapes: post(1) }, { id: 'pF', pivot: [29, 0], z: 1, shapes: post(-1) }, { id: 'grid', pivot: [0, 0], z: 2, shapes: cells },
  ], { base: { ticks: 60, step: 10, loop: true, pose: (t) => ({ grid: { x: t >= 30 ? 1 : -1 }, pB: { x: t >= 30 ? -1 : 0 }, pF: { x: t >= 30 ? 1 : 0 } }) } });
}
