import type { ContentDb } from '../contract/content';
import { setLocale } from '../i18n';
import { AudioEngine } from '../audio/audio';
import { Input } from '../input/input';
import { btnLabel } from '../input/labels';
import { Palette } from '../render/palette';
import { SceneRenderer } from '../render/scene';
import { View } from '../render/view';
import { Captions, Toasts } from '../ui/captions';
import { h, setKey } from '../ui/dom';
import { Slips } from '../ui/moment';
import { Layers } from '../ui/layers';
import { setKeyLabeler } from '../ui/markup';
import { Catalog } from './catalog';
import { SCALE_VALUE, loadSettings, storeSettings, type Settings } from './settings';

/** Màn có thể mở hoặc đóng sổ manh mối. */
const JOURNAL_SCREENS: readonly string[] = ['battle', 'story', 'reward', 'wake', 'journal'];

/** Những gì mọi màn hình dùng chung. */
export class App {
  readonly settings: Settings = loadSettings();
  readonly input = new Input(this.settings);
  readonly audio = new AudioEngine();
  readonly captions = new Captions();
  readonly toasts = new Toasts();
  readonly slips = new Slips(this);
  /** Lời nhắc hư cấu thường trực, trên mọi màn và không tắt được. Trình đọc màn hình đã có lời ghi đầy đủ trước menu. */
  private readonly badge = h('div', { cls: 'fiction-badge', attrs: { 'aria-hidden': 'true' } });
  readonly layers: Layers;
  readonly view: View;
  readonly palette: Palette;
  readonly scene: SceneRenderer;
  readonly catalog: Catalog;
  readonly debug: boolean;
  readonly hooks: boolean;
  /** Trận đang chạy đặt hàm này để tự dừng khi mất focus hoặc mất tay cầm. */
  interrupt: ((why: 'blur' | 'pad') => void) | null = null;
  solo = true;
  /** Cốt truyện đặt: mở sổ manh mối từ màn đang đứng (trận đấu tự lo để còn tạm dừng). */
  journal: (() => Promise<void>) | null = null;
  /** Chỉ đặt được qua móc e2e/debug: bot chơi thay, tua nhanh. */
  autoplay: { prefer?: string; speed: number; /** Người chơi đứng yên (để e2e tử trận nhanh). */ idle?: boolean; /** Dừng mô phỏng ở tick này (để chụp ảnh đối chiếu). */ until?: number } | null = null;
  /** ms của từng lần renderer vẽ; chỉ ghi khi bật móc dev. */
  readonly drawMs: number[] = [];

  constructor(readonly db: ContentDb, frame: HTMLElement, canvas: HTMLCanvasElement, ui: HTMLElement) {
    const query = new URLSearchParams(location.search);
    this.debug = query.get('debug') === '1';
    this.hooks = this.debug || query.get('e2e') === '1';
    this.view = new View(frame, canvas);
    this.palette = new Palette(db);
    this.scene = new SceneRenderer(this.view.ctx, this.palette);
    this.catalog = new Catalog(db);
    this.layers = new Layers(ui);
    ui.after(this.captions.root, this.toasts.root, this.slips.root, this.badge);
    setKeyLabeler((name) => btnLabel(this.input, name));
    this.input.journalLive = () => JOURNAL_SCREENS.includes(this.layers.top?.id ?? '');
    this.input.onNav = (a, repeat) => {
      const before = document.activeElement;
      if (a === 'journal' && !repeat && this.journal && ['story', 'reward', 'wake'].some((id) => id === this.layers.top?.id)) void this.journal();
      else this.layers.nav(a, repeat);
      if (document.activeElement !== before && a !== 'confirm' && a !== 'back') this.audio.play('ui.move');
    };
    this.input.onPad = (e) => {
      this.toasts.show(e.type === 'lost' ? 'err.pad_lost' : 'ui.pad.connected', { n: e.index + 1 });
      if (e.type === 'lost' && this.input.padInUse(e.index, this.solo)) this.interrupt?.('pad');
    };
    addEventListener('blur', () => this.interrupt?.('blur'));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.interrupt?.('blur');
        this.audio.suspend();
      } else this.audio.resume();
    });
    this.applySettings();
  }

  applySettings(): void {
    const s = this.settings;
    setLocale(s.locale);
    setKey(this.badge, 'ui.fiction.badge');
    document.documentElement.lang = s.locale;
    document.documentElement.style.setProperty('--ts', String(SCALE_VALUE[s.textScale]));
    document.documentElement.dataset['text'] = s.textScale;
    document.documentElement.classList.toggle('no-units', !s.unitTags);
    document.documentElement.classList.toggle('calm', s.reduceFlash);
    this.audio.setVolumes({ master: s.volume, music: s.musicVolume, sfx: s.sfxVolume });
    this.audio.setMono(s.mono);
    this.audio.setSoft(s.softSound);
    this.captions.enabled = s.captions;
    if (!s.captions) this.captions.clear();
  }

  saveSettings(): void {
    this.applySettings();
    if (!storeSettings(this.settings)) this.toasts.show('err.settings_save');
  }

  /** Âm của cảnh truyện: 'cue.<scope>.<ten>' + phụ đề 'sub.<scope>.<ten>'. */
  storyCue(cue: string): void {
    this.audio.play(cue);
    this.captions.show(cue.replace(/^cue\./, 'sub.'));
  }

  start(): void {
    let last = performance.now();
    const loop = (now: number) => {
      requestAnimationFrame(loop);
      const dt = Math.min(250, now - last);
      last = now;
      this.input.poll(now);
      this.layers.frame(dt);
      this.captions.frame(dt);
      this.toasts.frame(dt);
      this.slips.frame(dt);
    };
    requestAnimationFrame(loop);
  }
}
