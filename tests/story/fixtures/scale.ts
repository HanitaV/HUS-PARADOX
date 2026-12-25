/** Copies of a content db with fewer or more doors per zone, to compare and to stress the state searches. */
import type { ContentDb } from '../../../src/contract/content';
import type { Cond, StoryNode } from '../../../src/contract/story';
import type { ZoneSpec } from '../../../src/contract/zone';
import { walkCond } from '../../../src/story/cond';
import { buildGraph, condsOf, edgesOf, effectsOf, zoneOf } from '../../../src/story/graph';

type RoomNode = Extract<StoryNode, { type: 'room' }>;
const copy = (db: ContentDb): ContentDb => structuredClone({ files: db.files }) as ContentDb;
const zoneNodes = (db: ContentDb) => {
  const g = buildGraph(db);
  return { g, list: [...g.nodes.values()].flatMap((n) => { const zone = zoneOf(g, n); return n.type === 'room' && zone ? [{ n: n as RoomNode, zone: zone as ZoneSpec }] : []; }) };
};

/** Keeps the first `keep` doors of every zone (and all exits). Exits that need a removed door stay shut, which is fine here. */
export function trimDoors(db: ContentDb, keep: number): ContentDb {
  const out = copy(db);
  for (const { n } of zoneNodes(out).list) {
    for (const o of Object.keys(n.outcomes).filter((x) => x.startsWith('door.')).slice(keep)) delete n.outcomes[o];
  }
  return out;
}

const TWIN = '_twin';
/** Evidence the path rules name; a twin of it would be another variable, not another way to get it. */
const RULE_EVIDENCE = ['ev.two_clocks', 'ev.msg_from_an', 'ev.ha_left_by_choice'];

/** Adds a second copy of every door scene, with its own flags, and a second copy of every later text that reads them. */
export function twinDoors(source: ContentDb): { db: ContentDb; twins: number } {
  const db = copy(source);
  const { g, list } = zoneNodes(db);
  const files = new Map([...g.scopes].map((s) => [s as string, (db.files[`content/story/${s}.json`] as { nodes: StoryNode[] }).nodes]));
  const original = [...g.nodes.values()];
  /** Names (flag:x, seen:x...) that only the copied scenes write. */
  const renamed = new Set<string>();
  const scenes: { ids: Set<string>; zone: ZoneSpec; n: RoomNode; outcome: string }[] = [];
  for (const { n, zone } of list) {
    const back = new Set([n.id, ...original.filter((p) => p.type === 'checkpoint' && p.next === n.id).map((p) => p.id)]);
    for (const [outcome, entry] of Object.entries(n.outcomes)) {
      if (!outcome.startsWith('door.')) continue;
      const ids = new Set<string>();
      const queue = [entry];
      let closed = true;
      for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
        const x = g.nodes.get(id);
        if (!x || back.has(id) || ids.has(id)) continue;
        if (x.type === 'lock' || x.type === 'ending' || zoneOf(g, x)) closed = false;
        ids.add(id);
        queue.push(...edgesOf(x).map((e) => e.to));
      }
      if (closed && ids.size > 0) scenes.push({ ids, zone, n, outcome });
    }
  }
  const names = (e: object): string | null => {
    const [op, v] = Object.entries(e)[0] as [string, unknown];
    const id = Array.isArray(v) ? String(v[0]) : String(v);
    return RULE_EVIDENCE.includes(id) || id.startsWith('$') ? null
      : op === 'set' || op === 'inc' || op === 'flag' || op === 'eq' || op === 'gte' || op === 'lt' ? `flag:${id}`
        : ['evidence', 'permission', 'seen'].includes(op) ? `${op}:${id}` : null;
  };
  for (const s of scenes) for (const id of s.ids) {
    renamed.add(`seen:${id}`);
    for (const e of effectsOf(g.nodes.get(id)!)) { const k = names(e); if (k) renamed.add(k); }
  }
  const rename = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(rename);
    if (typeof x !== 'object' || x === null) return x;
    const keys = Object.keys(x);
    const k = keys.length === 1 ? names(x) : null;
    if (k && renamed.has(k)) {
      const v = Object.values(x)[0] as unknown;
      return { [keys[0]!]: Array.isArray(v) ? [`${v[0]}${TWIN}`, v[1]] : `${String(v)}${TWIN}` };
    }
    return Object.fromEntries(Object.entries(x).map(([key, v]) => [key, rename(v)]));
  };
  const readsTwin = (c: Cond): boolean => { let hit = false; walkCond(c, (l) => { const k = names(l); hit ||= k !== null && renamed.has(k); }); return hit; };

  const copied = new Set<string>();
  for (const s of scenes) {
    const to = (id: string): string => (s.ids.has(id) ? id + TWIN : id);
    for (const id of s.ids) {
      if (copied.has(id)) continue;
      copied.add(id);
      const x = rename(structuredClone(g.nodes.get(id))) as StoryNode;
      x.id += TWIN;
      if ('next' in x) x.next = to(x.next);
      if (x.type === 'choice') for (const o of x.options) o.next = to(o.next);
      if (x.type === 'branch') { for (const c of x.cases) c.next = to(c.next); x.else = to(x.else); }
      if (x.type === 'room' || x.type === 'interact') for (const o of Object.keys(x.outcomes)) x.outcomes[o] = to(x.outcomes[o]!);
      if (x.type === 'room' && x.onLose !== undefined) x.onLose = to(x.onLose);
      files.get(g.scopeOf.get(id)!)!.push(x);
    }
    s.n.outcomes[s.outcome + TWIN] = s.n.outcomes[s.outcome]! + TWIN;
    for (const d of s.zone.nodes.filter((z) => z.outcome === s.outcome)) {
      const flag = (f: string | undefined): string | undefined => (f !== undefined && renamed.has(`flag:${f}`) ? f + TWIN : f);
      s.zone.nodes.push({ ...d, id: d.id + TWIN, outcome: s.outcome + TWIN, needFlag: d.needFlag, hideFlag: flag(d.hideFlag) });
    }
  }
  for (const n of original) {
    if (copied.has(n.id) || (n.type !== 'line' && n.type !== 'narrate') || !condsOf(n).some(readsTwin)) continue;
    const x = rename(structuredClone(n)) as typeof n;
    x.id += TWIN;
    files.get(g.scopeOf.get(n.id)!)!.push(x);
    n.next = x.id;
  }
  return { db, twins: scenes.length };
}
