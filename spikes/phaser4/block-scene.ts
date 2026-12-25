/**
 * Cảnh khối dùng chung cho hai bản đối chứng (Phaser 4 và Canvas 2D): cùng dữ liệu, cùng danh sách hình, chỉ khác lớp Painter.
 * Nhờ vậy chênh lệch thời gian vẽ là của engine, không phải của hình vẽ.
 */
import { EntityFlag, type EntityView, type Rect, type SignalId, type SimEvent, type SimSnapshot, type TelegraphView } from '../../src/contract/sim';
import type { Palette, Tone } from '../../src/render/palette';

/** Tọa độ thế giới, trừ `begin` (tọa độ camera). Màu dạng '#rrggbb', góc tính bằng radian. */
export interface Painter {
  begin(theme: string, bgX: number, camX: number, camY: number): void;
  /** 0: dưới sprite, 1: trên sprite. */
  layer(n: 0 | 1): void;
  rect(color: string, a: number, x: number, y: number, w: number, h: number): void;
  line(color: string, a: number, t: number, x1: number, y1: number, x2: number, y2: number): void;
  disc(color: string, a: number, x: number, y: number, r: number): void;
  arc(color: string, a: number, t: number, x: number, y: number, r: number, from: number, to: number): void;
  tri(color: string, a: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void;
  /** Hình nướng sẵn theo khóa; `bake` chỉ chạy lần đầu. */
  sprite(key: string, bake: () => HTMLCanvasElement, x: number, y: number, flip: boolean, a: number): void;
  end(): void;
}
export interface SceneOptions { shake: boolean; reduceFlash: boolean }

interface Fx { x: number; y: number; age: number; life: number; color: string; rays: number; r: number }
const TAU = Math.PI * 2;
const PAD = 3;
const TELEPORT = 72;
const ORDER: Readonly<Record<string, number>> = { zone: 0, prop: 1, payload: 2, npc: 3, pickup: 4, enemy: 5, boss: 5, fighter: 6, projectile: 7 };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export class BlockScene {
  private fx: Fx[] = [];
  private readonly flash = new Map<number, number>();
  private lastTick = -1;
  constructor(private readonly p: Painter, private readonly palette: Palette, private readonly options: () => SceneOptions) {}

  clear(): void {
    this.fx = [];
    this.flash.clear();
  }

  events(list: readonly SimEvent[]): void {
    const { palette } = this;
    for (const e of list) {
      if (e.type === 'hit') {
        this.fx.push({ x: e.x, y: e.y, age: 0, life: 12, color: e.blocked ? palette.signal('sig.parryable') : palette.paper, rays: e.blocked ? 3 : 6, r: 13 });
        if (!e.blocked) this.flash.set(e.targetId, 5);
      } else if (e.type === 'parry') this.fx.push({ x: e.x, y: e.y, age: 0, life: 20, color: palette.signal('sig.parryable'), rays: 0, r: 26 });
      else if (e.type === 'reaction') this.fx.push({ x: e.x, y: e.y, age: 0, life: 26, color: palette.signal('sig.probable'), rays: 10, r: 30 });
    }
    if (this.fx.length > 40) this.fx.splice(0, this.fx.length - 40);
  }

  draw(prev: SimSnapshot, curr: SimSnapshot, alpha: number): void {
    const { p, palette } = this;
    const opt = this.options();
    if (curr.tick < this.lastTick) this.clear();
    this.age(Math.max(0, Math.min(4, curr.tick - this.lastTick)));
    this.lastTick = curr.tick;

    let camX = lerp(prev.camera.x, curr.camera.x, alpha);
    let camY = lerp(prev.camera.y, curr.camera.y, alpha);
    if (opt.shake && curr.shake > 0) {
      const s = Math.min(5, curr.shake);
      camX += (curr.tick % 2 ? 1 : -1) * s * 0.6;
      camY += (curr.tick % 3 ? 1 : -1) * s * 0.4;
    }
    p.begin(curr.room.theme, Math.round(camX * 0.4), Math.round(camX), Math.round(camY));

    p.layer(0);
    this.room(curr);
    for (const t of curr.telegraphs) this.telegraph(t, curr.tick, opt.reduceFlash);
    for (const it of curr.interacts) this.icon('sig.objective', it.x, it.y - 30);

    const marks: [EntityView, number, number][] = [];
    const before = new Map(prev.entities.map((e) => [e.id, e]));
    for (const e of [...curr.entities].sort((a, b) => (ORDER[a.kind] ?? 5) - (ORDER[b.kind] ?? 5))) {
      if (e.flags & EntityFlag.Reserve) continue;
      const o = before.get(e.id);
      const near = o && Math.abs(o.x - e.x) < TELEPORT && Math.abs(o.y - e.y) < TELEPORT;
      const x = Math.round(near ? lerp(o.x, e.x, alpha) : e.x);
      const y = Math.round(near ? lerp(o.y, e.y, alpha) : e.y);
      if (e.kind === 'zone') { // ORDER xếp vùng trước mọi thân, nên còn ở lớp dưới sprite
        this.telegraph({ id: e.id, shape: 'rect', x, y, w: e.w, h: e.h, style: 'solid', signal: e.signal ?? 'sig.zone', ticksLeft: 1, ticksTotal: 2 }, curr.tick, opt.reduceFlash);
        continue;
      }
      this.body(e, x, y, curr, opt);
      marks.push([e, x, y]);
    }
    p.layer(1);
    // Lượt hai: thanh máu, thế đỡ, biểu tượng nằm trên MỌI thân, để hai renderer cùng thứ tự lớp.
    for (const [e, x, y] of marks) this.marks(e, x, y, curr);
    for (const f of this.fx) {
      const k = f.age / f.life;
      if (!f.rays) p.arc(f.color, 1 - k, 2, f.x, f.y, 6 + f.r * k, 0, TAU);
      for (let i = 0; i < f.rays; i++) {
        const c = Math.cos((i / f.rays) * TAU + 0.3) * f.r;
        const s = Math.sin((i / f.rays) * TAU + 0.3) * f.r;
        p.line(f.color, 1 - k, 2, f.x + c * k, f.y + s * k, f.x + c * (0.35 + k), f.y + s * (0.35 + k));
      }
    }
    p.end();
  }

  private age(steps: number): void {
    for (const f of this.fx) f.age += steps;
    this.fx = this.fx.filter((f) => f.age < f.life);
    for (const [id, n] of this.flash) {
      if (n <= steps) this.flash.delete(id);
      else this.flash.set(id, n - steps);
    }
  }

  private room(s: SimSnapshot): void {
    const { p } = this;
    const c = this.palette.theme(s.room.theme);
    for (const r of s.room.solids) {
      p.rect(c.solid, 1, r.x, r.y, r.w, r.h);
      p.rect(c.top, 1, r.x, r.y, r.w, 3);
    }
    for (const r of s.room.platforms) {
      p.rect(c.top, 1, r.x, r.y, r.w, 3);
      for (let x = r.x + 2; x < r.x + r.w - 2; x += 8) p.rect(c.line, 1, x, r.y + 3, 4, 2);
    }
  }

  private body(e: EntityView, x: number, y: number, s: SimSnapshot, opt: SceneOptions): void {
    const { p, palette } = this;
    const tone = palette.tone(e.colorKey);
    const ko = e.state === 'ko' || (e.flags & EntityFlag.Ko) !== 0;
    const h = Math.max(1, Math.round(ko ? e.h * 0.3 : e.h));
    const w = Math.max(1, Math.round(e.w));
    const flash = this.flash.has(e.id) && !opt.reduceFlash;
    const armored = (e.flags & EntityFlag.Armored) !== 0;
    let a = 1;
    if (e.state.startsWith('dodge')) a = 0.45;
    else if (e.flags & EntityFlag.Layer2) a = 0.62;
    else if (e.flags & EntityFlag.Invulnerable && !opt.reduceFlash) a = s.tick % 12 < 6 ? 0.7 : 0.95;
    const edge = armored ? palette.signal('sig.zone') : palette.ink;
    p.sprite(`${e.colorKey}|${w}|${h}|${armored ? 1 : 0}|${flash ? 1 : 0}`, () => bake(w, h, tone, edge, flash ? palette.paper : null), x - PAD, y + Math.round(e.h) - h - PAD, e.facing === -1, a);
  }

  private marks(e: EntityView, x: number, y: number, s: SimSnapshot): void {
    const { p, palette } = this;
    const tone = palette.tone(e.colorKey);
    const cx = x + Math.round(e.w / 2);
    const feet = y + Math.round(e.h);
    if (e.flags & EntityFlag.Guarding || e.state === 'guard') {
      const mid = e.facing === 1 ? 0 : Math.PI;
      p.arc(palette.signal('sig.parryable'), 1, e.flags & EntityFlag.ParryWindow ? 3 : 1, cx, feet - e.h / 2, e.h * 0.62, mid - 0.9, mid + 0.9);
    }
    if (e.kind === 'fighter' && s.teams.length > 1 && e.team >= 0) {
      if (e.team === 0) p.tri(palette.signal('sig.strike'), 1, cx, feet + 3, cx + 5, feet + 9, cx - 5, feet + 9);
      else p.rect(palette.signal('sig.parryable'), 1, cx - 4, feet + 3, 8, 6);
    }
    if (e.hp !== undefined && e.maxHp && e.hp > 0) {
      const bar = Math.round(Math.max(18, Math.min(60, e.w)));
      const left = cx - (bar >> 1);
      p.rect(palette.ink, 1, left - 1, y - 8, bar + 2, 4);
      p.rect(tone[2], 1, left, y - 7, Math.max(1, Math.round((bar * e.hp) / e.maxHp)), 2);
    }
    if (e.signal) this.icon(e.signal, cx, y - 17);
  }

  /** Mỗi tín hiệu một hình, không chỉ khác màu. */
  private icon(id: SignalId, fx: number, fy: number): void {
    const { p } = this;
    const x = Math.round(fx);
    const y = Math.round(fy);
    const c = this.palette.signal(id);
    p.disc(this.palette.ink, 1, x, y, 8);
    switch (id) {
      case 'sig.strike': p.rect(c, 1, x - 1, y - 6, 3, 7); p.rect(c, 1, x - 1, y + 3, 3, 3); break;
      case 'sig.unblockable': p.line(c, 1, 3, x - 5, y - 5, x + 5, y + 5); p.line(c, 1, 3, x + 5, y - 5, x - 5, y + 5); break;
      case 'sig.parryable': p.rect(c, 1, x - 5, y - 5, 10, 6); p.tri(c, 1, x - 5, y + 1, x + 5, y + 1, x, y + 6); break;
      case 'sig.zone': p.tri(c, 1, x, y - 6, x + 6, y + 5, x - 6, y + 5); break;
      case 'sig.certain': p.arc(c, 1, 2, x, y, 5, 0, TAU); p.rect(c, 1, x - 2, y - 2, 4, 4); break;
      case 'sig.probable': this.frame(c, 1, 2, x - 6, y - 6, 12, 12); for (const d of [-3, -1, 1]) p.rect(c, 1, x + d, y + d, 2, 2); break;
      case 'sig.safe': p.tri(c, 1, x, y - 6, x + 6, y + 1, x - 6, y + 1); p.rect(c, 1, x - 4, y + 1, 8, 5); break;
      case 'sig.objective': p.rect(c, 1, x - 4, y - 6, 2, 12); p.tri(c, 1, x - 2, y - 6, x + 6, y - 3, x - 2, y); break;
    }
  }

  private telegraph(t: TelegraphView, tick: number, calm: boolean): void {
    const { p } = this;
    const c = this.palette.signal(t.signal);
    const done = 1 - Math.max(0, Math.min(1, t.ticksLeft / Math.max(1, t.ticksTotal)));
    const beat = calm ? 1 : 0.7 + 0.3 * Math.sin((tick / 60) * TAU * 2.5);
    const a = t.style === 'pulse' ? beat : 0.95;
    const dash: Dash | null = t.style === 'dashed' ? [6, 4, calm ? 0 : tick / 4] : t.style === 'hatch' ? [2, 2, 0] : null;
    let top = t.y;
    let cx = t.x;
    if (t.shape === 'line') {
      const x2 = t.x2 ?? t.x;
      const y2 = t.y2 ?? t.y;
      this.edge(c, a, 1 + Math.round(done * 2), t.x, t.y, x2, y2, dash);
      top = Math.min(t.y, y2);
      cx = (t.x + x2) / 2;
    } else {
      const circle = t.shape === 'circle';
      const r = Math.max(1, t.r ?? 8);
      const b: Rect = circle ? { x: t.x - r, y: t.y - r, w: r * 2, h: r * 2 } : { x: Math.round(t.x), y: Math.round(t.y), w: Math.round(t.w ?? 8), h: Math.round(t.h ?? 8) };
      const fill = 0.1 + 0.16 * done;
      if (circle) p.disc(c, fill, t.x, t.y, r);
      else p.rect(c, fill, b.x, b.y, b.w, b.h);
      this.pattern(t, c, (t.signal === 'sig.certain' ? 0.35 + 0.3 * done : 0.5) * beat, b, circle ? r : 0);
      const thick = t.signal === 'sig.certain' || t.signal === 'sig.unblockable' ? 2 : 1;
      const outline = (g: number, d: Dash | null) => {
        if (circle) this.circle(c, a, thick, t.x, t.y, r + g, d);
        else this.frame(c, a, thick, b.x - g, b.y - g, b.w + g * 2, b.h + g * 2, d);
      };
      outline(0, dash);
      if (t.signal === 'sig.parryable') outline(Math.round(2 + 8 * (1 - done)), null);
      if (t.signal === 'sig.certain') for (const px of [b.x, b.x + b.w]) for (const py of [b.y, b.y + b.h]) p.rect(c, a, px - 3, py - 3, 6, 6);
      top = b.y;
      cx = b.x + b.w / 2;
    }
    cx = Math.round(cx);
    top = Math.round(top);
    this.icon(t.signal, cx, Math.max(10, top - 10));
    if (t.probability !== undefined && t.signal === 'sig.probable') {
      p.rect(this.palette.ink, 1, cx - 13, top - 1, 26, 5);
      p.rect(c, 1, cx - 12, top, Math.round(24 * t.probability), 3);
    }
  }

  /** Họa tiết riêng theo tín hiệu, đã cắt sẵn theo vùng (r > 0: hình tròn) nên không cần clip của renderer. */
  private pattern(t: TelegraphView, c: string, a: number, b: Rect, r: number): void {
    const { p } = this;
    const mx = b.x + b.w / 2;
    const my = b.y + b.h / 2;
    const chord = (d: number) => (Math.abs(d) < r ? Math.sqrt(r * r - d * d) : 0);
    const diagonal = (gap: number, width: number, dir: 1 | -1) => {
      for (let i = -b.h; i < b.w; i += gap) {
        // Đường x = b.x + i + k, k trong 0..h; dir = 1 đi lên, -1 đi xuống.
        let from = Math.max(0, -i);
        let to = Math.min(b.h, b.w - i);
        if (r) {
          const half = chord((i + r - b.w / 2) / Math.SQRT2) / Math.SQRT2;
          const mid = (b.h - i - r + b.w / 2) / 2;
          from = mid - half;
          to = mid + half;
        }
        if (to <= from) continue;
        const y = (k: number) => (dir === 1 ? b.y + b.h - k : b.y + k);
        p.line(c, a, width, b.x + i + from, y(from), b.x + i + to, y(to));
      }
    };
    switch (t.signal) {
      case 'sig.zone': diagonal(7, 2, 1); break;
      case 'sig.unblockable': diagonal(9, 1, 1); diagonal(9, 1, -1); break;
      case 'sig.probable': {
        const gap = 12 - Math.round(7 * (t.probability ?? 0.5));
        for (let x = b.x + 2; x < b.x + b.w - 1; x += gap) {
          for (let y = b.y + 2; y < b.y + b.h - 1; y += gap) if (!r || (x - mx) ** 2 + (y - my) ** 2 < r * r) p.rect(c, a, Math.round(x), Math.round(y), 2, 2);
        }
        break;
      }
      case 'sig.certain':
        for (let x = b.x; x < b.x + b.w; x += 6) {
          const half = r ? Math.round(chord(x + 2 - mx)) : b.h / 2;
          p.rect(c, a, Math.round(x), Math.round(my - half), Math.min(4, b.x + b.w - x), Math.round(half * 2));
        }
        break;
      case 'sig.safe':
        for (let y = b.y + 4; y < b.y + b.h; y += 8) {
          const half = r ? Math.round(chord(y - my)) : b.w / 2;
          p.rect(c, a, Math.round(mx - half), Math.round(y), Math.round(half * 2), 1);
        }
        break;
      default: break;
    }
  }

  private frame(c: string, a: number, t: number, x: number, y: number, w: number, h: number, dash: Dash | null = null): void {
    this.edge(c, a, t, x, y, x + w, y, dash);
    this.edge(c, a, t, x, y + h - t, x + w, y + h - t, dash);
    this.edge(c, a, t, x, y + t, x, y + h - t, dash);
    this.edge(c, a, t, x + w - t, y + t, x + w - t, y + h - t, dash);
  }

  /** Cạnh ngang/dọc vẽ bằng ô nguyên điểm ảnh, cạnh chéo bằng đường. */
  private edge(c: string, a: number, t: number, x1: number, y1: number, x2: number, y2: number, dash: Dash | null): void {
    const { p } = this;
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 0.5) return;
    const ux = (x2 - x1) / len;
    const uy = (y2 - y1) / len;
    const put = (from: number, to: number) => {
      const ax = x1 + ux * from;
      const ay = y1 + uy * from;
      const bx = x1 + ux * to;
      const by = y1 + uy * to;
      if (uy === 0) p.rect(c, a, Math.round(Math.min(ax, bx)), Math.round(ay), Math.round(to - from), t);
      else if (ux === 0) p.rect(c, a, Math.round(ax), Math.round(Math.min(ay, by)), t, Math.round(to - from));
      else p.line(c, a, t, ax, ay, bx, by);
    };
    if (!dash) { put(0, len); return; }
    const [on, off, shift] = dash;
    for (let s = (shift % (on + off)) - on - off; s < len; s += on + off) if (s + on > 0) put(Math.max(0, s), Math.min(len, s + on));
  }

  private circle(c: string, a: number, t: number, x: number, y: number, r: number, dash: Dash | null): void {
    if (!dash) { this.p.arc(c, a, t, x, y, r, 0, TAU); return; }
    const [on, off, shift] = dash;
    const n = Math.max(3, Math.round((TAU * r) / (on + off)));
    const step = TAU / n;
    for (let i = 0; i < n; i++) this.p.arc(c, a, t, x, y, r, i * step + shift / r, i * step + shift / r + (step * on) / (on + off));
  }
}
type Dash = [on: number, off: number, shift: number];

/** Khối thân: viền tối, thân, nửa dưới sẫm, dải nhấn, "mắt" ở phía trước (hướng phải). */
function bake(w: number, h: number, [main, dark, accent]: Tone, edge: string, flat: string | null): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = w + PAD * 2;
  el.height = h + PAD * 2;
  const c = el.getContext('2d') as CanvasRenderingContext2D;
  const box = (color: string, x: number, y: number, bw: number, bh: number) => {
    c.fillStyle = color;
    c.fillRect(PAD + Math.round(x), PAD + Math.round(y), Math.max(1, Math.round(bw)), Math.max(1, Math.round(bh)));
  };
  box(edge, -1, -1, w + 2, h + 2);
  box(flat ?? main, 0, 0, w, h);
  if (flat) return el;
  box(dark, 0, h * 0.7, w, h - Math.round(h * 0.7));
  box(accent, w * 0.2, h * 0.42, w * 0.6, h * 0.1);
  box(dark, w * 0.6, h * 0.14, w * 0.25, h * 0.12);
  return el;
}
