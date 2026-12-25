/** Đội hai người: năng lượng chung, Tag (thường/combo/khẩn cấp/bắt buộc), Assist, máu xám, chống kéo giờ. */
import type { SimEvent } from '../contract/sim';
import type { BufAction, Ent } from './types';
import { cxOf, feetOf, type World } from './world';
import { canCancel } from './combat';
import { eachUpgrade } from './ext/registry';
import { burst } from './reactions';
import { clamp } from './math';

type DeniedAction = 'tag' | 'assist' | 'ultimate' | 'skill';
/** Ô bị từ chối, trường THÊM ngoài hợp đồng cho thanh hành động: `action: 'skill'` gộp cả hai chiêu, dụng cụ và bình trà. */
export type DeniedSlot = BufAction | 'flask';
export type DeniedX = Extract<SimEvent, { type: 'denied' }> & { slot?: DeniedSlot };
/** Báo từ chối đúng một lần, ở tick cuối của input buffer. */
export function deny(w: World, ti: number, buf: BufAction, action: DeniedAction, reason: 'cooldown' | 'energy' | 'ko' | 'state', slot: DeniedSlot = buf): void {
  if (w.team(ti).buf[buf] === 1) {
    const e: DeniedX = { type: 'denied', tick: w.s.tick, team: ti as 0 | 1, action, reason, slot };
    w.events.push(e);
    w.cue('cue.sim.denied');
  }
}

export function partnerOf(w: World, ti: number): Ent | undefined {
  const t = w.team(ti);
  return t.members.length < 2 ? undefined : w.ent(t.members[1 - t.active] as number);
}

function enterField(e: Ent, at: Ent, inv: number, role: Ent['role']): void {
  e.on = true;
  e.role = role;
  e.x = cxOf(at) - e.w / 2;
  e.y = feetOf(at) - e.h;
  e.vx = at.vx * 0.5;
  e.vy = Math.min(at.vy, 0);
  e.ground = at.ground;
  e.facing = at.facing;
  e.layer = at.layer;
  e.safeX = at.safeX;
  e.safeY = at.safeY;
  e.state = 'idle';
  e.st = 0;
  e.move = null;
  e.stun = e.blockstun = 0;
  e.cHits = e.cTicks = e.cFree = 0;
  e.inv = Math.max(inv, 0);
  e.guardAge = 999;
  e.status = {};
}
export function leaveField(e: Ent): void {
  e.on = false;
  e.role = 'reserve';
  e.move = null;
  e.stun = e.blockstun = 0;
  e.status = {};
  e.vx = e.vy = 0;
}

function swap(w: World, ti: number, out: Ent, inn: Ent, variant: 'normal' | 'combo' | 'emergency' | 'forced'): void {
  const t = w.team(ti);
  t.active = 1 - t.active;
  w.events.push({ type: 'tag', tick: w.s.tick, team: ti as 0 | 1, from: out.defId, to: inn.defId, variant });
  w.cue(variant === 'emergency' ? 'cue.sim.tag_emergency' : 'cue.sim.tag', cxOf(inn), feetOf(inn));
  eachUpgrade(w, ti, (h) => h.onTag?.(w, ti, out, inn));
}

export function tryTag(w: World, ti: number): boolean {
  const t = w.team(ti);
  const T = w.d.rules.tag;
  const out = w.active(ti);
  const inn = partnerOf(w, ti);
  if (!out || t.buf.tag <= 0) return false;
  if (w.s.room.nhot?.on) { deny(w, ti, 'tag', 'tag', 'state'); return false; } // Trang Riêng: một chọi một
  if (!inn || inn.hp <= 0) { deny(w, ti, 'tag', 'tag', 'ko'); return false; }
  if (inn.role !== 'reserve') { deny(w, ti, 'tag', 'tag', 'state'); return false; }
  let variant: 'normal' | 'combo' | 'emergency';
  let cost = 0;
  if (out.stun > 0) { variant = 'emergency'; cost = T.emergencyCost; }
  else if (out.move) {
    if (!canCancel(w, out, 'tag')) { deny(w, ti, 'tag', 'tag', 'state'); return false; }
    variant = 'combo';
    cost = T.comboCost;
  } else if (out.blockstun > 0 || out.state === 'dodge') { deny(w, ti, 'tag', 'tag', 'state'); return false; }
  else {
    if (t.tagCd > 0) { deny(w, ti, 'tag', 'tag', 'cooldown'); return false; }
    variant = 'normal';
  }
  if (t.energy < cost) { deny(w, ti, 'tag', 'tag', 'energy'); return false; }
  t.energy -= cost;
  t.buf.tag = 0;
  t.tagCd = Math.round(T.cooldown * t.mods.tagCd);
  enterField(inn, out, variant === 'emergency' ? T.emergencyInv : T.inv, 'active');
  if (variant === 'combo') {
    out.role = 'exit'; // ở lại đánh nốt chiêu, không bị đánh trúng, rồi tự rời sân
    out.data['exit'] = T.exitMax;
  } else leaveField(out);
  if (variant === 'emergency') burst(w, 'obj.tag_burst', cxOf(inn), feetOf(inn) + 10, inn.team, inn, { moveId: 'tag.burst' });
  swap(w, ti, out, inn, variant);
  return true;
}

export function tryAssist(w: World, ti: number): boolean {
  const t = w.team(ti);
  const me = w.active(ti);
  const p = partnerOf(w, ti);
  if (!me || t.buf.assist <= 0) return false;
  if (w.s.room.nhot?.on) { deny(w, ti, 'assist', 'assist', 'state'); return false; }
  if (!p || p.hp <= 0) { deny(w, ti, 'assist', 'assist', 'ko'); return false; }
  if (me.stun > 0 || p.role !== 'reserve') { deny(w, ti, 'assist', 'assist', 'state'); return false; }
  if (t.assistCd > 0) { deny(w, ti, 'assist', 'assist', 'cooldown'); return false; }
  t.buf.assist = 0;
  t.assistCd = Math.round(w.d.rules.assist.cooldown * t.mods.assistCd);
  enterField(p, me, 0, 'assist');
  p.vx = 0;
  const id = w.d.fighters[p.defId]?.moves['assist'] as string;
  p.x = clamp(p.x + (w.d.moves[id]?.params['ahead'] ?? 0) * p.facing, 0, w.s.room.w - p.w); // người chắn/phản đòn đứng trước mặt
  w.startMove(p, id);
  w.events.push({ type: 'assist', tick: w.s.tick, team: ti as 0 | 1, defId: p.defId });
  w.cue('cue.sim.assist', cxOf(p), feetOf(p));
  return true;
}

/** Người ở sân tạm thời (assist / exit) tự rời sân khi xong việc; dự bị hồi máu xám và hồi chiêu. */
export function stepReserves(w: World, ti: number): void {
  const t = w.team(ti);
  for (const id of t.members) {
    const e = w.ent(id) as Ent;
    if (e.role === 'exit') {
      if (!e.move || --e.data['exit'] <= 0) leaveField(e);
    } else if (e.role === 'assist') {
      if (e.hp <= 0) { if (e.st >= w.d.rules.tag.koDelay) leaveField(e); }
      else if (!e.move && e.stun === 0) leaveField(e);
    } else if (e.role === 'reserve' && e.hp > 0 && !w.s.room.nhot?.on) {
      for (const k in e.cds) if ((e.cds[k] as number) > 0) (e.cds[k] as number)--;
      if (e.grey > 0 && !stalled(w, ti)) {
        const g = Math.min(e.grey, w.d.rules.grey.regenPerTick * t.mods.greyRegen);
        e.grey -= g;
        e.hp = Math.min(e.maxHp, e.hp + g);
      }
    }
  }
}

/** Sau khi áp dụng đòn: người chính bị hạ thì đồng đội vào thay. */
export function stepKo(w: World, ti: number): void {
  const t = w.team(ti);
  const e = w.active(ti);
  if (!e || e.hp > 0) { t.koWait = 0; return; }
  const p = partnerOf(w, ti);
  if (!p || p.hp <= 0) return;
  if (p.role === 'assist' || p.role === 'exit') {
    p.role = 'active';
    e.role = 'none';
    swap(w, ti, e, p, 'forced');
    return;
  }
  if (++t.koWait < w.d.rules.tag.koDelay) return;
  t.koWait = 0;
  enterField(p, e, w.d.rules.tag.forcedInv, 'active');
  if (feetOf(p) > w.s.room.h) { p.x = e.safeX - p.w / 2; p.y = e.safeY - p.h; }
  p.vx = 0;
  leaveField(e);
  swap(w, ti, e, p, 'forced');
}

export function hpRatio(w: World, ti: number): number {
  let r = 0;
  for (const id of w.team(ti).members) { const e = w.ent(id); if (e && e.hp > 0) r += e.hp / e.maxHp; }
  return r;
}
export const wiped = (w: World, ti: number): boolean => w.team(ti).members.every((id) => (w.ent(id)?.hp ?? 0) <= 0);

/** Đội đang bị coi là kéo giờ (duel): không chạm nhau quá lâu và không thua về máu. */
export function stalled(w: World, ti: number): boolean {
  if (w.mode !== 'duel' || w.team(ti).stall < w.d.rules.stall.ticks) return false;
  return hpRatio(w, ti) >= hpRatio(w, 1 - ti);
}
export function stepStall(w: World): void {
  if (w.mode !== 'duel') return;
  w.s.teams.forEach((t, i) => {
    t.stall++;
    if (stalled(w, i)) t.energy = Math.max(0, t.energy - w.d.rules.stall.drainPerTick);
  });
}
