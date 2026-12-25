import { beforeEach, describe, expect, it } from 'vitest';
import { BOSS_ORDER, BRANCH_OF, FINAL_BOSS, ROUTES } from '../../src/contract/content';
import { newStoryState } from '../../src/story';
import { createMemoryStore } from '../../src/save/memory';
import { buildGraph } from '../../src/story/graph';
import { overlap, planRoute, traceAll, traceOk, traceRoute } from '../../src/story/trace';
import { makeMini, type Mini } from './fixtures/mini';

let mini: Mini;
beforeEach(() => { mini = makeMini(); });

describe('six routes on the fixture', () => {
  it.each(ROUTES)('%s plays from start to its own ending', (route) => {
    const t = traceRoute(buildGraph(mini.db), route);
    expect(t).toMatchObject({ d1: BRANCH_OF[route], d2: route, endingId: `end.${route.toLowerCase()}` });
    expect(t.bosses.map((b) => b.split(' ')[0])).toEqual([...BOSS_ORDER[route], FINAL_BOSS, FINAL_BOSS]);
    expect(t.missions).toContain(`M-${route}-01`);
    expect(t.estimatedMinutes).toBeGreaterThan(0);
  });
  it('passes every probe and tells sibling routes apart', async () => {
    const r = await traceAll(mini.db, createMemoryStore);
    expect(r.probes.filter((p) => !p.ok)).toEqual([]);
    expect(r.probes).toHaveLength(18);
    expect(r.comparisons.filter((c) => !c.ok)).toEqual([]);
    expect(traceOk(r)).toBe(true);
  });
  it('fails sibling routes that play the same', async () => {
    for (const s of ['a1', 'a2']) for (const b of ['boss1', 'work', 'boss2', 'final', 'tcc1', 'tcc2']) {
      Object.assign(mini.room(`room.${s}.${b}`), { template: 'arena', objective: { type: 'defeat' }, boss: undefined });
    }
    const r = await traceAll(mini.db, createMemoryStore, ['A1', 'A2']);
    expect(r.comparisons[0]).toMatchObject({ idOverlap: 0, playOverlap: 1, ok: false });
  });
  it('reports a route that cannot be finished', async () => {
    mini.node('a1.after', 'narrate').next = 'a1.after';
    const r = await traceAll(mini.db, createMemoryStore, ['A1']);
    expect(r.failures[0]).toContain('E_NO_PATH');
    expect(traceOk(r)).toBe(false);
  });
  it('tries options in authored order', () => {
    expect(planRoute(buildGraph(mini.db), newStoryState(1), 'A1').find((i) => i.kind === 'choose')).toEqual({ kind: 'choose', optionId: 'invite' });
  });
});

it('overlap is the shared ordered share', () => {
  expect(overlap(['a', 'b', 'c'], ['a', 'x', 'c'])).toBeCloseTo(2 / 3);
  expect(overlap(['a'], ['b'])).toBe(0);
});
