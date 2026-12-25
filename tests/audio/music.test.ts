import { describe, expect, it } from 'vitest';
import type { RoomTheme } from '../../src/contract/content';
import { MUSIC, sceneForTheme } from '../../src/audio/music';
import { checkPatch } from '../../src/audio/patch';
import { BEATS, checkScene, compile, loopSeconds, motifFor, type Scene } from '../../src/audio/score';

const THEMES: Record<RoomTheme, true> = { hamic: true, t1: true, t5: true, archive: true, print1995: true, signal: true, cache: true, class1993: true, farewell1995: true, gt: true, ds: true, xs: true };
const scenes = Object.entries(MUSIC.scenes);
const scene = (id: string) => MUSIC.scenes[id] as Scene;
const partNotes = (s: Scene, kind: string, cycle = 0) => compile(s, 0, cycle).filter((n) => s.parts[n.part]?.kind === kind);

describe('nhạc', () => {
  it('mọi theme và màn kết có cảnh nhạc; mọi cảnh, nhạc cụ hợp lệ', () => {
    for (const t of [...Object.keys(THEMES), 'ending']) expect(MUSIC.scenes[sceneForTheme(t) ?? ''], t).toBeDefined();
    expect(scenes.flatMap(([id, s]) => checkScene(s, MUSIC.instruments).map((e) => `${id}: ${e}`))).toEqual([]);
    expect(Object.entries(MUSIC.instruments).flatMap(([id, p]) => checkPatch(p).map((e) => `${id}: ${e}`))).toEqual([]);
  });
  it('tất định: cùng đầu vào thì cùng nốt; khác seed hoặc khác lượt thì khác', () => {
    for (const [, s] of scenes) expect(compile(s, 3, 2)).toEqual(compile(structuredClone(s), 3, 2));
    const xs = scene('trum_xs');
    expect(compile({ ...xs, seed: xs.seed + 1 })).not.toEqual(compile(xs));
    expect(compile(xs, 0, 1)).not.toEqual(compile(xs, 0, 0));
  });
  it('vòng dài 12–40 giây, không quá 24 nốt chồng nhau', () => {
    for (const [id, s] of scenes) {
      expect(loopSeconds(s), id).toBeGreaterThanOrEqual(12);
      expect(loopSeconds(s), id).toBeLessThanOrEqual(40);
      const notes = compile(s);
      expect(Math.max(...notes.map((n) => notes.filter((m) => m.t <= n.t && m.t + m.dur > n.t).length)), id).toBeLessThanOrEqual(24);
    }
  });
  it('cảnh đánh nhau có lớp căng thẳng, trùm có lớp pha hai', () => {
    for (const [id, s] of scenes) if (id !== 'ket') expect(s.parts.some((p) => p.when === 'tension'), id).toBe(true);
    for (const id of ['trum_gt', 'trum_ds', 'trum_xs']) expect(scene(id).parts.some((p) => p.when === 'phase2'), id).toBe(true);
    const last = scene(sceneForTheme('tcc') ?? '').parts;
    expect(['base', 'phase2', 'phase3', 'phase4'].map((w) => last.find((p) => p.when === w && p.kind !== 'chords')?.kind)).toEqual(['gliss', 'stack', 'fall', 'notes']);
  });
});

describe('mô-típ ba môn', () => {
  it('Giải tích: mỗi lượt trượt đi đúng nửa quãng còn lại, không chạm đích', () => {
    const s = scene('trum_gt');
    const g = partNotes(s, 'gliss').filter((n) => n.part === s.parts.findIndex((p) => p.kind === 'gliss')).slice(0, 3);
    const size = g.map((n) => Math.abs(12 * Math.log2(n.freqTo / n.freq)));
    expect(size[1]! / size[0]!).toBeCloseTo(0.5, 5);
    expect(size[2]! / size[1]!).toBeCloseTo(0.5, 5);
    expect(size[2]).toBeGreaterThan(0.5);
  });
  it('Đại số tuyến tính: mọi chồng nốt đối xứng qua trục', () => {
    const s = scene('trum_ds');
    const at = new Map<string, number[]>();
    for (const n of partNotes(s, 'stack')) at.set(`${n.part}:${n.t}`, [...(at.get(`${n.part}:${n.t}`) ?? []), Math.log2(n.freq)]);
    for (const xs of at.values()) {
      xs.sort((a, b) => a - b);
      expect(xs.length % 2).toBe(1);
      const mid = xs[(xs.length - 1) / 2] as number;
      xs.forEach((x, i) => expect(x + (xs[xs.length - 1 - i] as number)).toBeCloseTo(2 * mid, 6));
    }
  });
  it('Xác suất thống kê: phách thứ tư luôn trống, cao độ dồn quanh giữa', () => {
    const s = scene('trum_xs');
    const beat = 60 / s.bpm;
    const rhythm = compile(s).filter((n) => ['fall', 'beat'].includes(s.parts[n.part]!.kind));
    expect(rhythm.filter((n) => (Math.round((n.t / beat) * 1000) / 1000) % BEATS >= BEATS - 1)).toEqual([]);
    const i = s.parts.findIndex((p) => p.kind === 'fall');
    const f = Array.from({ length: 40 }, (_, c) => compile(s, 0, c).filter((n) => n.part === i)).flat().map((n) => 12 * Math.log2(n.freq));
    const mean = f.reduce((a, b) => a + b, 0) / f.length;
    const sd = Math.sqrt(f.reduce((a, b) => a + (b - mean) ** 2, 0) / f.length);
    expect(f.filter((x) => Math.abs(x - mean) < sd).length / f.length).toBeGreaterThan(0.58);
  });
});

describe('câu 23:59', () => {
  it('vòng đầu là bậc 2-3-5-9', () => expect(motifFor(0).map((n) => n[1])).toEqual([2, 3, 5, 9]));
  it('mỗi vòng lệch đúng một chi tiết so với vòng trước, không bao giờ lệch quá xa', () => {
    for (let n = 1; n <= 60; n++) {
      const a = motifFor(n - 1);
      const b = motifFor(n);
      expect(b.filter((x, i) => x[0] !== a[i]![0] || x[1] !== a[i]![1]).length, `loop ${n}`).toBe(1);
      b.forEach((x, i) => {
        expect(Math.abs(x[1] - [2, 3, 5, 9][i]!)).toBeLessThanOrEqual(2);
        expect(x[0] - i).toBeLessThanOrEqual(0.5);
      });
    }
  });
  it('HAMIC phát câu ấy theo số vòng; màn kết trả nó về đúng nốt gốc rồi về chủ âm', () => {
    expect(compile(scene('hamic'), 4)).not.toEqual(compile(scene('hamic'), 3));
    const end = scene('ket').parts.find((p) => p.id === 'cau_ve_nha');
    const degrees = end?.kind === 'notes' ? end.notes.map((n) => n[1]) : [];
    expect(degrees.slice(0, 4)).toEqual([2, 3, 5, 9]);
    expect(degrees.at(-1)).toBe(8);
  });
});
