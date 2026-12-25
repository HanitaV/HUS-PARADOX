/**
 * Cách tính THỨ HAI cho mọi mẫu đề: đếm hết trường hợp, sai phân, diện tích đa giác, thử nghiệm.
 * Bot tự chơi giải đề bằng tệp này, chỉ từ `q.type` và `q.params` (thứ người chơi thấy trên bảng); test dùng để kiểm chéo nhot_math.ts.
 * Đừng gọi nhot_math.ts ở đây: hai cách phải độc lập thì kiểm chéo mới có nghĩa.
 */
function low(n: number, d: number): [number, number] {
  if (d < 0) { n = -n; d = -d; }
  let a = Math.abs(n);
  let b = d;
  while (b) { const r = a % b; a = b; b = r; }
  return [n / (a || 1) + 0, d / (a || 1)];
}
/** Số nguyên duy nhất thỏa điều kiện, tìm từ gần 0 ra xa. */
function hunt(ok: (k: number) => boolean): [number, number] {
  for (let i = 0; i <= 400; i++) for (const k of [i, -i]) if (ok(k)) return [k + 0, 1];
  throw new Error('sim: hunt found nothing');
}
/** Độ dốc bằng sai phân đối xứng: đúng tuyệt đối với đa thức bậc hai. */
const slope = (f: (x: number) => number, x: number): [number, number] => low(f(x + 1) - f(x - 1), 2);
/** Hình thang: đúng tuyệt đối với đường thẳng. */
const trapezoid = (f: (x: number) => number, a: number, b: number): [number, number] => low((b - a) * (f(a) + f(b)), 2);

const SOLVE: Record<string, (p: readonly number[]) => [number, number]> = {
  'gt.doc': ([a = 0, b = 0, c = 0]) => slope((x) => a * x * x + b * x, c),
  'gt.dien_tich': ([a = 0, b = 0, c = 0]) => trapezoid((x) => a * x + b, 0, c),
  'gt.tich_phan': ([a = 0, p = 0, q = 0]) => trapezoid((x) => 2 * a * x, p, q),
  'gt.gioi_han': ([a = 0, b = 0]) => {
    // Trung bình hai điểm kề hai bên lỗ
    const top = (x: number): number => x * x - (a + b) * x + a * b;
    return low(top(a + 1) - top(a - 1), 2);
  },
  'gt.cuc_tri': ([a = 0, h = 0, k = 0]) => {
    let best = 0;
    const f = (x: number): number => a * x * x - 2 * a * h * x + k;
    for (let x = -60; x <= 60; x++) if (f(x) < f(best)) best = x;
    return [best, 1];
  },
  'gt.day_chuyen': ([a = 0, b = 0, c = 0]) => slope((x) => (a * x + b) * (a * x + b), c),
  'ds.dinh_thuc': ([a = 0, b = 0, c = 0, d = 0]) => {
    // Diện tích có dấu của khung nghiêng (công thức dây giày)
    const v = [[0, 0], [a, c], [a + b, c + d], [b, d]] as const;
    let s = 0;
    v.forEach(([x, y], i) => { const n = v[(i + 1) % 4] as readonly [number, number]; s += x * n[1] - n[0] * y; });
    return low(s, 2);
  },
  'ds.nhan': ([a = 0, b = 0, , , x = 0, y = 0]) => {
    // Đi x bước theo cột một rồi y bước theo cột hai
    let at = 0;
    for (let i = 0; i < Math.abs(x); i++) at += x > 0 ? a : -a;
    for (let i = 0; i < Math.abs(y); i++) at += y > 0 ? b : -b;
    return [at + 0, 1];
  },
  'ds.vuong_goc': ([a = 0, b = 0, c = 0]) => hunt((k) => a * k + b * c === 0),
  'ds.suy_bien': ([a = 0, b = 0, c = 0]) => hunt((k) => a * k - b * c === 0),
  'ds.he': ([m = 0, s = 0, d = 0]) => hunt((x) => m * x + (x - d) === s),
  'ds.tri_rieng': ([a = 0, b = 0, c = 0, d = 0]) => hunt((k) => k !== a + b && (a - k) * (d - k) - b * c === 0),
  'xs.rut_hai': ([mode = 1, n = 0, r = 0]) => {
    if (mode === 1) return low(r, n);
    let hit = 0;
    let all = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i === j) continue;
      all++;
      const dark = Number(i < r) + Number(j < r);
      if (dark === (mode === 2 ? 2 : 1)) hit++;
    }
    return low(hit, all);
  },
  'xs.ky_vong': (p) => {
    const four: number[] = [];
    for (let i = 0; i < p.length; i += 2) for (let k = 0; k < (p[i + 1] as number); k++) four.push(p[i] as number);
    return low(four.reduce((a, b) => a + b, 0), four.length);
  },
  'xs.to_hop': ([mode = 1, n = 0, k = 0]) => {
    let c = 0;
    for (let m = 0; m < 1 << n; m++) {
      let bits = 0;
      for (let i = 0; i < n; i++) bits += (m >> i) & 1;
      if (bits === k && (mode === 1 || m & 1)) c++;
    }
    return [c, 1];
  },
  'xs.it_nhat': ([m = 2, k = 1]) => {
    let all = 1;
    for (let i = 0; i < k; i++) all *= m;
    let hit = 0;
    for (let c = 0; c < all; c++) { let v = c; let lit = false; for (let i = 0; i < k; i++) { if (v % m === 0) lit = true; v = Math.floor(v / m); } if (lit) hit++; }
    return low(hit, all);
  },
  'xs.dieu_kien': ([a = 0, , c = 0]) => {
    const round = [...Array<number>(a).fill(1), ...Array<number>(c).fill(0)];
    return low(round.reduce((s, v) => s + v, 0), round.length);
  },
  'xs.ghe_trong': ([tb = 0, ...xs]) => hunt((k) => xs.reduce((a, b) => a + b, k) === tb * (xs.length + 1)),
};

export function solve(q: { type: string; params: readonly number[] }): [number, number] {
  const f = SOLVE[q.type];
  if (!f) throw new Error(`sim: no solver for ${q.type}`);
  return f(q.params);
}
