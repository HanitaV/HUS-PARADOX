import type { ContentDb, Scope } from '../contract/content';
import { SAVE_VERSION, type StepInput, type StoryNode, type StoryRunner, type StoryState } from '../contract/story';
import { autoNext, getNode, inputNext, isSkipped, stepOf, type CoreCtx } from './core';
import { StoryError } from './errors';
import { SCOPES, START_NODE, buildGraph, edgesOf, scopesFor, type StoryGraph } from './graph';

/** Longest allowed chain of automatic nodes between two player-facing steps. */
export const MAX_AUTO_STEPS = 1000;

export function newStoryState(seed: number): StoryState {
  return {
    saveVersion: SAVE_VERSION, seed: seed >>> 0, d1: null, d2: null, routeId: null,
    flags: {}, evidence: {}, permissions: {}, recruited: [], companion: null,
    nodeId: START_NODE, checkpointNodeId: START_NODE, deaths: 0, roomDeaths: 0, roomDeathsAt: null,
    seen: [], runUpgrades: [], runTools: [], zones: {}, shortcuts: [], journal: [], endingId: null, playTicks: 0,
  };
}

/**
 * Nearest existing checkpoint at or before the place a save was in. Works inside the deepest locked scope only,
 * so it can never rewind to before D1 or D2. `seen` stands in when the node itself is gone.
 */
function rewindTarget(g: StoryGraph, s: StoryState): string {
  const scope = (s.d2 ?? s.d1 ?? 'pro').toLowerCase();
  const preds = new Map<string, string[]>();
  for (const [id, n] of g.nodes) {
    if (g.scopeOf.get(id) !== scope) continue;
    for (const e of edgesOf(n)) if (e.via !== 'lose') preds.set(e.to, [...(preds.get(e.to) ?? []), id]);
  }
  const tried = new Set<string>();
  for (const from of [s.nodeId, ...[...s.seen].reverse()]) {
    if (g.scopeOf.get(from) !== scope) continue;
    const queue = [from];
    for (const id of queue) {
      if (tried.has(id)) continue;
      tried.add(id);
      if (g.nodes.get(id)?.type === 'checkpoint') return id;
      queue.push(...(preds.get(id) ?? []));
    }
  }
  const start = `${scope}.start`;
  if (g.nodes.has(start)) return start;
  throw new StoryError('E_SAVE_NODE_MISSING', `neither ${s.nodeId} nor checkpoint ${s.checkpointNodeId} exists`);
}

/** Fits a saved state to the current content: nodes, upgrades, tools, zones or fighters may have been removed since. */
function restore(g: StoryGraph, saved: StoryState): StoryState {
  const s: StoryState = {
    ...structuredClone(saved),
    roomDeathsAt: saved.roomDeathsAt ?? null, runTools: [...(saved.runTools ?? [])],
    zones: structuredClone(saved.zones ?? {}), shortcuts: [...(saved.shortcuts ?? [])],
  };
  // A renamed node still names a scope we have. Anything else was never this game's save.
  for (const id of [s.nodeId, s.checkpointNodeId]) {
    if (!g.nodes.has(id) && !SCOPES.includes(id.split('.')[0] as Scope)) throw new StoryError('E_SAVE_NODE_MISSING', `${id} belongs to no known scope`);
  }
  const cp = g.nodes.get(s.checkpointNodeId);
  // A resume node as checkpoint would resume to itself for ever.
  if (!cp || cp.type === 'resume') s.checkpointNodeId = rewindTarget(g, s);
  if (!g.nodes.has(s.nodeId)) s.nodeId = s.checkpointNodeId;
  s.endingId = null; // set again when the state does stand on an ending
  s.runUpgrades = s.runUpgrades.filter((u) => !g.upgrades || g.upgrades.some((k) => k.id === u));
  s.runTools = s.runTools?.filter((t) => !g.tools || g.tools.has(t));
  if (s.companion !== null && g.fighters && !g.fighters.has(s.companion)) s.companion = null;
  s.zones = Object.fromEntries(Object.entries(s.zones ?? {}).filter(([id]) => g.zones.has(id)));
  return s;
}

export interface RunnerHooks {
  /** Called for each node actually passed, automatic ones included, cond-skipped ones excluded. */
  onVisit?: (node: StoryNode) => void;
}

export function createRunner(graph: StoryGraph, initial: StoryState, hooks: RunnerHooks = {}): StoryRunner {
  const ctx: CoreCtx = { graph };
  const callbacks: ((state: Readonly<StoryState>) => void)[] = [];
  /** Checkpoint passed while constructing, delivered to the first subscriber so its save is not lost. */
  let undelivered: StoryState | null = null;
  let state: StoryState;

  /** Runs automatic nodes on `draft`, then commits. A throw leaves the previous state untouched. */
  const settleAndCommit = (draft: StoryState): void => {
    const visited: StoryNode[] = [];
    const checkpoints: StoryState[] = [];
    for (let i = 0; ; i++) {
      if (i >= MAX_AUTO_STEPS) throw new StoryError('E_AUTO_LOOP', `automatic nodes never stop near ${draft.nodeId}`);
      const node = getNode(ctx, draft.nodeId);
      const skipped = isSkipped(node, draft);
      const next = autoNext(ctx, draft, node);
      if (!skipped) {
        visited.push(node);
        if (node.type === 'checkpoint') checkpoints.push(structuredClone(draft));
      }
      if (next === null) break;
      draft.nodeId = next;
    }
    state = draft;
    if (hooks.onVisit) for (const n of visited) hooks.onVisit(n);
    for (const cp of checkpoints) {
      if (callbacks.length === 0) undelivered = cp;
      for (const cb of callbacks) cb(cp);
    }
  };

  const first = restore(graph, initial);
  settleAndCommit(first);
  const open = scopesFor(first.d1, first.d2);
  for (const id of [first.nodeId, first.checkpointNodeId]) {
    const scope = graph.scopeOf.get(id);
    if (!scope || !open.includes(scope)) throw new StoryError('E_SAVE_ROUTE', `${id} is not open with D1=${first.d1 ?? '-'} D2=${first.d2 ?? '-'}`);
  }
  /** Fraction of a tick not yet counted. */
  let tickRest = 0;

  return {
    get state() { return state; },
    current: () => stepOf(ctx, state),
    advance(input: StepInput) {
      const draft = { ...state };
      draft.nodeId = inputNext(ctx, draft, getNode(ctx, draft.nodeId), input);
      settleAndCommit(draft);
    },
    addPlayTicks(ticks) {
      if (!Number.isFinite(ticks) || ticks < 0) throw new StoryError('E_PLAY_TICKS', `cannot add ${ticks} ticks`);
      const whole = Math.floor(tickRest + ticks);
      tickRest += ticks - whole;
      if (whole > 0) state = { ...state, playTicks: state.playTicks + whole };
    },
    onCheckpoint(cb) {
      callbacks.push(cb);
      if (undelivered) {
        const cp = undelivered;
        undelivered = null;
        cb(cp);
      }
    },
  };
}

/** Without `state` a new run starts with seed 1; the app should pass newStoryState(seed). */
export function createStoryRunner(db: ContentDb, state: StoryState = newStoryState(1)): StoryRunner {
  const graph = buildGraph(db);
  const broken = graph.problems.find((p) => /^E_(NODE|FILE_SHAPE)/.test(p));
  if (broken) throw new StoryError('E_CONTENT', broken);
  return createRunner(graph, state);
}
