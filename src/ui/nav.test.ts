import { describe, expect, it } from 'vitest';
import { db } from '../../tests/sim/util';
import type { SimConfig } from '../contract/sim';
import { createSim } from '../sim';
import { goalNode } from '../sim/zone/runtime';
import type { ZoneNode } from '../contract/zone';
import { knownCells, neighbor, pointerOf, routeOf } from './nav';

const config = (layoutSeed: number, storyFlags: Record<string, boolean> = {}): SimConfig => ({
  mode: 'story', seed: 7, roomId: 'room.pro.zone_t1', difficulty: 'easy', teams: [{ control: 'p1', members: ['an'] }], storyFlags, zone: { layoutSeed },
});

describe('chỉ đường trong khu rộng', () => {
  it('cửa kế tiếp đi đúng thứ tự truyện, không bao giờ là việc tùy chọn', () => {
    const order = ['t1_di', 'chieu_nghi', 'cho_loa', 'giu_vom', 'tieng_cuoi', 'nep_gap', 'exit'];
    const flags: Record<string, boolean> = {};
    for (const id of order) {
      const z = createSim(config(3, flags), db).snapshot().zone!;
      expect(z.cells.find((c) => c.i === z.goal)?.nodeId).toBe(id);
      flags[`pro.khu.${id}`] = true;
    }
  });

  it('mọi seed: có đường tới cửa, từng bước là một lối thông, mũi tên nằm trong màn', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const s = createSim(config(seed), db).snapshot();
      const z = s.zone!;
      for (const goal of z.cells.filter((c) => c.door)) {
        const route = routeOf(z, z.at, goal.i);
        expect(route.at(-1)).toBe(goal.i);
        for (let k = 0; k + 1 < route.length; k++) {
          const a = z.cells.find((c) => c.i === route[k])!;
          expect(a.open.some((side) => neighbor(z, a, side)?.i === route[k + 1])).toBe(true);
        }
        const p = pointerOf(s, route)!;
        expect(p.x >= 0 && p.x <= 480 && p.y >= 0 && p.y <= 270).toBe(true);
      }
    }
  });

  it('ô chưa thấy chỉ lộ khi kề ô đã thấy', () => {
    const z = createSim(config(1), db).snapshot().zone!;
    const at = z.cells.find((c) => c.i === z.at)!;
    expect(knownCells(z).filter((c) => !c.seen).map((c) => c.i).sort()).toEqual(at.open.map((side) => neighbor(z, at, side)!.i).sort());
    expect(knownCells(z).length).toBeLessThan(z.cells.length);
  });

  it('cửa chính đang khóa: tới xem lý do trước, rồi tới cửa mở khóa nó; cờ vòng tròn không làm treo', () => {
    const nodes: ZoneNode[] = [
      { id: 'entry', role: 'entry' },
      { id: 'exit', role: 'exit', outcome: 'exit.x', needFlag: 'f', lockedKey: 'k' },
      { id: 'shop', role: 'shop', outcome: 'door.shop', opens: 'f', optional: true },
    ];
    expect(goalNode(nodes, {}, () => false)?.id).toBe('exit');
    expect(goalNode(nodes, {}, () => true)?.id).toBe('shop');
    expect(goalNode(nodes, { f: true }, () => true)?.id).toBe('exit');
    const loop: ZoneNode[] = [
      { id: 'a', role: 'landmark', outcome: 'door.a', needFlag: 'b', hideFlag: 'a' },
      { id: 'b', role: 'landmark', outcome: 'door.b', needFlag: 'a', hideFlag: 'b' },
    ];
    expect(goalNode(loop, {}, () => true)?.id).toBe('a');
  });
});
