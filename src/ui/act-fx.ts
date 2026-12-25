import type { EntityView, SimSnapshot } from '../contract/sim';
import { t } from '../i18n';
import { h } from './dom';
import { secondsLeft } from './action-bar';

/** Phần thêm trên ba ô Né, Đỡ, Đánh: báo sắp trúng, đếm ngược khoảng chậm và hồi của nó, chuỗi đỡ, cửa phản đòn. Kiểu ở styles/fx.css. */
export class ActFx {
  private readonly count = h('b', { cls: 'fx-count', attrs: { 'aria-hidden': 'true' } });
  private readonly cd = h('i', { cls: 'fx-cd', attrs: { hidden: '' } });
  private readonly cdNum = h('span', { cls: 'fx-cdnum', attrs: { 'aria-hidden': 'true' } });
  private readonly pips = h('span', { cls: 'fx-pips', attrs: { hidden: '', 'aria-hidden': 'true' } });
  private pipSig = '';
  private wasCd = 0;

  constructor(private readonly dodge: HTMLElement, private readonly guard: HTMLElement, private readonly attack: HTMLElement, private readonly side: 0 | 1) {
    dodge.querySelector('.face')?.append(this.cd, this.cdNum, this.count);
    guard.querySelector('.face')?.append(this.pips);
  }

  /** Tình trạng thêm vào nhãn của ô, chữ cho trình đọc màn hình (ô là `img` nên phần con không được đọc). Không có số đếm từng phần mười giây. */
  notes(s: SimSnapshot, me: EntityView | undefined): { dodge?: string; guard?: string; attack?: string } {
    const c = this.side === 0 ? s.counter : undefined;
    const riposte = c?.ready ? t('a11y.note.riposte') : undefined;
    return {
      dodge: s.slow?.team === this.side && s.slow.left ? t('a11y.note.slow') : me?.threat ? t('a11y.note.threat') : s.slow?.cd[this.side] ? t('a11y.note.slow_cd') : undefined,
      guard: riposte ?? (c?.n ? t('a11y.guard_chain', { n: c.n, need: c.need }) : undefined),
      attack: riposte,
    };
  }

  update(s: SimSnapshot, me: EntityView | undefined): void {
    const flag = (el: HTMLElement, name: string, on: boolean): void => { if (on !== name in el.dataset) { if (on) el.dataset[name] = '1'; else delete el.dataset[name]; } };
    const text = (el: HTMLElement, v: string): void => { if (el.textContent !== v) el.textContent = v; };
    const { slow, counter } = s;
    const left = slow?.team === this.side ? slow.left : 0;
    const cd = left ? 0 : (slow?.cd[this.side] ?? 0);
    flag(this.dodge, 'slow', left > 0);
    flag(this.dodge, 'threat', !!me?.threat && !left);
    text(this.count, left ? secondsLeft(left) : '');
    text(this.cdNum, cd ? secondsLeft(cd) : '');
    this.cd.hidden = !cd;
    if (cd && slow) this.cd.style.setProperty('--k', (1 - cd / slow.cdMax).toFixed(2));
    // Nháy đúng một lần khi hồi xong
    if (this.wasCd > 0 && !cd && !left) { this.dodge.classList.remove('pop'); void this.dodge.offsetWidth; this.dodge.classList.add('pop'); }
    this.wasCd = cd;

    const mine = this.side === 0 ? counter : undefined;
    const ready = (mine?.ready ?? 0) > 0;
    flag(this.guard, 'riposte', ready);
    flag(this.attack, 'riposte', ready);
    const sig = mine ? `${mine.n}/${mine.need}` : '';
    if (sig === this.pipSig) return;
    this.pipSig = sig;
    this.pips.hidden = !mine?.n;
    if (!mine) return;
    this.pips.replaceChildren(...Array.from({ length: mine.need }, (_, i) => h('i', { cls: i < mine.n ? 'on' : '' })));
  }
}
