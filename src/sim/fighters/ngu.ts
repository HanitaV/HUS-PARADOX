/** Ngữ (ULIS, chỉ ở Đối kháng): kẹp thẻ vào người ta rồi đổi chỗ với họ. Đổi chỗ không gây choáng và không bao giờ đặt ai vào khối đặc. */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent, HitDef } from '../types';
import { cxOf, cyOf, feetOf, overlap, type World } from '../world';
import { clamp } from '../math';
import { plant, ready } from './shared';

const CLAUSE = 'obj.ngu_clause';
const SWAP = 'move.ngu.swap';
const P = (w: World, k: string): number => w.d.fighters['ngu']?.params[k] ?? 0;
const carrier = (w: World, e: Ent): Ent | undefined => w.foes(e.team).find((f) => f.status['carded'] && f.layer === e.layer);
const canSwap = (w: World, e: Ent): boolean => {
  const f = carrier(w, e);
  return !!f && Math.abs(cxOf(f) - cxOf(e)) <= (w.d.moves[SWAP]?.params['range'] ?? 260);
};

/** Hai người đổi chỗ đứng. Chỗ mới vướng khối đặc thì thôi, trả false. */
export function trade(w: World, a: Ent, b: Ent): boolean {
  const spot = (e: Ent, at: Ent): { x: number; y: number; w: number; h: number } => ({ x: clamp(cxOf(at) - e.w / 2, 0, w.s.room.w - e.w), y: feetOf(at) - e.h, w: e.w, h: e.h });
  const [na, nb] = [spot(a, b), spot(b, a)];
  const stuck = (r: { x: number; y: number; w: number; h: number }): boolean => w.s.room.solids.some((s) => overlap(s, { x: r.x + 0.5, y: r.y, w: r.w - 1, h: r.h - 0.5 }));
  if (stuck(na) || stuck(nb)) return false;
  const [ga, gb] = [a.ground, b.ground];
  a.x = na.x; a.y = na.y; a.ground = gb;
  b.x = nb.x; b.y = nb.y; b.ground = ga;
  a.vx = a.vy = b.vx = b.vy = 0;
  if (!a.move) a.facing = cxOf(b) < cxOf(a) ? -1 : 1;
  w.cue('cue.sim.dash', cxOf(a), cyOf(a));
  w.cue('cue.sim.dash', cxOf(b), cyOf(b));
  return true;
}

export const nguSpecials: Record<string, MoveSpecial> = {
  'ngu.swap': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const f = carrier(w, e);
    if (!f || !canSwap(w, e) || !trade(w, e, f)) { w.cue('cue.sim.denied', cxOf(e), cyOf(e)); return; }
    e.facing = cxOf(f) < cxOf(e) ? -1 : 1;
    delete f.status['carded'];
    e.data['swapT'] = w.s.tick + P(w, 'swapWin');
  },
  'ngu.clause': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    plant(w, e, CLAUSE, 'move.ngu.clause', cxOf(e), w.groundBelow(cxOf(e), feetOf(e) - 6) ?? feetOf(e), r.depth);
  },
  'ngu.clause_life': (w, z, r, m) => {
    if (r.t === m.startup) w.hitArea(z, z.team, w.obj(z)?.hit as HitDef, { owner: w.ent(z.owner) ?? null, moveId: 'move.ngu.skill2', depth: z.depth });
    if (r.t >= m.total - 1) z.dead = true;
  },
};

export const nguHooks: FighterHooks = {
  tick(w, e) {
    e.data['free'] = e.on && canSwap(w, e) ? 1 : 0; // ô Chiêu 1 sáng lên khi đổi chỗ được
    if (e.move && e.move.t === 0 && e.data['swapT'] >= w.s.tick && w.move(e)?.hits.length) { e.move.scale *= P(w, 'swapMul'); e.data['swapT'] = 0; }
  },
  resolve: (w, e, slot) => (slot === 'skill1' && canSwap(w, e) ? SWAP : undefined),
  freeCast: (w, e, slot) => slot === 'skill1' && canSwap(w, e),
  onHurt(w, e) { for (const f of w.foes(e.team)) delete f.status['carded']; },
  onHit(w, e, p) {
    if (p.target.hp <= 0) return;
    if (p.moveId === 'move.ngu.ultimate' && p.hit === w.d.moves[p.moveId]?.hits[2]) trade(w, e, p.target);
    if (p.moveId !== 'move.ngu.assist') return;
    const a = w.active(e.team);
    if (a && a !== e && a.hp > 0 && !a.move && a.stun === 0 && a.blockstun === 0 && a.state !== 'dodge') trade(w, a, p.target);
  },
  ai(w, me, foe, dist, dy) {
    const zone = w.objects(me.team, CLAUSE)[0];
    if (canSwap(w, me)) {
      // Đổi khi bẫy đang chờ dưới chân, khi bị dồn góc, hoặc khi đối thủ đang vung đòn
      const left = zone?.move ? (w.d.moves['move.ngu.clause']?.startup ?? 0) - zone.move.t : -1;
      const cornered = cxOf(me) < 50 || cxOf(me) > w.s.room.w - 50;
      if ((zone && overlap(zone, me) && left > 6 && left < 26) || cornered || (foe.move && dist > 20 && dist < 80)) return Btn.Skill1;
      return ready(me, 'skill2') && me.ground && !zone ? Btn.Skill2 : 0;
    }
    const facing = (cxOf(foe) - cxOf(me)) * me.facing > 0;
    if (ready(me, 'skill2') && me.ground && dist < 34 && Math.abs(dy) < 20 && !zone) return Btn.Skill2;
    return ready(me, 'skill1') && facing && dist > 20 && dist < 150 && Math.abs(dy) < 14 && foe.state !== 'guard' ? Btn.Skill1 : 0;
  },
};
