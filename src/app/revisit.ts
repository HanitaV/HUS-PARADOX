import type { RoomSpec } from '../contract/content';
import { Btn, type PlayerInput, type Sim, type SimConfig, type SimSnapshot } from '../contract/sim';
import type { StoryFile, StoryNode } from '../contract/story';

/**
 * Quay lại một phòng vừa rời. Sim đã có kết quả thì không chạy tiếp được và SimConfig không nhận vị trí,
 * nên app dựng sim mới rồi tua lặng đúng chuỗi nút đã bấm (bỏ lần bấm Tương tác cuối). Sim tất định nên người chơi,
 * vật đang mang và những thứ đã dùng trở về đúng chỗ. Chuỗi tua nằm trong bản ghi nên phát lại vẫn khớp băm.
 */
export interface Visit {
  seed: number;
  members: string;
  inputs: PlayerInput[][];
  /** Tâm người chơi lúc rời phòng. */
  x: number;
}
/** Quá ngần này tick (5 phút) thì thôi tua, chỉ đi bộ tới chỗ cũ. */
const MAX_REWIND = 18_000;
const MAX_WALK = 1200;
const NEAR = 4;

export function playerX(s: SimSnapshot): number | null {
  const team = s.teams[0];
  const e = team && s.entities.find((x) => x.id === team.members[team.active]?.entityId);
  return e ? e.x + e.w / 2 : null;
}

const membersOf = (c: SimConfig): string => (c.teams[0]?.members ?? []).join(',');

/** Chỉ nhớ phòng kết thúc bằng một tương tác; thắng/thua thì lần sau vào lại từ cửa. */
export function visitOf(config: SimConfig, inputs: readonly PlayerInput[][], last: SimSnapshot, outcome: string): Visit | null {
  const x = playerX(last);
  if (x === null || outcome === 'win' || outcome === 'lose') return null;
  const kept = inputs.map((row) => [...row]);
  let i = kept.length - 1;
  while (i >= 0 && !((kept[i]?.[0] ?? 0) & Btn.Interact)) i--;
  for (; i >= 0 && (kept[i]?.[0] ?? 0) & Btn.Interact; i--) (kept[i] as PlayerInput[])[0] = (kept[i]?.[0] ?? 0) & ~Btn.Interact;
  return { seed: config.seed, members: membersOf(config), inputs: kept, x };
}

export interface Warm { sim: Sim; inputs: PlayerInput[][]; checkpoints: number[] }

/** Trả sim đã đứng ở chỗ cũ, hoặc null khi không về được (bên gọi mở phòng như lần đầu). */
export function warmStart(create: () => Sim, config: SimConfig, visit: Visit, hashEvery: number): Warm | null {
  const start = (): Warm => ({ sim: create(), inputs: [], checkpoints: [] });
  const step = (w: Warm, mask: PlayerInput[]) => {
    w.inputs.push(mask);
    w.sim.step(mask);
    if (w.sim.tick % hashEvery === 0) w.checkpoints.push(w.sim.hash());
  };
  const there = (w: Warm): boolean => {
    const x = playerX(w.sim.snapshot());
    return x !== null && Math.abs(x - visit.x) <= NEAR;
  };
  const settle = (w: Warm): Warm | null => {
    // Trôi thêm vài px theo đà thì nhích lại, rồi chờ đứng yên.
    for (let i = 0, still = 0; i < 90 && still < 12 && !w.sim.result(); i++) {
      const x = playerX(w.sim.snapshot()) ?? visit.x;
      const off = visit.x - x;
      const mask = i > 8 && Math.abs(off) > 2 && i % 6 === 0 ? (off > 0 ? Btn.Right : Btn.Left) : 0;
      step(w, [mask]);
      still = mask === 0 && playerX(w.sim.snapshot()) === x && Math.abs(off) <= NEAR ? still + 1 : 0;
    }
    w.sim.drainEvents();
    return w.sim.result() || !there(w) ? null : w;
  };
  if (visit.seed === config.seed && visit.members === membersOf(config) && visit.inputs.length <= MAX_REWIND) {
    const w = start();
    for (const row of visit.inputs) {
      if (w.sim.result()) break;
      step(w, row);
    }
    const ok = settle(w);
    if (ok) return ok;
  }
  const w = start();
  for (let i = 0; i < MAX_WALK && !w.sim.result() && !there(w); i++) {
    const x = playerX(w.sim.snapshot()) ?? 0;
    step(w, [x < visit.x ? Btn.Right : Btn.Left]);
  }
  return settle(w);
}

const IS_TEXT = new Set<StoryNode['type']>(['line', 'narrate', 'choice']);

function nextOf(n: StoryNode): string[] {
  switch (n.type) {
    case 'branch': return [...n.cases.map((c) => c.next), n.else];
    case 'interact': return Object.values(n.outcomes);
    case 'room': case 'resume': case 'ending': return [];
    case 'choice': return n.options.map((o) => o.next);
    default: return [n.next];
  }
}

/** Tra từ bản lưu xem vật nào trong phòng đã xem: đã đọc đoạn chữ đầu tiên mà vật đó mở ra. */
export class SeenIndex {
  private readonly nodes = new Map<string, StoryNode>();
  private readonly cache = new Map<string, string[]>();
  constructor(files: Readonly<Record<string, unknown>>) {
    for (const [path, f] of Object.entries(files)) {
      if (/^content\/story\/[a-z0-9]+\.json$/.test(path)) for (const n of (f as Partial<StoryFile>).nodes ?? []) this.nodes.set(n.id, n);
    }
  }
  private firstTexts(id: string): string[] {
    const known = this.cache.get(id);
    if (known) return known;
    const out: string[] = [];
    const queue = [id];
    const done = new Set(queue);
    for (let at = queue.shift(); at !== undefined; at = queue.shift()) {
      const n = this.nodes.get(at);
      if (!n) continue;
      if (IS_TEXT.has(n.type)) { out.push(at); continue; }
      for (const next of nextOf(n)) if (!done.has(next)) { done.add(next); queue.push(next); }
    }
    this.cache.set(id, out);
    return out;
  }
  /** used: ID tương tác đã dùng trong phiên này, cho các cửa chung một outcome. */
  of(room: RoomSpec | null, nodeId: string, seen: readonly string[], used: ReadonlySet<string>): Set<string> {
    const out = new Set<string>();
    const node = this.nodes.get(nodeId);
    if (node?.type !== 'room') return out;
    const list = room?.interacts ?? [];
    for (const i of list) {
      if (!i.outcome || i.requiresCarry) continue;
      if (!/^(look|cua)\./.test(i.outcome)) continue;
      const texts = (x: string | undefined): string[] => { const id = node.outcomes[x ?? '']; return id ? this.firstTexts(id) : []; };
      // Câu dùng chung (“xem rồi”, ba cửa một lời đáp) không nói được là vật nào: khi đó chỉ tin những gì đã bấm trong phiên.
      const own = texts(i.outcome).filter((id) => !list.some((x) => x !== i && texts(x.outcome).includes(id)));
      if (used.has(i.id) || own.some((id) => seen.includes(id))) out.add(i.id);
    }
    return out;
  }
}
