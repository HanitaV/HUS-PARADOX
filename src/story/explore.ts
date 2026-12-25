/**
 * One-by-one search over story states, with a path back to the start for each. Two states are merged only when they agree on
 * everything the reachable conditions can still read (live-variable analysis), so the merge does not hide behaviour.
 * It finds single playthroughs (trace.ts) and is the reference for the set-based search in symbolic.ts, which checks the
 * whole game: here the number of states doubles with every optional door.
 */
import type { Cond, StepInput, StoryNode, StoryState } from '../contract/story';
import { evalCond, readVar, walkCond } from './cond';
import { autoNext, inputNext, isSkipped, rewardOptions, type CoreCtx } from './core';
import { StoryError } from './errors';
import { condsOf, edgesOf, effectsOf, zoneOf, type StoryGraph } from './graph';
import { newStoryState } from './runner';

/** Path facts that story state itself does not store. */
export interface PathFacts {
  /** 'bossId:tier:gimmick' of boss rooms beaten after D2, in order. */
  bosses: readonly string[];
  /** Same list as it was at the last checkpoint (restored when a loss rewinds). */
  bossesAtCheckpoint: readonly string[];
  /** Type of the last node that asked the player for a decision or an action. */
  lastAction: StoryNode['type'] | null;
}

export interface SearchState {
  s: StoryState;
  facts: PathFacts;
  parent: number;
  /** Input that led here from the parent; null for automatic moves. */
  input: StepInput | null;
  succ: number[];
  expanded: boolean;
  terminal: 'ending' | 'error' | null;
}

export interface ExploreOptions {
  start?: StoryState;
  order: 'bfs' | 'dfs';
  /** Also explore losing every room. */
  deaths?: boolean;
  limit?: number;
  /** Return false to cut a state before it is visited. */
  allow?: (s: StoryState, node: StoryNode, skipped: boolean) => boolean;
  /** Anything `allow` reads beyond the node, d1 and d2 must be named here, or a cut state could absorb an allowed one. */
  split?: (s: StoryState) => string;
  /** Reference mode: merge only states that agree on everything any condition anywhere reads, and keep every loss count apart. */
  exact?: boolean;
  /** Called once per distinct state, before the node runs; cond-skipped nodes are reported with skipped = true. */
  onState?: (s: StoryState, node: StoryNode, facts: PathFacts, skipped: boolean) => void;
  onError?: (err: StoryError, nodeId: string) => void;
  /** Stop cleanly once the JS heap holds this many MB. */
  maxHeapMb?: number;
  /** Stop as soon as this holds at an ending. */
  goal?: (s: StoryState) => boolean;
}

export interface ExploreResult {
  states: SearchState[];
  goal: number | null;
  truncated: boolean;
  /** Node being expanded when the state or memory budget ran out. */
  stoppedAt: string | null;
}

export const DEFAULT_LIMIT = 2_000_000;
/** Node's heap ends near 4 GB. The reading includes garbage not collected yet, so a much lower budget would stop healthy searches. */
export const DEFAULT_MAX_HEAP_MB = 2_500;

/** 0 where the runtime does not say (browsers). */
function heapMb(): number {
  const p = (globalThis as { process?: { memoryUsage?: () => { heapUsed: number } } }).process;
  return p?.memoryUsage ? p.memoryUsage().heapUsed / 2 ** 20 : 0;
}

/** Evidence that a path rule (validate.ts checkState) looks at when this node is shown. */
export function ruleEvidence(g: StoryGraph, n: StoryNode): readonly string[] {
  if (n.type === 'lock' && n.decision === 'D2') return ['ev.two_clocks'];
  return n.type === 'room' && g.rooms.get(n.roomId)?.boss?.tier === 'final' ? ['ev.msg_from_an', 'ev.ha_left_by_choice'] : [];
}

/** Which checkpoints can be the current one at each node. */
export function checkpointsAt(g: StoryGraph, startNode: string, startCheckpoint: string): Map<string, Set<string>> {
  const at = new Map<string, Set<string>>([[startNode, new Set([startCheckpoint])]]);
  const queue = [startNode];
  const push = (to: string, cps: Iterable<string>): void => {
    if (!g.nodes.has(to)) return;
    let set = at.get(to);
    const fresh = !set;
    if (!set) at.set(to, (set = new Set()));
    const before = set.size;
    for (const c of cps) set.add(c);
    if (fresh || set.size > before) queue.push(to);
  };
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    const n = g.nodes.get(id);
    if (!n) continue;
    const cps = at.get(id) as Set<string>;
    const out = n.type === 'checkpoint' ? new Set(n.cond ? [...cps, id] : [id]) : cps;
    for (const e of edgesOf(n)) push(e.to, out);
    if (n.type === 'resume' || (n.type === 'room' && n.onLose === undefined)) for (const c of [...cps]) push(c, [c]);
  }
  return at;
}

function readsOf(c: Cond, into: Set<string>): void {
  walkCond(c, (leaf) => {
    if ('flag' in leaf) into.add(`v:${leaf.flag}`);
    else if ('eq' in leaf) into.add(`v:${leaf.eq[0]}`);
    else if ('gte' in leaf) into.add(`v:${leaf.gte[0]}`);
    else if ('lt' in leaf) into.add(`v:${leaf.lt[0]}`);
    else if ('evidence' in leaf) into.add(`e:${leaf.evidence[0]}`);
    else if ('permission' in leaf) into.add(`p:${leaf.permission[0]}`);
    else if ('recruited' in leaf) into.add(`r:${leaf.recruited}`);
    else if ('seen' in leaf) into.add(`s:${leaf.seen}`);
  });
}

/** For each node, the variables some condition reachable from it may still read. */
export function liveVars(g: StoryGraph, deaths: boolean, start: StoryState): Map<string, string[]> {
  const cps = checkpointsAt(g, start.nodeId, start.checkpointNodeId);
  const live = new Map<string, Set<string>>();
  const preds = new Map<string, string[]>();
  const link = (from: string, to: string): void => {
    const list = preds.get(to);
    if (list) list.push(from); else preds.set(to, [from]);
  };
  // An inc throws on a string, so it reads the flags that may hold one.
  const strings = new Set<string>();
  for (const n of g.nodes.values()) for (const e of effectsOf(n)) if ('set' in e && typeof e.set[1] === 'string') strings.add(e.set[0]);
  for (const [name, x] of Object.entries(start.flags)) if (typeof x === 'string') strings.add(name);
  for (const [id, n] of g.nodes) {
    const own = new Set<string>();
    for (const c of condsOf(n)) readsOf(c, own);
    for (const e of effectsOf(n)) if ('inc' in e && strings.has(e.inc[0])) own.add(`v:${e.inc[0]}`);
    for (const ev of ruleEvidence(g, n)) own.add(`e:${ev}`);
    // The sim opens and hides zone doors by these flags.
    for (const d of zoneOf(g, n)?.nodes ?? []) for (const f of [d.needFlag, d.hideFlag]) if (d.outcome && f) own.add(`v:${f}`);
    live.set(id, own);
    for (const e of edgesOf(n)) if (deaths || e.via !== 'lose') link(id, e.to);
    if (n.type === 'resume' || (deaths && n.type === 'room' && n.onLose === undefined)) {
      for (const c of cps.get(id) ?? []) link(id, c);
    }
  }
  const queue = [...g.nodes.keys()];
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    const mine = live.get(id) as Set<string>;
    for (const p of preds.get(id) ?? []) {
      const theirs = live.get(p) as Set<string>;
      const before = theirs.size;
      for (const v of mine) theirs.add(v);
      if (theirs.size > before) queue.push(p);
    }
  }
  return new Map([...live].map(([id, set]) => [id, [...set].sort()]));
}

/** While a loss count stands for room X: where it can still be read or grow, and the largest value anyone there tells apart. */
interface LossSpan { nodes: Set<string>; cap: number }

/**
 * $roomDeaths belongs to one room. It stops mattering once X is won (reset) or another room is lost (restarts at 1),
 * so it only needs to be part of the key on the way from losing X back to X.
 */
function lossSpans(g: StoryGraph, start: StoryState): Map<string, LossSpan> {
  const cps = checkpointsAt(g, start.nodeId, start.checkpointNodeId);
  const out = new Map<string, LossSpan>();
  for (const [room, n] of g.nodes) {
    if (n.type !== 'room') continue;
    const back = [...(cps.get(room) ?? [])];
    const span: LossSpan = { nodes: new Set(), cap: 0 };
    const queue = n.onLose === undefined ? [...back] : [n.onLose];
    for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
      const at = g.nodes.get(id);
      if (!at || span.nodes.has(id)) continue;
      span.nodes.add(id);
      for (const c of condsOf(at)) walkCond(c, (leaf) => {
        if ('gte' in leaf && leaf.gte[0] === '$roomDeaths') span.cap = Math.max(span.cap, leaf.gte[1]);
        else if ('lt' in leaf && leaf.lt[0] === '$roomDeaths') span.cap = Math.max(span.cap, leaf.lt[1]);
        else if ('flag' in leaf && leaf.flag === '$roomDeaths') span.cap = Math.max(span.cap, 1);
        else if ('eq' in leaf && leaf.eq[0] === '$roomDeaths') span.cap = Math.max(span.cap, Number(leaf.eq[1]) + 1 || 1);
      });
      if (at.type === 'resume') queue.push(...back);
      else if (id !== room) queue.push(...edgesOf(at).filter((e) => e.via !== 'lose').map((e) => e.to));
    }
    out.set(room, span);
  }
  return out;
}

/** Largest constant each numeric variable is compared with; values above it are indistinguishable. */
export function numericCaps(g: StoryGraph): Map<string, number> {
  const caps = new Map<string, number>();
  for (const n of g.nodes.values()) for (const c of condsOf(n)) walkCond(c, (leaf) => {
    const cmp = 'eq' in leaf ? leaf.eq : 'gte' in leaf ? leaf.gte : 'lt' in leaf ? leaf.lt : 'flag' in leaf ? [leaf.flag, 0] as const : null;
    if (cmp && typeof cmp[1] === 'number') caps.set(cmp[0], Math.max(caps.get(cmp[0]) ?? 0, cmp[1]));
  });
  return caps;
}

interface Analysis { live: Map<string, string[]>; caps: Map<string, number>; checkpoints: Map<string, Set<string>>; written: Set<string> }
const analyses = new WeakMap<StoryGraph, Map<boolean, Analysis>>();

/**
 * liveVars and numericCaps, kept per graph (a graph must not change once searched). A search from the middle of the story
 * can use the analysis made from its start: that one allows for every way to arrive, so it only keeps more states apart.
 */
function analyse(g: StoryGraph, deaths: boolean, start: StoryState): Pick<Analysis, 'live' | 'caps'> {
  const known = analyses.get(g) ?? new Map<boolean, Analysis>();
  analyses.set(g, known);
  let a = known.get(deaths);
  if (!a) {
    const fresh = newStoryState(1);
    a = {
      live: liveVars(g, deaths, fresh), caps: numericCaps(g), checkpoints: checkpointsAt(g, fresh.nodeId, fresh.checkpointNodeId),
      written: new Set([...g.nodes.values()].flatMap(effectsOf).flatMap((e) => ('set' in e && typeof e.set[1] === 'string' ? [e.set[0]] : []))),
    };
    known.set(deaths, a);
  }
  const covered = a.checkpoints.get(start.nodeId)?.has(start.checkpointNodeId)
    && Object.entries(start.flags).every(([name, x]) => typeof x !== 'string' || a.written.has(name));
  return covered ? a : { live: liveVars(g, deaths, start), caps: a.caps };
}

/** The path facts after `node` ran on `before`; `input` is null for automatic moves. */
export function factsAfter(g: StoryGraph, f: PathFacts, before: StoryState, node: StoryNode, input: StepInput | null): PathFacts {
  if (node.type === 'checkpoint') return { ...f, bossesAtCheckpoint: f.bosses };
  if (node.type === 'resume') return { ...f, bosses: f.bossesAtCheckpoint };
  if (node.type === 'room') {
    if (input?.kind === 'roomResult' && input.outcome === 'lose') {
      return { ...f, lastAction: 'room', bosses: node.onLose === undefined ? f.bossesAtCheckpoint : f.bosses };
    }
    const boss = g.rooms.get(node.roomId)?.boss;
    const bosses = boss && before.d2 !== null ? [...f.bosses, `${boss.bossId}:${boss.tier}:${boss.gimmick ?? ''}`].slice(-8) : f.bosses;
    return { ...f, lastAction: 'room', bosses };
  }
  return node.type === 'choice' || node.type === 'interact' || node.type === 'reward' ? { ...f, lastAction: node.type } : f;
}

export function explore(g: StoryGraph, opts: ExploreOptions): ExploreResult {
  const start = opts.start ?? newStoryState(1);
  const deaths = opts.deaths ?? false;
  const limit = opts.limit ?? DEFAULT_LIMIT;
  const maxHeap = opts.maxHeapMb ?? DEFAULT_MAX_HEAP_MB;
  const { live, caps } = analyse(g, deaths, start);
  const everything = [...new Set([...live.values()].flat())].sort();
  const spans = deaths && !opts.exact ? lossSpans(g, start) : null;
  const trackSeen = new Set<string>();
  for (const vars of live.values()) for (const v of vars) if (v.startsWith('s:')) trackSeen.add(v.slice(2));
  const ctx: CoreCtx = { graph: g, trackSeen };

  const keyOf = (s: StoryState, f: PathFacts): string => {
    const vals: unknown[] = [s.nodeId, s.d1, s.d2, f.lastAction, f.bosses.join('>')];
    if (opts.split) vals.push(opts.split(s));
    if (deaths || opts.exact) vals.push(s.checkpointNodeId, f.bossesAtCheckpoint.join('>'));
    for (const v of opts.exact ? everything : live.get(s.nodeId) ?? []) {
      const name = v.slice(2);
      switch (v[0]) {
        case 'v': {
          const x = readVar(s, name);
          if (deaths && name === '$roomDeaths' && s.roomDeathsAt != null) {
            const span = spans?.get(s.roomDeathsAt);
            if (span) {
              vals.push(span.cap > 0 && span.nodes.has(s.nodeId) ? `${s.roomDeathsAt}:${Math.min(s.roomDeaths, span.cap)}` : '-');
              break;
            }
            vals.push(s.roomDeathsAt);
          }
          vals.push(typeof x === 'number' ? Math.min(x, (caps.get(name) ?? 0) + 1) : typeof x === 'string' ? `'${x}` : x);
          break;
        }
        case 'e': vals.push(s.evidence[name]?.[0]); break;
        case 'p': vals.push(s.permissions[name]); break;
        case 'r': vals.push(s.recruited.includes(name)); break;
        default: vals.push(s.seen.includes(name));
      }
    }
    return vals.join('\u0001');
  };

  const states: SearchState[] = [];
  const index = new Map<string, number>();
  const work: number[] = [];
  let truncated = false;
  let stoppedAt: string | null = null;

  const enqueue = (s: StoryState, facts: PathFacts, parent: number, input: StepInput | null): number | null => {
    const key = keyOf(s, facts);
    const known = index.get(key);
    if (known !== undefined) {
      const st = states[known] as SearchState;
      if (opts.order === 'dfs' && !st.expanded) {
        Object.assign(st, { s, facts, parent, input });
        work.push(known);
      }
      return known;
    }
    if (states.length >= limit) { truncated = true; return null; }
    states.push({ s, facts, parent, input, succ: [], expanded: false, terminal: null });
    index.set(key, states.length - 1);
    work.push(states.length - 1);
    return states.length - 1;
  };

  const inputsFor = (s: StoryState, node: StoryNode): StepInput[] => {
    switch (node.type) {
      case 'choice':
        return node.options.filter((o) => !o.cond || evalCond(o.cond, s)).map((o) => ({ kind: 'choose', optionId: o.id }));
      case 'room': {
        // In a zone each door is one move, offered only while the sim would let the player through it.
        const doors = zoneOf(g, node)?.nodes;
        const list = Object.keys(node.outcomes).filter((o) => o !== 'lose' && (!doors
          || doors.some((d) => d.outcome === o && (!d.needFlag || readVar(s, d.needFlag)) && !(d.hideFlag && readVar(s, d.hideFlag)))));
        if (deaths) list.push('lose');
        return list.map((outcome) => ({ kind: 'roomResult', outcome }));
      }
      case 'interact': return Object.keys(node.outcomes).map((outcome) => ({ kind: 'interactResult', outcome }));
      // Upgrades are never read by conditions, so one pick stands for all.
      case 'reward': return rewardOptions(ctx, s, node.id, node.pool).slice(0, 1).map((upgradeId) => ({ kind: 'pickReward', upgradeId }));
      default: return [{ kind: 'next' }];
    }
  };

  enqueue({ ...start }, { bosses: [], bossesAtCheckpoint: [], lastAction: null }, -1, null);
  let head = 0;
  for (let turn = 1; opts.order === 'bfs' ? head < work.length : work.length > 0; turn++) {
    // A state takes 1-2 KB. With far fewer states than would fill the budget, the heap holds garbage of an earlier search.
    if (turn % 4096 === 0 && states.length > maxHeap * 200 && heapMb() > maxHeap) truncated = true;
    if (truncated) { stoppedAt = states[(opts.order === 'bfs' ? work[head] : work[work.length - 1]) as number]!.s.nodeId; break; }
    const i = (opts.order === 'bfs' ? work[head++] : work.pop()) as number;
    const st = states[i] as SearchState;
    if (st.expanded) continue;
    st.expanded = true;
    const nodeId = st.s.nodeId;
    const children: [StoryState, PathFacts, StepInput | null][] = [];
    try {
      const node = g.nodes.get(nodeId);
      if (!node) throw new StoryError('E_NODE_MISSING', `node ${nodeId} does not exist`);
      const skipped = isSkipped(node, st.s);
      if (opts.allow && !opts.allow(st.s, node, skipped)) { st.terminal = 'error'; continue; }
      opts.onState?.(st.s, node, st.facts, skipped);
      const s = { ...st.s };
      const next = autoNext(ctx, s, node);
      if (next !== null) {
        s.nodeId = next;
        children.push([s, skipped ? st.facts : factsAfter(g, st.facts, st.s, node, null), null]);
      } else if (node.type === 'ending') {
        st.terminal = 'ending';
        st.s = s;
        if (opts.goal?.(s)) return { states, goal: i, truncated, stoppedAt };
      } else {
        for (const input of inputsFor(s, node)) {
          const child = { ...s };
          child.nodeId = inputNext(ctx, child, node, input);
          children.push([child, factsAfter(g, st.facts, st.s, node, input), input]);
        }
      }
    } catch (e) {
      if (!(e instanceof StoryError)) throw e;
      st.terminal = 'error';
      opts.onError?.(e, nodeId);
      continue;
    }
    // A stack pops in reverse, so push the first option last to try it first.
    if (opts.order === 'dfs') children.reverse();
    for (const [s, f, input] of children) {
      const to = enqueue(s, f, i, input);
      if (to !== null) st.succ.push(to);
    }
  }
  return { states, goal: null, truncated, stoppedAt };
}

/** Player inputs from the start of the search to state `i`. Reward picks are left out: the replay picks for itself. */
export function inputsTo(r: ExploreResult, i: number): StepInput[] {
  const out: StepInput[] = [];
  for (let st = r.states[i]; st; st = r.states[st.parent]) {
    if (st.input && st.input.kind !== 'pickReward') out.push(st.input);
  }
  return out.reverse();
}

/** Ids of nodes whose explored states can never reach an ending (or an already reported error). */
export function stuckNodes(r: ExploreResult): string[] {
  const preds: number[][] = r.states.map(() => []);
  const queue: number[] = [];
  r.states.forEach((st, i) => {
    for (const to of st.succ) (preds[to] as number[]).push(i);
    if (st.terminal !== null || !st.expanded) queue.push(i);
  });
  const ok = new Uint8Array(r.states.length);
  for (const i of queue) ok[i] = 1;
  for (let i = queue.pop(); i !== undefined; i = queue.pop()) {
    for (const p of preds[i] as number[]) if (!ok[p]) { ok[p] = 1; queue.push(p); }
  }
  return [...new Set(r.states.filter((_, i) => !ok[i]).map((st) => st.s.nodeId))];
}
