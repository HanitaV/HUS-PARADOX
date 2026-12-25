/** Điều khiển đấu sĩ: input buffer, chạy/nhảy, né, đỡ, ngắt chiêu. */
import { Btn, ToolBtn } from '../contract/sim';
import type { BufAction, Ent, FighterDef, Team } from './types';
import { cxOf, feetOf, type World } from './world';
import { canCancel } from './combat';
import { approach } from './math';
import { hooksOf } from './fighters';
import { deny, tryAssist, tryTag } from './team';
import { dropCarry } from './room';
import { toolMove } from './ext/tools';
import { tryRiposte } from './riposte';
import { flaskMove } from './zone/rest';

const MAP: [BufAction, number][] = [
  ['attack', Btn.Attack], ['skill1', Btn.Skill1], ['skill2', Btn.Skill2], ['dodge', Btn.Dodge], ['guard', Btn.Guard],
  ['tag', Btn.Tag], ['assist', Btn.Assist], ['ultimate', Btn.Ultimate], ['jump', Btn.Jump], ['interact', Btn.Interact],
  ['tool', ToolBtn.Tool], ['swap', ToolBtn.ToolSwap],
];

/** Gọi mọi tick, kể cả hitstop: khi đứng hình nút vẫn được nhớ và không hết hạn. */
export function readInput(w: World, t: Team, mask: number, frozen: boolean): void {
  t.prev = t.held;
  t.held = mask;
  const edge = mask & ~t.prev;
  for (const [a, b] of MAP) {
    if (!frozen && t.buf[a] > 0) t.buf[a]--;
    if (edge & b) t.buf[a] = a === 'jump' ? w.d.rules.physics.jumpBuffer : w.d.rules.input.buffer;
  }
}

const held = (t: Team, b: number): boolean => (t.held & b) !== 0;
const dirOf = (t: Team): -1 | 0 | 1 => (held(t, Btn.Left) === held(t, Btn.Right) ? 0 : held(t, Btn.Left) ? -1 : 1);

export function control(w: World, ti: number): void {
  const t = w.team(ti);
  const e = w.active(ti);
  if (!e || e.hp <= 0 || !e.on) return;
  if (tryTag(w, ti)) return; // người vào sân hành động được từ tick kế
  tryAssist(w, ti);
  if (e.stun > 0) return;
  const R = w.d.rules;
  const def = w.d.fighters[e.defId] as FighterDef;
  const dir = dirOf(t);
  const rooted = !!e.status['root'];
  const free = !e.move && e.blockstun === 0;

  // Phản đòn: ra được cả khi đang khựng vì vừa đỡ
  if (tryRiposte(w, ti, e)) { if (ti === 0) dropCarry(w); return; }
  if (e.blockstun > 0) { e.vx = approach(e.vx, 0, 0.18); return; }

  // Né đang chạy
  if (e.state === 'dodge' && !e.move) {
    const D = R.dodge;
    if (e.st < D.invTo) { e.vx = D.speed * e.data['dd']; e.vy = 0; } else e.vx = approach(e.vx, 0, 0.6);
    if (e.st < D.total - 5) return;
    if (e.st >= D.total) w.setState(e, 'idle');
  }

  // Đỡ: nhả là thoát; đỡ đúng lúc xong được phản đòn ngay
  if (e.state === 'guard' && !e.move) {
    const parried = e.guardAge <= R.guard.parryWindow + 10 && e.inv > 0;
    const stay = (held(t, Btn.Guard) || e.st < R.guard.minTicks) && e.ground;
    if (dir && dir !== e.facing) e.facing = dir;
    if (stay && !parried && t.buf.dodge === 0 && t.buf.jump === 0) { e.vx = approach(e.vx, 0, R.physics.friction); return; }
    if (!stay) w.setState(e, 'idle');
  }

  // Tuyệt kỹ
  if (t.buf.ultimate > 0) {
    const id = def.moves['ultimate'] as string;
    if (!canCancel(w, e, 'ultimate') || (w.d.moves[id]?.groundOnly && !e.ground)) deny(w, ti, 'ultimate', 'ultimate', 'state');
    else if (t.energy < R.energy.ultimate) deny(w, ti, 'ultimate', 'ultimate', 'energy');
    else {
      t.energy -= R.energy.ultimate;
      t.buf.ultimate = 0;
      begin(w, ti, e, id, dir);
      w.events.push({ type: 'ultimate', tick: w.s.tick, team: ti as 0 | 1, defId: e.defId });
      return;
    }
  }
  // Né
  if (t.buf.dodge > 0 && canCancel(w, e, 'dodge') && e.dodgeCd === 0 && !rooted && (e.ground || !e.airDodge) && e.state !== 'dodge') {
    t.buf.dodge = 0;
    e.move = null;
    e.state = 'dodge';
    e.st = 0;
    if (!e.ground) e.airDodge = true;
    e.dodgeCd = R.dodge.total + R.dodge.cooldown;
    e.data['dd'] = dir || e.facing;
    e.data['pd'] = 0;
    if (dir) e.facing = dir;
    e.vx = R.dodge.speed * e.data['dd'];
    e.vy = 0;
    w.events.push({ type: 'dodge', tick: w.s.tick, byId: e.id, perfect: false });
    w.cue('cue.sim.dodge', cxOf(e), feetOf(e));
    return;
  }
  // Kỹ năng
  for (const slot of ['skill1', 'skill2'] as const) {
    if (t.buf[slot] <= 0) continue;
    const H = hooksOf(e);
    const id = H.resolve?.(w, e, slot) ?? (def.moves[slot] as string);
    const m = w.d.moves[id];
    if (!m) continue;
    if (e.status['sealed'] || H.blocked?.(w, e, slot)) { deny(w, ti, slot, 'skill', 'state'); continue; }
    if (!canCancel(w, e, 'skill') || (m.groundOnly && !e.ground)) { deny(w, ti, slot, 'skill', 'state'); continue; }
    const isFree = H.freeCast?.(w, e, slot) ?? false;
    if (!isFree && (e.cds[slot] ?? 0) > 0) { deny(w, ti, slot, 'skill', 'cooldown'); continue; }
    t.buf[slot] = 0;
    if (!isFree) e.cds[slot] = Math.round(m.cooldown * t.mods.cooldown);
    begin(w, ti, e, id, dir);
    return;
  }
  // Bình trà: giữ Down rồi bấm Tool (hết bit nút nên gộp)
  const flask = ti === 0 && t.buf.tool > 0 && held(t, Btn.Down) ? flaskMove(w, e) : null;
  if (flask === 'move.flask') { t.buf.tool = 0; begin(w, ti, e, flask, dir); return; }
  if (flask === 'denied') { t.buf.tool = 1; deny(w, ti, 'tool', 'skill', 'state', 'flask'); t.buf.tool = 0; }
  // Dụng cụ
  const tool = flask ? null : toolMove(w, ti, e);
  if (tool) { begin(w, ti, e, tool, dir); return; }
  // Đỡ
  if (free && e.state !== 'guard' && e.state !== 'dodge' && e.ground && (held(t, Btn.Guard) || t.buf.guard > 0)) {
    const fresh = t.buf.guard > 0;
    t.buf.guard = 0;
    e.guardAge = fresh && e.parryLock === 0 ? 0 : 999;
    if (fresh) e.parryLock = R.guard.parryLockout;
    w.setState(e, 'guard');
    if (dir) e.facing = dir;
    e.vx = 0;
    w.cue('cue.sim.guard_up', cxOf(e), feetOf(e));
    return;
  }
  // Đòn thường
  if (t.buf.attack > 0 && canCancel(w, e, 'normal')) {
    const m = w.move(e);
    const slot = e.ground ? 'attack' : 'air';
    const id = (e.ground ? m?.next : undefined) ?? hooksOf(e).resolve?.(w, e, slot) ?? (def.moves[slot] as string);
    t.buf.attack = 0;
    begin(w, ti, e, id, dir);
    return;
  }
  // Nhảy. params.airJumps: số lần nhảy thêm trên không (data.aj đếm, hook của đấu sĩ trả về 0 khi chạm đất)
  const airJump = !e.ground && e.coyote === 0 && (e.data['aj'] ?? 0) < (def.params['airJumps'] ?? 0);
  if (t.buf.jump > 0 && !rooted && canCancel(w, e, 'jump') && (((e.ground || e.coyote > 0) && !e.jumping) || airJump)) {
    t.buf.jump = 0;
    e.move = null;
    const onPlat = e.ground && !w.s.room.solids.some((r) => Math.abs(r.y - feetOf(e)) < 0.01 && cxOf(e) >= r.x && cxOf(e) <= r.x + r.w);
    if (held(t, Btn.Down) && onPlat) { e.drop = w.zone ? 4 : 10; e.vy = 1; }
    else {
      e.vy = -def.jump * (hooksOf(e).jumpMul?.(w, e) ?? 1) * (airJump ? (def.params['airJumpMul'] ?? 1) : 1);
      if (airJump) e.data['aj'] = (e.data['aj'] ?? 0) + 1;
      e.jumping = true;
      w.cue('cue.sim.jump', cxOf(e), feetOf(e));
    }
    e.ground = false;
    e.coyote = 0;
  }
  if (e.jumping && !held(t, Btn.Jump) && e.vy < -1.5) { e.vy *= R.physics.jumpCut; e.jumping = false; }

  if (e.move) { if (!e.ground && dir) e.vx = approach(e.vx, def.airSpeed * dir, R.physics.airAccel * 0.5); return; }
  if (e.state === 'dodge') return;
  // Chạy
  const carrying = ti === 0 && w.s.room.carry?.state === 'carried';
  const mul = t.mods.speed * (hooksOf(e).speedMul?.(w, e) ?? 1) * (carrying ? R.carry.speed : 1);
  const grip = e.status['slick'] ? 0.3 : 1; // chỗ Lãng vừa lau
  if (rooted) e.vx = 0;
  else if (dir) {
    e.facing = dir;
    e.vx = approach(e.vx, (e.ground ? def.speed : def.airSpeed) * mul * dir, e.ground ? R.physics.accel * grip : R.physics.airAccel);
  } else e.vx = approach(e.vx, 0, e.ground ? R.physics.friction * grip : 0.1);
  w.setState(e, e.ground ? (dir && !rooted ? 'run' : 'idle') : e.vy < 0 ? 'jump' : 'fall');
}

function begin(w: World, ti: number, e: Ent, id: string, dir: -1 | 0 | 1): void {
  if (dir) e.facing = dir;
  if (ti === 0) dropCarry(w); // muốn đánh thì buông vật đang mang
  if (e.ground && !e.move) e.vx *= 0.4;
  w.startMove(e, id);
}
