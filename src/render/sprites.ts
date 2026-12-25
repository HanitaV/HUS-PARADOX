/**
 * Nướng sẵn hình thực thể (kèm viền) theo (defId, state, hướng, khung) thay vì dựng lại bộ đệm mỗi khung hình
 * (docs/research/05_spike_phaser4.md §4). Hoạt cảnh vốn liên tục theo tick được rời rạc thành vài khung mỗi vòng.
 */
import { drawActor, hasMotion, type Pose } from './actors';
import type { Tone } from './palette';

type Ctx = CanvasRenderingContext2D;
export interface Sprite {
  body: HTMLCanvasElement;
  /** Bóng tô một màu (viền, chớp trắng), dựng khi cần lần đầu. */
  tints: Map<string, HTMLCanvasElement>;
  outlines: Map<string, HTMLCanvasElement>;
  /** Góc trên trái so với điểm chân (đã làm tròn). */
  dx: number;
  dy: number;
}

/** Trần điểm ảnh của phần thân trong bộ nhớ đệm; quá thì bỏ hình lâu không dùng. */
const BUDGET = 4_000_000;

function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d') as Ctx];
}

export class SpriteCache {
  private readonly map = new Map<string, Sprite>();
  private pixels = 0;

  get(defId: string, kind: string, pose: Pose, w: number, h: number, tone: Tone, facing: number): Sprite {
    const { cycle, frames, once } = hasMotion(defId, kind, pose);
    // Nổ lớn dần trong vài tick đầu rồi đứng yên.
    const frame = defId === 'obj.explosion' ? Math.min(6, pose.tick) : once ? Math.min(frames - 1, Math.floor((pose.tick / cycle) * frames)) : frames > 1 ? Math.floor(((pose.tick % cycle) / cycle) * frames) : 0;
    const tick = defId === 'obj.explosion' ? frame : (frame * cycle) / Math.max(1, frames);
    const meter = pose.meter === undefined ? undefined : Math.round(pose.meter * 32) / 32;
    const key = `${defId}|${kind}|${pose.phase}|${pose.state ?? ''}|${meter ?? ''}|${frame}|${w}x${h}|${tone.join()}|${facing}`;
    const hit = this.map.get(key);
    if (hit) {
      // Đưa về cuối hàng để trần bộ nhớ bỏ hình cũ nhất.
      this.map.delete(key);
      this.map.set(key, hit);
      return hit;
    }
    const halfW = Math.min(144, Math.ceil(Math.max(w * 1.2, h * 1.5) + 16));
    const up = Math.min(232, Math.ceil(h * 1.6 + 24));
    const down = Math.min(56, Math.ceil(Math.max(24, h * 0.5)));
    const [body, c] = canvas(halfW * 2, up + down);
    c.translate(halfW, up);
    c.scale(facing, 1);
    drawActor(c, defId, kind, { ...pose, tick, meter }, w, h, tone);
    const sprite: Sprite = { body, tints: new Map(), outlines: new Map(), dx: -halfW, dy: -up };
    this.map.set(key, sprite);
    this.pixels += body.width * body.height;
    for (const [k, s] of this.map) {
      if (this.pixels <= BUDGET || k === key) break;
      this.pixels -= s.body.width * s.body.height;
      this.map.delete(k);
    }
    return sprite;
  }

  tint(s: Sprite, color: string): HTMLCanvasElement {
    let t = s.tints.get(color);
    if (!t) {
      const [el, c] = canvas(s.body.width, s.body.height);
      c.drawImage(s.body, 0, 0);
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = color;
      c.fillRect(0, 0, el.width, el.height);
      s.tints.set(color, (t = el));
    }
    return t;
  }

  /** Viền 1 px quanh hình; vẽ tại (dx - 1, dy - 1). */
  outline(s: Sprite, color: string): HTMLCanvasElement {
    let o = s.outlines.get(color);
    if (!o) {
      const mask = this.tint(s, color);
      const [el, c] = canvas(mask.width + 2, mask.height + 2);
      for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]] as const) c.drawImage(mask, x, y);
      s.outlines.set(color, (o = el));
    }
    return o;
  }

  clear(): void {
    this.map.clear();
    this.pixels = 0;
  }
}
