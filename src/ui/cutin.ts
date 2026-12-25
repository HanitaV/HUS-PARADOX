import type { Catalog } from '../app/catalog';
import type { CutJob } from '../app/cutin';
import { VIEW_H, VIEW_W } from '../contract/sim';
import { drawCutin, sweepOf, type Figure } from '../render/cutin';
import { t as text } from '../i18n';
import { h } from './dom';
import { unitEmblem } from './unit-emblem';

/** Màu khi người này không thuộc đơn vị nào có màu. */
const PLAIN = '#7b806c';

/** Lớp phủ cắt cảnh: hình trên canvas, chữ và biểu trưng là DOM để đọc được ở mọi cỡ. Mọi chuyển động theo số tick truyền vào, không theo giờ. */
export class CutIn {
  readonly root = h('div', { cls: 'cutin', attrs: { hidden: '' } });
  /** Vùng đọc luôn có mặt cạnh lớp phủ: vùng nằm trong phần vừa bỏ `hidden` thì nhiều trình đọc bỏ qua. */
  private readonly live = h('div', { cls: 'sr', attrs: { role: 'status' } });
  private readonly canvas = h('canvas', { attrs: { width: String(VIEW_W), height: String(VIEW_H), 'aria-hidden': 'true' } });
  private readonly card = h('div', { cls: 'cut-card' });
  private job: CutJob | null = null;
  private color = PLAIN;

  constructor(private readonly names: Catalog, private readonly colors: { ink: string; paper: string }, private readonly calm: () => boolean,
    private readonly figure: (job: CutJob, k: number) => Figure | null) {
    this.root.append(this.canvas, this.card);
  }

  private open(job: CutJob): void {
    const f = this.names.fighter(job.defId);
    const unit = this.names.unit(job.defId);
    this.color = unit?.color ?? PLAIN;
    if (!this.live.isConnected) this.root.after(this.live);
    this.live.textContent = text('a11y.says', { name: text(f?.nameKey ?? 'name.unknown'), text: text(f?.moves['ultimate'] ?? 'ui.act.name.ultimate') });
    this.root.className = `cutin ${job.kind} t${job.team}`;
    this.root.dataset.fighter = job.defId;
    this.root.style.setProperty('--unit', this.color);
    this.card.replaceChildren(
      h('div', { cls: 'cut-unit' }, unitEmblem(unit?.id ?? ''), unit ? h('span', { cls: 'cut-tape', key: unit.shortKey, aria: unit.nameKey }) : null),
      h('div', { cls: 'cut-text' }, h('span', { cls: 'cut-who', key: f?.nameKey ?? 'name.unknown' }), h('strong', { cls: 'cut-move', key: f?.moves['ultimate'] ?? 'ui.act.name.ultimate' })));
  }

  /** Gọi mỗi khung hình. job null: cảnh đã hết, gỡ lớp phủ ngay. */
  update(job: CutJob | null, t: number): void {
    if (!job) {
      if (this.job) { this.job = null; this.root.hidden = true; this.live.textContent = ''; this.card.replaceChildren(); }
      return;
    }
    if (job !== this.job) { this.job = job; this.open(job); this.root.hidden = false; }
    const calm = this.calm();
    const s = sweepOf(t, job.total, calm);
    this.root.dataset.t = String(t);
    this.root.classList.toggle('still', calm);
    this.card.style.setProperty('--in', String(calm ? 1 : Math.max(0, Math.min(1, (t - 1) / 7))));
    this.card.style.setProperty('--out', String(s.out));
    const c = this.canvas.getContext('2d');
    // Đà của chiêu: đi hết pha khởi trong nửa đầu cảnh rồi giữ tư thế lấy đà
    if (c) drawCutin(c, { kind: job.kind, t, total: job.total, color: this.color, ink: this.colors.ink, paper: this.colors.paper, mirror: job.team === 1, calm }, job.kind === 'full' ? this.figure(job, calm ? 1 : Math.min(1, t / (job.total * 0.5))) : null);
  }
}
