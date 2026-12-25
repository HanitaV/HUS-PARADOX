/**
 * Địa hình có cơ chế trong khu: đèn, vùng tối, gió, băng chuyền, lưới rung, ngăn kéo/ghế gập, ống cáp, ghế nghỉ.
 * Pha là hàm thuần của tick nên không cần thêm trạng thái; vật là prop cố định (`data.fix`), nghĩa nằm ở `state`.
 * Luật chung: không cơ chế nào gây sát thương hay chặn hẳn lối; đổi trạng thái luôn báo trước `warn` tick.
 */
import type { Rect } from '../../contract/sim';
import type { ChunkSlot } from '../../contract/zone';
import type { Defs, Ent, TerrainDef, ZoneState } from '../types';
import { cxOf, feetOf, overlap, type World } from '../world';
import type { Cell, CellGeo } from './assemble';

/** Nền mà một slot 'fold' hoặc 'tremor' điều khiển: `link`, hoặc nền nằm đúng tại (x, y). -1 = không có. */
export function linkOf(c: Cell, s: ChunkSlot): number {
  if (s.link !== undefined) return c.chunk.platforms[s.link] ? s.link : -1;
  return c.chunk.platforms.findIndex((p) => s.x >= p.x && s.x <= p.x + p.w && Math.abs(p.y - s.y) <= 2);
}
/** Chỉ số nền gập được của ô: hình học tĩnh bỏ chúng ra, vật `fold` tự mang nền. */
export const looseOf = (d: Defs, c: Cell): number[] => c.chunk.slots.flatMap((s) => (s.tag && d.terrain[s.tag]?.kind === 'fold' ? [linkOf(c, s)] : [])).filter((i) => i >= 0);

type Pt = { x: number; y: number };
/** Dựng vật cho slot có cơ chế. Trả false khi tag không có hiện thực (vẽ như cảnh vật). */
export function buildTerrain(w: World, c: Cell, g: CellGeo, k: number, at: Pt, make: (defId: string, bw: number, bh: number, state: string, ix?: Record<string, unknown>) => Ent): boolean {
  const s = c.chunk.slots[k] as ChunkSlot;
  const T = s.tag ? w.d.terrain[s.tag] : undefined;
  if (!T || !s.tag) return false;
  const P: TerrainDef['params'] = { ...T.params };
  for (const [n, v] of Object.entries(s.params ?? {})) if (typeof v === 'number') P[n] = v;
  const bw = s.w ?? T.w;
  const bh = s.h ?? T.h;
  const base = { kind: T.kind, P, phase: P['phase'] ?? (c.i * 97 + k * 61) % 997 };
  const prompts = w.zone?.spec.prompts;
  if (T.kind === 'rest') return true; // rest.ts dựng
  if (T.kind === 'tube') {
    const mouths = c.chunk.slots.flatMap((o, i) => (o.tag === s.tag && o.params?.['pair'] === s.params?.['pair'] ? [i] : []));
    const to = c.chunk.slots[mouths.find((i) => i !== k) ?? -1];
    const e = make(s.tag, 24, 26, to ? 'tube:open' : 'tube:shut', to ? { id: `zone.tube.${c.i}.${k}`, promptKey: prompts?.tubeKey ?? 'obj.sim.tube', kind: 'tube', to: { x: at.x - s.x + to.x, y: at.y - s.y + to.y } } : undefined);
    e.data['ter'] = base;
    return true;
  }
  const e = make(s.tag, T.kind === 'belt' ? bw : 24, T.kind === 'belt' ? bh : 26, T.kind === 'dark' ? 'dark:on' : T.kind === 'belt' ? 'belt:on' : T.kind === 'wait' ? 'wait:idle' : `${T.kind}:on`);
  const dir = (s.params?.['dir'] as TerrainDef['dir'] | undefined) ?? T.dir;
  const area: Rect = T.kind === 'wind' && dir !== 'u'
    ? { x: dir === 'r' ? at.x : at.x - bw, y: at.y - bh, w: bw, h: bh }
    : { x: at.x - bw / 2, y: T.kind === 'lamp' && s.y < 120 ? at.y : at.y - bh, w: bw, h: bh };
  if (T.kind === 'belt') { area.y = at.y - 6; area.h = 8; }
  if (T.kind === 'fold' || T.kind === 'tremor') {
    const p = g.platforms[linkOf(c, s)];
    if (!p) { e.state = `${T.kind}:off`; e.data['ter'] = { ...base, kind: 'none' }; return true; }
    Object.assign(area, { x: p.x, y: p.y - 6, w: p.w, h: 8 });
    if (T.kind === 'fold') e.data['deck'] = { ...p };
  }
  e.data['ter'] = { ...base, area, ...(dir ? { dir } : {}) };
  return true;
}
/** Dãy đèn thiếu hàng nào thì hàng ấy hỏng: tối hẳn, vẫn có vật để vẽ. */
export function brokenLamps(w: World, c: Cell, ox: number, oy: number, make: (defId: string, x: number, y: number, state: string) => Ent): void {
  const row = c.chunk.slots.filter((s) => /\.hang_den\.[123]$/.test(s.tag ?? ''));
  const first = row[0];
  if (!first?.tag) return;
  [90, 240, 390].forEach((x, i) => {
    const tag = `${(first.tag as string).slice(0, -1)}${i + 1}`;
    if (row.some((s) => s.tag === tag) || !w.d.terrain[tag]) return;
    const T = w.d.terrain[tag];
    const e = make(tag, ox + x, oy + first.y, 'lamp:broken');
    e.data['ter'] = { kind: 'dark', P: T.params, phase: 0, area: { x: ox + x - T.w / 2, y: oy + first.y, w: T.w, h: T.h } };
  });
}

/** 'on' | 'warn' (sắp đổi) | 'off', và phần đã trôi của lượt báo trước. */
function phaseAt(tick: number, P: TerrainDef['params'], shift: number, warnIn: 'on' | 'off'): { s: 'on' | 'warn' | 'off'; k: number; left: number } {
  const on = P['on'] ?? 1;
  const off = P['off'] ?? 0;
  const warn = P['warn'] ?? 0;
  const t = (tick + shift) % (on + off);
  const s = t < on ? 'on' : 'off';
  const left = t < on ? on - t : on + off - t;
  return s === warnIn && left <= warn ? { s: 'warn', k: 1 - left / warn, left } : { s, k: 0, left };
}

/** Đẩy ngang mà không xuyên tường; tốc độ chạy của người chơi giữ nguyên. */
function shove(w: World, u: Ent, dx: number): void {
  u.x += dx;
  for (const r of w.s.room.solids) if (overlap(u, r) && feetOf(u) > r.y + 0.01) u.x = dx > 0 ? r.x - u.w : r.x + r.w;
}
const NAMES: Record<string, [on: string, off: string]> = { fold: ['down', 'up'], lamp: ['on', 'off'], wind: ['on', 'off'], tremor: ['on', 'off'] };

/** Trước pha di chuyển mỗi tick mô phỏng. */
export function stepTerrain(w: World): void {
  const st = w.s.room.zone as ZoneState;
  const p = w.player();
  const units = w.s.ents.filter((u) => w.isUnit(u) && u.on && !u.dead && u.hp > 0);
  for (const e of w.s.ents) {
    const T = e.data['ter'];
    if (!T || !T.area) continue;
    const kind = T.kind as string;
    const area = T.area as Rect;
    const P = T.P as Record<string, number>;
    const inside = (u: Ent): boolean => overlap(area, u);
    if (kind === 'dark' || kind === 'none') continue;
    if (kind === 'belt') {
      for (const u of units) if (u.ground && inside(u) && !w.d.enemies[u.defId]?.heavy) shove(w, u, T.dir === 'r' ? (P['force'] as number) : -(P['force'] as number));
      continue;
    }
    if (kind === 'wait') { wait(w, e, st, p, area, P); continue; }
    const now = phaseAt(w.s.tick, P, T.phase, kind === 'fold' || kind === 'lamp' ? 'on' : 'off');
    // Có người ngồi giữ chỗ thì ghế gập của ô đó hạ xuống và ở yên
    const held = kind === 'fold' && w.s.ents.some((o) => o.data['fix'] === e.data['fix'] && (o.data['held'] ?? 0) > 0);
    const s = held ? 'on' : now.s;
    const name = s === 'warn' ? 'warn' : (NAMES[kind] as [string, string])[s === 'on' ? 0 : 1];
    const next = `${kind}:${name}`;
    const changed = next !== e.state;
    w.setState(e, next);
    if (s === 'warn') { e.data['meter'] = now.k; e.data['signal'] = 'sig.zone'; } else { delete e.data['meter']; delete e.data['signal']; }
    const near = !!p && e.data['fix'] === st.cur && Math.abs(cxOf(p) - cxOf(area)) < 260;
    if (kind === 'fold') {
      if (s === 'off') delete e.data['plat']; else e.data['plat'] = e.data['deck'];
      if (changed && near && s !== 'warn') w.cue(s === 'on' ? 'cue.sim.platform_on' : 'cue.sim.platform_off', cxOf(area), area.y);
    }
    if (changed && s === 'warn' && near && (kind === 'fold' || kind === 'tremor')) warnOf(w, area, now.left);
    if (s !== 'on') continue;
    if (kind === 'tremor' && changed) {
      for (const u of units) if (u.ground && inside(u) && !w.d.enemies[u.defId]?.heavy) { u.vy = -(P['kick'] as number); u.ground = false; }
      if (near) { w.cue('cue.sim.rumble', cxOf(area), area.y); w.shake(2); }
    }
    if (kind === 'wind') {
      for (const u of units) {
        if (!inside(u) || w.d.enemies[u.defId]?.heavy) continue;
        if (T.dir === 'u') { if (u.vy > -(P['cap'] as number)) u.vy = Math.max(-(P['cap'] as number), u.vy - (P['force'] as number)); }
        else shove(w, u, T.dir === 'r' ? (P['force'] as number) : -(P['force'] as number));
      }
      if (changed && near) w.cue('cue.sim.dash', cxOf(e), feetOf(e));
    }
  }
}
/** Nhịp vàng trên mặt nền sắp đổi. Chỉ là hình: không gây đòn, không phát sự kiện telegraph để nhạc khỏi căng lên. */
function warnOf(w: World, area: Rect, left: number): void {
  const n = w.events.length;
  w.hazard({ x: area.x, y: area.y, w: area.w, h: area.h + 4, warn: left, signal: 'sig.zone', style: 'pulse', team: -1, moveId: 'terrain' });
  w.events.length = n;
}
/** Chỗ đợi: đứng yên một lúc thì ghế gập trong ô hạ xuống. Có bạn đi cùng thì nhanh hơn. */
function wait(w: World, e: Ent, st: ZoneState, p: Ent | undefined, area: Rect, P: Record<string, number>): void {
  const here = !!p && p.hp > 0 && e.data['fix'] === st.cur && p.ground && Math.abs(p.vx) < 0.3 && !p.move && overlap(area, p);
  const need = P[w.team(0).members.length > 1 ? 'need' : 'needSolo'] as number;
  const held = (e.data['held'] ?? 0) as number;
  const n = here ? Math.min(need, (e.data['wait'] ?? 0) + 1) : 0;
  e.data['wait'] = n;
  e.data['held'] = n >= need ? P['hold'] : Math.max(0, held - 1);
  if (n >= need && held === 0) w.cue('cue.sim.xs_chair', cxOf(e), feetOf(e));
  w.setState(e, e.data['held'] > 0 ? 'wait:held' : n > 0 ? 'wait:filling' : 'wait:idle');
  if (n > 0 && n < need) e.data['meter'] = n / need; else delete e.data['meter'];
}

/** Người chơi đứng trong chỗ tối mà địch ở xa hơn tầm nhìn thì địch không thấy; đã bị đánh thì nó biết. */
export function unseen(w: World, p: Ent, e: Ent): boolean {
  if (e.hp < e.maxHp) return false;
  for (const z of w.s.ents) {
    const T = z.data['ter'];
    if (!T?.area || !(T.kind === 'dark' || (T.kind === 'lamp' && z.state === 'lamp:off')) || !overlap(T.area, p)) continue;
    if (Math.abs(cxOf(p) - cxOf(e)) > (T.P['sight'] ?? 70)) return true;
  }
  return false;
}
