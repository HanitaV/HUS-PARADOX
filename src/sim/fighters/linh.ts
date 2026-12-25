import type { MoveSpecial } from './index';
import type { Ent } from '../types';
import { cxOf, feetOf, type World } from '../world';
import { clamp } from '../math';
import { explode } from '../reactions';

function place(w: World, e: Ent, dist: number, depth: number): Ent {
  const x = clamp(cxOf(e) + dist * e.facing, 34, w.s.room.w - 34);
  const y = w.groundBelow(x, feetOf(e) - 26) ?? w.standAt(x).y;
  return w.spawn('obj.chem_zone', e.team, x, y, { owner: e.id, depth });
}

function blow(w: World, e: Ent, defId: string, base: number, moveId: string, depth: number): number {
  const zs = w.objects(e.team, defId);
  zs.forEach((z, i) => {
    z.dead = true;
    explode(w, { x: cxOf(z), y: feetOf(z) }, e.team, e, { scale: base * (i === 0 ? 1 : 0.6), depth, moveId });
    if (defId === 'obj.chem_zone') w.spawn('obj.chem_residue', e.team, cxOf(z), feetOf(z), { owner: e.id, depth });
  });
  return zs.length;
}

export const linhSpecials: Record<string, MoveSpecial> = {
  'linh.place': (w, e, r, m) => { if (r.t === m.startup) place(w, e, m.params['dist'] ?? 70, r.depth); },
  'linh.detonate': (w, e, r, m) => { if (r.t === m.startup) blow(w, e, 'obj.chem_zone', 1, m.id, r.depth); },
  /** Xúc tác: nổ ngay mọi vùng và cặn đang có; nếu không có gì thì nổ hào quang trên địch; không có nữa thì đặt vùng. */
  'linh.catalyst': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const res = w.objects(e.team, 'obj.chem_residue').length;
    let n = blow(w, e, 'obj.chem_zone', 1, m.id, r.depth);
    if (res > 0) n += blow(w, e, 'obj.chem_residue', 0.7, m.id, r.depth);
    if (n > 0) return;
    const t = w.foes(e.team).find((f) => Object.keys(f.status).some((k) => k.startsWith('aura.')));
    if (t) explode(w, { x: cxOf(t), y: feetOf(t) }, e.team, e, { scale: 0.7, depth: r.depth, moveId: m.id });
    else place(w, e, 60, r.depth);
  },
  'linh.ultimate': (w, e, r, m) => {
    const gap = m.params['gap'] ?? 12;
    const k = (r.t - m.startup) / gap;
    if (k !== 0 && k !== 1 && k !== 2) return;
    const x = clamp(cxOf(e) + e.facing * (24 + k * (m.params['step'] ?? 60)), 20, w.s.room.w - 20);
    const y = w.groundBelow(x, feetOf(e) - 26) ?? feetOf(e);
    explode(w, { x, y }, e.team, e, { scale: 1.5, depth: r.depth, moveId: m.id });
    w.spawn('obj.chem_residue', e.team, x, y, { owner: e.id, depth: r.depth });
  },
};
