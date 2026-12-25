/**
 * AudioContext giả nhưng TÍNH RA MẪU THẬT (Node không có OfflineAudioContext): đủ các nút mà src/audio dùng,
 * kéo theo khối 128 mẫu như đặc tả. Nhờ vậy phép thử đo đúng đường mã game chạy, không đo một bản chép lại.
 * Bộ nén là mô hình gần đúng của Web Audio (có bù độ lợi), dao động không khử răng cưa.
 */
const BLOCK = 128;
type Ev = { k: 'set' | 'lin' | 'exp' | 'target'; v: number; t: number; tau: number };
type Buf = Float32Array[] | null;

export class Param {
  private events: Ev[] = [];
  private base: number;
  readonly inputs: Node_[] = [];
  /** Trạng thái khi đọc tuần tự theo thời gian. */
  private i = 0;
  private cur: number;
  private from = 0;
  private fromT = 0;
  constructor(v: number) { this.base = v; this.cur = v; this.from = v; }
  get value(): number { return this.cur; }
  set value(v: number) { this.base = v; this.cur = v; this.from = v; }
  private add(e: Ev): void {
    if (!Number.isFinite(e.v) || !Number.isFinite(e.t)) throw new Error('non-finite automation');
    if (e.k === 'exp' && e.v <= 0) throw new Error('exponential ramp to <= 0');
    let j = this.events.length;
    while (j > this.i && (this.events[j - 1] as Ev).t > e.t) j--;
    this.events.splice(j, 0, e);
  }
  setValueAtTime(v: number, t: number): this { this.add({ k: 'set', v, t, tau: 0 }); return this; }
  linearRampToValueAtTime(v: number, t: number): this { this.add({ k: 'lin', v, t, tau: 0 }); return this; }
  exponentialRampToValueAtTime(v: number, t: number): this { this.add({ k: 'exp', v, t, tau: 0 }); return this; }
  setTargetAtTime(v: number, t: number, tau: number): this { this.add({ k: 'target', v, t, tau }); return this; }
  cancelScheduledValues(t: number): this {
    this.events = this.events.filter((e, j) => j < this.i || e.t < t);
    return this;
  }
  /** Giá trị nội tại tại t (t không giảm). */
  at(t: number): number {
    for (;;) {
      const e = this.events[this.i];
      if (!e || e.t > t) break;
      if (e.k === 'target') this.from = this.before(e.t);
      else this.from = e.v;
      this.fromT = e.t;
      this.i++;
    }
    return (this.cur = this.before(t));
  }
  private before(t: number): number {
    const prev = this.events[this.i - 1];
    const next = this.events[this.i];
    if (next && (next.k === 'lin' || next.k === 'exp') && prev?.k !== 'target') {
      const x = Math.min(1, Math.max(0, (t - this.fromT) / Math.max(1e-9, next.t - this.fromT)));
      return next.k === 'lin' ? this.from + (next.v - this.from) * x : this.from * (next.v / this.from) ** x;
    }
    if (prev?.k === 'target') return prev.v + (this.from - prev.v) * Math.exp(-(t - this.fromT) / Math.max(1e-6, prev.tau));
    return prev ? this.from : this.base;
  }
  get steady(): boolean { return this.inputs.length === 0 && this.i >= this.events.length && this.events[this.i - 1]?.k !== 'target'; }
}

export abstract class Node_ {
  channelCount = 2;
  channelCountMode = 'max';
  readonly inputs = new Set<Node_>();
  readonly outs = new Set<Node_ | Param>();
  private block = -1;
  private cache: Buf = null;
  constructor(readonly ctx: SoftContext) {}
  connect<T extends Node_ | Param>(to: T): T {
    if (to instanceof Param) to.inputs.push(this);
    else to.inputs.add(this);
    this.outs.add(to);
    return to;
  }
  disconnect(): void {
    for (const o of this.outs) if (o instanceof Node_) o.inputs.delete(this);
    this.outs.clear();
  }
  pull(block: number): Buf {
    if (this.block !== block) {
      this.block = block;
      this.cache = this.process(this.mix(block), (block * BLOCK) / this.ctx.sampleRate, block);
    }
    return this.cache;
  }
  private mix(block: number): Buf {
    let sum: Buf = null;
    for (const n of this.inputs) {
      const x = n.pull(block);
      if (n.done) this.inputs.delete(n);
      if (!x) continue;
      if (!sum) sum = x.map((c) => c.slice());
      else {
        if (x.length > sum.length) sum = [sum[0] as Float32Array, (sum[0] as Float32Array).slice()];
        sum.forEach((c, ch) => { const y = (x[ch] ?? x[0]) as Float32Array; for (let i = 0; i < BLOCK; i++) c[i] = (c[i] as number) + (y[i] as number); });
      }
    }
    if (sum && sum.length === 2 && this.channelCountMode === 'explicit' && this.channelCount === 1) {
      const [a, b] = sum as [Float32Array, Float32Array];
      sum = [a.map((v, i) => (v + (b[i] as number)) / 2)];
    }
    return sum;
  }
  /** Nguồn đã tắt hẳn: gỡ khỏi đồ thị cho nhẹ. */
  get done(): boolean { return false; }
  protected abstract process(x: Buf, t: number, block: number): Buf;
}

function series(p: Param, t: number, dt: number, block: number): Float32Array {
  const out = new Float32Array(BLOCK);
  if (p.steady) return out.fill(p.at(t));
  const mods = p.inputs.map((n) => n.pull(block)?.[0]);
  for (let i = 0; i < BLOCK; i++) {
    let v = p.at(t + i * dt);
    for (const m of mods) if (m) v += m[i] as number;
    out[i] = v;
  }
  return out;
}

class Gain extends Node_ {
  readonly gain = new Param(1);
  protected process(x: Buf, t: number, block: number): Buf {
    const g = series(this.gain, t, 1 / this.ctx.sampleRate, block);
    return x && x.map((c) => c.map((v, i) => v * (g[i] as number)));
  }
}
class Panner extends Node_ {
  readonly pan = new Param(0);
  protected process(x: Buf, t: number): Buf {
    if (!x) return null;
    const p = this.pan.at(t);
    const a = ((p + 1) / 2) * (Math.PI / 2);
    const m = x[0] as Float32Array;
    if (x.length > 1) throw new Error('soft panner: mono input only');
    return [m.map((v) => v * Math.cos(a)), m.map((v) => v * Math.sin(a))];
  }
}
abstract class Source extends Node_ {
  protected t0 = Infinity;
  protected t1 = Infinity;
  private last = 0;
  stop(t: number): void { this.t1 = t; }
  override get done(): boolean { return this.last >= this.t1; }
  protected override process(_: Buf, t: number, block: number): Buf {
    const dt = 1 / this.ctx.sampleRate;
    this.last = t + BLOCK * dt;
    if (this.last <= this.t0 || t >= this.t1) return null;
    const out = new Float32Array(BLOCK);
    this.fill(out, t, dt, block);
    return [out];
  }
  protected abstract fill(out: Float32Array, t: number, dt: number, block: number): void;
}
class Osc extends Source {
  type: OscillatorType = 'sine';
  readonly frequency = new Param(440);
  private phase = 0;
  start(t: number): void { this.t0 = t; this.ctx.started++; }
  protected fill(out: Float32Array, t: number, dt: number, block: number): void {
    const f = series(this.frequency, t, dt, block);
    for (let i = 0; i < BLOCK; i++) {
      const now = t + i * dt;
      if (now < this.t0 || now >= this.t1) continue;
      const x = this.phase - Math.floor(this.phase);
      out[i] = this.type === 'sine' ? Math.sin(2 * Math.PI * x) : this.type === 'square' ? (x < 0.5 ? 1 : -1)
        : this.type === 'sawtooth' ? ((x + 0.5) % 1) * 2 - 1 : 1 - 4 * Math.abs(((x + 0.25) % 1) - 0.5);
      this.phase += (f[i] as number) * dt;
    }
  }
}
class BufferSource extends Source {
  buffer: { data: Float32Array } | null = null;
  loop = false;
  private offset = 0;
  start(t: number, offset = 0): void { this.t0 = t; this.offset = offset; this.ctx.started++; }
  protected fill(out: Float32Array, t: number, dt: number): void {
    const d = this.buffer?.data;
    if (!d) return;
    for (let i = 0; i < BLOCK; i++) {
      const now = t + i * dt;
      if (now >= this.t0 && now < this.t1) out[i] = d[Math.floor((now - this.t0 + this.offset) / dt) % d.length] as number;
    }
  }
}
class Biquad extends Node_ {
  type: BiquadFilterType = 'lowpass';
  readonly frequency = new Param(350);
  readonly Q = new Param(1);
  readonly gain = new Param(0);
  private z: [number, number, number, number][] = [];
  protected process(x: Buf, t: number): Buf {
    const f = this.frequency.at(t);
    const q = this.Q.at(t);
    const gainDb = this.gain.at(t);
    if (!x && this.z.every((s) => s.every((v) => Math.abs(v) < 1e-7))) return null;
    const w = 2 * Math.PI * Math.min(0.499, f / this.ctx.sampleRate);
    const cos = Math.cos(w);
    const sin = Math.sin(w);
    // Web Audio: Q của lowpass/highpass tính bằng dB.
    const al = this.type === 'bandpass' ? sin / (2 * q) : sin / (2 * 10 ** (q / 20));
    let b: [number, number, number];
    let a: [number, number, number] = [1 + al, -2 * cos, 1 - al];
    if (this.type === 'lowpass') b = [(1 - cos) / 2, 1 - cos, (1 - cos) / 2];
    else if (this.type === 'highpass') b = [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2];
    else if (this.type === 'bandpass') b = [al, 0, -al];
    else if (this.type === 'highshelf') {
      const A = 10 ** (gainDb / 40);
      const k = 2 * Math.sqrt(A) * (sin / 2) * Math.SQRT2;
      b = [A * (A + 1 + (A - 1) * cos + k), -2 * A * (A - 1 + (A + 1) * cos), A * (A + 1 + (A - 1) * cos - k)];
      a = [A + 1 - (A - 1) * cos + k, 2 * (A - 1 - (A + 1) * cos), A + 1 - (A - 1) * cos - k];
    } else throw new Error(`soft biquad: ${this.type}`);
    const n = Math.max(1, x?.length ?? this.z.length);
    return Array.from({ length: n }, (_, ch) => {
      const s = (this.z[ch] ??= [0, 0, 0, 0]);
      const c = x?.[ch] ?? x?.[0];
      const out = new Float32Array(BLOCK);
      for (let i = 0; i < BLOCK; i++) {
        const v = c ? (c[i] as number) : 0;
        const y = (b[0] * v + b[1] * s[0] + b[2] * s[1] - a[1] * s[2] - a[2] * s[3]) / a[0];
        s[1] = s[0]; s[0] = v; s[3] = s[2]; s[2] = y;
        out[i] = y;
      }
      return out;
    });
  }
}
class Compressor extends Node_ {
  readonly threshold = new Param(-24);
  readonly knee = new Param(30);
  readonly ratio = new Param(12);
  readonly attack = new Param(0.003);
  readonly release = new Param(0.25);
  private env = 0;
  private curve(db: number): number {
    const T = this.threshold.value;
    const K = this.knee.value;
    const R = this.ratio.value;
    if (db <= T) return db;
    if (db >= T + K) return T + K / 2 + K / (2 * R) + (db - T - K) / R;
    return db + ((1 / R - 1) * (db - T) ** 2) / (2 * K);
  }
  protected process(x: Buf): Buf {
    if (!x) return null;
    const up = Math.exp(-1 / (this.attack.value * this.ctx.sampleRate));
    const down = Math.exp(-1 / (this.release.value * this.ctx.sampleRate));
    const makeup = -0.6 * this.curve(0);
    const out = x.map(() => new Float32Array(BLOCK));
    for (let i = 0; i < BLOCK; i++) {
      const peak = Math.max(...x.map((c) => Math.abs(c[i] as number)));
      const db = 20 * Math.log10(Math.max(1e-5, peak));
      const want = db - this.curve(db);
      const k = want > this.env ? up : down;
      this.env = want + (this.env - want) * k;
      const g = 10 ** ((makeup - this.env) / 20);
      x.forEach((c, ch) => { (out[ch] as Float32Array)[i] = (c[i] as number) * g; });
    }
    return out;
  }
}
class Shaper extends Node_ {
  curve: Float32Array | null = null;
  protected process(x: Buf): Buf {
    const c = this.curve;
    if (!x || !c) return x;
    return x.map((ch) => ch.map((v) => {
      const p = Math.min(1, Math.max(0, (v + 1) / 2)) * (c.length - 1);
      const i = Math.min(c.length - 2, Math.floor(p));
      return (c[i] as number) + ((c[i + 1] as number) - (c[i] as number)) * (p - i);
    }));
  }
}
class Sink extends Node_ { protected process(x: Buf): Buf { return x; } }

export class SoftContext {
  state: 'running' | 'suspended' = 'running';
  currentTime = 0;
  /** Số nguồn đã khởi động từ đầu tới giờ. */
  started = 0;
  readonly destination = new Sink(this);
  private block = 0;
  constructor(readonly sampleRate = 32000) {}
  createGain() { return new Gain(this); }
  createStereoPanner() { return new Panner(this); }
  createOscillator() { return new Osc(this); }
  createBufferSource() { return new BufferSource(this); }
  createBiquadFilter() { return new Biquad(this); }
  createDynamicsCompressor() { return new Compressor(this); }
  createWaveShaper() { return new Shaper(this); }
  createBuffer(_ch: number, len: number) { const data = new Float32Array(len); return { data, getChannelData: () => data }; }
  resume(): Promise<void> { this.state = 'running'; return Promise.resolve(); }
  suspend(): Promise<void> { this.state = 'suspended'; return Promise.resolve(); }
  /** Chạy tiếp `seconds`, trả kênh trái và phải. each được gọi trước mỗi khối, để giả lập đồng hồ của game. */
  run(seconds: number, each?: (t: number) => void): [Float32Array, Float32Array] {
    const blocks = Math.ceil((seconds * this.sampleRate) / BLOCK);
    const l = new Float32Array(blocks * BLOCK);
    const r = new Float32Array(blocks * BLOCK);
    for (let b = 0; b < blocks; b++) {
      each?.(this.currentTime);
      const x = this.destination.pull(this.block++);
      if (x) { l.set(x[0] as Float32Array, b * BLOCK); r.set((x[1] ?? x[0]) as Float32Array, b * BLOCK); }
      this.currentTime = (this.block * BLOCK) / this.sampleRate;
    }
    return [l, r];
  }
}
export const asContext = (c: SoftContext): AudioContext => c as unknown as AudioContext;
