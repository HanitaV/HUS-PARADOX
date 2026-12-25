import { VIEW_H, VIEW_W } from '../contract/sim';
import type { Palette, ThemeColors } from './palette';

type Ctx = CanvasRenderingContext2D;
type Painter = (c: Ctx, p: ThemeColors) => void;
const W = VIEW_W;
const FLOOR = 214;

function rect(c: Ctx, color: string, x: number, y: number, w: number, h: number): void {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function frame(c: Ctx, color: string, x: number, y: number, w: number, h: number, t = 1): void {
  rect(c, color, x, y, w, t);
  rect(c, color, x, y + h - t, w, t);
  rect(c, color, x, y, t, h);
  rect(c, color, x + w - t, y, t, h);
}
function plot(c: Ctx, color: string, f: (x: number) => number, t = 2): void {
  c.fillStyle = color;
  for (let x = 0; x < W; x++) {
    const y = f(x);
    const next = f(x + 1);
    c.fillRect(x, Math.round(Math.min(y, next)), 1, Math.max(t, Math.round(Math.abs(next - y))));
  }
}
function wall(c: Ctx, p: ThemeColors): void {
  rect(c, p.far, 0, 0, W, FLOOR);
  rect(c, p.mid, 0, FLOOR - 46, W, 46);
  rect(c, p.line, 0, FLOOR - 47, W, 1);
}
function window_(c: Ctx, p: ThemeColors, x: number, y: number, w: number, h: number): void {
  rect(c, p.sky, x, y, w, h);
  frame(c, p.line, x, y, w, h, 2);
  rect(c, p.line, x + w / 2 - 1, y, 2, h);
  rect(c, p.line, x, y + h / 2 - 1, w, 2);
}
function desk(c: Ctx, p: ThemeColors, x: number, y: number, w = 54): void {
  rect(c, p.line, x, y, w, 4);
  rect(c, p.sky, x + 4, y + 4, 3, 24);
  rect(c, p.sky, x + w - 7, y + 4, 3, 24);
}

const PAINT: Readonly<Record<string, Painter>> = {
  hamic(c, p) {
    wall(c, p);
    rect(c, p.accent, 40, 52, 180, 78);
    rect(c, p.mid, 44, 56, 172, 70);
    for (let i = 0; i < 4; i++) rect(c, p.line, 56, 68 + i * 13, [120, 84, 140, 46][i] as number, 2);
    for (let s = 0; s < 3; s++) {
      rect(c, p.line, 268, 70 + s * 32, 96, 3);
      for (let i = 0; i < 11; i++) rect(c, i % 3 ? p.mid : p.accent, 270 + i * 8, 52 + s * 32 + (i % 4), 6, 18 - (i % 4));
    }
    window_(c, p, 392, 44, 66, 84);
    for (const x of [60, 160, 262, 370]) desk(c, p, x, FLOOR - 28);
  },
  t1(c, p) {
    wall(c, p);
    for (let i = 0; i < 4; i++) {
      const x = 14 + i * 120;
      rect(c, p.mid, x, 78, 44, 136);
      frame(c, p.line, x, 78, 44, 136, 2);
      rect(c, p.accent, x + 34, 144, 4, 4);
      window_(c, p, x + 56, 70, 48, 56);
    }
    for (let i = 0; i < 5; i++) rect(c, p.line, i * 104 + 20, 24, 56, 5);
    rect(c, p.line, 0, 40, W, 2);
  },
  archive(c, p) {
    rect(c, p.far, 0, 0, W, FLOOR);
    for (let k = 0; k < 4; k++) {
      const x = k * 120 + 8;
      rect(c, p.sky, x, 26, 104, FLOOR - 26);
      for (let s = 0; s < 5; s++) {
        rect(c, p.line, x, 60 + s * 37, 104, 3);
        for (let i = 0; i < 5; i++) {
          const hh = 18 + ((i * 7 + s * 5 + k * 3) % 11);
          rect(c, (i + s + k) % 4 ? p.mid : p.accent, x + 4 + i * 20, 60 + s * 37 - hh, 17, hh);
          rect(c, p.line, x + 9 + i * 20, 60 + s * 37 - hh + 5, 7, 4);
        }
      }
      frame(c, p.line, x, 26, 104, FLOOR - 26, 2);
    }
  },
  print1995(c, p) {
    wall(c, p);
    for (let i = 0; i < 9; i++) {
      const x = 12 + i * 54;
      rect(c, p.line, x + 14, 30, 2, 8);
      rect(c, p.accent, x, 38, 32, 42);
      for (let l = 0; l < 5; l++) rect(c, p.mid, x + 4, 44 + l * 7, 24 - ((l * 5 + i) % 12), 2);
    }
    rect(c, p.line, 0, 29, W, 2);
    for (const x of [54, 286]) {
      rect(c, p.mid, x, 138, 136, 76);
      frame(c, p.line, x, 138, 136, 76, 2);
      c.fillStyle = p.sky;
      for (const dx of [36, 98]) { c.beginPath(); c.arc(x + dx, 164, 18, 0, 7); c.fill(); }
      rect(c, p.accent, x + 24, 190, 90, 4);
    }
  },
  signal(c, p) {
    rect(c, p.sky, 0, 0, W, FLOOR);
    for (const x of [80, 320]) {
      for (let y = 10; y < FLOOR; y += 24) {
        c.strokeStyle = p.line;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x - 24, y); c.lineTo(x + 24, y + 24); c.moveTo(x + 24, y); c.lineTo(x - 24, y + 24);
        c.moveTo(x - 24, y); c.lineTo(x - 24, y + 24); c.moveTo(x + 24, y); c.lineTo(x + 24, y + 24);
        c.stroke();
      }
    }
    for (let i = 0; i < 4; i++) plot(c, i % 2 ? p.mid : p.accent, (x) => 40 + i * 34 + 14 * Math.sin((x / W) * Math.PI * 2 * (i + 1)), 1);
    c.strokeStyle = p.line;
    for (let r = 12; r < 60; r += 14) { c.beginPath(); c.arc(208, 70, r, -0.9, 0.9); c.stroke(); }
  },
  cache(c, p) {
    rect(c, p.sky, 0, 0, W, FLOOR);
    for (let x = 0; x < 12; x++) {
      for (let y = 0; y < 6; y++) {
        const on = (x * 7 + y * 11) % 5;
        rect(c, on ? p.far : p.mid, x * 40 + 4, y * 36 + 4, 32, 28);
        rect(c, p.line, x * 40 + 8, y * 36 + 9, on * 5 + 4, 3);
        if (!on) rect(c, p.accent, x * 40 + 29, y * 36 + 25, 4, 4);
      }
    }
  },
  class1993(c, p) {
    wall(c, p);
    rect(c, p.line, 110, 44, 220, 90);
    rect(c, p.accent, 114, 48, 212, 82);
    for (let i = 0; i < 3; i++) rect(c, p.top, 128, 62 + i * 18, [140, 96, 60][i] as number, 2);
    for (const x of [22, 372]) {
      window_(c, p, x, 48, 64, 86);
      for (let i = 0; i < 9; i++) rect(c, p.line, x - 14, 50 + i * 9, 12, 5);
    }
    rect(c, p.line, 218, 0, 3, 18);
    rect(c, p.line, 170, 18, 100, 4);
    for (const x of [30, 140, 250, 360]) desk(c, p, x, FLOOR - 28, 84);
  },
  farewell1995(c, p) {
    wall(c, p);
    window_(c, p, 180, 50, 110, 90);
    c.fillStyle = p.accent;
    for (let i = 0; i < 16; i++) {
      const x = i * 30;
      const y = 22 + 9 * Math.abs(Math.sin((i / 16) * Math.PI * 4));
      c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + 24, y); c.lineTo(x + 14, y + 16); c.fill();
    }
    for (const x of [60, 400]) {
      rect(c, p.line, x, 96, 3, FLOOR - 96);
      c.fillStyle = p.accent;
      c.beginPath(); c.moveTo(x - 10, 96); c.lineTo(x + 13, 96); c.lineTo(x + 6, 78); c.lineTo(x - 3, 78); c.fill();
    }
    for (const x of [96, 200, 304]) desk(c, p, x, FLOOR - 28, 80);
  },
  gt(c, p) {
    rect(c, p.sky, 0, 0, W, FLOOR);
    for (let x = 0; x < W; x += 24) rect(c, p.far, x, 0, 1, FLOOR);
    for (let y = 0; y < FLOOR; y += 24) rect(c, p.far, 0, y, W, 1);
    // Các tổng Riemann dưới một đường cong.
    const f = (x: number) => 120 - 46 * Math.sin((x / W) * Math.PI * 2) - 18 * Math.sin((x / W) * Math.PI * 4);
    for (let x = 0; x < W; x += 20) { rect(c, p.far, x + 1, f(x + 10), 18, FLOOR - f(x + 10)); frame(c, p.mid, x + 1, f(x + 10), 18, FLOOR, 1); }
    plot(c, p.line, f, 3);
    plot(c, p.accent, (x) => 200 - 30 * Math.cos((x / W) * Math.PI * 2), 1);
  },
  ds(c, p) {
    rect(c, p.sky, 0, 0, W, FLOOR);
    c.strokeStyle = p.far;
    c.lineWidth = 1;
    for (let i = -10; i < 24; i++) {
      c.beginPath(); c.moveTo(i * 30, FLOOR); c.lineTo(i * 30 + 120, 0); c.stroke();
    }
    for (let y = 0; y < FLOOR; y += 30) rect(c, p.far, 0, y, W, 1);
    for (const x of [48, 284]) {
      frame(c, p.line, x, 44, 10, 110, 3); rect(c, p.sky, x + 7, 47, 4, 104);
      frame(c, p.line, x + 138, 44, 10, 110, 3); rect(c, p.sky, x + 137, 47, 4, 104);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) rect(c, i === j ? p.accent : p.mid, x + 26 + i * 38, 58 + j * 34, 18, 14);
    }
  },
  xs(c, p) {
    rect(c, p.sky, 0, 0, W, FLOOR);
    const bell = (x: number) => 196 - 130 * Math.exp(-(((x - 240) / 78) ** 2));
    for (let x = 0; x < W; x += 16) rect(c, p.far, x + 1, bell(x + 8), 14, FLOOR - bell(x + 8));
    plot(c, p.line, bell, 2);
    for (let i = 0; i < 90; i++) {
      const x = (i * 73) % W;
      rect(c, i % 7 ? p.mid : p.accent, x, 14 + ((i * 47) % 150), 3, 3);
    }
  },
};

/** Chỗ camera đứng theo chiều dọc. zone: mỗi tầng 270 px có sàn riêng; phòng thường chỉ có một sàn ở đáy. */
export interface BgView {
  camY: number; h: number; zone: boolean;
  /** Trạng thái ánh sáng của phòng (dawn…), để chọn bản nền riêng nếu có. */
  mood?: string | undefined;
}

/** Nền vẽ sẵn một lần cho mỗi theme, rộng đúng một màn để lát ngang khi cuộn. */
export class Backgrounds {
  private readonly cache = new Map<string, HTMLCanvasElement>();
  constructor(private readonly palette: Palette) {}

  tile(theme: string): HTMLCanvasElement {
    const hit = this.cache.get(theme);
    if (hit) return hit;
    const el = document.createElement('canvas');
    el.width = VIEW_W;
    el.height = VIEW_H;
    const c = el.getContext('2d') as Ctx;
    const colors = this.palette.theme(theme);
    rect(c, colors.sky, 0, 0, W, VIEW_H);
    PAINT[theme]?.(c, colors);
    rect(c, colors.solid, 0, FLOOR, W, VIEW_H - FLOOR);
    rect(c, colors.line, 0, FLOOR, W, 2);
    this.cache.set(theme, el);
    return el;
  }

  /** view chỉ dùng cho nền từ tệp (src/gfx); nền mã đứng yên theo chiều dọc. */
  draw(ctx: Ctx, theme: string, camX: number, y = 0, _view?: BgView): void {
    const tile = this.tile(theme);
    const off = Math.round(((camX % W) + W) % W);
    ctx.drawImage(tile, -off, y);
    if (off > 0) ctx.drawImage(tile, W - off, y);
  }
}
