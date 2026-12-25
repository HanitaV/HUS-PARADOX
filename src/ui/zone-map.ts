/** Bản đồ khu phóng to kèm chú giải, mở từ màn tạm dừng. */
import type { App } from '../app/app';
import type { ZoneMapView } from '../contract/zone';
import { t } from '../i18n';
import { GLYPH, type NavKind } from '../render/nav-marks';
import { button, h, svg } from './dom';
import type { Layer } from './layers';
import { badge, drawMap, glyph } from './minimap';
import { routeOf } from './nav';

const KINDS: readonly NavKind[] = ['door', 'exit', 'ally', 'side', 'shortcut', 'shop', 'rest'];

function legend(): HTMLElement {
  const row = (id: string, ...parts: SVGElement[]) => h('li', { attrs: { 'data-id': id } }, svg('svg', { viewBox: '-1 -1 14 10', 'aria-hidden': 'true' }, ...parts), h('span', { key: `ui.map.${id}` }));
  const cell = (cls: string) => svg('rect', { x: 0.5, y: 0.5, width: 11, height: 7, class: cls });
  return h('ul', { cls: 'map-legend' },
    row('at', cell('at'), svg('path', { d: 'M6 1.5l2.5 2.5l-2.5 2.5l-2.5 -2.5z', class: 'glyph dark' })),
    row('unknown', cell('unknown'), glyph(GLYPH.unknown, 3.25, 1.25, 5.5, 'ask')),
    row('way', svg('path', { d: 'M0 4H12', class: 'link way' })),
    ...KINDS.map((k) => row(k, cell('seen'), glyph(GLYPH[k], 3, 1, 6))),
    row('locked', cell('seen'), ...badge('locked', 3.5, 1.5)),
    row('done', cell('seen'), ...badge('done', 3.5, 1.5)));
}

export function openZoneMap(app: App, z: ZoneMapView): Promise<void> {
  return new Promise((resolve) => {
    app.audio.play('ui.confirm');
    const route = app.settings.guide && z.goal !== undefined ? routeOf(z, z.at, z.goal) : [];
    const map = drawMap(z, route, true);
    // Vừa ô chứa 400×96u mà không phóng quá ba lần.
    const k = Math.min(3, 400 / Number(map.dataset['w']), 96 / Number(map.dataset['h']));
    map.style.width = `calc(var(--u) * ${Math.round(Number(map.dataset['w']) * k)})`;
    const goal = z.cells.find((c) => c.i === z.goal);
    const close = () => { app.audio.play('ui.back'); app.layers.pop(layer); resolve(); };
    const layer: Layer = {
      id: 'zone-map',
      root: h('div', { cls: 'overlay opaque' }, h('section', { cls: 'panel wide zone-map', attrs: { role: 'dialog', 'aria-modal': 'true' } },
        h('header', { cls: 'head' }, h('h2', { key: 'ui.map.title' }), button('ui.back', close)),
        h('div', { cls: 'map-view', aria: 'a11y.minimap', attrs: { role: 'img' } }, map),
        goal?.labelKey ? h('p', { cls: 'map-goal' }, h('span', { key: 'ui.hud.nav_goal', params: { place: t(goal.labelKey) } })) : null,
        legend())),
      onNav: (a, repeat) => {
        if (a !== 'back' && a !== 'pause') return false;
        if (!repeat) close();
        return true;
      },
    };
    app.layers.push(layer);
  });
}
