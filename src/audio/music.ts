/** Máy chơi nhạc: đọc trước một đoạn ngắn rồi lên lịch nốt theo đồng hồ của AudioContext. */
import file from '../../content/audio/music.json';
import type { Mixer } from './mixer';
import { schedule, type Noises } from './patch';
import { compile, loopSeconds, type MusicFile, type Note, type Part, type Scene } from './score';

export const MUSIC = file as unknown as MusicFile;
/** Lên lịch trước ngần này giây: đủ qua một khung bị khựng, vẫn kịp bật/tắt lớp. */
export const LOOKAHEAD = 0.4;

export interface MusicState {
  /** 0..1: có địch trên sân. */
  tension: number;
  /** Pha của trùm; từ 2 trở đi bật lớp phase2. */
  phase: number;
  /** Máu 0..1 của người đang trên sân. */
  hp: number;
  /** Đang ở Trang Riêng: cùng bài, bỏ trống và lớp căng thẳng, tối lại, thêm lớp nền `page`. */
  page: boolean;
}

export const sceneForTheme = (theme: string): string | null => MUSIC.themes[theme] ?? (MUSIC.scenes[theme] ? theme : null);

interface Playing {
  id: string;
  loop: number;
  scene: Scene;
  bus: GainNode;
  parts: GainNode[];
  /** Thời điểm bắt đầu vòng đang lên lịch. */
  start: number;
  cycle: number;
  notes: Note[];
  next: number;
}

export class Music {
  private now: Playing | null = null;
  private state: MusicState = { tension: 0, phase: 1, hp: 1, page: false };

  constructor(private readonly ctx: BaseAudioContext, private readonly mixer: Mixer, private readonly noises: Noises) {}

  get playing(): string | null { return this.now?.id ?? null; }

  /** Đổi cảnh nhạc. Gọi lại với đúng cảnh đang chơi thì không làm gì; câu 23:59 đổi vòng thì chơi lại từ đầu. */
  set(id: string | null, loop = 0): void {
    const scene = id ? MUSIC.scenes[id] : undefined;
    if (id && !scene) {
      console.warn(`audio: unknown music ${id}`);
      return;
    }
    const old = this.now;
    if (old && scene && old.id === id && (old.loop === loop || !scene.parts.some((p) => p.kind === 'motif'))) return;
    const t = this.ctx.currentTime;
    if (old) {
      old.bus.gain.cancelScheduledValues(t);
      old.bus.gain.setTargetAtTime(0, t, 0.3);
      setTimeout(() => old.bus.disconnect(), 2500);
    }
    if (!id || !scene) {
      this.now = null;
      return;
    }
    const bus = this.ctx.createGain();
    bus.gain.value = scene.gain;
    bus.connect(this.mixer.music);
    const parts = scene.parts.map((p) => {
      const g = this.ctx.createGain();
      const pan = this.ctx.createStereoPanner();
      g.gain.value = this.level(p) * p.gain;
      pan.pan.value = p.pan ?? 0;
      g.connect(pan).connect(bus);
      return g;
    });
    this.now = { id, loop, scene, bus, parts, start: t + 0.12, cycle: 0, notes: compile(scene, loop, 0), next: 0 };
    this.pump();
  }

  setState(s: Partial<MusicState>): void {
    const before = this.state;
    this.state = { ...before, ...s };
    if (this.state.hp !== before.hp || this.state.page !== before.page) this.mixer.setHealth(this.state.hp, this.state.page);
    if (this.state.page !== before.page) this.mixer.setRoom(this.state.page);
    const p = this.now;
    if (!p || (this.state.tension === before.tension && this.state.phase === before.phase && this.state.page === before.page)) return;
    p.scene.parts.forEach((part, i) => {
      // Căng lên nhanh, nguôi đi chậm.
      const to = this.level(part);
      p.parts[i]?.gain.setTargetAtTime(to * part.gain, this.ctx.currentTime, to > 0 ? 0.25 : 1.2);
    });
  }

  private level({ when: w, kind }: Part): number {
    if (this.state.page) return w === 'page' || (w === 'base' && kind !== 'beat') ? 1 : 0;
    if (w === 'page') return 0;
    return w === 'base' ? 1 : w === 'tension' ? Math.min(1, Math.max(0, this.state.tension)) : this.state.phase >= Number(w.slice(5)) ? 1 : 0;
  }

  /** Gọi đều đặn (~10 lần/giây). */
  pump(): void {
    const p = this.now;
    if (!p) return;
    const t = this.ctx.currentTime;
    const beat = loopSeconds(p.scene);
    // Khựng quá lâu thì nhảy tới hiện tại thay vì dồn cục nốt cũ.
    while (p.start + beat < t) this.wrap(p, beat);
    for (;;) {
      const n = p.notes[p.next];
      if (!n) {
        if (p.start + beat > t + LOOKAHEAD) return;
        this.wrap(p, beat);
        continue;
      }
      const at = p.start + n.t;
      if (at > t + LOOKAHEAD) return;
      p.next++;
      const part = p.scene.parts[n.part];
      const inst = part && MUSIC.instruments[part.inst];
      const out = p.parts[n.part];
      if (!part || !inst || !out || at < t - 0.05 || this.level(part) === 0) continue;
      schedule(this.ctx, out, this.noises, inst, Math.max(at, t), { freq: n.freq, freqTo: n.freqTo, noteDur: n.dur, gain: n.vel });
    }
  }

  private wrap(p: Playing, seconds: number): void {
    p.start += seconds;
    p.cycle++;
    p.notes = compile(p.scene, p.loop, p.cycle);
    p.next = 0;
  }
}
