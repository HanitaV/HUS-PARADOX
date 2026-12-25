import type { Stage, StoryStep } from '../contract/story';
import { hasKey, t } from '../i18n';
import type { App } from '../app/app';
import { CHARS_PER_SECOND } from '../app/settings';
import { VIEW_H } from '../contract/sim';
import type { SceneState } from '../render/scene';
import { ambientParams, button, h, setKey } from './dom';
import type { Layer } from './layers';
import { Typewriter, plainText } from './markup';
import { unitTag } from './unit-tag';

type Line = Extract<StoryStep, { kind: 'line' | 'narrate' }>;
type Choice = Extract<StoryStep, { kind: 'choice' }>;
const SKIP_HOLD_MS = 450;
/** Chặn bấm nhầm khi vừa lướt thoại xong thì hiện lựa chọn. */
const CHOICE_GUARD_MS = 300;
/** Cằm người trong thoại (y trên khung 270): bảng lựa chọn cao hơn mức này thì hàng người được nâng lên. */
const CHIN_Y = 184;
/** Dòng câu vừa nói cao tới đây thì bỏ, nhường chỗ cho mặt người. */
const SAID_TOP = 160;

/** Sân khấu truyện: nền + nhân vật trên canvas, khung thoại và lựa chọn bằng DOM. */
export class StageView {
  readonly scene: SceneState = { bg: 'hamic', cast: [], speaker: null, mode: 'speech' };
  private readonly name = h('div', { cls: 'speaker' });
  private readonly text = h('p', { cls: 'line' });
  private readonly time = h('time', { cls: 'stamp' });
  private readonly box = h('div', { cls: 'talk', attrs: { 'aria-hidden': 'true' } }, this.name, this.text, this.time, h('span', { cls: 'more' }));
  private readonly live = h('div', { cls: 'sr', attrs: { 'aria-live': 'polite' } });
  private readonly choices = h('div', { cls: 'choices' });
  private readonly hold = h('div', { cls: 'beat-ring', attrs: { 'aria-hidden': 'true' } });
  private writer: Typewriter | null = null;
  private shown = 0;
  private done: (() => void) | null = null;
  private beat: { left: number; held: number; armed: boolean; done: () => void } | null = null;
  private paused = false;
  /** Người đã được đọc tên kèm đơn vị: trình đọc màn hình chỉ nghe đơn vị ở câu đầu của mỗi người. */
  private readonly met = new Set<string>();

  readonly layer: Layer = {
    id: 'story',
    root: h('main', { cls: 'stage' }, this.live, this.box, this.choices, this.hold),
    onNav: (a, repeat) => {
      if (a === 'back' || a === 'pause') {
        if (!repeat && !this.paused) {
          this.paused = true;
          void this.onPause().then(() => { this.paused = false; });
        }
        return true;
      }
      if (this.done) {
        if (a === 'confirm' && !repeat) this.press();
        return true;
      }
      return this.beat !== null;
    },
    frame: (dt) => this.frame(dt),
  };

  constructor(private readonly app: App, private readonly onPause: () => Promise<void>) {
    this.layer.root.addEventListener('click', () => { if (this.done) this.press(); });
    this.box.hidden = true;
    this.hold.hidden = true;
  }

  attach(): void {
    if (this.app.layers.top !== this.layer) this.app.layers.show(this.layer);
  }

  private setStage(stage: Stage | undefined, speaker: string | null): void {
    if (stage?.bg) this.scene.bg = stage.bg;
    if (stage?.cast) this.scene.cast = stage.cast;
    this.scene.speaker = speaker;
    this.scene.mode = stage?.mode ?? 'speech';
    if (stage?.cue) this.app.storyCue(stage.cue);
  }

  line(step: Line): Promise<void> {
    this.attach();
    const speaker = step.kind === 'line' ? step.speakerId : null;
    this.setStage(step.stage, speaker);
    const text = t(step.textKey, ambientParams());
    this.box.className = `talk mode-${this.scene.mode}${speaker ? '' : ' narrate'}${speaker === 'an' ? ' mine' : ''}`;
    this.box.hidden = false;
    this.scene.boxed = this.scene.mode !== 'message'; // bong bóng tin nhắn hẹp, không che được chân người
    this.name.hidden = !speaker;
    if (speaker) {
      setKey(this.name, this.app.catalog.nameKey(speaker));
      const tag = unitTag(this.app.catalog, speaker);
      if (tag) this.name.append(tag);
    }
    const stampKey = `${step.textKey}.time`;
    this.time.hidden = !hasKey(stampKey);
    if (!this.time.hidden) setKey(this.time, stampKey);
    this.writer = new Typewriter(this.text, text);
    this.shown = 0;
    const unit = speaker && this.app.settings.unitTags && !this.met.has(speaker) ? this.app.catalog.unit(speaker) : null;
    if (unit && speaker) this.met.add(speaker);
    this.live.textContent = speaker
      ? unit
        ? t('a11y.says_unit', { name: t(this.app.catalog.nameKey(speaker)), unit: t(unit.nameKey), text: plainText(text) })
        : t('a11y.says', { name: t(this.app.catalog.nameKey(speaker)), text: plainText(text) })
      : plainText(text);
    return new Promise((resolve) => { this.done = resolve; });
  }

  private press(): void {
    const w = this.writer;
    if (w && this.shown < w.length) {
      this.shown = w.length;
      w.show(w.length);
      this.box.classList.add('full');
      return;
    }
    const done = this.done;
    this.done = null;
    this.scene.boxed = false;
    done?.();
  }

  beatFor(ms: number, stage: Stage | undefined): Promise<void> {
    this.attach();
    this.setStage(stage, null);
    this.box.hidden = true;
    this.scene.boxed = false;
    this.live.textContent = '';
    return new Promise((resolve) => {
      this.beat = { left: ms, held: 0, armed: false, done: resolve };
    });
  }

  /** Lựa chọn có hệ quả: lần đầu mở bản xem trước, phải xác nhận lần hai. */
  choose(step: Choice): Promise<string> {
    this.attach();
    // Bảng thay chỗ khung thoại. Câu vừa nói thu thành một dòng trên mép bảng để còn biết đang chọn vì điều gì; đổi cảnh, hay người nói đã đi, thì thôi.
    const who = this.scene.speaker;
    const moved = (step.stage?.bg && step.stage.bg !== this.scene.bg) || (who && step.stage?.cast && !step.stage.cast.includes(who));
    const said = this.box.hidden || moved ? null
      : h('p', { cls: 'said', attrs: { 'aria-hidden': 'true' } }, who ? h('b', { key: this.app.catalog.nameKey(who) }) : null, h('span'));
    if (said?.lastElementChild) said.lastElementChild.textContent = this.text.textContent;
    this.box.hidden = true;
    this.setStage(step.stage, null);
    this.scene.lift = 0;
    this.scene.boxed = true;
    this.live.textContent = '';
    const opened = performance.now();
    return new Promise((resolve) => {
      const finish = (id: string) => {
        this.app.audio.play('ui.confirm');
        this.choices.replaceChildren();
        this.scene.lift = 0;
        this.scene.boxed = false;
        resolve(id);
      };
      /** Đặt bảng xuống đáy, bỏ dòng câu vừa nói nếu nó không vừa, rồi nâng hàng người cho mặt nằm trên bảng (chỉ nâng thêm, để người không nhấp nhô giữa hai bước). */
      const place = (panel: HTMLElement) => {
        this.choices.replaceChildren(...(said ? [said] : []), panel);
        const f = this.layer.root.getBoundingClientRect();
        const topOf = (e: HTMLElement) => ((e.getBoundingClientRect().top - f.top) / f.height) * VIEW_H;
        if (said && (said.scrollWidth > said.clientWidth || topOf(said) < SAID_TOP)) said.remove();
        this.scene.lift = Math.max(this.scene.lift ?? 0, CHIN_Y - topOf(this.choices.firstElementChild as HTMLElement));
      };
      const list = (focus?: string) => {
        // Focus vào nút là trình đọc nói luôn tên nhóm: câu hỏi.
        place(h('section', { cls: 'panel choice', attrs: { role: 'group', ...(step.promptKey ? { 'aria-labelledby': 'choice-ask' } : {}) } },
          step.promptKey ? h('h2', { key: step.promptKey, attrs: { id: 'choice-ask' } }) : null,
          h('div', { cls: 'stack' }, ...step.options.map((o) => {
            const el = button(o.textKey, () => {
              if (performance.now() - opened < CHOICE_GUARD_MS) return;
              if (o.previewKeys?.length) preview(o);
              else finish(o.id);
            }, { cls: 'long', attrs: { 'data-id': o.id } });
            const mate = this.app.catalog.joins(step.nodeId, o.id);
            const tag = mate && unitTag(this.app.catalog, mate);
            if (tag) el.append(tag);
            return el;
          }))));
        (this.choices.querySelector<HTMLElement>(focus ? `[data-id="${focus}"]` : 'button'))?.focus();
      };
      const preview = (o: Choice['options'][number]) => {
        this.app.audio.play('ui.paper');
        // Hệ quả là mô tả của nút được focus, nên được đọc đúng một lần khi bảng mở.
        const back = button('ui.choice.back', () => { this.app.audio.play('ui.back'); list(o.id); }, { attrs: { 'aria-describedby': 'choice-cost' } });
        place(h('section', { cls: 'panel choice', attrs: { role: 'group', 'aria-labelledby': 'choice-ask' } },
          h('h2', { key: o.textKey, attrs: { id: 'choice-ask' } }), h('ul', { attrs: { id: 'choice-cost' } }, ...(o.previewKeys ?? []).map((key) => h('li', { key }))),
          h('div', { cls: 'pair' }, back, button('ui.choice.confirm', () => finish(o.id), { cls: 'danger' }))));
        back.focus();
      };
      list();
    });
  }

  private frame(dt: number): void {
    this.app.scene.draw(this.scene, dt);
    if (this.paused) return;
    const w = this.writer;
    if (w && this.done && this.shown < w.length) {
      const before = Math.floor(this.shown / 3);
      this.shown = Math.min(w.length, this.shown + (CHARS_PER_SECOND[this.app.settings.textSpeed] * dt) / 1000);
      w.show(this.shown);
      if (Math.floor(this.shown / 3) !== before) this.app.audio.play('ui.type');
      if (this.shown >= w.length) this.box.classList.add('full');
    }
    const b = this.beat;
    if (!b) return;
    const held = this.app.input.confirmHeld() || this.app.input.anyPointerHeld();
    if (!held) b.armed = true; // phải nhả nút của dòng thoại trước rồi mới tính là giữ để bỏ qua
    b.held = held && b.armed ? b.held + dt : 0;
    b.left -= dt;
    this.hold.hidden = b.held === 0;
    this.hold.style.setProperty('--p', String(Math.min(1, b.held / SKIP_HOLD_MS)));
    if (b.left <= 0 || b.held >= SKIP_HOLD_MS) {
      this.beat = null;
      this.hold.hidden = true;
      b.done();
    }
  }
}
