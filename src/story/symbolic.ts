/**
 * Exhaustive search over story states where each node holds the SET of states that reach it (see bdd.ts), not one record
 * per state. Doors taken in any order, clues, companions and loss counts stay independent bits of one set, so n optional
 * doors cost about n instead of 2^n. No combination is left out: the result is the one `explore` would give.
 *
 * What a condition or an effect does is never written down again here. Every leaf condition and every effect touches one
 * variable, so each is tabulated by running the real evalCond / applyEffects / inputNext once per value of that variable.
 */
import type { Cond, Effect, Scalar, StoryNode, StoryState } from '../contract/story';
import { ALL, Bdd, BddLimit, EMPTY } from './bdd';
import { applyEffects, evalCond, readVar, walkCond } from './cond';
import { autoNext, inputNext, type CoreCtx } from './core';
import { StoryError } from './errors';
import { checkpointsAt, factsAfter, liveVars, numericCaps, ruleEvidence, type PathFacts } from './explore';
import { condsOf, effectsOf, edgesOf, zoneOf, type StoryGraph } from './graph';
import { newStoryState } from './runner';

export interface ScopeStats {
  /** Distinct states a one-by-one search would have to visit. */
  states: number;
  /** Search cells: node + decisions + checkpoint + bosses met. */
  cells: number;
}
export interface SymbolicOptions {
  start?: StoryState;
  /** Also explore losing every room. */
  deaths?: boolean;
  /** Nobody is ever recruited or walks along, and these nodes are never shown. */
  solo?: ReadonlySet<string>;
  /** Do not go past the nodes this refuses (it sees node ids only). */
  within?: (nodeId: string) => boolean;
  /** Budget in decision nodes, about 20 bytes each. */
  limit?: number;
  /** Called for each node and each combination of facts the path rules read there. Evidence not read by a rule is left out. */
  onState?: (s: StoryState, node: StoryNode, facts: PathFacts, skipped: boolean) => void;
  onError?: (err: StoryError, nodeId: string) => void;
}
export interface SymbolicResult {
  /** Set when the budget ran out: where, and nothing below is complete. */
  stopped: { scope: string; nodeId: string } | null;
  /** Routes with a reachable ending. */
  ended: Set<string | null>;
  /** Nodes with a reachable state from which no ending can be reached. */
  stuck: string[];
  scopes: Map<string, ScopeStats>;
  bddNodes: number;
  /**
   * What this search keeps of a concrete state, or null when that state is not in the explored set. For tests: if every state
   * of a one-by-one search has a projection and there are as many different ones as `scopes` counts, both sets are equal.
   */
  project: (s: StoryState, facts: PathFacts) => string | null;
}

/** Stops before the typed arrays would double past about 0.7 GB. */
export const DEFAULT_BDD_LIMIT = 2 ** 25 - 1;
const MAX_CELLS = 400_000;
const MAX_VALUES = 4096;

interface LossCount { at: string | null; n: number }
type Value = Scalar | undefined | LossCount;
const valueKey = (v: Value): string => (typeof v === 'object' ? `loss:${v.at}:${v.n}` : `${typeof v}:${String(v)}`);

/** One story variable, stored as a number in ceil(log2(values)) bits. */
interface Var {
  key: string;
  values: Value[];
  code: Map<string, number>;
  bits: number[];
  /** Bits of this variable, for Bdd.exists. */
  cube: number;
  /** literal[i] = all states where the variable holds values[i]. */
  literal: number[];
  cap: number;
}
/** x := f(x). `keep`: values f leaves alone; `jumps`: the others, grouped by result. */
interface Update { v: Var; keep: number; jumps: { from: number; to: number }[] }

interface Cell {
  id: string;
  node: StoryNode | undefined;
  d1: StoryState['d1'];
  d2: StoryState['d2'];
  cp: string;
  facts: PathFacts;
  reach: number;
  pending: number;
  /** Subset of reach from which an ending (or a reported error) is known to be reachable. */
  good: number;
  goodPending: number;
  moves: Move[] | null;
  incoming: { from: Cell; move: Move }[];
  shown: number;
  skipped: number;
  ending: number;
  failures: { err: StoryError; when: number }[];
}
interface Move {
  to: Cell;
  when: number;
  /** Variables the target keeps and the source does not, because nothing could have written them yet: they still hold their first value. */
  fresh: { is: number; cube: number };
  updates: Update[];
  /** This is what losing a room leads to. */
  lost: boolean;
}

/** Canonical name of the variable behind a live-variable key. $d1, $d2 and $route are part of the cell instead. */
const varKey = (k: string): string | null => (
  k === 'v:$loop' ? 'v:$deaths' : k === 'v:$d1' || k === 'v:$d2' || k === 'v:$route' ? null : k);

function effectKey(e: Effect): string | null {
  if ('set' in e) return `v:${e.set[0]}`;
  if ('inc' in e) return `v:${e.inc[0]}`;
  if ('evidence' in e) return `e:${e.evidence[0]}`;
  if ('permission' in e) return `p:${e.permission[0]}`;
  if ('recruit' in e) return `r:${e.recruit}`;
  if ('companion' in e) return 'v:$companion';
  if ('rewind' in e) return 'v:$deaths';
  return null;
}
function leafKey(c: Cond): string {
  if ('flag' in c) return `v:${c.flag}`;
  if ('eq' in c) return `v:${c.eq[0]}`;
  if ('gte' in c) return `v:${c.gte[0]}`;
  if ('lt' in c) return `v:${c.lt[0]}`;
  if ('evidence' in c) return `e:${c.evidence[0]}`;
  if ('permission' in c) return `p:${c.permission[0]}`;
  if ('recruited' in c) return `r:${c.recruited}`;
  if ('seen' in c) return `s:${c.seen}`;
  throw new Error(`not a leaf: ${JSON.stringify(c)}`);
}

function readValue(s: StoryState, key: string): Value {
  const name = key.slice(2);
  switch (key[0]) {
    case 'v': return name === '$roomDeaths' ? { at: s.roomDeathsAt ?? null, n: s.roomDeaths } : readVar(s, name);
    case 'e': return s.evidence[name] ?? 'unknown';
    case 'p': return s.permissions[name] ?? 'unasked';
    case 'r': return s.recruited.includes(name);
    default: return s.seen.includes(name);
  }
}
/** `base` with one variable replaced. */
function withValue(base: StoryState, key: string, x: Value): StoryState {
  const name = key.slice(2);
  switch (key[0]) {
    case 'v':
      if (typeof x === 'object') return { ...base, roomDeathsAt: x.at, roomDeaths: x.n };
      if (name === '$deaths') return { ...base, deaths: x as number };
      if (name === '$companion') return { ...base, companion: (x as string | undefined) ?? null };
      return { ...base, flags: x === undefined ? {} : { [name]: x } };
    case 'e': return { ...base, evidence: { [name]: x as 'unknown' } };
    case 'p': return { ...base, permissions: { [name]: x as 'unasked' } };
    case 'r': return { ...base, recruited: x ? [name] : [] };
    default: return { ...base, seen: x ? [name] : [] };
  }
}

/** Every move the story graph allows, ignoring conditions, plus the jumps back to a checkpoint. */
function successors(g: StoryGraph, deaths: boolean, cps: Map<string, Set<string>>): (id: string) => string[] {
  return (id) => {
    const n = g.nodes.get(id);
    if (!n) return [];
    const out = edgesOf(n).filter((e) => deaths || e.via !== 'lose').map((e) => e.to);
    if (n.type === 'resume' || (deaths && n.type === 'room' && n.onLose === undefined)) out.push(...(cps.get(id) ?? []));
    return out;
  };
}

/** Groups of nodes that can lead back to each other, in story order; a group never leads to an earlier one. */
function loopGroups(start: string, next: (id: string) => string[]): { order: string[]; groups: string[][] } {
  const post: string[] = [];
  const preds = new Map<string, string[]>([[start, []]]);
  const stack: { id: string; rest: string[] }[] = [{ id: start, rest: next(start) }];
  while (stack.length > 0) {
    const top = stack[stack.length - 1]!;
    // Last child first, so that the reversed list has the first child first.
    const to = top.rest.pop();
    if (to === undefined) { post.push(top.id); stack.pop(); continue; }
    const known = preds.get(to);
    if (known) { known.push(top.id); continue; }
    preds.set(to, [top.id]);
    stack.push({ id: to, rest: next(to) });
  }
  const order = post.reverse();
  const rank = new Map(order.map((id, i) => [id, i]));
  const done = new Set<string>();
  const groups: string[][] = [];
  for (const root of order) {
    if (done.has(root)) continue;
    const group: string[] = [];
    const queue = [root];
    done.add(root);
    for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
      group.push(id);
      for (const p of preds.get(id) ?? []) if (!done.has(p)) { done.add(p); queue.push(p); }
    }
    groups.push(group.sort((a, b) => rank.get(a)! - rank.get(b)!));
  }
  return { order, groups };
}

/** For each node, the variables some node on some way to it may have written. All others still hold their first value there. */
function writtenBefore(g: StoryGraph, groups: string[][], next: (id: string) => string[], deaths: boolean): Map<string, ReadonlySet<string>> {
  const groupOf = new Map(groups.flatMap((ids, i) => ids.map((id): [string, number] => [id, i])));
  const into = groups.map(() => new Set<string>());
  const out = new Map<string, ReadonlySet<string>>();
  groups.forEach((ids, i) => {
    const before = into[i]!;
    const after = new Set(before);
    let loops = ids.length > 1;
    for (const id of ids) {
      const n = g.nodes.get(id);
      after.add(`s:${id}`);
      if (n) for (const e of effectsOf(n)) after.add(effectKey(e) ?? '');
      if (deaths && n?.type === 'room') for (const k of ['v:$deaths', 'v:$roomDeaths']) after.add(k);
      loops ||= next(id).includes(id);
    }
    for (const id of ids) {
      out.set(id, loops ? after : before);
      for (const to of next(id)) { const j = groupOf.get(to)!; if (j !== i) for (const k of after) into[j]!.add(k); }
    }
  });
  return out;
}

/** Nodes from which some path reaches a node in `reads` before one in `writes`. */
function liveAt(order: string[], next: (id: string) => string[], reads: (id: string) => boolean, writes: (id: string) => boolean): Set<string> {
  const live = new Set<string>();
  for (let grew = true; grew;) {
    grew = false;
    for (let i = order.length - 1; i >= 0; i--) {
      const id = order[i]!;
      if (!live.has(id) && (reads(id) || (!writes(id) && next(id).some((to) => live.has(to))))) { live.add(id); grew = true; }
    }
  }
  return live;
}

/**
 * For each node, the rooms whose loss count can still matter there: some way on reads $roomDeaths before the count is
 * dropped (that room is won) or starts again (another room is lost). Any other count is the same as none.
 */
function lossesThatMatter(g: StoryGraph, order: string[], cps: Map<string, Set<string>>): Map<string, Set<string>> {
  const readers = order.filter((id) => condsOf(g.nodes.get(id) ?? NO_NODE).some((c) => {
    let hit = false;
    walkCond(c, (leaf) => { hit ||= leafKey(leaf) === 'v:$roomDeaths'; });
    return hit;
  }));
  const out = new Map(order.map((id) => [id, new Set<string>()]));
  const preds = new Map<string, { from: string; via: 'win' | 'lose' | 'other' }[]>(order.map((id) => [id, []]));
  for (const id of order) {
    const n = g.nodes.get(id);
    if (!n) continue;
    for (const e of edgesOf(n)) preds.get(e.to)?.push({ from: id, via: n.type !== 'room' ? 'other' : e.via === 'lose' ? 'lose' : 'win' });
    if (n.type === 'resume') for (const c of cps.get(id) ?? []) preds.get(c)?.push({ from: id, via: 'other' });
    if (n.type === 'room' && n.onLose === undefined) for (const c of cps.get(id) ?? []) preds.get(c)?.push({ from: id, via: 'lose' });
  }
  if (readers.length > 0) for (const room of order) {
    if (g.nodes.get(room)?.type !== 'room') continue;
    const queue = [...readers];
    const seen = new Set(queue);
    for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
      out.get(id)!.add(room);
      for (const p of preds.get(id) ?? []) {
        if (seen.has(p.from) || (p.via !== 'other' && (p.via === 'lose') !== (p.from === room))) continue;
        seen.add(p.from);
        queue.push(p.from);
      }
    }
  }
  return out;
}
const NO_NODE: StoryNode = { id: '', type: 'resume' };

export function exploreSymbolic(g: StoryGraph, opts: SymbolicOptions = {}): SymbolicResult {
  const start = opts.start ?? newStoryState(1);
  const deaths = opts.deaths ?? false;
  const inside = opts.within ?? ((): boolean => true);
  const bdd = new Bdd(opts.limit ?? DEFAULT_BDD_LIMIT);
  const cps = checkpointsAt(g, start.nodeId, start.checkpointNodeId);
  const anyNext = successors(g, deaths, cps);
  const next = (id: string): string[] => (inside(id) ? anyNext(id) : []);
  const { order, groups } = loopGroups(start.nodeId, next);
  const groupOf = new Map(groups.flatMap((ids, i) => ids.map((id): [string, number] => [id, i])));
  const live = new Map([...liveVars(g, deaths, start)].map(([id, keys]) => [id, new Set(keys.map(varKey).filter((k) => k !== null))]));
  const lossAt = lossesThatMatter(g, order, cps);
  for (const [id, rooms] of lossAt) if (rooms.size === 0) live.get(id)?.delete('v:$roomDeaths');
  const written = writtenBefore(g, groups, next, deaths);
  /** What the set at a node has to record: written on some way here, and read on some way on. */
  const kept = new Map(order.map((id) => [id, new Set([...(live.get(id) ?? [])].filter((k) => written.get(id)!.has(k)))]));
  const typeAt = (id: string): StoryNode['type'] | undefined => g.nodes.get(id)?.type;
  const cpLive = liveAt(order, next,
    (id) => { const n = g.nodes.get(id); return n?.type === 'resume' || (deaths && n?.type === 'room' && n.onLose === undefined); },
    (id) => typeAt(id) === 'checkpoint' && !g.nodes.get(id)!.cond);
  const actionLive = liveAt(order, next, (id) => typeAt(id) === 'ending',
    (id) => { const n = g.nodes.get(id); return n?.type === 'choice' || (n !== undefined && !n.cond && ['room', 'interact', 'reward'].includes(n.type)); });

  // ---- variables -------------------------------------------------------------------------------------------------
  const vars = new Map<string, Var>();
  const deadCube = new Map<string, number>();
  const ctx: CoreCtx = { graph: g };
  const clean = newStoryState(1);

  const codeOf = (v: Var, x: Value): number => {
    if (typeof x === 'number') x = Math.min(x, v.cap + 1);
    else if (typeof x === 'object') x = { at: x.at, n: Math.min(x.n, v.cap + 1) };
    return v.code.get(valueKey(x)) ?? -1;
  };
  const addValue = (v: Var, x: Value): void => {
    if (codeOf(v, x) >= 0) return;
    if (v.values.length >= MAX_VALUES) throw new BddLimit(MAX_VALUES);
    if (typeof x === 'number') x = Math.min(x, v.cap + 1);
    else if (typeof x === 'object') x = { at: x.at, n: Math.min(x.n, v.cap + 1) };
    v.code.set(valueKey(x), v.values.length);
    v.values.push(x);
  };

  const declareVars = (): void => {
    const caps = numericCaps(g);
    const read = new Set<string>();
    for (const id of order) for (const k of live.get(id) ?? []) read.add(k);
    const effects = new Map<string, Effect[]>();
    const sorted: string[] = [];
    const touch = (k: string): void => { if (read.delete(k)) sorted.push(k); };
    // Which room was lost last depends on every door still open: asked first it splits the set by room, asked last the diagram
    // would have to remember every combination of rooms that are still possible.
    touch('v:$roomDeaths');
    // Variables written close together tend to depend on each other, and neighbours keep the diagrams small.
    const lossScenes = new Set<string>();
    const queue = deaths ? order.flatMap((id) => { const n = g.nodes.get(id); return n?.type === 'room' && n.onLose !== undefined ? [n.onLose] : []; }) : [];
    for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
      const n = g.nodes.get(id);
      if (!n || lossScenes.has(id) || n.type === 'room') continue;
      lossScenes.add(id);
      queue.push(...edgesOf(n).map((e) => e.to));
    }
    // What loss scenes remember is tied to that room in the same way.
    for (const id of [...order.filter((x) => lossScenes.has(x)), ...order]) {
      const n = g.nodes.get(id);
      if (!n) continue;
      for (const e of effectsOf(n)) {
        const k = effectKey(e);
        if (k === null) continue;
        const list = effects.get(k);
        if (!list) effects.set(k, [e]); else if (!list.includes(e)) list.push(e);
        touch(k);
      }
      touch(`s:${id}`);
    }
    sorted.push(...read);
    let bit = 0;
    for (const key of sorted) {
      const name = key.slice(2);
      const falls = (effects.get(key) ?? []).some((e) => 'inc' in e && e.inc[1] < 0);
      const cap = falls ? Number.POSITIVE_INFINITY : key === 'v:$deaths' ? Math.max(caps.get('$deaths') ?? 0, caps.get('$loop') ?? 0) : caps.get(name) ?? 0;
      const v: Var = { key, values: [], code: new Map(), bits: [], cube: ALL, literal: [], cap };
      addValue(v, readValue(start, key));
      if (key[0] === 's' && g.nodes.has(name)) addValue(v, true);
      if (key === 'v:$roomDeaths' && deaths) {
        for (const id of order) if (typeAt(id) === 'room') for (let i = 1; i <= cap + 1; i++) addValue(v, { at: id, n: i });
        addValue(v, { at: null, n: 0 });
      }
      if (key === 'v:$deaths' && deaths) for (let i = 0; i < v.values.length; i++) addValue(v, (v.values[i] as number) + 1);
      for (let i = 0; i < v.values.length; i++) for (const e of effects.get(key) ?? []) {
        const s = withValue(clean, key, v.values[i]);
        try { applyEffects([e], s); } catch (err) { if (err instanceof StoryError) continue; throw err; }
        addValue(v, readValue(s, key));
      }
      for (let w = 1; w < v.values.length; w *= 2) v.bits.push(bit++);
      v.cube = bdd.cube(v.bits);
      v.literal = v.values.map((_, c) => v.bits.reduceRight((r, l, i) => ((c >> i) & 1 ? bdd.node(l, EMPTY, r) : bdd.node(l, r, EMPTY)), ALL));
      vars.set(key, v);
    }
  };

  const where = (v: Var, test: (x: Value) => boolean): number =>
    v.values.reduce<number>((r, x, i) => (test(x) ? bdd.or(r, v.literal[i]!) : r), EMPTY);

  const deadAt = (id: string): number => {
    let cube = deadCube.get(id);
    if (cube === undefined) {
      const keep = kept.get(id);
      deadCube.set(id, cube = bdd.cube([...vars.values()].filter((v) => !keep?.has(v.key)).flatMap((v) => v.bits)));
    }
    return cube;
  };

  const updateOf = (v: Var, f: (x: Value) => Value): Update => {
    const from = new Map<number, number>();
    let keep: number = EMPTY;
    v.values.forEach((x, i) => {
      const to = codeOf(v, f(x));
      if (to < 0) throw new Error(`${v.key} got a value outside its domain`);
      if (to === i) keep = bdd.or(keep, v.literal[i]!);
      else from.set(to, bdd.or(from.get(to) ?? EMPTY, v.literal[i]!));
    });
    return { v, keep, jumps: [...from].map(([to, set]) => ({ from: set, to: v.literal[to]! })) };
  };
  const forgets = new Map<string, Update[]>();
  /** Run on every way into a node: a loss count that no longer matters there becomes 'none'. */
  const forgetLosses = (id: string): Update[] => {
    let list = forgets.get(id);
    if (!list) {
      const v = vars.get('v:$roomDeaths');
      const rooms = lossAt.get(id);
      list = v && rooms && rooms.size > 0 ? [updateOf(v, (x) => (rooms.has((x as LossCount).at ?? '') ? x : { at: null, n: 0 }))] : [];
      forgets.set(id, list);
    }
    return list;
  };
  const image = (set: number, u: Update): number => u.jumps.reduce(
    (r, j) => bdd.or(r, bdd.and(bdd.exists(bdd.and(set, j.from), u.v.cube), j.to)), bdd.and(set, u.keep));
  const preimage = (set: number, u: Update): number => u.jumps.reduce(
    (r, j) => bdd.or(r, bdd.and(bdd.exists(bdd.and(set, j.to), u.v.cube), j.from)), bdd.and(set, u.keep));

  const freshAt = new Map<string, Move['fresh']>();
  const freshBetween = (from: string, to: string): Move['fresh'] => {
    const key = `${from}>${to}`;
    let f = freshAt.get(key);
    if (!f) {
      const list = [...(kept.get(to) ?? [])].filter((k) => !kept.get(from)?.has(k)).map((k) => vars.get(k)!);
      f = { is: list.reduce<number>((r, v) => bdd.and(r, firstLiteral(v)), ALL), cube: bdd.cube(list.flatMap((v) => v.bits)) };
      freshAt.set(key, f);
    }
    return f;
  };
  const firstLiteral = (v: Var): number => v.literal[codeOf(v, readValue(start, v.key))]!;

  /** Effects as updates, and the states in which running them throws. */
  const updatesOf = (id: string, effects: readonly Effect[]): { updates: Update[]; failures: Cell['failures'] } => {
    const updates: Update[] = [];
    const failures: Cell['failures'] = [];
    for (const e of effects) {
      const v = vars.get(effectKey(e) ?? '');
      if (!v) continue;
      let broken: StoryError | null = null;
      let when: number = EMPTY;
      updates.push(updateOf(v, (x) => {
        const s = withValue(clean, v.key, x);
        try { applyEffects([e], s); } catch (err) {
          if (!(err instanceof StoryError)) throw err;
          broken = err;
          when = bdd.or(when, v.literal[codeOf(v, x)]!);
          return x;
        }
        return readValue(s, v.key);
      }));
      if (broken) failures.push({ err: broken, when: updates.slice(0, -1).reduceRight(preimage, when) });
    }
    // Ask only about what the set at this node records.
    const known = [...vars.values()].filter((v) => failures.length > 0 && !written.get(id)?.has(v.key));
    for (const f of failures) for (const v of known) f.when = bdd.exists(bdd.and(f.when, firstLiteral(v)), v.cube);
    return { updates, failures };
  };

  const holds = (c: Cond, at: StoryState): number => {
    if ('not' in c) return bdd.not(holds(c.not, at));
    if ('all' in c) return c.all.reduce<number>((r, x) => bdd.and(r, holds(x, at)), ALL);
    if ('any' in c) return c.any.reduce<number>((r, x) => bdd.or(r, holds(x, at)), EMPTY);
    const key = varKey(leafKey(c));
    if (key === null) return evalCond(c, at) ? ALL : EMPTY;
    const v = vars.get(key);
    // Nothing before this node can have changed it (for loss counts: no loss that would still matter here).
    if (!v || !written.get(at.nodeId)?.has(key)) return evalCond(c, withValue(at, key, readValue(start, key))) ? ALL : EMPTY;
    return where(v, (x) => evalCond(c, withValue(at, key, x)));
  };

  // ---- cells -----------------------------------------------------------------------------------------------------
  const cells = new Map<string, Cell>();
  const cellsAt = new Map<string, Cell[]>();
  const cellKey = (id: string, s: Pick<StoryState, 'd1' | 'd2' | 'checkpointNodeId'>, f: PathFacts): string => [
    id, s.d1, s.d2, f.bosses.join('>'), actionLive.has(id) ? f.lastAction : '', ...(cpLive.has(id) ? [s.checkpointNodeId, f.bossesAtCheckpoint.join('>')] : []),
  ].join('|');
  const cellFor = (id: string, s: Pick<StoryState, 'd1' | 'd2' | 'checkpointNodeId'>, f: PathFacts): Cell => {
    const key = cellKey(id, s, f);
    let c = cells.get(key);
    if (!c) {
      if (cells.size >= MAX_CELLS) throw new BddLimit(MAX_CELLS);
      const cp = cpLive.has(id);
      c = {
        id, node: g.nodes.get(id), d1: s.d1, d2: s.d2, cp: cp ? s.checkpointNodeId : '',
        facts: { bosses: f.bosses, bossesAtCheckpoint: cp ? f.bossesAtCheckpoint : [], lastAction: actionLive.has(id) ? f.lastAction : null },
        reach: EMPTY, pending: EMPTY, good: EMPTY, goodPending: EMPTY, moves: null, incoming: [], shown: EMPTY, skipped: EMPTY, ending: EMPTY, failures: [],
      };
      cells.set(key, c);
      const list = cellsAt.get(id);
      if (list) list.push(c); else cellsAt.set(id, [c]);
    }
    return c;
  };
  /** A story state that stands for the cell; everything kept in the diagrams is at its default. */
  const sample = (c: Cell): StoryState => ({ ...clean, nodeId: c.id, d1: c.d1, d2: c.d2, routeId: c.d2, checkpointNodeId: c.cp });

  /** Works out once per cell what each part of its states does next. */
  const expand = (c: Cell): Move[] => {
    if (c.moves) return c.moves;
    const moves: Move[] = c.moves = [];
    const at = sample(c);
    const n = c.node;
    if (!inside(c.id)) { c.ending = ALL; return moves; }
    if (!n) { c.failures.push({ err: new StoryError('E_NODE_MISSING', `node ${c.id} does not exist`), when: ALL }); return moves; }
    const go = (when: number, to: string, s: StoryState, facts: PathFacts, updates: Update[] = [], lost = false): void => {
      if (when === EMPTY) return;
      const target = cellFor(to, s, facts);
      const losses = lost ? [c.id] : [...(lossAt.get(c.id) ?? [])];
      const move: Move = {
        to: target, when, lost, fresh: freshBetween(c.id, to),
        updates: [...updates, ...(losses.every((room) => lossAt.get(to)?.has(room)) ? [] : forgetLosses(to))].filter((u) => kept.get(to)?.has(u.v.key)),
      };
      moves.push(move);
      target.incoming.push({ from: c, move });
    };
    const fail = (err: StoryError, when: number): void => { if (when !== EMPTY) c.failures.push({ err, when }); };

    let shown: number = ALL;
    if (n.cond && n.type !== 'choice' && n.type !== 'branch') {
      shown = holds(n.cond, at);
      const skip = bdd.not(shown);
      c.skipped = skip;
      if ('next' in n) go(skip, n.next, at, c.facts);
      else fail(new StoryError('E_COND_UNSUPPORTED', `${n.id}: ${n.type} has no next to skip to`), skip);
    }
    if (opts.solo?.has(n.id)) return moves;
    c.shown = shown;
    const plain = { ...n, cond: undefined } as StoryNode;
    const seen = (): Update[] => { const v = vars.get(`s:${n.id}`); return v ? [updateOf(v, () => true)] : []; };
    const breaksSolo = (effects: readonly Effect[]): boolean => {
      if (!opts.solo) return false;
      const s = { ...clean };
      applyEffects(effects.filter((e) => 'recruit' in e || 'companion' in e), s);
      return s.recruited.length > 0 || s.companion !== null;
    };
    switch (n.type) {
      case 'set': {
        const { updates, failures } = updatesOf(n.id, n.effects);
        let left = shown;
        for (const f of failures) { fail(f.err, bdd.and(left, f.when)); left = bdd.diff(left, f.when); }
        if (!breaksSolo(n.effects)) go(left, n.next, at, factsAfter(g, c.facts, at, n, null), updates);
        break;
      }
      case 'branch': {
        let left = shown;
        for (const k of n.cases) {
          const yes = holds(k.cond, at);
          go(bdd.and(left, yes), k.next, at, factsAfter(g, c.facts, at, n, null));
          left = bdd.diff(left, yes);
        }
        go(left, n.else, at, factsAfter(g, c.facts, at, n, null));
        break;
      }
      case 'checkpoint': case 'lock': case 'resume': case 'ending': {
        // Nothing here depends on a variable, so the real step on the sample speaks for every state.
        const s = { ...at };
        try {
          const to = autoNext(ctx, s, plain);
          if (to === null) c.ending = shown;
          else go(shown, to, s, factsAfter(g, c.facts, at, n, null));
        } catch (err) {
          if (!(err instanceof StoryError)) throw err;
          fail(err, shown);
        }
        break;
      }
      case 'choice': {
        const options = n.options.map((o) => ({ o, when: o.cond ? holds(o.cond, at) : ALL, ...updatesOf(n.id, o.effects ?? []) }));
        let left = options.reduce<number>((r, x) => bdd.or(r, x.when), EMPTY);
        fail(new StoryError('E_CHOICE_EMPTY', `${n.id}: no option is available`), bdd.not(left));
        // An option that throws spoils the whole choice, as it does in a one-by-one search.
        for (const x of options) for (const f of x.failures) {
          const when = bdd.and(bdd.and(left, x.when), f.when);
          fail(f.err, when);
          left = bdd.diff(left, when);
        }
        const facts = factsAfter(g, c.facts, at, n, { kind: 'choose', optionId: '' });
        for (const x of options) if (!breaksSolo(x.o.effects ?? [])) go(bdd.and(left, x.when), x.o.next, at, facts, [...x.updates, ...seen()]);
        break;
      }
      case 'room': {
        const doors = zoneOf(g, n)?.nodes;
        const flag = (name: string | undefined, unset: number): number => (name ? holds({ flag: name }, at) : unset);
        for (const outcome of [...Object.keys(n.outcomes).filter((o) => o !== 'lose'), ...(deaths ? ['lose'] : [])]) {
          const open = outcome === 'lose' || !doors ? ALL : doors.filter((d) => d.outcome === outcome)
            .reduce<number>((r, d) => bdd.or(r, bdd.diff(flag(d.needFlag, ALL), flag(d.hideFlag, EMPTY))), EMPTY);
          const input = { kind: 'roomResult', outcome } as const;
          const updates = ['v:$deaths', 'v:$roomDeaths'].flatMap((k) => {
            const v = vars.get(k);
            return v ? [updateOf(v, (x) => { const s = withValue(at, k, x); inputNext(ctx, s, plain, input); return readValue(s, k); })] : [];
          });
          go(bdd.and(shown, open), inputNext(ctx, { ...at }, plain, input), at, factsAfter(g, c.facts, at, n, input), updates, outcome === 'lose');
        }
        break;
      }
      case 'interact':
        for (const outcome of Object.keys(n.outcomes)) {
          const input = { kind: 'interactResult', outcome } as const;
          go(shown, inputNext(ctx, { ...at }, plain, input), at, factsAfter(g, c.facts, at, n, input));
        }
        break;
      // With or without a pick the story goes on to the same place.
      case 'reward': go(shown, n.next, at, factsAfter(g, c.facts, at, n, null)); break;
      case 'beat': go(shown, n.next, at, c.facts); break;
      default: go(shown, n.next, at, c.facts, seen());
    }
    return moves;
  };

  // ---- search ----------------------------------------------------------------------------------------------------
  const out: SymbolicResult = { stopped: null, ended: new Set(), stuck: [], scopes: new Map(), bddNodes: 0, project: () => null };
  let current = start.nodeId;
  const forward = (): void => {
    declareVars();
    const first = cellFor(start.nodeId, start, { bosses: [], bossesAtCheckpoint: [], lastAction: null });
    const begin = [...vars.values()].reduce<number>((r, v) => bdd.and(r, firstLiteral(v)), ALL);
    first.reach = first.pending = bdd.exists(begin, deadAt(first.id));
    groups.forEach((group, gi) => {
      // Always the earliest node with news. After each door scene the hub is therefore served before the next door opens, so the
      // set there is 'any of the doors so far, none of the later ones': tiny, unlike the 'exactly k doors' of a breadth-first sweep.
      // Losses would send it back far too often; what they lead to waits for the next round.
      const place = new Map(group.map((id, i) => [id, i]));
      let again = false;
      for (let i = 0; i < group.length || again;) {
        if (i >= group.length) { i = 0; again = false; }
        const id = group[i]!;
        let back = i + 1;
        for (const c of cellsAt.get(id) ?? []) {
          const set = c.pending;
          if (set === EMPTY) continue;
          current = id;
          c.pending = EMPTY;
          for (const m of expand(c)) {
            let to = bdd.and(set, m.when);
            if (to === EMPTY) continue;
            to = bdd.and(to, m.fresh.is);
            for (const u of m.updates) to = image(to, u);
            to = bdd.diff(bdd.exists(to, deadAt(m.to.id)), m.to.reach);
            if (to === EMPTY) continue;
            m.to.reach = bdd.or(m.to.reach, to);
            m.to.pending = bdd.or(m.to.pending, to);
            const at = place.get(m.to.id);
            if (at !== undefined && at <= i && (m.lost || c.node?.type === 'resume')) again = true;
            else if (at !== undefined) back = Math.min(back, at);
            else if ((groupOf.get(m.to.id) ?? -1) < gi) throw new Error(`${id} leads back to ${m.to.id}, which the loop analysis missed`);
          }
        }
        i = back;
      }
    });
  };
  /** From the endings backwards: which reached states can still finish. */
  const backward = (): void => {
    const improve = (c: Cell, set: number): boolean => {
      const more = bdd.diff(bdd.and(set, c.reach), c.good);
      if (more === EMPTY) return false;
      c.good = bdd.or(c.good, more);
      c.goodPending = bdd.or(c.goodPending, more);
      return true;
    };
    for (const c of cells.values()) improve(c, c.failures.reduce((r, f) => bdd.or(r, f.when), c.ending));
    for (let gi = groups.length - 1; gi >= 0; gi--) {
      const ids = [...groups[gi]!].reverse();
      const place = new Map(ids.map((id, i) => [id, i]));
      for (let i = 0; i < ids.length;) {
        const id = ids[i]!;
        let back = i + 1;
        for (const c of cellsAt.get(id) ?? []) {
          const set = c.goodPending;
          if (set === EMPTY) continue;
          current = id;
          c.goodPending = EMPTY;
          for (const { from, move } of c.incoming) {
            const before = bdd.exists(bdd.and(move.updates.reduceRight(preimage, set), move.fresh.is), move.fresh.cube);
            if (improve(from, bdd.and(move.when, before))) back = Math.min(back, place.get(from.id) ?? back);
          }
        }
        i = back;
      }
    }
  };
  const report = (): void => {
    const stuck = new Set<string>();
    const memo = new Map<number, number>();
    for (const c of cells.values()) {
      if (c.reach === EMPTY) continue;
      const scope = g.scopeOf.get(c.id) ?? '?';
      const st = out.scopes.get(scope) ?? { states: 0, cells: 0 };
      const bits = [...(kept.get(c.id) ?? [])].reduce((n, k) => n + (vars.get(k)?.bits.length ?? 0), 0);
      st.states += bdd.density(c.reach, memo) * 2 ** bits;
      st.cells++;
      out.scopes.set(scope, st);
      if (bdd.diff(c.reach, c.good) !== EMPTY) stuck.add(c.id);
      if (bdd.and(c.reach, c.ending) !== EMPTY && inside(c.id)) out.ended.add(c.d2);
      for (const f of c.failures) if (bdd.and(c.reach, f.when) !== EMPTY) opts.onError?.(f.err, c.id);
      const n = c.node;
      if (!n || !opts.onState) continue;
      if (bdd.and(c.reach, c.skipped) !== EMPTY) opts.onState(sample(c), n, c.facts, true);
      // One call per combination of the evidence a path rule looks at here.
      const visit = (set: number, evs: readonly string[], evidence: StoryState['evidence']): void => {
        if (set === EMPTY) return;
        const [ev, ...rest] = evs;
        if (ev === undefined) { opts.onState?.({ ...sample(c), evidence }, n, c.facts, false); return; }
        const v = vars.get(`e:${ev}`);
        if (!v) { visit(set, rest, evidence); return; }
        if (!written.get(c.id)?.has(v.key)) { visit(set, rest, { ...evidence, [ev]: readValue(start, v.key) as 'unknown' }); return; }
        v.values.forEach((x, i) => visit(bdd.and(set, v.literal[i]!), rest, { ...evidence, [ev]: x as 'unknown' }));
      };
      visit(bdd.and(c.reach, c.shown), ruleEvidence(g, n), {});
    }
    out.stuck = order.filter((id) => stuck.has(id));
  };

  try {
    forward();
    backward();
    report();
  } catch (e) {
    if (!(e instanceof BddLimit)) throw e;
    out.stopped = { scope: g.scopeOf.get(current) ?? '?', nodeId: current };
    for (const c of cells.values()) {
      const scope = g.scopeOf.get(c.id) ?? '?';
      const st = out.scopes.get(scope) ?? { states: Number.NaN, cells: 0 };
      st.cells++;
      out.scopes.set(scope, st);
    }
  }
  out.bddNodes = bdd.size;
  out.project = (s, f) => {
    const key = cellKey(s.nodeId, s, f);
    const c = cells.get(key);
    if (!c) return null;
    const codes: string[] = [key];
    const bits = new Map<number, boolean>();
    for (const v of vars.values()) {
      let x = readValue(s, v.key);
      if (typeof x === 'object' && !lossAt.get(s.nodeId)?.has(x.at ?? '')) x = { at: null, n: 0 };
      const code = codeOf(v, x);
      if (code < 0) return null;
      if (kept.get(s.nodeId)?.has(v.key)) codes.push(String(code));
      else if (live.get(s.nodeId)?.has(v.key) && code !== codeOf(v, readValue(start, v.key))) return null;
      v.bits.forEach((l, i) => bits.set(l, Boolean((code >> i) & 1)));
    }
    return bdd.has(c.reach, (l) => bits.get(l) ?? false) ? codes.join() : null;
  };
  return out;
}
