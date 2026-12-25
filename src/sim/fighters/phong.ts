/** Phong: cột gió nâng cả hai bên, nhảy lần hai (params.airJumps, xử lý ở fighter.ts) rồi bổ nhào. */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { HitDef } from '../types';
import { cxOf, cyOf, overlap } from '../world';
import { approach } from '../math';
import { aheadOf, plant, ready } from './shared';

export const phongSpecials: Record<string, MoveSpecial> = {
  'phong.updraft': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const at = aheadOf(w, e, m.params['dist'] ?? 34);
    plant(w, e, 'obj.updraft', 'move.phong.updraft', at.x, at.y, r.depth);
  },
  /** Mỗi địch chỉ ăn đòn hất một lần cho mỗi cột; sau đó luồng khí chỉ nâng, đỡ hoặc né thì không bị nâng. */
  'phong.column': (w, z, r, m) => {
    if (r.t >= m.total - 1) { z.dead = true; return; }
    const lift = m.params['lift'] ?? 3.2;
    for (const u of w.s.ents) {
      if (!w.isUnit(u) || !u.on || u.dead || u.hp <= 0 || u.layer !== z.layer || !overlap(z, u)) continue;
      if (u.team === z.team) {
        const held = u.role === 'active' ? w.team(u.team).held : 0;
        if (!u.ground || held & (Btn.Up | Btn.Jump)) { if (!u.move) { u.vy = approach(u.vy, -lift - 1, 1); u.ground = false; } }
        continue;
      }
      if (u.inv > 0 || u.state === 'dodge' || w.d.enemies[u.defId]?.heavy) continue;
      if (!z.hitIds.includes(u.id)) {
        z.hitIds.push(u.id);
        w.pending.push({ src: null, owner: w.ent(z.owner) ?? null, team: z.team, target: u, hit: w.d.objects[z.defId]?.hit as HitDef, moveId: 'move.phong.skill1', scale: 1, dir: cxOf(u) < cxOf(z) ? -1 : 1, cx: cxOf(z), cy: cyOf(z), depth: z.depth, echo: false, melee: false, tags: ['wind'] });
      } else if (u.state !== 'guard' && u.blockstun === 0 && !u.ground) u.vy = approach(u.vy, -lift, 0.7);
    }
  },
  /** Từ mặt đất thì bật lên trước rồi mới lao chéo xuống; chạm đất là hết đà. */
  'phong.dive': (_w, e, r, m) => {
    if (r.t === 1) {
      e.vy = e.ground ? -(m.params['hop'] ?? 5.2) : -1.5;
      if (e.ground) e.ground = false;
    }
    const k = r.t - m.startup;
    if (k < 0 || k >= m.active) return;
    if (k > 0 && e.ground) { e.vx = approach(e.vx, 0, 1); return; }
    e.vx = (m.params['vx'] ?? 6) * e.facing;
    e.vy = m.params['vy'] ?? 5.6;
  },
  'phong.lift': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const a = w.active(e.team);
    if (!a || a.hp <= 0 || a.stun > 0 || a.move) return;
    a.vy = -(m.params['up'] ?? 5.6);
    a.ground = false;
  },
};

const jumpsLeft = (e: { data: Record<string, unknown> }): boolean => !e.data['aj'];
export const phongHooks: FighterHooks = {
  tick(_w, e) { if (e.ground && e.data['aj']) e.data['aj'] = 0; },
  meter: (e) => (jumpsLeft(e) ? 1 : 0),
  ai(w, me, _foe, dist, dy) {
    if (ready(me, 'skill2') && (me.ground ? dist > 44 && dist < 96 && Math.abs(dy) < 30 : dy < -14 && dist > 16 && dist < 110)) return Btn.Skill2;
    if (ready(me, 'skill1') && me.ground && dist > 16 && dist < 56) return Btn.Skill1;
    return !me.ground && jumpsLeft(me) && me.vy > 0 && dist < 120 && w.s.tick % 3 === 0 ? Btn.Jump : 0;
  },
};
