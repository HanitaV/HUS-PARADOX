/** Thu thập locale key được tham chiếu trong content/. */
import type { ContentDb, Scope } from '../../src/contract/content';
import { isObject } from './read-content';
import { NON_LOCALE_KEY_FIELDS, SCOPES } from './rules';

export interface KeyRef {
  key: string;
  /** 'content/story/pro.json' */
  file: string;
  /** ID của đối tượng gần nhất bao quanh (nút, phòng, nhiệm vụ). */
  owner: string;
  field: string;
  scope: Scope | null;
  /** Suy từ quy ước (cue, endingId, journal), không phải trường *Key. */
  derived: boolean;
}
export interface ContentRefs {
  refs: KeyRef[];
  /** Cue không theo dạng cue.<nhom>.<ten>. */
  badCues: { cue: string; file: string; owner: string }[];
  /** Mọi chuỗi trong content: dùng cho tham chiếu mềm (bảng ID). */
  strings: Set<string>;
}

/** 'content/story/interactions.b1.json' -> 'b1' */
export function scopeOfFile(path: string): Scope | null {
  const m = /^content\/(?:story|rooms)\/(?:[a-z]+\.)?([a-z0-9]+)\.json$/.exec(path);
  return m && SCOPES.includes(m[1] as Scope) ? (m[1] as Scope) : null;
}

export function cueToSubtitleKey(cue: string): string | null {
  return /^cue(\.[A-Za-z0-9_-]+){2,}$/.test(cue) ? `sub.${cue.slice(4)}` : null;
}

/** Key tham chiếu bởi một giá trị JSON bất kỳ (nút, phòng, tương tác...). */
export function refsIn(value: unknown, file: string, scope: Scope | null, out: ContentRefs, owner = '', field = ''): void {
  const push = (key: string, f: string, derived: boolean): void => void out.refs.push({ key, file, owner, field: f, scope, derived });
  const cue = (id: string, f: string): void => {
    const key = cueToSubtitleKey(id);
    if (key) push(key, f, true);
    else out.badCues.push({ cue: id, file, owner });
  };
  const leaves = (v: unknown, f: string): void => {
    if (typeof v === 'string') push(v, f, false);
    else if (Array.isArray(v)) for (const x of v) leaves(x, f);
    else if (isObject(v)) for (const x of Object.values(v)) leaves(x, f);
  };
  if (typeof value === 'string') {
    out.strings.add(value);
  } else if (Array.isArray(value)) {
    for (const v of value) refsIn(v, file, scope, out, owner, field);
  } else if (isObject(value)) {
    if (typeof value.id === 'string') owner = value.id;
    for (const [name, v] of Object.entries(value)) {
      if (/Keys?$/.test(name) && !NON_LOCALE_KEY_FIELDS.has(name)) leaves(v, name);
      else if (name === 'cue' && typeof v === 'string') cue(v, name);
      else if (name === 'cues' && Array.isArray(v)) for (const c of v) if (typeof c === 'string') cue(c, name);
      if (name === 'endingId' && typeof v === 'string') push(`${v}.title`, name, true);
      if (name === 'journal' && typeof v === 'string') push(`journal.${v}`, name, true);
      // Bảng khóa theo ID (moves: { 'move.an.attack': {...} }): lấy chính ID đó làm chủ.
      refsIn(v, file, scope, out, name.includes('.') ? name : owner, name);
    }
  }
}

export const emptyRefs = (): ContentRefs => ({ refs: [], badCues: [], strings: new Set() });

export function collectContentRefs(db: ContentDb): ContentRefs {
  const out = emptyRefs();
  for (const [file, data] of Object.entries(db.files)) refsIn(data, file, scopeOfFile(file), out);
  return out;
}
