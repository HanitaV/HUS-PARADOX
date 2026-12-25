import { activeBindings, type KeyMode, type Settings } from '../app/settings';
import { APP_BTN as Btn, BTN_NAMES, PAD_BUTTONS, type Bindings, type BtnName, type PlayerIndex } from './bindings';

export type NavAction = 'up' | 'down' | 'left' | 'right' | 'confirm' | 'back' | 'pause' | 'journal';
type PadEvent = { type: 'connected' | 'lost'; index: number };

const FIXED_NAV: Readonly<Record<string, NavAction>> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  Enter: 'confirm', NumpadEnter: 'confirm', Space: 'confirm', Escape: 'back',
};
const BOUND_NAV: readonly (readonly [BtnName, NavAction])[] = [
  ['Up', 'up'], ['Down', 'down'], ['Left', 'left'], ['Right', 'right'], ['Attack', 'confirm'], ['Interact', 'confirm'],
];
/** Phím luôn dùng cho menu, không nhận làm phím mở sổ. */
export const isMenuKey = (code: string): boolean => code in FIXED_NAV;
const STICK = 0.5;
const ARROWS: readonly (readonly [string, BtnName])[] = [['ArrowLeft', 'Left'], ['ArrowRight', 'Right'], ['ArrowUp', 'Up'], ['ArrowDown', 'Down']];
const REPEAT_DELAY = 380;
const REPEAT_EVERY = 110;

/** Bàn phím + tay cầm. Sim chỉ thấy bitmask; menu chỉ thấy NavAction. */
export class Input {
  /** Nhãn phím hiện theo thiết bị vừa dùng. */
  lastDevice: 'keyboard' | 'pad' = 'keyboard';
  /** Thiết bị từng người vừa dùng trong trận hai người; null = chưa bấm gì. */
  private readonly used: ['keyboard' | 'pad' | null, 'keyboard' | 'pad' | null] = [null, null];
  /** Hồ sơ phím đang có hiệu lực, xem setPlayers. */
  mode: KeyMode = 'story';
  /** Màn đang đứng có mở sổ được không; không thì Tab vẫn là Tab của trình duyệt. */
  journalLive: () => boolean = () => true;
  onNav: (a: NavAction, repeat: boolean) => void = () => {};
  onPad: (e: PadEvent) => void = () => {};
  /** Mặt nạ bơm từ e2e (chỉ khi bật móc dev). */
  readonly injected: [number, number] = [0, 0];

  private readonly held = new Set<string>();
  /** Phím chạm rồi nhả giữa hai tick vẫn phải được tính một lần. */
  private readonly tapped = new Set<string>();
  private capture: ((code: string | null) => void) | null = null;
  private padNav = new Map<NavAction, number>();
  private padsSeen = new Set<number>();
  private pointerHeld = false;
  /** Số lần bấm mới của mọi thiết bị, cho những chỗ "bấm gì cũng được". */
  presses = 0;
  private lastButtons = 0;
  /** Nút đã giữ ở lần lấy mẫu gần nhất, và nút phải nhả ra rồi mới tính lại (xem swallow). */
  private readonly sampled: [number, number] = [0, 0];
  private readonly muted: [number, number] = [0, 0];

  constructor(private readonly settings: Settings) {
    addEventListener('keydown', (e) => this.keyDown(e));
    addEventListener('keyup', (e) => this.held.delete(e.code));
    addEventListener('blur', () => this.clear());
    addEventListener('pointerdown', () => { this.pointerHeld = true; this.presses++; });
    addEventListener('pointerup', () => { this.pointerHeld = false; });
    addEventListener('pointercancel', () => { this.pointerHeld = false; });
    addEventListener('gamepadconnected', (e) => {
      this.padsSeen.add(e.gamepad.index);
      this.onPad({ type: 'connected', index: e.gamepad.index });
    });
    addEventListener('gamepaddisconnected', (e) => {
      this.padsSeen.delete(e.gamepad.index);
      this.onPad({ type: 'lost', index: e.gamepad.index });
    });
  }

  /**
   * Chọn hồ sơ phím. `two`: hai người cùng chơi. Người thứ hai có tay cầm thì bàn phím là của riêng người thứ nhất.
   * Trận chỉ gọi lúc vào và lúc hết tạm dừng, để phím không đổi nghĩa giữa trận khi có người cắm tay cầm.
   */
  setPlayers(two: boolean): void {
    const mode: KeyMode = two && !this.padFor(1, false) ? 'duel' : 'story';
    if (mode !== this.mode) this.used[0] = this.used[1] = null;
    this.mode = mode;
  }
  /** Bộ phím đang có hiệu lực của một người; null khi người đó không dùng bàn phím. */
  keysOf(player: PlayerIndex): Bindings | null {
    return activeBindings(this.settings, this.mode, player);
  }
  /** Như keysOf cho cả hai người. Người thứ hai chơi tay cầm thì nhận tạm bộ Đối kháng, nhãn của họ vẫn theo tay cầm. */
  get bindings(): readonly [Bindings, Bindings] {
    return [this.keysOf(0) ?? this.settings.keys.story.bindings, this.keysOf(1) ?? this.settings.keys.duel[1]];
  }
  get journalKey(): string {
    return this.settings.keys.story.journalKey;
  }
  get padCount(): number {
    return this.pads().length;
  }
  /** Nút đang giữ trên mọi tay cầm, để màn chọn bố cục tô sáng. */
  padMask(): number {
    return this.pads().reduce((m, p) => m | this.maskOfPad(p), 0);
  }

  clear(): void {
    this.held.clear();
    this.tapped.clear();
    this.pointerHeld = false;
  }

  /** Bắt phím kế tiếp để đổi phím. Escape = hủy (null). */
  captureKey(): Promise<string | null> {
    return new Promise((resolve) => { this.capture = resolve; });
  }

  private keyDown(e: KeyboardEvent): void {
    if (this.capture) {
      e.preventDefault();
      if (e.repeat) return;
      const done = this.capture;
      this.capture = null;
      done(e.code === 'Escape' ? null : e.code);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const nav = this.navOf(e.code);
    if (nav || this.isBound(e.code)) e.preventDefault();
    this.lastDevice = 'keyboard';
    if (!e.repeat) {
      this.held.add(e.code);
      this.tapped.add(e.code);
      this.presses++;
    }
    if (nav) this.onNav(nav, e.repeat);
  }

  private navOf(code: string): NavAction | null {
    const fixed = FIXED_NAV[code];
    if (this.mode === 'story' && code === this.journalKey && (code !== 'Tab' || this.journalLive())) return 'journal';
    if (fixed) return fixed;
    for (const b of this.boards()) {
      for (const [btn, nav] of BOUND_NAV) if (b[btn].includes(code)) return nav;
    }
    return null;
  }

  private boards(): Bindings[] {
    return ([0, 1] as const).map((p) => this.keysOf(p)).filter((b): b is Bindings => b !== null);
  }

  private isBound(code: string): boolean {
    return this.boards().some((b) => BTN_NAMES.some((n) => b[n].includes(code)));
  }

  private pads(): Gamepad[] {
    return navigator.getGamepads().filter((p): p is Gamepad => p !== null && p.connected);
  }

  /** Một tay cầm: ưu tiên P2 khi chơi hai người (P1 giữ bàn phím). Hai tay cầm: mỗi người một chiếc. */
  private padFor(player: PlayerIndex, solo: boolean): Gamepad | null {
    const mode = this.settings.pads[player];
    const pads = this.pads();
    if (mode === 'none') return null;
    if (mode !== 'auto') return pads[mode === 'pad0' ? 0 : 1] ?? null;
    if (solo) return player === 0 ? (pads[0] ?? null) : null;
    if (pads.length >= 2) return pads[player] ?? null;
    // Người thứ nhất đã nhận riêng chiếc duy nhất thì người thứ hai còn bàn phím.
    return player === 1 && this.settings.pads[0] !== 'pad0' ? (pads[0] ?? null) : null;
  }

  padInUse(index: number, solo: boolean): boolean {
    const others = this.pads().length;
    const modes = this.settings.pads;
    if (modes.every((m) => m === 'none')) return false;
    return solo ? index === 0 || others === 0 : true;
  }

  /** Thiết bị để ghi nhãn phím cho một người. Chơi hai người thì mỗi bên theo thiết bị của chính mình. */
  deviceOf(player: PlayerIndex, solo: boolean): 'keyboard' | 'pad' {
    if (solo) return this.lastDevice;
    if (!this.keysOf(player)) return 'pad';
    return this.used[player] ?? (this.padFor(player, false) ? 'pad' : 'keyboard');
  }

  private maskOfPad(pad: Gamepad | null): number {
    if (!pad) return 0;
    let m = 0;
    for (const [i, name] of PAD_BUTTONS) if (pad.buttons[i]?.pressed) m |= Btn[name];
    const x = pad.axes[0] ?? 0;
    const y = pad.axes[1] ?? 0;
    if (x < -STICK) m |= Btn.Left;
    if (x > STICK) m |= Btn.Right;
    if (y < -STICK) m |= Btn.Up;
    if (y > STICK) m |= Btn.Down;
    // Hết nút: hai nút dụng cụ nằm ở cần phải.
    const ry = pad.axes[3] ?? 0;
    if (ry < -STICK) m |= Btn.Tool;
    if (ry > STICK) m |= Btn.ToolSwap;
    return m;
  }

  private maskOfKeys(player: PlayerIndex): number {
    const b = this.keysOf(player);
    let m = 0;
    if (!b) return m;
    for (const name of BTN_NAMES) {
      for (const code of b[name]) if (code && (this.held.has(code) || this.tapped.has(code))) m |= Btn[name];
    }
    return m;
  }

  /** Lấy mẫu cho một tick. solo: mọi thiết bị đều về người thứ nhất. */
  sample(solo: boolean): [number, number] {
    const [p1, p2] = ([0, 1] as const).map((p) => {
      const keys = this.maskOfKeys(p);
      const pad = this.maskOfPad(this.padFor(p, solo));
      if (keys) this.used[p] = 'keyboard';
      else if (pad) this.used[p] = 'pad';
      const all = keys | pad | this.injected[p];
      this.muted[p] &= all;
      return (this.sampled[p] = all & ~this.muted[p]);
    }) as [number, number];
    this.tapped.clear();
    return solo ? [p1 | p2, 0] : [p1, p2];
  }

  /** Bỏ các cú chạm chờ lấy mẫu: bấm trong lúc sim đứng yên thì không để dành thành đòn. */
  dropTaps(): void { this.tapped.clear(); }
  /** Nút vừa bấm để bỏ qua một cảnh không được thành đòn đánh: nhả ra rồi bấm lại mới tính. Hướng đi và đỡ thì giữ nguyên. */
  swallow(): void {
    this.tapped.clear();
    const free = Btn.Left | Btn.Right | Btn.Up | Btn.Down | Btn.Guard;
    const now = this.maskOfKeys(0) | this.maskOfKeys(1) | this.padMask() | this.injected[0] | this.injected[1];
    for (const p of [0, 1] as const) this.muted[p] |= now & ~this.sampled[p] & ~free;
  }

  /** Trạng thái giữ cho thao tác tay ngoài trận. */
  heldMask(): number {
    let m = this.maskOfKeys(0) | this.maskOfKeys(1) | this.injected[0];
    m |= this.padMask();
    // Mũi tên luôn dùng được ngoài trận, bố cục nào cũng vậy.
    for (const [code, btn] of ARROWS) if (this.held.has(code) || this.tapped.has(code)) m |= Btn[btn];
    this.tapped.clear();
    return m;
  }
  confirmHeld(): boolean {
    if (['Enter', 'NumpadEnter', 'Space'].some((c) => this.held.has(c))) return true;
    return (this.heldMask() & (Btn.Attack | Btn.Interact | Btn.Jump)) !== 0;
  }
  anyPointerHeld(): boolean {
    return this.pointerHeld;
  }

  /** Gọi mỗi khung: đổi nút tay cầm thành NavAction, có lặp khi giữ hướng. */
  poll(now: number): void {
    const buttons = this.padMask() | this.injected[0] | this.injected[1];
    if (buttons & ~this.lastButtons) this.presses++;
    this.lastButtons = buttons;
    const active = new Set<NavAction>();
    for (const pad of this.pads()) {
      const m = this.maskOfPad(pad);
      if (m) this.lastDevice = 'pad';
      if (m & Btn.Up) active.add('up');
      if (m & Btn.Down) active.add('down');
      if (m & Btn.Left) active.add('left');
      if (m & Btn.Right) active.add('right');
      if (pad.buttons[0]?.pressed) active.add('confirm');
      if (pad.buttons[1]?.pressed) active.add('back');
      if (pad.buttons[9]?.pressed) active.add('pause');
      if (pad.buttons[8]?.pressed) active.add('journal');
    }
    for (const a of [...this.padNav.keys()]) if (!active.has(a)) this.padNav.delete(a);
    for (const a of active) {
      const next = this.padNav.get(a);
      if (next === undefined) {
        this.padNav.set(a, now + REPEAT_DELAY);
        this.onNav(a, false);
      } else if (now >= next && a !== 'confirm' && a !== 'back' && a !== 'pause' && a !== 'journal') {
        this.padNav.set(a, now + REPEAT_EVERY);
        this.onNav(a, true);
      }
    }
  }
}
