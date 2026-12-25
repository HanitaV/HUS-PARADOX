/**
 * Ghép khu tất định: ZoneSpec + thư viện mảnh + layoutSeed → lưới ô 480×270 và hình học thế giới.
 * Khung (thứ tự nút, nhánh) lấy nguyên từ dữ liệu; seed chỉ quyết hướng đi, số ô nối và mảnh nào đứng ở ô nào.
 */
import type { Rect } from '../../contract/sim';
import { CELL_H, CELL_W, type ChunkRole, type ChunkSpec, type Side, type ZoneNode, type ZoneSpec } from '../../contract/zone';
import { nextRand } from '../math';

export interface Cell {
  i: number;
  /** Toạ độ lưới, đã dời để nhỏ nhất là 0. */
  cx: number; cy: number;
  role: ChunkRole;
  /** Cạnh THẬT SỰ thông sang ô kề. */
  links: Side[];
  chunk: ChunkSpec;
  nodeId?: string;
  /** Tiến độ trên đường chính 0..1 (nhánh lấy theo chỗ rẽ). */
  depth: number;
  main: boolean;
  /** Ô có nhánh rẽ: cạnh dẫn vào nhánh và vai của nút đầu nhánh, để đặt biển chỉ. */
  hints: { side: Side; role: ChunkRole }[];
  /** Ô nối yên tĩnh (ZoneNode.calm): không sinh địch. */
  calm?: true;
}
export interface ZoneLayout {
  cols: number; rows: number;
  cells: Cell[];
  /** cy * cols + cx → chỉ số ô, -1 là trống. */
  grid: number[];
  /** ID nút → chỉ số ô. */
  nodeCell: Record<string, number>;
  /** Số lần phải ghép lại. */
  attempts: number;
}
export interface CellGeo { solids: Rect[]; platforms: Rect[]; pits: Rect[]; gates: { key: string; rect: Rect; openH: number }[] }

export const FLOOR_Y = 236;
/** Ống leo giữa ô. */
export const SHAFT_X = 192;
export const SHAFT_W = 96;
const WALL = 12;
/** Lối ngang cao 90 px tính từ sàn. */
const DOOR_TOP = FLOOR_Y - 90;
const RUNGS = 7;
/** Ống leo bậc dày: cách nhau 27 px, người nhảy thấp nhất chỉ cần bấm nhẹ. */
export const GENTLE_RUNGS = 10;
const MAX_TRIES = 400;

export const STEP: Readonly<Record<Side, readonly [number, number]>> = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
const OPP: Readonly<Record<Side, Side>> = { l: 'r', r: 'l', u: 'd', d: 'u' };
const SIDES: readonly Side[] = ['l', 'r', 'u', 'd'];

/** Trộn nhiều số thành một seed 32 bit. */
export function mixSeed(...v: number[]): number {
  let h = 0x811c9dc5 | 0;
  for (const x of v) { h = Math.imul(h ^ (x | 0), 0x01000193); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); h ^= h >>> 15; }
  return h | 0;
}
export type Rnd = () => number;
export function rng(seed: number): Rnd {
  const o = { rng: seed | 0, aiRng: 0 };
  return () => nextRand(o, 'rng');
}
export const span = (r: Rnd, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
export function weighted<T extends { weight?: number }>(r: Rnd, list: readonly T[], w: (t: T) => number = (t) => t.weight ?? 1): T | undefined {
  let sum = 0;
  for (const t of list) sum += w(t);
  if (!(sum > 0)) return undefined;
  let x = r() * sum;
  for (const t of list) { x -= w(t); if (x < 0) return t; }
  return list[list.length - 1];
}

interface Raw { calm?: true; x: number; y: number; role: ChunkRole; node?: ZoneNode; links: Side[]; depth: number; main: boolean; hints: Cell['hints']; tail: Side }

/** Đi một lượt trên lưới. null = bí đường, thử lại. `comb`: lối dự phòng thẳng, đường chính ngang, nhánh dựng đứng. */
function walk(spec: ZoneSpec, r: Rnd, comb: boolean): Raw[] | null {
  const cells: Raw[] = [];
  const at = new Map<string, Raw>();
  const byNode = new Map<string, Raw>();
  const place = (from: Raw | null, side: Side, o: Omit<Raw, 'x' | 'y' | 'links' | 'hints' | 'tail'>): Raw => {
    const x = from ? from.x + STEP[side][0] : 0;
    const y = from ? from.y + STEP[side][1] : 0;
    const c: Raw = { ...o, x, y, links: from ? [OPP[side]] : [], hints: [], tail: side };
    from?.links.push(side);
    cells.push(c);
    at.set(`${x},${y}`, c);
    if (o.node) byNode.set(o.node.id, c);
    return c;
  };
  const tilt: Side | null = spec.bias === 'up' ? 'u' : spec.bias === 'down' ? 'd' : null;
  const pickSide = (from: Raw, main: boolean): Side | null => {
    const opts: { side: Side; weight: number }[] = [];
    for (const side of SIDES) {
      if (at.has(`${from.x + STEP[side][0]},${from.y + STEP[side][1]}`)) continue;
      const y = from.y + STEP[side][1];
      if (main && (side === 'l' || (side !== 'r' && Math.abs(y) > (side === tilt ? 5 : Math.max(2, Math.abs(from.y)))))) continue;
      const lean = side === 'r' || !spec.bias ? 1 : spec.bias === 'flat' ? 0.3 : side === tilt ? 3 : 0.3;
      const weight = main ? lean * (side === 'r' ? 5 : from.tail === side ? 1 : 2.2) : from.tail === side ? 2 : 1.5;
      opts.push({ side, weight });
    }
    if (comb) {
      if (main) return 'r';
      const s = opts.find((o) => o.side === from.tail && !from.main) ?? (from.main ? opts.find((o) => o.side === 'u' || o.side === 'd') : undefined);
      return s?.side ?? null;
    }
    return weighted(r, opts)?.side ?? null;
  };
  const run = (start: Raw | null, node: ZoneNode, main: boolean): boolean => {
    let cur = start;
    const n = node.gap ? span(r, node.gap[0], node.gap[1]) : 0;
    for (let k = 0; k <= n; k++) {
      const last = k === n;
      const side = cur ? pickSide(cur, main) : 'r';
      if (!side) return false;
      if (cur && !main && k === 0) cur.hints.push({ side, role: node.role });
      cur = place(cur, side, { ...(node.calm && !last ? { calm: true as const } : {}), role: last ? node.role : 'path', node: last ? node : undefined, main, depth: start?.depth ?? 0 });
    }
    return true;
  };
  let prev: Raw | null = null;
  for (const node of spec.nodes) {
    if (node.from) continue;
    if (!run(prev, node, true)) return null;
    prev = byNode.get(node.id) as Raw;
  }
  const len = Math.max(1, cells.length - 1);
  cells.forEach((c, i) => { c.depth = i / len; });
  for (const node of spec.nodes) {
    if (!node.from) continue;
    const from = byNode.get(node.from);
    if (!from) throw new Error(`zone ${spec.id}: node ${node.id} has unknown or later parent ${node.from}`);
    if (!run(from, node, false)) return null;
  }
  return cells;
}

const fits = (c: ChunkSpec, theme: string, role: ChunkRole, need: readonly Side[]): boolean => c.theme === theme && c.roles.includes(role) && need.every((s) => c.open.includes(s));

export const ours = (spec: ZoneSpec, id: string): boolean => !spec.chunkPrefix?.length || spec.chunkPrefix.some((p) => id.startsWith(p) || id.startsWith(`chunk.${spec.theme}.${p}`));

/** Chọn mảnh cho mọi ô. Mỗi ô có dòng số riêng theo (seed, ô) nên cờ truyện đổi giữa vòng chỉ đổi đúng ô có mảnh gắn cờ. */
function dress(spec: ZoneSpec, lib: readonly ChunkSpec[], raw: Raw[], seed: number, flags: Readonly<Record<string, unknown>>): ChunkSpec[] | null {
  const out: ChunkSpec[] = [];
  const used: Record<string, number> = {};
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i] as Raw;
    const r = rng(mixSeed(seed, 0x6d1, i));
    const want = c.node?.chunkId;
    const all = lib.filter((k) => fits(k, spec.theme, c.role, c.links) && (want ? k.id === want : ours(spec, k.id)));
    const base = weighted(r, all.filter((k) => !k.needFlag || want), (k) => (k.weight ?? 1) / (1 + 3 * (used[k.id] ?? 0)));
    if (!base) return null;
    used[base.id] = (used[base.id] ?? 0) + 1;
    const late = all.filter((k) => k.needFlag && flags[k.needFlag]);
    out.push(late.length && r() < 0.5 ? (weighted(r, late) as ChunkSpec) : base);
  }
  return out;
}

export function assemble(spec: ZoneSpec, chunks: Readonly<Record<string, ChunkSpec>>, layoutSeed: number, flags: Readonly<Record<string, unknown>> = {}): ZoneLayout {
  const lib = Object.values(chunks).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (let t = 0; t <= MAX_TRIES + 20; t++) {
    const seed = mixSeed(layoutSeed, t);
    const raw = walk(spec, rng(seed), t > MAX_TRIES);
    const skin = raw && dress(spec, lib, raw, seed, flags);
    if (!raw || !skin) continue;
    const minX = Math.min(...raw.map((c) => c.x));
    const minY = Math.min(...raw.map((c) => c.y));
    const cols = Math.max(...raw.map((c) => c.x)) - minX + 1;
    const rows = Math.max(...raw.map((c) => c.y)) - minY + 1;
    const grid = Array.from({ length: cols * rows }, () => -1);
    const nodeCell: Record<string, number> = {};
    const cells = raw.map((c, i): Cell => {
      const cx = c.x - minX;
      const cy = c.y - minY;
      grid[cy * cols + cx] = i;
      if (c.node) nodeCell[c.node.id] = i;
      return { i, cx, cy, role: c.role, links: SIDES.filter((s) => c.links.includes(s)), chunk: skin[i] as ChunkSpec, ...(c.node ? { nodeId: c.node.id } : {}), depth: c.depth, main: c.main, hints: c.hints, ...(c.calm ? { calm: c.calm } : {}) };
    });
    return { cols, rows, cells, grid, nodeCell, attempts: t };
  }
  throw new Error(`zone ${spec.id}: no layout for seed ${layoutSeed}; the chunk library cannot cover this graph`);
}

/** Bớt khoảng [a, b) khỏi một khối theo chiều ngang. */
function cut(r: Rect, a: number, b: number): Rect[] {
  if (r.x >= b || r.x + r.w <= a) return [r];
  const out: Rect[] = [];
  if (r.x < a) out.push({ ...r, w: a - r.x });
  if (r.x + r.w > b) out.push({ ...r, x: b, w: r.x + r.w - b });
  return out;
}

/** Hình học một ô trong toạ độ thế giới: nội thất của mảnh + tường, trần, ống leo và đáy hố do máy thêm. */
export function cellGeometry(c: Cell, rungs = RUNGS): CellGeo {
  const has = (s: Side): boolean => c.links.includes(s);
  const x1 = SHAFT_X + SHAFT_W;
  const isFloor = (r: Rect): boolean => r.y + r.h >= CELL_H;
  let solids = c.chunk.solids.map((r) => ({ ...r }));
  const platforms = c.chunk.platforms.map((r) => ({ ...r }));
  if (has('d')) {
    solids = solids.flatMap((r) => (isFloor(r) ? cut(r, SHAFT_X, x1) : [r]));
    platforms.push({ x: SHAFT_X, y: FLOOR_Y, w: SHAFT_W, h: 6 });
  }
  // Chỗ không có sàn là hố, có đáy kín
  const pits: Rect[] = [];
  let x = 0;
  const floors = solids.filter(isFloor).sort((a, b) => a.x - b.x);
  for (const f of [...floors, { x: CELL_W, y: 0, w: 0, h: 0 }]) {
    if (f.x > x && !(has('d') && x >= SHAFT_X && f.x <= x1)) pits.push({ x, y: CELL_H - 14, w: f.x - x, h: 14 });
    x = Math.max(x, f.x + f.w);
  }
  for (const p of pits) solids.push({ x: p.x, y: CELL_H - 6, w: p.w, h: 6 });
  solids.push(...(has('u') ? cut({ x: 0, y: 0, w: CELL_W, h: WALL }, SHAFT_X, x1) : [{ x: 0, y: 0, w: CELL_W, h: WALL }]));
  for (const [s, wx] of [['l', 0], ['r', CELL_W - WALL]] as const) solids.push({ x: wx, y: 0, w: WALL, h: has(s) ? DOOR_TOP : FLOOR_Y });
  if (has('u')) for (let k = 1; k < rungs; k++) platforms.push({ x: SHAFT_X + (k % 2 ? 0 : 34), y: FLOOR_Y - Math.round((k * CELL_H) / rungs), w: 62, h: 6 });
  const ox = c.cx * CELL_W;
  const oy = c.cy * CELL_H;
  const move = (r: Rect): Rect => ({ x: r.x + ox, y: r.y + oy, w: r.w, h: r.h });
  return {
    solids: solids.map(move), platforms: platforms.map(move), pits: pits.map(move),
    gates: (c.chunk.gates ?? []).map((g, i) => ({ key: `${c.i}:${i}`, rect: move(g.rect), openH: g.openH })),
  };
}
/** Ô lưới trống là đá đặc, nên viền ngoài luôn kín. */
export const voidRect = (cx: number, cy: number): Rect => ({ x: cx * CELL_W, y: cy * CELL_H, w: CELL_W, h: CELL_H });
