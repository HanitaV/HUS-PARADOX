import type { App } from '../app/app';
import { TOOL_SLOTS, offers, resonance, trade, type Bag, type Offer } from '../app/market';
import { t } from '../i18n';
import { ask } from './dialogs';
import { button, h, setKey } from './dom';
import type { Layer } from './layers';

/** Quầy đổi đồ trong khu. Trả túi đồ sau khi rời quầy; chưa ghi gì xuống đĩa. */
export function openMarket(app: App, o: { titleKey: string; bag: Bag; flask: boolean; drawScene: (dt: number) => void }): Promise<Bag> {
  return new Promise((resolve) => {
    const cat = app.catalog;
    let bag = o.bag;
    let busy = false;
    const nameKey = (id: string) => (id.startsWith('tool.') ? cat.tool(id)?.nameKey : cat.upgrade(id)?.nameKey) ?? 'name.unknown';
    const money = h('p', { cls: 'money', attrs: { 'aria-live': 'polite' } });
    const carry = h('p', { cls: 'hint' });
    const body = h('div', { cls: 'scroll market' });

    /** Món này cộng hưởng với gì: dụng cụ thì đếm nâng cấp đang có, nâng cấp thì xem dụng cụ đang cầm. */
    const effects = ({ id, kind }: Offer): HTMLElement[] => {
      if (kind === 'tool') {
        const r = resonance(cat, id, bag.upgrades);
        return [r?.descKey ? h('span', { cls: 'res', key: 'ui.market.res_tool', params: { need: r.need, have: r.have, text: t(r.descKey) } }) : h('span', { cls: 'res', key: 'ui.market.res_plain' })];
      }
      const up = cat.upgrade(id);
      const curse = up?.cursed && up.costKey ? [h('span', { cls: 'cost', key: 'ui.market.curse', params: { text: t(up.costKey) } })] : [];
      if (bag.upgrades.includes(id)) return curse;
      return [...curse, ...bag.tools.flatMap((tool) => {
        const now = resonance(cat, tool, bag.upgrades);
        const then = resonance(cat, tool, [...bag.upgrades, id]);
        if (!now || !then || then.have === now.have || now.have >= now.need) return [];
        const name = t(nameKey(tool));
        return [then.have >= then.need && then.descKey
          ? h('span', { cls: 'res', key: 'ui.market.res_up_now', params: { name, text: t(then.descKey) } })
          : h('span', { cls: 'res', key: 'ui.market.res_up', params: { name, have: then.have, need: then.need } })];
      })];
    };
    const take = async (offer: Offer) => {
      if (busy) return;
      if (offer.state !== 'ready') return app.audio.play('ui.denied');
      busy = true;
      let drop: string | undefined;
      const name = t(nameKey(offer.id));
      if (offer.kind === 'tool' && bag.tools.length >= TOOL_SLOTS) {
        const pick = await ask<string>(app, {
          id: 'market-slot', titleKey: 'ui.market.slot_title', cancel: '', body: h('p', { cls: 'hint', key: 'ui.market.slot_hint' }),
          options: [...bag.tools.map((id) => ({ id, key: 'ui.market.slot', params: { name: t(nameKey(id)) } })), { id: '', key: 'ui.cancel' }],
        });
        drop = pick || undefined;
      } else if (offer.price > 0) {
        const ok = await ask(app, {
          id: 'confirm-buy', titleKey: 'meta.ui.confirm', params: { cost: offer.price, name }, cancel: 'no',
          options: [{ id: 'no', key: 'ui.cancel' }, { id: 'yes', key: 'meta.ui.btn_buy' }],
        });
        if (ok !== 'yes') { busy = false; return render(offer.id); }
      }
      const next = trade(cat, bag, offer.id, drop);
      if (next) bag = next; // hàng đổi trạng thái và số trang đổi ngay trên màn, không cần thông báo che hàng
      busy = false;
      render(offer.id);
    };
    const render = (focus?: string) => {
      setKey(money, 'meta.ui.currency', { count: bag.currency });
      if (bag.tools.length) setKey(carry, 'ui.market.carry', { tools: bag.tools.map((id) => t(nameKey(id))).join(' · ') });
      else setKey(carry, 'ui.market.carry_none');
      const list = offers(cat, bag);
      body.replaceChildren(...(list.length ? list.map((offer) => {
        const descKey = offer.kind === 'tool' ? cat.tool(offer.id)?.descKey : cat.upgrade(offer.id)?.descKey;
        const note = offer.state === 'owned' ? 'ui.market.owned' : offer.price === 0 ? 'ui.market.back' : offer.state === 'poor' ? 'meta.ui.poor' : 'meta.ui.btn_buy';
        return h('button', {
          cls: `btn item-row ${offer.state}`, click: () => void take(offer),
          attrs: { type: 'button', 'data-id': offer.id, 'data-state': offer.state, 'aria-disabled': String(offer.state !== 'ready') },
        }, h('strong', { key: nameKey(offer.id) }), offer.price ? h('span', { cls: 'price', key: 'meta.ui.cost', params: { cost: offer.price } }) : h('span'),
        h('span', { cls: 'desc', key: descKey ?? 'name.unknown' }), h('span', { cls: 'state', key: note }), ...effects(offer));
      }) : [h('p', { key: 'ui.market.empty' })]));
      const target = body.querySelector<HTMLElement>(focus ? `[data-id="${focus}"]` : '[data-id]');
      target?.focus();
      target?.scrollIntoView({ block: 'nearest' });
    };
    const close = () => {
      app.audio.play('ui.back');
      app.input.clear();
      resolve(bag);
    };
    const layer: Layer = {
      id: 'market',
      root: h('main', { cls: 'stage center' }, h('section', { cls: 'panel wide market-panel' },
        h('header', { cls: 'head' }, h('h2', { key: o.titleKey }), money, button('meta.ui.btn_back', close, { attrs: { 'data-id': 'leave' } })),
        carry, o.flask ? h('p', { cls: 'hint', key: 'ui.market.flask' }) : null, body)),
      onNav: (a, repeat) => {
        if ((a !== 'back' && a !== 'pause') || repeat) return false;
        close();
        return true;
      },
      frame: o.drawScene,
    };
    app.captions.clear(); // phụ đề của trận vừa rồi sẽ che tên quầy
    app.layers.show(layer);
    render();
  });
}
