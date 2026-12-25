/**
 * Hiệu ứng của khoảng chậm và phản đòn trên canvas: lớp lạnh, viền vạch đồng hồ vơi dần, vòng kim quanh người, dư ảnh, vệt chém.
 * Lớp lạnh nằm DƯỚI tín hiệu nguy hiểm và nhân vật, nên không dấu báo đòn nào bị mờ đi. Không có gì nhấp nháy.
 */
import { VIEW_H, VIEW_W, type EntityView, type SimEvent, type SimSnapshot } from '../contract/sim';

type Ctx = CanvasRenderingContext2D;
const COLD = '#16465f';
const LIT = '#bfe6f2';
const INK = '#102f32';
const GHOST_EVERY = 4;
const GHOSTS = 3;
const SLASH = 14;
/** Vạch trên viền màn: 60, như mặt đồng hồ. */
const TICKS = 60;

export const activeOf = (s: SimSnapshot, team = 0): EntityView | undefined => {
  const t = s.teams[team];
  const id = t?.members[t.active]?.entityId;
  return s.entities.find((e) => e.id === id);
};

export class BattleFx {
  private ghosts: { view: EntityView; tick: number }[] = [];
  private slashes: { x: number; y: number; dir: number; tick: number; wide: boolean }[] = [];
  private pendingSlash: number[] = [];

  clear(): void { this.ghosts = []; this.slashes = []; this.pendingSlash = []; }

  events(list: readonly SimEvent[]): void {
    for (const e of list) if (e.type === 'counter' && e.phase === 'hit') this.pendingSlash.push(e.byId);
  }

  /** Sau nền, trước tín hiệu. Tọa độ thế giới. */
  under(c: Ctx, s: SimSnapshot, camX: number, camY: number, calm: boolean, ghost: (e: EntityView, alpha: number, color: string) => void): void {
    for (const id of this.pendingSlash.splice(0)) {
      const e = s.entities.find((x) => x.id === id);
      if (e) this.slashes.push({ x: e.x + e.w / 2 + e.facing * 14, y: e.y + e.h / 2, dir: e.facing, tick: s.tick, wide: true });
    }
    const slow = s.slow;
    if (!slow?.left) { this.ghosts = []; return; }
    // Vào và ra trong 8 tick, không bật tắt đột ngột
    const k = calm ? 1 : Math.min(1, (slow.total - slow.left + 1) / 8, slow.left / 8);
    c.save();
    c.globalAlpha = 0.34 * k;
    c.fillStyle = COLD;
    c.fillRect(camX, camY, VIEW_W, VIEW_H);
    c.restore();
    const me = activeOf(s, slow.team);
    if (!me || calm) return;
    if (!this.ghosts.length || s.tick - (this.ghosts.at(-1)?.tick ?? 0) >= GHOST_EVERY) this.ghosts.push({ view: me, tick: s.tick });
    if (this.ghosts.length > GHOSTS + 1) this.ghosts.shift();
    this.ghosts.forEach((g, i) => { if (Math.abs(g.view.x - me.x) + Math.abs(g.view.y - me.y) > 5) ghost(g.view, 0.16 + i * 0.1, LIT); });
  }

  /** Vòng kim quanh người và vệt chém. Tọa độ thế giới. */
  over(c: Ctx, s: SimSnapshot, x: number, y: number): void {
    const slow = s.slow;
    if (slow?.left) {
      const k = slow.left / slow.total;
      c.save();
      c.translate(Math.round(x), Math.round(y));
      const R = 27;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const on = i / 12 < k;
        c.strokeStyle = INK;
        c.lineWidth = 4;
        for (const pass of [0, 1]) {
          if (pass) { c.strokeStyle = on ? LIT : '#5d7f8c'; c.lineWidth = 2; }
          c.beginPath();
          c.moveTo(Math.cos(a) * (R - (on ? 5 : 2)), Math.sin(a) * (R - (on ? 5 : 2)));
          c.lineTo(Math.cos(a) * (R + 1), Math.sin(a) * (R + 1));
          c.stroke();
        }
      }
      const a = k * Math.PI * 2 - Math.PI / 2;
      for (const [w, color] of [[4, INK], [2, LIT]] as const) {
        c.strokeStyle = color;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(Math.cos(a) * (R - 7), Math.sin(a) * (R - 7));
        c.lineTo(Math.cos(a) * (R + 4), Math.sin(a) * (R + 4));
        c.stroke();
      }
      c.restore();
    }
    this.slashes = this.slashes.filter((f) => s.tick >= f.tick && s.tick - f.tick < SLASH);
    for (const f of this.slashes) {
      const k = (s.tick - f.tick) / SLASH;
      c.save();
      c.translate(Math.round(f.x), Math.round(f.y));
      c.scale(f.dir, 1);
      c.globalAlpha = 1 - k * k;
      for (const [w, color] of [[7, INK], [5, '#fff5dc'], [2, '#ffc58a']] as const) {
        c.strokeStyle = color;
        c.lineWidth = Math.max(1, w * (1 - k * 0.7));
        c.beginPath();
        c.ellipse(0, 0, 34 + k * 8, 20 + k * 4, 0, -1.15 + k * 0.7, 1.15);
        c.stroke();
      }
      c.restore();
    }
  }

  /** Viền màn: 60 vạch, vơi theo thời gian còn lại, chạy theo chiều kim đồng hồ từ giữa mép trên. Tọa độ màn. */
  frame(c: Ctx, s: SimSnapshot): void {
    const slow = s.slow;
    if (!slow?.left) return;
    const lit = Math.ceil((slow.left / slow.total) * TICKS);
    const around = 2 * (VIEW_W + VIEW_H);
    c.save();
    for (let i = 0; i < TICKS; i++) {
      const d = (((i + 0.5) / TICKS) * around + VIEW_W / 2) % around;
      const long = i % 5 === 0 ? 7 : 4;
      const on = i >= TICKS - lit;
      const [x, y, w, h] = d < VIEW_W ? [d, 0, 2, long] : d < VIEW_W + VIEW_H ? [VIEW_W - long, d - VIEW_W, long, 2]
        : d < 2 * VIEW_W + VIEW_H ? [2 * VIEW_W + VIEW_H - d, VIEW_H - long, 2, long] : [0, around - d, long, 2];
      c.fillStyle = INK;
      c.fillRect(Math.round(x) - 1, Math.round(y) - 1, w + 2, h + 2);
      c.fillStyle = on ? LIT : '#35606d';
      c.fillRect(Math.round(x), Math.round(y), w, h);
    }
    c.restore();
  }
}
