/** Họ Đại số tuyến tính: đổi trục, dựng vách, san phẳng khác biệt. Ý niệm và cách khắc chế: docs/design/bestiary.md. */
import { cxOf, cyOf, feetOf } from '../world';
import { hasToken, meleeBrain, startAttack, targetOf } from '../enemies';
import { beast, brake, breakable, clearPath, def, dist, dropHazards, elite, face, groundAt, keepRange, level, mercy, moveOf, pack, par, ready, standSpot } from './beasts_common';

// ───────── Cua Chuyển Vị ─────────
// Kẻ một cột qua chỗ bạn đứng, rồi lật cột ấy thành hàng: hàng nổ trước (nhảy), cột nổ sau (bước ra). Trục xoay là chỗ bạn đứng lúc nó giơ càng.
beast('enemy.chuyen_vi', {
  alwaysTick: true,
  tick(w, e) {
    const D = e.data;
    mercy(w, e);
    if (e.move) {
      const m = moveOf(w, e);
      e.vx = 0;
      const flip = par(w, e, 'flip');
      if (e.move.t !== flip) return;
      w.cue('cue.sim.axis_shift', D['px'], D['py']);
      const span = par(w, e, 'span');
      const hit = { damage: par(w, e, 'lineDamage'), hitstun: 18, kb: [1.2, 4] as [number, number], hitstop: 5, poise: 20 };
      const after = par(w, e, 'after');
      const turn = elite(e) && w.randInt(2) === 1; // tinh nhuệ: đôi khi cột trước, hàng sau
      w.hazard({ x: D['px'] - span, y: D['py'] - par(w, e, 'rowH'), w: span * 2, h: par(w, e, 'rowH'), warn: m.startup - flip + (turn ? after : 0), live: 5, signal: 'sig.unblockable', style: 'hatch', src: e, moveId: 'beast.chuyen_vi.row', hit });
      w.hazard({ x: D['px'] - par(w, e, 'colW') / 2, y: D['py'] - 96, w: par(w, e, 'colW'), h: 96, warn: m.startup - flip + (turn ? 0 : after), live: 5, signal: 'sig.zone', style: 'dashed', src: e, moveId: 'beast.chuyen_vi.column', hit });
      return;
    }
    const t = targetOf(w, e);
    if (!t) { brake(e); w.setState(e, 'idle'); return; }
    if (!level(e, t, 60)) { meleeBrain(w, e, 'none'); return; }
    keepRange(w, e, t, 84, 132);
    const y = groundAt(w, cxOf(t), feetOf(t));
    if (!ready(e) || !e.ground || y === null || dist(e, t) > def(w, e).range || !clearPath(w, cxOf(e), cxOf(t), feetOf(e)) || !hasToken(w)) return;
    D['px'] = cxOf(t);
    D['py'] = y;
    e.vx = 0;
    startAttack(w, e);
    w.hazard({ shape: 'line', x: D['px'], y: y - 96, x2: D['px'], y2: y, thick: 4, warn: par(w, e, 'flip'), signal: 'sig.zone', style: 'pulse', src: e, moveId: moveOf(w, e).id });
  },
  onHit: breakable,
});

// ───────── Ốc Dựng Vách ─────────
// Bò trước bầy và dựng một vách giấy mỏng: đòn từ phía bạn dừng ở vách. Phá vách, hoặc nhảy qua mà đánh từ phía sau.
beast('enemy.oc_vach', {
  tick(w, e) {
    const t = targetOf(w, e);
    if (!t) { brake(e); w.setState(e, 'idle'); return; }
    const wall = w.objects(e.team, 'obj.beast.vach').find((o) => o.owner === e.id);
    const mine = !!wall;
    // Tinh nhuệ: vách trườn theo nó, luôn chắn phía bạn
    if (wall && elite(e) && !e.move) {
      const v = Math.sign(cxOf(e) + (cxOf(t) < cxOf(e) ? -1 : 1) * par(w, e, 'ahead') - cxOf(wall)) * 0.35;
      if (standSpot(w, wall, cxOf(wall) + v, feetOf(wall)) === feetOf(wall)) wall.x += v;
    }
    if (!mine && ready(e, 'raise') && e.ground && level(e, t) && dist(e, t) > 40 && dist(e, t) < 170 && hasToken(w)) {
      face(e, t);
      const x = cxOf(e) + e.facing * par(w, e, 'ahead');
      const g = standSpot(w, e, x, feetOf(e));
      if (g !== null) {
        e.vx = 0;
        startAttack(w, e, 'raise');
        e.cds['attack'] = Math.max(e.cds['attack'] ?? 0, moveOf(w, e, 'raise').total + 30);
        w.hazard({ x: x - 8, y: g - 42, w: 16, h: 42, warn: moveOf(w, e, 'raise').startup, live: 3, signal: 'sig.zone', style: 'hatch', src: e, moveId: 'beast.oc_vach.rise', hit: { damage: 35, hitstun: 14, kb: [2.6, 2], hitstop: 3, poise: 14 } });
        return;
      }
    }
    if (mine && !ready(e)) { keepRange(w, e, t, 60, 110); return; } // có vách thì nấp sau, không bò ra trước
    meleeBrain(w, e);
  },
  onHit: breakable,
});

// ───────── Nấm San Đều ─────────
// Thả sợi tới bạn cùng bầy, kéo máu của cả nhóm về mức trung bình: con sắp gục đứng dậy, con còn khỏe yếu đi. Đánh trúng nó một cú là sợi đứt.
beast('enemy.nam_san', {
  alwaysTick: true,
  tick(w, e) {
    const share = moveOf(w, e, 'share');
    if (e.move) {
      e.vx = 0;
      if (e.move.id !== share.id || e.move.t !== share.startup) return;
      const all = [e, ...pack(w, e, par(w, e, 'reach')).filter((o) => !w.d.enemies[o.defId]?.heavy)];
      const mean = all.reduce((a, o) => a + o.hp / o.maxHp, 0) / all.length;
      for (const o of all) o.hp = Math.max(1, Math.round(o.maxHp * mean));
      w.cue('cue.sim.reaction', cxOf(e), cyOf(e));
      return;
    }
    const t = targetOf(w, e);
    if (!t) { brake(e); w.setState(e, 'idle'); return; }
    const all = [e, ...pack(w, e, par(w, e, 'reach')).filter((o) => !w.d.enemies[o.defId]?.heavy)];
    const r = all.map((o) => o.hp / o.maxHp);
    if (all.length > 1 && Math.max(...r) - Math.min(...r) > par(w, e, 'spread') && ready(e, 'share') && e.ground && hasToken(w)) {
      e.vx = 0;
      startAttack(w, e, 'share');
      for (const o of all) if (o !== e) w.hazard({ shape: 'line', x: cxOf(e), y: cyOf(e), x2: cxOf(o), y2: cyOf(o), thick: 3, warn: share.startup, signal: 'sig.objective', style: 'pulse', src: e, moveId: share.id });
      return;
    }
    if (ready(e) && e.ground && dist(e, t) < def(w, e).range && level(e, t) && hasToken(w)) {
      e.vx = 0;
      startAttack(w, e);
      w.hazard({ shape: 'circle', x: cxOf(e), y: feetOf(e) - 8, r: par(w, e, 'puff'), warn: moveOf(w, e).startup, live: 5, signal: 'sig.zone', src: e, moveId: 'beast.nam_san.puff', hit: { damage: par(w, e, 'puffDamage'), hitstun: 18, kb: [3, 2], hitstop: 4, poise: 16 } });
      return;
    }
    // Có bầy thì đứng sau; còn một mình thì tự tiến lên
    if (all.some((o) => o.defId !== e.defId)) keepRange(w, e, t, 90, 150);
    else keepRange(w, e, t, 0, def(w, e).range - 8);
  },
  onHit(w, e, p, dmg) {
    // Tinh nhuệ có giáp lúc lấy đà: đứt sợi ở cú thứ hai
    if (elite(e) && e.move?.id === moveOf(w, e, 'share').id && e.move.t < moveOf(w, e, 'share').startup && (e.data['cuts'] = (e.data['cuts'] ?? 0) + 1) >= 2) { e.data['cuts'] = 0; e.move = null; dropHazards(w, e); return; }
    breakable(w, e, p, dmg);
  },
});
