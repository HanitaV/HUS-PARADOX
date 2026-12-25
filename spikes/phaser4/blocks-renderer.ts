/** Đối chứng Canvas 2D: đúng cảnh khối của bản Phaser, để so engine với engine. */
import type { SimEvent, SimSnapshot } from '../../src/contract/sim';
import { Backgrounds } from '../../src/render/backgrounds';
import type { Palette } from '../../src/render/palette';
import type { WorldRenderer } from '../../src/render/world';
import { BlockScene, type Painter, type SceneOptions } from './block-scene';

export class BlocksCanvasRenderer implements WorldRenderer, Painter {
  private readonly bg: Backgrounds;
  private readonly scene: BlockScene;
  private readonly baked = new Map<string, HTMLCanvasElement>();
  constructor(private readonly c: CanvasRenderingContext2D, palette: Palette, options: () => SceneOptions) {
    this.bg = new Backgrounds(palette);
    this.scene = new BlockScene(this, palette, options);
  }
  draw(prev: SimSnapshot, curr: SimSnapshot, alpha: number): void { this.scene.draw(prev, curr, alpha); }
  events(list: readonly SimEvent[]): void { this.scene.events(list); }
  resize(): void { this.c.imageSmoothingEnabled = false; }
  destroy(): void { this.scene.clear(); this.baked.clear(); }

  begin(theme: string, bgX: number, camX: number, camY: number): void {
    this.bg.draw(this.c, theme, bgX);
    this.c.setTransform(1, 0, 0, 1, -camX, -camY);
  }
  layer(): void { /* vẽ ngay theo thứ tự gọi */ }
  end(): void {
    this.c.globalAlpha = 1;
    this.c.setTransform(1, 0, 0, 1, 0, 0);
  }
  rect(color: string, a: number, x: number, y: number, w: number, h: number): void {
    this.c.globalAlpha = a;
    this.c.fillStyle = color;
    this.c.fillRect(x, y, w, h);
  }
  line(color: string, a: number, t: number, x1: number, y1: number, x2: number, y2: number): void {
    this.pen(color, a, t);
    this.c.moveTo(x1, y1);
    this.c.lineTo(x2, y2);
    this.c.stroke();
  }
  disc(color: string, a: number, x: number, y: number, r: number): void {
    this.c.globalAlpha = a;
    this.c.fillStyle = color;
    this.c.beginPath();
    this.c.arc(x, y, r, 0, Math.PI * 2);
    this.c.fill();
  }
  arc(color: string, a: number, t: number, x: number, y: number, r: number, from: number, to: number): void {
    this.pen(color, a, t);
    this.c.arc(x, y, r, from, to);
    this.c.stroke();
  }
  tri(color: string, a: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
    this.c.globalAlpha = a;
    this.c.fillStyle = color;
    this.c.beginPath();
    this.c.moveTo(x1, y1);
    this.c.lineTo(x2, y2);
    this.c.lineTo(x3, y3);
    this.c.fill();
  }
  sprite(key: string, bake: () => HTMLCanvasElement, x: number, y: number, flip: boolean, a: number): void {
    const { c } = this;
    let img = this.baked.get(key);
    if (!img) this.baked.set(key, (img = bake()));
    c.globalAlpha = a;
    if (!flip) { c.drawImage(img, x, y); return; }
    c.save();
    c.translate(x + img.width, y);
    c.scale(-1, 1);
    c.drawImage(img, 0, 0);
    c.restore();
  }
  private pen(color: string, a: number, t: number): void {
    this.c.globalAlpha = a;
    this.c.strokeStyle = color;
    this.c.lineWidth = t;
    this.c.beginPath();
  }
}
