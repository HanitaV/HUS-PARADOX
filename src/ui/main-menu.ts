import type { App } from '../app/app';
import { t } from '../i18n';
import { button, h } from './dom';
import { openAbout } from './about';
import { menuDesk, menuIcon } from './menu-art';
import { openSettings } from './settings-screen';

export type MenuChoice = 'story' | 'duel' | 'tutorial';

export function mainMenu(app: App): Promise<MenuChoice> {
  return new Promise((resolve) => {
    document.title = t('ui.title');
    app.captions.clear();
    app.audio.setTheme('menu');
    const pick = (c: MenuChoice) => {
      app.audio.play('ui.confirm');
      resolve(c);
    };
    const item = (icon: Parameters<typeof menuIcon>[0], key: string, click: () => void) => {
      const el = button(key, click);
      el.prepend(menuIcon(icon));
      return el;
    };
    app.layers.show({
      id: 'main-menu',
      root: h('main', { cls: 'menu' },
        menuDesk(),
        h('div', { cls: 'folder', attrs: { 'aria-hidden': 'true' } }),
        h('div', { cls: 'file' }, h('div', { cls: 'cover' }, h('h1', { key: 'ui.title' })),
        h('nav', { cls: 'stack', aria: 'a11y.main_menu' },
          item('story', 'ui.menu.story', () => pick('story')),
          item('duel', 'ui.menu.duel', () => pick('duel')),
          item('settings', 'ui.menu.settings', () => { app.audio.play('ui.confirm'); void openSettings(app).then(() => void 0); }),
          item('tutorial', 'tut.title', () => pick('tutorial')),
          item('about', 'ui.about.menu', () => { void openAbout(app); })))),
      frame: (dt) => app.scene.menu(dt),
    });
  });
}
