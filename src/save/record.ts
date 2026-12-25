import type { SaveSlotInfo, StoryState } from '../contract/story';
import { migrateSave } from './migrate';

/** What a store keeps per slot: a small header for the slot list plus the state itself. */
export interface SaveRecord extends SaveSlotInfo {
  state: unknown;
  /** New for every write, so a store can tell that someone else wrote in between. Absent in older records. */
  stamp?: string;
}

/** Validates first, so a broken state can never overwrite a good slot. */
export function toRecord(slot: string, raw: unknown): SaveRecord {
  const state: StoryState = migrateSave(raw);
  const updatedAt = Date.now();
  return {
    slot, saveVersion: state.saveVersion, routeId: state.routeId, d1: state.d1, nodeId: state.nodeId,
    playTicks: state.playTicks, updatedAt, state, stamp: `${updatedAt}.${Math.random().toString(36).slice(2)}`,
  };
}

export const stampOf = (rec: SaveRecord | undefined): string | null => (rec ? rec.stamp ?? `old.${rec.updatedAt}` : null);

export function infoOf({ state: _state, stamp: _stamp, ...info }: SaveRecord): SaveSlotInfo {
  return info;
}
