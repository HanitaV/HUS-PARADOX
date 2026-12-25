import type { App } from '../app/app';
import { hasKey } from '../i18n';
import { button, h } from './dom';
import type { Layer } from './layers';

/** Logo do CLB cung cấp. Ngoài màn này chỉ có biểu trưng của cắt cảnh tuyệt kỹ dùng nó (unit-emblem.ts). */
const LOGO = Object.values(import.meta.glob<string>('/assets/logo/0. LogoHAMIC(1).png', { eager: true, import: 'default', query: '?url&no-inline' }))[0];

/** Các mục của màn giới thiệu. Mục nào chưa có chữ trong locales thì không hiện: không bịa thông tin về CLB. */
const SECTIONS: readonly (readonly [title: string, lines: readonly string[]])[] = [
  ['ui.about.club.title', ['ui.about.club.name', 'ui.about.club.founded']],
  ['ui.about.goal.title', ['ui.about.goal.study', 'ui.about.goal.math', 'ui.about.goal.tech']],
  ['ui.about.does.title', ['ui.about.does.contest', 'ui.about.does.share', 'ui.about.does.event']],
  ['ui.about.org.title', ['ui.about.org.intro', 'ui.about.org.expert', 'ui.about.org.ops']],
  ['ui.about.contact.title', ['ui.about.contact.mail', 'ui.about.contact.social', 'ui.about.contact.page']],
  ['ui.about.game.title', ['ui.about.game.what', 'ui.about.game.sponsor', 'ui.about.game.color', 'ui.about.game.logo', 'ui.about.game.fiction']],
  ['ui.about.music.title', ['ui.about.music.credit', 'ui.about.music.sfx']],
  ['ui.about.team.title', ['ui.about.team.people', 'ui.about.team.tools', 'ui.about.team.thanks']],
];

/** Giới thiệu CLB Toán tin HAMIC và dự án. Mở từ menu chính. */
export function openAbout(app: App): Promise<void> {
  return new Promise((resolve) => {
    app.audio.play('ui.confirm');
    const close = () => { app.audio.play('ui.back'); app.layers.pop(layer); resolve(); };
    const logo = LOGO ? h('img', { cls: 'about-logo', aria: 'ui.about.logo', attrs: { src: LOGO, width: '120', height: '120' } }) : null;
    const body = h('div', { cls: 'scroll about', attrs: { tabindex: '0', 'data-autofocus': '' }, aria: 'ui.about.title' },
      logo,
      ...SECTIONS.flatMap(([title, lines]) => {
        const shown = lines.filter((key) => hasKey(key));
        return shown.length ? [h('h3', { key: title }), ...shown.map((key) => h('p', { key }))] : [];
      }));
    const layer: Layer = {
      id: 'about',
      root: h('div', { cls: 'overlay' }, h('section', { cls: 'panel wide', attrs: { role: 'dialog', 'aria-modal': 'true' } },
        h('header', { cls: 'head' }, h('h2', { key: 'ui.about.title' }), button('ui.back', close)), body)),
      onNav: (a, repeat) => {
        if (a === 'back' || a === 'pause' || a === 'confirm') { if (!repeat) close(); return true; }
        if (a === 'up' || a === 'down') { body.scrollTop += a === 'down' ? 48 : -48; return true; }
        return true;
      },
    };
    app.layers.push(layer);
  });
}
