import { h } from '../dom';
import { heldProp } from './held';
import { clamp, outcomeOf, type ManipFactory } from './kit';

/** Đưa vật tới một trong các chỗ trống: kéo thả, bấm vào chỗ, hoặc trái/phải rồi xác nhận. */
export const placeItem: ManipFactory = ({ app, spec, done }) => {
  const targets = spec.targets ?? [];
  const art = heldProp(app, spec.id, true);
  const item = h('div', { cls: `item${art ? ' drawn' : ''}`, attrs: { 'aria-hidden': 'true' } }, art?.el ?? null);
  let over = false;
  const drop = (i: number) => {
    const target = targets[i];
    if (over || !target || target.disabledReasonKey) return;
    over = true;
    app.audio.play('ui.stamp');
    slots[i]?.append(item);
    item.style.translate = '';
    item.classList.add('set');
    done(outcomeOf(spec, target));
  };
  const reason = h('p', { cls: 'reason', attrs: { role: 'status' } });
  const slots = targets.map((target, i) => {
    const why = target.disabledReasonKey;
    const el = h('button', {
      cls: `btn slot${why ? ' locked' : ''}`, attrs: { type: 'button', ...(why ? { 'aria-disabled': 'true' } : {}) },
      click: () => drop(i),
    }, h('span', { cls: 'gap' }), h('span', { key: target.labelKey }));
    const explain = () => reason.replaceChildren(...(why ? [h('span', { key: why })] : []));
    el.addEventListener('focus', () => { explain(); if (!over && !drag) hover(el); });
    el.addEventListener('pointerenter', explain);
    return el;
  });
  const tray = h('div', { cls: 'tray' }, item);
  const el = h('div', { cls: `device place${art ? ' drawn' : ''}` }, tray, h('div', { cls: 'slots' }, ...slots), reason);
  /** Vật lơ lửng phía trên chỗ đang chọn để thấy trước sẽ đặt ở đâu. */
  const hover = (slot: HTMLElement) => {
    const a = tray.getBoundingClientRect();
    const b = slot.getBoundingClientRect();
    item.style.translate = `${b.left + b.width / 2 - a.left - a.width / 2}px 0`;
  };
  let drag: { x: number; y: number } | null = null;
  item.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    item.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY };
  });
  item.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const lim = innerWidth;
    item.style.translate = `${clamp(e.clientX - drag.x, -lim, lim)}px ${clamp(e.clientY - drag.y, -lim, lim)}px`;
  });
  item.addEventListener('pointerup', (e) => {
    if (!drag) return;
    drag = null;
    const i = slots.findIndex((s) => {
      const r = s.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (i >= 0) drop(i);
    if (!over) item.style.translate = '';
  });
  return { el };
};
