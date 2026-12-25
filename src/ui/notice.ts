import type { App } from '../app/app';
import { button, h } from './dom';

const SEEN = 'paradox.notice.v1';
const SHORT_MS = 2500;

function seen(): boolean {
  try { return localStorage.getItem(SEEN) === '1'; } catch { return false; }
}

/** Lời ghi hư cấu, hiện trước menu. Lần đầu chờ bấm; lần sau rút gọn và tự qua. */
export function showNotice(app: App): Promise<void> {
  return new Promise((resolve) => {
    const short = seen();
    let left = SHORT_MS;
    let over = false;
    const done = () => {
      if (over) return;
      over = true;
      try { localStorage.setItem(SEEN, '1'); } catch (e) { console.warn('notice: cannot store', e); }
      resolve();
    };
    const lines = short ? ['ui.notice.year_short', 'ui.notice.short'] : ['ui.notice.year', 'credits.fiction', 'credits.sponsor', 'ui.notice.logo'];
    const root = h('main', { cls: 'overlay opaque', click: done, attrs: { 'data-short': String(short) } },
      h('section', { cls: 'panel dialog notice' },
        h('h1', { key: 'ui.title' }), ...lines.map((key, i) => h('p', { key, cls: i === 0 ? 'notice-year' : '' })), button('ui.continue', done)));
    app.layers.show({
      id: 'notice', root,
      onNav: (a, repeat) => {
        if ((a === 'confirm' || a === 'back') && !repeat) done();
        return true;
      },
      frame: (dt) => {
        app.scene.menu(dt);
        if (short && (left -= dt) <= 0) done();
      },
    });
  });
}
