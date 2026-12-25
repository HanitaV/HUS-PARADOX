/** Họ mượn nhẹ của Sinh và Hóa: phân bào, dây chuyền. */
import type { Ent } from '../types';
import { cxOf, feetOf, type World } from '../world';
import { MIN_WARN } from '../difficulty';
import { hasToken, meleeBrain, targetOf } from '../enemies';
import { adopt, beast, brake, def, dist, elite, level, pack, par, ready, resting, standSpot } from './beasts_common';

// ───────── Trùng Phân Bào ─────────
// Có lúc phồng lên sắp chia đôi. Đánh đúng lúc phồng thì nó chia thật (tổng máu không đổi, thêm một miệng). Nhịn được tới lúc xẹp thì nó nằm thở.
beast('enemy.phan_bao', {
  tick(w, e) {
    const D = e.data;
    if (D['swell'] > 0) {
      brake(e);
      w.setState(e, 'swell');
      if (--D['swell'] === 0) { delete D['signal']; D['rest'] = par(w, e, 'slump'); e.cds['swell'] = par(w, e, 'every'); }
      return;
    }
    if (resting(w, e)) return;
    const t = targetOf(w, e);
    const gen = (D['gen2'] ?? 0) as number;
    if (t && ready(e, 'swell') && e.ground && gen < par(w, e, 'gens') && dist(e, t) < 120 && level(e, t) && hasToken(w) && kin(w, e) < par(w, e, 'cap')) {
      D['swell'] = par(w, e, 'swellWarn');
      D['signal'] = 'sig.zone';
      w.cue('cue.sim.charge', cxOf(e), feetOf(e));
      return;
    }
    meleeBrain(w, e);
  },
  onHit(w, e) {
    const D = e.data;
    if (!(D['swell'] > 0)) return;
    D['swell'] = 0;
    delete D['signal'];
    e.cds['swell'] = par(w, e, 'every');
    if (e.hp <= 1 || w.enemiesAlive().length >= w.d.rules.enemy.maxAlive) return;
    split(w, e);
  },
});
const kin = (w: World, e: Ent): number => pack(w, e, 300).filter((o) => o.defId === e.defId).length + 1;
function split(w: World, e: Ent): void {
  const half = Math.ceil(e.hp / 2);
  const feet = feetOf(e);
  const x = cxOf(e);
  const s = Math.round(def(w, e).w * (e.data['gen2'] ? 0.55 : 0.75));
  const h = Math.round(def(w, e).h * (e.data['gen2'] ? 0.6 : 0.8));
  const at = [18, -18].map((d) => x + d).find((v) => standSpot(w, e, v, feet) !== null) ?? x;
  const c = w.spawnEnemy(e.defId, at, feet);
  adopt(w, e, c);
  for (const o of [e, c]) {
    const cx = cxOf(o);
    o.w = s;
    o.h = h;
    o.x = cx - s / 2;
    o.y = feet - h;
    o.hp = o.maxHp = half;
  }
  c.data['gen2'] = e.data['gen2'] = (e.data['gen2'] ?? 0) + 1;
  c.cds['attack'] = 80;
  c.cds['swell'] = Math.round(par(w, e, 'every') * (elite(e) ? 0.45 : 1)); // tinh nhuệ: con tách ra phồng lại sớm
  w.cue('cue.sim.echo', x, feet);
}

// ───────── Bọ Dây Chuyền ─────────
// Gục rồi mới đáng ngại: bụng nó còn cháy ngòi. Vụ nổ trúng cả hai phe, con khác trúng nổ thì châm tiếp. Hạ nó giữa bầy của nó rồi lùi ra.
beast('enemy.day_chuyen', {
  tick: (w, e) => meleeBrain(w, e),
  onDeath(w, e) {
    if (e.data['fused']) return;
    e.data['fused'] = 1;
    // Gục sát nhau cùng lúc thì cháy chung một ngòi: đứng nhầm chỗ chỉ đau một lần
    // Tinh nhuệ: ngòi ngắn hơn, nổ rộng hơn
    const r = Math.round(par(w, e, 'blast') * (elite(e) ? 1.3 : 1));
    const fuse = Math.max(MIN_WARN, Math.round(par(w, e, 'fuseWarn') * (elite(e) ? 0.8 : 1)));
    if (w.s.hazards.some((h) => h.moveId === 'beast.day_chuyen.blast' && h.warn > fuse - 12 && Math.abs(h.x - cxOf(e)) < r)) return;
    w.cue('cue.sim.trap', cxOf(e), feetOf(e));
    w.hazard({ shape: 'circle', x: cxOf(e), y: feetOf(e) - 8, r, warn: fuse, live: 4, signal: 'sig.zone', team: -1, moveId: 'beast.day_chuyen.blast',
      hit: { damage: par(w, e, 'blastDamage'), hitstun: 20, kb: [3, 3], hitstop: 5, poise: 22 } });
  },
});
