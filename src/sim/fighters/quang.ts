import type { FighterHooks, MoveSpecial } from './index';
import { clamp } from '../math';

export const quangSpecials: Record<string, MoveSpecial> = {
  /** Sát thương lao húc theo động lượng, dùng hết thanh. */
  'quang.charge': (_w, e, r, m) => {
    if (r.t !== m.startup) return;
    const lo = m.params['min'] ?? 0.6;
    r.scale *= lo + ((m.params['max'] ?? 1.5) - lo) * ((e.data['mom'] ?? 0) / 100);
    e.data['mom'] = 0;
  },
};

export const quangHooks: FighterHooks = {
  tick(w, e) {
    const P = w.d.fighters['quang']?.params ?? {};
    const moving = Math.abs(e.vx) > 1 && e.stun === 0;
    if (e.move) return; // giữ nguyên khi đang ra chiêu
    e.data['mom'] = clamp((e.data['mom'] ?? 0) + (moving ? (P['gainRun'] ?? 0.5) : -(P['decay'] ?? 0.8)), 0, 100);
  },
  onHit(w, e, p) {
    if (p.moveId === 'move.quang.skill2') return;
    e.data['mom'] = clamp((e.data['mom'] ?? 0) + (w.d.fighters['quang']?.params['gainHit'] ?? 12), 0, 100);
  },
  speedMul: (w, e) => 1 + ((e.data['mom'] ?? 0) / 100) * (w.d.fighters['quang']?.params['speedBonus'] ?? 0),
  meter: (e) => (e.data['mom'] ?? 0) / 100,
};
