/** Regressions: saves that outlive content, losses, two tabs, and dying storage. Each case failed before its fix. */
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StoryNode, StoryState } from '../../src/contract/story';
import { createIndexedDbStore, createStoryRunner, errorCode, migrateSave, newStoryState, validateStoryContent } from '../../src/story';
import { condProblem, evalCond } from '../../src/story/cond';
import { makeMini, type Mini } from './fixtures/mini';

const codeOf = async (fn: () => unknown): Promise<string | null> => {
  try { await fn(); } catch (e) { return errorCode(e) ?? `untyped: ${String(e)}`; }
  return null;
};
const at = (nodeId: string, extra: Partial<StoryState> = {}): StoryState => ({ ...newStoryState(5), nodeId, ...extra });
const onA1 = { d1: 'A', d2: 'A1', routeId: 'A1' } as const;
const text = (id: string, next: string, extra: Partial<StoryNode> = {}): StoryNode =>
  ({ id, type: 'narrate', textKey: `dlg.${id}`, next, ...extra }) as StoryNode;
const errorsOf = (change: (m: Mini) => void): { errors: string[]; warnings: string[] } => {
  const m = makeMini();
  change(m);
  m.registerLocales();
  const report = validateStoryContent(m.db);
  expect(validateStoryContent(m.db, { exact: true })).toEqual(report);
  return report;
};

let mini: Mini;
beforeEach(() => { mini = makeMini(); });

describe('a save whose nodes were removed or renamed', () => {
  it('replaces a missing checkpoint at load, so the next loss does not crash', () => {
    const r = createStoryRunner(mini.db, at('a1.final', { ...onA1, checkpointNodeId: 'a1.cp_old' }));
    r.advance({ kind: 'roomResult', outcome: 'lose' });
    expect(r.state.checkpointNodeId).toBe('a1.cp');
    expect(r.current().nodeId).toBe('a1.final');
  });
  it('uses what was read last when node and checkpoint are both gone, and never crosses a lock backwards', () => {
    const gone = { nodeId: 'a1.x', checkpointNodeId: 'a1.y' };
    const late = createStoryRunner(mini.db, at('', { ...onA1, ...gone, seen: ['pro.intro.01', 'a1.after', 'a1.removed'] }));
    expect(late.state).toMatchObject({ checkpointNodeId: 'a1.cp', d1: 'A', d2: 'A1' });
    const bare = createStoryRunner(mini.db, at('', { ...onA1, ...gone, seen: ['pro.intro.01'] }));
    expect(bare.state.checkpointNodeId).toBe('a1.start');
  });
  it('refuses ids from no known scope instead of starting over', async () => {
    expect(await codeOf(() => createStoryRunner(mini.db, at('zz.x', { checkpointNodeId: 'zz.x', seen: ['pro.intro.01'] })))).toBe('E_SAVE_NODE_MISSING');
  });
  it('does not loop on a checkpoint id that became a resume node', () => {
    const r = createStoryRunner(mini.db, at('pro.d1', { checkpointNodeId: 'pro.lose.02' }));
    expect(r.state.checkpointNodeId).toBe('pro.cp2');
  });
  it('drops upgrades and companions the sim no longer knows', () => {
    mini.files['content/combat/fighters.json'] = { fighters: [{ id: 'an' }, { id: 'quang' }] };
    const r = createStoryRunner(mini.db, at('pro.fight', { runUpgrades: ['up.a', 'up.gone'], companion: 'gone' }));
    expect(r.current()).toMatchObject({ upgrades: ['up.a'], companion: null });
  });
  it('forgets the ending when it resumes before it', () => {
    const r = createStoryRunner(mini.db, at('a1.end_old', { ...onA1, checkpointNodeId: 'a1.cp', endingId: 'end.a1' }));
    expect(r.state.endingId).toBeNull();
  });
});

describe('locks and saves', () => {
  it.each<[string, Partial<StoryState>]>([
    ['branch B with D1 = A', { nodeId: 'b.clock.01', d1: 'A' }],
    ['branch A before D1', { nodeId: 'a.clock.01' }],
    ['route A2 with D2 = A1', { nodeId: 'a2.boss1', ...onA1 }],
    ['a checkpoint on another branch', { nodeId: 'a1.final', ...onA1, checkpointNodeId: 'b.start' }],
  ])('refuses an edited save standing in %s', async (_n, extra) => {
    expect(await codeOf(() => createStoryRunner(mini.db, at('', extra)))).toBe('E_SAVE_ROUTE');
  });
});

describe('losing', () => {
  it('counts losses in a row at one room even when another room lies on the way back', () => {
    mini.node('a1.cp', 'checkpoint').next = 'a1.look';
    mini.add('a1', { id: 'a1.look', type: 'room', roomId: 'room.a1.work', outcomes: { win: 'a1.final' } });
    const r = createStoryRunner(mini.db, at('a1.final', { ...onA1, checkpointNodeId: 'a1.cp' }));
    for (const want of [1, 2, 3]) {
      r.advance({ kind: 'roomResult', outcome: 'lose' });
      r.advance({ kind: 'roomResult', outcome: 'win' }); // a1.look
      expect(r.state.roomDeaths).toBe(want);
    }
    r.advance({ kind: 'roomResult', outcome: 'win' });
    expect(r.state.roomDeaths).toBe(0);
  });
  it('restarts the count at a different room', () => {
    const r = createStoryRunner(mini.db, at('a1.boss1', { ...onA1, checkpointNodeId: 'a1.start', roomDeaths: 2, roomDeathsAt: 'a1.final' }));
    r.advance({ kind: 'roomResult', outcome: 'lose' });
    expect(r.state).toMatchObject({ roomDeaths: 1, roomDeathsAt: 'a1.boss1' });
  });
});

describe('null in conditions', () => {
  const s = at('x', { flags: { off: false, zero: 0, empty: '', one: 1 } });
  it.each<[string, boolean]>([['unset', true], ['off', false], ['zero', false], ['empty', false], ['$companion', true], ['$d1', true], ['$deaths', false]])(
    'eq [%s, null] is %s', (name, want) => expect(evalCond({ eq: [name, null] }, s)).toBe(want));
  it('never converts types', () => {
    expect(evalCond({ eq: ['one', true] }, s)).toBe(false);
    expect(evalCond({ eq: ['one', '1'] }, s)).toBe(false);
  });
  it('is accepted by the validator', () => expect(condProblem({ eq: ['$companion', null] })).toBeNull());
});

describe('validator', () => {
  it('requires a checkpoint right after every lock, or quitting would undo the choice', () => {
    const { errors } = errorsOf((m) => {
      m.node('pro.lock.a', 'lock').next = 'a.start';
      const list = m.nodes('a');
      list[list.findIndex((n) => n.id === 'a.start')] = text('a.start', 'a.cp');
      m.add('a', { id: 'a.cp', type: 'checkpoint', next: 'a.clock.01' });
    });
    expect(errors).toEqual([expect.stringMatching(/^E_LOCK_NO_CHECKPOINT pro\.lock\.a/)]);
  });
  it('does not call a route solo-blocked because a recruited state was seen first', () => {
    // Nothing reads the companion any more, so both options lead to equivalent states.
    expect(errorsOf((m) => { delete m.node('pro.hello', 'line').cond; }).errors).toEqual([]);
  });
  it('rejects effect values a save would refuse', () => {
    const { errors } = errorsOf((m) => { m.node('a.clock.02', 'set').effects.push({ set: ['a.word', 'two words'] }); });
    expect(errors).toEqual([expect.stringMatching(/^E_EFFECT_TEXT a\.clock\.02/)]);
  });
  it('rejects comparisons with a type nobody writes', () => {
    const { errors } = errorsOf((m) => {
      m.node('a.clock.02', 'set').effects.push({ set: ['a.n', '3'] });
      m.node('a.clock.02', 'set').next = 'a.t';
      m.add('a', text('a.t', 'a.u', { cond: { gte: ['a.n', 1] } }), text('a.u', 'a.d2', { cond: { eq: ['a.n', 3] } }));
    });
    expect(errors.filter((e) => e.startsWith('E_COND_TYPE'))).toHaveLength(2);
  });
  it('warns when a loss would apply an inc twice', () => {
    const { warnings } = errorsOf((m) => {
      m.node('a1.start', 'checkpoint').next = 'a1.count';
      m.add('a1', { id: 'a1.count', type: 'set', effects: [{ inc: ['a1.n', 1] }], next: 'a1.boss1' });
    });
    expect(warnings).toEqual([expect.stringMatching(/^W_INC_REPLAY a1\.count/)]);
  });
  it('checks holdMs', () => {
    const { errors } = errorsOf((m) => { m.interaction('ix.a1.last').holdMs = 0; m.interaction('ix.a.clock').holdMs = 900; });
    expect(errors.filter((e) => e.startsWith('E_HOLD_MS'))).toHaveLength(2);
  });
});

describe('indexeddb under stress', () => {
  let live: IDBDatabase[];
  beforeEach(() => {
    live = [];
    const factory = new IDBFactory();
    const open = factory.open.bind(factory);
    factory.open = (...a) => {
      const req = open(...a);
      req.addEventListener('success', () => live.push(req.result));
      return req;
    };
    vi.stubGlobal('indexedDB', factory);
  });
  afterEach(() => { vi.unstubAllGlobals(); });
  const before = at('a.d2', { d1: 'A', checkpointNodeId: 'a.start' });
  const choseA1 = at('a1.start', { ...onA1, checkpointNodeId: 'a1.start' });
  const choseA2 = at('a2.start', { d1: 'A', d2: 'A2', routeId: 'A2', checkpointNodeId: 'a2.start' });

  it('does not let a stale tab overwrite a newer save or its locks', async () => {
    const [tab1, tab2] = [createIndexedDbStore('t'), createIndexedDbStore('t')];
    await tab1.save('slot1', before);
    await tab2.load('slot1');
    await tab1.save('slot1', choseA1);
    expect(await codeOf(() => tab2.save('slot1', choseA2))).toBe('E_SAVE_CONFLICT');
    expect((await tab1.load('slot1'))?.d2).toBe('A1');
    await tab1.save('slot1', { ...choseA1, deaths: 1 }); // the owner goes on saving
    await tab2.list(); // the player looks at the slots again and overwrites on purpose
    await tab2.save('slot1', choseA2);
    expect((await tab2.load('slot1'))?.d2).toBe('A2');
  });
  it('does not let two tabs start a game in the same empty slot', async () => {
    const [tab1, tab2] = [createIndexedDbStore('t'), createIndexedDbStore('t')];
    await Promise.all([tab1.list(), tab2.list()]);
    await tab1.save('slot1', choseA1);
    expect(await codeOf(() => tab2.save('slot1', before))).toBe('E_SAVE_CONFLICT');
    expect(await codeOf(() => tab2.copy('slot1', 'slot2'))).toBeNull();
  });
  it('reopens once when the browser has dropped the connection', async () => {
    const store = createIndexedDbStore('t');
    await store.save('slot1', before);
    live.forEach((db) => db.close());
    await store.save('slot1', choseA1);
    expect((await store.load('slot1'))?.d2).toBe('A1');
  });
  it('keeps the old save whole when a write dies half way', async () => {
    const store = createIndexedDbStore('t');
    await store.save('slot1', before);
    const db = live[0] as IDBDatabase;
    const begin = db.transaction.bind(db);
    db.transaction = (...a: Parameters<IDBDatabase['transaction']>) => {
      const tx = begin(...a);
      if (a[1] === 'readwrite') {
        const os = tx.objectStore('saves');
        const put = os.put.bind(os);
        os.put = (v) => { const r = put(v); r.addEventListener('success', () => tx.abort()); return r; };
        tx.objectStore = () => os;
      }
      return tx;
    };
    expect(await codeOf(() => store.save('slot1', choseA1))).toBe('E_IDB_FAILED');
    expect(await createIndexedDbStore('t').load('slot1')).toEqual(before);
    const [info] = await createIndexedDbStore('t').list();
    expect(info).toMatchObject({ nodeId: 'a.d2', routeId: null });
  });
});

describe('loop and zone fields', () => {
  it('fills them in for a save made before they existed', () => {
    const { runTools: _t, zones: _z, shortcuts: _s, roomDeathsAt: _r, ...old } = at('pro.fight', { deaths: 2 });
    expect(migrateSave(JSON.parse(JSON.stringify(old)))).toEqual(at('pro.fight', { deaths: 2, runTools: [], zones: {}, shortcuts: [], roomDeathsAt: null }));
  });
  it('round-trips a zone entry exactly as the sim writes it, and refuses a broken one', async () => {
    const zone = {
      layoutSeed: -1234567, spawnAt: 'phong_doc', cleared: [0, 3], taken: ['3.chunk.archive.x.0'], seenCells: [0, 1],
      gates: ['2:0'], ground: [{ id: 'tool.e_ke', x: 10.5, y: 240 }], shortcuts: ['shortcut'], loop: 1,
    };
    const s = at('pro.fight', { zones: { 'zone.a.x': zone }, shortcuts: ['zone.a.x:shortcut'], runTools: ['tool.e_ke'] });
    expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    for (const bad of [{ ...zone, layoutSeed: 'x' }, { ...zone, cleared: ['0'] }, { ...zone, ground: [{ id: 'a' }] }, 5]) {
      expect(await codeOf(() => migrateSave({ ...s, zones: { z: bad } }))).toBe('E_SAVE_CORRUPT');
    }
  });
  it('reads $loop as the number of losses', () => expect(evalCond({ gte: ['$loop', 2] }, at('x', { deaths: 2 }))).toBe(true));
  it('adds play time, carrying fractions, without touching anything else', async () => {
    const r = createStoryRunner(mini.db, at('pro.fight'));
    for (let i = 0; i < 4; i++) r.addPlayTicks(0.75);
    expect(r.state.playTicks).toBe(3);
    expect(r.current().nodeId).toBe('pro.fight');
    for (const bad of [-1, Number.NaN, Number.POSITIVE_INFINITY]) expect(await codeOf(() => r.addPlayTicks(bad))).toBe('E_PLAY_TICKS');
  });
});
