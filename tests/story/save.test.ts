import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SaveStore, StoryState } from '../../src/contract/story';
import { createIndexedDbStore, createMemoryStore, createStoryRunner, errorCode, migrateSave, newStoryState } from '../../src/story';
import oldSave from './fixtures/save-v0.json';
import { makeMini } from './fixtures/mini';

const codeOf = async (fn: () => unknown): Promise<string | null> => {
  try { await fn(); } catch (e) { return errorCode(e) ?? `untyped: ${String(e)}`; }
  return null;
};
const full: StoryState = {
  ...newStoryState(9), d1: 'A', d2: 'A1', routeId: 'A1', flags: { x: true, n: 2, w: 'ink' }, evidence: { 'ev.two_clocks': 'confirmed' },
  permissions: { 'rec.ha': 'revoked' }, recruited: ['quang'], companion: 'quang', nodeId: 'a1.final', checkpointNodeId: 'a1.cp',
  deaths: 3, roomDeaths: 1, seen: ['pro.intro.01'], runUpgrades: ['up.a'], journal: ['pro.quang'], playTicks: 777,
};

describe('migrateSave', () => {
  it('round-trips a current save through JSON and drops unknown fields', () => {
    expect(migrateSave(JSON.parse(JSON.stringify({ ...full, extra: 1 })))).toEqual(full);
  });
  it('keeps every field of a mid-zone entry and refuses broken ones', () => {
    const entry = {
      layoutSeed: -5, spawnAt: 'entry', cleared: [0], taken: ['rest.2', 'shop.has.tool.gie_lau'], seenCells: [0, 1], gates: ['1:0'], ground: [{ id: 'tool.e_ke', x: 1.5, y: 2 }],
      party: [{ id: 'an', hp: 40, grey: 6 }], energy: 12, toolCd: { 'tool.gie_lau': 30 }, flask: 1, rest: 2, at: { x: 733, y: 236 },
    };
    const withZone = (z: object) => JSON.parse(JSON.stringify({ ...full, zones: { 'zone.pro.t1': { ...entry, ...z } } })) as unknown;
    expect(migrateSave(withZone({})).zones).toEqual({ 'zone.pro.t1': entry });
    for (const bad of [{ party: [{ id: 'an', hp: -1, grey: 0 }] }, { party: {} }, { energy: 'x' }, { toolCd: { a: null } }, { flask: 0.5 }, { at: { x: 1 } }]) {
      expect(() => migrateSave(withZone(bad)), JSON.stringify(bad)).toThrow();
    }
  });
  it('upgrades the v0 fixture into a playable state', () => {
    const s = migrateSave(oldSave);
    expect(s).toMatchObject({
      saveVersion: 1, seed: 42, d1: 'B', d2: 'B2', routeId: 'B2', evidence: { 'ev.two_clocks': 'confirmed' },
      recruited: ['quang'], nodeId: 'b2.boss2', checkpointNodeId: 'b2.start', deaths: 2, roomDeaths: 0, runUpgrades: ['up.b'], journal: [], permissions: {},
    });
    expect(createStoryRunner(makeMini().db, s).current().nodeId).toBe('b2.boss2');
  });
  it.each<[string, unknown, string]>([
    ['null', null, 'E_SAVE_CORRUPT'],
    ['a list', [], 'E_SAVE_CORRUPT'],
    ['an empty object', {}, 'E_SAVE_CORRUPT'],
    ['a future version', { ...full, saveVersion: 99 }, 'E_SAVE_FUTURE'],
    ['a fractional version', { ...full, saveVersion: 0.5 }, 'E_SAVE_CORRUPT'],
    ['route and d2 disagreeing', { ...full, routeId: 'A2' }, 'E_SAVE_CORRUPT'],
    ['d2 outside the branch', { ...full, d1: 'B' }, 'E_SAVE_CORRUPT'],
    ['d2 without d1', { ...full, d1: null }, 'E_SAVE_CORRUPT'],
    ['bad evidence', { ...full, evidence: { x: 'maybe' } }, 'E_SAVE_CORRUPT'],
    ['negative deaths', { ...full, deaths: -1 }, 'E_SAVE_CORRUPT'],
    ['an object flag', { ...full, flags: { x: {} } }, 'E_SAVE_CORRUPT'],
    ['a missing list', { ...full, seen: undefined }, 'E_SAVE_CORRUPT'],
    ['display text in a flag', { ...full, flags: { x: 'a whole sentence' } }, 'E_SAVE_TEXT'],
    ['ending without route', { ...newStoryState(1), endingId: 'end.a1' }, 'E_SAVE_CORRUPT'],
  ])('refuses %s', async (_name, raw, code) => expect(await codeOf(() => migrateSave(raw))).toBe(code));
});

describe.each<[string, () => SaveStore]>([
  ['memory', createMemoryStore],
  ['indexeddb', () => createIndexedDbStore('test')],
])('%s store', (_name, make) => {
  let store: SaveStore;
  beforeEach(() => { vi.stubGlobal('indexedDB', new IDBFactory()); store = make(); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('saves, lists, loads and removes', async () => {
    expect(await store.list()).toEqual([]);
    expect(await store.load('one')).toBeNull();
    await store.save('one', full);
    expect(await store.load('one')).toEqual(full);
    const [info] = await store.list();
    expect(info).toEqual({ slot: 'one', saveVersion: 1, routeId: 'A1', d1: 'A', nodeId: 'a1.final', playTicks: 777, updatedAt: expect.any(Number) });
    await store.remove('one');
    expect(await store.list()).toEqual([]);
  });
  it('forks from a copy made before D2 without touching the original', async () => {
    const db = makeMini().db;
    await store.save('main', { ...newStoryState(3), d1: 'A', nodeId: 'a.d2', checkpointNodeId: 'a.start' });
    await store.copy('main', 'fork');
    const fork = createStoryRunner(db, (await store.load('fork')) as StoryState);
    fork.advance({ kind: 'interactResult', outcome: 'a2' });
    await store.save('fork', fork.state);
    expect((await store.load('fork'))?.routeId).toBe('A2');
    expect((await store.load('main'))?.routeId).toBeNull();
    expect((await store.list()).map((x) => x.slot)).toEqual(['fork', 'main']);
  });
  it('refuses to copy an empty slot or overwrite a good save with a broken one', async () => {
    expect(await codeOf(() => store.copy('none', 'x'))).toBe('E_SAVE_SLOT_MISSING');
    await store.save('one', full);
    expect(await codeOf(() => store.save('one', { ...full, deaths: -1 }))).toBe('E_SAVE_CORRUPT');
    expect(await store.load('one')).toEqual(full);
  });
});

describe('indexeddb failures', () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  it('throws a coded error when the API is absent', async () => {
    vi.stubGlobal('indexedDB', undefined);
    expect(await codeOf(() => createIndexedDbStore())).toBe('E_IDB_UNAVAILABLE');
  });
  it('rejects with a coded error when opening throws', async () => {
    vi.stubGlobal('indexedDB', { open() { throw new DOMException('no', 'SecurityError'); } });
    expect(await codeOf(() => createIndexedDbStore().list())).toBe('E_IDB_FAILED');
  });
  it('keeps data across store instances', async () => {
    vi.stubGlobal('indexedDB', new IDBFactory());
    await createIndexedDbStore('same').save('s', full);
    expect(await createIndexedDbStore('same').load('s')).toEqual(full);
  });
});
