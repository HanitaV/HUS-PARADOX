/**
 * Khoảnh khắc sim không có state riêng (đứng dậy, vào sân, rời sân, cửa sổ đỡ đúng lúc). Suy từ sự kiện và cờ,
 * chỉ để chọn hình: state thật vẫn quyết định mọi thứ khác. Không có hình thì renderer dùng state thật như cũ.
 */
import { EntityFlag, type EntityView, type SimEvent, type SimSnapshot } from '../contract/sim';

/** Độ dài vẽ, tick. */
export const MOMENT_TICKS = { getup: 24, tag_in: 14, tag_out: 14 } as const;
export type Moment = keyof typeof MOMENT_TICKS | 'parry';
/** Đang làm việc khác thì khoảnh khắc nhường chỗ: hình phải đúng thứ người chơi vừa bấm. */
const CALM = /^(idle|run|fall|jump|spawn|dodge)$/;

export class Moments {
  private readonly live = new Map<number, { moment: keyof typeof MOMENT_TICKS; since: number }>();
  private readonly down = new Set<number>();
  /** Người vừa rời sân: bản chụp ở chỗ đứng cuối. */
  private leaving: { view: EntityView; since: number }[] = [];
  /** Đổi người kiểu combo: người cũ còn ở lại đánh nốt và đang được vẽ như thường. Giữ bản chụp mới nhất, tới lúc họ rời sân thật mới diễn cảnh rời. */
  private readonly staying = new Map<number, EntityView>();
  private tags: Extract<SimEvent, { type: 'tag' }>[] = [];

  clear(): void { this.live.clear(); this.down.clear(); this.leaving = []; this.staying.clear(); this.tags = []; }
  events(list: readonly SimEvent[]): void { for (const e of list) if (e.type === 'tag') this.tags.push(e); }

  update(prev: SimSnapshot, curr: SimSnapshot): void {
    for (const t of this.tags) {
      const id = (s: SimSnapshot, def: string): EntityView | undefined => s.entities.find((e) => e.kind === 'fighter' && e.team === t.team && e.defId === def);
      const into = id(curr, t.to);
      if (into) this.live.set(into.id, { moment: 'tag_in', since: t.tick });
      const from = id(prev, t.from);
      const still = from && curr.entities.find((e) => e.id === from.id);
      if (still) { if (still.flags & EntityFlag.Reserve) this.staying.set(still.id, still); }
      else if (from && !(from.flags & EntityFlag.Ko)) this.leaving.push({ view: { ...from }, since: t.tick });
    }
    this.tags = [];
    for (const [id, last] of this.staying) {
      const now = curr.entities.find((e) => e.id === id);
      if (now && now.flags & EntityFlag.Reserve) { this.staying.set(id, now); continue; }
      this.staying.delete(id); // mất khỏi sân thì diễn cảnh rời; hết cờ thì đã thành người chính trở lại
      if (!now && !(last.flags & EntityFlag.Ko)) this.leaving.push({ view: { ...last }, since: curr.tick });
    }
    for (const id of this.down) if (!curr.entities.some((e) => e.id === id)) this.down.delete(id);
    for (const e of curr.entities) {
      if (e.kind !== 'fighter') continue;
      if (e.state === 'ko') this.down.add(e.id);
      else if (this.down.delete(e.id) && !(e.flags & EntityFlag.Reserve)) this.live.set(e.id, { moment: 'getup', since: curr.tick });
    }
    for (const [id, m] of this.live) if (curr.tick - m.since >= MOMENT_TICKS[m.moment]) this.live.delete(id);
    this.leaving = this.leaving.filter((l) => curr.tick - l.since < MOMENT_TICKS.tag_out);
  }

  /** Khoảnh khắc của thực thể lúc này và tick tính từ đầu khoảnh khắc. */
  of(e: EntityView, tick: number): { state: Moment; tick: number } | null {
    if (e.kind !== 'fighter') return null;
    if (e.state === 'guard' && e.flags & EntityFlag.ParryWindow) return { state: 'parry', tick: e.stateTick };
    const m = this.live.get(e.id);
    return m && CALM.test(e.state) ? { state: m.moment, tick: Math.max(0, tick - m.since) } : null;
  }
  gone(tick: number): { view: EntityView; tick: number }[] { return this.leaving.map((l) => ({ view: l.view, tick: Math.max(0, tick - l.since) })); }
}
