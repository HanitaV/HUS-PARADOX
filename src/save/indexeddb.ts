import type { SaveStore } from '../contract/story';
import { StoryError } from '../story/errors';
import { migrateSave } from './migrate';
import { infoOf, stampOf, toRecord, type SaveRecord } from './record';

const STORE = 'saves';
const DB_VERSION = 1;

interface Ops {
  get(slot: string, then: (rec: SaveRecord | undefined) => void): void;
  getAll(then: (all: SaveRecord[]) => void): void;
  put(rec: SaveRecord): void;
  delete(slot: string): void;
}

const failed = (what: string, cause: unknown): StoryError =>
  new StoryError('E_IDB_FAILED', `${what}: ${cause instanceof Error || cause instanceof DOMException ? cause.name : 'unknown'}`);

/**
 * Throws E_IDB_UNAVAILABLE at once when the browser has no IndexedDB; every other storage failure
 * (blocked, private mode, quota) rejects the returned promise with E_IDB_FAILED.
 * save/copy reject with E_SAVE_CONFLICT when another tab wrote the slot after this store last read or listed it.
 */
export function createIndexedDbStore(dbName = 'hus-paradox'): SaveStore {
  const factory = globalThis.indexedDB as IDBFactory | undefined;
  if (!factory) throw new StoryError('E_IDB_UNAVAILABLE', 'IndexedDB is not available');
  let opening: Promise<IDBDatabase> | null = null;

  const open = (): Promise<IDBDatabase> => {
    opening ??= new Promise<IDBDatabase>((resolve, reject) => {
      let req: IDBOpenDBRequest;
      try { req = factory.open(dbName, DB_VERSION); } catch (e) { reject(failed('open', e)); return; }
      req.onupgradeneeded = () => { req.result.createObjectStore(STORE, { keyPath: 'slot' }); };
      req.onerror = () => reject(failed('open', req.error));
      req.onblocked = () => reject(new StoryError('E_IDB_FAILED', 'open: blocked by another tab'));
      req.onsuccess = () => {
        const db = req.result;
        const forget = (): void => { opening = null; };
        db.onversionchange = () => { db.close(); forget(); };
        db.onclose = forget;
        resolve(db);
      };
    }).catch((e: unknown) => { opening = null; throw e; });
    return opening;
  };

  /** Runs `body` in one transaction and resolves with what it passed to `done`, but only once the transaction has committed. */
  const run = async <T>(mode: IDBTransactionMode, body: (store: Ops, done: (value: T) => void) => void): Promise<T> => {
    let tx: IDBTransaction;
    try {
      tx = (await open()).transaction(STORE, mode);
    } catch (e) {
      if (e instanceof StoryError) throw e;
      // The browser may drop a connection without a close event. Nothing was written yet, so one fresh try is safe.
      opening = null;
      const db = await open();
      try { tx = db.transaction(STORE, mode); } catch (again) { opening = null; throw failed(mode, again); }
    }
    return new Promise<T>((resolve, reject) => {
      let value: T;
      let refused: unknown = null;
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(refused ?? failed(mode, tx.error));
      /** Everything thrown inside undoes the whole transaction. */
      const guard = (fn: () => void): void => {
        try { fn(); } catch (e) {
          refused = e instanceof StoryError ? e : failed(mode, e);
          tx.abort();
        }
      };
      const store = tx.objectStore(STORE);
      const ask = <R>(req: IDBRequest, then: (result: R) => void): void => { req.onsuccess = () => guard(() => then(req.result as R)); };
      guard(() => body({
        get: (slot, then) => ask(store.get(slot), then),
        getAll: (then) => ask(store.getAll(), then),
        put: (rec) => { store.put(rec); },
        delete: (slot) => { store.delete(slot); },
      }, (v) => { value = v; }));
    });
  };

  /** Stamp of each slot as this tab last saw it; null = seen empty. */
  const known = new Map<string, string | null>();
  /** After list() every slot not in `known` has been seen empty. */
  let listed = false;
  const see = (slot: string, rec: SaveRecord | undefined): void => { known.set(slot, stampOf(rec)); };

  /** Reads the state to write and replaces the slot in one transaction, unless another tab wrote there meanwhile. */
  const write = async (slot: string, source: (store: Ops, put: (state: unknown) => void) => void): Promise<void> => {
    const written = await run<SaveRecord>('readwrite', (store, done) => {
      source(store, (state) => store.get(slot, (current) => {
        const stamp = stampOf(current);
        if (stamp !== null && (listed || known.has(slot)) && stamp !== (known.get(slot) ?? null)) {
          throw new StoryError('E_SAVE_CONFLICT', `slot ${slot} was written by another tab`);
        }
        const rec = toRecord(slot, state);
        store.put(rec);
        done(rec);
      }));
    });
    see(slot, written);
  };

  return {
    async list() {
      const all = await run<SaveRecord[]>('readonly', (store, done) => store.getAll(done));
      known.clear();
      for (const rec of all) see(rec.slot, rec);
      listed = true;
      return all.map(infoOf);
    },
    async load(slot) {
      const rec = await run<SaveRecord | undefined>('readonly', (store, done) => store.get(slot, done));
      const state = rec ? migrateSave(rec.state) : null;
      see(slot, rec);
      return state;
    },
    save: (slot, state) => write(slot, (_store, put) => put(state)),
    copy: (from, to) => write(to, (store, put) => store.get(from, (rec) => {
      if (!rec) throw new StoryError('E_SAVE_SLOT_MISSING', `slot ${from} is empty`);
      put(rec.state);
    })),
    async remove(slot) {
      await run<void>('readwrite', (store) => store.delete(slot));
      see(slot, undefined);
    },
  };
}
