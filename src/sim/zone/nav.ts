/** Phân tích mặt đứng: đi, nhảy, rơi được từ đâu tới đâu với người nhảy THẤP nhất. Dùng cho bot và tools/check-zones.ts. */
import type { Rect } from '../../contract/sim';

export const MAX_STEP = 42;
export const MAX_GAP = 54;
const BODY_H = 32;
const HALF = 8;

/** Một mặt đứng; x0..x1 là khoảng TÂM người đứng được. */
export interface Surf { x0: number; x1: number; y: number; oneWay: boolean }
export interface Hop { to: number; kind: 'jump' | 'drop' | 'through'; from: number; land: number }

const hits = (rs: readonly Rect[], x: number, y: number, w: number, h: number): boolean => rs.some((r) => x < r.x + r.w && r.x < x + w && y < r.y + r.h && r.y < y + h);

export function surfaces(solids: readonly Rect[], platforms: readonly Rect[], pits: readonly Rect[]): Surf[] {
  const spans: { a: number; b: number; la: boolean; lb: boolean; y: number; oneWay: boolean }[] = [];
  const add = (r: Rect, oneWay: boolean): void => {
    let parts = [{ a: r.x, b: r.x + r.w, la: false, lb: false }];
    for (const s of solids) {
      if (s === r || s.y >= r.y || s.y + s.h <= r.y - BODY_H + 2) continue;
      parts = parts.flatMap((p) => {
        if (s.x >= p.b || s.x + s.w <= p.a) return [p];
        const out = [];
        if (s.x > p.a) out.push({ a: p.a, b: s.x, la: p.la, lb: true });
        if (s.x + s.w < p.b) out.push({ a: s.x + s.w, b: p.b, la: true, lb: p.lb });
        return out;
      });
    }
    // Khối kề sát mép cũng là tường
    const wall = (x0: number, x1: number): boolean => solids.some((s) => s !== r && s.y < r.y && s.y + s.h > r.y - BODY_H + 2 && s.x < x1 && s.x + s.w > x0);
    for (const p of parts) spans.push({ a: p.a, b: p.b, la: p.la || wall(p.a - 1, p.a), lb: p.lb || wall(p.b, p.b + 1), y: r.y, oneWay });
  };
  for (const r of solids) if (!pits.some((p) => r.x === p.x && r.w === p.w && r.y > p.y)) add(r, false);
  for (const r of platforms) add(r, true);
  spans.sort((p, q) => p.y - q.y || p.a - q.a);
  const joined: typeof spans = [];
  for (const s of spans) {
    const l = joined[joined.length - 1];
    if (l && l.y === s.y && !l.lb && !s.la && s.a <= l.b + 0.5 && l.oneWay === s.oneWay) { if (s.b > l.b) { l.b = s.b; l.lb = s.lb; } } else joined.push({ ...s });
  }
  return joined.map((s) => ({ x0: s.a + (s.la ? 10 : 1), x1: s.b - (s.lb ? 10 : 1), y: s.y, oneWay: s.oneWay })).filter((s) => s.x1 >= s.x0);
}

const clampTo = (s: Surf, x: number): number => Math.max(s.x0, Math.min(s.x1, x));
/** Quãng đi hình chữ n: lên tại xa, ngang ở đỉnh, xuống tại xb. */
function clear(solids: readonly Rect[], xa: number, ya: number, xb: number, yb: number, lift: number): boolean {
  const top = Math.min(ya, yb) - lift;
  return !hits(solids, xa - HALF, top - BODY_H, HALF * 2, ya - top + BODY_H - 1)
    && !hits(solids, Math.min(xa, xb) - HALF, top - BODY_H, Math.abs(xa - xb) + HALF * 2, BODY_H)
    && !hits(solids, xb - HALF, top - BODY_H, HALF * 2, yb - top + BODY_H - 1);
}

/** Bước từ a sang b, hoặc null. `near`: ưu tiên chỗ gần x này. */
export function hop(a: Surf, b: Surf, solids: readonly Rect[], near: number): Omit<Hop, 'to'> | null {
  const up = a.y - b.y;
  if (up > MAX_STEP || up < -420) return null;
  const lo = Math.max(a.x0, b.x0);
  const hi = Math.min(a.x1, b.x1);
  if (lo <= hi && up !== 0) {
    if (up > 0 ? b.oneWay : a.oneWay) for (const x of [Math.max(lo, Math.min(hi, near)), (lo + hi) / 2, lo, hi]) if (clear(solids, x, a.y, x, b.y, up > 0 ? 4 : 0)) return { kind: up > 0 ? 'jump' : 'through', from: x, land: x };
  }
  for (const side of [1, -1] as const) {
    // Rời a ở mép phía `side`, đáp xuống phần của b nằm ngoài mép đó
    const from = side > 0 ? a.x1 : a.x0;
    const edge = clampTo(b, from + side * (up === 0 ? 2 : 11));
    if ((edge - from) * side <= 0) continue;
    const gap = (edge - from) * side;
    if (gap > (up > 20 ? 40 : MAX_GAP + 4)) continue;
    const land = clampTo(b, edge + side * 6);
    if (clear(solids, from, a.y, land, b.y, up < 0 && gap < 24 ? 0 : 4)) return { kind: up < 0 && gap < 24 ? 'drop' : 'jump', from, land };
  }
  return null;
}

export function edges(S: readonly Surf[], solids: readonly Rect[], i: number, near?: number): Hop[] {
  const a = S[i] as Surf;
  const out: Hop[] = [];
  for (let j = 0; j < S.length; j++) {
    const b = S[j] as Surf;
    if (j === i || b.x0 > a.x1 + 70 || b.x1 < a.x0 - 70 || a.y - b.y > MAX_STEP || b.y - a.y > 420) continue;
    const h = hop(a, b, solids, near ?? (a.x0 + a.x1) / 2);
    if (!h) continue;
    // Rơi mà có mặt khác hứng giữa chừng thì thật ra đáp xuống mặt đó
    const dir = h.land > h.from ? 1 : h.land < h.from ? -1 : 0;
    if (b.y > a.y && S.some((c, k) => k !== i && k !== j && c.y >= a.y && c.y < b.y && [h.land, h.from + dir * 11].some((x) => x > c.x0 - HALF && x < c.x1 + HALF))) continue;
    out.push({ to: j, ...h });
  }
  return out;
}

/** Mặt đứng đang ở dưới chân (x, y). */
export function surfAt(S: readonly Surf[], x: number, y: number, slack = 4): number {
  let best = -1;
  let bd = Infinity;
  S.forEach((s, i) => {
    const d = Math.abs(s.y - y) * 4 + Math.max(0, s.x0 - x, x - s.x1);
    if (Math.abs(s.y - y) <= slack && x >= s.x0 - 14 && x <= s.x1 + 14 && d < bd) { bd = d; best = i; }
  });
  return best;
}

/** Mọi mặt tới được từ các mặt `start`. */
export function reachable(S: readonly Surf[], solids: readonly Rect[], start: readonly number[]): Set<number> {
  const seen = new Set(start.filter((i) => i >= 0));
  const queue = [...seen];
  for (let q = 0; q < queue.length; q++) for (const h of edges(S, solids, queue[q] as number)) if (!seen.has(h.to)) { seen.add(h.to); queue.push(h.to); }
  return seen;
}

/** Bước đầu tiên trên đường ít bước nhất từ mặt i tới mặt j; null nếu không có đường. */
export function route(S: readonly Surf[], solids: readonly Rect[], i: number, j: number, x: number): Hop | null {
  const first = new Map<number, Hop>();
  const seen = new Set([i]);
  let layer = [i];
  while (layer.length) {
    const next: number[] = [];
    for (const k of layer) for (const h of edges(S, solids, k, k === i ? x : undefined)) {
      if (seen.has(h.to)) continue;
      seen.add(h.to);
      first.set(h.to, k === i ? h : (first.get(k) as Hop));
      if (h.to === j) return first.get(j) as Hop;
      next.push(h.to);
    }
    layer = next;
  }
  return null;
}
