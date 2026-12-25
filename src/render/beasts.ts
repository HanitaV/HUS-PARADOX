/**
 * Quái và trùm nhỏ của khu rộng (docs/design/bestiary.md). Tô theo hàng điểm ảnh nên không có mép mờ.
 * Mỗi con có một khe đen với con trỏ sáng; con trỏ chạy đầy khe là sắp ra đòn.
 */
import type { Pose } from './actors';
import type { Tone } from './palette';

type Ctx = CanvasRenderingContext2D;
const SLIT = '#0a0d15';
const GLOW = '#f6fbff';
const TAU = Math.PI * 2;

/** Bút vẽ theo tọa độ cỡ gốc, gốc ở chân, x về phía trước, y âm là lên. */
class Pen {
  /** kx, ky: co giãn; lean: nghiêng về trước theo độ cao; dy: nhấc cả thân. */
  constructor(private readonly c: Ctx, private readonly kx: number, private readonly ky: number, private readonly lean: number, private readonly dy = 0) {}
  private at(x: number, y: number): [number, number] { return [x * this.kx - y * this.lean, y * this.ky + this.dy]; }

  poly(color: string, ...p: number[]): void {
    const q: [number, number][] = [];
    for (let i = 0; i < p.length; i += 2) q.push(this.at(p[i] as number, p[i + 1] as number));
    this.c.fillStyle = color;
    const ys = q.map(([, y]) => y);
    for (let y = Math.floor(Math.min(...ys)); y < Math.ceil(Math.max(...ys)); y++) {
      const m = y + 0.5;
      const xs: number[] = [];
      q.forEach(([x0, y0], i) => {
        const [x1, y1] = q[(i + 1) % q.length] as [number, number];
        if (y0 <= m !== y1 <= m) xs.push(x0 + ((m - y0) / (y1 - y0)) * (x1 - x0));
      });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const a = Math.round(xs[i] as number);
        const b = Math.round(xs[i + 1] as number);
        if (b > a) this.c.fillRect(a, y, b - a, 1);
      }
    }
  }
  oval(color: string, x: number, y: number, rx: number, ry = rx): void {
    const p: number[] = [];
    for (let i = 0; i < 24; i++) p.push(x + Math.cos((i / 24) * TAU) * rx, y + Math.sin((i / 24) * TAU) * ry);
    this.poly(color, ...p);
  }
  box(color: string, x: number, y: number, w: number, h: number): void { this.poly(color, x, y, x + w, y, x + w, y + h, x, y + h); }

  private dots(p: readonly number[]): [number, number][] {
    const out: [number, number][] = [];
    for (let i = 0; i + 3 < p.length; i += 2) {
      const [x0, y0] = this.at(p[i] as number, p[i + 1] as number);
      const [x1, y1] = this.at(p[i + 2] as number, p[i + 3] as number);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = i ? 1 : 0; k <= n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
    }
    return out;
  }
  private stamp(color: string, list: readonly (readonly [number, number])[], t: number): void {
    this.c.fillStyle = color;
    for (const [x, y] of list) this.c.fillRect(Math.round(x - t / 2), Math.round(y - t / 2), t, t);
  }
  line(color: string, t: number, ...p: number[]): void { this.stamp(color, this.dots(p), t); }
  /** Khe đen dọc đường p. fill 0..1: phần đã sáng; null: khe tắt (đang hở). */
  slit(fill: number | null, t: number, ...p: number[]): void {
    const d = this.dots(p);
    this.stamp(SLIT, d, t);
    if (fill === null) return;
    const inner = Math.max(1, t - 2);
    this.stamp(GLOW, d.slice(0, Math.max(2, Math.round(d.length * fill))), fill > 0 ? inner : 1);
  }
}

/** Độ dài lấy đà ở mức thường; src/render/beasts.test.ts giữ khớp với content/combat/enemies_bestiary.json. */
export const BEAST_STARTUP: Readonly<Record<string, number>> = {
  'move.tiem_can.spring': 36, 'move.cuon_chieu.columns': 46, 'move.hoi_tu.converge': 64, 'move.gian_doan.blink': 32, 'move.gian_doan.bite': 34,
  'move.chuyen_vi.flip': 72, 'move.oc_vach.raise': 36, 'move.oc_vach.push': 40, 'move.nam_san.puff': 42, 'move.nam_san.share': 64, 'move.te_te.hop': 34,
  'move.ngoai_lai.quill': 54, 'move.sua_chuong.rain': 88, 'move.phan_bao.engulf': 36, 'move.day_chuyen.nip': 30, 'move.rua_tong.butt': 44, 'move.rua_tong.stomp': 50,
  'move.xich_ba.lash': 38, 'move.xich_ba.row': 54, 'move.xich_ba.column': 50,
};
const SWELL = 78;
/** Khe đầy sớm hơn lúc ra đòn: mức khó nhất rút lấy đà còn 0,8 mà vẫn phải kịp đầy. */
const FULL_AT = 0.7;
const FRAMES = 10;
const moveOf = (p: Pose): string => /^move:(.+):\w+$/.exec(p.state ?? '')?.[1] ?? '';

interface Act {
  /** Đà 0..1. */
  q: number;
  hit: boolean; go: boolean; open: boolean; rest: boolean;
  /** Dao động -1..1 theo bước chân (chạy) hoặc nhịp thở (đứng). */
  s: number; b: number; run: boolean;
  /** Tên đòn: 'spring', 'stomp'… */
  move: string; state: string; meter: number;
  /** Phần khe sáng. */
  f: number | null;
}

function actOf(p: Pose): Act {
  const move = moveOf(p);
  const swell = p.state === 'swell';
  const rest = p.state === 'rest';
  const q = p.phase === 'startup' ? Math.min(1, p.tick / ((BEAST_STARTUP[move] ?? 40) * FULL_AT)) : swell ? Math.min(1, p.tick / (SWELL * 0.9)) : 0;
  const go = p.phase === 'active';
  const open = p.phase === 'recovery' || rest;
  const run = p.phase === 'run';
  return {
    q, go, open, rest, run, hit: p.phase === 'hit' || p.phase === 'ko', move: move.split('.').pop() ?? '', state: p.state ?? '', meter: p.meter ?? 0,
    s: run ? Math.sin((p.tick / 24) * TAU) : 0, b: p.phase === 'idle' ? Math.sin((p.tick / 60) * TAU) : 0,
    f: go ? 1 : open || p.phase === 'hit' || p.phase === 'ko' ? null : q,
  };
}

type Draw = (n: Pen, t: Tone, a: Act) => void;
/** [rộng, cao] hộp gốc và cách vẽ. */
const BEASTS: Readonly<Record<string, readonly [number, number, Draw]>> = {
  // Sên: dẹt, dài, cổ ngóc với hai râu mắt, kéo vệt mực.
  'enemy.tiem_can': [24, 14, (n, [m, d, a], { q, go, open, state, s, b, f }) => {
    const shy = state === 'turn' || open;
    const hump = q * 6 + (s > 0 ? s * 2 : 0);
    const tail = go ? -19 : -16 + q * 6 - s * 2;
    const nose = go ? 19 : 14 - q * 5 + s;
    const neck = go ? -8 : open ? -8 : shy ? -6 : -11 - b * 0.6;
    n.box(d, tail - 5, -1, 5, 1);
    n.box(d, tail - 9, -1, 2, 1);
    n.poly(m, tail, 0, tail + 3, -3, -4, -6 - hump, 4, -6 - hump * 0.7, nose - 6, neck, nose - 1, neck, nose, neck + 4, nose - 2, 0);
    n.box(d, tail + 1, -1, nose - tail - 4, 1);
    if (!shy) for (const k of [-5, -1]) { n.line(m, 1, nose + k, neck, nose + k + 2, neck - 4); n.box(a, nose + k + 1, neck - 6, 2, 2); }
    n.slit(f, 3, tail + 4, -3, -3, -4 - hump * 0.8, 4, -4 - hump * 0.5, nose - 4, neck + 3);
  }],
  // Cuốn chiếu: chuỗi đốt tròn đều, khe cắt ngang từng đốt, sáng lần lượt.
  'enemy.cuon_chieu': [32, 14, (n, [m, d, a], { q, go, open, s, b, f }) => {
    const N = 6;
    const lift = (i: number): number => (go ? (i < 3 ? 5 : -1) : q * 9 * Math.sin((i / (N - 1)) * Math.PI) + (open ? -1 : Math.sin(i * 1.3 + b + s * 3) * 1.2));
    for (let i = 0; i < N; i++) {
      const x = -17 + i * 6.6;
      const y = -8 - lift(i);
      const step = i % 2 ? s * 2 : -s * 2;
      n.line(d, 1, x - 1, y + 3, x - 2 + step, -1);
      n.line(d, 1, x + 2, y + 3, x + 3 + step, -1);
    }
    for (let i = 0; i < N; i++) {
      const x = -17 + i * 6.6;
      const y = -8 - lift(i);
      n.oval(i % 2 ? a : m, x, y, 4.4, 5.4);
      n.slit(f === null ? null : f * N >= i + 1 ? 1 : i === Math.floor(f * N) ? 0 : null, 2, x, y - 3, x, y + 3);
      if (f !== null && f * N >= i + 1) n.box(GLOW, x - 1, y - 3, 2, 6);
    }
    const hy = -10 - lift(N - 1);
    n.line(d, 1, 19, hy, 24, hy - 5);
    n.line(d, 1, 19, hy + 1, 26, hy - 1);
  }],
  // Đom đóm: hạt tròn, hai cánh mảnh dựng chữ V, khuyên khe xoáy vào tâm.
  'enemy.hoi_tu': [14, 14, (n, [m, d, a], { q, go, open, s, b, f }) => {
    const flap = open ? -5 : s * 3 + b * 2;
    // hai cánh mảnh xuôi ra sau, đầu nhỏ có râu ở trước
    n.poly(a, 1, -12, -8, -23 - flap, -13, -22 - flap, -4, -11);
    n.poly(m, -3, -11, -15, -15 - flap * 0.6, -18, -12 - flap * 0.6, -5, -8);
    n.line(d, 1, 0, -12, -10, -21 - flap); n.line(d, 1, -4, -10, -15, -13 - flap * 0.6);
    n.line(d, 1, 8, -11, 12, -15); n.line(d, 1, 9, -10, 14, -12);
    n.oval(d, 7, -9, 3, 3);
    n.oval(m, 0, -7, go ? 9 : 7);
    n.oval(SLIT, 0, -7, 5);
    n.oval(m, 0, -7, 2.6);
    const turn = f === null ? 0 : Math.max(0.08, f);
    for (let i = 0; f !== null && i < Math.round(24 * turn); i++) {
      const r = 3.9 - (i / 24) * 0.6;
      n.box(GLOW, Math.cos((i / 24) * TAU) * r - 0.5, -7 + Math.sin((i / 24) * TAU) * r - 0.5, 1, 1);
    }
    if (q > 0.5 || go) n.oval(GLOW, 0, -7, go ? 5 : q * 3);
  }],
  // Kỳ nhông: hai nửa thân rời nhau, khoảng trống chính là khe.
  'enemy.gian_doan': [22, 16, (n, [m, d, a], { q, go, open, move, s, b, f }) => {
    const blink = move === 'blink';
    const gap = blink ? 3 + q * 4 + (go ? 6 : 0) : 3;
    const pull = blink ? 0 : go ? 6 : -q * 3;
    const jaw = blink ? 0 : go ? 1 : q * 5;
    // nửa sau: hông, chân, đuôi cuộn
    n.poly(m, -gap, -11, -gap, -3, -13, -3, -17, -7, -15, -11);
    n.line(m, 3, -15, -8, -21, -9, -23, -14, -20, -18, -17, -16 + b);
    n.line(d, 3, -11, -4, -13 - s * 2, -1);
    n.box(d, -13, -4, 13 - gap, 1);
    // nửa trước: vai, đầu dẹt, hàm
    const x = gap + pull;
    const dip = open ? 3 : 0;
    n.poly(m, x, -11, x + 6, -12 + dip, x + 8, -14 + dip - jaw * 0.5, x + 15, -13 + dip - jaw, x + 17, -10 + dip - jaw, x + 8, -7 + dip, x + 6, -3, x, -3);
    n.poly(a, x + 6, -7 + dip, x + 16, -8 + dip + jaw * 0.3, x + 14, -5 + dip + jaw * 0.3, x + 6, -4 + dip);
    n.box(d, x + 10, -13 + dip - jaw * 0.8, 2, 2);
    n.line(d, 3, x + 3, -4, x + 5 + s * 2, -1);
    n.slit(f, 5, 0, -5, 0, -11);
    for (const e of [-gap, gap]) n.box(d, e - (e > 0 ? 0 : 1), -10, 1, 6);
  }],
  // Cua: mai vuông, một càng dựng đứng, một càng nằm ngang, khe gập chữ L.
  'enemy.chuyen_vi': [30, 18, (n, [m, d, a], { q, go, open, s, b, f }) => {
    const up = open ? 14 : go ? 22 : 24 + q * 5 + b;
    const out = open ? 17 : go ? 27 : 20 + q * 2;
    for (const [x, k] of [[-8, 1], [-4, -1], [5, 1], [9, -1]] as const) { // chân gập gối, xòe hai bên
      const o = x < 0 ? -1 : 1;
      n.line(d, 2, x, -6, x + o * 5, -8 - s * k, x + o * 8 + s * k * 2, -1);
    }
    n.box(m, -9, -18, 19, 13);
    n.box(d, -9, -6, 19, 1);
    n.box(a, -9, -18, 19, 1);
    for (const x of [-3, 4]) { n.line(d, 1, x, -19, x, -22); n.box(a, x - 1, -24, 3, 2); }
    // càng đứng: cánh tay mảnh, kìm tròn há lên
    n.line(m, 5, -9, -9, -16, -9, -16, -up + 2);
    n.oval(m, -16, -up - 2, 6, 6);
    n.poly(SLIT, -17, -up - 1, -18, -up - 8, -14, -up - 8, -15, -up - 1);
    // càng ngang: kìm tròn há về phía trước
    n.line(m, 5, 9, -9, out, -9);
    n.oval(m, out + 3, -9, 6, 6);
    n.poly(SLIT, out + 2, -10, out + 9, -11, out + 9, -7, out + 2, -8);
    n.slit(f, 3, -16, -up + 2, -16, -9, out - 2, -9);
  }],
  // Ốc: vỏ dựng đứng như trang sách mở, khe thẳng đứng giữa vỏ, thân thấp phía trước.
  'enemy.oc_vach': [26, 22, (n, [m, d, a], { q, go, open, move, s, b, f }) => {
    const wide = move === 'raise' ? q * 3 + (go ? 4 : 0) : 0;
    const x = move === 'push' ? (go ? 5 : -q * 4) : s;
    const nose = 17 + (go ? 5 : 0) - (open ? 4 : 0);
    n.poly(d, -14, 0, -10, -4, 9, -4, 13, -9, nose - 1, -9, nose, -4, nose - 2, 0);
    if (!open) for (const k of [-4, -1]) n.line(d, 1, nose + k, -9, nose + k + 2, -13 - b);
    n.poly(m, x - 1, -3, x - 12 - wide, -5, x - 14 - wide, -26 - wide, x - 1, -22);
    n.poly(m, x + 1, -3, x + 10 + wide, -5, x + 12 + wide, -26 - wide, x + 1, -22);
    for (const k of [4, 8]) { n.line(d, 1, x - k, -5, x - k - 1, -22); n.line(d, 1, x + k, -5, x + k + 1, -22); }
    n.line(a, 1, x - 13 - wide, -25 - wide, x - 2, -22); n.line(a, 1, x + 11 + wide, -25 - wide, x + 1, -22);
    n.slit(f, 4, x, -5, x, -21);
  }],
  // Nấm: tán phẳng rất rộng trên chân ngắn, sợi buông, khe vòng dưới vành.
  'enemy.nam_san': [22, 26, (n, [m, d, a], { q, go, open, move, s, b, f }) => {
    const press = move === 'puff' ? (go ? -3 : q * 5) : open ? 4 : -b * 0.7;
    const w = 17 + (go ? 4 : 0) + (move === 'puff' ? q * 2 : 0);
    const y = -17 + press;
    n.line(d, 3, -3, -3, -5 - s * 2, -2); n.line(d, 3, 3, -3, 5 + s * 2, -2);
    n.poly(a, -4, y, 4, y, 5, -2, -5, -2);
    n.box(d, -5, -4, 10, 1);
    const reach = move === 'share' ? 5 + q * 8 : 5;
    for (const x of [-14, -9, 9, 14]) n.line(d, 1, x, y, x + (move === 'share' ? Math.sign(x) * q * 5 : 0), y + reach - (Math.abs(x) > 10 ? 2 : 0));
    n.poly(m, -w, y, -w + 1, y - 4, -10, y - 9, 0, y - 11, 10, y - 9, w - 1, y - 4, w, y);
    n.box(a, -6, y - 8, 5, 2); n.box(a, 5, y - 6, 4, 2);
    n.slit(f, 3, -w + 2, y - 1, w - 2, y - 1);
  }],
  // Tê tê: đi thì lưng vảy cong, mõm nhọn, đuôi dài; lấy đà thì cuộn tròn, số khe trên lưng = số cú nhảy còn lại.
  'enemy.te_te': [22, 20, (n, [m, d, a], { q, go, open, rest, meter, s, b, f }) => {
    const count = Math.round(meter * 3);
    if (rest) { // ngửa bụng, bốn chân chổng lên
      n.poly(m, -14, -6, -9, 0, 9, 0, 14, -6, 6, -4, -6, -4);
      n.oval(a, 0, -6, 9, 4);
      for (const x of [-7, -3, 3, 7]) n.line(d, 2, x, -9, x + (x < 0 ? -1 : 1), -14);
      n.line(m, 2, 12, -5, 18, -2); n.line(m, 3, -12, -5, -21, -1);
      n.slit(null, 2, -5, -6, 5, -6);
      return;
    }
    if (count > 0 || q > 0 || go || open) { // cuộn
      const y = go ? -12 : -11 + q * 2;
      n.line(m, 4, -6, y + 6, -14, y + 9, -20, y + 6);
      n.oval(m, 0, y, 11 + q, 11 - q);
      for (const [x, k] of [[-8, -4], [-8, 3], [8, -4], [8, 3], [0, 8]] as const) n.poly(d, x - 2, y + k, x + 2, y + k, x, y + k + 3);
      n.oval(a, 5, y + 6, 2.4, 2);
      const lots = Math.max(1, count);
      for (let i = 0; i < lots; i++) { const x = (i - (lots - 1) / 2) * 6; n.slit(i ? 0 : f, 4, x, y + 3, x, y - 6); }
      return;
    }
    for (const [x, k] of [[-7, 1], [-3, -1], [5, 1], [9, -1]] as const) n.line(d, 2, x, -4, x + s * k * 2, -1);
    n.line(m, 4, -10, -5, -17, -4, -24, -2 - b);
    n.poly(m, -14, -4, -13, -9, -10, -14, -5, -17, 1, -18, 6, -16, 10, -12, 13, -13, 17, -10, 24, -4, 23, -2, 13, -4);
    n.poly(a, 12, -13, 12, -17, 15, -13); n.poly(a, 14, -5, 23, -3, 13, -3);
    for (const [x, y] of [[-10, -8], [-4, -8], [2, -8], [8, -8], [-1, -12], [5, -12]] as const) n.poly(d, x - 2, y, x + 2, y, x, y + 3);
    n.box(d, 16, -9, 2, 2);
    n.slit(f, 3, -9, -12, -4, -15, 3, -15);
  }],
  // Diệc: cao và mảnh nhất, chân que, cổ chữ S, mỏ dài; khe chạy dọc cổ lên mỏ.
  'enemy.ngoai_lai': [16, 38, (n, [m, d, a], { q, go, open, s, b, f }) => {
    const hx = go ? 13 : open ? 9 : 5 - q * 7;
    const hy = go ? -27 : open ? -24 : -38 + q * 4 - b;
    n.line(d, 1, -2, -14, -2 - s * 4, -7, -3 - s * 5, -1); n.line(d, 1, 2, -14, 3 + s * 4, -7, 2 + s * 5, -1);
    n.box(d, -4 - s * 5, -1, 4, 1); n.box(d, 1 + s * 5, -1, 4, 1);
    n.poly(m, -14, -14, -9, -21, 1, -24, 7, -20, 5, -14, -3, -12);
    n.poly(d, -17, -11, -12, -18, -1, -19, -4, -14);
    n.line(m, 5, 4, -20, hx - 3, (hy - 22) / 2 - 2, hx, hy + 1);
    n.oval(m, hx + 1, hy, 4, 3);
    n.line(d, 1, hx - 2, hy - 2, hx - 9, hy - 3);
    n.poly(a, hx + 3, hy - 2, hx + 17, hy + (go || q > 0 ? 1 : 3), hx + 3, hy + 2);
    n.slit(f, 3, 4, -20, hx - 3, (hy - 22) / 2 - 2, hx, hy + 1, hx + 4, hy + 1);
  }],
  // Sứa: mũ vòm lơ lửng, năm tua, tua giữa dài nhất.
  'enemy.sua_chuong': [26, 22, (n, [m, d, a], { q, go, open, s, b, f }) => {
    const y = -13 + (open ? 3 : -q * 3) + b;
    const L = [6, 10, 15, 10, 6];
    L.forEach((l, i) => {
      const x = (i - 2) * 6;
      const len = l + (go ? 6 : open ? -3 : -q * 2);
      const w = s * 2 + b;
      n.line(i === 2 ? a : d, i === 2 ? 3 : 2, x, y, x + w * (i % 2 ? 1 : -1), y + len / 2, x, y + len);
      n.box(a, x - 1, y + len, 3, 2);
    });
    const w = 16 + (open ? 2 : -q * 2);
    n.poly(m, -w, y + 1, -w + 1, y - 6, -10, y - 12, -4, y - 15, 4, y - 15, 10, y - 12, w - 1, y - 6, w, y + 1);
    n.poly(a, -9, y - 9, -5, y - 12, -2, y - 12, -7, y - 7);
    n.slit(f, 3, -w + 2, y - 1, w - 2, y - 1);
  }],
  // Trùng: hai thùy bầu thắt eo; phồng thì hai thùy căng ra và tách.
  'enemy.phan_bao': [26, 20, (n, [m, d, a], { q, go, open, rest, state, s, b, f }) => {
    const swell = state === 'swell' ? q : 0;
    const bite = state === 'swell' ? 0 : q;
    const r = rest ? 6 : 8 + swell * 3;
    const gap = 7 + swell * 5;
    const y = rest ? -5 : -9 - swell * 2;
    const ry = rest ? 5 : r + b * 0.6;
    const front = go ? 7 : -bite * 2;
    const wide = rest ? 3 : 0;
    const fx = gap + front + s;
    // hai thùy lệch cỡ, bệt đáy, có chân giả: giọt mực sống chứ không phải cặp mắt
    n.oval(m, -gap - 1 - s, y + 1.5, r - 1 + wide, ry - 1.5 - s);
    n.oval(m, fx, y - (go ? 1 : bite * 3), r + 1.4 + wide + (go ? 2 : 0), ry + 1 + s);
    n.poly(m, -gap - r, -4, -gap - r - 4 - s * 2, 0, fx + r + 3 + s * 2, 0, fx + r, -4);
    n.box(d, -gap - r - 2, -1, gap * 2 + r * 2 + 3 + front, 1);
    n.poly(a, fx - 1, y - ry + 2, fx + 4, y - ry + 3, fx + 6, y - 2, fx + 4, y - 3);
    for (const [x, k] of [[-gap - 5, 2], [-gap - 1, -1], [-gap - 3, 5]] as const) n.box(d, x, y + k, 2, 2);
    if (go || bite > 0) n.poly(SLIT, fx + 1, y - 2 - bite, fx + 11, y - 7 - bite * 2, fx + 11, y + 4);
    else for (const [x, k] of [[fx + 1, 1], [fx + 5, 3], [fx - 2, 4]] as const) n.box(d, x, y + k, 2, 2);
    n.slit(open ? null : f, swell > 0 ? 5 : 3, 0, -2, 0, y - 3 - swell * 3);
  }],
  // Bọ: bụng tròn to, đầu bé, chân ngắn; khe là sợi ngòi cong trên lưng, thò ra sau.
  'enemy.day_chuyen': [16, 14, (n, [m, d, a], { q, go, open, hit, s, b, f }) => {
    const x = go ? 2 : -q * 2;
    for (const [k, w] of [[-6, 1], [-1, -1], [4, 1]] as const) n.line(d, 2, k, -4, k - 1 + s * w * 2, -1);
    n.oval(d, 9 + x * 2, -5 + (open ? 1 : 0), 4, 3.4);
    n.line(d, 1, 11 + x * 2, -8, 15 + x * 2, -12); n.line(a, 2, 12 + x * 2, -4, 15 + x * 2, -3 + q * 2);
    n.oval(m, -2 + x, -9, 8.4, 7.6);
    n.box(a, -5 + x, -5, 3, 2); n.box(a, 0 + x, -5, 3, 2);
    n.slit(hit ? 1 : f, 3, -12 + x, -16 - b, -8 + x, -13, -3 + x, -13, 2 + x, -10);
    n.box(hit || q > 0 ? GLOW : a, -14 + x, -18 - b, 3, 3);
  }],
  // Rùa: chồng tấm mai, mỗi lần dậm thêm một tấm; nặng quá thì lật ngửa.
  'mini.rua_tong': [44, 34, (n, [m, d, a], { q, go, open, rest, move, meter, s, b, f }) => {
    if (rest) {
      n.poly(m, -22, -12, -15, -3, -6, 0, 6, 0, 15, -3, 22, -12);
      n.slit(null, 2, -17, -6, 17, -6);
      n.oval(a, 0, -13, 18, 5);
      n.line(d, 1, -14, -13, 14, -13); n.line(d, 1, 0, -17, 0, -9);
      for (const x of [-14, -8, 8, 14]) n.line(d, 4, x, -16, x + Math.sign(x) * 2, -22 - (Math.abs(x) > 10 ? b * 2 : 0));
      n.line(d, 5, 20, -11, 27, -5); n.oval(d, 28, -4, 4, 3);
      return;
    }
    const stomp = move === 'stomp';
    const up = stomp ? (go ? 0 : q * 5) : 0;
    const head = stomp ? 0 : go ? 9 : -q * 7;
    for (const [x, k] of [[-15, 1], [-8, -1], [8, 1], [15, -1]] as const) n.line(d, 5, x, -8 - up, x + s * k * 2, x > 0 && stomp && !go ? -3 - up : -3);
    n.poly(d, -20, -10, -28, -7, -20, -7);
    n.line(d, 6, 17, -11 - up, 24 + head, -13 - up + (open ? 5 : 0));
    n.oval(d, 27 + head, -15 - up + (open ? 6 : 0), 5, 4); n.box(a, 28 + head, -17 - up + (open ? 6 : 0), 2, 2);
    n.poly(m, -23, -7 - up, -21, -13 - up, -17, -18 - up, 17, -18 - up, 21, -13 - up, 23, -7 - up);
    n.box(a, -14, -17 - up, 12, 1);
    const plates = Math.min(4, Math.round(meter * 4));
    for (let i = 0; i < plates; i++) {
      const w = 18 - i * 3;
      const y = -20 - up - i * 6;
      n.box(SLIT, -w + 1, y, (w - 1) * 2, 2);
      n.poly(i % 2 ? a : m, -w, y, -w + 2, y - 4, w - 2, y - 4, w, y);
      if (f) n.box(GLOW, -w + 2, y, (w - 2) * 2 * f, 1);
    }
    n.slit(f, 3, -20, -11 - up, 20, -11 - up);
  }],
  // Bạch tuộc: đầu bầu, ba nhóm tua ba dáng (chéo, ngang, đứng); nhóm sắp đánh thì sáng khe.
  'mini.xich_ba': [36, 36, (n, [m, d, a], { q, go, open, rest, move, s, b, f }) => {
    const y = rest ? -13 : -26 - b + (open ? 4 : 0) - (move === 'column' ? q * 4 : 0);
    const on = (k: string): number | null => (move === k ? f : open ? null : 0);
    // đứng
    const drop = move === 'column' ? q * 3 : 0;
    for (const x of [-7, 0, 7]) { n.line(d, 5, x, y + 8, x + s * 2, -2); if (!rest) n.slit(on('column'), 3, x, y + 11 - drop, x + s, -4); }
    // ngang
    const flat = move === 'row' ? (go ? 9 : -q * 3) : s * 2;
    for (const k of [-1, 1]) { n.line(d, 4, k * 9, y + 8, k * 14, -3, k * (24 + flat), -2); n.line(a, 1, k * 14, -1, k * (24 + flat), -1); if (!rest) n.slit(on('row'), 2, k * 13, -4, k * (23 + flat), -3); }
    // chéo
    if (rest) n.line(m, 4, 12, y + 4, 22, -4, 28, -2);
    else {
      const tx = go && move === 'lash' ? 38 : 23 - (move === 'lash' ? q * 14 : 0);
      const ty = go && move === 'lash' ? -14 : -34 - (move === 'lash' ? q * 8 : 0) + b;
      n.line(m, 5, 9, y + 5, 17, y + 4, tx, ty);
      n.oval(a, tx, ty, 3);
      n.slit(on('lash'), 3, 12, y + 5, 17, y + 4, tx, ty + 2);
    }
    n.oval(m, -1, y, 14 + (rest ? 4 : 0), rest ? 9 : 12);
    n.oval(a, -6, y - 5, 4, 2.4);
    n.slit(rest || open ? null : go ? 1 : q, 3, -9, y + 3, 9, y + 3);
  }],
};

/** Vật của quái: vách giấy có nếp, mép trên rách; chiếc lông bay ngang. */
const THINGS: Readonly<Record<string, readonly [number, number, Draw]>> = {
  'obj.beast.vach': [10, 40, (n, [m, d, a]) => {
    n.poly(m, -5, 0, -6, -37, -3, -41, 0, -38, 2, -42, 6, -38, 5, 0);
    n.poly(a, 1, -2, 1, -39, 2, -42, 6, -38, 5, -2);
    n.line(d, 1, 0, -3, 0, -37);
    for (const y of [-12, -26]) { n.line(d, 1, -5, y, 0, y + 2); n.line(d, 1, 0, y + 2, 5, y); }
    n.box(d, -8, -2, 16, 2);
  }],
  'obj.beast.long_vu': [14, 6, (n, [m, d, a]) => {
    n.poly(m, -9, -6, 3, -6, 9, -3, 3, 0, -9, 0, -6, -3);
    n.line(d, 1, -8, -3, 8, -3); n.line(d, 1, -4, -6, -2, -3); n.line(d, 1, -4, 0, -2, -3);
    n.box(a, 8, -4, 4, 2);
  }],
};

export const isBeast = (id: string): boolean => id in BEASTS || id in THINGS;

export function drawBeast(c: Ctx, id: string, w: number, h: number, pose: Pose, tone: Tone): void {
  const [w0, h0, draw] = (BEASTS[id] ?? THINGS[id]) as readonly [number, number, Draw];
  const ko = pose.phase === 'ko';
  const lean = pose.phase === 'hit' ? -0.28 : 0;
  draw(new Pen(c, (w / w0) * (ko ? 1.1 : 1), (h / h0) * (ko ? 0.45 : 1), lean), tone, actOf(pose));
}

/** Vòng hoạt cảnh để nướng khung. `once`: chạy một lượt rồi giữ khung cuối. */
export function beastMotion(id: string, pose: Pose): { cycle: number; frames: number; once?: boolean } {
  if (id in THINGS) return { cycle: 1, frames: 1 };
  if (pose.phase === 'startup') return { cycle: BEAST_STARTUP[moveOf(pose)] ?? 40, frames: FRAMES, once: true };
  if (pose.state === 'swell') return { cycle: SWELL, frames: FRAMES, once: true };
  if (pose.phase === 'run') return { cycle: 24, frames: 6 };
  if (pose.phase === 'idle') return { cycle: 60, frames: 6 };
  return { cycle: 1, frames: 1 };
}
