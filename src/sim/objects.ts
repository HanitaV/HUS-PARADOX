/** Đạn, vùng, vật thể và hazard. */
import type { Rect } from '../contract/sim';
import type { Ent, Hazard, HitDef } from './types';
import { cxOf, cyOf, feetOf, overlap, type World } from './world';
import { moveEnt } from './physics';
import { approach } from './math';
import { touchObjects } from './reactions';
import { runs } from './slow';

export function stepObject(w: World, e: Ent): void {
  const d = w.obj(e);
  if (!d) return;
  e.st++;
  if (e.life > 0 && --e.life === 0) { e.dead = true; return; }
  for (const k in e.status) if (--(e.status[k] as number) <= 0) delete e.status[k];
  if (e.kind === 'projectile') stepShot(w, e, d.ground, d.ghost, d.gravity);
  else {
    if (d.gravity) { e.vy = Math.min(7, e.vy + d.gravity); moveEnt(w, e, d.ghost); }
    if (e.kind === 'zone') stepZone(w, e);
  }
}

function stepShot(w: World, e: Ent, ground: boolean, ghost: boolean, g: number): void {
  if (e.move) { e.x += e.vx; e.vx = approach(e.vx, 0, 0.25); return; } // dư ảnh: vòng đời chiêu quản đòn
  e.vy += g;
  if (ground) {
    e.x += e.vx;
    const y = w.groundBelow(cxOf(e), feetOf(e) - 6);
    if (y === null || y > feetOf(e) + 10 || cxOf(e) < 0 || cxOf(e) > w.s.room.w) e.dead = true;
    else e.y = y - e.h;
  } else if (ghost) { e.x += e.vx; e.y += e.vy; }
  else {
    const vx = e.vx;
    const vy = e.vy;
    moveEnt(w, e, false, true);
    if (e.vx !== vx || e.vy !== vy || e.ground) { e.dead = true; w.cue(w.obj(e)?.cue ?? 'cue.sim.hit_object', cxOf(e), cyOf(e)); }
  }
  if (e.x > w.s.room.w + 40 || e.x < -40 - e.w || e.y > w.s.room.h + 60) e.dead = true;
}

export function gatherShots(w: World): void {
  for (const e of w.s.ents.slice()) {
    if (e.kind !== 'projectile' || e.move || !runs(w, e)) continue;
    const d = w.obj(e);
    if (!d) continue;
    const owner = w.ownerOf(e) ?? null;
    const moveId = (e.data['moveId'] as string | undefined) ?? e.defId;
    if (d.tags.length) touchObjects(w, e, e.team, d.tags, moveId, e.depth, owner);
    if (!d.hit) continue;
    const need = d.beam ? 'beam' : 'shot';
    const dir = e.vx < 0 ? -1 : e.vx > 0 ? 1 : e.facing;
    const base = { src: e, owner, team: e.team, hit: d.hit, moveId, scale: e.scale, dir, cx: cxOf(e) - dir * 6, cy: cyOf(e), depth: e.depth, echo: e.data['echo'] === true, melee: false, tags: d.hit.tags } as const;
    const wall = w.s.ents.find((c) => !c.dead && c.on && c.kind === 'prop' && c.team !== e.team && w.obj(c)?.blocks.includes(need) && overlap(e, c));
    if (wall) {
      e.dead = true;
      if (wall.team !== -1 && !d.beam) w.pending.push({ ...base, target: wall });
      w.cue('cue.sim.blocked_shot', cxOf(wall), cyOf(wall));
      continue;
    }
    for (const t of w.s.ents) {
      if (!w.hittable(t, e.team) || t.layer !== e.layer || e.hitIds.includes(t.id) || !overlap(e, t)) continue;
      e.hitIds.push(t.id);
      w.pending.push({ ...base, target: t });
      if (!d.pierce) { e.dead = true; w.cue(d.cue ?? 'cue.sim.hit_object', cxOf(e), cyOf(e)); break; }
    }
  }
}

function stepZone(w: World, z: Ent): void {
  if (z.data['followT'] > 0) {
    z.data['followT']--;
    const t = w.ent(z.data['follow']);
    if (t && t.on && t.hp > 0) {
      z.x = approach(z.x, cxOf(t) - z.w / 2, z.data['speed'] ?? 3);
      z.y = approach(z.y, feetOf(t) - z.h + 4, 4);
    }
    if (z.data['followT'] === 0) z.y = (w.groundBelow(cxOf(z), cyOf(z)) ?? w.s.room.floor) - z.h;
  }
  const d = w.obj(z);
  // Vùng chạm vật cùng đội (hoá chất × tinh thể)
  if (d && d.tags.length && w.s.tick % 4 === 0) {
    for (const o of w.s.ents) {
      if (o.kind === 'prop' && o.team === z.team && !o.dead && overlap(o, z)) {
        const od = w.obj(o);
        if (od?.tags.length) touchObjects(w, z, z.team, od.tags, o.defId, Math.max(z.depth, o.depth), w.ent(o.owner) ?? null);
      }
    }
    if (z.dead) return;
  }
  for (const t of w.foes(z.team)) {
    if (!overlap(z, t)) continue;
    if (d?.status) w.setStatus(t, d.status.id, d.status.ticks);
    if (z.defId === 'obj.chem_trap' && d?.hit && t.ground && !t.status['rootImmune'] && t.inv === 0 && t.state !== 'dodge') {
      z.dead = true;
      w.setStatus(t, 'rootImmune', z.data['immune'] ?? 200);
      if (!w.d.enemies[t.defId]?.heavy) w.setStatus(t, 'root', z.data['root'] ?? 50);
      w.cue('cue.sim.trap', cxOf(t), feetOf(t));
      w.pending.push({ src: null, owner: w.ent(z.owner) ?? null, team: z.team, target: t, hit: d.hit, moveId: z.data['moveId'] ?? z.defId, scale: 1, dir: t.facing === 1 ? -1 : 1, cx: cxOf(z), cy: cyOf(z), depth: z.depth, echo: false, melee: false, tags: [] });
      break;
    }
  }
}

// ───────── Hazard ─────────

export function hazardHits(h: Hazard, t: Rect): boolean {
  if (h.shape === 'rect') return overlap({ x: h.x, y: h.y, w: h.w, h: h.h }, t);
  if (h.shape === 'circle') {
    const dx = Math.max(t.x - h.x, 0, h.x - t.x - t.w);
    const dy = Math.max(t.y - h.y, 0, h.y - t.y - t.h);
    return dx * dx + dy * dy <= h.r * h.r;
  }
  // Đoạn thẳng dày: slab test với AABB nới thêm nửa bề dày.
  const k = h.thick / 2;
  let lo = 0;
  let hi = 1;
  for (const [p, q, a, b] of [[h.x, h.x2, t.x - k, t.x + t.w + k], [h.y, h.y2, t.y - k, t.y + t.h + k]] as const) {
    const d = q - p;
    if (d > -1e-9 && d < 1e-9) { if (p < a || p > b) return false; continue; }
    const u = (a - p) / d;
    const v = (b - p) / d;
    lo = Math.max(lo, Math.min(u, v));
    hi = Math.min(hi, Math.max(u, v));
  }
  return lo <= hi;
}

export function stepHazards(w: World): void {
  const keep: Hazard[] = [];
  for (const h of w.s.hazards) {
    const src = h.src ? w.ent(h.src) : undefined;
    if (h.src && (!src || src.hp <= 0)) continue; // kẻ tạo bị hạ → vùng tắt
    if (!h.hit && src && h.moveId.startsWith('move.') && src.move?.id !== h.moveId) continue; // hình báo gắn với chiêu đã bị ngắt
    if (!runs(w, h)) { keep.push(h); continue; }
    if (h.warn > 0) {
      h.warn--;
      if (h.probability !== null && h.warn === h.certainAt) {
        if (!h.willHit) continue;
        h.signal = 'sig.certain';
        h.style = 'solid';
        w.telegraphEvent('sig.certain', src?.defId ?? 'hazard');
      }
      if (h.warn > 0 || h.live > 0) keep.push(h);
      continue;
    }
    if (h.live-- <= 0) continue;
    h.x += h.vx; h.x2 += h.vx; h.y += h.vy; h.y2 += h.vy;
    if (h.hit) strike(w, h, h.hit, src);
    if (h.live > 0) keep.push(h);
  }
  w.s.hazards = keep;
}

function strike(w: World, h: Hazard, hit: HitDef, src: Ent | undefined): void {
  const mx = h.shape === 'rect' ? h.x + h.w / 2 : h.shape === 'line' ? (h.x + h.x2) / 2 : h.x;
  const my = h.shape === 'rect' ? h.y + h.h / 2 : h.y;
  for (const t of w.s.ents) {
    if (!w.hittable(t, h.team) || t.layer !== h.layer || h.hitIds.includes(t.id) || !hazardHits(h, t)) continue;
    if (h.group && w.s.hazards.some((o) => o.group === h.group && o.hitIds.includes(t.id))) continue;
    // Sau vật an toàn: có prop chặn tia che đúng chỗ mục tiêu đứng
    if (w.s.ents.some((c) => c.kind === 'prop' && !c.dead && c.team !== h.team && w.obj(c)?.blocks.includes('beam') && overlap(c, t) && c.team === -1)) continue;
    h.hitIds.push(t.id);
    w.pending.push({ src: null, owner: src ?? null, team: h.team, target: t, hit, moveId: h.moveId, scale: 1, dir: cxOf(t) < mx ? -1 : 1, cx: mx, cy: my, depth: 0, echo: false, melee: false, tags: hit.tags });
  }
}
