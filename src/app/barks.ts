/**
 * Câu nói ngắn trong trận. Chỉ ĐỌC snapshot và sự kiện của sim, không ghi gì lại, nên không đổi hash.
 * Không dùng Date hay Math.random: cùng seed, cùng input thì cùng câu ở cùng tick, kể cả khi phát lại.
 * Dữ liệu: content/catalog/barks.json.
 */
import type { ContentDb } from '../contract/content';
import type { EntityView, SimEvent, SimResult, SimSnapshot } from '../contract/sim';
import type { EntityViewX } from '../sim/snapshot';

export interface BarkSpec { fighterId: string; when: string; key: string }
export interface Bark { team: 0 | 1; fighterId: string; key: string }

/** Hai câu bất kỳ cách nhau ít nhất 6 giây. */
export const BARK_GAP = 360;
/** Câu kèm chiêu thường gặp phải chờ lâu hơn, để còn chỗ cho câu hiếm (tuyệt kỹ, sắp gục). */
const MINOR_GAP = 600;
/** Câu vào trận đợi tên sân tan đi. */
const START_AT = 150;
const LOW_HP = 0.25;

/** Mọi giá trị `when` hợp lệ, số lớn được nói trước. `move:<moveId>` có mức 2. */
const RANK: Readonly<Record<string, number>> = {
  'match.win': 9, ko: 8, ultimate: 7, 'hp.low': 6, 'sheets.full': 5, 'stamp.seal': 5, 'stamp.peel': 5, 'tape.empty': 5, 'match.start': 5,
  'tag.in': 4, assist: 4, 'sheets.read': 4, 'wipe.hit': 3, 'sheets.chain': 3, 'wipe.nothing': 1, 'sheets.miss': 1,
};
const rankOf = (when: string): number => RANK[when] ?? (when.startsWith('move:') ? 2 : 0);
export const isBarkMoment = (when: string): boolean => rankOf(when) > 0;

export const barkList = (db: ContentDb): BarkSpec[] => (db.files['content/catalog/barks.json'] as { barks: BarkSpec[] } | undefined)?.barks ?? [];

const moveOf = (e: EntityView | undefined): string => (e?.state.startsWith('move:') ? e.state.split(':')[1] as string : '');
/** Hai tờ đánh thẳng: hết đòn mà chưa trúng ai là trượt. Tờ Hóa và Sinh nổ sau nên không xét. */
const DIRECT_SHEETS = ['move.dat.toan', 'move.dat.ly'];
const FLIP = 'move.dat.skill2';
const WIPE = 'move.lang.skill1';
const STAMP = 'obj.huan_stamp';

export class BarkDirector {
  /** Mỗi lúc gọi có một hay nhiều câu, nói xoay vòng. */
  private readonly keys = new Map<string, string[]>();
  private readonly said = new Map<string, number>();
  private prev: ReadonlyMap<number, EntityViewX> = new Map();
  private saidAt = -Infinity;
  private lastKey = '';
  private started = false;
  private readonly lowSaid = new Set<string>();
  /** Đòn đang ra của từng đấu sĩ đã chạm vào gì chưa. */
  private readonly touched = new Set<number>();

  /** `quietUntil`: chưa nói gì trước tick này (đang hiện dòng nhắc phím), câu vào trận cũng lùi theo. */
  constructor(barks: readonly BarkSpec[], private readonly seed: number, private readonly quietUntil = 0) {
    for (const b of barks) { const at = `${b.fighterId}|${b.when}`; this.keys.set(at, [...(this.keys.get(at) ?? []), b.key]); }
  }

  /** Gọi đúng một lần mỗi tick, sau sim.step. */
  next(events: readonly SimEvent[], s: SimSnapshot, result: SimResult | null): Bark | null {
    const now = new Map<number, EntityViewX>(s.entities.map((e) => [e.id, e as EntityViewX]));
    const found: { team: 0 | 1; who: string; when: string }[] = [];
    const add = (team: number, who: string, when: string): void => { if (team === 0 || team === 1) found.push({ team, who, when }); };
    const versus = s.teams.length > 1;

    for (const e of events) {
      if (e.type === 'tag') add(e.team, e.to, 'tag.in');
      else if (e.type === 'assist' || e.type === 'ultimate') add(e.team, e.defId, e.type);
      else if (e.type === 'ko') add(e.team, e.defId, 'ko');
      else if (e.type === 'hit') {
        this.touched.add(e.attackerId);
        const by = now.get(e.attackerId);
        if (by && e.moveId === 'move.huan.column' && !e.blocked) add(by.team, by.defId, 'stamp.seal');
        const target = this.prev.get(e.targetId);
        if (target?.defId === STAMP && !now.has(e.targetId)) add(target.team, 'huan', 'stamp.peel');
      } else if (e.type === 'cue' && e.cueId === 'cue.sim.anchor_lost') {
        for (const m of now.values()) {
          if (m.kind !== 'fighter' || moveOf(m) !== WIPE || Math.abs((e.x ?? Infinity) - m.x - m.w / 2) > 48) continue;
          this.touched.add(m.id);
          add(m.team, m.defId, 'wipe.hit');
        }
      }
    }
    s.teams.forEach((team, i) => {
      const member = team.members[team.active];
      const e = now.get(member?.entityId ?? -1);
      if (!member || !e) return;
      const was = this.prev.get(e.id);
      const [move, before] = [moveOf(e), moveOf(was)];
      if (before && before !== move && !this.touched.has(e.id)) {
        if (DIRECT_SHEETS.includes(before)) add(i, e.defId, 'sheets.miss');
        if (before === WIPE) add(i, e.defId, 'wipe.nothing');
      }
      if (move && (move !== before || e.stateTick < (was?.stateTick ?? 0))) {
        this.touched.delete(e.id);
        add(i, e.defId, `move:${move}`);
      }
      if (was?.tape && e.tape && was.tape.left > 0 && e.tape.left === 0) add(i, e.defId, 'tape.empty');
      if (was?.sheets && e.sheets) {
        if (was.sheets.chain === 0 && e.sheets.chain > 0) add(i, e.defId, 'sheets.chain');
        if (was.sheets.chain < 3 && e.sheets.chain === 3) add(i, e.defId, 'sheets.full');
        if (move === FLIP && e.sheets.flow > was.sheets.flow) add(i, e.defId, 'sheets.read');
      }
      if (member.hp > 0 && member.hp < member.maxHp * LOW_HP && !this.lowSaid.has(`${i}${e.defId}`)) add(i, e.defId, 'hp.low');
      if (versus && !this.started && s.tick >= this.startAt) add(i, e.defId, 'match.start');
      if (versus && result?.winnerTeam === i) add(i, e.defId, 'match.win');
    });
    if (s.tick >= this.startAt) this.started = true;
    this.prev = now;
    return this.pick(found, s, now);
  }

  /** Câu tới lượt ở lúc gọi này; seed chọn câu mở đầu. */
  private turn(at: string): string | undefined {
    const list = this.keys.get(at);
    return list?.[((this.seed >>> 0) + (this.said.get(at) ?? 0)) % list.length];
  }
  private get startAt(): number { return Math.max(START_AT, this.quietUntil); }

  private pick(found: { team: 0 | 1; who: string; when: string }[], s: SimSnapshot, now: ReadonlyMap<number, EntityViewX>): Bark | null {
    const wait = s.tick - this.saidAt;
    if (wait < BARK_GAP || s.tick < this.quietUntil) return null;
    // Hai bên cùng có câu ngang mức: seed quyết ai nói.
    const first = (this.seed + s.tick) % 2;
    const best = found
      .map((f) => ({ ...f, rank: rankOf(f.when), key: this.turn(`${f.who}|${f.when}`) }))
      .filter((f) => f.key && f.key !== this.lastKey && (f.rank > 3 || wait >= MINOR_GAP) && !this.leaving(f, s, now))
      .sort((a, b) => b.rank - a.rank || Number(b.team === first) - Number(a.team === first))[0];
    if (!best?.key) return null;
    if (best.when === 'hp.low') this.lowSaid.add(`${best.team}${best.who}`);
    const at = `${best.who}|${best.when}`;
    this.said.set(at, (this.said.get(at) ?? 0) + 1);
    this.saidAt = s.tick;
    this.lastKey = best.key;
    return { team: best.team, fighterId: best.who, key: best.key };
  }
  /** Đối thủ đã dừng tay, đang lùi ra: dòng mục tiêu báo rồi, không nói đè. */
  private leaving(f: { team: 0 | 1; who: string }, s: SimSnapshot, now: ReadonlyMap<number, EntityViewX>): boolean {
    return now.get(s.teams[f.team]?.members.find((m) => m.defId === f.who)?.entityId ?? -1)?.state === 'yield';
  }
}
