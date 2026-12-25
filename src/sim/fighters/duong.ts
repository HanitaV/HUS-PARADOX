/** Dương: hệ mốc. Hai mốc trên sân quyết định chỗ dựng nền, chỗ kéo địch về và chỗ đòn mạnh hơn. */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent, HitDef } from '../types';
import { cxOf, feetOf, overlap, type World } from '../world';
import { clamp } from '../math';
import { burst } from '../reactions';
import { pageHooks } from '../ext/registry';
import { aheadOf, plant, ready } from './shared';

const MARK = 'obj.mark';
const DECK = 'obj.mark_deck';
const P = (w: World, k: string): number => w.d.fighters['duong']?.params[k] ?? 0;
const marksOf = (w: World, e: Ent): Ent[] => w.objects(e.team, MARK).sort((a, b) => cxOf(a) - cxOf(b) || a.id - b.id);

function mark(w: World, e: Ent, dist: number, depth: number): Ent {
  const at = aheadOf(w, e, dist);
  w.cue('cue.sim.anchor_set', at.x, at.y);
  return w.spawn(MARK, e.team, at.x, at.y, { owner: e.id, facing: e.facing, depth });
}

/** Hai đầu nền: hai mốc; thiếu mốc thì lấy chỗ đang đứng và một quãng phía trước. */
export function deckSpan(w: World, e: Ent): { x: number; w: number; feet: number } {
  const ms = marksOf(w, e);
  const min = P(w, 'deckMin');
  let a = cxOf(e);
  let b = a + min * e.facing;
  let feet = feetOf(e);
  if (ms.length > 0) {
    a = cxOf(ms[0] as Ent);
    b = ms.length > 1 ? cxOf(ms[1] as Ent) : cxOf(e);
    feet = Math.min(...ms.map(feetOf));
  }
  const len = clamp(Math.abs(b - a), min, P(w, 'deckMax'));
  const x = clamp((a + b) / 2 - len / 2, 0, w.s.room.w - len);
  return { x, w: len, feet };
}

export function dropDeck(w: World, d: Ent): void {
  d.dead = true;
  const [x, y, len] = d.data['deck'] as [number, number, number];
  w.s.room.platforms = w.s.room.platforms.filter((r) => r.x !== x || r.y !== y || r.w !== len);
  w.cue('cue.sim.platform_off', cxOf(d), d.y);
}

// Trang Riêng đổi sân: nền nằm trong room.platforms nên phải gỡ trước khi sân cũ được cất
pageHooks.push((w) => { for (const e of w.s.ents) if (e.defId === DECK && !e.dead) dropDeck(w, e); });

export const duongSpecials: Record<string, MoveSpecial> = {
  'duong.mark': (w, e, r, m) => { if (r.t === m.startup) mark(w, e, m.params['dist'] ?? 26, r.depth); },
  'duong.bridge': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    for (const d of w.objects(e.team, DECK)) dropDeck(w, d);
    const s = deckSpan(w, e);
    const y = s.feet - (m.params['rise'] ?? 44);
    const d = plant(w, e, DECK, 'move.duong.deck', s.x + s.w / 2, y + 6, r.depth, { deck: [s.x, y, s.w] });
    d.x = s.x;
    d.w = s.w;
    w.s.room.platforms.push({ x: s.x, y, w: s.w, h: 6 });
    w.cue('cue.sim.platform_on', cxOf(d), y);
    // Nền trồi lên: ai đứng giữa hai mốc bị hất
    w.hitArea({ x: s.x, y: y - 10, w: s.w, h: s.feet - y + 10 }, e.team, w.d.objects[DECK]?.hit as HitDef, { owner: e, moveId: m.id, scale: r.scale, depth: r.depth });
  },
  /** Vòng đời của nền: hết hạn thì tự gỡ khỏi phòng. */
  'duong.deck': (w, d, r, m) => { if (r.t >= m.total - 1) dropDeck(w, d); },
  'duong.ultimate': (w, e, r, m) => {
    const k = r.t - m.startup;
    if (k === 0) {
      const ms = marksOf(w, e).sort((a, b) => Math.abs(cxOf(a) - cxOf(e)) - Math.abs(cxOf(b) - cxOf(e)) || a.id - b.id);
      const t = ms[0] ?? mark(w, e, m.params['dist'] ?? 50, r.depth);
      e.data['home'] = [cxOf(t), feetOf(t)];
      w.shake(4);
      burst(w, 'obj.mark_pull', cxOf(t), feetOf(t), e.team, e, { scale: r.scale, depth: r.depth, moveId: m.id });
    } else if (k === (m.params['gap'] ?? 22) && e.data['home']) {
      const [x, y] = e.data['home'] as [number, number];
      w.shake(6);
      burst(w, 'obj.mark_slam', x, y, e.team, e, { scale: r.scale, depth: r.depth, moveId: m.id });
    }
  },
  /** Cổng ngắn: đưa người đang đánh tới trước một đoạn; cửa ra đẩy người đứng chắn. */
  'duong.gate': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const a = w.active(e.team);
    if (!a || a.hp <= 0 || a.stun > 0) return;
    w.spawn('obj.mark_gate', e.team, cxOf(a), feetOf(a), { owner: e.id, facing: a.facing });
    for (let d = 0; d < P(w, 'gateDist'); d += 6) {
      const x = clamp(a.x + 6 * a.facing, 0, w.s.room.w - a.w);
      if (w.s.room.solids.some((s) => overlap(s, { x, y: a.y, w: a.w, h: a.h - 1 }))) break;
      a.x = x;
    }
    a.inv = Math.max(a.inv, m.params['inv'] ?? 8);
    burst(w, 'obj.mark_gate', cxOf(a), feetOf(a), e.team, e, { depth: r.depth, moveId: m.id });
    w.cue('cue.sim.dash', cxOf(a), feetOf(a));
  },
};

export const duongHooks: FighterHooks = {
  tick(w, e) {
    // Đứng gần mốc lúc vào đòn thì cả đòn mạnh thêm
    if (e.move && e.move.t === 0 && marksOf(w, e).some((k) => Math.abs(cxOf(k) - cxOf(e)) <= P(w, 'nearMark') && Math.abs(feetOf(k) - feetOf(e)) <= P(w, 'nearMark'))) e.move.scale *= P(w, 'nearMarkMul');
  },
  ai(w, me, foe, dist, dy) {
    const ms = marksOf(w, me);
    if (ready(me, 'skill2') && Math.abs(dy) < 40) {
      const s = deckSpan(w, me);
      if (cxOf(foe) > s.x + 6 && cxOf(foe) < s.x + s.w - 6 && feetOf(foe) <= s.feet + 4 && dist > 20) return Btn.Skill2;
    }
    if (ready(me, 'skill1') && dist < 150 && (ms.length < 2 || !ms.some((k) => Math.abs(cxOf(k) - cxOf(me)) < 60))) return Btn.Skill1;
    return 0;
  },
};
