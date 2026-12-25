/**
 * Trang Riêng trên HUD: bảng đề, mảnh đang cầm, nhãn số trên mảnh, đồng hồ, nấc giáp.
 * Đọc đúng snapshot.nhot; snapshot không nói mảnh nào đúng nên ở đây cũng không lộ được.
 */
import { TICK_HZ, type NhotView, type SimSnapshot } from '../contract/sim';
import { t } from '../i18n';
import { h, place, setKey } from './dom';
import { fracMarkup, setMath, type Frac } from './math';
import { promptOf, sayFrac } from './nhot-text';

/** Mảnh lúc ra đề còn nằm sát sàn (bệ chưa nâng), nên đợi bệ nâng xong mới đọc chỗ. */
const HANG = 43;
const sayPlace = (x: NhotView['pieces'][number], floor: number): string => {
  const up = floor - HANG - x.y;
  return t(`a11y.nhot.${up < 2 ? 'o_san' : up <= 48 ? 'o_thap' : 'o_cao'}`, { v: sayFrac(x.value as Frac) });
};

export class NhotBoard {
  /** Nấc giáp, gắn vào thanh máu trùm. Khấc đầy hay rỗng khác nhau bằng hình. */
  readonly armor = h('div', { cls: 'nhot-armor', attrs: { role: 'img', hidden: '' } });
  readonly root = h('div', { cls: 'nhot', attrs: { hidden: '' } });
  private readonly title = h('strong', { cls: 'nhot-title' });
  private readonly ask = h('div', { cls: 'nhot-ask', attrs: { 'aria-hidden': 'true' } });
  private readonly held = h('div', { cls: 'nhot-held', attrs: { 'aria-hidden': 'true' } });
  private readonly line = h('p', { cls: 'nhot-line' });
  private readonly hint = h('p', { cls: 'nhot-hint', attrs: { 'aria-hidden': 'true' } });
  private readonly clockFill = h('i');
  private readonly clockText = h('b');
  private readonly clock = h('div', { cls: 'nhot-clock', attrs: { role: 'timer', 'aria-live': 'off' } }, h('span', {}, this.clockFill), this.clockText);
  /** Trần của cả trang: vạch chia nấc, khác hình với đồng hồ từng đề. */
  private readonly capFill = h('i');
  private readonly capText = h('b');
  private readonly cap = h('div', { cls: 'nhot-cap', attrs: { role: 'timer', 'aria-live': 'off' } }, this.capText, h('span', {}, this.capFill));
  private readonly board = h('div', { cls: 'nhot-board' }, this.title, h('div', { cls: 'nhot-row' }, this.ask, this.held), this.hint, this.line, this.clock, this.cap);
  private readonly live = h('div', { cls: 'sr', attrs: { 'aria-live': 'polite', role: 'status' } });
  private readonly labels: HTMLElement[] = [];
  private sig = '';
  private asked = '';
  private heldSaid: number | null = null;
  private clockMax = 1;
  private capSaid = false;
  private armorSig = '';

  constructor() { this.root.append(this.board, this.live); }

  /** true: đang ở trong trang (HUD thường nhường chỗ). */
  update(s: SimSnapshot): boolean {
    const n = s.nhot;
    const on = !!n && n.step !== 'thuong';
    this.root.hidden = !on;
    this.setArmor(on && n.armorMax > 0 ? n : null);
    if (!n || !on) { this.sig = this.asked = ''; this.live.textContent = ''; this.show([], s); return false; }
    const sig = JSON.stringify([n.step, n.q, n.held, n.hint, n.reveal, Math.ceil(n.lock / TICK_HZ), n.step === 'vao' && n.t >= 60, n.step === 'ra']);
    if (sig !== this.sig) { this.sig = sig; this.write(n); }
    this.setClock(n);
    this.setCap(n);
    // Lúc bệ còn đang nâng, nhãn chồng lên nhau ở sát sàn: đợi gần tới nơi mới hiện (cùng mốc với src/render/nhot.ts)
    this.show(n.step === 'de' && n.t < n.total - 15 ? [] : n.pieces, s, n);
    this.say(n, s);
    return n.step !== 'bao';
  }
  /** Vừa đổi giữa bàn phím và tay cầm. */
  relabel(): void { this.sig = ''; }

  private write(n: NhotView): void {
    this.root.dataset['step'] = n.step;
    this.root.dataset['subject'] = n.subject;
    // Bảng chỉ mở ở nhịp cuối lúc vào, và khép lại lúc ra
    this.board.hidden = (n.step === 'vao' && n.t < 60) || n.step === 'ra';
    const intro = n.step === 'bao' || n.step === 'vao';
    this.title.hidden = !intro;
    if (intro) setKey(this.title, n.step === 'bao' ? 'ui.nhot.bao' : 'ui.nhot.ten');
    this.ask.hidden = intro || !n.q;
    const p = n.q ? promptOf(n.q) : null;
    if (p) setMath(this.ask, t(`ui.nhot.de.${p.id}`, p.see));
    const inHand = n.pieces.find((x) => x.ix === n.held);
    this.held.hidden = intro || n.reveal !== null || n.step === 'dung' || n.step === 'khep';
    this.held.classList.toggle('empty', !inHand);
    const num = h('b');
    if (inHand) setMath(num, fracMarkup(inHand.value));
    this.held.replaceChildren(h('small', { key: 'ui.nhot.cam' }), num);
    this.hint.hidden = !p || n.hint === 0 || (n.step !== 'de' && n.step !== 'danh');
    if (p && !this.hint.hidden) setMath(this.hint, t(`ui.nhot.nhac.${p.id}`));
    this.line.className = `nhot-line ${n.step}`;
    if (n.step === 'bao') setKey(this.line, 'ui.nhot.nut');
    else if (n.step === 'vao') setKey(this.line, 'ui.nhot.luat');
    else if (n.step === 'dung') setKey(this.line, 'ui.nhot.dung');
    else if (n.step === 'khep') setKey(this.line, 'ui.nhot.khep');
    else if (n.reveal) setMath(this.line, t(n.lock > 0 ? 'ui.nhot.lo' : 'ui.nhot.lo_gio', { v: fracMarkup(n.reveal) }));
    else if (n.held !== null) setKey(this.line, n.melee ? 'ui.nhot.can_chien' : 'ui.nhot.nem');
    else if (n.step === 'danh' && n.lock > 0) setKey(this.line, 'ui.nhot.khoa', { seconds: Math.ceil(n.lock / TICK_HZ) });
    else setKey(this.line, 'ui.nhot.nhat');
  }

  private setClock(n: NhotView): void {
    // Giữ chỗ cho đồng hồ từ lúc ra đề để bảng không giật
    this.clock.hidden = n.clock === null;
    if (n.clock === null) return;
    if (n.step === 'de') this.clockMax = n.clock;
    this.clockMax = Math.max(this.clockMax, n.clock);
    this.clockFill.style.transform = `scaleX(${Math.round((n.clock / this.clockMax) * 200) / 200})`;
    const sec = String(Math.ceil(n.clock / TICK_HZ));
    if (this.clockText.dataset['n'] !== sec) { this.clockText.dataset['n'] = sec; setKey(this.clockText, 'ui.nhot.gio', { seconds: sec }); }
    this.clock.classList.toggle('late', n.clock <= 5 * TICK_HZ);
  }

  private setCap(n: NhotView): void {
    this.cap.hidden = n.cap === null || n.step === 'khep' || n.armor === 0;
    if (!n.cap || n.armor === 0) { this.capSaid = false; return; }
    this.capFill.style.transform = `scaleX(${Math.round((n.cap.left / n.cap.total) * 200) / 200})`;
    const late = n.cap.left <= 5 * TICK_HZ;
    const sec = String(Math.ceil(n.cap.left / TICK_HZ));
    const id = `${late}${sec}`;
    if (this.capText.dataset['n'] !== id) { this.capText.dataset['n'] = id; setKey(this.capText, late ? 'ui.nhot.sap_khep' : 'ui.nhot.tran', { seconds: sec }); }
    this.cap.classList.toggle('late', late);
    if (late && !this.capSaid && n.step !== 'khep') { this.capSaid = true; this.live.textContent = t('ui.nhot.sap_khep', { seconds: sec }); }
  }

  private show(list: readonly NhotView['pieces'][number][], s: SimSnapshot, n?: NhotView): void {
    while (this.labels.length < list.length) {
      const el = h('div', { cls: 'nhot-piece', attrs: { 'aria-hidden': 'true' } });
      this.labels.push(el);
      this.root.prepend(el);
    }
    this.labels.forEach((el, i) => {
      const x = list.find((p) => p.ix === i);
      el.hidden = !x;
      if (!x || !n) return;
      const v = fracMarkup(x.value as Frac);
      if (el.dataset['v'] !== v) { el.dataset['v'] = v; setMath(el, v); }
      const cls = `nhot-piece ${x.at}${n.dim === x.ix ? ' dim' : ''}${n.lock > 0 && x.at === 'san' ? ' locked' : ''}${n.step === 'de' ? ' grow' : ''}`;
      if (el.className !== cls) el.className = cls;
      // Neo theo đáy: phân số cao hơn thì mọc lên, không lấn xuống đầu người đứng dưới
      place(el, x.x - s.camera.x, x.y - s.camera.y + (x.at === 'san' ? 8 : 0));
    });
  }

  private setArmor(n: NhotView | null): void {
    if (n?.step === 'vao' && n.t < 60) n = null; // giáp cài từng tấm ở nhịp cuối
    const sig = n ? `${n.armor}/${n.armorMax}` : '';
    if (sig === this.armorSig) return;
    this.armorSig = sig;
    this.armor.hidden = !n;
    if (!n) return;
    this.armor.setAttribute('aria-label', t('a11y.nhot.giap', { n: n.armor, max: n.armorMax }));
    this.armor.replaceChildren(...Array.from({ length: n.armorMax }, (_, i) => h('i', { cls: i < n.armor ? 'full' : '' })));
  }

  /** Câu cho trình đọc: đề kèm các mảnh đọc một lần khi ra đề; rồi chỉ báo khi đổi mảnh đang cầm hoặc khi lộ đáp số. */
  private say(n: NhotView, s: SimSnapshot): void {
    if (n.step === 'bao') { this.speak('bao', () => t('ui.nhot.bao')); return; }
    if (n.step === 'khep') { this.speak('khep', () => t('ui.nhot.khep')); return; }
    if (n.reveal) { const r = n.reveal; this.speak(`lo${JSON.stringify(n.q)}`, () => t('a11y.nhot.lo', { v: sayFrac(r) })); return; }
    if (!n.q || (n.step !== 'danh' && !(n.step === 'de' && n.t >= n.total - 4))) return;
    const q = n.q;
    const id = JSON.stringify(q);
    if (this.asked !== id) {
      this.heldSaid = null;
      this.speak(id, () => {
        const p = promptOf(q);
        const list = [...n.pieces].sort((a, b) => a.x - b.x).map((x) => sayPlace(x, s.room.solids[0]?.y ?? 236)).join(', ');
        return t('a11y.nhot.manh', { de: t(`a11y.nhot.${p.id}`, p.say), list });
      });
      return;
    }
    if (n.held !== this.heldSaid) {
      this.heldSaid = n.held;
      const x = n.pieces.find((p) => p.ix === n.held);
      if (x) this.live.textContent = t('a11y.nhot.cam', { v: sayFrac(x.value as Frac) });
    }
  }
  private speak(id: string, text: () => string): void {
    if (this.asked === id) return;
    this.asked = id;
    this.live.textContent = text();
  }
}
