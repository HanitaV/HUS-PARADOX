/**
 * TOÁN CAO CẤP (`boss.tcc`): một cái nút ba thùy thắt từ ba sợi dây khác hẳn nhau.
 * Sợi Giải tích là chuỗi vòng trơn, thuôn dần, đầu tự do vươn ra trước (hướng nhìn). Sợi Đại số là khối vuông nối cứng, làm chân sau.
 * Sợi Xác suất là hạt tròn rời, thùy trên cùng, đuôi hạt rơi lại phía sau. Giữa nút hổng một đốm kem: chỗ ba sợi bị ép gọi chung một tên.
 * Nửa sau trận (`.p2`): nút bung thành hình chuông, sợi trơn làm vòm, khối làm cột, hạt đổ thành đống. Gục: ba sợi rời nhau, nằm song song.
 */
import { E, ease, lerp, R, round, save, snap, wave, type Clip, type Pose, type RigPart } from './kit';

const PALETTE = {
  g0: 'c.boss.gt.tone:1', g1: 'c.boss.gt:0', g2: 'c.boss.gt.tone:2', d0: 'c.boss.ds.tone:1', d1: 'c.boss.ds:0', d2: 'c.boss.ds.tone:2',
  x0: 'c.boss.xs.tone:1', x1: 'c.boss.xs:0', x2: 'c.boss.xs.tone:2', core: 'c.boss.gt:2', white: 'paper',
};
type Pt = readonly [number, number];
type Shape = readonly [Pt[], Pt[], Pt[]];
const N = 17;
const TAU = Math.PI * 2;
/** Tâm nút và cỡ. */
const [CX, CY, K] = [-1, -24, 12];
const knot = (t: number): Pt => [CX + K * (Math.sin(t) + 2 * Math.sin(2 * t)), CY + K * (Math.cos(t) - 2 * Math.cos(2 * t))];
/** Sợi k bắt đầu ở góc nào trên nút ba thùy: trước-dưới, sau-dưới, trên. */
const FROM = [0, (TAU * 2) / 3, TAU / 3];
/** Số đốt cuối làm đầu tự do. */
const TAIL = 4;
const angle = (k: number, i: number): number => { const q = Math.min(i, N - 1 - TAIL) / (N - 1 - TAIL); return (FROM[k] as number) + (k === 0 ? 1 - q : q) * (TAU / 3); };

const parts: RigPart[] = [{ id: 'all', pivot: [0, 0], z: 0, shapes: [] }];
for (const k of [0, 1, 2]) for (let i = 0; i < N; i++) {
  const over = i > N - 1 - TAIL ? 1 : Math.sin(3 * angle(k, i));
  const z = 20 + round(over * 2) * 4 + k * 0.1;
  const end = Math.max(0, i - (N - 1 - TAIL)) / TAIL;
  const add = (id: string, dz: number, shapes: RigPart['shapes']): void => { parts.push({ id: `${id}${k}_${i}`, parent: `s${k}_${i}`, pivot: [0, 0], z: z + dz, shapes }); };
  parts.push({ id: `s${k}_${i}`, parent: 'all', pivot: [0, 0], z: 0, shapes: [] });
  if (k === 0) {
    const r = lerp(5.2, 2.2, end);
    add('a', 0, [E('g0', 0, 0, r + 0.8)]);
    add('b', 1, [E('g1', 0, -0.3, r - 0.7)]);
    add('c', 2, i % 3 === 1 && end === 0 ? [E('g0', 0, 0, 1.4, 3)] : [E('g2', -0.8, -r * 0.5, Math.max(1, r * 0.45), 0.9)]);
  } else if (k === 1) {
    const h = end > 0 ? 4 : 5;
    if (i % 2 === 0) {
      add('a', 0, [R('d0', -h - 1, -h - 1, 2 * h + 2, 2 * h + 2)]);
      add('b', 1, [R('d1', -h, -h, 2 * h, 2 * h)]);
      add('c', 2, [R('d2', -h, -h, 2 * h, 2), R('d2', -h, -h, 2, 2 * h), R('d0', h - 3, h - 3, 2, 2)]);
    } else add('a', -0.5, [R('d0', -3, -3, 6, 6)]);
  } else if (i % 2 === 0) {
    const r = end > 0 ? 3 : 4.6;
    add('a', 0, [E('x0', 0, 0, r + 0.9)]);
    add('b', 1, [E('x1', 0, 0, r)]);
    add('c', 2, [E('x2', -1, -1.2, r * 0.45)]);
  } else add('a', -0.5, [E('x0', 0, 0, 2)]);
}
parts.push({ id: 'core', parent: 'all', pivot: [0, 0], z: 40, shapes: [E('g0', 0, 0, 5), E('core', 0, 0, 3.6), R('white', -2, -2, 2, 2)] });
parts.push({ id: 'coreF', parent: 'all', pivot: [0, 0], z: 41, hidden: true, shapes: [E('g0', 0, 0, 7.4), E('core', 0, 0, 6), E('white', -1, -1, 2.6)] });

/** Rải đều N đốt theo độ dài trên đường gấp khúc. */
function along(p: readonly Pt[]): Pt[] {
  const len = [0];
  for (let i = 1; i < p.length; i++) len.push((len[i - 1] as number) + Math.hypot((p[i] as Pt)[0] - (p[i - 1] as Pt)[0], (p[i] as Pt)[1] - (p[i - 1] as Pt)[1]));
  const all = len[len.length - 1] as number;
  return Array.from({ length: N }, (_, i) => {
    const want = (all * i) / (N - 1);
    let j = 1;
    while (j < p.length - 1 && (len[j] as number) < want) j++;
    const [a, b, l0, l1] = [p[j - 1] as Pt, p[j] as Pt, len[j - 1] as number, len[j] as number];
    const q = l1 > l0 ? (want - l0) / (l1 - l0) : 0;
    return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
  });
}
const curve = (n: number, f: (k: number) => Pt): Pt[] => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
const TAILS: readonly Pt[][] = [[[6, -41], [13, -46], [21, -49], [29, -49]], [[-36, -8], [-40, -7], [-44, -7], [-47, -7]], [[-22, -53], [-29, -49], [-34, -42], [-37, -34]]];
const KNOT: Shape = [0, 1, 2].map((k) => Array.from({ length: N }, (_, i) => (i > N - 1 - TAIL ? (TAILS[k] as Pt[])[i - (N - TAIL)] as Pt : knot(angle(k, i))))) as unknown as Shape;
const bell = (x: number, h: number, w: number): number => -h * Math.exp(-(x * x) / (2 * w * w));
/** Nút bung thành chuông. */
const BELL: Shape = [
  along(curve(40, (k) => { const x = lerp(-46, 44, k); return [x, bell(x, 54, 16) - 6]; })),
  along([[-14, -6], [-14, -30], [-2, -30], [-2, -6], [10, -6], [10, -30]]),
  along([[-40, -20], [-32, -26], [-24, -22], [-30, -14], [20, -20], [26, -14], [32, -20], [38, -26]]),
];
const FLAT: Shape = [along([[-44, -6], [44, -6]]), along([[-40, -18], [40, -18]]), along([[-36, -30], [36, -30]])];

const mix = (a: Shape, b: Shape, k: number): Shape => a.map((s, i) => s.map((p, j) => { const q = (b[i] as Pt[])[j] as Pt; return [lerp(p[0], q[0], k), lerp(p[1], q[1], k)] as Pt; })) as unknown as Shape;
const map = (a: Shape, f: (p: Pt, k: number, i: number) => Pt): Shape => a.map((s, k) => s.map((p, i) => f(p, k, i))) as unknown as Shape;
const shift = (a: Shape, x: number, y: number): Shape => map(a, (p) => [p[0] + x, p[1] + y]);
/** Co giãn quanh chân. */
const squash = (a: Shape, sx: number, sy: number): Shape => map(a, (p) => [p[0] * sx, p[1] * sy]);
const breathe = (a: Shape, t: number, T: number, amp: number): Shape => map(a, (p, k, i) => [p[0] + (i > N - 1 - TAIL ? wave(t, T, i * 0.1 + k * 0.3) * amp : 0), p[1] * (1 + wave(t, T) * 0.025) + (k === 2 || i > N - 1 - TAIL ? wave(t, T, k * 0.33 + i * 0.09) * amp : 0)]);

function draw(s: Shape, core: Pt, open = false, light = true): Pose {
  const o: Pose = {};
  s.forEach((q, k) => q.forEach(([x, y], i) => { o[`s${k}_${i}`] = { x: round(x), y: Math.min(k === 1 ? -6 : -5, round(y)) }; }));
  o['core'] = { x: round(core[0]), y: round(core[1]), show: light && !open };
  o['coreF'] = { x: round(core[0]), y: round(core[1]), show: light && open };
  return o;
}

/** Các thế ra đòn, chung cho hai nửa trận: chỉ khác thế gốc trước và sau. */
const REEL: Shape = map(KNOT, (p) => [p[0] * 0.8 - 12, p[1] * 1.08]);
const only = (base: Shape, k: 0 | 1 | 2, pts: readonly Pt[]): Shape => base.map((s, i) => (i === k ? along(pts) : s)) as unknown as Shape;
const back = map(KNOT, (p) => [p[0] * 0.8 - 8, p[1] * 0.92]);
// chạm: sợi trơn cuộn lại rồi phóng thẳng. chiếu: khối dựng cột rồi đổ thành dầm. gõ: chuỗi hạt quăng qua đầu.
const CHAM = { a: only(REEL, 0, curve(24, (k) => [-4 + Math.cos(k * 9) * (15 - k * 9), -34 + Math.sin(k * 9) * (15 - k * 9)])), b: only(back, 0, [[-16, -20], [8, -26], [66, -26]]) };
const CHIEU = { a: only(REEL, 1, [[-8, -6], [-8, -78]]), b: only(back, 1, [[-10, -13], [66, -13]]) };
const GO = { a: only(REEL, 2, curve(20, (k) => [-6 - Math.sin(k * 2.2) * 34, -44 - Math.cos(k * 2.4) * 26 + k * 6])), b: only(back, 2, curve(20, (k) => [-4 + Math.sin(k * 1.57) * 68, -62 + (1 - Math.cos(k * 1.57)) * 54])) };
const LEAN: Shape = map(KNOT, (p) => [p[0] * 0.86 - 10 - p[1] * 0.12, p[1] * 0.86]);
const DART: Shape = [along([[-44, -20], [0, -24], [58, -24]]), along([[-50, -10], [30, -13]]), along([[-52, -34], [24, -36]])];
const WIDE: Shape = map(KNOT, (p) => [p[0] * 1.45, p[1] * 0.7]);
const TALL: Shape = map(KNOT, (p) => [p[0] * 0.62, p[1] * 1.3]);
const SADDLE: Shape = [along(curve(24, (k) => { const u = k * 2 - 1; return [u * 46, -22 - u * u * 38]; })), along(curve(24, (k) => { const u = k * 2 - 1; return [u * 22, -28 + u * u * 20]; })), along([[-46, -46], [-34, -34], [-20, -42], [20, -42], [34, -34], [46, -46]])];
const AXES: Shape = [along([[-46, -12], [44, -58]]), along([[-14, -62], [12, -8]]), along(curve(30, (k) => [Math.cos(k * TAU) * 34 - 1, -35 - Math.sin(k * TAU) * 12 - Math.cos(k * TAU) * 17]))];
const LUMPS: Shape = [0, 1, 2].map((k) => along(curve(24, (q) => [[34, -36, 0][k] as number + Math.cos(q * TAU * 1.1) * 10, ([-16, -16, -48][k] as number) + Math.sin(q * TAU * 1.1) * 10]))) as unknown as Shape;
const STAIRS: Shape = [along(curve(30, (k) => [lerp(-44, 44, k), -14 - 46 * Math.sin(k * 2.6)])), along([[-30, -6], [-30, -30], [-14, -30], [-14, -48], [2, -48], [2, -6]]), along([[14, -8], [14, -46], [28, -40], [28, -8]])];
const COIL: Shape = map(KNOT, ([x, y]) => [CX + (x - CX) * 0.55, CY - 6 + (y - CY) * 0.55]);

function rig(key: string, note: string, base: Shape, core: Pt, second: boolean): void {
  const at = (s: Shape, c: Pt = core, open = false): Pose => draw(s, c, open);
  const cast = (hold: Shape, c: Pt, ticks = 60): Clip => ({ ticks, step: 5, loop: true, pose: (t) => at(breathe(hold, t, 60, 2), c) });
  const slot = (a: Shape, b: Shape, t: readonly [number, number, number], ca: Pt, cb: Pt): Record<string, Clip> => ({
    startup: { ticks: t[0], phase: 'startup', step: 4, pose: (k) => at(shift(mix(base, a, ease(k, 0, t[0] * 0.5)), k > t[0] * 0.6 ? -(Math.floor(k / 4) % 2) : 0, 0), ca) },
    active: { ticks: t[1], phase: 'active', step: 1, pose: (_k, i) => at(mix(a, b, i === 0 ? 0.7 : 1), cb), events: [{ t: 0, life: 4, kind: 'dust', c: 'core', x: 20, y: 0, n: 6, dir: 1 }] },
    recovery: { ticks: t[2], phase: 'recovery', step: 5, pose: (k) => at(mix(b, base, ease(k, t[2] * 0.35, t[2])), cb, t[2] > 20 && k < t[2] * 0.7) },
  });
  const tri = (name: string, c: Record<string, Clip>): Record<string, Clip> => Object.fromEntries(Object.entries(c).map(([p, v]) => [`${name}.${p}`, v]));
  const mid: Pt = [-10, -26];
  save(key, note, PALETTE, structuredClone(parts), {
    idle: { ticks: 80, step: 8, loop: true, pose: (t) => at(breathe(base, t, 80, 1.6)) },
    run: { ticks: 40, step: 4, loop: true, pose: (t) => at(map(breathe(base, t, 40, 2), (p, k) => [p[0] - p[1] * 0.08 + wave(t, 40, k / 3) * 2, p[1] - Math.max(0, wave(t, 40, k / 3)) * 4])) },
    hitstun: { ticks: 12, step: 4, pose: (t) => at(map(base, (p, k) => [p[0] - 5 + p[1] * 0.1 + (k - 1) * 3 * (1 - t / 12), p[1] * 0.93])) },
    stagger: { ticks: 40, step: 5, loop: true, pose: (t) => at(map(squash(base, 1.12, 0.78), (p) => [p[0] + wave(t, 40) * 2, p[1]]), [core[0], core[1] * 0.78], true) },
    open: { ticks: 60, step: 6, loop: true, pose: (t) => at(map(breathe(squash(base, 1.2, 0.74), t, 60, 2), (p, k) => [p[0] + (k === 0 ? 7 : k === 1 ? -7 : 0), p[1]]), [core[0], core[1] * 0.74], true) },
    phase: { ticks: 60, step: 5, loop: true, pose: (t) => at(map(mix(base, second ? BELL : COIL, 0.5 + wave(t, 60) * 0.5), (p, k) => [p[0] + (Math.floor(t / 5) % 2 ? 1 : -1) * (k - 1), p[1]]), core, true) },
    ko: { ticks: 60, step: 5, pose: (t) => draw(map(mix(base, FLAT, snap(t, 0, 44)), (p, k) => [p[0], p[1] - Math.max(0, Math.sin((t / 44) * Math.PI)) * (k * 4)]), core, true, t < 20) },
    spawn: { ticks: 40, step: 5, pose: (t) => draw(mix(FLAT, base, ease(t, 0, 38)), core, false, t > 24) },
    ...tri('attack', slot(CHAM.a, CHAM.b, [42, 4, 30], mid, [-12, -24])), ...tri('cham3', slot(CHAM.a, CHAM.b, [42, 4, 10], mid, [-12, -24])),
    ...tri('chieu', slot(CHIEU.a, CHIEU.b, [44, 5, 40], mid, [-12, -30])), ...tri('chieu3', slot(CHIEU.a, CHIEU.b, [44, 5, 10], mid, [-12, -30])),
    ...tri('go', slot(GO.a, GO.b, [40, 4, 38], mid, [-10, -24])), ...tri('go3', slot(GO.a, GO.b, [40, 4, 34], mid, [-10, -24])),
    ...tri('lao', slot(LEAN, DART, [50, 20, 36], [-10, -20], [30, -24])),
    'cast.o_gian': { ticks: 64, step: 4, loop: true, pose: (t) => at(mix(TALL, WIDE, 0.5 - Math.cos((t / 64) * TAU) * 0.5), [CX, CY]) },
    'cast.yen_ngua': cast(SADDLE, [0, -23]),
    'cast.truc_chinh': cast(AXES, [-1, -35]),
    'cast.nhay_o': { ticks: 48, step: 4, loop: true, pose: (t) => at(map(LUMPS, (p, k) => [p[0], p[1] - Math.max(0, wave(t, 48, k / 3)) * 10]), [0, -24]) },
    'cast.nua_dien_tich': cast(BELL, [0, -40]),
    'cast.chia_min': cast(STAIRS, [22, -58]),
    'cast.hoi_tu': { ticks: 60, step: 4, loop: true, pose: (t) => at(map(COIL, ([x, y]) => { const a = Math.floor(t / 4) * (TAU / 45); const [dx, dy] = [x - CX, y - CY + 6]; return [CX + dx * Math.cos(a) - dy * Math.sin(a), CY - 6 + dx * Math.sin(a) + dy * Math.cos(a)]; }), [CX, CY - 6], true) },
  });
}
rig('boss/boss.tcc', 'Toán Cao Cấp, nửa đầu: nút ba thùy từ ba sợi (vòng trơn, khối vuông, hạt tròn), đốm kem hổng ở giữa.', KNOT, [CX, CY], false);
rig('boss/boss.tcc.p2', 'Toán Cao Cấp, nửa sau: nút bung thành hình chuông, sợi trơn làm vòm, khối làm cột, hạt đổ hai bên.', BELL, [0, -44], true);

// ───────── vật trong phòng ─────────
save('prop/prop.tcc.diem', 'Vết chân thành điểm dữ liệu: hạt nhỏ viền tối.', { a: 'c.boss.xs.tone:1', b: 'c.boss.xs.tone:2' }, [{ id: 'p', pivot: [0, 0], z: 0, shapes: [R('a', -2, -4, 4, 4), R('b', -1, -3, 2, 2)] }], { base: { ticks: 60, step: 60, loop: true, pose: () => ({}) } });
save('prop/prop.tcc.quan', 'Quân nhảy ổ: con xúc sắc trơn ba màu, không số.', { a: 'c.boss.xs.tone:1', b: 'c.boss.xs:0', c: 'c.boss.xs.tone:2', d: 'c.boss.ds:0', g: 'c.boss.gt:0' }, [
  { id: 'p', pivot: [0, 0], z: 0, shapes: [E('a', 0, -7, 7.4), E('b', 0, -7, 6), E('c', -1.5, -9, 2.4), R('d', 1, -6, 3, 3), R('g', -3, -4, 3, 2)] }], { base: { ticks: 40, step: 10, loop: true, pose: (t) => ({ p: { y: t % 20 < 10 ? 0 : -1 } }) } });
save('prop/prop.tcc.o', 'Ổ cho quân đậu: khay thấp có hai gờ.', { a: 'c.boss.ds.tone:1', b: 'c.boss.ds:0', c: 'c.boss.ds.tone:2' }, [
  { id: 'p', pivot: [0, 0], z: 0, shapes: [R('a', -20, -6, 40, 6), R('b', -19, -4, 38, 3), R('c', -19, -4, 38, 1), R('b', -20, -7, 3, 6), R('b', 17, -7, 3, 6)] }], { base: { ticks: 60, step: 60, loop: true, pose: () => ({}) } });
