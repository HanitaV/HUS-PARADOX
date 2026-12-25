/** The set-based search must find exactly what visiting every state finds. */
import { beforeAll, describe, expect, it } from 'vitest';
import type { ContentDb } from '../../src/contract/content';
import type { Cond, Effect, StoryNode } from '../../src/contract/story';
import { loadContent } from '../../src/content/load';
import { validateStoryContent } from '../../src/story';
import { compareScope, compareSearches } from '../../src/story/compare';
import { explore } from '../../src/story/explore';
import { SCOPES, buildGraph } from '../../src/story/graph';
import { exploreSymbolic } from '../../src/story/symbolic';
import { stateEntering } from '../../src/story/trace';
import { makeMini } from './fixtures/mini';
import { trimDoors, twinDoors } from './fixtures/scale';

/** Small stories with everything at once: loops, losses with and without a scene, shared flags, throwing effects, zone doors. */
function randomStory(seed: number): ContentDb {
  let x = seed * 2654435761 >>> 0;
  const rnd = (n: number): number => { x = (Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return ((x ^ (x >>> 13)) >>> 0) % n; };
  const pick = <T>(list: readonly T[]): T => list[rnd(list.length)] as T;
  const count = 14 + rnd(10);
  const ids = Array.from({ length: count }, (_, i) => (i === 0 ? 'pro.start' : `pro.n${i}`));
  // Mostly forwards, sometimes back.
  const to = (i: number): string => ids[rnd(6) === 0 ? rnd(count) : Math.min(count - 1, i + 1 + rnd(3))]!;
  const flag = (): string => pick(['f', 'g', 'h', 'k']);
  const leaf = (): Cond => pick<() => Cond>([
    () => ({ flag: flag() }), () => ({ eq: [flag(), pick([true, false, 1, 'w', null])] }), () => ({ gte: [flag(), 1 + rnd(2)] }), () => ({ lt: ['n', 2] }),
    () => ({ evidence: ['ev.two_clocks', pick(['inferred', 'confirmed'] as const)] }), () => ({ permission: ['rec', pick(['unasked', 'granted'] as const)] }),
    () => ({ recruited: 'quang' }), () => ({ eq: ['$companion', pick(['quang', null])] }), () => ({ seen: pick(ids) }),
    () => ({ gte: ['$roomDeaths', 1 + rnd(3)] }), () => ({ gte: [pick(['$loop', '$deaths']), 1 + rnd(2)] }), () => ({ eq: ['$d1', pick(['A', null])] }),
  ])();
  const cond = (): Cond => pick<() => Cond>([leaf, leaf, () => ({ not: leaf() }), () => ({ all: [leaf(), leaf()] }), () => ({ any: [leaf(), { not: leaf() }] })])();
  const effect = (): Effect => pick<() => Effect>([
    () => ({ set: [flag(), pick([true, false, 1, 2, 'w'])] }), () => ({ set: [flag(), true] }), () => ({ inc: [pick(['n', 'n', 'k']), 1] }), () => ({ rewind: 1 + rnd(3) }), () => ({ clear: 'runUpgrades' }),
    () => ({ evidence: ['ev.two_clocks', pick(['inferred', 'confirmed'] as const)] }), () => ({ permission: ['rec', pick(['granted', 'revoked'] as const)] }),
    () => ({ recruit: 'quang' }), () => ({ companion: pick(['quang', null]) }),
  ])();
  const nodes = ids.map((id, i): StoryNode => {
    const skip = rnd(3) === 0 ? { cond: cond() } : {};
    if (i === count - 1) return { id, type: 'ending', endingId: 'end.a1' };
    if (i === count - 2) return { id, type: 'lock', decision: 'D2', value: 'A1', next: ids[count - 1]! };
    if (i === 0) return { id, type: 'checkpoint', next: ids[1]! };
    if (i === 3) return { id, type: 'lock', decision: 'D1', value: 'A', next: ids[4]! };
    return pick<() => StoryNode>([
      () => ({ id, type: 'line', speakerId: 'an', textKey: 'k', next: to(i), ...skip }),
      () => ({ id, type: 'set', effects: [effect(), effect()], next: to(i), ...skip }),
      () => ({ id, type: 'set', effects: [effect()], next: to(i), ...skip }),
      () => ({ id, type: 'checkpoint', next: to(i), ...skip }),
      () => ({ id, type: 'choice', options: [{ id: 'x', textKey: 'k', effects: [effect()], next: to(i) }, { id: 'y', textKey: 'k', cond: cond(), next: to(i) }] }),
      () => ({ id, type: 'branch', cases: [{ cond: cond(), next: to(i) }, { cond: cond(), next: to(i) }], else: to(i) }),
      () => ({ id, type: 'room', roomId: `room.${pick(['plain', 'boss', 'zone'])}`, outcomes: { 'door.a': to(i), 'exit.b': to(i) }, ...(rnd(2) ? { onLose: 'pro.lose' } : {}) }),
      () => ({ id, type: 'reward', pool: 'none', next: to(i), ...skip }),
      () => ({ id, type: 'interact', interactionId: 'ix', outcomes: { done: to(i), cancel: to(i) } }),
    ])();
  });
  nodes.push(
    { id: 'pro.lose', type: 'branch', cases: [{ cond: { gte: ['$roomDeaths', 2] }, next: 'pro.lose.2' }], else: 'pro.lose.1' },
    { id: 'pro.lose.1', type: 'line', speakerId: 'an', textKey: 'k', next: 'pro.back' },
    { id: 'pro.lose.2', type: 'set', effects: [effect()], next: 'pro.back' }, { id: 'pro.back', type: 'resume' });
  const room = (id: string, extra: object): object => ({ id, titleKey: 'k', template: 'arena', theme: 'x', objective: { type: 'defeat' }, ...extra });
  return { files: {
    'content/story/pro.json': { scope: 'pro', start: 'pro.start', nodes },
    'content/rooms/pro.json': { rooms: [room('room.plain', {}), room('room.boss', { boss: { bossId: 'boss.x', tier: 'final', gimmick: 'g' } }), room('room.zone', { zone: 'zone.z' })] },
    'content/zones/pro.json': { zones: [{ id: 'zone.z', nodes: [{ id: 'a', outcome: 'door.a', hideFlag: 'f' }, { id: 'b', outcome: 'exit.b', needFlag: 'g' }] }] },
  } } as unknown as ContentDb;
}

describe('sets of states against states one by one', () => {
  it('agree on 400 random stories', () => {
    let complete = 0;
    let stuck = 0;
    let errors = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const g = buildGraph(randomStory(seed));
      expect(g.problems).toEqual([]);
      for (const deaths of [false, true]) {
        const c = compareSearches(g, { deaths }, 20_000);
        expect(c.differences, `seed ${seed}, deaths ${deaths}`).toEqual([]);
        if (c.complete) complete++;
        const r = exploreSymbolic(g, { deaths, onError: () => { errors++; } });
        if (r.stuck.length > 0) stuck++;
      }
    }
    // The stories must really exercise what is compared.
    expect(complete).toBeGreaterThan(700);
    expect(stuck).toBeGreaterThan(20);
    expect(errors).toBeGreaterThan(20);
  });

  describe('on the real story, entered as a playthrough would', () => {
    let db: ContentDb;
    beforeAll(() => { db = loadContent(); });
    it.each(SCOPES)('%s', (scope) => {
      const start = stateEntering(buildGraph(db), scope);
      const small = trimDoors(db, scope === 'pro' ? 1 : 2);
      for (const deaths of [false, true]) {
        // One or two doors per zone: small enough to finish, so both sets are proven equal. pro with losses is not. b1 with losses takes about 60_000 states since its hints after a second loss.
        const c = compareScope(small, scope, { deaths, start, limit: scope !== 'pro' ? 90_000 : deaths ? 4_000 : 150_000 });
        expect(c.differences).toEqual([]);
        if (scope !== 'pro' || !deaths) expect(c.complete).toBe(true);
        // All doors: as far as the budget goes, every state must be in the set.
        expect(compareScope(db, scope, { deaths, start, limit: 3_000 }).differences).toEqual([]);
      }
    }, 120_000);
  });
});

describe('growth', () => {
  it('handles twice the doors of the real game', () => {
    const { db, twins } = twinDoors(loadContent());
    expect(twins).toBeGreaterThan(40);
    const g = buildGraph(db);
    expect(g.problems).toEqual([]);
    const r = exploreSymbolic(g);
    expect(r.stopped).toBeNull();
    expect(r.ended.size).toBe(6);
    expect(r.stuck).toEqual([]);
    // Guards the shape of the growth: twice the doors must cost a few times more (about 0.5M -> 4-6M nodes), not 2^doors, and stay far
    // from DEFAULT_BDD_LIMIT (33.5M), where check:content would give up. Node counts depend on the variable order, so an edit to the
    // story moves this by a third either way: 4.1M, 4.3M and 5.5M were all measured on 25/12/2026 with 111 twin scenes. The old 5M was
    // set with far fewer doors. If this fails again, look for a condition that ties many flags together before raising it.
    expect(r.bddNodes).toBeLessThan(10_000_000);
  });
});

describe('running out of budget is reported, not suffered', () => {
  it('stops the set-based search and names the scope', () => {
    const m = makeMini();
    m.registerLocales();
    expect(validateStoryContent(m.db, { limit: 10 }).errors.join('\n')).toMatch(/E_SEARCH_LIMIT \w+: search 'no losses' ran out of budget at \S+ with \d+ decision nodes/);
  });
  it('stops the one-by-one search on states and on memory', () => {
    const m = makeMini();
    m.registerLocales();
    expect(validateStoryContent(m.db, { limit: 20, exact: true }).errors.join('\n')).toMatch(/E_SEARCH_LIMIT pro: search 'no losses' ran out of budget at pro\.\S+ with 20 states/);
    const r = explore(buildGraph(loadContent()), { order: 'bfs', maxHeapMb: 1 });
    expect(r).toMatchObject({ truncated: true, stoppedAt: expect.stringMatching(/^pro\./) });
    expect(r.states.length).toBeLessThan(20_000);
  });
});
