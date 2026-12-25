import type { ContentDb, RoomFile, RoomSpec } from '../contract/content';
import type { InteractionFile, InteractionSpec, StoryFile } from '../contract/story';
import { filesUnder } from '../content/load';
import type { ToolSpec } from '../contract/zone';
import { toolList } from './loop';

export interface FighterInfo { id: string; nameKey: string; titleKey: string; roleKey: string; colorKey: string; /** id trong bảng units của voices.json. */ unit?: string; playable: boolean; /** ô chiêu -> moveId, cũng là locale key tên chiêu. */ moves: Record<string, string> }
export interface UpgradeInfo { id: string; nameKey: string; descKey: string; costKey: string | null; cursed: boolean; pools: string[] }
export interface UnitInfo { id: string; shortKey: string; nameKey: string }

/** Tra cứu nội dung theo ID; chỉ trả ID và locale key. */
export class Catalog {
  readonly fighters: FighterInfo[];
  readonly arenas: RoomSpec[];
  /** Giá năng lượng để HUD nói đủ hay thiếu. */
  readonly rules: { ultimate: number; comboCost: number; emergencyCost: number };
  readonly simCues: ReadonlySet<string>;
  private readonly names = new Map<string, string>();
  private readonly units = new Map<string, UnitInfo>();
  /** speakerId -> id đơn vị, cho người không phải đấu sĩ. */
  private readonly unitIds = new Map<string, string>();
  private readonly rooms = new Map<string, RoomSpec>();
  private readonly upgrades = new Map<string, UpgradeInfo>();
  private readonly interactions = new Map<string, InteractionSpec>();
  private readonly tools = new Map<string, ToolSpec>();
  private readonly enemies = new Map<string, string>();

  constructor(readonly db: ContentDb) {
    const voices = db.files['content/characters/voices.json'] as { units?: UnitInfo[]; speakers: { id: string; nameKey: string; unitId?: string }[] } | undefined;
    for (const u of voices?.units ?? []) this.units.set(u.id, u);
    for (const s of voices?.speakers ?? []) {
      this.names.set(s.id, s.nameKey);
      if (s.unitId) this.unitIds.set(s.id, s.unitId);
    }
    this.fighters = (db.files['content/combat/fighters.json'] as { fighters: FighterInfo[] } | undefined)?.fighters ?? [];
    for (const u of (db.files['content/combat/upgrades.json'] as { upgrades: UpgradeInfo[] } | undefined)?.upgrades ?? []) this.upgrades.set(u.id, u);
    for (const x of toolList(db)) this.tools.set(x.id, x);
    this.simCues = new Set((db.files['content/combat/cues.json'] as { cues: string[] } | undefined)?.cues ?? []);
    for (const [, f] of filesUnder(db, 'content/rooms/')) for (const r of (f as RoomFile).rooms) this.rooms.set(r.id, r);
    for (const [, f] of filesUnder(db, 'content/combat/')) for (const [id, e] of Object.entries((f as { enemies?: Record<string, { nameKey?: string }> }).enemies ?? {})) if (e.nameKey) this.enemies.set(id, e.nameKey);
    const rules = db.files['content/combat/rules.json'] as { energy: { ultimate: number }; tag: { comboCost: number; emergencyCost: number } };
    this.rules = { ultimate: rules.energy.ultimate, comboCost: rules.tag.comboCost, emergencyCost: rules.tag.emergencyCost };
    this.arenas = (db.files['content/rooms/duel.json'] as RoomFile | undefined)?.rooms ?? [];
    for (const [, f] of filesUnder(db, 'content/story/interactions.')) {
      for (const i of (f as InteractionFile).interactions) this.interactions.set(i.id, i);
    }
  }
  /** Mở lại bản lưu giữa cảnh: nền và người đang đứng lấy từ các nút ngay trước đó trong cùng tệp. */
  stageBefore(nodeId: string): { bg?: string; cast?: string[] } {
    const nodes = (this.db.files[`content/story/${nodeId.split('.')[0]}.json`] as StoryFile | undefined)?.nodes ?? [];
    const out: { bg?: string; cast?: string[] } = {};
    for (let i = nodes.findIndex((n) => n.id === nodeId); i >= 0 && !(out.bg && out.cast); i--) {
      const n = nodes[i];
      const stage = n && 'stage' in n ? n.stage : undefined;
      out.bg ??= stage?.bg;
      out.cast ??= stage?.cast;
    }
    return out;
  }
  get playable(): FighterInfo[] {
    return this.fighters.filter((f) => f.playable);
  }
  nameKey(id: string): string {
    return this.names.get(id) ?? this.names.get(id.replace('.', '_')) ?? this.fighters.find((f) => f.id === id)?.nameKey ?? 'name.unknown';
  }
  enemyNameKey(id: string): string | null { return this.enemies.get(id) ?? null; }
  /** Đơn vị người này đại diện, kèm màu đơn vị trên áo người ấy (`unitColors`, khớp rig); null nếu không thuộc đơn vị nào. */
  unit(id: string): (UnitInfo & { color: string | null }) | null {
    const f = this.fighter(id);
    const u = this.units.get(f?.unit ?? this.unitIds.get(id) ?? '');
    const art = this.db.files['content/art/palette.json'] as { colors?: Record<string, readonly string[]>; unitColors?: Record<string, string> } | undefined;
    return u ? { ...u, color: art?.unitColors?.[id] ?? art?.colors?.[f?.colorKey ?? `c.${id}`]?.[0] ?? null } : null;
  }
  /** Lựa chọn này là chọn người đi cùng: trả id người ấy. */
  joins(nodeId: string, optionId: string): string | null {
    const nodes = (this.db.files[`content/story/${nodeId.split('.')[0]}.json`] as StoryFile | undefined)?.nodes ?? [];
    const n = nodes.find((x) => x.id === nodeId);
    const o = n?.type === 'choice' ? n.options.find((x) => x.id === optionId) : undefined;
    for (const e of o?.effects ?? []) if ('companion' in e) return e.companion;
    return null;
  }
  fighter(id: string): FighterInfo | null { return this.fighters.find((f) => f.id === id) ?? null; }
  room(id: string): RoomSpec | null { return this.rooms.get(id) ?? null; }
  upgrade(id: string): UpgradeInfo | null { return this.upgrades.get(id) ?? null; }
  tool(id: string): ToolSpec | null { return this.tools.get(id) ?? null; }
  interaction(id: string): InteractionSpec | null { return this.interactions.get(id) ?? null; }
}
