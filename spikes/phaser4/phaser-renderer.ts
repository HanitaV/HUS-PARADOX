/**
 * WorldRenderer bằng Phaser 4.3 (WebGL). Vòng lặp của Phaser bị tắt: draw() tự gọi game.step(), nên thời gian đo quanh draw()
 * gồm cả dựng lệnh lẫn gửi lệnh WebGL. Phaser khởi động bất đồng bộ nên phải tạo qua PhaserWorldRenderer.create().
 */
import Phaser from 'phaser';
import { TICK_HZ, VIEW_H, VIEW_W, type SimEvent, type SimSnapshot } from '../../src/contract/sim';
import { Backgrounds } from '../../src/render/backgrounds';
import type { Palette } from '../../src/render/palette';
import type { WorldRenderer } from '../../src/render/world';
import { BlockScene, type Painter, type SceneOptions } from './block-scene';

export class PhaserWorldRenderer implements WorldRenderer, Painter {
  private readonly bg: Backgrounds;
  private readonly scene: BlockScene;
  private readonly colors = new Map<string, number>();
  private readonly tiles: [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  private readonly under: Phaser.GameObjects.Graphics;
  private readonly over: Phaser.GameObjects.Graphics;
  private readonly bodies: Phaser.GameObjects.Layer;
  private readonly pool: Phaser.GameObjects.Image[] = [];
  private g: Phaser.GameObjects.Graphics;
  private used = 0;
  private time = 0;

  static create(parent: HTMLElement, palette: Palette, options: () => SceneOptions): Promise<PhaserWorldRenderer> {
    return new Promise((resolve) => {
      const game = new Phaser.Game({
        type: Phaser.WEBGL,
        parent,
        pixelArt: true,
        backgroundColor: palette.ink,
        scale: { mode: Phaser.Scale.NONE, width: VIEW_W, height: VIEW_H },
        audio: { noAudio: true },
        input: false,
        banner: false,
        autoFocus: false,
        // postBoot chạy sau create() của scene nhưng TRƯỚC loop.start(), nên phải đợi một microtask mới dừng được vòng lặp.
        callbacks: {
          postBoot: () => queueMicrotask(() => {
            game.loop.stop();
            resolve(new PhaserWorldRenderer(game, game.scene.getScene('world'), palette, options));
          }),
        },
        scene: { key: 'world' },
      });
    });
  }

  private constructor(readonly game: Phaser.Game, private readonly world: Phaser.Scene, palette: Palette, options: () => SceneOptions) {
    this.bg = new Backgrounds(palette);
    this.scene = new BlockScene(this, palette, options);
    const tile = () => world.add.image(0, 0, '__DEFAULT').setOrigin(0).setScrollFactor(0);
    this.tiles = [tile(), tile()];
    this.under = world.add.graphics({ hardEdges: true });
    this.bodies = world.add.layer();
    this.over = world.add.graphics({ hardEdges: true });
    this.g = this.under;
    this.resize();
  }
  get canvas(): HTMLCanvasElement { return this.game.canvas; }

  draw(prev: SimSnapshot, curr: SimSnapshot, alpha: number): void {
    this.scene.draw(prev, curr, alpha);
    const dt = 1000 / TICK_HZ;
    this.game.step((this.time += dt), dt);
  }
  events(list: readonly SimEvent[]): void { this.scene.events(list); }
  /** Như src/render/view.ts: phóng nguyên lần theo điểm ảnh THẬT. MAX_ZOOM của Phaser chỉ tính theo điểm ảnh CSS. */
  resize(): void {
    const dpr = devicePixelRatio || 1;
    const raw = Math.min((innerWidth * dpr) / VIEW_W, (innerHeight * dpr) / VIEW_H);
    this.game.scale.setZoom((raw >= 1 ? Math.floor(raw) : raw) / dpr);
  }
  /** Phaser hủy ở bước kế tiếp; vòng lặp đã tắt nên phải tự bước thêm một lần. */
  destroy(): void {
    this.scene.clear();
    this.game.destroy(true);
    this.game.step(this.time, 0);
  }

  begin(theme: string, bgX: number, camX: number, camY: number): void {
    const key = `bg:${theme}`;
    if (!this.world.textures.exists(key)) this.world.textures.addCanvas(key, this.bg.tile(theme));
    const off = ((bgX % VIEW_W) + VIEW_W) % VIEW_W;
    this.tiles[0].setTexture(key).setX(-off);
    this.tiles[1].setTexture(key).setX(VIEW_W - off).setVisible(off > 0);
    this.world.cameras.main.setScroll(camX, camY);
    this.under.clear();
    this.over.clear();
    this.used = 0;
  }
  layer(n: 0 | 1): void { this.g = n ? this.over : this.under; }
  end(): void {
    for (let i = this.used; i < this.pool.length; i++) (this.pool[i] as Phaser.GameObjects.Image).setVisible(false);
  }
  rect(color: string, a: number, x: number, y: number, w: number, h: number): void {
    this.g.fillStyle(this.hex(color), a).fillRect(x, y, w, h);
  }
  line(color: string, a: number, t: number, x1: number, y1: number, x2: number, y2: number): void {
    this.g.lineStyle(t, this.hex(color), a).lineBetween(x1, y1, x2, y2);
  }
  disc(color: string, a: number, x: number, y: number, r: number): void {
    this.g.fillStyle(this.hex(color), a).fillCircle(x, y, r);
  }
  arc(color: string, a: number, t: number, x: number, y: number, r: number, from: number, to: number): void {
    this.g.lineStyle(t, this.hex(color), a).beginPath().arc(x, y, r, from, to).strokePath();
  }
  tri(color: string, a: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
    this.g.fillStyle(this.hex(color), a).fillTriangle(x1, y1, x2, y2, x3, y3);
  }
  sprite(key: string, bake: () => HTMLCanvasElement, x: number, y: number, flip: boolean, a: number): void {
    if (!this.world.textures.exists(key)) this.world.textures.addCanvas(key, bake());
    let img = this.pool[this.used];
    if (!img) {
      img = this.world.make.image({ key, add: false }).setOrigin(0);
      this.bodies.add(img);
      this.pool.push(img);
    }
    this.used++;
    img.setTexture(key).setPosition(x, y).setFlipX(flip).setAlpha(a).setVisible(true);
  }
  private hex(color: string): number {
    let n = this.colors.get(color);
    if (n === undefined) this.colors.set(color, (n = Number.parseInt(color.slice(1), 16)));
    return n;
  }
}
