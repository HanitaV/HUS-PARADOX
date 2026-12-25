import type { MoveSpecial } from './index';
import { cxOf, feetOf } from '../world';
import { clamp } from '../math';
import { burst } from '../reactions';

export const sonSpecials: Record<string, MoveSpecial> = {
  'son.wall': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const x = clamp(cxOf(e) + (m.params['dist'] ?? 30) * e.facing, 10, w.s.room.w - 10);
    w.spawn('obj.crystal', e.team, x, w.groundBelow(x, feetOf(e) - 10) ?? feetOf(e), { owner: e.id, facing: e.facing, depth: r.depth });
  },
  'son.ultimate': (w, e, r, m) => {
    const k = (r.t - m.startup) / (m.params['gap'] ?? 8);
    if (k < 0 || k !== Math.floor(k) || k >= (m.params['count'] ?? 5)) return;
    const x = cxOf(e) + e.facing * (22 + k * (m.params['step'] ?? 44));
    if (x < 0 || x > w.s.room.w) return;
    burst(w, 'obj.spike', x, w.groundBelow(x, feetOf(e) - 26) ?? feetOf(e), e.team, e, { moveId: m.id, depth: r.depth });
    w.cue('cue.sim.rumble', x, feetOf(e));
    w.shake(5);
  },
};
