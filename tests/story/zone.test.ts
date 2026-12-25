/** A room node that points to a zone (RoomSpec.zone): doors, loops, permanent shortcuts. */
import { beforeEach, describe, expect, it } from 'vitest';
import type { RoomSpec } from '../../src/contract/content';
import type { ZoneEntry, ZoneNode } from '../../src/contract/zone';
import { createMemoryStore, createStoryRunner, errorCode, newStoryState, validateStoryContent } from '../../src/story';
import { buildGraph } from '../../src/story/graph';
import { exploreSymbolic } from '../../src/story/symbolic';
import { traceAll } from '../../src/story/trace';
import { makeMini, type Mini } from './fixtures/mini';

const ZONE = 'zone.a.kho';
/** a.start -> cp -> zone; every door plays a line, sets its flag and returns through the checkpoint; exit goes on. */
function withZone(optionalDoors: number): Mini {
  const m = makeMini();
  const door = (id: string, extra: Partial<ZoneNode> = {}): ZoneNode => ({ id, role: 'landmark', outcome: `door.${id}`, hideFlag: `a.khu.${id}`, ...extra });
  const side = Array.from({ length: optionalDoors }, (_, i) => door(`side${i}`, { optional: true }));
  const doors = [door('one'), door('two', { needFlag: 'a.khu.one' }), ...side];
  m.files['content/zones/a.json'] = { zones: [{
    id: ZONE, theme: 'archive', enemies: [], loot: [],
    nodes: [{ id: 'entry', role: 'entry' }, ...doors, { id: 'cut', role: 'shortcut' }, { id: 'exit', role: 'exit', outcome: 'exit.boss', needFlag: 'a.khu.two' }],
  }] };
  const outcomes = Object.fromEntries(doors.map((d) => [`door.${d.id}`, `a.${d.id}.01`]));
  m.files['content/rooms/zones.json'] = { rooms: [{
    id: 'room.a.zone_kho', titleKey: 'zone.a.kho.title', template: 'corridor', theme: 'archive', objective: { type: 'none' },
    outcomes: [...Object.keys(outcomes), 'exit.boss'], zone: ZONE,
  } satisfies RoomSpec] };
  m.node('a.start', 'checkpoint').next = 'a.khu.cp';
  m.add('a',
    { id: 'a.khu.cp', type: 'checkpoint', next: 'a.khu.room' },
    { id: 'a.khu.room', type: 'room', roomId: 'room.a.zone_kho', outcomes: { ...outcomes, 'exit.boss': 'a.clock.01' } },
    ...doors.flatMap((d) => [
      { id: `a.${d.id}.01`, type: 'narrate' as const, textKey: `dlg.a.${d.id}.01`, next: `a.${d.id}.02` },
      { id: `a.${d.id}.02`, type: 'set' as const, effects: [{ set: [`a.khu.${d.id}`, true] as [string, boolean] }], next: 'a.khu.cp' },
    ]));
  return m;
}
const check = (m: Mini): { errors: string[]; warnings: string[] } => { m.registerLocales(); return validateStoryContent(m.db); };
const zoneSpec = (m: Mini): { nodes: ZoneNode[] } => (m.files['content/zones/a.json'] as { zones: { nodes: ZoneNode[] }[] }).zones[0]!;

let m: Mini;
beforeEach(() => { m = withZone(2); });

describe('validator', () => {
  it('accepts a wired zone and plays every route through it', async () => {
    expect(check(m)).toEqual({ errors: [], warnings: [] });
    const r = await traceAll(m.db, createMemoryStore, ['A1', 'A2']);
    expect(r.failures).toEqual([]);
    expect(r.probes.filter((p) => !p.ok)).toEqual([]);
  });
  it('ignores a zone the story does not use yet', () => {
    const bare = makeMini();
    bare.files['content/zones/a.json'] = m.files['content/zones/a.json'];
    bare.files['content/rooms/zones.json'] = m.files['content/rooms/zones.json'];
    expect(check(bare)).toEqual({ errors: [], warnings: [] });
  });
  const node = (x: Mini) => x.node('a.khu.room', 'room');
  it.each<[string, (x: Mini) => void]>([
    ['E_ROOM_OUTCOME_UNHANDLED a.khu.room', (x) => { delete node(x).outcomes['door.side1']; }],
    ['E_ROOM_OUTCOME a.khu.room', (x) => { node(x).outcomes['door.none'] = 'a.one.01'; }],
    ['E_ZONE_OUTCOME a.khu.room', (x) => { zoneSpec(x).nodes[1]!.outcome = 'look.one'; node(x).outcomes['look.one'] = 'a.one.01'; delete node(x).outcomes['door.one']; }],
    ['E_ZONE_REF a.khu.room', (x) => { delete x.files['content/zones/a.json']; }],
    ['E_ROOM_TEST_ONLY a.khu.room', (x) => { x.room('room.a.zone_kho').testOnly = true; }],
    ['E_ROOM_SCOPE b.khu', (x) => { x.add('b', { ...node(x), id: 'b.khu' }); }],
    ['E_ZONE_NO_CHECKPOINT a.khu.room', (x) => { x.node('a.one.02', 'set').next = 'a.khu.room'; }],
    ['E_COND_UNWRITTEN a.khu.room', (x) => { zoneSpec(x).nodes[2]!.needFlag = 'a.khu.nobody'; }],
    // The flag that opens the exit is only set behind a door that needs the exit's flag first.
    ['E_SOFTLOCK a.khu.cp', (x) => { zoneSpec(x).nodes[1]!.needFlag = 'a.khu.two'; }],
  ])('%s', (want, change) => {
    change(m);
    const { errors, warnings } = check(m);
    expect(validateStoryContent(m.db, { exact: true })).toEqual({ errors, warnings });
    expect(errors.filter((e) => e.startsWith(want.replace('E_SOFTLOCK a.khu.cp', 'E_SOFTLOCK'))), errors.join('\n')).not.toEqual([]);
  });
  it('warns when a finished door scene could play again', () => {
    m.node('a.side0.02', 'set').cond = { recruited: 'quang' };
    expect(check(m).warnings).toEqual([expect.stringMatching(/^W_ZONE_DOOR_REPEATS a\.khu\.room: a path through door\.side0/)]);
  });
  it('stays small with many optional doors', () => {
    const cost = (doors: number): number => {
      const r = exploreSymbolic(buildGraph(withZone(doors).db), { deaths: true });
      expect(r).toMatchObject({ stopped: null, stuck: [] });
      return r.bddNodes;
    };
    // 2^40 orders of visiting; the cost must follow the number of doors, not the number of combinations.
    expect(cost(40)).toBeLessThan(cost(10) * 40);
  });
});

describe('runner', () => {
  const inZone = { ...newStoryState(3), d1: 'A' as const, nodeId: 'a.khu.cp', checkpointNodeId: 'a.khu.cp' };
  const entry: ZoneEntry = { layoutSeed: 1, spawnAt: 'one', cleared: [0, 2], taken: ['0.x.0'], shortcuts: ['cut'], loop: 0 };
  const zoneNow = (r: ReturnType<typeof createStoryRunner>): ZoneEntry => {
    const step = r.current();
    if (step.kind !== 'room' || !step.zone) throw new Error('not in a zone');
    return step.zone;
  };
  it('keeps the zone while the loop lasts, survives a save, and resets all but shortcuts on a loss', async () => {
    const store = createMemoryStore();
    const r = createStoryRunner(m.db, inZone);
    const first = zoneNow(r);
    expect(first).toMatchObject({ shortcuts: [], loop: 0 });
    r.advance({ kind: 'roomResult', outcome: 'door.one', zone: entry, tools: ['tool.x'], upgrades: ['up.a'] });
    r.advance({ kind: 'next' });
    const back = { ...entry, layoutSeed: first.layoutSeed };
    expect(zoneNow(r)).toEqual(back);
    expect(r.current()).toMatchObject({ tools: ['tool.x'], upgrades: ['up.a'] });

    await store.save('s', r.state);
    const loaded = createStoryRunner(m.db, (await store.load('s'))!);
    expect(loaded.state).toEqual(r.state);
    expect(zoneNow(loaded)).toEqual(back);

    loaded.advance({ kind: 'roomResult', outcome: 'lose', zone: { ...entry, shortcuts: ['cut'] }, tools: ['tool.x'] });
    expect(loaded.state).toMatchObject({ deaths: 1, zones: {}, runTools: [], runUpgrades: [], shortcuts: [`${ZONE}:cut`], flags: { 'a.khu.one': true } });
    expect(zoneNow(loaded)).toEqual({ layoutSeed: expect.any(Number), shortcuts: ['cut'], loop: 1 });
    expect(zoneNow(loaded).layoutSeed).not.toBe(first.layoutSeed);
  });
  it('refuses an upgrade that does not exist, leaving the state alone', () => {
    const r = createStoryRunner(m.db, inZone);
    const before = r.state;
    let code: string | null = null;
    try { r.advance({ kind: 'roomResult', outcome: 'door.one', upgrades: ['up.none'] }); } catch (e) { code = errorCode(e); }
    expect(code).toBe('E_ROOM_UPGRADE');
    expect(r.state).toBe(before);
  });
  it('drops a saved zone the content no longer has', () => {
    const r = createStoryRunner(m.db, { ...inZone, zones: { 'zone.a.gone': entry, [ZONE]: entry } });
    expect(Object.keys(r.state.zones ?? {})).toEqual([ZONE]);
  });
});
