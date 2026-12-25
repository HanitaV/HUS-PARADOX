/** Họ Xác suất thống kê: tung mặt, rải theo phân phối, đứng ngoài bầy. Ngẫu nhiên luôn được chốt và cho thấy TRƯỚC khi gây hại. */
import { cxOf, cyOf, feetOf } from '../world';
import { approach, clamp } from '../math';
import { hasToken, hoverBrain, meleeBrain, startAttack, targetOf } from '../enemies';
import { beast, brake, breakable, clearPath, def, dist, dropHazards, elite, face, groundAt, keepRange, level, moveOf, pack, par, ready, resting, standSpot } from './beasts_common';

// ───────── Tê Tê Xúc Xắc ─────────
// Cuộn thành khối, mặt ngửa lên là số cú nhảy sắp tới (1–3, hiện ở meter). Mỗi cú vẽ chỗ rơi trước. Nhảy đủ số thì nằm choáng.
beast('enemy.te_te', {
  alwaysTick: true,
  tick(w, e) {
    const D = e.data;
    const m = moveOf(w, e);
    if (e.move) {
      const k = e.move.t;
      if (k < m.startup) e.vx = 0;
      if (k === m.startup) { e.vx = D['vx']; e.vy = -par(w, e, 'jump'); e.ground = false; }
      else if (k > m.startup && k < m.startup + m.active) e.vx = D['vx'];
      else if (k >= m.startup + m.active) e.vx = 0;
      D['hop'] = 1;
      return;
    }
    if (D['hop'] === 1) {
      D['hop'] = 0;
      D['left'] = Math.max(0, (D['left'] ?? 1) - 1);
      D['meter'] = Math.min(1, D['left'] / 3);
      if (D['left'] === 0) D['rest'] = Math.round(par(w, e, 'dizzy') * (elite(e) ? 1.4 : 1));
    }
    if (resting(w, e)) return;
    const t = targetOf(w, e);
    if (!t) { D['left'] = 0; D['meter'] = 0; brake(e); w.setState(e, 'idle'); return; }
    const going = D['left'] > 0;
    if (!e.ground || (!going && (!ready(e) || dist(e, t) > def(w, e).range || !level(e, t))) || !hasToken(w)) { if (going) brake(e); else if (level(e, t)) keepRange(w, e, t, 50, 118); else meleeBrain(w, e, 'none'); return; }
    if (!going) { D['left'] = 1 + w.randInt(elite(e) ? 4 : 3); D['meter'] = Math.min(1, D['left'] / 3); w.cue('cue.sim.xs_tap', cxOf(e), cyOf(e)); }
    face(e, t);
    const air = m.active;
    const far = par(w, e, 'far');
    // Rơi ngay chỗ bạn; vướng tường hay mép hố thì lùi dần về phía nó
    let lx = cxOf(e);
    for (const k of [1, 0.75, 0.5, 0.25]) {
      const x = clamp(cxOf(e) + clamp(cxOf(t) - cxOf(e), -far, far) * k, e.w, w.s.room.w - e.w);
      const y = standSpot(w, e, x, feetOf(e));
      if (y === null || Math.abs(y - feetOf(e)) > 5 || !clearPath(w, cxOf(e), x, feetOf(e))) continue;
      lx = x;
      break;
    }
    D['vx'] = (lx - cxOf(e)) / air;
    startAttack(w, e);
    const r = par(w, e, 'landW');
    w.hazard({ x: lx - r / 2, y: feetOf(e) - par(w, e, 'landH'), w: r, h: par(w, e, 'landH'), warn: m.startup + air - 2, live: 5, signal: 'sig.strike', src: e, moveId: 'beast.te_te.land', hit: { damage: par(w, e, 'landDamage'), hitstun: 18, kb: [2.4, 2.4], hitstop: 4, poise: 18 } });
  },
  onHit(w, e, p, dmg) { if (!e.move) { e.data['left'] = 0; e.data['hop'] = 0; e.data['meter'] = 0; } breakable(w, e, p, dmg); },
});

// ───────── Diệc Ngoại Lai ─────────
// Đứng tách hẳn bầy, bắn một chiếc lông rất đau. Còn bầy thì nó mạnh khác thường; hết bầy thì chẳng còn gì để khác, lông yếu đi.
beast('enemy.ngoai_lai', {
  tick(w, e) {
    const t = targetOf(w, e);
    if (!t) { brake(e); w.setState(e, 'idle'); return; }
    keepRange(w, e, t, par(w, e, 'near'), par(w, e, 'away'));
    const y = feetOf(e) - par(w, e, 'quillY');
    if (pack(w, e, 400).some((o) => o.defId === e.defId && (o.move || (o.cds['attack'] ?? 0) > 60))) return; // mỗi lúc chỉ một con ngắm, bắn xong cả bọn nghỉ một nhịp
    if (!ready(e) || !e.ground || dist(e, t) > def(w, e).range || !level(e, t, 24) || !clearPath(w, cxOf(e), cxOf(t), feetOf(e)) || !hasToken(w)) return;
    face(e, t);
    e.vx = 0;
    startAttack(w, e);
    const odd = pack(w, e, 320).some((o) => o.defId !== e.defId);
    if (e.move) e.move.scale *= odd ? par(w, e, 'oddScale') : par(w, e, 'aloneScale');
    const m = moveOf(w, e);
    e.cds['attack'] = Math.max(e.cds['attack'] as number, m.total + par(w, e, 'breath')); // không bao giờ bắn liền hai chiếc
    const fly = Math.round((dist(e, t) - 14) / (m.spawn[0]?.vx ?? 8)); // vạch ngắm tắt đúng lúc lông tới chỗ bạn
    w.hazard({ shape: 'line', x: cxOf(e) + e.facing * 10, y, x2: cxOf(e) + e.facing * par(w, e, 'line'), y2: y, thick: odd ? 10 : 6, warn: m.startup + Math.max(0, fly), signal: 'sig.strike', src: e, moveId: m.id });
  },
});

// ───────── Sứa Rải Chuông ─────────
// Treo trên đầu, năm tua mang năm xác suất hình chuông. Giữa gần như chắc, ngoài rìa hiếm. Tua sẽ rơi đổi sang sig.certain trước khi rơi. Rơi xong nó xẹp xuống tầm với.
beast('enemy.sua_chuong', {
  alwaysTick: true,
  tick(w, e) {
    const m = moveOf(w, e);
    if (e.move) {
      e.vx = approach(e.vx, 0, 0.3);
      const g = w.groundBelow(cxOf(e), feetOf(e) - 2);
      e.vy = approach(e.vy, e.move.t >= m.startup + m.active && g !== null && feetOf(e) < g - 10 ? par(w, e, 'sink') : 0, 0.25);
      return;
    }
    const t = targetOf(w, e);
    if (!t) { brake(e); e.vy = approach(e.vy, 0, 0.2); return; }
    const gap = cxOf(t) - cxOf(e);
    hoverBrain(w, e, t, Math.abs(gap) > 30 ? 0 : Math.abs(gap), par(w, e, 'hover'));
    if (!ready(e) || Math.abs(gap) > def(w, e).range || !level(e, t, 140) || !hasToken(w)) return;
    const step = par(w, e, 'step');
    // Tinh nhuệ: đỉnh chuông lệch một bậc sang bên, độ đậm của tua cho thấy
    const top = elite(e) ? 2 + (w.randInt(2) ? 1 : -1) : 2;
    const P = [0, 1, 2, 3, 4].map((i) => ['p0', 'p1', 'p2', 'p2'][Math.abs(i - top)] as string).map((k) => par(w, e, k));
    const roll = P.map((p) => w.rand() < p); // luôn rút đủ năm số
    const g = groundAt(w, cxOf(t), feetOf(t)) ?? feetOf(t);
    startAttack(w, e);
    e.cds['attack'] = Math.max(e.cds['attack'] as number, m.total + par(w, e, 'breath'));
    P.forEach((p, i) => {
      const x = cxOf(e) + (i - 2) * step;
      const y = groundAt(w, x, g);
      if (y === null) return;
      w.hazard({ x: x - step / 2 + 2, y: y - par(w, e, 'dropH'), w: step - 4, h: par(w, e, 'dropH'), warn: m.startup, live: 5, signal: 'sig.probable', style: 'hatch', probability: p, willHit: i === top || roll[i] === true, certainAt: par(w, e, 'certainAt'), src: e, moveId: 'beast.sua_chuong.drop',
        hit: { damage: par(w, e, 'dropDamage'), hitstun: 20, kb: [2, 3], hitstop: 4, poise: 20 } });
    });
  },
  onHit: breakable,
});

// ───────── mini · Bạch Tuộc Ba Trạng Thái ─────────
// Xích Markov: đòn kế chỉ phụ thuộc đòn vừa rồi. Trước mỗi đòn nó khoe trạng thái kế bằng tín hiệu. Ba đòn thì hết mực, xẹp xuống nghỉ.
const SLOTS = ['attack', 'row', 'column'] as const;
const TELL = ['sig.parryable', 'sig.unblockable', 'sig.zone'] as const;
beast('mini.xich_ba', {
  alwaysTick: true,
  init(_w, e) { e.data['now'] = e.id % 3; },
  tick(w, e) {
    const D = e.data;
    if (e.move) { if (e.move.id !== moveOf(w, e).id) e.vx = 0; D['did'] = 1; return; }
    if (D['did'] === 1) {
      D['did'] = 0;
      D['run'] = (D['run'] ?? 0) + 1;
      const now = (D['now'] ?? 0) as number;
      const r = w.rand();
      D['now'] = r < par(w, e, 'stay') ? now : r < par(w, e, 'stay') + par(w, e, 'onward') ? (now + 1) % 3 : (now + 2) % 3;
      D['tell'] = par(w, e, 'tellWarn');
      if (D['run'] >= par(w, e, 'links')) { D['run'] = 0; D['rest'] = par(w, e, 'open'); }
    }
    delete D['signal'];
    if (resting(w, e)) return;
    const now = (D['now'] ??= e.id % 3) as number;
    D['signal'] = TELL[now];
    const t = targetOf(w, e);
    if (!t) { brake(e); w.setState(e, 'idle'); return; }
    if (D['tell'] > 0) { D['tell']--; keepRange(w, e, t, 0, now === 0 ? def(w, e).range - 10 : 120); if (D['tell'] === 0) w.cue('cue.sim.knock', cxOf(e), cyOf(e)); return; }
    if (now === 0) { meleeBrain(w, e); return; }
    if (!e.ground || !ready(e) || dist(e, t) > par(w, e, 'reach') || !level(e, t, 60) || !hasToken(w)) { keepRange(w, e, t, 60, 130); return; }
    const slot = SLOTS[now] as string;
    const m = moveOf(w, e, slot);
    const y = groundAt(w, cxOf(t), feetOf(t)) ?? feetOf(e);
    e.vx = 0;
    face(e, t);
    startAttack(w, e, slot);
    const hit = { damage: par(w, e, 'inkDamage'), hitstun: 20, kb: [1.6, 3.6] as [number, number], hitstop: 5, poise: 22 };
    if (now === 1) w.hazard({ x: cxOf(e) - par(w, e, 'span'), y: y - 16, w: par(w, e, 'span') * 2, h: 16, warn: m.startup, live: 6, signal: 'sig.unblockable', style: 'hatch', src: e, moveId: 'beast.xich_ba.row', hit });
    else for (const k of [-1, 0, 1]) { const x = cxOf(t) + k * par(w, e, 'spread'); w.hazard({ x: x - 17, y: y - 100, w: 34, h: 100, warn: m.startup, live: 6, signal: 'sig.zone', src: e, moveId: 'beast.xich_ba.column', hit }); }
  },
  onDeath: (w, e) => dropHazards(w, e, true),
});
