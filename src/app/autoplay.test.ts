import { describe, expect, it } from 'vitest';
import { loadContent } from '../content/load';
import type { SimConfig, SimSnapshot } from '../contract/sim';
import { makeAutoplayer, narrow } from './autoplay';
import { createSim, makeStoryBot } from './deps';

const db = loadContent();
/** Bố cục có kệ cuốn đóng ngay sau ranh giới ô: bot gốc quay đi quay lại ở đó mãi. */
const run = (layoutSeed: number, think: (s: SimSnapshot) => number, limit: number): number | null => {
  const config: SimConfig = {
    mode: 'story', seed: 5, roomId: 'room.pro.zone_hamic', teams: [{ control: 'p1', members: ['an'] }], difficulty: 'easy',
    storyFlags: {}, zone: { layoutSeed },
  };
  const sim = createSim(config, db);
  while (!sim.result() && sim.tick < limit) { sim.step([think(sim.snapshot())]); sim.drainEvents(); }
  return sim.result() ? sim.tick : null;
};

describe('bot chơi thay trong khu rộng', () => {
  it('bố cục nào cũng tới được cửa', () => {
    const stuck: number[] = [];
    for (let seed = 1; seed <= 24; seed++) if (run(seed, makeAutoplayer('zone.door.nga_ba'), 20_000) === null) stuck.push(seed);
    expect(stuck).toEqual([]);
  }, 120_000);
  it('chỉ thu hẹp địa hình, giữ nguyên mọi thứ khác', () => {
    const s = createSim({ mode: 'story', seed: 5, roomId: 'room.pro.zone_hamic', teams: [{ control: 'p1', members: ['an'] }], zone: { layoutSeed: 3 } }, db).snapshot();
    const n = narrow(s, 'zone.door.nga_ba');
    expect(n.room.solids.length).toBeLessThanOrEqual(s.room.solids.length);
    expect({ ...n, room: null }).toEqual({ ...s, room: null });
    expect(typeof makeStoryBot()(n)).toBe('number');
  });
});
