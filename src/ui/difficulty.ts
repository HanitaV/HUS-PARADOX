import type { App } from '../app/app';
import type { Difficulty } from '../contract/sim';
import { DIFFICULTIES } from '../app/profile';
import { difficultyFile } from '../sim/index';
import { button, h } from './dom';
import type { Layer } from './layers';

/** Chọn mức độ khó. null = thôi. */
export function chooseDifficulty(app: App, current: Difficulty, paradoxOpen: boolean): Promise<Difficulty | null> {
  return new Promise((resolve) => {
    const levels = difficultyFile(app.db).levels;
    const done = (d: Difficulty | null) => {
      app.audio.play(d ? 'ui.confirm' : 'ui.back');
      app.layers.pop(layer);
      app.input.clear();
      resolve(d);
    };
    const options = DIFFICULTIES.map((d) => {
      const locked = d === 'paradox' && !paradoxOpen;
      const el = h('button', {
        cls: `btn level${d === current ? ' on' : ''}${locked ? ' locked' : ''}`,
        attrs: { type: 'button', 'data-id': `diff-${d}`, 'aria-pressed': String(d === current), 'aria-disabled': String(locked), ...(d === current ? { 'data-autofocus': '' } : {}) },
        click: () => (locked ? app.audio.play('ui.denied') : done(d)),
      }, h('strong', { key: levels[d].nameKey }), h('span', { key: locked ? 'ui.diff.locked' : levels[d].descKey }));
      return el;
    });
    const layer: Layer = {
      id: 'difficulty',
      root: h('div', { cls: 'overlay opaque' }, h('section', { cls: 'panel wide', attrs: { role: 'dialog', 'aria-modal': 'true' } },
        h('header', { cls: 'head' }, h('h2', { key: 'ui.diff.title' }), button('ui.back', () => done(null))),
        h('div', { cls: 'stack scroll levels' }, ...options))),
      onNav: (a) => {
        if (a !== 'back' && a !== 'pause') return false;
        done(null);
        return true;
      },
    };
    app.layers.push(layer);
  });
}
