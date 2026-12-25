import type { SimResult, TeamSetup } from '../contract/sim';
import type { App } from '../app/app';
import type { FighterInfo } from '../app/catalog';
import { isCustom } from '../app/settings';
import { btnLabel } from '../input/labels';
import { difficultyFile, type AiDifficulty } from '../sim/index';
import { t } from '../i18n';
import { button, h, setKey } from './dom';
import { portrait } from './portrait';
import { unitTag } from './unit-tag';

export interface DuelSetup { teams: [string[], string[]]; rival: 'p2' | 'ai'; arenaId: string; ai: AiDifficulty }

const AI: readonly AiDifficulty[] = ['easy', 'normal', 'hard'];

/** Mỗi bên chọn đúng hai người khác nhau; hai bên được trùng. Bấm người thứ ba thì người chọn sớm hơn rời đội. */
export function teamSelect(app: App, setup: DuelSetup): Promise<DuelSetup | 'replay' | null> {
  return new Promise((resolve) => {
    const root = h('main', { cls: 'overlay opaque' });
    const keys = h('p', { cls: 'duel-keys', attrs: { role: 'status' } });
    let shown = '';
    /** Trận sắp vào dùng bộ phím nào. Xem lại mỗi khung vì tay cầm có thể vừa cắm hoặc vừa rút. */
    const tellKeys = () => {
      app.input.setPlayers(setup.rival === 'p2');
      const which = app.input.mode === 'duel' ? 'ui.duel.keys_shared' : setup.rival === 'p2' ? 'ui.duel.keys_pad' : 'ui.duel.keys_solo';
      if (which === shown) return;
      shown = which;
      const story = app.settings.keys.story;
      const name = t(`ui.layout.${story.preset}.name`);
      const label = (btn: 'Attack' | 'Dodge', player: 0 | 1) => btnLabel(app.input, btn, player, 'keyboard');
      setKey(keys, which, {
        name: isCustom(story) ? t('settings.layout.custom', { name }) : name,
        attack: label('Attack', 0), dodge: label('Dodge', 0), attack2: label('Attack', 1), dodge2: label('Dodge', 1),
      });
    };
    const render = (focus: string) => {
      /** Vai trò của người đang được trỏ tới (ô chỉ đủ chỗ cho tên). */
      const roles = [h('p', { cls: 'role' }), h('p', { cls: 'role' })] as const;
      const titles = [h('p', { cls: 'epithet' }), h('p', { cls: 'epithet' })] as const;
      /** Đơn vị, cùng dòng với biệt danh: tên đầy đủ, hoặc nhãn ngắn ở cỡ chữ lớn nhất (CSS chọn). */
      const units = [h('span', { cls: 'unit-line' }), h('span', { cls: 'unit-line' })] as const;
      const describe = (side: 0 | 1, f: FighterInfo | undefined) => {
        if (!f) return;
        setKey(titles[side], f.titleKey);
        setKey(roles[side], f.roleKey);
        const unit = app.catalog.unit(f.id);
        const tag = unitTag(app.catalog, f.id);
        units[side].replaceChildren(...(unit && tag ? [h('span', { cls: 'unit-full', key: unit.nameKey }), tag] : []));
      };
      const team = (side: 0 | 1) => h('section', { cls: `pick t${side}`, aria: side ? 'a11y.team_right' : 'a11y.team_left' },
        h('h3', { key: side === 0 ? 'ui.duel.p1' : setup.rival === 'ai' ? 'ui.duel.cpu' : 'ui.duel.p2' }),
        h('div', { cls: 'grid' }, ...app.catalog.playable.map((f) => {
          const at = setup.teams[side].indexOf(f.id);
          const el = h('button', {
            cls: `btn fighter${at >= 0 ? ' on' : ''}`,
            attrs: { type: 'button', 'aria-pressed': String(at >= 0), 'data-id': `f${side}-${f.id}`, 'data-order': at >= 0 ? String(at + 1) : '' },
            click: () => {
              const list = setup.teams[side];
              if (at >= 0) list.splice(at, 1);
              else { list.push(f.id); if (list.length > 2) list.shift(); }
              app.audio.play('ui.confirm');
              render(`f${side}-${f.id}`);
            },
          }, portrait(app.palette, f, side === 0 ? 1 : -1), h('span', { cls: 'id' }, h('strong', { key: f.nameKey }), unitTag(app.catalog, f.id)), h('small', { cls: 'sr', key: f.roleKey }));
          for (const ev of ['focus', 'pointerenter']) el.addEventListener(ev, () => describe(side, f));
          return el;
        })), h('div', { cls: 'who-line' }, titles[side], units[side]), roles[side]);
      for (const side of [0, 1] as const) queueMicrotask(() => describe(side, app.catalog.playable.find((f) => f.id === setup.teams[side].at(-1))));
      const ready = setup.teams.every((x) => x.length === 2);
      const arena = app.catalog.arenas.find((a) => a.id === setup.arenaId);
      const start = button(ready ? 'ui.duel.start' : 'ui.duel.need_two', () => {
        if (!ready) return app.audio.play('ui.denied');
        app.audio.play('ui.confirm');
        resolve(setup);
      }, { cls: 'primary', attrs: { 'data-id': 'start', 'aria-disabled': String(!ready) } });
      root.replaceChildren(h('section', { cls: 'panel wide duel-pick' },
        h('header', { cls: 'head' }, h('h2', { key: 'ui.duel.title' }),
          app.debug ? button('ui.menu.replay', () => { app.audio.play('ui.confirm'); resolve('replay'); }, { attrs: { 'data-id': 'replay-last' } }) : null,
          button('ui.back', back)),
        h('div', { cls: 'versus' }, team(0), team(1)), keys,
        h('footer', { cls: 'pair' },
          button(setup.rival === 'ai' ? 'ui.duel.vs_cpu' : 'ui.duel.vs_human', () => {
            setup.rival = setup.rival === 'ai' ? 'p2' : 'ai';
            app.audio.play('ui.confirm');
            render('rival');
          }, { attrs: { 'data-id': 'rival' } }),
          setup.rival === 'ai' ? button('ui.duel.ai', () => {
            setup.ai = AI[(AI.indexOf(setup.ai) + 1) % AI.length] as AiDifficulty;
            app.audio.play('ui.confirm');
            render('ai');
          }, { attrs: { 'data-id': 'ai' }, params: { level: t(difficultyFile(app.db).ai[setup.ai].nameKey) } }) : null,
          button(arena?.titleKey ?? 'name.unknown', () => {
            const i = app.catalog.arenas.findIndex((a) => a.id === setup.arenaId);
            setup.arenaId = app.catalog.arenas[(i + 1) % app.catalog.arenas.length]?.id ?? setup.arenaId;
            app.audio.play('ui.confirm');
            render('arena');
          }, { attrs: { 'data-id': 'arena' } }),
          start)));
      root.querySelector<HTMLElement>(`[data-id="${focus}"]`)?.focus();
      tellKeys();
    };
    const back = () => { app.audio.play('ui.back'); resolve(null); };
    render('');
    root.querySelector('[data-id="start"]')?.setAttribute('data-autofocus', '');
    app.layers.show({
      id: 'team-select', root, frame: (dt) => { app.scene.menu(dt); tellKeys(); },
      onNav: (a) => { if (a !== 'back') return false; back(); return true; },
    });
  });
}

export function duelResult(app: App, result: SimResult, rival: TeamSetup['control']): Promise<'again' | 'teams' | 'menu'> {
  return new Promise((resolve) => {
    const titleKey = result.winnerTeam === null ? 'ui.result.draw'
      : result.winnerTeam === 0 ? (rival === 'ai' ? 'ui.result.you_win' : 'ui.result.p1_win')
        : rival === 'ai' ? 'ui.result.you_lose' : 'ui.result.p2_win';
    const why: Partial<Record<SimResult['reason'], string>> = { ko: 'ui.result.by_ko', timeout: 'ui.result.by_timeout', double_ko: 'ui.result.by_double_ko' };
    const pick = (r: 'again' | 'teams' | 'menu') => () => { app.audio.play('ui.confirm'); resolve(r); };
    const [a = 0, b = 0] = result.teamHpRatio; // tổng hai thành viên, tối đa 2
    app.layers.show({
      id: 'duel-result',
      root: h('main', { cls: 'overlay' }, h('section', { cls: 'panel dialog' },
        h('h1', { key: titleKey, attrs: { role: 'status' } }), h('p', { key: titleKey === 'ui.result.you_lose' && result.reason === 'ko' ? 'ui.result.by_ko_lost' : why[result.reason] ?? 'ui.result.by_other' }),
        h('p', { key: 'ui.result.hp', params: { left: Math.round(a * 50), right: Math.round(b * 50) } }),
        h('div', { cls: 'stack' }, button('ui.result.again', pick('again')), button('ui.result.teams', pick('teams')), button('ui.result.menu', pick('menu'))))),
      frame: (dt) => app.scene.menu(dt),
    });
  });
}
