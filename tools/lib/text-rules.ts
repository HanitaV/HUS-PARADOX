/** Luật cho một câu trong gói ngôn ngữ. Dùng chung cho check-strings và cổng --apply-patch. */
import { placeholdersOf } from '../../src/i18n';
import { ASCII_OK_PREFIXES, BTN_NAMES, lengthRuleFor, UNACCENTED_SYLLABLES, type Level } from './rules';

export interface TextIssue { rule: string; level: Level; message: string }

const TAG = /\[(\/?)([A-Za-z][A-Za-z0-9]*)(?::([^\][]*))?\]/g;

/** Mọi thẻ dạng [x], [/x], [x:y] theo thứ tự xuất hiện. */
export function markupOf(text: string): string[] {
  return [...text.matchAll(TAG)].map((m) => m[0]);
}

/** Độ dài người chơi nhìn thấy: bỏ [i]/[b], [key:X] tính 3 ô, placeholder tính 3 ô. */
export function visibleLength(text: string): number {
  const plain = text.replace(/\[key:[A-Za-z0-9]+\]/g, '###').replace(/\[\/?[ib]\]/g, '').replace(/\{[A-Za-z0-9_]+\}/g, '###');
  return [...plain.normalize('NFC')].length;
}

function markupErrors(text: string): string[] {
  const errors: string[] = [];
  const stack: string[] = [];
  for (const m of text.matchAll(TAG)) {
    const [whole, slash, name, arg] = m;
    if (name === 'key' && !slash) {
      if (!arg || !BTN_NAMES.has(arg)) errors.push(`${whole}: unknown button name`);
    } else if ((name === 'i' || name === 'b') && arg === undefined) {
      if (!slash) stack.push(name);
      else if (stack.pop() !== name) errors.push(`${whole}: closing tag without matching opening tag`);
    } else errors.push(`${whole}: markup not allowed`);
  }
  for (const name of stack) errors.push(`[${name}]: tag never closed`);
  const rest = text.replace(TAG, '').replace(/\[[^\][]*\]/g, '');
  if (/[[\]]/.test(rest)) errors.push('unbalanced square bracket');
  return errors;
}

export function validateText(key: string, value: unknown, locale: string): TextIssue[] {
  if (typeof value !== 'string') return [{ rule: 'value-type', level: 'error', message: `value is ${value === null ? 'null' : typeof value}, not a string` }];
  if (value.trim() === '') return [{ rule: 'value-empty', level: 'error', message: 'empty value' }];
  const out: TextIssue[] = [];
  const add = (rule: string, level: Level, message: string): void => void out.push({ rule, level, message });

  if (value !== value.normalize('NFC')) add('value-nfc', 'error', 'not NFC-normalized (decomposed diacritics)');
  else if (/(?!\uFE0F)\p{M}/u.test(value)) add('value-nfc', 'error', 'stray combining mark');
  const ctl = /[\p{Cc}\p{Cf}\p{Co}\p{Cn}\uFFFD]/u.exec(value);
  if (ctl) add('value-control', 'error', `control/invisible/broken character U+${(ctl[0].codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}`);
  if (/<\/?[A-Za-z!][^>]*>|&(?:[A-Za-z]+|#x?[0-9A-Fa-f]+);/.test(value)) add('value-markup', 'error', 'HTML tag or entity');
  for (const e of markupErrors(value)) add('value-markup', 'error', e);
  if (/[{}]/.test(value.replace(/\{[A-Za-z0-9_]+\}/g, ''))) add('placeholder-syntax', 'error', 'malformed placeholder (expected {name})');
  if (value !== value.trim() || / {2,}/.test(value)) add('value-space', 'warning', 'leading/trailing or repeated spaces');

  const rule = lengthRuleFor(key);
  const len = visibleLength(value);
  if (rule && len > rule.max) add('length', rule.level, `${rule.what} is ${len} chars, limit ${rule.max}`);

  if (locale === 'vi' && !ASCII_OK_PREFIXES.some((p) => key.startsWith(p))) {
    const plain = value.replace(/\[[^\]]*\]|\{[^}]*\}/g, ' ');
    const words = plain.match(/[\p{L}]+/gu) ?? [];
    const lost = words.filter((w) => UNACCENTED_SYLLABLES.has(w.toLowerCase()));
    // Tên riêng và mã viết hoa không tính: chỉ đếm từ thường.
    const lower = words.filter((w) => /^[a-z]{2,}$/.test(w));
    if (lost.length > 0) add('diacritics', 'warning', `looks unaccented: ${[...new Set(lost)].join(', ')}`);
    else if (/^[\x20-\x7e]*$/.test(plain) && lower.length >= 3 && plain.trim().length >= 12) {
      add('diacritics', 'warning', 'long ASCII-only sentence in the vi bundle');
    }
  }
  return out;
}

export const uniquePlaceholders = (text: string): string[] => [...new Set(placeholdersOf(text))];
export const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((x, i) => x === b[i]);
