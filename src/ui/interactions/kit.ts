import type { App } from '../../app/app';
import type { InteractionSpec } from '../../contract/story';
import type { NavAction } from '../../input/input';

export type Target = NonNullable<InteractionSpec['targets']>[number];

/** Một thao tác tay: tự dựng DOM/SVG vào `el`, gọi done(outcome) khi xong. */
export interface Manip {
  el: Element;
  onNav?(a: NavAction, repeat: boolean): boolean;
  frame?(dt: number): void;
}
export interface ManipCtx {
  app: App;
  spec: InteractionSpec;
  done: (outcome: string) => void;
}
export type ManipFactory = (c: ManipCtx) => Manip;

export const DONE = 'done';
export const outcomeOf = (spec: InteractionSpec, target?: Target): string => target?.outcome ?? spec.outcome ?? target?.id ?? DONE;
export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Tọa độ con trỏ trong viewBox của SVG. */
export function toLocal(root: SVGSVGElement, e: PointerEvent): { x: number; y: number } {
  const r = root.getBoundingClientRect();
  const box = root.viewBox.baseVal;
  return { x: ((e.clientX - r.left) / r.width) * box.width, y: ((e.clientY - r.top) / r.height) * box.height };
}

/** Kéo trên SVG: move nhận độ dời từ điểm bấm. */
export function draggable(root: SVGSVGElement, handle: Element, o: {
  start: () => void; move: (dx: number, dy: number) => void; end: () => void;
}): void {
  let from: { x: number; y: number } | null = null;
  handle.addEventListener('pointerdown', (ev) => {
    const e = ev as PointerEvent;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    from = toLocal(root, e);
    o.start();
  });
  handle.addEventListener('pointermove', (ev) => {
    if (!from) return;
    const p = toLocal(root, ev as PointerEvent);
    o.move(p.x - from.x, p.y - from.y);
  });
  const stop = () => {
    if (!from) return;
    from = null;
    o.end();
  };
  handle.addEventListener('pointerup', stop);
  handle.addEventListener('pointercancel', stop);
}
