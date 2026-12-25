import type { Stage } from '../contract/story';
import { VIEW_H, VIEW_W } from '../contract/sim';
import { drawActor } from './actors';
import { Backgrounds } from './backgrounds';
import type { Palette } from './palette';
import { SpriteCache } from './sprites';
import { useHeldArt } from './story-props';
import { neverDrawn } from '../gfx/manifest';
import { attachGfx, drawGfx, gfxStores, heldReady, type Stores } from '../gfx';

type Ctx = CanvasRenderingContext2D;
export interface SceneState { bg: string; cast: string[]; speaker: string | null; mode: NonNullable<Stage['mode']>; /** Có khung thoại hay bảng rộng che chân hàng người. Không có (tin nhắn, khoảng lặng, màn Kết) thì vẽ mép bìa để người không lộ chỗ cắt ngang. */ boxed?: boolean; /** Nâng cả hàng người lên chừng này điểm ảnh, khi bảng lựa chọn bên dưới cao tới mặt. */ lift?: number }

/** Mép trái và phải của một người so với chân, khi nhìn sang phải. */
export type Extent = readonly [number, number];
/** Khoảng hở tới mép khung khi đứng đông: 4, 5, 6 người. Không dưới 17: khung thoại và bảng lựa chọn bắt đầu từ đó, đứng ra ngoài là lộ đáy phẳng của nửa người. */
const EDGE: Readonly<Record<number, number>> = { 4: 24, 5: 17, 6: 17 };
/**
 * Chỗ chân của từng người trên khung 480. Hai người đứng hai phía, ba người chia ba.
 * Từ bốn người trở lên thì chia đều KHOẢNG HỞ theo bề rộng thật (ba lô, gậy, tóc), chứ chia đều tâm là người to đè người bên cạnh.
 */
export function castX(ext: readonly Extent[]): number[] {
  const n = ext.length;
  if (n < 4) return ext.map((_, i) => Math.round(VIEW_W / 2 + (i - (n - 1) / 2) * (n === 2 ? 230 : 150)));
  const edge = EDGE[n] ?? 17;
  const hole = (VIEW_W - edge * 2 - ext.reduce((a, [l, r]) => a + r - l, 0)) / (n - 1);
  let x = edge;
  return ext.map(([l, r], i) => {
    const foot = x + (i < n / 2 ? -l : r); // nửa sau quay mặt sang trái: lật mép
    x += r - l + hole;
    return Math.round(foot);
  });
}

/** Kho đang nạp hình của người nào thì đợi, để hình cũ không lóe lên một khung rồi đổi. */
useHeldArt((c, key, tick) => drawGfx(c, key, 0, 0, tick), heldReady);
const settled = new WeakMap<Stores[number], Map<string, boolean>>();
/**
 * Người trong thoại từ rig cast/<id>, chân ở gốc tọa độ. 'wait': có hình nhưng đang nướng, khung này đừng vẽ gì.
 * 'none': không có hình hoặc tệp hỏng, hãy vẽ hình cũ.
 */
export function drawCast(c: Ctx, stores: Stores | null, id: string, talking: boolean, tick: number): 'art' | 'wait' | 'none' {
  if (neverDrawn(id)) return 'none';
  let waiting = false;
  for (const s of stores ?? []) {
    if (!s.has(`cast/${id}/idle`)) continue;
    let done = settled.get(s);
    if (!done) settled.set(s, (done = new Map()));
    const seen = done;
    if (!seen.has(id)) { seen.set(id, false); void s.preload(`cast/${id}`).then(() => { seen.set(id, true); }); }
    if (!seen.get(id)) waiting = true;
  }
  if (waiting) return 'wait';
  if (talking && drawGfx(c, `cast/${id}/talk`, 0, 0, tick, stores)) return 'art';
  return drawGfx(c, `cast/${id}/idle`, 0, 0, tick, stores) ? 'art' : 'none';
}

/** Mép bìa hồ sơ chắn trước hàng người: cao bằng khung thoại, che cả người đang nói (nhô lên 4). */
const LEDGE_Y = 218;
const KRAFT = '#d3a368'; // --color-kraft trong styles/look.css

/** Cảnh ngoài trận: nền theme + nhân vật đứng hàng, người đang nói sáng hơn và nhô lên. */
export class SceneRenderer {
  private readonly bg: Backgrounds;
  private time = 0;
  private readonly buf = document.createElement('canvas');
  private readonly bc: Ctx;
  private readonly stores = gfxStores();
  private readonly extents = new Map<string, Extent>();
  constructor(private readonly ctx: Ctx, private readonly palette: Palette) {
    this.bg = new Backgrounds(palette);
    this.buf.width = VIEW_W;
    this.buf.height = VIEW_H;
    this.bc = this.buf.getContext('2d') as Ctx;
    attachGfx({ events() {} }, ctx, this.bg, new SpriteCache(), () => {}, this.stores); // nền cảnh thoại cũng lấy từ tệp
  }

  draw(s: SceneState, dt: number): void {
    this.time += dt;
    const { ctx, palette, bc } = this;
    this.bg.draw(ctx, s.bg, 0);
    const n = s.cast.length;
    const xs = castX(s.cast.map((id) => this.extent(id)));
    s.cast.forEach((id, i) => {
      const talking = id === s.speaker;
      bc.clearRect(0, 0, VIEW_W, VIEW_H);
      bc.save();
      bc.translate(xs[i] as number, 226 - Math.round(s.lift ?? 0) - (talking ? 4 : 0));
      bc.scale(i < n / 2 ? 1 : -1, 1);
      const colorKey = id.startsWith('boss_') ? `c.boss.${id.slice(5)}` : `c.${id}`;
      const defId = id.startsWith('boss_') ? `boss.${id.slice(5)}` : id;
      const boss = defId.startsWith('boss.');
      if (drawCast(bc, this.stores, id, talking, Math.floor(this.time * 0.06)) === 'none') drawActor(bc, defId, boss ? 'boss' : 'npc', { phase: 'idle', tick: talking ? this.time * 0.09 : this.time * 0.03 }, boss ? 90 : 40, 118, palette.tone(colorKey));
      bc.restore();
      if (!talking && s.speaker !== null) { // người đang nghe: tối đi, không trong suốt
        bc.globalCompositeOperation = 'source-atop';
        bc.globalAlpha = 0.5;
        bc.fillStyle = palette.ink;
        bc.fillRect(0, 0, VIEW_W, VIEW_H);
        bc.globalAlpha = 1;
        bc.globalCompositeOperation = 'source-over';
      }
      ctx.drawImage(this.buf, 0, 0);
    });
    if (n && !s.boxed) this.ledge();
    if (s.mode === 'tape' || s.mode === 'pencil') this.veil(s.mode === 'tape' ? 0.45 : 0.3);
  }

  /** Tờ giấy ló trên bìa kraft, chạy hết bề ngang. */
  private ledge(): void {
    const { ctx, palette } = this;
    ctx.fillStyle = palette.ink;
    ctx.fillRect(0, LEDGE_Y, VIEW_W, VIEW_H - LEDGE_Y);
    ctx.fillStyle = palette.paper;
    ctx.fillRect(0, LEDGE_Y + 1, VIEW_W, 3);
    ctx.fillStyle = KRAFT;
    ctx.fillRect(0, LEDGE_Y + 5, VIEW_W, VIEW_H - LEDGE_Y - 5);
  }

  /** Đo một lần trên hình đứng yên; hình đang nạp hoặc không có thì tạm coi là người cỡ thường. */
  private extent(id: string): Extent {
    const hit = this.extents.get(id);
    if (hit) return hit;
    const { bc } = this;
    const at = VIEW_W / 2;
    bc.clearRect(0, 0, VIEW_W, VIEW_H);
    bc.save();
    bc.translate(at, 226);
    const got = drawCast(bc, this.stores, id, false, 0);
    bc.restore();
    if (got !== 'art') return [-39, 39];
    const px = bc.getImageData(0, 0, VIEW_W, VIEW_H).data;
    let l = VIEW_W;
    let r = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i]) { const x = ((i - 3) / 4) % VIEW_W; if (x < l) l = x; if (x >= r) r = x + 1; }
    const e: Extent = r > l ? [l - at, r - at] : [-39, 39];
    this.extents.set(id, e);
    return e;
  }

  /** Phòng CLB lúc nửa đêm, đồng hồ treo cạnh cửa sổ đứng ở một phút trước nửa đêm. Bìa hồ sơ và góc bàn là DOM nằm lên trên. */
  menu(dt: number): void {
    this.time += dt;
    const { ctx, palette } = this;
    this.bg.draw(ctx, 'hamic', 0);
    const cx = 464;
    const cy = 84;
    ctx.fillStyle = palette.paper;
    ctx.beginPath(); ctx.arc(cx, cy, 12, 0, 7); ctx.fill();
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = palette.ink;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.fillRect(Math.round(cx + Math.cos(a) * 9.5) - 1, Math.round(cy + Math.sin(a) * 9.5) - 1, 2, 2);
    }
    const hand = (turn: number, len: number, w: number, color: string) => {
      const a = turn * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); ctx.stroke();
    };
    hand((11 + 59 / 60) / 12, 6, 2, palette.ink);
    hand(59 / 60, 9, 1.5, palette.ink);
    // Kim giây rung tại chỗ: đồng hồ đã bị đóng băng.
    hand((this.time % 1000 < 90 ? 59.6 : 59) / 60, 10, 1, palette.tone('c.an')[2]);
  }

  veil(alpha: number): void {
    this.ctx.globalAlpha = alpha;
    this.ctx.fillStyle = this.palette.ink;
    this.ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    this.ctx.globalAlpha = 1;
  }
}
