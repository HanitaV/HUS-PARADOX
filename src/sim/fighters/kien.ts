/**
 * Kiên (UET, chỉ ở Đối kháng): cắm loa rồi biến đoạn dây giữa mình và loa thành đòn.
 * Đường nào cũng hiện trước ít nhất params.warn tick. Bị ngắt chiêu khi đường còn đang báo thì đường tắt.
 */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent, HitDef, MoveDef } from '../types';
import { cxOf, feetOf, type World } from '../world';
import { hazardHits } from '../objects';
import { clamp } from '../math';
import { aheadOf, ready } from './shared';

const HORN = 'obj.kien_loa';
const CHEST = 16;
type Pt = [number, number];
const P = (w: World, k: string): number => w.d.fighters['kien']?.params[k] ?? 0;
const hornPt = (o: Ent): Pt => [cxOf(o), feetOf(o) - CHEST];
const mePt = (e: Ent): Pt => [cxOf(e), feetOf(e) - CHEST];
const span = (a: Pt, b: Pt): number => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const hitOf = (w: World, damage: number, over: Partial<HitDef> = {}): HitDef => ({ ...(w.d.objects['obj.kien_line']?.hit as HitDef), damage, ...over });
const lineDmg = (w: World, k: string): number => w.d.objects['obj.kien_line']?.params[k] ?? 0;

function horn(w: World, e: Ent, x: number, depth: number): Ent {
  const at = clamp(x, 10, w.s.room.w - 10);
  return w.spawn(HORN, e.team, at, w.groundBelow(at, feetOf(e) - 20) ?? feetOf(e), { owner: e.id, facing: e.facing, depth });
}
function wire(w: World, e: Ent, m: MoveDef, a: Pt, b: Pt, hit: HitDef, group?: string): void {
  w.hazard({ shape: 'line', x: a[0], y: a[1], x2: b[0], y2: b[1], thick: m.params['thick'] ?? 12, warn: m.params['warn'] ?? 8, live: m.params['live'] ?? 6, signal: 'sig.zone', src: e, moveId: m.id, hit, ...(group ? { group } : {}) });
}
/** Loa gần nhất mà dây còn với tới. */
function nearest(w: World, e: Ent, m: MoveDef | undefined): Ent | undefined {
  const near = m?.params['near'] ?? 0;
  const far = m?.params['far'] ?? 230;
  return w.objects(e.team, HORN).filter((o) => { const d = span(mePt(e), hornPt(o)); return d >= near && d <= far; })
    .sort((a, b) => span(mePt(e), hornPt(a)) - span(mePt(e), hornPt(b)) || a.id - b.id)[0];
}

export const kienSpecials: Record<string, MoveSpecial> = {
  'kien.horn': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const at = aheadOf(w, e, m.params['dist'] ?? 40);
    horn(w, e, at.x, r.depth);
  },
  /** Đường được chốt lúc bắt đầu báo, sau đó không đuổi theo ai. Không có loa thì chỉ thúc loa cầm tay. */
  'kien.signal': (w, e, r, m) => {
    if (r.t === m.startup - (m.params['warn'] ?? 9)) {
      const o = nearest(w, e, m);
      e.data['wired'] = o ? 1 : 0;
      if (o) wire(w, e, m, mePt(e), hornPt(o), hitOf(w, (w.d.objects['obj.kien_line']?.hit?.damage ?? 0) * r.scale));
    }
    if (r.t === m.startup && !e.data['wired']) {
      const x = e.facing > 0 ? cxOf(e) + 4 : cxOf(e) - 38;
      w.hitArea({ x, y: feetOf(e) - 30, w: 34, h: 26 }, e.team, hitOf(w, lineDmg(w, 'horn'), { hitstun: 20, kb: [2, 0] }), { owner: e, moveId: m.id, scale: r.scale, depth: r.depth });
    }
  },
  /** Cắm thêm một loa phía trước rồi đánh ba nhịp; mỗi nhịp nối mọi loa trong tầm với nhau và với Kiên, mỗi người chỉ trúng một lần một nhịp. */
  'kien.ultimate': (w, e, r, m) => {
    const far = m.params['far'] ?? 300;
    const horns = (): Ent[] => w.objects(e.team, HORN).filter((o) => span(mePt(e), hornPt(o)) <= far);
    if (r.t === 2) horn(w, e, cxOf(e) + (m.params['dist'] ?? 70) * e.facing, r.depth);
    const k = r.t - m.startup + (m.params['warn'] ?? 8);
    const beat = [0, m.params['beat2'] ?? 14, m.params['beat3'] ?? 30].indexOf(k);
    if (beat < 0) return;
    const last = beat === 2;
    const hit = hitOf(w, lineDmg(w, last ? 'last' : 'ult'), { hitstun: 30, kb: last ? [3, 5] : [0.3, 1.6], hitstop: last ? 9 : 4, poise: last ? 36 : 16, energy: 0, chip: 0.2 });
    const pts = [mePt(e), ...horns().map(hornPt)];
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) wire(w, e, m, pts[i] as Pt, pts[j] as Pt, hit, `${e.id}.${beat}`);
    if (last) w.shake(4);
  },
  'kien.assist': (w, e, r, m) => {
    if (r.t !== m.startup - (m.params['warn'] ?? 8)) return;
    const f = w.nearestFoe(e);
    const side = f ? (cxOf(f) < cxOf(e) ? -1 : 1) : e.facing;
    const o = horn(w, e, (f ? cxOf(f) : cxOf(e) + 50 * side) + (m.params['behind'] ?? 34) * side, r.depth);
    wire(w, e, m, mePt(e), hornPt(o), hitOf(w, lineDmg(w, 'assist'), { hitstun: 28, kb: [0.6, 2.4], poise: 14, energy: 4 }));
  },
};

export const kienHooks: FighterHooks = {
  tick(w, e) {
    if (w.s.hazards.some((h) => h.src === e.id && h.warn > 0 && h.moveId !== e.move?.id)) w.s.hazards = w.s.hazards.filter((h) => h.src !== e.id || h.warn <= 0 || h.moveId === e.move?.id);
  },
  onHit(_w, e, p, dealt) { if (dealt > 0 && p.moveId === 'move.kien.skill2' && e.cds['skill1']) e.cds['skill1'] = Math.max(0, e.cds['skill1'] - P(_w, 'refund')); },
  onBroken(w, e, o) { if (o.defId === HORN) e.cds['skill1'] = w.d.moves['move.kien.skill1']?.cooldown ?? 0; },
  ai(w, me, foe, dist, dy) {
    const m = w.d.moves['move.kien.skill2'];
    const o = nearest(w, me, m);
    if (ready(me, 'skill2') && o) {
      const [a, b] = [mePt(me), hornPt(o)];
      const at = { x: foe.x + foe.vx * 14, y: foe.y, w: foe.w, h: foe.h };
      if (hazardHits({ shape: 'line', x: a[0], y: a[1], x2: b[0], y2: b[1], thick: 12 } as never, at)) return Btn.Skill2;
    }
    if (ready(me, 'skill1') && me.ground && Math.abs(dy) < 40 && dist > 40 && dist < 170 && !w.objects(me.team, HORN).some((h) => Math.abs(cxOf(h) - cxOf(foe)) < 50)) return Btn.Skill1;
    return 0;
  },
  aiUlt: (_w, me) => { const f = _w.nearestFoe(me); return !!f && (cxOf(f) - cxOf(me)) * me.facing > 0 && Math.abs(cxOf(f) - cxOf(me)) < 74; },
};
