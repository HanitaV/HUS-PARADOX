/** Mục tiêu lõi: none, defeat, survive, carry, reach, boss. Loại khác đăng ký ở ext/objectives.ts. */
import type { RoomSpec } from '../contract/content';
import type { World } from './world';
import { overlap } from './world';
import { bosses, gimmicks, registerObjective, type BossRoom, type ObjectiveProgress } from './ext/registry';
import { spawnWave, wavesCleared } from './room';
import { rivalView } from './rival';

const atExit = (w: World): boolean => {
  const e = w.ent(w.s.room.exit);
  const p = w.player();
  return !!e && !!p && p.hp > 0 && overlap(e, p);
};

/** Đếm địch: tổng đã/đang có trong các đợt, dùng lại được cho objective ngoài. */
export function defeatProgress(w: World): ObjectiveProgress {
  if (w.spec.rival) return rivalView(w, w.spec.rival);
  const total = w.s.room.waves.length;
  const done = w.s.room.waves.filter((v) => v.state === 2).length;
  return { progress: done, goal: Math.max(1, total), params: { remaining: w.enemiesAlive().length, wave: Math.min(done + 1, total), waves: total } };
}
export const defeatTick = (w: World): string | null => (!w.spec.rival && wavesCleared(w) && w.s.tick > 30 ? 'win' : null);
/** noKillWin + defeat: chưa đánh ai thì địch đứng đủ lâu tự bỏ đi (không tính KO), nên phòng vẫn xong mà không cần sát thương. */
function leaveUnhurt(w: World): void {
  if (!w.spec.noKillWin || w.s.dealt || w.s.hitstop > 0) return;
  for (const e of w.enemiesAlive()) {
    e.data['stay'] = (e.data['stay'] ?? 0) + 1;
    if (e.data['stay'] >= LEAVE_TICKS && !e.move) { e.hp = 0; e.dead = true; w.cue('cue.sim.anchor_lost', e.x + e.w / 2, e.y + e.h); }
  }
}
const LEAVE_TICKS = 900;

registerObjective('none', {
  tick(w) {
    if (w.s.room.exit) return atExit(w) ? 'win' : null;
    // Không tương tác nào có outcome: xong khi đã dùng hết
    return !(w.spec.interacts ?? []).some((i) => i.outcome) && w.s.room.interacts.every((i) => i.done) ? 'win' : null;
  },
  view: (w) => ({ progress: w.s.room.interacts.filter((i) => i.done).length, goal: Math.max(1, w.s.room.interacts.length) }),
});
registerObjective('defeat', { tick(w) { leaveUnhurt(w); return defeatTick(w); }, view: defeatProgress });
registerObjective('survive', {
  tick(w, spec) {
    if (w.s.tick >= spec.seconds * 60) return 'win';
    const V = w.s.room.waves;
    if (V.length && wavesCleared(w) && w.s.tick % 90 === 0) { w.s.room.waveLoops++; spawnWave(w, V.length - 1); }
    return null;
  },
  view: (w, spec) => ({ progress: Math.min(spec.seconds, Math.floor(w.s.tick / 60)), goal: spec.seconds, params: { seconds: Math.max(0, spec.seconds - Math.floor(w.s.tick / 60)) } }),
});
registerObjective('carry', {
  tick(w) {
    const sockets = (w.spec.interacts ?? []).map((s, i) => ({ s, d: w.s.room.interacts[i]?.done })).filter((x) => x.s.requiresCarry);
    // Ổ cắm có outcome tự kết thúc phòng; còn lại xong khi đã cắm
    return sockets.some((x) => x.d && !x.s.outcome) ? 'win' : null;
  },
  view: (w) => ({ progress: w.s.room.carry?.state === 'ground' ? 0 : w.s.room.carry?.state === 'carried' ? 1 : 2, goal: 2, labelKey: w.spec.carry?.labelKey }),
});
registerObjective('reach', {
  tick(w) {
    const shut = !!w.d.rules.press?.guardExit && !w.spec.noKillWin && w.enemiesAlive().length > 0;
    const e = w.ent(w.s.room.exit);
    if (e && w.d.rules.press) w.setState(e, shut ? 'door:locked' : 'door:open');
    return !shut && atExit(w) ? 'win' : null;
  },
  view(w) {
    const e = w.ent(w.s.room.exit);
    const p = w.player();
    const R = w.s.room;
    if (!e || !p) return { progress: 0, goal: 100 };
    const v = w.spec.template === 'vertical' ? (R.floor - p.y - p.h) / Math.max(1, R.floor - e.y - e.h) : p.x / Math.max(1, e.x);
    return { progress: Math.max(0, Math.min(100, Math.round(v * 100))), goal: 100 };
  },
});

/** Kết quả trùm mặc định + cổng gimmick. */
export function bossOutcome(w: World, B: BossRoom): string | null {
  const b = w.ent(w.s.room.boss);
  if (!b) return 'win';
  const impl = bosses.get(B.bossId);
  const retreat = w.d.enemies[b.defId]?.params['retreatAt'] ?? 0.5;
  let out = impl?.outcome ? impl.outcome(w, b, B) : b.hp <= 0 || (B.tier === 'skirmish' && b.hp <= b.maxHp * retreat) ? 'win' : null;
  const g = B.gimmick ? gimmicks.get(B.gimmick) : undefined;
  if (out && g?.gate) out = g.gate(w, b, w.s.room.gimmick, out);
  return out;
}
registerObjective('boss', {
  tick(w) {
    const B: RoomSpec['boss'] = w.spec.boss;
    return B ? bossOutcome(w, B) : defeatTick(w);
  },
  view(w) {
    const b = w.ent(w.s.room.boss);
    const G = w.spec.boss?.gimmick;
    const v = b && G ? gimmicks.get(G)?.view?.(w, b, w.s.room.gimmick) : null;
    if (v) return v;
    return b ? { progress: b.maxHp - b.hp, goal: b.maxHp, labelKey: w.spec.boss?.protect?.labelKey } : defeatProgress(w);
  },
});
