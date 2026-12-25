// @ts-nocheck: script sinh hình, chạy bằng tsx, không thuộc game
/** Biểu tượng chung của thanh hành động (`act.*` và các khóa thanh đã hỏi sẵn) cùng 16 dụng cụ, 16×16. Bút vẽ lấy ở draw.mts. */
import { R, L, P, E, S, O, I, art, IN } from './draw.mts';

/** k mực, p giấy, d gỗ, h điểm nhấn, g lục mực (mảng tối còn thấy trên nền HUD). Mỗi hình tối đa bốn sắc. */
export const COMMON_PAL = { k: '#153b3a', p: '#fff5dc', d: '#d3a368', h: '#ffc58a', g: '#4f948a' };

export const COMMON = {
  'skill.dodge': art('Người chúi lao sang phải, hai vạch gió phía sau.', O(R('p', 0, 4, 5, 1), R('p', 0, 8, 4, 1)), O(L('g', 2, [8, 9, 11, 11, 11, 14]), L('g', 2, [7, 10, 4, 13, 1, 13])), O(L('g', 2, [10, 6, 14, 7])), O(L('g', 3, [9, 5, 7, 9])), O(R('h', 11, 1, 4, 4))),
  'skill.guard': art('Khiên đỉnh phẳng, một vệt sáng dọc.', O(P('g', [1, 2, 8, 0, 15, 2, 15, 8, 12, 13, 8, 16, 4, 13, 1, 8])), I(P('d', [8, 2, 13, 3, 13, 8, 11, 12, 8, 14]), R('p', 4, 4, 2, 6))),
  'skill.jump': art('Mũi tên lớn bật khỏi vạch đất.', O(R('p', 1, 13, 14, 2)), O(P('h', [8, 0, 15, 7, 11, 7, 11, 11, 5, 11, 5, 7, 1, 7]))),
  tag: art('Hai mũi tên ngược chiều, khác sắc.', O(R('p', 1, 3, 9, 3), P('p', [9, 0, 15, 4.5, 9, 9])), O(R('h', 6, 10, 9, 3), P('h', [7, 7, 1, 11.5, 7, 16]))),
  assist: art('Bạn cùng đội bước vào từ mép trái.', IN('h', 5), O(E('p', 10, 3.5, 3.1)), O(P('d', [4, 15, 5, 10, 8, 8, 12, 8, 15, 10, 16, 15]))),
  flask: art('Cốc trà có quai, hai sợi hơi. Cốc nằm cao và lệch phải: góc trái trên là số lượt, hàng đáy là nhãn phím.', O(L('g', 1, [8, 0, 8, 1])), O(L('g', 1, [11, 0, 11, 1])), O(R('h', 13, 4, 3, 4), R('.', 13, 5, 2, 2)), O(P('h', [5, 3, 14, 3, 14, 7, 12, 10, 7, 10, 5, 7])), I(R('d', 6, 4, 7, 2)), O(R('d', 3, 12, 13, 2))),
  'act.draft': art('Hai tờ nháp chồng lệch, tờ trên gấp góc.', O(P('d', [5, 0, 15, 0, 15, 12, 5, 12])), O(P('p', [1, 3, 8, 3, 12, 7, 12, 15, 1, 15])), I(P('h', [8, 3, 12, 7, 8, 7]), R('k', 3, 9, 7, 1), R('k', 3, 12, 5, 1))),
  'act.lock': art('Ổ khóa móc, lỗ khóa ở giữa.', O(R('p', 4, 1, 8, 7), R('.', 6, 3, 4, 5), R('.', 4, 1, 1, 1), R('.', 11, 1, 1, 1)), O(R('d', 2, 7, 12, 8)), I(R('h', 2, 7, 12, 1), R('k', 7, 9, 2, 2), R('k', 7, 11, 2, 2))),
  'act.riposte': art('Kiếm đâm ngang ra từ trước khiên.', O(P('g', [0, 2, 5, 1, 10, 2, 10, 9, 5, 15, 0, 10])), O(P('h', [7, 5, 13, 5, 16, 6.5, 13, 8, 7, 8])), O(R('d', 2, 6, 4, 1)), O(R('d', 5, 3, 2, 7))),
  'act.slow': art('Đồng hồ cát thấp, chín hàng trên; đáy ô để trống cho số đếm và nhãn phím.', O(S(4, 1, 'pppppppp', '.hhhhhh.', '..hhhh..', '...hh...', '..phhp..', '.phhhhp.', 'hhhhhhhh')), O(R('d', 2, 0, 12, 1)), O(R('d', 2, 8, 12, 1))),
  'tool.thuoc_dai': art('Thước bảng nằm chéo, vạch chia ở một cạnh.', O(P('d', [0, 12, 12, 0, 16, 4, 4, 16])), I(L('h', 1, [4, 14, 14, 4])), I(...[[1, 11], [3, 9], [5, 7], [7, 5], [9, 3], [11, 1]].map(([x, y], i) => L('k', 1, i % 2 ? [x, y, x + 1, y + 1] : [x, y, x + 2, y + 2])))),
  'tool.gie_lau': art('Khăn lau gấp đôi, mép dưới lượn, hai sọc.', O(P('d', [9, 2, 15, 2, 16, 10, 13, 11, 9, 9])), O(P('h', [1, 1, 11, 1, 12, 12, 10, 14, 7, 12, 4, 15, 0, 13])), I(L('g', 1, [1, 8, 5, 8, 8, 7, 11, 8]), L('g', 1, [1, 10, 4, 11, 8, 9, 11, 10]))),
  'tool.chuong_tay': art('Chuông tay miệng loe, cán gỗ, quả lắc.', O(R('d', 7, 0, 2, 5)), O(R('p', 7, 13, 2, 3)), O(P('h', [6, 4, 10, 4, 12, 7, 12, 10, 15, 13, 1, 13, 4, 10, 4, 7])), I(R('p', 6, 6, 1, 4), R('d', 2, 12, 12, 1))),
  'tool.phich_nuoc': art('Phích cao có nắp cốc và quai bên.', O(L('d', 2, [9, 7, 12, 7, 12, 11, 9, 11])), O(R('p', 4, 1, 5, 3)), O(P('g', [4, 5, 9, 5, 11, 7, 11, 15, 2, 15, 2, 7])), I(R('p', 4, 7, 1, 5), R('d', 2, 13, 9, 1))),
  'tool.hop_phan': art('Hộp giấy hở, ba viên phấn nhô cao thấp.', O(R('p', 2, 3, 3, 7)), O(R('h', 6, 0, 3, 10)), O(R('p', 10, 2, 3, 8)), O(P('d', [0, 8, 16, 8, 15, 15, 1, 15])), I(R('p', 4, 10, 8, 3))),
  'tool.ghim_bam': art('Dập ghim há miệng, một chiếc ghim rơi ra.', O(P('g', [1, 6, 12, 0, 15, 2, 14, 5, 3, 10, 1, 9])), O(R('p', 1, 12, 14, 2), R('p', 1, 9, 3, 4)), I(L('p', 1, [5, 5, 12, 2])), O(S(8, 8, 'hhhhh', 'h...h', 'h...h'))),
  'tool.com_pa': art('Com-pa dang chân, chân phải kẹp bút chì.', O(L('d', 2, [7, 5, 2, 13])), O(R('k', 1, 14, 2, 2)), O(L('d', 2, [7, 5, 11, 10])), O(R('p', 11, 10, 3, 4)), O(R('k', 12, 14, 1, 2)), O(R('h', 7, 0, 2, 3), R('h', 6, 3, 4, 4)), I(R('k', 7, 4, 2, 2))),
  'tool.thuoc_cuon': art('Hộp thước cuộn, lưỡi thước kéo ra có móc.', O(R('p', 9, 10, 7, 2), R('p', 14, 10, 2, 5)), I(R('k', 11, 10, 1, 1), R('k', 13, 10, 1, 1)), O(P('h', [0, 4, 3, 1, 7, 1, 10, 4, 10, 14, 0, 14])), I(E('d', 5, 7.5, 3.1), R('p', 4, 7, 2, 1))),
  'tool.e_ke': art('Ê-ke vuông góc, khoét lỗ tam giác.', O(P('h', [1, 0, 16, 15, 1, 15]), P('.', [4, 6, 10, 12, 4, 12])), I(R('d', 1, 14, 14, 1), R('k', 1, 4, 1, 1), R('k', 1, 7, 1, 1), R('k', 1, 10, 1, 1))),
  'tool.giay_can': art('Cuộn giấy can đang mở, một nét cong trên phần giấy buông.', O(P('h', [2, 5, 13, 5, 13, 15, 2, 15])), I(L('g', 1, [4, 13, 4, 10, 6, 8, 10, 8])), O(R('g', 0, 1, 16, 4)), I(R('d', 13, 2, 3, 2))),
  'tool.kep_buom': art('Kẹp bướm: thân thang sẫm, một quai thép dựng lên.', O(L('h', 2, [5, 7, 3, 3, 5, 1, 9, 1, 11, 3, 9, 7])), O(P('g', [4, 7, 12, 7, 16, 15, 0, 15])), I(R('p', 5, 8, 6, 1), R('h', 0, 13, 16, 2))),
  'tool.ghe_nhua': art('Ghế nhựa nhìn nghiêng, lưng cao, chân choãi.', O(L('d', 2, [4, 9, 2, 14]), L('d', 2, [10, 9, 13, 14])), O(L('h', 3, [2, 0, 3, 7])), O(R('h', 3, 7, 11, 3)), I(R('p', 3, 1, 1, 5))),
  'tool.den_pin': art('Đèn pin nằm ngang, chùm sáng loe.', O(P('h', [11, 5, 16, 1, 16, 15, 11, 11])), O(R('g', 0, 6, 7, 4)), O(P('p', [5, 6, 8, 3, 10, 3, 10, 13, 8, 13, 5, 10])), I(R('p', 2, 6, 3, 1))),
  'tool.tui_bi': art('Túi rút buộc miệng, hai viên bi lăn ra.', O(P('d', [3, 0, 9, 0, 8, 4, 11, 8, 11, 13, 9, 15, 2, 15, 0, 13, 0, 8, 4, 4])), I(R('h', 4, 3, 4, 1)), O(E('h', 12.5, 6.5, 2.6)), O(E('g', 12, 12.5, 3.1)), I(R('h', 11, 11, 1, 1))),
  'tool.but_bam': art('Bút chì bấm chéo, nút bấm trên, ngòi dưới.', O(L('p', 2, [13, 1, 12, 2])), O(L('h', 4, [9, 3, 4, 8])), I(L('p', 1, [9, 4, 5, 8])), O(P('g', [3, 9, 7, 13, 3, 14, 2, 13])), O(L('p', 1, [2, 13, 0, 15]))),
  'tool.bang_trong': art('Băng cát-xét, nhãn trống, hai lõi.', O(R('g', 0, 2, 16, 12)), I(R('p', 2, 3, 12, 3), R('d', 2, 6, 12, 1)), I(R('p', 2, 8, 4, 4), R('p', 10, 8, 4, 4), R('k', 3, 9, 2, 2), R('k', 11, 9, 2, 2), R('d', 7, 9, 2, 2))),
};
