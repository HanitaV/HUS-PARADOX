/**
 * Huân: làm tròn. Mỗi đòn thường trúng ghi một phần lẻ (tối đa params.odd), Chiêu 2 thu cả một lần; hụt hay bị đỡ là mất.
 * Tem dán xuống sàn thành một cột: đứng yên trong cột đủ lâu thì bị khóa chiêu ('sealed'). Tem chỉ bong khi bị đánh bằng HAI đòn khác nhau.
 */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent, HitDef } from '../types';
import { cxOf, cyOf, feetOf, overlap, type Pending, type World } from '../world';
import { aheadOf, plant, ready } from './shared';

const STAMP = 'obj.huan_stamp';
const P = (w: World, k: string): number => w.d.fighters['huan']?.params[k] ?? 0;
const oddOf = (e: Ent): number => e.data['odd'] ?? 0;

/** Một cú đánh vào tem: lặp lại đúng đòn vừa đánh thì xếp gọn vào cột, không bong. Trả false nếu vật không phải tem. */
export function peel(w: World, p: Pending): boolean {
  const z = p.target;
  if (z.defId !== STAMP) return false;
  if (z.data['by'] === p.moveId) { w.cue('cue.sim.block', cxOf(z), cyOf(z)); return true; }
  z.data['by'] = p.moveId;
  z.hp = Math.max(0, z.hp - 1);
  w.events.push({ type: 'hit', tick: w.s.tick, attackerId: p.owner?.id ?? 0, targetId: z.id, moveId: p.moveId, damage: 1, x: cxOf(z), y: cyOf(z), blocked: false });
  w.cue(z.hp > 0 ? 'cue.sim.hit_object' : 'cue.sim.gt_tear', cxOf(z), cyOf(z));
  if (z.hp > 0) return true;
  z.dead = true;
  const o = w.ent(z.owner);
  if (o) { o.data['odd'] = 0; o.data['peeled'] = (o.data['peeled'] ?? 0) + 1; }
  return true;
}

function stamp(w: World, e: Ent, x: number, y: number, depth: number): void {
  const z = plant(w, e, STAMP, 'move.huan.column', x, y, depth, { meter: 0 });
  w.cue('cue.sim.lock', cxOf(z), y);
}

export const huanSpecials: Record<string, MoveSpecial> = {
  'huan.stamp': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const at = aheadOf(w, e, m.params['dist'] ?? 50);
    stamp(w, e, at.x, at.y, r.depth);
  },
  'huan.column': (w, z, r, m) => {
    if (r.t >= m.total - 1) { z.dead = true; return; }
    if (r.t < m.startup) return;
    const need = m.params['dwell'] ?? 30;
    const t = w.foes(z.team).find((f) => f.layer === z.layer && f.inv === 0 && f.state !== 'dodge' && overlap(z, f));
    z.data['dwell'] = Math.max(0, (z.data['dwell'] ?? 0) + (t ? 1 : -2));
    z.data['meter'] = Math.min(1, z.data['dwell'] / need);
    if (!t || z.data['dwell'] < need) return;
    z.dead = true;
    w.pending.push({ src: null, owner: w.ent(z.owner) ?? null, team: z.team, target: t, hit: w.obj(z)?.hit as HitDef, moveId: 'move.huan.column', scale: 1, dir: cxOf(t) < cxOf(z) ? -1 : 1, cx: cxOf(z), cy: cyOf(z), depth: z.depth, echo: false, melee: false, tags: [] });
  },
  'huan.collect': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    r.scale *= 1 + oddOf(e) * P(w, 'oddMul');
    e.data['odd'] = 0;
  },
  'huan.ultimate': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    r.scale *= 1 + oddOf(e) * P(w, 'oddMul') * 0.5;
    e.data['odd'] = 0;
    w.shake(5);
  },
  'huan.assist': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const f = w.nearestFoe(e);
    const x = f ? cxOf(f) : aheadOf(w, e, 60).x;
    stamp(w, e, x, w.groundBelow(x, (f ? feetOf(f) : feetOf(e)) - 6) ?? feetOf(e), r.depth);
  },
};

export const huanHooks: FighterHooks = {
  onHit(w, e, p, dealt) {
    const k = w.d.moves[p.moveId]?.kind;
    if (dealt > 0 && (k === 'normal' || k === 'air')) e.data['odd'] = Math.min(P(w, 'odd'), oddOf(e) + 1);
  },
  spent: (_w, e) => e.data['peeled'] ?? 0,
  extra: (w, e) => ({ odd: { n: oddOf(e), max: P(w, 'odd') } }),
  ai(w, me, foe, dist, dy) {
    const facing = (cxOf(foe) - cxOf(me)) * me.facing > 0;
    if (!facing || Math.abs(dy) > 28) return 0;
    if (ready(me, 'skill2') && dist < 50 && foe.state !== 'guard' && oddOf(me) >= (foe.stun > 0 || foe.move ? 3 : P(w, 'odd'))) return Btn.Skill2;
    return ready(me, 'skill1') && me.ground && dist > 16 && dist < 96 ? Btn.Skill1 : 0;
  },
};
