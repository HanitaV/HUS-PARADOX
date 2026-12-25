import { SCOPES_OF_ROUTE, type ContentDb, type RoomSpec, type RouteBranch, type RouteId, type Scope } from '../contract/content';
import type { Cond, Effect, InteractionSpec, MissionSpec, StoryNode } from '../contract/story';
import type { ZoneSpec } from '../contract/zone';
import { condProblem, effectProblem } from './cond';

export const SCOPES: readonly Scope[] = ['pro', 'a', 'a1', 'a2', 'b', 'b1', 'b2', 'c', 'c1', 'c2'];
export const START_NODE = 'pro.start';

/** Scopes a save may stand in with these decisions. */
export function scopesFor(d1: RouteBranch | null, d2: RouteId | null): readonly Scope[] {
  return d2 ? SCOPES_OF_ROUTE[d2] : d1 ? ['pro', d1.toLowerCase() as Scope] : ['pro'];
}

export interface UpgradeInfo {
  id: string;
  pools: string[];
  status: string;
}

export interface StoryGraph {
  nodes: Map<string, StoryNode>;
  /** Scope of the file that owns each node. */
  scopeOf: Map<string, Scope>;
  /** Scopes that have a readable story file. */
  scopes: Set<Scope>;
  rooms: Map<string, RoomSpec>;
  /** Room id -> file name without extension (a scope, or 'duel' / 'test'). */
  roomFile: Map<string, string>;
  interactions: Map<string, { spec: InteractionSpec; scope: string }>;
  missions: { spec: MissionSpec; scope: string }[];
  missionScopes: Set<string>;
  /** null when content/combat/upgrades.json is absent. */
  upgrades: UpgradeInfo[] | null;
  /** Ids the sim can load; null when the file is absent. */
  fighters: Set<string> | null;
  tools: Set<string> | null;
  /** From content/zones/<scope>.json, by zone id. */
  zones: Map<string, ZoneSpec>;
  /** Structural problems, formatted 'CODE where: message'. */
  problems: string[];
}

export interface Edge {
  to: string;
  via: 'next' | 'option' | 'case' | 'outcome' | 'lose' | 'lock';
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const isStrMap = (v: unknown): boolean => isObj(v) && Object.keys(v).length > 0 && Object.values(v).every(isStr);

/** Runtime shape check for one node; null when usable. */
function nodeProblem(n: Record<string, unknown>): string | null {
  if (n.cond !== undefined) { const p = condProblem(n.cond); if (p) return p; }
  const need = (...keys: string[]): string | null => {
    const missing = keys.filter((k) => !isStr(n[k]));
    return missing.length ? `missing field(s) ${missing.join(', ')}` : null;
  };
  const effects = (list: unknown): string | null => {
    if (!Array.isArray(list)) return 'effects must be a list';
    for (const e of list) { const p = effectProblem(e); if (p) return p; }
    return null;
  };
  switch (n.type) {
    case 'line': return need('speakerId', 'textKey', 'next');
    case 'narrate': return need('textKey', 'next');
    case 'beat': return typeof n.ms !== 'number' ? 'missing field(s) ms' : need('next');
    case 'checkpoint': return need('next');
    case 'reward': return need('pool', 'next');
    case 'lock': return n.decision !== 'D1' && n.decision !== 'D2' ? 'decision must be D1 or D2' : need('value', 'next');
    case 'set': return effects(n.effects) ?? need('next');
    case 'choice': {
      if (!Array.isArray(n.options) || n.options.length === 0) return 'choice needs at least one option';
      const ids = new Set<string>();
      for (const o of n.options as unknown[]) {
        if (!isObj(o) || !isStr(o.id) || !isStr(o.textKey) || !isStr(o.next)) return 'option needs id, textKey, next';
        if (ids.has(o.id)) return `duplicate option id ${o.id}`;
        ids.add(o.id);
        const p = (o.cond === undefined ? null : condProblem(o.cond)) ?? (o.effects === undefined ? null : effects(o.effects));
        if (p) return `option ${o.id}: ${p}`;
      }
      return null;
    }
    case 'branch': {
      if (!Array.isArray(n.cases)) return 'branch needs cases';
      for (const c of n.cases as unknown[]) {
        if (!isObj(c) || !isStr(c.next)) return 'case needs cond, next';
        const p = condProblem(c.cond);
        if (p) return p;
      }
      return need('else');
    }
    case 'room':
      if (n.onLose !== undefined && !isStr(n.onLose)) return 'onLose must be a node id';
      return isStrMap(n.outcomes) ? need('roomId') : 'outcomes must map outcome to node id';
    case 'interact': return isStrMap(n.outcomes) ? need('interactionId') : 'outcomes must map outcome to node id';
    case 'resume': return null;
    case 'ending': return need('endingId');
    default: return `unknown node type ${String(n.type)}`;
  }
}

function listOf(raw: unknown, field: string, path: string, problems: string[]): Record<string, unknown>[] {
  const list = isObj(raw) ? raw[field] : undefined;
  if (!Array.isArray(list)) {
    problems.push(`E_FILE_SHAPE ${path}: missing list '${field}'`);
    return [];
  }
  return list.filter((x, i): x is Record<string, unknown> => {
    if (isObj(x) && isStr(x.id)) return true;
    problems.push(`E_FILE_SHAPE ${path}: ${field}[${i}] has no id`);
    return false;
  });
}

function idsIn(raw: unknown, field: string, keep: (x: Record<string, unknown>) => boolean = () => true): Set<string> | null {
  const list = isObj(raw) ? raw[field] : undefined;
  return Array.isArray(list) ? new Set(list.filter(isObj).filter((x) => isStr(x.id) && keep(x)).map((x) => x.id as string)) : null;
}

/** The zone behind a room node, or null for an ordinary room. */
export function zoneOf(g: StoryGraph, n: StoryNode): ZoneSpec | null {
  const id = n.type === 'room' ? g.rooms.get(n.roomId)?.zone : undefined;
  return (id !== undefined && g.zones.get(id)) || null;
}

/** Builds lookup tables from the content db. Never throws: problems are collected. */
export function buildGraph(db: ContentDb): StoryGraph {
  const g: StoryGraph = {
    nodes: new Map(), scopeOf: new Map(), scopes: new Set(), rooms: new Map(), roomFile: new Map(),
    interactions: new Map(), missions: [], missionScopes: new Set(), upgrades: null, fighters: null, tools: null, zones: new Map(), problems: [],
  };
  for (const path of Object.keys(db.files).sort()) {
    const raw = db.files[path];
    const story = /^content\/story\/([^/.]+)\.json$/.exec(path);
    const aux = /^content\/story\/(interactions|missions)\.([^/.]+)\.json$/.exec(path);
    const room = /^content\/rooms\/([^/]+)\.json$/.exec(path);
    if (story) {
      const scope = story[1] as Scope;
      if (!SCOPES.includes(scope)) { g.problems.push(`E_SCOPE_UNKNOWN ${path}: not a known scope`); continue; }
      g.scopes.add(scope);
      if (isObj(raw)) {
        if (raw.scope !== scope) g.problems.push(`E_FILE_SCOPE ${path}: field scope is ${String(raw.scope)}`);
        if (raw.start !== `${scope}.start`) g.problems.push(`E_FILE_START ${path}: start must be ${scope}.start`);
      }
      for (const n of listOf(raw, 'nodes', path, g.problems)) {
        const id = n.id as string;
        if (g.nodes.has(id)) { g.problems.push(`E_NODE_DUP ${id}: declared in ${g.scopeOf.get(id)} and ${scope}`); continue; }
        const p = nodeProblem(n);
        if (p) { g.problems.push(`E_NODE_SHAPE ${id}: ${p}`); continue; }
        g.nodes.set(id, n as unknown as StoryNode);
        g.scopeOf.set(id, scope);
      }
    } else if (aux && aux[1] === 'interactions') {
      for (const x of listOf(raw, 'interactions', path, g.problems)) {
        const id = x.id as string;
        if (g.interactions.has(id)) g.problems.push(`E_INTERACTION_DUP ${id}: declared twice`);
        else g.interactions.set(id, { spec: x as unknown as InteractionSpec, scope: aux[2] as string });
      }
    } else if (aux) {
      g.missionScopes.add(aux[2] as string);
      const ids = new Set(g.missions.map((m) => m.spec.id));
      for (const x of listOf(raw, 'missions', path, g.problems)) {
        if (ids.has(x.id as string)) g.problems.push(`E_MISSION_DUP ${x.id as string}: declared twice`);
        else g.missions.push({ spec: x as unknown as MissionSpec, scope: aux[2] as string });
        ids.add(x.id as string);
      }
    } else if (room) {
      for (const x of listOf(raw, 'rooms', path, g.problems)) {
        const id = x.id as string;
        if (g.rooms.has(id)) { g.problems.push(`E_ROOM_DUP ${id}: declared twice`); continue; }
        g.rooms.set(id, x as unknown as RoomSpec);
        g.roomFile.set(id, room[1] as string);
      }
    } else if (path.startsWith('content/zones/') && isObj(raw) && Array.isArray(raw.zones)) {
      for (const z of raw.zones as unknown[]) if (isObj(z) && isStr(z.id) && Array.isArray(z.nodes)) g.zones.set(z.id, z as unknown as ZoneSpec);
    } else if (path === 'content/combat/fighters.json') {
      g.fighters = idsIn(raw, 'fighters');
    } else if (path === 'content/combat/tools.json') {
      g.tools = idsIn(raw, 'tools', (t) => t.disabled !== true);
    } else if (path === 'content/combat/upgrades.json') {
      const list = isObj(raw) && Array.isArray(raw.upgrades) ? (raw.upgrades as unknown[]) : [];
      g.upgrades = list.filter(isObj).filter((u) => isStr(u.id)).map((u) => ({
        id: u.id as string,
        pools: Array.isArray(u.pools) ? u.pools.filter(isStr) : [],
        status: String(u.status),
      }));
    }
  }
  return g;
}

export function edgesOf(n: StoryNode): Edge[] {
  switch (n.type) {
    case 'lock': return [{ to: n.next, via: 'lock' }];
    case 'choice': return n.options.map((o) => ({ to: o.next, via: 'option' }));
    case 'branch': return [...n.cases.map((c): Edge => ({ to: c.next, via: 'case' })), { to: n.else, via: 'case' }];
    case 'room': {
      const out: Edge[] = Object.entries(n.outcomes).filter(([k]) => k !== 'lose').map(([, to]) => ({ to, via: 'outcome' }));
      if (n.onLose !== undefined) out.push({ to: n.onLose, via: 'lose' });
      return out;
    }
    case 'interact': return Object.values(n.outcomes).map((to) => ({ to, via: 'outcome' }));
    case 'resume': case 'ending': return [];
    default: return [{ to: n.next, via: 'next' }];
  }
}

export function condsOf(n: StoryNode): Cond[] {
  const out: Cond[] = n.cond ? [n.cond] : [];
  if (n.type === 'choice') for (const o of n.options) if (o.cond) out.push(o.cond);
  if (n.type === 'branch') for (const c of n.cases) out.push(c.cond);
  return out;
}

export function effectsOf(n: StoryNode): Effect[] {
  if (n.type === 'set') return n.effects;
  if (n.type === 'choice') return n.options.flatMap((o) => o.effects ?? []);
  return [];
}
