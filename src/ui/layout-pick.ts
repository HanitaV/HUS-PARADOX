import type { App } from '../app/app';
import { isCustom } from '../app/settings';
import { hasKey, t } from '../i18n';
import { APP_BTN, BTN_NAMES, PRESETS, presetKeys, type BtnName, type KeySet, type PresetId } from '../input/bindings';
import { codeLabel } from '../input/labels';
import { ask } from './dialogs';
import { button, h, setKey, svg } from './dom';
import type { Layer } from './layers';

type Group = 'move' | 'hit' | 'safe' | 'team' | 'item';
interface Action { key: string; btns: readonly BtnName[]; group: Group }
/** Tên lớp có tiền tố g-: .team và .item đã là của HUD và ô thao tác. */
const tint = (g: Group): string => `g-${g}`;
/** Việc nào ghi cùng ô nào. Sổ manh mối không phải nút trận đấu nên btns rỗng. */
const ACTIONS: readonly Action[] = [
  { key: 'ui.layout.walk', btns: ['Left', 'Right'], group: 'move' },
  { key: 'ui.layout.climb', btns: ['Up', 'Down'], group: 'move' },
  { key: 'settings.btn.Jump', btns: ['Jump'], group: 'move' },
  { key: 'settings.btn.Interact', btns: ['Interact'], group: 'move' },
  { key: 'settings.btn.Attack', btns: ['Attack'], group: 'hit' },
  { key: 'settings.btn.Skill1', btns: ['Skill1'], group: 'hit' },
  { key: 'settings.btn.Skill2', btns: ['Skill2'], group: 'hit' },
  { key: 'settings.btn.Ultimate', btns: ['Ultimate'], group: 'hit' },
  { key: 'settings.btn.Dodge', btns: ['Dodge'], group: 'safe' },
  { key: 'settings.btn.Guard', btns: ['Guard'], group: 'safe' },
  { key: 'settings.btn.Tag', btns: ['Tag'], group: 'team' },
  { key: 'settings.btn.Assist', btns: ['Assist'], group: 'team' },
  { key: 'ui.act.name.tool', btns: ['Tool'], group: 'item' },
  { key: 'settings.btn.ToolSwap', btns: ['ToolSwap'], group: 'item' },
  { key: 'ui.layout.journal', btns: [], group: 'item' },
];

/** Bàn phím thu nhỏ: [mã phím đầu hàng…], lệch trái, hàng. Một phím rộng 1 đơn vị. */
const ROWS: readonly (readonly [x: number, y: number, codes: readonly string[]])[] = [
  [1, 0, [...'1234567890'].map((d) => `Digit${d}`)],
  [1.5, 1, [...'QWERTYUIOP'].map((c) => `Key${c}`)],
  [1.75, 2, [...[...'ASDFGHJKL'].map((c) => `Key${c}`), 'Semicolon']],
  [2.25, 3, [...[...'ZXCVBNM'].map((c) => `Key${c}`), 'Comma', 'Period', 'Slash']],
  [12.6, 4, ['ArrowLeft', 'ArrowDown', 'ArrowRight']],
  [13.6, 3, ['ArrowUp']],
];
const WIDE: readonly (readonly [code: string, x: number, y: number, w: number])[] = [['Tab', 0, 1, 1.5], ['ShiftLeft', 0, 3, 2.25], ['Space', 4, 4, 5]];
const K = 10;
/** Phím thả ra vẫn sáng thêm chừng này, để cú chạm nhanh còn kịp thấy. */
const GLOW_MS = 260;

const capOf = (code: string): string => (hasKey(`key.short.${code}`) ? t(`key.short.${code}`) : codeLabel(code));
const codesOf = (set: KeySet, a: Action): string[] => (a.btns.length ? a.btns.flatMap((b) => set.bindings[b]) : [set.journalKey]).filter(Boolean);

function board(set: KeySet): SVGElement {
  const groupOf = (code: string) => ACTIONS.find((a) => codesOf(set, a).includes(code))?.group;
  const cap = (code: string, x: number, y: number, w = 1) => {
    const group = groupOf(code);
    const text = svg('text', { x: (x + w / 2) * K, y: (y + 0.5) * K + 2.3, 'text-anchor': 'middle' });
    text.textContent = capOf(code);
    return svg('g', { class: group ? `cap used ${tint(group)}` : 'cap', 'data-codes': code },
      svg('rect', { x: x * K + 0.5, y: y * K + 0.5, width: w * K - 1, height: K - 1, rx: 1.4 }), text);
  };
  return svg('svg', { class: 'keyboard', viewBox: `0 0 ${15.6 * K} ${5 * K}`, 'aria-hidden': 'true' },
    ...ROWS.flatMap(([x, y, codes]) => codes.map((c, i) => cap(c, x + i, y))), ...WIDE.map(([c, x, y, w]) => cap(c, x, y, w)));
}

const kbd = (text: string): HTMLElement => { const el = h('kbd'); el.textContent = text; return el; };

/** Tay cầm nhìn từ trên xuống; mỗi nút mang data-btn để sáng khi đang giữ. */
function padArt(): SVGElement {
  const knob = (btns: readonly BtnName[], x: number, y: number, label: string, r = 5) => {
    const text = svg('text', { x, y: y + 2.3, 'text-anchor': 'middle' });
    text.textContent = label;
    return svg('g', { class: 'cap used', 'data-btn': btns.join(' ') }, svg('circle', { cx: x, cy: y, r }), text);
  };
  const bar = (btn: BtnName, x: number, y: number) => {
    const text = svg('text', { x: x + 10, y: y + 5.8, 'text-anchor': 'middle' });
    text.textContent = t(`key.pad.${btn}`);
    return svg('g', { class: 'cap used', 'data-btn': btn }, svg('rect', { x, y, width: 20, height: 7.4, rx: 2 }), text);
  };
  return svg('svg', { class: 'padart', viewBox: '0 0 120 68', 'aria-hidden': 'true' },
    svg('path', { class: 'shell', d: 'M26 18 H94 C108 18 112 36 114 52 C115 64 104 67 98 58 L90 48 H30 L22 58 C16 67 5 64 6 52 C8 36 12 18 26 18 Z' }),
    bar('Tag', 18, 0.5), bar('Guard', 18, 9), bar('Assist', 82, 0.5), bar('Dodge', 82, 9),
    knob(['Left', 'Right', 'Up', 'Down', 'Interact'], 30, 31, '', 6.5), knob(['Tool', 'ToolSwap', 'Ultimate'], 74, 42, '', 6.5),
    knob(['Jump'], 92, 40, t('key.pad.Jump'), 4.6), knob(['Skill2'], 101, 31, t('key.pad.Skill2'), 4.6),
    knob(['Attack'], 83, 31, t('key.pad.Attack'), 4.6), knob(['Skill1'], 92, 22.5, t('key.pad.Skill1'), 4.6));
}

/**
 * Màn "Chọn bố cục phím". `first`: lần đầu vào game, đứng một mình trước menu và phải chọn mới qua.
 * Mở từ Cài đặt thì phủ lên trên, quay ra được, và hỏi lại nếu sắp ghi đè phím tự gán.
 */
export function chooseLayout(app: App, first = false): Promise<void> {
  return new Promise((resolve) => {
    const story = app.settings.keys.story;
    let focused: PresetId = story.preset;
    let pads = -1;
    let padLit = -1;
    let busy = false;
    const held = new Set<string>();
    const status = h('p', { cls: 'layout-try', key: 'ui.layout.try', attrs: { role: 'status' } });
    const pad = h('div', { cls: 'layout-pad', attrs: { hidden: '' } });

    const close = () => {
      removeEventListener('keydown', down, true);
      removeEventListener('keyup', up, true);
      removeEventListener('blur', dark);
      app.input.clear();
      if (!first) app.layers.pop(layer);
      resolve();
    };
    const pick = async (id: PresetId) => {
      if (busy) return;
      if (isCustom(story)) {
        const name = t(`ui.layout.${id}.name`);
        busy = true;
        const ok = await ask(app, {
          id: 'confirm-layout', titleKey: 'settings.layout', body: h('p', { key: 'ui.layout.confirm', params: { name } }), cancel: 'no',
          options: [{ id: 'no', key: 'ui.cancel' }, { id: 'yes', key: 'ui.layout.confirm_yes', params: { name }, danger: true }],
        });
        busy = false;
        if (ok !== 'yes') return;
      } else app.audio.play('ui.confirm');
      Object.assign(story, presetKeys(id), { preset: id, chosen: true });
      app.saveSettings();
      close();
    };

    const card = (id: PresetId): HTMLElement => {
      const set = presetKeys(id);
      const name = t(`ui.layout.${id}.name`);
      const tag = !first && id === story.preset ? 'ui.layout.current' : first && id === PRESETS[0] ? 'ui.layout.suggest' : null;
      const el = h('button', {
        cls: 'btn layout-card', click: () => void pick(id), aria: 'a11y.layout',
        ariaParams: {
          name, desc: t(`ui.layout.${id}.desc`),
          keys: ACTIONS.map((a) => t('a11y.layout_key', { action: t(a.key), key: codesOf(set, a).map(codeLabel).join(' ') })).join('; '),
        },
        attrs: { type: 'button', 'data-id': id, ...(id === story.preset ? { 'data-autofocus': '' } : {}) },
      },
      h('span', { cls: 'layout-name' }, h('strong', { key: `ui.layout.${id}.name` }), tag ? h('em', { key: tag }) : null),
      h('span', { cls: 'layout-desc', key: `ui.layout.${id}.desc` }), board(set),
      h('span', { cls: 'layout-list' }, ...ACTIONS.map((a) => {
        const codes = codesOf(set, a);
        // Phím phụ có trên sơ đồ; danh sách chỉ ghi phím chính cho gọn.
        const main = a.btns.length ? a.btns.map((b) => set.bindings[b][0]) : codes;
        return h('span', { cls: `layout-act ${tint(a.group)}`, attrs: { 'data-codes': codes.join(' ') } }, h('span', { cls: 'caps' }, ...main.map((c) => kbd(capOf(c)))), h('span', { key: a.key }));
      })));
      el.addEventListener('focus', () => { focused = id; });
      return el;
    };

    const light = (code: string, on: boolean) => {
      for (const el of layer.root.querySelectorAll(`[data-codes~="${code}"]`)) el.classList.toggle('lit', on);
    };
    const dark = () => { for (const c of held) light(c, false); held.clear(); };
    const tell = (code: string) => {
      const set = presetKeys(focused);
      const btn = BTN_NAMES.find((b) => set.bindings[b].includes(code));
      const action = btn ? `settings.btn.${btn}` : code === set.journalKey ? 'settings.journalKey' : null;
      setKey(status, action ? 'ui.layout.try_hit' : 'ui.layout.try_miss', { key: codeLabel(code), name: t(`ui.layout.${focused}.name`), action: action ? t(action) : '' });
    };
    /** Ở màn này chỉ mũi tên, Enter và Esc điều khiển; mọi phím khác là bấm thử, kể cả phím đánh vốn cũng là phím chọn. */
    const down = (e: KeyboardEvent) => {
      if (app.layers.top !== layer || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[A-Za-z0-9]+$/.test(e.code) && !['Enter', 'NumpadEnter', 'Escape'].includes(e.code)) {
        if (!e.repeat) { held.add(e.code); light(e.code, true); tell(e.code); }
        if (e.code.startsWith('Arrow')) return;
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const up = (e: KeyboardEvent) => {
      if (!held.delete(e.code)) return;
      if (e.code === 'Space') e.preventDefault();
      setTimeout(() => { if (!held.has(e.code)) light(e.code, false); }, GLOW_MS);
    };

    const showPad = () => {
      if (pads === app.input.padCount) return;
      pads = app.input.padCount;
      pad.hidden = pads === 0;
      layer.root.classList.toggle('has-pad', pads > 0);
      if (!pads || pad.childElementCount) return;
      pad.append(padArt(), h('div', {}, h('p', { key: 'ui.layout.pad' }), h('div', { cls: 'layout-padkeys' },
        ...ACTIONS.slice(2).map((a) => h('span', { cls: 'layout-act', attrs: { 'data-btn': a.btns.join(' ') } }, kbd(a.btns[0] ? t(`key.pad.${a.btns[0]}`) : t('ui.pad.select')), h('span', { key: a.key }))))));
    };
    const lightPad = () => {
      const mask = pads > 0 ? app.input.padMask() : 0;
      if (mask === padLit) return;
      padLit = mask;
      for (const el of pad.querySelectorAll('[data-btn]')) el.classList.toggle('lit', (el.getAttribute('data-btn') ?? '').split(' ').some((b) => b !== '' && (mask & APP_BTN[b as BtnName]) !== 0));
    };

    const layer: Layer = {
      id: 'layout',
      root: h(first ? 'main' : 'div', { cls: 'overlay opaque' }, h('section', { cls: 'panel wide layout-pick', attrs: first ? {} : { role: 'dialog', 'aria-modal': 'true' } },
        h('header', { cls: 'head' }, h('div', {}, h('h2', { key: 'ui.layout.title' }), h('p', { cls: 'hint', key: 'ui.layout.intro' })), first ? null : button('ui.back', () => { app.audio.play('ui.back'); close(); })),
        h('div', { cls: 'layout-cards' }, ...PRESETS.map(card)), pad, status)),
      onNav: (a, repeat) => {
        if (a !== 'back' && a !== 'pause') return false;
        if (!first && !repeat) { app.audio.play('ui.back'); close(); }
        return true;
      },
      frame: (dt) => {
        if (first) app.scene.menu(dt);
        showPad();
        lightPad();
      },
    };
    addEventListener('keydown', down, true);
    addEventListener('keyup', up, true);
    addEventListener('blur', dark);
    showPad();
    if (first) app.layers.show(layer);
    else app.layers.push(layer);
  });
}
