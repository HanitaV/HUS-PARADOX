/** Lam: dây quăng trói chân, và dọn đạn, vùng, trạng thái xấu thành năng lượng. */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent } from '../types';
import { cxOf, cyOf, type World } from '../world';
import { hazardHits } from '../objects';
import { ready } from './shared';

const BAD = ['corrode', 'root', 'float'];
const P = (w: World, k: string): number => w.d.fighters['lam']?.params[k] ?? 0;

/** Đạn hoặc vùng nguy hiểm của địch. Dư ảnh, tia quét và vật có máu không thuộc diện dọn. */
function isLitter(w: World, e: Ent, o: Ent): boolean {
  if (o.dead || o.team < 0 || o.team === e.team || o.layer !== e.layer) return false;
  const d = w.obj(o);
  if (!d || d.beam) return false;
  return o.kind === 'projectile' ? !o.move && !!d.hit : o.kind === 'zone' && d.signal === 'sig.zone';
}
const near = (e: Ent, o: Ent, r: number): boolean => {
  const dx = Math.max(o.x - cxOf(e), 0, cxOf(e) - o.x - o.w);
  const dy = Math.max(o.y - cyOf(e), 0, cyOf(e) - o.y - o.h);
  return dx * dx + dy * dy <= r * r;
};

function cleanse(w: World, e: Ent, r: number): void {
  let n = 0;
  for (const o of w.s.ents) {
    if (!isLitter(w, e, o) || !near(e, o, r)) continue;
    o.dead = true;
    n++;
    w.cue('cue.sim.glass', cxOf(o), cyOf(o));
  }
  const zone = { x: cxOf(e) - r, y: cyOf(e) - r, w: r * 2, h: r * 2 };
  w.s.hazards = w.s.hazards.filter((h) => {
    if (h.team === e.team || !h.hit || h.layer !== e.layer || h.signal !== 'sig.zone' || !hazardHits(h, zone)) return true;
    n++;
    return false;
  });
  if (n > 0) w.addEnergy(e.team, n * P(w, 'energyPerCleanse'));
}
function unbind(e: Ent | undefined): void {
  if (!e) return;
  for (const k of Object.keys(e.status)) if (BAD.includes(k) || k.startsWith('aura.')) delete e.status[k];
}

export const lamSpecials: Record<string, MoveSpecial> = {
  'lam.cleanse': (w, e, r, m) => {
    if (r.t < m.startup || r.t >= m.startup + m.active) return;
    if (r.t === m.startup) { unbind(e); unbind(w.active(e.team)); }
    cleanse(w, e, m.params['radius'] ?? P(w, 'cleanseRadius'));
  },
  'lam.ultimate': (w, e, r, m) => {
    if (r.t === m.startup) { unbind(e); w.shake(4); cleanse(w, e, w.s.room.w); }
  },
};

export const lamHooks: FighterHooks = {
  ai(w, me, _foe, dist, dy) {
    if (ready(me, 'skill2') && (dist < 40 || w.s.ents.some((o) => isLitter(w, me, o) && near(me, o, P(w, 'cleanseRadius'))))) return Btn.Skill2;
    return ready(me, 'skill1') && dist > 36 && dist < 112 && Math.abs(dy) < 26 ? Btn.Skill1 : 0;
  },
  aiShot: (_w, me) => (ready(me, 'skill2') ? Btn.Skill2 : 0),
};
