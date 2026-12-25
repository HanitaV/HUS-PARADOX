import { loadContent } from '../../src/content/load';
import { createSim } from '../../src/sim';
import { Btn, type EntityView, type Sim, type SimConfig, type SimEvent, type TeamControl } from '../../src/contract/sim';
import type { ContentDb, RoomFile, RoomSpec } from '../../src/contract/content';

export const db = loadContent();
export { Btn };

export function duel(a: string[], b: string[], o: { seed?: number; control?: [TeamControl, TeamControl]; roomId?: string } = {}, using: ContentDb = db): Sim {
  const c = o.control ?? ['p1', 'p2'];
  return createSim({ mode: 'duel', seed: o.seed ?? 1, roomId: o.roomId ?? 'arena.t1_san_thuong', teams: [{ control: c[0], members: a }, { control: c[1], members: b }] }, using);
}
export function story(roomId: string, members = ['an', 'quang'], o: Partial<SimConfig> & { upgrades?: string[] } = {}, using: ContentDb = db): Sim {
  return createSim({ mode: 'story', seed: o.seed ?? 1, roomId, teams: [{ control: 'p1', members, upgrades: o.upgrades }], storyFlags: o.storyFlags, tools: o.tools, difficulty: o.difficulty, mathHelp: o.mathHelp, calm: o.calm }, using);
}
/** db kèm phòng tự chế, để thử mục tiêu/địch bất kỳ. */
export function withRooms(rooms: RoomSpec[]): ContentDb { return { files: { ...db.files, 'content/rooms/_t.json': { rooms } satisfies RoomFile } }; }

/** db với trùm final ít máu: để thử CƠ CHẾ mà không phụ thuộc số máu đang cân chỉnh. */
export function quickBoss(file: string, bossId: string, hpFinal: number): ContentDb {
  const path = `content/combat/${file}.json`;
  const f = structuredClone(db.files[path]) as { enemies: Record<string, { params: Record<string, number> }> };
  f.enemies[bossId]!.params['hpFinal'] = hpFinal;
  return { files: { ...db.files, [path]: f } };
}

export const ent = (s: Sim, team: number): EntityView => {
  const snap = s.snapshot();
  const t = snap.teams[team]!;
  return snap.entities.find((e) => e.id === t.members[t.active]!.entityId)!;
};
export function run(s: Sim, n: number, a = 0, b = 0): SimEvent[] {
  for (let i = 0; i < n; i++) s.step([a, b]);
  return s.drainEvents();
}
/** Chạy tới khi có sự kiện thoả điều kiện; trả sự kiện đó. */
export function until(s: Sim, max: number, pred: (e: SimEvent) => boolean, input: (i: number) => [number, number] = () => [0, 0]): SimEvent | undefined {
  for (let i = 0; i < max; i++) {
    s.step(input(i));
    const e = s.drainEvents().find(pred);
    if (e) return e;
  }
  return undefined;
}
/** Đưa hai người chính lại sát nhau (khoảng cách tâm <= gap), rồi chờ đứng yên. */
export function close(s: Sim, gap = 26): void {
  for (let i = 0; i < 400; i++) {
    const a = ent(s, 0);
    const b = ent(s, 1);
    if (b.x + b.w / 2 - a.x - a.w / 2 <= gap) break;
    s.step([Btn.Right, 0]);
  }
  run(s, 14);
}
export const rooms = (path: string): RoomSpec[] => (db.files[path] as RoomFile).rooms;
export const moves = (db.files['content/combat/moves.json'] as { moves: Record<string, { startup: number; active: number; recovery: number }> }).moves;
export const rules = db.files['content/combat/rules.json'] as any;
