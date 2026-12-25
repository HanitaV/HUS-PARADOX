/**
 * Thư (USSH, chỉ ở Đối kháng): thủ để có phiếu, đổi phiếu lấy lại máu xám. data.slip = số phiếu đang giữ.
 * Tờ can chỉ hứng đòn từ phía trước, không trả đòn; đòn không đỡ được thì xuyên qua (applyHit đã chặn).
 */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent } from '../types';
import type { World } from '../world';
import { cxOf, feetOf } from '../world';
import { ready } from './shared';
import { partnerOf } from '../team';

const P = (w: World, k: string): number => w.d.fighters['thu']?.params[k] ?? 0;
const slips = (e: Ent): number => e.data['slip'] ?? 0;
const gain = (w: World, e: Ent, n: number): void => { e.data['slip'] = Math.min(P(w, 'slips'), slips(e) + n); };
/** Trả lại máu, không bao giờ quá phần xám đang có. */
function mend(e: Ent, n: number): void {
  const v = Math.min(n, e.grey, e.maxHp - e.hp);
  if (v <= 0 || e.hp <= 0) return;
  e.hp += v;
  e.grey -= v;
}

export const thuSpecials: Record<string, MoveSpecial> = {
  'thu.mend': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const n = slips(e);
    e.data['slip'] = 0;
    mend(e, n * (m.params['self'] ?? 0));
    const mate = partnerOf(w, e.team);
    if (mate) mend(mate, n * (m.params['mate'] ?? 0));
    w.cue('cue.sim.pickup', cxOf(e), feetOf(e));
  },
  'thu.ultimate': (w, e, r, m) => { if (r.t === m.startup) { r.scale *= 1 + slips(e) * P(w, 'ultMul'); w.shake(4); } },
  'thu.wrap': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const a = w.active(e.team);
    if (a && a !== e && a.hp > 0) w.setStatus(a, 'wrapped', m.params['ticks'] ?? 180);
  },
};

export const thuHooks: FighterHooks = {
  onBlock(w, e) {
    if (w.s.tick - (e.data['slipT'] ?? -999) < P(w, 'slipGap')) return;
    e.data['slipT'] = w.s.tick;
    gain(w, e, 1);
  },
  onParry: (w, e) => gain(w, e, 2),
  counters(w, e, p) {
    if (e.move?.id !== 'move.thu.skill1' || p.dir === e.facing) return undefined;
    gain(w, e, 1);
    return 'move.thu.receive';
  },
  onHit(w, e, p, dealt) { if (dealt > 0 && p.moveId === 'move.thu.attack3') gain(w, e, 1); },
  blocked: (_w, e, slot) => slot === 'skill2' && slips(e) === 0,
  extra: (w, e) => ({ slips: { n: slips(e), max: P(w, 'slips') } }),
  ai(w, me, foe, dist) {
    const m = w.d.moves['move.thu.skill2'];
    const safe = foe.stun > 14 || dist > 90;
    if (ready(me, 'skill2') && !me.move && slips(me) >= 1 && safe && me.grey >= Math.min(2, slips(me)) * (m?.params['self'] ?? 32) * 0.8) return Btn.Skill2;
    if (ready(me, 'skill1') && !me.move && foe.move && foe.move.t < 5 && w.move(foe)?.hits.length && !w.move(foe)?.hits.some((h) => h.unblockable) && dist < 60) return Btn.Skill1;
    return 0;
  },
  aiRush: (_w, me) => (me.move?.id === 'move.thu.receive' ? Btn.Attack : 0), // hứng được thì trả đòn ngay lúc đối thủ còn thu tay
  aiShot: (_w, me) => (ready(me, 'skill1') ? Btn.Skill1 : 0),
  aiRead(w, me) {
    const f = w.nearestFoe(me);
    return ready(me, 'skill1') && !me.move && f?.move && !w.move(f)?.hits.some((h) => h.unblockable) ? Btn.Skill1 : 0;
  },
};
