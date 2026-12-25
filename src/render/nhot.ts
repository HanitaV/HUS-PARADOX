/**
 * Trang Riêng trên canvas (docs/design/tuyet_ky_nhot.md §6): nền của trang, lưới của đề, mảnh, giáp, và chuyển cõi vào/ra.
 * Canvas 2D thuần: căn phòng cũ được chụp lại lúc trùm báo trước, cắt ô 16 px rồi lật từng ô. Mọi tọa độ là điểm ảnh nguyên.
 * calm (giảm chớp, giảm chuyển động): không trượt, không nghiêng; đổi thẳng một lần.
 */
import type { NhotSlab, NhotView, SimSnapshot } from '../contract/sim';
import { drawGfx, lookup, type Stores } from '../gfx';
import type { Palette, Tone } from './palette';
import { drawFigure, FIG, figureOf } from './nhot-figure';

type Ctx = CanvasRenderingContext2D;
const W = 480;
const H = 270;
const FLOOR = 236;
/** Mốc của lúc ra đề (nhot.json rules): đất nứt tới tick này rồi mới nâng. */
const CRACK = 30;
/** Bệ nhấp nháy báo trước chừng này tick. */
const SHAKY = 45;
/** Lúc ra đề, mảnh chỉ hiện khi bệ đã gần tới nơi: trước đó các mảnh còn chồng lên nhau ở sát sàn. */
export const signsUp = (n: NhotView): boolean => n.step !== 'de' || n.t >= n.total - 15;
const CELL = 16;
/** Bước 'khep' (nhot.json rules.counterAt): phiến giấy tới người chơi ở tick này. */
const COUNTER_AT = 24;
/** Quạt giấy quanh trùm: năm phiến, mỗi giây cuối xòe thêm một. Hướng tính theo phần trăm. */
const FAN = [[-87, -50], [-50, -87], [0, -100], [50, -87], [87, -50]] as const;
/** Số phiến đang xòe: 0 khi còn hơn 5 giây hoặc mức này không có trần. */
export const bladesOf = (n: NhotView): number => n.step === 'khep' ? FAN.length : n.cap && n.armor > 0 && n.cap.left <= 300 ? Math.min(FAN.length, 6 - Math.max(1, Math.ceil(n.cap.left / 60))) : 0;
const COLS = W / CELL;
const ROWS = Math.ceil(H / CELL);
/** Mốc của lúc vào và lúc ra, tính bằng tick của bước. */
const IN_FROM = 12;
const IN_TO = 48;
const OUT_FROM = 10;
const OUT_TO = 34;
const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
const ease = (x: number): number => { const k = clamp01(x); return k * k * (3 - 2 * k); };

/** Phần đã lật của ô (0: còn hình cũ, 1: đã sang trang). Ô vuông lan từ trùm; lúc ra thì ngược lại, từ mép về trùm. */
export function flipOf(step: 'vao' | 'ra', t: number, order: number): number {
  return step === 'vao' ? clamp01((t - IN_FROM - order * (IN_TO - IN_FROM - 6)) / 6) : 1 - clamp01((t - OUT_FROM - (1 - order) * (OUT_TO - OUT_FROM - 7)) / 6);
}
/** Thứ tự 0..1 của một ô: khoảng cách ô vuông (Chebyshev) tới trùm. */
export function orderOf(col: number, row: number, bx: number, by: number): number {
  const far = Math.max(bx, W - bx, by, H - by) / CELL;
  return clamp01(Math.max(Math.abs(col + 0.5 - bx / CELL), Math.abs(row + 0.5 - by / CELL)) / far);
}
/** Đại số: hai cột của ma trận nghiêng lần lượt (cùng hai nốt đầu của tiếng), rồi khóa vuông ở nốt thứ ba. */
export function tiltOf(t: number): [x: number, y: number] {
  const lock = 1 - ease((t - 49) / 7);
  return [ease((t - IN_FROM) / 12) * lock, ease((t - 33) / 9) * lock];
}
/** Giải tích: một làn sóng đi từ cột của trùm ra hai mép, mỗi cột ô trượt lên rồi xuống êm theo nó. Trả độ lệch dọc (px), hết hẳn trước IN_TO. */
export function waveOf(t: number, col: number, bx: number): number {
  const far = Math.max(bx, W - bx) / CELL;
  const u = clamp01((t - IN_FROM - (Math.abs(col + 0.5 - bx / CELL) / far) * 16) / 19);
  return u <= 0 || u >= 1 ? 0 : Math.round(26 * (u < 0.5 ? 16 * u * (0.5 - u) : -16 * (u - 0.5) * (1 - u)));
}
/** Xác suất: ô rơi thành hạt, đậu từ hàng dưới lên. Thứ tự lệch nhau theo vị trí ô, không ngẫu nhiên. */
export function dropOrder(col: number, row: number): number {
  return clamp01((1 - (row + 0.5) / ROWS) * 0.72 + (((col * 7 + row * 11) % 13) / 13) * 0.28);
}
/** Đang vẽ trang (hình học của sim đã là trang)? */
export function pageOn(n: NhotView | undefined): n is NhotView {
  return !!n && n.step !== 'bao' && n.step !== 'thuong' && !(n.step === 'ra' && n.t >= OUT_TO);
}

const sheet = (): [HTMLCanvasElement, Ctx] => {
  const el = document.createElement('canvas');
  el.width = W;
  el.height = H;
  const c = el.getContext('2d') as Ctx;
  c.imageSmoothingEnabled = false;
  return [el, c];
};

export class PageLayer {
  /** Căn phòng cũ, không có người, không có tín hiệu. */
  private old: [HTMLCanvasElement, Ctx] | null = null;
  private page: [HTMLCanvasElement, Ctx] | null = null;
  private kept = false;
  private lastStep: NhotView['step'] | null = null;
  private armor = 0;
  /** Tấm vừa vỡ và mảnh vừa nộp, để vẽ nốt hoạt ảnh sau khi snapshot đã bỏ chúng. */
  private broke: { i: number; of: number } | null = null;
  private sent: { x: number; y: number; ok: boolean } | null = null;
  private last: { x: number; y: number } | null = null;

  constructor(private readonly palette: Palette, private readonly stores: Stores | null) {}

  clear(): void { this.kept = false; this.lastStep = null; this.broke = this.sent = this.last = null; this.armor = 0; }

  /** Gọi ngay sau khi vẽ xong phòng, trước tín hiệu và người. */
  keep(ctx: Ctx, n: NhotView | undefined): void {
    if (n?.step !== 'bao') { if (!n) this.kept = false; return; }
    this.old ??= sheet();
    this.old[1].drawImage(ctx.canvas, 0, 0);
    this.kept = true;
    // Hình của trang nướng lười: hỏi trước ở đây để khung đầu của trang đã có đủ
    for (const k of [`bg/rieng/${n.subject}_far`, `bg/rieng/${n.subject}_mid`, `tile/rieng/${n.subject}_solid`, `tile/rieng/${n.subject}_platform`, `prop/prop.nhot.manh_${n.subject}`, 'prop/prop.nhot.giap']) lookup(k, undefined, 0, 1, this.stores);
  }

  private tones(n: NhotView): { wall: Tone; line: string; ink: string; paper: string; light: Tone } {
    return { wall: this.palette.tone(`c.bg.${n.subject}.wall`), line: this.palette.tone(`c.bg.${n.subject}.low`)[2], ink: this.palette.ink, paper: this.palette.paper, light: this.palette.tone(n.subject === 'ds' ? 'c.scene.ds_light' : n.subject === 'tcc' ? 'c.boss.ds.tone' : `c.boss.${n.subject}.tone`) };
  }

  private paintPage(n: NhotView): HTMLCanvasElement {
    this.page ??= sheet();
    const [el, c] = this.page;
    const t = this.tones(n);
    c.fillStyle = t.wall[0];
    c.fillRect(0, 0, W, H);
    const far = lookup(`bg/rieng/${n.subject}_far`, undefined, 0, 1, this.stores);
    if (far) c.drawImage(far.image, 0, 0);
    else {
      c.fillStyle = t.wall[1];
      for (let x = 47; x < W; x += 48) c.fillRect(x, 0, 2, 216);
      for (let y = 23; y < 216; y += 48) c.fillRect(0, y, W, 2);
    }
    const mid = lookup(`bg/rieng/${n.subject}_mid`, undefined, 0, 1, this.stores);
    if (mid) c.drawImage(mid.image, 0, 0);
    const tile = lookup(`tile/rieng/${n.subject}_solid`, undefined, 0, 1, this.stores);
    if (tile) {
      for (let x = 0; x < W; x += CELL) for (let y = FLOOR; y < H; y += CELL) c.drawImage(tile.image, CELL, y === FLOOR ? 0 : CELL, CELL, CELL, x, y, CELL, CELL);
    } else {
      const g = this.palette.tone(`c.bg.${n.subject}.tile`);
      c.fillStyle = g[0];
      c.fillRect(0, FLOOR, W, H - FLOOR);
      c.fillStyle = t.paper;
      c.fillRect(0, FLOOR, W, 2);
    }
    return el;
  }

  /** Thay cho nền + gạch + đồ của phòng. bx, by: tâm trùm. */
  backdrop(ctx: Ctx, n: NhotView, bx: number, by: number, calm: boolean, prev?: NhotView, alpha = 1): void {
    const page = this.paintPage(n);
    const old = this.kept ? this.old?.[0] : undefined;
    const moving = n.step === 'vao' || n.step === 'ra';
    if (!moving || !old || calm) {
      const before = old && moving && (n.step === 'vao' ? n.t < IN_FROM : n.t >= OUT_FROM);
      ctx.drawImage(before ? old : page, 0, 0);
      if (n.step === 'ra' && !before) this.figure(ctx, n, true);
      if (n.step === 'vao') this.edge(ctx, 4);
    } else {
      const step = n.step as 'vao' | 'ra';
      ctx.fillStyle = this.tones(n).wall[2];
      ctx.fillRect(0, 0, W, H);
      const [ax, ay] = step === 'vao' && n.subject === 'ds' ? tiltOf(n.t) : [0, 0];
      const beads = step === 'vao' && n.subject === 'xs';
      const wave = Array.from({ length: COLS }, (_, c) => (step === 'vao' && n.subject === 'gt' ? waveOf(n.t, c, bx) : 0));
      for (let r = 0; r < ROWS; r++) {
        const h = Math.min(CELL, H - r * CELL);
        const dx = Math.round(ax * 0.26 * (H / 2 - (r + 0.5) * CELL));
        for (let c = 0; c < COLS; c++) {
          const x = c * CELL;
          const y = r * CELL;
          const dy = Math.round(ay * 0.09 * (x + CELL / 2 - W / 2)) + (wave[c] as number);
          const k = flipOf(step, n.t, beads ? dropOrder(c, r) : orderOf(c, r, bx, by));
          if (k > 0) ctx.drawImage(page, x, y, CELL, h, x + dx, y + dy, CELL, h);
          if (k >= 1) continue;
          const w = Math.max(1, Math.round(CELL * (1 - k)));
          // Hạt: ô cũ co cả hai chiều rồi rơi; các cõi khác lật quanh trục dọc
          if (beads) ctx.drawImage(old, x, y, CELL, h, x + ((CELL - w) >> 1), y + Math.round(k * k * 44), w, Math.max(1, Math.round(h * (1 - k))));
          else ctx.drawImage(old, x, y, CELL, h, x + dx + ((CELL - w) >> 1), y + dy, w, h);
        }
      }
      if (step === 'ra' && n.t < OUT_FROM) this.figure(ctx, n, true);
      if (step === 'vao') this.edge(ctx, 4);
    }
    // Sàn vạch một nét từ giữa ra hai bên
    if (n.step === 'vao' && n.t >= IN_TO) {
      const half = calm ? W / 2 : Math.round((W / 2) * ease((n.t - IN_TO) / 12));
      ctx.fillStyle = this.palette.ink;
      ctx.fillRect(W / 2 - half, FLOOR - 1, half * 2, 2);
    } else if (n.step !== 'vao' && n.step !== 'ra') {
      ctx.fillStyle = this.palette.ink;
      ctx.fillRect(0, FLOOR - 1, W, 2);
    }
    if (n.step !== 'vao' && n.step !== 'ra') this.figure(ctx, n, n.step === 'dung');
    this.ground(ctx, n, calm, prev, alpha);
  }

  /** Các mảng đất: nứt, tách khỏi sàn, lơ lửng, hạ về. Vẽ dưới tín hiệu và người. */
  private ground(ctx: Ctx, n: NhotView, calm: boolean, prev: NhotView | undefined, alpha: number): void {
    const { ink, line } = this.tones(n);
    const dust = this.palette.tone(`c.bg.${n.subject}.floor`)[2];
    const grit = this.palette.tone(`c.bg.${n.subject}.tile`)[0];
    n.slabs.forEach((s, i) => {
      const old = prev?.slabs[i];
      const near = old && Math.abs(old.y - s.y) < 8 && Math.abs(old.x - s.x) < 8;
      const x = Math.round(near ? old.x + (s.x - old.x) * alpha : s.x);
      const y = Math.round(near ? old.y + (s.y - old.y) * alpha : s.y);
      if (s.y >= FLOOR) { if (n.step === 'de') this.crack(ctx, x, s.w, calm ? 1 : clamp01((n.t - 4) / (CRACK - 8)), ink, grit, calm ? 0 : n.t); return; }
      // Chỗ đất vừa rời đi: một vệt lõm trên sàn
      ctx.fillStyle = ink;
      ctx.fillRect(x + 2, FLOOR, s.w - 4, 3);
      if (s.rail) this.rail(ctx, s, x, line);
      if (!s.on) { this.ghost(ctx, x, y, s.w, grit, s.left <= 30); return; }
      this.slabArt(ctx, n, x, y, s.w, s.left > 0 && s.left <= SHAKY ? 1 + Math.floor((SHAKY - s.left) / 15) : 0);
      // Vụn rơi: chỉ lúc đang nâng, tắt khi giảm chớp
      if (!calm && n.step === 'de' && n.t > CRACK) {
        ctx.fillStyle = grit;
        for (let k = 0; k < 6; k++) {
          const dy = ((n.t - CRACK) * 2 + k * 11) % 44;
          if (y + 16 + dy < FLOOR - 2) ctx.fillRect(x + 6 + ((k * 29 + i * 13) % (s.w - 12)), y + 16 + dy, 2 + (k % 2), 2 + (k % 2));
        }
      }
    });
    // Cọc cắm mảnh: nối mảnh với mặt đứng của nó, để biết phải lên tầng nào
    for (const p of n.pieces) {
      if (p.at !== 'san' || !signsUp(n)) continue;
      const [px, py] = [Math.round(p.x), Math.round(p.y)];
      ctx.fillStyle = ink;
      ctx.fillRect(px - 2, py + 8, 4, 35);
      ctx.fillRect(px - 6, py + 40, 12, 3);
      ctx.fillStyle = dust;
      ctx.fillRect(px - 1, py + 8, 2, 33);
    }
  }
  private crack(ctx: Ctx, x: number, w: number, k: number, ink: string, dust: string, t: number): void {
    if (k <= 0) return;
    ctx.fillStyle = ink;
    const len = Math.round((w / 2) * k);
    for (const [from, dir] of [[x, 1], [x + w, -1]] as const) {
      // Vết nứt chạy cả lên chân tường: phần dưới sàn bị thanh hành động che
      const high = Math.round(16 * k);
      for (let d = 0; d < high; d += 3) ctx.fillRect(from - 1 + ((d / 3) % 2 ? 2 * dir : 0), FLOOR - 3 - d, 2, 3);
      ctx.fillRect(from - 1, FLOOR, 2, 10);
      for (let d = 0; d < len; d += 4) { const at = dir > 0 ? from + d : from - d - 4; ctx.fillRect(at, FLOOR - 4 + ((d >> 2) % 2) * 2, 4, 2); ctx.fillRect(at, FLOOR + 8 + ((d >> 2) % 3) * 2, 4, 2); }
    }
    if (t <= 0) return;
    ctx.fillStyle = dust;
    for (let i = 0; i < 6; i++) { const up = (t + i * 5) % 18; ctx.fillRect(x + ((i * 37) % (w - 4)), FLOOR - 7 - (up >> 1), 3, 3); }
  }
  /** Bệ. broken > 0: sắp vắng, rã thành từng khối 16 px so le nhau; hình đổi, không chớp. */
  private slabArt(ctx: Ctx, n: NhotView, x: number, y: number, w: number, broken: number): void {
    const tile = lookup(`tile/rieng/${n.subject}_platform`, undefined, 0, 1, this.stores);
    const g = this.palette.tone(`c.bg.${n.subject}.tile`);
    for (let k = 0; k * CELL < w; k++) {
      const cut = broken ? broken + 1 : 0;
      const dy = broken && k % 2 ? broken : 0;
      const sx = k === 0 ? 0 : (k + 1) * CELL >= w ? 2 * CELL : CELL;
      if (tile) ctx.drawImage(tile.image, sx, 0, CELL - cut, tile.image.height, x + k * CELL, y + dy, CELL - cut, tile.image.height);
      else {
        ctx.fillStyle = this.palette.ink;
        ctx.fillRect(x + k * CELL, y + dy, CELL - cut, 11 + (k % 2) * 3);
        ctx.fillStyle = g[0];
        ctx.fillRect(x + k * CELL + (sx ? 0 : 1), y + dy + 1, CELL - cut - (sx === 32 ? 1 : 0), 9 + (k % 2) * 3);
        ctx.fillStyle = this.palette.paper;
        ctx.fillRect(x + k * CELL, y + dy + 1, CELL - cut, 2);
      }
    }
  }
  /** Bệ đang vắng: bốn góc và nét đứt. Sắp trở lại thì nét liền. */
  private ghost(ctx: Ctx, x: number, y: number, w: number, color: string, soon: boolean): void {
    ctx.fillStyle = color;
    for (let d = 0; d < w; d += 8) { const len = soon ? 8 : 4; ctx.fillRect(x + d, y, len, 1); ctx.fillRect(x + d, y + 11, len, 1); }
    ctx.fillRect(x, y, 2, 12);
    ctx.fillRect(x + w - 2, y, 2, 12);
  }
  /** Đường ray chấm của bệ động: thấy trước nó đi tới đâu. */
  private rail(ctx: Ctx, s: NhotSlab, x: number, color: string): void {
    const [lo, hi] = s.rail as [number, number];
    ctx.fillStyle = color;
    if (s.kind === 'truot') {
      const y = Math.round(s.y) + 5;
      for (let d = lo; d < hi + s.w; d += 6) ctx.fillRect(Math.round(d), y, 3, 2);
      for (const e of [lo - 2, hi + s.w]) ctx.fillRect(Math.round(e), y - 4, 2, 10);
    } else {
      const c = x + (s.w >> 1);
      for (let d = lo - 4; d < hi + 24; d += 6) ctx.fillRect(c - 1, Math.round(d), 2, 3);
      for (const e of [lo - 5, hi + 24]) ctx.fillRect(c - 5, Math.round(e), 10, 2);
    }
  }

  /** Lúc báo: viền mực dày dần, bốn góc giấy cong lên. Vẽ trên cùng, tọa độ màn hình. */
  warn(ctx: Ctx, n: NhotView, calm: boolean): void {
    const k = calm ? 1 : clamp01(n.t / Math.max(1, n.total - 10));
    this.edge(ctx, 1 + Math.round(3 * k));
    const s = Math.round((calm ? 22 : 8 + 22 * ease(k)) / 2) * 2;
    const { wall, ink } = this.tones(n);
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]] as const) {
      for (let i = 0; i < s; i += 2) {
        const len = s - i;
        ctx.fillStyle = i + 2 >= s ? ink : wall[1];
        ctx.fillRect(sx > 0 ? x : x - len, sy > 0 ? y + i : y - i - 2, len, 2);
        ctx.fillStyle = ink;
        ctx.fillRect(sx > 0 ? x + len : x - len - 2, sy > 0 ? y + i : y - i - 2, 2, 2);
      }
    }
  }
  private edge(ctx: Ctx, w: number): void {
    ctx.fillStyle = this.palette.ink;
    ctx.fillRect(0, 0, W, w);
    ctx.fillRect(0, H - w, W, w);
    ctx.fillRect(0, 0, w, H);
    ctx.fillRect(W - w, 0, w, H);
  }

  /** Mảnh và giáp, vẽ sau người. */
  front(ctx: Ctx, s: SimSnapshot, n: NhotView, bx: number, by: number, calm: boolean): void {
    if (n.step !== this.lastStep) {
      if (n.step === 'dung') { this.broke = { i: n.armor, of: n.armorMax }; this.sent = this.last && { ...this.last, ok: true }; }
      else if (n.step === 'sai') this.sent = this.last && { ...this.last, ok: false };
      else if (n.step === 'de') this.broke = this.sent = this.last = null;
      this.lastStep = n.step;
    }
    this.fan(ctx, s, n, bx, by, calm);
    this.armor = n.step === 'vao' ? (calm ? (n.t >= 60 ? n.armor : 0) : Math.min(n.armor, Math.floor((n.t - 55) / 5))) : n.armor;
    const key = `prop/prop.nhot.manh_${n.subject}`;
    for (const p of n.pieces) {
      if (p.at !== 'san') this.last = { x: p.x, y: p.y };
      if (!signsUp(n)) continue;
      const y = Math.round(p.y);
      this.art(ctx, p.at === 'bay' ? `${key}/fly` : p.at === 'tay' ? `${key}/held` : key, p.x, y, p.at === 'bay' && !calm ? s.tick % 18 : 0, () => this.slab(ctx, p.x, y));
    }
    if (this.sent && (n.step === 'sai' || (n.step === 'dung' && !calm)) && n.t < 40) {
      const at = this.sent;
      const k = at.ok ? ease(n.t / 18) : 0;
      // Đúng: mảnh bay về giữa hình trên tường. Sai: gãy ngay chỗ nộp.
      this.art(ctx, `${key}/${at.ok ? 'right' : 'wrong'}`, at.x + (FIG.x - at.x) * k, at.y + (FIG.y - at.y) * k, calm ? 0 : n.t, () => undefined);
    }
    const px = (i: number): number => Math.round(bx + (i - (n.armorMax - 1) / 2) * 17);
    const y = Math.round(by) + 2;
    for (let i = 0; i < this.armor; i++) this.art(ctx, `prop/prop.nhot.giap${n.armor === 1 ? '/crack' : ''}`, px(i), y, 0, () => this.shield(ctx, px(i), y));
    if (this.broke && n.step === 'dung' && n.t < 28 && !calm) this.art(ctx, 'prop/prop.nhot.giap/break', px(this.broke.i), y, n.t, () => undefined);
  }
  /**
   * Báo phản kích: các phiến giấy nhọn xòe trên lưng trùm, thêm một phiến mỗi giây rồi đứng yên. Dáng quạt không trùng tín hiệu nào.
   * Lúc trang khép, cả năm lao vào người chơi. calm: không bay, chỉ đổi chỗ một lần.
   */
  private fan(ctx: Ctx, s: SimSnapshot, n: NhotView, bx: number, by: number, calm: boolean): void {
    const count = bladesOf(n);
    if (!count || (n.step === 'khep' && n.t > COUNTER_AT + 8)) return;
    const T = s.teams[0];
    const me = s.entities.find((e) => e.id === T?.members[T.active]?.entityId);
    const k = n.step !== 'khep' || !me ? 0 : calm ? Number(n.t >= COUNTER_AT) : ease((n.t - 8) / (COUNTER_AT - 8));
    const [tx, ty] = me ? [me.x + me.w / 2, me.y + me.h / 2] : [bx, by];
    for (let i = 0; i < count; i++) {
      const [ux, uy] = FAN[i] as readonly [number, number];
      // Gốc phiến: quanh trùm, rồi khép lại quanh người chơi với mũi quay vào trong
      const r = k > 0.5 ? 30 : 38;
      const x = bx + (tx - bx) * k + (ux * r) / 100;
      const y = by + (ty - by) * k + (uy * r) / 100;
      const dir = k > 0.5 ? -1 : 1;
      for (const [grow, color] of [[2, this.palette.ink], [0, this.palette.paper]] as const) {
        ctx.fillStyle = color;
        for (let d = 0; d <= 26; d += 2) {
          const w = (d < 8 ? 3 + d : Math.max(2, Math.round((11 * (27 - d)) / 19))) + grow;
          ctx.fillRect(Math.round(x + (ux * dir * d) / 100 - w / 2), Math.round(y + (uy * dir * d) / 100 - w / 2), w, w);
        }
      }
    }
  }
  private art(ctx: Ctx, key: string, x: number, y: number, tick: number, code: () => void): void {
    if (!this.stores || !drawGfx(ctx, key, x, y, tick, this.stores)) code();
  }
  private slab(ctx: Ctx, x: number, y: number): void {
    ctx.fillStyle = this.palette.ink;
    ctx.fillRect(Math.round(x) - 18, y - 9, 36, 19);
    ctx.fillStyle = this.palette.paper;
    ctx.fillRect(Math.round(x) - 17, y - 8, 34, 16);
  }
  private shield(ctx: Ctx, x: number, y: number): void {
    ctx.fillStyle = this.palette.ink;
    for (let i = 0; i < 20; i++) { const half = i < 13 ? 8 : 20 - i; ctx.fillRect(x - half, y - 9 + i, half * 2, 1); }
    ctx.fillStyle = this.palette.paper;
    for (let i = 0; i < 16; i++) { const half = i < 11 ? 6 : 16 - i; ctx.fillRect(x - half, y - 7 + i, half * 2, 1); }
  }

  /** Hình trên tường, vẽ từ chính tham số của đề (nhot-figure.ts). done: đã nộp đúng, hình khóa lại. */
  private figure(ctx: Ctx, n: NhotView, done: boolean): void {
    const f = n.q && figureOf(n.q, done);
    if (!f) return;
    const t = this.tones(n);
    drawFigure(ctx, f, { one: t.light[1], two: t.light[0], soft: t.light[2], ink: t.ink, line: t.line }, t.wall[0]);
  }
}
