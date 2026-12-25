import type { App } from '../app/app';
import type { Params } from '../i18n';
import { button, h } from './dom';
import type { Layer } from './layers';

let asked = 0;

/** Hộp chọn phủ lên màn hiện tại. Escape chọn mục `cancel`. */
export function ask<T extends string>(app: App, o: {
  id: string; titleKey: string; params?: Params; body?: Node;
  options: { id: T; key: string; params?: Params; danger?: boolean }[]; cancel: T;
}): Promise<T> {
  return new Promise((resolve) => {
    const done = (id: T) => {
      app.audio.play(id === o.cancel ? 'ui.back' : 'ui.confirm');
      app.layers.pop(layer);
      app.input.clear();
      resolve(id);
    };
    const id = `ask-${++asked}`; // hộp có thể mở chồng lên nhau
    const panel = h('section', { cls: 'panel dialog', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id } },
      h('h2', { key: o.titleKey, params: o.params, attrs: { id } }), o.body ?? null,
      h('div', { cls: 'stack' }, ...o.options.map((op) => button(op.key, () => done(op.id), { params: op.params, cls: op.danger ? 'danger' : '' }))));
    const layer: Layer = {
      id: o.id,
      root: h('div', { cls: 'overlay' }, panel),
      onNav: (a) => {
        if (a !== 'back' && a !== 'pause') return false;
        done(o.cancel);
        return true;
      },
    };
    app.layers.push(layer);
  });
}
