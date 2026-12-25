/** Kiểm dữ liệu khu và kiểm một bố cục đã ghép: khớp lối, kín viền, tới được mọi nơi, không ô nào rỗng. */
import type { Rect } from '../../contract/sim';
import { CELL_H, CELL_W, type ChunkRole, type Side, type ZoneSpec } from '../../contract/zone';
import type { Defs } from '../types';
import { enemies } from '../ext/registry';
import { assemble, cellGeometry, FLOOR_Y, GENTLE_RUNGS, ours, SHAFT_W, SHAFT_X, STEP, type ZoneLayout } from './assemble';
import { linkOf } from './terrain';
import { edges, MAX_GAP, reachable, surfaces, surfAt } from './nav';

const DOORS: readonly ChunkRole[] = ['landmark', 'exit', 'shop', 'shortcut'];

export function validateZones(d: Defs): string[] {
  const err: string[] = [];
  for (const r of Object.values(d.rooms)) if (r.zone) {
    const z = d.zones[r.zone];
    if (!z) { err.push(`room ${r.id}: unknown zone ${r.zone}`); continue; }
    for (const n of z.nodes) if (n.outcome && !r.outcomes?.includes(n.outcome)) err.push(`room ${r.id}: outcome ${n.outcome} not declared in outcomes`);
  }
  for (const t of Object.values(d.tools)) {
    if (!t.disabled && !d.moves[t.moveId]) err.push(`${t.id}: unknown move ${t.moveId}`);
    if (t.unlock && !d.unlocks[t.unlock]) err.push(`${t.id}: unknown unlock ${t.unlock}`);
  }
  for (const c of Object.values(d.chunks)) {
    const at = c.id;
    const floor = c.solids.filter((r) => r.y + r.h >= CELL_H).sort((a, b) => a.x - b.x);
    const covers = (a: number, b: number): boolean => floor.some((r) => r.x <= a && r.x + r.w >= b && r.y === FLOOR_Y);
    if (!c.id.startsWith(`chunk.${c.theme}.`)) err.push(`${at}: id must start with chunk.${c.theme}.`);
    if (c.open.includes('l') && !covers(0, 40)) err.push(`${at}: no floor at the left opening`);
    if (c.open.includes('r') && !covers(CELL_W - 40, CELL_W)) err.push(`${at}: no floor at the right opening`);
    if (c.open.includes('u') || c.open.includes('d')) {
      if (!covers(SHAFT_X - 10, SHAFT_X + SHAFT_W + 10)) err.push(`${at}: the shaft needs a floor under it`);
      if ([...c.solids, ...(c.gates ?? []).map((g) => g.rect)].some((r) => r.y < FLOOR_Y && r.x < SHAFT_X + SHAFT_W + 10 && r.x + r.w > SHAFT_X - 10)) err.push(`${at}: solid inside the shaft`);
    }
    floor.forEach((r, i) => { const n = floor[i + 1]; if (n && n.x - r.x - r.w > MAX_GAP) err.push(`${at}: gap wider than ${MAX_GAP}`); });
    if (c.roles.some((r) => DOORS.includes(r)) && !c.slots.some((s) => s.kind === 'door')) err.push(`${at}: role needs a door slot`);
    if (c.roles.includes('entry') && !c.slots.some((s) => s.kind === 'spawn')) err.push(`${at}: entry needs a spawn slot`);
    (c.gates ?? []).forEach((g, i) => {
      const xs = c.slots.filter((s) => s.tag === `crank:${i}`).map((s) => s.x);
      if (!xs.some((x) => x < g.rect.x) || !xs.some((x) => x > g.rect.x + g.rect.w)) err.push(`${at}: gate ${i} needs a crank on both sides`);
    });
  }
  for (const z of Object.values(d.zones)) {
    const seen = new Set<string>();
    for (const n of z.nodes) {
      if (seen.has(n.id)) err.push(`${z.id}: duplicate node ${n.id}`);
      if (n.from && !seen.has(n.from)) err.push(`${z.id}: node ${n.id}: parent ${n.from} must come earlier`);
      seen.add(n.id);
      if (n.chunkId && !d.chunks[n.chunkId]) err.push(`${z.id}: node ${n.id}: unknown chunk ${n.chunkId}`);
      if (n.outcome && !/^(door|exit|leave)\./.test(n.outcome)) err.push(`${z.id}: node ${n.id}: outcome must be door.*, exit.* or leave.*`);
      if (n.outcome && !n.labelKey) err.push(`${z.id}: node ${n.id}: door needs labelKey`);
      if (n.mark !== undefined && (n.mark !== 'ally' || !n.outcome)) err.push(`${z.id}: node ${n.id}: mark must be 'ally' on a node with an outcome`);
      if (n.opens !== undefined && !z.nodes.some((v) => v.needFlag === n.opens)) err.push(`${z.id}: node ${n.id}: opens ${n.opens} unlocks no door here`);
      if (n.needFlag && !n.lockedKey) err.push(`${z.id}: node ${n.id}: needFlag needs lockedKey`);
      if (['landmark', 'exit', 'shop'].includes(n.role) && !n.outcome) err.push(`${z.id}: node ${n.id}: role ${n.role} needs an outcome`);
    }
    if (z.nodes.filter((n) => n.role === 'entry').length !== 1 || z.nodes[0]?.role !== 'entry') err.push(`${z.id}: needs exactly one entry, first in the list`);
    for (const p of z.chunkPrefix ?? []) if (!Object.values(d.chunks).some((c) => c.theme === z.theme && ours({ ...z, chunkPrefix: [p] }, c.id))) err.push(`${z.id}: chunkPrefix ${p} matches no chunk`);
    if (!z.nodes.some((n) => n.role === 'exit')) err.push(`${z.id}: needs an exit`);
    for (const b of z.enemies) for (const e of b.pool) if (!enemies.has(e.defId)) err.push(`${z.id}: unknown enemy ${e.defId}`);
    for (const l of z.loot) for (const p of l.pool) if (p.id !== 'currency' && !d.tools[p.id] && !d.upgrades[p.id]) err.push(`${z.id}: unknown loot ${p.id}`);
    for (const c of Object.values(d.chunks)) if (c.theme === z.theme && (ours(z, c.id) || z.nodes.some((n) => n.chunkId === c.id))) for (const s of c.slots) {
      if (s.kind === 'enemy' && !z.enemies.some((b) => b.tag === s.tag)) err.push(`${z.id}: ${c.id}: no enemy pool ${s.tag}`);
      if (s.kind === 'pickup' && !z.loot.some((b) => b.tag === s.tag)) err.push(`${z.id}: ${c.id}: no loot pool ${s.tag}`);
    }
  }
  return err;
}

/** Tag hazard/prop mà mã chưa có cơ chế và cũng không khai là cảnh vật. */
export function unknownTags(d: Defs): { chunk: string; kind: string; tag: string; why: string }[] {
  const out: { chunk: string; kind: string; tag: string; why: string }[] = [];
  for (const c of Object.values(d.chunks)) for (const s of c.slots) {
    if ((s.kind !== 'hazard' && s.kind !== 'prop') || !s.tag || s.tag.startsWith('crank:')) continue;
    const T = d.terrain[s.tag];
    if (!T && !d.scenery.includes(s.tag)) out.push({ chunk: c.id, kind: s.kind, tag: s.tag, why: 'no implementation' });
    if ((T?.kind === 'fold' || T?.kind === 'tremor') && linkOf({ chunk: c } as never, s) < 0) out.push({ chunk: c.id, kind: s.kind, tag: s.tag, why: `no platform at ${s.x},${s.y} (set link)` });
  }
  return out;
}

export interface LayoutReport { /** Lỗi nhịp: lặp mảnh, đoạn dài không có chỗ nghỉ hay phần thưởng. */ rhythm: string[]; errors: string[]; cells: number; main: number; branches: number[]; empty: number; attempts: number }

/** Kiểm một bố cục. `walk` = false: chỉ kiểm cấu trúc (nhanh, cho nhiều seed). */
export function checkLayout(d: Defs, zoneId: string, seed: number, flags: Readonly<Record<string, unknown>> = {}, walk = true, gentle = false): LayoutReport {
  const spec = d.zones[zoneId];
  if (!spec) throw new Error(`unknown zone ${zoneId}`);
  const L = assemble(spec, d.chunks, seed, flags);
  const errors: string[] = [];
  const at = (cx: number, cy: number): number => (cx < 0 || cy < 0 || cx >= L.cols || cy >= L.rows ? -1 : (L.grid[cy * L.cols + cx] as number));
  if (new Set(L.cells.map((c) => `${c.cx},${c.cy}`)).size !== L.cells.length || L.cells.some((c) => at(c.cx, c.cy) !== c.i)) errors.push('cells overlap');
  const opp: Record<Side, Side> = { l: 'r', r: 'l', u: 'd', d: 'u' };
  for (const c of L.cells) {
    for (const s of c.links) {
      const n = L.cells[at(c.cx + STEP[s][0], c.cy + STEP[s][1])];
      if (!n?.links.includes(opp[s])) errors.push(`cell ${c.i}: opening ${s} leads nowhere`);
      if (!c.chunk.open.includes(s)) errors.push(`cell ${c.i}: ${c.chunk.id} has no opening ${s}`);
    }
    if (!c.chunk.roles.includes(c.role)) errors.push(`cell ${c.i}: ${c.chunk.id} cannot be ${c.role}`);
  }
  const order = spec.nodes.filter((n) => !n.from).map((n) => L.nodeCell[n.id] as number);
  if (order.some((v, i) => i > 0 && v <= (order[i - 1] as number))) errors.push('main nodes out of order');
  const main = L.cells.filter((c) => c.main).length;
  const branches = branchSizes(L);
  if (main < 6 || main > 10) errors.push(`main path has ${main} cells, want 6..10`);
  for (const b of branches) if (b < 3 || b > 6) errors.push(`branch has ${b} cells, want 3..6`);
  const empty = L.cells.filter((c) => !c.chunk.slots.some((s) => s.kind !== 'spawn') && !c.nodeId).length;
  if (empty) errors.push(`${empty} cells give no reason to visit`);
  if (walk) errors.push(...checkWalk(L, gentle || spec.gentle ? GENTLE_RUNGS : undefined));
  return { rhythm: checkRhythm(L, spec), errors, cells: L.cells.length, main, branches, empty, attempts: L.attempts };
}

/** Không quá 3 ô nối liên tiếp cùng mảnh; trên đường chính không có đoạn dài hơn 6 ô thiếu chỗ nghỉ hoặc phần thưởng. */
function checkRhythm(L: ZoneLayout, spec: ZoneSpec): string[] {
  const out: string[] = [];
  const main = L.cells.filter((c) => c.main);
  let same = 0;
  let last = '';
  let dry = 0;
  let worst = 0;
  for (const c of main) {
    same = c.role === 'path' && c.chunk.id === last ? same + 1 : 1;
    last = c.role === 'path' ? c.chunk.id : '';
    if (same === 4) out.push(`more than 3 path cells in a row use ${c.chunk.id}`);
    const loot = c.chunk.slots.some((s) => s.kind === 'pickup' && spec.loot.some((l) => l.tag === s.tag));
    dry = loot || c.role === 'shop' || c.role === 'entry' || c.chunk.slots.some((s) => s.tag === 'rest') ? 0 : dry + 1;
    worst = Math.max(worst, dry);
  }
  if (worst > 6) out.push(`${worst} main cells in a row without a rest or a reward, want <= 6`);
  return out;
}

/** Số ô của từng nhánh rời khỏi đường chính. */
function branchSizes(L: ZoneLayout): number[] {
  const out: number[] = [];
  const seen = new Set<number>();
  const go = (i: number): number => {
    if (seen.has(i)) return 0;
    seen.add(i);
    const c = L.cells[i];
    if (!c || c.main) return 0;
    let n = 1;
    for (const s of c.links) n += go(L.grid[(c.cy + STEP[s][1]) * L.cols + c.cx + STEP[s][0]] as number);
    return n;
  };
  for (const c of L.cells) if (c.main) seen.add(c.i);
  for (const c of L.cells) if (!c.main) { const n = go(c.i); if (n) out.push(n); }
  return out;
}

function checkWalk(L: ZoneLayout, rungs?: number): string[] {
  const err: string[] = [];
  const geo = L.cells.map((c) => cellGeometry(c, rungs));
  const pits = geo.flatMap((g) => g.pits);
  const plats = geo.flatMap((g) => g.platforms);
  const base = geo.flatMap((g) => g.solids);
  const gates = geo.flatMap((g) => g.gates.map((k) => ({ ...k, open: false })));
  const solids = (): Rect[] => [...base, ...gates.map((g) => ({ ...g.rect, h: g.open ? g.openH : g.rect.h }))];
  const point = (i: number, s: { x: number; y: number }): [number, number] => [(L.cells[i]?.cx ?? 0) * CELL_W + s.x, (L.cells[i]?.cy ?? 0) * CELL_H + s.y];
  const entry = L.cells.find((c) => c.role === 'entry');
  const spawn = entry?.chunk.slots.find((s) => s.kind === 'spawn');
  if (!entry || !spawn) return ['no spawn'];
  // Mở dần kệ cuốn nào có tay quay với tới được
  let S = surfaces(solids(), plats, pits);
  let R = reachable(S, solids(), [surfAt(S, ...point(entry.i, spawn))]);
  for (let changed = true; changed;) {
    changed = false;
    for (const c of L.cells) for (const s of c.chunk.slots) {
      const g = s.tag?.startsWith('crank:') ? gates.find((k) => k.key === `${c.i}:${s.tag?.slice(6)}`) : undefined;
      if (g && !g.open && R.has(surfAt(S, ...point(c.i, s)))) { g.open = true; changed = true; }
    }
    if (changed) { S = surfaces(solids(), plats, pits); R = reachable(S, solids(), [surfAt(S, ...point(entry.i, spawn))]); }
  }
  // Chiều về: từ mọi mặt tới được phải quay lại được lối vào (không có hố bẫy)
  const all = solids();
  const back = new Map<number, number[]>();
  for (const i of R) for (const h of edges(S, all, i)) back.set(h.to, [...(back.get(h.to) ?? []), i]);
  const home = new Set([surfAt(S, ...point(entry.i, spawn))]);
  for (const i of home) for (const j of back.get(i) ?? []) home.add(j);
  const stuck = [...R].filter((i) => !home.has(i));
  if (stuck.length) err.push(`${stuck.length} surfaces have no way back, first at ${JSON.stringify(S[stuck[0] as number])}`);
  for (const c of L.cells) for (const s of c.chunk.slots) {
    if (s.kind !== 'door' && s.kind !== 'pickup' && s.tag !== 'rest' && !s.tag?.startsWith('crank:')) continue;
    if (!R.has(surfAt(S, ...point(c.i, s)))) err.push(`cell ${c.i} ${c.chunk.id}: ${s.kind} at ${s.x},${s.y} is out of reach`);
  }
  for (const c of L.cells) if (![...R].some((i) => { const f = S[i]; return f && f.y > c.cy * CELL_H && f.y <= (c.cy + 1) * CELL_H && f.x1 > c.cx * CELL_W && f.x0 < (c.cx + 1) * CELL_W; })) err.push(`cell ${c.i} is out of reach`);
  return err;
}
