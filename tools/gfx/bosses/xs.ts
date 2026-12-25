/**
 * XÁC SUẤT THỐNG KÊ (`boss.xs`): một gò hạt xếp cột theo phân phối, ôm trong bụng khối đa diện tự lăn (mắt và chỗ đánh).
 * Hạt nằm trên lưới 5 px; hình dạng ở mỗi khung là hàm mật độ, hạt đỉnh cột trượt từng điểm ảnh nên mặt gò luôn lún và dâng.
 * Hai đuôi của phân phối cuộn lên thành hai xúc tu hạt, luôn trễ một nhịp so với thân.
 * Không có mặt số nào trên khối đa diện. "Ngẫu nhiên" là dãy cố định tính từ số thứ tự, khung nào cũng dựng lại được y hệt.
 * Đòn gạt: cả phân phối lệch hẳn về sau rồi đổ ập ra trước. Trung bình: phương sai co về một ngọn nhọn rồi lao.
 * Pha 2: một đỉnh tách thành HAI đỉnh, khối đa diện vỡ đôi, lõi hở lơ lửng giữa thung lũng.
 */
import { hash2 } from '../../../src/gfx/raster';
import { clamp, E, ease, lerp, R, round, save, snap, wave, type Clip, type Pose, type Prim, type RigPart } from './kit';

const PALETTE = { deep: 'c.boss.xs.tone:1', dark: 'c.boss.xs:1', mid: 'c.boss.xs.tone:0', main: 'c.boss.xs:0', light: 'c.boss.xs.tone:2', core: 'c.boss.xs:2', white: 'paper', ink: 'ink' };
const [C0, C1, ROWS, S] = [-15, 14, 14, 5];
const cols = Array.from({ length: C1 - C0 + 1 }, (_, i) => C0 + i);
const parts: RigPart[] = [];
const bead = (tone: string, hi: string, lo: string): Prim[] => [E(lo, 2.5, 2.5, 2.5), R(tone, 0, 1, 4, 3), R(tone, 1, 0, 3, 4), R(hi, 1, 1, 2, 1)];
const TONES = [['dark', 'mid', 'deep'], ['mid', 'main', 'dark'], ['main', 'light', 'mid'], ['light', 'core', 'mid']] as const;
for (const c of cols) {
  for (let r = 0; r < ROWS; r++) {
    // mỗi ô ba bậc sáng; khung nào cũng chọn lại theo sườn và độ sâu để gò có khối
    for (let v = 0; v < 4; v++) { const [t, hi, lo] = TONES[v] as (typeof TONES)[number]; parts.push({ id: `h${c}_${r}${'abcd'[v]}`, pivot: [c * S - 2, -(r + 1) * S], z: 4, hidden: true, shapes: [R('deep', 0, 0, 5, 5), ...bead(t, hi, lo)] }); }
  }
  parts.push({ id: `p${c}`, pivot: [c * S - 2, 0], z: 5, hidden: true, shapes: bead('light', 'core', 'mid') });
}
for (let i = 0; i < 8; i++) parts.push({ id: `o${i}`, pivot: [0, 0], z: 26, hidden: true, shapes: i % 3 ? bead('main', 'light', 'mid') : bead('core', 'white', 'main') });

/** Xúc tu: chuỗi hạt nhỏ dần, chót là một mảnh sáng. L nằm sau gò, R nằm trước. */
const LINKS = 10;
for (const a of ['L', 'R']) for (let i = 0; i < LINKS; i++) {
  const q = lerp(4.6, 2.4, i / (LINKS - 1));
  const z = a === 'L' ? 2 : 24;
  parts.push({ id: `${a}${i}`, pivot: [0, 0], z: z + 0.1 * (LINKS - i) / LINKS, shapes: i === LINKS - 1
    ? [{ t: 'poly', c: 'deep', p: [-6, 0, 0, -6, 6, 0, 0, 6] }, { t: 'poly', c: 'core', p: [-4, 0, 0, -4, 4, 0, 0, 4] }, { t: 'poly', c: 'light', p: [0, 4, 4, 0, 0, 0] }]
    : [E('deep', 0, 0, q + 1), E(a === 'L' ? 'dark' : 'mid', 0, 0, q), E(a === 'L' ? 'mid' : 'main', -0.5, -0.6, q - 0.9), R(a === 'L' ? 'main' : 'light', -1, -round(q * 0.6), 2, 1)] });
}
/** Khối hai mươi mặt nhìn theo trục ba: lục giác ngoài, tam giác trong. */
function solid(rad: number, turn: number, bright: boolean, side: -1 | 0 | 1): Prim[] {
  const at = (deg: number, r: number): [number, number] => { const a = ((deg + turn) * Math.PI) / 180; return [Math.cos(a) * r, Math.sin(a) * r]; };
  const O = [0, 60, 120, 180, 240, 300].map((d) => at(d, rad)); const I = [0, 120, 240].map((d) => at(d, rad * 0.56));
  const tri: [number, number][][] = [];
  for (let k = 0; k < 3; k++) { const [a, b] = [I[k], I[(k + 1) % 3]] as [[number, number], [number, number]]; const o = (n: number): [number, number] => O[(n + 6) % 6] as [number, number]; tri.push([a, b, o(k * 2 + 1)], [a, o(k * 2), o(k * 2 + 1)], [a, o(k * 2), o(k * 2 - 1)]); }
  const clip = (p: [number, number][]): [number, number][] => {
    if (!side) return p;
    const inside = ([x, y]: [number, number]): number => (x + (Math.abs(((y + 30) % 8) - 4) - 2) * 0) * side;
    return p.flatMap((a, i) => { const b = p[(i + 1) % p.length] as [number, number]; const [u, v] = [inside(a), inside(b)]; const out: [number, number][] = u >= 0 ? [a] : []; if (u * v < 0) { const k = u / (u - v); out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]); } return out; });
  };
  const ramp = bright ? ['mid', 'main', 'light', 'core', 'white'] : ['deep', 'dark', 'mid', 'main', 'light'];
  const out: Prim[] = [];
  const poly = (c: string, p: [number, number][]): void => { const q = clip(p); if (q.length > 2) out.push({ t: 'poly', c, p: q.flat().map((v) => Number(v.toFixed(2))) }); };
  poly('deep', [0, 60, 120, 180, 240, 300].map((d) => at(d, rad + 2.2)));
  for (const t of tri) { const [x, y] = [0, 1].map((k) => t.reduce((n, p) => n + (p[k] as number), 0) / 3 / rad) as [number, number]; poly(ramp[clamp(round(2 + (-x * 0.6 - y * 0.9) * 2.6), 0, 4)] as string, t); }
  poly(bright ? 'white' : 'light', I);
  const I2 = [0, 120, 240].map((d) => at(d, rad * 0.3));
  poly(bright ? 'core' : 'core', I2);
  return out;
}
const TURN = 4;
for (let v = 0; v < TURN; v++) for (const b of [0, 1]) {
  parts.push({ id: `g${b}${v}`, pivot: [0, 0], z: 20, hidden: true, shapes: solid(14, v * 30 + 10, b === 1, 0) });
  if (!b) { parts.push({ id: `l${v}`, pivot: [0, 0], z: 20, hidden: true, shapes: solid(12, v * 30 + 10, false, -1) }); parts.push({ id: `r${v}`, pivot: [0, 0], z: 20, hidden: true, shapes: solid(12, v * 30 + 10, false, 1) }); }
}
parts.push({ id: 'heart', pivot: [0, 0], z: 21, hidden: true, shapes: [E('deep', 0, 0, 7.5), E('main', 0, 0, 6.4), E('core', -0.4, -0.4, 5), E('white', -1, -1, 3)] });
parts.push({ id: 'nest', pivot: [0, 0], z: 6, hidden: true, shapes: [E('deep', 0, 0, 18.5, 17.5), E('dark', 0, 1, 17.4, 16.4), E('deep', 0, 0, 16.6, 15.8)] });

/** Một đỉnh: cao a (hạt), tâm m, độ rộng trái sl và phải sr (cột). */
type Hump = readonly [a: number, m: number, sl: number, sr: number];
type Pt = readonly [number, number];
/** Xúc tu: gốc x, y; góc đầu (180 trái, 270 lên, 360 phải); bẻ thêm mỗi mắt; khoảng cách mắt. */
type Arm = readonly [x: number, y: number, a: number, k: number, d: number];
interface Q { L: Arm; Rr: Arm; humps: Hump[]; gem: Pt; turn: number; bright: boolean; split: number; nest: boolean; rough: number; out: (Pt | null)[]; add?: (c: number) => number; show?: boolean }
const bell = (h: Hump, c: number): number => { const s = c < h[1] ? h[2] : h[3]; return h[0] * Math.exp(-((c - h[1]) ** 2) / (2 * s * s)); };
const noise = (c: number, k: number): number => ((hash2(c + 99, k) % 100) / 100 - 0.5);
function draw(q: Q, t: number): Pose {
  const o: Pose = {};
  const beat = Math.floor(t / 15);
  for (const c of cols) {
    const n = lerp(noise(c, beat), noise(c, beat + 1), ease(t % 15, 0, 15)) * q.rough;
    let h = q.humps.reduce((v, u) => Math.max(v, bell(u, c)) + Math.min(v, bell(u, c)) * 0.25, 0);
    h = h < 0.35 ? 0 : clamp(h + n + (q.add?.(c) ?? 0), 0, ROWS + 0.4);
    const full = Math.floor(h);
    const near = q.humps.reduce((b, u) => (bell(u, c) > bell(b, c) ? u : b), q.humps[0] as Hump);
    const rel = clamp((c - near[1]) / (c < near[1] ? near[2] : near[3]), -2, 2);
    for (let r = 0; r < ROWS; r++) {
      const spark = hash2(c + 40, r + 7) % 100;
      const lit = 2.5 - (h - r) * 0.17 - (rel + 0.6) * 0.62 + (spark % 10) * 0.05;
      const v = spark > 96 ? 3 : clamp(Math.floor(lit), 0, 2);
      for (let k = 0; k < 4; k++) o[`h${c}_${r}${'abcd'[k]}`] = { show: r < full && k === v };
    }
    o[`p${c}`] = { y: -Math.max(S, round(h * S)), show: h > 0.35 };
  }
  const v = ((Math.floor(q.turn) % TURN) + TURN) % TURN;
  const [x, y] = q.gem;
  const vis = q.show !== false;
  for (let i = 0; i < TURN; i++) for (const b of [0, 1]) {
    o[`g${b}${i}`] = { x, y, show: vis && q.split < 0.5 && i === v && b === (q.bright ? 1 : 0) };
    if (!b) { o[`l${i}`] = { x: x - q.split, y: y - q.split * 0.25, show: vis && q.split >= 0.5 && i === v }; o[`r${i}`] = { x: x + q.split, y: y + q.split * 0.25, show: vis && q.split >= 0.5 && i === v }; }
  }
  o['heart'] = { x, y, show: vis && q.split >= 4 };
  o['nest'] = { x, y, show: vis && q.nest };
  for (const [id, [ax, ay, a, k, d]] of [['L', q.L], ['R', q.Rr]] as const) {
    let [px, py] = [ax, ay];
    for (let i = 0; i < LINKS; i++) {
      o[`${id}${i}`] = { x: px, y: Math.min(-4, py), show: vis };
      const w = ((a + k * i + Math.sin(t * 0.105 - i * 0.55) * 5) * Math.PI) / 180;
      px += Math.cos(w) * d * (1 - i * 0.035); py += Math.sin(w) * d * (1 - i * 0.035);
    }
  }
  q.out.forEach((p, i) => { o[`o${i}`] = p ? { x: p[0] - 2, y: Math.min(0, p[1]) - 5, show: true } : { show: false }; });
  return o;
}
const mixH = (a: readonly Hump[], b: readonly Hump[], k: number): Hump[] => a.map((h, i) => h.map((v, j) => lerp(v, (b[i] as Hump)[j] as number, k)) as unknown as Hump);
const mixA = (a: Arm, b: Arm, k: number): Arm => a.map((v, i) => lerp(v, b[i] as number, k)) as unknown as Arm;
const mix = (a: Q, b: Q, k: number): Q => ({ ...(k < 0.5 ? a : b), L: mixA(a.L, b.L, k), Rr: mixA(a.Rr, b.Rr, k), humps: mixH(a.humps, b.humps, k), gem: [lerp(a.gem[0], b.gem[0], k), lerp(a.gem[1], b.gem[1], k)], turn: lerp(a.turn, b.turn, k), split: lerp(a.split, b.split, k), rough: lerp(a.rough, b.rough, k) });
const NONE = Array(8).fill(null) as null[];
/** Hạt rơi từ trên xuống mặt gò, lặp vòng. */
const rain = (t: number, T: number, n: number, top: number, land: (x: number) => number): (Pt | null)[] => NONE.map((_, i) => { if (i >= n) return null; const k = (t / T + i / n) % 1; const x = ((i * 37) % 53) - 26; const to = land(x); const y = lerp(-top, to, k * k); return k > 0.96 ? null : [x, y]; });
/** Hạt văng theo cung. */
const spray = (k: number, x: number, y: number, n: number, dir: number, far = 26): (Pt | null)[] => NONE.map((_, i) => { if (i >= n || k <= 0 || k >= 1) return null; const vx = dir * (0.5 + (i % 4) * 0.28) * far * (dir ? 1 : 0) + (dir ? 0 : (i - (n - 1) / 2) * 8); return [x + vx * k, Math.min(0, y - (22 + (i % 3) * 9) * 4 * k * (1 - k) + (0 - y) * k * k)]; });
const Z: Hump = [0, 0, 2, 2];

const ONE: Q = { L: [-22, -6, 172, 14, 7.6], Rr: [24, -6, 6, -13, 7.2], humps: [[11.8, 0, 3.3, 3.3], Z], gem: [1, -26], turn: 0, bright: false, split: 0, nest: true, rough: 0.7, out: NONE };
const TWO: Q = { L: [-46, -12, 285, -15, 7], Rr: [46, -12, -105, 15, 7], humps: [[11.2, -6.6, 1.7, 1.6], [11.2, 6.6, 1.6, 1.7]], gem: [0, -40], turn: 0, bright: false, split: 8, nest: false, rough: 0.7, out: NONE };
const landOn = (q: Q) => (x: number): number => -q.humps.reduce((v, u) => Math.max(v, bell(u, x / S)), 0) * S;

const idle = (base: Q, two: boolean): Clip => ({ ticks: 120, step: 6, loop: true, pose: (t) => {
  const p = (t / 120) * Math.PI * 2;
  const hum = base.humps.map(([a, m, l, r], i) => [a + (two ? (i ? 1.6 : -1.6) * Math.sin(p) : Math.sin(p * 2) * 0.5), m + (two ? 0 : Math.sin(p) * 0.5), l - Math.sin(p * 2) * 0.12, r + Math.sin(p * 2) * 0.12] as const);
  const q = { ...base, humps: hum, gem: [base.gem[0] + (two ? 0 : Math.sin(p)), base.gem[1] - Math.sin(p * 2) * 1.6] as Pt, turn: t < 60 ? 0 : t < 72 ? 1 : t < 84 ? 2 : t < 96 ? 3 : 0, split: two ? base.split + Math.sin(p * 2) * 2 : 0 };
  return draw({ ...q, out: rain(t, 120, 5, 84, landOn(q)) }, t);
} });
const run = (base: Q, two: boolean): Clip => ({ ticks: 48, step: 4, loop: true, pose: (t) => {
  const p = (t / 48) * Math.PI * 2;
  const hum = two ? base.humps.map(([a, m, l, r], i) => [a + (i ? 1 : -1) * 2 * Math.sin(p), m + 0.5, l + 0.5, r - 0.3] as const) : [[10.6 + Math.sin(p * 2) * 0.8, 1.2 + Math.sin(p) * 0.4, 4.1, 2.3] as const, Z];
  const q = { ...base, humps: hum, gem: [base.gem[0] + 4, base.gem[1] + 1 - Math.abs(Math.sin(p)) * 4] as Pt, turn: Math.floor(t / 12), rough: 1.4, add: (c: number) => Math.sin(p * 2 - c * 0.9) * (bell(hum[0] as Hump, c) > 1 ? 0.7 : 0) };
  return draw({ ...q, out: NONE.map((_, i) => (i < 4 ? [-26 - ((t * 0.9 + i * 13) % 30), -3 - ((i * 7) % 11) - Math.abs(Math.sin(p + i)) * 5] as Pt : null)) }, t);
} });
const tap = (from: Q, back: Q, over: Q, low: Q): Record<string, Clip> => ({
  // dồn hết về sau thành bức tường dốc đứng, khối đa diện leo lên đỉnh; giữ nguyên rồi mới đổ
  'attack.startup': { ticks: 40, phase: 'startup', step: 4, pose: (t) => { const q = mix(from, back, ease(t, 0, 18)); return draw({ ...q, turn: Math.floor(t / 6), gem: [q.gem[0] - (t > 20 ? Math.floor(t / 4) % 2 : 0), q.gem[1]], bright: false }, t); } },
  'attack.active': { ticks: 4, phase: 'active', step: 1, pose: (_t, i) => draw({ ...(i === 0 ? mix(back, over, 0.7) : over), out: NONE.map((_, n) => [58 + (n % 3) * 4 - Math.abs(n - 4) * 3, -50 + n * 5.5 - i * 2] as Pt) }, i), events: [{ t: 0, life: 4, kind: 'dust', c: 'light', x: 46, y: 0, n: 8, dir: 1 }] },
  'attack.recovery': { ticks: 38, phase: 'recovery', step: 4, pose: (t) => { const q = t < 22 ? mix(over, low, ease(t, 2, 12)) : mix(low, from, ease(t, 22, 38)); return draw({ ...q, bright: t < 30, split: from.split ? q.split : 0, nest: t > 32 && from.nest, out: t < 16 ? spray((t + 2) / 18, 40, -30, 6, 1, 12) : NONE }, t); } },
});
const LOW: Q = { ...ONE, L: [-24, -5, 180, 4, 5.5], Rr: [36, -5, 0, -8, 5], humps: [[4, 4, 6, 3.6], Z], gem: [26, -13], bright: true, nest: false, rough: 0.8, turn: 6 };
const A1 = tap(ONE, { ...ONE, L: [-40, -8, 185, 12, 5.4], Rr: [-4, -18, -52, -17, 7], humps: [[13.6, -5.5, 2.3, 1.7], Z], gem: [-20, -58], nest: false, turn: 4 }, { ...ONE, L: [-14, -6, 180, 3, 6.4], Rr: [26, -20, -24, 7, 4.6], humps: [[9.4, 7.6, 6, 2.1], Z], gem: [41, -30], bright: true, nest: false, turn: 5 }, LOW);
const LOW2: Q = { ...TWO, L: [-34, -6, 185, 8, 5.6], Rr: [44, -6, -4, -8, 5], humps: [[4.4, -4, 3, 3], [4.4, 6, 3, 3]], gem: [16, -26], split: 11 };
const A2 = tap(TWO, { ...TWO, L: [-46, -10, 200, 10, 5.4], Rr: [4, -20, -50, -17, 7], humps: [[13.6, -7, 1.8, 1.6], [8, -2, 1.6, 1.2]], gem: [-22, -56], split: 4 }, { ...TWO, L: [-24, -8, 185, 8, 6.4], Rr: [24, -20, -24, 7, 4.8], humps: [[7.5, 1.5, 2.6, 1.8], [10, 9, 2.4, 1.6]], gem: [36, -34], split: 11 }, LOW2);

const SPIKE: Q = { ...ONE, L: [-9, -4, 200, 38, 6], Rr: [10, -4, -20, -38, 6], humps: [[14, 0, 1.9, 1.9], Z], gem: [1, -32], rough: 0.2 };
const FLAT: Q = { ...ONE, L: [-30, -5, 180, 2, 5], Rr: [31, -5, 0, -2, 5], humps: [[2.6, 0, 7, 7], Z], gem: [1, -20], bright: true, nest: false, turn: 2 };
/** Lấy mẫu: cột chia nhóm ba, mỗi nhịp gõ một bộ chiều cao khác. */
const DRAWS = [[2, 5, 3, 1, 4, 6, 2, 3, 1], [4, 2, 6, 3, 1, 2, 5, 1, 3], [1, 4, 2, 6, 5, 3, 1, 4, 2], [3, 6, 1, 4, 8, 5, 2, 6, 1]];
const shared: Record<string, Clip> = {
  'mean.startup': { ticks: 46, phase: 'startup', step: 4, pose: (t) => { const q = mix(ONE, SPIKE, ease(t, 2, 30)); return draw({ ...q, turn: Math.floor(t / 5), gem: [q.gem[0] + (t > 30 ? Math.floor(t / 4) % 2 : 0), q.gem[1]], out: t < 32 ? NONE.map((_, i) => { const k = ((t + i * 5) % 32) / 32; const s = i % 2 ? 1 : -1; return [s * lerp(44, 6, k), -6 - i * 6 - k * 8] as Pt; }) : NONE }, t); } },
  'mean.active': { ticks: 12, phase: 'active', step: 3, pose: (t, i) => draw({ ...ONE, L: [-22, -12, 175, 4, 6.6], Rr: [-14, -24, 190, 2, 6.4], humps: [[9.5, 1.5, 5.4, 1.5], Z], gem: [9, -24], bright: true, turn: i, rough: 1.6, out: NONE.map((_, n) => (n < 6 ? [-34 - n * 5 - i * 3, -6 - ((n * 11) % 30)] as Pt : null)) }, t * 5) },
  'mean.recovery': { ticks: 48, phase: 'recovery', step: 4, pose: (t) => { const q = t < 28 ? mix({ ...ONE, humps: [[7, 1, 4, 3], Z], gem: [6, -24], bright: true, nest: false, turn: 4 }, FLAT, snap(t, 0, 12)) : mix(FLAT, ONE, ease(t, 28, 48)); return draw({ ...q, out: t < 18 ? spray((t + 2) / 20, 0, -16, 8, 0) : NONE }, t); } },
  cast: { ticks: 174, step: 7, pose: (t) => {
    const up = ease(t, 0, 14);
    const b = t < 66 ? Math.floor(t / 22) : 3;
    const tap3 = t < 66 ? 1 - ease(t % 22, 0, 12) : 0;
    const hit = t >= 102 && t < 114 ? 1 : t >= 165 ? 1 : 0;
    const base = mix(ONE, { ...ONE, L: [-42, -8, 268, 8, 6.6], Rr: [42, -8, -88, -8, 6.6], humps: [[2, 0, 9, 9], Z], gem: [0, -58], nest: false }, up);
    const val = (k: number, c: number): number => (Math.abs(c) > 10 ? 0 : (DRAWS[k] as number[])[Math.floor((c + 13) / 3)] ?? 0);
    const k = ease(t % 22, 0, 12);
    const now = (c: number): number => (t < 66 ? lerp(val(Math.max(0, b - 1), c), val(b, c), k) : val(3, c)) * up;
    return draw({ ...base, rough: t < 66 ? 0.6 : 0.1, add: (c) => now(c) * (hit ? 1.25 : t > 114 ? 0.6 : 0.9), gem: [0, base.gem[1] - tap3 * 5 + hit * 8], turn: t < 66 ? Math.floor(t / 6) : 2, bright: t >= 66, out: hit ? spray(((t - 101) % 63) / 13, 0, -34, 8, 0) : NONE }, t);
  } },
  stagger: { ticks: 60, step: 6, pose: (t) => { const q = mix(ONE, FLAT, snap(t, 0, 16)); return draw({ ...q, bright: true, nest: false, gem: [q.gem[0] + (t > 16 ? wave(t, 30) * 4 : 0), q.gem[1] + 4], turn: 2 + Math.floor(t / 12) % 2, out: t < 18 ? spray((t + 2) / 20, 0, -30, 8, 0) : NONE }, t); } },
};
// ───────── cùng các đòn ở pha 2: hai đỉnh, khối vỡ đôi ─────────
/** Hai đỉnh ép sát nhau thành hai ngọn kẹp lấy lõi. */
const SPIKE2: Q = { ...TWO, L: [-24, -5, 215, 30, 5.6], Rr: [24, -5, -35, -30, 5.6], humps: [[14, -3.6, 1.7, 0.9], [14, 3.6, 0.9, 1.7]], gem: [0, -46], split: 6, rough: 0.2 };
/** Lún hết: hai gờ thấp, hai nửa khối dạt xa, lõi hở nằm thấp. */
const FLAT2: Q = { ...TWO, L: [-42, -5, 180, 2, 5], Rr: [42, -5, 0, -2, 5], humps: [[3, -6, 3.4, 2.6], [3, 6, 2.6, 3.4]], gem: [0, -21], split: 14, turn: 2 };
/** Mẫu của pha 2 luôn có hai đỉnh, giữa trũng. */
const DRAWS2 = [[2, 5, 4, 1, 0, 1, 3, 6, 2], [4, 6, 2, 1, 0, 2, 5, 3, 1], [1, 4, 6, 2, 0, 1, 2, 5, 4], [3, 8, 5, 1, 0, 1, 5, 8, 3]];
const shared2: Record<string, Clip> = {
  'mean.startup': { ticks: 46, phase: 'startup', step: 4, pose: (t) => { const q = mix(TWO, SPIKE2, ease(t, 2, 30)); return draw({ ...q, turn: Math.floor(t / 5), gem: [q.gem[0] + (t > 30 ? Math.floor(t / 4) % 2 : 0), q.gem[1]], out: t < 32 ? NONE.map((_, i) => { const k = ((t + i * 5) % 32) / 32; const s = i % 2 ? 1 : -1; return [s * lerp(56, 14, k), -6 - i * 6 - k * 8] as Pt; }) : NONE }, t); } },
  'mean.active': { ticks: 12, phase: 'active', step: 3, pose: (t, i) => draw({ ...TWO, L: [-40, -12, 175, 4, 6.4], Rr: [-8, -26, 190, 2, 6.4], humps: [[8, -4.5, 4, 1.2], [10, 4.5, 3.2, 1.2]], gem: [6, -36], split: 11, turn: i, rough: 1.6, out: NONE.map((_, n) => (n < 6 ? [-46 - n * 5 - i * 3, -6 - ((n * 11) % 30)] as Pt : null)) }, t * 5) },
  'mean.recovery': { ticks: 48, phase: 'recovery', step: 4, pose: (t) => { const q = t < 28 ? mix({ ...TWO, humps: [[6, -5, 3, 2], [7, 5, 3, 2]], gem: [4, -30], split: 11, turn: 4 }, FLAT2, snap(t, 0, 12)) : mix(FLAT2, TWO, ease(t, 28, 48)); return draw({ ...q, out: t < 18 ? spray((t + 2) / 20, 0, -16, 8, 0) : NONE }, t); } },
  // cùng mốc với pha 1: gõ ba nhịp, trúng ở tick 102 và loạt lặp ở 165
  cast: { ticks: 174, step: 7, pose: (t) => {
    const up = ease(t, 0, 14);
    const b = t < 66 ? Math.floor(t / 22) : 3;
    const beat = t < 66 ? 1 - ease(t % 22, 0, 12) : 0;
    const hit = (t >= 102 && t < 114) || t >= 165 ? 1 : 0;
    const base = mix(TWO, { ...TWO, L: [-46, -8, 268, 8, 6.6], Rr: [46, -8, -88, -8, 6.6], humps: [[2, -5, 4, 3], [2, 5, 3, 4]], gem: [0, -58] }, up);
    const val = (k: number, c: number): number => (Math.abs(c) > 10 ? 0 : (DRAWS2[k] as number[])[Math.floor((c + 13) / 3)] ?? 0);
    const k = ease(t % 22, 0, 12);
    const now = (c: number): number => (t < 66 ? lerp(val(Math.max(0, b - 1), c), val(b, c), k) : val(3, c)) * up;
    return draw({ ...base, rough: t < 66 ? 0.6 : 0.1, add: (c) => now(c) * (hit ? 1.25 : t > 114 ? 0.6 : 0.9), gem: [0, base.gem[1] - beat * 5 + hit * 8], split: t < 66 ? 8 + beat * 4 : hit ? 14 : 7, turn: t < 66 ? Math.floor(t / 6) : 2, out: hit ? spray(((t - 101) % 63) / 13, 0, -34, 8, 0) : NONE }, t);
  } },
  // lúc hết bản trùng: hở dài, phải thấy ngay lõi
  stagger: { ticks: 60, step: 6, pose: (t) => { const q = mix(TWO, FLAT2, snap(t, 0, 16)); return draw({ ...q, gem: [q.gem[0] + (t > 16 ? wave(t, 30) * 4 : 0), q.gem[1]], turn: 2 + Math.floor(t / 12) % 2, out: t < 18 ? spray((t + 2) / 20, 0, -30, 8, 0) : NONE }, t); } },
};
const hurt = (from: Q): Clip => ({ ticks: 20, step: 4, pose: (t) => { const k = 1 - ease(t, 4, 20); return draw({ ...from, L: [from.L[0] - 6 * k, from.L[1], from.L[2] - 30 * k, from.L[3], from.L[4]], Rr: [from.Rr[0] - 8 * k, from.Rr[1], from.Rr[2] + 20 * k, from.Rr[3] + 12 * k, from.Rr[4]], humps: from.humps.map(([a, m, l, r]) => [a * (1 - 0.18 * k), m - 2 * k, l + k, r - 0.5 * k] as const), gem: [from.gem[0] - 9 * k, from.gem[1] - 3 * k], turn: k > 0.5 ? 1 : 0, rough: 0.7 + 2 * k, out: spray((t + 3) / 23, 8, -28, 7, -1) }, t); } });
/** Gục: phân phối dẹt dần tới khi mọi cột cao bằng nhau; khối đa diện nằm yên, tắt sáng. */
const fall = (from: Q): Clip => ({ ticks: 84, step: 6, pose: (t) => { const k = ease(t, 8, 52); const q = { ...from, L: mixA(from.L, [-30, -4, 180, 0, 5.4], k), Rr: mixA(from.Rr, [32, -4, 0, 0, 5.4], k), humps: from.humps.map((h, i) => [lerp(h[0], i ? 0.2 : 1.4, k), lerp(h[1], 0, k), lerp(h[2], 9, k), lerp(h[3], 9, k)] as const), gem: [from.gem[0] + 6 * k, lerp(from.gem[1], -14, k) - Math.abs(wave(t, 28)) * 6 * (t > 30 && t < 58 ? 1 : 0)] as Pt, turn: t < 56 ? Math.floor(t / 10) : 1, rough: lerp(1.6, 0.1, k), nest: false, split: from.split ? lerp(from.split, 13, k) : 0, bright: t < 50 }; return draw({ ...q, out: t < 26 ? spray((t + 2) / 28, 0, -36, 8, 0) : NONE }, t); } });

save('boss/boss.xs', 'Xác suất thống kê: gò hạt xếp theo phân phối ôm khối đa diện. Sinh từ tools/gfx/bosses/xs.ts.', PALETTE, parts, {
  idle: idle(ONE, false), run: run(ONE, false), hitstun: hurt(ONE), ko: fall(ONE), ...A1, ...shared,
  spawn: { ticks: 48, step: 4, pose: (t) => { const k = ease(t, 6, 44); return draw({ ...ONE, L: [-22 * k, -5, 172, 14 * k, 1 + 6.4 * k], Rr: [24 * k, -5, 6, -13 * k, 1 + 6 * k], humps: [[11.2 * k, 0, lerp(1, 3.1, k), lerp(1, 3.1, k)], Z], gem: [1, lerp(-70, -25, k)], turn: Math.floor(t / 6), nest: t > 40, rough: 1.2, out: rain(t, 24, 8, 90, () => -10) }, t); } },
});
save('boss/boss.xs.p2', 'Xác suất thống kê, pha 2: phân phối tách hai đỉnh, khối đa diện vỡ đôi, lõi hở. Sinh từ tools/gfx/bosses/xs.ts.', PALETTE, parts, {
  idle: idle(TWO, true), run: run(TWO, true), hitstun: hurt(TWO), ko: fall(TWO), ...A2, ...shared2,
});
// Bản trùng: gò nhỏ cùng dáng, khối đa diện khép và xỉn, hai đuôi ngắn cuộn sát. Mọi bản y hệt nhau, không lệch nhịp.
{
  const DULL = { ...PALETTE, dark: 'c.boss.xs.tone:1', mid: 'c.boss.xs:1', main: 'c.boss.xs.tone:0', light: 'c.boss.xs:0', core: 'c.boss.xs.tone:2' };
  save('prop/prop.xs.mau_trung', 'Bản trùng của Xác suất thống kê: trùm thu nhỏ, khối đa diện khép kín và xỉn màu. Sinh từ tools/gfx/bosses/xs.ts.', DULL, parts, {
    base: { ticks: 60, step: 10, loop: true, pose: (t) => draw({ ...ONE, L: [-13, -4, 180, 20, 2], Rr: [14, -4, 0, -20, 2], humps: [[5.4, 0, 1.9, 1.9], Z], gem: [1, -31 - (t >= 30 ? 1 : 0)], nest: false, rough: 0 }, 0) },
  });
}
