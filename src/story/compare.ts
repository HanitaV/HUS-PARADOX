/** Checks the set-based search (symbolic.ts) against the one-by-one search (explore.ts) on one scope of a game. */
import type { ContentDb, Scope } from '../contract/content';
import type { StoryNode, StoryState } from '../contract/story';
import { explore, ruleEvidence, stuckNodes, type PathFacts } from './explore';
import { buildGraph, type StoryGraph } from './graph';
import { exploreSymbolic, type SymbolicOptions } from './symbolic';
import { stateEntering } from './trace';

export interface Comparison {
  /** False when the one-by-one search ran out of budget: then only 'every state seen is in the set' was checked. */
  complete: boolean;
  exactStates: number;
  setStates: number;
  differences: string[];
}

/** Everything the path rules can see of one call of onState. */
const seen = (g: StoryGraph, s: StoryState, n: StoryNode, f: PathFacts, skipped: boolean): string => [
  n.id, skipped, s.d1, s.d2, f.bosses.join('>'), n.type === 'ending' ? f.lastAction : '',
  ...(skipped ? [] : ruleEvidence(g, n).map((e) => s.evidence[e] ?? 'unknown')),
].join('|');

export function compareSearches(g: StoryGraph, o: Pick<SymbolicOptions, 'start' | 'deaths' | 'within'>, limit: number): Comparison {
  const run = <T>(search: (h: Pick<SymbolicOptions, 'onState' | 'onError'>) => T): { r: T; shown: Set<string>; errors: Set<string> } => {
    const shown = new Set<string>();
    const errors = new Set<string>();
    const r = search({ onState: (s, n, f, skipped) => shown.add(seen(g, s, n, f, skipped)), onError: (e, id) => errors.add(`${id}: ${e.message}`) });
    return { r, shown, errors };
  };
  const sets = run((h) => exploreSymbolic(g, { ...o, ...h }));
  const each = run((h) => explore(g, { start: o.start, deaths: o.deaths, order: 'bfs', exact: true, limit, allow: (_s, n) => o.within?.(n.id) ?? true, ...h }));
  const setStates = [...sets.r.scopes.values()].reduce((n, x) => n + x.states, 0);
  const differences: string[] = [];
  if (sets.r.stopped) differences.push(`set-based search stopped at ${sets.r.stopped.nodeId}`);
  const found = new Set<string>();
  for (const st of each.r.states) {
    const p = sets.r.project(st.s, st.facts);
    if (p === null) { differences.push(`a state at ${st.s.nodeId} is missing from the set-based search`); break; }
    found.add(p);
  }
  const compare = (what: string, a: Iterable<string>, b: Iterable<string>): void => {
    const [x, y] = [new Set(a), new Set(b)];
    const odd = [...x].filter((v) => !y.has(v)).map((v) => `${v} only in sets`).concat([...y].filter((v) => !x.has(v)).map((v) => `${v} only one by one`));
    if (odd.length > 0) differences.push(`${what}: ${odd.slice(0, 3).join(', ')}`);
  };
  if (!each.r.truncated) {
    if (found.size !== Math.round(setStates)) differences.push(`${found.size} distinct states one by one, ${setStates} in the sets`);
    compare('shown', sets.shown, each.shown);
    compare('errors', sets.errors, each.errors);
    compare('stuck', sets.r.stuck, stuckNodes(each.r));
    compare('endings', [...sets.r.ended].map(String), each.r.states.filter((st) => st.terminal === 'ending').map((st) => String(st.s.routeId)));
  }
  return { complete: !each.r.truncated, exactStates: each.r.states.length, setStates, differences };
}

/** `start`: how the scope is entered; by default as in the first playthrough found. */
export function compareScope(db: ContentDb, scope: Scope, o: { deaths: boolean; limit?: number; start?: StoryState }): Comparison {
  const g = buildGraph(db);
  return compareSearches(g, { start: o.start ?? stateEntering(g, scope), deaths: o.deaths, within: (id) => g.scopeOf.get(id) === scope }, o.limit ?? 1_000_000);
}
