/** World = trạng thái + dữ liệu + dịch vụ chung. Mọi hệ (kể cả ext) làm việc qua lớp này. */
import type { AiLevel } from './difficulty';
import type { MathHelp, Rect, SignalId, SimEvent } from '../contract/sim';
import type { RoomSpec } from '../contract/content';
import type { Data, Defs, Ent, HitDef, Hazard, MoveDef, ObjectDef, State, Team } from './types';
import { makeHit } from './defs';
import { clamp, nextRand } from './math';
import type { ZoneRT } from './zone/runtime';
import type { ZoneEntry } from '../contract/zone';

/** Đòn đã gom trong tick, áp dụng đồng loạt ở cuối tick. */
export interface Pending {
  /** Thực thể mang hitbox (đấu sĩ, đạn, dư ảnh) hoặc null với hazard/vùng. */
  src: Ent | null;
  /** Đấu sĩ/địch được tính công. */
  owner: Ent | null;
  team: -1 | 0 | 1;
  target: Ent;
  hit: HitDef;
  moveId: string;
  scale: number;
  dir: 1 | -1;
  cx: number; cy: number;
  depth: number;
  echo: boolean;
  melee: boolean;
  tags: string[];
}

export interface HazardSpec {
  shape?: 'line' | 'rect' | 'circle';
  /** rect: góc trên-trái + w,h. circle: tâm + r. line: (x,y)→(x2,y2) + thick. */
  x: number; y: number; w?: number; h?: number; r?: number; x2?: number; y2?: number; thick?: number;
  /** Tick báo trước, và số tick gây hại sau đó (0 = chỉ là hình báo). */
  warn: number; live?: number;
  signal: SignalId;
  style?: Hazard['style'];
  hit?: Partial<HitDef> | null;
  src?: Ent | null;
  team?: -1 | 0 | 1;
  vx?: number; vy?: number;
  moveId?: string;
  /** Các đường cùng nhóm chỉ trúng mỗi người một lần. */
  group?: string;
  /** XS: hiện xác suất; willHit phải quyết ngay lúc tạo (w.rand). Vùng trúng tự đổi sang sig.certain khi còn certainAt tick; vùng không trúng biến mất lúc đó. */
  probability?: number; willHit?: boolean; certainAt?: number;
}

export const cxOf = (e: Rect): number => e.x + e.w / 2;
export const cyOf = (e: Rect): number => e.y + e.h / 2;
export const feetOf = (e: Rect): number => e.y + e.h;
export const overlap = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export class World {
  events: SimEvent[] = [];
  /** Rỗng giữa hai tick nên không thuộc trạng thái băm. */
  pending: Pending[] = [];
  /** Bố cục tĩnh của khu rộng, suy hoàn toàn từ cấu hình (không thuộc trạng thái). null = phòng thường. */
  zone: ZoneRT | null = null;
  /** Bản lưu khu gần nhất cho app (suy từ trạng thái ở tick cố định, không thuộc trạng thái băm). */
  zoneSave: ZoneEntry | null = null;
  savedAt = 0;
  /** Cổng của khoảng chậm ở tick này (slow.ts tính lại mỗi tick, không thuộc trạng thái). */
  readonly gate = { foe: true, boss: true };
  /** Cài đặt "Hỗ trợ phép tính" (tĩnh, từ cấu hình). */
  mathHelp: MathHelp = 'off';
  calm = false;
  /** Mức chơi của máy (tĩnh, từ cấu hình). */
  ai!: AiLevel;

  constructor(readonly s: State, readonly d: Defs, readonly spec: RoomSpec, readonly mode: 'story' | 'duel', readonly flags: Readonly<Record<string, boolean | number | string>>) {}

  // ── tiện ích ──
  /** RNG của sim [0,1). Đừng dùng để ép trúng. */
  rand(): number { return nextRand(this.s, 'rng'); }
  /** Số nguyên trong [0, n). */
  randInt(n: number): number { return Math.floor(this.rand() * n); }
  cue(cueId: string, x?: number, y?: number): void { this.events.push({ type: 'cue', tick: this.s.tick, cueId, x, y }); }
  shake(n: number): void { this.s.shake = Math.max(this.s.shake, n); }
  hitstop(n: number): void { this.s.hitstop = Math.max(this.s.hitstop, n); }

  // ── truy vấn ──
  ent(id: number): Ent | undefined {
    if (!id) return undefined;
    for (const e of this.s.ents) if (e.id === id) return e;
    return undefined;
  }
  team(i: number): Team { return this.s.teams[i] as Team; }
  /** Đấu sĩ đang trên sân của đội i. */
  active(i: number): Ent | undefined {
    const t = this.s.teams[i];
    return t ? this.ent(t.members[t.active] ?? 0) : undefined;
  }
  /** Người chơi đang điều khiển (Story). */
  player(): Ent | undefined { return this.active(0); }
  move(e: Ent): MoveDef | undefined { return e.move ? this.d.moves[e.move.id] : undefined; }
  obj(e: Ent): ObjectDef | undefined { return this.d.objects[e.defId]; }
  ownerOf(e: Ent): Ent | undefined { return e.owner ? this.ent(e.owner) : e; }
  isUnit(e: Ent): boolean { return e.kind === 'fighter' || e.kind === 'enemy' || e.kind === 'boss'; }
  /** Có thể trở thành mục tiêu của đội `team`. */
  hittable(e: Ent, team: number): boolean {
    return e.on && !e.dead && e.hp > 0 && e.team !== -1 && e.team !== team && (this.isUnit(e) || e.kind === 'prop' || e.kind === 'npc' || e.kind === 'payload') && e.role !== 'exit' && e.state !== 'spawn';
  }
  foes(team: number): Ent[] { return this.s.ents.filter((e) => this.isUnit(e) && this.hittable(e, team)); }
  nearestFoe(e: Ent, team: number = e.team): Ent | undefined {
    let best: Ent | undefined;
    let bd = Infinity;
    for (const f of this.foes(team)) {
      const d = Math.abs(cxOf(f) - cxOf(e)) + Math.abs(cyOf(f) - cyOf(e));
      if (d < bd) { bd = d; best = f; }
    }
    return best;
  }
  /** Vật của một đội theo defId. */
  objects(team: number, defId: string): Ent[] { return this.s.ents.filter((e) => e.defId === defId && e.team === team && !e.dead); }
  enemiesAlive(): Ent[] { return this.s.ents.filter((e) => (e.kind === 'enemy' || e.kind === 'boss') && !e.dead && e.hp > 0); }

  /** Mặt đất (solid hoặc nền) gần nhất ở dưới điểm (x, y). null = hố. */
  groundBelow(x: number, y: number, solidOnly = false): number | null {
    let best: number | null = null;
    const scan = (rs: Rect[]): void => { for (const r of rs) if (x >= r.x && x < r.x + r.w && r.y >= y - 1 && (best === null || r.y < best)) best = r.y; };
    scan(this.s.room.solids);
    if (!solidOnly) { scan(this.s.room.platforms); if (this.s.room.extra) scan(this.s.room.extra); }
    if (best !== null) for (const p of this.s.room.pits ?? []) if (x >= p.x && x < p.x + p.w && p.y >= y - 1 && best >= p.y) return null;
    return best;
  }
  /** Điểm đứng an toàn gần x nhất trên nền đặc. */
  standAt(x: number, margin = 14): { x: number; y: number } {
    const R = this.s.room;
    if (this.zone) return this.standInZone(x, margin);
    let best = { x: clamp(x, margin, R.w - margin), y: R.floor };
    let bd = Infinity;
    for (const r of R.solids) {
      if (r.w < margin * 2) continue;
      const px = clamp(x, r.x + margin, r.x + r.w - margin);
      const d = Math.abs(px - x);
      if (d < bd) { bd = d; best = { x: px, y: r.y }; }
    }
    return best;
  }

  /** Khu nhiều tầng: tìm chỗ đứng cùng độ cao với người chơi, dò dần về phía người chơi để không lọt vào tường. */
  private standInZone(x: number, margin: number): { x: number; y: number } {
    const p = this.player();
    const px = p ? cxOf(p) : x;
    const y0 = (p ? feetOf(p) : this.s.room.floor) - 8;
    for (let k = 0; k <= 12; k++) {
      const at = x + ((px - x) * k) / 12;
      const y = this.groundBelow(at, y0);
      if (y === null || this.s.room.solids.some((r) => overlap(r, { x: at - margin / 2, y: y - 28, w: margin, h: 27 }))) continue;
      return { x: at, y };
    }
    return { x: px, y: p ? p.safeY : this.s.room.floor };
  }

  // ── tạo ──
  blank(kind: Ent['kind'], defId: string, team: -1 | 0 | 1, cx: number, feet: number, w: number, h: number): Ent {
    return {
      id: this.s.nextId++, kind, defId, team, owner: 0, role: 'none', on: true, dead: false,
      x: cx - w / 2, y: feet - h, w, h, vx: 0, vy: 0, facing: 1, ground: false, drop: 0, layer: 0,
      state: 'idle', st: 0, move: null, hp: 0, maxHp: 0, grey: 0, inv: 0, stun: 0, blockstun: 0,
      coyote: 0, jumping: false, airDodge: false, dodgeCd: 0, guardAge: 999, parryLock: 0, poise: this.d.rules.guard.poise, poiseWait: 0,
      cds: {}, cHits: 0, cTicks: 0, cFree: 0, status: {}, life: -1, depth: 0, scale: 1, hitIds: [], safeX: cx, safeY: feet, data: {},
    };
  }
  /** Tạo vật theo objects.json. (cx, feet) = tâm đáy. Vượt maxPerTeam thì vật cũ nhất mất. */
  spawn(defId: string, team: -1 | 0 | 1, cx: number, feet: number, o: { owner?: number; vx?: number; vy?: number; facing?: 1 | -1; depth?: number; scale?: number; life?: number; hp?: number; data?: Data } = {}): Ent {
    const def = this.d.objects[defId];
    if (!def) throw new Error(`sim: unknown object ${defId}`);
    if (def.maxPerTeam > 0) {
      const old = this.objects(team, defId);
      if (old.length >= def.maxPerTeam) (old[0] as Ent).dead = true;
    }
    const e = this.blank(def.kind, defId, team, cx, feet, def.w, def.h);
    e.owner = o.owner ?? 0;
    e.layer = this.ent(e.owner)?.layer ?? 0; // phòng hai lớp: đạn, vùng ở cùng lớp với người tạo
    e.vx = o.vx ?? 0;
    e.vy = o.vy ?? 0;
    e.facing = o.facing ?? (e.vx < 0 ? -1 : 1);
    e.depth = o.depth ?? 0;
    e.scale = o.scale ?? 1;
    e.life = o.life ?? def.life;
    e.hp = e.maxHp = o.hp ?? def.hp;
    e.data = o.data ?? {};
    this.s.ents.push(e);
    return e;
  }
  spawnEnemy(defId: string, cx: number, feet: number): Ent {
    const def = this.d.enemies[defId];
    if (!def) throw new Error(`sim: unknown enemy ${defId}`);
    const e = this.blank(defId.startsWith('boss.') ? 'boss' : 'enemy', defId, 1, cx, feet, def.w, def.h);
    e.hp = e.maxHp = def.hp;
    e.facing = -1;
    e.state = 'spawn';
    e.cds['attack'] = Math.floor(def.cooldown / 2);
    this.s.ents.push(e);
    return e;
  }

  // ── hành động ──
  setState(e: Ent, state: string): void {
    if (e.state !== state) { e.state = state; e.st = 0; }
  }
  startMove(e: Ent, id: string, o: { scale?: number; echo?: boolean; depth?: number } = {}): boolean {
    const m = this.d.moves[id];
    if (!m) throw new Error(`sim: unknown move ${id}`);
    e.move = { id, t: 0, hit: [], contact: 0, scale: o.scale ?? 1, echo: o.echo ?? false, depth: o.depth ?? 0, armorUsed: 0 };
    this.setState(e, 'move');
    e.st = 0;
    if (m.signal && !this.isFriendly(e)) this.telegraphEvent(m.signal, e.defId);
    return true;
  }
  private isFriendly(e: Ent): boolean { return this.mode === 'story' && e.team === 0; }
  telegraphEvent(signal: SignalId, sourceDefId: string): void { this.events.push({ type: 'telegraph', tick: this.s.tick, signal, sourceDefId }); }

  /** Vùng nguy hiểm có báo trước: tự vẽ telegraph, tự gây đòn khi hết warn. Công cụ chính cho trùm. */
  hazard(o: HazardSpec): Hazard {
    const h: Hazard = {
      id: this.s.nextId++, shape: o.shape ?? 'rect', x: o.x, y: o.y, w: o.w ?? 0, h: o.h ?? 0, r: o.r ?? 0, x2: o.x2 ?? o.x, y2: o.y2 ?? o.y, thick: o.thick ?? 6,
      vx: o.vx ?? 0, vy: o.vy ?? 0, warn: o.warn, warnTotal: o.warn, live: o.live ?? 0, signal: o.signal, style: o.style ?? 'dashed',
      src: o.src?.id ?? 0, team: o.team ?? o.src?.team ?? 1, layer: o.src?.layer ?? 0, hit: o.hit ? makeHit(o.hit) : null, moveId: o.moveId ?? (o.src ? `${o.src.defId}.hazard` : 'hazard'),
      hitIds: [], probability: o.probability ?? null, willHit: o.willHit ?? true, certainAt: o.certainAt ?? 30, ...(o.group ? { group: o.group } : {}),
    };
    if (h.signal === 'sig.unblockable' && h.hit) h.hit.unblockable = true;
    this.s.hazards.push(h);
    this.telegraphEvent(h.signal, o.src?.defId ?? 'hazard');
    return h;
  }

  /** Đòn tức thời theo vùng trong tick này (nổ, sóng đẩy). Đẩy ra xa tâm vùng. Trả số mục tiêu. */
  hitArea(area: Rect, team: -1 | 0 | 1, hit: HitDef, o: { owner?: Ent | null; moveId: string; scale?: number; depth?: number; tags?: string[] }): number {
    let n = 0;
    for (const t of this.s.ents) {
      if (!this.hittable(t, team) || !overlap(area, t) || (o.owner && o.owner.layer !== t.layer)) continue;
      n++;
      this.pending.push({ src: null, owner: o.owner ?? null, team, target: t, hit, moveId: o.moveId, scale: o.scale ?? 1, dir: cxOf(t) < cxOf(area) ? -1 : 1, cx: cxOf(area), cy: cyOf(area), depth: o.depth ?? 0, echo: false, melee: false, tags: o.tags ?? hit.tags });
    }
    return n;
  }

  addEnergy(team: number, n: number): void {
    const t = this.s.teams[team];
    if (!t || n === 0 || (n > 0 && this.s.room.nhot?.on)) return; // trong Trang Riêng năng lượng không tăng
    t.energy = clamp(t.energy + (n > 0 ? n * t.mods.energyGain : n), 0, this.d.rules.energy.max);
  }
  setStatus(e: Ent, id: string, ticks: number): void { e.status[id] = Math.max(e.status[id] ?? 0, ticks); }
}

/** Hộp đòn trong toạ độ thế giới. */
export function boxOf(e: Ent, b: readonly [number, number, number, number], reach = 1): Rect {
  const w = b[2] * reach;
  const cx = cxOf(e);
  return { x: e.facing > 0 ? cx + b[0] : cx - b[0] - w, y: feetOf(e) - b[1] - b[3], w, h: b[3] };
}
