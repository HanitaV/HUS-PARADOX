/** Pha 2 của Giải tích: mực tích dần dưới đường lao như diện tích dưới đường cong; đánh rách tờ can ở mép để tháo cả mảng. */
import type { Ent } from '../types';
import { cxOf, type World } from '../world';
import { clamp } from '../math';
import { BOSS, dropHazards, hazardById, laneAt, mark, onBridge, param } from './gt_shared';

const TAB = 'prop.gt.to_can';
interface Blot { x: number; w: number; hz: number }
/** e.data.ink: { blots, tab, runX, runW, wait, clean: [x, w, tick còn lại][], beat }. Mọi đồng hồ đếm theo tick của trùm: nó bị chậm thì chậm theo. */
interface Ink { blots: Blot[]; tab: number; runX: number; runW: number; wait: number; clean: [number, number, number][]; beat: number }

export function initInk(e: Ent): void {
  e.data['ink'] = { blots: [], tab: 0, runX: 0, runW: 0, wait: 0, clean: [], beat: 0 } satisfies Ink;
}
const inkOf = (e: Ent): Ink => e.data['ink'] as Ink;
export const inkCount = (e: Ent): number => inkOf(e).blots.length;
/** Bề ngang nền sạch liên tục dài nhất trong [x, x+w]. */
export function cleanSpan(e: Ent, x: number, wd: number): number {
  let at = x;
  let best = 0;
  for (const b of [...inkOf(e).blots].sort((p, q) => p.x - q.x)) {
    if (b.x + b.w <= x || b.x >= x + wd) continue;
    best = Math.max(best, b.x - at);
    at = Math.max(at, b.x + b.w);
  }
  return Math.max(best, x + wd - at);
}

function blot(w: World, e: Ent, x: number, wd: number, h: number): void {
  const F = w.s.room.floor;
  const hz = w.hazard({
    x, y: F - h, w: wd, h, warn: param(w, 'inkWarn'), live: 1_000_000, signal: 'sig.zone', src: e, moveId: `${BOSS}.ink`,
    hit: { damage: param(w, 'inkDamage'), hitstun: 6, kb: [0, 0], hitstop: 1, poise: 4 },
  });
  if (w.s.room.protect) hz.hitIds.push(w.s.room.protect);
  inkOf(e).blots.push({ x, w: wd, hz: hz.id });
}

/** Tô nền dưới quãng [x0, x1]; càng gần đỉnh đường cong (x0) cột mực càng cao. */
export function paint(w: World, e: Ent, x0: number, x1: number): void {
  const I = inkOf(e);
  const max = param(w, w.spec.boss?.gimmick ? 'inkMaxGimmick' : 'inkMax');
  if (I.blots.length >= max) return;
  if (onBridge(w)) {
    // Bậc hẹp: chỉ một dải ở mép xa, luôn chừa hơn nửa bậc
    const lane = laneAt(w, x1);
    if (I.blots.length || lane.w < param(w, 'halveMinLane')) return;
    const wd = Math.min(24, lane.w * 0.3);
    blot(w, e, lane.x + lane.w - wd, wd, 12);
  } else {
    const C = param(w, 'inkCell');
    const dir = x1 < x0 ? -1 : 1;
    const n = Math.ceil(Math.abs(x1 - x0) / C);
    for (let i = 0; i <= n && I.blots.length < max; i++) {
      const c = clamp(Math.floor((x1 - dir * i * C) / C) * C, 0, w.s.room.w - C);
      if (I.blots.some((b) => b.x === c) || I.clean.some((k) => c < k[0] + k[1] && c + C > k[0])) continue;
      blot(w, e, c, C, 10 + Math.min(i, 2) * 6);
    }
  }
  w.cue('cue.sim.gt_ink', x1, w.s.room.floor);
}

/** Bậc cầu tan hoặc trùm bị hạ: bỏ hết mực và tờ can. */
export function clearInk(w: World, e: Ent): void {
  const I = inkOf(e);
  dropHazards(w, I.blots.map((b) => b.hz));
  const t = w.ent(I.tab);
  if (t) t.dead = true;
  initInk(e);
}

export function stepInk(w: World, e: Ent): void {
  const I = inkOf(e);
  if (++I.beat % param(w, 'inkEvery') === 0) for (const b of I.blots) { const h = hazardById(w, b.hz); if (h) h.hitIds = h.hitIds.filter((id) => id === w.s.room.protect); }
  I.clean = I.clean.filter((c) => --c[2] > 0);
  if (I.wait > 0) I.wait--;
  if (I.tab) {
    const t = w.ent(I.tab);
    if (t && !t.dead && t.hp > 0) return;
    // Rách: cả mảng mực bong ra, chỗ đó sạch một lúc
    const gone = I.blots.filter((b) => b.x < I.runX + I.runW && b.x + b.w > I.runX);
    dropHazards(w, gone.map((b) => b.hz));
    I.blots = I.blots.filter((b) => !gone.includes(b));
    const T = param(w, 'inkClean');
    I.clean.push([I.runX, I.runW, T]);
    mark(w, e, 'sig.safe', { x: I.runX, y: w.s.room.floor - 8, w: I.runW, h: 8 }, Math.round(T / 2), 'pulse');
    w.cue('cue.sim.gt_tear', I.runX + I.runW / 2, w.s.room.floor);
    I.tab = 0;
    I.wait = param(w, 'inkTabWait');
    return;
  }
  if (I.wait > 0 || I.blots.length < (onBridge(w) ? 1 : 2)) return;
  // Tờ can mọc ở mép ngoài của mảng rộng nhất, phía nền sạch
  let bx = 0;
  let bw = 0;
  let x = 0;
  let wd = 0;
  for (const b of [...I.blots].sort((p, q) => p.x - q.x)) {
    if (wd && b.x <= x + wd + 1) wd = b.x + b.w - x;
    else { x = b.x; wd = b.w; }
    if (wd > bw) { bx = x; bw = wd; }
  }
  const lane = laneAt(w, bx + bw / 2);
  const p = w.player();
  const left = bx - 12 > lane.x + 8;
  const right = bx + bw + 12 < lane.x + lane.w - 8;
  const at = left && (!right || (p && cxOf(p) < bx + bw / 2)) ? bx - 12 : right ? bx + bw + 12 : bx + bw / 2;
  I.tab = w.spawn(TAB, e.team, at, w.s.room.floor, { owner: e.id }).id;
  I.runX = bx;
  I.runW = bw;
}
