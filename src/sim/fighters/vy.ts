/** Vy: bào tử chín dần (để càng lâu càng mạnh) và hai dạng rễ / cánh. */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent, MoveDef } from '../types';
import { cxOf, feetOf, overlap, type World } from '../world';
import { clamp } from '../math';
import { burst } from '../reactions';
import { aheadOf, plant, ready } from './shared';

const SPORE = 'obj.spore';
const LIFE = 'move.vy.spore';
const wing = (e: Ent): boolean => e.data['form'] === 1;

/** 1 lúc vừa chín, tăng đều tới params.max lúc sắp tàn. Chưa chín thì yếu hơn một nửa. */
function ripeness(z: Ent, m: MoveDef): number {
  const t = z.move?.t ?? 0;
  if (t < m.startup) return m.params['raw'] ?? 0.5;
  return 1 + ((m.params['max'] ?? 1.5) - 1) * Math.min(1, (t - m.startup) / m.active);
}
function bloom(w: World, z: Ent, mul: number, moveId: string): void {
  const m = w.d.moves[LIFE] as MoveDef;
  z.dead = true;
  w.cue('cue.sim.explode', cxOf(z), feetOf(z));
  burst(w, 'obj.spore_bloom', cxOf(z), feetOf(z), z.team, w.ent(z.owner) ?? null, { scale: ripeness(z, m) * mul, depth: z.depth, moveId });
}
const sow = (w: World, e: Ent, dist: number, depth: number): Ent => {
  const at = aheadOf(w, e, dist);
  return plant(w, e, SPORE, LIFE, at.x, at.y, depth, { meter: 0 });
};

export const vySpecials: Record<string, MoveSpecial> = {
  'vy.plant': (w, e, r, m) => { if (r.t === m.startup) sow(w, e, m.params['dist'] ?? 46, r.depth); },
  /** Vòng đời một đám bào tử: startup = đang lớn, active = đã chín, chạm là nở; hết hạn thì tự nở. */
  'vy.spore': (w, z, r, m) => {
    z.data['meter'] = Math.min(1, r.t / (m.total - 1));
    if (r.t < m.startup) return;
    if (r.t >= m.total - 1 || w.foes(z.team).some((t) => t.layer === z.layer && t.inv === 0 && t.state !== 'dodge' && overlap(z, t))) bloom(w, z, 1, 'move.vy.skill1');
  },
  'vy.form': (_w, e, r, m) => { if (r.t === m.startup) e.data['form'] = wing(e) ? 0 : 1; },
  'vy.ultimate': (w, e, r, m) => {
    const k = (r.t - m.startup) / (m.params['gap'] ?? 12);
    if (k !== 0 && k !== 1 && k !== 2) return;
    if (k === 0) {
      w.shake(5);
      for (const z of w.objects(e.team, SPORE)) bloom(w, z, m.params['old'] ?? 1.2, m.id);
    }
    const x = clamp(cxOf(e) + e.facing * ((m.params['first'] ?? 8) + k * (m.params['step'] ?? 44)), 16, w.s.room.w - 16);
    w.cue('cue.sim.explode', x, feetOf(e));
    burst(w, 'obj.spore_bloom', x, w.groundBelow(x, feetOf(e) - 26) ?? feetOf(e), e.team, e, { scale: m.params['scale'] ?? 1, depth: r.depth, moveId: m.id });
  },
  /** Trả một phần máu xám cho người đang đánh và để lại một chậu đã chín sẵn. */
  'vy.assist': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    const a = w.active(e.team);
    if (a && a.hp > 0) {
      const n = Math.min(a.grey, w.d.fighters['vy']?.params['greyHeal'] ?? 0);
      a.grey -= n;
      a.hp = Math.min(a.maxHp, a.hp + n);
    }
    const z = sow(w, e, m.params['dist'] ?? 30, r.depth);
    if (z.move) z.move.t = (w.d.moves[LIFE] as MoveDef).startup - 1;
  },
};

const P = (w: World, k: string): number => w.d.fighters['vy']?.params[k] ?? 1;
export const vyHooks: FighterHooks = {
  resolve: (_w, e, slot) => (wing(e) ? (slot === 'attack' ? 'move.vy.wing_attack' : slot === 'air' ? 'move.vy.wing_air' : undefined) : undefined),
  speedMul: (w, e) => (wing(e) ? P(w, 'wingSpeed') : 1),
  jumpMul: (w, e) => (wing(e) ? P(w, 'wingJump') : 1),
  meter: (e) => (wing(e) ? 1 : 0),
  ai(w, me, foe, dist) {
    const mine = w.objects(me.team, SPORE);
    if (ready(me, 'skill1') && mine.length < 3 && dist > 34 && dist < 170 && !mine.some((z) => Math.abs(cxOf(z) - cxOf(foe)) < 30)) return Btn.Skill1;
    // Rễ khi đánh gần, cánh khi phải đuổi
    return ready(me, 'skill2') && (wing(me) ? dist < 46 : dist > 80) ? Btn.Skill2 : 0;
  },
};
