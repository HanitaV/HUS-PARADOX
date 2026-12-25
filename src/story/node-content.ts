/** Node-only content reader for command line tools. Never import this from app code. */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { ContentDb } from '../contract/content';
import { registerBundle } from '../i18n';

export interface ReadResult {
  db: ContentDb;
  /** 'CODE file: message' for unreadable files and duplicate locale keys. */
  problems: string[];
}

function jsonFiles(root: string, dir: string): string[] {
  const base = join(root, dir);
  if (!existsSync(base)) return [];
  return readdirSync(base, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.json'))
    .map((e) => relative(root, join(e.parentPath, e.name)).split(sep).join('/'))
    .sort();
}

/** Reads content/ and registers locales/ with src/i18n, using the same path keys as src/content/load.ts. */
export function readContentFromDisk(root: string): ReadResult {
  const problems: string[] = [];
  const parse = (path: string): unknown => {
    try { return JSON.parse(readFileSync(join(root, path), 'utf8')) as unknown; }
    catch (e) { problems.push(`E_JSON ${path}: ${e instanceof Error ? e.message : String(e)}`); return undefined; }
  };
  const files: Record<string, unknown> = {};
  for (const path of jsonFiles(root, 'content')) {
    const raw = parse(path);
    if (raw !== undefined) files[path] = raw;
  }
  const owner = new Map<string, string>();
  for (const path of jsonFiles(root, 'locales')) {
    const raw = parse(path) as Record<string, string> | undefined;
    if (!raw) continue;
    const locale = path.split('/')[1] as string;
    for (const key of Object.keys(raw)) {
      const id = `${locale}:${key}`;
      if (owner.has(id)) problems.push(`E_LOCALE_DUP ${path}: key ${key} is already in ${owner.get(id)}`);
      else owner.set(id, path);
    }
    registerBundle(locale, raw);
  }
  return { db: { files }, problems };
}
