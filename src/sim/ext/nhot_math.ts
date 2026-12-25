/**
 * Bộ sinh đề của "Trang Riêng" (docs/design/tuyet_ky_nhot.md §3). Hàm thuần: cùng dòng ngẫu nhiên cho cùng đề.
 * Chỉ số nguyên và phân số tối giản; không so số thực. Miền tham số nằm ở content/combat/nhot.json.
 * Cách tính thứ hai (bot và test dùng) ở nhot_solve.ts: đừng để hai tệp gọi nhau.
 */
export type Frac = [num: number, den: number];
/** [thấp, cao] hoặc [thấp, cao, bước]; số nguyên, tính cả hai đầu. */
export type Range = [number, number] | [number, number, number];
export type Ranges = Record<string, Range>;
/** Số thực trong [0, 1), lấy từ dòng riêng của Trang Riêng. */
export type Rand = () => number;
export interface Question {
  type: string;
  params: number[];
  tier: number;
  answer: Frac;
  /** Theo thứ tự trên sân, từ trái sang. */
  pieces: Frac[];
  right: number;
  /** Chỉ số mảnh sai đúng là lỗi điển hình (còn lại là số lệch vài đơn vị). */
  typical: number[];
}

const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export function frac(n: number, d = 1): Frac {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return [n / g + 0, d / g];
}
export const same = (a: Frac, b: Frac): boolean => a[0] === b[0] && a[1] === b[1];
export const less = (a: Frac, b: Frac): boolean => a[0] * b[1] < b[0] * a[1];

interface Kind {
  gen(p: Draw): number[] | null;
  solve(p: number[]): Frac;
  /** Kết quả của những lỗi hay gặp; trùng nhau hay trùng đáp án thì bộ sinh tự bỏ. */
  wrong(p: number[]): Frac[];
  /** Xác suất: mảnh nào cũng phải nằm trong (0, 1). */
  prob?: boolean;
  /** Số đếm: không có mảnh âm. */
  count?: boolean;
}
type Draw = (name: string) => number;
const whole = (...n: number[]): Frac[] => n.filter(Number.isInteger).map((x) => frac(x));

function binom(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}
function power(b: number, k: number): number { let r = 1; for (let i = 0; i < k; i++) r *= b; return r; }

export const KINDS: Record<string, Kind> = {
  // ───────── Giải tích ─────────
  'gt.doc': { // y = ax² + bx, độ dốc tại c
    gen: (r) => { const p = [r('a'), r('b'), r('c')]; return p[0] && p[2] ? p : null; },
    solve: ([a = 0, b = 0, c = 0]) => frac(2 * a * c + b),
    wrong: ([a = 0, b = 0, c = 0]) => whole(a * c + b, a * c * c + b * c, 2 * a * c - b, 2 * a + b),
  },
  'gt.dien_tich': { // ∫₀ᶜ (ax + b) dx
    gen: (r) => { const p = [r('a'), r('b'), r('c')] as [number, number, number]; return (p[0] * p[2] * p[2]) % 2 || p[0] * p[2] + 2 * p[1] === 0 ? null : p; },
    solve: ([a = 0, b = 0, c = 0]) => frac(a * c * c + 2 * b * c, 2),
    wrong: ([a = 0, b = 0, c = 0]) => whole(a * c * c + b * c, a * c + b, (a * c * c) / 2),
  },
  'gt.tich_phan': { // ∫ₚ^q 2ax dx
    gen: (r) => { const p = [r('a'), r('p'), r('q')] as [number, number, number]; return p[1] < p[2] && p[1] !== -p[2] ? p : null; },
    solve: ([a = 0, p = 0, q = 0]) => frac(a * (q * q - p * p)),
    wrong: ([a = 0, p = 0, q = 0]) => whole(a * (p * p + q * q), a * q * q, a * (q - p) * (q - p), 2 * a * (q - p), 2 * a * (q * q - p * p)),
  },
  'gt.gioi_han': { // lim x→a (x² − (a+b)x + ab)/(x − a)
    gen: (r) => { const a = r('a'); const b = r('anti') ? -a : r('b'); return a && a !== b && (b || a > 0) ? [a, b] : null; },
    solve: ([a = 0, b = 0]) => frac(a - b),
    wrong: ([a = 0, b = 0]) => whole(0, a + b, b - a, a, 2 * a),
  },
  'gt.cuc_tri': { // ax² − 2ahx + k thấp nhất tại đâu
    gen: (r) => { const h = r('h'); return h ? [r('a'), h, r('k')] : null; },
    solve: ([, h = 0]) => frac(h),
    wrong: ([a = 0, h = 0, k = 0]) => whole(2 * h, -h, 0, 2 * a * h, a * h, ...(k ? [k] : [])),
  },
  'gt.day_chuyen': { // (ax + b)², độ dốc tại c
    gen: (r) => { const p = [r('a'), r('b'), r('c')] as [number, number, number]; return p[1] && p[0] * p[2] + p[1] ? p : null; },
    solve: ([a = 0, b = 0, c = 0]) => frac(2 * a * (a * c + b)),
    wrong: ([a = 0, b = 0, c = 0]) => { const u = a * c + b; return whole(2 * u, a * u, u * u, 2 * a * c + b); },
  },
  // ───────── Đại số tuyến tính ─────────
  'ds.dinh_thuc': {
    gen: (r) => { const p = [r('a'), r('b'), r('c'), r('d')] as [number, number, number, number]; return p[0] * p[3] === p[1] * p[2] ? null : p; },
    solve: ([a = 0, b = 0, c = 0, d = 0]) => frac(a * d - b * c),
    wrong: ([a = 0, b = 0, c = 0, d = 0]) => whole(a * d + b * c, b * c - a * d, a * d, a + d),
  },
  'ds.nhan': { // tọa độ thứ nhất của [a b; c d]·(x, y)
    gen: (r) => { const p = [r('a'), r('b'), r('c'), r('d'), r('x'), r('y')]; return p[4] && p[5] && (p[0] || p[1]) ? p : null; },
    solve: ([a = 0, b = 0, , , x = 0, y = 0]) => frac(a * x + b * y),
    wrong: ([a = 0, b = 0, c = 0, d = 0, x = 0, y = 0]) => whole(a * x + c * y, c * x + d * y, a * x - b * y),
  },
  'ds.vuong_goc': { // (a, b) ⟂ (k, c). chia = 1: |a| > 1, phải chia thật
    gen: (r) => { const [a, b, c] = [r('a'), r('b'), r('c')]; return a && b && c && (b * c) % a === 0 && (!r('chia') || Math.abs(a) > 1) ? [a, b, c] : null; },
    solve: ([a = 1, b = 0, c = 0]) => frac(-b * c, a),
    wrong: ([a = 1, b = 1, c = 0]) => whole((b * c) / a, -b * c, -c, (-a * c) / b),
  },
  'ds.suy_bien': { // det [a b; c k] = 0. chia: như trên
    gen: (r) => { const [a, b, c] = [r('a'), r('b'), r('c')]; return a && b && c && (b * c) % a === 0 && (!r('chia') || Math.abs(a) > 1) ? [a, b, c] : null; },
    solve: ([a = 1, b = 0, c = 0]) => frac(b * c, a),
    wrong: ([a = 1, b = 0, c = 0]) => whole((-b * c) / a, b * c, b + c - a, c),
  },
  'ds.he': { // mx + y = s, x − y = d. Tham số [m, s, d]
    gen: (r) => { const [m, x, y] = [r('m'), r('x'), r('y')]; return x && x !== y ? [m, m * x + y, x - y] : null; },
    solve: ([m = 0, s = 0, d = 0]) => frac(s + d, m + 1),
    wrong: ([m = 0, s = 0, d = 0]) => { const x = (s + d) / (m + 1); return whole(x - d, s + d, -x, (s - d) / (m + 1)); },
  },
  'ds.tri_rieng': { // [a b; c d] có một trị riêng a + b = c + d
    gen: (r) => { const [a, b, c] = [r('a'), r('b'), r('c')]; return a === c ? null : [a, b, c, a + b - c]; },
    solve: ([a = 0, , c = 0]) => frac(a - c),
    wrong: ([a = 0, b = 0, c = 0, d = 0]) => whole(a + d, a + b, a * d - b * c, c - a),
  },
  // ───────── Xác suất thống kê ─────────
  'xs.rut_hai': { // [cách hỏi, n hạt, r sẫm]; cách hỏi = bậc: 1 rút một, 2 cả hai sẫm, 3 đúng một sẫm
    prob: true,
    gen: (r) => { const [mode, n, d] = [r('mode'), r('n'), r('r')]; return d < n && d >= (mode === 2 ? 2 : 1) ? [mode, n, d] : null; },
    solve: ([mode = 1, n = 0, r = 0]) => (mode === 1 ? frac(r, n) : mode === 2 ? frac(r * (r - 1), n * (n - 1)) : frac(2 * r * (n - r), n * (n - 1))),
    wrong: ([mode = 1, n = 0, r = 0]) => (mode === 1 ? [frac(n - r, n), frac(r, n + r), frac(1, n)]
      : mode === 2 ? [frac(r * r, n * n), frac(r, n), frac(r - 1, n - 1), frac(1, r)]
      : [frac(r * (n - r), n * (n - 1)), frac(r, n), frac(r * (r - 1), n * (n - 1)), frac(2 * r * (n - r), n * n)]),
  },
  'xs.ky_vong': { // [x₁, w₁, x₂, w₂, …], w tính theo phần tư
    count: true,
    gen: (r) => {
      const mode = r('mode');
      const w = mode === 1 ? [2, 2] : mode === 2 ? (r('flip') ? [1, 3] : [3, 1]) : ([[1, 2, 1], [2, 1, 1], [1, 1, 2]][r('flip')] as number[]);
      const x = w.map(() => r('x'));
      if (new Set(x).size !== x.length || x.reduce((s, v, i) => s + v * (w[i] as number), 0) % 4) return null;
      return x.flatMap((v, i) => [v, w[i] as number]);
    },
    solve: (p) => { let s = 0; for (let i = 0; i < p.length; i += 2) s += (p[i] as number) * (p[i + 1] as number); return frac(s, 4); },
    wrong: (p) => {
      const xs = p.filter((_, i) => i % 2 === 0);
      const ws = p.filter((_, i) => i % 2 === 1);
      const sum = xs.reduce((a, b) => a + b, 0);
      const swapped = xs.reduce((a, x, i) => a + x * (ws[ws.length - 1 - i] as number), 0);
      return whole(sum / xs.length, swapped / 4, xs[ws.indexOf(Math.max(...ws))] as number, sum, ...xs);
    },
  },
  'xs.to_hop': { // [cách hỏi, n, k]; 2 = phải có hạt đánh dấu
    count: true,
    gen: (r) => { const [mode, n, k] = [r('mode'), r('n'), r('k')]; return k < n ? [mode, n, k] : null; },
    solve: ([mode = 1, n = 0, k = 0]) => frac(mode === 1 ? binom(n, k) : binom(n - 1, k - 1)),
    wrong: ([mode = 1, n = 0, k = 0]) => { let p = 1; for (let i = 0; i < k; i++) p *= n - i; return mode === 1 ? whole(p, n * k, n + k, n) : whole(binom(n, k), binom(n - 1, k), n, k); },
  },
  'xs.it_nhat': { // [m, k]: mỗi lượt sáng với xác suất 1/m, k lượt
    prob: true,
    gen: (r) => { const [m, k] = [r('m'), r('k')]; return power(m, k) <= 36 ? [m, k] : null; },
    solve: ([m = 2, k = 1]) => frac(power(m, k) - power(m - 1, k), power(m, k)),
    wrong: ([m = 2, k = 1]) => [frac(power(m - 1, k), power(m, k)), frac(k, m), frac(1, power(m, k)), frac(1, m)],
  },
  'xs.dieu_kien': { // [a b; c d]: hàng sẫm/nhạt, cột tròn/vuông. P(sẫm | tròn)
    prob: true,
    gen: (r) => { const [a, b, c, d] = [r('a'), r('b'), r('c'), r('d')]; return b === c ? null : [a, b, c, d]; },
    solve: ([a = 1, , c = 0]) => frac(a, a + c),
    wrong: ([a = 1, b = 0, c = 0, d = 0]) => [frac(a, a + b), frac(a, a + b + c + d), frac(c, a + c), frac(a + b, a + b + c + d)],
  },
  'xs.ghe_trong': { // [trung bình cả dãy, các số đã biết…]
    count: true,
    gen: (r) => {
      const xs = Array.from({ length: r('n') }, () => r('x'));
      const tb = r('tb');
      const miss = (xs.length + 1) * tb - xs.reduce((a, b) => a + b, 0);
      return miss >= 1 && miss <= 18 && miss !== tb ? [tb, ...xs] : null;
    },
    solve: ([tb = 0, ...xs]) => frac((xs.length + 1) * tb - xs.reduce((a, b) => a + b, 0)),
    wrong: ([tb = 0, ...xs]) => { const s = xs.reduce((a, b) => a + b, 0); return whole(tb, xs.length * tb - s, (xs.length + 1) * tb, s); },
  },
};

function draw(rand: Rand, [lo, hi, step = 1]: Range): number {
  return lo + step * Math.floor(rand() * (Math.floor((hi - lo) / step) + 1));
}
function shuffle<T>(rand: Rand, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j] as T, list[i] as T];
  }
  return list;
}

/** Sinh một đề. null: tham số rút ra không hợp lệ, gọi lại. */
export function makeQuestion(rand: Rand, type: string, tier: number, ranges: Ranges, wrongN: number): Question | null {
  const K = KINDS[type];
  if (!K) throw new Error(`sim: unknown question type ${type}`);
  const params = K.gen((name) => {
    const r = ranges[name];
    if (!r) throw new Error(`sim: ${type} tier ${tier}: missing range ${name}`);
    return draw(rand, r);
  });
  return params && dress(rand, type, params, tier, wrongN);
}

/** Chọn mảnh cho một bộ tham số. null: không đủ mảnh sai hợp lệ với thứ hạng vừa rút, gọi lại. */
export function dress(rand: Rand, type: string, params: number[], tier: number, wrongN: number): Question | null {
  const K = KINDS[type] as Kind;
  const answer = K.solve(params);
  const ok = (f: Frac): boolean => !same(f, answer) && (!K.prob || (f[0] > 0 && f[0] < f[1])) && (!K.count || f[0] >= 0);
  const bad: Frac[] = [];
  for (const f of K.wrong(params)) if (ok(f) && !bad.some((g) => same(f, g))) bad.push(f);
  if (!bad.length) return null;
  shuffle(rand, bad);
  const low = bad.filter((f) => less(f, answer));
  const high = bad.filter((f) => !less(f, answer));

  // Thứ hạng của đáp án rút TRƯỚC, mảnh sai chọn sau cho khớp: không có mẹo "luôn lấy số nhỏ nhất"
  // Lỗi điển hình chỉ nằm một phía thì một đầu không dùng được: lấy đầu kia, đừng dồn vào giữa
  let rank = Math.floor(rand() * (wrongN + 1));
  if ((rank === 0 && !high.length) || (rank === wrongN && !low.length)) rank = wrongN - rank;
  const sign = Math.sign(answer[0]);
  const chosen: Frac[] = [];
  const typical: Frac[] = [];
  const side = (pool: Frac[], need: number, dir: 1 | -1): boolean => {
    let take = Math.min(need, pool.length);
    // Mọi mảnh sai nằm cùng một phía mà toàn trái dấu: chừa một chỗ cho số lệch nhỏ, cùng dấu với đáp án
    if (sign && need === wrongN && take === need && pool.slice(0, take).every((f) => Math.sign(f[0]) !== sign)) {
      const mate = pool.findIndex((f) => Math.sign(f[0]) === sign);
      if (mate >= 0) [pool[0], pool[mate]] = [pool[mate] as Frac, pool[0] as Frac]; else take--;
    }
    for (const f of pool.slice(0, take)) { chosen.push(f); typical.push(f); }
    let left = need - take;
    // Thiếu lỗi điển hình thì bù số lệch vài đơn vị; mẫu số giữ nguyên, hết chỗ mới chia nhỏ.
    // Đáp số nguyên thì không chia nhỏ: một phân số lẻ loi giữa các số nguyên là mảnh sai lộ mặt
    for (let den = answer[1], cut = 1; left > 0 && cut <= (den === 1 ? 1 : 4); cut++) {
      const m = den * cut;
      for (let i = 1; i <= (K.prob ? m : 12) && left > 0; i++) {
        const f = frac(answer[0] * cut + dir * i, m);
        if (!ok(f) || chosen.some((g) => same(f, g))) continue;
        chosen.push(f);
        left--;
      }
    }
    return left === 0;
  };
  if (!side(low, rank, -1) || !side(high, wrongN - rank, 1) || !typical.length) return null;
  if (chosen.some((f) => (f[1] === 1) !== (answer[1] === 1))) return null;
  // Có mảnh trái dấu thì phải có mảnh sai cùng dấu với đáp án: nhìn dấu không loại được hết
  if (sign && chosen.some((f) => Math.sign(f[0]) === -sign) && !chosen.some((f) => Math.sign(f[0]) === sign)) return null;
  const pieces = shuffle(rand, [answer, ...chosen]);
  return {
    type, params, tier, answer, pieces, right: pieces.indexOf(answer),
    typical: pieces.map((f, i) => (typical.includes(f) ? i : -1)).filter((i) => i >= 0),
  };
}

export interface TypeSpec { minTier: number; ranges: Record<string, Ranges> }
/** Khóa chống lặp: cùng mẫu, cùng tham số là cùng một đề. */
export const keyOf = (q: { type: string; params: number[] }): string => `${q.type}:${q.params.join(',')}`;


/** `tiers`: bậc được phép, vd [2, 3]. `bag`: các mẫu chưa ra ở vòng này (hàm tự nạp lại). `seen`: đề đã ra trong trận. */
export function nextQuestion(rand: Rand, specs: Record<string, TypeSpec>, types: readonly string[], tiers: readonly number[], wrongN: number, bag: string[], seen: string[]): Question {
  let last: Question | null = null;
  for (let turn = 0; turn < 40; turn++) {
    const tier = tiers[Math.floor(rand() * tiers.length)] as number;
    const fits = (t: string): boolean => (specs[t] as TypeSpec).minTier <= tier;
    if (!bag.some(fits)) bag.push(...shuffle(rand, types.filter((t) => fits(t) && !bag.includes(t))));
    const at = bag.findIndex(fits);
    const type = bag.splice(at, 1)[0] as string;
    const ranges = (specs[type] as TypeSpec).ranges[tier] as Ranges;
    for (let i = 0; i < 80; i++) {
      const q = makeQuestion(rand, type, tier, ranges, wrongN);
      if (!q) continue;
      last = q;
      if (seen.includes(keyOf(q))) continue;
      seen.push(keyOf(q));
      return q;
    }
  }
  // Đã ra hết đề khác nhau (trận rất dài): cho gặp lại
  if (!last) throw new Error('sim: no question could be generated');
  seen.length = 0;
  seen.push(keyOf(last));
  return last;
}
