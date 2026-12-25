import type { Replay } from '../contract/sim';

const KEY = 'paradox.replay.v1';

export function storeReplay(r: Replay): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(r));
  } catch (e) {
    console.warn('replay: cannot store', e);
  }
}

function isReplay(x: unknown): x is Replay {
  const r = x as Replay | null;
  return !!r && typeof r === 'object' && !!r.config && Array.isArray(r.inputs) && Array.isArray(r.checkpoints);
}

/** 'last' = bản ghi gần nhất trong máy; còn lại là đường dẫn cùng nguồn tới tệp JSON. */
export async function loadReplay(ref: string): Promise<Replay | null> {
  try {
    let raw: unknown;
    if (ref === 'last') raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    else {
      const url = new URL(ref, location.href);
      if (url.origin !== location.origin) return null;
      raw = await (await fetch(url)).json();
    }
    return isReplay(raw) ? raw : null;
  } catch (e) {
    console.warn('replay: cannot load', e);
    return null;
  }
}
