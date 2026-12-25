import { describe, expect, it } from 'vitest';
import type { RoomFile, RoomSpec } from '../contract/content';
import { Btn, type PlayerInput, type SimConfig } from '../contract/sim';
import type { StoryFile } from '../contract/story';
import { filesUnder, loadContent } from '../content/load';
import { createSim, makeStoryBot } from '../sim/index';
import { SeenIndex, playerX, visitOf, warmStart } from './revisit';

const db = loadContent();
const rooms = filesUnder(db, 'content/rooms/').flatMap(([, f]) => (f as RoomFile).rooms);
const nodes = filesUnder(db, 'content/story/').flatMap(([, f]) => (f as Partial<StoryFile>).nodes ?? []);
const config = (roomId: string, seed = 5): SimConfig => ({ mode: 'story', seed, roomId, teams: [{ control: 'p1', members: ['an'] }], storyFlags: {} });

/** Bot đi tới điểm cho trước rồi dùng nó. */
function visit(roomId: string, ix: string, seed = 5) {
  const c = config(roomId, seed);
  const sim = createSim(c, db);
  const bot = makeStoryBot({ prefer: ix });
  const inputs: PlayerInput[][] = [];
  for (let i = 0; i < 60 * 90 && !sim.result(); i++) {
    const row = [bot(sim.snapshot())];
    inputs.push(row);
    sim.step(row);
  }
  const outcome = sim.result()?.outcome ?? '';
  return { c, outcome, last: sim.snapshot(), v: visitOf(c, inputs, sim.snapshot(), outcome) };
}

describe('quay lại phòng khám phá', () => {
  const looks = rooms.filter((r: RoomSpec) => !r.testOnly).flatMap((r) => (r.interacts ?? []).filter((i) => /^(look|cua)\./.test(i.outcome ?? '')).map((i) => [r.id, i.id] as const));
  it('mọi vật xem được ở mọi phòng: đứng lại đúng chỗ, phòng chưa kết thúc, xem tiếp được', () => {
    const bad: string[] = [];
    for (const [roomId, ix] of looks) {
      const { c, v, last } = visit(roomId, ix);
      const w = v && warmStart(() => createSim(c, db), c, v, 60);
      const x = w ? playerX(w.sim.snapshot()) : null;
      const want = playerX(last) as number;
      if (!w || x === null || Math.abs(x - want) > 6 || w.sim.result()) { bad.push(`${roomId} ${ix}: ${x} != ${want}`); continue; }
      if (!w.sim.snapshot().interacts.some((i) => i.id === ix)) bad.push(`${roomId} ${ix}: gone`);
      for (let i = 0; i < 200 && !w.sim.result(); i++) w.sim.step([i % 100 < 95 && i > 4 ? Btn.Interact : 0]);
      // Phòng còn tia quét bay thì có thể bị cắt ngang lúc giữ.
      if (!w.sim.result() && !rooms.find((r) => r.id === roomId)?.waves) bad.push(`${roomId} ${ix}: cannot be used again`);
    }
    expect(looks.length).toBeGreaterThan(60);
    expect(bad).toEqual([]);
  });
  it('chuỗi tua nằm trong bản ghi: phát lại từ đầu cho cùng băm', () => {
    const { c, v } = visit('room.pro.hamic', 'ix.pro.xem_mic');
    const w = warmStart(() => createSim(c, db), c, v!, 60)!;
    const again = createSim(c, db);
    const hashes: number[] = [];
    for (const row of w.inputs) { again.step(row); if (again.tick % 60 === 0) hashes.push(again.hash()); }
    expect(again.hash()).toBe(w.sim.hash());
    expect(hashes).toEqual(w.checkpoints);
  });
  it('hạt giống khác (sau khi chết) thì đi bộ lặng tới chỗ cũ', () => {
    const { v } = visit('room.pro.hamic', 'ix.pro.xem_sach');
    const c = config('room.pro.hamic', 99);
    const w = warmStart(() => createSim(c, db), c, v!, 60)!;
    expect(Math.abs((playerX(w.sim.snapshot()) as number) - v!.x)).toBeLessThanOrEqual(6);
  });
  it('thắng hoặc thua thì không nhớ chỗ', () => {
    const { c, last } = visit('room.pro.hamic', 'ix.pro.xem_mic');
    expect(visitOf(c, [[0]], last, 'win')).toBeNull();
    expect(visitOf(c, [[0]], last, 'lose')).toBeNull();
  });
});

describe('đánh dấu đã xem', () => {
  const index = new SeenIndex(db.files);
  const room = rooms.find((r) => r.id === 'room.pro.hamic') as RoomSpec;
  const node = nodes.find((n) => n.type === 'room' && n.roomId === 'room.pro.hamic')!;
  it('suy từ các dòng đã đọc trong bản lưu', () => {
    expect([...index.of(room, node.id, [], new Set())]).toEqual([]);
    expect([...index.of(room, node.id, ['pro.ham.11', 'pro.ham.90'], new Set())]).toEqual(['ix.pro.xem_mic']);
  });
  it('mọi vật look.* đều tìm được dòng chữ để đánh dấu', () => {
    const texts = nodes.filter((n) => ['line', 'narrate', 'choice'].includes(n.type)).map((n) => n.id);
    const bad: string[] = [];
    for (const n of nodes) {
      if (n.type !== 'room') continue;
      const r = rooms.find((x) => x.id === n.roomId) ?? null;
      const all = index.of(r, n.id, texts, new Set((r?.interacts ?? []).map((i) => i.id)));
      for (const i of r?.interacts ?? []) if (/^look\./.test(i.outcome ?? '') && !all.has(i.id)) bad.push(`${n.id} ${i.id}`);
    }
    expect(bad).toEqual([]);
  });
});
