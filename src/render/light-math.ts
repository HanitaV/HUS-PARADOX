/** Số liệu và phép tính của lớp ánh sáng: thuần số, không đụng DOM, để kiểm được bằng Vitest. */
export type RGB = readonly [number, number, number];
export interface SceneLight {
  /** Sắc chung, nhân lên nền, gạch và đồ cảnh. Rất nhạt: xem MAX_SHIFT. */
  tint: string;
  /** Độ lùi của lớp nền xa 0..1: pha ngần này màu `air`. Gạch, đồ, người không bị. */
  recede: number;
  air: string;
}
export interface LightFile {
  v: 1;
  /** Theme chưa có mục riêng dùng bộ này. */
  default: SceneLight;
  themes: Record<string, Partial<SceneLight>>;
  /** Trạng thái đè lên theme; khóa `<theme>.<mood>`. */
  moods: Record<string, Partial<SceneLight>>;
  /** Tiền tố ID phòng → mood. */
  rooms: Record<string, string>;
}

/** Trần thay đổi độ sáng trung bình của nền. Có phép thử giữ. */
export const MAX_SHIFT = 0.06;

export function rgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const luma = (hex: string): number => { const [r, g, b] = rgb(hex); return (r * 0.299 + g * 0.587 + b * 0.114) / 255; };
/** Độ sáng của lớp far (trung bình `mean`) sau khi lùi và nhuộm sắc chung. */
export const lit = (l: SceneLight, mean: number): number => (mean * (1 - l.recede) + luma(l.air) * l.recede) * luma(l.tint);

/** Cấu hình của một phòng: mặc định, theme, rồi trạng thái theo phòng nếu có. */
export function lightOf(file: LightFile, theme: string, roomId: string): { id: string; light: SceneLight } {
  const base = { ...file.default, ...file.themes[theme] };
  const room = Object.keys(file.rooms).filter((k) => roomId.startsWith(k)).sort((a, b) => b.length - a.length)[0];
  const id = room === undefined ? theme : `${theme}.${file.rooms[room]}`;
  return { id, light: { ...base, ...file.moods[id] } };
}
