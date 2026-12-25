import { lookup } from '../gfx';
import { actionIcon } from './action-icons';
import { h } from './dom';

/**
 * Hình của một khóa tài sản, chép ra canvas riêng ở cỡ gốc (khung trong kho dùng chung với renderer, không gắn thẳng vào DOM).
 * null = chưa có hình, hoặc kho đang nạp: nơi gọi giữ hình chung và hỏi lại ở lần cập nhật sau.
 */
export function iconCanvas(key: string): HTMLCanvasElement | null {
  const f = key ? lookup(key) : null;
  if (!f) return null;
  const c = h('canvas', { attrs: { width: String(f.entry.w), height: String(f.entry.h), 'aria-hidden': 'true' } });
  c.getContext('2d')?.drawImage(f.image, 0, 0);
  return c;
}

/** Một chỗ hiện hình: chưa có tệp thì dùng hình nét chung, và mỗi lần `show` lại hỏi kho cho tới khi có. */
export class LazyIcon {
  /** Hình chung đang hiện, và khóa tài sản đã vẽ xong (null: đang dùng hình chung). */
  private icon = '';
  private art: string | null = null;
  constructor(readonly root: HTMLElement) {}
  /** `asset`: khóa trong kho hình; `icon`: tên trong action-icons.ts. */
  show(asset: string, icon: string): void {
    if (this.art !== null && this.art === asset) return;
    const own = iconCanvas(asset);
    if (own) {
      this.art = asset;
      this.icon = '';
      this.root.replaceChildren(own);
    } else if (this.art !== null || icon !== this.icon) {
      this.art = null;
      this.icon = icon;
      this.root.replaceChildren(actionIcon(icon));
    }
  }
}
