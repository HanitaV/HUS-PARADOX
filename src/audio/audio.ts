import { Mixer } from './mixer';
import { Music, sceneForTheme, type MusicState } from './music';
import { makeNoises, schedule, secondsOf, voicesOf, type Noises, type Patch } from './patch';
import { isSignal, patchFor } from './sounds';

/** Trần số nguồn phát cùng lúc của tiếng động (nhạc tính riêng). */
export const MAX_VOICES = 48;
/** Cùng một âm không kêu hai lần trong ngần này giây. */
const SAME_GAP = 0.03;
/** Còn đánh nhau trong ngần này giây kể từ đòn/tín hiệu gần nhất. */
const HEAT_SECONDS = 6;
/** Lệch cao độ xoay vòng cho âm lặp lại; tín hiệu nguy hiểm thì không bao giờ lệch. */
const DRIFT = [1, 0.965, 1.03, 0.985, 1.045] as const;

interface Voice { prio: number; end: number; count: number; gain: GainNode }
interface Live { ctx: AudioContext; mixer: Mixer; music: Music; noises: Noises }

export class AudioEngine {
  private live: Live | null = null;
  private failed = false;
  private readonly lastPlayed = new Map<string, number>();
  private readonly plays = new Map<string, number>();
  private voices: Voice[] = [];
  private readonly volumes = { master: 0.7, music: 0.6, sfx: 1 };
  private mono = false;
  private soft = false;
  /** Nhạc được yêu cầu trước khi trình duyệt cho phát thì chờ ở đây. */
  private wanted: { id: string | null; loop: number } = { id: null, loop: 0 };
  private state: MusicState = { tension: 0, phase: 1, hp: 1, page: false };
  private heatUntil = 0;

  constructor(private readonly createContext: () => AudioContext = () => new AudioContext()) {
    // Trình duyệt chỉ cho phát sau thao tác đầu tiên.
    const unlock = () => {
      this.ensure();
      void this.live?.ctx.resume();
    };
    addEventListener('pointerdown', unlock);
    addEventListener('keydown', unlock);
  }

  /** Âm lượng tổng. */
  setVolume(x: number): void { this.setVolumes({ master: x }); }
  setVolumes(v: Partial<{ master: number; music: number; sfx: number }>): void {
    Object.assign(this.volumes, v);
    this.live?.mixer.setVolumes(this.volumes);
  }
  setMono(on: boolean): void {
    this.mono = on;
    this.live?.mixer.setMono(on);
  }
  /** Giảm âm chói. */
  setSoft(on: boolean): void {
    this.soft = on;
    this.live?.mixer.setSoft(on);
  }

  suspend(): void { void this.live?.ctx.suspend(); }
  resume(): void { void this.live?.ctx.resume(); }

  /** Đặt nhạc theo cảnh nhạc (music.json); null = tắt dần. loop = số lần đã tỉnh lại ở HAMIC. */
  setMusic(id: string | null, loop = 0): void {
    this.wanted = { id, loop };
    this.live?.music.set(id, loop);
  }
  /** Như setMusic nhưng nhận RoomTheme / Stage.bg; bối cảnh lạ thì giữ nhạc đang chơi. */
  setTheme(theme: string, loop = 0): void {
    const id = sceneForTheme(theme);
    if (id) this.setMusic(id, loop);
  }
  /** Lớp căng thẳng, pha trùm, máu. Chỉ cần đưa trường nào đổi. */
  setMusicState(s: Partial<MusicState>): void {
    Object.assign(this.state, s);
    this.applyState();
  }
  /** Vừa có giao tranh: giữ lớp căng thẳng thêm vài giây. */
  heat(): void {
    if (!this.live) return;
    this.heatUntil = this.live.ctx.currentTime + HEAT_SECONDS;
    this.applyState();
  }
  private applyState(): void {
    if (!this.live) return;
    const hot = this.live.ctx.currentTime < this.heatUntil ? 1 : 0;
    this.live.music.setState({ ...this.state, tension: Math.max(this.state.tension, hot) });
  }

  private ensure(): void {
    if (this.live || this.failed) return;
    try {
      const ctx = this.createContext();
      const mixer = new Mixer(ctx);
      const noises = makeNoises(ctx);
      const music = new Music(ctx, mixer, noises);
      this.live = { ctx, mixer, music, noises };
      mixer.setVolumes(this.volumes);
      mixer.setMono(this.mono);
      mixer.setSoft(this.soft);
      this.applyState();
      music.set(this.wanted.id, this.wanted.loop);
      setInterval(() => this.tick(), 100);
    } catch (e) {
      this.failed = true;
      console.warn('audio: unavailable', e);
    }
  }

  private tick(): void {
    if (this.live?.ctx.state !== 'running') return;
    this.applyState();
    this.live.music.pump();
  }

  /** step: bậc cao độ cố định cho chuỗi tiếng đi lên (mỗi tấm giáp một bậc). */
  play(id: string, step = 0): void {
    const { live } = this;
    if (!live || live.ctx.state !== 'running' || this.volumes.master === 0) return;
    const { name, patch } = patchFor(id);
    const now = live.ctx.currentTime;
    if (now - (this.lastPlayed.get(name) ?? -1) < SAME_GAP) return;
    this.lastPlayed.set(name, now);
    const signal = isSignal(name);
    if (signal || patch.duck) live.mixer.duck(now, patch.duck ?? secondsOf(patch) + 0.1);
    if (patch.layers.length === 0 || this.volumes.sfx === 0 || !this.makeRoom(patch, now)) return;

    const n = this.plays.get(name) ?? 0;
    this.plays.set(name, n + 1);
    const gain = live.ctx.createGain();
    gain.connect(signal ? live.mixer.signal : live.mixer.sfx);
    const end = schedule(live.ctx, gain, live.noises, patch, now, { pitch: signal ? 1 : step ? 1.122 ** step : (DRIFT[n % DRIFT.length] as number) });
    this.voices.push({ prio: patch.prio ?? 1, end, count: voicesOf(patch), gain });
  }

  /** Đủ chỗ thì true. Hết chỗ: cắt âm kém quan trọng nhất và cũ nhất; không có gì để cắt thì bỏ âm mới. */
  private makeRoom(patch: Patch, now: number): boolean {
    for (const v of this.voices) if (v.end <= now) v.gain.disconnect();
    this.voices = this.voices.filter((v) => v.end > now);
    const need = voicesOf(patch);
    const prio = patch.prio ?? 1;
    let used = this.voices.reduce((s, v) => s + v.count, 0);
    while (used + need > MAX_VOICES) {
      const low = this.voices.reduce<Voice | null>((a, v) => (v.prio <= prio && v.prio < 3 && (!a || v.prio < a.prio) ? v : a), null);
      if (!low) return false;
      low.gain.gain.setTargetAtTime(0, now, 0.005);
      this.voices.splice(this.voices.indexOf(low), 1);
      used -= low.count;
    }
    return true;
  }

  /** Số nguồn tiếng động đang chiếm chỗ (cho kiểm thử và trang thử). */
  get voiceCount(): number { return this.voices.reduce((s, v) => s + v.count, 0); }
}
