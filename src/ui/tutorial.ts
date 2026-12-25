import type { App } from '../app/app';
import type { Stage } from '../app/tutorial/data';
import { t } from '../i18n';
import { ask } from './dialogs';
import { button, h } from './dom';

/** Danh sách chặng. Trả id chặng, hoặc null khi quay ra. */
export function pickStage(app: App, stages: readonly Stage[], done: readonly string[], focus?: string): Promise<string | null> {
  return new Promise((resolve) => {
    const go = (id: string | null) => { app.audio.play(id ? 'ui.confirm' : 'ui.back'); resolve(id); };
    const first = focus ?? stages.find((s) => !done.includes(s.id))?.id ?? stages[0]?.id;
    app.audio.setTheme('menu');
    app.layers.show({
      id: 'tutorial',
      root: h('main', { cls: 'overlay' }, h('section', { cls: 'panel wide tut-list' },
        h('header', { cls: 'head' }, h('h2', { key: 'tut.title' }), button('ui.back', () => go(null), { attrs: { 'data-id': 'back' } })),
        h('p', { cls: 'hint', key: 'tut.pick' }),
        h('div', { cls: 'tut-grid' }, ...stages.map((s) => {
          const ok = done.includes(s.id);
          const mark = ok ? 'tut.done' : s.basic && !done.length ? 'tut.suggest' : null;
          return h('button', { cls: `btn tut-stage${ok ? ' done' : ''}`, attrs: { type: 'button', 'data-id': s.id, ...(s.id === first ? { 'data-autofocus': '' } : {}) }, click: () => go(s.id) },
            h('strong', { key: s.nameKey }), mark ? h('em', { key: mark }) : null, h('span', { key: s.descKey }));
        })))),
      onNav: (a) => { if (a !== 'back' && a !== 'pause') return false; go(null); return true; },
      frame: (dt) => app.scene.menu(dt),
    });
  });
}

/** Hỏi đúng một lần khi bấm Cốt truyện trên máy chưa từng chơi. 'back': bấm Escape, chưa coi là đã trả lời. */
export const askFirst = (app: App): Promise<'yes' | 'no' | 'back'> => ask(app, {
  id: 'tutorial-first', titleKey: 'tut.first.title', body: h('p', { key: 'tut.first.body' }), cancel: 'back',
  options: [{ id: 'yes', key: 'tut.first.yes' }, { id: 'no', key: 'tut.first.no' }],
});

/** Vài dòng ngắn trên nền tối, bấm một nút để đi tiếp. */
export function card(app: App, lines: readonly string[], pause: () => void): Promise<void> {
  return new Promise((resolve) => {
    app.layers.show({
      id: 'tutorial-card',
      root: h('main', { cls: 'overlay opaque' }, h('section', { cls: 'panel dialog tut-card' }, ...lines.map((key) => h('p', { key })),
        button('ui.loop.go', () => { app.audio.play('ui.confirm'); resolve(); }, { attrs: { 'data-id': 'go' } }))),
      onNav: (a, repeat) => { if (a !== 'back' && a !== 'pause') return false; if (!repeat) pause(); return true; },
      frame: (dt) => app.scene.menu(dt),
    });
  });
}

export type After = 'next' | 'list' | 'story' | 'menu';
export function stageDone(app: App, name: string, next: string | null, story: boolean): Promise<After> {
  app.layers.show({ id: 'tutorial-end', root: h('main'), frame: (dt) => app.scene.menu(dt) });
  return ask<After>(app, {
    id: 'tutorial-done', titleKey: 'tut.end.title', params: { name: t(name) }, cancel: 'list',
    options: [
      ...(story ? [{ id: 'story' as const, key: 'tut.end.story' }] : []),
      ...(next ? [{ id: 'next' as const, key: 'tut.end.next', params: { name: t(next) } }] : []),
      { id: 'list', key: 'tut.end.list' }, { id: 'menu', key: 'tut.end.menu' },
    ],
  });
}
