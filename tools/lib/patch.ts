/** Cổng nhận bản biên tập: JSON patch key -> câu mới. Sai một key thì không ghi gì. */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { topLevelEntries } from './flat-json';
import { isObject, type LocaleFile, type Repo } from './read-content';
import { DEFAULT_LOCALE, lengthRuleFor } from './rules';
import { markupOf, sameList, validateText, visibleLength } from './text-rules';
import { placeholdersOf } from '../../src/i18n';

export interface PatchChange { key: string; file: string; before: string; after: string }
export interface PatchPlan {
  changes: PatchChange[];
  rejected: { key: string; reason: string }[];
  warnings: { key: string; message: string }[];
  /** path -> nội dung mới. Rỗng khi có mục bị từ chối. */
  writes: Map<string, string>;
}

/** 'dlg.b1.mic' cho phép chính key đó và mọi key bên dưới; không cho 'dlg.b1.mic2'. Chấp nhận 'dlg.b1.' và 'dlg.b1.*'. */
export function isAllowed(key: string, allow: readonly string[]): boolean {
  return allow.some((raw) => {
    const a = raw.trim().replace(/\.?\*$/, '').replace(/\.$/, '');
    return a !== '' && (key === a || key.startsWith(`${a}.`));
  });
}

export function planPatch(repo: Repo, patchRaw: string, allow: readonly string[], locale = DEFAULT_LOCALE): PatchPlan {
  const plan: PatchPlan = { changes: [], rejected: [], warnings: [], writes: new Map() };
  const reject = (key: string, reason: string): void => void plan.rejected.push({ key, reason });
  const raw = patchRaw.replace(/^\uFEFF/, '');
  let patch: unknown;
  try {
    patch = JSON.parse(raw);
  } catch (e) {
    reject('(patch)', `invalid JSON: ${e instanceof Error ? e.message : String(e)}`);
    return plan;
  }
  if (!isObject(patch)) {
    reject('(patch)', 'patch must be a flat object key -> string');
    return plan;
  }
  const seen = new Set<string>();
  for (const t of topLevelEntries(raw)) {
    if (seen.has(t.key)) reject(t.key, 'key repeated in patch');
    seen.add(t.key);
  }

  const edits = new Map<LocaleFile, PatchChange[]>();
  for (const [key, after] of Object.entries(patch)) {
    if (!isAllowed(key, allow)) { reject(key, 'not in the allowlist'); continue; }
    const owners = repo.locales.filter((f) => f.locale === locale && Object.hasOwn(f.entries, key));
    const file = owners[0];
    if (!file) { reject(key, `new key: does not exist in locales/${locale}`); continue; }
    if (owners.length > 1 || file.tokens.filter((t) => t.key === key).length > 1) { reject(key, 'key is defined more than once; fix the duplicate first'); continue; }
    const before = file.entries[key];
    if (typeof before !== 'string') { reject(key, 'current value is not a string'); continue; }

    const issues = validateText(key, after, locale);
    const errors = issues.filter((i) => i.level === 'error' && i.rule !== 'length').map((i) => `${i.rule}: ${i.message}`);
    if (typeof after === 'string') {
      // Giữ nguyên cả số lần xuất hiện, không chỉ tập tên. Thứ tự được phép đổi vì trật tự từ có thể đổi.
      if (!sameList(placeholdersOf(before), placeholdersOf(after))) errors.push('placeholders changed');
      if (!sameList(markupOf(before).sort(), markupOf(after).sort())) errors.push('markup changed');
      const rule = lengthRuleFor(key);
      const len = visibleLength(after);
      if (rule && len > rule.max) errors.push(`length: ${len} chars, limit ${rule.max}`);
    }
    if (errors.length > 0) { for (const e of errors) reject(key, e); continue; }
    for (const i of issues) if (i.level === 'warning' && i.rule !== 'length') plan.warnings.push({ key, message: `${i.rule}: ${i.message}` });
    if (after === before) continue;
    const change = { key, file: file.path, before, after: after as string };
    plan.changes.push(change);
    edits.set(file, [...(edits.get(file) ?? []), change]);
  }
  if (plan.rejected.length > 0) return plan;

  // Thay đúng khoảng value trong văn bản gốc để giữ thứ tự key, thụt dòng, BOM và kiểu xuống dòng.
  for (const [file, changes] of edits) {
    let text = file.raw;
    const spots = changes
      .map((c) => ({ c, t: file.tokens.find((t) => t.key === c.key) }))
      .sort((a, b) => (b.t?.valueStart ?? 0) - (a.t?.valueStart ?? 0));
    for (const { c, t } of spots) {
      if (!t) throw new Error(`cannot locate ${c.key} in ${file.path}`);
      text = text.slice(0, t.valueStart) + JSON.stringify(c.after) + text.slice(t.valueEnd);
    }
    plan.writes.set(file.path, text);
  }
  return plan;
}

export function applyPlan(root: string, plan: PatchPlan): void {
  if (plan.rejected.length > 0) throw new Error('refusing to apply a rejected patch');
  for (const [path, text] of plan.writes) writeFileSync(join(root, path), text, 'utf8');
}
