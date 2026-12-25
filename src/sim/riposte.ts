/**
 * Phản đòn: thưởng cho một CHUỖI đỡ. Chỉ Cốt truyện (rules.json → counter.duel = 0).
 * Khác parry (đỡ đúng lúc, sẵn có): parry thưởng ngay cho MỘT lần bấm chuẩn bằng cách làm địch choáng; phản đòn cần `need` lần đỡ
 * liên tiếp, đỡ thường hay đỡ đúng lúc đều tính, rồi người chơi phải tự bấm Đánh trong cửa. Khác chiêu thủ thế của Quyên (MoveDef.counter).
 * Chuỗi thuộc người đang điều khiển: đổi người là rã, vì đó là nhịp tay của một người, và để không gom chuỗi bằng máu của người này rồi phản bằng người kia.
 */
import { clamp } from './math';
import { cxOf, cyOf, feetOf, overlap, type Pending, type World } from './world';
import { makeHit } from './defs';
import { pageBusy, runs } from './slow';
import type { Chain, Ent, FighterDef, MoveDef, Team } from './types';

export const riposteOn = (w: World, team = 0): boolean => w.d.rules.counter.need > 0 && (w.mode === 'story' ? team === 0 : w.d.rules.counter.duel > 0);
const chainOf = (t: Team): Chain | undefined => t.data['chain'] as Chain | undefined;
const say = (w: World, e: Ent, phase: 'step' | 'ready' | 'hit' | 'lost', n: number): void => {
  w.events.push({ type: 'counter', tick: w.s.tick, team: e.team as 0 | 1, byId: e.id, phase, n, need: w.d.rules.counter.need });
};

/** `e` vừa đỡ được đòn `p` (đỡ thường hoặc đỡ đúng lúc). */
export function chainUp(w: World, p: Pending, e: Ent): void {
  const R = w.d.rules.counter;
  if (e.kind !== 'fighter' || e.role !== 'active' || e.team < 0 || p.team === e.team || !riposteOn(w, e.team) || pageBusy(w)) return;
  const t = w.team(e.team);
  let c = chainOf(t);
  if (!c || c.who !== e.id) t.data['chain'] = c = { who: e.id, n: 0, left: 0, ready: 0, foe: 0, key: '', keyAge: 0 };
  // Các nhịp của cùng một đòn: cùng kẻ đánh, cùng chiêu, cách nhau không quá `same` tick của chính nó (không chiêu nào của địch kịp ra lại trong chừng đó)
  const key = `${p.owner?.id ?? 0}:${p.moveId}`;
  const same = c.key === key && c.keyAge <= R.same;
  c.key = key;
  c.keyAge = 0;
  if (c.ready > 0 || same) return;
  c.n++;
  c.left = R.chainWindow;
  c.foe = p.owner?.id ?? 0;
  say(w, e, 'step', c.n);
  if (c.n < R.need) return;
  c.ready = R.window;
  say(w, e, 'ready', c.n);
  w.cue('cue.sim.riposte_ready', cxOf(e), e.y);
}

/** Bị trúng, vỡ thế, đổi người, quá giờ: chuỗi rã. */
export function chainBreak(w: World, e: Ent): void {
  if (e.team < 0) return;
  const t = w.s.teams[e.team];
  const c = t && chainOf(t);
  if (!c || c.who !== e.id) return;
  delete t.data['chain'];
  say(w, e, 'lost', 0);
}

/** Sau lượt hành động của đội: đếm lùi hai đồng hồ. Hitstop không ăn vào cửa. */
export function stepChain(w: World, ti: number): void {
  const t = w.team(ti);
  const c = chainOf(t);
  if (!c) return;
  const by = w.ent(c.foe);
  if (!by || runs(w, by)) c.keyAge++;
  const e = w.active(ti);
  if (!e || e.id !== c.who || e.hp <= 0 || pageBusy(w)) {
    delete t.data['chain'];
    const was = w.ent(c.who);
    if (was) say(w, was, 'lost', 0);
    return;
  }
  if (c.ready > 0 ? --c.ready === 0 : --c.left <= 0) chainBreak(w, e);
}

/** Đòn thường mạnh nhất trong chuỗi đánh đất: mượn hoạt ảnh và mức sát thương. */
export function strongest(w: World, e: Ent): { move: MoveDef; damage: number } {
  let id: string | undefined = (w.d.fighters[e.defId] as FighterDef).moves['attack'];
  let best: { move: MoveDef; damage: number } | null = null;
  for (let k = 0; id && k < 8; k++) {
    const m = w.d.moves[id] as MoveDef;
    const own = m.hits.reduce((a, h) => Math.max(a, h.damage), 0);
    const shot = m.spawn.reduce((a, s) => Math.max(a, w.d.objects[s.object]?.hit?.damage ?? 0), 0);
    const damage = Math.max(own, shot);
    if (!best || damage > best.damage) best = { move: m, damage };
    id = m.next;
  }
  return best as { move: MoveDef; damage: number };
}

const target = (w: World, c: Chain, e: Ent): Ent | undefined => {
  const f = w.ent(c.foe);
  const R = w.d.rules.counter;
  return f && w.hittable(f, e.team) && f.layer === e.layer && Math.abs(cxOf(f) - cxOf(e)) <= R.reach && Math.abs(cyOf(f) - cyOf(e)) <= R.reachY ? f : undefined;
};

/** Bấm Đánh trong cửa: bật khỏi thế đỡ (kể cả đang khựng vì đỡ) và lao tới kẻ vừa bị đỡ. Trả true khi đã ra đòn. */
export function tryRiposte(w: World, ti: number, e: Ent): boolean {
  const t = w.team(ti);
  const c = chainOf(t);
  if (!c?.ready || c.who !== e.id || t.buf.attack <= 0 || e.stun > 0 || e.move || e.state === 'dodge' || !e.ground) return false;
  const R = w.d.rules.counter;
  const f = target(w, c, e);
  if (f) e.facing = cxOf(f) < cxOf(e) ? -1 : 1;
  const { move } = strongest(w, e);
  t.buf.attack = 0;
  e.blockstun = 0;
  w.startMove(e, move.id);
  if (e.move) {
    const run = e.move as NonNullable<Ent['move']>;
    run.t = Math.max(0, move.startup - R.startup);
    run.riposte = f?.id ?? -1;
  }
  delete t.data['chain'];
  return true;
}

/** Thay cho khung chiêu thường khi đòn đang chạy là đòn phản: lao, rồi một nhát duy nhất ở đầu pha active. */
export function runRiposte(w: World, e: Ent, m: MoveDef): void {
  const r = e.move;
  if (!r?.riposte) return;
  const R = w.d.rules.counter;
  const f = w.ent(r.riposte);
  const alive = f && w.hittable(f, e.team);
  if (r.t < m.startup) {
    const gap = alive ? Math.abs(cxOf(f) - cxOf(e)) - (f.w + e.w) / 2 - 4 : 30;
    const v = clamp(gap / Math.max(1, m.startup - r.t), 0, R.speed);
    // Không lao xuống hố
    e.vx = w.groundBelow(cxOf(e) + e.facing * (v + e.w), feetOf(e) - 2) === null ? 0 : v * e.facing;
    return;
  }
  if (r.t !== m.startup) return;
  e.vx = 0;
  const box = { x: e.facing > 0 ? cxOf(e) : cxOf(e) - R.boxW, y: feetOf(e) - R.boxH, w: R.boxW, h: R.boxH };
  const hit = makeHit({ box: [0, 0, 0, 0], damage: Math.round(strongest(w, e).damage * R.mult), hitstun: R.stun, blockstun: 20, kb: [4.6, 3], hitstop: 10, chip: 0, poise: 60, energy: R.energy, tags: [], unblockable: true });
  const from = w.pending.length;
  w.hitArea(box, e.team, hit, { owner: e, moveId: m.id });
  if (alive && Math.abs(cxOf(f) - cxOf(e)) <= (f.w + e.w) / 2 + R.boxW && Math.abs(cyOf(f) - cyOf(e)) <= R.reachY && !overlap(box, f)) w.hitArea({ x: f.x, y: f.y, w: f.w, h: f.h }, e.team, hit, { owner: e, moveId: m.id });
  // Đẩy ra xa người đánh, và mỗi mục tiêu chỉ một lần
  const seen = new Set<number>();
  const mine = w.pending.splice(from).filter((p) => !seen.has(p.target.id) && !!seen.add(p.target.id));
  for (const p of mine) { p.dir = e.facing; p.cx = cxOf(e); }
  w.pending.push(...mine);
  if (mine.length) r.contact = 2;
  w.shake(4);
  say(w, e, 'hit', mine.length);
  w.cue('cue.sim.riposte_hit', cxOf(e) + e.facing * 20, cyOf(e));
}

/** Bất khả xâm phạm từ lúc lao tới hết pha active. */
export const riposteInv = (e: Ent, m: MoveDef | undefined): boolean => !!e.move?.riposte && !!m && e.move.t < m.startup + m.active;

export function chainView(w: World): { n: number; need: number; left: number; leftMax: number; ready: number; readyMax: number } | null {
  if (w.mode !== 'story' || !riposteOn(w)) return null;
  const R = w.d.rules.counter;
  const c = chainOf(w.team(0));
  return { n: c?.n ?? 0, need: R.need, left: c?.left ?? 0, leftMax: R.chainWindow, ready: c?.ready ?? 0, readyMax: R.window };
}
