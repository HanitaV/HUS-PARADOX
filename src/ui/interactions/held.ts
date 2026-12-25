import type { App } from '../../app/app';
import { drawStoryProp, isStoryProp, storyPropOf, storyPropSize, storyTone } from '../../render/story-props';
import { h } from '../dom';

/** Chừa mép: phần bong và bóng của vài vật lòi ra ngoài cỡ gốc. */
const PAD = 8;

export interface Held {
  el: HTMLCanvasElement;
  id: string;
  /** Tiến độ 0..1: tem và dải niêm bong dần theo số này. */
  show(meter: number): void;
}

/** `fixed`: giữ cỡ gốc (ô đặt vật); còn lại thì vật thấp được phóng đôi cho dễ thấy. Vật truyện mà thao tác này cầm, vẽ ở cỡ gốc rồi phóng bằng CSS. null = chưa có hình, nơi gọi giữ ô cũ. */
export function heldProp(app: App, interactionId: string, fixed = false): Held | null {
  const id = storyPropOf(interactionId);
  if (!id || !isStoryProp(id)) return null;
  const [w, tall] = storyPropSize(id);
  const width = w + PAD * 2;
  const height = tall + PAD * 2;
  const el = h('canvas', { cls: 'held', attrs: { width: String(width), height: String(height), 'aria-hidden': 'true', 'data-prop': id } });
  if (tall <= 28 && !fixed) el.style.setProperty('--k', '2');
  el.style.setProperty('--w', String(width));
  el.style.setProperty('--h', String(height));
  const ctx = el.getContext('2d');
  const tone = storyTone(app.palette, id);
  let shown = -1;
  const show = (meter: number) => {
    // 24 nấc là đủ mượt cho vật vài chục pixel; không vẽ lại mỗi khung hình.
    const m = Math.round(Math.max(0, Math.min(1, meter)) * 24) / 24;
    if (!ctx || m === shown) return;
    shown = m;
    el.dataset.meter = m.toFixed(2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.translate(width / 2, height - PAD);
    drawStoryProp(ctx, id, w, tall, tone, { phase: 'idle', tick: 0, meter: m });
  };
  show(0);
  return { el, id, show };
}
