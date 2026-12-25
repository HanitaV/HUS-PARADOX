import { describe, expect, it } from 'vitest';
import type { GfxEntry } from '../gfx/manifest';
import { GfxStore } from '../gfx/store';
import { castX, drawCast, type Extent } from './scene';

const entry = (file: string): GfxEntry => ({ file, render: 'strip', w: 10, h: 10, frames: 1, fps: 0, loop: true, anchor: [5, 10], flip: true });
type Args = Parameters<typeof drawCast>;
function setup(entries: Record<string, GfxEntry>): { draw: (id: string, talking: boolean) => ReturnType<typeof drawCast>; drawn: unknown[][] } {
  const store = new GfxStore<string, string>(entries, { load: async (f) => { if (f === 'bad') throw new Error('hỏng'); return f; }, size: () => [10, 10], cut: (f) => f, warn: () => undefined });
  const drawn: unknown[][] = [];
  const c = { drawImage: (...a: unknown[]) => drawn.push(a) } as unknown as Args[0];
  return { draw: (id, talking) => drawCast(c, [store] as unknown as Args[1], id, talking, 0), drawn };
}
const settle = (): Promise<void> => new Promise((r) => { setTimeout(r, 0); });

describe('người trong cảnh thoại', () => {
  it('đang nạp thì đợi, nạp xong thì vẽ dáng nói hoặc dáng đứng', async () => {
    const { draw, drawn } = setup({ 'cast/an/idle': entry('idle'), 'cast/an/talk': entry('talk') });
    expect(draw('an', true)).toBe('wait');
    expect(drawn).toEqual([]);
    await settle();
    expect([draw('an', true), draw('an', false)]).toEqual(['art', 'art']);
    expect(drawn).toEqual([['talk', -5, -10], ['idle', -5, -10]]);
  });
  it('thiếu dáng nói thì dùng dáng đứng', async () => {
    const { draw, drawn } = setup({ 'cast/an/idle': entry('idle') });
    draw('an', true); await settle();
    expect([draw('an', true), drawn[0]?.[0]]).toEqual(['art', 'idle']);
  });
  it('không có hình, tệp hỏng hay tắt lớp hình thì về hình cũ', async () => {
    const { draw } = setup({ 'cast/an/idle': entry('bad') });
    expect(draw('linh', false)).toBe('none');
    draw('an', false); await settle();
    expect(draw('an', false)).toBe('none');
    expect(drawCast({} as Args[0], null, 'an', false, 0)).toBe('none');
  });
});

describe('hàng người đông', () => {
  it('không ai thò ra ngoài khung thoại, kẻo lộ đáy phẳng của nửa người', () => {
    for (const n of [4, 5, 6]) {
      const ext = Array.from({ length: n }, (_, i): Extent => (i % 2 ? [-45, 38] : [-36, 52]));
      castX(ext).forEach((x, i) => {
        const [l, r] = ext[i] as Extent;
        const [a, b] = i < n / 2 ? [x + l, x + r] : [x - r, x - l];
        expect(a, `${n} người, người ${i}`).toBeGreaterThanOrEqual(16);
        expect(b, `${n} người, người ${i}`).toBeLessThanOrEqual(464);
      });
    }
  });
});
