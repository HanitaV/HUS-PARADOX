/**
 * Hình của cắt cảnh tuyệt kỹ, vẽ trên lớp canvas 480×270 riêng: dải màu đơn vị chéo trên giấy kẻ, và người ra chiêu phóng to đúng bội số nguyên.
 * Hình người lấy từ đường ống hình của trận (rig, PNG hoặc hình dựng bằng mã), nên vẽ lại rig là cảnh này tự đổi theo.
 */
import { VIEW_H, VIEW_W } from '../contract/sim';

type Ctx = CanvasRenderingContext2D;
export interface Figure { body: HTMLCanvasElement; outline: HTMLCanvasElement; dx: number; dy: number }
export interface CutLook {
  kind: 'full' | 'short';
  /** 0..1 của cả cảnh. */
  t: number;
  total: number;
  color: string;
  ink: string;
  paper: string;
  /** Đội 1 soi gương: dải và người từ bên phải vào. */
  mirror: boolean;
  /** Giảm chớp: thẻ đứng yên suốt cảnh. */
  calm: boolean;
}

/** Tick vào và ra của dải. */
export const SWEEP_IN = 7;
export const SWEEP_OUT = 5;
export const SCALE = 4;
const ease = (k: number): number => 1 - (1 - k) ** 3;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Phần đã quét vào (0..1) và phần đã quét ra (0..1). */
export function sweepOf(t: number, total: number, calm: boolean): { in: number; out: number } {
  if (calm) return { in: 1, out: 0 };
  return { in: ease(clamp01((t + 1) / SWEEP_IN)), out: clamp01((t + 1 - (total - SWEEP_OUT)) / SWEEP_OUT) };
}

function strip(c: Ctx, x0: number, x1: number, top: number, bottom: number, tilt: number): void {
  const y = (x: number, v: number): number => v - (x / VIEW_W - 0.5) * tilt;
  c.beginPath();
  c.moveTo(x0, y(x0, top));
  c.lineTo(x1, y(x1, top));
  c.lineTo(x1, y(x1, bottom));
  c.lineTo(x0, y(x0, bottom));
  c.fill();
}

export function drawCutin(c: Ctx, o: CutLook, figure: Figure | null): void {
  c.clearRect(0, 0, VIEW_W, VIEW_H);
  const s = sweepOf(o.t, o.total, o.calm);
  const full = o.kind === 'full';
  c.save();
  if (o.mirror) { c.translate(VIEW_W, 0); c.scale(-1, 1); }
  // Nền tối: dừng nhịp trận. Bản ngắn chỉ hơi tối để còn thấy trận.
  c.globalAlpha = (full ? 0.76 : 0.34) * (o.calm ? 1 : clamp01(Math.min((o.t + 1) / 5, (o.total - o.t) / SWEEP_OUT)));
  c.fillStyle = o.ink;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.globalAlpha = 1;
  const [top, bottom, tilt] = full ? [66, 206, 52] : [72, 128, 22];
  const x0 = Math.round(s.out * (VIEW_W + 40)) - 20;
  const x1 = Math.round(s.in * (VIEW_W + 40)) - 20;
  if (x1 > x0) {
    // Giấy kẻ lót dưới, dải màu đơn vị nằm trong, hai mép mực
    c.fillStyle = o.ink;
    strip(c, x0, x1, top - 9, bottom + 9, tilt);
    c.fillStyle = o.paper;
    strip(c, x0, x1, top - 7, bottom + 7, tilt);
    c.fillStyle = o.color;
    strip(c, x0, x1, top, bottom, tilt);
    c.globalAlpha = 0.22;
    c.fillStyle = o.ink;
    for (let y = top + 12; y < bottom; y += 14) strip(c, x0, x1, y, y + 1.5, tilt);
    // Hai lề dọc của tờ hồ sơ
    c.globalAlpha = 0.3;
    c.fillStyle = o.paper;
    strip(c, Math.max(x0, 210), Math.min(x1, 213), top, bottom, tilt);
    c.globalAlpha = 1;
    if (full) {
      c.fillStyle = o.ink;
      // Vệt mực đặc phía sau người, để dáng tách khỏi dải màu
      c.globalAlpha = 0.82;
      const w = Math.min(x1, 196);
      if (w > x0) strip(c, x0, w, top + 8, bottom - 8, tilt);
      c.globalAlpha = 1;
    }
  }
  c.restore();
  if (!full || !figure || s.out >= 1) return;
  // Người trượt vào sau dải một nhịp, rồi trôi thật chậm
  const k = o.calm ? 1 : ease(clamp01((o.t - 2) / 8));
  const slide = Math.round((1 - k) * -170 + (o.calm ? 0 : o.t / 6) + s.out * 520);
  const [cx, feet] = [(o.mirror ? VIEW_W - 106 : 106) + (o.mirror ? -slide : slide), 214];
  c.imageSmoothingEnabled = false;
  const at = (img: HTMLCanvasElement, x: number, y: number): void => c.drawImage(img, cx + x * SCALE, feet + y * SCALE, img.width * SCALE, img.height * SCALE);
  at(figure.outline, figure.dx - 1, figure.dy - 1);
  at(figure.body, figure.dx, figure.dy);
}
