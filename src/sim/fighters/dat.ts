/**
 * Đạt: rút nháp. Chiêu 1 xoay vòng Toán → Lý → Hóa → Sinh. Trúng thì mở `flow`: trong lúc đó tờ kế rút ngay, mạnh dần theo `chain`.
 * Trượt thì chờ trọn hồi chiêu. Trạng thái ở e.data: page (môn kế), marks (0 chưa rút, 1 gạch, 2 tích), flow, link, chain, read, done.
 */
import { Btn } from '../../contract/sim';
import type { FighterHooks, MoveSpecial } from './index';
import type { Ent, MoveDef, MoveRun } from '../types';
import { boxOf, cxOf, cyOf, feetOf, overlap, type World } from '../world';
import { burst } from '../reactions';
import { aheadOf, plant, ready } from './shared';

export const SHEETS = ['move.dat.toan', 'move.dat.ly', 'move.dat.hoa', 'move.dat.sinh'];
const N = SHEETS.length;
const SEED = 'obj.dat_seed';
const P = (w: World, k: string): number => w.d.fighters['dat']?.params[k] ?? 0;
const pageOf = (e: Ent): number => e.data['page'] ?? 0;
const marksOf = (e: Ent): number[] => (e.data['marks'] as number[] | undefined) ?? [0, 0, 0, 0];
const points = (e: Ent): number => marksOf(e).reduce((a, b) => a + b, 0);
const mark = (e: Ent, k: number, v: number): void => { e.data['marks'] = marksOf(e).map((x, i) => (i === k ? Math.max(x, v) : x)); };

/** Tờ rời tay: ghi điểm, sang môn kế, tính lại hồi chiêu và độ mạnh theo chuỗi. */
function release(w: World, e: Ent, r: MoveRun, m: MoveDef): void {
  const k = SHEETS.indexOf(m.id);
  mark(e, k, 1);
  e.data['page'] = (k + 1) % N;
  e.data['chain'] = e.data['link'] ? Math.min(N - 1, (e.data['chain'] ?? 0) + 1) : 0;
  if (e.data['chain'] === 0) e.data['done'] = 0;
  r.scale *= 1 + e.data['chain'] * P(w, 'chainMul') + (e.data['read'] ? P(w, 'readMul') : 0);
  e.data['link'] = e.data['read'] = 0;
  e.cds['skill1'] = Math.round(m.cooldown * w.team(e.team).mods.cooldown);
}
/** Tờ Toán xóa một viên đạn trên đường lướt (Minh thì bật ngược được cả loạt). */
function cutShot(w: World, e: Ent, m: MoveDef): void {
  const box = boxOf(e, m.hits[0]?.box ?? [0, 0, 0, 0]);
  const o = w.s.ents.find((x) => x.kind === 'projectile' && !x.dead && !x.move && x.team >= 0 && x.team !== e.team && x.layer === e.layer && !!w.obj(x)?.hit && !w.obj(x)?.beam && overlap(box, x));
  if (!o) return;
  o.dead = true;
  e.data['cut'] = 1;
  w.cue('cue.sim.glass', cxOf(o), cyOf(o));
}

export const datSpecials: Record<string, MoveSpecial> = {
  'dat.toan': (w, e, r, m) => {
    if (r.t === m.startup) { release(w, e, r, m); e.data['cut'] = 0; }
    if (r.t >= m.startup && r.t < m.startup + m.active && !e.data['cut']) cutShot(w, e, m);
  },
  'dat.ly': (w, e, r, m) => { if (r.t === m.startup) release(w, e, r, m); },
  'dat.hoa': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    release(w, e, r, m);
    const at = aheadOf(w, e, m.params['dist'] ?? 48);
    plant(w, e, 'obj.dat_drop', 'move.dat.drop', at.x, at.y, r.depth, { k: r.scale });
  },
  /** Giọt đã đặt: hết ngòi thì nổ, thấy trước suốt thời gian chờ. */
  'dat.drop': (w, z, r, m) => {
    if (r.t !== m.startup) return;
    z.dead = true;
    w.cue('cue.sim.explode', cxOf(z), feetOf(z));
    burst(w, 'obj.dat_splash', cxOf(z), feetOf(z), z.team, w.ent(z.owner) ?? null, { scale: z.data['k'], depth: z.depth, moveId: 'move.dat.hoa' });
  },
  'dat.sinh': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    release(w, e, r, m);
    const at = aheadOf(w, e, m.params['dist'] ?? 34);
    plant(w, e, SEED, 'move.dat.seed', at.x, at.y, r.depth, { k: r.scale, meter: 0 });
  },
  /** Mầm: chín rồi mới nở khi bị chạm; để lâu không mạnh thêm và hết hạn thì tàn, khác bào tử của Vy. */
  'dat.seed': (w, z, r, m) => {
    z.data['meter'] = Math.min(1, r.t / m.startup);
    if (r.t >= m.total - 1) { z.dead = true; return; }
    if (r.t < m.startup || !w.foes(z.team).some((t) => t.layer === z.layer && t.inv === 0 && t.state !== 'dodge' && overlap(z, t))) return;
    z.dead = true;
    w.cue('cue.sim.explode', cxOf(z), feetOf(z));
    burst(w, 'obj.dat_bloom', cxOf(z), feetOf(z), z.team, w.ent(z.owner) ?? null, { scale: z.data['k'], depth: z.depth, moveId: 'move.dat.sinh' });
  },
  'dat.flip': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    mark(e, pageOf(e), 1); // cất vào áo, tính như tờ gạch
    e.data['page'] = (pageOf(e) + 1) % N;
    e.cds['skill1'] = Math.max(0, (e.cds['skill1'] ?? 0) - (m.params['trim'] ?? 0));
  },
  'dat.ultimate': (w, e, r, m) => {
    if (r.t !== m.startup) return;
    r.scale *= 1 + points(e) * P(w, 'pointMul');
    e.data['marks'] = [0, 0, 0, 0];
    w.shake(5);
  },
  /** Rút ngắn hồi chiêu cho người đang đánh. */
  'dat.assist': (w, e, r, m) => {
    const a = w.active(e.team);
    if (r.t !== m.startup || !a || a === e) return;
    for (const k of ['skill1', 'skill2']) if ((a.cds[k] ?? 0) > 0) a.cds[k] = Math.max(0, (a.cds[k] as number) - (m.params['trim'] ?? 0));
  },
};

/** Quãng mà mỗi tờ trúng được người đứng yên: [gần nhất, xa nhất, lệch cao tối đa]. */
const FIT = [[0, 62, 30], [0, 92, 34], [8, 82, 30], [0, 58, 34]] as const;
const fits = (k: number, dist: number, dy: number): boolean => { const f = FIT[k % N]!; return dist >= f[0] && dist <= f[1] && Math.abs(dy) <= f[2]; };
const flowing = (e: Ent): boolean => (e.data['flow'] ?? 0) > 0;
const expert = (w: World): boolean => w.ai.react <= 10;

export const datHooks: FighterHooks = {
  tick(_w, e) { if (e.data['flow'] > 0) e.data['flow']--; },
  resolve: (_w, e, slot) => (slot === 'skill1' ? SHEETS[pageOf(e)] : undefined),
  freeCast(_w, e, slot) {
    if (slot !== 'skill1') return false;
    e.data['link'] = flowing(e) ? 1 : 0;
    e.data['flow'] = 0;
    return e.data['link'] === 1;
  },
  onHit(w, e, p, dealt) {
    const k = SHEETS.indexOf(p.moveId);
    if (k < 0 || dealt <= 0) return;
    mark(e, k, 2);
    if (k === 0) e.vx = 0; // chạm là dừng, để tờ sau còn địch ở trước mặt
    e.cds['skill1'] = Math.min(e.cds['skill1'] ?? 0, Math.round(P(w, 'refund') * w.team(e.team).mods.cooldown));
    if ((e.data['chain'] ?? 0) < N - 1) { e.data['flow'] = P(w, 'flow'); return; }
    if (e.data['done']) return;
    e.data['done'] = 1; // trọn bốn tờ một mạch: thưởng một lần rồi khép chuỗi
    e.data['flow'] = 0;
    w.addEnergy(e.team, P(w, 'fullEnergy'));
    w.cue('cue.sim.reaction', cxOf(e), cyOf(e));
  },
  /** Lật trang xuyên qua đòn: đọc trúng, tờ kế rút ngay và mạnh hơn. */
  onEvade(w, e) {
    if (e.move?.id !== 'move.dat.skill2' || e.data['read']) return;
    e.data['read'] = 1;
    e.data['flow'] = P(w, 'flow');
    w.addEnergy(e.team, P(w, 'readEnergy'));
    w.cue('cue.sim.perfect_dodge', cxOf(e), cyOf(e));
  },
  meter: (e) => points(e) / (N * 2),
  sheets: (e) => ({ next: pageOf(e), marks: marksOf(e).slice(), flow: e.data['flow'] ?? 0, chain: e.data['chain'] ?? 0 }),
  ai(w, me, foe, dist, dy) {
    const k = pageOf(me);
    const can = ready(me, 'skill1') || (flowing(me) && expert(w)); // còn mạch thì aiRush lo
    const facing = (cxOf(foe) - cxOf(me)) * me.facing > 0;
    // Mức cao không ném tờ vào thế đỡ: chờ địch đang choáng, đang ra đòn hoặc đang ở trên không; giọt và mầm thì đặt trước được
    const open = !expert(w) || k >= 2 || foe.stun > 0 || !!foe.move || !foe.ground;
    if (can && facing && open && foe.state !== 'guard' && fits(k, dist, dy)) return Btn.Skill1;
    if (!ready(me, 'skill2') || !me.ground || dist > 130) return 0;
    // Lật khi tờ kế không hợp chỗ đứng mà tờ sau nó thì hợp, hoặc vừa rút trượt và còn phải chờ lâu
    if (can) return (foe.stun > 0 || foe.move) && facing && fits(k + 1, dist + 14, dy) ? Btn.Skill2 : 0;
    return !me.move && (me.cds['skill1'] ?? 0) > (w.d.moves['move.dat.skill2']?.params['trim'] ?? 0) * 0.6 && dist > 40 ? Btn.Skill2 : 0;
  },
  /** Còn mạch thì nối ngay, kể cả lúc đang thu tay. Mức cao gần như không lỡ, mức thấp hay lỡ. */
  aiRush(w, me, foe, dist, dy) {
    if (!flowing(me)) {
      // Tờ vừa trượt hoặc bị đỡ: lật trang ngay trong lúc thu tay, khỏi chịu đòn phạt và rút lại sớm
      const m = w.move(me);
      const missed = !!m && !!me.move && SHEETS.includes(m.id) && me.move.contact < 2 && me.move.t >= m.startup + m.active;
      return missed && ready(me, 'skill2') && me.ground && dist < 96 && Math.abs(dy) < 40 ? Btn.Skill2 : 0;
    }
    const k = pageOf(me);
    if (fits(k, dist, dy)) return Btn.Skill1;
    return expert(w) && !me.move && me.ground && ready(me, 'skill2') && fits(k + 1, dist + 14, dy) ? Btn.Skill2 : 0;
  },
  aiRate: (w, me) => (flowing(me) ? (expert(w) ? 0.45 : w.ai.react >= 16 ? 0.015 : 0.035) : expert(w) ? 0.4 : w.ai.react >= 16 ? 0.05 : 0.2),
  /** Mức cao giữ tuyệt kỹ tới khi tập nháp dày. */
  aiUlt: (w, me) => !expert(w) || points(me) >= 5,
  aiRead: (w, me) => (ready(me, 'skill2') && me.ground && !me.move && w.ai.react < 16 ? Btn.Skill2 : 0),
};
