/** Plays whole routes through the real runner, for tools/trace-routes.ts and tests. */
import { BRANCH_OF, ROUTES, type ContentDb, type RouteId, type RoomSpec, type Scope } from '../contract/content';
import type { SaveStore, StepInput, StoryNode, StoryRunner, StoryState } from '../contract/story';
import { evidenceRank } from './cond';
import { StoryError, errorCode } from './errors';
import { explore, inputsTo } from './explore';
import { buildGraph, type StoryGraph } from './graph';
import { createRunner, newStoryState } from './runner';

export interface RouteTrace {
  route: RouteId;
  nodes: number;
  /** line + narrate steps. */
  textSteps: number;
  choices: number;
  interacts: number;
  roomsByObjective: Record<string, number>;
  /** After D2, as 'bossId (tier)'. */
  bosses: string[];
  d1: string | null;
  d2: string | null;
  endingId: string | null;
  checkpoints: string[];
  missions: string[];
  /** Estimate for the shipped build. Not a measurement. */
  estimatedMinutes: number;
  /** Sums of the authors' own targets for the missions on this path. */
  targetMinutesBuild: number;
  targetMinutesFull: number;
  /** roomId / interactionId sequence after D2. */
  signature: string[];
  /** The same sequence reduced to what is played: template, objective, boss, gimmick, interaction kind. */
  playSignature: string[];
}

/** Assumed seconds per step. Guesses for planning only, to be replaced by playtest numbers. */
export const ESTIMATE = {
  textStep: 3.5, choice: 8, reward: 10, interact: 10, zoneVisit: 90, bossSkirmish: 90, bossFinal: 180, bossSummit: 90,
} as const;

function roomSeconds(room: RoomSpec | undefined): number {
  if (!room) return 60;
  if (room.zone) return ESTIMATE.zoneVisit;
  if (room.boss) return { skirmish: ESTIMATE.bossSkirmish, final: ESTIMATE.bossFinal, summit: ESTIMATE.bossSummit }[room.boss.tier];
  const o = room.objective;
  switch (o.type) {
    case 'none': return 30;
    case 'survive': return o.seconds + 15;
    case 'protect': return o.seconds + 20;
    case 'hold': return o.zones * o.seconds + 30;
    case 'sort': return o.pairs * 12 + 20;
    case 'escort': return 90;
    case 'defeat': return 75;
    default: return 60;
  }
}

/** A playthrough takes about a thousand states to find; far more than that means there is none. */
const PLAN_LIMIT = 300_000;

/** Finds player inputs from `from` to the ending of `route`, trying options in authored order. Throws E_NO_PATH. */
export function planRoute(g: StoryGraph, from: StoryState, route: RouteId): StepInput[] {
  const r = explore(g, {
    start: from, order: 'dfs',
    allow: (s) => (s.d1 === null || s.d1 === BRANCH_OF[route]) && (s.d2 === null || s.d2 === route),
    goal: (s) => s.routeId === route, limit: PLAN_LIMIT,
  });
  if (r.goal === null) {
    throw new StoryError('E_NO_PATH', `no path from ${from.nodeId} to the ending of ${route}${
      r.truncated ? ` (gave up after ${r.states.length} states, at ${r.stoppedAt}; check-content tells whether one exists)` : ''}`);
  }
  return inputsTo(r, r.goal);
}

/** The state in which the first playthrough found enters `scope`, for searching that scope alone. */
export function stateEntering(g: StoryGraph, scope: Scope): StoryState {
  const entry = `${scope}.start`;
  let found: StoryState | null = null;
  explore(g, {
    order: 'dfs', limit: PLAN_LIMIT,
    allow: (s) => found === null && (s.d1 === null || scope.startsWith(s.d1.toLowerCase())) && (s.d2 === null || s.d2.toLowerCase() === scope),
    onState: (s) => { if (s.nodeId === entry) found = s; },
  });
  if (found === null) throw new StoryError('E_NO_PATH', `no path to ${entry}`);
  return found;
}

/** Feeds planned inputs to a runner, picking the first offered reward, until the ending or until `stop` returns true. */
function play(runner: StoryRunner, plan: StepInput[], stop?: (r: StoryRunner) => boolean): void {
  const queue = [...plan];
  for (;;) {
    const step = runner.current();
    if (step.kind === 'ending' || stop?.(runner)) return;
    const input: StepInput | undefined = step.kind === 'reward' ? { kind: 'pickReward', upgradeId: step.options[0] as string } : queue.shift();
    if (!input) throw new StoryError('E_PLAN_SHORT', `plan ran out at ${step.nodeId}`);
    runner.advance(input);
  }
}

export function traceRoute(g: StoryGraph, route: RouteId, seed = 1): RouteTrace {
  const start = newStoryState(seed);
  const plan = planRoute(g, start, route);
  const visited: StoryNode[] = [];
  const runner = createRunner(g, start, { onVisit: (n) => visited.push(n) });
  play(runner, plan);
  const s = runner.state;
  const t: RouteTrace = {
    route, nodes: visited.length, textSteps: 0, choices: 0, interacts: 0, roomsByObjective: {}, bosses: [],
    d1: s.d1, d2: s.d2, endingId: s.endingId, checkpoints: [], missions: [], estimatedMinutes: 0,
    targetMinutesBuild: 0, targetMinutesFull: 0, signature: [], playSignature: [],
  };
  let seconds = 0;
  let afterD2 = false;
  for (const n of visited) {
    if (n.type === 'line' || n.type === 'narrate') { t.textSteps++; seconds += ESTIMATE.textStep; }
    else if (n.type === 'beat') seconds += n.ms / 1000;
    else if (n.type === 'choice') { t.choices++; seconds += ESTIMATE.choice; }
    else if (n.type === 'reward') seconds += ESTIMATE.reward;
    else if (n.type === 'checkpoint') t.checkpoints.push(n.id);
    else if (n.type === 'lock' && n.decision === 'D2') afterD2 = true;
    else if (n.type === 'interact') {
      t.interacts++;
      seconds += ESTIMATE.interact;
      if (afterD2) {
        t.signature.push(n.interactionId);
        t.playSignature.push(`ix:${g.interactions.get(n.interactionId)?.spec.kind ?? '?'}`);
      }
    } else if (n.type === 'room') {
      const room = g.rooms.get(n.roomId);
      const type = room?.objective.type ?? 'unknown';
      t.roomsByObjective[type] = (t.roomsByObjective[type] ?? 0) + 1;
      seconds += roomSeconds(room);
      if (afterD2) {
        t.signature.push(n.roomId);
        t.playSignature.push(['room', room?.template, type, room?.boss?.bossId, room?.boss?.gimmick].filter(Boolean).join(':'));
        if (room?.boss) t.bosses.push(`${room.boss.bossId} (${room.boss.tier})`);
      }
    }
  }
  const ids = new Set(visited.map((n) => n.id));
  for (const { spec } of g.missions) {
    if (!ids.has(spec.entryNode)) continue;
    t.missions.push(spec.id);
    t.targetMinutesBuild += spec.targetMinutesBuild || 0;
    t.targetMinutesFull += spec.targetMinutesFull || 0;
  }
  t.estimatedMinutes = Math.round(seconds / 6) / 10;
  return t;
}

export interface Probe {
  name: string;
  route: string;
  ok: boolean;
  detail: string;
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Loses every room on the way once and checks what a death may and may not change. */
export function probeDeaths(g: StoryGraph, route: RouteId): Probe {
  const runner = createRunner(g, newStoryState(1));
  const lost = new Set<string>();
  const problems: string[] = [];
  const freshLossAhead = (r: StoryRunner): boolean => {
    const step = r.current();
    return step.kind === 'room' && !lost.has(step.nodeId);
  };
  for (;;) {
    play(runner, planRoute(g, runner.state, route), freshLossAhead);
    const step = runner.current();
    if (step.kind !== 'room') break;
    lost.add(step.nodeId);
    const before = runner.state;
    runner.advance({ kind: 'roomResult', outcome: 'lose' });
    const after = runner.state;
    const check = (ok: boolean, what: string): void => { if (!ok) problems.push(`${step.nodeId}: ${what}`); };
    check(after.d1 === before.d1 && after.d2 === before.d2 && after.routeId === before.routeId, 'decision changed');
    check(after.deaths === before.deaths + 1, 'death not counted');
    check(after.runUpgrades.length === 0 && after.runTools?.length === 0, 'run upgrades or tools kept');
    check(Object.keys(after.zones ?? {}).length === 0, 'zone layout kept');
    check((before.shortcuts ?? []).every((x) => after.shortcuts?.includes(x)), 'shortcuts lost');
    check(Object.entries(before.evidence).every(([k, v]) => evidenceRank(after.evidence[k]) >= evidenceRank(v)), 'evidence lost');
    check(before.recruited.every((x) => after.recruited.includes(x)), 'companions lost');
    check(before.journal.every((x) => after.journal.includes(x)), 'journal lost');
    check(Object.keys(before.permissions).every((k) => k in after.permissions), 'permissions lost');
  }
  if (runner.state.routeId !== route) problems.push(`ended on route ${runner.state.routeId}`);
  return { name: 'lose-each-room-once', route, ok: problems.length === 0, detail: problems.join('; ') || `${lost.size} rooms lost, decisions kept` };
}

/** Saves right before and after each lock, reloads, and finishes; the copy from before D2 must still reach the sibling route. */
export async function probeSaves(g: StoryGraph, route: RouteId, store: SaveStore): Promise<Probe> {
  const problems: string[] = [];
  const runner = createRunner(g, newStoryState(7));
  const slots: { slot: string; state: StoryState }[] = [];
  let prev = runner.state;
  const plan = planRoute(g, prev, route);
  play(runner, plan, (r) => {
    const cur = r.state;
    if (cur.d1 !== prev.d1) slots.push({ slot: 'before-d1', state: prev }, { slot: 'after-d1', state: cur });
    if (cur.d2 !== prev.d2) slots.push({ slot: 'before-d2', state: prev }, { slot: 'after-d2', state: cur });
    prev = cur;
    return false;
  });
  if (slots.length !== 4) problems.push(`expected 4 save points, got ${slots.length}`);
  for (const { slot, state } of slots) {
    await store.save(slot, state);
    const loaded = await store.load(slot);
    if (!loaded || !same(loaded, state)) { problems.push(`${slot}: loaded state differs`); continue; }
    const resumed = createRunner(g, loaded);
    if (!same(resumed.state, state)) problems.push(`${slot}: resumed state differs`);
    play(resumed, planRoute(g, resumed.state, route));
    if (resumed.state.routeId !== route) problems.push(`${slot}: resumed run ended on ${resumed.state.routeId}`);
  }
  const sibling = ROUTES.find((r) => r !== route && BRANCH_OF[r] === BRANCH_OF[route]) as RouteId;
  if (slots.some((x) => x.slot === 'before-d2')) {
    await store.copy('before-d2', 'fork');
    const fork = createRunner(g, (await store.load('fork')) as StoryState);
    play(fork, planRoute(g, fork.state, sibling));
    if (fork.state.routeId !== sibling) problems.push(`fork ended on ${fork.state.routeId}`);
    if ((await store.load('before-d2'))?.d2 !== null) problems.push('forking changed the original slot');
  }
  return { name: 'save-around-d1-d2', route, ok: problems.length === 0, detail: problems.join('; ') || `4 save points restored, copy reached ${sibling}` };
}

/** Jumps a finished-lock state onto every lock with another value; each must be refused. */
export function probeIllegalLocks(g: StoryGraph, route: RouteId): Probe {
  const locked: StoryState = { ...newStoryState(1), d1: BRANCH_OF[route], d2: route, routeId: route };
  const problems: string[] = [];
  let tried = 0;
  for (const n of g.nodes.values()) {
    if (n.type !== 'lock' || n.value === (n.decision === 'D1' ? locked.d1 : locked.d2)) continue;
    tried++;
    try {
      createRunner(g, { ...locked, nodeId: n.id });
      problems.push(`${n.id}: accepted ${n.value}`);
    } catch (e) {
      if (!['E_LOCK_CONFLICT', 'E_LOCK_BRANCH'].includes(errorCode(e) ?? '')) problems.push(`${n.id}: unexpected ${String(e)}`);
    }
  }
  if (tried === 0) problems.push('no conflicting lock node found');
  return { name: 'illegal-lock', route, ok: problems.length === 0, detail: problems.join('; ') || `${tried} illegal locks refused` };
}

/** Longest common subsequence over the longer length: 1 = same journey, 0 = nothing shared. */
export function overlap(a: readonly string[], b: readonly string[]): number {
  let row = new Array<number>(b.length + 1).fill(0);
  for (const x of a) {
    const next = [0];
    b.forEach((y, j) => next.push(x === y ? (row[j] as number) + 1 : Math.max(row[j + 1] as number, next[j] as number)));
    row = next;
  }
  const longest = Math.max(a.length, b.length);
  return longest === 0 ? 1 : (row[b.length] as number) / longest;
}

/** Above this share of common steps two sibling journeys count as the same one. */
export const MAX_ID_OVERLAP = 0.5;
export const MAX_PLAY_OVERLAP = 0.7;

export interface JourneyComparison {
  routes: [RouteId, RouteId];
  idOverlap: number;
  playOverlap: number;
  ok: boolean;
}

/** Compares sibling routes after D2 with the closing interaction removed. */
export function compareJourneys(a: RouteTrace, b: RouteTrace): JourneyComparison {
  const idOverlap = overlap(a.signature.slice(0, -1), b.signature.slice(0, -1));
  const playOverlap = overlap(a.playSignature.slice(0, -1), b.playSignature.slice(0, -1));
  return { routes: [a.route, b.route], idOverlap, playOverlap, ok: idOverlap <= MAX_ID_OVERLAP && playOverlap <= MAX_PLAY_OVERLAP };
}

export interface TraceReport {
  traces: RouteTrace[];
  probes: Probe[];
  comparisons: JourneyComparison[];
  /** 'route: message' for routes that could not be played. */
  failures: string[];
}

export async function traceAll(db: ContentDb, makeStore: () => SaveStore, routes: readonly RouteId[] = ROUTES): Promise<TraceReport> {
  const g = buildGraph(db);
  const out: TraceReport = { traces: [], probes: [], comparisons: [], failures: [] };
  for (const route of routes) {
    try {
      out.traces.push(traceRoute(g, route));
    } catch (e) {
      out.failures.push(`${route}: ${e instanceof Error ? e.message : String(e)}`);
      continue;
    }
    const probes: [string, () => Probe | Promise<Probe>][] = [
      ['lose-each-room-once', () => probeDeaths(g, route)],
      ['save-around-d1-d2', () => probeSaves(g, route, makeStore())],
      ['illegal-lock', () => probeIllegalLocks(g, route)],
    ];
    for (const [name, run] of probes) {
      try { out.probes.push(await run()); }
      catch (e) { out.probes.push({ name, route, ok: false, detail: e instanceof Error ? e.message : String(e) }); }
    }
  }
  for (const [x, y] of [['A1', 'A2'], ['B1', 'B2'], ['C1', 'C2']]) {
    const a = out.traces.find((t) => t.route === x);
    const b = out.traces.find((t) => t.route === y);
    if (a && b) out.comparisons.push(compareJourneys(a, b));
  }
  return out;
}

export const traceOk = (r: TraceReport): boolean =>
  r.failures.length === 0 && r.probes.every((p) => p.ok) && r.comparisons.every((c) => c.ok);
