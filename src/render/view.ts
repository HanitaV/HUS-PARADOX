import { VIEW_H, VIEW_W } from '../contract/sim';

/** Canvas 480×270 phóng vừa khít cửa sổ, giữ tỉ lệ 16:9; --u là độ dài CSS của một điểm ảnh nội bộ. */
export class View {
  readonly ctx: CanvasRenderingContext2D;
  scale = 1;
  constructor(private readonly frame: HTMLElement, readonly canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas_unavailable');
    this.ctx = ctx;
    addEventListener('resize', () => this.fit());
    this.fit();
  }
  fit(): void {
    this.scale = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H);
    document.documentElement.style.setProperty('--u', `${this.scale}px`);
    this.frame.style.width = `${VIEW_W * this.scale}px`;
    this.frame.style.height = `${VIEW_H * this.scale}px`;
    this.ctx.imageSmoothingEnabled = false;
  }
}
