/**
 * Nạp toàn bộ JSON nội dung và gói ngôn ngữ qua import.meta.glob (chạy được cả trong Vite lẫn Vitest).
 * Công cụ dòng lệnh (tools/*) đọc bằng fs qua tools/lib/read-content.ts, cùng quy ước khóa đường dẫn.
 */
import type { ContentDb } from '../contract/content';
import { registerBundle } from '../i18n';

const contentModules = import.meta.glob('/content/**/*.json', { eager: true, import: 'default' });
const localeModules = import.meta.glob('/locales/**/*.json', { eager: true, import: 'default' });

function strip(path: string): string {
  return path.replace(/^\//, '');
}

export function loadContent(): ContentDb {
  const files: Record<string, unknown> = {};
  for (const [path, mod] of Object.entries(contentModules)) files[strip(path)] = mod;
  return { files };
}

/** Đăng ký mọi gói chuỗi. Trả về danh sách key trùng giữa các tệp (phải rỗng). */
export function loadLocales(): { duplicates: string[] } {
  const seen = new Map<string, string>();
  const duplicates: string[] = [];
  for (const [path, mod] of Object.entries(localeModules)) {
    const m = /^\/locales\/([^/]+)\//.exec(path);
    if (!m) continue;
    const locale = m[1] as string;
    const entries = mod as Record<string, string>;
    for (const key of Object.keys(entries)) {
      const id = `${locale}:${key}`;
      if (seen.has(id)) duplicates.push(`${key} (${seen.get(id)} + ${path})`);
      else seen.set(id, path);
    }
    registerBundle(locale, entries);
  }
  return { duplicates };
}

/** Lấy các tệp theo tiền tố đường dẫn, ví dụ filesUnder(db, 'content/story/'). */
export function filesUnder(db: ContentDb, prefix: string): [string, unknown][] {
  return Object.entries(db.files).filter(([p]) => p.startsWith(prefix)).sort(([a], [b]) => a.localeCompare(b));
}
