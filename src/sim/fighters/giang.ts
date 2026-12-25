/**
 * Giang (HUST, chỉ ở Đối kháng): áp sát rồi kẹp. Kẹp chặt không đỡ được nhưng báo trước 24 tick và trượt qua người đang choáng (HitDef.fresh),
 * và không ngắt ra được từ đòn vừa trúng, nên không có chuỗi "đánh rồi kẹp". data.torque = nấc lực, lên khi đòn thường bị đỡ.
 */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent } from '../types';
import { cxOf, type World } from '../world';
import { ready } from './shared';

const P = (w: World, k: string): number => w.d.fighters['giang']?.params[k] ?? 0;
const torque = (e: Ent): number => e.data['torque'] ?? 0;

export const giangSpecials: Record<string, MoveSpecial> = {
  'giang.grab': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    r.scale *= 1 + torque(e) * P(w, 'torqueMul');
    e.data['torque'] = 0;
  },
};

export const giangHooks: FighterHooks = {
  onBlocked(w, e, p) {
    const k = w.d.moves[p.moveId]?.kind;
    if (k === 'normal' || k === 'air') e.data['torque'] = Math.min(P(w, 'torque'), torque(e) + 1);
  },
  /** Đòn vừa trúng thì không ngắt sang kẹp được: người bị đánh phải còn thời gian thoát. Bị đỡ hoặc đánh hụt thì vẫn ra được. */
  blocked: (_w, e, slot) => slot === 'skill1' && e.move?.contact === 2,
  extra: (w, e) => ({ torque: { n: torque(e), max: P(w, 'torque') } }),
  ai(w, me, foe, dist, dy) {
    const facing = (cxOf(foe) - cxOf(me)) * me.facing > 0;
    if (!facing || Math.abs(dy) > 26) return 0;
    if (ready(me, 'skill1') && me.ground && !me.move && foe.ground && foe.stun === 0 && dist < 36) return Btn.Skill1;
    return ready(me, 'skill2') && me.ground && dist > 40 && dist < 96 ? Btn.Skill2 : 0;
  },
  aiRush: (w, me, foe, dist) => (me.move?.contact === 1 && ready(me, 'skill1') && foe.state === 'guard' && dist < 34 && me.move.id !== 'move.giang.skill1' && w.move(me)?.kind === 'normal' ? Btn.Skill1 : 0),
  aiRate: () => 0.12,
};
