import type { App } from '../app/app';
import type { ZoneMapView } from '../contract/zone';
import { resonance } from '../app/market';
import { bySubject } from './action-bar';
import { button, h } from './dom';
import type { Layer } from './layers';
import { unitTag } from './unit-tag';

export interface Loadout { members: readonly string[]; tools: readonly string[]; upgrades: readonly string[]; /** Bản đồ lúc tạm dừng, khi đang ở khu rộng. */ zone?: ZoneMapView }
/** ly, hoa, sinh: ba tờ nháp còn lại của Đạt, cùng phím chiêu một. Ô chiêu không phải nút bấm riêng (nối đòn, đòn trên không) thì khỏi liệt kê hết: chỉ giữ thứ người chơi chủ động dùng. */
const SLOTS = ['attack', 'skill1', 'swap', 'ly', 'hoa', 'sinh', 'skill2', 'recall', 'ultimate', 'assist', 'passive'] as const;
/** Chiêu bấm lại cùng phím với chiêu chính: nhãn phím lấy theo chiêu đó. */
const KEY_OF: Readonly<Record<string, string>> = { ly: 'skill1', hoa: 'skill1', sinh: 'skill1', swap: 'skill1', recall: 'skill2' };

/** Danh sách đầy đủ chiêu, dụng cụ, nâng cấp đang có; mở từ màn tạm dừng. */
export function openLoadout(app: App, o: Loadout): Promise<void> {
  return new Promise((resolve) => {
    const cat = app.catalog;
    const row = (nameKey: string, descKey: string, extra: (Node | null)[] = [], id = ''): HTMLElement =>
      h('div', { cls: 'load-row', attrs: { tabindex: '0', 'data-id': id } }, h('strong', { key: nameKey }), h('span', { cls: 'desc', key: descKey }), ...extra);
    const members = o.members.flatMap((id) => {
      const f = cat.fighter(id);
      if (!f) return [];
      return [h('h3', { key: f.nameKey }, unitTag(cat, id)), ...SLOTS.flatMap((slot) => {
        const move = f.moves[slot];
        return move ? [row(move, `${move}.desc`, [h('span', { cls: 'state', key: `ui.load.slot.${KEY_OF[slot] ?? slot}` })], move)] : [];
      })];
    });
    const tools = o.tools.flatMap((id) => {
      const tool = cat.tool(id);
      const res = resonance(cat, id, o.upgrades);
      return tool ? [row(tool.nameKey, tool.descKey, [res?.descKey ? h('span', { cls: 'res', key: res.descKey }) : null, res ? h('span', { cls: 'state', key: 'ui.load.count', params: { have: res.have, need: res.need } }) : null], id)] : [];
    });
    const upgrades = bySubject(cat, o.upgrades).flatMap((g) => [h('h4', { key: `ui.subject.${g.id}` }), ...g.ids.flatMap((id) => {
      const u = cat.upgrade(id);
      return u ? [row(u.nameKey, u.descKey, u.cursed && u.costKey ? [h('span', { cls: 'cost', key: u.costKey })] : [], id)] : [];
    })]);
    const close = () => { app.audio.play('ui.back'); app.layers.pop(layer); resolve(); };
    const layer: Layer = {
      id: 'loadout',
      root: h('div', { cls: 'overlay opaque' }, h('section', { cls: 'panel wide market-panel', attrs: { role: 'dialog', 'aria-modal': 'true' } },
        h('header', { cls: 'head' }, h('h2', { key: 'ui.pause.loadout' }), button('ui.back', close)),
        h('div', { cls: 'scroll market load' }, ...members,
          h('h3', { key: 'ui.load.tools' }), ...(tools.length ? tools : [h('p', { cls: 'hint', key: 'ui.market.carry_none' })]),
          h('h3', { key: 'ui.load.upgrades' }), ...(upgrades.length ? upgrades : [h('p', { cls: 'hint', key: 'ui.load.no_upgrades' })])))),
      onNav: (a, repeat) => {
        if ((a !== 'back' && a !== 'pause') || repeat) return false;
        close();
        return true;
      },
    };
    app.layers.push(layer);
  });
}
