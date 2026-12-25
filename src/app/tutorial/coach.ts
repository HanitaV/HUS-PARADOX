/** Người nhắc bước: giữ thứ tự bước, dòng nhắc trên màn hình và nút bỏ qua. battle.ts gọi mỗi tick và mỗi khung hình. */
import type { App } from '../app';
import { button, h, setKey } from '../../ui/dom';
import { codeLabel } from '../../input/labels';
import { t } from '../../i18n';
import type { RoomItem, Step } from './data';
import { track, type Frame, type Tracker } from './goals';

/** Tick giữ dấu "được rồi" trước khi sang bước kế. */
const CHEER = 36;
const MISS_MS = 1800;

export class Coach {
  readonly root: HTMLElement;
  /** Id các bước đã xong hoặc bỏ qua, theo thứ tự. Khu rộng ra vào nhiều lần vẫn giữ. */
  readonly passed: string[] = [];
  private readonly text = h('p', { cls: 'coach-text', attrs: { role: 'status' } });
  private readonly note = h('p', { cls: 'coach-note', attrs: { hidden: '' } });
  private readonly where = h('span', { cls: 'coach-where' });
  private readonly skipBtn: HTMLButtonElement;
  private readonly trackers = new Map<string, Tracker>();
  private cheer = 0;
  private stuckMs = 0;
  private missMs = 0;
  private shown: Step | null = null;

  constructor(private readonly app: App, private readonly item: RoomItem, private readonly o: { nameKey: string; offset: number; total: number; stuckMs: number }) {
    this.skipBtn = button('tut.skip.btn', () => this.skip(), { cls: 'coach-skip', attrs: { 'data-id': 'tut-skip', hidden: '', tabindex: '-1' } });
    this.root = h('div', { cls: 'coach' }, this.where, this.text, this.note, this.skipBtn);
    this.show();
  }

  /** Bước đang nhắc; null khi đã hết. */
  get step(): Step | null { return this.item.steps.find((s) => !this.passed.includes(s.id)) ?? null; }
  get slot(): string { return this.shown?.slot ?? ''; }

  private show(): void {
    this.shown = this.step;
    this.stuckMs = this.missMs = 0;
    this.skipBtn.hidden = true;
    this.note.hidden = true;
    this.root.classList.remove('good');
    this.relabel();
  }

  /** Vẽ lại chữ: đổi bước, đổi phím, hoặc vừa chuyển giữa bàn phím và tay cầm. */
  relabel(): void {
    const s = this.shown;
    if (!s) return;
    const key = this.app.input.lastDevice === 'pad' ? t('ui.pad.select') : codeLabel(this.app.input.journalKey);
    this.root.dataset.step = s.id;
    setKey(this.where, 'tut.count', { name: t(this.o.nameKey), n: this.o.offset + this.passed.length + 1, total: this.o.total });
    if (s.textKey) setKey(this.text, s.textKey);
    else setKey(this.text, 'tut.s.so', { key });
    if (s.goal.k === 'journal') setKey(this.skipBtn, 'tut.skip.btn');
    else setKey(this.skipBtn, 'tut.skip', { key });
  }

  private pass(id: string): void {
    if (this.passed.includes(id)) return;
    const current = id === this.shown?.id;
    this.passed.push(id);
    if (!current) return;
    this.cheer = CHEER;
    this.app.audio.play('ui.match');
    this.root.classList.add('good');
    this.skipBtn.hidden = true;
    setKey(this.note, 'tut.good');
    this.note.hidden = false;
  }

  /** Một tick sim. true = hết bước, rời phòng. */
  tick(f: Frame): boolean {
    const open = this.item.steps.filter((s) => !this.passed.includes(s.id));
    const watch = this.cheer > 0 && !this.item.anyOrder ? [] : this.item.anyOrder ? open : open.slice(0, 1);
    for (const s of watch) {
      let tr = this.trackers.get(s.id);
      if (!tr) this.trackers.set(s.id, tr = track(s.goal));
      const v = tr(f);
      if (v === 'done') this.pass(s.id);
      else if (v === 'miss' && s.id === this.shown?.id) {
        setKey(this.note, 'tut.again');
        this.note.hidden = false;
        this.missMs = MISS_MS;
      }
    }
    if (this.cheer > 0 && --this.cheer === 0) {
      if (!this.step) return true;
      this.show();
    }
    return false;
  }

  frame(dt: number): void {
    if (this.missMs > 0 && (this.missMs -= dt) <= 0 && !this.cheer) this.note.hidden = true;
    if (!this.cheer && (this.stuckMs += dt) > this.o.stuckMs) this.skipBtn.hidden = false;
  }

  /** Bỏ qua bước, chỉ khi nút đã hiện. Trả true nếu phím bấm đã được dùng cho việc này. */
  skipByKey(): boolean {
    if (this.skipBtn.hidden || this.shown?.goal.k === 'journal') return false;
    this.skip();
    return true;
  }
  private skip(): void {
    if (!this.shown || this.cheer) return;
    this.passed.push(this.shown.id);
    this.app.audio.play('ui.confirm');
    // Đi qua cùng chỗ chờ với bước làm xong để tick() quyết định rời phòng hay sang bước.
    this.cheer = 1;
    this.skipBtn.hidden = true;
  }
  journalClosed(): void {
    if (this.shown?.goal.k === 'journal') this.pass(this.shown.id);
  }
}
