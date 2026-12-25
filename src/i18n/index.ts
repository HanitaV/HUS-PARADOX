/**
 * i18n tối giản. Renderer/UI chỉ gọi t(key, params).
 * - Gói chuỗi là JSON phẳng key → câu, UTF-8 NFC, nằm dưới /locales/<locale>/**.
 * - Placeholder dạng {ten}. Không ghép mảnh câu trong code.
 * - Thiếu key ở locale hiện tại → rơi về 'vi'. Thiếu cả 'vi' → trả '⟦key⟧' (dev thấy key; CI chặn bằng tools/check-strings).
 * - Markup cho phép (liệt kê trước, UI tự diễn giải, không thực thi gì từ văn bản):
 *   [i]...[/i]  [b]...[/b]  [key:TenNut]  (TenNut là BtnName, UI thay bằng nhãn phím đang gán)
 */
export type Params = Readonly<Record<string, string | number>>;
export type Bundle = Readonly<Record<string, string>>;

export const DEFAULT_LOCALE = 'vi';
export const ALLOWED_MARKUP = /\[(\/?(?:i|b)|key:[A-Za-z0-9]+)\]/g;

const bundles = new Map<string, Record<string, string>>();
let current = DEFAULT_LOCALE;
const missing = new Set<string>();

export function registerBundle(locale: string, entries: Bundle): void {
  const target = bundles.get(locale) ?? {};
  for (const [k, v] of Object.entries(entries)) target[k] = v.normalize('NFC');
  bundles.set(locale, target);
}

export function clearBundles(): void {
  bundles.clear();
  missing.clear();
}

export function setLocale(locale: string): void {
  current = locale;
}
export function getLocale(): string {
  return current;
}

export function hasKey(key: string, locale: string = current): boolean {
  return bundles.get(locale)?.[key] !== undefined || bundles.get(DEFAULT_LOCALE)?.[key] !== undefined;
}

export function missingKeys(): string[] {
  return [...missing];
}

const numberFormats = new Map<string, Intl.NumberFormat>();
function fmt(value: string | number): string {
  if (typeof value !== 'number') return value;
  let nf = numberFormats.get(current);
  if (!nf) {
    nf = new Intl.NumberFormat(current);
    numberFormats.set(current, nf);
  }
  return nf.format(value);
}

export function t(key: string, params?: Params): string {
  const raw = bundles.get(current)?.[key] ?? bundles.get(DEFAULT_LOCALE)?.[key];
  if (raw === undefined) {
    missing.add(key);
    return `⟦${key}⟧`;
  }
  if (!params) return raw;
  return raw.replace(/\{([A-Za-z0-9_]+)\}/g, (whole, name: string) => {
    const v = params[name];
    return v === undefined ? whole : fmt(v);
  });
}

/** Tên placeholder trong một câu (cho công cụ kiểm tra). */
export function placeholdersOf(text: string): string[] {
  return [...text.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map((m) => m[1] as string).sort();
}
