import type { Settings } from '../app/settings';
import type { SimSnapshot } from '../contract/sim';
import { activeOf } from '../render/battle-fx';
import { t } from '../i18n';
import { h, place, setKey } from './dom';
import { plainText } from './markup';

/**
 * Dấu nhắc nhỏ cạnh nhân vật, đứng ngoài HUD: cửa phản đòn (luôn có), và dấu sắp trúng đòn khi thanh hành động đang ẩn
 * (có thanh thì ô Né tự báo, không báo hai chỗ).
 */
export class FxMarks {
  readonly root = h('div', { cls: 'fx-marks' });
  private readonly riposte = h('div', { cls: 'mark-riposte', attrs: { hidden: '', 'aria-hidden': 'true' } });
  private readonly dodge = h('div', { cls: 'mark-dodge', attrs: { hidden: '', 'aria-hidden': 'true' } }, h('i'), h('i'));
  /** Vùng đọc luôn có mặt: từng nấc của chuỗi đỡ, cửa phản đòn, lúc địch chậm lại. Mỗi việc nói một lần. */
  private readonly live = h('div', { cls: 'sr', attrs: { role: 'status' } });
  private said = '';

  constructor(private readonly settings: () => Pick<Settings, 'actionBar' | 'dodgeHint'>) {
    this.root.append(this.riposte, this.dodge, this.live);
  }
  /** Phím đánh có thể vừa đổi: viết lại chữ. */
  relabel(): void { setKey(this.riposte, 'ui.riposte.mark'); }

  private say(s: SimSnapshot): void {
    const c = s.counter;
    const now = c?.ready ? 'ready' : s.slow?.left && s.slow.team === 0 ? 'slow' : c?.n ? `chain:${c.n}` : '';
    if (now === this.said) return;
    this.said = now;
    this.live.textContent = now === 'ready' ? plainText(t('ui.riposte.mark')) : now === 'slow' ? t('a11y.slow') : c?.n ? t('a11y.guard_chain', { n: c.n, need: c.need }) : '';
  }

  update(s: SimSnapshot, hide: boolean): void {
    this.say(s);
    const me = activeOf(s);
    const set = this.settings();
    const ready = !hide && !!me && (s.counter?.ready ?? 0) > 0;
    if (ready && this.riposte.hidden) this.relabel();
    this.riposte.hidden = !ready;
    const near = !hide && !!me?.threat && set.dodgeHint && set.actionBar === 'off';
    this.dodge.hidden = !near;
    if (!me || !(ready || near)) return;
    const [x, y] = [me.x + me.w / 2 - s.camera.x, me.y - s.camera.y];
    if (ready) { place(this.riposte, Math.min(430, Math.max(50, x)), Math.max(24, y - 12)); this.riposte.style.setProperty('--left', String((s.counter?.ready ?? 0) / Math.max(1, s.counter?.readyMax ?? 1))); }
    if (near) place(this.dodge, x, y + me.h / 2);
  }
}
