/**
 * Hình riêng của Trang Riêng (docs/design/tuyet_ky_nhot.md §6.5): nền, sàn, mảnh, tấm giáp. Nhóm `rieng` của gfx:gen.
 * Chỉ ghi vào shapes/bg/rieng, shapes/tile/rieng và rigs/prop/prop.nhot.*. Hình nền: src/render/nhot.ts xếp lớp và vẽ thêm lưới của đề.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { Art } from '../tiles/lib.mjs';

const ROOT = `${process.env['GFX_OUT'] ?? resolve(import.meta.dirname, '../../..')}/assets/gfx/`;
const put = (file, data) => {
  mkdirSync(dirname(ROOT + file), { recursive: true });
  const parts = data.parts.map((p) => `    ${JSON.stringify(p)}`).join(',\n');
  const { parts: _, ...rest } = data;
  writeFileSync(ROOT + file, `${JSON.stringify(rest, null, 1).slice(0, -2)},\n "parts": [\n${parts}\n ]\n}\n`);
};
const R = (c, x, y, w, h) => ({ t: 'rect', c, x, y, w, h });
const P = (c, ...p) => ({ t: 'poly', c, p });
const shape = (key, render, note, pal, extra) => new Art(key, render, note, pal, extra);

// Đại số: lưới ô to rất nhạt, bốn khung lớn đứng hai bên. Giữa để trống cho lưới của đề, góc trên phải để trống cho bảng.
const w = { w: 'c.bg.ds.wall:0', wl: 'c.bg.ds.wall:1', wd: 'c.bg.ds.wall:2', f: 'c.bg.ds.low:0', fl: 'c.bg.ds.low:1', fd: 'c.bg.ds.low:2', g: 'c.bg.ds.floor:0', gd: 'c.bg.ds.floor:2' };
const far = shape('bg/rieng/ds_far', 'layer', 'Trang giấy của cõi Đại số: ô to gần như chìm, chân tường một dải.', { w: w.w, wl: w.wl, g: w.g, gd: w.gd }, { parallax: 0 });
far.R('w', 0, 0, 480, 270);
for (let x = 47; x < 480; x += 48) far.R('wl', x, 0, 2, 216);
for (let y = 23; y < 216; y += 48) far.R('wl', 0, y, 480, 2);
far.R('g', 0, 216, 480, 54).R('gd', 0, 216, 480, 3);
far.save();
const mid = shape('bg/rieng/ds_mid', 'layer', 'Bốn khung lớn, hai bên hai cái, chồng lệch nhau.', { f: w.f, fl: w.fl, fd: w.fd, w: w.w }, { parallax: 0 });
const frame = (x, y, fw, fh) => mid.R('f', x, y, fw, fh).R('fl', x, y, fw, 4).R('fl', x, y, 4, fh).R('fd', x + fw - 4, y + 4, 4, fh - 4).R('fd', x + 4, y + fh - 4, fw - 4, 4).R('w', x + 10, y + 10, fw - 20, fh - 20);
frame(14, 92, 74, 124); frame(66, 126, 62, 90); frame(392, 92, 74, 124); frame(352, 126, 62, 90);
mid.save();

// Giải tích: các đường mức cong ôm lấy khúc giữa, chìm; hai bên là hai dải giấy can cuốn mép, đầu cắt theo đường cong.
const G = { w: 'c.bg.gt.wall:0', wl: 'c.bg.gt.wall:1', wd: 'c.bg.gt.wall:2', f: 'c.bg.gt.low:0', fl: 'c.bg.gt.low:1', fd: 'c.bg.gt.low:2', g: 'c.bg.gt.floor:0', gd: 'c.bg.gt.floor:2' };
const gFar = shape('bg/rieng/gt_far', 'layer', 'Trang giấy của cõi Giải tích: các đường mức cong gần như chìm, chân tường một dải.', { w: G.w, wl: G.wl, g: G.g, gd: G.gd }, { parallax: 0 });
gFar.R('w', 0, 0, 480, 270);
for (let k = 0; k < 6; k++) { const p = []; for (let x = 0; x <= 480; x += 12) p.push(x, Math.round(200 - k * 44 + ((x - 240) / 240) ** 2 * 70)); gFar.L('wl', p, 2); }
gFar.R('g', 0, 216, 480, 54).R('gd', 0, 216, 480, 3);
gFar.save();
const gMid = shape('bg/rieng/gt_mid', 'layer', 'Bốn dải giấy can đứng hai bên, đầu lượn cong, chồng lệch nhau.', { f: G.f, fl: G.fl, fd: G.fd, w: G.w }, { parallax: 0 });
/** Dải giấy: mép trên là một cung lượn; up = +1 cao dần sang phải. */
const strip = (x, y, sw, up) => {
  const top = (i, inset) => { const u = i / 8; const v = up > 0 ? 1 - u : u; return Math.round(y + inset + 34 * v * v); };
  const edge = (inset) => { const p = []; for (let i = 0; i <= 8; i++) p.push(x + inset + Math.round(((sw - 2 * inset) * i) / 8), top(i, inset)); return p; };
  gMid.P('f', ...edge(0), x + sw, 216, x, 216).P('w', ...edge(10), x + sw - 10, 206, x + 10, 206).L('fl', edge(1), 3).R('fd', x + sw - 4, top(8, 4), 4, 216 - top(8, 4)).R('fd', x, 212, sw, 4);
  gMid.L('f', edge(26), 2).L('f', edge(46), 2);
};
strip(14, 88, 74, -1); strip(66, 122, 62, -1); strip(392, 88, 74, 1); strip(352, 122, 62, 1);
gMid.save();

// Xác suất: hạt chìm xếp so le như bàn đinh; hai bên là hai giá khay hạt.
const X = { w: 'c.bg.xs.wall:0', wl: 'c.bg.xs.wall:1', f: 'c.bg.xs.low:0', fl: 'c.bg.xs.low:1', fd: 'c.bg.xs.low:2', g: 'c.bg.xs.floor:0', gd: 'c.bg.xs.floor:2' };
const xFar = shape('bg/rieng/xs_far', 'layer', 'Trang giấy của cõi Xác suất: hạt chìm xếp so le, chân tường một dải.', { w: X.w, wl: X.wl, g: X.g, gd: X.gd }, { parallax: 0 });
xFar.R('w', 0, 0, 480, 270);
for (const [ox, oy] of [[20, 16], [40, 36]]) xFar.at(ox, oy, (a) => a.N(12, 5, 40, 40, (b) => b.E('wl', 0, 0, 3)));
xFar.R('g', 0, 216, 480, 54).R('gd', 0, 216, 480, 3);
xFar.save();
const xMid = shape('bg/rieng/xs_mid', 'layer', 'Bốn giá khay hạt đứng hai bên; hạt đặc và ô trống xen nhau.', { f: X.f, fl: X.fl, fd: X.fd, w: X.w }, { parallax: 0 });
const rack = (x, y, cols, rows, empty) => {
  const [rw, rh] = [cols * 18 + 12, 216 - y];
  xMid.R('f', x, y, rw, rh).R('fl', x, y, rw, 4).R('fl', x, y, 4, rh).R('fd', x + rw - 4, y + 4, 4, rh - 4).R('w', x + 8, y + 10, rw - 16, rh - 18);
  for (let r = 0; r < rows; r++) {
    xMid.R('fd', x + 8, y + 28 + r * 22, rw - 16, 3);
    for (let c = 0; c < cols; c++) { const [bx, by] = [x + 15 + c * 18, y + 21 + r * 22]; if (empty.includes(r * cols + c)) xMid.R('fl', bx - 4, by + 4, 8, 2); else xMid.E('f', bx, by, 6).R('fl', bx - 3, by - 3, 2, 2); }
  }
};
rack(14, 92, 3, 5, [1, 5, 9, 14]); rack(70, 128, 3, 3, [2, 6]); rack(400, 92, 3, 5, [0, 4, 11, 12]); rack(344, 128, 3, 3, [1, 8]);
xMid.save();

/** Sàn và bệ của một môn. Bệ là chính mảng sàn ấy bị bóc lên: mặt trên y như sàn, chỉ mặt dưới khác. */
const under = {
  // Đại số: lớp đất vỡ răng cưa
  ds(t, x0, l, r) {
    const [a, b] = [x0 + l, x0 + 16 - r];
    t.P('ink', x0, 8, x0 + 16, 8, x0 + 16 - r * 2, 12, x0 + 12, 18, x0 + 9, 13, x0 + 5, 16, x0 + l * 2, 12);
    return () => t.P('earth', a, 8, b, 8, b - r, 11, x0 + 12, 16, x0 + 9, 11, x0 + 5, 14, a + l, 11).R('stone', x0 + 4, 9, 3, 2).R('stone', x0 + 10, 9, 2, 3);
  },
  // Giải tích: bụng lượn cong
  gt(t, x0, l, r) {
    const y = (i) => (l ? [8, 11, 13, 15, 16][i] : r ? [16, 15, 13, 11, 8][i] : [16, 17, 18, 17, 16][i]);
    const row = (d) => [4, 3, 2, 1, 0].flatMap((i) => [x0 + i * 4, Math.max(8, y(i) - d)]);
    t.P('ink', x0, 7, x0 + 16, 7, ...row(0));
    return () => t.P('earth', x0 + (l ? 1 : 0), 8, x0 + 16 - (r ? 1 : 0), 8, ...row(2)).R('stone', x0 + 3, 9, 10, 1);
  },
  // Xác suất: hàng hạt treo dưới
  xs(t, x0) {
    t.E('ink', x0 + 4, 12, 4).E('ink', x0 + 12, 12, 4);
    return () => { for (const cx of [4, 12]) t.E('earth', x0 + cx, 11, 3).R('stone', x0 + cx - 1, 9, 2, 2); };
  },
};
const NAME = { ds: 'đất đá vỡ', gt: 'lượn cong', xs: 'một hàng hạt' };
for (const s of ['ds', 'gt', 'xs']) {
  const pal = { body: `c.bg.${s}.tile:0`, dark: `c.bg.${s}.tile:1`, hi: `c.bg.${s}.tile:2`, lip: 'paper' };
  const tile = shape(`tile/rieng/${s}_solid`, 'nine', 'Sàn giấy: mép trên trắng, dải sáng, thân phẳng.', pal);
  tile.R('body', 0, 0, 48, 48).R('dark', 0, 45, 48, 3).R('dark', 0, 0, 48, 1).R('lip', 0, 1, 48, 2).R('hi', 0, 3, 48, 4);
  tile.save();
  const slabTile = shape(`tile/rieng/${s}_platform`, 'three', `Mảng sàn bay: mặt trên như sàn, mặt dưới ${NAME[s]}.`, { ink: 'ink', ...pal, earth: `c.bg.${s}.floor:2`, stone: `c.bg.${s}.floor:0` }, { size: [48, 18] });
  for (const [x0, l, r] of [[0, 2, 0], [16, 0, 0], [32, 0, 2]]) {
    slabTile.R('ink', x0, 0, 16, 8);
    const fill = under[s](slabTile, x0, l, r);
    slabTile.R('body', x0 + (l ? 1 : 0), 1, 16 - (l || r ? 1 : 0), 7).R('lip', x0 + (l ? 1 : 0), 1, 16 - (l || r ? 1 : 0), 2).R('hi', x0 + (l ? 1 : 0), 3, 16 - (l || r ? 1 : 0), 2);
    fill();
  }
  slabTile.save();
}

// Mảnh của từng môn: số do DOM vẽ đè lên mặt giấy 34×16 ở giữa nên khúc ấy luôn trống, chỉ viền khác nhau. Gốc ở giữa hình.
const FACE = {
  ds: { note: 'ô giấy có khấc bốn cạnh, bóng tím bên dưới', of: (c) => [R(c, -17, -8, 34, 16), R(c, -4, -10, 8, 20), R(c, -20, -3, 40, 6)] },
  gt: { note: 'giấy can, hai mép trên dưới lượn cùng một đường cong, bóng xanh bên dưới', of: (c) => [P(c, -20, -8, -14, -11, -6, -12, 2, -11, 10, -8, 20, -8, 20, 6, 14, 9, 6, 11, -2, 11, -10, 8, -20, 8)] },
  xs: { note: 'khay hạt: hai đầu tròn, ba hạt dưới đáy', of: (c) => [R(c, -17, -8, 34, 16), R(c, -19, -6, 38, 12), R(c, -21, -3, 42, 6), ...[-10, 0, 10].flatMap((x) => [R(c, x - 3, 8, 6, 2), R(c, x - 2, 10, 4, 1)])] },
};
for (const s of ['ds', 'gt', 'xs']) {
const slab = FACE[s].of;
put(`rigs/prop/prop.nhot.manh_${s}.rig.json`, {
  v: 1, key: `prop/prop.nhot.manh_${s}`, note: `Mảnh đáp số: ${FACE[s].note}. fly: nghiêng; right: khớp; wrong: gãy đôi.`,
  size: [64, 56], anchor: [32, 28], hitbox: [26, 16],
  palette: { p: 'paper', d: `c.bg.${s}.tile:1`, s: `c.bg.${s}.tile:2`, ok: s === 'ds' ? 'c.scene.ds_light:2' : `c.boss.${s}.tone:2` },
  parts: [
    { id: 'shade', pivot: [0, 2], z: 0, shapes: slab('d') },
    { id: 'face', pivot: [0, 0], z: 1, shapes: [...slab('p'), R('s', -17, 6, 34, 2)] },
    { id: 'lock', pivot: [0, 0], z: 2, hidden: true, shapes: [...slab('ok'), R('p', -13, -6, 26, 12)] },
    { id: 'half_l', pivot: [-6, 0], z: 2, hidden: true, shapes: [P('p', -11, -8, 5, -8, 1, -2, 6, 2, 2, 8, -11, 8), R('d', -11, 7, 13, 2)] },
    { id: 'half_r', pivot: [6, 0], z: 2, hidden: true, shapes: [P('p', 11, -8, 0, -8, -4, -2, 1, 2, -3, 8, 11, 8), R('d', -3, 7, 14, 2)] },
  ],
  anims: {
    base: { ticks: 60, loop: true, step: 30, keys: [{ t: 0, parts: {} }] },
    held: { ticks: 60, loop: true, step: 30, keys: [{ t: 0, parts: {} }] },
    fly: { ticks: 18, step: 3, keys: [{ t: 0, parts: { face: { r: 0 }, shade: { r: 0 } } }, { t: 18, parts: { face: { r: 90 }, shade: { r: 90 } } }] },
    right: { ticks: 40, step: 4, keys: [{ t: 0, parts: { lock: { show: true }, face: { show: false } } }] },
    wrong: { ticks: 40, step: 4, keys: [
      { t: 0, parts: { face: { show: false }, shade: { show: false }, half_l: { show: true, x: 0, y: 0, r: 0 }, half_r: { show: true, x: 0, y: 0, r: 0 } } },
      { t: 12, parts: { half_l: { x: -5, y: -4, r: -14 }, half_r: { x: 5, y: -4, r: 14 } } },
      { t: 40, parts: { half_l: { x: -9, y: 14, r: -40 }, half_r: { x: 9, y: 14, r: 40 } } }] },
  },
});
}
// Tấm giáp: khiên giấy gấp, cùng dáng với khấc trên thanh máu trùm.
const plate = [P('d', -8, -9, 8, -9, 8, 3, 0, 11, -8, 3), P('p', -6, -7, 6, -7, 6, 2, 0, 8, -6, 2)];
put('rigs/prop/prop.nhot.giap.rig.json', {
  v: 1, key: 'prop/prop.nhot.giap', note: 'Một nấc giáp: khiên giấy gấp nếp giữa. crack: có vết nứt; break: tách đôi rồi rơi.',
  size: [48, 64], anchor: [24, 32], hitbox: [16, 20],
  palette: { p: 'paper', d: 'c.boss.ds:1', f: 'c.scene.ds_light:2', k: 'ink' },
  parts: [
    { id: 'whole', pivot: [0, 0], z: 1, shapes: [...plate, P('f', 0, -7, 6, -7, 6, 2, 0, 8)] },
    { id: 'split', pivot: [0, 0], z: 2, hidden: true, shapes: [{ t: 'line', c: 'k', p: [-2, -8, 1, -3, -2, 1, 1, 8], w: 1 }] },
    { id: 'l', pivot: [-3, 0], z: 1, hidden: true, shapes: [P('d', -5, -9, 4, -9, 2, -2, 4, 3, 3, 10, -5, 3), P('p', -3, -7, 2, -7, 0, -2, 2, 3, 2, 7, -3, 2)] },
    { id: 'r', pivot: [3, 0], z: 1, hidden: true, shapes: [P('d', 5, -9, -2, -9, -3, -2, -1, 3, -2, 10, 5, 3), P('f', 3, -7, 0, -7, -1, -2, 1, 3, 0, 6, 3, 2)] },
  ],
  anims: {
    base: { ticks: 60, loop: true, step: 30, keys: [{ t: 0, parts: {} }] },
    crack: { ticks: 60, loop: true, step: 30, keys: [{ t: 0, parts: { split: { show: true } } }] },
    break: { ticks: 30, step: 3, keys: [
      { t: 0, parts: { whole: { show: false }, l: { show: true, x: 0, y: 0, r: 0 }, r: { show: true, x: 0, y: 0, r: 0 } } },
      { t: 10, parts: { l: { x: -5, y: -5, r: -25 }, r: { x: 5, y: -5, r: 25 } } },
      { t: 30, parts: { l: { x: -8, y: 12, r: -70 }, r: { x: 8, y: 12, r: 70 } } }] },
  },
});
