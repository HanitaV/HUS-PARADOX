/**
 * Mức độ khó (bible §12): nơi DUY NHẤT áp hệ số của content/combat/difficulty.json.
 * Cách làm: suy ra một bộ Defs riêng cho mức đó, nên phần còn lại của sim không cần biết đang ở mức nào.
 * 'normal' trả lại đúng Defs gốc. Đấu tay đôi không đổi số liệu, chỉ đổi cách máy chơi (`ai`).
 */
import type { Difficulty } from '../contract/sim';
import type { ContentDb } from '../contract/content';
import type { Defs, EnemyDef, MoveDef, Press, Rules } from './types';

/** Không đòn nào của địch báo trước ngắn hơn chừng này tick. */
export const MIN_WARN = 24;

export interface DifficultyLevel {
  nameKey: string;
  descKey: string;
  /** Nhân sát thương người chơi nhận (kể cả vật phải bảo vệ). */
  taken: number;
  enemyHp: number;
  bossHp: number;
  /** Nhân thời gian báo trước của địch và trùm. */
  warn: number;
  parryWindow: number;
  /** Khoảng chậm khi né đúng lúc, và số tick báo sắp trúng đòn. 'normal' lấy từ rules.json. */
  slow?: Partial<Rules['slow']>;
  threat?: number;
  counter?: Partial<Rules['counter']>;
  /** Số địch được ra đòn cùng lúc. */
  attackTokens: number;
  zoneDensity: number;
  /** Tinh nhuệ thêm trong khu; phần ghế nghỉ còn dùng được (trống = 0 và 1). */
  zoneElites?: number;
  /** Số địch canh mỗi cửa truyện trong khu (trống = 0). */
  doorGuards?: number;
  /** Trong nhóm canh có mấy con tinh nhuệ (trống = press.elite), và số địch cùng ra đòn trong khu (trống = attackTokens). */
  doorElites?: number;
  zoneTokens?: number;
  restKeep?: number;
  /** Phòng có đấu sĩ đối thủ: nhân sát thương người chơi nhận, theo từng đối thủ; `solo` nhân thêm khi vào một mình. */
  rival?: { solo: number; taken: Record<string, number> };
  /** Lối đánh của địch thường (trống = như 'normal'). */
  press?: Press;
  /** Sim không dùng; app đọc: số bình trà mang theo, tỷ lệ trang nháp giữ lại khi thua. */
  app: { flask: number; keepCurrency: number };
  /** Ghi đè tham số từng địch; `extra: 1` bật biến thể đòn pha 2 sớm của trùm. */
  params?: Record<string, Record<string, number>>;
}
/** `guard` và `dodge` là ngưỡng cộng dồn: r < parry → đỡ đúng lúc, < guard → thủ, < dodge → né, còn lại ăn đòn. */
export interface AiLevel {
  nameKey: string; descKey: string;
  react: number; dodgeUnblockable: number; parry: number; guard: number; dodge: number;
  restChance: number; restMin: number; restVar: number; attack: number; string: number;
}
export type AiDifficulty = 'easy' | 'normal' | 'hard';
export interface DifficultyFile { levels: Record<Difficulty, DifficultyLevel>; ai: Record<AiDifficulty, AiLevel> }

export function difficultyFile(db: ContentDb): DifficultyFile {
  const f = db.files['content/combat/difficulty.json'];
  if (!f) throw new Error('sim: missing content/combat/difficulty.json');
  return f as DifficultyFile;
}
/** Đấu với máy chỉ có ba mức: 'paradox' tính là 'hard'. */
export const aiLevel = (db: ContentDb, d: Difficulty = 'normal'): AiLevel => difficultyFile(db).ai[d === 'paradox' ? 'hard' : d];

const shorten = (t: number, k: number): number => Math.max(Math.min(t, MIN_WARN), Math.round(t * k));

function retime(m: MoveDef, k: number): MoveDef {
  const startup = shorten(m.startup, k);
  const by = startup - m.startup;
  // `at` của motion/spawn tính từ đầu chiêu nên phải dời theo; `at` của hits tính từ khung active
  const move = <T extends { at: number }>(list: T[]): T[] => list.map((x) => ({ ...x, at: Math.max(0, x.at + by) }));
  return { ...m, startup, total: m.total + by, motion: move(m.motion), spawn: move(m.spawn) };
}

function tune(e: EnemyDef, L: DifficultyLevel): EnemyDef {
  const boss = e.id.startsWith('boss.');
  const hp = boss ? L.bossHp : L.enemyHp;
  const params = { ...e.params, ...L.params?.[e.id] };
  for (const [k, v] of Object.entries(params)) {
    if (k === 'hpFinal' || k === 'copyHp') params[k] = Math.round(v * hp);
    // easyWarn/p2Warn là hệ số nhân, không phải tick
    else if (/warn$/i.test(k) && v >= MIN_WARN) params[k] = shorten(v, L.warn);
  }
  return { ...e, hp: Math.round(e.hp * hp), params };
}

const cache = new WeakMap<Defs, Map<Difficulty, Defs>>();

export function withDifficulty(base: Defs, db: ContentDb, d: Difficulty = 'normal'): Defs {
  if (d === 'normal') return base;
  let by = cache.get(base);
  if (!by) cache.set(base, (by = new Map()));
  const hit = by.get(d);
  if (hit) return hit;
  const L = difficultyFile(db).levels[d];
  if (!L) throw new Error(`sim: unknown difficulty ${String(d)}`);
  const R = base.rules;
  const out: Defs = {
    ...base,
    enemies: Object.fromEntries(Object.entries(base.enemies).map(([id, e]) => [id, tune(e, L)])),
    moves: Object.fromEntries(Object.entries(base.moves).map(([id, m]) => [id, (m.kind as string) === 'enemy' ? retime(m, L.warn) : m])),
    rules: {
      ...R,
      physics: { ...R.physics, pitDamage: Math.round(R.physics.pitDamage * L.taken) },
      guard: { ...R.guard, parryWindow: L.parryWindow },
      slow: { ...R.slow, ...L.slow },
      threat: { ...R.threat, ticks: L.threat ?? R.threat.ticks },
      counter: { ...R.counter, ...L.counter },
      enemy: { ...R.enemy, attackTokens: L.attackTokens },
      story: { ...R.story, taken: L.taken },
      protect: { ...R.protect, perHit: Math.max(1, Math.round(R.protect.perHit * L.taken)) },
      zoneDensity: L.zoneDensity, zoneElites: L.zoneElites, doorGuards: L.doorGuards, doorElites: L.doorElites, zoneTokens: L.zoneTokens, restKeep: L.restKeep, press: L.press,
    },
  };
  by.set(d, out);
  return out;
}
