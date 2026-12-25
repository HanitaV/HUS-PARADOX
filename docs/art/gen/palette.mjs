// Hướng 1 (được chọn) "Giấy can dưới đèn tuýp": đúng 24 màu.
export const P1 = {
  ink: '#17202E', ink2: '#2F3E55', slate: '#55677F', mist: '#8597A8', haze: '#AFBEC6',
  paper3: '#C9D5D6', paper2: '#DCE5E2', paper1: '#F3F6EF', night: '#243B5A',
  skin: '#E3A77C', skin2: '#A9674A',
  an: '#1F55C4', anL: '#86AAEE', quang: '#CF5614', quangL: '#F5B26B',
  linh: '#0B7A5E', linhL: '#7FD1B0', son: '#7443AC', sonL: '#C3A6E6',
  red: '#C4183A', redL: '#F0909A', amber: '#E3A008', cyan: '#0A6F96', wood: '#8A6A3F',
};
export const ROLES = {
  ink: 'Mực liền: viền nhân vật, chứng cứ, nét chính', ink2: 'Vải tối, chi sau, tóc sáng', slate: 'Kim loại, bóng vật', mist: 'Nét chì đứt (suy diễn), nét nền', haze: 'Bóng giấy, khe gạch',
  paper3: 'Giấy can lớp dưới, chân tường', paper2: 'Giấy can lớp trên, mặt tường', paper1: 'Vệt đèn tuýp, giấy trắng, điểm sáng', night: 'Trời đêm ngoài cửa sổ, lòng cầu thang',
  skin: 'Da', skin2: 'Da phần tối, dây da',
  an: 'An (xanh bút bi)', anL: 'An, phần sáng', quang: 'Quang (cam đồng)', quangL: 'Quang, phần sáng', linh: 'Linh (lục ống nghiệm)', linhL: 'Linh, phần sáng', son: 'Sơn (tím thạch anh)', sonL: 'Sơn, phần sáng',
  red: 'Bút đỏ chấm bài: CHỈ dùng cho nguy hiểm và PARADOX', redL: 'Tia quét, vùng cảnh báo', amber: 'Mục tiêu cần giữ', cyan: 'Vùng an toàn, nếp gấp', wood: 'Gỗ, vật thật của thập niên 90',
};
// Đổi thời: chỉ thay năm ô giấy/đêm, giữ nguyên mọi màu nhân vật và tín hiệu nên không vượt 24 màu cùng lúc.
export const ERA = {
  2026: {},
  1993: { haze: '#C0AF8A', paper3: '#D8C9A2', paper2: '#E9DEBE', paper1: '#FAF5E1', night: '#4A4036' },
  1995: { haze: '#C4ADB0', paper3: '#DCC6C2', paper2: '#EFDED5', paper1: '#FFF4E6', night: '#A8566A' },
};
export const eraPal = (e) => ({ ...P1, ...ERA[e] });

// Hướng 2 "Bảng đen 23:59": nền bảng tối, phấn sáng. 18 màu.
export const P2 = {
  void: '#0B1614', board0: '#12231F', board1: '#1A332D', board2: '#25453C', dust: '#3D6156', chalk3: '#6F9183', chalk2: '#B5C9BC', chalk1: '#F2F4E6',
  skin: '#E8B088', skin2: '#A96B4C', an: '#5C9DFF', quang: '#FF9A3D', cloth: '#2B4A66', warn: '#FF5A6A', warn2: '#7A2A3C', safe: '#6FE3E8', gold: '#FFD152', wood: '#8B6239',
};
export const ROLES2 = {
  void: 'Viền trong, khoảng tối', board0: 'Trần, sàn', board1: 'Tường (mặt bảng)', board2: 'Chân tường, cửa', dust: 'Bụi phấn, vệt lau', chalk3: 'Phấn mờ: nét đứt suy diễn', chalk2: 'Phấn vừa: nét nền', chalk1: 'Phấn đậm: viền nhân vật, chứng cứ',
  skin: 'Da', skin2: 'Da tối', an: 'An', quang: 'Quang', cloth: 'Vải tối', warn: 'Nguy hiểm', warn2: 'Lòng tia quét', safe: 'An toàn, nếp gấp', gold: 'Mục tiêu', wood: 'Khung bảng, gỗ',
};
// Hướng 3 "In lệch bản": ba mực in chồng. 10 màu.
export const P3 = {
  stock: '#F4EFE3', stock2: '#E2DACB', blue3: '#B9C3EC', blue2: '#6F83DC', blue: '#2C42B8', black: '#161433', pink2: '#FFB3C4', pink: '#F0436F', over: '#6A1C74', yellow: '#FFC933',
};
export const ROLES3 = {
  stock: 'Giấy in', stock2: 'Giấy ố', blue3: 'Xanh phủ nhẹ', blue2: 'Xanh phủ vừa', blue: 'Mực xanh đặc: An', black: 'Bản nét', pink2: 'Hồng phủ nhẹ: tia quét', pink: 'Mực hồng đặc: nguy hiểm, da/áo Quang', over: 'Chỗ hai mực chồng', yellow: 'Mực vàng: mục tiêu, nếp gấp',
};
