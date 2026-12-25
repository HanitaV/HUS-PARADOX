import { createSim, makeStoryBot } from '../../src/sim';
import type { SimConfig, SimEvent, SimResult } from '../../src/contract/sim';
import type { ContentDb } from '../../src/contract/content';
import type { ZoneEntry, ZoneFile } from '../../src/contract/zone';
import { db } from './util';

export const ROOM = 'room.a.zone_luu_tru';
export const spec = (db.files['content/zones/a.json'] as ZoneFile).zones[0]!;
export interface Leg { target: string; result: SimResult | null; ticks: number }
export interface Trip { legs: Leg[]; entry: ZoneEntry; events: SimEvent[]; flags: Record<string, boolean>; tools: string[]; upgrades: string[]; ticks: number }

/** Đi hết đường chính như app sẽ làm: mỗi cửa là một sim mới, mang theo ZoneEntry, cờ, dụng cụ và nâng cấp. Thua thì dừng. */
export function travel(seed: number, members: string[], o: { limit?: number; targets?: string[]; using?: ContentDb; config?: Partial<SimConfig>; pacifist?: boolean } = {}): Trip {
  const main = spec.nodes.filter((n) => !n.from && n.outcome).map((n) => n.id);
  const t: Trip = { legs: [], entry: { layoutSeed: seed }, events: [], flags: {}, tools: [], upgrades: [], ticks: 0 };
  for (const [k, target] of (o.targets ?? main).entries()) {
    const sim = createSim({ mode: 'story', seed: seed * 31 + k, roomId: ROOM, teams: [{ control: 'p1', members, upgrades: t.upgrades }], storyFlags: t.flags, zone: t.entry, tools: t.tools, ...o.config }, o.using ?? db);
    const bot = makeStoryBot({ prefer: target, pacifist: o.pacifist });
    while (!sim.result() && sim.tick < (o.limit ?? 60 * 180)) {
      sim.step([bot(sim.snapshot())]);
      for (const e of sim.drainEvents()) { t.events.push(e); if (e.type === 'pickup' && e.itemId.startsWith('up.')) t.upgrades.push(e.itemId); }
    }
    const result = sim.result();
    t.legs.push({ target, result, ticks: sim.tick });
    t.ticks += sim.tick;
    if (!result || result.outcome === 'lose') break;
    t.entry = result.zone!;
    t.tools = result.tools ?? [];
    t.flags[`a.khu.${target}`] = true;
  }
  return t;
}
export const arrived = (t: Trip): boolean => t.legs.at(-1)?.result?.outcome === 'exit.trum';
