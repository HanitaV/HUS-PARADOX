/** Bao cát dùng chung cho ba stub trùm: đi chậm về phía người chơi, cứ một nhịp lại đập một vùng có telegraph. */
import type { BossId, GimmickId } from '../../contract/content';
import { registerBoss, registerGimmick } from './registry';
import { cxOf, feetOf } from '../world';
import { approach } from '../math';

export function registerStubBoss(id: BossId): void {
  registerBoss(id, {
    tick(w, e) {
      const d = w.d.enemies[e.defId];
      const t = w.nearestFoe(e);
      if (!d || !t) return;
      const dx = cxOf(t) - cxOf(e);
      e.facing = dx < 0 ? -1 : 1;
      e.vx = approach(e.vx, Math.abs(dx) > d.range ? d.speed * e.facing : 0, 0.1);
      w.setState(e, Math.abs(e.vx) > 0.2 ? 'run' : 'idle');
      if ((e.cds['attack'] ?? 0) > 0) return;
      e.cds['attack'] = d.cooldown;
      const P = d.params;
      const W = P['slamW'] ?? 90;
      w.hazard({ x: cxOf(t) - W / 2, y: feetOf(e) - 46, w: W, h: 46, warn: P['slamWarn'] ?? 45, live: 5, signal: 'sig.strike', src: e, hit: { damage: P['slamDamage'] ?? 70, hitstun: 22, kb: [2.5, 3] } });
    },
  });
}
/** Gimmick rỗng: không cản kết quả. */
export function registerStubGimmick(id: GimmickId): void { registerGimmick(id, {}); }
