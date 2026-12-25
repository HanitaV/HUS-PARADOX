/**
 * Lãng: xóa dấu. Lau đi thì vật địch đặt trên sân biến mất, chỗ ấy hai giây trơn và không đặt lại được.
 * data.faint > 0: hình anh mờ đi (renderer vẽ), máy đọc đòn chậm hơn. LUẬT CỨNG: đòn có tín hiệu hoặc báo trước dài, và tuyệt kỹ, luôn bỏ mờ.
 */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent, MoveDef, MoveRun } from '../types';
import { cxOf, cyOf, feetOf, overlap, type World } from '../world';
import type { Rect } from '../../contract/sim';
import { plant, ready } from './shared';
import { dropDeck } from './duong';

const CLEAN = 'obj.lang_clean';
const BAD = ['corrode', 'root', 'float', 'slick', 'sealed'];
const P = (w: World, k: string): number => w.d.fighters['lang']?.params[k] ?? 0;

/** Dấu = vật địch ĐẶT xuống (mốc, vách, vùng, tem, bóng diễn lại). Vụ nổ đang nổ và đòn đang ra không phải dấu. */
function isTrace(w: World, e: Ent, o: Ent): boolean {
  if (o.dead || !o.on || o.team < 0 || o.team === e.team || o.layer !== e.layer || o.defId === CLEAN) return false;
  const d = w.obj(o);
  if (!d) return false;
  return o.defId === 'obj.quyen_image' || ((o.kind === 'prop' || o.kind === 'zone') && (d.life < 0 || d.life > 60));
}
function erase(w: World, e: Ent, box: Rect, shots: boolean): number {
  let n = 0;
  for (const o of w.s.ents) {
    const shot = shots && o.kind === 'projectile' && !o.dead && !o.move && o.team >= 0 && o.team !== e.team && o.layer === e.layer && !!w.obj(o)?.hit && !w.obj(o)?.beam;
    if (!(shot || isTrace(w, e, o)) || !overlap(box, o)) continue;
    if (o.defId === 'obj.mark_deck') dropDeck(w, o);
    o.dead = true;
    n++;
    w.cue('cue.sim.anchor_lost', cxOf(o), cyOf(o));
  }
  return n;
}
function paid(w: World, e: Ent, n: number): void {
  if (!n) return;
  w.addEnergy(e.team, n * P(w, 'energyPerWipe'));
  e.cds['skill1'] = Math.max(0, (e.cds['skill1'] ?? 0) - n * P(w, 'refund'));
}
function tidy(e: Ent | undefined): void {
  if (e) for (const k of Object.keys(e.status)) if (BAD.includes(k) || k.startsWith('aura.')) delete e.status[k];
}
function patch(w: World, e: Ent, cx: number, depth: number): void {
  const y = w.groundBelow(cx, feetOf(e) - 20);
  if (y !== null) plant(w, e, CLEAN, 'move.lang.clean', cx, y, depth);
}
const active = (r: MoveRun, m: MoveDef): boolean => r.t >= m.startup && r.t < m.startup + m.active;

export const langSpecials: Record<string, MoveSpecial> = {
  'lang.wipe': (w, e, r, m) => {
    if (active(r, m)) paid(w, e, erase(w, e, { x: e.x - 12, y: e.y - 6, w: e.w + 24, h: e.h + 12 }, true));
    if (r.t === m.startup) e.data['from'] = cxOf(e);
    if (r.t === m.startup + m.active) patch(w, e, ((e.data['from'] ?? cxOf(e)) + cxOf(e)) / 2, r.depth);
  },
  /** Chỗ vừa lau: vật địch đặt vào là mất. Trơn chân thì do `status` của vật. */
  'lang.clean': (w, z, r, m) => {
    if (r.t >= m.total - 1) { z.dead = true; return; }
    erase(w, z, z, false);
  },
  'lang.absent': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    tidy(e);
    e.data['faint'] = P(w, 'faint');
  },
  'lang.ultimate': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    tidy(e);
    w.shake(4);
    paid(w, e, erase(w, e, { x: 0, y: -200, w: w.s.room.w, h: w.s.room.h + 400 }, true));
  },
  'lang.assist': (w, e, r, m) => {
    if (r.t === m.startup) tidy(w.active(e.team));
    if (active(r, m)) erase(w, e, { x: e.x - 12, y: e.y - 6, w: e.w + 24, h: e.h + 12 }, true);
    if (r.t === m.startup + m.active) patch(w, e, cxOf(e), r.depth);
  },
};

export const langHooks: FighterHooks = {
  tick(w, e) {
    if (!(e.data['faint'] > 0)) return;
    const m = w.move(e);
    e.data['faint'] = m && (m.signal || m.startup >= 24 || m.kind === 'ultimate') ? 0 : e.data['faint'] - 1;
  },
  onHit(_w, _e, p) { if (p.moveId === 'move.lang.ultimate' && p.target.kind === 'fighter') p.target.grey = 0; },
  extra: (w, e) => ({ faint: (e.data['faint'] ?? 0) / P(w, 'faint') }),
  ai(w, me, foe, dist, dy) {
    const facing = (cxOf(foe) - cxOf(me)) * me.facing > 0;
    const path = { x: me.facing > 0 ? cxOf(me) : cxOf(me) - 80, y: me.y - 6, w: 80, h: me.h + 12 };
    if (ready(me, 'skill1') && me.ground && ((facing && dist > 18 && dist < 92 && Math.abs(dy) < 26 && foe.state !== 'guard') || w.s.ents.some((o) => isTrace(w, me, o) && overlap(path, o)))) return Btn.Skill1;
    return ready(me, 'skill2') && (BAD.some((k) => me.status[k]) || (!me.move && dist > 50 && dist < 120)) ? Btn.Skill2 : 0;
  },
  aiRead: (_w, me) => (ready(me, 'skill2') && !me.move ? Btn.Skill2 : 0),
};
