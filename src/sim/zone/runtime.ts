/** Khu rộng lúc chạy: cửa sổ hình học 3×3 ô, ngủ/thức theo ô, cửa, đường tắt, kệ cuốn, đồ nhặt, bản đồ. */
import { Btn, type Rect, type SimConfig } from '../../contract/sim';
import { CELL_H, CELL_W, type ZoneEntry, type ZoneMapView, type ZoneNode, type ZoneSpec } from '../../contract/zone';
import type { Defs, Ent, Mods, RoomState, ZoneState } from '../types';
import { cxOf, cyOf, feetOf, overlap, type World } from '../world';
import { enemies, upgrades } from '../ext/registry';
import { stepExtra, takeTool, toolIds } from '../ext/tools';
import { makeElite } from '../enemies';
import { brokenLamps, buildTerrain, looseOf, stepTerrain } from './terrain';
import { partyEntry, refillFlask, sitDown } from './rest';
import { assemble, cellGeometry, FLOOR_Y, GENTLE_RUNGS, mixSeed, rng, span, voidRect, weighted, type Cell, type CellGeo, type ZoneLayout } from './assemble';

/** Phần tĩnh: suy hoàn toàn từ SimConfig nên không cần nằm trong trạng thái băm. */
export interface ZoneRT {
  spec: ZoneSpec;
  layout: ZoneLayout;
  geo: CellGeo[];
  node: Record<string, ZoneNode>;
  seed: number;
  loop: number;
  unlocks: readonly string[];
  /** Vai được lộ sẵn trên bản đồ nhờ mở khóa. */
  reveal: readonly string[];
  /** Nền gập của từng ô: hình học tĩnh bỏ ra, vật cơ chế tự mang. */
  loose: number[][];
  /** Ô có tinh nhuệ. */
  elites: number[];
}

const NEAR_X = 230;
const NEAR_Y = 110;
const GATE_SPEED = 2;

export function makeZone(d: Defs, id: string, c: SimConfig): ZoneRT {
  const spec = d.zones[id];
  if (!spec) throw new Error(`sim: unknown zone ${id}`);
  const seed = (c.zone?.layoutSeed ?? c.seed) | 0;
  const layout = assemble(spec, d.chunks, seed, c.storyFlags ?? {});
  const unlocks = c.unlocks ?? [];
  const reveal = unlocks.flatMap((u) => { const e = d.unlocks[u]?.effect; return e?.type === 'map_reveal' ? [e.role] : []; });
  const gentle = spec.gentle === true || c.difficulty === 'easy';
  return { spec, layout, geo: layout.cells.map((v) => cellGeometry(v, gentle ? GENTLE_RUNGS : undefined)), loose: layout.cells.map((v) => looseOf(d, v)), elites: pickElites(layout, seed, d.rules.zoneElites ?? 0), node: Object.fromEntries(spec.nodes.map((n) => [n.id, n])), seed, loop: c.zone?.loop ?? 0, unlocks, reveal };
}

/** Một hoặc hai ô có tinh nhuệ, cố định theo seed; không ở ô yên tĩnh hay hai ô đầu. */
function pickElites(L: ZoneLayout, seed: number, more: number): number[] {
  const r = rng(mixSeed(seed, 0xe117e));
  const pool = L.cells.filter((c) => c.i > 1 && !c.calm && c.role !== 'entry' && c.chunk.slots.some((s) => s.kind === 'enemy')).map((c) => c.i);
  const n = span(r, 1, 2) + more;
  const out: number[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0] as number);
  return out;
}

export function zoneRoom(z: ZoneRT, c: SimConfig): Partial<RoomState> {
  const L = z.layout;
  const e = c.zone;
  const entry = z.spec.nodes.find((n) => n.role === 'entry')?.id as string;
  const at = e?.spawnAt !== undefined && L.nodeCell[e.spawnAt] !== undefined ? e.spawnAt : entry;
  const known = (i: number): boolean => i >= 0 && i < L.cells.length;
  const st: ZoneState = {
    cur: L.nodeCell[at] as number, spawnAt: at, spawned: [], cleared: (e?.cleared ?? []).filter(known), taken: [...(e?.taken ?? [])], seen: (e?.seenCells ?? []).filter(known),
    gates: {}, shortcuts: (e?.shortcuts ?? []).filter((n) => z.node[n]?.role === 'shortcut'), ground: (e?.ground ?? []).map((g) => ({ ...g })), asleep: [], snap: 0,
  };
  const back = e?.at ? cellAt(L, e.at.x, e.at.y - 2) : -1;
  if (back >= 0) st.cur = back;
  if (e?.rest !== undefined && known(e.rest)) { const s = restSlot(L.cells[e.rest] as Cell); if (s) st.rest = { cell: e.rest, ...s }; }
  for (const g of z.geo.flatMap((v) => v.gates)) if (e?.gates?.includes(g.key)) st.gates[g.key] = g.openH;
  const cell = L.cells[st.cur] as Cell;
  const R: Partial<RoomState> = { w: L.cols * CELL_W, h: L.rows * CELL_H, floor: cell.cy * CELL_H + FLOOR_Y, zone: st, solids: [], platforms: [], pits: [] };
  windowGeometry(z, st, R);
  return R;
}

const cellAt = (L: ZoneLayout, x: number, y: number): number => {
  const cx = Math.floor(x / CELL_W);
  const cy = Math.floor(y / CELL_H);
  return cx < 0 || cy < 0 || cx >= L.cols || cy >= L.rows ? -1 : (L.grid[cy * L.cols + cx] as number);
};
const cellOf = (z: ZoneRT, e: Rect): number => cellAt(z.layout, cxOf(e), feetOf(e) - 2);
const inWindow = (a: Cell, b: Cell): boolean => Math.abs(a.cx - b.cx) <= 1 && Math.abs(a.cy - b.cy) <= 1;
/** Ô hoạt động: ô hiện tại và ô thông trực tiếp với nó. */
function activeCells(z: ZoneRT, cur: number): number[] {
  const c = z.layout.cells[cur] as Cell;
  const out = [cur];
  for (const s of c.links) out.push(cellAt(z.layout, (c.cx + (s === 'l' ? -1 : s === 'r' ? 1 : 0) + 0.5) * CELL_W, (c.cy + (s === 'u' ? -1 : s === 'd' ? 1 : 0) + 0.5) * CELL_H));
  return out;
}

function windowGeometry(z: ZoneRT, st: ZoneState, R: Partial<RoomState>): void {
  const L = z.layout;
  const c = L.cells[st.cur] as Cell;
  R.solids = [];
  R.platforms = [];
  R.pits = [];
  for (let cy = c.cy - 1; cy <= c.cy + 1; cy++) {
    for (let cx = c.cx - 1; cx <= c.cx + 1; cx++) {
      const i = cx < 0 || cy < 0 || cx >= L.cols || cy >= L.rows ? -1 : (L.grid[cy * L.cols + cx] as number);
      if (i < 0) { R.solids.push(voidRect(cx, cy)); continue; }
      const g = z.geo[i] as CellGeo;
      R.solids.push(...g.solids);
      const loose = z.loose[i] as number[];
      R.platforms.push(...(loose.length ? g.platforms.filter((_, k) => !loose.includes(k)) : g.platforms));
      R.pits.push(...g.pits);
      for (const k of g.gates) R.solids.push({ ...k.rect, h: st.gates[k.key] ?? k.rect.h });
    }
  }
}

/** Khối này là kệ/cửa cuốn? Suy từ `gates` của mảnh lúc dựng view, không ghi vào trạng thái nên hash không đổi. */
export function gateRole(w: World, r: Rect): 'shelf' | 'shutter' | null {
  const z = w.zone;
  if (!z || r.w > 40) return null;
  const cell = cellAt(z.layout, r.x, r.y);
  if (cell < 0 || !(z.geo[cell] as CellGeo).gates.some((g) => g.rect.x === r.x && g.rect.y === r.y && g.rect.w === r.w)) return null;
  return /^(archive|cache)$/.test(z.spec.theme) ? 'shelf' : 'shutter';
}

const doorSlot = (c: Cell, n = 0): { x: number; y: number } => {
  const s = c.chunk.slots.filter((v) => v.kind === 'door')[n] ?? { x: 90 + n * 40, y: FLOOR_Y };
  return { x: c.cx * CELL_W + s.x, y: c.cy * CELL_H + s.y };
};
const restSlot = (c: Cell): { x: number; y: number } | null => {
  const s = c.chunk.slots.find((v) => v.kind === 'prop' && v.tag === 'rest');
  return s ? { x: c.cx * CELL_W + s.x, y: c.cy * CELL_H + s.y } : null;
};
/** Chỗ người chơi hiện ra: chỗ đứng đã lưu, slot spawn của ô vào, hoặc ngay trước cửa. */
export function zoneStart(w: World, saved?: { x: number; y: number }): { x: number; y: number } {
  const z = w.zone as ZoneRT;
  const y = saved ? w.groundBelow(saved.x, saved.y - 4) : null;
  if (saved && y !== null && Math.abs(y - saved.y) < 60) return { x: saved.x, y };
  const c = z.layout.cells[(w.s.room.zone as ZoneState).cur] as Cell;
  const s = c.role === 'entry' ? c.chunk.slots.find((v) => v.kind === 'spawn') : undefined;
  return s ? { x: c.cx * CELL_W + s.x, y: c.cy * CELL_H + s.y } : doorSlot(c);
}

/** Vật cố định của khu. Dùng dáng vẽ đã có; nghĩa thật nằm ở state ('door:open', 'pickup:tool.x'...). */
function fixture(w: World, cell: number, defId: string, x: number, y: number, bw: number, bh: number, state: string, ix?: { id: string; promptKey: string; locked?: boolean } & Record<string, unknown>): Ent {
  const e = w.blank('prop', defId, -1, x, y, bw, bh);
  e.state = state;
  e.data['fix'] = cell;
  if (ix) e.data['ix'] = { need: 0, hold: 0, inRange: false, ...ix };
  w.s.ents.push(e);
  return e;
}

export const doorState = (n: ZoneNode, flags: World['flags']): 'open' | 'locked' | 'done' =>
  n.hideFlag && flags[n.hideFlag] ? 'done' : n.needFlag && !flags[n.needFlag] ? 'locked' : 'open';

interface Loot { id: string; amount: number }
/** Món ở một slot: cố định theo (seed, slot); chỉ né món đội đã có. */
function lootAt(w: World, z: ZoneRT, tag: string | undefined, slotId: string, cell: number, k: number): Loot | null {
  const pool = z.spec.loot.find((l) => l.tag === tag)?.pool ?? [];
  const ok = pool.filter((p) => dropAllowed(w.d, p.id, z.unlocks));
  const r = rng(mixSeed(z.seed, 0x1007, cell, k));
  const got = weighted(r, ok);
  if (!got) return null;
  const owned = (id: string): boolean => w.team(0).upgrades.includes(id) || (toolIds(w)?.includes(id) ?? false);
  const from = ok.indexOf(got);
  for (let i = 0; i < ok.length; i++) {
    const p = ok[(from + i) % ok.length] as (typeof ok)[number];
    if (p.id !== 'currency' && owned(p.id)) continue;
    return { id: p.id, amount: p.id === 'currency' ? span(r, p.amount?.[0] ?? 3, p.amount?.[1] ?? 5) : 1 };
  }
  return { id: 'currency', amount: 5 };
}
/** Dụng cụ chưa có chiêu, hoặc món cần mở khóa mà chưa mở, thì không vào bảng rơi. */
export function dropAllowed(d: Defs, id: string, unlocks: readonly string[]): boolean {
  const t = d.tools[id];
  if (t) return !t.disabled && (!t.unlock || unlocks.includes(t.unlock));
  const gate = Object.values(d.unlocks).filter((u) => u.effect.type === 'upgrade_pool' && u.effect.upgradeId === id);
  return !gate.length || gate.some((u) => unlocks.includes(u.id));
}
const LOOK: [string, string, string][] = [['tool.', 'prop.bo_noi_am', 'nameKey'], ['up.', 'prop.ba_tam_the', 'nameKey'], ['currency', 'prop.to_nhap', '']];
function putItem(w: World, cell: number, item: Loot, x: number, y: number, ref: { slotId?: string; ground?: number }): void {
  const look = LOOK.find(([p]) => item.id.startsWith(p));
  const key = w.d.tools[item.id]?.nameKey ?? w.d.upgrades[item.id]?.nameKey;
  const at = ref.slotId ?? `ground.${ref.ground}`;
  const e = fixture(w, cell, look?.[1] ?? 'prop.to_nhap', x, y, 14, 14, `pickup:${item.id}`, item.id === 'currency' || !key ? undefined : { id: `zone.pickup.${at}`, promptKey: key, kind: 'item' });
  e.data['item'] = item;
  Object.assign(e.data, ref);
}

function buildCell(w: World, z: ZoneRT, st: ZoneState, c: Cell): void {
  const ox = c.cx * CELL_W;
  const oy = c.cy * CELL_H;
  const node = c.nodeId ? z.node[c.nodeId] : undefined;
  const P = z.spec.prompts ?? {};
  if (node && c.role === 'shortcut') portal(w, c.i, node, doorSlot(c), st.shortcuts.includes(node.id), P.shortcutOpenKey, 'cut');
  else if (node?.outcome) {
    const at = doorSlot(c);
    const s = doorState(node, w.flags);
    fixture(w, c.i, 'prop.exit', at.x, at.y, 26, 44, `door:${s}`, s === 'done' ? undefined : { id: `zone.door.${node.id}`, promptKey: (s === 'locked' ? node.lockedKey : node.labelKey) ?? '', locked: s === 'locked', kind: 'door', node: node.id });
  }
  if (c.role === 'entry') z.spec.nodes.filter((n) => n.role === 'shortcut').forEach((n, k) => {
    const open = st.shortcuts.includes(n.id);
    portal(w, c.i, n, doorSlot(c, k), open, P.shortcutLockedKey, 'entry');
  });
  c.chunk.slots.forEach((s, k) => {
    const x = ox + s.x;
    const y = oy + s.y;
    if (s.kind === 'pickup') {
      const slotId = `${c.i}.${c.chunk.id}.${k}`;
      const item = st.taken.includes(slotId) ? null : lootAt(w, z, s.tag, slotId, c.i, k);
      if (item) putItem(w, c.i, item, x, y, { slotId });
    } else if (s.kind === 'prop' && s.tag?.startsWith('crank:')) {
      const key = `${c.i}:${s.tag.slice(6)}`;
      const on = st.gates[key] !== undefined;
      fixture(w, c.i, 'prop.dau_day', x, y, 14, 20, on ? 'crank:on' : 'crank:off', on ? undefined : { id: `zone.crank.${key}.${k}`, promptKey: P.crankKey ?? '', kind: 'crank', gate: key });
    } else if ((s.kind === 'prop' || s.kind === 'hazard') && s.tag) {
      const known = buildTerrain(w, c, z.geo[c.i] as CellGeo, k, { x, y }, (id, bw, bh, state, ix) => fixture(w, c.i, id, x, y, bw, bh, state, ix as { id: string; promptKey: string }));
      if (!known) fixture(w, c.i, s.tag, x, y, 24, 26, 'idle');
    }
  });
  brokenLamps(w, c, ox, oy, (id, x, y, state) => fixture(w, c.i, id, x, y, 24, 26, state));
  const seat = restSlot(c);
  if (seat) {
    const ok = restOpen(w, z, c.i);
    const used = st.taken.includes(`rest.${c.i}`);
    fixture(w, c.i, 'prop.xs.ghe_trong', seat.x, seat.y, 20, 26, ok ? (used ? 'rest:used' : 'rest:new') : 'rest:broken', ok ? { id: `zone.rest.${c.i}`, promptKey: P.restKey ?? 'obj.sim.rest', kind: 'rest' } : undefined);
  }
  for (const h of c.hints) {
    const x = ox + (h.side === 'l' ? 40 : h.side === 'r' ? CELL_W - 40 : 170);
    fixture(w, c.i, 'prop.bang_lop', x, oy + FLOOR_Y, 20, 18, `sign:${h.side}:${h.role}`);
  }
  st.ground.forEach((g, k) => { if (cellAt(z.layout, g.x, g.y - 2) === c.i) putItem(w, c.i, { id: g.id, amount: 1 }, g.x, g.y, { ground: k }); });
}
function portal(w: World, cell: number, n: ZoneNode, at: { x: number; y: number }, open: boolean, shutKey: string | undefined, end: 'cut' | 'entry'): void {
  const locked = !open && end === 'entry';
  fixture(w, cell, 'prop.layer_door', at.x, at.y, 24, 40, open ? 'portal:open' : 'portal:shut', { id: `zone.shortcut.${n.id}.${end}`, promptKey: (open ? w.zone?.spec.prompts?.shortcutGoKey : shutKey) ?? '', locked, kind: 'portal', node: n.id, end });
}

/** Mức khó cao thì một phần ghế nghỉ đã gãy: giữ lại `restKeep` phần, tính theo thứ tự ô. */
function restOpen(w: World, z: ZoneRT, cell: number): boolean {
  const keep = w.d.rules.restKeep ?? 1;
  const k = z.layout.cells.filter((c) => c.i < cell && restSlot(c)).length;
  return Math.floor((k + 1) * keep) > Math.floor(k * keep);
}

/** Dựng lại vật của một ô (sau khi trạng thái của nó đổi). */
function refresh(w: World, i: number): void {
  const z = w.zone as ZoneRT;
  w.s.ents = w.s.ents.filter((e) => e.data['fix'] !== i);
  buildCell(w, z, w.s.room.zone as ZoneState, z.layout.cells[i] as Cell);
}

export function initZone(w: World): void {
  const z = w.zone as ZoneRT;
  const st = w.s.room.zone as ZoneState;
  for (const u of z.unlocks) {
    const e = w.d.unlocks[u]?.effect;
    if (e?.type === 'shortcut' && e.zoneId === z.spec.id && z.node[e.nodeId]?.role === 'shortcut' && !st.shortcuts.includes(e.nodeId)) st.shortcuts.push(e.nodeId);
  }
  enter(w, st.cur);
}

/** Đổi ô: thay cửa sổ hình học, vật cố định, và cho địch ngủ/thức. */
function enter(w: World, i: number): void {
  const z = w.zone as ZoneRT;
  const R = w.s.room;
  const st = R.zone as ZoneState;
  const cells = z.layout.cells;
  st.cur = i;
  if (!st.seen.includes(i)) st.seen.push(i);
  windowGeometry(z, st, R);
  const here = cells[i] as Cell;
  const have = new Set(w.s.ents.map((e) => e.data['fix'] as number | undefined));
  w.s.ents = w.s.ents.filter((e) => {
    const f = e.data['fix'] as number | undefined;
    if (f !== undefined) return inWindow(cells[f] as Cell, here);
    if (e.kind === 'fighter' || w.isUnit(e)) return true;
    const at = cells[cellOf(z, e)]; // đạn, vùng, vật do chiêu sinh ra: bỏ khi ra khỏi cửa sổ
    return !!at && inWindow(at, here);
  });
  for (const c of cells) if (inWindow(c, here) && !have.has(c.i)) buildCell(w, z, st, c);
  roster(w);
  postGuards(w, z, st, i);
  // Vật có cơ chế ở ô vừa hiện: vào đúng pha ngay, để snapshot tick này đã có nền của nó
  stepTerrain(w);
  stepExtra(w);
  save(w);
}
/** Bản lưu cho app: cùng dữ liệu với SimResult.zone, thêm chỗ đứng. */
function save(w: World): void {
  const p = w.player();
  if (p && p.hp > 0) w.zoneSave = { ...zoneEntry(w), at: { x: Math.round(p.ground ? cxOf(p) : p.safeX), y: Math.round(p.ground ? feetOf(p) : p.safeY) } };
}

function roster(w: World): void {
  const z = w.zone as ZoneRT;
  const st = w.s.room.zone as ZoneState;
  const act = activeCells(z, st.cur);
  const live = (e: Ent): boolean => act.includes(e.data['home']) || act.includes(cellOf(z, e));
  const keep: Ent[] = [];
  const sleep: Ent[] = [];
  for (const e of w.s.ents) (e.kind === 'enemy' && e.hp > 0 && e.data['home'] !== undefined && !live(e) ? sleep : keep).push(e);
  const wake = st.asleep.filter(live);
  if (sleep.length) { const ids = sleep.map((e) => e.id); w.s.hazards = w.s.hazards.filter((h) => !ids.includes(h.src)); }
  for (const e of sleep) { e.move = null; e.stun = 0; e.data['awake'] = 0; w.setState(e, 'idle'); }
  st.asleep = [...st.asleep.filter((e) => !wake.includes(e)), ...sleep];
  w.s.ents = [...keep, ...wake];
  for (const i of act) if (!st.spawned.includes(i) && !st.cleared.includes(i)) spawnCell(w, z, st, z.layout.cells[i] as Cell);
}

/** Thân cỡ `defId` đứng ở (x, chân) có lọt không: mặt sàn bên dưới đúng tầm chưa đủ, chỗ ấy có thể nằm trong lòng một khối gồ. */
function fits(w: World, defId: string, x: number, feet: number): boolean {
  const d = w.d.enemies[defId];
  const bw = d?.w ?? 16;
  const h = d?.h ?? 28;
  return !w.s.room.solids.some((r) => overlap(r, { x: x - bw / 2, y: feet - h, w: bw, h: h - 1 }));
}

function spawnCell(w: World, z: ZoneRT, st: ZoneState, c: Cell): void {
  st.spawned.push(c.i);
  if (c.calm) return;
  const elite = z.elites.includes(c.i) && !st.taken.includes(`elite.${c.i}`);
  let crowned = false;
  const slots = c.chunk.slots.filter((s) => s.kind === 'enemy');
  slots.forEach((s, k) => {
    const bands = z.spec.enemies.filter((b) => b.tag === s.tag);
    const band = bands[Math.min(bands.length - 1, Math.floor(c.depth * bands.length))];
    if (!band) return;
    const r = rng(mixSeed(z.seed, 0xe11, c.i, k));
    const n = Math.min(4, Math.round(span(r, band.perSlot[0], band.perSlot[1]) * (1 + (z.spec.loopScale ?? 0) * z.loop) * (w.d.rules.zoneDensity ?? 1)));
    for (let j = 0; j < n; j++) {
      const pick = weighted(r, band.pool);
      if (!pick) return;
      const spread = c.cx * CELL_W + Math.min(CELL_W - 30, Math.max(30, s.x + (j - (n - 1) / 2) * 30));
      const x = fits(w, pick.defId, spread, c.cy * CELL_H + s.y) ? spread : c.cx * CELL_W + s.x;
      const e = w.spawnEnemy(pick.defId, x, c.cy * CELL_H + s.y);
      e.data['home'] = c.i;
      e.cds['attack'] = 60 + k * 24 + j * 30;
      enemies.get(pick.defId)?.init?.(w, e);
      if (elite && !crowned && !w.d.enemies[pick.defId]?.heavy) { crowned = true; makeElite(e); }
    }
  });
}
/** Tinh nhuệ gục: rơi một nâng cấp hoặc dụng cụ chưa có; hết đồ mới thì rơi trang nháp. */
function eliteDrop(w: World, z: ZoneRT, st: ZoneState, e: Ent): void {
  const cell = e.data['home'] as number;
  const key = `elite.${cell}`;
  if (st.taken.includes(key)) return;
  st.taken.push(key);
  const mine = [...w.team(0).upgrades, ...(toolIds(w) ?? []), ...st.ground.map((g) => g.id)];
  const all = [...new Set(z.spec.loot.flatMap((l) => l.pool.map((p) => p.id)))].sort().filter((id) => id !== 'currency' && !mine.includes(id) && dropAllowed(w.d, id, z.unlocks));
  const ups = all.filter((id) => id.startsWith('up.'));
  const got = weighted(rng(mixSeed(z.seed, 0xe1007, cell)), (ups.length ? ups : all).map((id) => ({ id, weight: 1 })));
  if (!got) { w.events.push({ type: 'pickup', tick: w.s.tick, itemId: 'currency', amount: 12, slotId: key }); return; }
  const x = cxOf(e);
  const p = w.player() as Ent;
  const y = w.groundBelow(x, feetOf(e) - 4);
  st.ground.push({ id: got.id, x: Math.round(y === null ? p.safeX : x), y: Math.round(y ?? p.safeY) });
  layGround(w);
}

/** Địch chưa thấy người chơi thì đứng yên; bị đánh hoặc lại gần thì thức. */
export function dormant(w: World, e: Ent): boolean {
  if (e.data['awake'] || e.data['home'] === undefined) return false;
  const p = w.player();
  if (e.hp < e.maxHp || (p && Math.abs(cxOf(p) - cxOf(e)) < NEAR_X && Math.abs(cyOf(p) - cyOf(e)) < NEAR_Y)) { e.data['awake'] = 1; return false; }
  e.vx = 0;
  if (w.d.enemies[e.defId]?.fly) e.vy = 0;
  return true;
}

/** Cửa truyện có người canh (chỉ ở mức có `doorGuards`): còn mở, chưa hạ nhóm canh, không phải quầy hay ô yên tĩnh. */
function guarded(w: World, z: ZoneRT, st: ZoneState, i: number): ZoneNode | null {
  const c = z.layout.cells[i];
  const n = c?.nodeId ? z.node[c.nodeId] : undefined;
  if (!w.d.rules.doorGuards || !n?.outcome || n.calm || n.outcome.startsWith('leave.') || (n.role !== 'landmark' && n.role !== 'exit')) return null;
  return doorState(n, w.flags) === 'open' && !st.taken.includes(`guard.${i}`) ? n : null;
}
function postGuards(w: World, z: ZoneRT, st: ZoneState, i: number): void {
  const mine = (e: Ent): boolean => e.data['guard'] === i && e.hp > 0;
  if (!guarded(w, z, st, i) || w.s.ents.some(mine) || st.asleep.some(mine)) return;
  const c = z.layout.cells[i] as Cell;
  const door = doorSlot(c);
  // Canh cửa là quái đứng đất của khu, mỗi con một loài: một nhóm phải đọc cách phối hợp, không phải ba con cùng quét một kiểu
  const feet = z.spec.enemies.filter((b) => b.tag === 'ground');
  const ground = feet.length ? feet : z.spec.enemies;
  const band = ground[Math.min(ground.length - 1, Math.floor(c.depth * ground.length))];
  const all = band?.pool.filter((p) => !w.d.enemies[p.defId]?.heavy) ?? [];
  let pool = all;
  const r = rng(mixSeed(z.seed, 0x6a2d, i));
  for (let k = 0; k < (w.d.rules.doorGuards ?? 0); k++) {
    const pick = weighted(r, pool);
    if (!pick) return;
    pool = pool.filter((p) => p !== pick);
    if (!pool.length) pool = all;
    // Hai bên cửa, chỗ có sàn ngang tầm cửa; không có thì sát cửa
    const want = Math.min((c.cx + 1) * CELL_W - 40, Math.max(c.cx * CELL_W + 40, door.x + (k % 2 ? -1 : 1) * (70 + k * 25)));
    const level = (x: number): boolean => Math.abs((w.groundBelow(x, door.y - 2) ?? -999) - door.y) < 1;
    const x = level(want) && fits(w, pick.defId, want, door.y) ? want : door.x;
    const e = w.spawnEnemy(pick.defId, x, door.y);
    Object.assign(e.data, { home: i, guard: i, awake: 1 });
    e.cds['attack'] = 50 + k * 24;
    enemies.get(pick.defId)?.init?.(w, e);
    if (k < (w.d.rules.doorElites ?? w.d.rules.press?.elite ?? 0)) { makeElite(e); e.data['paid'] = 1; } // canh cửa thì không rơi đồ
  }
}
/** Khóa/mở cửa ô đang đứng theo nhóm canh. Con đã rơi sang ô khác thì không giữ cửa nữa. */
function guardDoor(w: World, z: ZoneRT, st: ZoneState): void {
  const n = guarded(w, z, st, st.cur);
  if (!n) return;
  const held = w.s.ents.some((e) => e.data['guard'] === st.cur && e.hp > 0 && !e.dead && cellOf(z, e) === st.cur);
  const door = w.s.ents.find((e) => e.data['ix']?.id === `zone.door.${n.id}`);
  if (door) {
    door.state = held ? 'door:locked' : 'door:open';
    door.data['ix'].locked = held;
    door.data['ix'].promptKey = held ? 'obj.sim.guarded' : (n.labelKey ?? '');
  }
  if (!held) st.taken.push(`guard.${st.cur}`);
}

/** Địch lún hẳn vào khối đặc (lao xuống sát mép, bị đẩy) thì nổi lên mặt khối: kẹt trong đó thì không ai đánh được, cửa có canh khóa mãi. */
function surface(w: World): void {
  for (const e of w.s.ents) {
    if (e.kind !== 'enemy' || e.hp <= 0 || e.dead) continue;
    const r = w.s.room.solids.find((v) => cxOf(e) > v.x && cxOf(e) < v.x + v.w && cyOf(e) > v.y && cyOf(e) < v.y + v.h);
    if (r) { e.y = r.y - e.h; e.vy = 0; }
  }
}

/** Cuối mỗi tick mô phỏng. */
export function stepZone(w: World): void {
  const z = w.zone as ZoneRT;
  const R = w.s.room;
  const st = R.zone as ZoneState;
  const p = w.player();
  if (!p) return;
  for (const e of w.s.ents) if (e.data['elite'] && e.hp <= 0 && !e.data['paid']) { e.data['paid'] = 1; eliteDrop(w, z, st, e); }
  R.floor = w.groundBelow(cxOf(p), feetOf(p) - 2, true) ?? p.safeY;
  // Con do địch sinh ra (tách đôi, bản sao) thuộc ô nó hiện ra
  for (const e of w.s.ents) if (e.kind === 'enemy' && e.data['home'] === undefined) { e.data['home'] = Math.max(0, cellOf(z, e)); e.data['awake'] = 1; }
  const i = cellOf(z, p);
  if (i >= 0 && i !== st.cur) enter(w, i);
  else if (w.s.tick % 30 === 0) roster(w);
  if (w.s.tick % 30 === 0) surface(w);
  if (w.s.tick - (w.zoneSave ? w.savedAt : -99) >= 60) { save(w); w.savedAt = w.s.tick; }
  guardDoor(w, z, st);
  let moved = false;
  for (const g of z.geo.flatMap((v) => v.gates)) {
    const h = st.gates[g.key];
    if (h !== undefined && h > g.openH) { st.gates[g.key] = Math.max(g.openH, h - GATE_SPEED); moved = true; }
  }
  if (moved) windowGeometry(z, st, R);
  for (const c of st.spawned) {
    if (st.cleared.includes(c)) continue;
    const alive = (e: Ent): boolean => e.kind === 'enemy' && e.hp > 0 && !e.dead && e.data['home'] === c;
    if (!w.s.ents.some(alive) && !st.asleep.some(alive) && (st.seen.includes(c) || hasEnemies(z, c))) st.cleared.push(c);
  }
  if (p.hp > 0) for (const e of w.s.ents) if (e.data['item']?.id === 'currency' && !e.dead && overlap(e, p)) collect(w, e);
}
const hasEnemies = (z: ZoneRT, i: number): boolean => (z.layout.cells[i] as Cell).chunk.slots.some((s) => s.kind === 'enemy');

function collect(w: World, e: Ent): void {
  const st = w.s.room.zone as ZoneState;
  const item = e.data['item'] as Loot;
  const p = w.player() as Ent;
  let dropped: string | undefined;
  if (e.data['ground'] !== undefined) st.ground.splice(e.data['ground'], 1);
  if (w.d.tools[item.id]) {
    dropped = takeTool(w, item.id) ?? undefined;
    if (dropped) st.ground.push({ id: dropped, x: Math.round(p.ground ? cxOf(p) : p.safeX), y: Math.round(p.ground ? feetOf(p) : p.safeY) });
  } else if (w.d.upgrades[item.id]) gainUpgrade(w, item.id);
  if (e.data['slotId']) st.taken.push(e.data['slotId']);
  e.dead = true;
  w.events.push({ type: 'pickup', tick: w.s.tick, itemId: item.id, ...(item.id === 'currency' ? { amount: item.amount } : {}), ...(e.data['slotId'] ? { slotId: e.data['slotId'] } : {}), ...(dropped ? { dropped } : {}) });
  w.cue('cue.sim.pickup', cxOf(e), feetOf(e));
  if (e.data['ground'] !== undefined || dropped) layGround(w);
}
/** Chỉ số đồ dưới đất đã đổi: dựng lại mọi món đang bày. */
function layGround(w: World): void {
  const z = w.zone as ZoneRT;
  const st = w.s.room.zone as ZoneState;
  w.s.ents = w.s.ents.filter((v) => v.data['ground'] === undefined);
  const here = z.layout.cells[st.cur] as Cell;
  st.ground.forEach((g, k) => {
    const c = z.layout.cells[cellAt(z.layout, g.x, g.y - 2)];
    if (c && inWindow(c, here)) putItem(w, c.i, { id: g.id, amount: 1 }, g.x, g.y, { ground: k });
  });
}

function gainUpgrade(w: World, id: string): void {
  const t = w.team(0);
  if (t.upgrades.includes(id)) return;
  t.upgrades.push(id);
  for (const [k, v] of Object.entries(w.d.upgrades[id]?.mods ?? {})) {
    t.mods[k as keyof Mods] *= v;
    if (k === 'maxHp') for (const m of t.members) { const e = w.ent(m); if (e) { e.maxHp = Math.round(e.maxHp * v); if (e.hp > 0) e.hp = Math.max(1, Math.round(e.hp * v)); } }
  }
  upgrades.get(id)?.init?.(w, 0);
}

/** Tương tác của khu. Trả outcome khi vào một cửa. */
export function zoneInteract(w: World): string | null {
  const z = w.zone as ZoneRT;
  const st = w.s.room.zone as ZoneState;
  const T = w.team(0);
  const p = w.player();
  const can = !!p && p.hp > 0 && p.stun === 0 && !p.move && p.state !== 'dodge';
  let best: Ent | undefined;
  let bd = Infinity;
  for (const e of w.s.ents) {
    const ix = e.data['ix'];
    if (!ix || e.dead) continue;
    ix.inRange = false;
    if (!can || Math.abs(cxOf(p) - cxOf(e)) > 26 || Math.abs(feetOf(p) - feetOf(e)) > 34) continue;
    const d = Math.abs(cxOf(p) - cxOf(e)) + Math.abs(feetOf(p) - feetOf(e));
    if (d < bd) { bd = d; best = e; }
  }
  if (!best || !p) return null;
  const ix = best.data['ix'];
  ix.inRange = true;
  if (T.buf.interact <= 0 || !(T.held & Btn.Interact)) return null;
  T.buf.interact = 0;
  if (ix.locked) { w.cue('cue.sim.denied'); return null; }
  if (ix.kind === 'item') { collect(w, best); return null; }
  w.events.push({ type: 'interact', tick: w.s.tick, interactId: ix.id });
  w.cue('cue.sim.interact', cxOf(best), feetOf(best));
  if (ix.kind === 'rest') { sitDown(w, best); save(w); return null; }
  if (ix.kind === 'tube') {
    p.x = ix.to.x - p.w / 2;
    p.y = ix.to.y - p.h;
    p.vx = p.vy = 0;
    p.inv = Math.max(p.inv, best.data['ter']?.P?.inv ?? 0);
    w.cue('cue.sim.pull', ix.to.x, ix.to.y);
    return null;
  }
  if (ix.kind === 'door' && z.node[ix.node]?.role === 'shop') refillFlask(w); // quầy rót đầy bình
  if (ix.kind === 'door') { st.spawnAt = ix.node; return z.node[ix.node]?.outcome ?? null; }
  if (ix.kind === 'crank') {
    const g = z.geo.flatMap((v) => v.gates).find((v) => v.key === ix.gate);
    if (g) st.gates[g.key] = g.rect.h;
    w.cue('cue.sim.rumble', cxOf(best), feetOf(best));
    refresh(w, best.data['fix']);
    return null;
  }
  if (!st.shortcuts.includes(ix.node)) { st.shortcuts.push(ix.node); refresh(w, best.data['fix']); return null; }
  // Đường tắt: sang đầu kia
  const entry = z.spec.nodes.find((n) => n.role === 'entry')?.id as string;
  const to = z.layout.cells[z.layout.nodeCell[ix.end === 'cut' ? entry : ix.node] as number] as Cell;
  const k = ix.end === 'cut' ? z.spec.nodes.filter((n) => n.role === 'shortcut').findIndex((n) => n.id === ix.node) : 0;
  const at = doorSlot(to, k);
  p.x = at.x - p.w / 2;
  p.y = at.y - p.h;
  p.vx = p.vy = 0;
  p.safeX = at.x;
  p.safeY = at.y;
  w.cue('cue.sim.layer', at.x, at.y);
  enter(w, to.i);
  st.snap = 1;
  return null;
}

export function zoneEntry(w: World): ZoneEntry {
  const z = w.zone as ZoneRT;
  const st = w.s.room.zone as ZoneState;
  const num = (a: number, b: number): number => a - b;
  return {
    layoutSeed: z.seed, spawnAt: st.spawnAt, cleared: [...st.cleared].sort(num), taken: [...st.taken], seenCells: [...st.seen].sort(num),
    gates: Object.keys(st.gates), ground: st.ground.map((g) => ({ ...g })), shortcuts: [...st.shortcuts], loop: z.loop,
    ...partyEntry(w), ...(st.rest ? { rest: st.rest.cell } : {}),
  };
}

/**
 * Nút cần tới để truyện đi tiếp: cửa chính đầu tiên còn mở, theo thứ tự trong khu. Mọi cửa chính còn lại đều khóa thì chỉ tới
 * cửa mở khóa cho nó; cửa khóa ở nơi người chơi chưa tới thì chỉ tới chính nó trước, để họ đọc được vì sao khóa.
 * Chỉ dùng cho snapshot: không đổi trạng thái, không vào hash.
 */
export function goalNode(nodes: readonly ZoneNode[], flags: World['flags'], visited: (id: string) => boolean): ZoneNode | null {
  const left = nodes.filter((n) => !n.optional && n.outcome && (n.role === 'landmark' || n.role === 'exit') && doorState(n, flags) !== 'done');
  const open = left.find((n) => doorState(n, flags) === 'open');
  const shut = left[0];
  if (open || !shut) return open ?? null;
  if (!visited(shut.id)) return shut;
  const tried = new Set<string>();
  for (let n: ZoneNode | undefined = shut; n && !tried.has(n.id);) {
    if (doorState(n, flags) === 'open') return n;
    tried.add(n.id);
    const need: string | undefined = n.needFlag;
    n = nodes.find((v) => need !== undefined && (v.hideFlag === need || v.opens === need));
  }
  return shut;
}

export function zoneView(w: World): ZoneMapView | null {
  const z = w.zone;
  const st = w.s.room.zone;
  if (!z || !st) return null;
  const goal = goalNode(z.spec.nodes, w.flags, (id) => st.seen.includes(z.layout.nodeCell[id] as number));
  return {
    cols: z.layout.cols, rows: z.layout.rows, at: st.cur, ...(goal ? { goal: z.layout.nodeCell[goal.id] as number } : {}),
    cells: z.layout.cells.map((c) => {
      const n = c.nodeId ? z.node[c.nodeId] : undefined;
      const seat = restOpen(w, z, c.i) ? restSlot(c) : null;
      const s = n ? (n.role === 'shortcut' ? (st.shortcuts.includes(n.id) ? 'done' : 'open') : doorState(n, w.flags)) : 'open';
      return {
        i: c.i, cx: c.cx, cy: c.cy, role: c.role, open: [...c.links], seen: st.seen.includes(c.i) || z.reveal.includes(c.role), cleared: st.cleared.includes(c.i),
        ...(n ? { nodeId: n.id } : {}), ...(n?.labelKey ? { labelKey: n.labelKey } : {}), ...(s === 'locked' ? { locked: true } : {}), ...(s === 'done' ? { done: true } : {}),
        ...(n?.optional ? { optional: true } : {}), ...(n?.mark ? { mark: n.mark } : {}), ...(n && (n.outcome || n.role === 'shortcut') ? { door: doorSlot(c) } : {}), ...(seat ? { rest: seat } : {}),
      };
    }),
  };
}
