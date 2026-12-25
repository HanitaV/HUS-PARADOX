/** Bàn trộn: tiếng động + tín hiệu + nhạc → (giảm chói) → nén → chặn đỉnh → (mono) → loa. */
import { seeded } from './patch';

export const DUCK_LEVEL = 0.35;
/** Đỉnh tuyệt đối sau trộn: đường cong chặn không bao giờ trả về giá trị lớn hơn. */
export const CEILING = 0.97;

const SOFT_FROM = 0.75;

/** Thẳng tới 0.75 rồi cong dần về trần; đầu vào ngoài [-1, 1] bị WaveShaper ghim ở hai đầu. */
export function softCurve(n = 2049): Float32Array<ArrayBuffer> {
  const c = new Float32Array(n);
  const room = CEILING - SOFT_FROM;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    const over = (Math.abs(x) - SOFT_FROM) / (1 - SOFT_FROM);
    c[i] = Math.sign(x) * (over <= 0 ? Math.abs(x) : SOFT_FROM + room * Math.sin((over * Math.PI) / 2));
  }
  return c;
}

export class Mixer {
  readonly sfx: GainNode;
  readonly signal: GainNode;
  readonly music: GainNode;
  private readonly master: GainNode;
  private readonly duckGain: GainNode;
  private readonly tone: BiquadFilterNode;
  private readonly shelf: BiquadFilterNode;
  private readonly fold: GainNode;
  /** Vang ngắn cho tiếng động trong Trang Riêng. Tín hiệu nguy hiểm không bao giờ đi qua đây. */
  private readonly wet: GainNode;

  constructor(private readonly ctx: BaseAudioContext) {
    const gain = () => ctx.createGain();
    this.sfx = gain();
    this.signal = gain();
    this.music = gain();
    this.master = gain();
    this.duckGain = gain();
    this.fold = gain();
    this.wet = gain();
    this.wet.gain.value = 0;
    this.addRoom();
    this.tone = ctx.createBiquadFilter();
    this.tone.type = 'lowpass';
    this.tone.Q.value = 0.5;
    this.tone.frequency.value = 16000;
    this.shelf = ctx.createBiquadFilter();
    this.shelf.type = 'highshelf';
    this.shelf.frequency.value = 2600;
    this.shelf.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 6;
    comp.ratio.value = 8;
    comp.attack.value = 0.002;
    comp.release.value = 0.12;
    const clip = ctx.createWaveShaper();
    clip.curve = softCurve();
    this.music.connect(this.tone).connect(this.duckGain).connect(this.master);
    this.sfx.connect(this.master);
    this.signal.connect(this.master);
    this.master.connect(this.shelf).connect(comp).connect(this.fold).connect(clip).connect(ctx.destination);
  }

  /** Người chơi kéo thanh âm lượng: đổi trong ~20 ms để không lách tách. */
  setVolumes(v: { master: number; music: number; sfx: number }): void {
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(v.master, t, 0.02);
    this.music.gain.setTargetAtTime(v.music, t, 0.02);
    this.sfx.gain.setTargetAtTime(v.sfx, t, 0.02);
    this.signal.gain.setTargetAtTime(v.sfx, t, 0.02);
  }

  /** Dìm nhạc ngay tại t rồi trả lại sau `seconds`. */
  duck(t: number, seconds: number): void {
    const g = this.duckGain.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(DUCK_LEVEL, t, 0.012);
    g.setTargetAtTime(1, t + seconds, 0.22);
  }

  /** Đường gửi vang: xung tự sinh từ nhiễu có seed, tắt dần trong 0,5 giây, chỉ giữ khoảng 500–5000 Hz. */
  private addRoom(): void {
    const { ctx } = this;
    if (typeof ctx.createConvolver !== 'function') return;
    const n = Math.round(ctx.sampleRate * 0.5);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    const rnd = seeded(4711);
    for (let i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * Math.exp((-6 * i) / n);
    const room = ctx.createConvolver();
    room.buffer = buf;
    const low = ctx.createBiquadFilter();
    low.type = 'highpass';
    low.frequency.value = 500;
    const high = ctx.createBiquadFilter();
    high.type = 'lowpass';
    high.frequency.value = 5000;
    this.sfx.connect(this.wet).connect(low).connect(high).connect(room).connect(this.master);
  }

  /** Bật hoặc tắt vang của trang. */
  setRoom(on: boolean): void {
    this.wet.gain.setTargetAtTime(on ? 0.35 : 0, this.ctx.currentTime, 0.15);
  }

  /** Nhạc tối lại khi máu thấp: hp 0..1. Trong Trang Riêng thì trần là 1200 Hz. */
  setHealth(hp: number, page = false): void {
    const f = Math.min(page ? 1200 : 16000, hp >= 0.35 ? 16000 : 420 + (Math.max(0, hp) / 0.35) * 1600);
    this.tone.frequency.setTargetAtTime(f, this.ctx.currentTime, 0.25);
  }

  /** Hai kênh gộp làm một, cho người nghe một tai. */
  setMono(on: boolean): void {
    this.fold.channelCount = on ? 1 : 2;
    this.fold.channelCountMode = on ? 'explicit' : 'max';
  }

  /** Giảm âm chói: hạ dải trên 2.6 kHz 12 dB, vẫn còn nghe được mọi tín hiệu. */
  setSoft(on: boolean): void {
    this.shelf.gain.setTargetAtTime(on ? -12 : 0, this.ctx.currentTime, 0.03);
  }
}
