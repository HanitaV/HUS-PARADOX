import { EntityFlag, type EntityView, type Rect, type SimEvent, type SimSnapshot } from '../contract/sim';
import { drawActor, poseOf } from './actors';
import { drawInteractIcon, type InteractInfo } from './interacts';
import { drawNavSign, signsOf } from './nav-marks';
import { variantOf } from './props';
import { drawScenery } from './scenery';
import { Backgrounds } from './backgrounds';
import type { Palette, ThemeColors } from './palette';
import { SpriteCache } from './sprites';
import { drawIcon, drawTelegraph, SignalClock, type SignalArt } from './signals';
import { Moments } from './moments';
import { attachGfx, drawGfx, entityFrame, gfxMode, gfxStores, hasState, lookup } from '../gfx';
import { LightLayer } from './light';
import { PageLayer, pageOn } from './nhot';
import { activeOf, BattleFx } from './battle-fx';
import type { Figure } from './cutin';
import type { Still } from './moment-cut';

/** Hợp đồng renderer: có thể thay bằng bản khác mà không đụng vòng lặp/HUD. */
export interface WorldRenderer {
  draw(prev: SimSnapshot, curr: SimSnapshot, alpha: number): void;
  events(list: readonly SimEvent[]): void;
  resize(): void;
  destroy(): void;
}
export interface RenderOptions { shake: boolean; reduceFlash: boolean; debug: boolean; /** Tô nổi cửa kế tiếp của truyện trong khu rộng. */ guide?: boolean }

type Ctx = CanvasRenderingContext2D;
interface Fx { kind: 'spark' | 'block' | 'ring' | 'burst'; x: number; y: number; age: number; life: number; color: string }

const TELEPORT = 72;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Người đứng trong phòng quay về phía đấu sĩ đang chơi; không có ai thì nhìn sang phải. */
export function faceTo(s: Pick<SimSnapshot, 'entities' | 'teams'>, x: number): 1 | -1 {
  const t = s.teams[0];
  const me = t && s.entities.find((e) => e.id === t.members[t.active]?.entityId);
  return me && me.x + me.w / 2 < x ? -1 : 1;
}
/** Vẽ người trong phòng bằng rig actor/<id>/idle, kèm viền tối, chân ở gốc tọa độ. Chưa có rig thì trả false và không vẽ gì. Không làm mờ người đã nói chuyện: biểu tượng trên đầu đã báo. */
/** Hình đứng trong phòng: người vừa là đấu sĩ Đối kháng (Kiên, Thư) có hình phòng riêng ở `actor/npc.<id>`. */
export const standIn = (stores: Parameters<typeof hasState>[0], id: string): string => (hasState(stores, `npc.${id}`, 'npc', 'idle') ? `npc.${id}` : id);

export function drawPerson(c: Ctx, sprites: Pick<SpriteCache, 'get' | 'outline'>, stores: Parameters<typeof hasState>[0], palette: Pick<Palette, 'tone' | 'ink'>, id: string, tick: number, facing: number): boolean {
  const look = standIn(stores, id);
  if (!hasState(stores, look, 'npc', 'idle')) return false;
  const sprite = sprites.get(look, 'npc', { phase: 'idle', state: 'idle', tick }, 14, 30, palette.tone(`c.${id}`), facing);
  c.drawImage(sprites.outline(sprite, palette.ink), sprite.dx - 1, sprite.dy - 1);
  c.drawImage(sprite.body, sprite.dx, sprite.dy);
  return true;
}

/** Khoảng cách từ chân tới hàng điểm ảnh cao nhất của hình (tóc, mũ). rgba: dữ liệu ảnh bề rộng w; anchorY: hàng chân. */
export function topOf(rgba: ArrayLike<number>, w: number, anchorY: number): number {
  for (let i = 3; i < rgba.length; i += 4) if ((rgba[i] as number) > 0) return anchorY - Math.floor(i / 4 / w);
  return 0;
}
/** Tâm biểu tượng cách chân bao nhiêu: mặc định 44 px; người cao hơn thì nâng cho vành biểu tượng (bán kính 10) hở tóc 3 px, kể cả lúc nhún. */
export const iconLift = (top: number): number => Math.max(44, top + 1 + 3 + 10 + 2);

/** Kệ cuốn, cửa cuốn khi chưa có gạch riêng: hai ray sáng và thanh đáy, khác hẳn tường trơn. */
export function drawGate(c: Ctx, r: Rect, role: 'shelf' | 'shutter', t: ThemeColors): void {
  const box = (color: string, x: number, y: number, w: number, h: number): void => { c.fillStyle = color; c.fillRect(r.x + x, r.y + y, w, h); };
  box(t.sky, 0, 0, r.w, r.h);
  const step = role === 'shelf' ? 16 : 5;
  // Đếm từ đáy lên để nan trôi theo khối khi cuốn.
  for (let y = r.h - 5 - step, i = 0; y > -step; y -= step, i++) {
    if (role === 'shutter') { const top = Math.max(0, y); box(t.line, 3, top, r.w - 6, Math.max(0, y + 3 - top)); continue; }
    for (let k = 0; k < (r.w - 8) / 4; k++) { const top = Math.max(0, y + 3 + ((i + k) % 3)); box((i + k) % 2 ? t.accent : t.mid, 4 + k * 4, top, 3, Math.max(0, y + 14 - top)); }
    if (y + 14 > 0) box(t.top, 3, y + 14, r.w - 6, 2);
  }
  box(t.top, 0, 0, 2, r.h);
  box(t.top, r.w - 2, 0, 2, r.h);
  box(t.top, 0, r.h - 5, r.w, 4);
}

const ORDER: Record<string, number> = { zone: 0, prop: 1, payload: 2, npc: 3, pickup: 4, enemy: 5, boss: 5, fighter: 6, projectile: 7 };
/**
 * Mọi thực thể được vẽ, theo thứ tự lớp. Snapshot chỉ chứa ai đang ở trên sân: người dự bị ngoài sân không có trong đó.
 * Cờ Reserve là người ở sân tạm thời (hỗ trợ, hoặc vừa đổi ra còn đánh nốt): vẫn phải vẽ, đừng lọc theo cờ ấy.
 */
export const drawList = (s: Pick<SimSnapshot, 'entities'>): EntityView[] => [...s.entities].sort((a, b) => (ORDER[a.kind] ?? 5) - (ORDER[b.kind] ?? 5));

export class CanvasWorldRenderer implements WorldRenderer {
  private readonly bg: Backgrounds;
  private readonly sprites = new SpriteCache();
  private fx: Fx[] = [];
  private flash = new Map<number, number>();
  private lastTick = -1;
  /** Nguồn hình và chế độ chốt lúc dựng renderer. */
  private readonly stores = gfxStores();
  private readonly rig = gfxMode() === 'rig';
  private readonly signs: SignalArt = { stores: this.stores, clock: new SignalClock() };
  private readonly moments = new Moments();
  private readonly battle = new BattleFx();
  private readonly light: LightLayer;
  private readonly page: PageLayer;
  /** Thực thể không vẽ: trùm đang tan trong hoạt cảnh hạ trùm. */
  hidden: number | null = null;
  private readonly cam = { x: 0, y: 0 };

  constructor(private readonly ctx: Ctx, private readonly palette: Palette, private readonly options: () => RenderOptions,
    private readonly about: (interactId: string) => InteractInfo = () => ({ kind: 'hold', seen: false, scenery: null })) {
    this.bg = new Backgrounds(palette);
    this.light = new LightLayer(ctx, this.stores, palette.ink);
    this.page = new PageLayer(palette, this.stores);
    this.drawRoom = attachGfx(this, ctx, this.bg, this.sprites, this.drawRoom.bind(this), this.stores); // hình từ tệp (src/gfx); không có tệp thì y như cũ
  }

  resize(): void {
    this.ctx.imageSmoothingEnabled = false;
  }
  destroy(): void {
    this.fx = [];
    this.flash.clear();
    this.moments.clear();
    this.battle.clear();
    this.page.clear();
  }

  events(list: readonly SimEvent[]): void {
    this.moments.events(list);
    this.battle.events(list);
    const p = this.palette;
    for (const e of list) {
      if (e.type === 'hit') {
        this.fx.push({ kind: e.blocked ? 'block' : 'spark', x: e.x, y: e.y, age: 0, life: 12, color: e.blocked ? p.signal('sig.parryable') : p.paper });
        if (!e.blocked) this.flash.set(e.targetId, 5);
      } else if (e.type === 'parry') {
        this.fx.push({ kind: 'ring', x: e.x, y: e.y, age: 0, life: 20, color: p.signal('sig.parryable') });
      } else if (e.type === 'reaction') {
        this.fx.push({ kind: 'burst', x: e.x, y: e.y, age: 0, life: 26, color: p.signal('sig.probable') });
      }
    }
    if (this.fx.length > 40) this.fx.splice(0, this.fx.length - 40);
  }

  /** Hình một đấu sĩ ở pha khởi của một chiêu (k = 0..1), cho cắt cảnh tuyệt kỹ. */
  figure(defId: string, moveId: string, k: number, facing: 1 | -1): Figure {
    const state = `move:${moveId}:startup`;
    const s = this.sprites.get(defId, 'fighter', { ...poseOf(state, Math.round(k * 23)), state }, 16, 34, this.palette.tone(`c.${defId}`, this.rig), facing);
    return { body: s.body, outline: this.sprites.outline(s, this.palette.paper), dx: s.dx, dy: s.dy };
  }

  /** Hình một thực thể cho hoạt cảnh. `asIs`: đúng dáng đang có trên sân; không thì dáng đứng, nhìn vào giữa màn. */
  still(e: EntityView, roomId: string, asIs: boolean): Still | null {
    if (this.loading(e.defId, e.kind)) return null;
    const pose = asIs ? { ...poseOf(e.state, e.stateTick), state: e.state, meter: e.meter } : { ...poseOf('idle', 0), state: 'idle' };
    return this.shaded(this.sprites.get(variantOf(e.defId, roomId), e.kind, pose, e.w, e.h, this.palette.tone(e.colorKey, this.rig), asIs ? e.facing : -1));
  }
  /** Hình đứng của một đấu sĩ. */
  person(defId: string, facing: 1 | -1): Still | null {
    if (this.loading(defId, 'fighter')) return null;
    return this.shaded(this.sprites.get(defId, 'fighter', { ...poseOf('idle', 0), state: 'idle' }, 16, 34, this.palette.tone(`c.${defId}`, this.rig), facing));
  }
  /** Có tệp hình nhưng kho còn đang nạp: thà để trống vài tick còn hơn chiếu hình dựng tạm rồi đổi hình giữa cảnh. */
  private loading(defId: string, kind: string): boolean {
    if (this.rig && this.stores?.length === 0) return true; // tệp rig còn đang tải
    return hasState(this.stores, defId, kind, 'idle') && !!this.stores && !entityFrame(this.stores, defId, kind, 'idle', 34, 0, 1);
  }
  private shaded(s: ReturnType<SpriteCache['get']>): Still {
    return { body: s.body, outline: this.sprites.outline(s, this.palette.paper), shade: this.sprites.tint(s, this.palette.ink), dx: s.dx, dy: s.dy };
  }
  /** Chân của thực thể trên màn, theo máy quay của khung vừa vẽ. */
  feetOf(e: EntityView): { x: number; y: number } {
    return { x: Math.round(e.x + e.w / 2) - this.cam.x, y: Math.round(e.y + e.h) - this.cam.y };
  }

  draw(prev: SimSnapshot, curr: SimSnapshot, alpha: number): void {
    const { ctx } = this;
    const opt = this.options();
    if (curr.tick < this.lastTick) this.destroy();
    const steps = Math.max(0, Math.min(4, curr.tick - this.lastTick));
    this.lastTick = curr.tick;
    this.age(steps);
    // Trang Riêng thay cả nền lẫn gạch; tick đổi giữa phòng và trang thì không nội suy.
    const { nhot } = curr;
    const inPage = pageOn(nhot);
    if (inPage !== pageOn(prev.nhot)) { prev = curr; this.fx = []; }
    const boss = nhot && curr.entities.find((e) => e.kind === 'boss');
    const [bossX, bossY] = boss ? [boss.x + boss.w / 2, boss.y + boss.h / 2] : [240, 180];

    let camX = lerp(prev.camera.x, curr.camera.x, alpha);
    let camY = lerp(prev.camera.y, curr.camera.y, alpha);
    if (opt.shake && curr.shake > 0) {
      const s = Math.min(5, curr.shake);
      camX += (curr.tick % 2 ? 1 : -1) * s * 0.6;
      camY += (curr.tick % 3 ? 1 : -1) * s * 0.4;
    }
    camX = Math.round(camX);
    camY = Math.round(camY);
    Object.assign(this.cam, { x: camX, y: camY });

    if (this.stores) this.moments.update(prev, curr);
    this.signs.clock.update(curr.tick, curr.telegraphs, opt.reduceFlash);

    // Lớp sáng vẽ nền với lớp xa lùi nhẹ; gạch, đồ, người vẽ sau nên giữ nguyên tương phản.
    if (inPage) this.page.backdrop(ctx, nhot, bossX, bossY, opt.reduceFlash, prev.nhot, alpha);
    else if (!this.light.backdrop(curr, camX, camY)) this.bg.draw(ctx, curr.room.theme, camX * 0.4, 0, { camY, h: curr.room.h, zone: curr.zone !== undefined, mood: this.light.mood(curr) });
    ctx.save();
    ctx.translate(-camX, -camY);
    if (!inPage) {
      this.drawRoom(curr);
      this.drawScenery(curr);
      this.light.paint(curr, camX, camY); // sáng xong mới tới tín hiệu và nhân vật
      this.page.keep(ctx, nhot);
    }
    this.battle.under(ctx, curr, camX, camY, opt.reduceFlash, (e, a, color) => this.drawGhost(e, a, color));
    for (const t of curr.telegraphs) drawTelegraph(ctx, t, curr.tick, this.palette, opt.reduceFlash, this.signs);
    for (const g of this.moments.gone(curr.tick)) this.drawLeaving(g.view, g.tick);
    const before = new Map(prev.entities.map((e) => [e.id, e]));
    for (const e of drawList(curr)) {
      if (e.id === this.hidden) continue;
      const o = before.get(e.id);
      const near = o && Math.abs(o.x - e.x) < TELEPORT && Math.abs(o.y - e.y) < TELEPORT;
      const x = near ? lerp(o.x, e.x, alpha) : e.x;
      const y = near ? lerp(o.y, e.y, alpha) : e.y;
      this.drawEntity(e, x, y, curr, opt);
    }
    this.drawInteracts(curr, opt);
    if (inPage) this.page.front(ctx, curr, nhot, bossX, bossY, opt.reduceFlash);
    this.drawFx();
    const me = curr.slow && activeOf(curr, curr.slow.team);
    const was = me && before.get(me.id);
    const near = me && was && Math.abs(was.x - me.x) < TELEPORT && Math.abs(was.y - me.y) < TELEPORT;
    this.battle.over(ctx, curr, me ? (near ? lerp(was.x, me.x, alpha) : me.x) + me.w / 2 : 0, me ? (near ? lerp(was.y, me.y, alpha) : me.y) + me.h / 2 : 0);
    if (opt.debug) this.drawBoxes(curr);
    ctx.restore();
    this.battle.frame(ctx, curr);
    if (nhot?.step === 'bao') this.page.warn(ctx, nhot, opt.reduceFlash);
  }

  private age(steps: number): void {
    for (const f of this.fx) f.age += steps;
    this.fx = this.fx.filter((f) => f.age < f.life);
    for (const [id, n] of this.flash) {
      if (n - steps <= 0) this.flash.delete(id);
      else this.flash.set(id, n - steps);
    }
  }

  private drawRoom(s: SimSnapshot): void {
    const { ctx } = this;
    const c = this.palette.theme(s.room.theme);
    for (const r of s.room.solids) {
      if (r.role) { drawGate(ctx, r, r.role, c); continue; }
      ctx.fillStyle = c.solid;
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = c.top;
      ctx.fillRect(r.x, r.y, r.w, 3);
    }
    for (const r of s.room.platforms) {
      ctx.fillStyle = c.top;
      ctx.fillRect(r.x, r.y, r.w, 3);
      ctx.fillStyle = c.line;
      for (let x = r.x + 2; x < r.x + r.w - 2; x += 8) ctx.fillRect(x, r.y + 3, 4, 2);
    }
  }

  /** Vật ở từng điểm tương tác; đã xem thì mờ đi. */
  private drawScenery(s: SimSnapshot): void {
    const { ctx, palette } = this;
    for (const it of s.interacts) {
      const { scenery, seen } = this.about(it.id);
      if (!scenery) continue;
      if ('person' in scenery && hasState(this.stores, standIn(this.stores, scenery.person), 'npc', 'idle')) this.drawShadow({ defId: scenery.person, kind: 'npc', w: 14 }, it.x, it.y, s);
      ctx.save();
      ctx.translate(Math.round(it.x), Math.round(it.y));
      if ('person' in scenery && drawPerson(ctx, this.sprites, this.stores, palette, scenery.person, s.tick, faceTo(s, it.x))) { ctx.restore(); continue; }
      if (seen) ctx.globalAlpha = 0.5;
      if ('person' in scenery) drawActor(ctx, scenery.person, 'npc', { phase: 'idle', tick: s.tick }, 14, 30, palette.tone(`c.${scenery.person}`));
      else if (!this.stores || !drawGfx(ctx, `scenery/${scenery.shape}`, 0, 0, s.tick, this.stores)) drawScenery(ctx, scenery.shape, palette, s.tick);
      ctx.restore();
    }
  }

  private readonly tops = new Map<string, number>();
  /** Chiều cao thật của rig người đứng ở điểm tương tác; chưa có rig hoặc đang nạp thì 0. */
  private personTop(id: string): number {
    const known = this.tops.get(id);
    if (known !== undefined) return known;
    const look = standIn(this.stores, id);
    const f = hasState(this.stores, look, 'npc', 'idle') ? lookup(`actor/${look}`, 'idle', 0, 1, this.stores) : null;
    if (!f) return 0;
    const px = (f.image.getContext('2d') as Ctx).getImageData(0, 0, f.image.width, f.image.height);
    const top = topOf(px.data, px.width, f.ay);
    this.tops.set(id, top);
    return top;
  }

  private drawInteracts(s: SimSnapshot, opt: RenderOptions): void {
    const { ctx, palette } = this;
    const color = palette.signal('sig.objective');
    for (const it of s.interacts) {
      if (s.zone && /^zone\.(door|shortcut|rest)\./.test(it.id)) continue; // có biển riêng, vẽ ngay dưới
      const { kind, seen, scenery } = this.about(it.id);
      const lift = iconLift(scenery && 'person' in scenery ? this.personTop(scenery.person) : 0);
      const bob = opt.reduceFlash || seen ? 0 : Math.sin(s.tick * 0.08) * 1.5;
      ctx.save();
      if (seen && !it.inRange) ctx.globalAlpha = 0.6;
      drawInteractIcon(ctx, kind, it.x, it.y - lift + bob, seen ? palette.paper : color, palette.ink, seen, it.holdProgress, it.x < s.room.w * 0.1);
      ctx.restore();
    }
    for (const m of signsOf(s, opt.guide !== false)) drawNavSign(ctx, m, palette, opt.reduceFlash ? 0 : Math.sin(s.tick * 0.08) * 1.5);
    // Vật phải nhấc đang nằm dưới đất.
    const me = s.entities.find((e) => e.kind === 'fighter' && e.id === s.teams[0]?.members[s.teams[0].active]?.entityId);
    if (s.objective?.type !== 'carry' || !me || me.flags & EntityFlag.Carrying) return;
    for (const e of s.entities) {
      if (e.kind === 'payload' && s.objective.progress === 0) drawInteractIcon(ctx, 'pick', e.x + e.w / 2, e.y - 14 + (opt.reduceFlash ? 0 : Math.sin(s.tick * 0.08) * 1.5), color, palette.ink);
    }
  }

  /** Bóng dưới chân: hình chiếu xuống mặt đứng gần nhất. Bóng chiếu giả của Đại số không có bóng, đó là dấu để nhận ra nó. */
  private drawShadow(e: Pick<EntityView, 'defId' | 'kind' | 'w'>, cx: number, feet: number, s: SimSnapshot): void {
    if (e.defId === 'prop.ds.phantom' || !(e.kind === 'fighter' || e.kind === 'npc' || e.kind === 'enemy' || e.kind === 'boss')) return;
    let ground = Infinity;
    for (const r of [...s.room.solids, ...s.room.platforms]) if (cx >= r.x && cx <= r.x + r.w && r.y >= feet - 3 && r.y < ground) ground = r.y;
    if (ground === Infinity) return;
    const k = Math.max(0.35, 1 - (ground - feet) / 140);
    if (this.light.shadow(cx, ground, Math.max(7, e.w * 0.62) * k, 0.6 * k)) return;
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = 0.6 * k;
    ctx.fillStyle = this.palette.ink;
    ctx.beginPath();
    ctx.ellipse(cx, ground + 1.5, Math.max(7, e.w * 0.62) * k, 2.6, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }

  /** Người vừa rời sân: chỉ có khi đã có hình `tag_out`. */
  private drawLeaving(e: EntityView, tick: number): void {
    if (!hasState(this.stores, e.defId, e.kind, 'tag_out')) return;
    const s = this.sprites.get(e.defId, e.kind, { phase: 'dodge', state: 'tag_out', tick }, e.w, e.h, this.palette.tone(e.colorKey, this.rig), e.facing);
    const [x, y] = [Math.round(e.x + e.w / 2) + s.dx, Math.round(e.y + e.h) + s.dy];
    this.ctx.drawImage(this.sprites.outline(s, this.palette.ink), x - 1, y - 1);
    this.ctx.drawImage(s.body, x, y);
  }

  private drawGhost(e: EntityView, alpha: number, color: string): void {
    const s = this.sprites.get(e.defId, e.kind, { ...poseOf(e.state, e.stateTick), state: e.state, meter: e.meter }, e.w, e.h, this.palette.tone(e.colorKey, this.rig), e.facing);
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.ctx.drawImage(this.sprites.tint(s, color), Math.round(e.x + e.w / 2) + s.dx, Math.round(e.y + e.h) + s.dy);
    this.ctx.restore();
  }

  private drawEntity(e: EntityView, x: number, y: number, s: SimSnapshot, opt: RenderOptions): void {
    const { ctx, palette } = this;
    if (e.kind === 'zone') {
      const signal = e.signal ?? 'sig.zone';
      drawTelegraph(ctx, { id: e.id, shape: 'rect', x, y, w: e.w, h: e.h, style: 'solid', signal, ticksLeft: 1, ticksTotal: 2 }, s.tick, palette, opt.reduceFlash, this.signs);
      return;
    }
    const tone = palette.tone(e.colorKey, this.rig);
    const pose = { ...poseOf(e.state, e.stateTick), state: e.state, meter: e.meter };
    const cx = Math.round(x + e.w / 2);
    const feet = Math.round(y + e.h);

    this.drawShadow(e, cx, feet, s);
    // Hình và viền tối quanh (để tách khỏi mọi nền) được nướng sẵn theo trạng thái, hướng và khung.
    const moment = this.stores && this.moments.of(e, s.tick);
    const look = moment && hasState(this.stores, e.defId, e.kind, moment.state) ? { ...pose, ...moment } : pose;
    const sprite = this.sprites.get(variantOf(e.defId, s.room.id), e.kind, look, e.w, e.h, tone, e.facing);
    const ox = cx + sprite.dx;
    const oy = feet + sprite.dy;
    ctx.save();
    if (pose.phase === 'dodge') ctx.globalAlpha = 0.45;
    else if (e.flags & EntityFlag.Layer2) ctx.globalAlpha = 0.62;
    else if (e.flags & EntityFlag.Invulnerable && !opt.reduceFlash && s.nhot?.step !== 'vao' && s.nhot?.step !== 'ra') ctx.globalAlpha = s.tick % 12 < 6 ? 0.7 : 0.95;
    ctx.drawImage(this.sprites.outline(sprite, e.flags & EntityFlag.Armored ? palette.signal('sig.zone') : palette.ink), ox - 1, oy - 1);
    if (this.flash.has(e.id)) {
      if (opt.reduceFlash) { ctx.drawImage(sprite.body, ox, oy); ctx.globalAlpha *= 0.4; }
      ctx.drawImage(this.sprites.tint(sprite, palette.paper), ox, oy);
    } else ctx.drawImage(sprite.body, ox, oy);
    ctx.restore();

    if (pose.phase === 'guard' || e.flags & EntityFlag.Guarding) {
      const exact = (e.flags & EntityFlag.ParryWindow) !== 0;
      ctx.strokeStyle = palette.signal('sig.parryable');
      ctx.lineWidth = exact ? 3 : 1;
      const mid = feet - e.h / 2;
      const a = e.facing === 1 ? 0 : Math.PI;
      ctx.beginPath(); ctx.arc(cx, mid, e.h * 0.62, a - 0.9, a + 0.9); ctx.stroke();
      if (exact) { ctx.beginPath(); ctx.arc(cx, mid, e.h * 0.74, a - 0.7, a + 0.7); ctx.stroke(); }
    }
    if (e.flags & EntityFlag.Layer2) {
      ctx.strokeStyle = tone[2];
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(Math.round(x) - 2.5, Math.round(y) - 2.5, e.w + 5, e.h + 5);
      ctx.setLineDash([]);
    }
    // Đội: tam giác (0) hoặc vuông (1) dưới chân, đọc được khi hai bên trùng đấu sĩ.
    if (e.kind === 'fighter' && s.teams.length > 1 && e.team >= 0) {
      ctx.fillStyle = e.team === 0 ? palette.signal('sig.strike') : palette.signal('sig.parryable');
      if (e.team === 0) { ctx.beginPath(); ctx.moveTo(cx, feet + 3); ctx.lineTo(cx + 5, feet + 9); ctx.lineTo(cx - 5, feet + 9); ctx.fill(); }
      else ctx.fillRect(cx - 4, feet + 3, 8, 6);
    }
    // Trùm đã có thanh máu lớn ở HUD; thanh nhỏ trên đầu sẽ đè lên dấu trục.
    if (e.kind !== 'fighter' && e.kind !== 'boss' && e.hp !== undefined && e.maxHp && (e.hp < e.maxHp || e.kind === 'payload') && e.hp > 0) {
      const w = Math.max(18, Math.min(60, e.w));
      ctx.fillStyle = palette.ink;
      ctx.fillRect(cx - w / 2 - 1, y - 8, w + 2, 4);
      ctx.fillStyle = tone[2];
      ctx.fillRect(cx - w / 2, Math.round(y) - 7, Math.max(1, Math.round((w * e.hp) / e.maxHp)), 2);
    }
    const carried = e.kind === 'payload' && s.objective?.type === 'carry'; // đã có biểu tượng nhấc, hoặc đang ở trên tay
    if (e.signal && !carried) drawIcon(ctx, e.signal, cx, y - 17, palette.signal(e.signal), palette.ink, this.signs);
  }

  private drawFx(): void {
    const { ctx } = this;
    for (const f of this.fx) {
      const k = f.age / f.life;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (f.kind === 'ring') ctx.arc(0, 0, 6 + 26 * k, 0, 7);
      else if (f.kind === 'block') { ctx.moveTo(-6, -10 + k * 4); ctx.lineTo(6, 0); ctx.lineTo(-6, 10 - k * 4); }
      else {
        const n = f.kind === 'burst' ? 10 : 6;
        const r = f.kind === 'burst' ? 30 : 13;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + 0.3;
          ctx.moveTo(Math.cos(a) * r * k, Math.sin(a) * r * k);
          ctx.lineTo(Math.cos(a) * r * (0.35 + k), Math.sin(a) * r * (0.35 + k));
        }
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawBoxes(s: SimSnapshot): void {
    const { ctx } = this;
    ctx.lineWidth = 1;
    for (const e of s.entities) {
      ctx.strokeStyle = e.team === 0 ? '#00ff88' : e.team === 1 ? '#ff4466' : '#ffffff';
      ctx.strokeRect(Math.round(e.x) + 0.5, Math.round(e.y) + 0.5, e.w - 1, e.h - 1);
    }
    ctx.strokeStyle = '#ffee00';
    for (const t of s.telegraphs) { ctx.strokeRect(Math.round(t.x) + 0.5, Math.round(t.y) + 0.5, t.w ?? 4, t.h ?? 4); }
  }
}

