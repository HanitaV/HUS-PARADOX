/** Chạy mọi luật kiểm chuỗi trên một repo. Không in gì; check-strings.ts lo phần trình bày. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { collectContentRefs, type KeyRef } from './content-refs';
import { isObject, localeMap, readRepo, type Repo } from './read-content';
import {
  DEFAULT_LOCALE, expectedFile, ID_DERIVED_PREFIXES, KEY_FORMAT, ORPHAN_ALLOW_PREFIXES, scopeOfKey, visibleScopes, type Level,
  STORY_PARAMS,
} from './rules';
import { scanSource, type DynamicUse, type IgnoredHit, type SourceFacts } from './source-scan';
import { markupOf, sameList, uniquePlaceholders, validateText } from './text-rules';

export interface Issue { rule: string; level: Level; where: string; key?: string; message: string }
export interface Report {
  issues: Issue[];
  ignored: IgnoredHit[];
  /** t() mà key không suy được tĩnh (chỉ thông tin). */
  dynamic: DynamicUse[];
  keyCounts: { path: string; keys: number }[];
  totals: { keys: number; referenced: number; errors: number; warnings: number };
}

const MANIFEST = 'audio/vi/manifest.json';

export function checkStrings(root: string): Report {
  const repo = readRepo(root);
  const refs = collectContentRefs(repo.db);
  const source = scanSource(root);
  const issues: Issue[] = [];
  const add = (rule: string, level: Level, where: string, message: string, key?: string): void =>
    void issues.push({ rule, level, where, message, ...(key === undefined ? {} : { key }) });

  for (const f of repo.failures) add('json-parse', 'error', f.path, f.message);
  checkBundles(repo, add);
  checkReferences(repo, refs.refs, source, refs.strings, add);
  for (const b of refs.badCues) add('cue-format', 'error', `${b.file} ${b.owner}`, `cue "${b.cue}" is not cue.<group>.<name>, no subtitle key can be derived`);
  checkRouteLeaks(refs.refs, source, add);
  checkVoices(root, repo, add);
  for (const h of source.hits) add(h.rule, h.level, `${h.file}:${h.line}`, h.message);

  const count = (l: Level): number => issues.filter((i) => i.level === l).length;
  return {
    issues,
    ignored: source.ignored,
    dynamic: source.dynamic,
    keyCounts: repo.locales.map((f) => ({ path: f.path, keys: Object.keys(f.entries).length })),
    totals: {
      keys: localeMap(repo, DEFAULT_LOCALE).size,
      referenced: new Set([...refs.refs, ...source.uses].map((r) => r.key)).size,
      errors: count('error'),
      warnings: count('warning'),
    },
  };
}

type Add = (rule: string, level: Level, where: string, message: string, key?: string) => void;

function checkBundles(repo: Repo, add: Add): void {
  const owners = new Map<string, string>();
  for (const f of repo.locales) {
    const inFile = new Set<string>();
    for (const t of f.tokens) {
      if (inFile.has(t.key)) add('key-duplicate', 'error', `${f.path}:${t.line}`, 'key repeated in the same file', t.key);
      inFile.add(t.key);
    }
    for (const [key, value] of Object.entries(f.entries)) {
      const id = `${f.locale}:${key}`;
      const other = owners.get(id);
      if (other) add('key-duplicate', 'error', f.path, `key already defined in ${other}`, key);
      else owners.set(id, f.path);

      if (!KEY_FORMAT.test(key)) add('key-format', 'error', f.path, 'key must be ASCII group.part.name', key);
      else {
        const want = expectedFile(key);
        if (!want) add('key-file', 'error', f.path, 'prefix is not in the CONTRACT section 3 table', key);
        else if (want !== f.rel) add('key-file', 'error', f.path, `key belongs in locales/${f.locale}/${want}`, key);
      }
      for (const i of validateText(key, value, f.locale)) add(i.rule, i.level, f.path, i.message, key);
      if (key.startsWith('dlg.') && typeof value === 'string' && uniquePlaceholders(value).some((x) => !STORY_PARAMS.has(x))) {
        add('placeholder-dialogue', 'warning', f.path, 'dialogue placeholder is not one the story provides ({loop}, {ticket})', key);
      }
    }
  }
  // Locale khác đối chiếu với vi.
  const base = localeMap(repo, DEFAULT_LOCALE);
  for (const locale of new Set(repo.locales.map((f) => f.locale))) {
    if (locale === DEFAULT_LOCALE) continue;
    const other = localeMap(repo, locale);
    for (const [key, { value, file }] of other) {
      const vi = base.get(key);
      if (!vi) { add('locale-extra', 'error', file.path, `key does not exist in ${DEFAULT_LOCALE}`, key); continue; }
      if (typeof value !== 'string' || typeof vi.value !== 'string') continue;
      const [a, b] = [uniquePlaceholders(vi.value), uniquePlaceholders(value)];
      if (!sameList(a, b)) add('placeholder-locale', 'error', file.path, `placeholders {${b.join(', ')}} differ from vi {${a.join(', ')}}`, key);
      if (!sameList(markupOf(vi.value).sort(), markupOf(value).sort())) add('markup-locale', 'warning', file.path, 'markup differs from vi', key);
    }
    const missing = [...base.keys()].filter((k) => !other.has(k)).length;
    if (missing > 0) add('locale-missing', 'warning', `locales/${locale}`, `${missing} keys not translated (fall back to vi)`);
  }
}

function checkReferences(repo: Repo, refs: KeyRef[], source: SourceFacts, contentStrings: Set<string>, add: Add): void {
  const vi = localeMap(repo, DEFAULT_LOCALE);
  const used = new Set<string>();

  const missing = new Map<string, { where: string[]; derived: boolean; soft: boolean }>();
  for (const r of refs) {
    used.add(r.key);
    if (vi.has(r.key)) continue;
    const e = missing.get(r.key) ?? { where: [], derived: r.derived, soft: true };
    e.where.push(`${r.file} ${r.owner}.${r.field}`);
    // Cue chiến đấu có thể cố ý không phụ đề (bước chân, vung tay): thiếu chỉ là cảnh báo. Stage.cue thì là lỗi.
    e.soft &&= r.file.startsWith('content/combat/');
    missing.set(r.key, e);
  }
  for (const [key, e] of missing) {
    const more = e.where.length > 1 ? ` (+${e.where.length - 1} more)` : '';
    if (!KEY_FORMAT.test(key)) add('key-format', 'error', e.where[0] ?? '', 'referenced value is not a locale key', key);
    else if (key.startsWith('sub.')) add('cue-subtitle', e.soft ? 'warning' : 'error', `${e.where[0]}${more}`, 'cue has no subtitle key', key);
    else add('key-missing', 'error', `${e.where[0]}${more}`, 'referenced but not defined in vi', key);
  }

  for (const u of source.uses) {
    used.add(u.key);
    const where = `${u.file}:${u.line}`;
    const entry = vi.get(u.key);
    if (!entry) { add('key-missing', 'error', where, 'referenced but not defined in vi', u.key); continue; }
    if (u.via !== 't' || u.params === null || typeof entry.value !== 'string') continue;
    const want = uniquePlaceholders(entry.value);
    if (!sameList(want, u.params)) {
      add('placeholder-code', 'error', where, `code passes {${u.params.join(', ')}} but the string has {${want.join(', ')}}`, u.key);
    }
  }
  const keys = [...vi.keys()];
  for (const d of source.dynamic) {
    if (!d.pattern) continue;
    const hits = keys.filter((k) => d.pattern?.test(k));
    for (const k of hits) used.add(k);
    if (hits.length === 0) add('key-dynamic', 'warning', `${d.file}:${d.line}`, `no vi key matches dynamic lookup ${d.code}`);
  }
  const prefixes: string[] = [];
  for (const l of source.literals) {
    if (l.text.endsWith('.')) { prefixes.push(l.text); continue; }
    if (!used.has(l.text) && !vi.has(l.text) && !source.propNames.has(l.text) && /^(ui|a11y|settings|credits|err)\./.test(l.text)) {
      add('key-suspect', 'warning', `${l.file}:${l.line}`, 'literal looks like a locale key but vi has none', l.text);
    }
    used.add(l.text);
  }
  const idDerived = (k: string): boolean => {
    if (!ID_DERIVED_PREFIXES.some((p) => k.startsWith(p))) return false;
    for (let id = k; id.includes('.'); id = id.slice(0, id.lastIndexOf('.'))) {
      if (contentStrings.has(id) || (id.startsWith('journal.') && contentStrings.has(id.slice(8)))) return true;
    }
    return false;
  };
  for (const [key, { file }] of vi) {
    if (used.has(key) || contentStrings.has(key) || idDerived(key)) continue;
    if (prefixes.some((p) => key.startsWith(p)) || ORPHAN_ALLOW_PREFIXES.some((p) => key.startsWith(p.prefix))) continue;
    add('key-orphan', 'warning', file.path, 'defined but never referenced', key);
  }
}

function checkRouteLeaks(refs: KeyRef[], source: SourceFacts, add: Add): void {
  for (const r of refs) {
    const owner = scopeOfKey(r.key);
    if (!owner) continue;
    const where = `${r.file} ${r.owner}.${r.field}`;
    if (r.key.startsWith('dlg.')) {
      if (r.scope !== owner) add('route-leak', 'error', where, `dialogue of scope "${owner}" used from scope "${r.scope ?? 'none'}"`, r.key);
    } else if (r.scope && !visibleScopes(r.scope).includes(owner)) {
      add('route-leak', 'error', where, `key of scope "${owner}" is not readable from scope "${r.scope}"`, r.key);
    }
  }
  for (const u of source.uses) {
    if (u.key.startsWith('dlg.')) add('route-leak', 'error', `${u.file}:${u.line}`, 'dialogue key hardcoded in source; only story nodes may reference it', u.key);
  }
}

function checkVoices(root: string, repo: Repo, add: Add): void {
  const voices = new Map<string, { where: string; textKey: unknown }>();
  const visit = (v: unknown, file: string): void => {
    if (Array.isArray(v)) v.forEach((x) => visit(x, file));
    else if (isObject(v)) {
      if (typeof v.voiceId === 'string') {
        const where = `${file} ${String(v.id ?? '')}`;
        const before = voices.get(v.voiceId);
        if (before && before.textKey !== v.textKey) add('voice', 'error', where, `voiceId "${v.voiceId}" already used for another line (${before.where})`);
        else voices.set(v.voiceId, { where, textKey: v.textKey });
      }
      Object.values(v).forEach((x) => visit(x, file));
    }
  };
  for (const [file, data] of Object.entries(repo.db.files)) if (file.startsWith('content/story/')) visit(data, file);

  if (!existsSync(join(root, MANIFEST))) {
    if (voices.size > 0) add('voice', 'warning', MANIFEST, `${voices.size} voiceIds in content but the manifest does not exist yet`);
    return;
  }
  let manifest: unknown;
  try {
    manifest = JSON.parse(readFileSync(join(root, MANIFEST), 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    add('json-parse', 'error', MANIFEST, e instanceof Error ? e.message : String(e));
    return;
  }
  const entries = manifestVoices(manifest);
  for (const [id, v] of voices) {
    const m = entries.get(id);
    if (!m) add('voice', 'error', v.where, `voiceId "${id}" has no entry in ${MANIFEST}`);
    else if (m.key !== undefined && m.key !== v.textKey) add('voice', 'error', v.where, `voiceId "${id}": manifest key ${String(m.key)} differs from textKey ${String(v.textKey)}`);
  }
  for (const id of entries.keys()) if (!voices.has(id)) add('voice', 'warning', MANIFEST, `voiceId "${id}" is not used by any story node`);
}

/** Chấp nhận mảng mục { voiceId, key|textKey } ở bất kỳ tầng nào, hoặc bảng { voices: { <voiceId>: {...} } }. */
export function manifestVoices(manifest: unknown): Map<string, { key: unknown }> {
  const out = new Map<string, { key: unknown }>();
  const visit = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(visit);
    else if (isObject(v)) {
      if (typeof v.voiceId === 'string') out.set(v.voiceId, { key: v.key ?? v.textKey });
      for (const [name, x] of Object.entries(v)) {
        if (name === 'voices' && isObject(x)) for (const [id, e] of Object.entries(x)) out.set(id, { key: isObject(e) ? e.key ?? e.textKey : undefined });
        else visit(x);
      }
    }
  };
  visit(manifest);
  return out;
}

