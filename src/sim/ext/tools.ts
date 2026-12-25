/** Hai ô dụng cụ và logic riêng của từng dụng cụ. Số liệu: content/combat/tool_moves.json. */
import { soak } from './nhot';
import type { SimSnapshot } from '../../contract/sim';
import type { Rect } from '../../contract/sim';
import type { Ent, MoveDef } from '../types';
import { boxOf, cxOf, cyOf, feetOf, overlap, type World } from '../world';
import { approach, clamp, dsqrt } from '../math';
import { makeHit } from '../defs';
import { canCancel, ko, phaseOf } from '../combat';
import { registerMoveSpecial } from '../fighters';
import { deny } from '../team';
import { catchHooks, hitHooks, pageHooks } from './registry';
import { resonant, toolPar } from './tool_data';

interface Trace { t: number; x: number; y: number; f: 1 | -1; id: string }
interface ToolBox { slots: (string | null)[]; cd: number[]; max: number[]; sel: number; last: string; traces: Trace[];
  /** Sát thương đang nằm trong băng cát-xét (0 = băng trắng). */
  tape: number;
  /** Các địch đang bị kẹp vào nhau. */
  clip: number[];
  /** Ghế đang dựng, nhớ chỗ để biết lúc nó sập. */
  chair: { id: number; x: number; y: number } | null }
const boxOfTeam = (w: World): ToolBox | undefined => w.s.teams[0]?.data['tools'] as ToolBox | undefined;

export function initTools(w: World, ids: readonly string[]): void {
  w.team(0).data['tools'] = { slots: [ids[0] ?? null, ids[1] ?? null], cd: [0, 0], max: [1, 1], sel: 0, last: '', traces: [], tape: 0, clip: [], chair: null } satisfies ToolBox;
}
export const toolIds = (w: World): string[] | undefined => boxOfTeam(w)?.slots.filter((s): s is string => s !== null);
/** Nhặt: vào ô trống, đầy thì đổi với ô đang chọn và trả ID cái cũ. */
export function takeTool(w: World, id: string): string | null {
  const b = boxOfTeam(w);
  if (!b) return null;
  const free = b.slots.indexOf(null);
  const i = free >= 0 ? free : b.sel;
  const old = b.slots[i] ?? null;
  b.slots[i] = id;
  if (old === 'tool.bang_trong') b.tape = 0;
  b.cd[i] = 0;
  b.max[i] = 1;
  return old;
}
export function toolCds(w: World): Record<string, number> {
  const b = boxOfTeam(w);
  return Object.fromEntries((b?.slots ?? []).flatMap((id, i) => (id && (b?.cd[i] ?? 0) > 0 ? [[id, b?.cd[i] as number]] : [])));
}
export function restoreToolCd(w: World, cds: Readonly<Record<string, number>>): void {
  const b = boxOfTeam(w);
  b?.slots.forEach((id, i) => { const c = id ? cds[id] : 0; if (c && c > 0) { b.cd[i] = Math.round(c); b.max[i] = Math.max(b.max[i] as number, Math.round(c), w.d.tools[id as string]?.cooldownTicks ?? 1); } });
}
export function toolsView(w: World): SimSnapshot['tools'] {
  const b = boxOfTeam(w);
  return b && { slots: b.slots.map((id, i) => ({ id, cd: b.cd[i] as number, cdMax: b.max[i] as number, ...(id && resonant(w, id) ? { resonant: true } : {}), ...(id === 'tool.bang_trong' && b.tape > 0 ? { loaded: true } : {}) })), selected: b.sel };
}

/** Chiêu sẽ ra khi bấm nút dụng cụ ở tick này (đã trừ hồi), hoặc null. */
export function toolMove(w: World, ti: number, e: Ent): string | null {
  const b = ti === 0 ? boxOfTeam(w) : undefined;
  const t = w.team(ti);
  if (!b) return null;
  if (t.buf.swap > 0) { t.buf.swap = 0; b.sel = 1 - b.sel; w.cue('cue.sim.stance', cxOf(e), feetOf(e)); }
  if (t.buf.tool <= 0) return null;
  const T = w.d.tools[b.slots[b.sel] ?? ''];
  const tape = T?.id === 'tool.bang_trong';
  const m = T && w.d.moves[tape && b.tape > 0 ? 'move.tool.bang_phat' : T.moveId];
  if (!T || !m) return null;
  if (!canCancel(w, e, 'skill') || (m.groundOnly && !e.ground) || (m.special === 'tool.trace' && !b.last)) { deny(w, ti, 'tool', 'skill', 'state'); return null; }
  if ((b.cd[b.sel] as number) > 0) { deny(w, ti, 'tool', 'skill', 'cooldown'); return null; }
  t.buf.tool = 0;
  // Băng: thu hụt chỉ hồi ngắn, thu trúng thì hồi tính từ lúc phát
  const cd = tape && b.tape === 0 ? toolPar(w, T.id, 'miss') : T.cooldownTicks * toolPar(w, T.id, 'cooldown', 1);
  b.cd[b.sel] = b.max[b.sel] = Math.max(1, Math.round(cd * t.mods.cooldown));
  return m.id;
}

const par = (m: MoveDef | undefined, k: string): number => {
  const v = m?.params[k];
  if (v === undefined) throw new Error(`sim: ${m?.id} missing param ${k}`);
  return v;
};
/** Sát thương rỉ: không khựng, không đẩy, không tính combo. */
function sting(w: World, t: Ent, damage: number, owner: Ent | undefined, moveId: string): void {
  const n = soak(w, t, moveId, Math.min(t.hp, damage));
  t.hp -= n;
  w.s.dealt = true;
  w.events.push({ type: 'hit', tick: w.s.tick, attackerId: owner?.id ?? 0, targetId: t.id, moveId, damage: n, x: cxOf(t), y: cyOf(t), blocked: false });
  if (t.hp <= 0) ko(w, t, cxOf(t) < cxOf(owner ?? t) ? -1 : 1);
}
/** Đạn địch trong hộp (tia quét không tính: phải né). */
const shotsIn = (w: World, e: Ent, m: MoveDef, box = m.hits[0]?.box): Ent[] => {
  const b = boxOf(e, box ?? [0, 0, 0, 0]);
  return w.s.ents.filter((s) => s.kind === 'projectile' && !s.dead && s.team !== e.team && s.team !== -1 && s.layer === e.layer && !s.move && !w.obj(s)?.beam && overlap(b, s));
};

registerMoveSpecial('tool.wipe', (w, e, r, m) => {
  if (phaseOf(m, r.t) !== 'active') return;
  for (const s of shotsIn(w, e, m)) { s.dead = true; w.cue('cue.sim.blocked_shot', cxOf(s), cyOf(s)); }
});
/** Ê-ke: đạn dội vuông góc. Đứng đất thì bật lên, trên không thì bay ngang. */
registerMoveSpecial('tool.square', (w, e, r, m) => {
  if (phaseOf(m, r.t) !== 'active') return;
  for (const s of shotsIn(w, e, m)) {
    const v = dsqrt(s.vx * s.vx + s.vy * s.vy);
    s.team = e.team;
    s.owner = e.id;
    s.scale *= toolPar(w, 'tool.e_ke', 'scale');
    s.hitIds = [];
    s.life = Math.max(s.life, 60);
    s.vx = e.ground ? 0 : v * e.facing;
    s.vy = e.ground ? -v : 0;
    // Cộng hưởng: thêm một viên theo phương còn lại
    if (toolPar(w, 'tool.e_ke', 'split')) w.spawn(s.defId, e.team, cxOf(s), feetOf(s), { owner: e.id, facing: e.facing, vx: e.ground ? v * e.facing : 0, vy: e.ground ? 0 : -v, scale: s.scale, life: 60 });
    w.cue('cue.sim.knock', cxOf(s), cyOf(s));
  }
});
registerMoveSpecial('tool.chalk', (w, e, r, m) => {
  if (r.t !== m.startup) return;
  const z = w.spawn('obj.tool.chalk', e.team, cxOf(e), w.groundBelow(cxOf(e), feetOf(e) - 4) ?? feetOf(e), { owner: e.id, data: { in: {} } });
  z.w = toolPar(w, 'tool.hop_phan', 'width');
  z.x = cxOf(e) - z.w / 2;
});
registerMoveSpecial('tool.marbles', (w, e, r, m) => {
  if (r.t !== m.startup) return;
  const n = toolPar(w, 'tool.tui_bi', 'count');
  const spread = toolPar(w, 'tool.tui_bi', 'spread');
  for (let i = 0; i < n; i++) {
    // Rải đều rồi lệch ngẫu nhiên; lăn chậm dần và dừng (quãng = v² / 2a)
    const far = ((i + 0.3 + w.rand() * 0.7) / n) * spread;
    w.spawn('obj.tool.marble', e.team, cxOf(e) + 6 * e.facing, feetOf(e), { owner: e.id, facing: e.facing, vx: dsqrt(2 * par(m, 'drag') * far) * e.facing, data: { moveId: m.id } });
  }
});
registerMoveSpecial('tool.trace', (w, e, r, m) => {
  if (r.t !== m.startup) return;
  const b = boxOfTeam(w);
  if (!b?.last) return;
  const n = toolPar(w, 'tool.giay_can', 'copies');
  for (let k = 0; k < n; k++) b.traces.push({ t: par(m, 'delay') + k * par(m, 'gap'), x: cxOf(e), y: feetOf(e), f: e.facing, id: b.last });
  w.spawn('obj.tool.trace', e.team, cxOf(e), feetOf(e), { owner: e.id, facing: e.facing, life: par(m, 'delay') + (n - 1) * par(m, 'gap') });
});
registerMoveSpecial('tool.staples', (w, e, r, m) => {
  const k = r.t - m.startup - 1;
  if (k < 0 || k % 3 || k / 3 >= toolPar(w, 'tool.ghim_bam', 'extra')) return;
  w.spawn('obj.tool.staple', e.team, cxOf(e) + 8 * e.facing, feetOf(e) - 16, { owner: e.id, facing: e.facing, vx: 5.4 * e.facing, vy: -1.2 - k * 0.3, data: { moveId: m.id } });
});

/** Khựng: bỏ dở đòn đang ra. Trùm không nghe. */
function daze(w: World, t: Ent, ticks: number, facing: 1 | -1): void {
  t.move = null;
  t.stun = Math.max(t.stun, ticks);
  t.vx = 0;
  t.facing = facing;
  w.setState(t, 'hitstun');
}
registerMoveSpecial('tool.bell', (w, e, r, m) => {
  if (r.t !== m.startup) return;
  const far = par(m, 'radius');
  for (const t of w.foes(e.team)) {
    const dx = cxOf(t) - cxOf(e);
    const dy = cyOf(t) - cyOf(e);
    if (t.kind === 'boss' || t.layer !== e.layer || dx * dx + dy * dy > far * far) continue;
    if (t.data['home'] !== undefined) t.data['awake'] = 1; // địch đang ngủ trong khu cũng tỉnh
    daze(w, t, par(m, w.d.enemies[t.defId]?.heavy ? 'stunHeavy' : 'stun'), dx > 0 ? -1 : 1);
    w.cue('cue.sim.guard_break', cxOf(t), cyOf(t));
  }
  w.shake(2);
});

/** Chỗ đặt trước mặt: không lún vào tường, không lơ lửng trên hố. */
function spot(w: World, e: Ent, ahead: number, half: number): { x: number; y: number } {
  for (let d = ahead; d > 0; d -= 8) {
    const x = cxOf(e) + d * e.facing;
    const y = w.groundBelow(x, feetOf(e) - 10);
    if (y !== null && y < feetOf(e) + 30 && x > half && x < w.s.room.w - half && !w.s.room.solids.some((r) => overlap(r, { x: x - half, y: y - 24, w: half * 2, h: 23 }))) return { x, y };
  }
  return { x: cxOf(e), y: feetOf(e) };
}
registerMoveSpecial('tool.steam', (w, e, r, m) => {
  if (r.t !== m.startup) return;
  const at = spot(w, e, par(m, 'ahead'), 8);
  w.spawn('obj.tool.steam', e.team, at.x, at.y, { owner: e.id, facing: e.facing });
});
registerMoveSpecial('tool.compass', (w, e, r, m) => {
  if (r.t !== m.startup) return;
  const at = spot(w, e, par(m, 'ahead'), 8);
  const z = w.spawn('obj.tool.compass', e.team, at.x, at.y, { owner: e.id, facing: e.facing, life: par(m, 'every') * toolPar(w, 'tool.com_pa', 'beats') + 2, data: { t: 0, n: 0, r: toolPar(w, 'tool.com_pa', 'radius') } });
  z.w = z.data['r'] * 2;
  z.x = at.x - z.data['r'];
  z.state = 'turn:0';
});
/** Thước cuộn: móc địch gần nhất trên đường quăng. Địch nặng không nhúc nhích, người quăng bị kéo tới. */
registerMoveSpecial('tool.reel', (w, e, r, m) => {
  if (r.t === m.startup) {
    e.data['reel'] = 0;
    const line = boxOf(e, [0, 8, par(m, 'reach'), 16]);
    const wall = (t: Ent): boolean => w.s.room.solids.some((s) => overlap(s, { x: Math.min(cxOf(e), cxOf(t)), y: line.y, w: Math.abs(cxOf(e) - cxOf(t)), h: 8 }));
    const caught = w.foes(e.team).filter((t) => t.layer === e.layer && overlap(line, t) && !wall(t)).sort((a, b) => Math.abs(cxOf(a) - cxOf(e)) - Math.abs(cxOf(b) - cxOf(e)) || a.id - b.id).slice(0, toolPar(w, 'tool.thuoc_cuon', 'targets'));
    const hit = makeHit({ damage: par(m, 'damage'), hitstun: par(m, 'hitstun'), kb: [0, 2.6], pull: 1, hitstop: 3, poise: 10, energy: 4 });
    for (const t of caught) w.pending.push({ src: e, owner: e, team: e.team, target: t, hit, moveId: m.id, scale: r.scale, dir: e.facing, cx: cxOf(e), cy: cyOf(e), depth: 0, echo: false, melee: false, tags: [] });
    const first = caught[0];
    if (first && w.d.enemies[first.defId]?.heavy) e.data['reel'] = first.id;
    if (first) {
      const z = w.spawn('obj.tool.reel', e.team, cxOf(e), feetOf(e) - 14, { owner: e.id, facing: e.facing });
      z.w = Math.max(4, Math.abs(cxOf(first) - cxOf(e)));
      z.x = Math.min(cxOf(first), cxOf(e));
    }
  }
  const t = e.data['reel'] ? w.ent(e.data['reel']) : undefined;
  if (!t || phaseOf(m, r.t) !== 'active') return;
  const gap = Math.abs(cxOf(t) - cxOf(e)) - t.w / 2;
  e.vx = gap > 20 ? Math.min(par(m, 'zip'), gap) * e.facing : 0;
});
registerMoveSpecial('tool.clip', (w, e, r, m) => {
  if (r.t === m.startup) e.data['clipped'] = 0;
  const b = boxOfTeam(w);
  const a = r.hit.length ? w.ent((r.hit[0] as number) % 1e6) : undefined;
  if (!b || e.data['clipped'] || !a || a.hp <= 0) return;
  e.data['clipped'] = 1;
  const near = w.foes(e.team).filter((t) => t !== a && Math.abs(cxOf(t) - cxOf(a)) <= par(m, 'range') && Math.abs(cyOf(t) - cyOf(a)) <= par(m, 'range'))
    .sort((p, q) => Math.abs(cxOf(p) - cxOf(a)) - Math.abs(cxOf(q) - cxOf(a)) || p.id - q.id).slice(0, toolPar(w, 'tool.kep_buom', 'links') - 1);
  if (!near.length) { w.setStatus(a, 'mark', 180); return; }
  b.clip = [a, ...near].map((t) => { t.status['clip'] = par(m, 'ticks'); return t.id; });
  for (const t of near) w.cue('cue.sim.lock', cxOf(t), cyOf(t));
});
registerMoveSpecial('tool.chair', (w, e, r, m) => {
  const b = boxOfTeam(w);
  if (r.t !== m.startup || !b) return;
  const at = spot(w, e, par(m, 'ahead'), 10);
  const c = w.spawn('obj.tool.chair', e.team, at.x, at.y, { owner: e.id, facing: e.facing });
  c.data['plat'] = { x: c.x, y: c.y, w: c.w, h: 6 } satisfies Rect;
  b.chair = { id: c.id, x: at.x, y: at.y };
});
/** Băng cát-xét: nuốt một đòn hoặc một viên đạn từ phía trước. */
function store(w: World, e: Ent, damage: number): void {
  const b = boxOfTeam(w);
  const m = w.d.moves['move.tool.bang_trong'];
  if (!b || !e.move || !m) return;
  b.tape = clamp(Math.round(damage), par(m, 'min'), par(m, 'max'));
  const i = b.slots.indexOf('tool.bang_trong');
  if (i >= 0) { b.cd[i] = 0; b.max[i] = 1; }
  e.move.t = m.startup + m.active;
  e.inv = Math.max(e.inv, 14);
  w.cue('cue.sim.anchor_set', cxOf(e), cyOf(e));
}
registerMoveSpecial('tool.record', (w, e, r, m) => {
  if (phaseOf(m, r.t) !== 'active') return;
  const s = shotsIn(w, e, m, [0, 0, par(m, 'box'), 36])[0];
  if (!s) return;
  s.dead = true;
  store(w, e, (w.obj(s)?.hit?.damage ?? 0) * s.scale);
});
catchHooks.push((w, p) => {
  const t = p.target;
  const m = w.move(t);
  if (m?.id !== 'move.tool.bang_trong' || !t.move || phaseOf(m, t.move.t) !== 'active' || p.hit.unblockable || t.facing === p.dir) return false;
  store(w, t, p.hit.damage * p.scale);
  return true;
});
registerMoveSpecial('tool.play', (w, e, r, m) => {
  const b = boxOfTeam(w);
  if (r.t !== m.startup || !b || b.tape <= 0) return;
  const n = toolPar(w, 'tool.bang_trong', 'shots');
  const base = w.d.objects['obj.tool.tape']?.hit?.damage ?? 1;
  for (let k = 0; k < n; k++) w.spawn('obj.tool.tape', e.team, cxOf(e) + 10 * e.facing, feetOf(e) - 8, { owner: e.id, facing: e.facing, vx: 6 * e.facing, vy: k * -1.3, scale: (b.tape / base) * (k ? 0.5 : 1), data: { moveId: m.id } });
  b.tape = 0;
});

hitHooks.push((w, p, damage) => {
  const t = p.target;
  if (p.team !== 0 || t.kind === 'fighter' || !boxOfTeam(w)) return;
  if (p.moveId === 'move.tool.but_bam' && t.hp > 0) {
    // Ba dấu ngòi chì trên cùng một địch thì nổ; lâu không bấm thì mất dấu
    const n = (t.status['lead'] ? (t.data['lead'] ?? 0) : 0) + 1;
    if (n < toolPar(w, 'tool.but_bam', 'need')) { t.data['lead'] = n; t.status['lead'] = toolPar(w, 'tool.but_bam', 'window'); return; }
    t.data['lead'] = 0;
    delete t.status['lead'];
    const rad = toolPar(w, 'tool.but_bam', 'radius');
    w.hitArea({ x: cxOf(t) - rad, y: cyOf(t) - rad, w: rad * 2, h: rad * 2 }, 0, makeHit({ damage: toolPar(w, 'tool.but_bam', 'blast'), hitstun: 24, kb: [2, 3], hitstop: 5, poise: 20, energy: 5 }), { owner: p.owner, moveId: 'move.tool.but_bam.no' });
    w.cue('cue.sim.explode', cxOf(t), cyOf(t));
  } else if (damage > 0 && t.status['clip'] && p.moveId !== 'move.tool.kep_buom') {
    const share = Math.round(damage * toolPar(w, 'tool.kep_buom', 'share'));
    for (const id of boxOfTeam(w)?.clip ?? []) { const o = w.ent(id); if (share > 0 && o && o !== t && o.hp > 0 && o.status['clip'] && !o.dead) sting(w, o, share, p.owner ?? undefined, 'move.tool.kep_buom'); }
  }
});

// Trang Riêng đổi sân: ghế tan chứ không vỡ, tờ can hẹn giờ theo tọa độ sân cũ thì bỏ
pageHooks.push((w) => { const b = boxOfTeam(w); if (b) { b.chair = null; b.traces = []; } });

export function tickTools(w: World): void {
  const b = boxOfTeam(w);
  if (!b) return;
  b.cd = b.cd.map((c) => Math.max(0, c - 1));
  const p = w.active(0);
  const mv = p && w.move(p);
  if (mv && (mv.kind === 'normal' || mv.kind === 'air')) b.last = mv.id;
  for (const t of b.traces) {
    if (--t.t > 0) continue;
    const g = w.spawn('obj.echo', 0, t.x, t.y, { owner: p?.id, facing: t.f });
    w.startMove(g, t.id, { scale: par(w.d.moves['move.tool.giay_can'], 'scale'), echo: true });
  }
  b.traces = b.traces.filter((t) => t.t > 0);
  if (b.chair && !w.ent(b.chair.id)) {
    const burst = toolPar(w, 'tool.ghe_nhua', 'burst');
    if (burst > 0) w.hitArea({ x: b.chair.x - 50, y: b.chair.y - 50, w: 100, h: 56 }, 0, makeHit({ damage: burst, hitstun: 22, kb: [3.4, 3], hitstop: 4, poise: 18, energy: 4 }), { owner: p, moveId: 'move.tool.ghe_nhua' });
    w.cue('cue.sim.break', b.chair.x, b.chair.y);
    b.chair = null;
  }
  const chalk = w.d.moves['move.tool.hop_phan'];
  for (const z of w.s.ents) {
    if (z.dead) continue;
    if (z.defId === 'obj.tool.marble') z.vx = approach(z.vx, 0, par(w.d.moves['move.tool.tui_bi'], 'drag'));
    if (z.defId === 'obj.tool.steam') steam(w, z);
    if (z.defId === 'obj.tool.compass') compass(w, z);
    if (z.defId === 'obj.tool.chair') z.data['meter'] = z.hp / z.maxHp;
    if (z.defId !== 'obj.tool.chalk') continue;
    // Ở trên vạch càng lâu càng đau; rời ra là đếm lại
    const was = z.data['in'] as Record<string, number>;
    const now: Record<string, number> = {};
    for (const t of w.foes(z.team)) {
      if (!t.ground || !overlap({ ...z, y: z.y - 2, h: z.h + 4 }, t)) continue;
      const k = (now[t.id] = (was[t.id] ?? 0) + 1);
      const every = par(chalk, 'every');
      if (k % every === 0) sting(w, t, Math.min(par(chalk, 'cap'), par(chalk, 'base') + par(chalk, 'step') * (k / every - 1)), w.ent(z.owner), 'move.tool.hop_phan');
    }
    z.data['in'] = now;
  }
}

/** Hơi nóng: rát dần từng nhịp cho địch đứng trong. */
function steam(w: World, z: Ent): void {
  const m = w.d.moves['move.tool.phich_nuoc'];
  if (z.st % par(m, 'every')) return;
  for (const t of w.foes(z.team)) if (t.layer === z.layer && overlap(z, t)) sting(w, t, par(m, 'damage'), w.ent(z.owner), 'move.tool.phich_nuoc');
}
function compass(w: World, z: Ent): void {
  const m = w.d.moves['move.tool.com_pa'];
  if (++z.data['t'] % par(m, 'every')) return;
  const rad = z.data['r'] as number;
  z.state = `turn:${++z.data['n']}`;
  const hit = makeHit({ damage: par(m, 'damage'), hitstun: 14, kb: [-1.6, 0], hitstop: 2, poise: 8, energy: 2 });
  for (const t of w.foes(z.team)) {
    const dx = Math.max(0, Math.abs(cxOf(t) - cxOf(z)) - t.w / 2);
    const dy = Math.max(0, z.y + z.h - rad / 2 - feetOf(t));
    if (t.layer !== z.layer || dx * dx + dy * dy > rad * rad || feetOf(t) > feetOf(z) + 20) continue;
    w.pending.push({ src: null, owner: w.ent(z.owner) ?? null, team: z.team, target: t, hit, moveId: 'move.tool.com_pa', scale: 1, dir: cxOf(t) < cxOf(z) ? -1 : 1, cx: cxOf(z), cy: cyOf(z), depth: 0, echo: false, melee: false, tags: [] });
  }
  w.cue('cue.sim.swing_light', cxOf(z), cyOf(z));
}

/** Nền tạm do vật đang có trên sân mang (data.plat): ghế nhựa, ngăn kéo, ghế gập. */
export function stepExtra(w: World): void {
  const R = w.s.room;
  const list = w.s.ents.filter((e) => e.on && e.data['plat'] && !e.dead).map((e) => ({ ...(e.data['plat'] as Rect) }));
  if (list.length) R.extra = list;
  else delete R.extra;
}
