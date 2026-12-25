/**
 * Biểu trưng đơn vị TỰ VẼ cho cắt cảnh tuyệt kỹ: gợi ngành học bằng hình đơn giản, không phải và không phỏng theo logo thật của trường, khoa nào.
 * Ngoại lệ duy nhất: CLB HAMIC, đơn vị bảo trợ dự án, dùng logo CLB cung cấp.
 * Không chữ, không số trong hình. Khung 32×32; u = màu đơn vị, k = nét mực, p = giấy.
 */
import { h, svg } from './dom';

const LOGO = Object.values(import.meta.glob<string>('/assets/logo/0. LogoHAMIC(1).png', { eager: true, import: 'default', query: '?url&no-inline' }))[0];

/** [lớp, đường vẽ]. uk: tô màu đơn vị, viền mực. k: chỉ nét mực. u: chỉ nét màu đơn vị. f: tô mực. */
type Mark = readonly ['uk' | 'k' | 'u' | 'f' | 'pk', string];
const circle = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

const EMBLEMS: Readonly<Record<string, readonly Mark[]>> = {
  // Quỹ đạo nghiêng và tia điện
  vat_ly: [['k', 'M4 20C7 27 26 21 28 12C29 5 8 9 4 20z'], ['uk', 'M18 4L9 18h6l-2 10l10-15h-6z'], ['f', circle(27, 12, 1.8)]],
  // Bình nón còn sủi
  hoa_hoc: [['pk', 'M13 5h6v8l7 13H6l7-13z'], ['uk', 'M10.4 18h11.2L26 26H6z'], ['k', 'M11 5h10'], ['f', `${circle(14, 22, 1.4)}${circle(18.5, 20.6, 1)}`]],
  // Các lớp đá, tinh thể đội lên
  dia_chat: [['uk', 'M16 4l5 6l-2 9h-6l-2-9z'], ['k', 'M16 4v15M11 10h10'], ['k', 'M4 20q6-3 12 0t12 0M4 24q6-3 12 0t12 0M4 28q6-3 12 0t12 0']],
  // Hai vectơ và tổng của chúng
  toan_co_tin: [['k', 'M6 25L13 9M13 9l10-2M6 25l12-2'], ['u', 'M6 25L24 8'], ['uk', 'M27 5l-7 2l5 5z'], ['f', circle(6, 25, 2)]],
  // Lá và gân
  sinh_hoc: [['uk', 'M6 26C4 12 14 5 27 5C27 18 20 28 6 26z'], ['k', 'M4 29L21 11M11 21v-7M15 17v-6M12 21h7']],
  // Đường đồng mức và cột mốc
  dia_ly: [['k', 'M4 24c4-6 20-6 24 0c-4 5-20 5-24 0zM9 24c3-3 11-3 14 0c-3 2-11 2-14 0z'], ['uk', 'M16 24C10 16 9 13 9 10a7 7 0 0 1 14 0c0 3-1 6-7 14z'], ['pk', circle(16, 10, 2.6)]],
  // Giọt nước trên mặt gợn
  moi_truong: [['uk', 'M16 3C10 11 8 14 8 17a8 8 0 0 0 16 0c0-3-2-6-8-14z'], ['k', 'M12 17a4 4 0 0 0 4 4M4 28q4-3 8 0t8 0t8 0']],
  // Mắt bão
  kttv_hdh: [['u', 'M27 8C20 2 7 5 6 15C5 24 14 28 20 25C27 22 26 12 18 11C12 10 10 17 14 20'], ['uk', circle(16.5, 16, 2.6)], ['k', 'M5 28h7M22 29h6M25 4h4']],
  // Tờ nháp gấp góc, bút chì gạch ngang
  hsgs: [['pk', 'M7 4h13l5 5v19H7z'], ['k', 'M20 4v5h5M11 13h9M11 17h10'], ['uk', 'M5 27l3-6L23 11l3 4L11 25z'], ['f', 'M5 27l3-1l-2-3z']],
  // Ngăn tủ phiếu mở, dải đánh dấu
  ussh: [['pk', 'M6 8h20v19H6z'], ['uk', 'M9 4h14v9H9z'], ['k', 'M12 7h8M12 10h5M6 13h20M6 20h20M14 17h4M14 24h4']],
  // Ba kênh, nấc gạt
  uet: [['k', 'M8 4v24M16 4v24M24 4v24'], ['uk', 'M5 17h6v5H5zM13 7h6v5h-6zM21 13h6v5h-6z']],
  // Hai lời nói đan nhau
  ulis: [['uk', 'M4 5h17v12h-9l-5 5v-5H4z'], ['pk', 'M12 13h16v11h-3v5l-5-5h-8z'], ['k', 'M16 17h8M16 20h5']],
  // Đai ốc và cung siết
  hust: [['uk', 'M16 8l8 4.5v9L16 26l-8-4.5v-9z'], ['pk', circle(16, 17, 4)], ['k', 'M5 12A13 13 0 0 1 24 5M24 5l-5-1M24 5l-3 4.4']],
  ueb: [['uk', 'M5 20h5v8H5zM13 14h5v14h-5zM21 8h5v20h-5z'], ['k', 'M4 13L14 5l4 3l8-5']],
  ued: [['pk', 'M4 13q6-3 12 1q6-4 12-1v13q-6-3-12 1q-6-4-12-1z'], ['k', 'M16 14v13'], ['uk', 'M16 13C10 12 9 7 9 4c5 0 7 3 7 9c0-5 3-7 7-7c0 4-2 7-7 7z']],
  ump: [['uk', 'M16 28C4 19 4 6 11 6c3 0 5 3 5 4c0-1 2-4 5-4c7 0 7 13-5 22z'], ['k', 'M3 17h7l3-5l4 9l3-6h9']],
  vju: [['u', 'M3 22Q16 4 29 22'], ['k', 'M3 22h26M9 22v-6M16 22V13M23 22v-6'], ['uk', 'M5 22h4v6H5zM23 22h4v6h-4z']],
  ul: [['k', 'M16 4v22M10 28h12M6 9h20'], ['uk', 'M2 18h9a4.5 4.5 0 0 1-9 0zM21 18h9a4.5 4.5 0 0 1-9 0z'], ['k', 'M6.5 9L2 18M6.5 9L11 18M25.5 9L21 18M25.5 9L30 18']],
  vnu_is: [['uk', circle(16, 16, 11)], ['k', 'M5 16h22M16 5v22M16 5c-7 6-7 16 0 22M16 5c7 6 7 16 0 22']],
  hsb: [['uk', 'M16 3l4 9h9l-7 6l3 10l-9-6l-9 6l3-10l-7-6h9z'], ['pk', circle(16, 16, 3)]],
  sis: [['uk', circle(16, 11, 7)], ['k', `${circle(11, 20, 7)}${circle(21, 20, 7)}`]],
  hcmus: [['pk', 'M16 5l10 19H6z'], ['k', 'M2 17l8-1'], ['uk', 'M21 14l9-4v3l-8 3zM22 17l8 0v3l-7-1z']],
  tong_hop: [['uk', 'M6 21h20v6H6z'], ['pk', 'M8 14h18v7H8z'], ['uk', 'M5 8h19v6H5z'], ['k', 'M10 21v6M12 14v7M9 8v6']],
  // Tổ chức hư cấu: mái nhà gấp từ một tờ giấy, cửa khép hờ
  nha_khep: [['pk', 'M4 15L16 4l12 11v13H4z'], ['uk', 'M16 4l12 11H16z'], ['k', 'M4 15h24M12 28V18h8v10'], ['uk', 'M12 18l5 2v10l-5-2z']],
};
/** Đơn vị chưa có hình riêng: một góc hồ sơ có dấu ghim. */
const PLAIN: readonly Mark[] = [['pk', 'M6 6h20v20H6z'], ['uk', 'M6 6h9l4 4H6z'], ['k', 'M10 16h12M10 20h8']];

export const EMBLEM_UNITS: readonly string[] = ['hamic', ...Object.keys(EMBLEMS)];

/** Đĩa giấy tròn mang biểu trưng. Trang trí: tên đơn vị luôn đứng bằng chữ ngay cạnh. */
export function unitEmblem(unitId: string): HTMLElement {
  const root = h('span', { cls: 'emblem', attrs: { 'aria-hidden': 'true', 'data-emblem': unitId } });
  if (unitId === 'hamic' && LOGO) {
    root.classList.add('real');
    root.append(h('img', { attrs: { src: LOGO, alt: '', draggable: 'false' } }));
    return root;
  }
  if (!(unitId in EMBLEMS)) root.dataset.emblem = 'chung';
  root.append(svg('svg', { viewBox: '0 0 32 32' }, ...(EMBLEMS[unitId] ?? PLAIN).map(([cls, d]) => svg('path', { class: cls, d }))));
  return root;
}
