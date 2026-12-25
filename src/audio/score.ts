/** Phần tất định của nhạc: từ dữ liệu trong music.json ra danh sách nốt. Không chạm Web Audio. */
import { seeded, type Patch } from './patch';

/** phaseN: bật từ pha N của trùm trở đi (3, 4 chỉ trùm cuối có). page: chỉ kêu trong Trang Riêng (docs/design/tuyet_ky_nhot.md §7). */
export type When = 'base' | 'tension' | 'phase2' | 'phase3' | 'phase4' | 'page';

/** Nốt viết tay: [phách, bậc (1 = chủ âm, 8 = quãng tám), độ dài phách, độ to?]. */
export type NoteRow = readonly [beat: number, degree: number, len: number, vel?: number];

export type Part = {
  id: string;
  when: When;
  inst: string;
  gain: number;
  pan?: number;
  /** Dịch quãng tám. */
  oct?: number;
} & (
  | { kind: 'notes'; notes: readonly NoteRow[] }
  /** Mỗi ô nhịp một hợp âm lấy từ Scene.chords. */
  | { kind: 'chords'; at?: readonly number[]; len: number }
  /** Câu 23:59 (bậc 2-3-5-9), lệch dần theo số vòng lặp; chơi ở đầu các ô nhịp này. */
  | { kind: 'motif'; bars: readonly number[]; stretch?: number }
  /** Giải tích: trượt liền tới đích, mỗi lần còn nửa quãng đường. [ô nhịp, đích, lệch ban đầu (nửa cung)]. */
  | { kind: 'gliss'; to: readonly (readonly [bar: number, degree: number, semis: number])[] }
  /** Đại số tuyến tính: chồng quãng bằng nhau ở hai phía một trục. [phách, bậc trục, quãng (nửa cung), số tầng mỗi phía, độ dài]. */
  | { kind: 'stack'; at: readonly (readonly [beat: number, axis: number, step: number, tiers: number, len: number])[] }
  /** Xác suất thống kê: nốt rơi, cao độ quanh trung bình theo phân phối chuẩn; phách thứ tư luôn hụt. */
  | { kind: 'fall'; mean: number; spread: number; perBeat: number }
  /** Gõ nhịp: phách trong ô nhịp + độ to. */
  | { kind: 'beat'; at: readonly (readonly [beat: number, vel: number])[]; bars?: readonly number[] }
  /** Nền liền theo từng ô nhịp (băng rè, đèn ù). */
  | { kind: 'bed' }
);

export interface Scene {
  bpm: number;
  bars: number;
  /** Số MIDI của bậc 1. */
  root: number;
  /** Các nửa cung trong một quãng tám. */
  scale: readonly number[];
  chords?: readonly (readonly number[])[];
  seed: number;
  gain: number;
  parts: readonly Part[];
}

export interface MusicFile {
  /** RoomTheme / bối cảnh truyện → tên cảnh nhạc. */
  themes: Record<string, string>;
  instruments: Record<string, Patch>;
  scenes: Record<string, Scene>;
}

export interface Note {
  part: number;
  /** Giây kể từ đầu vòng. */
  t: number;
  dur: number;
  freq: number;
  freqTo: number;
  vel: number;
}

export const BEATS = 4;
export const loopSeconds = (s: Scene): number => (s.bars * BEATS * 60) / s.bpm;
const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

export function midiOf(s: Scene, degree: number): number {
  const n = s.scale.length;
  const i = degree - 1;
  const oct = Math.floor(i / n);
  return s.root + oct * 12 + (s.scale[i - oct * n] as number);
}

const MOTIF: readonly NoteRow[] = [[0, 2, 1], [1, 3, 1], [2, 5, 1], [3, 9, 3]];

/**
 * Câu 23:59 sau `loop` vòng: mỗi vòng đổi đúng MỘT chi tiết so với vòng trước (một nốt lệch bậc hoặc vào muộn),
 * không bao giờ lệch quá hai bậc / nửa phách nên vẫn nhận ra.
 */
export function motifFor(loop: number): NoteRow[] {
  const deg = [0, 0, 0, 0];
  const late = [0, 0, 0, 0];
  for (let i = 1; i <= Math.min(loop, 200); i++) {
    const rnd = seeded(2359 * 31 + i);
    const k = Math.floor(rnd() * 4);
    if (rnd() < 0.6) {
      const step = rnd() < 0.5 ? -1 : 1;
      deg[k] = Math.abs((deg[k] as number) + step) > 2 ? (deg[k] as number) - step : (deg[k] as number) + step;
    } else late[k] = (late[k] as number) >= 0.5 ? 0 : (late[k] as number) + 0.25;
  }
  return MOTIF.map(([b, d, len], i) => [b + (late[i] as number), d + (deg[i] as number), len - (late[i] as number)]);
}

/** Mọi nốt của một vòng. Cùng (cảnh, vòng lặp truyện, lượt chơi lại) luôn ra cùng danh sách. */
export function compile(s: Scene, loop = 0, cycle = 0): Note[] {
  const beat = 60 / s.bpm;
  const out: Note[] = [];
  s.parts.forEach((p, part) => {
    const rnd = seeded(s.seed + cycle * 7919 + part * 104729);
    const shift = (p.oct ?? 0) * 12;
    const push = (b: number, midi: number, len: number, vel = 1, midiTo = midi) => {
      if (b < s.bars * BEATS) out.push({ part, t: b * beat, dur: len * beat, freq: hz(midi + shift), freqTo: hz(midiTo + shift), vel });
    };
    switch (p.kind) {
      case 'notes':
        for (const [b, d, len, vel] of p.notes) push(b, midiOf(s, d), len, vel);
        break;
      case 'chords':
        for (let bar = 0; bar < s.bars; bar++) {
          const chord = s.chords?.[bar % s.chords.length] ?? [];
          for (const at of p.at ?? [0]) for (const d of chord) push(bar * BEATS + at, midiOf(s, d), p.len, 1 / Math.sqrt(chord.length));
        }
        break;
      case 'motif':
        for (const bar of p.bars) for (const [b, d, len] of motifFor(loop)) push(bar * BEATS + b * (p.stretch ?? 1), midiOf(s, d), len * (p.stretch ?? 1));
        break;
      case 'gliss':
        for (const [bar, d, semis] of p.to) {
          const goal = midiOf(s, d);
          // 1/2, 1/4, 1/8 của quãng còn lại, mỗi lần một ngắn: tiến sát mà không chạm.
          let gap = semis;
          let b = bar * BEATS;
          for (const len of [2, 1, 0.5]) {
            push(b, goal + gap, len, 1, goal + gap / 2);
            gap /= 2;
            b += len;
          }
        }
        break;
      case 'stack':
        for (const [b, axis, step, tiers, len] of p.at) {
          const mid = midiOf(s, axis);
          const vel = 1 / Math.sqrt(2 * tiers + 1);
          push(b, mid, len, vel);
          for (let k = 1; k <= tiers; k++) {
            push(b, mid + k * step, len, vel);
            push(b, mid - k * step, len, vel);
          }
        }
        break;
      case 'fall':
        for (let bar = 0; bar < s.bars; bar++) {
          for (let b = 0; b < BEATS - 1; b++) {
            for (let k = 0; k < p.perBeat; k++) {
              const normal = Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
              const d = Math.round(p.mean + Math.max(-2.2, Math.min(2.2, normal)) * p.spread);
              const midi = midiOf(s, d);
              push(bar * BEATS + b + k / p.perBeat, midi, 0.5, 0.6 + rnd() * 0.4, midi - 2);
            }
          }
        }
        break;
      case 'beat':
        for (let bar = 0; bar < s.bars; bar++) if (!p.bars || p.bars.includes(bar)) for (const [b, vel] of p.at) push(bar * BEATS + b, s.root, 0.25, vel);
        break;
      case 'bed':
        for (let bar = 0; bar < s.bars; bar++) push(bar * BEATS, s.root, BEATS);
        break;
    }
  });
  return out.sort((a, b) => a.t - b.t || a.part - b.part);
}

export function checkScene(s: Scene, instruments: Record<string, Patch>): string[] {
  const bad: string[] = [];
  if (!(s.bpm >= 40 && s.bpm <= 180)) bad.push(`bpm ${s.bpm}`);
  if (!(s.bars >= 2 && s.bars <= 16)) bad.push(`bars ${s.bars}`);
  if (s.scale[0] !== 0 || s.scale.some((x, i) => i > 0 && x <= (s.scale[i - 1] as number)) || (s.scale.at(-1) as number) > 11) bad.push('scale');
  if (!s.parts.some((p) => p.when === 'base')) bad.push('no base part');
  for (const p of s.parts) if (!instruments[p.inst]) bad.push(`${p.id}: instrument ${p.inst}`);
  for (const n of compile(s)) if (!(n.freq > 25 && n.freq < 6000 && n.dur > 0 && n.t >= 0)) bad.push(`${s.parts[n.part]?.id}: note ${n.freq.toFixed(1)} Hz`);
  return bad;
}
