/**
 * Trùm Giải tích: tiến sát một đáp án hoàn hảo.
 * Kịch bản đòn cố định (học được), không RNG. Trạng thái nằm trong e.data:
 *   st = trạng thái, t = tick trong trạng thái, i = chỉ số trong kịch bản, phase, ink (gt_ink.ts).
 * Pha 1: lao theo tiếp tuyến (đoán vận tốc), quét ngang, chia đôi nền, nhát chấm (đỡ được).
 * Pha 2 (final): cùng bộ đòn nhanh hơn một chút, đường lao để lại mực; đánh rách tờ can để tháo mực.
 */
import type { Data, Ent, MoveDef } from '../types';
import { cxOf, cyOf, feetOf, type World } from '../world';
import { approach, clamp, sign } from '../math';
import { makeHit } from '../defs';
import { registerBoss, registerSolo } from './registry';
import { inPage } from './nhot';
import { BOSS, BRIDGE, dropHazards, flyTo, hazardById, hover, isEasy, laneAt, mark, onBridge, param, ROLLER } from './gt_shared';
import { cleanSpan, clearInk, inkCount, initInk, paint, stepInk } from './gt_ink';
import './gt_roller';
import './gt_bridge';

type Atk = 'dive' | 'thrust' | 'sweep' | 'halve' | 'prop';
const SCRIPT: Record<'easy' | 'p1' | 'protect' | 'p2' | 'bridge', readonly Atk[]> = {
  easy: ['dive', 'dive', 'thrust', 'sweep', 'dive', 'halve', 'thrust'],
  p1: ['dive', 'thrust', 'sweep', 'dive', 'halve', 'thrust'],
  protect: ['dive', 'prop', 'sweep', 'thrust', 'prop', 'halve'],
  p2: ['dive', 'sweep', 'thrust', 'dive', 'halve', 'thrust'],
  bridge: ['dive', 'thrust', 'halve', 'sweep', 'thrust'],
};

const go = (d: Data, st: string): void => { d['st'] = st; d['t'] = 0; };
const p2 = (e: Ent): boolean => e.data['phase'] === 2;
/** Thời gian báo trước theo mức/pha, không bao giờ dưới `min`. */
const warnOf = (w: World, e: Ent, key: string, min: number): number =>
  Math.max(min, Math.round(param(w, key) * (isEasy(w) ? param(w, 'easyWarn') : p2(e) ? param(w, 'p2Warn') : 1)));
/** Trên cầu hội tụ người chơi phải đứng chịu trận để giữ bậc, nên mỗi đòn nhẹ hơn. */
const dmgOf = (w: World, key: string): number => Math.round(param(w, key) * (isEasy(w) ? param(w, 'easyDamage') : onBridge(w) ? param(w, 'bridgeDamage') : 1));
const thrustSlot = (w: World, e: Ent): string => (isEasy(w) ? 'thrust_easy' : onBridge(w) ? 'thrust_bridge' : p2(e) ? 'thrust2' : 'thrust');
const pose = (w: World, e: Ent, atk: string, phase: string): void => w.setState(e, `move:${BOSS}.${atk}:${phase}`);

function rest(w: World, e: Ent, ticks: number): void {
  e.data['restT'] = Math.round(ticks * (isEasy(w) ? param(w, 'easyRest') : p2(e) ? param(w, 'p2Rest') : 1));
  go(e.data, 'rest');
}
/** Bỏ đòn đang dở cùng mọi hình báo của nó (mực giữ nguyên). */
export function interrupt(w: World, e: Ent, stun: number): void {
  w.s.hazards = w.s.hazards.filter((h) => h.src !== e.id || h.moveId === `${BOSS}.ink`);
  e.move = null;
  e.stun = Math.max(e.stun, stun);
  e.vx = 0;
  w.setState(e, 'hitstun');
  rest(w, e, param(w, 'rest'));
}

// ───────── chọn đòn ─────────

function next(w: World, e: Ent, t: Ent): void {
  const d = e.data;
  const bridge = onBridge(w);
  const prop = w.ent(w.s.room.protect);
  const list = SCRIPT[bridge ? 'bridge' : prop && prop.hp > 0 ? 'protect' : isEasy(w) ? 'easy' : p2(e) ? 'p2' : 'p1'];
  let a = list[(d['i'] as number) % list.length] as Atk;
  d['i']++;
  // Người chơi đứng trên nền cao: các đòn mặt đất vô nghĩa, dùng cú lao
  if (t.ground && feetOf(t) < w.s.room.floor - 24 && a !== 'prop') a = 'dive';
  if (a === 'halve') {
    const lane = bridge ? laneAt(w, cxOf(t)) : { x: 0, w: w.s.room.w };
    if (lane.w < param(w, 'halveMinLane') || (bridge && inkCount(e) > 0)) a = 'sweep';
  }
  start(w, e, t, a);
}

function start(w: World, e: Ent, t: Ent, a: Atk): void {
  const d = e.data;
  d['hitIds'] = [];
  d['atk'] = a;
  if (a === 'thrust' || a === 'prop') { go(d, 'near'); return; }
  if (a === 'dive') {
    const D = param(w, 'diveDist');
    let side = cxOf(e) < cxOf(t) ? -1 : 1;
    if (Math.abs(clamp(cxOf(t) + side * D, 24, w.s.room.w - 24) - cxOf(t)) < D * 0.6) side = -side;
    d['hx'] = clamp(cxOf(t) + side * D, 24, w.s.room.w - 24);
    d['aim'] = warnOf(w, e, 'diveAim', 24);
    d['lock'] = warnOf(w, e, 'diveLock', 28);
    d['hz'] = w.hazard({
      shape: 'line', x: cxOf(e), y: cyOf(e), x2: cxOf(t), y2: feetOf(t) - 10, thick: param(w, 'diveThick'),
      warn: d['aim'] + d['lock'], live: param(w, 'diveTicks'), signal: 'sig.strike', style: 'dashed', src: e, moveId: `${BOSS}.dive`,
      hit: { damage: dmgOf(w, 'diveDamage'), hitstun: 24, kb: [3, 3.4], hitstop: 7, poise: 26 },
    }).id;
    pose(w, e, a, 'startup');
    go(d, 'aim');
    return;
  }
  e.facing = cxOf(t) < cxOf(e) ? -1 : 1;
  pose(w, e, a, 'startup');
  if (a === 'sweep') { d['wave'] = 0; sweepWave(w, e, t, warnOf(w, e, 'sweepWarn', 40)); go(d, 'sweep'); return; }
  const lane = laneAt(w, cxOf(t));
  const span = onBridge(w) ? lane.w : Math.min(param(w, 'halveSpan'), w.s.room.w);
  d['a'] = onBridge(w) ? lane.x : clamp(cxOf(t) - span / 2, 0, w.s.room.w - span);
  d['b'] = d['a'] + span;
  d['cut'] = 0;
  halveCut(w, e, t);
  go(d, 'halve');
}

// ───────── lao theo tiếp tuyến ─────────

/** Nơi người chơi sẽ tới sau `ticks` nếu giữ nguyên vận tốc. */
function predict(w: World, t: Ent, ticks: number): { x: number; feet: number } {
  const x = clamp(cxOf(t) + t.vx * ticks, t.w / 2, w.s.room.w - t.w / 2);
  return { x, feet: w.groundBelow(x, feetOf(t) - 2) ?? w.s.room.floor };
}

function aim(w: World, e: Ent, t: Ent): void {
  const d = e.data;
  const F = w.s.room.floor;
  const h = hazardById(w, d['hz']);
  e.facing = cxOf(t) < cxOf(e) ? -1 : 1;
  if (d['t'] < d['aim']) {
    flyTo(w, e, d['hx'], F - param(w, 'diveHeight'), 5);
    if (h) { h.x = cxOf(e) + e.vx; h.y = cyOf(e); h.x2 = cxOf(t); h.y2 = feetOf(t) - 10; }
    return;
  }
  e.vx = 0;
  hover(w, e);
  if (d['t'] === d['aim']) {
    // Nhịp gõ: đường ngắm bẻ từ chỗ người chơi ĐANG đứng sang chỗ họ SẼ tới, rồi khóa lại.
    const q = predict(w, t, d['lock'] + 1);
    d['px'] = q.x;
    d['pf'] = q.feet;
    if (h) { h.x = cxOf(e); h.y = cyOf(e); h.x2 = q.x; h.y2 = q.feet - 10; h.style = 'pulse'; }
    w.telegraphEvent('sig.strike', e.defId);
    w.cue('cue.sim.gt_tap', q.x, q.feet);
  }
  if (d['t'] >= d['aim'] + d['lock']) {
    d['x0'] = cxOf(e);
    pose(w, e, 'dive', 'active');
    w.cue('cue.sim.dash', cxOf(e), cyOf(e));
    go(d, 'dive');
    dive(w, e);
  }
}

function dive(w: World, e: Ent): void {
  const d = e.data;
  const left = param(w, 'diveTicks') - d['t'];
  e.drop = 3;
  if (left > 0) {
    e.vx = (d['px'] - cxOf(e)) / left;
    hover(w, e, (d['pf'] - feetOf(e)) / left);
    return;
  }
  e.x = clamp(d['px'] - e.w / 2, 0, w.s.room.w - e.w);
  e.y = d['pf'] - e.h;
  e.vx = 0;
  e.drop = 0;
  hover(w, e);
  w.shake(4);
  w.cue('cue.sim.rumble', d['px'], d['pf']);
  if (p2(e) && !inPage(w)) paint(w, e, d['x0'], d['px']); // trong Trang Riêng đường lao không để lại mực
  pose(w, e, 'dive', 'recovery');
  go(d, 'stuck');
}

// ───────── quét ngang ─────────

function sweepWave(w: World, e: Ent, t: Ent, warn: number): void {
  const d = e.data;
  const F = w.s.room.floor;
  const H = param(w, 'sweepH');
  const hit = { damage: dmgOf(w, 'sweepDamage'), hitstun: 20, kb: [2, 3.6] as [number, number], hitstop: 5, poise: 16 };
  const seg = (x: number, wd: number, i: number): void => {
    const h = w.hazard({ x, y: F - H, w: wd, h: H, warn: warn + i * param(w, 'sweepStep'), live: param(w, 'sweepLive'), signal: 'sig.strike', src: e, moveId: `${BOSS}.sweep`, hit });
    if (w.s.room.protect) h.hitIds.push(w.s.room.protect);
  };
  d['hitIds'] = [];
  const page = inPage(w);
  if (onBridge(w) && !page) {
    const l = laneAt(w, cxOf(t));
    seg(l.x, l.w, 0);
    d['end'] = warn + param(w, 'sweepLive') + 2;
    return;
  }
  const S = param(w, 'sweepSeg');
  const from = cxOf(e);
  const max = page ? Math.floor(w.s.room.w / 2 / S) : Infinity; // trong Trang Riêng: không phủ quá nửa sân
  let n = 0;
  if (e.facing > 0) for (let x = from; x < w.s.room.w && n < max; x += S) seg(x, Math.min(S, w.s.room.w - x), n++);
  else for (let x = from; x > 0 && n < max; x -= S) seg(Math.max(0, x - S), Math.min(S, x), n++);
  d['end'] = warn + n * param(w, 'sweepStep') + param(w, 'sweepLive') + 2;
}

function sweep(w: World, e: Ent, t: Ent): void {
  const d = e.data;
  if (d['t'] < d['end']) return;
  if (p2(e) && d['wave'] === 0) {
    d['wave'] = 1;
    sweepWave(w, e, t, 40);
    d['t'] = 0;
    return;
  }
  rest(w, e, param(w, 'sweepRest'));
}

// ───────── chia đôi nền ─────────

/** Chia [a,b] làm đôi; nửa có người chơi bật lên, nửa kia an toàn và là đoạn được chia tiếp. */
function halveCut(w: World, e: Ent, t: Ent): void {
  const d = e.data;
  const bridge = onBridge(w);
  const F = w.s.room.floor;
  const H = param(w, 'halveH');
  const mid = (d['a'] + d['b']) / 2;
  const half = (d['b'] - d['a']) / 2;
  const left = cxOf(t) < mid;
  const warn = d['cut'] === 0 ? warnOf(w, e, 'halveWarn', 48) : warnOf(w, e, 'halveWarn', 48) - 8;
  const hx = left ? d['a'] : mid;
  const sx = left ? mid : d['a'];
  const h = w.hazard({ x: hx, y: F - H, w: half, h: H, warn, live: 5, signal: 'sig.unblockable', style: 'hatch', src: e, moveId: `${BOSS}.halve`, hit: { damage: dmgOf(w, 'halveDamage'), hitstun: 24, kb: [2, 5], hitstop: 7 } });
  if (w.s.room.protect) h.hitIds.push(w.s.room.protect);
  mark(w, e, 'sig.safe', { x: sx, y: F - H, w: half, h: H }, warn);
  w.cue('cue.sim.gt_split', mid, F);
  if (!bridge) { if (left) d['a'] = mid; else d['b'] = mid; }
  d['cut']++;
  d['end'] = warn + 6;
  d['hitIds'] = [];
}

function halve(w: World, e: Ent, t: Ent): void {
  const d = e.data;
  if (d['t'] < d['end']) return;
  const cuts = onBridge(w) ? 2 : param(w, p2(e) ? 'p2HalveCuts' : 'halveCuts');
  const inside = cxOf(t) >= d['a'] && cxOf(t) <= d['b'];
  // Đã ra khỏi đoạn, hoặc nửa an toàn kế tiếp không còn chỗ sạch mực: dừng chia
  const mid = (d['a'] + d['b']) / 2;
  const room = cxOf(t) < mid ? cleanSpan(e, mid, d['b'] - mid) : cleanSpan(e, d['a'], mid - d['a']);
  if (d['cut'] < cuts && inside && room >= t.w + 8) { halveCut(w, e, t); d['t'] = 0; return; }
  rest(w, e, param(w, 'halveRest'));
}

// ───────── nhát chấm (đỡ đúng lúc được) và nhát nhắm vào vật được bảo vệ ─────────

function near(w: World, e: Ent, t: Ent): void {
  const d = e.data;
  const def = w.d.enemies[BOSS]!;
  const prop = d['atk'] === 'prop' ? w.ent(w.s.room.protect) : undefined;
  const goal = prop ?? t;
  const dx = cxOf(goal) - cxOf(e);
  const bridge = onBridge(w);
  e.facing = dx < 0 ? -1 : 1;
  const reach = prop ? 42 : def.range;
  if (bridge) flyTo(w, e, cxOf(t) - e.facing * 40, w.s.room.floor - 1, param(w, 'bridgeFly'));
  else {
    if (e.ground && feetOf(e) < feetOf(goal) - 20) e.drop = 12; // rời nền cao
    e.vx = approach(e.vx, Math.abs(dx) > reach ? def.speed * (p2(e) ? 1.2 : 1) * e.facing : 0, 0.2);
    w.setState(e, Math.abs(e.vx) > 0.2 ? 'run' : 'idle');
  }
  const level = Math.abs(feetOf(goal) - feetOf(e)) < 24;
  if (Math.abs(dx) <= reach && level && (e.ground || bridge)) {
    e.vx = 0;
    if (bridge) hover(w, e);
    const slot = prop ? 'strike_prop' : thrustSlot(w, e);
    const id = def.moves[slot] as string;
    w.startMove(e, id);
    d['mt'] = 0;
    d['brk'] = 0;
    if (prop && e.move) {
      e.move.hit.push(prop.id); // hộp đòn không tính lên vật: vật có nhịp riêng để chắn được
      const m = w.d.moves[id] as MoveDef;
      for (let i = 0; i < param(w, 'propHits'); i++) {
        w.hazard({ x: prop.x - 6, y: prop.y - 6, w: prop.w + 12, h: prop.h + 6, warn: m.startup + 4 + i * param(w, 'propGap'), signal: 'sig.strike', src: e, hit: null, moveId: id });
      }
    }
    go(d, prop ? 'prop' : 'thrust');
  } else if (d['t'] > param(w, 'approachMax')) start(w, e, t, 'dive'); // chạy mãi thì bị đoán đường
}

function inMove(w: World, e: Ent): void {
  const d = e.data;
  const m = w.move(e);
  if (onBridge(w)) hover(w, e);
  if (m && e.move) {
    d['mt'] = e.move.t;
    if (d['st'] !== 'prop') return;
    const k = (e.move.t - m.startup - 3) / param(w, 'propGap');
    if (e.move.contact === 1) {
      if (e.move.t === m.startup + 1) w.s.hazards = w.s.hazards.filter((h) => h.src !== e.id || h.moveId !== m.id);
      return; // có người đứng ra đỡ
    }
    const prop = w.ent(w.s.room.protect);
    if (prop && prop.hp > 0 && k >= 0 && k < param(w, 'propHits') && Number.isInteger(k)) {
      w.pending.push({ src: null, owner: e, team: e.team, target: prop, hit: makeHit({ damage: 10 }), moveId: m.id, scale: 1, dir: e.facing, cx: cxOf(e), cy: cyOf(e), depth: 0, echo: false, melee: false, tags: [] });
    }
    return;
  }
  // Chiêu hết giữa chừng = bị đỡ đúng lúc: phần thưởng là khoảng hở dài
  const id = w.d.enemies[BOSS]!.moves[d['st'] === 'prop' ? 'strike_prop' : thrustSlot(w, e)] as string;
  const parried = d['mt'] < (w.d.moves[id] as MoveDef).total - 1;
  rest(w, e, param(w, parried ? 'parryRest' : 'rest'));
}

// ───────── vòng chính ─────────

function phaseCheck(w: World, e: Ent): void {
  const d = e.data;
  if (d['phase'] !== 1) return;
  const early = w.spec.boss?.tier !== 'final'; // mức khó cao: lần chạm trán đầu đã lộ bài pha 2
  if (early && !(w.d.enemies[BOSS]?.params['extra'] ?? 0)) return;
  const far = onBridge(w) && (w.s.room.gimmick['k'] ?? 0) >= param(w, 'bridgePhaseStep');
  if (e.hp > e.maxHp * (early ? 0.8 : param(w, 'phaseAt')) && !far) return;
  d['phase'] = 2;
  d['i'] = 0;
  w.events.push({ type: 'phase', tick: w.s.tick, bossId: e.defId, phase: 2 });
  w.cue('cue.sim.gt_phase', cxOf(e), cyOf(e));
  w.shake(6);
  if (d['st'] === 'rest' || d['st'] === 'near' || d['st'] === 'stuck') go(d, 'phase');
}

/** Một lượt đòn chỉ trúng mỗi người một lần dù có nhiều mảng vùng. */
function shareHits(w: World, e: Ent): void {
  const id = `${BOSS}.${e.data['atk']}`;
  const all = e.data['hitIds'] as number[];
  const own = w.s.hazards.filter((h) => h.src === e.id && h.moveId === id);
  for (const h of own) for (const x of h.hitIds) if (!all.includes(x)) all.push(x);
  if (all.length) for (const h of own) for (const x of all) if (!h.hitIds.includes(x)) h.hitIds.push(x);
}

registerBoss(BOSS, {
  alwaysTick: true,
  init(w, e) {
    if (w.spec.boss?.tier === 'final') e.hp = e.maxHp = param(w, 'hpFinal');
    if (isEasy(w)) e.hp = e.maxHp = Math.round(e.maxHp * param(w, 'easyHp'));
    Object.assign(e.data, { phase: 1, st: 'rest', t: 0, i: 0, restT: 50, atk: 'dive', hitIds: [], hz: 0, mt: 0, brk: 0 });
    initInk(e);
  },
  tick(w, e) {
    const d = e.data;
    d['t']++;
    phaseCheck(w, e);
    stepInk(w, e);
    shareHits(w, e);
    const t = w.nearestFoe(e);
    const bridge = onBridge(w);
    if (!t) { // không còn ai để ngắm: dừng, không để sót hình báo
      e.vx = approach(e.vx, 0, 0.3);
      if (bridge) hover(w, e);
      if (d['st'] !== 'rest') { dropHazards(w, w.s.hazards.filter((h) => h.src === e.id && h.moveId !== `${BOSS}.ink`).map((h) => h.id)); rest(w, e, param(w, 'rest')); }
      return;
    }
    switch (d['st']) {
      case 'aim': aim(w, e, t); return;
      case 'dive': dive(w, e); return;
      case 'near': near(w, e, t); return;
      case 'thrust': case 'prop': inMove(w, e); return;
      default: break;
    }
    // Các trạng thái còn lại đứng tại chỗ
    e.vx = approach(e.vx, 0, 0.3);
    if (bridge) hover(w, e);
    if (d['st'] === 'sweep') sweep(w, e, t);
    else if (d['st'] === 'halve') halve(w, e, t);
    else if (d['st'] === 'stuck') { if (d['t'] >= param(w, 'diveStuck') * (isEasy(w) ? param(w, 'easyRest') : 1)) rest(w, e, param(w, 'rest') * 0.35); }
    else if (d['st'] === 'phase') { pose(w, e, 'phase', 'startup'); if (d['t'] >= param(w, 'phaseTicks')) next(w, e, t); }
    else {
      w.setState(e, 'idle');
      if (bridge && d['t'] > d['restT'] * 0.5) { // lùi về nửa quãng còn lại tới cửa
        const gx = w.s.room.gimmick['bossX'] as number | undefined;
        if (gx !== undefined) flyTo(w, e, gx, w.s.room.floor - 6, param(w, 'bridgeFly'));
      }
      if (e.vx === 0) e.facing = sign(cxOf(t) - cxOf(e));
      if (d['t'] >= d['restT']) next(w, e, t);
    }
  },
  onHit(w, e, p, damage) {
    const d = e.data;
    if (d['st'] !== 'prop' || !e.move || e.hp <= 0 || p.team !== 0) return;
    if (e.move.t >= (w.d.moves[e.move.id] as MoveDef).startup) return;
    d['brk'] += damage;
    if (d['brk'] < param(w, 'propBreak')) return;
    interrupt(w, e, param(w, 'propStun')); // đánh đủ mạnh lúc nó lấy đà thì cứu được vật
    w.cue('cue.sim.gt_break', cxOf(e), cyOf(e));
  },
  onDeath: (w, e) => clearInk(w, e),
  outcome(w, e, B) {
    if (B.gimmick === BRIDGE && w.s.room.gimmick['done']) return 'win';
    return e.hp <= 0 || (B.tier === 'skirmish' && e.hp <= e.maxHp * param(w, 'retreatAt')) ? 'win' : null;
  },
});

/**
 * Trang Riêng: cú lao theo tiếp tuyến, quét ngang nửa sân, nhát chấm. Bản nhẹ: không để lại mực, không quét đợt hai, không chia đôi nền.
 * Lao là đòn nhiều nhịp nên chạy trong `step`; e.data.solo = đòn đang ra, soloLeft để biết có bị ngắt giữa chừng không.
 */
registerSolo(BOSS, {
  ready: (w, e) => e.data['st'] === 'rest' && !(w.s.room.gimmick['hop'] > 0) && (w.spec.boss?.tier !== 'final' || p2(e)),
  due: (w) => onBridge(w) && (w.s.room.gimmick['k'] ?? 0) >= param(w, 'bridgePageStep'), // qua cầu là thắng, máu trùm có thể không bao giờ xuống mốc
  scene: (h) => h.moveId === `${BOSS}.ink` || h.moveId === `${ROLLER}.roll`,
  aloft: onBridge,
  hover: (w, e) => hover(w, e),
  begin: (w, e) => clearInk(w, e),
  attack(w, e, t, list, rand, waited) {
    const d = e.data;
    if (waited === 0) d['solo'] = list[Math.floor(rand() * list.length)];
    let a = d['solo'] as Atk;
    const gap = Math.abs(cxOf(t) - cxOf(e));
    // Người chơi trên bệ, hoặc ngoài tầm quét: chỉ cú lao là còn nghĩa
    if (a === 'sweep' && (feetOf(t) < w.s.room.floor - 24 || gap > w.s.room.w / 2 - 20)) a = 'dive';
    if (a === 'thrust') {
      const def = w.d.enemies[BOSS]!;
      if (gap <= def.range && Math.abs(feetOf(t) - feetOf(e)) < 24 && e.ground) {
        const id = def.moves[thrustSlot(w, e)] as string;
        e.vx = 0;
        e.facing = sign(cxOf(t) - cxOf(e));
        w.startMove(e, id);
        return (w.d.moves[id] as MoveDef).total;
      }
      if (waited < param(w, 'approachMax')) {
        e.facing = sign(cxOf(t) - cxOf(e));
        e.vx = approach(e.vx, gap > def.range - 8 ? def.speed * e.facing : 0, 0.2);
        w.setState(e, Math.abs(e.vx) > 0.2 ? 'run' : 'idle');
        return null;
      }
      a = 'dive';
    }
    d['solo'] = a;
    start(w, e, t, a);
    const n = a === 'dive' ? d['aim'] + d['lock'] + param(w, 'diveTicks') + param(w, 'diveStuck') : d['end'] + param(w, 'sweepRest');
    d['soloLeft'] = n;
    return n;
  },
  step(w, e, t, left) {
    const d = e.data;
    // Nhát chấm chạy bằng khung chiêu; đòn bị ngắt vì choáng thì thôi luôn
    const cutOff = left < d['soloLeft'] - 2;
    d['soloLeft'] = left;
    if (cutOff && d['solo'] !== '') { d['solo'] = ''; dropHazards(w, w.s.hazards.filter((h) => h.src === e.id).map((h) => h.id)); }
    d['t']++;
    shareHits(w, e);
    if (d['solo'] === 'dive' && d['st'] === 'aim') aim(w, e, t);
    else if (d['solo'] === 'dive' && d['st'] === 'dive') dive(w, e);
    else e.vx = approach(e.vx, 0, 0.3);
  },
  leave(w, e, open) {
    const d = e.data;
    const g = w.s.room.gimmick;
    delete d['solo'];
    delete d['soloLeft'];
    e.move = null;
    e.drop = 0;
    d['restT'] = open;
    go(d, 'rest');
    w.setState(e, 'idle');
    // Hình báo của phòng đã bị bỏ lúc gấp trang: con lăn chạy lượt mới từ đầu, bậc cầu sắp tan được báo lại
    if (Array.isArray(g['hz'])) g['hz'] = [];
    for (const s of (g['steps'] ?? []) as { on: boolean; n: number; fade: number }[]) if (s.on && s.fade) { s.fade = 0; s.n = param(w, 'stepFade') + 1; }
  },
});
