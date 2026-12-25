import { beforeEach, describe, expect, it } from 'vitest';
import { loadContent } from '../../src/content/load';
import type { Cond, StoryFile, StoryState } from '../../src/contract/story';
import { createStoryRunner, errorCode, newStoryState } from '../../src/story';
import { applyEffects, effectProblem, evalCond } from '../../src/story/cond';
import { makeMini, type Mini } from './fixtures/mini';

const codeOf = (fn: () => unknown): string | null => {
  try { fn(); } catch (e) { return errorCode(e) ?? `untyped: ${String(e)}`; }
  return null;
};
const at = (nodeId: string, extra: Partial<StoryState> = {}): StoryState => ({ ...newStoryState(5), nodeId, ...extra });
const onA1 = { d1: 'A', d2: 'A1', routeId: 'A1' } as const;

let mini: Mini;
beforeEach(() => { mini = makeMini(); });

describe('conditions and effects', () => {
  const s: StoryState = {
    ...at('x', onA1), flags: { on: true, n: 3, word: 'ink' }, evidence: { 'ev.x': 'inferred' }, permissions: { 'rec.ha': 'room_only' },
    recruited: ['quang'], companion: 'quang', deaths: 2, roomDeaths: 1, seen: ['pro.a'],
  };
  it.each<[Cond, boolean]>([
    [{ flag: 'on' }, true], [{ flag: 'off' }, false],
    [{ eq: ['word', 'ink'] }, true], [{ eq: ['word', 'pencil'] }, false], [{ eq: ['off', false] }, true], [{ eq: ['off', 0] }, true], [{ eq: ['off', true] }, false],
    [{ gte: ['n', 3] }, true], [{ gte: ['n', 4] }, false], [{ lt: ['unset', 1] }, true], [{ lt: ['n', 3] }, false],
    [{ gte: ['$deaths', 2] }, true], [{ eq: ['$roomDeaths', 1] }, true],
    [{ eq: ['$d1', 'A'] }, true], [{ eq: ['$d2', 'A1'] }, true], [{ eq: ['$route', 'A2'] }, false], [{ eq: ['$companion', 'quang'] }, true],
    [{ evidence: ['ev.x', 'inferred'] }, true], [{ evidence: ['ev.x', 'confirmed'] }, false], [{ evidence: ['ev.y', 'unknown'] }, true],
    [{ permission: ['rec.ha', 'room_only'] }, true], [{ permission: ['rec.loc', 'unasked'] }, true],
    [{ recruited: 'quang' }, true], [{ recruited: 'linh' }, false], [{ seen: 'pro.a' }, true],
    [{ not: { flag: 'on' } }, false], [{ all: [{ flag: 'on' }, { flag: 'off' }] }, false], [{ any: [{ flag: 'on' }, { flag: 'off' }] }, true],
  ])('%j is %s', (cond, want) => expect(evalCond(cond, s)).toBe(want));

  it('rejects an unknown builtin', () => expect(codeOf(() => evalCond({ flag: '$nope' }, s))).toBe('E_COND_VAR'));

  it('only ever raises evidence, and leaves earlier snapshots alone', () => {
    const next = { ...s };
    applyEffects([
      { evidence: ['ev.x', 'confirmed'] }, { evidence: ['ev.x', 'inferred'] }, { inc: ['n', 2] }, { inc: ['fresh', 1] }, { set: ['on', false] },
      { recruit: 'quang' }, { companion: null }, { journal: 'pro.j' }, { upgrade: 'up.a' }, { permission: ['rec.ha', 'revoked'] },
    ], next);
    expect(next).toMatchObject({
      evidence: { 'ev.x': 'confirmed' }, flags: { n: 5, fresh: 1, on: false }, recruited: ['quang'], companion: null,
      journal: ['pro.j'], runUpgrades: ['up.a'], permissions: { 'rec.ha': 'revoked' },
    });
    expect(s.evidence['ev.x']).toBe('inferred');
    expect(s.flags.n).toBe(3);
  });
});

describe('new loop effects', () => {
  const run = { deaths: 1, roomDeaths: 1, roomDeathsAt: 'pro.fight', runUpgrades: ['up.a'], runTools: ['tool.x'], zones: { z: { layoutSeed: 1 } }, shortcuts: ['z:n'], recruited: ['quang'] };
  it('rewind starts a loop like a loss does, up to its cap, without counting a loss anywhere', () => {
    const s: StoryState = { ...newStoryState(1), ...run };
    applyEffects([{ rewind: 2 }], s);
    expect(s).toMatchObject({ deaths: 2, roomDeaths: 1, roomDeathsAt: 'pro.fight', runUpgrades: [], runTools: [], zones: {}, shortcuts: ['z:n'], recruited: ['quang'] });
    const capped: StoryState = { ...s, runUpgrades: ['up.b'] };
    applyEffects([{ rewind: 2 }], capped);
    expect(capped).toMatchObject({ deaths: 2, runUpgrades: ['up.b'] });
  });
  it('clear drops the upgrades of the run and nothing else', () => {
    const s: StoryState = { ...newStoryState(1), ...run };
    applyEffects([{ clear: 'runUpgrades' }], s);
    expect(s).toMatchObject({ ...run, runUpgrades: [] });
  });
  it('checks the shape of both', () => {
    expect([{ rewind: 3 }, { clear: 'runUpgrades' }].map(effectProblem)).toEqual([null, null]);
    for (const bad of [{ rewind: 0 }, { rewind: 1.5 }, { rewind: '3' }, { clear: 'flags' }, { clear: true }]) expect(effectProblem(bad), JSON.stringify(bad)).toBeTruthy();
  });
  it('c1.mat.19 gives the upgrades away', () => {
    const n = (loadContent().files['content/story/c1.json'] as StoryFile).nodes.find((x) => x.id === 'c1.mat.19');
    expect(n).toMatchObject({ type: 'set', effects: expect.arrayContaining([{ clear: 'runUpgrades' }]) });
  });
  it('the companion choice of the prologue offers every recruit, Đạt included, and walks on with them', () => {
    const db = loadContent();
    for (const who of ['quang', 'linh', 'son', 'dat']) {
      const r = createStoryRunner(db, { ...newStoryState(1), recruited: [who], nodeId: 'pro.doi.04' });
      expect(r.current()).toMatchObject({ kind: 'choice', options: [{ id: who }, { id: 'mot_minh' }] });
      r.advance({ kind: 'choose', optionId: who });
      expect(r.state.companion).toBe(who);
    }
  });
});

describe('runner', () => {
  it('settles on the first presentable step and records what was read', () => {
    const r = createStoryRunner(mini.db, newStoryState(5));
    expect(r.current()).toMatchObject({ kind: 'line', nodeId: 'pro.intro.01', speakerId: 'thu' });
    r.advance({ kind: 'next' });
    expect(r.current()).toMatchObject({ kind: 'choice', options: [{ id: 'invite' }, { id: 'alone', previewKeys: ['preview.pro.alone'] }] });
    r.advance({ kind: 'choose', optionId: 'alone' });
    r.advance({ kind: 'next' }); // beat; pro.hello is skipped by its cond
    expect(r.current()).toMatchObject({ kind: 'room', nodeId: 'pro.fight', companion: null, outcomes: ['win'] });
    expect(r.state.seen).toEqual(['pro.intro.01', 'pro.intro.02']);
  });

  it('refuses mismatched input without changing state', () => {
    const r = createStoryRunner(mini.db, at('pro.intro.02'));
    const before = r.state;
    expect(codeOf(() => r.advance({ kind: 'next' }))).toBe('E_INPUT');
    expect(codeOf(() => r.advance({ kind: 'choose', optionId: 'nope' }))).toBe('E_OPTION');
    expect(r.state).toBe(before);
  });

  it('hides options whose cond fails', () => {
    mini.node('pro.side', 'choice').options[1]!.cond = { flag: 'never' };
    const r = createStoryRunner(mini.db, at('pro.side'));
    expect(r.current()).toMatchObject({ options: [{ id: 'skip' }] });
    expect(codeOf(() => r.advance({ kind: 'choose', optionId: 'visit' }))).toBe('E_OPTION');
  });

  it('rejects undeclared outcomes', () => {
    expect(codeOf(() => createStoryRunner(mini.db, at('pro.fight')).advance({ kind: 'roomResult', outcome: 'draw' }))).toBe('E_ROOM_OUTCOME');
    expect(codeOf(() => createStoryRunner(mini.db, at('pro.fight')).advance({ kind: 'roomResult', outcome: 'toString' }))).toBe('E_ROOM_OUTCOME');
    expect(codeOf(() => createStoryRunner(mini.db, at('a.d2', { d1: 'A' })).advance({ kind: 'interactResult', outcome: 'x' }))).toBe('E_INTERACT_OUTCOME');
  });

  it('gives a room its companion unless the room forbids one', () => {
    const extra = { recruited: ['quang'], companion: 'quang' };
    expect(createStoryRunner(mini.db, at('pro.fight', extra)).current()).toMatchObject({ companion: 'quang' });
    expect(createStoryRunner(mini.db, at('pro.d1', extra)).current()).toMatchObject({ companion: null });
  });

  it('derives the room seed from seed, node and deaths only', () => {
    const seedOf = (s: StoryState): number => {
      const step = createStoryRunner(mini.db, s).current();
      return step.kind === 'room' ? step.seed : -1;
    };
    expect(seedOf(at('pro.fight'))).toBe(seedOf(at('pro.fight', { flags: { x: 1 } })));
    expect(new Set([seedOf(at('pro.fight')), seedOf(at('pro.fight', { deaths: 1 })), seedOf(at('pro.d1')), seedOf(at('pro.fight', { seed: 6 }))]).size).toBe(4);
  });

  it('stops endless automatic chains', () => {
    mini.add('pro', { id: 'pro.loop', type: 'set', effects: [], next: 'pro.loop' });
    expect(codeOf(() => createStoryRunner(mini.db, at('pro.loop')))).toBe('E_AUTO_LOOP');
  });

  it('refuses duplicate node ids', () => {
    mini.add('a', { id: 'pro.start', type: 'resume' });
    expect(codeOf(() => createStoryRunner(mini.db))).toBe('E_CONTENT');
  });

  it('reports checkpoints, including one passed while loading', () => {
    const r = createStoryRunner(mini.db, at('pro.side'));
    const seen: string[] = [];
    r.onCheckpoint((s) => seen.push(`${s.nodeId}/${s.checkpointNodeId}`));
    r.advance({ kind: 'choose', optionId: 'skip' });
    expect(seen).toEqual(['pro.cp2/pro.cp2']);

    const early: string[] = [];
    createStoryRunner(mini.db).onCheckpoint((s) => early.push(s.checkpointNodeId));
    expect(early).toEqual(['pro.start']);
  });

  it('falls back to the checkpoint when the saved node is gone', () => {
    expect(createStoryRunner(mini.db, at('pro.gone', { checkpointNodeId: 'pro.cp2' })).current().nodeId).toBe('pro.d1');
    expect(createStoryRunner(mini.db, at('pro.gone', { checkpointNodeId: 'pro.gone2' })).state.checkpointNodeId).toBe('pro.start');
    mini.nodes('pro').splice(0, 1);
    expect(codeOf(() => createStoryRunner(mini.db, at('pro.gone', { checkpointNodeId: 'pro.gone2' })))).toBe('E_SAVE_NODE_MISSING');
  });
});

describe('locks', () => {
  it('locks D1 then D2 and sets the route', () => {
    const r = createStoryRunner(mini.db, at('pro.d1'));
    r.advance({ kind: 'roomResult', outcome: 'plug.B' });
    expect(r.state).toMatchObject({ d1: 'B', d2: null, routeId: null });
    r.advance({ kind: 'interactResult', outcome: 'done' });
    r.advance({ kind: 'interactResult', outcome: 'b2' });
    expect(r.state).toMatchObject({ d1: 'B', d2: 'B2', routeId: 'B2' });
  });
  it('refuses conflicts, foreign branches and wrong order, keeping the old state', () => {
    const r = createStoryRunner(mini.db, at('pro.d1', { d1: 'A' }));
    expect(codeOf(() => r.advance({ kind: 'roomResult', outcome: 'plug.B' }))).toBe('E_LOCK_CONFLICT');
    expect(r.state).toMatchObject({ d1: 'A', nodeId: 'pro.d1' });
    r.advance({ kind: 'roomResult', outcome: 'plug.A' }); // same value is fine
    expect(codeOf(() => createStoryRunner(mini.db, at('b.lock.1', { d1: 'A' })))).toBe('E_LOCK_BRANCH');
    expect(codeOf(() => createStoryRunner(mini.db, at('a.lock.2', onA1)))).toBe('E_LOCK_CONFLICT');
    expect(codeOf(() => createStoryRunner(mini.db, at('a.lock.1')))).toBe('E_LOCK_ORDER');
  });
  it('needs a route to end', () => {
    expect(codeOf(() => createStoryRunner(mini.db, at('a1.end')))).toBe('E_ENDING_NO_ROUTE');
    const r = createStoryRunner(mini.db, at('a1.end', onA1));
    expect(r.current()).toEqual({ kind: 'ending', nodeId: 'a1.end', endingId: 'end.a1', routeId: 'A1' });
    expect(r.state.endingId).toBe('end.a1');
    expect(codeOf(() => r.advance({ kind: 'next' }))).toBe('E_ENDED');
  });
});

describe('losing a room', () => {
  const carried = {
    ...onA1, recruited: ['quang'], companion: 'quang', journal: ['pro.quang'], evidence: { 'ev.two_clocks': 'confirmed' as const },
    permissions: { 'rec.ha': 'room_only' as const }, runUpgrades: ['up.a'],
  };
  it('goes straight to the checkpoint without onLose and keeps everything but the build', () => {
    const r = createStoryRunner(mini.db, at('a1.final', { ...carried, checkpointNodeId: 'a1.cp' }));
    const { runUpgrades: _u, ...kept } = carried;
    const seed = r.current();
    r.advance({ kind: 'roomResult', outcome: 'lose' });
    expect(r.state).toMatchObject({ ...kept, runUpgrades: [], deaths: 1, roomDeaths: 1, checkpointNodeId: 'a1.cp' });
    expect(r.current()).toMatchObject({ kind: 'room', nodeId: 'a1.final' });
    expect(r.current()).not.toEqual(seed);
    r.advance({ kind: 'roomResult', outcome: 'lose' });
    expect(r.state.roomDeaths).toBe(2);
    r.advance({ kind: 'roomResult', outcome: 'win' });
    expect(r.state).toMatchObject({ deaths: 2, roomDeaths: 0 });
  });
  it('plays the loss scene, then resumes; $deaths changes what is shown', () => {
    const r = createStoryRunner(mini.db, at('pro.fight', { checkpointNodeId: 'pro.start' }));
    r.advance({ kind: 'roomResult', outcome: 'lose' });
    expect(r.current().nodeId).toBe('pro.lose.01');
    r.advance({ kind: 'next' });
    expect(r.current().nodeId).toBe('pro.intro.02'); // pro.intro.01 needs $deaths < 1
  });
});

describe('rewards', () => {
  const optionsAt = (s: StoryState): string[] => {
    const step = createStoryRunner(mini.db, s).current();
    return step.kind === 'reward' ? step.options : [];
  };
  it('offers three implemented, unowned upgrades, the same ones each time', () => {
    const options = optionsAt(at('pro.reward'));
    expect(options).toHaveLength(3);
    expect(options).not.toContain('up.e');
    expect(optionsAt(at('pro.reward'))).toEqual(options);
    expect(optionsAt(at('pro.reward', { runUpgrades: ['up.a', 'up.b'] })).sort()).toEqual(['up.c', 'up.d']);
    expect(new Set(Array.from({ length: 20 }, (_, seed) => optionsAt({ ...at('pro.reward'), seed }).join())).size).toBeGreaterThan(1);
  });
  it('takes only an offered upgrade', () => {
    const r = createStoryRunner(mini.db, at('pro.reward'));
    expect(codeOf(() => r.advance({ kind: 'pickReward', upgradeId: 'up.e' }))).toBe('E_REWARD');
    const pick = optionsAt(at('pro.reward'))[0] as string;
    r.advance({ kind: 'pickReward', upgradeId: pick });
    expect(r.state.runUpgrades).toEqual([pick]);
  });
  it('skips the node when the file is missing or the pool is exhausted', () => {
    expect(createStoryRunner(mini.db, at('pro.reward', { runUpgrades: ['up.a', 'up.b', 'up.c', 'up.d'] })).current().nodeId).toBe('pro.side');
    delete mini.files['content/combat/upgrades.json'];
    expect(createStoryRunner(mini.db, at('pro.reward')).current().nodeId).toBe('pro.side');
  });
});
