/**
 * GIẢI TÍCH (`boss.gt`): con rồng-đường-cong đứng trên chính phần diện tích của nó.
 * Sống lưng là một đường cong trơn; dưới sống là các cột giấy hẹp dần một nửa, cột chống xuống đất làm chân (tích lũy).
 * Trước mỏ có một chấm sáng: mỗi nhịp mỏ tới gần thêm một nửa rồi chấm lại nhảy đi, không bao giờ chạm (tiệm cận).
 * Đòn đâm: đường cong duỗi thành đúng một đường thẳng (tiếp tuyến).
 * Pha 2: phần diện tích LẬT lên trên sống thành vây buồm, sống đứt ở hai chỗ (gián đoạn), mỏ tách làm hai, lõi hở.
 * Dáng dùng chung hai pha (lao, quét, chia, choáng) rút hết cột vào thân nên hợp với cả hai.
 */
import { clamp, E, ease, lerp, P, R, round, save, snap, wave, type Clip, type Pose, type RigPart } from './kit';

const PALETTE = { deep: 'c.boss.gt:1', line: 'c.boss.gt.tone:1', mid: 'c.boss.gt.tone:0', main: 'c.boss.gt:0', light: 'c.boss.gt.tone:2', core: 'c.boss.gt:2', white: 'paper', ink: 'ink' };
type Pt = readonly [number, number];
const N = 34;
/** Bán kính đốt: chót đuôi nhỏ, giữa thân dày, cổ thon. */
const rad = (i: number): number => { const k = i / (N - 1); return k < 0.5 ? lerp(1.6, 6, ease(k, 0, 0.5)) : lerp(6, 4.6, ease(k, 0.55, 1)); };
const COLS = [11, 8, 6, 4, 3, 2, 7, 5, 3];
const NC = COLS.length;

const parts: RigPart[] = [];
for (let i = 0; i < N; i++) {
  const r = rad(i);
  parts.push({ id: `s${i}`, pivot: [0, 0], z: 0, shapes: [] });
  parts.push({ id: `a${i}`, parent: `s${i}`, pivot: [0, 0], z: 10, shapes: [E('line', 0, 0, r + 0.6)] });
  parts.push({ id: `b${i}`, parent: `s${i}`, pivot: [0, 0], z: 11, shapes: [E('mid', 0, -0.4, Math.max(1, r - 0.6))] });
  parts.push({ id: `c${i}`, parent: `s${i}`, pivot: [0, 0], z: 12, shapes: [E('main', -0.3, -1.3, Math.max(0.8, r - 1.9))] });
  if (r > 3) parts.push({ id: `d${i}`, parent: `s${i}`, pivot: [0, 0], z: 13, shapes: [E('light', -0.8, -r * 0.55, r > 4.4 ? 2.3 : 1.6, 0.9)] });
  if (i > 8 && i % 4 === 0 && i < N - 2) parts.push({ id: `e${i}`, parent: `s${i}`, pivot: [0, 0], z: 14, shapes: [E('core', 0, 0.8, 1.3)] });
}
COLS.forEach((w, i) => {
  const x = -Math.floor(w / 2);
  const face = [R('mid', x, 0, w, 1), R('main', x + 1, 0, Math.max(1, w - 2), 1), ...(w > 3 ? [R('light', x + 1, 0, w > 7 ? 2 : 1, 1), R('deep', x + w - 1, 0, 1, 1)] : []), ...(w > 6 ? [R('mid', x + w - 3, 0, 2, 1)] : [])];
  parts.push({ id: `k${i}`, pivot: [0, 0], z: 5, shapes: face });
  parts.push({ id: `f${i}`, pivot: [0, 0], z: 6, shapes: w > 3 ? [R('line', x - 1, -3, w + 2, 3), R('light', x, -3, w, 1)] : [R('light', x, -2, w, 2)] });
  parts.push({ id: `t${i}`, pivot: [0, 0], z: 6, hidden: true, shapes: w > 3 ? [P('light', x, 0, x, -4, x + w, -9, x + w, 0), P('main', x + 2, 0, x + 2, -3, x + w, -7, x + w, 0)] : [R('core', x, -3, w, 3)] });
});
parts.push({ id: 'core', pivot: [0, 0], z: 4, shapes: [E('deep', 0, 0, 8), E('mid', 0, 0, 7), E('core', 0, 0, 5.5)] });
parts.push({ id: 'coreF', pivot: [0, 0], z: 16, hidden: true, shapes: [E('line', 0, 0, 8.5), E('mid', 0, 0, 7.5), E('light', -0.5, -0.5, 6.6), E('line', 0, 0, 5.6), E('mid', 0, 0, 4.7), E('core', -0.6, -0.6, 4.1), R('white', -3, -3, 2, 2)] });
parts.push({ id: 'dot', pivot: [0, 0], z: 30, shapes: [E('core', 0, 0, 2.5), R('white', -1, -1, 1, 1)] });
parts.push({ id: 'head', pivot: [0, 0], z: 0, shapes: [] });
parts.push({ id: 'crest', parent: 'head', pivot: [-2, -4], z: 19, shapes: [P('line', 5, -1, -5, -7, -16, -9, -8, -2, -13, -1, -4, 4), P('mid', 3, -1, -5, -5, -12, -7, -6, -1, -4, 2), P('light', 2, -1, -5, -5, -12, -7, -6, -4)] });
parts.push({ id: 'jawL', parent: 'head', pivot: [0, 2], z: 20, shapes: [P('line', -7, -3, 4, -3, 21, 0, 5, 5, -4, 6, -7, 2), P('mid', -5, -2, 4, -2, 17, 0, 4, 3, -4, 4)] });
parts.push({ id: 'jawU', parent: 'head', pivot: [0, 0], z: 21, shapes: [
  P('line', -8, -2, -5, -7, 2, -9, 9, -6, 26, 1, 12, 3, -6, 4),
  P('mid', -7, -2, -4, -6, 2, -8, 8, -5, 23, 1, 12, 2, -5, 3),
  P('main', -5, -3, -3, -6, 2, -7, 8, -4, 19, 0, 3, 0),
  P('light', -3, -5, 2, -7, 8, -4, 2, -5),
  P('ink', -1, -4, 6, -2, 5, 0, -2, -1), R('core', 1, -3, 3, 2), R('white', 2, -3, 1, 1)] });

/** Đường qua các điểm (Catmull-Rom), chia đều theo độ dài. */
function sample(p: readonly Pt[], n: number): Pt[] {
  const fine: Pt[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]] as [Pt, Pt, Pt, Pt];
    for (let j = 0; j < 12; j++) {
      const t = j / 12;
      const f = (k: 0 | 1): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      fine.push([f(0), f(1)]);
    }
  }
  fine.push(p[p.length - 1] as Pt);
  const len = [0];
  for (let i = 1; i < fine.length; i++) len.push((len[i - 1] as number) + Math.hypot((fine[i] as Pt)[0] - (fine[i - 1] as Pt)[0], (fine[i] as Pt)[1] - (fine[i - 1] as Pt)[1]));
  const all = len[len.length - 1] as number;
  let j = 0;
  return Array.from({ length: n }, (_, i) => { const want = (all * i) / (n - 1); while (j < fine.length - 1 && (len[j] as number) < want - 1e-6) j++; return fine[j] as Pt; });
}
const spiral = (cx: number, cy: number, r0: number, r1: number, turns: number, end: number, n: number): Pt[] => Array.from({ length: n }, (_, i) => { const k = i / (n - 1); const a = end + (1 - k) * turns * Math.PI * 2; const r = lerp(r0, r1, k); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

/** Một tư thế: 13 điểm sống (7 đuôi + 6 thân), góc đầu, và cách xếp cột. */
interface S { spine: Pt[]; head: number; jaw: number; x: number[]; lift: number[]; h: number[]; flip: number; ret: number; core: Pt; coreF: boolean; dot: number; gap: number; shown: number; crown?: boolean }
const mix = (a: S, b: S, k: number): S => {
  const v = (p: number[], q: number[]): number[] => p.map((n, i) => lerp(n, q[i] as number, k));
  return { crown: k < 0.5 ? a.crown : b.crown, spine: a.spine.map((p, i) => [lerp(p[0], (b.spine[i] as Pt)[0], k), lerp(p[1], (b.spine[i] as Pt)[1], k)] as Pt), head: lerp(a.head, b.head, k), jaw: lerp(a.jaw, b.jaw, k), x: v(a.x, b.x), lift: v(a.lift, b.lift), h: v(a.h, b.h), flip: lerp(a.flip, b.flip, k), ret: lerp(a.ret, b.ret, k), core: [lerp(a.core[0], b.core[0], k), lerp(a.core[1], b.core[1], k)], coreF: k < 0.5 ? a.coreF : b.coreF, dot: lerp(a.dot, b.dot, k), gap: lerp(a.gap, b.gap, k), shown: lerp(a.shown, b.shown, k) };
};
const shift = (s: S, dx: number, dy: number): S => ({ ...s, spine: s.spine.map(([x, y]) => [x + dx, y + dy] as Pt), core: [s.core[0] + dx, s.core[1] + dy], x: s.x.map((x) => x + dx) });
/** Sóng chạy dọc sống; chân cột không đổi. */
const ripple = (s: S, a: number, ph: number, from = 6): S => ({ ...s, spine: s.spine.map(([x, y], i) => [x, y + (i >= from ? Math.sin(ph - i * 0.9) * a : 0)] as Pt) });

function draw(s: S): Pose {
  const o: Pose = {};
  const pts = sample(s.spine, N);
  const cut = (i: number): number => (s.gap > 0.3 ? (i >= 23 ? -s.gap * 4 : i >= 14 ? s.gap * 3 : 0) : 0);
  const at = pts.map(([x, y], i) => [round(x), round(y + cut(i))] as Pt);
  at.forEach(([x, y], i) => {
    const hide = i / N >= s.shown || (s.gap > 0.6 && (i === 14 || i === 23 || i === 13));
    o[`s${i}`] = { x, y, show: !hide };
  });
  const top = (x: number): number => { if (s.crown) { const near = at.filter(([px], i) => i > 3 && Math.abs(px - x) < 3); if (near.length) return Math.min(...near.map((p) => p[1])); } let [best, d] = [-30, 1e9]; at.forEach(([px, py], i) => { if (i < 9) return; const q = Math.abs(px - x) + (py > -8 ? 4 : 0); if (q < d) { d = q; best = py; } }); return best; };
  COLS.forEach((_, i) => {
    const x = round(s.x[i] as number);
    const y = top(x);
    const under: Pt = [lerp(-(s.lift[i] as number), y, s.ret), y];
    const over: Pt = [y, lerp(y - (s.h[i] as number), y, s.ret)];
    const b = round(lerp(under[0], over[0], s.flip));
    const t = round(lerp(under[1], over[1], s.flip));
    const on = b - t > 3 && (s.h[i] as number) > 0 && s.shown > 0.9;
    o[`k${i}`] = { x, y: t, sy: Math.max(1, b - t), show: on };
    o[`f${i}`] = { x, y: b, show: on && s.flip < 0.7 };
    o[`t${i}`] = { x, y: t + 1, show: on && s.flip > 0.3 };
  });
  const [hx, hy] = at[N - 1] as Pt;
  const ang = round(s.head / 7.5) * 7.5;
  const live = s.shown > 0.98;
  o['head'] = { x: hx, y: hy, r: ang };
  for (const id of ['crest', 'jawL', 'jawU']) o[id] = { show: live, ...(id === 'jawU' ? { r: -round(s.jaw / 7.5) * 7.5 } : id === 'jawL' ? { r: round((s.jaw * 1.3) / 7.5) * 7.5 } : {}) };
  const a = (ang * Math.PI) / 180;
  o['dot'] = { x: hx + Math.cos(a) * (28 + s.dot), y: Math.min(-3, hy + Math.sin(a) * (28 + s.dot)), show: s.dot > -20 };
  o['core'] = { x: s.core[0], y: s.core[1], show: !s.coreF && live };
  o['coreF'] = { x: s.core[0], y: s.core[1], show: s.coreF };
  return o;
}

// ───────── tư thế gốc ─────────
const legs = (n: number[], o: Partial<S>): Pick<S, 'x' | 'lift' | 'h'> => ({ x: n, lift: Array(NC).fill(0) as number[], h: n.map((_, i) => (i < 6 ? 30 : 0)), ...o });
const IDLE: S = { spine: [...spiral(-33, -13, 2, 10, 1.15, 0, 7), [-22, -34], [-10, -50], [4, -57], [17, -54], [25, -46], [29, -42]], head: 15, jaw: 0, ...legs([-15, -4, 4, 10, 15, 19, 0, 0, 0], {}), flip: 0, ret: 0, core: [2, -26], coreF: false, dot: 9, gap: 0, shown: 1 };
const TWO: S = { spine: [[-50, -5], [-47, -10], [-42, -15], [-36, -18], [-30, -18], [-24, -15], [-17, -11], [-9, -10], [0, -11], [9, -15], [17, -23], [25, -31], [33, -34]], head: 7.5, jaw: 22, x: [-20, -8, 11, 18, 23, 28, -30, -37, -42], lift: Array(NC).fill(0) as number[], h: [44, 52, 40, 32, 24, 16, 30, 20, 12], flip: 1, ret: 0, core: [2, -28], coreF: true, dot: 13, gap: 1, shown: 1 };
const COIL: S = { ...IDLE, spine: [...spiral(-30, -12, 2, 11, 1.15, 0, 7), [-24, -26], [-35, -40], [-37, -56], [-26, -68], [-13, -66], [-9, -56]], head: 7.5, x: [-18, -8, -1, 5, 9, 12, 0, 0, 0], dot: -4, core: [-4, -24] };
const LINE: S = { ...IDLE, spine: [[-48, -4], [-42, -6], [-36, -7], [-30, -8], [-24, -9], [-18, -10], [-10, -12], [-2, -14], [6, -16], [14, -18], [23, -20], [32, -22], [44, -25]], head: -15, x: [-6, 8, 18, 26, 32, 37, 0, 0, 0], dot: 3, core: [-8, -12], coreF: false };
const DROOP: S = { ...LINE, spine: [[-46, -4], [-40, -8], [-34, -12], [-28, -18], [-22, -26], [-15, -32], [-6, -34], [4, -32], [13, -26], [21, -19], [28, -14], [34, -11], [40, -9]], head: 22, dot: 12, core: [2, -20], x: [-22, -13, 17, 22, 26, 29, 0, 0, 0], coreF: true };
/** Cuộn tròn trên không: chung hai pha. */
const RING: S = { ...IDLE, spine: Array.from({ length: 13 }, (_, i) => { const a = (0.35 + (12 - i) * 0.105) * Math.PI * 2 - 0.55; const r = 13 + i * 0.75; return [Math.cos(a) * r - 1, -39 + Math.sin(a) * r] as Pt; }), head: 45, ret: 1, core: [-1, -39], coreF: true, dot: 4, gap: 0 };
const SPEAR: S = { ...RING, spine: Array.from({ length: 13 }, (_, i) => [-44 + i * 4.6, -72 + i * 4.5] as Pt), head: 45, core: [-20, -48], dot: -30 };
const STUCK: S = { ...RING, spine: [[-46, -40], [-46, -48], [-41, -54], [-33, -55], [-27, -49], [-24, -41], [-19, -35], [-11, -34], [-4, -37], [4, -38], [11, -35], [14, -29], [16, -23]], head: 67.5, core: [-6, -20], dot: -30 };
const WHIP: S = { ...IDLE, spine: [[-8, -64], [-14, -66], [-21, -63], [-26, -56], [-29, -47], [-31, -37], [-30, -26], [-25, -17], [-16, -12], [-6, -11], [4, -13], [12, -17], [17, -20]], head: 22, ret: 1, core: [-14, -28], coreF: true, dot: -30 };
const LASH: S = { ...WHIP, spine: [[66, -5], [58, -4], [49, -4], [40, -5], [30, -6], [20, -7], [9, -8], [-2, -10], [-12, -15], [-19, -24], [-19, -35], [-12, -43], [-3, -44]], head: 15, core: [0, -24] };
const REAR: S = { ...IDLE, spine: [[-40, -4], [-32, -4], [-24, -4], [-16, -5], [-9, -8], [-4, -14], [-2, -22], [-2, -30], [-2, -38], [-2, -45], [0, -52], [5, -58], [11, -59]], head: 22, ret: 1, core: [-2, -30], coreF: true, dot: -30 };
const HALF: S = { ...REAR, spine: [[-52, -7], [-46, -12], [-40, -16], [-34, -19], [-27, -21], [-20, -22], [-12, -22], [-4, -22], [4, -22], [12, -22], [20, -22], [28, -21], [35, -18]], head: 22, core: [0, -42] };

const shaky = (t: number, from: number): number => (t > from ? (Math.floor(t / 4) % 2 ? 1 : 0) : 0);

// ───────── hoạt ảnh ─────────
/** Mỏ tiến gần chấm: 9, 4.5, 2, 1 rồi chấm nhảy đi. */
const chase = (t: number, T: number): number => { const k = Math.floor((t / T) * 5); return [10, 5, 3, 1, 0][k] as number; };
const idle1: Clip = { ticks: 100, step: 5, loop: true, pose: (t) => {
  const s = ripple(IDLE, 1.3, (t / 100) * Math.PI * 2);
  const g = chase(t, 100);
  return draw({ ...s, spine: s.spine.map(([x, y], i) => [x + (i > 9 ? (10 - g) * 0.3 : 0), y + (i > 9 ? (10 - g) * 0.15 : 0)] as Pt), dot: g });
} };
const run1: Clip = { ticks: 48, step: 4, loop: true, pose: (t) => {
  const ph = (t / 48) * Math.PI * 2;
  const s = ripple(IDLE, 2.4, ph * 2);
  return draw({ ...s, x: s.x.map((x, i) => x + 3 + Math.cos(ph * 2 - i * 1.3) * 2), lift: s.lift.map((_, i) => Math.max(0, Math.sin(ph * 2 - i * 1.3)) * 7), spine: s.spine.map(([x, y], i) => [x + i * 0.35, y] as Pt), head: 22, dot: 6 });
} };
const thrust = (from: S, coil: S, line: S, droop: S, a: number, b: number, c: number): Record<'startup' | 'active' | 'recovery', Clip> => ({
  startup: { ticks: a, phase: 'startup', step: a > 48 ? 5 : 4, pose: (t) => {
    const s = mix(from, coil, ease(t, 0, a * 0.42));
    const q = shift(s, -shaky(t, a * 0.5) - ease(t, a * 0.75, a) * 2, 0);
    return draw({ ...q, dot: lerp(s.dot, -2, ease(t, a * 0.3, a * 0.6)) });
  } },
  active: { ticks: b, phase: 'active', step: 1, pose: (_t, i) => draw(i === 0 ? mix(coil, line, 0.75) : i === 1 ? shift(line, 3, 0) : line), events: [{ t: 0, life: 4, kind: 'dust', c: 'light', x: -26, y: 0, n: 7, dir: -1 }] },
  recovery: { ticks: c, phase: 'recovery', step: 4, pose: (t) => draw(t < c * 0.55 ? mix(line, droop, ease(t, c * 0.12, c * 0.45)) : mix(droop, from, ease(t, c * 0.58, c))) },
});
const T1 = thrust(IDLE, COIL, LINE, DROOP, 42, 4, 30);
const E1 = thrust(IDLE, COIL, LINE, DROOP, 54, 4, 40);
const S1 = thrust(IDLE, { ...COIL, dot: 4 }, LINE, DROOP, 64, 4, 34);
const COIL2: S = { ...TWO, spine: [[-44, -4], [-40, -9], [-36, -13], [-31, -15], [-26, -13], [-20, -10], [-13, -10], [-9, -16], [-13, -25], [-20, -34], [-20, -45], [-11, -51], [-2, -49]], head: 0, jaw: 37, x: [-26, -16, -34, -39, -43, -46, 0, 0, 0], h: [36, 30, 32, 25, 18, 11, 0, 0, 0], core: [6, -26], dot: 0 };
const LINE2: S = { ...TWO, spine: LINE.spine, head: -15, jaw: 0, x: [-8, 4, 13, 20, 25, 30, -18, -26, -33], h: [26, 22, 18, 14, 10, 7, 28, 24, 16], core: [-14, -34], dot: 2, gap: 1 };
const DROOP2: S = { ...TWO, spine: [[-48, -4], [-42, -6], [-36, -7], [-30, -7], [-23, -6], [-16, -6], [-8, -7], [1, -8], [9, -11], [17, -15], [25, -20], [33, -20], [40, -18]], head: 22, jaw: 30, x: [-22, -12, 12, 20, 26, 31, -32, -40, -45], h: [24, 28, 18, 14, 10, 6, 16, 10, 6], core: [0, -28], dot: 16 };
const T2 = thrust(TWO, COIL2, LINE2, DROOP2, 42, 4, 30);
const E2 = thrust(TWO, COIL2, LINE2, DROOP2, 54, 4, 40);
const S2 = thrust(TWO, { ...COIL2, dot: 6 }, LINE2, DROOP2, 64, 4, 34);
const T2b = thrust(TWO, COIL2, shift(LINE2, 3, 0), DROOP2, 40, 4, 26);

/** Các đòn không theo hộp đòn, vẽ cho hai bộ tư thế. lock: tick khóa hướng khi lao; hits: tick mỗi lần chia; lash: tick mỗi lần quất. */
interface Air { from: S; ring: S; spear: S; stuck: S; whip: S; lash: S; rear: S; half: S }
const TIP = { flip: 1, ret: 0, crown: true, coreF: true, gap: 1 } as const;
const fins = (x: number[], h: number[]): Pick<S, 'x' | 'h'> => ({ x, h });
const A2: Air = {
  from: TWO,
  // vòng đứt ba khúc, vây dựng trên nửa trên như vương miện
  ring: { ...RING, ...TIP, ...fins([-10, 0, 9, 16, -18, -22, 0, 0, 0], [22, 26, 20, 12, 14, 8, 0, 0, 0]), jaw: 22 },
  spear: { ...SPEAR, ...TIP, ...fins([-16, -5, 3, 9, 14, -24, -31, -37, -42], [22, 18, 13, 9, 6, 24, 20, 14, 8]), jaw: 0, core: [-26, -44] },
  stuck: { ...STUCK, ...TIP, ...fins([-34, -22, -8, 0, 7, -41, 0, 0, 0], [20, 24, 18, 13, 8, 12, 0, 0, 0]), jaw: 0 },
  whip: { ...WHIP, ...TIP, ...fins([-19, -8, 3, 10, -27, -31, 0, 0, 0], [14, 22, 16, 10, 8, 6, 0, 0, 0]), core: [-10, -36], jaw: 22 },
  lash: { ...LASH, ...TIP, ...fins([-13, 6, 16, 24, 31, -20, 41, 48, 55], [16, 24, 20, 15, 11, 10, 14, 9, 5]), core: [2, -22], jaw: 30 },
  rear: { ...REAR, ...TIP, ...fins([-14, -23, -30, -35, -39, -9, 0, 0, 0], [38, 28, 20, 13, 8, 14, 0, 0, 0]), core: [10, -30], jaw: 15 },
  half: { ...HALF, ...TIP, ...fins([-14, 0, 12, 21, 27, -24, -33, -40, -46], [30, 36, 28, 20, 12, 22, 24, 16, 9]), core: [4, -8], jaw: 22 },
};
/** Pha 2 báo ngắn hơn (p2Warn 0.86), quét hai đợt, chia ba lần: mốc tick tính theo params của boss.gt. */
const shiver = (s: S, t: number): S => ({ ...s, h: s.h.map((h, i) => Math.max(0, h + (h ? Math.sin(t * 0.35 - i) * 2 : 0))) });
const air2: Record<string, Clip> = {
  'dive.startup': { ticks: 70, phase: 'startup', step: 5, pose: (t) => {
    const s = shiver(mix(A2.from, A2.ring, ease(t, 0, 14)), t);
    if (t < 40) return draw({ ...ripple(s, 1.2, t * 0.28, 0), dot: lerp(12, 5, ease(t, 10, 36)) });
    const k = snap(t, 40, 48);
    return draw({ ...shift(s, -3 * k - shaky(t, 52), -4 * k), dot: -3 * k, jaw: 22 * (1 - k) });
  } },
  'dive.active': { ticks: 6, phase: 'active', step: 2, pose: (_t, i) => draw(i === 0 ? mix(A2.ring, A2.spear, 0.7) : A2.spear) },
  'dive.recovery': { ticks: 66, phase: 'recovery', step: 6, pose: (t) => {
    if (t > 50) return draw(mix(A2.stuck, A2.from, ease(t, 50, 66)));
    const s = mix(A2.spear, A2.stuck, ease(t, 0, 8));
    const w = t > 12 ? wave(t, 24) : 0;
    return draw({ ...s, spine: s.spine.map(([x, y], i) => [x + (12 - i) * 0.22 * w, y] as Pt), core: [s.core[0], s.core[1] + round(w)] });
  }, events: [{ t: 0, life: 14, kind: 'dust', c: 'light', x: 22, y: 0, n: 8, dir: 1 }, { t: 0, life: 14, kind: 'dust', c: 'light', x: 12, y: 0, n: 6, dir: -1 }] },
  // đợt một quất ở tick 41, đợt hai khoảng tick 108
  'sweep.startup': { ticks: 120, phase: 'startup', step: 6, pose: (t) => {
    const s = t < 40 ? mix(A2.from, A2.whip, ease(t, 0, 16)) : t < 56 ? mix(A2.whip, A2.lash, snap(t, 38, 43)) : t < 104 ? mix(A2.lash, A2.whip, ease(t, 56, 68)) : mix(A2.whip, A2.lash, snap(t, 102, 107));
    const pull = t < 40 ? ease(t, 24, 40) : t >= 74 && t < 104 ? ease(t, 84, 104) : 0;
    return draw({ ...s, spine: s.spine.map(([x, y], i) => [x - pull * Math.max(0, 8 - i) * 0.6 - (i < 5 ? shaky(t, 24) * (pull > 0 ? 1 : 0) : 0), y] as Pt) });
  }, events: [42, 108].map((at) => ({ t: at, life: 10, kind: 'slash' as const, c: 'light', x: 0, y: -8, r: 66, a0: -120, a1: 8, w: 5, flat: 0.5 })) },
  'sweep.active': { ticks: 8, phase: 'active', step: 2, pose: (_t, i) => draw(i ? A2.lash : mix(A2.whip, A2.lash, 0.7)) },
  'sweep.recovery': { ticks: 24, phase: 'recovery', step: 4, pose: (t) => draw(mix(A2.lash, A2.from, ease(t, 4, 24))) },
  // chia ở tick 53, 104, 155
  'halve.startup': { ticks: 168, phase: 'startup', step: 7, pose: (t) => {
    const at = t < 72 ? 53 : t < 123 ? 104 : 155;
    if (t >= at - 3) return draw(mix(A2.rear, A2.half, snap(t, at - 5, at + 3)));
    const s = at === 53 ? mix(A2.from, A2.rear, ease(t, 0, 20)) : mix(A2.half, A2.rear, ease(t, at - 34, at - 20));
    return draw(shift(s, 0, -ease(t, at - 20, at - 3) * 4 - shaky(t, at - 20)));
  } },
  'halve.active': { ticks: 6, phase: 'active', step: 2, pose: () => draw(A2.half) },
  'halve.recovery': { ticks: 24, phase: 'recovery', step: 4, pose: (t) => draw(mix(A2.half, A2.from, ease(t, 4, 24))) },
};
const dive: Record<string, Clip> = {
  'dive.startup': { ticks: 80, phase: 'startup', step: 4, pose: (t) => {
    const s = mix(IDLE, RING, ease(t, 0, 14));
    if (t < 46) return draw({ ...ripple(s, 1.2, t * 0.28, 0), dot: lerp(9, 4, ease(t, 10, 40)) });
    const k = snap(t, 46, 56); // nhịp gõ: khóa hướng, co lại lấy đà
    return draw({ ...shift(s, -3 * k - shaky(t, 60), -4 * k), dot: -3 * k, jaw: 0 });
  } },
  'dive.active': { ticks: 6, phase: 'active', step: 2, pose: (_t, i) => draw(i === 0 ? mix(RING, SPEAR, 0.7) : SPEAR) },
  'dive.recovery': { ticks: 66, phase: 'recovery', step: 6, pose: (t) => {
    const k = ease(t, 0, 8);
    const s = mix(SPEAR, STUCK, k);
    if (t > 50) return draw(mix(STUCK, IDLE, ease(t, 50, 66)));
    const w = t > 12 ? wave(t, 24) : 0; // giật để rút mỏ, chưa ra
    return draw({ ...s, spine: s.spine.map(([x, y], i) => [x + (12 - i) * 0.22 * w, y] as Pt), core: [s.core[0], s.core[1] + round(w)] });
  }, events: [{ t: 0, life: 14, kind: 'dust', c: 'light', x: 22, y: 0, n: 8, dir: 1 }, { t: 0, life: 14, kind: 'dust', c: 'light', x: 12, y: 0, n: 6, dir: -1 }] },
};
const sweep: Record<string, Clip> = {
  'sweep.startup': { ticks: 80, phase: 'startup', step: 4, pose: (t) => {
    if (t < 46) { const s = mix(IDLE, WHIP, ease(t, 0, 18)); return draw({ ...s, spine: s.spine.map(([x, y], i) => [x + (i < 5 && t > 20 ? wave(t, 10) * (5 - i) * 0.5 : 0) - ease(t, 30, 46) * (8 - i > 0 ? 8 - i : 0) * 0.6, y] as Pt) }); }
    return draw(t < 60 ? mix(WHIP, LASH, snap(t, 44, 50)) : mix(LASH, WHIP, ease(t, 60, 76)));
  }, events: [{ t: 48, life: 10, kind: 'slash', c: 'light', x: 0, y: -8, r: 66, a0: -120, a1: 8, w: 5, flat: 0.5 }] },
  'sweep.active': { ticks: 8, phase: 'active', step: 2, pose: (_t, i) => draw(i ? LASH : mix(WHIP, LASH, 0.7)) },
  'sweep.recovery': { ticks: 24, phase: 'recovery', step: 4, pose: (t) => draw(mix(LASH, IDLE, ease(t, 4, 24))) },
};
/** Vươn dựng thành một vạch, rồi gãy ngang làm hai nửa bằng nhau đúng lúc nền bật. */
const cutPose = (t: number, hit: number): S => (t < hit ? shift(mix(IDLE, REAR, ease(t, 0, 20)), 0, -ease(t, hit - 24, hit) * 4 - shaky(t, hit - 24)) : { ...mix(REAR, HALF, snap(t, hit - 4, hit + 4)), gap: t >= hit ? 1 : 0 });
const halve: Record<string, Clip> = {
  'halve.startup': { ticks: 136, phase: 'startup', step: 6, pose: (t) => draw(t < 74 ? cutPose(t, 60) : t < 120 ? shift(mix(HALF, REAR, ease(t, 74, 88)), 0, -ease(t, 96, 118) * 4 - shaky(t, 100)) : { ...mix(REAR, HALF, snap(t, 118, 124)), gap: 1 }) },
  'halve.active': { ticks: 6, phase: 'active', step: 2, pose: () => draw({ ...HALF, gap: 1 }) },
  'halve.recovery': { ticks: 24, phase: 'recovery', step: 4, pose: (t) => draw({ ...mix(HALF, IDLE, ease(t, 4, 24)), gap: t < 14 ? 1 : 0 }) },
};
const hurt = (from: S): Clip => ({ ticks: 20, step: 4, pose: (t) => { const k = 1 - ease(t, 6, 20); return draw({ ...from, spine: from.spine.map(([x, y], i) => [x - i * 0.75 * k, y + (i > 8 ? 3 : -1) * k] as Pt), head: from.head - 37 * k, jaw: from.jaw + 22 * k, x: from.x.map((x, i) => x + (i % 2 ? 2 : -2) * k), dot: from.dot + 10 * k }); } });
const FLAT: S = { ...IDLE, spine: Array.from({ length: 13 }, (_, i) => [-50 + i * 7.2, -9] as Pt), head: 0, jaw: 0, ret: 1, core: [0, -7], coreF: true, dot: 14, gap: 1 };
/** Gục: đường cong mất hết độ cong, thành một vạch phẳng trên sàn; chấm sáng vẫn ở ngoài tầm mỏ. */
const fall = (from: S): Clip => ({ ticks: 72, step: 6, pose: (t) => { const s = mix(from, FLAT, ease(t, 10, 40)); return draw({ ...s, spine: s.spine.map(([x, y], i) => [x, y - Math.abs(wave(t + i * 3, 24)) * 3 * (1 - ease(t, 34, 56)) * ease(t, 6, 12)] as Pt), ret: ease(t, 0, 26), coreF: t < 60, dot: lerp(from.dot, 16, ease(t, 0, 50)) }); } });
const LIMP: S = { ...DROOP, core: [4, -26], x: [-24, -14, 20, 26, 30, 33, 0, 0, 0], ret: 0 };

save('boss/boss.gt', 'Giải tích: rồng-đường-cong đứng trên các cột tích lũy. Sinh từ tools/gfx/bosses/gt.ts.', PALETTE, parts, {
  idle: idle1, run: run1, hitstun: hurt(IDLE), ko: fall(IDLE),
  'attack.startup': T1.startup, 'attack.active': T1.active, 'attack.recovery': T1.recovery,
  'thrust_easy.startup': E1.startup, 'thrust_easy.active': E1.active, 'thrust_easy.recovery': E1.recovery,
  'strike_prop.startup': S1.startup, 'strike_prop.active': S1.active, 'strike_prop.recovery': S1.recovery,
  // thrust2 chỉ có ở pha 2 nên vẽ thân pha 2. thrust_bridge xảy ra ở CẢ hai pha: cố ý không khai để game tự lấy attack của đúng pha.
  'thrust2.startup': T2b.startup, 'thrust2.active': T2b.active, 'thrust2.recovery': T2b.recovery,
  ...dive, ...sweep, ...halve,
  spawn: { ticks: 48, step: 4, pose: (t) => draw({ ...IDLE, shown: clamp(t / 34), ret: 1 - ease(t, 30, 46) }) },
  stagger: { ticks: 48, step: 6, loop: false, pose: (t) => draw(ripple(mix(IDLE, LIMP, snap(t, 0, 10)), 1, t * 0.2)) },
  'phase.startup': { ticks: 60, phase: 'startup', step: 4, pose: (t) => {
    if (t < 26) return draw(shift(mix(IDLE, { ...RING, ret: 1 }, ease(t, 0, 18)), shaky(t, 10) * 2, 0));
    return draw({ ...mix({ ...RING, ret: 1, flip: 1, h: TWO.h, x: TWO.x }, TWO, snap(t, 26, 48)), gap: 1 });
  }, events: [{ t: 26, life: 12, kind: 'slash', c: 'core', x: 0, y: -34, r: 32, a0: -170, a1: 170, w: 4 }] },
});

save('boss/boss.gt.p2', 'Giải tích, pha 2: diện tích lật lên thành vây, sống đứt hai chỗ, lõi hở. Sinh từ tools/gfx/bosses/gt.ts.', PALETTE, parts, {
  idle: { ticks: 96, step: 6, loop: true, pose: (t) => { const ph = (t / 96) * Math.PI * 2; const s = ripple(TWO, 2, ph, 0); return draw({ ...s, h: s.h.map((h, i) => h + Math.sin(ph * 2 - i) * 3), core: [2, -28 + Math.sin(ph) * 2], jaw: 22 + Math.sin(ph) * 8, dot: chase(t, 96) + 3 }); } },
  run: { ticks: 40, step: 4, loop: true, pose: (t) => { const ph = (t / 40) * Math.PI * 2; const s = ripple(TWO, 4, ph, 0); return draw({ ...s, x: s.x.map((x, i) => x - (s.h[i] as number) * 0.06), h: s.h.map((h, i) => h - 4 + Math.sin(ph - i * 0.8) * 5), core: [0, -28 + Math.cos(ph) * 2], jaw: 30, head: 15 }); } },
  hitstun: hurt(TWO), ko: fall(TWO), 'attack.startup': T2.startup, 'attack.active': T2.active, 'attack.recovery': T2.recovery,
  'thrust_easy.startup': E2.startup, 'thrust_easy.active': E2.active, 'thrust_easy.recovery': E2.recovery,
  'strike_prop.startup': S2.startup, 'strike_prop.active': S2.active, 'strike_prop.recovery': S2.recovery,
  'thrust2.startup': T2b.startup, 'thrust2.active': T2b.active, 'thrust2.recovery': T2b.recovery,
  ...air2,
  stagger: { ticks: 48, step: 6, pose: (t) => draw(ripple(mix(TWO, { ...DROOP2, jaw: 37, core: [6, -24], h: DROOP2.h.map((h) => h * 0.7) }, snap(t, 0, 10)), 1, t * 0.2)) },
});
