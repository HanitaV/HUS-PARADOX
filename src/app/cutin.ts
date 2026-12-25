/**
 * Cắt cảnh vận tuyệt kỹ: hàng đợi và đồng hồ. Thuần hiển thị: trong lúc cắt cảnh vòng lặp trận KHÔNG gọi sim.step,
 * nên hash, replay và frame data y hệt khi tắt; hai bên Đối kháng dừng như nhau và cả pha khởi của chiêu vẫn diễn ra sau đó.
 */
import type { SimEvent } from '../contract/sim';

/** full: lần đầu của mỗi người trong trận đủ dài, các lần sau ngắn. short: luôn ngắn. off: không có. */
export const ULT_CUTS = ['full', 'short', 'off'] as const;
export type UltCut = (typeof ULT_CUTS)[number];
/** Tick của mỗi kiểu (60 tick = 1 giây). */
export const CUT_TICKS = { full: 50, short: 21 } as const;

export interface CutJob { team: 0 | 1; defId: string; kind: 'full' | 'short'; total: number }

export class CutDirector {
  private readonly queue: CutJob[] = [];
  private readonly seen = new Set<string>();
  /** Tick đã qua của cảnh đang chiếu. */
  t = 0;
  constructor(private readonly mode: () => UltCut) {}

  get job(): CutJob | null { return this.queue[0] ?? null; }

  /** Sự kiện của một tick. Hai tuyệt kỹ cùng tick: chiếu lần lượt, đội 0 trước (đúng thứ tự sim phát sự kiện). */
  push(events: readonly SimEvent[]): void {
    const mode = this.mode();
    for (const e of events) {
      if (e.type !== 'ultimate') continue;
      const id = `${e.team}:${e.defId}`;
      const first = !this.seen.has(id);
      this.seen.add(id);
      if (mode === 'off') continue;
      const kind = mode === 'full' && first ? 'full' : 'short';
      this.queue.push({ team: e.team, defId: e.defId, kind, total: CUT_TICKS[kind] });
    }
  }
  /** Một tick của cảnh. Trả true khi vừa hết cảnh cuối cùng trong hàng. */
  step(): boolean {
    const job = this.queue[0];
    if (!job || ++this.t < job.total) return false;
    this.queue.shift();
    this.t = 0;
    return this.queue.length === 0;
  }
}
