import { hasKey, t } from '../i18n';
import type { App } from '../app/app';
import { ACTION_BARS, LOCALES, MATH_HELPS, PAD_MODES, TEXT_SCALES, TEXT_SPEEDS, isCustom, type KeyMode } from '../app/settings';
import { ULT_CUTS } from '../app/cutin';
import { LIGHT_LEVELS } from '../render/light-level';
import { BTN_NAMES, defaultBindings, presetKeys, rebind, type BtnName, type PlayerIndex } from '../input/bindings';
import { isMenuKey } from '../input/input';
import { codeLabel } from '../input/labels';
import { ask } from './dialogs';
import { button, h, setKey } from './dom';
import type { Layer } from './layers';
import { chooseLayout } from './layout-pick';

export async function toggleFullscreen(app: App): Promise<void> {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (e) {
    console.warn('fullscreen refused', e);
    app.toasts.show('err.fullscreen');
  }
}

export function openSettings(app: App): Promise<void> {
  return new Promise((resolve) => {
    const s = app.settings;
    const body = h('div', { cls: 'scroll settings' });
    let tab: 'general' | KeyMode = 'general';
    let capturing = false;

    const close = () => {
      app.audio.play('ui.back');
      removeEventListener('fullscreenchange', render);
      app.layers.pop(layer);
      resolve();
    };
    /** Vẽ lại rồi trả focus về đúng nút vừa bấm. */
    const change = (id: string) => {
      app.saveSettings();
      app.audio.play('ui.confirm');
      render();
      body.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus();
    };
    const deco = (cls: string) => h('i', { cls, attrs: { 'aria-hidden': 'true' } });
    const row = (id: string, valueKey: string, click: () => void, params?: Record<string, string | number>) => {
      const flips = valueKey === 'settings.on' || valueKey === 'settings.off';
      const el = button(valueKey, click, {
        cls: valueKey === 'settings.on' ? 'value on' : 'value', attrs: { 'data-id': id }, aria: 'a11y.setting', ariaParams: { name: t(`settings.${id}`, params), value: t(valueKey) },
      });
      // Bật/tắt có công tắc; giá trị xoay vòng có hai mũi tên.
      if (flips) el.append(deco('switch'));
      else { el.prepend(deco('chev')); el.append(deco('chev next')); }
      return h('div', { cls: 'row' }, h('span', { key: `settings.${id}`, params, attrs: { 'aria-hidden': 'true' } }), el);
    };
    const toggle = (id: 'shake' | 'reduceFlash' | 'captions' | 'unitTags' | 'dodgeHint' | 'guide' | 'mono' | 'softSound') =>
      row(id, s[id] ? 'settings.on' : 'settings.off', () => { s[id] = !s[id]; change(id); });
    const cycle = <T extends string>(list: readonly T[], v: T): T => list[(list.indexOf(v) + 1) % list.length] as T;

    function slider(id: 'volume' | 'musicVolume' | 'sfxVolume'): HTMLElement {
      const range = h('input', {
        aria: `settings.${id}`, attrs: { type: 'range', min: '0', max: '100', step: '5', 'data-id': id },
      });
      range.value = String(Math.round(s[id] * 100));
      const num = h('b', { cls: 'num', attrs: { 'aria-hidden': 'true' } });
      const show = () => { setKey(num, 'ui.percent', { n: range.value }); range.style.setProperty('--v', `${range.value}%`); };
      show();
      range.addEventListener('input', () => {
        s[id] = Number(range.value) / 100;
        show();
        app.saveSettings();
        app.audio.play('ui.confirm');
      });
      return h('div', { cls: 'row' }, h('span', { key: `settings.${id}`, attrs: { 'aria-hidden': 'true' } }), range, num);
    }

    function general(): HTMLElement[] {
      return [
        slider('volume'), slider('musicVolume'), slider('sfxVolume'), toggle('mono'), toggle('softSound'),
        row('fullscreen', document.fullscreenElement ? 'settings.on' : 'settings.off', () => void toggleFullscreen(app)),
        toggle('captions'), toggle('unitTags'), toggle('shake'), toggle('reduceFlash'),
        row('light', `settings.light.${s.light}`, () => { s.light = cycle(LIGHT_LEVELS, s.light); change('light'); }),
        row('textSpeed', `settings.speed.${s.textSpeed}`, () => { s.textSpeed = cycle(TEXT_SPEEDS, s.textSpeed); change('textSpeed'); }),
        row('textScale', `settings.scale.${s.textScale}`, () => { s.textScale = cycle(TEXT_SCALES, s.textScale); change('textScale'); }),
        row('actionBar', `settings.bar.${s.actionBar}`, () => { s.actionBar = cycle(ACTION_BARS, s.actionBar); change('actionBar'); }),
        toggle('dodgeHint'), toggle('guide'),
        row('ultCut', `settings.cut.${s.ultCut}`, () => { s.ultCut = cycle(ULT_CUTS, s.ultCut); change('ultCut'); }),
        row('mathHelp', `settings.mathHelp.${s.mathHelp}`, () => { s.mathHelp = cycle(MATH_HELPS, s.mathHelp); change('mathHelp'); }),
        row('locale', `settings.locale.${s.locale}`, () => { s.locale = cycle(LOCALES, s.locale); change('locale'); }),
        padRow(0), padRow(1),
      ];
    }

    function padRow(player: PlayerIndex): HTMLElement {
      const id = player === 0 ? 'pad_p1' : 'pad_p2';
      return row(id, `settings.pad.${s.pads[player]}`, () => { s.pads[player] = cycle(PAD_MODES, s.pads[player]); change(id); });
    }

    function journalRow(): HTMLElement {
      const story = s.keys.story;
      const el = h('button', {
        cls: 'btn value', attrs: { type: 'button', 'data-id': 'journalKey' },
        aria: 'a11y.rebind', ariaParams: { action: t('settings.journalKey'), key: codeLabel(story.journalKey) },
        click: () => void (async () => {
          if (capturing) return;
          capturing = true;
          el.classList.add('listening');
          el.textContent = t('settings.press_key');
          const code = await app.input.captureKey();
          capturing = false;
          // Không lấy phím đang gán cho một nút trận đấu.
          if (code && hasKey(`key.${code}`) && !isMenuKey(code) && !BTN_NAMES.some((n) => story.bindings[n].includes(code))) story.journalKey = code;
          else if (code) app.toasts.show('err.key_unusable');
          change('journalKey');
        })(),
      });
      el.textContent = codeLabel(story.journalKey);
      return h('div', { cls: 'row' }, h('span', { key: 'settings.journalKey' }), el);
    }

    async function capture(mode: KeyMode, player: PlayerIndex, btn: BtnName, slot: 0 | 1, el: HTMLButtonElement): Promise<void> {
      if (capturing) return;
      capturing = true;
      el.classList.add('listening');
      el.textContent = t('settings.press_key');
      const code = await app.input.captureKey();
      capturing = false;
      const boards = () => (mode === 'duel' ? s.keys.duel : [s.keys.story.bindings]);
      if (code && hasKey(`key.${code}`)) {
        const { story } = s.keys;
        const old = boards()[player]?.[btn][slot];
        // Phím mở sổ nhận lại phím cũ của nút này; không có, hoặc là phím của menu, thì thôi.
        if (mode === 'story' && code === story.journalKey && (!old || isMenuKey(old))) app.toasts.show('err.key_journal');
        else {
          const only = rebind(boards(), player, btn, slot, code);
          if (only) app.toasts.show('err.key_only', { action: t(`settings.btn.${only}`) });
          else if (mode === 'story' && code === story.journalKey && old) story.journalKey = old;
        }
      }
      else if (code) app.toasts.show('err.key_unusable');
      change(`${idOf(mode, player)}${btn}-${slot}`);
    }
    const idOf = (mode: KeyMode, player: PlayerIndex) => (mode === 'duel' ? `p${player + 1}-` : '');

    /** Bố cục đang chọn; bấm để mở màn chọn. Đã tự gán phím thì hỏi trước khi ghi đè. */
    function layoutRow(): HTMLElement {
      const story = s.keys.story;
      const name = t(`ui.layout.${story.preset}.name`);
      const value = isCustom(story) ? t('settings.layout.custom', { name }) : name;
      const el = h('button', {
        cls: 'btn value', attrs: { type: 'button', 'data-id': 'layout' }, aria: 'a11y.setting', ariaParams: { name: t('settings.layout'), value },
        click: () => void chooseLayout(app).then(() => { render(); body.querySelector<HTMLElement>('[data-id="layout"]')?.focus(); }),
      });
      el.textContent = value;
      return h('div', { cls: 'row' }, h('span', { key: 'settings.layout', attrs: { 'aria-hidden': 'true' } }), el);
    }
    const reset = (textKey: string, titleKey: string, apply: () => void) => button(textKey, () => void (async () => {
      const ok = await ask(app, {
        id: 'confirm-reset', titleKey, cancel: 'no',
        options: [{ id: 'no', key: 'ui.cancel' }, { id: 'yes', key: textKey, danger: true }],
      });
      if (ok === 'yes') { apply(); change('reset'); }
    })(), { attrs: { 'data-id': 'reset' } });
    const storyKeys = () => [
      h('p', { cls: 'hint', key: 'settings.story_hint' }), layoutRow(), ...keyRows('story', 0), journalRow(),
      reset('settings.reset_keys', 'settings.reset_confirm', () => { Object.assign(s.keys.story, presetKeys(s.keys.story.preset)); }),
    ];
    const duelKeys = () => [
      h('p', { cls: 'hint', key: 'settings.duel_hint' }),
      h('h3', { key: 'ui.duel.p1' }), ...keyRows('duel', 0), h('h3', { key: 'ui.duel.p2' }), ...keyRows('duel', 1),
      reset('settings.reset_keys', 'settings.reset_duel_confirm', () => { s.keys.duel = defaultBindings(); }),
    ];

    function keyRows(mode: KeyMode, player: PlayerIndex): HTMLElement[] {
      const id = idOf(mode, player);
      const board = mode === 'duel' ? s.keys.duel[player] : s.keys.story.bindings;
      return BTN_NAMES.map((btn) => h('div', { cls: 'row keys' },
        h('span', { key: `settings.btn.${btn}` }),
        ...([0, 1] as const).map((slot) => {
          const label = codeLabel(board[btn][slot]);
          const el = h('button', {
            cls: 'btn value', attrs: { type: 'button', 'data-id': `${id}${btn}-${slot}` },
            aria: slot ? 'a11y.rebind_alt' : 'a11y.rebind', ariaParams: { action: t(`settings.btn.${btn}`), key: label },
            click: () => void capture(mode, player, btn, slot, el),
          });
          el.textContent = label;
          return el;
        })));
    }

    const tabs = h('div', { cls: 'tabs' });
    function render(): void {
      tabs.replaceChildren(...(['general', 'story', 'duel'] as const).map((id, i) =>
        button(`settings.tab.${id}`, () => {
          tab = id;
          render();
          body.scrollTop = 0;
          (tabs.children[i] as HTMLElement).focus();
        }, { cls: tab === id ? 'on' : '', attrs: { 'aria-pressed': String(tab === id) } })));
      const top = body.scrollTop;
      body.replaceChildren(...(tab === 'general' ? general() : tab === 'story' ? storyKeys() : duelKeys()));
      body.scrollTop = top;
    }
    addEventListener('fullscreenchange', render);
    const layer: Layer = {
      id: 'settings',
      root: h('div', { cls: 'overlay opaque' }, h('section', { cls: 'panel wide', attrs: { role: 'dialog', 'aria-modal': 'true' } },
        h('header', { cls: 'head' }, h('h2', { key: 'settings.title' }), button('ui.back', close)), tabs, body)),
      onNav: (a) => {
        if (a !== 'back') return false;
        close();
        return true;
      },
    };
    render();
    app.layers.push(layer);
  });
}
