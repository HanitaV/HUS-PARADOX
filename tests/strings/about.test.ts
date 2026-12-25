/** Màn Giới thiệu bỏ qua khóa chưa có chữ mà không báo gì (hasKey), nên một khóa gõ sai là mất cả dòng. */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = readFileSync('src/ui/about.ts', 'utf8');
const ui = JSON.parse(readFileSync('locales/vi/ui.json', 'utf8')) as Record<string, unknown>;
const text = (ui['entries'] ?? ui) as Record<string, unknown>;

describe('màn Giới thiệu', () => {
  it('mỗi mục hoặc đủ chữ hoặc chưa có gì (chờ CLB cung cấp); không chữ nào bị bỏ quên', () => {
    const used = new Set([...src.matchAll(/'(ui\.about\.[a-z_.]+)'/g)].map((m) => m[1] as string));
    expect(used.size).toBeGreaterThan(10);
    const part = (k: string): string => k.split('.').slice(0, 3).join('.');
    const begun = new Set([...used].filter((k) => k in text).map(part));
    expect(begun.size).toBeGreaterThanOrEqual(6);
    expect([...used].filter((k) => begun.has(part(k)) && !(k in text))).toEqual([]);
    const menu = readFileSync('src/ui/main-menu.ts', 'utf8');
    expect(Object.keys(text).filter((k) => k.startsWith('ui.about.') && !used.has(k) && !menu.includes(k))).toEqual([]);
  });
  it('tệp logo mà màn này trỏ tới có thật', () => {
    const file = /import\.meta\.glob<string>\('\/([^']+)'/.exec(src)?.[1];
    expect(file && existsSync(file), String(file)).toBe(true);
  });
});
