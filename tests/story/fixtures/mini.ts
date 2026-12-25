/** A tiny but complete six-route campaign. Nothing here is game content. */
import {
  BOSS_ORDER, FINAL_BOSS, FINAL_GIMMICK, ROUTES, SUMMIT_PHASES, type ContentDb, type RoomSpec, type RouteBranch, type Scope,
} from '../../../src/contract/content';
import type { InteractionSpec, MissionSpec, StoryNode } from '../../../src/contract/story';
import { clearBundles, registerBundle } from '../../../src/i18n';

export interface Mini {
  files: Record<string, unknown>;
  db: ContentDb;
  nodes(scope: Scope): StoryNode[];
  node<T extends StoryNode['type']>(id: string, type: T): Extract<StoryNode, { type: T }>;
  add(scope: Scope, ...nodes: StoryNode[]): void;
  room(id: string): RoomSpec;
  interaction(id: string): InteractionSpec;
  mission(id: string): MissionSpec;
  /** Registers every referenced locale key in 'vi'. Call after mutations unless the test is about missing keys. */
  registerLocales(): void;
}

const line = (id: string, next: string, speakerId = 'an'): StoryNode => ({ id, type: 'line', speakerId, textKey: `dlg.${id}`, next });

export function makeMini(): Mini {
  const files: Record<string, unknown> = {
    'content/characters/voices.json': { speakers: [{ id: 'an' }, { id: 'thu' }] },
    'content/combat/upgrades.json': {
      upgrades: ['a', 'b', 'c', 'd', 'e'].map((x) => ({ id: `up.${x}`, pools: ['pool.basic'], status: x === 'e' ? 'planned' : 'implemented' })),
    },
  };
  const put = (scope: Scope, nodes: StoryNode[], rooms: RoomSpec[], interactions: InteractionSpec[], missions: MissionSpec[]): void => {
    files[`content/story/${scope}.json`] = { scope, start: `${scope}.start`, nodes };
    files[`content/rooms/${scope}.json`] = { rooms };
    files[`content/story/interactions.${scope}.json`] = { interactions };
    files[`content/story/missions.${scope}.json`] = { missions };
  };
  const room = (scope: Scope, name: string, extra: Partial<RoomSpec>): RoomSpec => ({
    id: `room.${scope}.${name}`, titleKey: `room.${scope}.${name}`, template: 'arena', theme: 'hamic', objective: { type: 'defeat' }, ...extra,
  });
  const ix = (scope: Scope, name: string, kind: InteractionSpec['kind'], extra: Partial<InteractionSpec> = {}): InteractionSpec => ({
    id: `ix.${scope}.${name}`, kind, titleKey: `ix.${scope}.${name}.title`, hintKey: `ix.${scope}.${name}.hint`, outcome: 'done', ...extra,
  });
  const mission = (scope: Scope, nn: string, entryNode: string, exit: string, extra: Partial<MissionSpec> = {}): MissionSpec => ({
    id: `M-${scope.toUpperCase()}-${nn}`, titleKey: `mission.${scope}.${nn}.title`, summaryKey: `mission.${scope}.${nn}.summary`,
    entryNode, exitNodes: [exit], scenes: [], rooms: [], checkpointNodes: [], targetMinutesFull: 10, targetMinutesBuild: 2, changes: ['action'], ...extra,
  });

  put('pro', [
    { id: 'pro.start', type: 'checkpoint', next: 'pro.intro.01' },
    { id: 'pro.intro.01', type: 'line', speakerId: 'thu', textKey: 'dlg.pro.intro.01', cond: { lt: ['$deaths', 1] }, next: 'pro.intro.02', stage: { cast: ['an', 'thu'], cue: 'cue.pro.hum' } },
    { id: 'pro.intro.02', type: 'choice', options: [
      { id: 'invite', textKey: 'choice.pro.invite', effects: [{ recruit: 'quang' }, { companion: 'quang' }, { journal: 'pro.quang' }], next: 'pro.beat' },
      { id: 'alone', textKey: 'choice.pro.alone', previewKeys: ['preview.pro.alone'], next: 'pro.beat' },
    ] },
    { id: 'pro.beat', type: 'beat', ms: 500, next: 'pro.hello' },
    { ...line('pro.hello', 'pro.fight'), cond: { recruited: 'quang' } },
    { id: 'pro.fight', type: 'room', roomId: 'room.pro.fight', outcomes: { win: 'pro.reward' }, onLose: 'pro.lose.01' },
    line('pro.lose.01', 'pro.lose.02'),
    { id: 'pro.lose.02', type: 'resume' },
    { id: 'pro.reward', type: 'reward', pool: 'pool.basic', next: 'pro.side' },
    { id: 'pro.side', type: 'choice', options: [
      { id: 'skip', textKey: 'choice.pro.skip', next: 'pro.cp2' },
      { id: 'visit', textKey: 'choice.pro.visit', next: 'pro.opt.01' },
    ] },
    line('pro.opt.01', 'pro.cp2'),
    { id: 'pro.cp2', type: 'checkpoint', next: 'pro.d1' },
    { id: 'pro.d1', type: 'room', roomId: 'room.pro.d1', outcomes: { 'plug.A': 'pro.lock.a', 'plug.B': 'pro.lock.b', 'plug.C': 'pro.lock.c' } },
    ...(['A', 'B', 'C'] as const).map((v): StoryNode => ({ id: `pro.lock.${v.toLowerCase()}`, type: 'lock', decision: 'D1', value: v, next: `${v.toLowerCase()}.start` })),
  ], [
    room('pro', 'fight', {}),
    room('pro', 'd1', { objective: { type: 'carry' }, companions: 'none', outcomes: ['plug.A', 'plug.B', 'plug.C'] }),
  ], [], [
    mission('pro', '01', 'pro.start', 'pro.cp2', { scenes: ['scene.pro.intro'], rooms: ['room.pro.fight'], checkpointNodes: ['pro.start'], failNode: 'pro.lose.01' }),
    mission('pro', '02', 'pro.opt.01', 'pro.cp2', { optional: true }),
  ]);

  for (const branch of ['A', 'B', 'C'] as RouteBranch[]) {
    const s = branch.toLowerCase() as Scope;
    const [x, y] = [`${s}1`, `${s}2`];
    put(s, [
      { id: `${s}.start`, type: 'checkpoint', next: `${s}.clock.01` },
      { id: `${s}.clock.01`, type: 'interact', interactionId: `ix.${s}.clock`, outcomes: { done: `${s}.clock.02` } },
      { id: `${s}.clock.02`, type: 'set', effects: [{ evidence: ['ev.two_clocks', 'confirmed'] }], next: `${s}.d2` },
      { id: `${s}.d2`, type: 'interact', interactionId: `ix.${s}.d2`, outcomes: { [x]: `${s}.lock.1`, [y]: `${s}.lock.2` } },
      { id: `${s}.lock.1`, type: 'lock', decision: 'D2', value: x.toUpperCase() as 'A1', next: `${x}.start` },
      { id: `${s}.lock.2`, type: 'lock', decision: 'D2', value: y.toUpperCase() as 'A1', next: `${y}.start` },
    ], [], [
      ix(s, 'clock', 'align'),
      ix(s, 'd2', 'place', { targets: [x, y].map((o) => ({ id: o, labelKey: `ix.${s}.d2.${o}`, outcome: o })) }),
    ], [mission(s, '01', `${s}.start`, `${s}.d2`)]);
  }

  for (const route of ROUTES) {
    const s = route.toLowerCase() as Scope;
    const first = route.endsWith('1');
    const [b1, b2, b3] = BOSS_ORDER[route];
    put(s, [
      { id: `${s}.start`, type: 'checkpoint', next: `${s}.boss1` },
      { id: `${s}.boss1`, type: 'room', roomId: `room.${s}.boss1`, outcomes: { win: `${s}.work` } },
      { id: `${s}.work`, type: 'room', roomId: `room.${s}.work`, outcomes: { win: `${s}.boss2` } },
      { id: `${s}.boss2`, type: 'room', roomId: `room.${s}.boss2`, outcomes: { win: `${s}.truth` } },
      { id: `${s}.truth`, type: 'set', effects: [{ evidence: ['ev.msg_from_an', 'confirmed'] }, { evidence: ['ev.ha_left_by_choice', 'confirmed'] }], next: `${s}.cp` },
      { id: `${s}.cp`, type: 'checkpoint', next: `${s}.final` },
      { id: `${s}.final`, type: 'room', roomId: `room.${s}.final`, outcomes: { win: `${s}.tcc1` } },
      { id: `${s}.tcc1`, type: 'room', roomId: `room.${s}.tcc1`, outcomes: { win: `${s}.tcc2` } },
      { id: `${s}.tcc2`, type: 'room', roomId: `room.${s}.tcc2`, outcomes: { win: `${s}.after` } },
      { id: `${s}.after`, type: 'narrate', textKey: `dlg.${s}.after`, next: `${s}.last` },
      { id: `${s}.last`, type: 'interact', interactionId: `ix.${s}.last`, outcomes: { done: `${s}.end` } },
      { id: `${s}.end`, type: 'ending', endingId: `end.${s}` },
    ], [
      room(s, 'boss1', { objective: { type: 'boss' }, boss: { bossId: b1, tier: 'skirmish' } }),
      room(s, 'work', first
        ? { template: 'corridor', objective: { type: 'escort', lanes: 2, labelKey: `obj.${s}.work` } }
        : { template: 'vertical', objective: { type: 'survive', seconds: 30 } }),
      room(s, 'boss2', { objective: { type: 'boss' }, boss: { bossId: b2, tier: 'skirmish' } }),
      room(s, 'final', { objective: { type: 'boss' }, boss: { bossId: b3, tier: 'final', gimmick: FINAL_GIMMICK[route] } }),
      ...[1, 2].map((i) => room(s, `tcc${i}`, { objective: { type: 'boss' }, boss: { bossId: FINAL_BOSS, tier: 'summit', phases: SUMMIT_PHASES[route].slice(i * 2 - 2, i * 2) } })),
    ], [ix(s, 'last', 'hold')], [mission(s, '01', `${s}.start`, `${s}.end`)]);
  }

  const find = <T extends { id: string }>(prefix: string, field: string, id: string): T => {
    for (const [p, raw] of Object.entries(files)) {
      if (!p.startsWith(prefix)) continue;
      const hit = ((raw as Record<string, T[]>)[field] ?? []).find((x) => x.id === id);
      if (hit) return hit;
    }
    throw new Error(`fixture has no ${field} ${id}`);
  };
  const nodes = (scope: Scope): StoryNode[] => (files[`content/story/${scope}.json`] as { nodes: StoryNode[] }).nodes;
  return {
    files,
    db: { files },
    nodes,
    node: <T extends StoryNode['type']>(id: string, _type: T) => find<Extract<StoryNode, { type: T }>>('content/story/', 'nodes', id),
    add: (scope, ...list) => { nodes(scope).push(...list); },
    room: (id) => find('content/rooms/', 'rooms', id),
    interaction: (id) => find('content/story/interactions.', 'interactions', id),
    mission: (id) => find('content/story/missions.', 'missions', id),
    registerLocales() {
      clearBundles();
      const bundle: Record<string, string> = {};
      const walk = (v: unknown): void => {
        if (Array.isArray(v)) v.forEach(walk);
        else if (typeof v === 'object' && v !== null) {
          for (const [k, x] of Object.entries(v)) {
            if (k.endsWith('Key') && typeof x === 'string') bundle[x] = 'x';
            else if (k.endsWith('Keys')) for (const key of x as string[]) bundle[key] = 'x';
            else if (k === 'cue' && typeof x === 'string') bundle[`sub.${x.slice(4)}`] = 'x';
            else if (k === 'journal' && typeof x === 'string') bundle[`journal.${x}`] = 'x';
            else walk(x);
          }
        }
      };
      walk(files);
      registerBundle('vi', bundle);
    },
  };
}

