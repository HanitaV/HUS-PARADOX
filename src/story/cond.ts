import type { Cond, Effect, EvidenceState, PermissionState, Scalar, StoryState } from '../contract/story';
import { StoryError } from './errors';

const EVIDENCE_RANK: Readonly<Record<EvidenceState, number>> = { unknown: 0, inferred: 1, confirmed: 2 };
export const BUILTIN_VARS = ['$deaths', '$loop', '$roomDeaths', '$d1', '$d2', '$route', '$companion'] as const;

export function evidenceRank(level: EvidenceState | undefined): number {
  return EVIDENCE_RANK[level ?? 'unknown'];
}

/** Reads a flag or a $builtin. undefined means "unset". */
export function readVar(s: StoryState, name: string): Scalar | undefined {
  if (!name.startsWith('$')) return Object.hasOwn(s.flags, name) ? s.flags[name] : undefined;
  switch (name) {
    case '$deaths': case '$loop': return s.deaths;
    case '$roomDeaths': return s.roomDeaths;
    case '$d1': return s.d1 ?? undefined;
    case '$d2': return s.d2 ?? undefined;
    case '$route': return s.routeId ?? undefined;
    case '$companion': return s.companion ?? undefined;
    default: throw new StoryError('E_COND_VAR', `unknown builtin variable ${name}`);
  }
}

function numeric(v: Scalar | undefined): number {
  if (v === undefined) return 0;
  return typeof v === 'string' ? Number.NaN : Number(v);
}

/** An unset variable equals null and the empty value of any type: false, 0 or ''. A written value never equals null. */
export function evalCond(c: Cond, s: StoryState): boolean {
  if ('flag' in c) return Boolean(readVar(s, c.flag));
  if ('eq' in c) {
    const v = readVar(s, c.eq[0]);
    return v === undefined ? !c.eq[1] : v === c.eq[1];
  }
  if ('gte' in c) return numeric(readVar(s, c.gte[0])) >= c.gte[1];
  if ('lt' in c) return numeric(readVar(s, c.lt[0])) < c.lt[1];
  if ('evidence' in c) return evidenceRank(s.evidence[c.evidence[0]]) >= evidenceRank(c.evidence[1]);
  if ('permission' in c) return (s.permissions[c.permission[0]] ?? 'unasked') === c.permission[1];
  if ('recruited' in c) return s.recruited.includes(c.recruited);
  if ('seen' in c) return s.seen.includes(c.seen);
  if ('not' in c) return !evalCond(c.not, s);
  if ('all' in c) return c.all.every((x) => evalCond(x, s));
  if ('any' in c) return c.any.some((x) => evalCond(x, s));
  throw new StoryError('E_COND_SHAPE', `unknown condition ${JSON.stringify(c)}`);
}

const add = (list: string[], id: string): string[] => (list.includes(id) ? list : [...list, id]);

/** What one loop never hands to the next (bible §11). Shared by losing a room and by rewinding on purpose. */
export function newLoop(s: StoryState): void {
  s.runUpgrades = [];
  s.runTools = [];
  s.zones = {};
}

/** Copy-on-write: replaces containers on `s`, never mutates them, so a shallow copy of a state is a safe snapshot. */
export function applyEffects(effects: readonly Effect[], s: StoryState): void {
  for (const e of effects) {
    if ('set' in e || 'inc' in e) {
      const name = 'set' in e ? e.set[0] : e.inc[0];
      if (name.startsWith('$')) throw new StoryError('E_EFFECT_BUILTIN', `cannot write builtin ${name}`);
      let value: Scalar;
      if ('set' in e) value = e.set[1];
      else {
        const base = numeric(readVar(s, name));
        if (Number.isNaN(base)) throw new StoryError('E_EFFECT_TYPE', `cannot increment non-numeric flag ${name}`);
        value = base + e.inc[1];
      }
      s.flags = { ...s.flags, [name]: value };
    } else if ('evidence' in e) {
      const [id, level] = e.evidence;
      if (evidenceRank(level) > evidenceRank(s.evidence[id])) s.evidence = { ...s.evidence, [id]: level };
    } else if ('permission' in e) {
      s.permissions = { ...s.permissions, [e.permission[0]]: e.permission[1] };
    } else if ('recruit' in e) s.recruited = add(s.recruited, e.recruit);
    else if ('companion' in e) s.companion = e.companion;
    else if ('journal' in e) s.journal = add(s.journal, e.journal);
    else if ('upgrade' in e) s.runUpgrades = add(s.runUpgrades, e.upgrade);
    else if ('clear' in e) s.runUpgrades = [];
    else if ('rewind' in e) {
      if (s.deaths >= e.rewind) continue;
      s.deaths += 1;
      newLoop(s);
    } else throw new StoryError('E_EFFECT_SHAPE', `unknown effect ${JSON.stringify(e)}`);
  }
}

/** Visits every leaf (non not/all/any) of a condition. */
export function walkCond(c: Cond, visit: (leaf: Cond) => void): void {
  if ('not' in c) walkCond(c.not, visit);
  else if ('all' in c) c.all.forEach((x) => walkCond(x, visit));
  else if ('any' in c) c.any.forEach((x) => walkCond(x, visit));
  else visit(c);
}

const EVIDENCE_LEVELS: readonly EvidenceState[] = ['unknown', 'inferred', 'confirmed'];
const PERMISSION_LEVELS: readonly PermissionState[] = ['unasked', 'room_only', 'granted', 'revoked'];
const isPair = (v: unknown): v is [unknown, unknown] => Array.isArray(v) && v.length === 2 && typeof v[0] === 'string';
const isScalar = (v: unknown): boolean => ['string', 'boolean', 'number'].includes(typeof v);

/** Returns a problem description, or null when the JSON is a well-formed Cond. */
export function condProblem(raw: unknown): string | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return 'condition is not an object';
  const entries = Object.entries(raw);
  if (entries.length !== 1) return 'condition must have exactly one operator';
  const [op, v] = entries[0] as [string, unknown];
  const name = isPair(v) ? (v[0] as string) : v;
  const badVar = typeof name === 'string' && name.startsWith('$') && !(BUILTIN_VARS as readonly string[]).includes(name);
  switch (op) {
    case 'flag': return typeof v !== 'string' ? 'flag needs a string' : badVar ? `unknown builtin ${v}` : null;
    case 'eq': return !isPair(v) || !(v[1] === null || isScalar(v[1])) ? 'eq needs [name, scalar or null]' : badVar ? `unknown builtin ${String(name)}` : null;
    case 'gte': case 'lt':
      return !isPair(v) || typeof v[1] !== 'number' ? `${op} needs [name, number]` : badVar ? `unknown builtin ${String(name)}` : null;
    case 'evidence': return isPair(v) && EVIDENCE_LEVELS.includes(v[1] as EvidenceState) ? null : 'evidence needs [id, level]';
    case 'permission': return isPair(v) && PERMISSION_LEVELS.includes(v[1] as PermissionState) ? null : 'permission needs [id, level]';
    case 'recruited': case 'seen': return typeof v === 'string' ? null : `${op} needs a string`;
    case 'not': return condProblem(v);
    case 'all': case 'any': {
      if (!Array.isArray(v)) return `${op} needs a list`;
      for (const x of v) { const p = condProblem(x); if (p) return p; }
      return null;
    }
    default: return `unknown operator ${op}`;
  }
}

export function effectProblem(raw: unknown): string | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return 'effect is not an object';
  const entries = Object.entries(raw);
  if (entries.length !== 1) return 'effect must have exactly one operator';
  const [op, v] = entries[0] as [string, unknown];
  switch (op) {
    case 'set': return isPair(v) && isScalar(v[1]) && !(v[0] as string).startsWith('$') ? null : 'set needs [flag, scalar]';
    case 'inc': return isPair(v) && typeof v[1] === 'number' && !(v[0] as string).startsWith('$') ? null : 'inc needs [flag, number]';
    case 'evidence': case 'permission': return condProblem(raw);
    case 'recruit': case 'journal': case 'upgrade': return typeof v === 'string' ? null : `${op} needs a string`;
    case 'clear': return v === 'runUpgrades' ? null : "clear needs 'runUpgrades'";
    case 'rewind': return Number.isInteger(v) && (v as number) > 0 ? null : 'rewind needs a cap of at least 1';
    case 'companion': return v === null || typeof v === 'string' ? null : 'companion needs a string or null';
    default: return `unknown effect ${op}`;
  }
}
