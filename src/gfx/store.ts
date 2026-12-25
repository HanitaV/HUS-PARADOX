/** Kho khung hình: nạp lười, cắt và lật sẵn một lần, chọn khung theo tick. Không đụng DOM (io được tiêm vào) để test được. */
import { candidates, moveOf } from './keys';
import type { GfxEntry } from './manifest';

export interface MoveTiming { startup: number; active: number; recovery: number }
export interface GfxIo<I, C> {
  load(file: string): Promise<I>;
  size(image: I): [number, number];
  /** Cắt vùng (sx, 0, w, h) ra một ảnh riêng, soi gương nếu cần. */
  cut(image: I, sx: number, w: number, h: number, mirror: boolean): C;
  free?(image: I): void;
  warn(message: string): void;
}
export interface GfxFrame<C> { key: string; entry: GfxEntry; index: number; image: C; ax: number; ay: number }
type Slot<I, C> = { status: 'loading' } | { status: 'bad' } | { status: 'ready'; image: I; cuts: Map<string, C> };

/** Khung cần vẽ. span: khoảng tick của pha đòn, để mọi số khung đều trải vừa đúng pha. */
export function frameAt(e: Pick<GfxEntry, 'frames' | 'fps' | 'loop'>, tick: number, span?: { start: number; ticks: number }): number {
  if (e.frames <= 1) return 0;
  const n = span ? Math.floor(((tick - span.start) * e.frames) / Math.max(1, span.ticks)) : Math.floor((tick * e.fps) / 60);
  if (!span && e.loop) return ((n % e.frames) + e.frames) % e.frames;
  return Math.max(0, Math.min(e.frames - 1, n));
}

export class GfxStore<I, C> {
  private readonly slots = new Map<string, Slot<I, C>>();
  private readonly asked = new Set<string>();
  constructor(readonly entries: Readonly<Record<string, GfxEntry>>, private readonly io: GfxIo<I, C>,
    private readonly moves: Readonly<Record<string, MoveTiming>> = {}) {}

  has(key: string): boolean { return key in this.entries; }

  /** Nạp trước mọi khóa bắt đầu bằng tiền tố; gọi lặp lại không tốn gì. */
  preload(prefix: string): Promise<void> {
    if (this.asked.has(prefix)) return Promise.resolve();
    this.asked.add(prefix);
    return Promise.all(Object.keys(this.entries).filter((k) => k === prefix || k.startsWith(`${prefix}/`)).map((k) => this.load(k))).then(() => undefined);
  }
  /** Bỏ ảnh dưới các tiền tố này (đổi khu). */
  release(test: (key: string) => boolean): void {
    for (const [k, s] of this.slots) if (s.status === 'ready' && test(k)) { this.io.free?.(s.image); this.slots.delete(k); }
    for (const p of this.asked) if (test(p)) this.asked.delete(p);
  }

  /**
   * lookup('tile/archive/solid') hoặc lookup('actor/an', 'move:move.an.attack:active', stateTick).
   * null = chưa có tệp, đang nạp hoặc tệp hỏng: nơi gọi vẽ bằng mã như cũ.
   */
  lookup(key: string, state?: string, tick = 0, facing = 1): GfxFrame<C> | null {
    return this.first(candidates(key, state), state, tick, facing);
  }
  first(keys: readonly string[], state: string | undefined, tick: number, facing: number): GfxFrame<C> | null {
    for (const key of keys) {
      const e = this.entries[key];
      if (!e) continue;
      const s = this.slots.get(key);
      if (!s) {
        void this.preload(key.split('/').slice(0, 2).join('/'));
        void this.load(key);
        return null;
      }
      if (s.status === 'loading') return null;
      if (s.status === 'bad') continue;
      const mv = state ? moveOf(state) : null;
      const t = mv ? this.moves[mv.id] : undefined;
      const span = mv && t ? { start: mv.phase === 'startup' ? 0 : mv.phase === 'active' ? t.startup : t.startup + t.active, ticks: t[mv.phase] } : undefined;
      const index = frameAt(e, tick, span);
      return this.at(key, index, facing < 0 && e.flip);
    }
    return null;
  }
  /** Khung thứ index của khóa ĐÃ nạp (lookup vừa trả khác null). */
  at(key: string, index: number, mirror = false): GfxFrame<C> | null {
    const e = this.entries[key];
    const s = this.slots.get(key);
    if (!e || s?.status !== 'ready') return null;
    const id = `${index}${mirror ? 'm' : ''}`;
    let image = s.cuts.get(id);
    if (image === undefined) s.cuts.set(id, (image = this.io.cut(s.image, index * e.w, e.w, e.h, mirror)));
    return { key, entry: e, index, image, ax: mirror ? e.w - e.anchor[0] : e.anchor[0], ay: e.anchor[1] };
  }

  private async load(key: string): Promise<void> {
    const e = this.entries[key];
    if (!e || this.slots.has(key)) return;
    this.slots.set(key, { status: 'loading' });
    try {
      const image = await this.io.load(e.file);
      const [w, h] = this.io.size(image);
      if (w !== e.w * e.frames || h !== e.h) throw new Error(`size ${w}x${h}, expected ${e.w * e.frames}x${e.h}; run gfx:manifest`);
      this.slots.set(key, { status: 'ready', image, cuts: new Map() });
    } catch (err) {
      this.slots.set(key, { status: 'bad' });
      this.io.warn(`gfx: ${e.file} unusable, falling back (${err instanceof Error ? err.message : String(err)})`);
    }
  }
}
