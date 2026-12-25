/**
 * Theme T5: gạch, nền và đồ tĩnh của khu T5 (docs/art/07_t5_visual_language.md, năm 2067 ở STORY_BIBLE §15).
 * Chạy: node tools/gfx/tiles/t5.mjs   (GFX_OUT=<thư mục> để ghi ra chỗ khác)
 *
 * Màu: palette.json có theme.t5 / c.scene.t5_* thì tệp sinh ra gọi theo TÊN; chưa có thì ghi mã #rrggbb trong bảng dưới.
 * Vì vậy thêm bảng này vào palette rồi chạy lại script là hình tự chuyển sang tên màu.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Art } from './lib.mjs';

export const THEME = { sky: '#141b2e', far: '#3a3123', mid: '#4a3e29', line: '#5f5339', solid: '#1e2740', top: '#b9ad82', accent: '#4fa394' };
export const COLORS = {
  'c.scene.t5_wood': ['#6e4027', '#44261a', '#945a36'],
  'c.scene.t5_cream': ['#d8cc9a', '#8a7f5c', '#f1e2b4'],
  'c.scene.t5_roof': ['#4a7476', '#2b484c', '#8fb3ae'],
  'c.scene.t5_light': ['#e6b45a', '#8f6a34', '#ffe3a0'],
};
const pal = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../../content/art/palette.json'), 'utf8'));
const O = (t, k) => { const K = { far: 'a:0', mid: 'a:1', line: 'a:2', sky: 'b:0', solid: 'b:1', top: 'b:2' }[k]; return K ? `c.scene.tone.${t}.${K}` : `theme.${t}.${k}`; };
const T = (k) => O('t5', k);
const C = (id, i) => (pal.colors[`c.scene.t5_${id}`] ? `c.scene.t5_${id}:${i}` : COLORS[`c.scene.t5_${id}`][i]);


const P = {
  ink: 'ink', sky: T('sky'), far: T('far'), mid: T('mid'), line: T('line'), solid: T('solid'), top: T('top'), teal: T('accent'),
  w: C('wood', 0), wd: C('wood', 1), wl: C('wood', 2), cr: C('cream', 0), crd: C('cream', 1), lip: C('cream', 2),
  rf: C('roof', 0), rfd: C('roof', 1), rfl: C('roof', 2), lt: C('light', 0), ltd: C('light', 1), ltl: C('light', 2),
  night: O('signal', 'sky'), n1: O('signal', 'far'), n2: O('signal', 'mid'), n3: O('signal', 'line'),
  s0: O('hamic', 'far'), s1: O('hamic', 'mid'), s2: O('hamic', 'line'), st: 'c.scene.metal:0', sh: 'c.scene.metal:2', sd: 'c.scene.metal:1',
  tl: O('t1', 'top'), b0: O('archive', 'solid'), b1: O('archive', 'mid'), dado: O('archive', 'far'), shade: O('archive', 'sky'), coat: O('xs', 'sky'), pa: 'c.scene.paper:0', gl: 'c.scene.glass:0', gl2: 'c.scene.glass:1',
};

const S = (name, note, fn) => { const a = new Art(`scenery/${name}`, 'strip', note, P, { size: [64, 104], anchor: [32, 104], outline: true }); a.at(32, 104, () => fn(a)); a.save(); };
S('solar_panel', 'Tấm thu nắng ngả trên giá thép: mặt chia ô xanh đêm, khung sáng, hộp nối và dây ở chân.', (a) => {
  a.R('st', -20, -10, 3, 10).R('st', 11, -10, 3, 10).R('st', 21, -28, 2, 28).L('sd', [12, -2, 22, -18], 2).R('st', -23, -2, 9, 2).R('st', 8, -2, 17, 2);
  a.P('sh', -29, -8, -17, -38, 28, -38, 16, -8).R('st', -29, -8, 45, 2).P('gl', -26, -10, -15, -36, 25, -36, 14, -10).P('gl2', -20, -23, -15, -36, -3, -36, -14, -10, -26, -10);
  a.P('gl', -20, -14, -13, -31, -9, -31, -16, -14);
  for (const u of [-12.5, 0.5]) a.L('st', [u, -10, u + 11, -36]);
  a.L('st', [-20, -23, 19, -23]).R('ink', -8, -6, 7, 5).R('lt', -6, -4, 1, 1).L('ink', [-1, -3, 4, -1, 9, -1]);
});
S('relic_case', 'Tủ kính đồ học cũ: máy cát-xét, thước, chồng sách, máy tính bỏ túi; thẻ nhãn để trống.', (a) => {
  a.R('wd', -24, -58, 48, 58).R('w', -24, -58, 48, 3).R('wl', -24, -58, 48, 1).R('gl', -21, -54, 42, 36).R('ltl', -19, -54, 38, 1).R('w', -21, -37, 42, 2);
  a.R('st', -18, -47, 17, 10).R('sd', -16, -45, 5, 5).R('sd', -8, -45, 5, 5).R('sh', -18, -47, 17, 1).R('teal', 4, -40, 13, 3).R('cr', 6, -43, 12, 3).R('w', 3, -46, 13, 3);
  a.P('pa', -18, -18, -17, -25, -9, -23, -1, -25, 0, -18).R('sd', -9, -23, 1, 5).R('ink', 5, -30, 9, 12).R('rfl', 6, -29, 7, 3).N(3, 3, 2, 2, () => a.R('st', 7, -25, 1, 1)).R('cr', 16, -29, 2, 11);
  a.L('gl2', [-17, -40, -9, -53]).L('gl2', [10, -20, 19, -34]);
  a.R('w', -21, -15, 20, 11).R('w', 1, -15, 20, 11).R('cr', -14, -11, 6, 3).R('cr', 8, -11, 6, 3).R('wd', -24, -2, 48, 2);
});
S('centenary_sign', 'Biển kỷ niệm trăm năm để trống chữ: mặt men kem, viền đồng, một ô mười nhân mười chấm.', (a) => {
  a.R('ltd', -29, -97, 58, 35).R('lt', -29, -97, 58, 1).R('rfd', -27, -95, 54, 31).R('cr', 0, -92, 24, 25).R('lip', 0, -92, 24, 1).R('crd', 0, -68, 24, 1);
  a.N(10, 10, 2, 2, () => a.R('lt', -23, -89, 1, 1)); for (const [x, y] of [[-28, -96], [27, -96], [-28, -63], [27, -63]]) a.R('ltl', x, y, 1, 1);
});
S('tube_light', 'Máng đèn tuýp treo hai dây, bóng đang sáng.', (a) => {
  a.R('st', -18, -102, 1, 9).R('st', 17, -102, 1, 9).R('crd', -29, -93, 58, 4).R('cr', -29, -93, 58, 1).R('st', -28, -89, 3, 5).R('st', 25, -89, 3, 5).R('ltl', -25, -88, 50, 3).R('lip', -25, -86, 50, 1).R('sd', -25, -88, 1, 3).R('sd', 24, -88, 1, 3);
});
S('tube_spare', 'Hộp bìa đứng đựng bóng tuýp dự phòng, một bóng dựng tường, một đầu bóng đen vì cháy.', (a) => {
  for (const [x, t] of [[-8, -50], [-3, -46], [2, -52]]) a.R('pa', x, t + 2, 3, 24).R('sh', x, t + 2, 1, 24).R('st', x, t, 3, 2).R('sd', x + 1, t - 1, 1, 1);
  a.R('w', -12, -28, 21, 28).R('wl', -12, -28, 21, 2).R('wd', 6, -26, 3, 26).R('cr', -8, -18, 10, 7);
  a.L('pa', [15, -2, 21, -50], 3).R('st', 13, -3, 4, 3).R('sd', 18, -48, 4, 5).R('st', 19, -51, 4, 3);
});
S('lab_bench', 'Bàn thí nghiệm mặt gạch sáng: giá ống nghiệm, bình tam giác, vòi nước cong, ghế đẩu.', (a) => {
  a.R('rfd', -27, -20, 54, 20).R('rf', -25, -17, 15, 14).R('rf', -8, -17, 15, 14).R('ink', 10, -17, 15, 17).R('lt', -14, -11, 2, 2).R('lt', -6, -11, 2, 2);
  a.R('sh', -29, -24, 58, 4).R('st', -29, -21, 58, 1).N(6, 1, 9, 0, () => a.R('st', -21, -24, 1, 3));
  a.R('st', 13, -4, 2, 4).R('st', 21, -4, 2, 4).R('w', 11, -7, 14, 3).R('wl', 11, -7, 14, 1);
  a.R('w', -25, -33, 21, 2).R('w', -25, -26, 21, 2); [['teal', 6], ['lt', 4], ['rfl', 7], ['pa', 3]].forEach(([c, n], i) => a.R('pa', -23 + i * 5, -37, 3, 12).R(c, -23 + i * 5, -25 - n, 3, n));
  a.P('pa', 0, -24, 5, -33, 5, -38, 8, -38, 8, -33, 13, -24).P('teal', 2, -25, 5, -30, 8, -30, 11, -25).R('sh', 4, -39, 5, 1);
  a.L('st', [22, -24, 22, -38, 18, -41, 16, -36], 2).R('sh', 20, -30, 5, 2);
});
S('lift_door', 'Cửa thang máy thép xước đóng kín, vệt sáng dọc, hai đèn báo và nút gọi, không số.', (a) => {
  a.R('sd', -26, -86, 52, 86).R('st', -26, -86, 52, 1).R('ink', -21, -72, 42, 72).R('s2', -20, -71, 19, 71).R('s2', 1, -71, 19, 71);
  for (const x of [-20, 1]) a.R('st', x + 3, -71, 4, 71).R('sh', x + 4, -71, 1, 71).R('st', x + 11, -71, 1, 71).R('s1', x + 16, -71, 3, 71);
  a.R('ink', -9, -82, 18, 6).R('lt', -6, -80, 4, 2).R('s2', 3, -80, 4, 2).R('ink', 22, -40, 3, 9).R('lt', 23, -38, 1, 2).R('sh', -21, -2, 42, 2);
});
S('lit_window', 'Cửa sổ còn sáng: khung kem, một cánh chớp khép, trong phòng có chậu cây và chồng sách.', (a) => {
  a.R('crd', -22, -99, 44, 38).R('cr', -22, -99, 44, 1).R('ltl', -19, -96, 38, 32).R('lt', -19, -78, 38, 14);
  a.R('w', 1, -68, 13, 4).R('rf', 3, -71, 10, 3).R('wd', -6, -69, 5, 5).L('rfd', [-4, -69, -7, -78], 2).L('rfd', [-3, -69, 1, -76], 2);
  a.R('cr', -19, -96, 11, 32).N(1, 9, 0, 3, () => a.R('crd', -17, -93, 7, 1)); a.R('crd', -8, -96, 1, 32).R('crd', 5, -96, 2, 32).R('crd', -8, -83, 27, 2);
  a.R('cr', -24, -62, 48, 3).R('crd', -24, -60, 48, 1);
});
