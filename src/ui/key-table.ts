import type { App } from '../app/app';
import type { BtnName } from '../input/bindings';
import { codeLabel } from '../input/labels';
import { t } from '../i18n';
import { button, h } from './dom';
import type { Layer } from './layers';

const GROUPS: readonly (readonly [key: string, names: readonly BtnName[]])[] = [
  ['ui.keys.move', ['Left', 'Right', 'Up', 'Down', 'Jump', 'Interact']],
  ['ui.keys.attack', ['Attack', 'Skill1', 'Skill2', 'Ultimate']],
  ['ui.keys.defend', ['Dodge', 'Guard']],
  ['ui.keys.team', ['Tag', 'Assist']],
  ['ui.keys.tool', ['Tool', 'ToolSwap']],
];

/** Mọi phím đang gán, theo nhóm: bàn phím người 1 (và người 2 khi chơi hai người) và tay cầm. */
export function openKeyTable(app: App): Promise<void> {
  return new Promise((resolve) => {
    app.audio.play('ui.confirm');
    const two = app.input.mode === 'duel';
    const keys = (codes: readonly string[]) => h('td', {}, ...codes.filter(Boolean).map((c) => kbd(codeLabel(c))));
    const kbd = (text: string): HTMLElement => { const el = h('kbd'); el.textContent = text; return el; };
    const row = (name: string, ...cells: HTMLElement[]) => h('tr', {}, h('th', { key: name, attrs: { scope: 'row' } }), ...cells);
    const table = h('table', { cls: 'keytable' },
      h('thead', {}, h('tr', {}, h('td'), h('th', { key: two ? 'ui.keys.player1' : 'ui.keys.keyboard' }), two ? h('th', { key: 'ui.keys.player2' }) : null, h('th', { key: 'ui.keys.pad' }))),
      ...GROUPS.map(([key, names]) => h('tbody', {}, h('tr', { cls: 'group' }, h('th', { key, attrs: { colspan: two ? '4' : '3', scope: 'colgroup' } })),
        ...names.map((n) => row(`settings.btn.${n}`, keys(app.input.keysOf(0)?.[n] ?? []), ...(two ? [keys(app.input.keysOf(1)?.[n] ?? [])] : []), h('td', {}, kbd(t(`key.pad.${n}`))))))),
      h('tbody', {}, h('tr', { cls: 'group' }, h('th', { key: 'ui.keys.other', attrs: { colspan: two ? '4' : '3', scope: 'colgroup' } })),
        two ? null : row('settings.journalKey', keys([app.input.journalKey]), h('td', {}, kbd(t('ui.pad.select')))),
        row('ui.pause.title', keys(['Escape']), ...(two ? [h('td')] : []), h('td', {}, kbd(t('ui.pad.start'))))));
    const close = () => { app.audio.play('ui.back'); app.layers.pop(layer); resolve(); };
    const scroll = h('div', { cls: 'scroll keys-scroll', attrs: { tabindex: '0', 'data-autofocus': '' }, aria: 'ui.keys.title' }, table);
    const layer: Layer = {
      id: 'keys',
      root: h('div', { cls: 'overlay' }, h('section', { cls: 'panel wide', attrs: { role: 'dialog', 'aria-modal': 'true' } },
        h('header', { cls: 'head' }, h('h2', { key: 'ui.keys.title' }), button('ui.back', close)), h('p', { cls: 'hint', key: 'ui.keys.change' }), scroll)),
      onNav: (a, repeat) => {
        if (a === 'back' || a === 'pause') { if (!repeat) close(); return true; }
        if ((a === 'up' || a === 'down') && document.activeElement === scroll) {
          const before = scroll.scrollTop;
          scroll.scrollTop += (a === 'down' ? 1 : -1) * scroll.clientHeight * 0.4;
          return a === 'down' || before > 0;
        }
        return false;
      },
    };
    app.layers.push(layer);
  });
}
