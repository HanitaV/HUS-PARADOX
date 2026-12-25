/**
 * Hoạt cảnh khoảnh khắc (gặp trùm, mở hộp đồ, chốt ngã rẽ…): dữ liệu, hàng đợi, đồng hồ và cách nhận ra khoảnh khắc.
 * Thuần hiển thị, cùng cách với cutin.ts: trong lúc chiếu vòng lặp trận KHÔNG gọi sim.step. Mọi khoảnh khắc trong trận suy từ
 * hai snapshot liên tiếp và sự kiện sim đã phát, chỉ đọc. Bảng và lý do: docs/design/hoat_canh_khoanh_khac.md.
 */
import type { ContentDb, RoomSpec } from '../contract/content';
import type { EntityView, SimEvent, SimResult, SimSnapshot } from '../contract/sim';
import type { StoryState } from '../contract/story';
import type { ClueNode } from '../contract/zone';
import type { Params } from '../i18n';
import type { Catalog } from './catalog';
import type { UltCut } from './cutin';

export const LOOKS = ['boss', 'down', 'loot', 'band', 'area', 'lock', 'slip', 'rewind', 'versus'] as const;
export type Look = (typeof LOOKS)[number];
export type MomentId = 'boss' | 'rival' | 'boss_down' | 'phase' | 'mini' | 'elite' | 'loot' | 'area' | 'secret' | 'gate' | 'door' | 'shortcut' | 'rest'
  | 'tag' | 'parry' | 'riposte' | 'lock' | 'clue' | 'egg' | 'rewind' | 'versus';
/** Điều kiện kích hoạt ghi trong dữ liệu. Mỗi giá trị ứng với đúng một chỗ phát trong mã; test đối chiếu hai bảng. */
export const WHEN: Readonly<Record<MomentId, string>> = {
  boss: 'boss_enter', rival: 'rival_enter', boss_down: 'boss_win', phase: 'boss_phase', mini: 'mini_seen', elite: 'elite_seen', loot: 'item_taken', area: 'zone_enter',
  secret: 'secret_cell', gate: 'gate_cranked', door: 'guards_cleared', shortcut: 'shortcut_opened', rest: 'seat_used', tag: 'first_tag', parry: 'first_parry',
  riposte: 'first_riposte', lock: 'choice_locked', clue: 'clue_level', egg: 'egg_found', rewind: 'collapse', versus: 'duel_start',
};
export interface MomentDef {
  id: MomentId; when: string; look: Look;
  full: number; short: number; again: 'short' | 'none'; grace: number;
  sound?: string;
  kickerKey?: string; kickerKeys?: Record<string, string>; titleKey?: string; subKey?: string; subKeys?: Record<string, string>;
}
export type Subject = 'gt' | 'ds' | 'xs' | 'tcc';

/** Một khoảnh khắc vừa xảy ra. Chữ là locale key. */
export interface MomentCue {
  id: MomentId;
  /** Để biết đã xem chưa: cùng key = cùng một thứ. */
  key: string;
  titleKey?: string;
  params?: Params;
  /** Biến thể chữ trong kickerKeys, subKeys. */
  variant?: string;
  subject?: Subject;
  subKey?: string;
  noteKey?: string;
  /** Hình: thực thể trên sân, hoặc khóa tài sản. */
  entity?: EntityView;
  icon?: string;
  /** Món đồ bay về ô nào. */
  slot?: 'tool0' | 'tool1' | 'chips';
  /** Đổi người, mở trận Đối kháng: ID đấu sĩ. */
  who?: string[];
  /** Chốt ngã rẽ: đường nào trong mấy đường. */
  path?: { n: number; of: number };
}
export interface MomentJob extends MomentCue { def: MomentDef; kind: 'full' | 'short'; total: number; kickerKey?: string }

/** Nhớ những gì đã chiếu. Cốt truyện ghi vào hồ sơ của ô lưu; Đối kháng chỉ nhớ trong phiên. */
export interface MomentLog { has(key: string): boolean; add(key: string): void }
export const listLog = (list: string[]): MomentLog => ({ has: (k) => list.includes(k), add: (k) => { if (!list.includes(k)) list.push(k); } });

export const momentDefs = (db: ContentDb): MomentDef[] => (db.files['content/art/moments.json'] as { moments?: MomentDef[] } | undefined)?.moments ?? [];

/** Không xếp hàng quá ngần này cảnh: nhiều thứ xảy ra cùng tick thì lấy cái đầu, bỏ phần còn lại. */
const MAX_QUEUE = 2;

export class MomentDirector {
  private readonly defs: ReadonlyMap<string, MomentDef>;
  private queue: MomentJob[] = [];
  t = 0;
  constructor(defs: readonly MomentDef[], private readonly mode: () => UltCut, private readonly log: MomentLog, private readonly cap = MAX_QUEUE) {
    this.defs = new Map(defs.map((d) => [d.id, d]));
  }
  get job(): MomentJob | null { return this.queue[0] ?? null; }

  /** Trả true nếu sẽ chiếu. Tắt hoạt cảnh thì vẫn ghi là đã gặp, để bật lại giữa chừng không chiếu bù. */
  push(cue: MomentCue): boolean {
    const def = this.defs.get(cue.id);
    if (!def) return false;
    const seen = this.log.has(cue.key);
    this.log.add(cue.key);
    const mode = this.mode();
    if (mode === 'off' || (seen && def.again === 'none') || this.queue.length >= this.cap) return false;
    const kind = mode === 'full' && !seen ? 'full' : 'short';
    const kickerKey = def.kickerKey ?? def.kickerKeys?.[cue.variant ?? ''];
    const subKey = cue.subKey ?? def.subKey ?? def.subKeys?.[cue.subject ?? ''];
    const titleKey = cue.titleKey ?? def.titleKey;
    this.queue.push({ ...cue, def, kind, total: def[kind], ...(kickerKey ? { kickerKey } : {}), ...(subKey ? { subKey } : {}), ...(titleKey ? { titleKey } : {}) });
    return true;
  }
  private next(): boolean { this.queue.shift(); this.t = 0; return this.queue.length === 0; }
  /** Một tick của cảnh. Trả true khi vừa hết cảnh cuối trong hàng. */
  step(): boolean { return this.queue[0] ? ++this.t >= this.queue[0].total && this.next() : false; }
  /** Người chơi bấm phím. Trả true khi cảnh đang chiếu bị bỏ. */
  skip(): boolean {
    if (!this.queue[0] || this.t < this.queue[0].def.grace) return false;
    this.next();
    return true;
  }
}

/** Dưới ngần này tick, sự kiện đổi pha là trùm cuối vào thế đầu tiên của phòng, không phải lên pha. */
const PHASE_FROM = 30;
export const subjectOf = (bossId: string): Subject => { const s = bossId.replace(/^boss\./, ''); return s === 'gt' || s === 'ds' || s === 'xs' ? s : 'tcc'; };
const onCamera = (e: EntityView, s: SimSnapshot): boolean => e.x + e.w / 2 > s.camera.x + 16 && e.x + e.w / 2 < s.camera.x + 464 && e.y + e.h > s.camera.y + 24 && e.y < s.camera.y + 246;
const isItem = (id: string, names: Pick<Catalog, 'tool' | 'upgrade'>): { titleKey: string; noteKey: string } | null => { const x = names.tool(id) ?? names.upgrade(id); return x && { titleKey: x.nameKey, noteKey: x.descKey }; };

/** Món đồ vừa nhận, dùng chung cho đồ nhặt trong khu và phần thưởng chọn sau trận. */
export function lootCue(id: string, names: Pick<Catalog, 'tool' | 'upgrade'>, s?: Pick<SimSnapshot, 'tools'>): MomentCue | null {
  const text = isItem(id, names);
  if (!text) return null;
  const tool = !!names.tool(id);
  const i = s?.tools?.slots.findIndex((x) => x.id === id) ?? -1;
  return { id: 'loot', key: `loot:${id}`, ...text, variant: tool ? 'tool' : 'upgrade', icon: tool ? `icon/${id}` : `upgrade/${id}`, slot: tool ? (i === 1 ? 'tool1' : 'tool0') : 'chips' };
}

/** Nhận ra khoảnh khắc trong trận. Không giữ gì của sim, không sửa gì của sim. */
export class MomentWatch {
  private readonly met = new Set<number>();
  constructor(private readonly names: Pick<Catalog, 'tool' | 'upgrade' | 'nameKey' | 'enemyNameKey'>, private readonly room: RoomSpec | null, private readonly mode: 'story' | 'duel') {}

  /** Lúc vào phòng. `titleKey`: tên phòng đáng ra hiện; null khi đang quay lại giữa chừng. */
  start(s: SimSnapshot, titleKey: string | null): MomentCue | null {
    const { room, mode } = this;
    if (mode === 'duel') return { id: 'versus', key: `versus:${s.teams.map((t) => t.members.map((m) => m.defId).join('+')).join('/')}`, ...(titleKey ? { titleKey } : {}), who: s.teams.flatMap((t) => t.members.map((m) => m.defId)) };
    if (!room) return null;
    const entity = s.entities.find((e) => (room.boss ? e.kind === 'boss' : room.rival ? e.kind === 'fighter' && e.team === 1 : false));
    const from = { ...(entity ? { entity } : {}), ...(titleKey ? { noteKey: titleKey } : {}) };
    if (room.boss) return { id: 'boss', key: `boss:${room.id}`, titleKey: this.names.nameKey(room.boss.bossId), variant: room.boss.tier, subject: subjectOf(room.boss.bossId), ...from };
    if (room.rival) return { id: 'rival', key: `rival:${room.id}`, titleKey: this.names.nameKey(room.rival.fighterId), who: [room.rival.fighterId], ...from };
    return room.zone && titleKey ? { id: 'area', key: `area:${room.zone}`, titleKey } : null;
  }

  step(prev: SimSnapshot, curr: SimSnapshot, events: readonly SimEvent[]): MomentCue[] {
    // Đối kháng chỉ có cảnh mở trận. Trang Riêng có cảnh chuyển cõi của nó: không chồng thêm gì lên trên.
    if (this.mode === 'duel' || curr.nhot) return [];
    const out: MomentCue[] = [];
    const mine = (id: number): boolean => curr.entities.some((e) => e.id === id && e.kind === 'fighter' && e.team === 0);
    for (const e of events) {
      if (e.type === 'phase' && e.tick >= PHASE_FROM) {
        const entity = curr.entities.find((x) => x.kind === 'boss');
        out.push({ id: 'phase', key: `phase:${this.room?.id}:${e.phase}`, titleKey: this.names.nameKey(e.bossId), subject: subjectOf(e.bossId), ...(entity ? { entity } : {}) });
      } else if (e.type === 'pickup') {
        const loot = e.itemId === 'currency' ? null : lootCue(e.itemId, this.names, curr);
        if (loot) out.push(loot);
      } else if (e.type === 'interact') {
        const zone = this.room?.zone ?? '';
        if (e.interactId.startsWith('zone.crank.')) out.push({ id: 'gate', key: `gate:${zone}` });
        else if (e.interactId.startsWith('zone.rest.')) out.push({ id: 'rest', key: `rest:${zone}` });
      } else if (e.type === 'tag' && e.team === 0 && e.variant !== 'forced') out.push({ id: 'tag', key: 'tag', who: [e.from, e.to] });
      else if (e.type === 'parry' && mine(e.byId)) out.push({ id: 'parry', key: 'parry' });
      else if (e.type === 'counter' && e.team === 0 && e.phase === 'hit' && e.n > 0) out.push({ id: 'riposte', key: 'riposte' });
    }
    this.zone(prev, curr, out);
    for (const e of curr.entities) {
      if (e.kind !== 'enemy' || this.met.has(e.id) || (e.hp ?? 0) <= 0 || !(e.elite || e.defId.startsWith('mini.')) || !onCamera(e, curr)) continue;
      this.met.add(e.id);
      const titleKey = this.names.enemyNameKey(e.defId);
      if (titleKey) out.push(e.defId.startsWith('mini.') ? { id: 'mini', key: `mini:${e.defId}`, titleKey, entity: e } : { id: 'elite', key: 'elite', titleKey, entity: e });
    }
    return out;
  }

  private zone(prev: SimSnapshot, curr: SimSnapshot, out: MomentCue[]): void {
    const [a, b] = [prev.zone, curr.zone];
    if (!a || !b) return;
    const zone = this.room?.zone ?? '';
    if (a.at !== b.at) {
      const cell = b.cells.find((c) => c.i === b.at);
      if (cell?.role === 'secret' && cell.labelKey) out.push({ id: 'secret', key: `secret:${zone}:${cell.nodeId}`, titleKey: cell.labelKey });
    }
    for (const c of b.cells) if (c.role === 'shortcut' && c.done && c.labelKey && a.cells.find((x) => x.i === c.i)?.done !== true) out.push({ id: 'shortcut', key: `shortcut:${zone}:${c.nodeId}`, titleKey: c.labelKey });
    for (const i of curr.interacts) if (!i.locked && i.id.startsWith('zone.door.') && prev.interacts.some((x) => x.id === i.id && x.locked)) out.push({ id: 'door', key: `door:${zone}` });
  }

  /** Trận vừa ngã ngũ (sim đã dừng hẳn). */
  end(s: SimSnapshot, r: SimResult): MomentCue | null {
    const boss = this.room?.boss;
    if (!boss || r.outcome !== 'win') return null;
    const entity = s.entities.find((e) => e.kind === 'boss');
    return { id: 'boss_down', key: `down:${this.room?.id}`, titleKey: this.names.nameKey(boss.bossId), subject: subjectOf(boss.bossId), variant: (entity?.hp ?? 0) > 0 ? 'left' : 'down', ...(entity ? { entity } : {}) };
  }
}

type Told = Pick<StoryState, 'd1' | 'd2' | 'evidence' | 'flags' | 'journal'>;
export const told = (s: Readonly<StoryState>): Told => structuredClone({ d1: s.d1, d2: s.d2, evidence: s.evidence, flags: s.flags, journal: s.journal });

const D1_TITLE: Readonly<Record<string, string>> = { A: 'zone.a.luu_tru.title', B: 'zone.b.duong_truyen.title', C: 'zone.c.lop_hoc.title' };
/** Khoảnh khắc giữa hai bước truyện: chốt D1/D2 (chặn màn), manh mối và chuyện bên lề (mẩu giấy ở góc, không chặn). */
export function storyCues(a: Told, b: Told, clues: readonly ClueNode[], hasKey: (k: string) => boolean): MomentCue[] {
  const out: MomentCue[] = [];
  if (!a.d1 && b.d1) out.push({ id: 'lock', key: 'lock:d1', variant: 'd1', titleKey: D1_TITLE[b.d1] as string, path: { n: 'ABC'.indexOf(b.d1), of: 3 } });
  if (!a.d2 && b.d2) out.push({ id: 'lock', key: 'lock:d2', variant: 'd2', titleKey: `ui.moment.d2.${b.d2}`, path: { n: b.d2.endsWith('1') ? 0 : 1, of: 2 } });
  const level = (s: Told, c: ClueNode): number => { const e = c.evidence ? s.evidence[c.evidence] : undefined; return e === 'confirmed' || (c.flag && s.flags[c.flag]) ? 2 : e === 'inferred' ? 1 : 0; };
  for (const c of clues) {
    const now = level(b, c);
    if (now > level(a, c)) out.push({ id: 'clue', key: `clue:${c.id}:${now}`, titleKey: c.titleKey, variant: now === 2 ? 'confirmed' : 'inferred' });
  }
  for (const j of b.journal) if (/\.(egg_|ve_42$)/.test(j) && !a.journal.includes(j) && hasKey(`journal.${j}`)) out.push({ id: 'egg', key: `egg:${j}`, titleKey: `journal.${j}` });
  return out;
}
