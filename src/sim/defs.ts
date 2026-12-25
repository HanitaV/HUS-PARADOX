/** Đọc content/combat/*.json + content/rooms/*.json thành Defs đã điền mặc định (cache theo db). */
import type { ContentDb, RoomSpec } from '../contract/content';
import type { ChunkSpec, ToolSpec, UnlockSpec, ZoneSpec } from '../contract/zone';
import type { CancelRule, Defs, EnemyDef, FighterDef, HitDef, Mods, MoveDef, NhotDef, ObjectDef, ReactionDef, Rules, TerrainDef, UpgradeDef } from './types';

type Raw = Record<string, any>;

const HIT: HitDef = {
  box: [0, 0, 0, 0], damage: 0, hitstun: 0, blockstun: 0, kb: [0, 0], hitstop: 4, chip: 0.1, poise: 12, energy: 5, tags: [], unblockable: false, pull: 0,
};

export function makeHit(raw: Partial<HitDef>): HitDef {
  const h = { ...HIT, ...raw };
  if (raw.blockstun === undefined) h.blockstun = Math.max(4, Math.floor(h.hitstun * 0.6));
  return h;
}

function makeMove(id: string, m: Raw, cancel: Record<string, CancelRule[]>): MoveDef {
  return {
    cooldown: 0, motion: [], spawn: [], params: {}, groundOnly: false, telegraph: true,
    ...m,
    id,
    kind: m['kind'],
    startup: m['startup'], active: m['active'], recovery: m['recovery'],
    total: m['startup'] + m['active'] + m['recovery'],
    hits: ((m['hits'] ?? []) as Partial<HitDef>[]).map(makeHit),
    cancel: m['cancel'] ?? cancel[m['kind']] ?? [],
  };
}

function makeObject(id: string, o: Raw): ObjectDef {
  return {
    colorKey: `c.${id}`, life: -1, gravity: 0, hp: 0, pierce: false, ghost: false, ground: false, beam: false, blocks: [], tags: [], maxPerTeam: 0, params: {},
    ...o,
    id, kind: o['kind'], w: o['w'], h: o['h'],
    hit: o['hit'] ? makeHit({ tags: o['tags'] ?? [], ...o['hit'] }) : undefined,
  };
}

const makeEnemy = (id: string, e: Raw): EnemyDef => ({
  nameKey: `${id}.name`, colorKey: `c.${id}`, w: 16, h: 28, hp: 100, speed: 1, fly: false, heavy: false, parryImmune: false, range: 36, cooldown: 90, moves: {}, params: {}, ...e, id,
});

export const NO_MODS: Mods = { damage: 1, taken: 1, maxHp: 1, speed: 1, reach: 1, energyGain: 1, greyRegen: 1, tagCd: 1, assistCd: 1, cooldown: 1 };

const cache = new WeakMap<ContentDb, { defs: Defs; dup: string[] }>();

/** Mọi tệp trực tiếp dưới content/combat có khoá moves/objects/enemies đều được gộp. */
export function loadDefs(db: ContentDb): { defs: Defs; dup: string[] } {
  const hit = cache.get(db);
  if (hit) return hit;
  const file = (n: string): Raw => {
    const f = db.files[`content/combat/${n}.json`];
    if (!f) throw new Error(`sim: missing content/combat/${n}.json`);
    return f as Raw;
  };
  const dup: string[] = [];
  const rules = file('rules') as unknown as Rules;
  const defs: Defs = { fighters: {}, moves: {}, objects: {}, enemies: {}, reactions: [], upgrades: {}, rooms: {}, rules, objectives: {}, cues: file('cues')['cues'] as string[], tools: {}, unlocks: {}, zones: {}, chunks: {}, terrain: {}, scenery: [], nhot: file('nhot')['nhot'] as NhotDef };
  const paths = Object.keys(db.files).sort();
  const put = <T>(into: Record<string, T>, id: string, v: T, path: string): void => {
    if (into[id]) dup.push(`${path}: duplicate id ${id}`);
    into[id] = v;
  };
  for (const p of paths) {
    const f = db.files[p] as Raw;
    if (/^content\/combat\/[^/]+\.json$/.test(p)) {
      for (const [id, m] of Object.entries((f['moves'] ?? {}) as Raw)) put(defs.moves, id, makeMove(id, m, rules.cancel), p);
      for (const [id, o] of Object.entries((f['objects'] ?? {}) as Raw)) put(defs.objects, id, makeObject(id, o), p);
      for (const [id, e] of Object.entries((f['enemies'] ?? {}) as Raw)) put(defs.enemies, id, makeEnemy(id, e), p);
      for (const [id, o] of Object.entries((f['objectives'] ?? {}) as Raw)) put(defs.objectives, id, o as Record<string, number>, p);
      for (const [id, o] of Object.entries((f['terrain'] ?? {}) as Raw)) put(defs.terrain, id, { w: 90, h: 60, params: {}, ...o } as TerrainDef, p);
      defs.scenery.push(...((f['scenery'] ?? []) as string[]));
      for (const t of (f['tools'] ?? []) as ToolSpec[]) put(defs.tools, t.id, t, p);
    } else if (/^content\/(zones|meta)\/[^/]+\.json$/.test(p)) {
      for (const u of (f['unlocks'] ?? []) as UnlockSpec[]) put(defs.unlocks, u.id, u, p);
      for (const z of (f['zones'] ?? []) as ZoneSpec[]) put(defs.zones, z.id, z, p);
      for (const c of (f['chunks'] ?? []) as ChunkSpec[]) put(defs.chunks, c.id, c, p);
    } else if (/^content\/rooms\/[^/]+\.json$/.test(p)) {
      for (const r of (f['rooms'] ?? []) as RoomSpec[]) put(defs.rooms, r.id, r, p);
    }
  }
  for (const f of file('fighters')['fighters'] as Raw[]) {
    defs.fighters[f['id']] = { hp: 1000, speed: 2.4, airSpeed: 2.2, jump: 6.5, w: 14, h: 30, aiRange: 34, params: {}, ...f } as unknown as FighterDef;
  }
  for (const r of file('reactions')['reactions'] as Raw[]) defs.reactions.push({ params: {}, ...r } as unknown as ReactionDef);
  for (const u of file('upgrades')['upgrades'] as Raw[]) defs.upgrades[u['id']] = { mods: {}, params: {}, ...u } as unknown as UpgradeDef;
  const out = { defs, dup };
  cache.set(db, out);
  return out;
}
