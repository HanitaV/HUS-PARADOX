/**
 * Bản vá âm = dữ liệu thuần (content/audio/*.json). Tệp này đọc bản vá và dựng nút Web Audio.
 * Đường đi của mỗi lớp: nguồn → đường bao → lọc → bộ cộng hưởng → đầu ra.
 * Đường bao đứng TRƯỚC cộng hưởng: gõ một xung ngắn vào các bộ lọc hẹp thì chúng tự ngân như gỗ, kính, kim loại.
 */
export type Span = number | readonly [from: number, to: number];
export const SOURCES = ['sine', 'triangle', 'square', 'sawtooth', 'noise', 'crackle'] as const;

export interface Layer {
  src: (typeof SOURCES)[number];
  /** Tần số dao động (Hz), hoặc bội số của nốt khi bản vá là nhạc cụ (tuned). [đầu, cuối] = trượt. */
  f?: Span;
  /** Bắt đầu sau bao nhiêu giây. */
  at?: number;
  /** Độ dài nguồn (giây). Nhạc cụ có sus: đây là phần nhả sau khi nốt hết. */
  dur: number;
  gain: number;
  /** Lên (giây), giữ (giây); phần còn lại là tắt dần. */
  a?: number;
  h?: number;
  /** Nhạc cụ: giữ theo độ dài nốt. */
  sus?: boolean;
  filter?: { type: 'lowpass' | 'highpass' | 'bandpass'; f: Span; q?: number };
  /** Bộ cộng hưởng song song: [Hz, Q, độ lớn]. */
  res?: readonly (readonly [f: number, q: number, g: number])[];
  /** Rung cao độ [Hz, tỉ lệ], rung độ to [Hz, 0..1]. */
  vib?: readonly [number, number];
  trem?: readonly [number, number];
  /** Điều tần [bội số, chỉ số]. */
  fm?: readonly [number, number];
  /** Lặp: thời điểm từng nhát (giây) kèm bội số cao độ và độ to. */
  hits?: readonly (readonly [at: number, pitch: number, gain: number])[];
}

export interface Patch {
  /** Độ to chung của bản vá. */
  gain: number;
  /** 0 nền, 1 thường, 2 quan trọng, 3 tín hiệu nguy hiểm (không bao giờ bị cướp chỗ). */
  prio?: 0 | 1 | 2 | 3;
  tuned?: boolean;
  /** Nén nhạc xuống trong ngần này giây (im lặng cũng là một âm). */
  duck?: number;
  layers: readonly Layer[];
}

/** Âm dài nhất cho phép theo loại (giây). */
export const MAX_SECONDS = { signal: 0.6, sfx: 1.6, story: 4 } as const;

const from = (s: Span): number => (typeof s === 'number' ? s : s[0]);
const to = (s: Span): number => (typeof s === 'number' ? s : s[1]);
/** Thời gian bộ lọc hẹp ngân xuống −60 dB. */
const ringOf = (l: Layer): number => Math.max(0, ...(l.res ?? []).map(([f, q]) => (2.2 * q) / f));

export function secondsOf(p: Patch, noteDur = 0): number {
  return Math.max(0, ...p.layers.map((l) => {
    const last = Math.max(0, ...(l.hits ?? []).map((h) => h[0]));
    return (l.at ?? 0) + last + l.dur + (l.sus ? noteDur : 0) + ringOf(l);
  }));
}

/** Số giọng (nguồn phát) mà bản vá cần. */
export const voicesOf = (p: Patch): number => p.layers.reduce((n, l) => n + (l.hits?.length ?? 1), 0);

/** Danh sách lỗi của một bản vá; rỗng = hợp lệ. */
export function checkPatch(p: Patch): string[] {
  const bad: string[] = [];
  const need = (ok: boolean, why: string) => { if (!ok) bad.push(why); };
  need(p.gain > 0 && p.gain <= 8, `gain ${p.gain}`);
  p.layers.forEach((l, i) => {
    const say = (s: string) => `layer ${i}: ${s}`;
    const noisy = l.src === 'noise' || l.src === 'crackle';
    need(SOURCES.includes(l.src), say(`src ${l.src}`));
    need(l.dur > 0, say('dur'));
    need(l.gain > 0, say('gain'));
    need((l.a ?? 0) >= 0 && (l.h ?? 0) >= 0 && (l.sus === true || (l.a ?? 0) + (l.h ?? 0) < l.dur), say('a + h >= dur'));
    need(noisy || (l.f !== undefined && from(l.f) > 0 && to(l.f) > 0), say('f'));
    if (!p.tuned && l.f !== undefined) need(from(l.f) >= 20 && to(l.f) >= 20 && Math.max(from(l.f), to(l.f)) <= 12000, say('f range'));
    if (l.filter) need(from(l.filter.f) >= 20 && to(l.filter.f) >= 20 && Math.max(from(l.filter.f), to(l.filter.f)) <= 14000, say('filter f'));
    for (const [f, q, g] of l.res ?? []) need(f >= 20 && f <= 12000 && q > 0 && g > 0, say('res'));
    if (l.hits) need(l.hits.length > 0 && l.hits.length <= 24 && l.hits.every(([t, m, g]) => t >= 0 && m > 0 && g > 0), say('hits'));
  });
  return bad;
}

/** mulberry32: mọi thứ ngẫu nhiên trong âm thanh đều có seed. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Noises { noise: AudioBuffer; crackle: AudioBuffer }

/** noise: nhiễu trắng (hơi, gió, băng rè). crackle: xung thưa không đều (giấy, bụi phấn). */
export function makeNoises(ctx: BaseAudioContext): Noises {
  const len = ctx.sampleRate * 2;
  const noise = ctx.createBuffer(1, len, ctx.sampleRate);
  const crackle = ctx.createBuffer(1, len, ctx.sampleRate);
  const a = noise.getChannelData(0);
  const b = crackle.getChannelData(0);
  const rnd = seeded(2359);
  let grain = 0;
  for (let i = 0; i < len; i++) {
    const x = rnd() * 2 - 1;
    a[i] = x;
    if (rnd() < 260 / ctx.sampleRate) grain = 0.2 + rnd() * 0.8;
    b[i] = x * grain;
    grain *= 1 - 900 / ctx.sampleRate;
  }
  return { noise, crackle };
}

export interface PlayOptions {
  /** Nhạc cụ: tần số nốt, tần số trượt tới, độ dài nốt (giây). */
  freq?: number;
  freqTo?: number;
  noteDur?: number;
  gain?: number;
  /** Lệch cao độ nhẹ để tiếng lặp lại không y hệt. */
  pitch?: number;
}

/** Lên lịch một bản vá tại thời điểm t. Trả về giây kết thúc. */
export function schedule(ctx: BaseAudioContext, out: AudioNode, noises: Noises, p: Patch, t: number, o: PlayOptions = {}): number {
  const top = ctx.sampleRate * 0.45;
  const pitch = o.pitch ?? 1;
  const base = p.tuned ? (o.freq ?? 440) : pitch;
  const slide = p.tuned ? (o.freqTo ?? base) / base : 1;
  const hz = (x: number) => Math.min(top, Math.max(20, x));
  const sweep = (param: AudioParam, a: number, b: number, t0: number, t1: number) => {
    param.setValueAtTime(hz(a), t0);
    if (a !== b) param.exponentialRampToValueAtTime(hz(b), t1);
  };

  for (const l of p.layers) {
    // Lọc và cộng hưởng dùng chung cho mọi nhát của lớp.
    let into: AudioNode = out;
    const first = t + (l.at ?? 0);
    const last = first + Math.max(0, ...(l.hits ?? []).map((h) => h[0])) + l.dur + (l.sus ? (o.noteDur ?? 0) : 0);
    if (l.res) {
      const sum = ctx.createGain();
      for (const [f, q, g] of l.res) {
        const bp = ctx.createBiquadFilter();
        const amp = ctx.createGain();
        bp.type = 'bandpass';
        bp.frequency.value = hz(f * pitch);
        bp.Q.value = q;
        amp.gain.value = g;
        sum.connect(bp).connect(amp).connect(into);
      }
      into = sum;
    }
    if (l.filter) {
      const lp = ctx.createBiquadFilter();
      lp.type = l.filter.type;
      lp.Q.value = l.filter.q ?? 0.8;
      sweep(lp.frequency, from(l.filter.f) * pitch, to(l.filter.f) * pitch, first, last);
      lp.connect(into);
      into = lp;
    }
    if (l.trem) {
      const [rate, depth] = l.trem;
      const amp = ctx.createGain();
      const lfo = ctx.createOscillator();
      const d = ctx.createGain();
      amp.gain.value = 1 - depth / 2;
      lfo.frequency.value = rate;
      d.gain.value = depth / 2;
      lfo.connect(d).connect(amp.gain);
      lfo.start(first);
      lfo.stop(last);
      amp.connect(into);
      into = amp;
    }
    for (const [at, mul, g] of l.hits ?? [[0, 1, 1] as const]) {
      const start = first + at;
      const attack = Math.max(0.001, l.a ?? 0.002);
      const hold = l.sus ? Math.max(0, (o.noteDur ?? 0) - attack) : (l.h ?? 0);
      const end = start + (l.sus ? Math.max(attack, o.noteDur ?? 0) : 0) + l.dur;
      const peak = l.gain * p.gain * g * (o.gain ?? 1);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(peak, start + attack);
      if (hold > 0) env.gain.setValueAtTime(peak, start + attack + hold);
      env.gain.exponentialRampToValueAtTime(peak * 0.001, end);
      env.connect(into);
      if (l.src === 'noise' || l.src === 'crackle') {
        const src = ctx.createBufferSource();
        src.buffer = noises[l.src];
        src.loop = true;
        src.connect(env);
        // Mỗi thời điểm lấy một khúc nhiễu khác, vẫn tất định theo thời gian phát.
        src.start(start, (start * 0.37) % 1.9);
        src.stop(end);
      } else {
        const osc = ctx.createOscillator();
        osc.type = l.src;
        const f0 = from(l.f ?? 1) * base * mul;
        sweep(osc.frequency, f0, to(l.f ?? 1) * base * mul * slide, start, end);
        for (const [rate, amount] of [l.vib ? [l.vib[0], l.vib[1] * f0] : null, l.fm ? [l.fm[0] * f0, l.fm[1] * l.fm[0] * f0] : null].filter((x) => x !== null) as [number, number][]) {
          const lfo = ctx.createOscillator();
          const d = ctx.createGain();
          lfo.frequency.value = Math.min(top, rate);
          d.gain.value = amount;
          lfo.connect(d).connect(osc.frequency);
          lfo.start(start);
          lfo.stop(end);
        }
        osc.connect(env);
        osc.start(start);
        osc.stop(end);
      }
    }
  }
  return t + secondsOf(p, o.noteDur);
}
