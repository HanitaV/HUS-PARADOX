/**
 * Bảng luật cho bộ kiểm chuỗi. Sửa giới hạn, tiền tố, allowlist ở đây, không sửa trong check.ts.
 * Nguồn: docs/CONTRACT.md §3.
 */
import { Btn, ToolBtn } from '../../src/contract/sim';
import { ROUTES, SCOPES_OF_ROUTE, type Scope } from '../../src/contract/content';

export type Level = 'error' | 'warning';

export const DEFAULT_LOCALE = 'vi';
export const SCOPES: readonly Scope[] = ['pro', 'a', 'a1', 'a2', 'b', 'b1', 'b2', 'c', 'c1', 'c2'];
export const BTN_NAMES: ReadonlySet<string> = new Set(Object.keys({ ...Btn, ...ToolBtn }));

/** Tham số vỏ luôn đưa vào chuỗi truyện: storyParams trong src/app/loop.ts. */
export const STORY_PARAMS: ReadonlySet<string> = new Set(['loop', 'ticket']);

/** Tiền tố key -> tệp (tương đối với locales/<locale>/). `<scope>` là một trong SCOPES. */
const FIXED_PREFIXES: readonly (readonly [string, string])[] = [
  ...['ui', 'a11y', 'err', 'key', 'settings', 'credits'].map((p) => [p, 'ui.json'] as const),
  ...['sub.sim', 'sub.ui'].map((p) => [p, 'subtitles/sfx.json'] as const),
  ['name', 'content/names.json'],
  ['unit', 'content/names.json'],
  ...['fighter', 'move', 'enemy', 'boss', 'arena', 'up', 'reaction', 'diff', 'obj.sim', 'room.duel', 'room.test']
    .map((p) => [p, 'content/combat.json'] as const),
  ['clue', 'content/clues.json'],
  ['tool', 'content/tools.json'],
  ['unlock', 'content/meta.json'],
  ['meta', 'content/meta.json'],
  ['loop', 'content/loop.json'],
  ['zone', 'content/zones.json'],
  ['cat', 'content/catalog.json'],
  ['tut', 'content/tutorial.json'],
];
const SCOPED_PREFIXES: Readonly<Record<string, string>> = {
  dlg: 'dialogue/<scope>.json',
  sub: 'subtitles/<scope>.json',
  ...Object.fromEntries(
    ['mission', 'room', 'obj', 'ix', 'journal', 'preview', 'choice', 'end'].map((p) => [p, 'content/story.<scope>.json']),
  ),
};

export const KEY_FORMAT = /^[a-z][a-z0-9]*(\.[A-Za-z0-9_-]+)+$/;

/** Tệp mà key phải nằm trong, hoặc null nếu tiền tố không có trong bảng hợp đồng. */
export function expectedFile(key: string): string | null {
  for (const [prefix, file] of FIXED_PREFIXES) if (key.startsWith(`${prefix}.`)) return file;
  const scope = scopeOfKey(key);
  const pattern = SCOPED_PREFIXES[key.split('.')[0] ?? ''];
  return scope && pattern ? pattern.replace('<scope>', scope) : null;
}

/** Scope của key thuộc biên kịch (dlg.b1.x -> b1); null cho key dùng chung. */
export function scopeOfKey(key: string): Scope | null {
  const [head, second] = key.split('.');
  if (!head || !Object.hasOwn(SCOPED_PREFIXES, head)) return null;
  return SCOPES.includes(second as Scope) ? (second as Scope) : null;
}

/** Scope X được đọc key của những scope nào: chính nó và tổ tiên (a1 -> pro, a, a1). */
export function visibleScopes(scope: Scope): readonly Scope[] {
  for (const r of ROUTES) {
    const chain = SCOPES_OF_ROUTE[r];
    const i = chain.indexOf(scope);
    if (i >= 0) return chain.slice(0, i + 1);
  }
  return [scope];
}

/** Trường có tên kết thúc bằng Key nhưng không phải locale key. */
export const NON_LOCALE_KEY_FIELDS: ReadonlySet<string> = new Set(['colorKey', 'paletteKey', 'spriteKey', 'storageKey']);

/** Tiền tố được dựng động hợp lệ (không báo mồ côi). Mỗi dòng phải có lý do. */
export const ORPHAN_ALLOW_PREFIXES: readonly { prefix: string; reason: string }[] = [
  { prefix: 'name.', reason: 'tên theo speakerId, thuộc Điều phối; có thể khai trước khi dùng' },
  { prefix: 'key.', reason: 'nhãn phím tra theo KeyboardEvent.code / nút tay cầm' },
];
/** Nhóm key được tra bằng ID + hậu tố (`up.x` -> `up.x.name`): ID có trong content thì key coi như được dùng. */
export const ID_DERIVED_PREFIXES: readonly string[] = [
  'fighter.', 'move.', 'enemy.', 'boss.', 'arena.', 'up.', 'reaction.', 'end.', 'journal.',
];

/** Luật độ dài: luật ĐẦU TIÊN khớp được áp dụng. Độ dài đo bằng visibleLength(). */
export interface LengthRule { pattern: RegExp; max: number; level: Level; what: string }
export const LENGTH_RULES: readonly LengthRule[] = [
  { pattern: /[._]barks?([._]|$)/, max: 40, level: 'warning', what: 'bark' },
  { pattern: /^dlg\./, max: 90, level: 'error', what: 'dialogue' },
  { pattern: /^ui\.(.+\.)?btn/, max: 24, level: 'warning', what: 'button label' },
  { pattern: /^choice\./, max: 60, level: 'warning', what: 'choice' },
  { pattern: /^up\..+\.desc$/, max: 120, level: 'warning', what: 'item description' },
  { pattern: /^(move)\..*\.desc$/, max: 120, level: 'warning', what: 'description' },
  { pattern: /^unit\..+\.short$/, max: 12, level: 'error', what: 'unit label' },
  { pattern: /^(name|move)\./, max: 32, level: 'warning', what: 'name' },
  { pattern: /^sub\./, max: 60, level: 'warning', what: 'subtitle' },
  { pattern: /^obj\./, max: 60, level: 'warning', what: 'objective' },
  { pattern: /^preview\./, max: 120, level: 'warning', what: 'consequence preview' },
  { pattern: /^(room|mission)\..+\.title$/, max: 40, level: 'warning', what: 'title' },
];
export function lengthRuleFor(key: string): LengthRule | null {
  return LENGTH_RULES.find((r) => r.pattern.test(key)) ?? null;
}

/** Tiền tố không kiểm mất dấu (tên giấy phép, thư viện...). */
export const ASCII_OK_PREFIXES: readonly string[] = ['credits.', 'key.'];
/** Âm tiết không tồn tại trong tiếng Việt nếu thiếu dấu: có mặt trong gói vi nghĩa là câu bị mất dấu. */
export const UNACCENTED_SYLLABLES: ReadonlySet<string> = new Set([
  'khong', 'duoc', 'nguoi', 'truoc', 'muon', 'biet', 'viet', 'mot', 'thoat', 'tiep', 'tuc', 'chuyen',
  'nhieu', 'luon', 'nguoc', 'diem', 'ngung', 'nhuong', 'thuong', 'truong', 'tieng', 'giu', 'chuc', 'luot', 'chien',
]);
