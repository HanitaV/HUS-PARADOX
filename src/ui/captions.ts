import { t } from '../i18n';
import { h } from './dom';

/** Phụ đề mô tả âm thanh, tối đa ba dòng; dòng trùng chỉ gia hạn. */
export class Captions {
  readonly root = h('div', { cls: 'captions', aria: 'a11y.captions', attrs: { role: 'log', 'aria-live': 'off' } });
  private rows = new Map<string, { el: HTMLElement; left: number }>();
  enabled = true;

  show(key: string): void {
    if (!this.enabled) return;
    const old = this.rows.get(key);
    if (old) {
      old.left = 1600;
      return;
    }
    if (this.rows.size >= 3) {
      const [first] = this.rows.keys();
      if (first) this.drop(first);
    }
    const el = h('div', { cls: 'caption' });
    el.textContent = t(key);
    this.root.append(el);
    this.rows.set(key, { el, left: 1600 });
  }
  private drop(key: string): void {
    this.rows.get(key)?.el.remove();
    this.rows.delete(key);
  }
  clear(): void {
    for (const k of [...this.rows.keys()]) this.drop(k);
  }
  frame(dt: number): void {
    for (const [k, r] of this.rows) if ((r.left -= dt) <= 0) this.drop(k);
  }
}

/** Thông báo ngắn (lỗi lưu, tay cầm, tải...). */
export class Toasts {
  readonly root = h('div', { cls: 'toasts', attrs: { role: 'status', 'aria-live': 'polite' } });
  private items: { el: HTMLElement; left: number }[] = [];
  show(key: string, params?: Record<string, string | number>): void {
    const el = h('div', { cls: key.startsWith('err.') ? 'toast error' : 'toast', key, params });
    this.root.append(el);
    this.items.push({ el, left: 5000 });
  }
  frame(dt: number): void {
    this.items = this.items.filter((i) => {
      i.left -= dt;
      if (i.left <= 0) i.el.remove();
      return i.left > 0;
    });
  }
}
