/**
 * Trùm Xác suất thống kê. "Chỉ nghe những người còn ở lại; ghế trống xuất hiện sau mỗi lượt lấy mẫu."
 * Pha 1: lấy mẫu (cột xác suất) → gõ bút (đỡ được) → lấy mẫu → lao tới trung bình.
 * Pha 2 (final): tự nhân thành các bản trùng nối dây; còn bản trùng thì đánh trùm không ăn thua.
 * Kết quả mỗi cột quyết ngay lúc tạo; cột trúng luôn qua sig.certain đủ `certain` tick trước khi nổ.
 */
import type { Ent, EnemyDef } from '../types';
import { cxOf, cyOf, feetOf, overlap, type World } from '../world';
import { approach, clamp } from '../math';
import { registerBoss, registerSolo } from './registry';
import { soak } from './nhot';
import { CHAIR, clearSample, COPY, expose, fillSeat, link, mergeCopy, num, pendingGoal, SAMPLE, SEATED, setSignal, settle, slow, struck, unlink } from './xs_common';
import './xs_gimmicks';

interface Tile { x: number; h: number; p: number; hit: boolean }
type Act = 'rest' | 'sample' | 'strike' | 'mean' | 'stagger';
const PATTERN: readonly Act[] = ['sample', 'strike', 'sample', 'mean'];

// ───────── Lấy mẫu ─────────

/** Điểm giữa của phân phối: người chơi, đôi khi là vật đang giữ (skirmish) hoặc chỗ đông (C2). */
function focus(w: World, e: Ent, t: Ent): { x: number; exact: boolean } {
  const n = e.data['samples'] as number;
  const prop = w.ent(w.s.room.protect);
  if (prop && prop.hp > 0 && n % 2 === 0) return { x: cxOf(prop), exact: true };
  const crowd = pendingGoal(w) ? w.objects(-1, SEATED) : [];
  if (crowd.length && n % 3 === 0) return { x: crowd.reduce((s, c) => s + cxOf(c), 0) / crowd.length, exact: true };
  return { x: cxOf(t), exact: false };
}

function startSample(w: World, e: Ent, t: Ent): void {
  const D = e.data;
  D['samples']++;
  const n = num(w, 'tiles');
  const W = num(w, 'tileW');
  const half = (n - 1) / 2;
  const f = focus(w, e, t);
  const c = f.x + (f.exact ? 0 : (w.randInt(3) - 1) * W);
  const twin = !f.exact && w.randInt(3) === 0; // phân phối hai đỉnh
  const g = w.s.room.gimmick;
  const mul = 1 - num(w, 'spread') * ((g['xsSpread'] ?? 0) as number);
  const tiles: Tile[] = [];
  for (let k = -half; k <= half; k++) {
    const x = c + (k - 0.5) * W;
    if (x + W <= 0 || x >= w.s.room.w) continue;
    const far = Math.min(3, twin ? Math.abs(Math.abs(k) - 2) : Math.abs(k));
    const p = Math.round(num(w, `p${far}`) * mul * 20) / 20; // hiện sao thì gieo đúng vậy
    tiles.push({ x, h: num(w, 'barBase') + num(w, 'barGain') * p, p, hit: w.rand() < p });
  }
  D['tiles'] = tiles;
  D['volley'] = 0;
  D['vt'] = 0;
  D['volleys'] = Math.min(num(w, 'maxVolleys'), 1 + (w.d.enemies[e.defId]?.params['extra'] ?? 0) + ((g['xsDeps'] ?? 0) as number) + w.objects(1, COPY).length);
}

/** Một loạt cột. Loạt lặp dùng lại đúng kết quả của loạt đầu: cùng một nguồn thì không cho thông tin mới. */
function castVolley(w: World, e: Ent, warn: number, damage: number): void {
  const F = w.s.room.floor;
  for (const q of e.data['tiles'] as Tile[]) {
    w.hazard({
      x: q.x, y: F - q.h, w: num(w, 'tileW'), h: q.h, warn, live: num(w, 'sampleLive'), signal: 'sig.probable', style: q.p >= 0.5 ? 'hatch' : 'dashed',
      probability: q.p, willHit: q.hit, certainAt: num(w, 'certain'), src: e, moveId: SAMPLE, hit: { damage, hitstun: 18, kb: [2, 2.4], hitstop: 5, poise: 18 },
    });
  }
}

/** true khi xong cả lượt. */
function stepSample(w: World, e: Ent, t: Ent): boolean {
  const D = e.data;
  const first = D['volley'] === 0;
  const warn = num(w, first ? 'sampleWarn' : 'echoWarn');
  if (D['vt'] === 0) castVolley(w, e, warn, num(w, first ? 'sampleDamage' : 'echoDamage'));
  const lock = warn - num(w, 'certain');
  // Ba nhịp gõ đều, nhịp thứ tư hụt: đúng lúc các cột chốt kết quả
  const beat = Math.floor(lock / 3);
  if (first && D['vt'] < beat * 3 && D['vt'] % beat === 0) w.cue('cue.sim.xs_tap', cxOf(e), cyOf(e));
  if (D['vt'] === lock) {
    w.cue('cue.sim.xs_missed_beat', cxOf(e), cyOf(e));
    if (first) { D['seatX'] = cxOf(t); D['seatY'] = feetOf(t); }
  }
  if (++D['vt'] <= warn + num(w, 'sampleLive')) return false;
  D['vt'] = 0;
  if (++D['volley'] < D['volleys']) return false;
  leaveChair(w, t, D['seatX'], D['seatY']);
  return true;
}

/** Ghế trống mọc ở chỗ người chơi vừa đứng; còn đứng đó thì ghế mọc lệch sang bên. */
function leaveChair(w: World, t: Ent, x: number, y: number): void {
  const away = num(w, 'chairAway');
  if (Math.abs(x - cxOf(t)) < 30) x = cxOf(t) + (cxOf(t) < w.s.room.w / 2 ? away : -away);
  x = clamp(x, 16, w.s.room.w - 16);
  const c = w.spawn(CHAIR, -1, x, w.groundBelow(x, y - 4) ?? w.s.room.floor);
  w.cue('cue.sim.xs_chair', cxOf(c), feetOf(c));
}

// ───────── Trung bình ─────────

function remember(w: World, e: Ent, t: Ent): void {
  // Đếm theo tick của chính trùm: lấy mốc theo tick thật thì lúc nó bị chậm cổng có thể đóng đúng mọi mốc
  if (++e.data['histT'] < num(w, 'meanEvery')) return;
  e.data['histT'] = 0;
  const h = e.data['hist'] as number[];
  h.push(cxOf(t));
  if (h.length > num(w, 'meanSpan')) h.shift();
}
function startMean(w: World, e: Ent, t: Ent): void {
  const h = e.data['hist'] as number[];
  const half = num(w, 'meanW') / 2;
  const x = clamp(h.length ? h.reduce((a, b) => a + b, 0) / h.length : cxOf(t), half, w.s.room.w - half);
  const id = w.d.enemies[e.defId]?.moves['mean'] as string;
  const m = w.d.moves[id]!;
  e.data['mx'] = x;
  e.facing = x < cxOf(e) ? -1 : 1;
  w.startMove(e, id);
  const F = feetOf(e);
  const warn = m.startup + m.active - 2;
  w.hazard({ shape: 'line', x: cxOf(e), y: F - 8, x2: x, y2: F - 8, warn: m.startup, signal: 'sig.strike', src: e, moveId: id });
  w.hazard({ x: x - half, y: F - num(w, 'meanH'), w: half * 2, h: num(w, 'meanH'), warn, live: 4, signal: 'sig.strike', src: e, moveId: 'xs.mean', hit: { damage: num(w, 'meanDamage'), hitstun: 22, kb: [3, 3], hitstop: 7, poise: 26 } });
  w.cue('cue.sim.xs_mean', x, F);
}
function stepMean(w: World, e: Ent): void {
  const r = e.move;
  const m = w.move(e);
  if (!r || !m || r.id !== w.d.enemies[e.defId]?.moves['mean']) return;
  const left = m.startup + m.active - r.t;
  if (r.t >= m.startup && left > 0) e.vx = ((e.data['mx'] as number) - cxOf(e)) / left;
  else if (left === 0) e.vx = 0;
}

// ───────── Pha 2: bản trùng ─────────

function castCopies(w: World, e: Ent): void {
  const gap = num(w, 'copyGap');
  const n = num(w, w.spec.boss?.gimmick ? 'copiesGimmick' : 'copies');
  const spots = [-gap, gap, -gap * 1.8, gap * 1.8, -gap * 2.6, gap * 2.6].map((o) => cxOf(e) + o).filter((x) => x > 30 && x < w.s.room.w - 30).slice(0, n);
  for (const x of spots) w.spawn(COPY, 1, x, feetOf(e), { owner: e.id, facing: x < cxOf(e) ? 1 : -1 });
  e.data['sealed'] = true;
  e.data['open'] = 0;
  e.inv = 40; // dài hơn choáng khi bị đỡ, để lớp bản trùng không hở giữa chừng
  setSignal(e, null);
  w.cue('cue.sim.xs_copies', cxOf(e), cyOf(e));
}

function stepCopies(w: World, e: Ent): void {
  if (!e.data['sealed']) return;
  e.inv = 40;
  const p = w.player();
  const copies = w.objects(1, COPY);
  for (const c of copies) {
    if (c.dead) continue;
    c.vx = slow(c.vx, 0.1);
    if (struck(c) && p) {
      const dx = cxOf(c) - cxOf(p);
      c.vx = num(w, 'push') * (Math.abs(dx) < 14 ? p.facing : dx < 0 ? -1 : 1);
      c.data['push'] = num(w, 'pushTicks');
    }
    if ((c.data['push'] ?? 0) > 0) {
      c.data['push']--;
      if (overlap(c, e) || copies.some((o) => o !== c && !o.dead && overlap(o, c))) { mergeCopy(w, e, c); continue; }
    } else if (Math.abs(cxOf(e) - cxOf(c)) > num(w, 'leash')) c.vx = cxOf(e) < cxOf(c) ? -0.6 : 0.6;
    c.x = clamp(c.x, 26, w.s.room.w - 26 - c.w);
    link(w, e.data, `c${c.id}`, { x: cxOf(e), y: cyOf(e) }, { x: cxOf(c), y: cyOf(c) }, e.data['act'] === 'sample');
  }
  // Khôi phục mẫu thiếu: một ghế trống được tính thì một bản trùng hết chỗ
  for (const s of w.objects(-1, CHAIR)) {
    if (!fillSeat(w, s, num(w, 'seatHold'))) continue;
    s.dead = true;
    w.cue('cue.sim.xs_seat', cxOf(s), cyOf(s));
    const c = w.objects(1, COPY)[0];
    if (c) mergeCopy(w, e, c);
  }
  if (!w.objects(1, COPY).length) expose(w, e, num(w, 'open'), num(w, 'stagger'));
}

// ───────── Não ─────────

function next(w: World, e: Ent): void {
  const D = e.data;
  // Đã chạm mốc Trang Riêng thì khoan nhân bản: gấp trang xong mới tới
  const N = w.s.room.nhot;
  const due = N?.step === 'cho' && e.hp <= N.mark;
  if (D['phase'] === 2 && !D['sealed'] && D['open'] === 0 && !due) castCopies(w, e);
  D['act'] = 'rest';
  D['t'] = num(w, D['phase'] === 2 ? 'rest2' : 'rest1');
}

function walk(w: World, e: Ent, t: Ent, reach: number): void {
  const d = w.d.enemies[e.defId] as EnemyDef;
  const dx = cxOf(t) - cxOf(e);
  e.facing = dx < 0 ? -1 : 1;
  e.vx = approach(e.vx, Math.abs(dx) > reach ? d.speed * e.facing : 0, 0.1);
  w.setState(e, Math.abs(e.vx) > 0.2 ? 'run' : 'idle');
}

registerBoss('boss.xs', {
  alwaysTick: true,
  init(w, e) {
    if (w.spec.boss?.tier === 'final') e.hp = e.maxHp = num(w, 'hpFinal');
    Object.assign(e.data, { phase: 1, act: 'rest', t: num(w, 'rest1'), i: 0, samples: 0, hist: [], histT: 0, sealed: false, open: 0, tiles: [], volley: 0, vt: 0, volleys: 1, seatX: 0, seatY: 0, mx: 0, hitting: false, links: {} });
  },
  tick(w, e) {
    const D = e.data;
    const d = w.d.enemies[e.defId] as EnemyDef;
    settle(w);
    const t = w.nearestFoe(e);
    if (!t) { e.vx = approach(e.vx, 0, 0.2); return; }
    remember(w, e, t);
    if (D['open'] > 0 && --D['open'] === 0) setSignal(e, null);
    if (D['phase'] === 1 && w.spec.boss?.tier === 'final' && e.hp <= e.maxHp * num(w, 'phase2At')) {
      D['phase'] = 2;
      e.move = null;
      clearSample(w);
      w.events.push({ type: 'phase', tick: w.s.tick, bossId: e.defId, phase: 2 });
      castCopies(w, e);
      D['act'] = 'rest';
      D['t'] = num(w, 'rest2');
    }
    stepCopies(w, e);
    for (const s of w.objects(-1, CHAIR)) setSignal(s, D['sealed'] ? 'sig.objective' : 'sig.safe');
    if (e.move) { stepMean(w, e); return; }
    switch (D['act'] as Act) {
      case 'stagger':
        e.vx = approach(e.vx, 0, 0.2);
        w.setState(e, 'stagger');
        if (--D['t'] <= 0) next(w, e);
        break;
      case 'rest': {
        walk(w, e, t, d.range);
        if (--D['t'] > 0) break;
        const act = PATTERN[D['i'] % PATTERN.length] as Act;
        D['i']++;
        D['act'] = act;
        D['t'] = num(w, 'approach');
        D['hitting'] = false;
        e.vx = 0;
        if (act === 'sample') startSample(w, e, t);
        else if (act === 'mean') startMean(w, e, t);
        break;
      }
      case 'sample':
        e.vx = approach(e.vx, 0, 0.2);
        w.setState(e, 'cast');
        if (stepSample(w, e, t)) next(w, e);
        break;
      case 'strike':
        if (D['hitting'] || --D['t'] <= 0) { next(w, e); break; }
        walk(w, e, t, d.range - 10);
        if (Math.abs(cxOf(t) - cxOf(e)) > d.range) break;
        D['hitting'] = true;
        e.vx = 0;
        w.startMove(e, d.moves['attack'] as string);
        break;
      case 'mean':
        next(w, e);
        break;
    }
  },
  onHit(w, e, p, damage) {
    const D = e.data;
    if (D['open'] > 0) e.hp = Math.max(0, e.hp - soak(w, e, p.moveId, Math.round(damage * (num(w, 'openMul') - 1)))); // qua soak để không vượt mốc kẹp máu của Trang Riêng
    if (w.spec.boss?.tier !== 'final') return;
    if (D['phase'] === 1) { e.hp = Math.max(e.hp, Math.floor(e.maxHp * num(w, 'phase2At'))); return; } // không ai bỏ qua được pha 2
    if (e.hp > 0 || !pendingGoal(w)) return;
    // Còn việc riêng của tuyến: nó đếm lại từ mẫu cũ và đứng dậy
    e.hp = Math.round(e.maxHp * num(w, 'recount'));
    e.move = null;
    clearSample(w);
    castCopies(w, e);
    D['act'] = 'rest';
    D['t'] = num(w, 'rest2');
    w.cue('cue.sim.xs_recount', cxOf(e), cyOf(e));
  },
  onDeath(w, e) {
    for (const c of w.objects(1, COPY)) { unlink(w, e.data, `c${c.id}`); c.dead = true; }
  },
});

/**
 * Trang Riêng: lấy mẫu một loạt (hẹp hơn, chỉ phủ dưới nửa sân, không để lại ghế) và gõ bút. Gieo bằng dòng riêng của trang.
 * Trận cuối chỉ bắt đầu khi lớp bản trùng đã mất, vì còn bản trùng thì trùm không mất máu.
 */
const PAGE_TILES = 5;
registerSolo('boss.xs', {
  ready: (w, e) => {
    const D = e.data;
    return (D['act'] === 'rest' || D['act'] === 'stagger') && !D['sealed'] && !w.objects(1, COPY).length && (w.spec.boss?.tier !== 'final' || D['phase'] === 2);
  },
  attack(w, e, t, list, rand, waited) {
    const D = e.data;
    const d = w.d.enemies[e.defId] as EnemyDef;
    if (waited === 0) D['solo'] = list[Math.floor(rand() * list.length)];
    if (D['solo'] === 'strike') {
      if (Math.abs(cxOf(t) - cxOf(e)) <= d.range && Math.abs(feetOf(t) - feetOf(e)) < 40 && e.ground) {
        const id = d.moves['attack'] as string;
        e.vx = 0;
        e.facing = cxOf(t) < cxOf(e) ? -1 : 1;
        w.startMove(e, id);
        return w.d.moves[id]?.total ?? 0;
      }
      if (waited < num(w, 'approach')) { walk(w, e, t, d.range - 10); return null; }
      D['solo'] = 'sample'; // với không tới thì lấy mẫu
    }
    const W = num(w, 'tileW');
    const half = (PAGE_TILES - 1) / 2;
    const c = cxOf(t) + (Math.floor(rand() * 3) - 1) * W;
    const tiles: Tile[] = [];
    for (let k = -half; k <= half; k++) {
      const x = c + (k - 0.5) * W;
      if (x + W <= 0 || x >= w.s.room.w) continue;
      const p = num(w, `p${Math.min(3, Math.abs(k))}`);
      tiles.push({ x, h: num(w, 'barBase') + num(w, 'barGain') * p, p, hit: rand() < p });
    }
    D['tiles'] = tiles;
    e.vx = 0;
    e.facing = cxOf(t) < cxOf(e) ? -1 : 1;
    w.setState(e, 'cast');
    castVolley(w, e, num(w, 'sampleWarn'), num(w, 'sampleDamage'));
    return num(w, 'sampleWarn') + num(w, 'sampleLive') + 2;
  },
  step(w, e, _t, left) {
    e.vx = approach(e.vx, 0, 0.2);
    settle(w); // mỗi loạt chỉ trúng một lần, như ngoài phòng
    if (e.data['solo'] !== 'sample') return;
    // Ba nhịp gõ, nhịp thứ tư hụt: cùng tiếng với ngoài phòng
    const lock = num(w, 'sampleWarn') - num(w, 'certain');
    const at = num(w, 'sampleWarn') + num(w, 'sampleLive') + 1 - left;
    const beat = Math.floor(lock / 3);
    if (at < beat * 3 && at % beat === 0) w.cue('cue.sim.xs_tap', cxOf(e), cyOf(e));
    if (at === lock) w.cue('cue.sim.xs_missed_beat', cxOf(e), cyOf(e));
  },
  leave(w, e, open) {
    const D = e.data;
    delete D['solo'];
    D['tiles'] = [];
    D['volley'] = D['vt'] = 0;
    D['hitting'] = false;
    D['hist'] = [];
    D['act'] = 'stagger';
    D['t'] = open;
    if (D['phase'] === 2) { D['open'] = Math.max(D['open'], open); setSignal(e, 'sig.objective'); } // hết thưởng mới nhân bản lại
    e.move = null;
    w.setState(e, 'stagger');
  },
});
