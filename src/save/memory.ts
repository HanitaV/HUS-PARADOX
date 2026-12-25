import type { SaveStore } from '../contract/story';
import { StoryError } from '../story/errors';
import { migrateSave } from './migrate';
import { infoOf, toRecord, type SaveRecord } from './record';

export function createMemoryStore(): SaveStore {
  const slots = new Map<string, string>();
  const read = (slot: string): SaveRecord | null => {
    const json = slots.get(slot);
    return json === undefined ? null : (JSON.parse(json) as SaveRecord);
  };
  return {
    async list() {
      return [...slots.keys()].sort().map((k) => infoOf(read(k) as SaveRecord));
    },
    async load(slot) {
      const rec = read(slot);
      return rec && migrateSave(rec.state);
    },
    async save(slot, state) {
      slots.set(slot, JSON.stringify(toRecord(slot, state)));
    },
    async copy(from, to) {
      const rec = read(from);
      if (!rec) throw new StoryError('E_SAVE_SLOT_MISSING', `slot ${from} is empty`);
      slots.set(to, JSON.stringify(toRecord(to, rec.state)));
    },
    async remove(slot) {
      slots.delete(slot);
    },
  };
}
