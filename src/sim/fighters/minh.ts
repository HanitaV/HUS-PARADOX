/** Minh: đổi hướng. Đạn của địch bật lại theo góc tới, cú lướt bẻ hướng được một lần giữa chừng. */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent, MoveDef } from '../types';
import { boxOf, cxOf, cyOf, feetOf, overlap, type World } from '../world';
import { clamp } from '../math';
import { ready } from './shared';

const REDIRECT = 'move.minh.redirect';

function reflect(w: World, e: Ent, m: MoveDef): void {
  const P = m.params;
  const box = boxOf(e, [P['x'] ?? -8, P['y'] ?? -4, P['w'] ?? 44, P['h'] ?? 46]);
  for (const o of w.s.ents) {
    if (o.kind !== 'projectile' || o.dead || o.move || o.team < 0 || o.team === e.team || o.layer !== e.layer || !overlap(box, o)) continue;
    const d = w.obj(o);
    if (!d?.hit || d.beam) continue;
    // Bật ngược đúng góc tới: đạn bay cong đi lại chính đường cũ về phía người ném.
    o.vx = -o.vx;
    o.vy = -o.vy;
    o.facing = o.vx < 0 ? -1 : 1;
    o.team = e.team;
    o.owner = e.id;
    o.hitIds = [];
    o.life = d.life;
    o.scale *= w.d.fighters['minh']?.params['reflectMul'] ?? 1;
    o.data['moveId'] = m.id;
    w.addEnergy(e.team, P['energy'] ?? 0);
    w.cue('cue.sim.counter', cxOf(o), cyOf(o));
  }
}

export const minhSpecials: Record<string, MoveSpecial> = {
  'minh.reflect': (w, e, r, m) => { if (r.t >= m.startup && r.t < m.startup + m.active) reflect(w, e, m); },
  /** Trong cửa sổ sau nhịp cắt đầu, giữ hướng khác hướng đang lướt thì bẻ sang đường thứ hai. */
  'minh.dash': (w, e, r, m) => {
    const from = m.startup + (m.params['from'] ?? 3);
    if (r.t < from || r.t > from + (m.params['window'] ?? 8) || e.role !== 'active') return;
    const h = w.team(e.team).held;
    const x = (h & Btn.Right ? 1 : 0) - (h & Btn.Left ? 1 : 0);
    const y = (h & Btn.Up ? 1 : 0) - (h & Btn.Down ? 1 : 0);
    if (y === 0 && (x === 0 || x === e.facing)) return;
    e.data['turn'] = [x, y];
    w.startMove(e, REDIRECT, { depth: r.depth, scale: r.scale });
    w.cue('cue.sim.dash', cxOf(e), cyOf(e));
  },
  'minh.redirect': (_w, e, r, m) => {
    if (r.t !== 1 && r.t !== m.startup) return;
    const [x, y] = (e.data['turn'] ?? [0, 0]) as [number, number];
    if (r.t === 1) {
      if (x !== 0) e.facing = x < 0 ? -1 : 1;
      e.vx = e.vy = 0;
      return;
    }
    const v = m.params['speed'] ?? 7.5;
    e.vx = (x === 0 ? v * 0.5 : v) * e.facing;
    e.vy = y > 0 ? -v * 0.7 : y < 0 ? v * 0.8 : e.ground ? 0 : 1;
  },
  /** Hai đường kiếm cắt nhau ở chỗ mục tiêu sẽ tới, ngắm một lần lúc vào đòn rồi không đuổi theo nữa. */
  'minh.ultimate': (w, e, r, m) => {
    const k = r.t - m.startup;
    const gap = m.params['gap'] ?? 12;
    if (k !== 0 && k !== gap && k !== gap * 2) return;
    if (k === 0) {
      const t = w.nearestFoe(e);
      const lead = m.params['lead'] ?? 16;
      const reach = m.params['reach'] ?? 190;
      const x = t ? clamp(cxOf(t) + t.vx * lead, cxOf(e) - reach, cxOf(e) + reach) : cxOf(e) + 70 * e.facing;
      e.data['aim'] = [clamp(x, 12, w.s.room.w - 12), t ? Math.min(cyOf(t), feetOf(e) - 12) : cyOf(e)];
      w.shake(4);
    }
    const [x, y] = (e.data['aim'] ?? [cxOf(e), cyOf(e)]) as [number, number];
    const hit = w.d.objects[k === gap * 2 ? 'obj.minh_sum' : 'obj.minh_slash']?.hit;
    if (!hit) return;
    const live = m.params['live'] ?? 5;
    const warn = m.params['warn'] ?? 6;
    if (k === gap * 2) w.hazard({ shape: 'circle', x, y, r: m.params['r'] ?? 34, warn, live, signal: 'sig.zone', style: 'solid', src: e, moveId: m.id, hit });
    else {
      const s = k === 0 ? 1 : -1;
      w.hazard({ shape: 'line', x: x - 90 * s, y: y - 60, x2: x + 90 * s, y2: y + 60, thick: m.params['thick'] ?? 16, warn, live, signal: 'sig.zone', src: e, moveId: m.id, hit });
    }
  },
};

export const minhHooks: FighterHooks = {
  ai(_w, me, _foe, dist, dy) {
    if (ready(me, 'skill2') && dist > 24 && dist < 84 && Math.abs(dy) < 34) return Btn.Skill2;
    return ready(me, 'skill1') && dist < 30 ? Btn.Skill1 : 0;
  },
  aiShot: (_w, me) => (ready(me, 'skill1') ? Btn.Skill1 : 0),
};
