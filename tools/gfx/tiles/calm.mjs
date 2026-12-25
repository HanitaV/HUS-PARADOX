/**
 * Gạch và nền của cả 12 theme: YÊN nhưng có chiều sâu. Luật và số đo: docs/art/09_nen_yen_co_chieu_sau.md.
 *  - far: trời, nhà và cây sau ô cửa, rồi tường và sàn; mid: hai, ba vật lớn; near: xà trần, cùng lắm một cành lá hay một bóng đèn.
 *  - Mỗi khối đúng ba sắc theo một hướng nắng (từ trên trái xuống phải): mặt sáng, mặt chính, mặt khuất. Bóng đổ là một mảng to.
 *  - Càng xa càng nhạt và ngả màu trời. Không viền mực; nét mảnh nhất 2 px (lớp sáng nuốt nét 1 px).
 * Màu: c.bg.* trong content/art/palette.json, mỗi dòng xếp [mặt chính, mặt sáng, mặt khuất].
 */
import { Art } from './lib.mjs';
const layer = (t, l, note, pal) => new Art(`bg/${t}/${l}`, 'layer', note, pal, { parallax: { far: 0.2, mid: 0.4, near: 0.6 }[l.split('_')[0]] });
const c3 = (id, a) => ({ [a]: `c.bg.${id}:0`, [`${a}l`]: `c.bg.${id}:1`, [`${a}d`]: `c.bg.${id}:2` });
const pal = (t) => ({
  ...c3(`${t}.wall`, 'w'), ...c3(`${t}.low`, 'f'), ...c3(`${t}.floor`, 'g'), ...c3(`${t}.obj`, 'o'),
  sky: 'c.bg.day:0', skm: 'c.bg.day:1', hor: 'c.bg.day:2', sun: 'c.bg.sun:0', halo: 'c.bg.sun:1', glow: 'c.bg.sun:2',
  ...c3('cloud', 'c'), ...c3('house', 'h'), ...c3('roof', 'r'), ...c3('leaf', 't'), ...c3('bark', 'b'), ...c3('flame', 'm'), ...c3('shut', 's'), ...c3('nearleaf', 'q'), ...c3('dusk', 'k'), ...c3('night', 'n'), ...c3('dawn', 'p'),
});
/** Bảng màu đêm sáng ấm: cùng tên màu, trỏ sang c.bg.eve.*; nhờ thế mọi hình vẽ ban ngày dùng lại được. */
const npal = (t) => {
  const e = (id, a) => c3(`eve.${id}`, a);
  return { ...pal(t), ...e(`${t}.wall`, 'w'), ...e(`${t}.low`, 'f'), ...e(`${t}.floor`, 'g'), ...e(`${t}.obj`, 'o'), ...e('cloud', 'c'), ...e('house', 'h'), ...e('roof', 'r'), ...e('leaf', 't'), ...e('bark', 'b'), ...e('flame', 'm'), ...e('shut', 's'), ...e('nearleaf', 'q'),
    sky: 'c.bg.eve.sky:0', skm: 'c.bg.eve.sky:1', hor: 'c.bg.eve.sky:2', sun: 'c.bg.eve.moon:0', halo: 'c.bg.eve.moon:1', moond: 'c.bg.eve.moon:2', glow: 'c.bg.eve.lamp:2', lamp: 'c.bg.eve.lamp:0', pool: 'c.bg.eve.lamp:1' };
};
// ───── Trời và cảnh ngoài cửa
/** Mặt trời; đêm (a.night) thì thành trăng tròn lớn có một mảng khuyết sắc và vài ngôi sao. */
const sun = (a, x, y, r = 12) => { if (!a.night) return a.E('halo', x, y, r * 1.75).E('sun', x, y, r); const k = Math.max(17, r * 1.3); return a.E('halo', x, y, k * 1.35).E('sun', x, y, k).E('moond', x - k * 0.3, y - k * 0.2, k * 0.24).E('moond', x + k * 0.32, y + k * 0.34, k * 0.17); };
/** Trời ba dải, nhạt dần xuống chân trời. */
const sky = (a, c = ['sky', 'skm', 'hor'], y1 = 92, y2 = 126) => a.R(c[0], 0, 0, 480, y1).R(c[1], 0, y1, 480, y2 - y1).R(c[2], 0, y2, 480, 270 - y2);
/** Mây dẹt nằm ngang: một dải dài, hai gờ, đáy khuất nắng. */
const cloud = (a, x, y, w) => a.E('c', x + w * 0.36, y, w * 0.2, 7).E('c', x + w * 0.62, y + 2, w * 0.17, 5).R('c', x, y + 2, w, 5).R('cd', x + 7, y + 6, w - 3, 3);
/** Dãy nhà học xa: mái ngói dốc bốn phía, hiên có hàng vòm. y: mép mái. */
const hall = (a, x, w, y = 136, gap = 30) => {
  a.R('h', x, y, w, 80).P('r', x - 6, y, x + 16, y - 17, x + w - 16, y - 17, x + w + 6, y).P('rl', x - 6, y, x + 16, y - 17, x + 26, y - 17, x + 12, y).P('rd', x + w - 16, y - 17, x + w + 6, y, x + w - 20, y);
  a.R('hd', x, y, w, 5);
  let n = 0; for (let u = x + 13; u + 14 < x + w; u += gap) { const c = a.night && n++ % 3 !== 1 ? 'glow' : 'hd'; a.R(c, u, y + 20, 14, 40).E(c, u + 7, y + 20, 7); } // đêm: hai trong ba ô sáng đèn
};
/** Mảng nắng hay chùm hoa: ba hàng so le, không phải hình bầu dục. */
const tuft = (a, c, x, y, rx, ry) => { const k = Math.max(3, Math.round(ry * 0.7)); for (const [i, u, w] of [[-1, -0.55, 1.05], [0, -1, 1.85], [1, -0.4, 1.2]]) a.R(c, Math.round(x + u * rx), Math.round(y - k / 2 + i * k), Math.round(w * rx), k); };
/** Tán lá: các cụm [x, y, rx, ry, có nắng]. Lượt khuất, lượt chính lệch lên trái, rồi mảng nắng ở cụm được chọn. */
const crown = (a, cx, cy, s, list, [d, b, l]) => {
  for (const [x, y, rx, ry] of list) a.E(d, cx + x * s, cy + y * s, rx * s, ry * s);
  for (const [x, y, rx, ry] of list) a.E(b, cx + (x - 2) * s, cy + (y - 3.5) * s, rx * 0.9 * s, ry * 0.78 * s);
  for (const [x, y, rx, ry, lit] of list) if (lit) tuft(a, l, cx + (x - 4) * s, cy + (y - ry * 0.4) * s, rx * 0.6 * s, ry * 0.42 * s);
  // mép dưới so le cho ra dáng lá, không tròn như kẹo
  for (const [x, y, rx, ry] of list) if (rx * s > 12) a.R(d, Math.round(cx + (x - rx * 0.55) * s), Math.round(cy + (y + ry * 0.7) * s), Math.round(rx * 0.4 * s), 4).R(d, Math.round(cx + (x + rx * 0.25) * s), Math.round(cy + (y + ry * 0.75) * s), Math.round(rx * 0.3 * s), 4);
};
const LEAF = ['td', 't', 'tl'];
const trunk = (a, x, y, s, top, c = ['b', 'bd']) => a.P(c[0], x - 4 * s, y, x - 2.5 * s, y - top * s, x + 2.5 * s, y - top * s, x + 4 * s, y).P(c[1], x + 1 * s, y, x + 0.5 * s, y - top * s, x + 2.5 * s, y - top * s, x + 4 * s, y);
const limb = (a, x, y, s, p, c = 'b', w = 3) => a.L(c, p.map((v, i) => (i % 2 ? y : x) + v * s), Math.max(2, w * s));
/** Bàng: cành ngang, tán xếp tầng. */
const bang = (a, x, y, s = 1, c = LEAF) => {
  trunk(a, x, y, s, 84);
  limb(a, x, y, s, [0, -34, -26, -44], 'bd'); limb(a, x, y, s, [0, -38, 28, -49], 'bd'); limb(a, x, y, s, [0, -56, 20, -66], 'bd');
  crown(a, x, y, s, [[-24, -46, 25, 8, 1], [26, -52, 27, 9], [0, -53, 18, 7], [-24, -69, 24, 8, 1], [20, -74, 26, 9], [-4, -72, 16, 7], [2, -91, 25, 9, 1], [-15, -88, 12, 6]], c);
};
/** Phượng: thân chẻ đôi, tán dù rộng và dẹt, hoa thành vài mảng. */
const phuong = (a, x, y, s = 1, bloom = true) => {
  a.P('b', x - 5 * s, y, x - 3 * s, y - 36 * s, x + 3 * s, y - 36 * s, x + 5 * s, y).P('bd', x + 1 * s, y, x + 1 * s, y - 34 * s, x + 3 * s, y - 36 * s, x + 5 * s, y);
  limb(a, x, y, s, [-1, -33, -16, -52, -34, -62], 'b', 4); limb(a, x, y, s, [1, -33, 14, -50, 34, -60], 'bd', 4); limb(a, x, y, s, [0, -40, 2, -64], 'bd', 3);
  crown(a, x, y, s, [[-44, -62, 20, 8], [44, -60, 21, 8], [-24, -70, 26, 11, !bloom], [24, -69, 27, 11], [0, -76, 26, 11, !bloom], [-56, -57, 9, 5], [58, -56, 9, 5]], LEAF);
  if (bloom) for (const [u, v, rx, ry, l] of [[-28, -77, 18, 5, 1], [4, -84, 19, 6, 1], [34, -75, 15, 5], [-50, -66, 9, 3]]) { tuft(a, 'm', x + u * s, y + v * s, rx * s, ry * s); if (l) a.R('ml', Math.round(x + (u - 11) * s), Math.round(y + (v - 4) * s), Math.round(rx * 0.75 * s), 3); }
};
/** Sấu: tán cao và đặc, nhiều cụm chồng. */
const sau = (a, x, y, s = 1, c = LEAF, k = ['b', 'bd']) => {
  trunk(a, x, y, s, 50, k);
  crown(a, x, y, s, [[-20, -48, 17, 11], [20, -49, 18, 12], [0, -50, 17, 11], [-26, -62, 13, 10], [27, -65, 12, 10], [-12, -68, 18, 13, 1], [13, -71, 18, 13], [0, -84, 17, 11, 1], [-34, -54, 6, 5], [35, -56, 6, 5], [11, -92, 7, 5]], c);
};
// ───── Tường, cửa, sàn
/** Tường quanh các ô cửa [x, rộng]; vẽ sau cảnh ngoài. */
const walls = (a, list, y0, y1, c = 'w') => { a.R(c, 0, 0, 480, y0).R(c, 0, y1, 480, 214 - y1); let x = 0; for (const [u, w] of list) { a.R(c, x, y0, u - x, y1 - y0); x = u + w; } a.R(c, x, y0, 480 - x, y1 - y0); };
/** Bóng trần và một đường gờ. */
const cornice = (a, y = 24) => a.R('wd', 0, 0, 480, y - 4).R('wl', 0, y - 4, 480, 3).R('wd', 0, y - 1, 480, 2);
/** Chân tường quét màu khác, một nét gờ. */
const dado = (a, y = 182) => a.R('f', 0, y, 480, 214 - y).R('fl', 0, y, 480, 3).R('fd', 0, y + 3, 480, 2);
/** Sàn gạch bông: hai hàng ô lệch, chênh nhau rất ít. */
const floor = (a) => { a.R('g', 0, 214, 480, 56).N(12, 1, 40, 0, () => a.P('gl', 4, 216, 24, 216, 18, 224, -2, 224).P('gl', 18, 224, 38, 224, 28, 237, 8, 237)); a.R('gd', 0, 212, 480, 3); };
/** Cửa khoét vào tường dày: má trái và mặt trên khuất, má phải bắt nắng, bệ có bóng. n: số cánh. */
const opening = (a, x, y, w, hh, n = 2) => {
  a.R('wl', x - 6, y - 6, w + 12, 6).R('wl', x - 6, y, 6, hh).R('wl', x + w, y, 6, hh).R('wd', x + w + 6, y, 3, hh + 4);
  a.R('wd', x, y, w, 5).R('wd', x, y, 5, hh).R('wl', x + w - 4, y + 5, 4, hh - 5);
  for (let i = 1; i < n; i++) a.R('wl', x + Math.round((i * w) / n) - 1, y + 5, 3, hh - 5).R('wd', x + Math.round((i * w) / n) + 2, y + 5, 2, hh - 5);
  a.R('wl', x - 10, y + hh, w + 20, 5).R('wd', x - 8, y + hh + 5, w + 20, 5);
};
/** Cánh cửa chớp mở áp vào tường: một tấm, hai ô nan, bóng đổ xuống phải. */
const shutter = (a, x, y, w, hh) => {
  a.R('wd', x + 5, y + 5, w, hh).R('s', x, y, w, hh).R('sl', x, y, w, 3).R('sl', x, y, 3, hh).R('sd', x + w - 3, y, 3, hh);
  const k = Math.round((hh - 14) / 2);
  for (const v of [y + 6, y + 8 + k]) a.N(1, Math.floor(k / 6), 0, 6, () => a.R('sd', x + 6, v + 1, w - 12, 2));
};
/** Nắng rọi qua cửa xuống chân tường và sàn, ngả phải. */
const beam = (a, x, w) => { for (const [u, v] of [[0, 0.46], [0.54, 1]]) a.P('fl', x + w * u, 187, x + w * v, 187, x + w * v + 13, 212, x + w * u + 13, 212).P('glow', x + w * u + 14, 215, x + w * v + 14, 215, x + w * v + 40, 270, x + w * u + 40, 270); };
/** Phòng có cửa sổ [x, rộng]; out vẽ cảnh ngoài. */
const room = (a, wins, y0, y1, out, { n = 2, tone, lit = true } = {}) => { sky(a, tone); out(a); walls(a, wins, y0, y1); cornice(a); dado(a); floor(a); for (const [x, w] of wins) opening(a, x, y0, w, y1 - y0, n); if (lit) for (const [x, w] of wins) beam(a, x + 8, w - 16); };
/** Mảng tường khuất nắng: một hình thang lớn, mép ngả theo hướng nắng. */
const shade = (a, x, w, y = 25, y1 = 182) => a.P('wd', x, y, x + w, y, x + w + (y1 - y) * 0.45, y1, x, y1);
// ───── Vật lớn: khối hộp ba mặt
/** Khối hộp: mặt trước, má phải khuất nắng, mặt trên bắt nắng nếu thấp hơn tầm mắt. */
const block = (a, x, y, w, hh, d = 9, top = true, [o, l, k] = ['o', 'ol', 'od']) => { if (top) a.P(l, x, y, x + d, y - d / 2, x + w + d, y - d / 2, x + w, y); a.P(k, x + w, y, x + w + d, y - (top ? d / 2 : -d / 2), x + w + d, y + hh - d / 2, x + w, y + hh).R(o, x, y, w, hh); return a.R(l, x, y, w, 2); };
const table = (a, x, w, y = 202) => { a.R('od', x + w - 1, y + 2, 5, 232 - y).R('od', x + 9, y + 2, 4, 230 - y).R('o', x + 3, y + 2, 5, 234 - y).R('o', x + w - 9, y + 2, 5, 234 - y); a.P('ol', x, y - 2, x + 8, y - 7, x + w + 8, y - 7, x + w, y - 2).R('o', x, y - 2, w, 6).P('od', x + w, y - 2, x + w + 8, y - 7, x + w + 8, y, x + w, y + 4); };
/** Chậu cây lá dài. */
const pot = (a, x, y = 236, s = 1) => {
  for (const [u, v, c] of [[24, -46, 'qd'], [16, -58, 'qd'], [-22, -48, 'q'], [-13, -61, 'q'], [2, -66, 'q'], [-28, -34, 'ql']]) a.P(c, x - 3 * s, y - 20 * s, x + u * 0.42 * s, y + (v - 5) * s, x + u * s, y + (v + 4) * s, x + (u * 0.5 + 4) * s, y + (v + 11) * s, x + 3 * s, y - 20 * s);
  a.P('r', x - 13 * s, y - 21 * s, x + 13 * s, y - 21 * s, x + 9 * s, y, x - 9 * s, y).P('rd', x + 4 * s, y - 21 * s, x + 13 * s, y - 21 * s, x + 9 * s, y, x + 3 * s, y).R('rl', x - 14 * s, y - 23 * s, 28 * s, 4 * s);
};
/** Cành lá ở góc trên, gần mắt nhất. */
const branch = (a, x, flip = 1) => crown(a, x, 6, 1, [[0, 0, 34, 12], [-28 * flip, 2, 22, 10], [26 * flip, 6, 20, 9], [-46 * flip, -2, 14, 8, 1], [8 * flip, 11, 18, 8], [38 * flip, 14, 9, 6]], ['qd', 'q', 'ql']);
/** Đèn chao sắt treo trần. */
const lamp = (a, x, y) => a.R('od', x - 1, 0, 2, y).P('o', x - 5, y, x + 5, y, x + 16, y + 12, x - 16, y + 12).P('od', x + 1, y, x + 5, y, x + 16, y + 12, x + 5, y + 12).R('glow', x - 9, y + 12, 18, 3);
/** Nửa vòm: các điểm từ chân tới đỉnh. side -1 trái, 1 phải. */
const half = (cx, r, ys, ry, yb, side) => { const p = [cx + side * r, yb, cx + side * r, ys]; for (let i = 1; i <= 16; i++) { const q = (i / 16) * Math.PI / 2; p.push(Math.round((cx + side * r * Math.cos(q)) * 10) / 10, Math.round((ys - ry * Math.sin(q)) * 10) / 10); } return p; };
const back = (p) => { const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; };
/** Vòm cuốn trong tường dày: má trái và lòng vòm khuất nắng, má phải sáng, một gờ quanh vòm. */
const arch = (a, cx, r, ys, yb, ry = r) => {
  for (const s of [-1, 1]) a.P('w', ...half(cx, r, ys, ry, yb, s), cx, 0, cx + s * 120, 0, cx + s * 120, yb);
  const [L, R] = [half(cx, r, ys, ry, yb, -1), half(cx, r, ys, ry, yb, 1)];
  a.P('wd', ...L, ...back(half(cx + 4, r - 5, ys + 3, ry - 4, yb, -1))).P('wd', ...R.slice(8), ...back(half(cx + 4, r - 5, ys + 3, ry - 4, yb, 1).slice(8)));
  a.R('wl', cx + r - 6, ys + 4, 6, yb - ys - 4);
  for (const [p, q] of [[L, half(cx, r + 6, ys, ry + 6, yb, -1)], [R, half(cx, r + 6, ys, ry + 6, yb, 1)]]) a.P('wl', ...p, ...back(q));
};
/** Lan can bệ xi măng, con tiện thưa. */
const rail = (a, x, w, y = 176) => { a.R('wd', x, y + 6, w, 32); for (let u = x + 5; u + 8 <= x + w; u += 16) a.R('w', u, y + 8, 8, 26).E('wl', u + 3.5, y + 21, 3.5, 8); a.R('wl', x, y, w, 6).R('wd', x, y + 6, w, 2).R('w', x, y + 32, w, 6); };

/** Đèn vách đêm: quầng ấm hai bậc trên tường, chao và bóng. */
const sconce = (a, x, y, r = 34) => a.E('wl', x, y + 8, r, r * 0.86).E('glow', x, y + 8, r * 0.56, r * 0.5).R('od', x - 2, y - 12, 4, 8).P('od', x - 4, y - 5, x + 4, y - 5, x + 9, y + 2, x - 9, y + 2).R('lamp', x - 6, y + 2, 12, 4);
/** Trời rạng sáng: hồng, cam, vàng nhạt. */
const DAWN = ['p', 'k', 'kl'];
const T = {
  archive: { night: 'Kho lưu trữ đêm trăng: cửa chớp mở ra trời chàm và dãy nhà còn sáng đèn, hai đèn vách ấm.', lamps: [[72, 60, 28], [430, 92]],
    note: ['Kho lưu trữ: cửa sổ lớn mở cánh chớp xanh, ngoài kia mái ngói và một cây bàng; tường nửa nắng nửa khuất.', 'Kệ hồ sơ gỗ và bàn đọc có đèn.'],
    far: (a) => { room(a, [[176, 160]], 48, 160, () => { sun(a, 212, 80); cloud(a, 268, 74, 46); hall(a, 150, 150, 140); bang(a, 300, 180, 1.05); }); shutter(a, 136, 44, 30, 118); shutter(a, 348, 44, 30, 118); shade(a, 0, 40); },
    mid: (a) => { block(a, 30, 92, 104, 144, 12, false); for (const [y, l] of [[98, [30, 22, 34]], [132, [40, 20]], [166, [24, 34, 26]], [200, [34, 28]]]) { a.R('od', 36, y, 92, 29); let x = 38; for (const [i, w] of l.entries()) { a.R(i % 2 ? 'ol' : 'o', x, y + 7 + (i % 2) * 3, w - 2, 22 - (i % 2) * 3); x += w; } } table(a, 366, 90); a.R('od', 430, 176, 3, 20).P('s', 418, 178, 424, 166, 440, 166, 446, 178).P('sd', 434, 166, 440, 166, 446, 178, 438, 178).R('glow', 422, 178, 20, 3).R('od', 424, 194, 15, 3); a.R('hl', 378, 189, 30, 6).R('hd', 378, 192, 30, 2); },
    near: (a) => lamp(a, 296, 26) },
  t1: { night: 'Hành lang vòm đêm trăng: trăng tròn trên mái ngói, các lớp học còn sáng đèn, đèn vách ấm trên cột.', lamps: [[0, 84, 24], [240, 84, 24], [480, 84, 24]],
    note: ['Hành lang vòm nhìn ra sân trường: dãy nhà vàng mái ngói, cây phượng, nắng đổ xuống sàn gạch bông.', 'Trống trường trên giá và một chậu cây.'],
    far: (a) => { sky(a); sun(a, 330, 86); cloud(a, 58, 78, 60); hall(a, -20, 520, 144, 34); a.R('hor', 0, 196, 480, 20); phuong(a, 126, 206, 1.2); sau(a, 420, 204, 0.95); for (const x of [120, 360]) { arch(a, x, 98, 122, 214, 74); rail(a, x - 98, 196); } a.R('wd', 0, 0, 480, 16).R('wl', 0, 16, 480, 3); for (const x of [0, 240, 480]) a.R('wl', x - 22, 118, 44, 5).R('wd', x - 22, 123, 44, 3).R('wd', x + 12, 126, 10, 88); floor(a); for (const x of [58, 298]) a.P('glow', x, 215, x + 140, 215, x + 178, 270, x + 38, 270); },
    // Trống trường nhỏ, nằm trên giá thấp cạnh cột: giá vẽ trước và nằm hẳn dưới thân trống, không thanh nào cắt ngang mặt trống.
    mid: (a) => { a.R('od', 40, 219, 5, 17).R('od', 70, 219, 5, 17).R('o', 36, 215, 44, 5).R('ol', 36, 215, 44, 1).R('od', 36, 219, 44, 1).E('od', 68, 196, 19, 19).R('o', 48, 177, 20, 39).R('ol', 48, 177, 20, 2).R('od', 48, 213, 20, 3).E('o', 48, 196, 18, 19).E('od', 48, 196, 16, 17).E('hl', 48, 196, 14, 15).E('h', 50, 198, 11, 12); pot(a, 430); },
    near: (a) => { branch(a, 470); branch(a, -10); } },
  hamic: { note: ['Phòng câu lạc bộ đêm muộn: đèn vàng tỏa trên tường, cửa sổ thấy trăng, tán cây và dãy nhà còn hai ô sáng.', 'Tủ sách và bàn đặt máy ghi băng.'],
    far: (a) => hamic(a, false), dawn: (a) => hamic(a, true), dawnNote: 'Phòng câu lạc bộ lúc rạng sáng: đèn đã tắt, mặt trời lên sau mái nhà, nắng hồng trải trên tường và sàn.',
    mid: (a) => { block(a, 22, 88, 84, 148, 11, false); for (const [y, l] of [[95, [30, 24]], [130, [22, 40]], [165, [38, 20]], [200, [26, 30]]]) { a.R('od', 28, y, 72, 30); let x = 30; for (const [i, w] of l.entries()) { a.R(i % 2 ? (y === 130 ? 'm' : 'f') : 'ol', x, y + 8 + (i % 2) * 4, w - 2, 22 - (i % 2) * 4); x += w; } } table(a, 178, 104); block(a, 198, 164, 62, 32, 8, true, ['f', 'fl', 'fd']); for (const x of [215, 243]) a.E('fd', x, 179, 10).E('fl', x, 179, 4); } },
  cache: { night: 'Thư phòng đêm trăng: hai cửa vòm trời chàm, đèn vách ấm.', lamps: [[194, 84, 26], [286, 84, 26]],
    note: ['Kho nhớ như một thư phòng xanh: hai cửa vòm cao đầy nắng, cây và mây.', 'Tủ ngăn kéo lớn và một chiếc ghế.'],
    far: (a) => { sky(a); sun(a, 88, 78); cloud(a, 340, 66, 50); sau(a, 122, 192, 1.0); bang(a, 384, 196, 1.15); for (const x of [102, 376]) { const [u, v] = [x - 46, x + 46]; for (const s of [-1, 1]) a.P('w', ...half(x, 46, 74, 38, 178, s), x, 0, x + s * 60, 0, x + s * 60, 178); a.P('wd', ...half(x, 46, 74, 38, 178, -1), ...back(half(x + 4, 43, 78, 36, 178, -1))).R('wl', v - 5, 74, 5, 104).R('w', x - 60, 178, 120, 10).R('wl', u - 6, 178, 104, 5).R('wd', u - 4, 183, 104, 4).R('wl', x - 1, 38, 3, 140).R('wd', x + 2, 40, 2, 138).R('wl', u, 98, 92, 3); for (const [p, q] of [[half(x, 46, 74, 38, 178, -1), half(x, 52, 74, 44, 178, -1)], [half(x, 46, 74, 38, 178, 1), half(x, 52, 74, 44, 178, 1)]]) a.P('wl', ...p, ...back(q)); } a.R('w', 0, 0, 42, 214).R('w', 162, 0, 154, 214).R('w', 436, 0, 44, 214).R('w', 0, 187, 480, 27); cornice(a, 20); a.R('wd', 226, 21, 28, 161).R('wl', 226, 21, 5, 161); dado(a, 188); floor(a); beam(a, 66, 74); beam(a, 340, 74); },
    mid: (a) => { block(a, 184, 118, 112, 118, 12, false); for (const x of [190, 243]) for (const y of [125, 162, 199]) a.R('od', x, y, 48, 32).R('ol', x, y, 48, 2).R('o', x + 2, y + 2, 44, 28).R('hl', x + 15, y + 8, 18, 7).R('od', x + 20, y + 19, 8, 4); a.R('od', 426, 162, 5, 72).R('od', 452, 202, 5, 32).R('o', 420, 162, 6, 74).R('o', 446, 202, 6, 34).P('ol', 420, 200, 428, 195, 460, 195, 452, 200).R('o', 420, 200, 32, 5).R('ol', 420, 162, 6, 3); } },
  signal: { night: 'Phòng máy đêm trăng: phố mái ngói sáng đèn dưới trăng tròn, hai đèn vách ấm.', lamps: [[78, 60, 28], [454, 92, 20]],
    note: ['Phòng máy tầng cao: cửa kính dài thấy trời, mái ngói phố, cột ăng-ten và ngọn cây.', 'Tủ máy băng cuộn và bàn máy.'],
    far: (a, dawn) => { room(a, [[140, 232]], 48, 158, () => { if (dawn) { a.R('pl', 236, 72, 60, 4).R('pl', 300, 60, 50, 4); sun(a, 286, 126, 15); } else { sun(a, 330, 84); cloud(a, 238, 74, 54); } a.P('bl', 205, 164, 213, 56, 217, 56, 225, 164, 219, 164, 215, 92, 211, 164).R('bl', 207, 118, 16, 3).R('bl', 210, 88, 10, 3).E('b', 221, 82, 6, 8).E('hl', 219, 82, 4, 6); hall(a, 232, 74, 146, 24); hall(a, 128, 66, 150, 24); sau(a, 330, 196, 1.0); }, { n: 3, tone: dawn ? DAWN : undefined }); a.R('wd', 408, 25, 24, 157).R('wl', 408, 25, 4, 157); shade(a, 0, 36); },
    dawn: (a) => T.signal.far(a, true), dawnNote: 'Phòng máy lúc rạng sáng: trời hồng cam, mặt trời lên sau mái phố.',
    mid: (a) => { block(a, 30, 98, 88, 138, 12, false); a.R('od', 36, 105, 76, 58).E('ol', 56, 134, 15).E('ol', 92, 134, 15).E('o', 57, 135, 11).E('o', 93, 135, 11).E('od', 56, 134, 4).E('od', 92, 134, 4).R('od', 36, 172, 76, 9).R('ol', 36, 190, 76, 34).R('o', 38, 192, 74, 32); a.P('ol', 370, 192, 384, 172, 462, 172, 454, 192).P('od', 454, 192, 462, 172, 462, 232, 454, 236).R('o', 370, 192, 84, 44).R('od', 392, 178, 54, 8).R('ol', 370, 192, 84, 3); } },
  class1993: { note: ['Lớp học nhà cấp bốn: vôi vàng, chân tường quét ve xanh, cửa gỗ mở hai cánh ra cây phượng.', 'Bảng để trống trên giá và một bộ bàn ghế.'],
    far: (a) => { room(a, [[72, 124]], 62, 164, () => { sun(a, 104, 92); hall(a, 60, 90, 148, 28); phuong(a, 158, 184, 0.95); }); shutter(a, 34, 58, 28, 108); shutter(a, 208, 58, 28, 108); for (const x of [308, 366]) a.P('wl', x, 60, x + 44, 60, x + 92, 176, x + 48, 176); },
    mid: (a) => { a.P('od', 268, 236, 282, 168, 288, 168, 275, 236).P('od', 372, 236, 358, 168, 352, 168, 365, 236).R('od', 256, 96, 136, 84).R('ol', 252, 92, 136, 84).R('o', 252, 95, 136, 81).R('sd', 258, 100, 124, 68).P('s', 258, 100, 330, 100, 296, 168, 258, 168).R('ol', 268, 174, 104, 4); table(a, 408, 58, 208); a.R('o', 398, 216, 5, 20).R('ol', 392, 212, 20, 4); },
    near: (a) => a.R('o', 0, 9, 480, 5).R('od', 0, 14, 480, 3) },
  print1995: { note: ['Xưởng in ban ngày: cửa kính nhiều ô nhìn ra sân, mái ngói và cây sấu.', 'Máy in bánh đà và chồng giấy.'],
    far: (a) => { room(a, [[190, 184]], 50, 162, () => { sun(a, 340, 86); hall(a, 170, 220, 142, 32); sau(a, 252, 188, 1.1); }, { n: 4 }); a.R('wd', 416, 25, 26, 157).R('wl', 416, 25, 4, 157); shade(a, 0, 60); },
    mid: (a) => { block(a, 40, 142, 124, 94, 12); a.P('o', 84, 138, 96, 108, 146, 108, 152, 138).P('od', 146, 108, 156, 104, 163, 134, 152, 138).P('ol', 96, 108, 106, 104, 156, 104, 146, 108); a.E('od', 80, 196, 31).E('ol', 78, 194, 30).E('od', 79, 195, 24).P('ol', 76, 170, 81, 170, 81, 220, 76, 220).P('ol', 54, 192, 104, 192, 104, 197, 54, 197).E('ol', 78, 194, 7); a.R('od', 120, 156, 34, 24).R('ol', 120, 180, 40, 4); block(a, 396, 196, 54, 32, 10, true, ['h', 'hl', 'hd']); a.R('hd', 396, 206, 54, 2).R('hd', 396, 217, 54, 2).R('od', 390, 228, 74, 8); },
    near: (a) => lamp(a, 120, 22) },
  farewell1995: { note: ['Hội trường chia tay trong nắng chiều: màn nhung vén hai bên, cửa cao thấy mặt trời thấp sau mái nhà.', 'Bàn đặt máy cát-xét, lọ hoa và một ghế.'],
    far: (a) => { room(a, [[312, 130]], 50, 168, () => { sun(a, 356, 122, 15); a.R('kl', 300, 104, 44, 4).R('kl', 380, 92, 50, 4); hall(a, 290, 110, 150, 28); phuong(a, 420, 196, 1.0, false); }, { tone: ['k', 'k', 'kl'] }); a.R('wd', 50, 52, 188, 152).R('w', 58, 62, 172, 142).P('wl', 92, 70, 138, 70, 172, 196, 126, 196).P('wl', 146, 70, 192, 70, 226, 196, 180, 196); for (const [x, d] of [[34, 1], [254, -1]]) { a.P('od', x, 50, x + 54 * d, 50, x + 34 * d, 124, x + 25 * d, 146, x + 28 * d, 206, x, 206).P('o', x, 50, x + 46 * d, 50, x + 28 * d, 124, x + 20 * d, 144, x + 22 * d, 206, x, 206).P('ol', x + 8 * d, 50, x + 20 * d, 50, x + 13 * d, 124, x + 11 * d, 206, x + 5 * d, 206).R('hl', d > 0 ? x : x - 22, 142, 22, 4); } a.R('o', 28, 36, 232, 18).R('ol', 28, 36, 232, 3).R('od', 28, 50, 232, 4).R('gl', 24, 204, 242, 5).R('gd', 24, 209, 242, 8); },
    mid: (a) => { block(a, 230, 194, 84, 42, 10); block(a, 240, 168, 50, 24, 7, true, ['r', 'rl', 'rd']); for (const x of [253, 277]) a.E('rd', x, 181, 8).E('rl', x, 181, 3); a.P('cl', 300, 178, 311, 178, 309, 192, 302, 192).E('td', 306, 172, 10, 7).E('t', 304, 170, 8, 6).E('ml', 300, 164, 5).E('m', 311, 164, 5); a.R('bd', 418, 160, 5, 74).R('bd', 442, 202, 5, 32).R('b', 412, 160, 6, 76).R('b', 436, 200, 6, 36).P('bl', 412, 198, 420, 193, 450, 193, 442, 198).R('b', 412, 198, 30, 5); } },
  gt: { note: ['Sân thượng nối hai nhà học: mái vòm cong như một đồ thị, khe lấy sáng dài ngắn theo đường cong; ngoài lan can uốn cong là mái ngói, đài quan sát và ngọn cây trong nắng.', 'Bồn cây bàng, kính thiên văn trên giá, buồng thang mái cong mở cửa.'],
    far: (a) => {
      sky(a, ['w', 'wl', 'hor'], 100, 146); sun(a, 322, 96, 15); cloud(a, 96, 104, 66);
      // chân trời: vài khối nhà rất nhạt, rồi dãy mái ngói và đài quan sát, rồi ngọn cây
      for (const [x, w, y] of [[34, 34, 138], [76, 26, 126], [190, 30, 132], [352, 28, 124], [392, 40, 136]]) a.R('cd', x, y, w, 60);
      hall(a, 20, 176, 160, 30); hall(a, 330, 132, 164, 28);
      a.E('c', 266, 150, 27, 25).R('h', 236, 150, 60, 50).R('hd', 236, 150, 60, 4).R('hd', 280, 154, 16, 46).P('cd', 262, 126, 270, 126, 276, 149, 266, 149);
      for (const [x, r] of [[46, 30], [112, 24], [206, 28], [312, 26], [436, 30]]) a.E('td', x, 194, r, 15).E('t', x - 3, 190, r * 0.88, 12);
      // mái vòm: y(x) là một parabol, chân vòm tựa lên trụ ở mép ảnh nên lặp ngang liền mạch
      const y = (x) => Math.round(30 + 70 * ((x - 240) / 240) ** 2); const roof = (d) => { const p = []; for (let x = 0; x <= 480; x += 12) p.push(x, y(x) + d); return [0, 0, ...p, 480, 0]; };
      a.P('fd', ...roof(9)).P('fl', ...roof(5)).P('f', ...roof(0));
      for (let x = 20; x < 460; x += 40) { const h = Math.min(y(x), y(x + 28)) - 8; if (h > 16) a.R('fl', x + 6, 12, 28, h - 12); }
      for (const x of [120, 360]) a.R('fl', x - 3, y(x) + 5, 4, 186 - y(x)).R('fd', x + 1, y(x) + 5, 3, 186 - y(x));
      // lan can: mặt trên võng nhẹ giữa hai trụ
      const r = (x) => Math.round(184 - 10 * ((x - 240) / 240) ** 2); const top = (d) => { const p = []; for (let x = 0; x <= 480; x += 16) p.push(x, r(x) + d); return [...p, 480, 214, 0, 214]; };
      a.P('fl', ...top(0)).P('fd', ...top(5)).P('f', ...top(8));
      for (const x of [0, 480]) a.R('f', x - 18, 90, 36, 124).R('fl', x - 18, 90, 5, 124).R('fd', x + 10, 90, 8, 124);
      floor(a); a.P('glow', 176, 215, 330, 215, 384, 270, 206, 270);
    },
    mid: (a) => {
      bang(a, 86, 220, 1.05); block(a, 54, 214, 62, 22, 9, true, ['f', 'fl', 'fd']);
      // kính thiên văn
      a.P('od', 232, 186, 236, 186, 224, 236, 219, 236).P('od', 236, 186, 240, 186, 254, 236, 249, 236).R('o', 234, 184, 4, 52).P('o', 212, 187, 254, 163, 260, 174, 218, 198).P('ol', 212, 187, 254, 163, 256, 167, 214, 191).P('od', 252, 161, 258, 158, 267, 175, 261, 178);
      // buồng thang: khối nhỏ, mái là nửa vòm
      const dome = (c, k, d) => { const p = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; p.push(382 + u * k + d, 146 - 24 * (1 - u * u)); } a.P(c, ...p); };
      a.R('od', 424, 146, 12, 90); dome('od', 46, 10); dome('ol', 46, 0); a.R('o', 340, 146, 84, 90).R('od', 336, 144, 100, 3).R('ol', 336, 141, 92, 4);
      a.R('od', 356, 162, 48, 74).R('glow', 361, 162, 43, 74).R('hor', 361, 162, 43, 22); for (let i = 0; i < 4; i++) a.R('fl', 361 + i * 10, 226 - i * 11, 43 - i * 10, 3).R('f', 361 + i * 10, 229 - i * 11, 43 - i * 10, 8);
    } },
  ds: { note: ['Giếng trời triển lãm: vách kính lưới ô đều và trần kính, ngoài kia sân cỏ, dãy nhà mái ngói, cây sấu; nắng qua lưới in thành ô xiên trên sàn.', 'Khối lập phương ghép trên bệ, ghế băng, chậu cây.'],
    far: (a) => {
      sky(a, undefined, 96, 130); sun(a, 150, 88, 14); cloud(a, 262, 80, 58); hall(a, 60, 360, 150, 32); a.R('t', 0, 180, 480, 10).R('tl', 0, 180, 480, 3); sau(a, 352, 186, 0.95);
      // trần kính: các ô hình thang chụm vào trong
      a.R('w', 0, 0, 480, 40); const up = (x) => Math.round(240 + (x - 240) * 1.22);
      for (let i = 0; i < 6; i++) { const [u, v] = [48 + i * 64, 112 + i * 64]; a.P(i % 2 ? 'skm' : 'hor', up(u) + 4, 10, up(v) - 4, 10, v - 3, 32, u + 3, 32); }
      a.R('wl', 0, 36, 480, 5).R('wd', 0, 41, 480, 4);
      // vách kính lưới
      for (let i = 0; i <= 6; i++) a.R('wl', 46 + i * 64, 45, 4, 141).R('wd', 50 + i * 64, 45, 2, 141);
      for (const y of [90, 136]) a.R('wl', 48, y, 384, 4).R('wd', 48, y + 4, 384, 2);
      for (const x of [0, 480]) a.R('w', x - 46, 41, 92, 145).R('wd', x - 24, 41, 48, 145).R('wl', x - 24, 41, 5, 145); a.R('wd', 0, 41, 480, 4);
      dado(a, 184); a.R('g', 0, 214, 480, 56);
      // sàn ô vuông, xiên một độ cho cả ba hàng
      for (const [y0, y1, k] of [[215, 222, 0], [222, 236, 1], [236, 270, 0]]) a.N(6, 1, 80, 0, () => { const s = (y) => (y - 215) * 0.8; const x = k * 40 - 40; a.P('gl', x + s(y0), y0, x + 40 + s(y0), y0, x + 40 + s(y1), y1, x + s(y1), y1); });
      a.R('gd', 0, 212, 480, 3);
      // nắng qua lưới: cùng những ô ấy, bị kéo xiên
      for (let i = 1; i < 5; i++) for (const [y0, y1] of [[189, 212]]) { const s = (y) => (y - 187) * 0.9; const x = 40 + i * 64; a.P('fl', x + s(y0), y0, x + 52 + s(y0), y0, x + 52 + s(y1), y1, x + s(y1), y1); }
      for (let i = 1; i < 5; i++) for (const [y0, y1] of [[216, 228], [232, 270]]) { const s = (y) => (y - 187) * 0.9; const x = 40 + i * 64; a.P('glow', x + s(y0), y0, x + 52 + s(y0), y0, x + 52 + s(y1), y1, x + s(y1), y1); }
    },
    mid: (a) => {
      const U = 20; const cube = (x, y) => a.P('ol', x, y - U / 2, x + U, y, x, y + U / 2, x - U, y).P('o', x - U, y, x, y + U / 2, x, y + U * 1.6, x - U, y + U * 1.1).P('od', x + U, y, x, y + U / 2, x, y + U * 1.6, x + U, y + U * 1.1);
      block(a, 58, 206, 100, 30, 12, true, ['f', 'fl', 'fd']); cube(113, 138); cube(93, 170); cube(133, 170);
      a.R('fd', 246, 222, 6, 14).R('fd', 312, 222, 6, 14); block(a, 236, 214, 88, 8, 4, true, ['f', 'fl', 'fd']);
      pot(a, 416);
    } },
  xs: { note: ['Giảng đường: cửa sổ lớn, trên tường vệt nắng hình quả chuông, ba bậc ghế gỗ.', 'Bảng thả bi và bàn đặt hòm phiếu.'],
    far: (a) => { room(a, [[318, 126]], 42, 130, () => { sun(a, 350, 74); hall(a, 300, 90, 118, 26); bang(a, 414, 152, 0.85); }, { lit: false }); for (let x = 12; x < 296; x += 4) { const y = Math.round(104 * Math.exp(-(((x - 152) / 56) ** 2))); if (y > 2) a.R('wl', x, 160 - y, 4, y); } for (const [i, y] of [156, 176, 196].entries()) { a.R('f', 0, y, 480, 24).R('fl', 0, y, 480, 4).R('fd', 0, y + 15, 480, 9); for (let x = 20 - i * 8; x < 480; x += 80) a.R('fd', x, y + 4, 4, 12); } a.P('fl', 356, 160, 440, 160, 462, 212, 378, 212); floor(a); a.P('glow', 380, 215, 464, 215, 480, 246, 480, 270, 406, 270); },
    mid: (a) => { a.R('od', 62, 212, 6, 24).R('od', 150, 212, 6, 24); block(a, 52, 96, 108, 118, 9, false); a.R('od', 58, 102, 96, 106).R('ol', 61, 105, 93, 103); [1, 2, 4, 5, 4, 2, 1].forEach((v, i) => a.R('o', 64 + i * 13, 208 - v * 13, 10, v * 13).R('od', 72 + i * 13, 208 - v * 13, 2, v * 13)); a.E('halo', 108, 119, 5); table(a, 354, 92); block(a, 378, 160, 44, 36, 8, true, ['f', 'fl', 'fd']); a.R('od', 390, 157, 26, 3); } },
  t5: { night: 'Hội trường T5 đêm trăng: sân phượng và dãy nhà sáng đèn dưới trăng, đèn vách ấm trên cửa thang máy.', lamps: [[249, 68, 28]],
    note: ['Hội trường T5: vôi vàng, hai cửa lớn mở cánh chớp xanh ra sân có phượng và dãy nhà mái ngói.', 'Cửa thang máy và một chậu cây.'],
    far: (a) => { const W = [[46, 110], [330, 110]]; room(a, W, 50, 170, () => { sun(a, 402, 86); hall(a, -10, 500, 146, 30); phuong(a, 98, 200, 1.0); cloud(a, 336, 74, 48); sau(a, 356, 200, 0.8); }); for (const [x, w] of W) { shutter(a, x - 38, 46, 28, 126); shutter(a, x + w + 10, 46, 28, 126); } a.R('wd', 236, 25, 26, 157).R('wl', 232, 25, 5, 157); },
    mid: (a) => { block(a, 196, 112, 88, 124, 8, false, ['h', 'hl', 'hd']); a.R('od', 204, 122, 72, 114).R('o', 206, 124, 33, 112).R('o', 241, 124, 33, 112).R('ol', 206, 124, 3, 112).R('ol', 241, 124, 3, 112).R('halo', 230, 115, 20, 4); pot(a, 432); },
    near: (a) => branch(a, 470) },
};
/** Phòng HAMIC: đêm có đèn; bình minh thì cùng cửa sổ, trời và ánh sáng đổi. */
function hamic(a, dawn) {
  if (dawn) { sky(a, DAWN, 84, 112); a.R('pl', 300, 72, 58, 4).R('pl', 386, 60, 54, 4).R('halo', 330, 96, 90, 4); sun(a, 398, 120, 15); hall(a, 270, 116, 146, 28); a.R('hd', 386, 150, 100, 60); sau(a, 326, 194, 1.0); } else {
    a.R('n', 0, 0, 480, 270).R('nl', 0, 112, 480, 100).E('nl', 398, 78, 24).E('sun', 398, 78, 12); a.R('n', 262, 140, 220, 60).P('n', 262, 140, 276, 126, 466, 126, 480, 140).R('glow', 372, 150, 12, 13).R('glow', 396, 150, 12, 13); sau(a, 326, 194, 1.0, ['nd', 'nd', 'nd'], ['nd', 'nd']);
  }
  walls(a, [[286, 154]], 48, 160, dawn ? 'w' : 'wd');
  if (dawn) a.P('wl', 92, 40, 210, 40, 262, 182, 144, 182); // nắng sớm trải trên tường
  else { a.E('w', 156, 112, 122, 80).E('wl', 160, 112, 78, 60); }
  cornice(a); dado(a); floor(a); opening(a, 286, 48, 154, 112, 2);
  a.R('sd', 159, 0, 2, 52).P('s', 152, 52, 168, 52, 184, 66, 136, 66).P('sd', 162, 52, 168, 52, 184, 66, 168, 66);
  if (dawn) beam(a, 294, 138); else { a.R('sun', 144, 66, 32, 4); a.P('fl', 96, 187, 224, 187, 236, 212, 84, 212).P('glow', 84, 215, 236, 215, 260, 270, 60, 270); }
}
const only = process.argv.slice(2).filter((s) => !s.startsWith('-'));
for (const [t, d] of Object.entries(T)) {
  if (only.length && !only.includes(t)) continue;
  const P = pal(t); const save = (l, note, fn) => { const a = layer(t, l, note, P); fn(a); a.save(); };
  save('far', d.note[0], d.far); save('mid', d.note[1], d.mid); if (d.dawn) save('far_dawn', d.dawnNote, d.dawn);
  const near = (a) => { d.near?.(a); const [k, m] = /^(cache|signal|gt|ds)$/.test(t) ? ['o', 'od'] : ['b', 'bd']; a.R(k, 0, 0, 480, 7).R(m, 0, 7, 480, 3); };
  save('near', 'Xà trần; có theme thêm cành lá hoặc một bóng đèn ở mép.', near);
  // Đêm sáng ấm: đúng hình ban ngày, tô bằng npal, thêm trăng, ô cửa sáng và đèn vách. Chưa bật trong game: xem docs/art/09.
  if (d.night) {
    const N = npal(t); const eve = (l, note, fn) => { const a = layer(t, `${l}_night`, note, l === 'mid' ? { ...N, ...c3(`eve.${t}.wall`, 'h') } : N); a.night = true; fn(a); a.save(); };
    eve('far', d.night, (a) => { d.far(a); for (const v of d.lamps) sconce(a, ...v); });
    eve('mid', `${d.note[1]} Bản đêm.`, d.mid); eve('near', 'Xà trần; có theme thêm cành lá hoặc một bóng đèn ở mép. Bản đêm.', near);
  }
  // gạch: mặt đứng trắng kẹp giữa hai nét tối, dưới là mặt bắt nắng, thân một màu, má phải khuất
  const G = { body: `c.bg.${t}.tile:0`, dark: `c.bg.${t}.tile:1`, hi: `c.bg.${t}.tile:2`, lip: 'c.scene.tube:2', ink: 'ink', rail: 'c.scene.metal:0', rh: 'c.scene.metal:2' };
  const s = new Art(`tile/${t}/solid`, 'nine', 'Khối ba sắc: mép trên trắng, dải bắt nắng, thân phẳng, đáy và má phải khuất; rất thưa mới có một viên gạch đậm hơn.', G);
  s.R('body', 0, 0, 48, 48).R('dark', 0, 0, 1, 48).R('dark', 46, 0, 2, 48).R('dark', 0, 45, 48, 3).R('dark', 0, 0, 48, 1).R('lip', 0, 1, 48, 2).R('hi', 0, 3, 48, 4); s.f.baseWeight = 40;
  s.variant(1, (v) => v.N(3, 3, 16, 16, () => v.R('dark', 3, 9, 10, 4))); s.save();
  const p = new Art(`tile/${t}/platform`, 'three', 'Bục phẳng: mép trên trắng, thân đậm, hai đầu bo.', G);
  p.R('ink', 0, 0, 48, 8).R('lip', 1, 1, 46, 2).R('body', 1, 3, 46, 4).R('dark', 1, 5, 46, 2); p.save();
  // khối cuốn được bằng tay quay: hai ray thép, viền mực, ba tấm
  const g = new Art(`tile/${t}/${t === 'archive' || t === 'cache' ? 'shelf' : 'shutter'}`, 'nine', 'Khối cuốn được: tấm phẳng lớn giữa hai ray thép có viền mực, thanh đáy có tay nắm.', G);
  g.R('hi', 0, 0, 48, 48).N(1, 3, 0, 16, () => g.R('body', 0, 14, 48, 2)).R('ink', 0, 0, 1, 48).R('ink', 47, 0, 1, 48).R('rail', 1, 0, 2, 48).R('rail', 45, 0, 2, 48).R('ink', 3, 0, 1, 48).R('ink', 44, 0, 1, 48);
  g.R('ink', 0, 40, 48, 1).R('rail', 0, 41, 48, 5).R('rh', 0, 41, 48, 1).R('ink', 0, 46, 48, 2).R('ink', 9, 43, 30, 1); g.save();
}
