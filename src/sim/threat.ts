/**
 * Báo sắp trúng đòn: nếu đứng yên tại chỗ thì bao nhiêu tick nữa một đòn chạm vào mình.
 * Hàm thuần trên trạng thái, chỉ snapshot gọi: không ghi gì, không rút ngẫu nhiên, không đoán ý địch chưa ra đòn.
 * Vùng xác suất chỉ được tính từ lúc nó đã hiện là chắc chắn trúng, nên không lộ kết quả sớm.
 */
import type { Rect } from '../contract/sim';
import type { Ent, Hazard, MoveDef } from './types';
import { boxOf, cxOf, feetOf, overlap, type World } from './world';
import { walled } from './combat';
import { approach } from './math';
import { hazardHits } from './objects';
import { paceOf, realTicks } from './slow';

const QUIET = ['sig.safe', 'sig.objective'];

/** Lần chạy thứ mấy (tính từ tick sau) thì hộp đòn cận chiến chạm mình. */
function melee(w: World, e: Ent, me: Ent, max: number): number {
  const r = e.move;
  const m = w.move(e);
  if (!r || !m?.hits.length) return 0;
  const air = w.d.enemies[e.defId]?.fly === true || !e.ground;
  // Đòn có quãng lướt khai sẵn thì có ma sát; địch tự lái vận tốc mỗi tick thì coi như giữ nguyên
  const drag = air || (!m.motion.length && r.t + 1 >= m.startup) ? 0 : w.d.rules.physics.stunFriction * 1.4;
  const D = w.d.enemies[e.defId]?.params;
  const steer = !m.motion.length;
  let { x, y } = e;
  let vx = steer && r.t < m.startup ? 0 : e.vx;
  let vy = air && steer && r.t >= m.startup ? e.vy : 0;
  for (let k = 1; k <= max; k++) {
    const t = r.t + k;
    if (t >= m.total) return 0;
    for (const v of m.motion) if (v.at === t && v.vx !== undefined) vx = v.vx * e.facing;
    // Địch tự lái chỉ bật vận tốc lao ở đúng khung active đầu, trước đó chưa thấy được qua vx
    if (steer && t === m.startup && D?.['dash'] && m.id === w.d.enemies[e.defId]?.moves['attack']) { vx = (e.data['dx'] as number | undefined) ?? D['dash'] * e.facing; vy = (e.data['dy'] as number | undefined) ?? 0; }
    if (steer && t === m.startup && D?.['drop'] && m.id === w.d.enemies[e.defId]?.moves['column']) vy = D['drop'];
    vx = approach(vx, 0, drag);
    x += vx;
    y += vy;
    if (t < m.startup) continue;
    const at = { ...e, x, y };
    for (const [i, h] of m.hits.entries()) {
      const from = m.startup + (h.at ?? 0);
      if (t < from || t >= from + (h.len ?? m.active - (h.at ?? 0)) || r.hit.includes(i * 1e6 + me.id) || (m.once && r.hit.some((q) => q % 1e6 === me.id))) continue;
      const box = boxOf(at, h.box, e.team >= 0 ? (w.s.teams[e.team]?.mods.reach ?? 1) : 1);
      if (overlap(box, me) && !walled(w, box, at, me)) return k;
    }
  }
  return 0;
}

interface Flight { defId: string; x: number; y: number; vx: number; vy: number; team: number; life: number }
/** Đạn bay thẳng hoặc rơi; đập vào khối đặc hay vật chắn thì tắt. `wait`: tick trước khi nó được bắn ra. */
function flight(w: World, f: Flight, me: Ent, max: number, wait = 0): number {
  const d = w.d.objects[f.defId];
  if (!d?.hit) return 0;
  const b: Rect = { x: f.x, y: f.y, w: d.w, h: d.h };
  let vy = f.vy;
  const stop = w.s.ents.filter((c) => !c.dead && c.on && c.kind === 'prop' && c.team !== f.team && w.obj(c)?.blocks.includes(d.beam ? 'beam' : 'shot'));
  for (let k = wait + 1; k <= max; k++) {
    if (f.life > 0 && k - wait >= f.life) return 0;
    vy += d.gravity;
    b.x += f.vx;
    if (d.ground) {
      const y = w.groundBelow(cxOf(b), feetOf(b) - 6);
      if (y === null || y > feetOf(b) + 10) return 0;
      b.y = y - b.h;
    } else {
      b.y += vy;
      if (!d.ghost && w.s.room.solids.some((s) => overlap(b, s))) return 0;
    }
    if (stop.some((c) => overlap(b, c))) return 0;
    if (overlap(b, me)) return k;
  }
  return 0;
}

/** Đòn của chiêu đang chạy sẽ bắn đạn ra ở khung sau. */
function muzzle(w: World, e: Ent, m: MoveDef, me: Ent, max: number): number {
  let best = 0;
  for (const s of m.spawn) {
    const d = w.d.objects[s.object];
    const wait = s.at - (e.move?.t ?? 0) - 1;
    if (!d || d.kind !== 'projectile' || wait < 0) continue;
    const k = flight(w, { defId: s.object, x: cxOf(e) + s.dx * e.facing - d.w / 2, y: feetOf(e) - s.dy - d.h, vx: (s.vx ?? 0) * e.facing, vy: s.vy ?? 0, team: e.team, life: d.life }, me, max, wait);
    if (k && (!best || k < best)) best = k;
  }
  return best;
}

function hazard(w: World, h: Hazard, me: Ent, max: number): number {
  if (h.layer !== me.layer || h.hitIds.includes(me.id) || QUIET.includes(h.signal)) return 0;
  if (h.probability !== null && h.warn > h.certainAt) return 0;
  const src = h.src ? w.ent(h.src) : undefined;
  if (h.src && (!src || src.hp <= 0)) return 0;
  if (!h.hit) {
    // Đường lao vẽ sẵn của một chiêu: thân kẻ địch tới mình ở đoạn tương ứng của quãng lao
    const m = src?.move && src.move.id === h.moveId ? w.move(src) : undefined;
    if (!m || !m.hits.length || h.shape === 'circle' || h.warn <= 0 || !hazardHits(h, me)) return 0;
    const col = h.shape === 'rect';
    if (col && h.h <= h.w) return 0; // dải ngang trên sàn: hộp đòn đã nói đủ
    const [dx, dy] = col ? [0, h.h] : [h.x2 - h.x, h.y2 - h.y];
    const L = dx * dx + dy * dy;
    const u = L > 0 ? ((cxOf(me) - h.x) * dx + ((col ? me.y : me.y + me.h / 2) - h.y) * dy) / L : 0;
    return h.warn + Math.max(1, Math.round(Math.min(1, Math.max(0, u)) * m.active));
  }
  if (h.group && w.s.hazards.some((o) => o.group === h.group && o.hitIds.includes(me.id))) return 0;
  if (w.s.ents.some((c) => c.kind === 'prop' && !c.dead && c.team === -1 && c.team !== h.team && w.obj(c)?.blocks.includes('beam') && overlap(c, me))) return 0;
  const moving = h.vx !== 0 || h.vy !== 0;
  for (let j = 1; j <= (moving ? h.live : 1) && h.warn + j <= max; j++) {
    if (hazardHits({ ...h, x: h.x + h.vx * j, x2: h.x2 + h.vx * j, y: h.y + h.vy * j, y2: h.y2 + h.vy * j }, me)) return h.warn + j;
  }
  return 0;
}

/** Tick bất tử còn lại của cú né hoặc của bất tử vừa có. */
function safeFor(w: World, me: Ent): number {
  const D = w.d.rules.dodge;
  return Math.max(me.inv - 1, me.state === 'dodge' && !me.move && me.st < D.invTo ? D.invTo - 1 - me.st : 0);
}

export function threatOf(w: World, me: Ent): number | null {
  const R = w.d.rules.threat;
  if (R.ticks <= 0 || (w.mode === 'duel' && !R.duel) || me.role !== 'active' || me.hp <= 0 || w.s.result) return null;
  let best = Infinity;
  const safe = safeFor(w, me);
  const see = (o: Ent | Hazard, k: number): void => {
    if (!k) return;
    const real = realTicks(w, paceOf(w, o), k);
    if (real > safe && real < best) best = real;
  };
  for (const e of w.s.ents) {
    if (e.dead || !e.on || e.team === -1 || e.team === me.team || e.layer !== me.layer) continue;
    if (e.kind === 'projectile' && !e.move) {
      if (!e.hitIds.includes(me.id)) see(e, flight(w, { defId: e.defId, x: e.x, y: e.y, vx: e.vx, vy: e.vy, team: e.team, life: e.life }, me, R.ticks));
      continue;
    }
    const m = w.move(e);
    if (!m || !e.move || (w.isUnit(e) && (e.hp <= 0 || e.stun > 0))) continue;
    see(e, melee(w, e, me, R.ticks));
    if (m.spawn.length) see(e, muzzle(w, e, m, me, R.ticks));
  }
  for (const h of w.s.hazards) if (h.team !== me.team) see(h, hazard(w, h, me, R.ticks));
  best += w.s.hitstop;
  return best <= R.ticks ? best : null;
}
