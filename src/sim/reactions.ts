/** Phản ứng thuộc tính theo cặp tag. Ba lớp chặn vô hạn: độ sâu chuỗi, hồi riêng từng phản ứng, trần số lần mỗi cửa sổ. */
import type { Rect } from '../contract/sim';
import type { Ent, HitDef, ReactionDef } from './types';
import { cxOf, cyOf, feetOf, overlap, type Pending, type World } from './world';

export interface ReactCtx { team: number; x: number; y: number; owner: Ent | null; depth: number; obj?: Ent; target?: Ent; dir: 1 | -1 }
type Effect = (w: World, r: ReactionDef, c: ReactCtx) => void;

/** Nổ tại vùng hoá chất. Dùng chung cho kích nổ, xúc tác, tuyệt kỹ và nổ lại. */
export function explode(w: World, z: { x: number; y: number }, team: -1 | 0 | 1, owner: Ent | null, o: { scale: number; depth: number; moveId: string }): number {
  w.cue('cue.sim.explode', z.x, z.y);
  w.shake(3);
  return burst(w, 'obj.explosion', z.x, z.y, team, owner, o);
}
/** Sinh vùng nổ nhìn thấy được và gây đòn một lần theo dữ liệu `hit` của object đó. */
export function burst(w: World, objId: string, cx: number, feet: number, team: -1 | 0 | 1, owner: Ent | null, o: { scale?: number; depth?: number; moveId: string }): number {
  const e = w.spawn(objId, team, cx, feet, { owner: owner?.id ?? 0, depth: o.depth ?? 0 });
  return w.hitArea(e, team, w.d.objects[objId]?.hit as HitDef, { owner, ...o });
}

const effects: Record<string, Effect> = {
  /** An+Quang: dư ảnh nâng mục tiêu đang dính lực hút, treo lơ lửng để nối đòn trên không. */
  lift(w, r, c) {
    const t = c.target;
    if (!t || w.d.enemies[t.defId]?.heavy) return;
    delete t.status['aura.kinetic'];
    t.vy = -(r.params['up'] ?? 4);
    t.vx = 0;
    t.ground = false;
    t.stun = Math.max(t.stun, r.params['float'] ?? 40);
    w.setStatus(t, 'float', r.params['float'] ?? 40);
    t.hp = Math.max(1, t.hp - (r.params['damage'] ?? 0));
  },
  /** An+Linh: dư ảnh kích lại vùng đã nổ. */
  redetonate(w, r, c) {
    if (!c.obj) return;
    c.obj.dead = true;
    explode(w, { x: cxOf(c.obj), y: feetOf(c.obj) }, c.obj.team, c.owner, { scale: r.params['scale'] ?? 0.7, depth: c.depth + 1, moveId: r.id });
  },
  /** An+Sơn: tinh thể vỡ thành năm mảnh bắn toả. */
  shatter(w, r, c) {
    if (!c.obj) return;
    c.obj.dead = true;
    for (const [vx, vy] of [[-4.2, -1.2], [-2.6, -3.6], [0, -4.6], [2.6, -3.6], [4.2, -1.2]] as const) {
      w.spawn('obj.shard', c.obj.team, cxOf(c.obj), cyOf(c.obj), { owner: c.owner?.id ?? 0, vx, vy, depth: c.depth + 1, data: { moveId: r.id } });
    }
    w.cue('cue.sim.break', c.x, c.y);
  },
  /** Quang+Linh: vùng hoá chất bị kéo, bám theo mục tiêu đang bị hút. */
  drag(w, r, c) {
    if (!c.obj) return;
    const t = w.foes(c.team).sort((a, b) => Math.abs(cxOf(a) - c.x) - Math.abs(cxOf(b) - c.x) || a.id - b.id)[0];
    c.obj.data['follow'] = t?.id ?? c.owner?.id ?? 0;
    c.obj.data['followT'] = r.params['ticks'] ?? 150;
    c.obj.data['speed'] = r.params['speed'] ?? 3;
    c.obj.life = Math.max(c.obj.life, r.params['ticks'] ?? 150);
  },
  /** Quang+Sơn: húc vỡ tường, sóng chấn động chạy theo hướng húc. */
  shockwave(w, r, c) {
    if (!c.obj) return;
    c.obj.dead = true;
    w.spawn('obj.shockwave', c.obj.team, cxOf(c.obj) + c.dir * 14, feetOf(c.obj), { owner: c.owner?.id ?? 0, vx: (r.params['vx'] ?? 5) * c.dir, depth: c.depth + 1, data: { moveId: r.id } });
    w.cue('cue.sim.break', c.x, c.y);
    w.shake(5);
  },
  /** Linh+Sơn: vùng kết tinh thành bẫy giữ chân. */
  trap(w, r, c) {
    if (!c.obj) return;
    c.obj.dead = true;
    w.spawn('obj.chem_trap', c.obj.team, cxOf(c.obj), feetOf(c.obj), { owner: c.obj.owner, depth: c.depth + 1, data: { ...r.params, moveId: r.id } });
  },
};
/** Cho ext thêm hiệu ứng mới mà không sửa tệp này. */
export function registerReactionEffect(id: string, fn: Effect): void { effects[id] = fn; }
export const hasEffect = (id: string): boolean => id in effects;

const pairOk = (r: ReactionDef, a: string, b: string): boolean => (r.a === a && r.b === b) || (r.a === b && r.b === a);

export function react(w: World, r: ReactionDef, c: ReactCtx): boolean {
  const T = w.s.teams[c.team];
  const R = w.d.rules.reaction;
  if (!T || c.depth >= R.maxChain || (T.reactCd[r.id] ?? 0) > w.s.tick) return false;
  T.reactLog = T.reactLog.filter((t) => t > w.s.tick - R.window);
  if (T.reactLog.length >= R.maxInWindow) return false;
  T.reactCd[r.id] = w.s.tick + r.cooldown;
  T.reactLog.push(w.s.tick);
  w.events.push({ type: 'reaction', tick: w.s.tick, reactionId: r.id, x: c.x, y: c.y });
  w.cue('cue.sim.reaction', c.x, c.y);
  w.addEnergy(c.team, w.d.rules.energy.onReaction);
  effects[r.effect]?.(w, r, c);
  return true;
}

/** Đòn mang `tags` quét qua `box`: kích phản ứng với vật cùng đội. */
export function touchObjects(w: World, box: Rect, team: number, tags: string[], moveId: string, depth: number, owner: Ent | null): void {
  if (team < 0) return;
  for (const o of w.s.ents.slice()) {
    if (o.dead || o.team !== team || o.kind === 'projectile' || !overlap(box, o)) continue;
    const od = w.obj(o);
    if (!od || od.tags.length === 0) continue;
    for (const r of w.d.reactions) {
      if (r.trigger !== 'object' || (r.objects && !r.objects.includes(o.defId)) || (r.moves && !r.moves.includes(moveId))) continue;
      if (!tags.some((a) => od.tags.some((b) => pairOk(r, a, b)))) continue;
      if (react(w, r, { team, x: cxOf(o), y: cyOf(o), owner, depth, obj: o, dir: owner?.facing ?? 1 })) break;
    }
  }
}

/** Đòn trúng mục tiêu: phản ứng với hào quang cũ, rồi để lại hào quang mới. */
export function auraReactions(w: World, p: Pending): void {
  const t = p.target;
  for (const r of w.d.reactions) {
    if (r.trigger !== 'aura') continue;
    for (const a of p.tags) {
      const other = r.a === a ? r.b : r.b === a ? r.a : null;
      if (other && t.status[`aura.${other}`]) react(w, r, { team: p.team, x: cxOf(t), y: cyOf(t), owner: p.owner, depth: p.depth, target: t, dir: p.dir });
    }
  }
  if (p.team < 0) return;
  for (const a of p.tags) if (a !== 'echo') w.setStatus(t, `aura.${a}`, w.d.rules.reaction.auraTicks);
}
