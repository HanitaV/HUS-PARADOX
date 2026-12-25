import { makeStoryBot, type BotOptions } from '../../src/sim';
import type { RoomSpec } from '../../src/contract/content';
import type { EntityView, Sim, SimConfig, SimEvent, SimResult } from '../../src/contract/sim';
import { db, rooms, story, withRooms } from './util';

export const mk = (o: Partial<RoomSpec>): RoomSpec => ({ id: 'room.x', titleKey: 'room.test.defeat.title', template: 'corridor', theme: 't1', objective: { type: 'defeat' }, ...o });
export const custom = (o: Partial<RoomSpec>, members = ['an', 'son'], c: Partial<SimConfig> & { upgrades?: string[] } = {}): Sim => story('room.x', members, c, withRooms([mk(o)]));
export function botPlay(s: Sim, seconds: number, o: BotOptions = {}, ev: SimEvent[] = []): SimResult | null {
  const bot = makeStoryBot(o);
  for (let i = 0; i < seconds * 60 && !s.result(); i++) { s.step([bot(s.snapshot())]); ev.push(...s.drainEvents()); }
  return s.result();
}
export const find = (s: Sim, defId: string): EntityView[] => s.snapshot().entities.filter((e) => e.defId === defId);
export const wave = (defId: string, count = 1, side = 'right'): NonNullable<RoomSpec['waves']>[number] => ({ at: 'start', enemies: [{ defId, count, side }] }) as NonNullable<RoomSpec['waves']>[number];
/** Phòng thật của biên kịch, không trùm. */
export const writerRooms = Object.keys(db.files).filter((p) => p.startsWith('content/rooms/')).flatMap((p) => rooms(p)).filter((r) => !r.id.startsWith('arena.') && !r.testOnly && !r.boss);
export const FOLDED = { storyFlags: { 'pro.folded': true } } as const;
