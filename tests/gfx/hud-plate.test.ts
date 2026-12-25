/** Chữ nổi trên cảnh phải đọc được trên cả nền sáng lẫn nền tối: màu chữ so với tấm --hud-plate đã pha với nền. */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const css = readFileSync('src/styles/main.css', 'utf8');
type C = readonly number[];
const hex = (s: string): C => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const lum = (c: C): number => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * ([0.2126, 0.7152, 0.0722][i] as number), 0);
const ratio = (a: C, b: C): number => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const name = (id: string): string => (new RegExp(`--${id}: (#[0-9a-f]{6})`).exec(css) as RegExpExecArray)[1] as string;

it('chữ HUD trên tấm nền đạt 4,5:1 ở nền trắng nhất và nền đêm', () => {
  const m = /--hud-plate: rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/.exec(css) as RegExpExecArray;
  const plate = m.slice(1, 4).map(Number);
  const a = Number(m[4]);
  const colors = [...['paper', 'paper-2', 'red', 'gold', 'cyan'].map(name), '#e6cbff', '#bdb5a0'];
  for (const back of ['#fff9e6', '#11131c']) {
    const under = plate.map((v, i) => v * a + (hex(back)[i] as number) * (1 - a));
    for (const c of colors) expect(ratio(hex(c), under), `${c} trên ${back}`).toBeGreaterThanOrEqual(4.5);
  }
});
