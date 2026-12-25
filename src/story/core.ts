/**
 * Single source of story semantics, shared by the runner and the validator's state search.
 * Functions mutate only the top level of the passed state (containers are copy-on-write).
 */
import { BRANCH_OF, ROUTES, type RouteBranch, type RouteId } from '../contract/content';
import type { StepInput, StoryNode, StoryState, StoryStep } from '../contract/story';
import type { ZoneEntry } from '../contract/zone';
import { applyEffects, evalCond, newLoop } from './cond';
import { StoryError } from './errors';
import type { StoryGraph } from './graph';

/** Key of a permanent shortcut in StoryState.shortcuts. */
const cutKey = (zoneId: string, nodeId: string): string => `${zoneId}:${nodeId}`;

export interface CoreCtx {
  graph: StoryGraph;
  /** When given, only these node ids are recorded in `seen` (keeps search states small). */
  trackSeen?: ReadonlySet<string>;
}

export function getNode(ctx: CoreCtx, id: string): StoryNode {
  const n = ctx.graph.nodes.get(id);
  if (!n) throw new StoryError('E_NODE_MISSING', `node ${id} does not exist`);
  return n;
}

/** FNV-1a over UTF-16 units plus an avalanche step; unsigned 32-bit. */
export function hashSeed(...parts: (string | number)[]): number {
  let h = 0x811c9dc5;
  for (const ch of parts.join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

export function rewardOptions(ctx: CoreCtx, s: StoryState, nodeId: string, pool: string): string[] {
  return (ctx.graph.upgrades ?? [])
    .filter((u) => u.status === 'implemented' && u.pools.includes(pool) && !s.runUpgrades.includes(u.id))
    .map((u) => ({ id: u.id, rank: hashSeed(s.seed, nodeId, s.deaths, u.id) }))
    .sort((a, b) => a.rank - b.rank || (a.id < b.id ? -1 : 1))
    .slice(0, 3)
    .map((u) => u.id);
}

function applyLock(node: Extract<StoryNode, { type: 'lock' }>, s: StoryState): void {
  if (node.decision === 'D1') {
    if (!['A', 'B', 'C'].includes(node.value)) throw new StoryError('E_LOCK_VALUE', `${node.id}: bad D1 value ${node.value}`);
    if (s.d1 !== null && s.d1 !== node.value) {
      throw new StoryError('E_LOCK_CONFLICT', `${node.id}: D1 already locked to ${s.d1}, refused ${node.value}`);
    }
    s.d1 = node.value as RouteBranch;
    return;
  }
  const value = node.value as RouteId;
  if (!ROUTES.includes(value)) throw new StoryError('E_LOCK_VALUE', `${node.id}: bad D2 value ${node.value}`);
  if (s.d1 === null) throw new StoryError('E_LOCK_ORDER', `${node.id}: D2 cannot be locked before D1`);
  if (BRANCH_OF[value] !== s.d1) throw new StoryError('E_LOCK_BRANCH', `${node.id}: D2 ${value} is outside D1 branch ${s.d1}`);
  if (s.d2 !== null && s.d2 !== value) {
    throw new StoryError('E_LOCK_CONFLICT', `${node.id}: D2 already locked to ${s.d2}, refused ${value}`);
  }
  s.d2 = value;
  s.routeId = value;
}

export function isSkipped(node: StoryNode, s: StoryState): boolean {
  return node.cond !== undefined && node.type !== 'choice' && node.type !== 'branch' && !evalCond(node.cond, s);
}

/** Runs one automatic node. Returns the next node id, or null when the node waits for the player (or is an ending). */
export function autoNext(ctx: CoreCtx, s: StoryState, node: StoryNode): string | null {
  if (isSkipped(node, s)) {
    if (!('next' in node)) throw new StoryError('E_COND_UNSUPPORTED', `${node.id}: ${node.type} has no next to skip to`);
    return node.next;
  }
  switch (node.type) {
    case 'set': applyEffects(node.effects, s); return node.next;
    case 'branch': return node.cases.find((c) => evalCond(c.cond, s))?.next ?? node.else;
    case 'checkpoint': s.checkpointNodeId = node.id; return node.next;
    case 'lock': applyLock(node, s); return node.next;
    case 'resume': return s.checkpointNodeId;
    case 'reward': return rewardOptions(ctx, s, node.id, node.pool).length === 0 ? node.next : null;
    case 'choice':
      if (!node.options.some((o) => !o.cond || evalCond(o.cond, s))) {
        throw new StoryError('E_CHOICE_EMPTY', `${node.id}: no option is available`);
      }
      return null;
    case 'ending':
      if (s.routeId === null) throw new StoryError('E_ENDING_NO_ROUTE', `${node.id}: ending reached before D2`);
      s.endingId = node.endingId;
      return null;
    default: return null;
  }
}

const union = (a: readonly string[] | undefined, b: readonly string[]): string[] => [...new Set([...(a ?? []), ...b])];

function markSeen(ctx: CoreCtx, s: StoryState, id: string): void {
  if (ctx.trackSeen && !ctx.trackSeen.has(id)) return;
  if (!s.seen.includes(id)) s.seen = [...s.seen, id];
}

/** Applies player input to a waiting node and returns the next node id. */
export function inputNext(ctx: CoreCtx, s: StoryState, node: StoryNode, input: StepInput): string {
  const mismatch = (): StoryError => new StoryError('E_INPUT', `${node.id}: input ${input.kind} does not fit a ${node.type} node`);
  switch (node.type) {
    case 'line': case 'narrate': case 'beat':
      if (input.kind !== 'next') throw mismatch();
      if (node.type !== 'beat') markSeen(ctx, s, node.id);
      return node.next;
    case 'choice': {
      if (input.kind !== 'choose') throw mismatch();
      const opt = node.options.find((o) => o.id === input.optionId);
      if (!opt || (opt.cond && !evalCond(opt.cond, s))) {
        throw new StoryError('E_OPTION', `${node.id}: option ${input.optionId} is not available`);
      }
      applyEffects(opt.effects ?? [], s);
      markSeen(ctx, s, node.id);
      return opt.next;
    }
    case 'room': {
      if (input.kind !== 'roomResult') throw mismatch();
      const zoneId = ctx.graph.rooms.get(node.roomId)?.zone;
      const opened = zoneId === undefined ? [] : (input.zone?.shortcuts ?? []).map((n) => cutKey(zoneId, n));
      if (input.outcome === 'lose') {
        s.deaths += 1;
        s.roomDeaths = s.roomDeathsAt === node.id || s.roomDeathsAt == null ? s.roomDeaths + 1 : 1;
        s.roomDeathsAt = node.id;
        newLoop(s);
        s.shortcuts = union(s.shortcuts, opened);
        return node.onLose ?? s.checkpointNodeId;
      }
      const to = Object.hasOwn(node.outcomes, input.outcome) ? node.outcomes[input.outcome] : undefined;
      if (to === undefined) throw new StoryError('E_ROOM_OUTCOME', `${node.id}: undeclared outcome ${input.outcome}`);
      const foreign = (input.upgrades ?? []).find((u) => ctx.graph.upgrades && !ctx.graph.upgrades.some((k) => k.id === u));
      if (foreign !== undefined) throw new StoryError('E_ROOM_UPGRADE', `${node.id}: unknown upgrade ${foreign}`);
      if (s.roomDeathsAt === node.id || s.roomDeathsAt == null) {
        s.roomDeaths = 0;
        s.roomDeathsAt = null;
      }
      if (input.upgrades?.length) s.runUpgrades = union(s.runUpgrades, input.upgrades);
      if (input.tools) s.runTools = [...input.tools];
      if (zoneId !== undefined && input.zone) {
        // Shortcuts live in their own list; loop is derived.
        const { shortcuts: _s, loop: _l, ...entry } = input.zone;
        s.zones = { ...s.zones, [zoneId]: structuredClone(entry) };
        s.shortcuts = union(s.shortcuts, opened);
      }
      return to;
    }
    case 'interact': {
      if (input.kind !== 'interactResult') throw mismatch();
      const to = Object.hasOwn(node.outcomes, input.outcome) ? node.outcomes[input.outcome] : undefined;
      if (to === undefined) throw new StoryError('E_INTERACT_OUTCOME', `${node.id}: undeclared outcome ${input.outcome}`);
      return to;
    }
    case 'reward':
      if (input.kind !== 'pickReward') throw mismatch();
      if (!rewardOptions(ctx, s, node.id, node.pool).includes(input.upgradeId)) {
        throw new StoryError('E_REWARD', `${node.id}: upgrade ${input.upgradeId} is not offered`);
      }
      s.runUpgrades = [...s.runUpgrades, input.upgradeId];
      return node.next;
    case 'ending': throw new StoryError('E_ENDED', `${node.id}: the story has ended`);
    default: throw mismatch();
  }
}

/** What SimConfig.zone needs: the saved entry of this loop, a layout seed fixed for the loop, and permanent shortcuts. */
function zoneStep(ctx: CoreCtx, s: StoryState, roomId: string): ZoneEntry | undefined {
  const id = ctx.graph.rooms.get(roomId)?.zone;
  if (id === undefined) return undefined;
  const prefix = cutKey(id, '');
  return {
    ...structuredClone(s.zones?.[id]), layoutSeed: hashSeed(s.seed, id, s.deaths) | 0,
    shortcuts: (s.shortcuts ?? []).filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length)), loop: s.deaths,
  };
}

export function stepOf(ctx: CoreCtx, s: StoryState): StoryStep {
  const node = getNode(ctx, s.nodeId);
  const nodeId = node.id;
  switch (node.type) {
    case 'line':
      return { kind: 'line', nodeId, speakerId: node.speakerId, textKey: node.textKey, voiceId: node.voiceId, stage: node.stage };
    case 'narrate': return { kind: 'narrate', nodeId, textKey: node.textKey, stage: node.stage };
    case 'beat': return { kind: 'beat', nodeId, ms: node.ms, stage: node.stage };
    case 'choice':
      return {
        kind: 'choice', nodeId, promptKey: node.promptKey, stage: node.stage,
        options: node.options.filter((o) => !o.cond || evalCond(o.cond, s))
          .map((o) => ({ id: o.id, textKey: o.textKey, previewKeys: o.previewKeys })),
      };
    case 'room': {
      const zone = zoneStep(ctx, s, node.roomId);
      return {
        kind: 'room', nodeId, roomId: node.roomId,
        companion: ctx.graph.rooms.get(node.roomId)?.companions === 'none' ? null : s.companion,
        upgrades: [...s.runUpgrades], seed: hashSeed(s.seed, nodeId, s.deaths),
        outcomes: Object.keys(node.outcomes), tools: [...(s.runTools ?? [])], ...(zone ? { zone } : {}),
      };
    }
    case 'interact': return { kind: 'interact', nodeId, interactionId: node.interactionId };
    case 'reward': return { kind: 'reward', nodeId, options: rewardOptions(ctx, s, nodeId, node.pool) };
    case 'ending': return { kind: 'ending', nodeId, endingId: node.endingId, routeId: s.routeId as RouteId };
    default: throw new StoryError('E_NOT_SETTLED', `${nodeId}: ${node.type} is not a presentable step`);
  }
}
