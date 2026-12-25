/**
 * Lớp phủ hoạt cảnh khoảnh khắc: hình trên canvas 480×270, chữ là DOM để đọc được ở mọi cỡ chữ. Mọi chuyển động theo số tick truyền vào.
 * Ba chỗ dùng: trong trận (battle.ts bước cảnh), giữa hai bước truyện (showMoment, chặn màn) và mẩu giấy ở góc (Slips, không chặn).
 */
import type { App } from '../app/app';
import { MomentDirector, momentDefs, type MomentCue, type MomentJob, type MomentLog } from '../app/moments';
import { TICK_HZ, VIEW_H, VIEW_W, type EntityView } from '../contract/sim';
import { t as text } from '../i18n';
import { drawMoment, slideOf, type MomentArt, type MomentColors, type Still } from '../render/moment-cut';
import type { Palette } from '../render/palette';
import { h } from './dom';
import { iconCanvas } from './icon-canvas';

const TICK_MS = 1000 / TICK_HZ;
const PLAIN = '#7b806c';

/** Màu lấy từ bảng token CSS, để đổi giao diện là hoạt cảnh đổi theo. Nét của môn theo màu thân trùm, vì hai thứ đứng cạnh nhau. */
let colors: MomentColors | null = null;
export function momentColors(palette: Pick<Palette, 'tone'>): MomentColors {
  if (colors) return colors;
  const css = getComputedStyle(document.documentElement);
  const v = (name: string): string => css.getPropertyValue(`--color-${name}`).trim() || PLAIN;
  return (colors = { ink: v('ink'), ink2: v('ink2'), paper: v('paper'), paper2: v('paper2'), kraft: v('kraft'), accent: v('accent'), rust: v('control-focus'), gt: palette.tone('c.boss.gt', true)[0], ds: palette.tone('c.boss.ds', true)[0], xs: palette.tone('c.boss.xs', true)[0] });
}

export interface MomentSource {
  still(e: EntityView, asIs: boolean): Still | null;
  person(id: string, facing: 1 | -1): Still | null;
  /** Chân của thực thể trên màn. */
  at(e: EntityView): { x: number; y: number };
  /** Nơi có các ô HUD, để món đồ bay đúng chỗ. */
  hud: HTMLElement;
}
const SLOT: Readonly<Record<'tool0' | 'tool1' | 'chips', string>> = { tool0: '.actionbar.t0 [data-slot="tool0"]', tool1: '.actionbar.t0 [data-slot="tool1"]', chips: '.actionbar.t0 .chips' };

export class MomentView {
  readonly root = h('div', { cls: 'moment', attrs: { hidden: '' } });
  /** Luôn có mặt cạnh lớp phủ: vùng nằm trong phần vừa bỏ `hidden` thì nhiều trình đọc bỏ qua. */
  readonly live = h('div', { cls: 'sr', attrs: { role: 'status' } });
  private readonly canvas = h('canvas', { attrs: { width: String(VIEW_W), height: String(VIEW_H), 'aria-hidden': 'true' } });
  private readonly card = h('div', { cls: 'mo-card' });
  private job: MomentJob | null = null;
  private last = -1;
  private icon: HTMLCanvasElement | null = null;

  constructor(private readonly app: Pick<App, 'catalog' | 'palette' | 'settings' | 'audio' | 'captions'>, private readonly from: MomentSource | null) {
    this.root.append(this.canvas, this.card);
  }

  private open(job: MomentJob): void {
    const { def } = job;
    this.icon = null;
    this.last = -1;
    this.root.className = `moment m-${def.look} ${job.kind}`;
    Object.assign(this.root.dataset, { moment: job.id, subject: job.subject ?? '' });
    const line = (cls: string, key?: string): HTMLElement | null => (key ? h('span', { cls, key, params: job.params }) : null);
    const names = def.look === 'versus' ? (job.who ?? []).map((id, i, all) => h('b', { cls: `mo-name s${i < all.length / 2 ? 0 : 1}`, key: this.app.catalog.nameKey(id) })) : [];
    const side = (s: number): HTMLElement | null => (names.length ? h('div', { cls: `mo-side s${s}` }, ...names.filter((x) => x.classList.contains(`s${s}`))) : null);
    this.card.replaceChildren(...[
      side(0), side(1), line('mo-kicker', job.kickerKey), job.titleKey ? h('strong', { cls: 'mo-title', key: job.titleKey, params: job.params }) : null, line('mo-sub', job.subKey), line('mo-note', job.noteKey),
    ].filter((x) => x !== null));
    const say = [job.titleKey, job.subKey, job.noteKey].flatMap((k) => (k ? [text(k, job.params)] : [])).join('. ');
    this.live.textContent = job.kickerKey ? text('a11y.says', { name: text(job.kickerKey), text: say }) : say;
    if (def.sound) { this.app.audio.play(def.sound); this.app.captions.show(`sub.sim.${def.sound}`); }
  }

  private art(job: MomentJob): MomentArt {
    const { from } = this;
    const n = job.who?.length ?? 0;
    const figures = !from ? [] : job.entity ? [from.still(job.entity, job.def.look === 'down')] : (job.who ?? []).map((id, i) => from.person(id, job.def.look === 'versus' && i >= n / 2 ? -1 : 1));
    const art: MomentArt = { figures };
    if (job.entity && from) art.at = from.at(job.entity);
    if (job.icon) { this.icon ??= iconCanvas(job.icon); art.icon = this.icon; }
    if (job.slot && from) {
      const box = this.root.getBoundingClientRect();
      const r = (from.hud.querySelector(SLOT[job.slot]) ?? from.hud.querySelector(SLOT.chips))?.getBoundingClientRect();
      const u = box.width / VIEW_W;
      if (r && r.width > 0 && u > 0) art.target = { x: (r.left + r.width / 2 - box.left) / u, y: (r.top + r.height / 2 - box.top) / u };
    }
    if (job.def.look === 'versus') { const c = (i: number): string => this.app.catalog.unit(job.who?.[i] ?? '')?.color ?? PLAIN; art.sides = [c(0), c(n / 2)]; }
    return art;
  }

  /** Gọi mỗi khung hình. `job` null: hết cảnh, gỡ ngay. */
  update(job: MomentJob | null, t: number): void {
    if (!job) {
      if (this.job) { this.job = null; this.root.hidden = true; this.live.textContent = ''; this.card.replaceChildren(); }
      return;
    }
    if (job !== this.job) { this.job = job; this.root.hidden = false; this.open(job); }
    if (t === this.last) return;
    this.last = t;
    const calm = this.app.settings.reduceFlash;
    const s = slideOf(t, job.total);
    this.root.dataset.t = String(t);
    this.root.classList.toggle('still', calm);
    this.card.style.setProperty('--in', String(s.in));
    this.card.style.setProperty('--out', String(s.out));
    const c = this.canvas.getContext('2d');
    if (c) drawMoment(c, { id: job.id, look: job.def.look, kind: job.kind, t, total: job.total, calm, subject: job.subject, path: job.path, colors: momentColors(this.app.palette), art: this.art(job) });
  }
}

/** Một hoạt cảnh chặn màn giữa hai bước truyện. Tắt hoạt cảnh hoặc không cần chiếu thì trả về ngay. */
export function showMoment(app: App, cue: MomentCue, log: MomentLog, drawScene: (dt: number) => void): Promise<void> {
  const dir = new MomentDirector(momentDefs(app.db), () => app.settings.ultCut, log);
  if (!dir.push(cue)) return Promise.resolve();
  return new Promise((resolve) => {
    const view = new MomentView(app, null);
    let acc = 0;
    let presses = app.input.presses;
    let done = false;
    app.layers.show({
      id: 'moment', root: h('main', { cls: 'stage moment-stage' }, view.root, view.live),
      onNav: () => true,
      frame: (dt) => {
        if (done) return;
        drawScene(dt);
        acc = Math.min(acc + dt, TICK_MS * 6);
        while (acc >= TICK_MS && dir.job) { acc -= TICK_MS; dir.step(); }
        if (app.input.presses !== presses) { presses = app.input.presses; if (dir.skip()) app.input.swallow(); }
        // Giữ khung cuối trên màn cho tới khi màn sau thay chỗ
        if (dir.job) view.update(dir.job, dir.t);
        else { done = true; resolve(); }
      },
    });
    view.update(dir.job, 0);
  });
}

/** Mẩu giấy ở góc: manh mối mới, chuyện bên lề. Không chặn gì; nằm chờ khi đang mở menu. */
export class Slips {
  readonly root = h('div', { cls: 'slips', attrs: { role: 'status', 'aria-live': 'polite' } });
  private dir: MomentDirector | null = null;
  private shown: MomentJob | null = null;
  private acc = 0;
  constructor(private readonly app: App) {}

  push(cue: MomentCue, log: MomentLog): void {
    this.dir ??= new MomentDirector(momentDefs(this.app.db), () => this.app.settings.ultCut, { has: () => false, add: () => {} }, 4);
    const seen = log.has(cue.key);
    log.add(cue.key);
    if (!seen) this.dir.push(cue);
  }
  clear(): void { this.dir = null; this.shown = null; this.root.replaceChildren(); }

  frame(dt: number): void {
    const { dir } = this;
    if (!dir) return;
    const live = ['story', 'battle'].includes(this.app.layers.top?.id ?? '') && !document.querySelector('.moment:not([hidden]), .cutin:not([hidden]), .room-title');
    this.root.hidden = !live;
    if (!live) return;
    for (this.acc = Math.min(this.acc + dt, TICK_MS * 6); this.acc >= TICK_MS; this.acc -= TICK_MS) dir.step();
    const { job } = dir;
    if (job !== this.shown) {
      this.shown = job;
      this.root.replaceChildren(...(job ? [h('div', { cls: `slip is-${job.id}`, attrs: { 'data-moment': job.id } }, h('span', { cls: 'mo-kicker', key: job.kickerKey ?? '' }), h('span', { cls: 'mo-title', key: job.titleKey ?? '', params: job.params }))] : []));
      if (job?.def.sound) { this.app.audio.play(job.def.sound); this.app.captions.show(`sub.sim.${job.def.sound}`); }
    }
    if (!job) return;
    const s = slideOf(dir.t, job.total);
    this.root.style.setProperty('--in', String(s.in * (1 - s.out)));
  }
}
