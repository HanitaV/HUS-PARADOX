/** Va chạm AABB với solids, nền một chiều, thân người và vật chắn. */
import type { Ent } from './types';
import { cxOf, feetOf, overlap, type World } from './world';
import { approach, clamp } from './math';

const EPS = 0.001;

export function moveEnt(w: World, e: Ent, ghost: boolean, through = false): void {
  const R = w.s.room;
  e.x += e.vx;
  if (!ghost) {
    for (const r of R.solids) {
      if (!overlap(e, r) || feetOf(e) <= r.y + EPS) continue;
      if (e.vx > 0) e.x = r.x - e.w;
      else if (e.vx < 0) e.x = r.x + r.w;
      e.vx = 0;
    }
  }
  const before = feetOf(e);
  e.y += e.vy;
  e.ground = false;
  if (ghost) return;
  for (const r of R.solids) {
    if (!overlap(e, r)) continue;
    if (e.vy >= 0 && before <= r.y + 8) { e.y = r.y - e.h; e.ground = true; }
    else if (e.vy < 0) e.y = r.y + r.h;
    e.vy = 0;
  }
  if (!through && e.vy >= 0 && e.drop === 0) {
    const feet = feetOf(e);
    for (const r of R.extra ? [...R.platforms, ...R.extra] : R.platforms) {
      if (e.x + e.w > r.x && e.x < r.x + r.w && before <= r.y + EPS && feet >= r.y) {
        e.y = r.y - e.h;
        e.vy = 0;
        e.ground = true;
        break;
      }
    }
  }
  // Đứng yên trên mép: feet == r.y không tính là overlap, dò thêm.
  if (!e.ground && e.vy === 0) {
    const feet = feetOf(e);
    for (const r of R.solids) if (Math.abs(r.y - feet) < 0.01 && e.x + e.w > r.x && e.x < r.x + r.w) e.ground = true;
  }
}

export function gravity(w: World, e: Ent): void {
  const P = w.d.rules.physics;
  const g = e.status['float'] ? P.gravity * 0.22 : P.gravity;
  e.vy = Math.min(P.maxFall, e.vy + (e.vy > 0 ? g * P.fallMul : g));
}

/** Khu rộng: bị đẩy (thân người, đổi người to hơn) lún vào tường thì ra lại đúng phía vừa lún, không văng xuyên tường. */
function unstick(w: World, e: Ent): void {
  for (const r of w.s.room.solids) {
    if (!overlap(e, r) || feetOf(e) <= r.y + 8 || e.y >= r.y + r.h - 8) continue;
    const l = e.x + e.w - r.x;
    const g = r.x + r.w - e.x;
    if (Math.min(l, g) <= 11) e.x += l < g ? -l : g;
  }
}

/** Vật lý cho đấu sĩ và địch. */
export function stepUnit(w: World, e: Ent): void {
  const P = w.d.rules.physics;
  const fly = w.d.enemies[e.defId]?.fly === true && e.hp > 0;
  if (e.drop > 0) e.drop--;
  if (w.zone) unstick(w, e);
  const wasGround = e.ground;
  if (e.stun > 0 || e.hp <= 0) e.vx = approach(e.vx, 0, e.ground ? P.stunFriction : 0.03);
  else if (e.move && e.ground && !fly) e.vx = approach(e.vx, 0, P.stunFriction * 1.4);
  if (e.status['pull'] === 1) e.vx *= 0.15;
  if (!fly || e.stun > 0) gravity(w, e);
  moveEnt(w, e, false, fly);
  e.x = clamp(e.x, 0, w.s.room.w - e.w);
  if (e.y < -200) { e.y = -200; e.vy = Math.max(0, e.vy); }
  if (fly) e.y = clamp(e.y, 8, w.s.room.h);
  if (w.s.room.pits?.some((p) => cxOf(e) >= p.x && cxOf(e) < p.x + p.w && feetOf(e) > p.y && feetOf(e) <= p.y + p.h + 1)) return fell(w, e);
  if (e.ground) {
    e.coyote = P.coyote;
    e.jumping = false;
    e.airDodge = false;
    if (!wasGround && e.kind === 'fighter' && e.stun === 0) w.cue('cue.sim.land', cxOf(e), feetOf(e));
    const solid = w.s.room.solids.find((r) => Math.abs(r.y - feetOf(e)) < 0.01 && cxOf(e) > r.x + 10 && cxOf(e) < r.x + r.w - 10);
    if (solid) { e.safeX = cxOf(e); e.safeY = solid.y; }
  } else if (e.coyote > 0) e.coyote--;
  if (e.y > w.s.room.h + 40) fell(w, e);
}

function fell(w: World, e: Ent): void {
  if (e.kind !== 'fighter') { e.hp = 0; e.dead = true; return; }
  if (e.hp > 0) e.hp = Math.max(1, e.hp - w.d.rules.physics.pitDamage); // rơi hố không kết liễu
  // Đã ngồi ghế nghỉ trong chính ô này thì về ghế, còn lại về mép đất vừa đứng
  const st = w.s.room.zone;
  const seat = st?.rest && st.rest.cell === st.cur ? st.rest : null;
  if (seat) { e.safeX = seat.x; e.safeY = seat.y; }
  e.x = e.safeX - e.w / 2;
  e.y = e.safeY - e.h;
  e.vx = e.vy = 0;
  e.move = null;
  e.stun = 0;
  e.inv = 50;
  w.setState(e, 'idle');
  w.cue('cue.sim.fall_pit', e.safeX, e.safeY);
}

/** Tách thân người đối địch và chặn bởi tinh thể của đội kia. */
export function separate(w: World): void {
  const us = w.s.ents.filter((e) => w.isUnit(e) && e.on && !e.dead && e.hp > 0);
  for (let i = 0; i < us.length; i++) {
    for (let j = i + 1; j < us.length; j++) {
      const a = us[i] as Ent;
      const b = us[j] as Ent;
      if (a.layer !== b.layer || !a.ground || !b.ground || a.state === 'dodge' || b.state === 'dodge' || !overlap(a, b)) continue;
      if (a.role === 'assist' || b.role === 'assist' || a.role === 'exit' || b.role === 'exit') continue;
      const same = a.team === b.team;
      if (same && a.kind === 'fighter') continue;
      const pen = Math.min(a.x + a.w - b.x, b.x + b.w - a.x);
      const push = Math.min(pen / 2, same ? 0.5 : 1.2);
      const s = cxOf(a) < cxOf(b) || (cxOf(a) === cxOf(b) && a.id < b.id) ? -1 : 1;
      a.x = clamp(a.x + s * push, 0, w.s.room.w - a.w);
      b.x = clamp(b.x - s * push, 0, w.s.room.w - b.w);
    }
  }
  for (const c of w.s.ents) {
    if (c.dead || !c.on || c.kind !== 'prop' || !w.obj(c)?.blocks.includes('body')) continue;
    for (const u of us) {
      if (u.team === c.team || u.layer !== c.layer || !overlap(u, c) || w.d.enemies[u.defId]?.fly) continue;
      const left = cxOf(u) - u.vx < cxOf(c);
      u.x = clamp(left ? c.x - u.w : c.x + c.w, 0, w.s.room.w - u.w);
      if (left ? u.vx > 0 : u.vx < 0) u.vx = 0;
    }
  }
  if (w.zone) for (const u of us) unstick(w, u);
}
