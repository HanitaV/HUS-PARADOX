import { Btn } from '../../contract/sim';
import type { App } from '../../app/app';
import { h, setKey } from '../dom';
import { heldProp } from './held';
import { outcomeOf, type ManipFactory } from './kit';

const HOLD_MS = 1500;

export function ringButton(key: string): HTMLButtonElement {
  return h('button', { cls: 'btn ringbtn', attrs: { type: 'button' } }, h('span', { cls: 'ring' }), h('span', { key }));
}
/** Nút có đang bị con trỏ giữ không. */
function trackPointer(btn: HTMLElement): () => boolean {
  let down = false;
  btn.addEventListener('pointerdown', () => { down = true; });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, () => { down = false; });
  return () => down;
}

/** Vòng giữ trên một nút: gọi mỗi khung hình, trả true đúng một lần khi giữ đủ. Phím đang giữ từ trước không tính. */
export function holdRing(app: App, btn: HTMLElement, need: number, show?: (progress: number) => void): (dt: number) => boolean {
  const pointer = trackPointer(btn);
  let ms = 0;
  let armed = false;
  let over = false;
  return (dt) => {
    if (over) return false;
    const held = (document.activeElement === btn && app.input.confirmHeld()) || pointer();
    if (!held) armed = true;
    const on = armed && held;
    ms = on ? ms + dt : Math.max(0, ms - dt * 3);
    btn.classList.toggle('holding', on);
    btn.style.setProperty('--p', String(Math.min(1, ms / need)));
    show?.(Math.min(1, ms / need));
    return (over = ms >= need);
  };
}

/** Giữ đủ lâu; nhả ra thì vòng lùi về, coi như đổi ý. */
export const hold: ManipFactory = ({ app, spec, done }) => {
  const btn = ringButton('ui.ix.hold');
  const art = heldProp(app, spec.id);
  const ring = holdRing(app, btn, spec.holdMs ?? HOLD_MS, art?.show);
  return {
    el: h('div', { cls: 'device' }, art?.el ?? null, btn),
    onNav: (a) => a === 'confirm' && document.activeElement === btn,
    frame(dt) {
      if (ring(dt)) done(outcomeOf(spec));
    },
  };
};

/** Người thứ nhất giữ → đổi người → người thứ hai giữ tiếp. Nhả trước khi đổi thì tuột tay, làm lại nhịp đó. */
export const pairHold: ManipFactory = ({ app, spec, done }) => {
  const labels = [spec.targets?.[0]?.labelKey ?? 'ui.ix.first_hand', spec.targets?.[1]?.labelKey ?? 'ui.ix.second_hand'];
  const hands = labels.map((k) => ringButton(k));
  const holding = hands.map((b) => trackPointer(b));
  const swap = h('button', { cls: 'btn', key: 'ui.ix.swap', attrs: { type: 'button' }, click: () => doSwap() });
  const status = h('p', { cls: 'reason', attrs: { role: 'status' } });
  const need = spec.holdMs ?? HOLD_MS;
  const art = heldProp(app, spec.id);
  let phase: 'first' | 'swap' | 'second' | 'over' = 'first';
  let ms = 0;
  let armed = false;

  const enter = (p: typeof phase) => {
    phase = p;
    ms = 0;
    armed = false;
    swap.disabled = p !== 'swap';
    (hands[0] as HTMLButtonElement).disabled = p !== 'first';
    (hands[1] as HTMLButtonElement).disabled = p !== 'second';
    setKey(status, p === 'first' ? 'ui.ix.pair_first' : p === 'swap' ? 'ui.ix.pair_swap' : 'ui.ix.pair_second');
    (p === 'swap' ? swap : p === 'first' ? hands[0] : hands[1])?.focus();
  };
  const doSwap = () => {
    if (phase !== 'swap') return;
    app.audio.play('tag');
    enter('second');
  };
  queueMicrotask(() => enter('first'));
  return {
    el: h('div', { cls: 'device' }, art?.el ?? null, h('div', { cls: 'pair hands' }, hands[0] as Node, swap, hands[1] as Node), status),
    onNav: (a) => a === 'confirm' && phase !== 'swap' && hands.includes(document.activeElement as HTMLButtonElement),
    frame(dt) {
      if (phase === 'over') return;
      if (phase === 'swap') {
        if (app.input.heldMask() & Btn.Tag) doSwap();
        return;
      }
      const i = phase === 'first' ? 0 : 1;
      const btn = hands[i] as HTMLButtonElement;
      const on = (document.activeElement === btn && app.input.confirmHeld()) || (holding[i]?.() ?? false);
      if (!on) armed = true;
      ms = on && armed ? ms + dt : Math.max(0, ms - dt * 3);
      btn.classList.toggle('holding', on && armed);
      btn.style.setProperty('--p', String(Math.min(1, ms / need)));
      art?.show((i + Math.min(1, ms / need)) / 2);
      if (ms < need) return;
      app.audio.play('ui.match');
      if (phase === 'first') enter('swap');
      else {
        phase = 'over';
        done(outcomeOf(spec));
      }
    },
  };
};
