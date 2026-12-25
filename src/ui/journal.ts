/** Sổ manh mối: sơ đồ nút–dây trên lưới 12×8. Mức hiểu đổi HÌNH nút, không chỉ đổi màu. */
import type { App } from '../app/app';
import type { Scope } from '../contract/content';
import type { StoryState } from '../contract/story';
import type { ClueNode } from '../contract/zone';
import type { Profile } from '../app/profile';
import { t } from '../i18n';
import { button, h, setKey, svg } from './dom';
import type { Layer } from './layers';
import { plainText } from './markup';

const COLS = 12;
const ROWS = 8;
/** 0 chưa biết, 1 đang ngờ, 2 đã rõ. */
type Level = 0 | 1 | 2;
const LEVEL_KEY = ['ui.journal.unknown', 'ui.journal.inferred', 'ui.journal.confirmed'] as const;

export function clueLevel(c: ClueNode, s: Readonly<StoryState>): Level {
  const ev = c.evidence ? s.evidence[c.evidence] : undefined;
  if (ev === 'confirmed' || (c.flag && s.flags[c.flag])) return 2;
  return ev === 'inferred' ? 1 : 0;
}

/** Vật chứng của manh mối này đã mất (khóa, cháy, mờ, xóa). Chưa biết gì thì không có gì để mất. */
export function clueLost(c: ClueNode, s: Readonly<StoryState>): NonNullable<ClueNode['lost']>[number] | null {
  return clueLevel(c, s) === 0 ? null : c.lost?.find((x) => !!s.flags[x.lostFlag]) ?? null;
}

export function visibleClues(all: readonly ClueNode[], s: Readonly<StoryState>): ClueNode[] {
  const scopes = new Set<string>(['pro', s.d1?.toLowerCase() as Scope, s.routeId?.toLowerCase() as Scope]);
  return all.filter((c) => !c.scope || scopes.has(c.scope));
}

export function openJournal(app: App, state: Readonly<StoryState>, profile: Profile, save: () => void, /** Manh mối mẫu của màn hướng dẫn, thay cho sổ thật. */ demo?: readonly ClueNode[]): Promise<void> {
  return new Promise((resolve) => {
    const all = demo ?? (app.db.files['content/meta/clues.json'] as { clues?: ClueNode[] } | undefined)?.clues ?? [];
    const nodes = visibleClues(all, state).sort((a, b) => a.gx - b.gx || a.gy - b.gy);
    const level = new Map(nodes.map((c) => [c.id, clueLevel(c, state)]));
    const isNew = (c: ClueNode) => (level.get(c.id) ?? 0) > (profile.clues[c.id] ?? 0);
    const at = (c: ClueNode) => ({ x: c.gx + 0.5, y: c.gy + 0.5 });

    const wires = svg('svg', { viewBox: `0 0 ${COLS} ${ROWS}`, preserveAspectRatio: 'none', class: 'wires', 'aria-hidden': 'true' });
    const drawn = new Set<string>();
    for (const c of nodes) {
      for (const id of c.links ?? []) {
        const other = nodes.find((n) => n.id === id);
        const pair = [c.id, id].sort().join();
        if (!other || drawn.has(pair) || !level.get(c.id) || !level.get(id)) continue;
        drawn.add(pair);
        const [a, b] = [at(c), at(other)];
        const sure = level.get(c.id) === 2 && level.get(id) === 2;
        wires.append(svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: sure ? 'sure' : 'guess', 'data-link': pair }));
      }
    }

    const title = h('h3');
    const tag = h('span', { cls: 'tag' });
    const text = h('p');
    const detail = h('div', { cls: 'detail', attrs: { 'aria-live': 'polite' } }, h('div', { cls: 'pair' }, title, tag), text);
    const show = (c: ClueNode) => {
      const l = level.get(c.id) ?? 0;
      // Chưa biết thì không lộ tên: chỉ nói nên tìm ở đâu.
      setKey(title, l ? c.titleKey : 'ui.journal.hidden');
      const gone = clueLost(c, state);
      if (gone) {
        setKey(tag, `ui.journal.lost.${gone.how}`);
        return setKey(text, gone.lostKey);
      }
      setKey(tag, isNew(c) ? 'ui.journal.tag_new' : 'ui.journal.tag', { level: t(LEVEL_KEY[l]) });
      setKey(text, l === 2 ? c.confirmedKey : l === 1 ? c.inferredKey ?? c.hintKey : c.hintKey);
    };

    const buttons = nodes.map((c) => {
      const l = level.get(c.id) ?? 0;
      const gone = clueLost(c, state);
      const name = plainText(t(l ? c.titleKey : 'ui.journal.hidden'));
      const el = h('button', {
        cls: `clue l${l}${isNew(c) ? ' new' : ''}${gone ? ` lost ${gone.how}` : ''}`,
        aria: isNew(c) ? 'a11y.clue_new' : 'a11y.clue', ariaParams: { name, level: t(gone ? `ui.journal.lost.${gone.how}` : LEVEL_KEY[l]) },
        attrs: { type: 'button', 'data-id': c.id, 'data-level': String(l), ...(gone ? { 'data-lost': gone.how } : {}) },
        click: () => el.focus(),
      }, h('i'), isNew(c) ? h('b', { key: 'ui.journal.new', attrs: { 'aria-hidden': 'true' } }) : null);
      el.addEventListener('focus', () => show(c));
      el.addEventListener('pointerenter', () => show(c));
      el.style.left = `${(at(c).x / COLS) * 100}%`;
      el.style.top = `${(at(c).y / ROWS) * 100}%`;
      return el;
    });

    const close = () => {
      app.audio.play('ui.back');
      for (const c of nodes) profile.clues[c.id] = level.get(c.id) ?? 0;
      save();
      app.layers.pop(layer);
      app.input.clear();
      resolve();
    };
    /** Trái/phải đi hết mọi nút theo cột; lên/xuống nhảy tới nút gần nhất theo hướng. */
    const move = (dir: 'up' | 'down' | 'left' | 'right') => {
      const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
      if (i < 0) return buttons[0]?.focus();
      if (dir === 'left' || dir === 'right') return buttons[(i + (dir === 'right' ? 1 : buttons.length - 1)) % buttons.length]?.focus();
      const from = nodes[i] as ClueNode;
      let best = -1;
      let score = Infinity;
      nodes.forEach((n, k) => {
        const dy = (n.gy - from.gy) * (dir === 'down' ? 1 : -1);
        const s = dy + Math.abs(n.gx - from.gx) * 0.6;
        if (dy > 0 && s < score) { best = k; score = s; }
      });
      buttons[best]?.focus();
    };

    const layer: Layer = {
      id: 'journal',
      root: h('div', { cls: 'overlay opaque' }, h('section', { cls: 'panel wide journal', attrs: { role: 'dialog', 'aria-modal': 'true' } },
        h('header', { cls: 'head' }, h('h2', { key: 'ui.journal.title' }), h('span', { cls: 'legend', key: 'ui.journal.legend' }), button('ui.back', close)),
        h('div', { cls: 'board' }, wires, ...buttons), detail)),
      onNav: (a) => {
        if (a === 'back' || a === 'pause' || a === 'journal') close();
        else if (a === 'confirm') return document.activeElement?.classList.contains('clue') ?? false;
        else move(a);
        return true;
      },
    };
    app.layers.push(layer);
    const first = buttons[Math.max(0, nodes.findIndex(isNew))];
    first?.focus();
  });
}
