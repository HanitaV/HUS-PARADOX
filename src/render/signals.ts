import type { SignalId, TelegraphView } from '../contract/sim';
import { drawGfx, lookup, type Stores } from '../gfx';
import type { Palette } from './palette';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** Vòng của rig tín hiệu dài 90 tick, ba nhịp ở 0, 36, 66; tick 90 (= 0) là lúc đòn nổ. Mỗi nhịp giữ tư thế "đánh" 12 tick. */
const LOOP = 90;
const BEATS = [0, 36, 66, LOOP] as const;
const HIT = 12;
/** Giữa hai nhịp, tư thế nghỉ: chỗ đứng của một tín hiệu bị hoãn nhịp. */
const REST = 18;
/** Trần nhịp nháy của cả màn hình trong 60 tick, và khoảng coi là cùng một nhịp. */
const MAX_FLASH = 3;
const SAME = 3;
const beatOf = (clock: number): number => BEATS.findIndex((b) => clock >= b && clock < b + HIT);

/**
 * Đồng hồ chung của các tín hiệu trên màn. Cùng loại thì cùng pha, theo cái sắp nổ nhất. Nhiều loại cùng đếm thì chỉ loại
 * gấp nhất được nháy nhịp giữa, loại khác chỉ nháy nhịp cuối. Cả màn không quá 3 nhịp mỗi giây; quá thì nhịp ấy bị hoãn.
 */
export class SignalClock {
  private readonly clocks = new Map<SignalId, number>();
  private readonly lit = new Map<SignalId, number>();
  private flashes: number[] = [];
  private tick = -1;
  private calm = false;

  update(tick: number, list: readonly Pick<TelegraphView, 'signal' | 'ticksLeft'>[], calm: boolean): void {
    this.calm = calm;
    if (tick === this.tick) return;
    if (tick < this.tick) { this.flashes = []; this.lit.clear(); }
    this.tick = tick;
    this.flashes = this.flashes.filter((t) => tick - t < 60);
    const left = new Map<SignalId, number>();
    for (const t of list) left.set(t.signal, Math.min(left.get(t.signal) ?? Infinity, t.ticksLeft > 0 ? t.ticksLeft : Infinity));
    const order = [...left].sort((a, b) => a[1] - b[1]);
    this.clocks.clear();
    for (const [id, n] of order) {
      // Không còn gì đếm (đòn đang nổ): đứng ở tư thế đánh.
      const clock = n === Infinity ? LOOP : Math.max(0, LOOP - n);
      const beat = beatOf(clock);
      if (beat < 0) { this.lit.delete(id); this.clocks.set(id, clock); continue; }
      if (this.lit.get(id) !== beat) {
        const last = this.flashes.at(-1);
        const shared = last !== undefined && tick - last <= SAME;
        const minor = beat > 0 && beat < BEATS.length - 1 && id !== order[0]?.[0];
        if (minor || (!shared && this.flashes.length >= MAX_FLASH)) { this.lit.delete(id); this.clocks.set(id, REST); continue; }
        if (!shared) this.flashes.push(tick);
        this.lit.set(id, beat);
      }
      this.clocks.set(id, clock);
    }
    for (const id of this.lit.keys()) if (!left.has(id)) this.lit.delete(id);
  }
  /** Tick đưa cho rig. Tín hiệu không đếm ngược (mục tiêu, chỗ an toàn) đi theo giờ chung nên cùng pha; giảm chớp thì giữ khung 0. */
  at(id: SignalId): number {
    if (this.calm) return 0;
    return this.clocks.get(id) ?? (id === 'sig.objective' || id === 'sig.safe' ? Math.max(0, this.tick) : 0);
  }
  /** Đang ở tư thế đánh: họa tiết vùng sáng cùng lúc với biểu tượng, không nháy nhịp riêng. */
  hot(id: SignalId): boolean { return this.calm || beatOf(this.at(id) % LOOP) >= 0; }
}
/** Nguồn hình tín hiệu của một renderer. */
export interface SignalArt { stores: Stores | null; clock: SignalClock }

/** Biểu tượng tín hiệu: hình từ tệp nếu có, không thì hình mã. */
export function drawIcon(c: Ctx, id: SignalId, x: number, y: number, color: string, ink: string, art: SignalArt): void {
  if (!art.stores || !drawGfx(c, `signal/${id}`, x, y, art.clock.at(id), art.stores)) drawIconCode(c, id, x, y, color, ink);
}

/** Biểu tượng 11×11 quanh (0,0); mỗi tín hiệu một hình. */
export function drawIconCode(c: Ctx, id: SignalId, x: number, y: number, color: string, ink: string): void {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.lineWidth = 2;
  c.fillStyle = ink;
  c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill();
  c.fillStyle = color;
  c.strokeStyle = color;
  c.beginPath();
  switch (id) {
    case 'sig.strike': c.fillRect(-1.5, -6, 3, 7); c.fillRect(-1.5, 3, 3, 3); break;
    case 'sig.unblockable': c.moveTo(-5, -5); c.lineTo(5, 5); c.moveTo(5, -5); c.lineTo(-5, 5); c.lineWidth = 3; c.stroke(); break;
    case 'sig.parryable': c.moveTo(-5, -5); c.lineTo(5, -5); c.lineTo(5, 1); c.lineTo(0, 6); c.lineTo(-5, 1); c.closePath(); c.stroke(); break;
    case 'sig.zone': c.moveTo(0, -6); c.lineTo(6, 5); c.lineTo(-6, 5); c.closePath(); c.fill(); break;
    case 'sig.certain': c.arc(0, 0, 5, 0, TAU); c.stroke(); c.fillRect(-2, -2, 4, 4); break;
    case 'sig.probable':
      c.strokeRect(-5, -5, 10, 10);
      c.fillRect(-3, -3, 2, 2); c.fillRect(1, 1, 2, 2); c.fillRect(-1, -1, 2, 2);
      break;
    case 'sig.safe': c.moveTo(-6, 1); c.lineTo(0, -6); c.lineTo(6, 1); c.moveTo(-4, 0); c.lineTo(-4, 6); c.lineTo(4, 6); c.lineTo(4, 0); c.stroke(); break;
    case 'sig.objective': c.fillRect(-4, -6, 2, 12); c.moveTo(-2, -6); c.lineTo(6, -3); c.lineTo(-2, 0); c.fill(); break;
  }
  c.restore();
}

function trace(c: Ctx, t: TelegraphView, grow = 0): { cx: number; cy: number; top: number } {
  c.beginPath();
  if (t.shape === 'circle') {
    c.arc(t.x, t.y, Math.max(1, (t.r ?? 8) + grow), 0, TAU);
    return { cx: t.x, cy: t.y, top: t.y - (t.r ?? 8) };
  }
  if (t.shape === 'line') {
    c.moveTo(t.x, t.y);
    c.lineTo(t.x2 ?? t.x, t.y2 ?? t.y);
    return { cx: (t.x + (t.x2 ?? t.x)) / 2, cy: (t.y + (t.y2 ?? t.y)) / 2, top: Math.min(t.y, t.y2 ?? t.y) };
  }
  const w = t.w ?? 8;
  const h = t.h ?? 8;
  c.rect(t.x - grow, t.y - grow, w + grow * 2, h + grow * 2);
  return { cx: t.x + w / 2, cy: t.y + h / 2, top: t.y };
}

function bounds(t: TelegraphView): [number, number, number, number] {
  if (t.shape === 'circle') { const r = t.r ?? 8; return [t.x - r, t.y - r, r * 2, r * 2]; }
  return [t.x, t.y, t.w ?? 8, t.h ?? 8];
}

/** Lấp vùng bằng họa tiết riêng của tín hiệu. */
function pattern(c: Ctx, t: TelegraphView): void {
  const [x, y, w, h] = bounds(t);
  c.save();
  trace(c, t);
  c.clip();
  c.lineWidth = 1;
  c.beginPath();
  switch (t.signal) {
    case 'sig.zone': // gạch chéo một chiều
      for (let i = -h; i < w; i += 7) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); }
      c.lineWidth = 2;
      c.stroke();
      break;
    case 'sig.unblockable': // ô chéo hai chiều
      for (let i = -h; i < w + h; i += 9) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); c.moveTo(x + i, y); c.lineTo(x + i + h, y + h); }
      c.stroke();
      break;
    case 'sig.probable': { // chấm, dày theo xác suất
      const gap = 12 - Math.round(7 * (t.probability ?? 0.5));
      for (let i = x + 2; i < x + w; i += gap) for (let j = y + 2; j < y + h; j += gap) c.fillRect(Math.round(i), Math.round(j), 2, 2);
      break;
    }
    case 'sig.certain': // sọc đứng đặc
      for (let i = x; i < x + w; i += 6) c.fillRect(i, y, 4, h);
      break;
    case 'sig.safe': // nếp gấp ngang
      for (let j = y + 4; j < y + h; j += 8) c.fillRect(x, j, w, 1);
      break;
    default:
      break;
  }
  c.restore();
}

export function drawTelegraph(c: Ctx, t: TelegraphView, tick: number, palette: Palette, calm: boolean, art: SignalArt): void {
  const color = palette.signal(t.signal);
  const done = 1 - Math.max(0, Math.min(1, t.ticksLeft / Math.max(1, t.ticksTotal)));
  // Nhịp ≤ 3 lần/giây; chế độ giảm chớp thì giữ yên. Có hình từ tệp thì vùng theo đúng nhịp của biểu tượng.
  const fromFile = !!art.stores && lookup(`signal/${t.signal}`, undefined, 0, 1, art.stores) !== null; // có kho mà tệp thiếu hay hỏng thì vẫn theo nhịp cũ
  const beat = calm ? 1 : fromFile ? (art.clock.hot(t.signal) ? 1 : 0.75) : 0.7 + 0.3 * Math.sin((tick / 60) * TAU * 2.5);
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  if (t.shape !== 'line') {
    c.globalAlpha = 0.1 + 0.16 * done;
    trace(c, t);
    c.fill();
    c.globalAlpha = (t.signal === 'sig.certain' ? 0.35 + 0.3 * done : 0.5) * beat;
    pattern(c, t);
  }
  c.globalAlpha = t.style === 'pulse' ? beat : 0.95;
  c.lineWidth = t.signal === 'sig.certain' || t.signal === 'sig.unblockable' ? 2 : 1;
  if (t.shape === 'line') c.lineWidth = 1 + Math.round(done * 2);
  if (t.style === 'dashed') { c.setLineDash([6, 4]); c.lineDashOffset = calm ? 0 : -tick / 4; }
  else if (t.style === 'hatch') c.setLineDash([2, 2]);
  const at = trace(c, t);
  c.stroke();
  c.setLineDash([]);
  if (t.signal === 'sig.parryable') { // viền kép, vòng ngoài khép dần tới lúc đỡ
    trace(c, t, 2 + 8 * (1 - done));
    c.stroke();
  } else if (t.signal === 'sig.certain' && t.shape !== 'line') { // góc khóa
    const [x, y, w, h] = bounds(t);
    for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]] as const) c.fillRect(px - 3, py - 3, 6, 6);
  }
  c.globalAlpha = 1;
  drawIcon(c, t.signal, at.cx, Math.max(10, at.top - 10), color, palette.ink, art);
  if (t.probability !== undefined && t.signal === 'sig.probable') {
    c.fillStyle = palette.ink;
    c.fillRect(at.cx - 13, at.top - 1, 26, 5);
    c.fillStyle = color;
    c.fillRect(at.cx - 12, at.top, Math.round(24 * t.probability), 3);
  }
  c.restore();
}
