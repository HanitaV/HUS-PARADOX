/**
 * Vật cầm tay của truyện: đồ nghề Nhà Khép, cây bút của Lựu, giẻ của Lãng. Hiện trong khung thao tác tay (src/render/story-props.ts hỏi `prop/<id>`),
 * không đi qua lớp viền mực của phòng nên tự mang viền. Tem và dải niêm bong dần theo bảy nấc `peel.0`..`peel.6`. Không chữ, không số.
 */
import { flick, M, Thing } from './lib.mjs';

const P = { p2: '#dd8cc2', p1: 'c.prop.tem_khep:0', p0: 'c.prop.tem_khep:1', px: '#451a3a', pl: 'c.prop.tem_khep:2', keo: '#a99f84', keo2: '#cdbf9c' };
const held = (id, size, note, fn, pal = {}) => { const anchor = [size[0] / 2, size[1] - 2]; const a = new Thing(`prop/prop.${id}`, 'strip', note, { ...M, ...P, ...pal }, { size, anchor, outline: true }); a.at(anchor[0], anchor[1], () => fn(a)); a.save(); };
/** Dấu "hai mảnh khít": ô vuông cạnh 6u chia đôi bằng bậc thang ba nấc. */
const seam = (put, light, dark, x, y, u = 1) => { for (let j = 0; j < 6 * u; j++) for (let i = 0; i < 6 * u; i++) put(j >= (1 + Math.floor(i / (2 * u)) * 2) * u ? light : dark, x + i, y + j); };
const mark = (a, x, y, u = 1, l = 'pl', d = 'p0') => { for (let i = 0; i < 3; i++) a.R(d, x + i * 2 * u, y, 2 * u, (1 + i * 2) * u).R(l, x + i * 2 * u, y + (1 + i * 2) * u, 2 * u, (5 - i * 2) * u); };

// ───── TEM 20×20, góc dưới phải bong dần: điểm nào qua nếp gấp thì soi gương thành mặt sau trắng
const S = 20, STEPS = 6;
function stamp(id, note, motif) {
  const face = new Map(); const put = (c, x, y) => { if (x >= 0 && y >= 0 && x < S && y < S) face.set(y * S + x, c); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const e = Math.min(x, y, S - 1 - x, S - 1 - y); if (e === 0 && (x + y) % 4 === 1) continue; put(e < 2 ? 'pl' : e === 2 ? (y === 2 || x === 2 ? 'p2' : 'p0') : 'p1', x, y); }
  motif(put);
  const at = (n) => (a) => {
    const k = 2 * S - 1 - Math.round((n / STEPS) * 28); // x + y < k: còn dính
    const cell = new Map();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) cell.set(y * 64 + x, y % 5 === 2 && x > 2 && x < 15 ? 'keo2' : 'keo');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (x + y < k && face.has(y * S + x)) cell.set(y * 64 + x, face.get(y * S + x));
    if (n) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (x + y >= k && face.has(y * S + x)) { const [i, j] = [k - 1 - y, k - 1 - x]; const depth = x + y - k; cell.set((j + 20) * 64 * 100 + (i + 20), depth === 0 ? 'pk' : depth < 3 ? 'pd' : depth < 9 ? 'pa' : 'pw'); }
    const draw = (x, y, c) => a.R(c, x - S / 2, y - S - 1, 1, 1);
    for (const [q, c] of cell) if (q < 6400) draw(q % 64, Math.floor(q / 64), c);
    for (const [q, c] of cell) if (q >= 6400) draw((q % 6400) - 20, Math.floor(q / 6400) - 20, c);
  };
  flick(`prop/prop.${id}`, [48, 44], note, Object.fromEntries(Array.from({ length: STEPS + 1 }, (_, n) => [`peel.${n}`, at(n)])), { pal: P, anchor: [24, 40], flip: false, outline: true });
}
stamp('tem_khep', 'Tem "đã khép" của Nhà Khép: dấu hai mảnh khít bậc thang.', (put) => seam(put, 'pl', 'px', 4, 4, 2));
stamp('tem_du', 'Tem "đã đủ": chín ô kín chỗ.', (put) => { for (let i = 0; i < 9; i++) for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) put(x === 3 || y === 3 ? 'p0' : x + y === 0 ? 'pw' : 'pl', 4 + (i % 3) * 4 + (x > 2 ? 0 : 0) + x, 4 + Math.floor(i / 3) * 4 + y); });
stamp('tem_bao_tri', 'Tem bảo trì: một cờ lê chéo trên nền mận.', (put) => { for (let i = 0; i < 7; i++) for (const [dx, c] of [[0, 'pl'], [1, 'pl'], [2, 'p0']]) put(c, 6 + i + dx, 13 - i); ['.w.w.', 'ww.ww', 'wwwww', '.www.'].forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'w') put('pl', 11 + i, 3 + j); })); ['.www.', 'ww.ww', '.www.'].forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'w') put('pl', 4 + i, 13 + j); })); });

// ───── DẢI NIÊM bắc ngang khe cửa, đầu phải bong trước
{ const at = (n) => (a) => {
    const end = 17 - Math.round((n / STEPS) * 26);
    a.R('w0', -20, -22, 40, 22).R('w1', -20, -22, 40, 2).R('w2', -20, -22, 40, 1).R('ink', -1, -22, 2, 22).R('wk', 1, -20, 1, 20); for (const y of [-16, -5]) a.R('wk', -20, y, 19, 1).R('wk', 2, y, 18, 1);
    if (n) a.R('keo', end, -14, 17 - end, 7).R('keo2', end, -11, 17 - end, 1);
    a.R('p1', -17, -15, end + 17, 9).R('p2', -17, -15, end + 17, 1).R('p0', -17, -7, end + 17, 1); for (let x = -15; x < end - 3; x += 9) mark(a, x, -13);
    if (n) { const up = 3 + n; a.P('pk', end - 1, -15, end + 1, -6, end - 6, -9 - up, end - 9, -16 - up).P('pa', end - 1, -15, end, -7, end - 6, -10 - up, end - 9, -17 - up).L('pw', [end - 2, -15, end - 9, -17 - up]); } };
  flick('prop/prop.tem_niem', [48, 40], 'Dải niêm màu mận bắc ngang khe hai cánh tủ, đầu phải bong dần.', Object.fromEntries(Array.from({ length: STEPS + 1 }, (_, n) => [`peel.${n}`, at(n)])), { pal: P, anchor: [24, 38], flip: false, outline: true }); }

// ───── GIẤY TỜ, MÁY, HỘP
held('to_don', [30, 34], 'Đơn điền gần kín trên bìa kẹp: một ô bôi đen, một ô giá để trống.', (a) => { a.R('p0', -12, -28, 24, 28).R('p1', -12, -28, 23, 27).R('pd', -10, -25, 20, 24).R('pa', -10, -25, 19, 23).R('pw', -10, -25, 19, 1); a.R('s0', -5, -30, 10, 5).R('s2', -5, -30, 10, 1).R('s1', -4, -28, 8, 2); mark(a, 2, -23); a.R('pk', -8, -22, 8, 1).R('pk', -8, -20, 6, 1).R('ink', -8, -16, 15, 4); a.R('pk', -8, -10, 15, 1); a.R('p0', -8, -8, 15, 6).R('pw', -7, -7, 13, 4); });
held('cuong_phieu', [34, 24], 'Cuống phiếu mép phải xé răng cưa, hàng lỗ đục, khối màu mận bên trái.', (a) => { a.P('pd', -14, -17, 9, -17, 13, -14, 9, -11, 13, -8, 9, -5, 13, -2, 9, 0, -14, 0).P('pa', -14, -17, 8, -17, 12, -14, 8, -11, 12, -8, 8, -5, 12, -2, 9, -1, -14, -1).R('pw', -14, -17, 22, 1); a.R('p1', -14, -17, 9, 16).R('p2', -14, -17, 9, 1).R('p0', -14, -2, 9, 1).R('p0', -6, -17, 1, 16); mark(a, -13, -12); for (let y = -15; y < -1; y += 3) a.R('pk', 5, y, 1, 1); a.R('p0', -3, -13, 6, 2).R('pk', -3, -9, 7, 1).R('pk', -3, -7, 7, 1).R('pk', -3, -5, 4, 1); });
held('may_goi_cong', [28, 48], 'Máy gọi cổng trên cột: lưới loa, mắt kính, nút gọi, khe nhả phiếu.', (a) => { a.R('sk', -3, -14, 6, 14).R('s0', -3, -14, 2, 14).R('sk', -8, -3, 16, 3).R('s0', -8, -3, 16, 1); a.R('sk', -10, -43, 20, 30).R('s0', -10, -43, 19, 29).R('s1', -9, -42, 17, 27).R('s2', -9, -42, 17, 1).R('p1', -9, -41, 17, 3).R('p0', -9, -38, 17, 1); for (let i = 0; i < 4; i++) a.R('sk', -7, -35 + i * 2, 8, 1); a.C('sk', 5.5, -32.5, 3).C('nv', 5.5, -32.5, 2).R('gl', 5, -34, 1, 1); a.R('p0', -7, -26, 4, 4).R('p2', -7, -26, 3, 3).R('ink', -7, -20, 13, 2).R('pd', -5, -19, 9, 8).R('pa', -5, -19, 8, 7).R('p1', -5, -19, 2, 7).R('pk', -2, -16, 4, 1); });
held('danh_thiep', [30, 20], 'Danh thiếp để trống tên, dấu hai mảnh khít ở góc.', (a) => { a.P('pk', -11, -12, 11, -15, 13, -2, -9, 1).P('pd', -12, -13, 10, -16, 12, -3, -10, 0).P('pw', -12, -13, 10, -16, 11, -4, -10, -1).P('p1', -12, -13, -9, -13, -7, -1, -10, -1); mark(a, 2, -12); a.L('pk', [-5, -4, 1, -5]).L('p2', [-5, -7, -1, -8]); });
held('hop_go', [34, 28], 'Hộp gỗ hé nắp, khe hộp hắt sáng, khóa đồng.', (a) => { a.R('w0', -14, -13, 28, 13).R('w1', -14, -13, 27, 11).R('w2', -14, -13, 27, 1); a.R('wk', -14, -5, 28, 1).R('w0', -14, -9, 27, 1); a.R('y1', -12, -16, 24, 3).R('y2', -8, -16, 16, 2).R('pw', -4, -16, 8, 1); a.P('w0', -14, -16, 14, -16, 13, -23, -13, -23).P('w1', -13, -17, 13, -17, 12, -23, -12, -23).R('w2', -12, -23, 24, 1).R('wk', -12, -20, 24, 1); a.R('y0', -3, -12, 6, 6).R('y2', -3, -12, 5, 1).R('ink', 0, -10, 1, 2); for (const x of [-14, 11]) a.R('y0', x, -13, 3, 3).R('y0', x, -3, 3, 3); mark(a, 5, -11, 1, 'pl', 'p0'); });
held('gie_den', [32, 26], 'Giẻ của Lãng: gấp vuông bốn lớp, cạnh thẳng, giữa đã đen mực.', (a) => { a.P('p0', -12, -4, 9, -4, 12, -1, 12, 0, -12, 0).R('pl', -12, -17, 21, 14).R('pw', -12, -17, 21, 1).P('pd', 9, -17, 12, -14, 12, -1, 9, -4); for (const y of [-13, -9, -6]) a.L('pk', [9, y, 11, y + 3]); a.R('p2', -12, -5, 21, 2).R('p1', -12, -4, 21, 1).R('p2', -10, -17, 2, 12); a.P('nv', -6, -13, -1, -15, 5, -13, 7, -9, 3, -7, -3, -7, -7, -9).P('ink', -4, -12, 0, -14, 4, -12, 5, -9, 1, -8, -4, -9).R('ink', 6, -14, 2, 1).R('nv', -8, -7, 2, 1); mark(a, 14 - 24, -15 + 1, 1, 'p2', 'p1'); });
held('cay_but', [34, 32], 'Cây bút của Lựu: thân mận, nắp cài vàng, ngòi thép còn giọt mực.', (a) => { a.L('p0', [-5, -8, 11, -24], 6).L('p1', [-6, -9, 10, -25], 5).L('p2', [-6, -11, 8, -25], 1); a.L('px', [3, -16, 5, -14], 1).L('p0', [4, -17, 6, -15], 2); a.L('y0', [12, -20, 6, -14], 2).L('y1', [12, -21, 6, -15], 1).L('y2', [10, -27, 13, -24], 2); a.P('s0', -8, -11, -3, -6, -12, -2).P('s1', -8, -11, -5, -8, -12, -2).L('ink', [-7, -7, -11, -3]).R('ink', -14, -2, 2, 2).R('nv', -15, 0, 3, 1); });
held('khan_am', [34, 32], 'Khăn ấm vắt trên thanh gỗ, còn nhỏ nước.', (a) => { a.R('w0', -14, -27, 28, 3).R('w2', -14, -27, 28, 1); a.P('p0', -2, -26, 11, -26, 12, -10, 7, -7, -1, -9).P('pd', -10, -28, 7, -28, 8, -6, 3, -8, -3, -5, -10, -8).P('pa', -10, -28, 5, -28, 6, -7, 3, -9, -3, -6, -10, -9).R('pw', -10, -28, 15, 1); for (const y of [-14, -11]) a.R('p1', -10, y, 16, 1); a.L('pd', [-5, -26, -5, -9]).L('pd', [1, -26, 1, -10]); for (const [x, y] of [[-6, -1], [4, -3]]) a.P('b1', x, y - 4, x + 2, y - 1, x, y + 1, x - 2, y - 1).R('b2', x - 1, y - 1, 1, 1); });
