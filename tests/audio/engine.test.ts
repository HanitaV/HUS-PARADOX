import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SimEvent } from '../../src/contract/sim';
import { AudioEngine, MAX_VOICES } from '../../src/audio/audio';
import { CEILING, softCurve } from '../../src/audio/mixer';
import { MUSIC } from '../../src/audio/music';
import { simAudio } from '../../src/audio/sim-audio';
import { SFX } from '../../src/audio/sounds';
import { peakOf } from './measure';
import { SoftContext, asContext } from './soft-context';

const rms = (x: Float32Array, a = 0, b = x.length) => Math.sqrt(x.subarray(a, b).reduce((s, v) => s + v * v, 0) / (b - a));
const RATE = 16000;

/** Bộ máy thật trên AudioContext giả; đồng hồ 100 ms của nhạc chạy theo thời gian đã dựng. */
function engine() {
  const press: (() => void)[] = [];
  vi.stubGlobal('addEventListener', (_: string, f: () => void) => press.push(f));
  let made = 0;
  const ctx = new SoftContext(RATE);
  const audio = new AudioEngine(() => { made++; return asContext(ctx); });
  let ticked = 0;
  const run = (s: number, each?: (t: number) => void) => ctx.run(s, (t) => {
    if (t - ticked >= 0.1) { ticked = t; vi.advanceTimersByTime(100); }
    each?.(t);
  });
  return { audio, ctx, run, press: () => press[0]?.(), made: () => made };
}
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('AudioEngine', () => {
  it('không đụng AudioContext trước thao tác đầu tiên; nhạc đã yêu cầu thì đợi rồi mới chơi', () => {
    const e = engine();
    e.audio.setMusic('hamic', 2);
    e.audio.play('parry');
    e.audio.heat();
    expect(e.made()).toBe(0);
    e.press();
    e.press();
    expect(e.made()).toBe(1);
    expect(rms(e.run(1.5)[0])).toBeGreaterThan(0.001);
  });
  it('trình duyệt không có âm thanh thì chỉ cảnh báo, không ném lỗi', () => {
    let go = () => {};
    vi.stubGlobal('addEventListener', (_: string, f: () => void) => { go = f; });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const audio = new AudioEngine(() => { throw new Error('no audio'); });
    go();
    go();
    audio.play('parry');
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
  it('lúc hỗn loạn nhất, âm lượng tối đa: đỉnh sau trộn không quá trần và số giọng có giới hạn', () => {
    const e = engine();
    e.press();
    e.audio.setVolumes({ master: 1, music: 1, sfx: 1 });
    e.audio.setMusicState({ tension: 1, phase: 2 });
    e.audio.setMusic('trum_xs');
    const loud = ['explode', 'hit_heavy', 'parry', 'guard_break', 'ultimate', 'quake', 'ko', 'sig.unblockable', 'sig.certain', 'phase', 'xs_pulse', 'tag_emergency'];
    let k = 0;
    let most = 0;
    let next = 0;
    const [l, r] = e.run(3, (t) => {
      if (t < next) return;
      next = t + 0.035;
      e.audio.play(loud[k++ % loud.length] as string);
      most = Math.max(most, e.audio.voiceCount);
    });
    expect(Math.max(peakOf(l), peakOf(r))).toBeLessThanOrEqual(CEILING + 1e-6);
    expect(peakOf(l)).toBeGreaterThan(0.3);
    expect(most).toBeLessThanOrEqual(MAX_VOICES);
    expect(most).toBeGreaterThan(MAX_VOICES / 2);
  }, 60000);
  it('đường chặn đỉnh: đơn điệu, đối xứng, không vượt trần', () => {
    const c = softCurve();
    expect(peakOf(c)).toBeLessThanOrEqual(CEILING + 1e-6);
    for (let i = 1; i < c.length; i++) expect(c[i]!).toBeGreaterThanOrEqual(c[i - 1]!);
    expect(c[0]).toBeCloseTo(-CEILING, 5);
  });
  it('tín hiệu nguy hiểm vẫn kêu khi đã hết giọng', () => {
    const e = engine();
    e.press();
    for (const id of ['quake', 'explode', 'break', 'glass', 'catalyst', 'trap', 'wave', 'xs_copies', 'xs_recount', 'xs_merge', 'echo', 'wall_up', 'ds_phase', 'ds_squeeze', 'gt_phase', 'knock']) e.audio.play(id);
    const before = e.ctx.started;
    e.audio.play('sig.unblockable');
    expect(e.ctx.started).toBeGreaterThan(before);
    expect(e.audio.voiceCount).toBeLessThanOrEqual(MAX_VOICES);
  });
  it('nhạc lùi xuống khi có tín hiệu rồi trở lại', () => {
    const level = (signal: boolean) => {
      const e = engine();
      e.audio.setVolumes({ master: 0.5, music: 1, sfx: 0 });
      e.audio.setMusic('lop_1993');
      e.press();
      e.run(4);
      if (signal) e.audio.play('sig.parryable');
      const [x] = e.run(3);
      return [rms(x, RATE * 0.1, RATE * 0.5), rms(x, RATE * 2, RATE * 3)] as const;
    };
    const [calmNow, calmLater] = level(false);
    const [now, later] = level(true);
    expect(now / calmNow).toBeLessThan(0.6);
    expect(later / calmLater).toBeGreaterThan(0.9);
  }, 60000);
  it('ba thanh âm lượng tách nhau; tổng bằng 0 thì câm', () => {
    const level = (v: Partial<{ master: number; music: number; sfx: number }>) => {
      const e = engine();
      e.audio.setVolumes(v);
      e.audio.setMusic('hamic');
      e.press();
      e.run(0.4);
      e.audio.play('explode');
      return rms(e.run(1)[0]);
    };
    expect(level({ master: 0 })).toBeLessThan(1e-4);
    expect(level({ music: 0, sfx: 0 })).toBeLessThan(1e-4);
    expect(level({ music: 0 })).toBeGreaterThan(0.01);
    expect(level({ sfx: 0 })).toBeGreaterThan(0.002);
  }, 60000);
  it('mono: hai tai như nhau; giảm chói: bớt dải cao; máu thấp: nhạc tối lại', () => {
    const go = (set: (a: AudioEngine) => void) => {
      const e = engine();
      e.audio.setMusic('duong_truyen');
      set(e.audio);
      e.press();
      return e.run(3);
    };
    const [l, r] = go(() => {});
    expect(rms(l.map((v, i) => v - r[i]!))).toBeGreaterThan(1e-3);
    const [ml, mr] = go((a) => a.setMono(true));
    expect(peakOf(ml.map((v, i) => v - mr[i]!))).toBeLessThan(1e-6);
    const high = (x: Float32Array) => rms(x.map((v, i) => v - (x[i - 1] ?? 0)), RATE);
    expect(high(go((a) => a.setSoft(true))[0])).toBeLessThan(high(l) * 0.9);
    expect(high(go((a) => a.setMusicState({ hp: 0.1 }))[0])).toBeLessThan(high(l) * 0.8);
  }, 60000);
  it('đổi cảnh nhạc, gọi lặp không chơi lại từ đầu, giao tranh bật lớp căng thẳng', () => {
    const count = (hot: boolean) => {
      const e = engine();
      e.press();
      e.audio.setTheme('t1');
      if (hot) e.audio.heat();
      e.run(2, () => e.audio.setTheme('t1'));
      return e.ctx.started;
    };
    const calm = count(false);
    expect(calm).toBeGreaterThan(5);
    expect(calm).toBeLessThan(60);
    expect(count(true)).toBeGreaterThan(calm);
  });
});

describe('sự kiện sim → tiếng', () => {
  it('mỗi telegraph phát đúng tín hiệu của nó, cue và sự kiện trùng tên chỉ kêu một lần', () => {
    const played: string[] = [];
    const state: object[] = [];
    let heat = 0;
    const audio = { play: (id: string) => played.push(id), setMusicState: (s: object) => state.push(s), heat: () => heat++ } as unknown as AudioEngine;
    const captions = { show: () => {} } as unknown as Parameters<typeof simAudio>[1];
    const play = simAudio(audio, captions, new Set(['cue.sim.parry']));
    play([
      { type: 'telegraph', tick: 1, signal: 'sig.unblockable', sourceDefId: 'x' },
      { type: 'parry', tick: 1, byId: 1, againstId: 2, x: 0, y: 0 },
      { type: 'cue', tick: 1, cueId: 'cue.sim.parry' },
      { type: 'phase', tick: 1, bossId: 'boss.gt', phase: 2 },
    ] satisfies SimEvent[]);
    expect(played).toEqual(['sig.unblockable', 'parry', 'phase']);
    expect(state.at(-1)).toEqual({ phase: 2 });
    expect(heat).toBe(1);
  });
  it('dữ liệu âm chỉ có tham số: không tệp thu, không nhắc tới giọng của Hà', () => {
    const text = JSON.stringify([SFX, MUSIC]);
    expect(text).not.toMatch(/\.(mp3|ogg|wav|m4a|webm)|https?:|voice\.|"ha"/i);
  });
});
