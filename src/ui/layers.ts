import type { NavAction } from '../input/input';

export interface Layer {
  /** ID kỹ thuật của màn hình, e2e đọc qua data-screen. */
  id: string;
  root: HTMLElement;
  /** Trả true nếu đã tự xử lý. */
  onNav?(a: NavAction, repeat: boolean): boolean;
  frame?(dt: number): void;
}

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [tabindex="0"]';

/** Một màn nền + chồng lớp phủ. Chỉ lớp trên cùng nhận điều khiển. */
export class Layers {
  private stack: { layer: Layer; restore: Element | null }[] = [];
  constructor(private readonly host: HTMLElement) {}

  get top(): Layer | null {
    return this.stack[this.stack.length - 1]?.layer ?? null;
  }
  ids(): string[] {
    return this.stack.map((s) => s.layer.id);
  }

  show(layer: Layer): void {
    for (const s of this.stack) s.layer.root.remove();
    this.stack = [];
    this.push(layer);
  }

  push(layer: Layer): void {
    const restore = document.activeElement;
    for (const s of this.stack) s.layer.root.inert = true;
    layer.root.classList.add('layer');
    layer.root.dataset.screen = layer.id;
    this.host.append(layer.root);
    this.stack.push({ layer, restore });
    this.focusFirst();
  }

  pop(layer: Layer): void {
    const i = this.stack.findIndex((s) => s.layer === layer);
    if (i < 0) return;
    const [gone] = this.stack.splice(i, 1);
    layer.root.remove();
    const top = this.top;
    if (top) top.root.inert = false;
    const back = gone?.restore;
    if (back instanceof HTMLElement && back.isConnected && top?.root.contains(back)) back.focus();
    else this.focusFirst();
  }

  frame(dt: number): void {
    for (const s of [...this.stack]) s.layer.frame?.(dt);
  }

  focusables(): HTMLElement[] {
    const root = this.top?.root;
    if (!root) return [];
    return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((e) => e.offsetParent !== null);
  }

  focusFirst(): void {
    const root = this.top?.root;
    const preferred = root?.querySelector<HTMLElement>('[data-autofocus]');
    (preferred ?? this.focusables()[0])?.focus();
  }

  nav(a: NavAction, repeat: boolean): void {
    const top = this.top;
    if (!top || top.onNav?.(a, repeat)) return;
    const active = document.activeElement;
    const inside = active instanceof HTMLElement && top.root.contains(active) ? active : null;
    if (a === 'confirm') {
      if (repeat) return;
      if (inside) inside.click();
      else this.focusFirst();
    } else if (a === 'up' || a === 'down' || a === 'left' || a === 'right') {
      if (inside instanceof HTMLInputElement && inside.type === 'range' && (a === 'left' || a === 'right')) {
        if (a === 'left') inside.stepDown();
        else inside.stepUp();
        inside.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      if (inside) this.move(inside, a);
      else this.focusFirst();
    }
  }

  /** Nhảy tới nút gần nhất theo hướng; hết đường dọc thì vòng lại. */
  private move(from: HTMLElement, dir: 'up' | 'down' | 'left' | 'right'): void {
    const r = from.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let best: HTMLElement | null = null;
    let bestScore = Infinity;
    const list = this.focusables();
    for (const el of list) {
      if (el === from) continue;
      const q = el.getBoundingClientRect();
      const dx = q.left + q.width / 2 - cx;
      const dy = q.top + q.height / 2 - cy;
      const along = dir === 'left' ? -dx : dir === 'right' ? dx : dir === 'up' ? -dy : dy;
      if (along <= 1) continue;
      const horizontal = dir === 'left' || dir === 'right';
      // Lệch ngang chỉ tính phần không chồng nhau, để hàng nút rộng hẹp khác nhau vẫn đi thẳng.
      const gap = horizontal
        ? Math.max(0, q.top - r.bottom, r.top - q.bottom)
        : Math.max(0, q.left - r.right, r.left - q.right);
      if (horizontal && gap > 0) continue;
      const score = along + gap * 2 + Math.abs(horizontal ? dy : dx) * 0.1;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    if (!best && (dir === 'up' || dir === 'down')) best = (dir === 'down' ? list[0] : list[list.length - 1]) ?? null;
    if (best) {
      best.focus();
      best.scrollIntoView({ block: 'nearest' });
    }
  }
}
