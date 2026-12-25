/**
 * Quyên: diễn lại. Chuỗi đòn vừa đánh được ghi vào băng CÙNG chỗ đứng; Chiêu 1 cho bóng diễn lại đúng chuỗi ở đúng chỗ ấy.
 * Khớp (bóng đánh trúng) thì băng không hao, không khớp thì ngắn đi một đoạn. Chiêu 2 chỉ đỡ được đòn mà chị đã "thuộc".
 * e.data: line {x,y,f,ids,t}, heard (đòn địch gần nhất), tape. Bóng: data.queue, k, fit.
 */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent } from '../types';
import { cxOf, cyOf, feetOf, type World } from '../world';
import { ready } from './shared';
import { isRival } from '../rival';

const IMAGE = 'obj.quyen_image';
const FIRST = ['move.quyen.attack', 'move.quyen.attack2', 'move.quyen.attack3'];
interface Line { x: number; y: number; f: 1 | -1; ids: string[]; t: number }
const P = (w: World, k: string): number => w.d.fighters['quyen']?.params[k] ?? 0;
const lineOf = (e: Ent): Line | undefined => e.data['line'] as Line | undefined;
const heardOf = (e: Ent): string[] => (e.data['heard'] as string[] | undefined) ?? [];
export const tapeOf = (w: World, e: Ent): number => (e.data['tape'] as number | undefined) ?? P(w, 'tape');
/** Đòn đã lặp đủ số lần trong trí nhớ, tính cả lần đang ra. */
const knows = (w: World, e: Ent, id: string): boolean => heardOf(e).filter((x) => x === id).length >= P(w, 'known');
const imagesOf = (w: World, e: Ent): Ent[] => w.s.ents.filter((o) => o.defId === IMAGE && o.owner === e.id && !o.dead);
export const rolling = (w: World, e: Ent): boolean => imagesOf(w, e).length > 0;

/** `paid`: bóng của Chiêu 1, diễn xong mà không khớp thì hao băng. */
function image(w: World, e: Ent, x: number, y: number, f: 1 | -1, ids: string[], k: number, depth: number, paid = false): void {
  const g = w.spawn(IMAGE, e.team, x, y, { owner: e.id, facing: f, depth, data: { queue: ids.slice(1), k, fit: 0, paid: paid ? 1 : 0 } });
  w.startMove(g, ids[0] as string, { scale: k, depth });
  w.cue('cue.sim.echo', x, y);
}

export const quyenSpecials: Record<string, MoveSpecial> = {
  'quyen.replay': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const l = lineOf(e);
    if (l) image(w, e, l.x, l.y, l.f, l.ids, (m.params['scale'] ?? 0.6) * r.scale, r.depth, true);
    else image(w, e, cxOf(e), feetOf(e), e.facing, FIRST.slice(0, 1), (m.params['scale'] ?? 0.6) * r.scale, r.depth, true);
  },
  /** Đòn đã thuộc: trả lại đúng đòn ấy. Đòn phức tạp (có logic riêng) thì trả bằng nhát của mình. */
  'quyen.recite': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const id = e.data['said'] as string | undefined;
    const d = id ? w.d.moves[id] : undefined;
    // Đối thủ trong phòng truyện chỉ trả bằng nhát của mình: đòn người chơi không được kéo dài báo trước như đòn của chị
    const plain = d && !isRival(w, e) && (d.kind === 'normal' || d.kind === 'air') && !d.special && d.hits.length > 0;
    image(w, e, cxOf(e), feetOf(e), e.facing, [plain ? (id as string) : (FIRST[2] as string)], m.params['scale'] ?? 1, r.depth);
    e.data['tape'] = Math.min(P(w, 'tape'), tapeOf(w, e) + 1);
  },
  'quyen.ultimate': (w, e, r, m) => {
    if (r.t === m.startup) { r.scale *= (m.params['base'] ?? 1) + tapeOf(w, e) * (m.params['perTape'] ?? 0); w.shake(4); }
    if (r.t === m.startup + (m.params['gap'] ?? 6)) image(w, e, cxOf(e) - 18 * e.facing, feetOf(e), e.facing, lineOf(e)?.ids ?? FIRST, m.params['scale'] ?? 0.6, r.depth);
  },
  'quyen.assist': (w, e, r, m) => { if (r.t === m.startup) image(w, e, cxOf(e), feetOf(e), e.facing, FIRST, m.params['scale'] ?? 0.8, r.depth); },
};

export const quyenHooks: FighterHooks = {
  tick(w, e) {
    for (const g of imagesOf(w, e)) {
      if (g.move) continue;
      const next = (g.data['queue'] as string[]).shift();
      if (next) { w.startMove(g, next, { scale: g.data['k'], depth: g.depth }); continue; }
      g.dead = true;
      if (g.data['paid'] && !g.data['fit']) e.data['tape'] = Math.max(0, tapeOf(w, e) - 1);
    }
    if (!e.on) {
      // Ngoài sân thì tua lại dần
      e.data['wind'] = tapeOf(w, e) < P(w, 'tape') ? (e.data['wind'] ?? 0) + 1 : 0;
      if (e.data['wind'] >= P(w, 'rewind')) { e.data['wind'] = 0; e.data['tape'] = tapeOf(w, e) + 1; }
      return;
    }
    for (const f of w.foes(e.team)) {
      if (!f.move || f.move.t !== 0 || f.data['faint'] > 0) continue; // Lãng đang xóa dấu thì không nghe được
      e.data['heard'] = [...heardOf(e), f.move.id].slice(-P(w, 'memory'));
    }
    const kind = w.move(e)?.kind;
    if (!e.move || (kind !== 'normal' && kind !== 'air')) return;
    const l = lineOf(e);
    if (e.move.t === 0) {
      if (l && w.s.tick - l.t <= P(w, 'pause') && l.ids.length < 3) e.data['line'] = { ...l, ids: [...l.ids, e.move.id], t: w.s.tick };
      else e.data['line'] = { x: cxOf(e), y: feetOf(e), f: e.facing, ids: [e.move.id], t: w.s.tick } satisfies Line;
    } else if (l) l.t = w.s.tick;
  },
  onHit(_w, _e, p) { if (p.src?.defId === IMAGE) p.src.data['fit'] = 1; },
  blocked: (w, e, slot) => slot === 'skill1' && (tapeOf(w, e) <= 0 || rolling(w, e)),
  counters(w, e, p) {
    if (e.move?.id !== 'move.quyen.skill2' || !knows(w, e, p.moveId)) return undefined;
    e.data['said'] = p.moveId;
    return 'move.quyen.recite';
  },
  spent: (w, e) => P(w, 'tape') - tapeOf(w, e),
  extra(w, e) {
    const l = lineOf(e);
    return { tape: { left: tapeOf(w, e), max: P(w, 'tape'), known: [...new Set(heardOf(e))].filter((id) => knows(w, e, id)), spot: l ? { x: l.x, y: l.y, facing: l.f, moves: l.ids.slice() } : null } };
  },
  ai(w, me, foe) {
    if (ready(me, 'skill2') && !me.move && me.ground && foe.move && foe.move.t < 6 && w.move(foe)?.hits.length && Math.abs(cxOf(foe) - cxOf(me)) < 56 && knows(w, me, foe.move.id)) return Btn.Skill2;
    const l = lineOf(me);
    if (!l || !ready(me, 'skill1') || tapeOf(w, me) <= 0 || rolling(w, me)) return 0;
    const d = (cxOf(foe) - l.x) * l.f;
    return d > -4 && d < P(w, 'aiSpot') && Math.abs(feetOf(foe) - l.y) < 28 ? Btn.Skill1 : 0;
  },
  aiRead(w, me) {
    const f = w.nearestFoe(me);
    return ready(me, 'skill2') && !me.move && f?.move && knows(w, me, f.move.id) && Math.abs(cyOf(f) - cyOf(me)) < 40 ? Btn.Skill2 : 0;
  },
};
