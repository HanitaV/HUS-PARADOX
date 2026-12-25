import './styles/main.css';
import './styles/layout.css';
import './styles/look.css';
import './styles/look-battle.css';
import './styles/fx.css';
import { App } from './app/app';
import { clearLive, runBattle } from './app/battle';
import { duelFlow } from './app/duel-flow';
import { installHooks } from './app/hooks';
import { loadReplay } from './app/replay';
import { hasSaves, storyFlow } from './app/story-flow';
import { tutorialFlow } from './app/tutorial/flow';
import { loadProgress, markAsked } from './app/tutorial/progress';
import { loadContent, loadLocales } from './content/load';
import { t } from './i18n';
import { h } from './ui/dom';
import { mainMenu } from './ui/main-menu';
import { chooseLayout } from './ui/layout-pick';
import { showNotice } from './ui/notice';
import { openPause } from './ui/pause';
import { askFirst } from './ui/tutorial';

/** Chặng duy nhất gợi ý cho người mới (content/tutorial.json, basic). */
const BASIC = 'co_ban';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`missing #${id}`);
  return el as T;
}

async function playReplay(app: App, ref: string): Promise<void> {
  const replay = await loadReplay(ref);
  if (!replay) {
    app.toasts.show('err.replay');
    return;
  }
  const room = app.catalog.room(replay.config.roomId);
  await runBattle(app, { config: replay.config, room, titleKey: 'ui.debug.replaying', replay, pause: (why, load) => openPause(app, { why, load }) });
}

/** Chọn Cốt truyện. Máy chưa có bản lưu nào và chưa từng được hỏi thì mời chơi hướng dẫn trước, đúng một lần. */
async function story(app: App): Promise<void> {
  if (!loadProgress().asked && !await hasSaves(app)) {
    const pick = await askFirst(app);
    if (pick === 'back') return;
    markAsked();
    if (pick === 'yes' && await tutorialFlow(app, BASIC) === 'menu') return;
  }
  await storyFlow(app);
}
async function tutorial(app: App): Promise<void> {
  markAsked();
  if (await tutorialFlow(app) === 'story') await storyFlow(app);
}

async function run(app: App): Promise<void> {
  const ref = new URLSearchParams(location.search).get('replay');
  if (ref) {
    try {
      await playReplay(app, ref);
    } catch (e) {
      console.error('replay failed', e);
      app.toasts.show('err.replay');
    }
  }
  if (!ref) await showNotice(app);
  if (!app.settings.keys.story.chosen) await chooseLayout(app, true);
  for (;;) {
    app.solo = true;
    app.interrupt = null;
    app.input.setPlayers(false);
    const choice = await mainMenu(app);
    try {
      await (choice === 'story' ? story(app) : choice === 'tutorial' ? tutorial(app) : duelFlow(app, () => playReplay(app, 'last')));
    } catch (e) {
      console.error(`${choice} flow failed`, e);
      app.toasts.show(choice === 'duel' ? 'err.battle' : 'err.story');
    }
    clearLive();
  }
}

function boot(): void {
  const { duplicates } = loadLocales();
  if (duplicates.length) console.warn('locales: duplicate keys', duplicates);
  document.title = t('ui.title');
  const frame = byId('frame');
  const ui = byId('ui');
  try {
    const app = new App(loadContent(), frame, byId<HTMLCanvasElement>('view'), ui);
    if (app.hooks) installHooks(app);
    app.start();
    void run(app);
  } catch (e) {
    console.error('boot failed', e);
    ui.replaceChildren(h('p', { cls: 'fatal', key: 'err.boot', attrs: { role: 'alert' } }));
  }
}
boot();

// Chữ trong game không bôi đen, sao chép hay kéo thả được (kèm luật user-select trong main.css, phòng trình duyệt cũ).
for (const type of ['selectstart', 'dragstart', 'copy', 'cut'] as const) addEventListener(type, (e) => e.preventDefault());
