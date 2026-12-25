/**
 * Trùm Đại số tuyến tính. Nhịp: báo trục → vài đòn dọc đúng trục đó → đứng hở → trục khác.
 * Pha 2 (final) thêm ép chiều: xem ds_field.ts. Cơ chế riêng của A1 và B2: xem ds_gimmicks.ts.
 */
import { registerBoss, registerSolo } from './registry';
import type { Ent } from '../types';
import { cxOf, feetOf, overlap, type World } from '../world';
import { approach, clamp } from '../math';
import { startAttack } from '../enemies';
import { announce, AXES, cast, dropHazards, par, prop, startSqueeze, stepField, type Axis } from './ds_field';
import { gimmickReady } from './ds_gimmicks';

const isFinal = (w: World): boolean => w.spec.boss?.tier === 'final';

/** Rút trục từ túi ba lá: thứ tự đổi mỗi vòng, nhưng ba lượt là gặp đủ ba trục và không lặp liền nhau. */
function drawAxis(w: World, e: Ent): Axis {
  const D = e.data;
  if (D['bag'].length === 0) D['bag'] = [...AXES];
  let from = (D['bag'] as Axis[]).filter((a) => a !== D['axis'] || D['axisNo'] === 0);
  if (from.length === 0) { D['bag'] = [...AXES]; from = AXES.filter((a) => a !== D['axis']); }
  const axis = from[w.randInt(from.length)] as Axis;
  D['bag'] = (D['bag'] as Axis[]).filter((a) => a !== axis);
  return axis;
}

/** Bắt đầu một lượt: đổi trục và xếp hàng đòn. */
function nextStanza(w: World, e: Ent): void {
  const D = e.data;
  D['open'] = 0;
  if (D['phase'] === 2 && D['sq'] === 0 && D['sqT'] <= 0) {
    startSqueeze(w, e);
    D['q'] = ['project', 'sweep'];
    D['wait'] = par(w, 'squeezeWarn') + 40;
    return;
  }
  // Đang bị ép thì chỉ còn trục dọc: lúc đó đòn nào cũng đi bộ ra được
  const axis: Axis = D['sq'] === 2 ? 'v' : drawAxis(w, e);
  announce(w, e, axis);
  const q = w.randInt(2) ? ['sweep', 'gap', 'project'] : ['project', 'sweep', 'gap'];
  if (D['sq'] === 2) q.splice(q.indexOf('gap'), 1);
  if (w.s.room.protect) q.splice(1, 0, 'aim');
  D['q'] = q;
  D['wait'] = par(w, 'axisWarn') + (D['sq'] === 2 ? 0 : par(w, 'platMove'));
}

const restOf = (w: World, e: Ent): number => par(w, e.data['phase'] === 2 ? 'rest2' : 'rest');
/** Đòn kéo dài `n` tick, trong lúc đó trùm đứng yên. */
function busy(w: World, e: Ent, state: string, n: number): void {
  e.data['cast'] = n;
  e.data['wait'] = n + restOf(w, e);
  w.setState(e, state);
}

/** Quét hàng/cột (sig.strike): đỡ được, đỡ đúng lúc được. */
function sweep(w: World, e: Ent, t: Ent): void {
  const R = w.s.room;
  const F = R.floor;
  const D = e.data;
  const warn = par(w, 'sweepWarn');
  const live = par(w, 'sweepLive');
  const hit = { damage: par(w, 'sweepDamage'), hitstun: 20, kb: [2, 2.4] as [number, number], poise: 20 };
  const base = { live, signal: 'sig.strike' as const, hit, moveId: 'boss.ds.sweep' };
  const x = cxOf(t);
  const s = D['slope'] as number;
  let last = 0;
  if (D['axis'] === 'h') {
    // Hai hàng nối nhau: hàng sát đất rồi hàng ngang tầm nền, hoặc ngược lại
    const rows = [{ y: F - 28, h: 28 }, { y: F - 100, h: 54 }];
    if (w.randInt(2)) rows.reverse();
    rows.forEach((r, i) => { last = i * par(w, 'rowGap'); cast(w, e, { ...base, x: 0, y: r.y, w: R.w, h: r.h, warn: warn + last }); });
  } else if (D['axis'] === 'v') {
    const cw = par(w, 'colW');
    [0, s, -s].forEach((k, i) => { last = i * par(w, 'colGap'); cast(w, e, { ...base, x: x + k * par(w, 'colStep') - cw / 2, y: 0, w: cw, h: F, warn: warn + last }); });
  } else {
    const n = D['phase'] === 2 || w.d.enemies[e.defId]?.params['extra'] ? 3 : 2;
    for (let i = 0; i < n; i++) { last = i * par(w, 'diagGap'); diagonal(w, e, x + s * i * par(w, 'diagStep'), s, { ...base, thick: par(w, 'diagThick'), warn: warn + last }); }
  }
  busy(w, e, 'cast:sweep', warn + last + live);
}
function diagonal(w: World, e: Ent, x: number, s: number, o: Omit<Parameters<typeof cast>[2], 'x' | 'y' | 'shape'>): void {
  const y = w.s.room.floor - 14;
  cast(w, e, { ...o, shape: 'line', x: x - s * y, y: 0, x2: x + s * 14, y2: y + 14 });
}

/** Phép chiếu (sig.unblockable): ép mọi thứ trên một đường. Phải ra khỏi đường, né xuyên, hoặc nấp sau màn. */
function project(w: World, e: Ent, t: Ent): void {
  const R = w.s.room;
  const F = R.floor;
  const D = e.data;
  const warn = par(w, 'projWarn');
  const live = par(w, 'projLive');
  const base = { warn, live, signal: 'sig.unblockable' as const, style: 'hatch' as const, moveId: 'boss.ds.project', hit: { damage: par(w, 'projDamage'), hitstun: 26, kb: [1.5, 3] as [number, number], hitstop: 6 } };
  const x = cxOf(t);
  if (D['axis'] === 'h') cast(w, e, { ...base, x: 0, y: feetOf(t) < F - 22 ? F - 84 : F - 36, w: R.w, h: feetOf(t) < F - 22 ? 44 : 36 });
  else if (D['axis'] === 'v') cast(w, e, { ...base, x: x - par(w, 'projColW') / 2, y: 0, w: par(w, 'projColW'), h: F });
  else diagonal(w, e, x, D['slope'], { ...base, thick: par(w, 'projDiag') });
  busy(w, e, 'cast:project', warn + live);
}

/** Nhắm vật được bảo vệ (sig.strike). Chặn bằng cách đứng đỡ trong cột, hoặc đánh trùm đủ đau trước khi nổ. */
function aim(w: World, e: Ent): void {
  const o = w.ent(w.s.room.protect);
  if (!o || o.hp <= 0) return;
  const warn = par(w, 'aimWarn');
  const W = par(w, 'aimW');
  const h = cast(w, e, { x: cxOf(o) - W / 2, y: 0, w: W, h: w.s.room.floor, warn, live: 4, signal: 'sig.strike', moveId: 'boss.ds.aim', hit: { damage: par(w, 'aimDamage'), hitstun: 18, kb: [1.5, 1], poise: 14, propDamage: par(w, 'aimProp') } }, true);
  e.data['aim'] = h.id;
  e.data['aimHp'] = e.hp;
  busy(w, e, 'cast:aim', warn + 4);
}
function stepAim(w: World, e: Ent): void {
  const D = e.data;
  if (!D['aim']) return;
  const h = w.s.hazards.find((z) => z.id === D['aim']);
  if (!h) { D['aim'] = 0; return; }
  if (h.warn > 0 && D['aimHp'] - e.hp >= par(w, 'aimBreak')) {
    w.s.hazards = w.s.hazards.filter((z) => z !== h);
    D['aim'] = 0;
    D['cast'] = 0;
    D['wait'] = par(w, 'parryOpen');
    w.cue('cue.sim.ds_right', cxOf(e), e.y);
    return;
  }
  if (h.warn > 0) return;
  const p = w.player();
  if (p && p.state === 'guard' && !h.hitIds.includes(w.s.room.protect) && overlap(p, h)) h.hitIds.push(w.s.room.protect);
}

/** Cú gạt cận chiến không tính lên vật được bảo vệ. */
function spareProtected(w: World, e: Ent): void { if (w.s.room.protect && e.move) e.move.hit.push(w.s.room.protect); }

function walk(w: World, e: Ent, t: Ent, speed: number, stop: number): void {
  const dx = cxOf(t) - cxOf(e);
  e.facing = dx < 0 ? -1 : 1;
  e.vx = approach(e.vx, Math.abs(dx) > stop ? speed * e.facing : 0, 0.2);
  w.setState(e, Math.abs(e.vx) > 0.2 ? 'run' : e.data['open'] ? 'open' : 'idle');
}

function toPhase2(w: World, e: Ent): void {
  const D = e.data;
  D['phase'] = 2;
  D['sqT'] = w.spec.boss?.gimmick === 'g.a1.twin_basis' ? par(w, 'twinSqueezeDelay') : 0;
  D['q'] = [];
  D['open'] = 0;
  D['cast'] = 0;
  D['swing'] = 0;
  D['wait'] = e.inv = par(w, 'phaseTicks');
  e.move = null;
  e.vx = 0;
  dropHazards(w, e);
  w.setState(e, 'phase');
  w.events.push({ type: 'phase', tick: w.s.tick, bossId: e.defId, phase: 2 });
  w.cue('cue.sim.ds_phase', cxOf(e), e.y);
  w.shake(6);
}

registerBoss('boss.ds', {
  alwaysTick: true,
  init(w, e) {
    if (isFinal(w)) e.hp = e.maxHp = par(w, 'hpFinal');
    const home = w.s.room.platforms.map((p) => [p.x, p.y, p.w]);
    e.data = {
      phase: 1, axis: 'h', slope: 1, axisNo: 0, axisT: 0, bag: [], q: [], wait: 50, cast: 0, open: 0, swing: 0, chase: 0, aim: 0, aimHp: 0,
      sq: 0, sqT: 0, act: w.team(0).active, fieldAt: -1, home, goal: home, lens: 0, entry: 0, mark: 0,
    };
    const mark = prop(w, 'prop.ds.axis_mark', cxOf(e), e.y - 4);
    mark.state = 'axis:none';
    e.data['mark'] = mark.id;
  },
  tick(w, e) {
    const D = e.data;
    stepField(w, e);
    if (isFinal(w) && D['phase'] === 1 && e.hp <= e.maxHp / 2) { toPhase2(w, e); return; }
    const t = w.nearestFoe(e);
    if (!t) { e.vx = 0; return; }
    if (e.move) { D['swing'] = e.move.t + 1; return; }
    if (D['swing'] > 0) {
      // Chiêu cận chiến vừa hết; dừng giữa chừng nghĩa là bị đỡ đúng lúc → hở lâu hơn
      const parried = D['swing'] < (w.d.moves['move.ds.gap']?.total ?? 0);
      D['swing'] = 0;
      D['open'] = parried ? 1 : 0;
      D['wait'] = parried ? par(w, 'parryOpen') : restOf(w, e);
    }
    stepAim(w, e);
    if (D['wait'] > 0) {
      D['wait']--;
      if (D['cast'] > 0) { D['cast']--; e.vx = approach(e.vx, 0, 0.3); return; }
      if (e.state === 'phase' && D['wait'] > 0) return;
      walk(w, e, t, D['open'] ? 0 : (w.d.enemies[e.defId]?.speed ?? 1), 70);
      return;
    }
    const next = (D['q'] as string[])[0];
    if (next === undefined) {
      // Hết lượt: đứng hở một nhịp rồi mới đổi trục
      if (!D['open'] && D['axisNo'] > 0 && D['sq'] === 0 && !(D['phase'] === 2 && D['sqT'] <= 0)) { D['open'] = 1; D['wait'] = par(w, 'open'); return; }
      nextStanza(w, e);
      return;
    }
    if (next === 'gap') {
      if (D['chase'] === 0) D['chase'] = par(w, 'chaseTicks');
      walk(w, e, t, par(w, 'chase'), par(w, 'gapRange') - 12);
      const near = Math.abs(cxOf(t) - cxOf(e)) <= par(w, 'gapRange') && Math.abs(feetOf(t) - feetOf(e)) < 40 && e.ground;
      if (near) {
        D['chase'] = 0;
        D['q'].shift();
        e.vx = 0;
        startAttack(w, e, 'gap');
        D['swing'] = 1;
        spareProtected(w, e);
      } else if (--D['chase'] <= 0) { D['chase'] = 0; D['q'].shift(); D['wait'] = 20; }
      return;
    }
    D['q'].shift();
    e.facing = cxOf(t) < cxOf(e) ? -1 : 1;
    if (next === 'sweep') sweep(w, e, t);
    else if (next === 'project') project(w, e, t);
    else aim(w, e);
  },
  onHit(w, e) {
    // Chưa đủ điều kiện thì trùm không ngã: trụ lại ở 1 máu và vẫn đánh tiếp
    if (e.hp <= 0 && isFinal(w) && (e.data['phase'] === 1 || !gimmickReady(w))) e.hp = clamp(1, 0, e.maxHp);
  },
  onDeath(w, e) {
    for (const id of [e.data['mark'], e.data['lens'], e.data['entry']]) { const x = w.ent(id); if (x) x.dead = true; }
  },
});

/** Trang Riêng: quét cột hoặc quét chéo (không dùng quét hàng vì hàng phủ cả bề ngang sân), và cú gạt cận chiến. */
registerSolo('boss.ds', {
  ready: (w, e) => e.data['sq'] === 0 && e.data['axisT'] <= 0 && e.data['cast'] <= 0 && !e.data['aim'] && e.state !== 'phase' && (!isFinal(w) || e.data['phase'] === 2),
  attack(w, e, t, list, rand, waited) {
    const D = e.data;
    if (waited === 0) D['solo'] = list[Math.floor(rand() * list.length)];
    if (D['solo'] === 'gap') {
      const reach = par(w, 'gapRange');
      if (Math.abs(cxOf(t) - cxOf(e)) <= reach && Math.abs(feetOf(t) - feetOf(e)) < 40 && e.ground) {
        e.vx = 0;
        e.facing = cxOf(t) < cxOf(e) ? -1 : 1;
        w.startMove(e, 'move.ds.gap');
        return w.d.moves['move.ds.gap']?.total ?? 0;
      }
      if (waited < par(w, 'chaseTicks')) { walk(w, e, t, par(w, 'chase'), reach - 12); return null; }
    }
    // Với không tới thì quét
    D['axis'] = rand() < 0.5 ? 'v' : 'd';
    D['slope'] = cxOf(t) < w.s.room.w / 2 ? -1 : 1;
    e.vx = 0;
    e.facing = cxOf(t) < cxOf(e) ? -1 : 1;
    sweep(w, e, t);
    return D['cast'];
  },
  leave(w, e, open) {
    const D = e.data;
    delete D['solo'];
    D['act'] = w.team(0).active; // người thay vào trong trang không tính là đổi trục
    D['q'] = [];
    D['cast'] = D['swing'] = D['chase'] = 0;
    D['open'] = 1;
    D['wait'] = open;
    e.move = null;
    w.setState(e, 'open');
  },
});
