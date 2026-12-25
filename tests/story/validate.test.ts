import { describe, expect, it } from 'vitest';
import type { StoryNode } from '../../src/contract/story';
import { registerBundle } from '../../src/i18n';
import { validateStoryContent } from '../../src/story';
import { makeMini, type Mini } from './fixtures/mini';

const run = (change: (m: Mini) => void, after?: (m: Mini) => void): { errors: string[]; warnings: string[] } => {
  const m = makeMini();
  change(m);
  m.registerLocales();
  after?.(m);
  return validateStoryContent(m.db);
};
const text = (id: string, next: string, extra: Partial<StoryNode> = {}): StoryNode =>
  ({ id, type: 'narrate', textKey: `dlg.${id}`, next, ...extra }) as StoryNode;
const drop = (m: Mini, scope: 'pro' | 'a' | 'a1', id: string): void => {
  const list = m.nodes(scope);
  list.splice(list.findIndex((n) => n.id === id), 1);
};

const listIn = (m: Mini, path: string, field: string): unknown[] => (m.files[path] as Record<string, unknown[]>)[field]!;

it('accepts the complete fixture', () => {
  expect(run(() => {})).toEqual({ errors: [], warnings: [] });
});

const readsOtherBranch = (m: Mini): void => {
  // Written, but only on another branch.
  m.node('b.clock.02', 'set').effects.push({ set: ['b.only', true] });
  m.node('a.clock.02', 'set').next = 'a.x';
  m.add('a', text('a.x', 'a.d2', { cond: { flag: 'b.only' } }));
};
const roomRightAfterLock = (m: Mini): void => {
  const start = m.nodes('a').findIndex((n) => n.id === 'a.start');
  m.nodes('a')[start] = { id: 'a.start', type: 'room', roomId: 'room.a.early', outcomes: { win: 'a.clock.01' } };
  listIn(m, 'content/rooms/a.json', 'rooms').push(
    { id: 'room.a.early', titleKey: 'room.a.early', template: 'arena', theme: 'hamic', objective: { type: 'defeat' } });
};

/** [expected code and place, violation] */
const violations: [string, (m: Mini) => void][] = [
  ['E_NODE_DUP pro.start', (m) => m.add('a', { id: 'pro.start', type: 'resume' })],
  ['E_NODE_SHAPE a.bad', (m) => m.add('a', { id: 'a.bad', type: 'nope' } as unknown as StoryNode)],
  ['E_FILE_SCOPE content/story/a.json', (m) => { (m.files['content/story/a.json'] as { scope: string }).scope = 'b'; }],
  ['E_SCOPE_MISSING c2', (m) => { delete m.files['content/story/c2.json']; }],
  ['E_START_MISSING a', (m) => { drop(m, 'a', 'a.start'); }],
  ['E_NODE_PREFIX odd.node', (m) => m.add('a', text('odd.node', 'a.d2'))],
  ['E_NODE_REF pro.beat', (m) => { m.node('pro.beat', 'beat').next = 'pro.nowhere'; }],
  ['E_NODE_REF a.clock.01', (m) => { m.node('a.clock.01', 'interact').outcomes.done = 'a.nowhere'; }],
  ['E_SCOPE_EDGE a1.after', (m) => { m.node('a1.after', 'narrate').next = 'a2.last'; }],
  ['E_SCOPE_EDGE pro.lock.a', (m) => { m.node('pro.lock.a', 'lock').next = 'b.start'; }],
  ['E_ROUTE_LEAK a2.last', (m) => { m.node('a1.after', 'narrate').next = 'a2.last'; }],
  ['E_UNREACHABLE a.orphan', (m) => m.add('a', text('a.orphan', 'a.d2'))],
  ['E_DEAD_END pro.pit', (m) => {
    m.add('pro', text('pro.pit', 'pro.pit'));
    m.node('pro.side', 'choice').options.push({ id: 'pit', textKey: 'choice.pro.pit', next: 'pro.pit' });
  }],
  ['E_SPEAKER pro.hello', (m) => { m.node('pro.hello', 'line').speakerId = 'nobody'; }],
  ['E_KEY_SCOPE story/a1.json#a1.after', (m) => { m.node('a1.after', 'narrate').textKey = 'dlg.a2.after'; }],
  ['E_ROOM_REF pro.fight', (m) => { m.node('pro.fight', 'room').roomId = 'room.pro.none'; }],
  ['E_ROOM_OUTCOME pro.fight', (m) => { m.node('pro.fight', 'room').outcomes.draw = 'pro.reward'; }],
  ['E_ROOM_OUTCOME_UNHANDLED pro.d1', (m) => { m.room('room.pro.d1').outcomes!.push('plug.D'); }],
  ['E_ROOM_LOSE pro.fight', (m) => { m.node('pro.fight', 'room').outcomes.lose = 'pro.lose.01'; }],
  ['E_ROOM_TEST_ONLY pro.fight', (m) => { m.room('room.pro.fight').testOnly = true; }],
  ['E_INTERACTION_REF a.clock.01', (m) => { m.node('a.clock.01', 'interact').interactionId = 'ix.a.none'; }],
  ['E_INTERACTION_OUTCOME a.clock.01', (m) => { m.node('a.clock.01', 'interact').outcomes.maybe = 'a.clock.02'; }],
  ['E_INTERACTION_OUTCOME_UNHANDLED a.clock.01', (m) => { m.interaction('ix.a.clock').cancellable = true; }],
  ['E_COND_UNSUPPORTED pro.fight', (m) => { m.node('pro.fight', 'room').cond = { recruited: 'quang' }; }],
  ['E_COND_UNWRITTEN a.x', readsOtherBranch],
  ['E_ONLOSE pro.fight', (m) => { m.node('pro.lose.01', 'line').next = 'pro.fight'; }],
  ['E_LOCK_NO_CHECKPOINT pro.lock.a', roomRightAfterLock],
  ['E_ENDING_ID a1.end', (m) => { m.node('a1.end', 'ending').endingId = 'end.good'; }],
  ['E_ENDING_ROUTE a1.end', (m) => { m.node('a1.end', 'ending').endingId = 'end.a2'; }],
  ['E_ENDING_NO_ACTION a1.end', (m) => { m.node('a1.final', 'room').outcomes.win = 'a1.end'; }],
  ['E_ENDING_MENU a1.pick', (m) => {
    m.node('a1.last', 'interact').outcomes.done = 'a1.pick';
    m.add('a1', { id: 'a1.other', type: 'ending', endingId: 'end.a2' }, text('a1.hop', 'a1.other'), {
      id: 'a1.pick', type: 'choice', options: [
        { id: 'x', textKey: 'choice.a1.x', next: 'a1.end' }, { id: 'y', textKey: 'choice.a1.y', next: 'a1.hop' }],
    });
  }],
  ['E_D2_TWO_CLOCKS a.lock.1', (m) => {
    // Only one of two options collects the clue, so a static walk would miss it.
    m.node('a.clock.01', 'interact').outcomes = { done: 'a.ask' };
    m.add('a', { id: 'a.ask', type: 'choice', options: [
      { id: 'look', textKey: 'choice.a.look', next: 'a.clock.02' }, { id: 'pass', textKey: 'choice.a.pass', next: 'a.d2' }] });
  }],
  ['E_FINAL_EVIDENCE a1.final', (m) => { m.node('a1.truth', 'set').effects[0] = { evidence: ['ev.msg_from_an', 'inferred'] }; }],
  ['E_FINAL_GIMMICK a1.final', (m) => { m.room('room.a1.final').boss!.gimmick = 'g.a2.roller_partition'; }],
  ['E_BOSS_ORDER a1.end', (m) => { m.room('room.a1.boss1').boss!.bossId = 'boss.xs'; }],
  ['E_BOSS_ORDER a1.end', (m) => { m.node('a1.final', 'room').outcomes = { win: 'a1.after' }; }],
  ['E_SUMMIT_PHASES a1.tcc1', (m) => { m.room('room.a1.tcc1').boss!.phases = ['gd', 'hoi']; }],
  ['E_BOSS_TIER a1.tcc2', (m) => { m.room('room.a1.tcc2').boss!.tier = 'final'; }],
  ['E_BOSS_TIER a1.end', (m) => { m.room('room.a1.final').boss!.tier = 'skirmish'; }],
  ['E_ROUTE_NO_ENDING A1', (m) => { m.node('a1.after', 'narrate').next = 'a1.after'; }],
  ['E_SOLO_BLOCKED A1', (m) => {
    m.node('pro.side', 'choice').options.shift(); // the optional mission becomes the only way on
  }],
  ['E_SOLO_BLOCKED B2', (m) => { m.node('pro.intro.02', 'choice').options.pop(); }],
  ['E_RUNTIME pro.side', (m) => { for (const o of m.node('pro.side', 'choice').options) o.cond = { recruited: 'quang' }; }],
  ['E_SOFTLOCK pro.beat', (m) => {
    m.node('pro.beat', 'beat').next = 'pro.wait';
    m.add('pro', text('pro.wait', 'pro.gate'), { id: 'pro.gate', type: 'branch', cases: [{ cond: { recruited: 'quang' }, next: 'pro.hello' }], else: 'pro.wait' });
  }],
  ['E_MISSION_REF M-PRO-01', (m) => { m.mission('M-PRO-01').rooms.push('room.pro.none'); }],
  ['E_MISSION_REF M-PRO-01', (m) => { m.mission('M-PRO-01').scenes.push('scene.pro.none'); }],
  ['E_MISSION_REF M-PRO-01', (m) => { m.mission('M-PRO-01').entryNode = 'pro.none'; }],
  ['E_FILE_START content/story/a.json', (m) => { (m.files['content/story/a.json'] as { start: string }).start = 'a.d2'; }],
  ['E_FILE_SHAPE content/rooms/a.json', (m) => { m.files['content/rooms/a.json'] = {}; }],
  ['E_SCOPE_UNKNOWN content/story/d.json', (m) => { m.files['content/story/d.json'] = { scope: 'd', start: 'd.start', nodes: [] }; }],
  ['E_INTERACTION_DUP ix.a.clock', (m) => { listIn(m, 'content/story/interactions.b.json', 'interactions').push(m.interaction('ix.a.clock')); }],
  ['E_INTERACTION_PREFIX ix.odd', (m) => { listIn(m, 'content/story/interactions.a.json', 'interactions').push({ ...m.interaction('ix.a.clock'), id: 'ix.odd' }); }],
  ['E_INTERACTION_SCOPE a.clock.01', (m) => { m.node('a.clock.01', 'interact').interactionId = 'ix.b.clock'; }],
  ['E_ROOM_DUP room.pro.fight', (m) => { listIn(m, 'content/rooms/a.json', 'rooms').push(m.room('room.pro.fight')); }],
  ['E_ROOM_PREFIX room.odd', (m) => { listIn(m, 'content/rooms/a.json', 'rooms').push({ ...m.room('room.pro.fight'), id: 'room.odd' }); }],
  ['E_ROOM_SCOPE a1.work', (m) => { m.node('a1.work', 'room').roomId = 'room.b1.work'; }],
  ['E_MISSION_DUP M-A-01', (m) => { listIn(m, 'content/story/missions.b.json', 'missions').push(m.mission('M-A-01')); }],
  ['E_CUE pro.hello', (m) => { m.node('pro.hello', 'line').stage = { cue: 'hum' }; }],
  ['E_KEY_SHAPE rooms/pro.json#room.pro.fight', (m) => { m.room('room.pro.fight').titleKey = 5 as unknown as string; }],
  ['E_COND_VALUE pro.hello', (m) => { m.node('pro.hello', 'line').cond = { eq: ['$route', 'D1'] }; }],
  ['E_UPGRADE a.clock.02', (m) => { m.node('a.clock.02', 'set').effects.push({ upgrade: 'up.none' }); }],
  ['E_MISSION_ID X-1', (m) => { m.mission('M-A-01').id = 'X-1'; }],
];
describe('each rule catches its violation', () => {
  it.each(violations)('%s', (want, change) => {
    const { errors } = run(change);
    expect(errors.filter((e) => e.startsWith(want)), errors.join('\n')).not.toEqual([]);
  });

  it.each([['the clean fixture', () => {}] as [string, (m: Mini) => void], ...violations])('searching sets of states reports the same as state by state: %s', (_want, change) => {
    const m = makeMini();
    // Make the count matter: a hint after the third loss, and a harmless room between the checkpoint and the fight.
    m.node('a1.final', 'room').onLose = 'a1.lose';
    m.add('a1', { id: 'a1.lose', type: 'branch', cases: [{ cond: { gte: ['$roomDeaths', 3] }, next: 'a1.hint' }], else: 'a1.back' },
      text('a1.hint', 'a1.back'), { id: 'a1.back', type: 'resume' });
    change(m);
    m.registerLocales();
    const merged = validateStoryContent(m.db);
    expect(merged).toEqual(validateStoryContent(m.db, { exact: true }));
    expect(merged.warnings.join()).not.toContain('W_NEVER_SHOWN a1.hint');
  });

  it('E_KEY_MISSING for text, subtitles and journal entries', () => {
    const m = makeMini();
    m.registerLocales();
    m.node('pro.hello', 'line').textKey = 'dlg.pro.nokey';
    m.node('pro.intro.01', 'line').stage!.cue = 'cue.pro.nokey';
    m.node('pro.side', 'choice').options[0]!.effects = [{ journal: 'pro.nokey' }];
    const missing = validateStoryContent(m.db).errors.filter((e) => e.startsWith('E_KEY_MISSING')).join('\n');
    expect(missing).toContain('dlg.pro.nokey');
    expect(missing).toContain('sub.pro.nokey');
    expect(missing).toContain('journal.pro.nokey');
  });

  it('E_SEARCH_LIMIT when the state search cannot finish', () => {
    const m = makeMini();
    m.registerLocales();
    expect(validateStoryContent(m.db, { limit: 20 }).errors.join('\n')).toContain('E_SEARCH_LIMIT');
  });

  it('a lock without a checkpoint really does crash after a loss', () => {
    const { errors } = run(roomRightAfterLock);
    expect(errors.join('\n')).toContain('E_LOCK_CONFLICT');
  });

  it('warns about lines nobody can see', () => {
    const { warnings } = run((m) => { m.node('pro.hello', 'line').cond = { all: [{ recruited: 'quang' }, { not: { recruited: 'quang' } }] }; });
    expect(warnings).toEqual([expect.stringContaining('W_NEVER_SHOWN pro.hello')]);
  });

  it('keeps the state count flat when choices are never read again', () => {
    const { errors } = run((m) => {
      const n = 40;
      m.node('pro.beat', 'beat').next = 'pro.c.0';
      for (let i = 0; i < n; i++) {
        const next = i === n - 1 ? 'pro.hello' : `pro.c.${i + 1}`;
        m.add('pro', { id: `pro.c.${i}`, type: 'choice', options: ['x', 'y'].map((o) => (
          { id: o, textKey: `choice.pro.${o}`, effects: [{ set: [`f${i}`, o] }], next })) });
      }
    });
    expect(errors).toEqual([]);
  });
});

it('resolves keys against the vi bundle only', () => {
  const { errors } = run((m) => { m.node('pro.hello', 'line').textKey = 'dlg.pro.english'; }, (m) => {
    m.node('pro.hello', 'line').textKey = 'dlg.pro.english2';
    registerBundle('en', { 'dlg.pro.english2': 'x' });
  });
  expect(errors.join('\n')).toContain('dlg.pro.english2');
});
