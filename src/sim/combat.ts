/** Vòng đời chiêu, gom đòn, áp dụng đòn (đỡ, đỡ đúng lúc, né, giáp, combo, KO). */
import type { Rect } from '../contract/sim';
import type { CancelInto, Ent, HitDef, MoveDef } from './types';
import { boxOf, cxOf, cyOf, feetOf, overlap, type Pending, type World } from './world';
import { clamp } from './math';
import { hooksOf, moveSpecials } from './fighters';
import { peel } from './fighters/huan';
import { isRival, yieldRival } from './rival';
import { bosses, catchHooks, eachUpgrade, enemies, hitHooks } from './ext/registry';
import { soak } from './ext/nhot';
import { chainBreak, chainUp, riposteInv, runRiposte } from './riposte';
import { runs, trySlow } from './slow';
import { toolPar } from './ext/tool_data';
import { auraReactions, touchObjects } from './reactions';

export type Phase = 'startup' | 'active' | 'recovery';
export const phaseOf = (m: MoveDef, t: number): Phase => (t < m.startup ? 'startup' : t < m.startup + m.active ? 'active' : 'recovery');

/** Đầu tick: tiến khung chiêu và các bộ đếm trạng thái. Chiêu hết ở đây nên có thể hành động ngay trong tick. */
export function advanceUnit(w: World, e: Ent): void {
  e.st++;
  if (e.move) {
    e.move.t++;
    e.st = e.move.t;
    if (e.move.t >= (w.d.moves[e.move.id] as MoveDef).total) { e.move = null; w.setState(e, 'idle'); }
  }
  if (e.inv > 0) e.inv--;
  if (e.dodgeCd > 0) e.dodgeCd--;
  if (e.parryLock > 0) e.parryLock--;
  if (e.state === 'guard') e.guardAge++;
  const wasStunned = e.stun > 0 || e.blockstun > 0;
  if (e.stun > 0 && --e.stun === 0) { if (e.poise <= 0) e.poise = w.d.rules.guard.poise; w.setState(e, 'idle'); }
  if (e.blockstun > 0) e.blockstun--;
  if (wasStunned) { if (e.cHits > 0) e.cTicks++; e.cFree = 0; }
  else if (e.cHits > 0 && ++e.cFree >= w.d.rules.combo.resetTicks) e.cHits = e.cTicks = e.cFree = 0;
  if (e.poiseWait > 0) e.poiseWait--;
  else if (e.poise < w.d.rules.guard.poise && e.stun === 0) e.poise = Math.min(w.d.rules.guard.poise, e.poise + w.d.rules.guard.regen);
  for (const k in e.cds) if ((e.cds[k] as number) > 0) (e.cds[k] as number)--;
  for (const k in e.status) if (--(e.status[k] as number) <= 0) delete e.status[k];
}

export function canCancel(w: World, e: Ent, into: CancelInto): boolean {
  const r = e.move;
  if (!r) return true;
  const m = w.d.moves[r.id] as MoveDef;
  if (into === 'normal' && !m.next && m.kind === 'normal') return false;
  for (const c of m.cancel) {
    if (c.into !== into) continue;
    const from = c.from === 'active' ? m.startup : c.from === 'recovery' ? m.startup + m.active : c.from;
    if (r.t >= from && (c.on === 'always' || (c.on === 'contact' ? r.contact > 0 : r.contact === 2))) return true;
  }
  return false;
}

/** Xử lý khung hiện tại: chuyển động, sinh vật, logic riêng. */
export function runFrame(w: World, e: Ent): void {
  const r = e.move;
  if (!r) return;
  const m = w.d.moves[r.id] as MoveDef;
  if (r.riposte) return runRiposte(w, e, m);
  for (const k of m.motion) {
    if (k.at !== r.t) continue;
    if (k.vx !== undefined) e.vx = k.vx * e.facing;
    if (k.vy !== undefined) e.vy = -k.vy;
  }
  if (r.t === m.startup && m.cue) w.cue(m.cue, cxOf(e), cyOf(e));
  for (const s of m.spawn) {
    if (s.at !== r.t) continue;
    w.spawn(s.object, e.team, cxOf(e) + s.dx * e.facing, feetOf(e) - s.dy, { owner: e.owner || e.id, vx: (s.vx ?? 0) * e.facing, vy: s.vy ?? 0, facing: e.facing, depth: r.depth, scale: r.scale, data: { moveId: r.id, echo: r.echo } });
  }
  if (m.special) moveSpecials[m.special]?.(w, e, r, m);
}

const isInv = (w: World, e: Ent): boolean => {
  if (e.inv > 0) return true;
  const D = w.d.rules.dodge;
  if (e.state === 'dodge' && e.st >= D.invFrom && e.st < D.invTo) return true;
  const m = w.move(e);
  if (riposteInv(e, m)) return true;
  return !!(m?.inv && e.move && e.move.t >= m.inv[0] && e.move.t < m.inv[1]);
};
export { isInv };

/** Tường tinh thể của đội mục tiêu nằm giữa hai bên và chạm hộp đòn → che mục tiêu. */
export function walled(w: World, box: Rect, from: Ent, t: Ent): boolean {
  for (const c of w.s.ents) {
    if (c.dead || c.kind !== 'prop' || c === t || c.team !== t.team || !w.obj(c)?.blocks.includes('shot') || !overlap(box, c)) continue;
    const a = cxOf(from);
    const b = cxOf(t);
    const m = cxOf(c);
    if ((m - a) * (b - m) > 0) return true;
  }
  return false;
}

/** Gom đòn cận chiến từ mọi thực thể đang ở pha active. */
export function gatherMelee(w: World): void {
  for (const e of w.s.ents.slice()) {
    const r = e.move;
    if (!r || r.riposte || !e.on || e.dead || !runs(w, e)) continue;
    const m = w.d.moves[r.id] as MoveDef;
    const reach = e.team >= 0 ? (w.s.teams[e.team]?.mods.reach ?? 1) : 1;
    m.hits.forEach((h, i) => {
      const from = m.startup + (h.at ?? 0);
      if (r.t < from || r.t >= from + (h.len ?? m.active - (h.at ?? 0))) return;
      const box = boxOf(e, h.box, reach);
      const tags = r.echo ? [...h.tags.filter((t) => t !== 'echo'), 'echo'] : h.tags;
      const owner = w.ownerOf(e) ?? e;
      if (tags.length) touchObjects(w, box, e.team, tags, r.id, r.depth, owner);
      for (const t of w.s.ents) {
        const key = i * 1e6 + t.id;
        if (!w.hittable(t, e.team) || t.layer !== e.layer || r.hit.includes(key) || (m.once && r.hit.some((k) => k % 1e6 === t.id)) || !overlap(box, t) || walled(w, box, e, t)) continue;
        r.hit.push(key);
        w.pending.push({ src: e, owner, team: e.team, target: t, hit: h, moveId: r.id, scale: r.scale, dir: h.box[0] < -20 ? (cxOf(t) < cxOf(e) ? -1 : 1) : e.facing, cx: cxOf(e), cy: cyOf(e), depth: r.depth, echo: r.echo, melee: true, tags });
      }
    });
  }
}

export function applyPending(w: World): void {
  const list = w.pending;
  w.pending = [];
  for (const p of list) applyHit(w, p);
  if (w.pending.length) applyPending(w); // phản công/phản ứng sinh thêm; giới hạn bởi maxChain
}

/** Người chơi lấy thân che vật (protect, escort): đứng sát vật, ở phía đòn bay tới, không đang né. Người chơi vẫn tự ăn hoặc tự đỡ đòn đó. */
function shielded(w: World, p: Pending): boolean {
  const u = w.player();
  const guard = w.s.room.obj['guard'] as number[] | undefined;
  if (!guard?.includes(p.target.id) || !u || u.hp <= 0 || u.stun > 0 || u.state === 'dodge' || u.layer !== p.target.layer) return false;
  const dx = (cxOf(u) - cxOf(p.target)) * p.dir;
  return Math.abs(feetOf(u) - feetOf(p.target)) < 30 && dx <= 14 && dx >= -(p.target.w / 2 + 26);
}

function hurtProp(w: World, p: Pending): void {
  const t = p.target;
  const guarded = w.mode === 'story' && t.team === 0 && !w.obj(t); // vật cần bảo vệ, không phải vật do chiêu sinh ra
  if (guarded && shielded(w, p)) { w.cue('cue.sim.block', cxOf(t), cyOf(t)); markContact(p, 1); return; }
  if (guarded && w.s.room.obj['guard']) {
    // Vừa trúng thì nghỉ một nhịp: nhiều địch dồn cùng lúc không làm vỡ vật trong chớp mắt
    if (w.s.tick < (t.data['mercy'] ?? 0)) { markContact(p, 1); return; }
    t.data['mercy'] = w.s.tick + (w.d.objectives['protect']?.['mercy'] ?? 0);
  }
  const dmg = guarded ? (p.hit.propDamage ?? w.d.rules.protect.perHit) : (w.obj(t)?.params['perHit'] ?? Math.max(1, Math.round(p.hit.damage * p.scale)));
  t.hp = Math.max(0, t.hp - dmg);
  w.events.push({ type: 'hit', tick: w.s.tick, attackerId: p.owner?.id ?? 0, targetId: t.id, moveId: p.moveId, damage: dmg, x: cxOf(t), y: cyOf(t), blocked: false });
  w.hitstop(2);
  w.cue(t.hp <= 0 ? 'cue.sim.break' : 'cue.sim.hit_object', cxOf(t), cyOf(t));
  if (t.hp <= 0) {
    t.dead = true;
    const maker = t.owner ? w.ent(t.owner) : undefined;
    if (maker?.kind === 'fighter') hooksOf(maker).onBroken?.(w, maker, t);
  }
}

function touchStall(w: World, p: Pending): void {
  for (const i of [p.team, p.target.team]) if (i >= 0 && w.s.teams[i]) w.team(i).stall = 0;
}

function parry(w: World, p: Pending, t: Ent): void {
  const G = w.d.rules.guard;
  t.inv = Math.max(t.inv, G.parryInv);
  t.parryLock = 0;
  t.blockstun = 0;
  w.addEnergy(t.team, G.parryEnergy);
  const a = p.src && w.isUnit(p.src) ? p.src : null;
  w.events.push({ type: 'parry', tick: w.s.tick, byId: t.id, againstId: p.owner?.id ?? 0, x: cxOf(t) + t.facing * 8, y: cyOf(t) });
  w.cue('cue.sim.parry', cxOf(t), cyOf(t));
  w.hitstop(8);
  w.shake(3);
  if (a && a.hp > 0 && Math.abs(cxOf(a) - cxOf(t)) <= G.parryRange && !w.d.enemies[a.defId]?.parryImmune) {
    a.move = null;
    a.stun = G.parryStun;
    a.vx = -p.dir * 1.6;
    w.setState(a, 'hitstun');
  }
  hooksOf(t).onParry?.(w, t);
  eachUpgrade(w, t.team, (h) => h.onParry?.(w, t.team, t));
}

function perfectDodge(w: World, t: Ent): void {
  if (t.data['pd']) return;
  t.data['pd'] = 1;
  w.events.push({ type: 'dodge', tick: w.s.tick, byId: t.id, perfect: true });
  w.cue('cue.sim.perfect_dodge', cxOf(t), cyOf(t));
  w.addEnergy(t.team, 6);
  hooksOf(t).onPerfectDodge?.(w, t);
  eachUpgrade(w, t.team, (h) => h.onPerfectDodge?.(w, t.team, t));
}

function markContact(p: Pending, c: 1 | 2): void {
  const r = p.src?.move;
  if (r && r.id === p.moveId && r.contact < c) r.contact = c;
}

export function applyHit(w: World, p: Pending): void {
  const t = p.target;
  const h = p.hit;
  if (w.s.result || t.dead || t.hp <= 0 || !t.on) return;
  if (!w.isUnit(t) && peel(w, p)) { markContact(p, 1); return; }
  if (!w.isUnit(t)) { hurtProp(w, p); if (t.team !== p.team) markContact(p, 1); return; }
  if (isInv(w, t)) {
    trySlow(w, p, t);
    if (t.state === 'dodge' && t.st <= w.d.rules.dodge.perfect) perfectDodge(w, t);
    else if (t.move && t.kind === 'fighter') hooksOf(t).onEvade?.(w, t);
    return;
  }
  if (h.fresh && t.stun > 0) return; // đòn kẹp: trượt qua người đang choáng
  const R = w.d.rules;
  touchStall(w, p);
  // Đồng đội đang chắn (Assist của Sơn): chắn cho cả hai người
  if (t.team >= 0) {
    for (const g of w.s.ents) {
      const gm = g.team === t.team && g.on && g.hp > 0 ? w.move(g) : undefined;
      if (gm?.cover && g.move && phaseOf(gm, g.move.t) === 'active' && Math.abs(cxOf(g) - cxOf(t)) <= gm.cover) {
        block(w, p, g, 0.5);
        return;
      }
    }
  }
  const tm = w.move(t);
  const answer = tm && t.move && phaseOf(tm, t.move.t) === 'active' && !h.unblockable ? (tm.counter ?? (t.kind === 'fighter' ? hooksOf(t).counters?.(w, t, p) : undefined)) : undefined;
  if (answer) {
    t.facing = p.cx < cxOf(t) ? -1 : 1;
    w.startMove(t, answer);
    t.inv = 6;
    w.hitstop(8);
    w.cue('cue.sim.counter', cxOf(t), cyOf(t));
    return;
  }
  if (t.state === 'guard' && !h.unblockable) {
    if (t.guardAge < R.guard.parryWindow) { parry(w, p, t); chainUp(w, p, t); markContact(p, 1); return; }
    if (t.facing === -p.dir) {
      block(w, p, t, 1);
      if (t.poise <= 0) chainBreak(w, t);
      else chainUp(w, p, t);
      return;
    }
  }

  if (t.kind === 'fighter' && t.role === 'active') {
    let eaten = catchHooks.some((f) => f(w, p));
    eachUpgrade(w, t.team, (u) => { if (!eaten && u.absorb?.(w, t.team, p)) eaten = true; });
    if (eaten) { markContact(p, 1); w.cue('cue.sim.block', cxOf(t), cyOf(t)); return; }
  }

  // ── trúng ──
  chainBreak(w, t);
  const heavy = w.d.enemies[t.defId]?.heavy === true;
  const n = t.cHits;
  const scale = Math.max(R.combo.minScale, R.combo.scale[Math.min(n, R.combo.scale.length - 1)] as number);
  let dmg = h.damage * p.scale * scale;
  const at = p.team >= 0 ? w.s.teams[p.team] : undefined;
  const dt = t.team >= 0 ? w.s.teams[t.team] : undefined;
  if (at) dmg *= at.mods.damage;
  if (dt) dmg *= dt.mods.taken;
  if (dt && t.team === 0 && w.mode === 'story' && dt.members.length === 1) dmg *= R.story.soloTaken;
  // Đấu sĩ máu mỏng được bù ở Cốt truyện (params.storyTaken): Đối kháng giữ nguyên trần sức mạnh
  if (dt && t.team === 0 && w.mode === 'story' && t.kind === 'fighter') dmg *= w.d.fighters[t.defId]?.params['storyTaken'] ?? 1;
  if (t.status['corrode']) dmg *= R.corrode.taken;
  if (t.status['wrapped'] && h.damage > 0) { dmg *= R.wrapped.taken; delete t.status['wrapped']; w.cue('cue.sim.block', cxOf(t), cyOf(t)); }
  if (t.status['mark'] && p.team === 0 && p.moveId !== 'move.tool.den_pin') {
    dmg *= toolPar(w, 'tool.den_pin', 'bonus');
    t.data['marked'] = (t.data['marked'] ?? 0) + 1;
    if (t.data['marked'] >= toolPar(w, 'tool.den_pin', 'uses')) { delete t.status['mark']; t.data['marked'] = 0; }
  }
  if (p.team >= 0) eachUpgrade(w, p.team, (u) => { if (u.modDamage) dmg = u.modDamage(w, p.team, p, dmg); });

  let armored = heavy || (!!t.data['elite'] && !!tm && !!t.move && phaseOf(tm, t.move.t) !== 'recovery');
  if (tm?.armor && t.move && t.move.t >= tm.armor[0] && t.move.t < tm.armor[1] && t.move.armorUsed < tm.armor[2]) {
    t.move.armorUsed++;
    armored = true;
    dmg *= 0.7;
    w.cue('cue.sim.armor', cxOf(t), cyOf(t));
  }
  const dealt = soak(w, t, p.moveId, Math.min(t.hp, h.damage > 0 ? Math.max(1, Math.round(dmg)) : 0));
  t.hp -= dealt;
  if (t.kind === 'fighter') t.grey = Math.min(t.grey + dealt * R.grey.share, t.maxHp * R.grey.cap, t.maxHp - t.hp);
  if (p.team === 0 && dealt > 0) w.s.dealt = true;
  if (p.team === 0 && (t.kind === 'enemy' || isRival(w, t)) && w.s.room.obj['guard']) t.cds['aggro'] = 150; // đánh địch thì kéo nó khỏi vật đang giữ
  markContact(p, 2);
  w.events.push({ type: 'hit', tick: w.s.tick, attackerId: p.owner?.id ?? 0, targetId: t.id, moveId: p.moveId, damage: dealt, x: clamp((cxOf(t) + p.cx) / 2, t.x, t.x + t.w), y: cyOf(t), blocked: false });
  w.cue(h.damage * p.scale >= 60 ? 'cue.sim.hit_heavy' : 'cue.sim.hit_light', cxOf(t), cyOf(t));
  w.hitstop(h.hitstop);
  if (h.hitstop >= 7) w.shake(h.hitstop - 3);
  if (p.owner && p.team >= 0) w.addEnergy(p.team, h.energy * (p.echo ? R.energy.echoMul : 1));
  if (t.team >= 0) w.addEnergy(t.team, R.energy.onHurt);

  if (!armored) {
    t.move = null;
    t.cHits = n + 1;
    t.cFree = 0;
    t.stun = Math.max(R.combo.minStun, Math.round(h.hitstun * Math.max(0.35, 1 - n * R.combo.stunDecay)));
    t.blockstun = 0;
    t.state = 'hitstun';
    t.st = 0;
    knock(w, p, t);
    t.facing = p.dir === 1 ? -1 : 1;
    if (t.cHits >= R.combo.maxHits || t.cTicks >= R.combo.maxTicks) {
      // Trần cứng: bật ra và bất tử, không có vòng lặp vô hạn.
      t.vx = p.dir * 6;
      t.vy = -4;
      t.stun = 18;
      t.inv = R.combo.breakInv;
      w.cue('cue.sim.combo_break', cxOf(t), cyOf(t));
    }
  }
  if (h.status && !(h.status.light && heavy)) w.setStatus(t, h.status.id, h.status.ticks);
  if (p.tags.length && t.hp > 0) auraReactions(w, p);
  if (dealt > 0 && p.owner?.status['sealed']) delete p.owner.status['sealed']; // đánh trúng là tem bong

  if (p.owner && w.isUnit(p.owner)) hooksOf(p.owner).onHit?.(w, p.owner, p, dealt);
  if (t.kind === 'fighter') hooksOf(t).onHurt?.(w, t, p, dealt);
  if (p.team >= 0) eachUpgrade(w, p.team, (u) => u.onHit?.(w, p.team, p, dealt));
  if (t.team >= 0) eachUpgrade(w, t.team, (u) => u.onHurt?.(w, t.team, p, dealt));
  (enemies.get(t.defId) ?? bosses.get(t.defId))?.onHit?.(w, t, p, dealt);
  for (const f of hitHooks) f(w, p, dealt);
  if (t.hp <= 0) ko(w, t, p.dir);
}

function knock(w: World, p: Pending, t: Ent): void {
  const h = p.hit;
  if (h.pull > 0) {
    // Tới đúng điểm ngay trước mặt người hút khi hết thời gian bay
    const air = Math.max(8, Math.round((2 * h.kb[1]) / (w.d.rules.physics.gravity * 1.07)));
    t.vx = clamp((p.cx + (p.src?.facing ?? p.dir) * 24 - cxOf(t)) / air, -9, 9) * h.pull;
    t.status['pull'] = air;
  }
  else t.vx = h.kb[0] * p.dir;
  if (h.kb[1] !== 0) { t.vy = -h.kb[1]; t.ground = false; }
  else if (!t.ground) t.vy = Math.min(t.vy, -1.6); // giữ nạn nhân trên không trong chuỗi
}

function block(w: World, p: Pending, t: Ent, chipMul: number): void {
  const R = w.d.rules;
  const h: HitDef = p.hit;
  const dmg = Math.min(t.hp - 1, Math.round(h.damage * p.scale * h.chip * chipMul)); // chip không kết liễu
  t.hp -= Math.max(0, dmg);
  t.grey = Math.min(t.grey + Math.max(0, dmg), t.maxHp * R.grey.cap, t.maxHp - t.hp);
  t.poise -= h.poise * p.scale * chipMul;
  t.poiseWait = R.guard.regenDelay;
  t.vx = p.dir * Math.min(3.2, 1.2 + Math.abs(h.kb[0]) * 0.6);
  markContact(p, 1);
  w.events.push({ type: 'hit', tick: w.s.tick, attackerId: p.owner?.id ?? 0, targetId: t.id, moveId: p.moveId, damage: Math.max(0, dmg), x: cxOf(t) - p.dir * 8, y: cyOf(t), blocked: true });
  w.cue('cue.sim.block', cxOf(t), cyOf(t));
  w.hitstop(Math.max(2, h.hitstop - 2));
  if (p.team >= 0) w.addEnergy(p.team, h.energy * 0.4);
  if (t.kind === 'fighter') hooksOf(t).onBlock?.(w, t, p);
  if (p.owner?.kind === 'fighter') hooksOf(p.owner).onBlocked?.(w, p.owner, p);
  if (t.move) return; // người chắn hộ giữ nguyên chiêu
  if (t.poise <= 0) {
    t.stun = R.guard.breakStun;
    t.blockstun = 0;
    t.state = 'guardbreak';
    t.st = 0;
    w.shake(4);
    w.cue('cue.sim.guard_break', cxOf(t), cyOf(t));
  } else t.blockstun = h.blockstun;
}

export function ko(w: World, t: Ent, dir: 1 | -1): void {
  if (isRival(w, t)) return yieldRival(w, t);
  t.hp = 0;
  t.grey = 0;
  t.move = null;
  t.stun = t.blockstun = 0;
  t.state = 'ko';
  t.st = 0;
  t.vx = dir * 2.5;
  t.vy = -3;
  t.status = {};
  w.events.push({ type: 'ko', tick: w.s.tick, entityId: t.id, team: t.team, defId: t.defId });
  w.cue('cue.sim.ko', cxOf(t), cyOf(t));
  w.hitstop(t.kind === 'enemy' ? 4 : 10);
  w.shake(t.kind === 'enemy' ? 2 : 6);
  if (t.kind !== 'fighter') {
    t.life = 26;
    (enemies.get(t.defId) ?? bosses.get(t.defId))?.onDeath?.(w, t);
  }
}
