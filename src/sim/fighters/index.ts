/** Phần logic riêng của đấu sĩ mà dữ liệu không tả được. Số liệu vẫn nằm ở moves.json / fighters.json (params). */
import type { Ent, MoveDef, MoveRun } from '../types';
import type { Pending, World } from '../world';
import { anHooks, anSpecials } from './an';
import { quangHooks, quangSpecials } from './quang';
import { linhSpecials } from './linh';
import { sonSpecials } from './son';
import { minhHooks, minhSpecials } from './minh';
import { vyHooks, vySpecials } from './vy';
import { duongHooks, duongSpecials } from './duong';
import { lamHooks, lamSpecials } from './lam';
import { phongHooks, phongSpecials } from './phong';
import { datHooks, datSpecials } from './dat';
import { quyenHooks, quyenSpecials } from './quyen';
import { langHooks, langSpecials } from './lang';
import { huanHooks, huanSpecials } from './huan';
import { kienHooks, kienSpecials } from './kien';
import { nguHooks, nguSpecials } from './ngu';
import { thuHooks, thuSpecials } from './thu';
import { giangHooks, giangSpecials } from './giang';
import type { EntityExtra } from '../snapshot';

export type MoveSpecial = (w: World, e: Ent, r: MoveRun, m: MoveDef) => void;
export interface FighterHooks {
  /** Mỗi tick khi trên sân và không hitstop. */
  tick?(w: World, e: Ent): void;
  onHit?(w: World, e: Ent, p: Pending, damage: number): void;
  /** Vừa ăn một đòn (sau khi trừ máu, còn sống hay không). */
  onHurt?(w: World, e: Ent, p: Pending, damage: number): void;
  /** Đỡ thường thành công một đòn. */
  onBlock?(w: World, e: Ent, p: Pending): void;
  /** Đòn của mình bị đỡ thường. */
  onBlocked?(w: World, e: Ent, p: Pending): void;
  /** Vật do mình đặt vừa bị đánh vỡ (hết hạn thì không gọi). */
  onBroken?(w: World, e: Ent, o: Ent): void;
  onParry?(w: World, e: Ent): void;
  onPerfectDodge?(w: World, e: Ent): void;
  /** Đòn địch chạm vào lúc đang bất tử nhờ chiêu của chính mình (không tính né thường). */
  onEvade?(w: World, e: Ent): void;
  /** Đổi moveId của một ô: skill1/skill2 (An: đặt mốc / bật về mốc), attack/air (Vy đổi dạng). */
  resolve?(w: World, e: Ent, slot: string): string | undefined;
  /** true = bỏ qua hồi chiêu lần này (được tiêu thụ khi trả true và chiêu bắt đầu). */
  freeCast?(w: World, e: Ent, slot: string): boolean;
  /** true = ô chiêu này đang khóa (Quyên hết băng). */
  blocked?(w: World, e: Ent, slot: string): boolean;
  /** Đang thủ thế: trả moveId phản đòn nếu bắt được đòn này, undefined = không bắt được (Quyên chỉ bắt đòn đã thuộc). */
  counters?(w: World, e: Ent, p: Pending): string | undefined;
  /** Số lần đã hết cớ, cho kết không sát thương của phòng truyện (RoomSpec.rival.concede). */
  spent?(w: World, e: Ent): number;
  /** Trường riêng cho HUD/renderer (xem ext/README.md). */
  extra?(w: World, e: Ent): EntityExtra;
  speedMul?(w: World, e: Ent): number;
  jumpMul?(w: World, e: Ent): number;
  /** Thanh riêng 0..1 cho HUD (động lượng). */
  meter?(e: Ent): number;
  /** Tập nháp của Đạt cho HUD (xem ext/README.md). */
  sheets?(e: Ent): { next: number; marks: number[]; flow: number; chain: number };
  /** AI đối kháng: nút kỹ năng đang có ích (Btn), 0 = chưa. Có hook này thì ai.ts dùng nó thay cho luật chung. */
  ai?(w: World, me: Ent, foe: Ent, dist: number, dy: number): number;
  /** AI đối kháng: nút đáp lại đạn đang bay tới (Btn), 0 = không có. */
  aiShot?(w: World, me: Ent): number;
  /** AI đối kháng: nút phải bấm gấp để nối chuỗi, xét trước mọi ý khác (Btn), 0 = không. `aiRate` là xác suất bấm mỗi tick. */
  aiRush?(w: World, me: Ent, foe: Ent, dist: number, dy: number): number;
  aiRate?(w: World, me: Ent): number;
  /** AI đối kháng: đã đáng tung tuyệt kỹ chưa (mặc định rồi). */
  aiUlt?(w: World, me: Ent): boolean;
  /** AI đối kháng: nút dùng thay cú né khi đã đọc được đòn (Btn), 0 = né thường. */
  aiRead?(w: World, me: Ent): number;
}

const HOOKS: Record<string, FighterHooks> = { an: anHooks, quang: quangHooks, minh: minhHooks, vy: vyHooks, duong: duongHooks, lam: lamHooks, phong: phongHooks, dat: datHooks, quyen: quyenHooks, lang: langHooks, huan: huanHooks, kien: kienHooks, ngu: nguHooks, thu: thuHooks, giang: giangHooks };
const NONE: FighterHooks = {};
export const hooksOf = (e: Ent): FighterHooks => HOOKS[e.defId] ?? NONE;

/** Bảng `special` trong moves.json → hàm. Ext có thể thêm qua registerMoveSpecial. */
export const moveSpecials: Record<string, MoveSpecial> = { ...anSpecials, ...quangSpecials, ...linhSpecials, ...sonSpecials, ...minhSpecials, ...vySpecials, ...duongSpecials, ...lamSpecials, ...phongSpecials, ...datSpecials, ...quyenSpecials, ...langSpecials, ...huanSpecials, ...kienSpecials, ...nguSpecials, ...thuSpecials, ...giangSpecials };
export function registerMoveSpecial(id: string, fn: MoveSpecial): void { moveSpecials[id] = fn; }
