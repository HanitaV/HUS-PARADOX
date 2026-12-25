/**
 * Hình của đề trên tường Trang Riêng (docs/design/tuyet_ky_nhot.md §3): từ mẫu và tham số ra danh sách nét, tọa độ canvas.
 * figureOf là hàm thuần, để test kiểm được trên toàn miền tham số: mọi nét trong `whole` nằm trọn trong khung.
 * `guide` là đường kéo dài vô hạn (thanh thẳng, đường cong) nên được cắt ở mép khung.
 */
export const FIG = { x: 240, y: 142, w: 92, h: 62 };
export type Pt = readonly [x: number, y: number];
/** one, two: hai đối tượng của đề. soft: phần tô. ink: đáp án và gốc. line: lưới nhạt. */
export type Hue = 'one' | 'two' | 'soft' | 'ink' | 'line';
export type Mark =
  | { k: 'seg'; a: Pt; b: Pt; c: Hue; dash?: boolean; w?: number; guide?: boolean }
  | { k: 'tip'; at: Pt; c: Hue }
  | { k: 'bar'; x: number; y: number; w: number; h: number; c: Hue }
  /** Hạt: tròn hoặc vuông, đặc hoặc rỗng, bán kính r; ring: khung đánh dấu bên ngoài. */
  | { k: 'bead'; at: Pt; r: number; c: Hue; square?: boolean; hollow?: boolean; ring?: boolean }
  /** Ô trống chờ hạt. */
  | { k: 'slot'; at: Pt; r: number; c: Hue };
export interface Figure { marks: Mark[]; /** Lưới vuông để đếm ô, chỉ khi ô đủ to. */ grid?: { x: number; y: number; u: number } }
export interface Asked { type: string; params: readonly number[] }

/** Lề trong khung: đầu mũi tên 6 px và nét 3 px không chạm mép. */
const PAD = 4;
const [W, H] = [FIG.w - PAD, FIG.h - PAD];
const most = (v: readonly number[]): number => Math.max(...v.map(Math.abs), 1e-6);
/** Số px cho một đơn vị: nguyên khi đủ chỗ (lưới đều), lẻ khi hình quá lớn. */
const fit = (px: number, reach: number): number => { const u = Math.min(16, px / reach); return u >= 3 ? Math.floor(u) : u; };

function ds(type: string, p: readonly number[], done: boolean): Figure {
  const [a = 0, b = 0, c = 0, d = 0, e = 0, f = 0] = p;
  const quad = type === 'ds.dinh_thuc' || type === 'ds.tri_rieng';
  if (type === 'ds.he') {
    // Hai thanh mx + y = s và x − y = d, đặt chỗ cắt ở giữa khung
    const at = (x: number, y: number): Pt => [FIG.x + x * 15, FIG.y - y * 15];
    const marks: Mark[] = [
      { k: 'seg', a: at(-9, 9 * a), b: at(9, -9 * a), c: 'one', dash: !done, w: 3, guide: true },
      { k: 'seg', a: at(-9, -9), b: at(9, 9), c: 'two', dash: !done, w: 3, guide: true },
    ];
    if (done) marks.push({ k: 'tip', at: at(0, 0), c: 'ink' });
    return { marks, grid: { x: FIG.x, y: FIG.y, u: 15 } };
  }
  // Mọi điểm sẽ vẽ, kể cả điểm chỉ hiện khi nộp đúng: tỉ lệ không đổi giữa chừng và không gì rơi ra ngoài
  const k = type === 'ds.suy_bien' ? (b * c) / (a || 1) : type === 'ds.vuong_goc' ? (-b * c) / (a || 1) : 0;
  const pts: Pt[] = quad ? [[0, 0], [a, c], [b, d], [a + b, c + d]]
    : type === 'ds.nhan' ? [[a, c], [b, d], [a * e, c * e], [a * e + b * f, c * e + d * f]]
      : type === 'ds.suy_bien' ? [[a, c], [b, k]] : [[a, b], [k, c]];
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  // Hình bình hành nằm giữa khung; các mẫu khác gốc ở tâm (đặt lệch gốc là lộ hướng của đáp án)
  const [mx, my] = quad ? [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2] : [0, 0];
  const [rx, ry] = [most(xs.map((x) => x - mx)), most(ys.map((y) => y - my))];
  let ux = Math.min(fit(W, rx), fit(H, ry));
  let uy = ux;
  // Hai mẫu này không cần góc thật: quá dẹt thì giãn riêng từng trục cho mũi tên còn thấy được
  if (ux < 3 && (type === 'ds.nhan' || type === 'ds.suy_bien')) { ux = fit(W, rx); uy = fit(H, ry); }
  const ox = Math.round(FIG.x - mx * ux);
  const oy = Math.round(FIG.y + my * uy);
  const at = (x: number, y: number): Pt => [ox + x * ux, oy - y * uy];
  const O = at(0, 0);
  const marks: Mark[] = [];
  const arrow = (x: number, y: number, hue: Hue): void => { marks.push({ k: 'seg', a: O, b: at(x, y), c: hue, w: 3 }, { k: 'tip', at: at(x, y), c: hue }); };
  if (quad) {
    if (done) { // khóa lại: phần khung phủ được tô kín
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(a), Math.abs(c)) * ux));
      for (let i = 0; i <= n; i++) marks.push({ k: 'seg', a: at((a * i) / n, (c * i) / n), b: at((a * i) / n + b, (c * i) / n + d), c: 'soft' });
    }
    marks.push({ k: 'seg', a: at(a, c), b: at(a + b, c + d), c: 'two', dash: !done }, { k: 'seg', a: at(b, d), b: at(a + b, c + d), c: 'one', dash: !done });
  } else if (type === 'ds.nhan') {
    const end: Pt = [a * e + b * f, c * e + d * f];
    marks.push({ k: 'seg', a: at(a, c), b: at(a * e, c * e), c: 'one', dash: true }, { k: 'seg', a: at(a * e, c * e), b: at(...end), c: 'two', dash: true });
    if (done) arrow(...end, 'ink');
  }
  if (type === 'ds.vuong_goc') {
    if (!done) marks.push({ k: 'seg', a: [FIG.x - FIG.w, O[1] - c * uy], b: [FIG.x + FIG.w, O[1] - c * uy], c: 'two', dash: true });
    arrow(a, b, 'one');
    if (done) arrow(k, c, 'two');
  } else if (type === 'ds.suy_bien') {
    if (!done) marks.push({ k: 'seg', a: [O[0] + b * ux, FIG.y - FIG.h], b: [O[0] + b * ux, FIG.y + FIG.h], c: 'two', dash: true });
    arrow(a, c, 'one');
    if (done) arrow(b, k, 'two');
  } else { arrow(a, c, 'one'); arrow(b, d, 'two'); }
  marks.push({ k: 'tip', at: O, c: 'ink' });
  return ux === uy && ux >= 5 ? { marks, grid: { x: ox, y: oy, u: ux } } : { marks };
}

/** Hệ trục cho một khoảng x và một khoảng y (mỗi trục một tỉ lệ), khoảng nào cũng chứa trọn trong khung. */
function plane(xs: readonly number[], ys: readonly number[]): { at: (x: number, y: number) => Pt; x0: number; x1: number; axes: Mark[] } {
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const [sx, sy] = [(2 * W) / (x1 - x0 || 1), (2 * H) / (y1 - y0 || 1)];
  const at = (x: number, y: number): Pt => [FIG.x - W + (x - x0) * sx, FIG.y + H - (y - y0) * sy];
  const axes: Mark[] = [];
  if (y0 <= 0 && y1 >= 0) axes.push({ k: 'seg', a: at(x0, 0), b: at(x1, 0), c: 'ink' });
  if (x0 <= 0 && x1 >= 0) axes.push({ k: 'seg', a: at(0, y0), b: at(0, y1), c: 'ink' });
  return { at, x0, x1, axes };
}
const STEPS = 46;
function curve(at: (x: number, y: number) => Pt, f: (x: number) => number, x0: number, x1: number, c: Hue, dash: boolean, guide = false): Mark[] {
  const out: Mark[] = [];
  for (let i = 0; i < STEPS; i++) {
    if (dash && i % 3 === 2) continue;
    const [a, b] = [x0 + ((x1 - x0) * i) / STEPS, x0 + ((x1 - x0) * (i + 1)) / STEPS];
    out.push({ k: 'seg', a: at(a, f(a)), b: at(b, f(b)), c, w: 3, ...(guide ? { guide } : {}) });
  }
  return out;
}

/** Giải tích: đường cong nét đứt, nộp đúng thì liền nét và phần trả lời hiện ra (thước tiếp tuyến, mực dưới đường, cái lỗ, cột đáy). */
function gt(type: string, p: readonly number[], done: boolean): Figure {
  const [a = 0, b = 0, c = 0] = p;
  if (type === 'gt.doc' || type === 'gt.day_chuyen') {
    const f = type === 'gt.doc' ? (x: number): number => a * x * x + b * x : (x: number): number => (a * x + b) * (a * x + b);
    const m = (f(c + 1) - f(c - 1)) / 2;
    const line = (x: number): number => f(c) + m * (x - c);
    const [l, r] = [c - 2, c + 2];
    const bend = type === 'gt.doc' ? -b / (2 * a) : -b / a;
    const P = plane([l, r], [f(l), f(r), f(c), line(l), line(r), ...(bend > l && bend < r ? [f(bend)] : [])]);
    const marks = [...P.axes, ...curve(P.at, f, l, r, 'one', !done)];
    // Chưa nộp: chỉ một vạch dọc ở x = c. Nộp đúng: thước tiếp tuyến khớp vào đường
    if (done) marks.push({ k: 'seg', a: P.at(l, line(l)), b: P.at(r, line(r)), c: 'two', w: 3 });
    else marks.push({ k: 'seg', a: [P.at(c, 0)[0], FIG.y - H], b: [P.at(c, 0)[0], FIG.y + H], c: 'two', dash: true });
    marks.push({ k: 'tip', at: P.at(c, f(c)), c: 'ink' });
    return { marks };
  }
  if (type === 'gt.dien_tich' || type === 'gt.tich_phan') {
    const area = type === 'gt.dien_tich';
    const f = area ? (x: number): number => a * x + b : (x: number): number => 2 * a * x;
    const [l, r] = area ? [0, c] : [b, c];
    const pad = (r - l) * 0.12;
    const P = plane([Math.min(l, 0) - pad, r + pad], [0, f(l), f(r), f(Math.min(l, 0) - pad), f(r + pad)]);
    const marks: Mark[] = [];
    // Chưa nộp: gạch thưa. Nộp đúng: mực đổ đầy phần dưới đường
    const n = done ? Math.round(P.at(r, 0)[0] - P.at(l, 0)[0]) : 12;
    for (let i = 0; i <= n; i++) { const x = l + ((r - l) * i) / n; marks.push({ k: 'seg', a: P.at(x, 0), b: P.at(x, f(x)), c: 'soft' }); }
    marks.push(...P.axes, ...curve(P.at, f, P.x0, P.x1, 'one', !done));
    for (const x of [l, r]) marks.push({ k: 'seg', a: P.at(x, 0), b: P.at(x, f(x)), c: 'two', w: 3 }, { k: 'tip', at: P.at(x, 0), c: 'ink' });
    return { marks };
  }
  if (type === 'gt.gioi_han') {
    // Rút gọn xong là đường thẳng x − b, thủng một lỗ ở x = a
    const f = (x: number): number => x - b;
    const P = plane([Math.min(0, a) - 1.5, Math.max(0, a) + 1.5], [0, f(Math.min(0, a) - 1.5), f(Math.max(0, a) + 1.5)]);
    const hole = P.at(a, f(a));
    const marks: Mark[] = [...P.axes, ...curve(P.at, f, P.x0, P.x1, 'one', !done)];
    if (done) marks.push({ k: 'seg', a: P.at(0, f(a)), b: hole, c: 'two', dash: true });
    else marks.push({ k: 'seg', a: [hole[0], FIG.y - H], b: [hole[0], FIG.y + H], c: 'two', dash: true });
    marks.push(done ? { k: 'bead', at: hole, r: 5, c: 'ink' } : { k: 'bead', at: hole, r: 5, c: 'ink', hollow: true });
    return { marks };
  }
  // gt.cuc_tri [a, h, k]: thung lũng y = a(x − h)² + (k − ah²). Trục dọc bỏ đi vì k làm nó chạy khỏi khung
  const f = (x: number): number => a * (x - b) * (x - b);
  const [l, r] = [Math.min(0, b) - 1.5, Math.max(0, b) + 1.5];
  const P = plane([l, r], [f(b) - f(l) * 0.18, f(l), f(r)]);
  const marks: Mark[] = [{ k: 'seg', a: [FIG.x - W, FIG.y + H], b: [FIG.x + W, FIG.y + H], c: 'ink' }, ...curve(P.at, f, l, r, 'one', !done)];
  // Vạch chia trên trục chỉ hiện khi đã nộp: đếm được từ đầu thì khỏi phải tính
  if (done) {
    for (let x = Math.ceil(l); x <= r; x++) { const t = P.at(x, 0)[0]; marks.push({ k: 'seg', a: [t, FIG.y + H - (x === 0 ? 8 : 4)], b: [t, FIG.y + H], c: 'ink' }); }
    const low = P.at(b, f(b));
    marks.push({ k: 'seg', a: low, b: [low[0], FIG.y + H], c: 'two', w: 3 }, { k: 'tip', at: [low[0], FIG.y + H], c: 'two' });
    marks.push({ k: 'tip', at: low, c: 'ink' });
  }
  return { marks };
}

const row = (n: number, i: number, gap: number, x = FIG.x): number => x + (i - (n - 1) / 2) * gap;

/** Xác suất: khay hạt. Tròn hay vuông, đặc hay rỗng là hình; số hạt đúng bằng số trong đề. Nộp đúng thì hạt rơi vào ô. */
function xs(type: string, p: readonly number[], done: boolean): Figure {
  const [a = 0, b = 0, c = 0, d = 0] = p;
  const marks: Mark[] = [];
  const tray = (y: number, half: number): void => { marks.push({ k: 'bar', x: FIG.x - half, y, w: half * 2, h: 3, c: 'ink' }, { k: 'bar', x: FIG.x - half, y: y - 8, w: 3, h: 8, c: 'ink' }, { k: 'bar', x: FIG.x + half - 3, y: y - 8, w: 3, h: 8, c: 'ink' }); };
  const pick = (n: number, fill: (i: number) => Partial<Extract<Mark, { k: 'bead' }>>): void => {
    for (let i = 0; i < n; i++) {
      const at: Pt = [row(n, i, 26), FIG.y + 34];
      marks.push({ k: 'slot', at, r: 10, c: 'ink' });
      if (done) marks.push({ k: 'bead', at, r: 7, c: 'one', ...fill(i) });
    }
  };
  if (type === 'xs.rut_hai') { // [cách hỏi, n, r]
    for (let i = 0; i < b; i++) marks.push({ k: 'bead', at: [row(b, i, 21), FIG.y - 24], r: 8, c: 'one', hollow: i >= c });
    tray(FIG.y - 12, 88);
    pick(a === 1 ? 1 : 2, (i) => ({ hollow: a === 3 && i === 1 }));
  } else if (type === 'xs.to_hop') { // [cách hỏi, n, k]; hạt đầu là hạt đánh dấu
    for (let i = 0; i < b; i++) marks.push({ k: 'bead', at: [row(b, i, 17), FIG.y - 24], r: 6, c: 'one', ring: a === 2 && i === 0 });
    tray(FIG.y - 12, 88);
    pick(c, (i) => ({ ring: a === 2 && i === 0 }));
  } else if (type === 'xs.it_nhat') { // [m, k]
    if (!done) {
      // Mỗi hàng một lượt: m khả năng, một ô sáng
      for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) marks.push({ k: 'bead', at: [row(a, i, 24), row(b, j, 23, FIG.y)], r: 7, c: 'one', hollow: i > 0 });
    } else {
      // Khay đủ mọi kết quả: phần rỗng là không lượt nào sáng
      const [kc, kr] = [Math.ceil(b / 2), Math.floor(b / 2)];
      const [nc, nr] = [a ** kc, a ** kr];
      const gap = Math.min(20, Math.floor((2 * W) / nc), Math.floor((2 * H) / nr));
      const lit = (v: number, k: number): boolean => { for (let i = 0; i < k; i++) { if (v % a === 0) return true; v = Math.floor(v / a); } return false; };
      for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) marks.push({ k: 'bead', at: [row(nc, i, gap), row(nr, j, gap, FIG.y)], r: Math.floor(gap / 2) - 2, c: 'one', hollow: !lit(i, kc) && !lit(j, kr) });
    }
  } else if (type === 'xs.dieu_kien') { // [a b; c d]: hàng sẫm/nhạt, cột tròn/vuông
    const block = (n: number, x: number, y: number, square: boolean, hollow: boolean): void => {
      for (let i = 0; i < n; i++) marks.push({ k: 'bead', at: [x + (i % 4) * 18 - 27, y + Math.floor(i / 4) * 18], r: 6, c: square ? 'two' : 'one', square, hollow });
    };
    block(a, FIG.x - 44, FIG.y - 40, false, false); block(b, FIG.x + 44, FIG.y - 40, true, false);
    block(c, FIG.x - 44, FIG.y + 18, false, true); block(d, FIG.x + 44, FIG.y + 18, true, true);
    marks.push({ k: 'seg', a: [FIG.x - W, FIG.y - 2], b: [FIG.x + W, FIG.y - 2], c: 'ink', dash: true });
    // Biết là tròn: cột vuông không còn liên quan
    if (done) for (const [s, t] of [[[-86, -54], [-2, -54]], [[-2, -54], [-2, 50]], [[-2, 50], [-86, 50]], [[-86, 50], [-86, -54]]] as const) marks.push({ k: 'seg', a: [FIG.x + s[0], FIG.y + s[1]], b: [FIG.x + t[0], FIG.y + t[1]], c: 'ink', w: 3 });
  } else { // hai mẫu trung bình: cột cao thấp
    const sit = type === 'xs.ghe_trong';
    const vals = sit ? p.slice(1) : p.filter((_, i) => i % 2 === 0);
    const mean = sit ? a : vals.reduce((s, x, i) => s + x * (p[2 * i + 1] as number), 0) / 4;
    if (sit) {
      const miss = (vals.length + 1) * a - vals.reduce((s, x) => s + x, 0);
      const u = (2 * H - 14) / Math.max(...vals, miss, a);
      const n = vals.length + 1;
      const floor = FIG.y + H - 8;
      [...vals, miss].forEach((v, i) => {
        const x = row(n, i, 38);
        marks.push({ k: 'bar', x: x - 16, y: floor, w: 32, h: 3, c: 'ink' }); // ghế
        if (i < vals.length || done) marks.push({ k: 'bar', x: x - 10, y: Math.round(floor - v * u), w: 20, h: floor - Math.round(floor - v * u), c: i < vals.length ? 'one' : 'two' });
        else for (const s of [-10, 9]) marks.push({ k: 'seg', a: [x + s, floor - 2], b: [x + s, floor - 26], c: 'two', dash: true });
      });
      marks.push({ k: 'seg', a: [FIG.x - W, floor - a * u], b: [FIG.x + W, floor - a * u], c: 'ink', dash: !done });
    } else {
      // Thanh ngang từ 0 tới 10, hạt chồng theo phần tư; điểm đỡ hiện ra khi nộp đúng
      const X = (v: number): number => FIG.x - 80 + v * 16;
      const y = FIG.y + 26;
      marks.push({ k: 'bar', x: FIG.x - W, y, w: 2 * W, h: 3, c: 'ink' });
      vals.forEach((v, i) => { for (let k = 0; k < (p[2 * i + 1] as number); k++) marks.push({ k: 'bead', at: [X(v), y - 9 - k * 17], r: 7, c: 'one' }); });
      if (done) for (let i = 0; i < 12; i++) marks.push({ k: 'bar', x: Math.round(X(mean)) - i, y: y + 4 + i, w: i * 2 + 1, h: 1, c: 'two' });
    }
  }
  return { marks };
}

/** null: mẫu chưa có hình, tường để trống. */
export function figureOf(q: Asked, done: boolean): Figure | null {
  const s = q.type.split('.')[0];
  return s === 'ds' ? ds(q.type, q.params, done) : s === 'gt' ? gt(q.type, q.params, done) : s === 'xs' ? xs(q.type, q.params, done) : null;
}

/** Hộp mà một nét chiếm trên canvas (test dùng). */
export function boxOf(m: Mark): [x0: number, y0: number, x1: number, y1: number] {
  switch (m.k) {
    case 'seg': { const h = (m.w ?? 2) / 2; return [Math.min(m.a[0], m.b[0]) - h, Math.min(m.a[1], m.b[1]) - h, Math.max(m.a[0], m.b[0]) + h, Math.max(m.a[1], m.b[1]) + h]; }
    case 'tip': return [m.at[0] - 3, m.at[1] - 3, m.at[0] + 3, m.at[1] + 3];
    case 'bar': return [m.x, m.y, m.x + m.w, m.y + m.h];
    default: { const r = m.r + (m.k === 'bead' && m.ring ? 3 : 0); return [m.at[0] - r, m.at[1] - r, m.at[0] + r, m.at[1] + r]; }
  }
}

/** Phần của CanvasRenderingContext2D mà hình cần: chỉ ô chữ nhật đặc. */
type Ctx = Pick<CanvasRenderingContext2D, 'fillStyle' | 'fillRect'>;
/** Nét thẳng bằng ô vuông, không khử răng cưa. dash: nét đứt (5 ô vẽ, 4 ô nghỉ). Phần ngoài khung bị cắt: chỉ đường kéo dài vô hạn mới chạm tới. */
function stroke(ctx: Ctx, [x0, y0]: Pt, [x1, y1]: Pt, color: string, dash = false, w = 2): void {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  ctx.fillStyle = color;
  for (let i = 0; i <= n; i++) {
    if (dash && i % 9 > 4) continue;
    const x = Math.round(x0 + ((x1 - x0) * i) / n);
    const y = Math.round(y0 + ((y1 - y0) * i) / n);
    if (Math.abs(x - FIG.x) <= FIG.w && Math.abs(y - FIG.y) <= FIG.h) ctx.fillRect(x - (w >> 1), y - (w >> 1), w, w);
  }
}
/** Nửa bề ngang của đĩa tròn bán kính r ở hàng dy. */
const span = (r: number, dy: number): number => Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
function disc(ctx: Ctx, x: number, y: number, r: number, color: string): void {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) { const s = span(r + 0.3, dy); ctx.fillRect(x - s, y + dy, s * 2 + 1, 1); }
}
export function drawFigure(ctx: Ctx, f: Figure, hue: Record<Hue, string>, wall: string): void {
  if (f.grid) { // lưới vuông nhạt để đếm ô
    const { x: ox, y: oy, u } = f.grid;
    ctx.fillStyle = hue.line;
    for (let x = ox - Math.floor((ox - FIG.x + FIG.w) / u) * u; x <= FIG.x + FIG.w; x += u) ctx.fillRect(x, FIG.y - FIG.h, 1, FIG.h * 2);
    for (let y = oy - Math.floor((oy - FIG.y + FIG.h) / u) * u; y <= FIG.y + FIG.h; y += u) ctx.fillRect(FIG.x - FIG.w, y, FIG.w * 2, 1);
  }
  for (const m of f.marks) {
    const c = hue[m.c];
    if (m.k === 'seg') { stroke(ctx, m.a, m.b, c, m.dash, m.w); continue; }
    if (m.k === 'bar') { ctx.fillStyle = c; ctx.fillRect(Math.round(m.x), Math.round(m.y), Math.round(m.w), Math.round(m.h)); continue; }
    const [x, y] = [Math.round(m.at[0]), Math.round(m.at[1])];
    if (m.k === 'tip') { ctx.fillStyle = c; ctx.fillRect(x - 3, y - 3, 6, 6); continue; }
    if (m.k === 'slot') { // ô trống: bốn góc
      ctx.fillStyle = c;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.fillRect(sx < 0 ? x - m.r : x + m.r - 5, sy < 0 ? y - m.r : y + m.r - 2, 5, 2); ctx.fillRect(sx < 0 ? x - m.r : x + m.r - 2, sy < 0 ? y - m.r : y + m.r - 5, 2, 5); }
      continue;
    }
    if (m.ring) for (const [rx, ry, rw, rh] of [[-m.r - 3, -m.r - 3, m.r * 2 + 6, 2], [-m.r - 3, m.r + 1, m.r * 2 + 6, 2], [-m.r - 3, -m.r - 3, 2, m.r * 2 + 6], [m.r + 1, -m.r - 3, 2, m.r * 2 + 6]] as const) { ctx.fillStyle = hue.ink; ctx.fillRect(x + rx, y + ry, rw, rh); }
    if (m.square) {
      ctx.fillStyle = c; ctx.fillRect(x - m.r, y - m.r, m.r * 2, m.r * 2);
      if (m.hollow) { ctx.fillStyle = wall; ctx.fillRect(x - m.r + 2, y - m.r + 2, m.r * 2 - 4, m.r * 2 - 4); }
    } else { disc(ctx, x, y, m.r, c); if (m.hollow) disc(ctx, x, y, m.r - 2, wall); }
  }
}
