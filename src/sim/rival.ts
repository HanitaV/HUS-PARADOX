/**
 * Phòng truyện có một ĐẤU SĨ làm đối thủ (RoomSpec.rival): đội 1, một người, máy cầm bằng đúng ai.ts.
 * Hai việc: (1) suy ra Defs riêng, trong đó mọi đòn gây hại của người ấy báo trước ≥ MIN_WARN và có tín hiệu, như địch truyện;
 * (2) kết trận bằng cách lùi lại, không ngã: hết máu, hoặc hết "cớ" (hook `spent` đạt `concede`: băng hết, tem bị bóc đủ).
 */
import type { ContentDb, RivalSpec, RoomSpec } from '../contract/content';
import type { Difficulty } from '../contract/sim';
import type { Defs, Ent, FighterDef, MoveDef } from './types';
import { difficultyFile, MIN_WARN } from './difficulty';
import { hooksOf } from './fighters';
import type { ObjectiveProgress } from './ext/registry';
import { cxOf, type World } from './world';

/** Đà báo trước (tick, trước khi nhân mức khó) và khoảng hở sau đòn. */
const WIND = 28;
const OPEN = 26;
/** Đang lấy đà thì chịu được mấy đòn mà không khựng: đủ để đánh loạn không khóa được đối thủ, vẫn ngắt được bằng cả chuỗi. */
const BRACE = 3;
/** Từ lúc chịu thua tới lúc phòng xong; quãng đầu trận chưa ra đòn. */
const LEAVE = 80;
const CALM = 60;

function slow(m: MoveDef, warn: number): MoveDef {
  const startup = Math.max(MIN_WARN, Math.round(Math.max(WIND, m.startup + 12) * warn));
  const by = startup - m.startup;
  const recovery = Math.max(OPEN, m.recovery);
  const at = <T extends { at: number }>(l: T[]): T[] => l.map((x) => ({ ...x, at: x.at + by }));
  const span = (r: [number, number] | undefined): [number, number] | undefined => r && [r[0] > 0 ? r[0] + by : 0, r[1] + by];
  return {
    ...m, startup, recovery, total: startup + m.active + recovery, motion: at(m.motion), spawn: at(m.spawn), inv: span(m.inv), armor: [2, startup + m.active, BRACE],
    signal: m.hits.some((h) => h.unblockable) ? 'sig.unblockable' : m.kind === 'ultimate' ? 'sig.strike' : 'sig.parryable',
  };
}

const cache = new WeakMap<Defs, Map<string, Defs>>();
/** `d` là Defs đã theo mức khó. Phòng không có rival thì trả đúng `d`. */
export function withRival(d: Defs, db: ContentDb, spec: RoomSpec | undefined, level: Difficulty = 'normal'): Defs {
  const R = spec?.rival;
  if (!R) return d;
  const key = `${R.fighterId}|${R.hp}|${level}`;
  let by = cache.get(d);
  if (!by) cache.set(d, (by = new Map()));
  const hit = by.get(key);
  if (hit) return hit;
  const L = difficultyFile(db).levels[level];
  const f = d.fighters[R.fighterId] as FighterDef;
  const mine = `move.${R.fighterId}.`;
  const S = d.rules.story;
  const out: Defs = {
    ...d,
    rules: { ...d.rules, story: { ...S, taken: (S.taken ?? 1) * (L.rival?.taken[f.id] ?? 1), soloTaken: S.soloTaken * (L.rival?.solo ?? 1) } },
    fighters: { ...d.fighters, [f.id]: { ...f, hp: Math.round(R.hp * L.bossHp) } },
    moves: Object.fromEntries(Object.entries(d.moves).map(([id, m]) => [id, id.startsWith(mine) && m.hits.length ? slow(m, L.warn) : m])),
  };
  by.set(key, out);
  return out;
}

export const isRival = (w: World, e: Ent): boolean => w.mode === 'story' && e.kind === 'fighter' && e.team === 1;
export const rivalCalm = (w: World): boolean => w.mode === 'story' && w.s.tick < CALM;
/** Đang giữ vật thì đối thủ nhắm vật ấy, trừ khi vừa bị đánh và người chơi còn ở gần. */
export function rivalWard(w: World, me: Ent): Ent | undefined {
  const guard = isRival(w, me) ? (w.s.room.obj['guard'] as number[] | undefined) : undefined;
  if (!guard) return undefined;
  const p = w.nearestFoe(me);
  if ((me.cds['aggro'] ?? 0) > 0 && p && Math.abs(cxOf(p) - cxOf(me)) < 90) return undefined;
  return guard.map((id) => w.ent(id)).find((g) => g && g.hp > 0);
}

/** Chịu thua: đứng lại, đồ của mình trên sân tắt hết, rồi lùi ra. Không ngã, không văng. */
export function yieldRival(w: World, e: Ent, how: 'hp' | 'spent' = 'hp'): void {
  const R = w.s.room.rival;
  if (!R || R.out) return;
  R.out = w.s.tick;
  R.how = how;
  e.hp = e.grey = 0;
  e.move = null;
  e.stun = e.blockstun = 0;
  e.status = {};
  e.vx = 0;
  e.state = 'yield';
  e.st = 0;
  w.team(1).control = 'none';
  for (const o of w.s.ents) if (o.team === 1 && o !== e && !o.dead) { o.dead = true; w.cue('cue.sim.anchor_lost', cxOf(o), o.y); }
  w.s.hazards = w.s.hazards.filter((h) => h.team !== 1);
  w.hitstop(8);
  w.cue('cue.sim.anchor_lost', cxOf(e), e.y);
}

/** Mỗi tick ở pha phán kết quả. true = đối thủ đã lùi xong. */
export function stepRival(w: World): boolean {
  const R = w.s.room.rival;
  const e = R && w.ent(R.ent);
  if (!R || !e) return false;
  const need = w.spec.rival?.concede ?? 0;
  if (!R.out && need && (hooksOf(e).spent?.(w, e) ?? 0) >= need) yieldRival(w, e, 'spent');
  if (!R.out) return false;
  const p = w.player();
  if (w.s.hitstop === 0 && w.s.tick - R.out > 24) e.vx = p && cxOf(p) > cxOf(e) ? -0.7 : 0.7;
  return w.s.tick - R.out >= LEAVE;
}

/**
 * Outcome của phòng có đối thủ nói CÁCH thắng, nếu phòng có khai nó ở `outcomes`; không khai thì vẫn là 'win':
 * 'danh_lui' đối thủ lùi vì hết máu, 'concede' hết cớ, 'che_du' (objective protect) giữ vật đủ giờ.
 */
export function rivalOutcome(w: World, by: 'rival' | 'objective'): string {
  const id = by === 'objective' ? 'che_du' : w.s.room.rival?.how === 'spent' ? 'concede' : 'danh_lui';
  return w.spec.outcomes?.includes(id) ? id : 'win';
}

/** Dòng mục tiêu: phần kết không cần sát thương, nếu có. */
export function rivalView(w: World, r: RivalSpec): ObjectiveProgress {
  const e = w.ent(w.s.room.rival?.ent ?? 0);
  if (!e) return { progress: 0, goal: 1 };
  const labelKey = `obj.sim.rival.${r.fighterId}`;
  if (!r.concede) return { progress: e.maxHp - Math.ceil(e.hp), goal: e.maxHp, labelKey };
  const have = w.s.room.rival?.out ? r.concede : Math.min(r.concede, hooksOf(e).spent?.(w, e) ?? 0);
  return { progress: have, goal: r.concede, labelKey, params: { have, need: r.concede, left: r.concede - have } };
}
