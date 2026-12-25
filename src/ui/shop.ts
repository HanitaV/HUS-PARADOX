import type { App } from '../app/app';
import type { UnlockSpec } from '../contract/zone';
import { buy, shownUnlocks, unlockState } from '../app/loop';
import type { Profile } from '../app/profile';
import { t } from '../i18n';
import { ask } from './dialogs';
import { button, h, setKey } from './dom';
import type { Layer } from './layers';

/** Cây nông theo `requires`: gốc trước, con đứng ngay dưới cha và lùi vào. */
function tree(list: readonly UnlockSpec[]): { u: UnlockSpec; depth: number }[] {
  const out: { u: UnlockSpec; depth: number }[] = [];
  const add = (u: UnlockSpec, depth: number) => {
    out.push({ u, depth });
    for (const c of list) if (c.requires?.[0] === u.id) add(c, depth + 1);
  };
  for (const u of list) if (!u.requires?.length) add(u, 0);
  return out;
}

export function openShop(app: App, profile: Profile, save: () => void): Promise<void> {
  return new Promise((resolve) => {
    const list = shownUnlocks(app.db, profile);
    const money = h('p', { cls: 'money', attrs: { 'aria-live': 'polite' } });
    const body = h('div', { cls: 'scroll shop' });
    const close = () => {
      app.audio.play('ui.back');
      app.layers.pop(layer);
      resolve();
    };
    const render = (focus: string) => {
      setKey(money, 'meta.ui.currency', { count: profile.currency });
      const rows = tree(list).map(({ u, depth }) => {
        const state = unlockState(u, profile);
        const need = list.find((x) => x.id === u.requires?.find((r) => !profile.unlocks.includes(r)));
        const note = state === 'owned' ? h('span', { cls: 'state', key: 'meta.ui.owned' })
          : state === 'locked' ? h('span', { cls: 'state', key: 'meta.ui.locked', params: { name: need ? t(need.nameKey) : t('name.unknown') } })
            : state === 'poor' ? h('span', { cls: 'state', key: 'meta.ui.poor' })
              : h('span', { cls: 'state', key: 'meta.ui.btn_buy' });
        const el = h('button', {
          cls: `btn item-row ${state}`, attrs: { type: 'button', 'data-id': u.id, 'data-state': state, 'aria-disabled': String(state !== 'ready') },
          click: () => void (async () => {
            if (state !== 'ready') return app.audio.play('ui.denied');
            const ok = await ask(app, {
              id: 'confirm-buy', titleKey: 'meta.ui.confirm', params: { cost: u.cost, name: t(u.nameKey) }, cancel: 'no',
              options: [{ id: 'no', key: 'ui.cancel' }, { id: 'yes', key: 'meta.ui.btn_buy' }],
            });
            if (ok === 'yes' && buy(u, profile)) {
              save();
              app.toasts.show('meta.ui.bought');
            }
            render(u.id);
          })(),
        }, h('strong', { key: u.nameKey }), h('span', { cls: 'price', key: 'meta.ui.cost', params: { cost: u.cost } }),
        h('span', { cls: 'desc', key: u.descKey }), note);
        el.style.marginLeft = `calc(var(--u) * ${depth * 12})`;
        return el;
      });
      body.replaceChildren(...(rows.length ? rows : [h('p', { key: 'meta.ui.empty' })]));
      const target = body.querySelector<HTMLElement>(`[data-id="${focus}"]`);
      target?.focus();
      target?.scrollIntoView({ block: 'nearest' });
    };
    const layer: Layer = {
      id: 'shop',
      root: h('div', { cls: 'overlay opaque' }, h('section', { cls: 'panel wide', attrs: { role: 'dialog', 'aria-modal': 'true' } },
        h('header', { cls: 'head' }, h('h2', { key: 'meta.ui.title' }), money, button('meta.ui.btn_back', close)),
        h('p', { cls: 'hint', key: 'meta.ui.hint' }), body)),
      onNav: (a) => {
        if (a !== 'back' && a !== 'pause') return false;
        close();
        return true;
      },
    };
    app.layers.push(layer);
    render(list[0]?.id ?? '');
  });
}
