import { Btn, type SimSnapshot } from '../../src/contract/sim';
import type { EntityViewX } from '../../src/sim/snapshot';

const FIT = [[0, 58], [0, 88], [12, 78], [0, 52]] as const;
/**
 * Người chơi giỏi cầm Đạt, chỉ đọc snapshot, thấy chiêu của địch muộn `lag` tick: lật trang xuyên đòn, rút tờ khi địch hở, nối trọn mạch.
 * Người kia trong đội thì đánh thường. Dùng để đo trần kỹ năng, không phải ngưỡng thiết kế.
 */
export function datExpert(lag = 12, useFlip = true): (v: SimSnapshot) => number {
  const q: SimSnapshot[] = [];
  let prev = 0;
  let flipAt = -999;
  let drawAt = -999;
  let page = -1;
  const think = (v: SimSnapshot): number => {
    q.push(v);
    const old = q.length > lag ? q.shift()! : q[0]!;
    const who = (s: SimSnapshot, t: number): EntityViewX => { const T = s.teams[t]!; return s.entities.find((e) => e.id === T.members[T.active]!.entityId)! as EntityViewX; };
    const me = who(v, 0);
    const foe = who(v, 1);
    const seen = who(old, 1);
    const T = v.teams[0]!;
    const dx = foe.x + foe.w / 2 - me.x - me.w / 2;
    const dist = Math.abs(dx);
    const dy = Math.abs(foe.y + foe.h - me.y - me.h);
    const toward = dx < 0 ? Btn.Left : Btn.Right;
    let m = 0;
    const tap = (b: number): number => (prev & b ? 0 : b);
    const [a, b] = [T.members[T.active]!, T.members[1 - T.active]!];
    if (me.state === 'hitstun') return a.hp < 300 && !b.ko && T.energy >= 50 ? tap(Btn.Tag) : 0;
    if (me.state !== 'move' && T.tagCd === 0 && !b.ko && dist > 60 && (a.hp / a.maxHp < b.hp / b.maxHp - 0.25)) return tap(Btn.Tag);
    const hurt = foe.state === 'hitstun' || foe.state === 'guardbreak';
    const threat = /:startup$/.test(seen.state) && dist < 78 && dy < 50;
    const free = !me.state.startsWith('move:');
    if (hurt && dist < 80 && T.energy >= 75 && (me.sheets ? (me.meter ?? 0) >= 0.6 : true)) return tap(Btn.Ultimate) | toward;
    if (hurt && dist < 90 && T.assistCd === 0 && !b.ko) m |= tap(Btn.Assist);
    if (me.sheets) {
      const s = me.sheets;
      if (page >= 0 && s.next !== page && v.tick - flipAt > 8) drawAt = v.tick;
      page = s.next;
      const fit = (k: number, d: number): boolean => { const f = FIT[k % 4]!; return d >= f[0] && d <= f[1] && dy < 34; };
      if (s.flow > 0 && fit(s.next, dist)) return m | tap(Btn.Skill1) | toward;
      const flip = useFlip && v.tick - flipAt > 146;
      if (threat && !hurt && free) {
        if (flip) { flipAt = v.tick; drawAt -= 120; return tap(Btn.Skill2); }
        return Btn.Guard | toward;
      }
      const can = v.tick - drawAt > 235;
      const open = hurt || seen.state.endsWith(':recovery');
      if (can && open && fit(s.next, dist)) return m | tap(Btn.Skill1) | toward;
      if (can && open && flip && free && fit(s.next + 1, dist + 14)) { flipAt = v.tick; drawAt -= 120; return tap(Btn.Skill2); }
      if (flip && free && !can && dist > 48 && v.tick - drawAt < 150) { flipAt = v.tick; drawAt -= 120; return tap(Btn.Skill2); }
      if (can && s.next >= 2 && dist > 24 && dist < 74) return m | tap(Btn.Skill1) | toward;
    } else if (threat && !hurt && free) return Btn.Guard | toward;
    if (dist > 30) return m | toward | (foe.y < me.y - 34 && v.tick % 40 < 14 ? Btn.Jump : 0);
    return m | (dx * me.facing < 0 ? toward : 0) | (seen.state === 'guard' ? 0 : tap(Btn.Attack));
  };
  return (v) => (prev = think(v));
}
