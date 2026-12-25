import {
  BOSS_ORDER, BRANCH_OF, FINAL_BOSS, FINAL_GIMMICK, ROUTES, SCOPES_OF_ROUTE, SUMMIT_PHASES,
  type ContentDb, type RouteId, type Scope,
} from '../contract/content';
import type { Cond, InteractionSpec, StoryNode, StoryState } from '../contract/story';
import { hasKey } from '../i18n';
import { ID } from '../save/migrate';
import { evidenceRank, walkCond } from './cond';
import { DEFAULT_LIMIT, explore, stuckNodes, type PathFacts } from './explore';
import { exploreSymbolic, type ScopeStats, type SymbolicOptions } from './symbolic';
import { SCOPES, START_NODE, buildGraph, condsOf, edgesOf, effectsOf, scopesFor, zoneOf, type StoryGraph } from './graph';

export interface ValidationReport {
  errors: string[];
  warnings: string[];
}
export interface SearchStats {
  search: SearchName;
  seconds: number;
  /** Decision nodes (set-based search) or stored states (--exact). */
  size: number;
  complete: boolean;
  scopes: Map<string, ScopeStats>;
}
export interface ValidateOptions {
  /** Budget per search: decision nodes, or states with `exact`. */
  limit?: number;
  /** Visit states one by one (explore.ts) instead of as sets. Only finishes on small games; it is what the set-based search is tested against. */
  exact?: boolean;
  onStats?: (s: SearchStats) => void;
}

/** Collects unique 'CODE where: message' lines. */
class Report {
  readonly errors = new Set<string>();
  readonly warnings = new Set<string>();
  error(code: string, where: string, msg: string): void { this.errors.add(`E_${code} ${where}: ${msg}`); }
  warn(code: string, where: string, msg: string): void { this.warnings.add(`W_${code} ${where}: ${msg}`); }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const inVi = (key: string): boolean => hasKey(key, 'vi');
const scopesOf = (route: RouteId): readonly Scope[] => SCOPES_OF_ROUTE[route];

/** Can text or flags of scope `a` and scope `b` meet in one playthrough? */
function shareRoute(a: Scope, b: Scope): boolean {
  return ROUTES.some((r) => scopesOf(r).includes(a) && scopesOf(r).includes(b));
}

const SCOPED_GROUPS = new Set(['dlg', 'mission', 'room', 'obj', 'ix', 'journal', 'preview', 'choice', 'end', 'sub']);

function checkKeyScope(rep: Report, key: string, scope: string, where: string): void {
  const [group, second] = key.split('.');
  if (SCOPED_GROUPS.has(group as string) && second !== scope) {
    rep.error('KEY_SCOPE', where, `key ${key} does not belong to scope ${scope}`);
  }
}

/** Every '...Key' / '...Keys' property in story and room files must resolve in the vi bundle. */
function checkLocaleKeys(db: ContentDb, rep: Report): void {
  const checkKey = (key: unknown, where: string, scope: string | null): void => {
    if (typeof key !== 'string') { rep.error('KEY_SHAPE', where, 'locale key is not a string'); return; }
    if (!inVi(key)) rep.error('KEY_MISSING', where, `key ${key} is not in the vi bundle`);
    if (scope) checkKeyScope(rep, key, scope, where);
  };
  const walk = (v: unknown, where: string, scope: string | null): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x, where, scope); return; }
    if (!isObj(v)) return;
    const here = typeof v.id === 'string' ? (where.includes('#') ? `${where}/${v.id}` : `${where}#${v.id}`) : where;
    for (const [k, x] of Object.entries(v)) {
      if (k !== 'colorKey' && k.endsWith('Key')) { if (x !== null && x !== undefined) checkKey(x, here, scope); }
      else if (k.endsWith('Keys') && Array.isArray(x)) for (const key of x) checkKey(key, here, scope);
      else walk(x, here, scope);
    }
  };
  for (const [path, raw] of Object.entries(db.files)) {
    const m = /^content\/(story|rooms)\/(?:interactions\.|missions\.)?([^/.]+)\.json$/.exec(path);
    if (m) walk(raw, path.slice('content/'.length), SCOPES.includes(m[2] as Scope) ? (m[2] as string) : null);
  }
}

function speakerIds(db: ContentDb): Set<string> {
  const raw = db.files['content/characters/voices.json'];
  const list = isObj(raw) && Array.isArray(raw.speakers) ? (raw.speakers as unknown[]) : [];
  return new Set(list.filter(isObj).map((s) => String(s.id)));
}

/** Outcomes an interaction can finish with. `optional` ones need not be handled by the node. */
function interactionOutcomes(spec: InteractionSpec): { required: Set<string>; optional: Set<string> } {
  const targets = spec.targets ?? [];
  const enabled = targets.filter((t) => t.disabledReasonKey === undefined);
  const fallback = spec.outcome ?? 'done';
  const required = new Set(enabled.map((t) => t.outcome ?? fallback));
  const optional = new Set<string>();
  (enabled.length === 0 ? required : optional).add(fallback);
  if (spec.cancellable) required.add('cancel');
  return { required, optional };
}

function checkRefs(db: ContentDb, g: StoryGraph, rep: Report): void {
  const speakers = speakerIds(db);
  for (const [id, n] of g.nodes) {
    const scope = g.scopeOf.get(id) as Scope;
    if (!ID.test(id)) rep.error('NODE_TEXT', id, 'id has characters a save refuses');
    if (!id.startsWith(`${scope}.`)) rep.error('NODE_PREFIX', id, `id must start with ${scope}.`);
    for (const e of edgesOf(n)) {
      const target = g.scopeOf.get(e.to);
      if (target === undefined) { rep.error('NODE_REF', id, `points to missing node ${e.to}`); continue; }
      if (target === scope) continue;
      const allowed = n.type === 'lock' && target === n.value.toLowerCase()
        && (n.decision === 'D1' ? scope === 'pro' : scope === BRANCH_OF[n.value as RouteId]?.toLowerCase());
      if (!allowed) rep.error('SCOPE_EDGE', id, `crosses from ${scope} to ${target} (${e.to}) without the matching lock`);
    }
    if (n.cond && (n.type === 'choice' || n.type === 'branch')) rep.warn('COND_IGNORED', id, `cond has no effect on a ${n.type} node`);
    if (n.cond && !('next' in n) && n.type !== 'choice' && n.type !== 'branch') {
      rep.error('COND_UNSUPPORTED', id, `a ${n.type} node cannot be skipped by cond`);
    }
    if (n.type === 'line' && !speakers.has(n.speakerId)) rep.error('SPEAKER', id, `unknown speaker ${n.speakerId}`);
    if ('stage' in n && n.stage) {
      for (const c of n.stage.cast ?? []) if (!speakers.has(c)) rep.error('SPEAKER', id, `unknown cast member ${c}`);
      if (n.stage.cue !== undefined) checkCue(rep, n.stage.cue, scope, id);
    }
    if (n.type === 'room') checkRoomNode(g, n, scope, rep);
    if (n.type === 'interact') checkInteractNode(g, n, scope, rep);
    if (n.type === 'reward' && g.upgrades && !g.upgrades.some((u) => u.status === 'implemented' && u.pools.includes(n.pool))) {
      rep.warn('REWARD_EMPTY', id, `pool ${n.pool} has no implemented upgrade, the node is skipped`);
    }
    if (n.type === 'ending' && !ROUTES.some((r) => n.endingId === `end.${r.toLowerCase()}`)) {
      rep.error('ENDING_ID', id, `unknown ending ${n.endingId}`);
    }
    for (const e of effectsOf(n)) {
      const bad = Object.values(e).flat().find((v) => typeof v === 'string' && !ID.test(v));
      if (bad !== undefined) rep.error('EFFECT_TEXT', id, `${JSON.stringify(bad)} is not an id, every save after it would be refused`);
      if ('journal' in e) {
        const key = `journal.${e.journal}`;
        if (!inVi(key)) rep.error('KEY_MISSING', id, `key ${key} is not in the vi bundle`);
        checkKeyScope(rep, key, scope, id);
      }
      if ('upgrade' in e && g.upgrades && !g.upgrades.some((u) => u.id === e.upgrade)) rep.error('UPGRADE', id, `unknown upgrade ${e.upgrade}`);
    }
  }
  for (const [id, { spec, scope }] of g.interactions) {
    if (!id.startsWith(`ix.${scope}.`)) rep.error('INTERACTION_PREFIX', id, `id must start with ix.${scope}.`);
    if (spec.cue !== undefined) checkCue(rep, spec.cue, scope, id);
    if (spec.holdMs !== undefined && !(spec.holdMs > 0 && ['hold', 'pair_hold'].includes(spec.kind))) {
      rep.error('HOLD_MS', id, 'holdMs must be positive and only fits hold and pair_hold');
    }
  }
  for (const [id, file] of g.roomFile) {
    if (SCOPES.includes(file as Scope) && !id.startsWith(`room.${file}.`)) rep.error('ROOM_PREFIX', id, `id must start with room.${file}.`);
  }
}

function checkCue(rep: Report, cue: string, scope: string, where: string): void {
  if (!cue.startsWith('cue.')) { rep.error('CUE', where, `cue ${cue} must start with cue.`); return; }
  const key = `sub.${cue.slice(4)}`;
  if (/^cue\.(sim|ui)\./.test(cue)) {
    if (!inVi(key)) rep.warn('SUBTITLE_MISSING', where, `key ${key} is not in the vi bundle`);
    return;
  }
  if (!inVi(key)) rep.error('KEY_MISSING', where, `key ${key} is not in the vi bundle`);
  checkKeyScope(rep, key, scope, where);
}

function checkRoomNode(g: StoryGraph, n: Extract<StoryNode, { type: 'room' }>, scope: Scope, rep: Report): void {
  const room = g.rooms.get(n.roomId);
  if (!room) { rep.error('ROOM_REF', n.id, `unknown room ${n.roomId}`); return; }
  if (room.zone !== undefined) { checkZoneNode(g, n, scope, rep); return; }
  if (g.roomFile.get(n.roomId) !== scope) rep.error('ROOM_SCOPE', n.id, `room ${n.roomId} is not declared by scope ${scope}`);
  if (room.testOnly) rep.error('ROOM_TEST_ONLY', n.id, `room ${n.roomId} is for tests only`);
  const custom = room.outcomes ?? [];
  const fromInteracts = (room.interacts ?? []).flatMap((x) => (x.outcome === undefined ? [] : [x.outcome]));
  for (const o of Object.keys(n.outcomes)) {
    if (o === 'lose') rep.error('ROOM_LOSE', n.id, 'use onLose, outcomes.lose is never followed');
    else if (o !== 'win' && !custom.includes(o)) rep.error('ROOM_OUTCOME', n.id, `room ${n.roomId} does not declare outcome ${o}`);
  }
  for (const o of new Set([...custom, ...fromInteracts])) {
    if (o !== 'lose' && !Object.hasOwn(n.outcomes, o)) rep.error('ROOM_OUTCOME_UNHANDLED', n.id, `outcome ${o} of ${n.roomId} has no next node`);
  }
  if (!Object.hasOwn(n.outcomes, 'win')) {
    if (custom.length + fromInteracts.length === 0) rep.error('ROOM_OUTCOME_UNHANDLED', n.id, `outcome win of ${n.roomId} has no next node`);
    else if (!['none', 'carry'].includes(room.objective?.type)) rep.warn('ROOM_NO_WIN', n.id, `room ${n.roomId} could end with win, which has no next node`);
  }
}

/** Can this room send the player back to a checkpoint? */
function canLose(g: StoryGraph, n: StoryNode): boolean {
  if (n.type !== 'room') return false;
  const room = g.rooms.get(n.roomId);
  return room?.zone !== undefined || room?.objective?.type !== 'none';
}

/** A room node that opens a zone. Zones no node uses are not part of the story yet and are not checked here. */
function checkZoneNode(g: StoryGraph, n: Extract<StoryNode, { type: 'room' }>, scope: Scope, rep: Report): void {
  const room = g.rooms.get(n.roomId);
  if (!room) return;
  if (!n.roomId.startsWith(`room.${scope}.`)) rep.error('ROOM_SCOPE', n.id, `room ${n.roomId} is not declared by scope ${scope}`);
  if (room.testOnly) rep.error('ROOM_TEST_ONLY', n.id, `room ${n.roomId} is for tests only`);
  const zone = zoneOf(g, n);
  if (!zone) { rep.error('ZONE_REF', n.id, `unknown zone ${String(room.zone)}`); return; }
  if (!zone.id.startsWith(`zone.${scope}.`)) rep.error('ZONE_SCOPE', n.id, `zone ${zone.id} belongs to another scope`);
  const doors = zone.nodes.filter((d) => d.outcome !== undefined);
  for (const o of Object.keys(n.outcomes)) {
    if (o === 'lose') rep.error('ROOM_LOSE', n.id, 'use onLose, outcomes.lose is never followed');
    else if (!doors.some((d) => d.outcome === o)) rep.error('ROOM_OUTCOME', n.id, `no door of ${zone.id} returns outcome ${o}`);
  }
  for (const d of doors) {
    const o = d.outcome as string;
    if (!/^(door|exit)\../.test(o)) rep.error('ZONE_OUTCOME', n.id, `outcome ${o} of ${zone.id} must be door.* or exit.*`);
    const to = Object.hasOwn(n.outcomes, o) ? n.outcomes[o] : undefined;
    if (to === undefined) { rep.error('ROOM_OUTCOME_UNHANDLED', n.id, `outcome ${o} of ${zone.id} has no next node`); continue; }
    if (d.hideFlag === undefined) continue;
    const sets = (x: StoryNode): boolean => x.type === 'set' && !x.cond && x.effects.some((e) => 'set' in e && e.set[0] === d.hideFlag && Boolean(e.set[1]));
    const open = reach(g, [to], (x) => (x.id === n.id || sets(x) ? [] : edgesOf(x).filter((e) => e.via !== 'lose').map((e) => e.to)));
    if (open.has(n.id)) rep.warn('ZONE_DOOR_REPEATS', n.id, `a path through ${o} comes back without setting ${d.hideFlag}, so the scene can play again`);
  }
  for (const p of g.nodes.values()) {
    if (edgesOf(p).some((e) => e.to === n.id) && (p.type !== 'checkpoint' || p.cond)) {
      rep.error('ZONE_NO_CHECKPOINT', n.id, `entered from ${p.id}, which is not an unconditional checkpoint: a loss would replay finished scenes and quitting would lose the zone`);
    }
  }
}

function checkInteractNode(g: StoryGraph, n: Extract<StoryNode, { type: 'interact' }>, scope: Scope, rep: Report): void {
  const ix = g.interactions.get(n.interactionId);
  if (!ix) { rep.error('INTERACTION_REF', n.id, `unknown interaction ${n.interactionId}`); return; }
  if (ix.scope !== scope) rep.error('INTERACTION_SCOPE', n.id, `interaction ${n.interactionId} belongs to scope ${ix.scope}`);
  const { required, optional } = interactionOutcomes(ix.spec);
  for (const o of Object.keys(n.outcomes)) {
    if (!required.has(o) && !optional.has(o)) rep.error('INTERACTION_OUTCOME', n.id, `${n.interactionId} never returns outcome ${o}`);
  }
  for (const o of required) {
    if (!Object.hasOwn(n.outcomes, o)) rep.error('INTERACTION_OUTCOME_UNHANDLED', n.id, `outcome ${o} of ${n.interactionId} has no next node`);
  }
}

/** Conditions that read something nothing on the same route ever writes. */
function checkWrites(g: StoryGraph, rep: Report): void {
  const writes = new Map<string, Set<Scope>>();
  const types = new Map<string, Set<string>>();
  const note = (k: string, scope: Scope): void => {
    const set = writes.get(k);
    if (set) set.add(scope); else writes.set(k, new Set([scope]));
  };
  for (const [id, n] of g.nodes) {
    const scope = g.scopeOf.get(id) as Scope;
    for (const e of effectsOf(n)) {
      if ('set' in e || 'inc' in e) {
        const [name, value] = 'set' in e ? e.set : e.inc;
        types.set(name, (types.get(name) ?? new Set()).add(typeof value));
      }
      if ('set' in e) note(`flag ${e.set[0]}`, scope);
      else if ('inc' in e) note(`flag ${e.inc[0]}`, scope);
      else if ('evidence' in e) for (let r = evidenceRank(e.evidence[1]); r > 0; r--) note(`evidence ${e.evidence[0]} rank ${r}`, scope);
      else if ('permission' in e) note(`permission ${e.permission[0]} ${e.permission[1]}`, scope);
      else if ('recruit' in e) note(`recruit ${e.recruit}`, scope);
      else if ('companion' in e) note(`companion ${e.companion ?? ''}`, scope);
    }
  }
  const need = (where: string, scope: Scope, k: string): void => {
    if (![...(writes.get(k) ?? [])].some((w) => shareRoute(w, scope))) rep.error('COND_UNWRITTEN', where, `reads ${k}, which no node on this route writes`);
  };
  const readVarName = (where: string, scope: Scope, name: string, value?: unknown): void => {
    if (!name.startsWith('$')) need(where, scope, `flag ${name}`);
    else if (name === '$companion' && typeof value === 'string' && value !== '') need(where, scope, `companion ${value}`);
    else if (typeof value === 'string' && value !== '') {
      const ok = name === '$d1' ? ['A', 'B', 'C'].includes(value) : name === '$d2' || name === '$route' ? ROUTES.includes(value as RouteId) : true;
      if (!ok) rep.error('COND_VALUE', where, `${name} is never ${value}`);
    }
  };
  /** Values are never converted, so comparing with a type nobody writes can only be a typo. */
  const typed = (where: string, name: string, ok: readonly string[]): void => {
    const got = types.get(name);
    if (got && !ok.some((t) => got.has(t))) rep.error('COND_TYPE', where, `compares ${name} with a ${ok[0]}, but it only ever holds ${[...got].join('/')}`);
  };
  const check = (where: string, scope: Scope, c: Cond): void => walkCond(c, (leaf) => {
    if ('eq' in leaf && leaf.eq[1] !== null) typed(where, leaf.eq[0], [typeof leaf.eq[1]]);
    else if ('gte' in leaf) typed(where, leaf.gte[0], ['number', 'boolean']);
    else if ('lt' in leaf) typed(where, leaf.lt[0], ['number', 'boolean']);
    if ('flag' in leaf) readVarName(where, scope, leaf.flag);
    else if ('eq' in leaf) readVarName(where, scope, leaf.eq[0], leaf.eq[1]);
    else if ('gte' in leaf) readVarName(where, scope, leaf.gte[0]);
    else if ('lt' in leaf) readVarName(where, scope, leaf.lt[0]);
    else if ('evidence' in leaf) { if (leaf.evidence[1] !== 'unknown') need(where, scope, `evidence ${leaf.evidence[0]} rank ${evidenceRank(leaf.evidence[1])}`); }
    else if ('permission' in leaf) { if (leaf.permission[1] !== 'unasked') need(where, scope, `permission ${leaf.permission[0]} ${leaf.permission[1]}`); }
    else if ('recruited' in leaf) need(where, scope, `recruit ${leaf.recruited}`);
    else if ('seen' in leaf) {
      const t = g.nodes.get(leaf.seen);
      if (!t || !shareRoute(g.scopeOf.get(leaf.seen) as Scope, scope)) rep.error('COND_UNWRITTEN', where, `reads seen ${leaf.seen}, which is not a node on this route`);
      else if (!['line', 'narrate', 'choice'].includes(t.type)) rep.error('COND_UNWRITTEN', where, `reads seen ${leaf.seen}, but ${t.type} nodes are never recorded`);
    }
  });
  for (const [id, n] of g.nodes) {
    const scope = g.scopeOf.get(id) as Scope;
    for (const c of condsOf(n)) check(id, scope, c);
    for (const d of zoneOf(g, n)?.nodes ?? []) for (const flag of [d.needFlag, d.hideFlag]) if (d.outcome && flag) check(id, scope, { flag });
  }
  for (const { spec, scope } of g.missions) if (spec.enterCond && SCOPES.includes(scope as Scope)) check(spec.id, scope as Scope, spec.enterCond);
}

function reach(g: StoryGraph, from: Iterable<string>, follow: (n: StoryNode) => string[]): Set<string> {
  const seen = new Set<string>();
  const queue = [...from];
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    const n = g.nodes.get(id);
    if (!n || seen.has(id)) continue;
    seen.add(id);
    queue.push(...follow(n));
  }
  return seen;
}
const allTargets = (n: StoryNode): string[] => edgesOf(n).map((e) => e.to);

function checkShape(g: StoryGraph, rep: Report): void {
  for (const s of SCOPES) {
    if (!g.scopes.has(s)) rep.error('SCOPE_MISSING', s, `content/story/${s}.json is missing`);
    else if (!g.nodes.has(`${s}.start`)) rep.error('START_MISSING', s, `node ${s}.start is missing`);
    if (g.scopes.has(s) && !g.missionScopes.has(s)) rep.warn('MISSIONS_MISSING', s, `content/story/missions.${s}.json is missing`);
  }
  const reachable = reach(g, [START_NODE], allTargets);
  for (const id of g.nodes.keys()) if (!reachable.has(id)) rep.error('UNREACHABLE', id, `no path from ${START_NODE}`);

  // Reverse reachability from endings; a loss scene may finish with resume. A dangling link (E_NODE_REF) also counts,
  // so one missing scope does not flag everything upstream of it.
  const preds = new Map<string, string[]>();
  for (const [id, n] of g.nodes) for (const to of allTargets(n)) {
    const list = preds.get(to);
    if (list) list.push(id); else preds.set(to, [id]);
  }
  const finals = [...g.nodes.values()]
    .filter((n) => n.type === 'ending' || n.type === 'resume' || allTargets(n).some((to) => !g.nodes.has(to)))
    .map((n) => n.id);
  const finishing = reach(g, finals, (n) => preds.get(n.id) ?? []);
  for (const id of reachable) if (!finishing.has(id)) rep.error('DEAD_END', id, 'no path from here to an ending');

  const mainPath = reach(g, [START_NODE], (n) => edgesOf(n).filter((e) => e.via !== 'lose').map((e) => e.to));
  for (const id of mainPath) if (g.nodes.get(id)?.type === 'resume') rep.warn('RESUME_MAIN', id, 'resume is reachable without losing a room');

  const LOSE_TYPES = ['line', 'narrate', 'beat', 'choice', 'branch', 'set', 'interact', 'resume'];
  for (const n of g.nodes.values()) {
    if (n.type === 'room' && n.onLose !== undefined) {
      for (const id of reach(g, [n.onLose], allTargets)) {
        const t = (g.nodes.get(id) as StoryNode).type;
        if (!LOSE_TYPES.includes(t)) { rep.error('ONLOSE', n.id, `loss scene reaches ${t} node ${id} instead of ending with resume`); break; }
      }
    }
    if (effectsOf(n).some((e) => 'inc' in e)) {
      const replayed = [...reach(g, [n.id], (x) => (x.type === 'checkpoint' && !x.cond ? [] : allTargets(x)))].find((id) => canLose(g, g.nodes.get(id) as StoryNode));
      if (replayed) rep.warn('INC_REPLAY', n.id, `losing at ${replayed} rewinds to before this inc and applies it again; put a checkpoint after it or use set`);
    }
    if (n.type === 'lock') {
      const after = g.nodes.get(n.next);
      if (after && (after.type !== 'checkpoint' || after.cond)) {
        rep.error('LOCK_NO_CHECKPOINT', n.id, `${n.next} must be an unconditional checkpoint, or quitting there would undo the locked choice`);
      }
      const until = reach(g, [n.next], (x) => (x.type === 'checkpoint' && !x.cond ? [] : allTargets(x)));
      for (const id of until) {
        const x = g.nodes.get(id) as StoryNode;
        if (canLose(g, x)) {
          rep.error('LOCK_NO_CHECKPOINT', n.id, `room node ${id} can be lost before any checkpoint, which would replay the locked choice`);
        }
      }
    }
    if (n.type === 'choice' && n.options.length >= 2) checkMenu(g, n, rep);
  }
}

/** A choice whose options each lead to a different ending within two moves is an ending menu. */
function checkMenu(g: StoryGraph, n: Extract<StoryNode, { type: 'choice' }>, rep: Report): void {
  const endings = n.options.map((o) => {
    let front = [o.next];
    for (let hop = 0; hop < 2; hop++) {
      for (const id of front) { const t = g.nodes.get(id); if (t?.type === 'ending') return t.endingId; }
      front = front.flatMap((id) => { const t = g.nodes.get(id); return t ? allTargets(t) : []; });
    }
    return null;
  }).filter((e) => e !== null);
  if (new Set(endings).size >= 2) rep.error('ENDING_MENU', n.id, `options pick between endings ${[...new Set(endings)].join(', ')}`);
}

function checkMissions(g: StoryGraph, rep: Report): void {
  const usedRooms = new Set([...g.nodes.values()].flatMap((n) => (n.type === 'room' ? [n.roomId] : [])));
  for (const { spec, scope } of g.missions) {
    if (!new RegExp(`^M-${scope.toUpperCase()}-\\d{2,}$`).test(spec.id)) rep.error('MISSION_ID', spec.id, `id must look like M-${scope.toUpperCase()}-01`);
    const node = (id: unknown, field: string): void => {
      if (typeof id !== 'string' || !g.nodes.has(id)) rep.error('MISSION_REF', spec.id, `${field} ${String(id)} is not a node`);
      else if (g.scopeOf.get(id) !== scope && field !== 'exitNodes') rep.error('MISSION_REF', spec.id, `${field} ${id} is outside scope ${scope}`);
    };
    node(spec.entryNode, 'entryNode');
    for (const id of spec.exitNodes ?? []) node(id, 'exitNodes');
    if ((spec.exitNodes ?? []).length === 0) rep.error('MISSION_REF', spec.id, 'exitNodes is empty');
    if (spec.failNode !== undefined) node(spec.failNode, 'failNode');
    for (const id of spec.checkpointNodes ?? []) {
      node(id, 'checkpointNodes');
      const t = g.nodes.get(id)?.type;
      if (t !== undefined && t !== 'checkpoint') rep.error('MISSION_REF', spec.id, `checkpointNodes ${id} is a ${t} node`);
    }
    for (const r of spec.rooms ?? []) {
      if (!g.rooms.has(r)) rep.error('MISSION_REF', spec.id, `room ${r} does not exist`);
      else if (!usedRooms.has(r)) rep.error('MISSION_REF', spec.id, `room ${r} is not used by any node`);
    }
    for (const s of spec.scenes ?? []) {
      const prefix = /^scene\.(.+)$/.exec(s)?.[1];
      if (!prefix || ![...g.nodes.keys()].some((id) => id === prefix || id.startsWith(`${prefix}.`))) {
        rep.error('MISSION_REF', spec.id, `scene ${s} has no nodes`);
      }
    }
    if ((spec.changes ?? []).length === 0) rep.warn('MISSION_CHANGES', spec.id, 'changes nothing (relation, knowledge or action)');
  }
}

/** Rules that must hold at one visited state, whatever path led there. */
function checkState(g: StoryGraph, rep: Report, visited: Set<string>, s: StoryState, n: StoryNode, f: PathFacts, skipped: boolean): void {
  if (skipped) return;
  visited.add(n.id);
  const scope = g.scopeOf.get(n.id) as Scope;
  if (!scopesFor(s.d1, s.d2).includes(scope)) rep.error('ROUTE_LEAK', n.id, `scope ${scope} is entered with D1=${s.d1 ?? '-'} D2=${s.d2 ?? '-'}`);

  if (n.type === 'lock' && n.decision === 'D2') {
    const rank = evidenceRank(s.evidence['ev.two_clocks']);
    if (rank === 0) rep.error('D2_TWO_CLOCKS', n.id, 'D2 can be locked without ev.two_clocks');
    else if (rank === 1) rep.warn('D2_TWO_CLOCKS', n.id, 'D2 can be locked with ev.two_clocks only inferred');
  }
  const boss = n.type === 'room' ? g.rooms.get(n.roomId)?.boss : undefined;
  if (boss?.tier === 'final') {
    for (const ev of ['ev.msg_from_an', 'ev.ha_left_by_choice']) {
      if (evidenceRank(s.evidence[ev]) < 2) rep.error('FINAL_EVIDENCE', n.id, `final boss can be reached without ${ev} confirmed`);
    }
    if (s.routeId === null) rep.error('BOSS_ORDER', n.id, 'final boss before D2');
    else if (boss.gimmick !== FINAL_GIMMICK[s.routeId]) {
      rep.error('FINAL_GIMMICK', n.id, `route ${s.routeId} needs ${FINAL_GIMMICK[s.routeId]}, found ${boss.gimmick ?? 'none'}`);
    }
  }
  if (boss && (boss.tier === 'summit') !== (boss.bossId === FINAL_BOSS)) rep.error('BOSS_TIER', n.id, `tier summit belongs to ${FINAL_BOSS} only, found ${boss.bossId} ${boss.tier}`);
  if (boss?.tier === 'summit') {
    const half = s.routeId === null ? -1 : f.bosses.filter((b) => b.startsWith(`${FINAL_BOSS}:`)).length;
    const want = s.routeId === null ? [] : SUMMIT_PHASES[s.routeId].slice(half * 2, half * 2 + 2);
    if (s.routeId === null) rep.error('BOSS_ORDER', n.id, 'last boss before D2');
    else if (half < 2 && boss.phases?.join() !== want.join()) rep.error('SUMMIT_PHASES', n.id, `route ${s.routeId} room ${half + 1} needs phases ${want.join(', ')}, found ${boss.phases?.join(', ') ?? 'none'}`);
  }
  if (n.type === 'ending' && s.routeId !== null) {
    const route = s.routeId;
    const met = f.bosses.map((b) => b.split(':'));
    const order = [...BOSS_ORDER[route], FINAL_BOSS, FINAL_BOSS].join(' > ');
    if (met.map((b) => b[0]).join(' > ') !== order) {
      rep.error('BOSS_ORDER', n.id, `route ${route} needs ${order}, a path has ${met.map((b) => b[0]).join(' > ') || 'none'}`);
    }
    if (met.map((b) => b[1]).join() !== 'skirmish,skirmish,final,summit,summit') {
      rep.error('BOSS_TIER', n.id, `route ${route} needs tiers skirmish, skirmish, final, summit, summit, a path has ${met.map((b) => b[1]).join(', ') || 'none'}`);
    }
    if (n.endingId !== `end.${route.toLowerCase()}`) rep.error('ENDING_ROUTE', n.id, `ending ${n.endingId} reached on route ${route}`);
    if (f.lastAction !== 'interact') rep.error('ENDING_NO_ACTION', n.id, `last player action before the ending is ${f.lastAction ?? 'none'}, not interact`);
  }
}

export type SearchName = 'no losses' | 'with losses' | 'alone';
interface SearchOutcome {
  ended: Set<string | null>;
  stuck: string[];
  stopped: { scope: string; nodeId: string } | null;
  size: number;
  scopes: Map<string, ScopeStats>;
}
export type SearchOptions = Pick<SymbolicOptions, 'start' | 'deaths' | 'solo' | 'within' | 'limit' | 'onState' | 'onError'>;

/** The same questions as `exploreSymbolic`, answered by visiting every state. */
export function searchExact(g: StoryGraph, o: SearchOptions): SearchOutcome {
  const { solo, within } = o;
  const r = explore(g, {
    start: o.start, order: 'bfs', deaths: o.deaths, limit: o.limit ?? DEFAULT_LIMIT, exact: true, onState: o.onState, onError: o.onError,
    ...(solo && { split: (s: StoryState) => String(s.recruited.length === 0 && s.companion === null) }),
    allow: (s, n, skipped) => (!within || within(n.id)) && (!solo || (s.recruited.length === 0 && s.companion === null && (skipped || !solo.has(n.id)))),
  });
  const scopes = new Map<string, ScopeStats>();
  for (const st of r.states) {
    const scope = g.scopeOf.get(st.s.nodeId) ?? '?';
    const x = scopes.get(scope) ?? { states: 0, cells: 0 };
    x.states++; x.cells++;
    scopes.set(scope, x);
  }
  return {
    ended: new Set(r.states.filter((st) => st.terminal === 'ending').map((st) => st.s.routeId)),
    stuck: r.truncated ? [] : stuckNodes(r), size: r.states.length, scopes,
    stopped: r.truncated ? { scope: g.scopeOf.get(r.stoppedAt ?? '') ?? '?', nodeId: r.stoppedAt ?? '?' } : null,
  };
}

function checkPaths(g: StoryGraph, all: Report, { limit, exact, onStats }: ValidateOptions): void {
  // Findings are sorted at the end, so that both kinds of search print the same report.
  const rep = new Report();
  const visited = new Set<string>();
  const search = (name: SearchName, o: SearchOptions): SearchOutcome => {
    const began = Date.now();
    const input = { ...o, limit };
    let r: SearchOutcome;
    if (exact) r = searchExact(g, input);
    else { const x = exploreSymbolic(g, input); r = { ...x, size: x.bddNodes }; }
    onStats?.({ search: name, seconds: (Date.now() - began) / 1000, size: r.size, complete: r.stopped === null, scopes: r.scopes });
    if (r.stopped) {
      const share = [...r.scopes].sort((a, b) => b[1].cells - a[1].cells).slice(0, 3).map(([s, x]) => `${s} ${x.cells}`).join(', ');
      rep.error('SEARCH_LIMIT', r.stopped.scope, `search '${name}' ran out of budget at ${r.stopped.nodeId} with ${r.size} ${exact ? 'states' : 'decision nodes'} (largest scopes: ${share}), path rules are not proven; ${
        exact ? 'run without --exact' : 'look there for conditions that tie many flags together, or raise the limit'}`);
    }
    return r;
  };
  const watch: SearchOptions = {
    onState: (s, n, f, skipped) => checkState(g, rep, visited, s, n, f, skipped),
    onError: (err, nodeId) => {
      // Missing nodes are already reported once by the static pass.
      if (err.code !== 'E_NODE_MISSING') rep.error('RUNTIME', nodeId, err.message);
    },
  };

  const main = search('no losses', watch);
  if (!main.stopped) {
    for (const r of ROUTES) if (!main.ended.has(r)) rep.error('ROUTE_NO_ENDING', r, 'no playthrough reaches an ending on this route');
    reportStuck(g, rep, main.stuck, 'without losing');
  }

  const lossy = search('with losses', { ...watch, deaths: true });
  if (!lossy.stopped) {
    for (const id of reach(g, [START_NODE], allTargets)) {
      if (!visited.has(id)) rep.warn('NEVER_SHOWN', id, 'no playthrough satisfies the conditions to show this node');
    }
    reportStuck(g, rep, lossy.stuck, 'after a loss');
  }

  const alone = search('alone', { solo: new Set(g.missions.filter((m) => m.spec.optional).map((m) => m.spec.entryNode)) });
  if (!alone.stopped) for (const r of ROUTES) {
    if (main.ended.has(r) && !alone.ended.has(r)) rep.error('SOLO_BLOCKED', r, 'ending needs a recruited companion or an optional mission');
  }
  for (const line of [...rep.errors].sort()) all.errors.add(line);
  for (const line of [...rep.warnings].sort()) all.warnings.add(line);
}

function reportStuck(g: StoryGraph, rep: Report, nodes: readonly string[], when: string): void {
  if (nodes.length === 0) return;
  const at = new Map([...g.nodes.keys()].map((id, i) => [id, i]));
  const stuck = [...nodes].sort((a, b) => (at.get(a) ?? -1) - (at.get(b) ?? -1));
  rep.error('SOFTLOCK', stuck[0] as string, `${stuck.length} node(s) can trap the player ${when}: ${stuck.slice(0, 5).join(', ')}`);
}

/** Locale bundles must be registered (src/i18n registerBundle) before calling this. */
export function validateStoryContent(db: ContentDb, options: ValidateOptions = {}): ValidationReport {
  const rep = new Report();
  const g = buildGraph(db);
  for (const p of g.problems) rep.errors.add(p);
  checkLocaleKeys(db, rep);
  checkRefs(db, g, rep);
  checkWrites(g, rep);
  checkShape(g, rep);
  checkMissions(g, rep);
  if (g.nodes.has(START_NODE)) checkPaths(g, rep, options);
  return { errors: [...rep.errors], warnings: [...rep.warnings] };
}
