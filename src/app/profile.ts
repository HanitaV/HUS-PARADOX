/**
 * Số vòng, khu, đường tắt, dụng cụ nằm trong StoryState (nguồn duy nhất); ở đây chỉ có trang nháp, mở khóa,
 * mức khó, dòng đã hiện.
 *
 * Hồ sơ giữ qua vòng lặp (bible §11), theo từng ô lưu, tách khỏi StoryState.
 * Nằm ở DB IndexedDB RIÊNG 'hus-paradox-profile': thêm kho vào DB 'hus-paradox' phải nâng phiên bản,
 * mà src/save mở DB đó ở phiên bản cố định. IndexedDB không dùng được thì giữ trong bộ nhớ.
 */
import type { Difficulty } from '../contract/sim';

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'normal', 'hard', 'paradox'];

export interface Profile {
  v: 1;
  /** Trang nháp. */
  currency: number;
  unlocks: string[];
  difficulty: Difficulty;
  /** Dòng loop.* đã hiện, theo thứ tự hiện. */
  lines: string[];
  /** Ô lưu này đã xem ít nhất một kết. */
  ended: boolean;
  /** Mức của từng manh mối ở lần mở sổ gần nhất. */
  clues: Record<string, number>;
  /** Hoạt cảnh khoảnh khắc đã chiếu ở ô này (src/app/moments.ts). */
  moments: string[];
}

export function newProfile(difficulty: Difficulty = 'normal'): Profile {
  return { v: 1, currency: 0, unlocks: [], difficulty, lines: [], ended: false, clues: {}, moments: [] };
}

const obj = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null && !Array.isArray(v) ? v as Record<string, unknown> : {});
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

/** Đọc hồ sơ từ DB hoặc tệp nhập: chỗ nào sai kiểu thì lấy mặc định, không bao giờ ném. */
export function readProfile(raw: unknown): Profile {
  const p = obj(raw);
  return {
    v: 1,
    currency: count(p.currency), unlocks: strings(p.unlocks),
    difficulty: DIFFICULTIES.includes(p.difficulty as Difficulty) ? p.difficulty as Difficulty : 'normal',
    lines: strings(p.lines), ended: p.ended === true,
    clues: Object.fromEntries(Object.entries(obj(p.clues)).map(([k, v]) => [k, Math.min(2, count(v))])),
    moments: strings(p.moments),
  };
}

const DB = 'hus-paradox-profile';
const STORE = 'profiles';
const memory = new Map<string, Profile>();
let db: Promise<IDBDatabase | null> | null = null;

function open(): Promise<IDBDatabase | null> {
  db ??= new Promise((resolve) => {
    const give = (why: unknown) => { console.warn('profile: IndexedDB unavailable, using memory', why); resolve(null); };
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore(STORE, { keyPath: 'slot' }); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => give(req.error);
    } catch (e) {
      give(e);
    }
  });
  return db;
}

async function run<T>(mode: IDBTransactionMode, ask: (s: IDBObjectStore) => IDBRequest): Promise<T | undefined> {
  const base = await open();
  if (!base) return undefined;
  return new Promise((resolve, reject) => {
    const tx = base.transaction(STORE, mode);
    const req = ask(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result as T);
    tx.onabort = () => reject(tx.error ?? new Error('profile: aborted'));
  });
}

export const profiles = {
  async load(slot: string): Promise<Profile> {
    const rec = await run<{ data: unknown }>('readonly', (s) => s.get(slot));
    return readProfile(rec?.data ?? memory.get(slot));
  },
  async save(slot: string, p: Profile): Promise<void> {
    const data = structuredClone(p);
    memory.set(slot, data);
    await run('readwrite', (s) => s.put({ slot, data }));
  },
  async copy(from: string, to: string): Promise<void> {
    await this.save(to, await this.load(from));
  },
  async remove(slot: string): Promise<void> {
    memory.delete(slot);
    await run('readwrite', (s) => s.delete(slot));
  },
};
