/** Trạng thái → SimSnapshot cho renderer. Không đổi trạng thái. */
import { EntityFlag, type EntityView, type InteractView, type SignalId, type SimSnapshot, type TeamView, type TelegraphView } from '../contract/sim';
import type { Ent } from './types';
import { boxOf, type World } from './world';
import { isInv, phaseOf } from './combat';
import { hooksOf } from './fighters';
import { objective } from './room';
import { isRival } from './rival';
import { gateRole, zoneView } from './zone/runtime';
import { flaskView } from './zone/rest';
import { toolsView } from './ext/tools';
import { nhotView } from './ext/nhot';
import { chainView } from './riposte';
import { slowOn } from './slow';
import { threatOf } from './threat';

/** Trường THÊM ngoài hợp đồng. `meter`: thanh riêng 0..1. `sheets`: tập nháp của Đạt (next = môn kế 0..3 Toán/Lý/Hóa/Sinh, marks 0 chưa rút, 1 gạch, 2 tích, flow = tick còn được rút tiếp ngay, chain 0..3). */
export type EntityViewX = EntityView & EntityExtra & { meter?: number; sheets?: { next: number; marks: number[]; flow: number; chain: number }; skills?: SkillsView };
/** Trường riêng của ba người Nhà Khép và trạng thái họ gây ra (nghĩa từng trường: ext/README.md). */
export interface EntityExtra {
  tape?: { left: number; max: number; known: string[]; spot: { x: number; y: number; facing: 1 | -1; moves: string[] } | null };
  faint?: number;
  odd?: { n: number; max: number };
  /** Tick còn bị khóa chiêu; ai cũng có thể bị. */
  sealed?: number;
  /** Thư: phiếu đang giữ. Giang: nấc lực đang giữ. */
  slips?: { n: number; max: number };
  torque?: { n: number; max: number };
  /** Tick còn mang thẻ của Ngữ, và tick còn được bọc giấy (Assist của Thư); ai cũng có thể có. */
  carded?: number;
  wrapped?: number;
}
/** Hồi chiêu cho thanh hành động, có ở mọi đấu sĩ trên sân. `moveId`: chiêu sẽ ra nếu bấm lúc này (An bật về mốc, Đạt tờ kế). `free`: bấm được dù `cd` > 0. `guard`: hồi của phản đòn (đỡ thường thì lúc nào cũng được). */
export interface SkillsView { skill1: SkillView; skill2: SkillView; dodge: { cd: number; cdMax: number }; guard: { cd: number; cdMax: number } }
export interface SkillView { moveId: string; cd: number; cdMax: number; free: boolean; blocked?: true }

function flagsOf(w: World, e: Ent): number {
  let f = 0;
  if (isInv(w, e)) f |= EntityFlag.Invulnerable;
  const m = w.move(e);
  if ((m?.armor && e.move && e.move.t >= m.armor[0] && e.move.t < m.armor[1] && e.move.armorUsed < m.armor[2]) || w.d.enemies[e.defId]?.heavy) f |= EntityFlag.Armored;
  if (e.state === 'guard') {
    f |= EntityFlag.Guarding;
    if (e.guardAge < w.d.rules.guard.parryWindow) f |= EntityFlag.ParryWindow;
  }
  if (w.isUnit(e) && !e.ground) f |= EntityFlag.Airborne;
  if (e.hp <= 0 && w.isUnit(e)) f |= EntityFlag.Ko;
  if (e.role === 'assist' || e.role === 'exit') f |= EntityFlag.Reserve;
  if (e.data['elite']) f |= EntityFlag.Armored;
  if (e.layer === 1) f |= EntityFlag.Layer2;
  if (w.s.room.carry?.state === 'carried' && e === w.player()) f |= EntityFlag.Carrying;
  return f;
}

function skillView(w: World, e: Ent, slot: 'skill1' | 'skill2'): SkillView {
  const moveId = hooksOf(e).resolve?.(w, e, slot) ?? (w.d.fighters[e.defId]?.moves[slot] as string);
  const cd = e.cds[slot] ?? 0;
  const full = Math.round((w.d.moves[moveId]?.cooldown ?? 0) * (e.team >= 0 ? w.team(e.team).mods.cooldown : 1));
  // free: lượt miễn hồi của An sau khi né/đỡ đúng, mạch đang mở của Đạt
  const blocked = !!e.status['sealed'] || !!hooksOf(e).blocked?.(w, e, slot);
  return { ...(blocked ? { blocked } : {}), moveId, cd, cdMax: Math.max(cd, full), free: slot === 'skill1' && ((e.data['free'] ?? 0) > 0 || (e.data['flow'] ?? 0) > 0) };
}

function view(w: World, e: Ent): EntityViewX {
  const m = w.move(e);
  const o = w.d.objects[e.defId];
  const v: EntityViewX = {
    id: e.id, kind: e.kind, defId: e.defId, team: e.team, x: e.x, y: e.y, w: e.w, h: e.h, facing: e.facing,
    state: m && e.move ? `move:${m.id}:${phaseOf(m, e.move.t)}` : e.blockstun > 0 ? 'blockstun' : e.state,
    stateTick: e.move ? e.move.t : e.st,
    flags: flagsOf(w, e),
    colorKey: (e.data['colorKey'] as string | undefined) ?? w.d.fighters[e.defId]?.colorKey ?? w.d.enemies[e.defId]?.colorKey ?? o?.colorKey ?? `c.${e.defId}`,
  };
  if (e.maxHp > 0) { v.hp = Math.ceil(e.hp); v.maxHp = e.maxHp; }
  if (e.kind === 'fighter') { v.grey = Math.floor(e.grey); const g = hooksOf(e).meter?.(e); if (g !== undefined) v.meter = g; const sh = hooksOf(e).sheets?.(e); if (sh) v.sheets = sh; Object.assign(v, hooksOf(e).extra?.(w, e)); for (const k of ['carded', 'wrapped'] as const) if (e.status[k]) v[k] = e.status[k] as number; if (e.status['sealed']) v.sealed = e.status['sealed']; v.skills = { skill1: skillView(w, e, 'skill1'), skill2: skillView(w, e, 'skill2'), dodge: { cd: e.dodgeCd, cdMax: w.d.rules.dodge.total + w.d.rules.dodge.cooldown }, guard: { cd: e.parryLock, cdMax: w.d.rules.guard.parryLockout } }; }
  if (typeof e.data['meter'] === 'number') v.meter = e.data['meter'];
  if (e.data['elite'] && e.hp > 0) v.elite = true;
  const near = e.kind === 'fighter' ? threatOf(w, e) : null;
  if (near !== null) v.threat = { ticks: near };
  const sig = m?.signal && e.move && e.move.t < m.startup + m.active ? m.signal : e.kind === 'payload' || e.id === w.s.room.protect ? 'sig.objective' : (e.data['signal'] as SignalId | undefined) ?? o?.signal;
  if (sig) v.signal = sig;
  return v;
}

function telegraphs(w: World): TelegraphView[] {
  const out: TelegraphView[] = [];
  for (const h of w.s.hazards) {
    // Đang gây hại: ticksLeft = 0, style 'solid'
    const t: TelegraphView = { id: h.id, shape: h.shape, x: h.x, y: h.y, style: h.warn > 0 ? h.style : 'solid', signal: h.signal, ticksLeft: h.warn, ticksTotal: h.warnTotal };
    if (h.shape === 'rect') { t.w = h.w; t.h = h.h; }
    else if (h.shape === 'circle') t.r = h.r;
    else { t.x2 = h.x2; t.y2 = h.y2; t.w = h.thick; }
    if (h.probability !== null) t.probability = h.warn <= h.certainAt ? 1 : h.probability;
    out.push(t);
  }
  for (const e of w.s.ents) {
    const m = w.move(e);
    if (!m || !e.move || (e.kind === 'fighter' && !isRival(w, e) && m.signal !== 'sig.unblockable') || !m.signal || !m.telegraph || e.move.t >= m.startup || !m.hits[0]) continue;
    const b = boxOf(e, m.hits[0].box);
    const sweep = m.params['sweep'] ?? 0; // đòn lướt: báo cả đường đi
    b.w += sweep;
    if (e.facing < 0) b.x -= sweep;
    out.push({ id: 1_000_000 + e.id, shape: 'rect', x: b.x, y: b.y, w: b.w, h: b.h, style: m.signal === 'sig.unblockable' ? 'hatch' : 'dashed', signal: m.signal, ticksLeft: m.startup - e.move.t, ticksTotal: m.startup });
  }
  return out;
}

export function snapshot(w: World): SimSnapshot {
  const S = w.s;
  const R = S.room;
  const teams: TeamView[] = S.teams.map((t, i) => {
    let combo = 0;
    for (const e of S.ents) if (e.team !== i && e.team !== -1 && e.cHits > combo) combo = e.cHits;
    return {
      control: t.control, energy: Math.floor(t.energy), maxEnergy: w.d.rules.energy.max,
      tagCd: t.tagCd, tagCdMax: Math.round(w.d.rules.tag.cooldown * t.mods.tagCd),
      assistCd: t.assistCd, assistCdMax: Math.round(w.d.rules.assist.cooldown * t.mods.assistCd),
      active: t.active, comboHits: combo,
      members: t.members.map((id) => {
        const e = w.ent(id) as Ent;
        return { defId: e.defId, hp: Math.ceil(e.hp), maxHp: e.maxHp, grey: Math.floor(e.grey), ko: e.hp <= 0, entityId: e.on ? e.id : null };
      }),
    };
  });
  let obj: SimSnapshot['objective'] = null;
  if (w.mode === 'story') {
    const type = w.spec.objective.type;
    const p = objective(w).view(w, w.spec.objective, R.obj);
    const labelKey = p.labelKey ?? ('labelKey' in w.spec.objective ? w.spec.objective.labelKey : `obj.sim.${type}`);
    obj = { type, labelKey, params: p.params ?? {}, progress: p.progress, goal: p.goal, failed: p.failed ?? S.result?.outcome === 'lose' };
  }
  const interacts: InteractView[] = [];
  (w.spec.interacts ?? []).forEach((s, i) => {
    const it = R.interacts[i];
    if (!it || it.done || R.nhot?.on) return;
    interacts.push({ id: s.id, x: it.x, y: it.y, promptKey: s.promptKey, inRange: it.inRange, holdProgress: Math.min(1, it.hold / Math.max(1, Math.round((s.holdSeconds ?? 0) * 60))) });
  });
  // Điểm tương tác do ext dựng: prop có data.ix = { id, promptKey, need, hold, inRange }
  for (const e of S.ents) {
    const ix = e.data['ix'];
    if (ix && e.on && !e.dead) interacts.push({ id: ix.id, x: e.x + e.w / 2, y: e.y + e.h, promptKey: ix.promptKey, inRange: ix.inRange, holdProgress: Math.min(1, ix.hold / Math.max(1, ix.need)), ...(ix.locked ? { locked: true } : {}) });
  }
  const zone = zoneView(w);
  const tools = toolsView(w);
  const flask = flaskView(w);
  const nhot = nhotView(w);
  const chain = chainView(w);
  return {
    tick: S.tick,
    room: { id: w.spec.id, w: R.w, h: R.h, theme: w.spec.theme, solids: R.solids.map((r) => { const role = gateRole(w, r); return role ? { ...r, role } : { ...r }; }), platforms: [...R.platforms, ...(R.extra ?? [])].map((r) => ({ ...r })) },
    entities: S.ents.filter((e) => e.on && !e.dead).map((e) => view(w, e)),
    telegraphs: telegraphs(w), teams, timerTicks: S.timer, objective: obj, interacts,
    camera: { x: S.cam.x, y: S.cam.y }, hitstop: S.hitstop, shake: S.shake,
    ...(slowOn(w) ? { slow: { team: S.slow?.team ?? 0, left: S.slow?.left ?? 0, total: w.d.rules.slow.ticks, cd: S.slow?.cd.slice() ?? S.teams.map(() => 0), cdMax: w.d.rules.slow.cooldown } } : {}),
    ...(chain ? { counter: chain } : {}),
    ...(zone ? { zone } : {}), ...(tools ? { tools } : {}), ...(flask ? { flask } : {}), ...(nhot ? { nhot } : {}), ...(w.zoneSave ? { zoneSave: w.zoneSave } : {}),
  };
}
