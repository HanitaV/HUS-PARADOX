import type { ContentDb } from '../contract/content';
import type { SignalId } from '../contract/sim';

/** [chính, tối, nhấn] */
export type Tone = readonly [string, string, string];
export interface ThemeColors { sky: string; far: string; mid: string; line: string; solid: string; top: string; accent: string }
interface PaletteFile {
  neutral: Tone; ink: string; paper: string;
  colors: Record<string, Tone>;
  /** Tông thay cho `colors` khi hình rig đang bật, khớp màu của rig (địch: xám lạnh). */
  rigColors?: Record<string, Tone>;
  signals: Record<string, string>;
  themes: Record<string, ThemeColors>;
}

export class Palette {
  private readonly file: PaletteFile;
  private readonly warned = new Set<string>();
  constructor(db: ContentDb) {
    this.file = db.files['content/art/palette.json'] as PaletteFile;
    if (!this.file) throw new Error('palette_missing');
  }
  get ink(): string { return this.file.ink; }
  get paper(): string { return this.file.paper; }
  /** rig: renderer đang vẽ bằng rig. */
  tone(colorKey: string, rig = false): Tone {
    return (rig ? this.file.rigColors?.[colorKey] : undefined) ?? this.file.colors[colorKey] ?? this.miss(colorKey, this.file.neutral);
  }
  signal(id: SignalId): string {
    return this.file.signals[id] ?? this.miss(id, this.file.neutral[2]);
  }
  hasTheme(id: string): boolean {
    return id in this.file.themes;
  }
  theme(id: string): ThemeColors {
    const [base, dark] = this.file.neutral;
    return this.file.themes[id] ?? this.miss(`theme:${id}`, {
      sky: this.file.ink, far: '#1d202b', mid: '#2a2e3b', line: '#454a5a', solid: dark, top: base, accent: base,
    });
  }
  private miss<T>(key: string, fallback: T): T {
    if (!this.warned.has(key)) {
      this.warned.add(key);
      console.warn(`palette: missing ${key}`);
    }
    return fallback;
  }
}
