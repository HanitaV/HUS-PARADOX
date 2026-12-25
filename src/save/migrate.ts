import { BRANCH_OF, ROUTES, type RouteBranch, type RouteId } from '../contract/content';
import { SAVE_VERSION, type StoryState } from '../contract/story';
import type { ZoneEntry } from '../contract/zone';
import { StoryError } from '../story/errors';

type Raw = Record<string, unknown>;

const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const corrupt = (what: string): StoryError => new StoryError('E_SAVE_CORRUPT', what);

/** Saves hold ids only. Anything with spaces or non-ASCII is display text and is refused. */
export const ID = /^[A-Za-z0-9_.:$-]*$/;

function id(v: unknown, field: string): string {
  if (typeof v !== 'string') throw corrupt(`${field} is not a string`);
  if (!ID.test(v)) throw new StoryError('E_SAVE_TEXT', `${field} is not an id`);
  return v;
}
function nodeId(v: unknown, field: string): string {
  if (id(v, field) === '') throw corrupt(`${field} is empty`);
  return v as string;
}
function count(v: unknown, field: string): number {
  if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0) throw corrupt(`${field} is not a non-negative integer`);
  return v;
}
function ids(v: unknown, field: string): string[] {
  if (!Array.isArray(v)) throw corrupt(`${field} is not a list`);
  return [...new Set(v.map((x) => id(x, field)))];
}
function record<T>(v: unknown, field: string, read: (x: unknown) => T): Record<string, T> {
  if (!isObj(v)) throw corrupt(`${field} is not an object`);
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [id(k, field), read(x)]));
}
function oneOf<T extends string>(v: unknown, allowed: readonly T[], field: string): T {
  if (!allowed.includes(v as T)) throw corrupt(`${field} has an unknown value`);
  return v as T;
}
function numbers(v: unknown, field: string): number[] {
  if (!Array.isArray(v)) throw corrupt(`${field} is not a list`);
  return [...new Set(v.map((x) => count(x, field)))];
}
function amount(v: unknown, field: string): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw corrupt(`${field} is not a non-negative number`);
  return v;
}
/** Same shape as the sim's zoneEntry(): layoutSeed is a signed 32-bit integer, ground positions may be fractional. */
function zoneEntry(v: unknown): ZoneEntry {
  if (!isObj(v)) throw corrupt('zones holds a non-object');
  if (!Number.isSafeInteger(v.layoutSeed)) throw corrupt('zones.layoutSeed is not an integer');
  const out: ZoneEntry = { layoutSeed: v.layoutSeed as number };
  if (v.spawnAt !== undefined) out.spawnAt = nodeId(v.spawnAt, 'zones.spawnAt');
  if (v.cleared !== undefined) out.cleared = numbers(v.cleared, 'zones.cleared');
  if (v.taken !== undefined) out.taken = ids(v.taken, 'zones.taken');
  if (v.seenCells !== undefined) out.seenCells = numbers(v.seenCells, 'zones.seenCells');
  if (v.gates !== undefined) out.gates = ids(v.gates, 'zones.gates');
  if (v.ground !== undefined) {
    if (!Array.isArray(v.ground)) throw corrupt('zones.ground is not a list');
    out.ground = v.ground.map((g: unknown) => {
      if (!isObj(g) || !Number.isFinite(g.x) || !Number.isFinite(g.y)) throw corrupt('zones.ground holds a bad item');
      return { id: nodeId(g.id, 'zones.ground'), x: g.x as number, y: g.y as number };
    });
  }
  if (v.shortcuts !== undefined) out.shortcuts = ids(v.shortcuts, 'zones.shortcuts');
  if (v.loop !== undefined) out.loop = count(v.loop, 'zones.loop');
  if (v.party !== undefined) {
    if (!Array.isArray(v.party)) throw corrupt('zones.party is not a list');
    out.party = v.party.map((m: unknown) => {
      if (!isObj(m)) throw corrupt('zones.party holds a bad member');
      return { id: nodeId(m.id, 'zones.party'), hp: amount(m.hp, 'zones.party.hp'), grey: amount(m.grey, 'zones.party.grey') };
    });
  }
  if (v.energy !== undefined) out.energy = amount(v.energy, 'zones.energy');
  if (v.toolCd !== undefined) out.toolCd = record(v.toolCd, 'zones.toolCd', (x) => amount(x, 'zones.toolCd'));
  if (v.flask !== undefined) out.flask = count(v.flask, 'zones.flask');
  if (v.rest !== undefined) out.rest = count(v.rest, 'zones.rest');
  if (v.at !== undefined) {
    if (!isObj(v.at) || !Number.isFinite(v.at.x) || !Number.isFinite(v.at.y)) throw corrupt('zones.at is not a point');
    out.at = { x: v.at.x as number, y: v.at.y as number };
  }
  return out;
}
const orNull = <T>(v: unknown, read: (x: unknown) => T): T | null => (v === null ? null : read(v));

/**
 * v0 (prototype layout): `route` instead of d1/d2/routeId, `node`/`checkpoint` ids, `evidence` as a list of confirmed ids,
 * and no permissions, roomDeaths, journal or playTicks.
 */
function v0ToV1(raw: Raw): Raw {
  const route = raw.route ?? null;
  const known = route !== null && ROUTES.includes(route as RouteId) ? (route as RouteId) : null;
  if (route !== null && known === null) throw corrupt('route has an unknown value');
  const evidence = raw.evidence ?? [];
  return {
    saveVersion: 1, seed: raw.seed,
    d1: known ? BRANCH_OF[known] : (raw.branch ?? null), d2: known, routeId: known,
    flags: raw.flags ?? {},
    evidence: Object.fromEntries(ids(evidence, 'evidence').map((e) => [e, 'confirmed'])),
    permissions: {}, recruited: raw.recruited ?? [], companion: raw.companion ?? null,
    nodeId: raw.node, checkpointNodeId: raw.checkpoint ?? raw.node,
    deaths: raw.deaths ?? 0, roomDeaths: 0, seen: raw.seen ?? [], runUpgrades: raw.upgrades ?? [],
    journal: [], endingId: raw.ending ?? null, playTicks: 0,
  };
}

const MIGRATIONS: readonly ((raw: Raw) => Raw)[] = [v0ToV1];

/** Upgrades, validates and copies a raw save. Fields added later without a version bump get their default when absent. Unknown extra fields are dropped. Throws StoryError when it cannot be trusted. */
export function migrateSave(raw: unknown): StoryState {
  if (!isObj(raw)) throw corrupt('save is not an object');
  let cur: Raw = raw;
  let version = count(raw.saveVersion ?? 0, 'saveVersion');
  if (version > SAVE_VERSION) throw new StoryError('E_SAVE_FUTURE', `save version ${version} is newer than ${SAVE_VERSION}`);
  for (; version < SAVE_VERSION; version++) {
    const up = MIGRATIONS[version];
    if (!up) throw new StoryError('E_SAVE_VERSION', `no migration from version ${version}`);
    cur = up(cur);
  }
  const s: StoryState = {
    saveVersion: SAVE_VERSION,
    seed: count(cur.seed, 'seed'),
    d1: orNull(cur.d1, (v) => oneOf<RouteBranch>(v, ['A', 'B', 'C'], 'd1')),
    d2: orNull(cur.d2, (v) => oneOf(v, ROUTES, 'd2')),
    routeId: orNull(cur.routeId, (v) => oneOf(v, ROUTES, 'routeId')),
    flags: record(cur.flags, 'flags', (v) => {
      if (typeof v === 'string') return id(v, 'flags');
      if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) return v;
      throw corrupt('flags holds a non-scalar');
    }),
    evidence: record(cur.evidence, 'evidence', (v) => oneOf(v, ['unknown', 'inferred', 'confirmed'], 'evidence')),
    permissions: record(cur.permissions, 'permissions', (v) => oneOf(v, ['unasked', 'room_only', 'granted', 'revoked'], 'permissions')),
    recruited: ids(cur.recruited, 'recruited'),
    companion: orNull(cur.companion, (v) => id(v, 'companion')),
    nodeId: nodeId(cur.nodeId, 'nodeId'),
    checkpointNodeId: nodeId(cur.checkpointNodeId, 'checkpointNodeId'),
    deaths: count(cur.deaths, 'deaths'),
    roomDeaths: count(cur.roomDeaths, 'roomDeaths'),
    roomDeathsAt: orNull(cur.roomDeathsAt ?? null, (v) => nodeId(v, 'roomDeathsAt')),
    seen: ids(cur.seen, 'seen'),
    runUpgrades: ids(cur.runUpgrades, 'runUpgrades'),
    runTools: ids(cur.runTools ?? [], 'runTools'),
    zones: record(cur.zones ?? {}, 'zones', zoneEntry),
    shortcuts: ids(cur.shortcuts ?? [], 'shortcuts'),
    journal: ids(cur.journal, 'journal'),
    endingId: orNull(cur.endingId, (v) => nodeId(v, 'endingId')),
    playTicks: count(cur.playTicks, 'playTicks'),
  };
  if (s.routeId !== s.d2) throw corrupt('routeId does not match d2');
  if (s.d2 !== null && s.d1 !== BRANCH_OF[s.d2]) throw corrupt('d2 is outside the d1 branch');
  if (s.endingId !== null && s.routeId === null) throw corrupt('ending without a route');
  return s;
}
