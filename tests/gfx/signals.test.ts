import { describe, expect, it } from 'vitest';
import type { EntityView, SignalId, SimSnapshot, TelegraphView } from '../../src/contract/sim';
import { GfxStore } from '../../src/gfx/store';
import type { Palette } from '../../src/render/palette';
import { Moments, MOMENT_TICKS } from '../../src/render/moments';
import { drawTelegraph, SignalClock, type SignalArt } from '../../src/render/signals';

const hot = (c: number): boolean => [0, 36, 66, 90].some((b) => c >= b && c < b + 12);
describe('nhịp tín hiệu', () => {
  it('tick = 90 - ticksLeft, kẹp từ 0; đòn nổ rơi đúng nhịp cuối', () => {
    const k = new SignalClock();
    const at = (tick: number, ticksLeft: number): number => { k.update(tick, [{ signal: 'sig.strike', ticksLeft }], false); return k.at('sig.strike'); };
    expect([at(1, 130), at(41, 90), at(77, 54), at(131, 0)]).toEqual([0, 0, 36, 90]);
  });
  it('giảm chớp: luôn khung 0', () => {
    const k = new SignalClock();
    for (let t = 0; t < 90; t++) { k.update(t, [{ signal: 'sig.zone', ticksLeft: 90 - t }], true); expect(k.at('sig.zone')).toBe(0); expect(k.at('sig.objective')).toBe(0); }
  });
  it('cùng loại thì cùng pha theo cái gấp nhất', () => {
    const k = new SignalClock();
    k.update(5, [{ signal: 'sig.strike', ticksLeft: 70 }, { signal: 'sig.strike', ticksLeft: 40 }], false);
    expect(k.at('sig.strike')).toBe(50);
  });
  it('đông tín hiệu lệch pha: không quá 3 nhịp trong 60 tick bất kỳ', () => {
    const ids: SignalId[] = ['sig.strike', 'sig.unblockable', 'sig.parryable', 'sig.zone', 'sig.certain', 'sig.probable'];
    const k = new SignalClock();
    const was = new Map<SignalId, boolean>();
    const flashes: number[] = [];
    for (let t = 0; t < 3000; t++) {
      const list = ids.map((signal, i) => ({ signal, ticksLeft: 90 - ((t * (1 + (i % 2) * 0.5) + i * 17) % 100) }));
      k.update(t, list, false);
      for (const id of ids) {
        const now = hot(k.at(id));
        if (now && was.get(id) === false && t - (flashes.at(-1) ?? -99) > 3) flashes.push(t);
        was.set(id, now);
      }
    }
    expect(flashes.length).toBeGreaterThan(50);
    for (const t of flashes) expect(flashes.filter((f) => f >= t && f < t + 60).length).toBeLessThanOrEqual(3);
  });
});

describe('độ đậm của vùng báo', () => {
  /** Mọi globalAlpha mà một lần vẽ đặt. */
  const alphas = (stores: SignalArt['stores'], tick: number): number[] => {
    const seen: number[] = [];
    const c = new Proxy({}, { get: () => () => undefined, set: (_, k, v) => { if (k === 'globalAlpha') seen.push(v as number); return true; } }) as unknown as CanvasRenderingContext2D;
    const t = { id: 1, shape: 'rect', x: 0, y: 0, w: 20, h: 20, style: 'pulse', signal: 'sig.zone', ticksLeft: 60, ticksTotal: 90 } as unknown as TelegraphView;
    drawTelegraph(c, t, tick, { signal: () => '#fff', ink: '#000' } as unknown as Palette, false, { stores, clock: new SignalClock() });
    return seen;
  };
  it('có kho hình mà tệp tín hiệu thiếu hoặc hỏng thì đậm nhạt y như khi tắt lớp hình', async () => {
    const make = (file: string): SignalArt['stores'] => [new GfxStore<string, string>({ 'signal/sig.zone': { file, render: 'strip', w: 1, h: 1, frames: 1, fps: 0, loop: true, anchor: [0, 0], flip: false } }, {
      load: async (f) => { if (f === 'bad') throw new Error('hỏng'); return f; }, size: () => [1, 1], cut: (f) => f, warn: () => undefined })] as unknown as SignalArt['stores'];
    const [bad, good] = [make('bad'), make('ok')];
    alphas(bad, 7); alphas(good, 7);
    await new Promise((r) => { setTimeout(r, 0); });
    for (const tick of [7, 19, 33]) {
      expect(alphas([], tick)).toEqual(alphas(null, tick));
      expect(alphas(bad, tick)).toEqual(alphas(null, tick));
    }
    expect(alphas(good, 7)).not.toEqual(alphas(null, 7));
  });
});

describe('khoảnh khắc', () => {
  const ent = (id: number, defId: string, state: string, flags = 0): EntityView => ({ id, kind: 'fighter', defId, team: 0, x: 0, y: 0, w: 14, h: 30, facing: 1, state, stateTick: 2, flags, colorKey: '' }) as EntityView;
  const snap = (tick: number, ...entities: EntityView[]): SimSnapshot => ({ tick, entities }) as unknown as SimSnapshot;
  it('đổi người: người vào có tag_in, người ra để lại tag_out, hết hạn thì thôi', () => {
    const m = new Moments();
    m.events([{ type: 'tag', tick: 10, team: 0, from: 'an', to: 'linh', variant: 'normal' }]);
    const into = ent(2, 'linh', 'idle');
    m.update(snap(9, ent(1, 'an', 'run')), snap(10, into));
    expect(m.of(into, 12)).toEqual({ state: 'tag_in', tick: 2 });
    expect(m.of(ent(2, 'linh', 'move:move.linh.attack:startup'), 12)).toBeNull();
    expect(m.gone(12)[0]).toMatchObject({ tick: 2, view: { defId: 'an' } });
    m.update(snap(10, into), snap(10 + MOMENT_TICKS.tag_in, into));
    expect([m.of(into, 24), m.gone(24)]).toEqual([null, []]);
  });
  it('gục rồi đứng dậy; cửa sổ đỡ đúng lúc', () => {
    const m = new Moments();
    m.update(snap(1, ent(1, 'an', 'ko')), snap(1, ent(1, 'an', 'ko')));
    m.update(snap(1, ent(1, 'an', 'ko')), snap(2, ent(1, 'an', 'idle')));
    expect(m.of(ent(1, 'an', 'idle'), 5)).toEqual({ state: 'getup', tick: 3 });
    expect(m.of(ent(1, 'an', 'guard', 1 << 2), 5)?.state).toBe('parry');
  });
});
