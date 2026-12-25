/** Thứ tự đọc và tập nút người chơi có thể đã thấy, tính từ đồ thị truyện. Dùng cho export-keys. */
import { BRANCH_OF, SCOPES_OF_ROUTE, type ContentDb, type RouteId, type Scope } from '../../src/contract/content';
import type { Cond, StoryNode } from '../../src/contract/story';
import { isObject } from './read-content';

export interface GraphNode { node: StoryNode; scope: Scope; file: string }
export interface Graph { nodes: Map<string, GraphNode>; starts: Map<Scope, string>; missingScopes: Scope[] }

export function loadGraph(db: ContentDb, scopes: readonly Scope[]): Graph {
  const g: Graph = { nodes: new Map(), starts: new Map(), missingScopes: [] };
  for (const scope of scopes) {
    const file = `content/story/${scope}.json`;
    const data = db.files[file];
    if (!isObject(data) || !Array.isArray(data.nodes)) { g.missingScopes.push(scope); continue; }
    g.starts.set(scope, typeof data.start === 'string' ? data.start : `${scope}.start`);
    for (const n of data.nodes) if (isObject(n) && typeof n.id === 'string') g.nodes.set(n.id, { node: n as unknown as StoryNode, scope, file });
  }
  return g;
}

/** Điều kiện chắc chắn sai trên tuyến này (chỉ xét $d1/$d2/$route; phần còn lại coi như chưa biết). */
export function neverTrue(cond: Cond | undefined, route: RouteId): boolean {
  if (!cond) return false;
  if ('eq' in cond) {
    const [name, value] = cond.eq;
    if (name === '$d1') return value !== null && value !== BRANCH_OF[route];
    if (name === '$d2' || name === '$route') return value !== null && value !== route;
  }
  if ('all' in cond) return cond.all.some((c) => neverTrue(c, route));
  if ('any' in cond) return cond.any.length > 0 && cond.any.every((c) => neverTrue(c, route));
  return false;
}

interface Edge { to: string; lose: boolean }
function edgesOf(n: StoryNode, route: RouteId | null): Edge[] {
  const go = (to: string): Edge => ({ to, lose: false });
  const ok = (c: Cond | undefined): boolean => !route || !neverTrue(c, route);
  switch (n.type) {
    case 'choice': return (n.options ?? []).filter((o) => ok(o.cond)).map((o) => go(o.next));
    case 'branch': return [...(n.cases ?? []).filter((c) => ok(c.cond)).map((c) => go(c.next)), go(n.else)];
    case 'room': return [...Object.values(n.outcomes ?? {}).map(go), ...(n.onLose ? [{ to: n.onLose, lose: true }] : [])];
    case 'interact': return Object.values(n.outcomes ?? {}).map(go);
    case 'resume': case 'ending': return [];
    default: return [go(n.next)];
  }
}

const isForeignLock = (n: StoryNode, route: RouteId | null): boolean =>
  route !== null && n.type === 'lock' && n.value !== (n.decision === 'D1' ? BRANCH_OF[route] : route);

/** Nút chỉ dẫn tới lựa chọn của tuyến khác: mọi lối đi (trừ cảnh thua) đều kết ở lock lệch tuyến. */
function deadEnds(g: Graph, route: RouteId | null): Set<string> {
  const dead = new Set<string>();
  for (const [id, { node }] of g.nodes) if (isForeignLock(node, route)) dead.add(id);
  for (let changed = dead.size > 0; changed; ) {
    changed = false;
    for (const [id, { node }] of g.nodes) {
      if (dead.has(id)) continue;
      const next = edgesOf(node, route).filter((e) => !e.lose);
      if (next.length > 0 && next.every((e) => dead.has(e.to))) { dead.add(id); changed = true; }
    }
  }
  return dead;
}

/** Hậu thứ tự đảo: nút hợp lưu đứng sau cả hai nhánh dẫn tới nó. Không đệ quy để chịu được đồ thị dài. */
function readingOrder(start: string, next: (id: string) => string[]): string[] {
  const seen = new Set([start]);
  const post: string[] = [];
  const stack: { id: string; kids: string[] }[] = [{ id: start, kids: next(start) }];
  while (stack.length > 0) {
    const top = stack[stack.length - 1] as { id: string; kids: string[] };
    const kid = top.kids.pop(); // lấy từ cuối: sau khi đảo, nhánh khai trước đứng trước
    if (kid === undefined) { post.push(top.id); stack.pop(); }
    else if (!seen.has(kid)) { seen.add(kid); stack.push({ id: kid, kids: next(kid) }); }
  }
  return post.reverse();
}

/** Nút theo thứ tự đọc trên một tuyến. upto: chỉ những nút có thể đã đi qua khi lần đầu tới nút đó (gồm chính nó). */
export function routeOrder(g: Graph, route: RouteId, upto?: string): string[] {
  const start = g.starts.get('pro');
  if (!start || !g.nodes.has(start)) throw new Error('content/story/pro.json is missing or its start node does not exist');
  const dead = deadEnds(g, route);
  const next = (id: string): string[] => {
    const e = g.nodes.get(id);
    if (!e || id === upto) return [];
    return edgesOf(e.node, route).map((x) => x.to).filter((to) => g.nodes.has(to) && !dead.has(to));
  };
  const order = readingOrder(start, next);
  if (upto === undefined) return order;
  if (!order.includes(upto)) throw new Error(`node ${upto} is not reachable on route ${route}`);

  const prev = new Map<string, string[]>();
  for (const id of order) for (const to of next(id)) prev.set(to, [...(prev.get(to) ?? []), id]);
  const back = (from: string): Set<string> => {
    const seen = new Set([from]);
    const queue = [from];
    for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
      for (const p of prev.get(id) ?? []) if (!seen.has(p)) { seen.add(p); queue.push(p); }
    }
    return seen;
  };
  const allowed = back(upto);
  // Cảnh thua kết bằng resume: quay về một checkpoint phía trên rồi đi tiếp, nên cũng có thể đã được đọc.
  for (let grew = true; grew; ) {
    grew = false;
    for (const id of order) {
      if (allowed.has(id) || g.nodes.get(id)?.node.type !== 'resume') continue;
      const before = back(id);
      if ([...before].some((b) => allowed.has(b) && g.nodes.get(b)?.node.type === 'checkpoint')) {
        for (const b of before) allowed.add(b);
        grew = true;
      }
    }
  }
  return order.filter((id) => allowed.has(id));
}

/** Mọi nút của một scope: theo thứ tự đọc, nút không tới được xếp cuối theo thứ tự khai. */
export function scopeOrder(g: Graph, scope: Scope): { id: string; reachable: boolean }[] {
  const own = [...g.nodes].filter(([, e]) => e.scope === scope).map(([id]) => id);
  const start = g.starts.get(scope);
  const order = start && g.nodes.has(start)
    ? readingOrder(start, (id) => edgesOf((g.nodes.get(id) as GraphNode).node, null).map((e) => e.to).filter((to) => g.nodes.get(to)?.scope === scope))
    : [];
  const seen = new Set(order);
  return [...order.map((id) => ({ id, reachable: true })), ...own.filter((id) => !seen.has(id)).map((id) => ({ id, reachable: false }))];
}
export const scopesOf = (route: RouteId): readonly Scope[] => SCOPES_OF_ROUTE[route];
