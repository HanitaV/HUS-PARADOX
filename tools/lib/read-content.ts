/** Đọc content/ và locales/ bằng fs, cùng quy ước khóa đường dẫn với src/content/load.ts. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentDb } from '../../src/contract/content';
import { topLevelEntries, type TopEntry } from './flat-json';

export interface ParseFailure { path: string; message: string }
export interface LocaleFile {
  /** 'locales/vi/ui.json' */
  path: string;
  locale: string;
  /** 'ui.json', 'dialogue/pro.json' */
  rel: string;
  raw: string;
  entries: Record<string, unknown>;
  /** Mọi key ở tầng ngoài, kể cả key lặp. */
  tokens: TopEntry[];
}
export interface Repo {
  root: string;
  db: ContentDb;
  locales: LocaleFile[];
  failures: ParseFailure[];
}

/** Đường dẫn tương đối dạng POSIX, xếp theo mã ký tự để kết quả tất định. */
export function listFiles(root: string, dir: string, test: (path: string) => boolean): string[] {
  const out: string[] = [];
  const visit = (rel: string): void => {
    const abs = join(root, rel);
    if (!existsSync(abs)) return;
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      const child = `${rel}/${e.name}`;
      if (e.isDirectory()) visit(child);
      else if (e.isFile() && test(child)) out.push(child);
    }
  };
  visit(dir);
  return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

const stripBom = (s: string): string => s.replace(/^\uFEFF/, '');
const isJson = (p: string): boolean => p.endsWith('.json');
export const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export function readRepo(root: string): Repo {
  const failures: ParseFailure[] = [];
  const read = (path: string): { raw: string; data: unknown } | null => {
    try {
      const raw = readFileSync(join(root, path), 'utf8');
      return { raw, data: JSON.parse(stripBom(raw)) };
    } catch (e) {
      failures.push({ path, message: e instanceof Error ? e.message : String(e) });
      return null;
    }
  };
  const files: Record<string, unknown> = {};
  for (const path of listFiles(root, 'content', isJson)) {
    const r = read(path);
    if (r) files[path] = r.data;
  }
  const locales: LocaleFile[] = [];
  for (const path of listFiles(root, 'locales', isJson)) {
    const r = read(path);
    if (!r) continue;
    const [, locale, ...rest] = path.split('/');
    if (!locale || rest.length === 0) {
      failures.push({ path, message: 'locale file must live under locales/<locale>/' });
    } else if (!isObject(r.data)) {
      failures.push({ path, message: 'locale file must be a flat JSON object' });
    } else {
      locales.push({ path, locale, rel: rest.join('/'), raw: r.raw, entries: r.data, tokens: topLevelEntries(r.raw) });
    }
  }
  return { root, db: { files }, locales, failures };
}

export function readContentDb(root: string): ContentDb {
  return readRepo(root).db;
}

/** key -> { value, file } của một locale; key trùng thì tệp đầu thắng (check.ts báo lỗi trùng). */
export function localeMap(repo: Repo, locale: string): Map<string, { value: unknown; file: LocaleFile }> {
  const map = new Map<string, { value: unknown; file: LocaleFile }>();
  for (const file of repo.locales) {
    if (file.locale !== locale) continue;
    for (const [k, value] of Object.entries(file.entries)) if (!map.has(k)) map.set(k, { value, file });
  }
  return map;
}
