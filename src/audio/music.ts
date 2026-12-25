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

export const sceneForTheme = (theme: string): string | null => theme === 'menu' ? 'menu' : MUSIC.themes[theme] ?? (MUSIC.scenes[theme] ? theme : null);

// xDeviruchi, 16-bit Fantasy & Adventure (2025).
const tracks: Record<string, number> = {
  menu: 2, hamic: 3, t1: 19, luu_tru: 10, duong_truyen: 12, bo_dem: 4,
  lop_1993: 14, lop_1995: 16, trum_gt: 13, trum_ds: 9,
  trum_xs: 17, trum_tcc: 17, ket: 22, duel: 9,
};
// Loop start and length in 44.1 kHz samples, documentation p.4.
// Title Theme has no loop markers, so replay the full title.
const loops: Record<number, [number, number]> = {
  3: [1018967, 3284690], 4: [0, 3784103], 5: [474525, 2761026],
  9: [27783, 2790582], 10: [0, 4099410], 12: [0, 3237394],
  13: [7348, 4740840], 14: [117980, 3143764], 16: [107537, 3672090],
  17: [610622, 3629774], 19: [28168, 2912023], 21: [1605932, 4083681],
  22: [235358, 5056818],
};
const files = import.meta.glob<string>('/assets/xDeviruchi*2025*/Loopable*/ogg/{02,03,04,05,09,10,12,13,14,16,17,19,21,22} - *.ogg', {
  eager: true, query: '?url', import: 'default',
});

interface Playing {
  track?: number;
  request?: AbortController;
  source?: AudioBufferSourceNode;
  volume?: GainNode;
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
    const scene = id ? MUSIC.scenes[id === 'duel' ? 'trum_gt' : id === 'menu' ? 'hamic' : id] : undefined;
    if (id && !scene) {
      console.warn(`audio: unknown music ${id}`);
      return;
    }
    const old = this.now;
    if (old && scene && old.id === id && (old.loop === loop || !scene.parts.some((p) => p.kind === 'motif'))) return;
    const t = this.ctx.currentTime;
    if (old) {
      old.request?.abort();
      old.source?.stop(t + 2.5);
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
    void this.selectTrack(this.now);
    this.pump();
  }

  private async selectTrack(p: Playing): Promise<void> {
    const boss = p.id.startsWith('trum_');
    const combat = ['t1', 'luu_tru', 'duong_truyen', 'bo_dem'].includes(p.id);
    const track = boss && this.state.phase >= 2 ? (tracks[p.id] === 17 ? 21 : 17)
      : combat && this.state.tension === 1 ? 5 : tracks[p.id];
    if (!track || track === p.track) return;
    const prefix = '/' + String(track).padStart(2, '0') + ' - ';
    const url = Object.entries(files).find(([path]) => path.includes(prefix))?.[1];
    if (!url || typeof AudioContext === 'undefined' || !(this.ctx instanceof AudioContext)) return;
    p.track = track;
    p.request?.abort();
    const request = p.request = new AbortController();
    try {
      const response = await fetch(url, { signal: request.signal });
      if (!response.ok) throw Error(String(response.status));
      const buffer = await this.ctx.decodeAudioData(await response.arrayBuffer());
      if (request.signal.aborted) return;
      const t = this.ctx.currentTime;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const loop = loops[track];
      if (loop) {
        source.loopStart = loop[0] / 44100;
        source.loopEnd = (loop[0] + loop[1]) / 44100;
      }
      const volume = this.ctx.createGain();
      volume.gain.setValueAtTime(0, t);
      volume.gain.linearRampToValueAtTime(1, t + 0.25);
      source.connect(volume).connect(p.bus);
      source.start(t);
      p.volume?.gain.setTargetAtTime(0, t, 0.08);
      p.source?.stop(t + 0.6);
      p.volume = volume;
      p.source = source;
      for (const part of p.parts) part.gain.setTargetAtTime(0, t, 0.08);
    } catch (error) {
      if (request.signal.aborted) return;
      console.warn('audio: failed to load track', track, error);
      p.source?.stop();
      p.source = undefined;
      p.scene.parts.forEach((part, i) => {
        p.parts[i]!.gain.setValueAtTime(this.level(part) * part.gain, this.ctx.currentTime);
      });
    }
  }

  setState(s: Partial<MusicState>): void {
    const before = this.state;
    this.state = { ...before, ...s };
    if (this.state.hp !== before.hp || this.state.page !== before.page) this.mixer.setHealth(this.state.hp, this.state.page);
    if (this.state.page !== before.page) this.mixer.setRoom(this.state.page);
    const p = this.now;
    if (!p || (this.state.tension === before.tension && this.state.phase === before.phase && this.state.page === before.page)) return;
    void this.selectTrack(p);
    if (p.source) return;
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
    if (!p || p.source) return;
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
