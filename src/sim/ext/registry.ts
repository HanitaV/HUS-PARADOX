/** Sổ đăng ký phần mở rộng. Xem README.md cùng thư mục. Handler phải thuần: mọi trạng thái nằm trong e.data / room.obj / room.gimmick. */
import type { BossId, EnemyId, GimmickId, Objective, RoomSpec } from '../../contract/content';
import type { Data, Ent, Hazard } from '../types';
import type { Pending, World } from '../world';

export interface ObjectiveProgress { progress: number; goal: number; labelKey?: string; params?: Record<string, number | string>; failed?: boolean }
/** Trả outcome ('win' | 'lose' | outcome riêng) để kết thúc phòng, null để chơi tiếp. */
export interface ObjectiveImpl<T extends Objective = Objective> {
  init?(w: World, spec: T, d: Data): void;
  tick(w: World, spec: T, d: Data): string | null;
  view(w: World, spec: T, d: Data): ObjectiveProgress;
}
export interface EnemyImpl {
  init?(w: World, e: Ent): void;
  /** Gọi mỗi tick khi địch còn sống, không choáng, không đang ra chiêu (trừ khi alwaysTick). */
  tick(w: World, e: Ent): void;
  alwaysTick?: boolean;
  onHit?(w: World, e: Ent, p: Pending, damage: number): void;
  onDeath?(w: World, e: Ent): void;
}
export type BossRoom = NonNullable<RoomSpec['boss']>;
export interface BossImpl extends EnemyImpl {
  /** 'win' khi trùm coi như xong (hạ, rút...). Mặc định: skirmish xong ở params.retreatAt máu, final xong khi hết máu. */
  outcome?(w: World, e: Ent, boss: BossRoom): string | null;
}
export interface GimmickImpl {
  init?(w: World, boss: Ent, d: Data): void;
  tick?(w: World, boss: Ent, d: Data): void;
  /** Chặn/đổi kết quả: nhận outcome dự kiến, trả outcome cuối hoặc null để hoãn. */
  gate?(w: World, boss: Ent, d: Data, outcome: string): string | null;
  view?(w: World, boss: Ent, d: Data): ObjectiveProgress | null;
}
/** Hook sự kiện của nâng cấp Story (chỉ số thuần khai ở upgrades.json → mods, không cần code). */
export interface UpgradeHooks {
  init?(w: World, team: number): void;
  tick?(w: World, team: number): void;
  /** true = nuốt trọn một đòn địch sắp trúng người mình (sau khi đã xét né và đỡ). */
  absorb?(w: World, team: number, p: Pending): boolean;
  /** Đổi sát thương đội mình gây ra; gọi trước khi trừ máu. */
  modDamage?(w: World, team: number, p: Pending, damage: number): number;
  onHit?(w: World, team: number, p: Pending, damage: number): void;
  onHurt?(w: World, team: number, p: Pending, damage: number): void;
  onParry?(w: World, team: number, e: Ent): void;
  onPerfectDodge?(w: World, team: number, e: Ent): void;
  onTag?(w: World, team: number, from: Ent, to: Ent): void;
}

/**
 * Trùm có Trang Riêng (ext/nhot.ts) mở cho lõi ba việc. Đòn phải là đòn cũ của chính trùm, tín hiệu cũ, không phủ quá nửa sân.
 */
export interface SoloImpl {
  /** Trạng thái sạch để bắt đầu: không đang ra đòn, hình học đã về như cũ, đúng pha. Lõi đã tự kiểm vùng nguy hiểm, choáng, chiêu. */
  ready(w: World, e: Ent): boolean;
  /** Ra một đòn trong `list` (nhot.json → attacks). Trả số tick trùm bận; null = chưa ra được, gọi lại tick sau (`waited` = đã đợi mấy tick). `rand`: dòng riêng của Trang Riêng, đừng dùng w.rand. */
  attack(w: World, e: Ent, t: Ent, list: readonly string[], rand: () => number, waited: number): number | null;
  /** Vừa trả phòng về: dọn bộ nhớ đòn, đứng hở `open` tick. */
  leave(w: World, e: Ent, open: number): void;
  /** Trận không đo bằng máu trùm (cầu hội tụ): true = tới lúc gấp trang dù máu chưa xuống mốc. */
  due?(w: World): boolean;
  /** Vùng này là cảnh của phòng (mực trên sàn, con lăn), không phải đòn đang dở: có nó vẫn bắt đầu được. Lõi bỏ nó lúc báo; `leave` lo việc dựng lại. */
  scene?(h: Hazard): boolean;
  /** Đầu lúc báo: dọn vật của đòn cũ còn nằm trong phòng. */
  begin?(w: World, e: Ent): void;
  /** Phòng mà trùm lơ lửng, chân không chạm đất (cầu). Lõi không đòi đứng đất, và gọi `hover` mỗi tick trùm bị giữ ở phòng cũ. */
  aloft?(w: World): boolean;
  hover?(w: World, e: Ent): void;
  /** Mỗi tick đang bận của một đòn nhiều nhịp (`left` = số tick còn lại). Vắng: trùm đứng yên. Bị choáng giữa chừng thì `left` nhảy cóc: đòn phải tự bỏ. */
  step?(w: World, e: Ent, t: Ent, left: number): void;
}
export const solos = new Map<string, SoloImpl>();
export function registerSolo(id: BossId, impl: SoloImpl): void { solos.set(id, impl); }

export const objectives = new Map<string, ObjectiveImpl<any>>();
export const enemies = new Map<string, EnemyImpl>();
export const bosses = new Map<string, BossImpl>();
export const gimmicks = new Map<string, GimmickImpl>();
export const upgrades = new Map<string, UpgradeHooks>();

/** Hook chung sau khi một đòn đã trừ máu (dụng cụ dùng). Không đăng ký theo trận: hàm phải tự đọc trạng thái. */
export const hitHooks: ((w: World, p: Pending, damage: number) => void)[] = [];
/** true = nuốt đòn sắp trúng đấu sĩ đang trên sân. */
export const catchHooks: ((w: World, p: Pending) => boolean)[] = [];
/**
 * Trang Riêng sắp thay sân (lúc vào và lúc ra): mọi vật do đấu sĩ dựng tan ngay sau các hook này. Ai còn giữ dấu vết của vật ấy ở chỗ khác
 * (nền trong room.platforms, ID nhớ riêng, việc hẹn giờ theo tọa độ) thì gỡ ở đây, vì vòng đời của vật sẽ không chạy nữa.
 */
export const pageHooks: ((w: World) => void)[] = [];

export function registerObjective<K extends Objective['type']>(type: K, impl: ObjectiveImpl<Extract<Objective, { type: K }>>): void { objectives.set(type, impl); }
export function registerEnemy(id: EnemyId, impl: EnemyImpl): void { enemies.set(id, impl); }
export function registerBoss(id: BossId, impl: BossImpl): void { bosses.set(id, impl); }
export function registerGimmick(id: GimmickId, impl: GimmickImpl): void { gimmicks.set(id, impl); }
export function registerUpgrade(id: string, hooks: UpgradeHooks): void { upgrades.set(id, hooks); }

export function eachUpgrade(w: World, team: number, fn: (h: UpgradeHooks) => void): void {
  const t = w.s.teams[team];
  if (!t) return;
  for (const id of t.upgrades) {
    const h = upgrades.get(id);
    if (h) fn(h);
  }
}
