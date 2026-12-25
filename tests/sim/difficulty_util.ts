import { createSim, makeStoryBot } from '../../src/sim';
import { Btn, type Difficulty, type SimSnapshot } from '../../src/contract/sim';
import type { ContentDb } from '../../src/contract/content';

export const LEVELS: readonly Difficulty[] = ['easy', 'normal', 'hard', 'paradox'];
type Pilot = (v: SimSnapshot) => number;
const LAG = 16;
/** Chuyện của địch thấy muộn LAG tick; thân mình thì biết ngay (trễ cả thân mình thì bot tự giằng co, đứng im tới chết mà không đánh cú nào). */
function late(old: SimSnapshot, now: SimSnapshot): SimSnapshot {
  const mine = (v: SimSnapshot) => v.entities.filter((e) => e.team === 0);
  return { ...now, entities: [...mine(now), ...old.entities.filter((e) => e.team !== 0)], telegraphs: old.telegraphs };
}
/** Bot giỏi: thấy ngay, biết đỡ. Bot chậm: thấy muộn, không biết đỡ. */
export const pilots: Record<"good" | "slow", (prefer?: string) => Pilot> = {
  good: (prefer) => makeStoryBot({ prefer }),
  slow: (prefer) => { const b = makeStoryBot({ prefer, calc: 720, slip: 0.15 }); const q: SimSnapshot[] = []; return (v) => { q.push(v); return b(late(q.length > LAG ? q.shift()! : q[0]!, v)) & ~Btn.Guard; }; },
};
export function trial(db: ContentDb, roomId: string, difficulty: Difficulty, who: 'good' | 'slow', seeds: number, members = ['an', 'quang'], minutes = 5): { win: number; seconds: number } {
  let win = 0;
  let ticks = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    const s = createSim({ mode: 'story', seed, roomId, teams: [{ control: 'p1', members }], difficulty }, db);
    const bot = pilots[who]();
    while (!s.result() && s.tick < minutes * 3600) { s.step([bot(s.snapshot())]); s.drainEvents(); }
    if (s.result() && s.result()!.outcome !== 'lose') win++;
    ticks += s.tick;
  }
  return { win: win / seeds, seconds: Math.round(ticks / seeds / 60) };
}

/** Người chơi tầm trung cho đấu tay đôi: áp sát, đánh theo nhịp, thủ khi thấy đòn (muộn 12 tick), hai nhịp lại nghỉ. */
export function duelist(): Pilot {
  const q: SimSnapshot[] = [];
  return (v) => {
    q.push(v);
    const old = q.length > 12 ? q.shift()! : q[0]!;
    const who = (s: SimSnapshot, t: number) => { const T = s.teams[t]!; return s.entities.find((e) => e.id === T.members[T.active]!.entityId)!; };
    const me = who(v, 0);
    const foe = who(old, 1);
    const dx = foe.x + foe.w / 2 - me.x - me.w / 2;
    const toward = dx < 0 ? Btn.Left : Btn.Right;
    const T = v.teams[0]!;
    const [a, b] = [T.members[T.active]!, T.members[1 - T.active]!];
    if (me.state === 'hitstun') return 0;
    if (a.hp < b.hp - 250 && v.tick % 30 === 0) return Btn.Tag;
    if (Math.abs(dx) < 60 && /^move:.*:startup$/.test(foe.state) && v.tick % 90 < 45) return Btn.Guard | toward;
    if (Math.abs(dx) < 70 && T.energy >= 100 && v.tick % 20 === 0) return Btn.Ultimate;
    if (Math.abs(dx) < 90 && v.tick % 150 === 0) return Btn.Skill1;
    if (Math.abs(dx) < 90 && v.tick % 240 === 60) return Btn.Assist;
    if (Math.abs(dx) > 30) return toward | (foe.y < me.y - 34 && v.tick % 40 < 14 ? Btn.Jump : 0);
    return (dx * me.facing < 0 ? toward : 0) | (v.tick % 100 < 85 && v.tick % 8 < 2 ? Btn.Attack : 0);
  };
}
export function duelTrial(db: ContentDb, difficulty: Difficulty, seeds: number): { win: number; lost: number; seconds: number } {
  let win = 0, lost = 0, ticks = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    const s = createSim({ mode: 'duel', seed, roomId: 'arena.t1_san_thuong', teams: [{ control: 'p1', members: ['an', 'quang'] }, { control: 'ai', members: ['linh', 'son'] }], difficulty }, db);
    const p = duelist();
    while (!s.result() && s.tick < 12000) { s.step([p(s.snapshot())]); s.drainEvents(); }
    if (s.result()?.outcome === 'win') win++;
    lost += 1 - (s.result()?.teamHpRatio[0] ?? 0) / 2;
    ticks += s.tick;
  }
  return { win: win / seeds, lost: lost / seeds, seconds: Math.round(ticks / seeds / 60) };
}
