/** Năm kẻ địch theo chủ đề ba môn. Số liệu ở content/combat/enemies_ext.json. Mỗi con một đòn đọc được, luôn vẽ trước nơi sẽ trúng. */
import type { EnemyDef, Ent, MoveDef } from '../types';
import { cxOf, cyOf, feetOf, type World } from '../world';
import { approach, clamp, unit } from '../math';
import { hasToken, hoverBrain, meleeBrain, startAttack, targetOf } from '../enemies';
import { registerEnemy } from './registry';

const def = (w: World, e: Ent): EnemyDef => w.d.enemies[e.defId] as EnemyDef;
const par = (w: World, e: Ent, k: string): number => {
  const v = def(w, e).params[k];
  if (v === undefined) throw new Error(`sim: ${e.defId} missing param ${k}`);
  return v;
};
const moveOf = (w: World, e: Ent, slot: string): MoveDef => w.d.moves[def(w, e).moves[slot] as string] as MoveDef;
const ready = (e: Ent, slot = 'attack'): boolean => (e.cds[slot] ?? 0) === 0;
const alive = (e: Ent | undefined): e is Ent => !!e && !e.dead && e.hp > 0;

// ───────── ĐS · Hàng phụ ─────────
// Chỉ đi theo một trục mỗi lúc. Trục ngang: lướt cả hàng. Trục dọc: lên cao, trượt tới cột của bạn rồi rơi thẳng và kẹt lại một nhịp.
registerEnemy('enemy.hang_phu', {
  alwaysTick: true,
  init(_w, e) { e.data['axis'] = e.id % 2 ? 'row' : 'col'; },
  tick(w, e) {
    const D = e.data;
    if (e.move) {
      const m = w.move(e) as MoveDef;
      const t = e.move.t;
      const row = D['axis'] === 'row';
      const on = t >= m.startup && t < m.startup + m.active;
      e.vx = on && row ? par(w, e, 'dash') * e.facing : approach(e.vx, 0, 0.5);
      e.vy = on && !row ? par(w, e, 'drop') : approach(e.vy, 0, 0.8);
      if (t === m.startup) D['turn'] = 1;
      return;
    }
    const tg = targetOf(w, e);
    D['axis'] ??= 'row';
    if (D['turn'] === 1) {
      // Đổi trục: đứng im, vẽ trục mới đi qua thân mình
      D['turn'] = par(w, e, 'shift');
      D['axis'] = D['axis'] === 'row' ? 'col' : 'row';
      const L = par(w, e, 'axisLen');
      const row = D['axis'] === 'row';
      w.hazard({ shape: 'line', x: cxOf(e) - (row ? L : 0), y: cyOf(e) - (row ? 0 : L), x2: cxOf(e) + (row ? L : 0), y2: cyOf(e) + (row ? 0 : L), thick: 3, warn: D['turn'], signal: 'sig.strike', style: 'pulse', src: e, moveId: 'axis' });
      w.cue('cue.sim.axis_shift', cxOf(e), cyOf(e));
    }
    if (D['turn'] > 1) { D['turn']--; e.vx = e.vy = 0; w.setState(e, 'turn'); if (D['turn'] === 1) D['turn'] = 0; return; }
    if (!tg || e.status['root']) { e.vx = approach(e.vx, 0, 0.3); e.vy = approach(e.vy, 0, 0.3); w.setState(e, 'idle'); return; }
    const row = D['axis'] === 'row';
    const s = par(w, e, 'slide');
    const top = row ? clamp(feetOf(tg), 30, w.s.room.floor) : Math.max(e.h + 6, feetOf(tg) - par(w, e, 'hover'));
    const dy = top - feetOf(e);
    const dx = cxOf(tg) - cxOf(e);
    e.facing = dx < 0 ? -1 : 1;
    const far = Math.abs(dx) > par(w, e, 'reach');
    // Mỗi lúc một trục: xong dọc mới sang ngang
    if (Math.abs(dy) > 5) { e.vx = 0; e.vy = clamp(dy * 0.12, -s, s); }
    else { e.vy = 0; e.vx = row ? (far ? s * e.facing : 0) : clamp(dx * 0.12, -s, s); }
    w.setState(e, 'run');
    if (!ready(e) || Math.abs(dy) > 8 || (row ? far : Math.abs(dx) > 20) || !hasToken(w)) return;
    e.vx = e.vy = 0;
    const slot = row ? 'attack' : 'column';
    const m = moveOf(w, e, slot);
    startAttack(w, e, slot);
    e.cds['attack'] = e.cds[slot] as number;
    const x = cxOf(e);
    if (row) w.hazard({ shape: 'line', x, y: cyOf(e), x2: x + e.facing * (par(w, e, 'dash') * m.active + 14), y2: cyOf(e), thick: 24, warn: m.startup, signal: 'sig.parryable', src: e, moveId: m.id });
    else {
      const y2 = w.groundBelow(x, feetOf(e), true) ?? w.s.room.h;
      w.hazard({ shape: 'rect', x: x - 13, y: feetOf(e), w: 26, h: Math.max(10, y2 - feetOf(e)), warn: m.startup, signal: 'sig.strike', src: e, moveId: m.id });
    }
  },
});

// ───────── XS · Mẫu lặp ─────────
// Bản gốc (to hơn, có dấu trên đầu) tự nhân bản. Bản sao lặp lại đúng cú đánh của bản gốc sau từng nhịp đều. Hạ bản gốc là bản sao tan.
const copiesOf = (w: World, e: Ent): Ent[] => w.s.ents.filter((c) => alive(c) && c.data['copyOf'] === e.id);
function dissolve(w: World, c: Ent): void {
  c.hp = 0;
  c.life = 18;
  c.move = null;
  c.vx = 0;
  w.setState(c, 'ko');
  w.cue('cue.sim.anchor_lost', cxOf(c), cyOf(c));
}
registerEnemy('enemy.mau_lap', {
  tick(w, e) {
    const D = e.data;
    if (D['copyOf']) {
      if (!alive(w.ent(D['copyOf']))) { dissolve(w, e); return; }
      e.cds['attack'] = 9; // bản sao không tự quyết: chỉ đánh theo nhịp
      meleeBrain(w, e);
      if (!(D['beat'] > 0)) return;
      const t = targetOf(w, e);
      if (t) e.vx = approach(e.vx, Math.abs(cxOf(t) - cxOf(e)) > 26 ? def(w, e).speed * 1.3 * e.facing : 0, 0.5);
      if (--D['beat'] === 0) {
        // Hết lượt đánh trong phòng: lỡ nhịp này, đánh vào nhịp sau, để nhiều nhóm không dồn cùng lúc
        if (!hasToken(w)) { D['beat'] = par(w, e, 'beat'); return; }
        e.vx = 0; w.startMove(e, def(w, e).moves['attack'] as string, { scale: par(w, e, 'copyDamage') }); }
      return;
    }
    const cps = copiesOf(w, e);
    D['signal'] = cps.length ? 'sig.objective' : undefined;
    if (D['signal'] === undefined) delete D['signal'];
    if (D['split'] > 0) {
      e.vx = approach(e.vx, 0, 0.3);
      if (--D['split'] > 0) return;
      const at = w.standAt(clamp(cxOf(e) - e.facing * 26, 16, w.s.room.w - 16));
      const c = w.spawnEnemy(e.defId, w.spec.template === 'vertical' ? cxOf(e) : at.x, feetOf(e));
      c.w = 12;
      c.h = 20;
      c.y = feetOf(e) - c.h;
      c.hp = c.maxHp = par(w, e, 'copyHp');
      c.layer = e.layer;
      c.data['copyOf'] = e.id;
      if (D['lane'] !== undefined) c.data['lane'] = D['lane'];
      e.cds['split'] = par(w, e, 'splitEvery');
      return;
    }
    const all = w.s.ents.filter((c) => alive(c) && c.data['copyOf']).length;
    if (ready(e, 'split') && e.ground && cps.length < par(w, e, 'copies') && all < par(w, e, 'roomCopies') && w.enemiesAlive().length < w.d.rules.enemy.maxAlive) {
      D['split'] = par(w, e, 'splitTicks');
      w.setState(e, 'split');
      w.cue('cue.sim.echo', cxOf(e), cyOf(e));
      return;
    }
    meleeBrain(w, e);
    // Bản sao còn đang hiện ra thì bỏ lượt này, để nhịp luôn đều
    if (e.move) cps.filter((c) => c.state !== 'spawn').forEach((c, k) => { c.data['beat'] = par(w, e, 'beat') * (k + 1); });
  },
  onDeath(w, e) { for (const c of copiesOf(w, e)) dissolve(w, c); },
});

// ───────── GT · mini Tiếp Tuyến ─────────
// Lấy quỹ đạo của bạn trong 10 tick vừa rồi, vẽ tiếp tuyến nét đứt đi qua bạn, về đầu nét rồi lao dọc theo. Gõ một tiếng rồi vẽ nét kế. Hết chuỗi thì rơi xuống nghỉ.
registerEnemy('mini.tiep_tuyen', {
  alwaysTick: true,
  tick(w, e) {
    const D = e.data;
    const t = targetOf(w, e);
    D['look'] = (D['look'] ?? 0) + 1; // tick của chính nó, để lúc bị chậm vẫn nhìn đều
    if (t && D['look'] % 10 === 0) { D['ux'] = cxOf(t) - (D['hx'] ?? cxOf(t)); D['uy'] = cyOf(t) - (D['hy'] ?? cyOf(t)); D['hx'] = cxOf(t); D['hy'] = cyOf(t); }
    const m = moveOf(w, e, 'attack');
    if (e.move) {
      const k = e.move.t;
      D['k'] = k;
      if (k < m.startup) {
        e.vx = clamp((D['ax'] - cxOf(e)) * 0.2, -10, 10);
        e.vy = clamp((D['ay'] - cyOf(e)) * 0.2, -10, 10);
      } else if (k < m.startup + m.active) {
        if (k === m.startup) { e.x = D['ax'] - e.w / 2; e.y = D['ay'] - e.h / 2; } // tới đúng đầu nét đã vẽ
        e.vx = D['dx'];
        e.vy = D['dy'];
      } else { e.vx = approach(e.vx, 0, 0.6); e.vy = approach(e.vy, 0, 0.6); }
      return;
    }
    if (D['k'] > 0) {
      if (D['k'] < m.total - 2) D['chain'] = 0; // bị đỡ đúng lúc: mất cả chuỗi
      D['k'] = 0;
      if (D['chain'] > 0) { w.cue('cue.sim.knock', cxOf(e), cyOf(e)); D['pause'] = par(w, e, 'knock'); }
      else D['rest'] = par(w, e, 'rest');
    }
    if (D['pause'] > 0) { D['pause']--; e.vx = e.vy = 0; w.setState(e, 'turn'); if (D['pause'] > 0) return; if (t) { line(w, e, t, m); return; } }
    if (D['rest'] > 0) {
      D['rest']--;
      e.vx = approach(e.vx, 0, 0.3);
      const g = w.groundBelow(cxOf(e), feetOf(e) - 2) ?? w.s.room.floor;
      e.vy = clamp(g - feetOf(e), 0, 3);
      w.setState(e, 'rest');
      return;
    }
    if (!t) { e.vx = approach(e.vx, 0, 0.3); e.vy = approach(e.vy, 0, 0.3); return; }
    hoverBrain(w, e, t, 120, 56);
    if (!ready(e) || Math.abs(cxOf(t) - cxOf(e)) > def(w, e).range || !hasToken(w)) return;
    D['chain'] = par(w, e, e.hp * 2 <= e.maxHp ? 'chainLow' : 'chain');
    line(w, e, t, m);
  },
});
function line(w: World, e: Ent, t: Ent, m: MoveDef): void {
  const D = e.data;
  const R = w.s.room;
  const still = Math.abs(D['ux'] ?? 0) + Math.abs(D['uy'] ?? 0) < 4;
  // Đứng yên thì không có tiếp tuyến: lấy đường ngang. Độ dốc bị chặn để nét luôn đọc được.
  let u = still ? { x: cxOf(e) < cxOf(t) ? 1 : -1, y: 0 } : unit(D['ux'], D['uy']);
  if (Math.abs(u.y) > 0.5) { const s = u.x < 0 || (u.x === 0 && cxOf(e) > cxOf(t)) ? -1 : 1; u = { x: s * 0.866, y: u.y < 0 ? -0.5 : 0.5 }; }
  const back = par(w, e, 'back');
  const hx = e.w / 2 + 2;
  const hy = e.h / 2 + 1;
  if (cxOf(t) - u.x * back < hx || cxOf(t) - u.x * back > R.w - hx) u = { x: -u.x, y: -u.y }; // sát tường thì đi từ phía trống
  const ax = clamp(cxOf(t) - u.x * back, hx, R.w - hx);
  const ay = clamp(cyOf(t) - u.y * back, hy, (w.groundBelow(ax, 0, true) ?? R.floor) - hy);
  const g = unit(cxOf(t) - ax, clamp(cyOf(t), hy, R.floor - hy) - ay);
  const v = par(w, e, 'dash');
  D['ax'] = ax;
  D['ay'] = ay;
  D['dx'] = g.x * v;
  D['dy'] = g.y * v;
  D['chain']--;
  D['k'] = 1;
  e.facing = g.x < 0 ? -1 : 1;
  startAttack(w, e);
  const L = v * m.active;
  w.hazard({ shape: 'line', x: ax, y: ay, x2: ax + g.x * L, y2: ay + g.y * L, thick: 26, warn: m.startup, signal: 'sig.parryable', style: 'dashed', src: e, moveId: m.id });
}

// ───────── ĐS · mini Khử Gauss ─────────
// Khử lần lượt từng hàng: hàng nền thì các bậc cùng độ cao biến mất một lúc rồi trở lại; hàng sàn thì cả dải sát sàn bị quét, phải nhảy.
interface Gone { x: number; y: number; w: number; h: number; left: number }
function restore(w: World, g: Gone): void { w.s.room.platforms.push({ x: g.x, y: g.y, w: g.w, h: g.h }); }
registerEnemy('mini.khu_gauss', {
  alwaysTick: true,
  tick(w, e) {
    const D = e.data;
    const R = w.s.room;
    const gone = (D['gone'] ??= []) as Gone[];
    for (const g of gone) {
      g.left--;
      if (g.left === 45) w.hazard({ shape: 'rect', x: g.x, y: g.y, w: g.w, h: 6, warn: 45, signal: 'sig.safe', style: 'pulse', src: e, moveId: 'row.back' });
      if (g.left <= 0) restore(w, g);
    }
    D['gone'] = gone.filter((g) => g.left > 0);
    const m = moveOf(w, e, 'row');
    if (e.move) {
      e.vx = e.move.id === m.id ? 0 : e.vx;
      if (e.move.id !== m.id || e.move.t !== m.startup || D['rowY'] === 0) return;
      const hit = R.platforms.filter((p) => p.y === D['rowY'] && inRow(p, D['rowX'], par(w, e, 'span')));
      R.platforms = R.platforms.filter((p) => !hit.includes(p));
      for (const p of hit) (D['gone'] as Gone[]).push({ x: p.x, y: p.y, w: p.w, h: p.h, left: par(w, e, 'gone') });
      w.cue('cue.sim.platform_off', cxOf(e), D['rowY']);
      return;
    }
    const t = targetOf(w, e);
    if (t && ready(e, 'row') && e.ground && hasToken(w)) {
      const span = par(w, e, 'span');
      const near = R.platforms.filter((p) => p.y !== R.floor && p.w <= 240 && inRow(p, cxOf(t), span));
      const rows = [...new Set(near.map((p) => p.y))].sort((a, b) => a - b);
      // Từ hàng trên xuống, hàng cuối là sàn
      const i = (D['i'] = ((D['i'] ?? -1) + 1) % (rows.length + 1));
      D['rowY'] = rows[i] ?? 0;
      D['rowX'] = cxOf(t);
      e.vx = 0;
      startAttack(w, e, 'row');
      e.cds['attack'] = Math.max(e.cds['attack'] ?? 0, m.total + 40);
      if (D['rowY']) for (const p of near) { if (p.y === D['rowY']) w.hazard({ shape: 'rect', x: p.x, y: p.y, w: p.w, h: 6, warn: m.startup, signal: 'sig.zone', style: 'hatch', src: e, moveId: m.id }); }
      else {
        const g = feetOf(t) > R.floor - 60 ? R.floor : (w.groundBelow(cxOf(t), feetOf(t) - 2) ?? R.floor);
        w.hazard({ shape: 'rect', x: cxOf(t) - span, y: g - par(w, e, 'band'), w: span * 2, h: par(w, e, 'band'), warn: m.startup, live: 6, signal: 'sig.unblockable', style: 'hatch', src: e, moveId: 'mini.khu_gauss.band', hit: { damage: par(w, e, 'bandDamage'), hitstun: 20, kb: [1, 4], hitstop: 5 } });
      }
      return;
    }
    meleeBrain(w, e);
    if (e.move) e.cds['row'] = Math.max(e.cds['row'] ?? 0, 100);
  },
  onDeath(w, e) { for (const g of (e.data['gone'] ?? []) as Gone[]) restore(w, g); e.data['gone'] = []; },
});
const inRow = (p: { x: number; w: number }, x: number, span: number): boolean => p.x < x + span && p.x + p.w > x - span;

// ───────── XS · mini Thiên Lệch ─────────
// Đếm bạn đứng ở đâu lâu nhất rồi rải năm ô xác suất. Ô "đứng lâu nhất" luôn trúng; ô khác theo xác suất ghi trên ô. Ô sẽ trúng đổi sang sig.certain trước khi nổ.
registerEnemy('mini.thien_lech', {
  alwaysTick: true,
  tick(w, e) {
    const D = e.data;
    const bin = par(w, e, 'bin');
    const t = targetOf(w, e);
    const p = w.player() ?? t;
    const H = (D['hist'] ??= Array.from({ length: Math.ceil(w.s.room.w / bin) }, () => 0)) as number[];
    if (p) { const i = clamp(Math.floor(cxOf(p) / bin), 0, H.length - 1); H[i] = (H[i] as number) + 1; }
    D['look'] = (D['look'] ?? 0) + 1; // tick của chính nó, để lúc bị chậm vẫn quên đều
    if (D['look'] % 30 === 0) for (let i = 0; i < H.length; i++) H[i] = (H[i] as number) * par(w, e, 'forget');
    if (e.move) { if (e.move.id === moveOf(w, e, 'cast').id) e.vx = 0; return; }
    if (p && ready(e, 'cast') && e.ground && hasToken(w)) {
      const m = moveOf(w, e, 'cast');
      startAttack(w, e, 'cast');
      e.cds['attack'] = Math.max(e.cds['attack'] ?? 0, m.total + 20);
      const n = 5;
      const c0 = clamp(Math.floor(cxOf(p) / bin) - 2, 0, Math.max(0, H.length - n));
      const win = H.slice(c0, c0 + n);
      const sum = win.reduce((a, b) => a + b, 0) + 1;
      let top = 0;
      win.forEach((v, i) => { if (v > (win[top] as number)) top = i; });
      const floor = w.groundBelow(cxOf(p), feetOf(p) - 2) ?? w.s.room.floor;
      win.forEach((v, i) => {
        const pr = clamp(0.12 + (v / sum) * 0.8, 0.1, 0.9);
        const roll = w.rand() < pr;
        w.hazard({
          x: (c0 + i) * bin + (bin - par(w, e, 'zoneW')) / 2, y: floor - par(w, e, 'zoneH'), w: par(w, e, 'zoneW'), h: par(w, e, 'zoneH'), warn: m.startup, live: 5,
          signal: 'sig.probable', style: 'hatch', probability: i === top ? Math.max(0.6, pr) : pr, willHit: i === top || roll, certainAt: par(w, e, 'certainAt'), src: e, moveId: 'mini.thien_lech.zone',
          hit: { damage: par(w, e, 'zoneDamage'), hitstun: 22, kb: [2, 3.4], hitstop: 5, poise: 24 },
        });
      });
      return;
    }
    meleeBrain(w, e);
    if (e.move) e.cds['cast'] = Math.max(e.cds['cast'] ?? 0, 96);
  },
});
