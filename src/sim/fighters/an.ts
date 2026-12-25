import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent } from '../types';
import { cxOf, feetOf, type World } from '../world';
import { touchObjects } from '../reactions';
import { ready } from './shared';

/** Dư ảnh: một thực thể không thể bị đánh, chạy lại chiêu `moveId`. */
function spawnEcho(w: World, e: Ent, moveId: string, scale: number, ahead: number, depth: number): void {
  const g = w.spawn('obj.echo', e.team, cxOf(e) + ahead * e.facing, feetOf(e), { owner: e.id, facing: e.facing });
  g.layer = e.layer;
  w.startMove(g, moveId, { scale, echo: true, depth });
}

export const anSpecials: Record<string, MoveSpecial> = {
  'an.echo': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const hist = (e.data['hist'] ?? []) as string[];
    const id = hist[hist.length - 1];
    let scale = m.params['scale'] ?? 0.6;
    if (id) {
      // Lặp mãi một đòn thì yếu dần: An phải đổi đòn, không chỉ bấm Lặp.
      e.data['rep'] = e.data['lastEcho'] === id ? (e.data['rep'] ?? 0) + 1 : 0;
      e.data['lastEcho'] = id;
      for (let i = 0; i < Math.min(3, e.data['rep']); i++) scale *= w.d.fighters['an']?.params['repeatDecay'] ?? 1;
    }
    spawnEcho(w, e, id ?? 'move.an.small', id ? scale : 1, 8, r.depth);
  },
  'an.anchor': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const a = w.spawn('obj.anchor', e.team, cxOf(e), feetOf(e), { owner: e.id, life: m.params['life'] });
    e.data['anchor'] = a.id;
  },
  'an.recall': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const a = w.ent(e.data['anchor'] ?? 0);
    if (!a || a.dead) return;
    const x0 = cxOf(e);
    const y0 = feetOf(e);
    const box = { x: Math.min(x0, cxOf(a)) - 10, y: Math.min(y0, feetOf(a)) - 34, w: Math.abs(x0 - cxOf(a)) + 20, h: Math.abs(y0 - feetOf(a)) + 36 };
    e.x = cxOf(a) - e.w / 2;
    e.y = feetOf(a) - e.h;
    e.vx = e.vy = 0;
    a.dead = true;
    w.spawn('obj.recall_trail', e.team, x0, y0, { owner: e.id, facing: e.facing });
    touchObjects(w, box, e.team, ['echo'], m.id, r.depth, e);
  },
  'an.ultimate': (w, e, r, m) => {
    const gap = m.params['gap'] ?? 14;
    const k = (r.t - m.startup) / gap;
    if (k !== 0 && k !== 1 && k !== 2) return;
    if (k === 0) w.shake(5);
    const hist = (e.data['hist'] ?? []) as string[];
    spawnEcho(w, e, hist[k] ?? hist[hist.length - 1] ?? 'move.an.small', m.params['scale'] ?? 1.5, 6 + k * 10, r.depth);
  },
};

const anchorOf = (w: World, e: Ent): Ent | undefined => { const a = w.ent(e.data['anchor'] ?? 0); return a && !a.dead ? a : undefined; };
const grantFree = (w: World, e: Ent): void => { e.data['free'] = w.d.fighters['an']?.params['freeTicks'] ?? 240; };

export const anHooks: FighterHooks = {
  tick(w, e) {
    if (e.data['free'] > 0) e.data['free']--;
    const id = e.data['anchor'];
    if (id && (w.ent(id)?.dead ?? true)) {
      e.data['anchor'] = 0;
      e.cds['skill2'] = w.d.moves['move.an.recall']?.cooldown ?? 300;
      w.cue('cue.sim.anchor_lost', cxOf(e), feetOf(e));
    }
  },
  onHit(w, e, p) {
    if (p.echo || p.src !== e) return;
    const m = w.d.moves[p.moveId];
    if (!m || m.kind === 'ultimate') return;
    const key = `${p.moveId}@${w.s.tick - (e.move?.t ?? 0)}`;
    if (e.data['histKey'] === key) return;
    e.data['histKey'] = key;
    e.data['hist'] = [...((e.data['hist'] ?? []) as string[]), p.moveId].slice(-3);
  },
  onParry: grantFree,
  onPerfectDodge: grantFree,
  resolve(w, e, slot) {
    if (slot !== 'skill2') return undefined;
    return anchorOf(w, e) ? 'move.an.recall' : undefined;
  },
  /** Lặp đòn khi dư ảnh với tới địch và chưa lặp mãi một đòn; đặt mốc lúc còn xa, để dành cho cú thoát. */
  ai(w, me, foe, dist, dy) {
    const last = ((me.data['hist'] ?? []) as string[]).at(-1);
    const h = last ? w.d.moves[last]?.hits[0] : undefined;
    const facing = (cxOf(foe) - cxOf(me)) * me.facing > 0;
    const stale = me.data['lastEcho'] === last && (me.data['rep'] ?? 0) >= 1;
    if (h && facing && !stale && (ready(me, 'skill1') || me.data['free'] > 0) && foe.state !== 'guard' && Math.abs(dy) < 30 && dist < h.box[0] + h.box[2] + 12) return Btn.Skill1;
    return !me.move && !anchorOf(w, me) && ready(me, 'skill2') && dist > 70 && dist < 170 ? Btn.Skill2 : 0;
  },
  /** Đọc được đòn mà mốc đang ở xa: bật về, đòn ấy trượt. */
  aiRead(w, me) {
    const a = anchorOf(w, me);
    return a && ready(me, 'skill2') && !me.move && Math.abs(cxOf(a) - cxOf(me)) > 50 ? Btn.Skill2 : 0;
  },
  freeCast(_w, e, slot) {
    if (slot !== 'skill1' || !(e.data['free'] > 0)) return false;
    e.data['free'] = 0;
    return true;
  },
};
