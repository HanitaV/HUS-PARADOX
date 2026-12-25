/**
 * Hình của hoạt cảnh khoảnh khắc trên canvas 480×270. Vẽ từng điểm ảnh nguyên bằng fillRect: không khử răng cưa, không chữ, không chớp.
 * Mọi thứ là hàm của số tick, không ngẫu nhiên. `calm` (Giảm chớp): chỉ còn trượt và gạt, không mảnh bay, không tia, không quay.
 * Mỗi môn một nét: gt = đường cong và tiếp tuyến, ds = lưới ô nghiêng dần, xs = đám hạt rơi thành phân bố, tcc = cả ba.
 */
import { VIEW_H, VIEW_W } from '../contract/sim';
import type { Figure } from './cutin';
import type { Look, MomentId, Subject } from '../app/moments';

type Ctx = CanvasRenderingContext2D;
/** `shade`: bóng một màu của cùng hình. */
export interface Still extends Figure { shade: HTMLCanvasElement }
export interface MomentColors { ink: string; ink2: string; paper: string; paper2: string; kraft: string; accent: string; rust: string; gt: string; ds: string; xs: string }
export interface MomentArt {
  /** Hình chính (trùm, đối thủ, quái); hai người khi đổi người hoặc mở trận. */
  figures: readonly (Still | null)[];
  /** Chỗ chân của hình chính trên màn, khi trùm tan ngay tại chỗ. */
  at?: { x: number; y: number };
  icon?: HTMLCanvasElement | null;
  /** Ô trên HUD mà món đồ bay về. */
  target?: { x: number; y: number };
  /** Màu hai bên lúc mở trận. */
  sides?: readonly [string, string];
}
export interface MomentLook {
  id: MomentId; look: Look; kind: 'full' | 'short'; t: number; total: number; calm: boolean;
  subject?: Subject | undefined; path?: { n: number; of: number } | undefined;
  colors: MomentColors; art: MomentArt;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const ease = (k: number): number => 1 - (1 - clamp01(k)) ** 3;
/** Phần của đoạn [a, b] đã đi qua ở tick t. */
const part = (t: number, a: number, b: number): number => clamp01((t - a + 1) / Math.max(1, b - a));
const R = Math.round;
/** Băm vị trí ra 0..1, luôn như nhau. */
const hash = (a: number, b = 0): number => { const n = Math.imul(a * 374761393 + b * 668265263, 1274126177); return (((n ^ (n >>> 13)) >>> 0) % 1024) / 1024; };

/** Vào và ra của mọi cảnh, tick. */
export const IN = 8;
export const OUT = 7;
export function slideOf(t: number, total: number): { in: number; out: number } {
  return { in: ease(part(t, 0, IN)), out: clamp01((t + 1 - (total - OUT)) / OUT) };
}

function seg(c: Ctx, x0: number, y0: number, x1: number, y1: number, w = 1, dash = 0): void {
  [x0, y0, x1, y1] = [R(x0), R(y0), R(x1), R(y1)];
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) if (!dash || i % (dash * 2) < dash) c.fillRect(R(x0 + ((x1 - x0) * i) / n), R(y0 + ((y1 - y0) * i) / n), w, w);
}
function disc(c: Ctx, x: number, y: number, r: number): void {
  for (let j = -r; j <= r; j++) { const h = Math.floor(Math.sqrt(r * r - j * j + r * 0.6)); c.fillRect(R(x) - h, R(y) + j, h * 2 + 1, 1); }
}
function ring(c: Ctx, x: number, y: number, r: number, w = 1, from = 0, to = 1): void {
  const n = Math.ceil(r * 7);
  for (let i = Math.floor(n * from); i < n * to; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; c.fillRect(R(x + Math.cos(a) * r), R(y + Math.sin(a) * r), w, w); }
}

/** Nét riêng của môn, mọc dần theo k, nằm gọn trong khung. */
function motif(c: Ctx, s: Subject, x: number, y: number, w: number, h: number, k: number, o: MomentColors, only = false): void {
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (s === 'gt' || s === 'tcc') {
    c.fillStyle = o.gt;
    const f = (i: number, v: number): number => y + h / 2 + Math.sin(v / 34 + i * 1.1) * h * (0.4 - i * 0.12) + Math.sin(v / 13 + i) * 3;
    for (let i = 0; i < 3; i++) for (let v = 0; v < w * k; v++) c.fillRect(x + v, R(f(i, v)), 1, i ? 1 : 3);
    // Tiếp tuyến lăn theo đầu bút
    const v = Math.max(1, w * k * 0.94);
    const slope = f(0, v + 1) - f(0, v);
    if (k > 0.1) seg(c, x + v - 34, f(0, v) - slope * 34, x + v + 34, f(0, v) + slope * 34, 1, 4);
  }
  if (s === 'ds' || (s === 'tcc' && !only)) {
    c.fillStyle = o.ds;
    const lean = k * 26;
    const n = Math.ceil(w / 22) + 3;
    for (let i = -2; i < n * k; i++) seg(c, x + i * 22 + lean, y, x + i * 22 - lean, y + h, 1);
    for (let j = 0; j * 18 < h * k + 1; j++) c.fillRect(x, y + j * 18, R(w * k), 1);
    // Một ô được tô: ảnh của ô vuông đơn vị
    if (k > 0.6) { const u = Math.floor(w / 44) * 22; for (let j = 0; j < 18; j++) c.fillRect(R(x + u + lean * (1 - (2 * (36 + j)) / h)), y + 36 + j, 22, 1); }
  }
  if (s === 'xs' || (s === 'tcc' && !only)) {
    c.fillStyle = o.xs;
    const cols = Math.floor(w / 6);
    let n = 0;
    for (let i = 0; i < cols; i++) {
      const z = (i - cols / 2) / (cols / 5);
      const tall = R(Math.exp((-z * z) / 2) * (h / 6 - 2)) + 1;
      for (let j = 0; j < tall; j++, n++) {
        const to = y + h - 5 - j * 6;
        const fall = clamp01((k * 1.5 - hash(n, 7) * 0.5) / 1);
        if (fall > 0) c.fillRect(x + i * 6 + 1, R(y - 6 + (to - y + 6) * fall * fall), 3, 3);
      }
    }
  }
  c.restore();
}

/** Hai dải giấy trên và dưới, mép răng cưa nhẹ như giấy xé tay. */
function letterbox(c: Ctx, k: number, tall: number, o: MomentColors): void {
  const h = R(tall * k);
  if (h <= 0) return;
  for (const top of [true, false]) {
    const edge = (x: number): number => (hash(Math.floor(x / 5), top ? 1 : 2) < 0.4 ? 1 : 0);
    for (let x = 0; x < VIEW_W; x += 5) {
      const d = h + edge(x);
      c.fillStyle = o.ink;
      c.fillRect(x, top ? 0 : VIEW_H - d - 2, 5, d + 2);
      c.fillStyle = o.paper;
      c.fillRect(x, top ? 0 : VIEW_H - d, 5, d);
    }
    c.fillStyle = o.kraft;
    c.fillRect(0, top ? h - 6 : VIEW_H - h + 5, VIEW_W, 1);
  }
}
function dim(c: Ctx, a: number, o: MomentColors): void {
  c.globalAlpha = a;
  c.fillStyle = o.ink2;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.globalAlpha = 1;
}

const boxes = new WeakMap<HTMLCanvasElement, { x: number; y: number; w: number; h: number }>();
/** Khung ôm phần có hình, để phóng to vừa chỗ. */
function boxOf(img: HTMLCanvasElement): { x: number; y: number; w: number; h: number } {
  const known = boxes.get(img);
  if (known) return known;
  const { data } = (img.getContext('2d') as Ctx).getImageData(0, 0, img.width, img.height);
  let [l, t, r, b] = [img.width, img.height, 0, 0];
  for (let i = 3, p = 0; i < data.length; i += 4, p++) if ((data[i] as number) > 40) { const x = p % img.width; const y = Math.floor(p / img.width); l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); }
  const box = r > l ? { x: l, y: t, w: r - l, h: b - t } : { x: 0, y: 0, w: img.width, h: img.height };
  boxes.set(img, box);
  return box;
}
/**
 * Hình phóng bội số nguyên, đáy đặt tại `feet`, giữa đặt tại `cx`. `lit` 0..1: phần đã hiện màu, tính từ chân lên; phần trên còn là bóng.
 */
function figure(c: Ctx, f: Still, cx: number, feet: number, maxW: number, maxH: number, lit: number, outline = true): void {
  const b = boxOf(f.body);
  const s = Math.max(1, Math.min(4, Math.floor(Math.min(maxW / b.w, maxH / b.h))));
  const [x, y] = [R(cx - ((b.x + b.w / 2) * s)), R(feet - (b.y + b.h) * s)];
  c.imageSmoothingEnabled = false;
  if (outline) c.drawImage(f.outline, x - s, y - s, f.outline.width * s, f.outline.height * s);
  c.drawImage(f.shade, x, y, f.shade.width * s, f.shade.height * s);
  const rows = R(b.h * clamp01(lit));
  if (rows > 0) { const sy = b.y + b.h - rows; c.drawImage(f.body, 0, sy, f.body.width, rows, x, y + sy * s, f.body.width * s, rows * s); }
}

/** Vệt mực kéo ngang: đặc ở giữa, tơi ở hai mép và ở đầu bút. */
function inkStroke(c: Ctx, k: number, top: number, bottom: number, color: string, mirror: boolean): void {
  if (k <= 0) return;
  c.fillStyle = color;
  const end = k * (VIEW_W + 60);
  for (let y = top - 6; y < bottom + 6; y += 2) {
    const deep = Math.min(y - top, bottom - y);
    const reach = end - hash(y, 3) * 58 - (deep < 0 ? 40 + hash(y, 4) * 260 : 0);
    const from = deep < 0 ? hash(y, 5) * 200 : 0;
    if (reach > from) c.fillRect(mirror ? R(VIEW_W - reach) : R(from), y, R(reach - from), 2);
  }
}

function drawBoss(c: Ctx, o: MomentLook): void {
  const { t, total, colors, subject } = o;
  const s = slideOf(t, total);
  const on = s.in * (1 - s.out);
  if (o.kind === 'short') {
    dim(c, 0.42 * on, colors);
    letterbox(c, on, 18, colors);
    inkStroke(c, ease(part(t, 0, 9)) * (1 - s.out), 94, 158, colors.ink, true);
    if (subject) { c.globalAlpha = 0.5; motif(c, subject, 0, 96, R(VIEW_W * (1 - s.out)), 60, part(t, 3, 18), colors); c.globalAlpha = 1; }
    return;
  }
  dim(c, 0.6 * on, colors);
  inkStroke(c, ease(part(t, 5, 22)) * (1 - s.out), 62, 210, colors.ink, true);
  if (subject) {
    c.globalAlpha = 0.55;
    motif(c, subject, 0, 64, R(VIEW_W * (1 - s.out)), 144, ease(part(t, 14, 58)), colors);
    c.globalAlpha = 1;
  }
  const f = o.art.figures[0];
  if (f) {
    const slide = (1 - ease(part(t, 12, 30))) * 260 + s.out * 300;
    figure(c, f, 356 + slide - (o.calm ? 0 : Math.floor(t / 14)), 214, 230, 156, part(t, 32, 46));
  }
  letterbox(c, on, 27, colors);
}

/** Hình chính tan ra tại chỗ, theo nét của môn. k 0..1. */
function dissolve(c: Ctx, f: Still, s: Subject, ax: number, ay: number, k: number, calm: boolean): void {
  const b = boxOf(f.body);
  const [x0, y0] = [ax + f.dx, ay + f.dy];
  const cell = (sx: number, sy: number, w: number, h: number, dx: number, dy: number): void => {
    c.drawImage(f.body, sx, sy, w, h, R(x0 + sx + dx), R(y0 + sy + dy), w, h);
  };
  c.imageSmoothingEnabled = false;
  if (k <= 0) c.drawImage(f.outline, x0 - 1, y0 - 1);
  if (k <= 0 || calm) { const cut = R(b.h * k); if (cut < b.h) cell(b.x, b.y + cut, b.w, b.h - cut, 0, 0); return; }
  const third = b.w / 3;
  const curve = (l: number, w: number): void => {
    for (let y = 0; y < b.h; y += 2) {
      if (k > 0.45 + (y / b.h) * 0.55) continue;
      const lag = clamp01(k * 1.6 - (y / b.h) * 0.6);
      cell(l, b.y + y, w, 2, Math.sin(y / 9 + k * 5) * 46 * lag, -lag * 18);
    }
  };
  const grid = (l: number, w: number): void => {
    for (let y = 0; y < b.h; y += 8) for (let x = 0; x < w; x += 8) {
      const [i, j] = [Math.floor(x / 8), Math.floor(y / 8)];
      if (hash(i, j) * 0.7 + 0.3 < k) continue;
      const far = Math.floor(k * 9 * (0.5 + hash(j, i))) * 8; // nhảy theo ô, không trượt giữa hai ô
      cell(l + x, b.y + y, Math.min(8, w - x), Math.min(8, b.h - y), (i + j) % 2 ? (i * 8 < b.w / 2 ? -far : far) : 0, (i + j) % 2 ? 0 : -far);
    }
  };
  const grains = (l: number, w: number): void => {
    for (let y = 0; y < b.h; y += 3) for (let x = 0; x < w; x += 3) {
      const h = hash(x, y);
      if (h * 0.55 + 0.45 < k) continue;
      const a = hash(y, x) * Math.PI * 2;
      const go = Math.max(0, k * 1.3 - h * 0.3);
      cell(l + x, b.y + y, Math.min(3, w - x), Math.min(3, b.h - y), Math.cos(a) * 54 * go, Math.sin(a) * 30 * go + go * go * 34);
    }
  };
  if (s === 'gt') curve(b.x, b.w);
  else if (s === 'ds') grid(b.x, b.w);
  else if (s === 'xs') grains(b.x, b.w);
  else { curve(b.x, Math.floor(third)); grid(b.x + Math.floor(third), Math.floor(third)); grains(b.x + Math.floor(third) * 2, b.w - Math.floor(third) * 2); }
}

function drawDown(c: Ctx, o: MomentLook): void {
  const { t, total, colors, art, kind } = o;
  const s = slideOf(t, total);
  const on = s.in * (1 - s.out);
  dim(c, 0.34 * on, colors);
  const f = art.figures[0];
  // Khựng một nhịp rồi mới tan
  const [from, to] = kind === 'full' ? [12, 52] : [4, 22];
  if (f && art.at) dissolve(c, f, o.subject ?? 'tcc', art.at.x, art.at.y, part(t, from, to), o.calm);
  letterbox(c, on, kind === 'full' ? 22 : 14, colors);
}

function drawLoot(c: Ctx, o: MomentLook): void {
  const { t, total, colors, art, kind, calm } = o;
  const full = kind === 'full';
  const s = slideOf(t, total);
  dim(c, 0.5 * Math.min(1, s.in) * (1 - s.out), colors);
  const fly = full ? ease(part(t, total - 13, total - 1)) : ease(part(t, total - 10, total - 1));
  const [bx, by] = [240, 190];
  if (full) {
    const lift = R((1 - ease(part(t, 0, 7))) * 90 + fly * 100);
    const open = part(t, 7, 14);
    // Tia giấy: tám dải xòe từ miệng hộp, mọc một lần rồi đứng yên
    if (!calm && open > 0 && fly < 0.3) for (let i = 0; i < 9; i++) {
      const a = Math.PI + ((i + 0.5) / 9) * Math.PI;
      const len = (i % 2 ? 92 : 128) * ease(part(t, 9, 19));
      c.fillStyle = i % 2 ? colors.kraft : colors.paper;
      for (let d = 16; d < len; d += 1) c.fillRect(R(bx + Math.cos(a) * d), R(by - 14 + lift + Math.sin(a) * d * 0.9), Math.max(1, R(d / 14)), Math.max(1, R(d / 14)));
    }
    // Hộp hồ sơ: thân, băng dán, nắp bật ra sau
    const y = by - 14 + lift;
    const px = (color: string, x: number, yy: number, w: number, h: number): void => { c.fillStyle = color; c.fillRect(bx + x, y + yy, w, h); };
    const lid = R(open * 20);
    px(colors.ink, -40, -8 - lid, 80, 10 + (open > 0.5 ? 0 : 0));
    px(open > 0.5 ? colors.paper2 : colors.accent, -38, -6 - lid, 76, 6);
    if (lid > 2) { px(colors.ink, -36, 2 - lid, 72, lid); px(colors.kraft, -34, 2 - lid, 68, lid); px(colors.ink2, -34, -2, 68, 4); }
    px(colors.ink, -38, 0, 76, 36);
    px(colors.kraft, -36, 2, 72, 32);
    px(colors.accent, -36, 2, 72, 3);
    px(colors.paper, -16, 11, 32, 13);
    px(colors.ink, -12, 15, 24, 1); px(colors.ink, -12, 19, 16, 1);
    px(colors.rust, 24, 2, 6, 32);
  }
  // Món đồ bay lên giữa khung, đứng một nhịp, rồi về ô trên HUD
  const rise = full ? ease(part(t, 11, 21)) : ease(part(t, 0, 7));
  if (rise <= 0) return;
  const to = art.target ?? { x: 60, y: 250 };
  const [mx, my] = [240, full ? 126 : 150];
  const x = mx + (to.x - mx) * fly;
  const y = (full ? by - 20 + (my - by + 20) * rise : my + (1 - rise) * 30) + (to.y - my) * fly - Math.sin(fly * Math.PI) * 26;
  const { icon } = art;
  const big = (w: number): number => Math.max(1, Math.min(4, Math.floor(56 / w)));
  const scale = icon ? Math.max(1, R(big(icon.width) * (1 - fly * 0.75))) : 1;
  const half = icon ? Math.ceil((Math.max(icon.width, icon.height) * scale) / 2) + 4 : 14;
  c.fillStyle = colors.ink;
  c.fillRect(R(x) - half - 2, R(y) - half - 2, half * 2 + 4, half * 2 + 4);
  c.fillStyle = colors.paper;
  c.fillRect(R(x) - half, R(y) - half, half * 2, half * 2);
  if (icon) { c.imageSmoothingEnabled = false; c.drawImage(icon, R(x - (icon.width * scale) / 2), R(y - (icon.height * scale) / 2), icon.width * scale, icon.height * scale); }
}

/** Dải giấy: chỗ đứng của hình nhỏ, và mép dải. */
export const BAND = { y: 66, h: 50, art: 96 } as const;
function drawBand(c: Ctx, o: MomentLook): void {
  const { t, total, colors, art, calm } = o;
  const s = slideOf(t, total);
  dim(c, 0.3 * s.in * (1 - s.out), colors);
  const { y, h } = BAND;
  const x0 = R(s.out * VIEW_W);
  const x1 = R(s.in * VIEW_W);
  if (x1 <= x0) return;
  c.fillStyle = colors.ink; c.fillRect(x0, y - 3, x1 - x0, h + 6);
  c.fillStyle = colors.paper; c.fillRect(x0, y, x1 - x0, h);
  c.fillStyle = colors.kraft; c.fillRect(x0, y + 3, x1 - x0, 1); c.fillRect(x0, y + h - 4, x1 - x0, 1);
  c.save();
  c.beginPath(); c.rect(x0, y - 3, x1 - x0, h + 6); c.clip();
  const k = calm ? 1 : ease(part(t, 5, Math.max(12, total * 0.55)));
  const [cx, cy] = [58, y + h / 2];
  const panel = (color: string): void => { c.fillStyle = color; c.fillRect(14, y, 88, h); };
  const put = (color: string, x: number, yy: number, w: number, hh: number): void => { c.fillStyle = color; c.fillRect(R(x), R(yy), w, hh); };
  const f = art.figures[0];
  switch (o.id) {
    case 'phase':
      panel(colors.ink);
      c.fillStyle = colors.ink; c.fillRect(102, y + h - 9, VIEW_W, 9);
      if (o.subject) { motif(c, o.subject, 14, y, 88, h, 1, colors); c.globalAlpha = 0.7; motif(c, o.subject, 102, y + h - 9, VIEW_W - 102, 9, k, colors); c.globalAlpha = 1; }
      if (f) figure(c, f, cx, y + h + 8, 110, 76, part(t, 6, 16));
      break;
    case 'mini': case 'elite':
      panel(colors.ink);
      // Dòng kẻ của phiếu hồ sơ, không dùng gạch chéo vì đó là dấu báo nguy
      c.fillStyle = colors.rust; c.fillRect(14, y, 88, 4);
      c.fillStyle = colors.kraft; for (let i = 1; i < 5; i++) c.fillRect(18, y + 2 + i * 9, 80, 1);
      if (f) figure(c, f, cx, y + h - 2, 84, 42, part(t, 5, 14));
      break;
    case 'secret': {
      // Góc giấy lật lên, dưới có một chấm mực nhỏ
      panel(colors.paper2);
      const g = R(k * 34);
      put(colors.ink, 102 - g, y + h - g, g, g);
      for (let i = 0; i < g; i++) { put(colors.kraft, 102 - g, y + h - g + i, g - i, 1); if (i < g - 1) put(colors.ink, 102 - g + (g - i) - 1, y + h - g + i, 1, 1); }
      if (g > 24) { c.fillStyle = colors.accent; disc(c, 94, y + h - 9, 3); }
      c.fillStyle = colors.ink; for (let i = 0; i < 4; i++) c.fillRect(22, y + 9 + i * 8, i === 3 ? 22 : 48 - (i % 2) * 10, 1);
      break;
    }
    case 'gate': {
      panel(colors.ink);
      put(colors.accent, 30, y + 8, 56, h - 8);
      const up = R(k * 34);
      for (let i = 0; i < 6; i++) { const yy = y + 4 + i * 8 - up; if (yy > y - 8) { put(colors.paper2, 30, Math.max(y, yy), 56, Math.max(0, Math.min(6, yy + 6 - y))); } }
      put(colors.kraft, 26, y, 4, h); put(colors.kraft, 86, y, 4, h); put(colors.kraft, 26, y, 64, 4);
      break;
    }
    case 'door': {
      panel(colors.ink);
      put(colors.accent, 36, y + 6, 44, h - 6);
      const w = R(22 * (1 - k * 0.8));
      put(colors.rust, 36, y + 6, w, h - 6); put(colors.rust, 80 - w, y + 6, w, h - 6);
      put(colors.kraft, 36 + w - 5, y + 28, 3, 4); put(colors.kraft, 80 - w + 2, y + 28, 3, 4);
      put(colors.paper2, 32, y + 2, 52, 4); put(colors.paper2, 32, y + 2, 4, h - 2); put(colors.paper2, 80, y + 2, 4, h - 2);
      break;
    }
    case 'shortcut': {
      panel(colors.paper2);
      const pts: [number, number][] = [[24, y + 38], [44, y + 38], [44, y + 12], [72, y + 12], [72, y + 30], [92, y + 30]];
      c.fillStyle = colors.ink; pts.slice(1).forEach((p, i) => seg(c, (pts[i] as [number, number])[0], (pts[i] as [number, number])[1], p[0], p[1], 1, 3));
      // Lối tắt: một vạch thẳng nối hai đầu
      c.fillStyle = colors.rust; seg(c, 24, y + 38, 24 + 68 * k, y + 38 - 8 * k, 3);
      c.fillStyle = colors.ink; disc(c, 24, y + 39, 4); if (k > 0.95) disc(c, 93, y + 31, 4);
      break;
    }
    case 'rest': {
      panel(colors.paper2);
      put(colors.ink, 34, y + 22, 38, 20); put(colors.kraft, 36, y + 24, 34, 16); put(colors.rust, 36, y + 24, 34, 3);
      put(colors.ink, 72, y + 25, 10, 2); put(colors.ink, 80, y + 25, 2, 11); put(colors.ink, 72, y + 34, 10, 2); put(colors.ink, 28, y + 43, 50, 2);
      c.fillStyle = colors.ink;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 14 * k; j++) c.fillRect(44 + i * 9 + R(Math.sin(j / 2.4 + i) * 2), y + 19 - j, 2, 1);
      break;
    }
    case 'tag': {
      panel(colors.ink);
      const [a, b] = art.figures;
      const gap = R(k * 66);
      c.beginPath(); c.rect(14, y, 88, h); c.clip();
      if (a) figure(c, a, cx - gap, y + h - 1, 60, 44, 1);
      if (b) figure(c, b, cx + 66 - gap, y + h - 1, 60, 44, 1);
      break;
    }
    case 'parry': {
      panel(colors.ink);
      // Khiên nhọn đáy, đòn bật ra thành các vạch ngắn ở phía trước
      for (const [color, m] of [[colors.paper, 0], [colors.rust, 2]] as const) {
        c.fillStyle = color;
        for (let j = m; j < 32 - m; j++) { const w = (j < 16 ? 12 : R(12 * Math.sqrt(1 - ((j - 16) / 16) ** 2))) - m; if (w > 0) c.fillRect(cx - 14 - w, cy - 16 + j, w * 2, 1); }
      }
      c.fillStyle = colors.accent;
      for (let i = -2; i <= 2; i++) { const [a, d] = [i * 0.45, 4 + k * 12]; seg(c, cx + 4 + Math.cos(a) * d, cy + Math.sin(a) * d, cx + 4 + Math.cos(a) * (d + 10), cy + Math.sin(a) * (d + 10), 2); }
      break;
    }
    case 'riposte': {
      panel(colors.ink);
      c.fillStyle = colors.accent;
      for (let i = 0; i < 40 * k; i++) { const a = -2.5 + i / 13; const w = R(5 - Math.abs(i - 20) / 5); c.fillRect(R(cx + Math.cos(a) * 28), R(cy + 8 + Math.sin(a) * 24), w + 1, w + 1); }
      c.fillStyle = colors.paper; seg(c, cx - 20, cy + 16, cx - 20 + 38 * k, cy + 16 - 30 * k, 3);
      break;
    }
    default: panel(colors.ink);
  }
  c.restore();
}

function drawArea(c: Ctx, o: MomentLook): void {
  const s = slideOf(o.t, o.total);
  const on = s.in * (1 - s.out);
  const { colors } = o;
  letterbox(c, on, o.kind === 'full' ? 24 : 12, colors);
  // Nét mực gạch dưới tên khu, chạy từ giữa ra hai bên
  const w = R(ease(part(o.t, 6, 26)) * (o.kind === 'full' ? 128 : 90) * (1 - s.out));
  c.fillStyle = colors.ink;
  c.fillRect(240 - w - 1, 146, w * 2 + 2, 5);
  c.fillStyle = colors.accent;
  c.fillRect(240 - w, 147, w * 2, 3);
}

function drawLock(c: Ctx, o: MomentLook): void {
  const { t, total, colors, path = { n: 0, of: 2 }, kind } = o;
  const s = slideOf(t, total);
  dim(c, 0.86 * s.in, colors);
  letterbox(c, s.in * (1 - s.out), 16, colors);
  const speed = kind === 'full' ? 1 : 2.4;
  const k = (a: number, b: number): number => ease(part(t * speed, a, b));
  const ends = Array.from({ length: path.of }, (_, i) => 48 + (path.of === 3 ? i * 46 : 14 + i * 64));
  const trace = (i: number, to: number, w: number, dash: number): void => {
    const y = ends[i] as number;
    for (let v = 0; v < 320 * to; v++) if (!dash || v % (dash * 2) < dash) { const q = clamp01((v - 60) / 150); c.fillRect(80 + v, R(94 + (y - 94) * q * q * (3 - 2 * q)), 1, w); }
  };
  c.fillStyle = colors.kraft;
  for (let i = 0; i < path.of; i++) if (i !== path.n) { trace(i, k(4, 22) * (1 - 0.55 * k(34, 56)), 1, 4); }
  trace(path.n, k(4, 22), 1, 4);
  c.fillStyle = colors.paper;
  trace(path.n, k(24, 46), 4, 0);
  c.fillStyle = colors.accent; disc(c, 80, 95, 6);
  c.fillStyle = colors.ink; disc(c, 80, 95, 3);
  if (k(42, 52) > 0) {
    // Ghim đóng xuống đầu đường đã chọn
    const y = (ends[path.n] as number) + 1;
    const drop = R((1 - k(42, 52)) * -24);
    c.fillStyle = colors.paper; disc(c, 404, y, 11); c.fillStyle = colors.ink; ring(c, 404, y, 11, 1);
    c.fillStyle = colors.rust; c.fillRect(396, y - 3 + drop, 17, 3); c.fillRect(396, y + drop, 3, 6); c.fillRect(410, y + drop, 3, 6);
  }
}

function drawVersus(c: Ctx, o: MomentLook): void {
  const { t, total, colors, art, kind } = o;
  const s = slideOf(t, total);
  const on = ease(part(t, 0, 14)) * (1 - s.out);
  if (kind === 'full') {
    // Hai tấm bìa từ hai bên chạm nhau ở đường ráp chéo
    for (let y = 44; y < 214; y += 2) {
      const seam = 240 - R((y - 129) * 0.28);
      const gone = R((1 - on) * 260);
      c.fillStyle = colors.ink; c.fillRect(-gone, y, seam, 2); c.fillRect(seam + gone, y, VIEW_W, 2);
      if (y > 47 && y < 210) {
        c.fillStyle = art.sides?.[0] ?? colors.rust; c.fillRect(-gone, y, seam - 3, 2);
        c.fillStyle = art.sides?.[1] ?? colors.gt; c.fillRect(seam + 3 + gone, y, VIEW_W, 2);
      }
      c.globalAlpha = 0.5; c.fillStyle = colors.ink2; if (y % 12 === 0) { c.fillRect(-gone, y, seam - 3, 1); c.fillRect(seam + 3 + gone, y, VIEW_W, 1); } c.globalAlpha = 1;
    }
    const n = art.figures.length / 2;
    const slide = (1 - ease(part(t, 8, 24))) * 260 + s.out * 280;
    for (let i = n - 1; i >= 0; i--) {
      const [a, b] = [art.figures[i], art.figures[n + i]];
      const lit = i ? 1 : part(t, 20, 30);
      if (a) figure(c, a, 128 - i * 78 - slide, 206, 150, i ? 96 : 134, lit);
      if (b) figure(c, b, 352 + i * 78 + slide, 206, 150, i ? 96 : 134, lit);
    }
  } else inkStroke(c, on, 104, 150, colors.ink, false);
  letterbox(c, s.in * (1 - s.out), kind === 'full' ? 20 : 12, colors);
}

export function drawMoment(c: Ctx, o: MomentLook): void {
  c.clearRect(0, 0, VIEW_W, VIEW_H);
  c.globalAlpha = 1;
  switch (o.look) {
    case 'boss': return drawBoss(c, o);
    case 'down': return drawDown(c, o);
    case 'loot': return drawLoot(c, o);
    case 'band': return drawBand(c, o);
    case 'area': return drawArea(c, o);
    case 'lock': return drawLock(c, o);
    case 'versus': return drawVersus(c, o);
    case 'slip': case 'rewind': return;
  }
}

/** Màn sập và tua lại: hai cuộn băng quay ngược, kim đồng hồ chạy lùi về một phút trước nửa đêm. `over`: băng đã hết, cuộn đứng im. */
export function drawRewind(c: Ctx, t: number, total: number, still: boolean, over: boolean, o: MomentColors): void {
  c.globalAlpha = 1;
  c.fillStyle = o.ink2;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  const k = over ? 0 : clamp01(t / Math.max(1, total - 8));
  const turn = still || over ? 0.4 : -ease(k) * Math.PI * 7;
  const box = (color: string, x: number, y: number, w: number, h: number): void => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  box(o.ink, 126, 46, 228, 124); box(o.kraft, 128, 48, 224, 120); box(o.accent, 128, 48, 224, 3);
  box(o.paper, 142, 58, 196, 18); box(o.rust, 142, 73, 196, 3);
  box(o.ink, 150, 84, 180, 62);
  // Băng dồn từ cuộn phải về cuộn trái
  [[188, 11 + R(13 * k)], [292, 24 - R(13 * k)]].forEach(([x, r]) => {
    c.fillStyle = o.rust; disc(c, x as number, 115, r as number);
    c.fillStyle = o.paper; disc(c, x as number, 115, 9);
    c.fillStyle = o.ink; for (let i = 0; i < 3; i++) { const a = turn + (i * Math.PI * 2) / 3; seg(c, (x as number) + Math.cos(a) * 3, 115 + Math.sin(a) * 3, (x as number) + Math.cos(a) * 8, 115 + Math.sin(a) * 8, 2); }
  });
  box(o.rust, 188, 140, 104, 1);
  // Đồng hồ giữa hai cuộn: kim lùi rồi dừng ở 23:59
  c.fillStyle = o.paper; disc(c, 240, 115, 17); c.fillStyle = o.ink; ring(c, 240, 115, 17, 1);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillRect(R(240 + Math.cos(a) * 14), R(115 + Math.sin(a) * 14), 1, 1); }
  const back = over || still ? 0 : (1 - ease(k)) * Math.PI * 4;
  const minute = -Math.PI / 2 - Math.PI / 30 + back;
  seg(c, 240, 115, 240 + Math.cos(minute) * 12, 115 + Math.sin(minute) * 12, 1);
  const hour = -Math.PI / 2 - Math.PI / 24 + back / 12;
  seg(c, 240, 115, 240 + Math.cos(hour) * 7, 115 + Math.sin(hour) * 7, 2);
  box(o.ink, 170, 156, 140, 12); box(o.kraft, 172, 158, 136, 10);
  // Vạch tua: phần đã lùi
  box(o.ink, 126, 178, 228, 6); box(o.accent, 128, 180, over ? 0 : R(224 * (still ? t / total : ease(k))), 2);
}
