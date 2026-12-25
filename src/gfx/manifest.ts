/**
 * HỢP ĐỒNG TÀI SẢN HÌNH ẢNH. Mô tả cho người: docs/handoff/hinh_anh/06_quy_uoc_tep.md (phải khớp tệp này).
 *
 * Một khóa = một hình (kèm hoạt ảnh). Đoạn thứ hai của khóa luôn là đúng ID trong game. Ba nguồn, ưu tiên từ trên xuống:
 *   1. rigs/<khóa gốc>.rig.json (mọi state của một nhân vật/vật) và shapes/<khóa>.shape.json: xem rig.ts
 *   2. <khóa>.png: dải khung nằm ngang, rộng = w × frames; thông số từ bảng kê, `<khóa>.meta.json` ghi đè;
 *      `npm run gfx:manifest` sinh manifest.json, không sửa tay
 *   3. không có tệp: renderer vẽ bằng mã như cũ
 */
export const GFX_ROOT = 'assets/gfx';
export const SAMPLE_DIR = '_sample';
export const RIG_DIR = 'rigs';
export const SHAPE_DIR = 'shapes';
/** Không bao giờ vẽ Hà, dưới bất kỳ hình thức nào (AGENTS.md, luật hình 11). Nhận ID (`ha`, `npc.ha`) lẫn khóa hình (`cast/ha/idle`, `icon/face.ha`). */
export const neverDrawn = (idOrKey: string): boolean => /(?:^|[/.])ha(?:[/.]|$)/.test(idOrKey);
/** Chữ thường ASCII, số, gạch dưới, dấu chấm; các đoạn ngăn bằng '/'. */
export const KEY_RE = /^[a-z][a-z0-9_]*(?:\/[a-z0-9_]+(?:\.[a-z0-9_]+)*)+$/;

/**
 * strip: dải khung hoạt ảnh, vẽ theo điểm neo.
 * nine: gạch 3×3 ô `slice` px, ô giữa và cạnh lặp lại (khối đặc).
 * three: gạch 3×1 ô `slice` px trái, giữa, phải (nền một chiều), mép trên nằm đúng mặt đứng.
 * layer: lớp nền lặp ngang, cuộn theo `parallax` × camera.
 */
export type GfxRender = 'strip' | 'nine' | 'three' | 'layer';

export interface GfxSpec {
  render: GfxRender;
  /** Kích thước MỘT khung, px ở độ phân giải 480×270. */
  w: number;
  h: number;
  fps: number;
  loop: boolean;
  /** Điểm trong khung đặt trùng chân vật (giữa x, đáy AABB). Biểu tượng thì là tâm. */
  anchor: [number, number];
  /** true: game lật ngang khi vật quay trái (hình gốc nhìn sang PHẢI). false: hai hướng dùng chung hình. */
  flip: boolean;
  slice?: number;
  /** 0 = đứng yên theo màn hình, 1 = trôi cùng sàn. */
  parallax?: number;
  /** Hộp va chạm [w, h] mà hình này vẽ cho. Địch nhỏ hơn 80% chiều cao này dùng khóa `<id>.small`. */
  hitbox?: [number, number];
}
export interface GfxEntry extends GfxSpec {
  /** Tương đối với assets/gfx. */
  file: string;
  /** Số khung hoạt ảnh. Với gạch (nine/three): số biến thể, chọn theo hash vị trí. */
  frames: number;
  /** Trọng số từng biến thể gạch; thiếu = đều nhau. */
  weights?: number[];
}
export interface GfxManifest {
  version: 1;
  entries: Record<string, GfxEntry>;
  /** Tệp mẫu kỹ thuật trong _sample/, chỉ dùng khi ?gfx=sample. */
  samples: Record<string, GfxEntry>;
}
/** Nội dung `<tên>.meta.json`: chỉ ghi trường muốn khác bảng kê. Số khung luôn suy từ bề rộng ảnh. */
export type GfxMeta = Partial<GfxSpec>;

/** Họ khóa. wired: renderer đã hỏi khóa này; false = có hình cũng chưa hiện trong game (chờ chèn dòng móc). */
export const FAMILIES: Readonly<Record<string, { wired: boolean }>> = {
  actor: { wired: true }, enemy: { wired: true }, boss: { wired: true }, prop: { wired: true },
  door: { wired: true }, pickup: { wired: true }, tile: { wired: true }, bg: { wired: true },
  /** Hiện trong game khi là món rơi dưới đất; biểu tượng ở HUD/màn chọn thì chưa. */
  tool: { wired: true }, upgrade: { wired: true },
  /** Dòng cần chèn cho từng họ: docs/handoff/hinh_anh/06_quy_uoc_tep.md §10. */
  signal: { wired: true }, scenery: { wired: true }, cast: { wired: true }, icon: { wired: true }, ui: { wired: false },
};

export const fileOfKey = (key: string): string => `${key}.png`;
/** 'rigs/actor/an.rig.json' → 'actor/an'; null nếu không phải rig/shape. */
export const keyOfArt = (file: string): string | null => /^(?:rigs\/(.+)\.rig|shapes\/(.+)\.shape)\.json$/.exec(file)?.slice(1).find((k) => k && KEY_RE.test(k)) ?? null;
/** Đường dẫn PNG tương đối với assets/gfx → khóa; null nếu tên sai quy ước. */
export function keyOfFile(file: string): { key: string; sample: boolean } | null {
  if (!file.endsWith('.png')) return null;
  const sample = file.startsWith(`${SAMPLE_DIR}/`);
  const key = file.slice(sample ? SAMPLE_DIR.length + 1 : 0, -4);
  return KEY_RE.test(key) ? { key, sample } : null;
}
