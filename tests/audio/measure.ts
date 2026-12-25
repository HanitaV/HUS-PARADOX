/** Đo âm đã dựng: đỉnh, độ to, độ dài, cao độ, số nhát, dạng đường bao. */
import { makeNoises, schedule, secondsOf, type Noises, type Patch, type PlayOptions } from '../../src/audio/patch';
import { SoftContext, asContext } from './soft-context';

export const RATE = 32000;
const cached = new Map<number, Noises>();
export function noisesFor(c: SoftContext): Noises {
  let n = cached.get(c.sampleRate);
  if (!n) cached.set(c.sampleRate, (n = makeNoises(asContext(c))));
  return n;
}
/** Một bản vá, chưa qua bàn trộn. */
export function render(p: Patch, o: PlayOptions = {}): Float32Array {
  const c = new SoftContext(RATE);
  schedule(asContext(c), c.destination as unknown as AudioNode, noisesFor(c), p, 0, o);
  return c.run(secondsOf(p, o.noteDur) + 0.05)[0];
}
export const peakOf = (x: Float32Array): number => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

/** Độ to: RMS lớn nhất trong cửa sổ 60 ms, sau khi bớt trầm (tai và loa nhỏ đều kém nghe dưới ~200 Hz). */
export function loudness(x: Float32Array, rate = RATE): number {
  const k = Math.exp((-2 * Math.PI * 200) / rate);
  const w = Math.round(rate * 0.06);
  let low = 0;
  let sum = 0;
  let best = 0;
  const sq = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const v = x[i] as number;
    low = low * k + v * (1 - k);
    sq[i] = (v - low) ** 2 + 0.05 * v * v;
    sum += (sq[i] as number) - (i >= w ? (sq[i - w] as number) : 0);
    best = Math.max(best, sum / w);
  }
  return Math.sqrt(best);
}

export interface Ear {
  /** Tần số mang nhiều năng lượng nhất (Hz). */
  pitch: number;
  /** Từ lúc bắt đầu tới khi còn dưới 5% đỉnh (giây). */
  seconds: number;
  /** Số nhát nghe tách nhau. */
  pulses: number;
  /** Đỉnh của nhát đầu nằm ở đâu: gõ (sắc), giữ, hay dâng. */
  shape: 'pluck' | 'hold' | 'swell';
  /** Thời điểm nhát cuối bắt đầu. */
  lastOnset: number;
}

export function listen(x: Float32Array, rate = RATE): Ear {
  const hop = Math.round(rate * 0.005);
  // Cửa sổ 15 ms: dài hơn một chu kỳ của nốt trầm nhất, để gợn sóng không bị đếm thành nhát.
  const env: number[] = [];
  for (let i = 0; i + hop <= x.length; i += hop) env.push(peakOf(x.subarray(i, i + 3 * hop)));
  const top = Math.max(...env);
  const over = env.map((v) => v / top);
  const end = over.reduce((last, v, i) => (v > 0.05 ? i + 1 : last), 0);

  // Nhát mới = vọt lên gấp rưỡi so với đáy gần nhất và tới ít nhất 25% đỉnh.
  const onsets: number[] = [];
  let valley = 0;
  let armed = true;
  let crest = 0;
  over.forEach((v, i) => {
    if (armed && v > 0.25 && v > valley * 1.6 + 0.05) { onsets.push(i); armed = false; crest = v; }
    if (!armed) { crest = Math.max(crest, v); if (v < crest * 0.55) { armed = true; valley = v; } } else valley = Math.min(valley, v);
  });
  const first = onsets[0] ?? 0;
  const stop = onsets[1] ?? end;
  const part = over.slice(0, stop);
  const max = Math.max(...part);
  const at = part.findIndex((v) => v > max * 0.9);
  const held = part.filter((v) => v > max * 0.6).length / Math.max(1, stop - first);
  const shape = at > stop * 0.35 && at * 0.005 > 0.05 ? 'swell' : held > 0.45 ? 'hold' : 'pluck';

  let pitch = 0;
  let best = 0;
  const n = Math.min(x.length, end * hop);
  for (let f = 60; f < 9000; f *= 1.03) {
    // Goertzel theo cửa sổ 30 ms rồi cộng năng lượng: không lệ thuộc pha giữa các nhát.
    const win = Math.round(rate * 0.03);
    const c = 2 * Math.cos((2 * Math.PI * f) / rate);
    let e = 0;
    for (let s = 0; s + win <= n; s += win) {
      let a = 0;
      let b = 0;
      for (let i = 0; i < win; i++) { const y = (x[s + i] as number) * Math.sin((Math.PI * i) / win) + c * a - b; b = a; a = y; }
      e += a * a + b * b - c * a * b;
    }
    if (e > best) { best = e; pitch = f; }
  }
  return { pitch, seconds: (end * hop) / rate, pulses: onsets.length, shape, lastOnset: ((onsets.at(-1) ?? 0) * hop) / rate };
}
