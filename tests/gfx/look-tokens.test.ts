/** token.json (bản bàn giao) và biến :root trong look.css phải là một; vài cặp màu phải đủ tương phản. */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const json = JSON.parse(readFileSync('docs/handoff/giao_dien/mau_tu_gpt/token.json', 'utf8')) as Record<string, Record<string, unknown>>;
const css = readFileSync('src/styles/look.css', 'utf8');
const vars = new Map([...(/:root \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '').matchAll(/(--[\w-]+): ([^;]+);/g)].map((m) => [m[1] as string, m[2] as string]));
const kebab = (k: string): string => k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const color = json['color'] as Record<string, string>;

it('mọi token có biến CSS cùng giá trị', () => {
  const want: [string, string][] = [];
  for (const [group, part] of Object.entries(json)) {
    if (group === 'meta') continue;
    for (const [k, v] of Object.entries(part)) {
      const name = `--${group}-${kebab(k)}`;
      if (group === 'type') { const t = v as { size: number; line: number; weight: number }; want.push([name, `${t.size}`], [`${name}-line`, `${t.line}`], [`${name}-weight`, `${t.weight}`]); }
      else if (group === 'font') want.push([name, `"${(v as { family: string }).family}", ${(v as { fallback: string }).fallback.split(', ').map((f) => (f.includes(' ') ? `"${f}"` : f)).join(', ')}`]);
      else if (group === 'shadow') want.push([name, String(v).replace(/(\d+(?:\.\d+)?)u\b/g, 'calc(var(--u) * $1)')]);
      else want.push([name, group === 'motion' && typeof v === 'number' ? `${v}ms` : String(v)]);
    }
  }
  expect(want.length).toBeGreaterThan(100);
  expect(want.filter(([n, v]) => vars.get(n) !== v)).toEqual([]);
});

const lum = (hex: string): number => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * ([0.2126, 0.7152, 0.0722][i] as number), 0);
const PAIRS: readonly (readonly [string, string, number])[] = [
  ['text', 'panel', 4.5], ['text', 'ink', 4.5], ['textMuted', 'ink', 4.5], ['textOnPaper', 'paper', 4.5], ['mutedOnPaper', 'paper', 4.5], ['mutedOnPaper', 'control', 4.5],
  ['textDisabled', 'control', 4.5], ['controlFocusText', 'controlFocus', 4.5], ['dangerOnPaper', 'paper', 4.5], ['accent', 'ink', 4.5], ['textOnPaper', 'tab', 4.5], ['notice', 'noticePlate', 4.5],
  ['controlBorder', 'control', 3], ['panelBorder', 'ink', 3], ['focusRing', 'ink', 3], ['controlFocus', 'paper', 3], ['hp', 'barTrack', 3], ['energy', 'barTrack', 3], ['slotLine', 'slot', 3],
];
it.each(PAIRS)('%s trên %s đạt %s:1', (a, b, min) => {
  const [x, y] = [lum(color[a] as string), lum(color[b] as string)];
  expect((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toBeGreaterThanOrEqual(min);
});
