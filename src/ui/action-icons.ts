import { svg } from './dom';

/**
 * Hình tạm cho thanh hành động: lưới 24×24, một màu (currentColor), mỗi việc một HÌNH DẠNG.
 * `f` = mảng tô, `s` = nét. Thay mỹ thuật: đổi bảng này, hoặc dựng ảnh theo `data-icon` của ô.
 */
type Shape = { f?: string; s?: string };
const STAR = (x: number, y: number, r: number): string => `M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z`;

const ICONS = {
  // Lưỡi chém và vệt cong
  attack: { f: 'M21 2L20 7L11 16L8 13L17 4Z', s: 'M6 11L13 18M8.5 15.5L3 21' },
  // Một sao / hai sao: đếm được, không cần đọc số
  skill1: { f: STAR(12, 12, 11) },
  skill2: { f: STAR(8, 15.5, 8) + STAR(17, 6.5, 6.5) },
  ultimate: { f: 'M12 7a5 5 0 1 0 .01 0Z', s: 'M12 1V4M12 20V23M1 12H4M20 12H23M4.2 4.2L6.4 6.4M17.6 17.6L19.8 19.8M4.2 19.8L6.4 17.6M17.6 6.4L19.8 4.2' },
  // Lao đi: hai mũi nhọn và vệt gió
  dodge: { f: 'M10 4L14 4L20 12L14 20L10 20L16 12Z', s: 'M2 7H8M1 12H11M2 17H8' },
  guard: { f: 'M12 1.5L21 5V12C21 17.5 17 21 12 23C7 21 3 17.5 3 12V5Z' },
  // Bật khỏi mặt đất
  jump: { f: 'M12 1L20 10H15V17H9V10H4Z', s: 'M3 22H21' },
  // Hai mũi tên ngược chiều
  tag: { f: 'M15 1L22 7L15 13V9H3V5H15ZM9 11L2 17L9 23V19H21V15H9Z' },
  // Một người và dấu cộng
  assist: { f: 'M9 2a4.5 4.5 0 1 0 .01 0ZM1 22C1 15.5 4.5 13 9 13S17 15.5 17 22Z', s: 'M19 3V11M15 7H23' },
  // Cốc trà bốc hơi
  flask: { f: 'M3 10H17V17C17 20 15 22 12 22H8C5 22 3 20 3 17Z', s: 'M17 12H21V17H17M7 2V7M12 2V7' },
  lock: { f: 'M4 10H20V22H4Z', s: 'M7.5 10V6.5A4.5 4.5 0 0 1 16.5 6.5V10' },
  draft: { f: 'M4 2H14L20 8V22H4Z' },
  // Ô dụng cụ chưa có gì: một vạch ngang. Không dùng khung bốn góc hay viền đứt, hai dấu ấy là tín hiệu trong trận.
  empty: { f: 'M5 10H19V14H5Z' },
  'tool.thuoc_dai': { s: 'M2 8H22V16H2ZM6 8V12M10 8V11M14 8V12M18 8V11' },
  'tool.gie_lau': { f: 'M2 12H22V20H2Z', s: 'M5 9H19V5H5Z' },
  'tool.chuong_tay': { f: 'M12 8C17 8 17 13 20 19H4C7 13 7 8 12 8Z', s: 'M12 8V2M10 22H14' },
  'tool.phich_nuoc': { f: 'M7 7H17V22H7Z', s: 'M9 7V3H15V7M17 11H21V18H17' },
  'tool.hop_phan': { f: 'M3 12H21V21H3Z', s: 'M7 12V4M12 12V2M17 12V5' },
  'tool.ghim_bam': { s: 'M5 20V5H19V20' },
  'tool.com_pa': { f: 'M12 1a3 3 0 1 0 .01 0Z', s: 'M11 6L5 22M13 6L19 22M8 15H16' },
  'tool.thuoc_cuon': { f: 'M9 4a7 7 0 1 0 .01 0Z', s: 'M9 18H22V14' },
  'tool.e_ke': { s: 'M4 3V21H22ZM8 13V17H12Z' },
  'tool.giay_can': { s: 'M4 2H14L20 8V22H4ZM14 2V8H20M8 13H16M8 17H13' },
  'tool.kep_buom': { f: 'M4 12H20L22 21H2Z', s: 'M8 12L5 3H10L12 11L14 3H19L16 12' },
  'tool.ghe_nhua': { f: 'M5 10H19V13H5Z', s: 'M6 10V2M7 13L4 22M17 13L20 22' },
  'tool.den_pin': { f: 'M2 9H11V15H2ZM11 6H15V18H11Z', s: 'M18 12H23M18 7L22 4M18 17L22 20' },
  'tool.tui_bi': { f: 'M7 11a5 5 0 1 0 .01 0ZM17 12a4 4 0 1 0 .01 0ZM13 2a4 4 0 1 0 .01 0Z' },
  'tool.but_bam': { f: 'M16 2L22 8L10 20L4 14Z', s: 'M5 17L2 22L7 19' },
  'tool.bang_trong': { s: 'M2 5H22V19H2ZM8 9.5a2.5 2.5 0 1 0 .01 0ZM16 9.5a2.5 2.5 0 1 0 .01 0Z' },
} satisfies Record<string, Shape>;
export type IconName = keyof typeof ICONS;

/** Dụng cụ mới chưa có hình riêng thì dùng khung trống thay vì để ô trắng. */
export function actionIcon(name: string): SVGSVGElement {
  const shape: Shape = (ICONS as Record<string, Shape>)[name] ?? ICONS.empty;
  return svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    ...(shape.f ? [svg('path', { class: 'fill', d: shape.f })] : []),
    ...(shape.s ? [svg('path', { class: 'line', d: shape.s })] : []));
}
