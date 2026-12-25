/** Họ Giải tích: tiến sát, cộng dồn, nhảy qua chỗ hở. Ý niệm và cách khắc chế: docs/design/bestiary.md. */
import type { Ent } from '../types';
import { cxOf, cyOf, feetOf, type World } from '../world';
import { approach, clamp } from '../math';
import { ko } from '../combat';
import { MIN_WARN } from '../difficulty';
import { hasToken, hoverBrain, meleeBrain, startAttack, targetOf } from '../enemies';
import { alive, beast, brake, breakable, clearPath, def, dist, dropHazards, elite, face, groundAt, level, mercy, moveOf, par, ready, resting, standSpot } from './beasts_common';

// ───────── Sên Tiệm Cận ─────────
// Mỗi nhịp trườn nửa quãng còn lại, không bao giờ tự chạm. Đủ sát và đủ lâu thì cuộn thân bật một cú. Bước sát vào nó trước thì nó giật lùi, mất đà.
beast('enemy.tiem_can', {
  tick(w, e) {
    const D = e.data;
    const t = targetOf(w, e);
    if (!t) { brake(e); w.setState(e, 'idle'); return; }
    if (!level(e, t) || !e.ground) { D['near'] = 0; meleeBrain(w, e, 'none'); return; }
    const d = dist(e, t);
    const stop = par(w, e, 'gap');
    face(e, t);
    if (D['back'] > 0) { D['back']--; w.setState(e, 'turn'); slide(w, e, -2.4 * e.facing); return; }
    if (d < par(w, e, 'spook') && ready(e, 'spook')) { D['back'] = 14; D['near'] = 0; e.cds['spook'] = 150; return; }
    // Trườn theo nhịp: đầu nhịp chốt quãng = nửa phần còn lại
    const beat = par(w, e, 'beat');
    const k = (D['k'] = ((D['k'] ?? 0) + 1) % beat);
    const go = par(w, e, 'crawl');
    if (k === 1) D['v'] = Math.min(4.4, Math.max(0, d - stop) / 2 / go);
    slide(w, e, k >= 1 && k <= go ? (D['v'] ?? 0) * e.facing : 0);
    w.setState(e, k <= go && D['v'] > 0.15 ? 'run' : 'idle');
    D['near'] = d < stop * 2 ? (D['near'] ?? 0) + 1 : 0;
    if (D['near'] < par(w, e, 'patience') || !ready(e) || !hasToken(w)) return;
    D['near'] = 0;
    e.vx = 0;
    startAttack(w, e);
    const m = moveOf(w, e);
    w.hazard({ shape: 'line', x: cxOf(e), y: feetOf(e) - 12, x2: cxOf(e) + e.facing * par(w, e, 'leap'), y2: feetOf(e) - 12, thick: 20, warn: m.startup, signal: 'sig.parryable', src: e, moveId: m.id });
  },
});
/** Đặt vận tốc ngang, dừng ở mép hố. */
function slide(w: World, e: Ent, v: number): void {
  e.vx = e.status['root'] || (v !== 0 && groundAt(w, cxOf(e) + Math.sign(v) * (e.w / 2 + 6), feetOf(e)) === null) ? 0 : v;
}

// ───────── Cuốn Chiếu Dựng Cột ─────────
// Cắm chân xuống nền, các cột giấy trồi lên lần lượt từ phía nó ra xa, cột sau cao hơn cột trước. Đi ngược về phía nó sau khi cột đầu sập là qua.
beast('enemy.cuon_chieu', {
  alwaysTick: true,
  tick(w, e) {
    mercy(w, e);
    if (e.move) { e.vx = 0; return; }
    const t = targetOf(w, e);
    if (!t) { brake(e); w.setState(e, 'idle'); return; }
    const d = dist(e, t);
    if (!level(e, t)) { meleeBrain(w, e, 'none'); return; }
    if (!ready(e) || !e.ground || d > def(w, e).range || !hasToken(w)) { const far = Math.abs(d - 130) > 40; if (far) { face(e, t); slide(w, e, approach(e.vx, (d > 130 ? 1 : -0.7) * def(w, e).speed * e.facing, 0.2)); } else brake(e); w.setState(e, far ? 'run' : 'idle'); return; }
    e.vx = 0;
    face(e, t);
    startAttack(w, e);
    const m = moveOf(w, e);
    const n = par(w, e, 'columns');
    const step = par(w, e, 'step');
    const y = feetOf(t);
    const x0 = d < step * 2.5 ? cxOf(e) + e.facing * step : cxOf(t) - e.facing * step * 1.5;
    // Tinh nhuệ: loạt xa ra xong thì dội ngược về gần, nên đi theo cột cuối ra ngoài chứ không đứng lại chỗ cũ
    const order = Array.from({ length: n }, (_, i) => i);
    const run = elite(e) ? [...order, ...order.slice(0, -1).reverse()] : order;
    for (const [k, i] of run.entries()) {
      const x = x0 + e.facing * step * i;
      const g = groundAt(w, x, y);
      if (g === null || !clearPath(w, cxOf(e), x, feetOf(e))) { if (k < n) continue; break; }
      const h = par(w, e, 'low') + par(w, e, 'rise') * i;
      w.hazard({ x: x - step / 2 + 2, y: g - h, w: step - 4, h, warn: m.startup + k * par(w, e, 'stagger') + (k >= n ? MIN_WARN : 0), live: 5, signal: 'sig.zone', style: 'hatch', src: e, moveId: 'beast.cuon_chieu.column',
        hit: { damage: par(w, e, 'columnDamage'), hitstun: 18, kb: [1.6, 4], hitstop: 4, poise: 18 } });
    }
  },
  onHit: breakable,
});

// ───────── Đom Đóm Hội Tụ ─────────
// Chốt một điểm tới hạn, bay tới đó bằng bốn bước, mỗi bước đi nửa quãng còn lại, rồi nổ. Vụ nổ trúng cả bầy của nó. Hạ trước khi tới là tắt.
beast('enemy.hoi_tu', {
  alwaysTick: true,
  tick(w, e) {
    const D = e.data;
    const m = moveOf(w, e);
    if (e.move) {
      const k = e.move.t;
      const leg = Math.floor(m.startup / 4);
      if (k < m.startup) {
        const i = k % leg;
        if (i === 0 || D['hx'] === undefined) { D['hx'] = cxOf(e) + (D['lx'] - cxOf(e)) / 2; D['hy'] = cyOf(e) + (D['ly'] - cyOf(e)) / 2; if (k > 0) w.cue('cue.sim.knock', cxOf(e), cyOf(e)); }
        e.vx = clamp((D['hx'] - cxOf(e)) * 0.3, -9, 9);
        e.vy = clamp((D['hy'] - cyOf(e)) * 0.3, -9, 9);
      } else {
        e.vx = e.vy = 0;
        if (k >= m.startup + m.active) {
          // Tinh nhuệ: để lại đốm sáng, một giây sau nổ lần nữa
          if (elite(e)) w.hazard({ shape: 'circle', x: D['lx'], y: D['ly'], r: par(w, e, 'blast'), warn: 60, live: 5, signal: 'sig.zone', team: -1, moveId: 'beast.hoi_tu.blast', hit: { damage: Math.round(par(w, e, 'blastDamage') * 0.7), hitstun: 18, kb: [2.4, 3], hitstop: 4, poise: 20 } });
          ko(w, e, e.facing);
        }
      }
      return;
    }
    if (D['hx'] !== undefined) { delete D['hx']; dropHazards(w, e); e.cds['attack'] = Math.max(e.cds['attack'] ?? 0, 60); }
    const t = targetOf(w, e);
    if (!t) { e.vx = approach(e.vx, 0, 0.2); e.vy = approach(e.vy, 0, 0.2); return; }
    hoverBrain(w, e, t, 92 + (e.id % 3) * 16, 58);
    if (!ready(e) || dist(e, t) > def(w, e).range || !level(e, t, 110) || !hasToken(w)) return;
    D['lx'] = cxOf(t);
    D['ly'] = cyOf(t);
    startAttack(w, e);
    w.hazard({ shape: 'circle', x: D['lx'], y: D['ly'], r: par(w, e, 'blast'), warn: m.startup, live: 5, signal: 'sig.zone', src: e, team: -1, moveId: 'beast.hoi_tu.blast',
      hit: { damage: par(w, e, 'blastDamage'), hitstun: 22, kb: [3, 3.4], hitstop: 5, poise: 26 } });
  },
  onHit: breakable,
});

// ───────── Kỳ Nhông Gián Đoạn ─────────
// Mất hình ở bờ bên này, hiện lại ở bờ bên kia của bạn. Chỗ hiện vẽ trước. Hiện xong mới lấy đà cắn.
beast('enemy.gian_doan', {
  alwaysTick: true,
  tick(w, e) {
    const D = e.data;
    if (e.move) {
      const m = moveOf(w, e, 'blink');
      if (e.move.id !== m.id) return;
      e.vx = 0;
      if (e.move.t === m.startup) {
        const y = standSpot(w, e, D['bx'], D['by']);
        if (y !== null) { e.x = D['bx'] - e.w / 2; e.y = y - e.h; e.vy = 0; w.cue('cue.sim.layer', cxOf(e), cyOf(e)); }
        const t = targetOf(w, e);
        if (t) face(e, t);
        e.cds['attack'] = Math.min(e.cds['attack'] ?? 0, m.total - m.startup);
      }
      return;
    }
    const t = targetOf(w, e);
    if (t && ready(e, 'blink') && e.ground && level(e, t) && dist(e, t) > 44 && dist(e, t) < par(w, e, 'reach') && hasToken(w)) {
      face(e, t);
      const x = cxOf(t) + e.facing * par(w, e, 'over');
      const y = standSpot(w, e, x, feetOf(t));
      if (y !== null && clearPath(w, cxOf(e), x, feetOf(t))) {
        D['bx'] = x;
        D['by'] = y;
        e.vx = 0;
        startAttack(w, e, 'blink');
        w.hazard({ x: x - e.w / 2 - 3, y: y - e.h - 4, w: e.w + 6, h: e.h + 4, warn: moveOf(w, e, 'blink').startup, signal: 'sig.strike', style: 'pulse', src: e, moveId: moveOf(w, e, 'blink').id });
        // Tinh nhuệ: vẽ thêm chỗ giả ở bên này bạn; chỗ thật là chỗ nhấp nháy, chỗ giả nét đứt và vô hại
        const fx = cxOf(t) - e.facing * par(w, e, 'over');
        const fy = elite(e) ? standSpot(w, e, fx, feetOf(t)) : null;
        if (fy !== null) w.hazard({ x: fx - e.w / 2 - 3, y: fy - e.h - 4, w: e.w + 6, h: e.h + 4, warn: moveOf(w, e, 'blink').startup, signal: 'sig.zone', style: 'dashed', src: e, moveId: moveOf(w, e, 'blink').id });
        return;
      }
      e.cds['blink'] = 30;
    }
    meleeBrain(w, e);
  },
});

// ───────── mini · Rùa Tổng Riêng ─────────
// Mỗi lần dậm thêm một tấm mai: 1, rồi 2, rồi 3, rồi 4 đợt sóng. Tới tổng thứ tư thì mai quá nặng, nó lật ngửa. Trúng một đợt thì các đợt còn lại tan.
beast('mini.rua_tong', {
  alwaysTick: true,
  tick(w, e) {
    const D = e.data;
    mercy(w, e);
    const st = moveOf(w, e, 'stomp');
    const max = par(w, e, 'plates');
    D['n'] ??= 0;
    D['meter'] = D['n'] / max;
    if (e.move) { if (e.move.id === st.id) e.vx = 0; return; }
    if (D['tip'] > 0 && --D['tip'] === 0) { D['rest'] = par(w, e, 'open'); D['n'] = 0; w.cue('cue.sim.guard_break', cxOf(e), cyOf(e)); w.shake(4); }
    if (resting(w, e)) return;
    const t = targetOf(w, e);
    if (!t) { brake(e); w.setState(e, 'idle'); return; }
    if (!(D['tip'] > 0) && ready(e, 'stomp') && e.ground && level(e, t, 60) && dist(e, t) < par(w, e, 'waveSpeed') * par(w, e, 'waveLife') + 40 && hasToken(w)) {
      D['n']++;
      e.vx = 0;
      face(e, t);
      startAttack(w, e, 'stomp');
      const last = st.startup + (D['n'] - 1) * par(w, e, 'spacing');
      e.cds['attack'] = Math.max(e.cds['attack'] ?? 0, last + 50);
      const v = par(w, e, 'waveSpeed');
      for (let i = 0; i < D['n']; i++) for (const s of [-1, 1] as const) {
        w.hazard({ x: cxOf(e) + s * (e.w / 2 + 2) - (s < 0 ? 18 : 0), y: feetOf(e) - par(w, e, 'waveH'), w: 18, h: par(w, e, 'waveH'), vx: s * v, warn: st.startup + i * par(w, e, 'spacing'), live: par(w, e, 'waveLife'), signal: 'sig.unblockable', src: e, moveId: 'beast.rua_tong.wave',
          hit: { damage: par(w, e, 'waveDamage'), hitstun: 20, kb: [2, 3.4], hitstop: 5, poise: 20 } });
      }
      if (D['n'] >= max) D['tip'] = Math.max(1, last - st.total + 40);
      return;
    }
    if (D['tip'] > 0) { brake(e); return; }
    meleeBrain(w, e);
    if (e.move) e.cds['stomp'] = Math.max(e.cds['stomp'] ?? 0, 70);
  },
  onDeath: (w, e) => { if (!alive(e)) dropHazards(w, e, true); },
});
