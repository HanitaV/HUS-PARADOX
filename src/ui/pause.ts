import type { App } from '../app/app';
import type { ZoneMapView } from '../contract/zone';
import { button, h } from './dom';
import { openKeyTable } from './key-table';
import type { Layer } from './layers';
import { openLoadout, type Loadout } from './loadout';
import { openSettings } from './settings-screen';
import { openZoneMap } from './zone-map';

const HELP = ['ui.help.move', 'ui.help.attack', 'ui.help.skill', 'ui.help.defend', 'ui.help.team', 'ui.help.tool', 'ui.help.flask', 'ui.help.ultimate'];

export function openPause(app: App, o: { restart?: boolean; copy?: () => Promise<void>; why?: 'user' | 'blur' | 'pad'; load?: Loadout; /** Chữ của nút thoát khi thoát không về menu chính. */ quitKey?: string; extra?: { id: string; key: string; open: () => Promise<void> }[] }): Promise<'resume' | 'quit' | 'restart'> {
  return new Promise((resolve) => {
    app.audio.play('ui.back');
    const done = (r: 'resume' | 'quit' | 'restart') => {
      app.audio.play('ui.confirm');
      app.layers.pop(layer);
      resolve(r);
    };
    const list = h('div', { cls: 'stack' },
      button('ui.pause.resume', () => done('resume')),
      o.restart ? button('ui.pause.restart', () => done('restart')) : null,
      o.load ? button('ui.pause.loadout', () => void openLoadout(app, o.load as Loadout), { attrs: { 'data-id': 'loadout' } }) : null,
      o.load?.zone ? button('ui.map.title', () => void openZoneMap(app, o.load?.zone as ZoneMapView), { attrs: { 'data-id': 'zone-map' } }) : null,
      ...(o.extra ?? []).map((x) => button(x.key, () => void x.open(), { attrs: { 'data-id': x.id } })),
      button('ui.keys.title', () => void openKeyTable(app), { attrs: { 'data-id': 'keys' } }),
      o.copy ? button('ui.pause.copy', () => void o.copy?.()) : null,
      button('ui.menu.settings', () => void openSettings(app).then(fillHelp)),
      button(o.quitKey ?? 'ui.pause.quit', () => done('quit')));
    const help = h('div', { cls: 'help' });
    const fillHelp = () => help.replaceChildren(...HELP.map((key) => h('p', { key, ...(key === 'ui.help.ultimate' ? { params: { cost: app.catalog.rules.ultimate } } : {}) })));
    fillHelp();
    const layer: Layer = {
      id: 'pause',
      root: h('div', { cls: 'overlay' }, h('section', { cls: 'panel split', attrs: { role: 'dialog', 'aria-modal': 'true' } },
        h('h2', { key: o.why === 'pad' ? 'ui.pause.pad_lost' : 'ui.pause.title' }), list, help)),
      onNav: (a, repeat) => {
        if ((a !== 'back' && a !== 'pause') || repeat) return false;
        done('resume');
        return true;
      },
    };
    app.layers.push(layer);
  });
}
