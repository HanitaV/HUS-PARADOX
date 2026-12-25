/** Đồ cạnh điểm tương tác có bộ phận chuyển động (scenery/*). Cùng hình với bản tĩnh trong scenery.mjs trước đây. */
import { anim, E, L, P, R, save } from '../enemies/lib.mjs';
/** Sắc trầm của gỗ, sắt: tên riêng, không đổi theo bảng sáng của theme. */
const T = (t, k) => { const K = { far: 'a:0', mid: 'a:1', line: 'a:2', sky: 'b:0', solid: 'b:1', top: 'b:2' }[k]; return K ? `c.scene.tone.${t}.${K}` : `theme.${t}.${k}`; };
const frame = { size: [64, 104], anchor: [32, 104], flip: false, outline: true };
// Kim dò sóng nhảy ba nấc, mỗi nấc 32 tick như bản vẽ mã.
save({
  v: 1, key: 'scenery/radio', note: 'Máy thu thanh: loa tròn, thang dò sóng, cần ăng-ten. Kim nhảy ba nấc.', ...frame,
  palette: { m2: 'c.scene.metal:0', w0: T('archive', 'mid'), w1: 'c.scene.oak:0', w2: 'c.scene.oak:2', w3: 'c.npc.nguoi_di_theo:0', p1: 'c.prop.a.to_goc:0', rd: T('farewell1995', 'top') },
  parts: [
    { id: 'body', pivot: [0, 0], z: 1, shapes: [L('m2', 1, 12, -26, 19, -46), R('w1', -18, -26, 36, 26), R('w2', -18, -26, 36, 2), E('w0', -7, -12, 8), E('w3', -7, -12, 8, 8, 1),
      ...[0, 1, 2, 3].map((i) => R('w1', -12, -17 + i * 3, 10, 1)), R('p1', 4, -21, 11, 5), E('m2', 7, -9, 2.5), E('m2', 13, -9, 2.5), R('w0', -15, -1, 4, 1)] },
    { id: 'needle', pivot: [0, 0], z: 2, shapes: [R('rd', 9, -21, 1, 5)] },
  ],
  anims: { base: anim({}, 96, [[0, { needle: { x: 0 } }, 'step'], [32, { needle: { x: 3 } }, 'step'], [64, { needle: { x: -3 } }, 'step']], { loop: true, step: 32 }) },
});
// Ba cánh quay một vòng 128 tick (bản mã: 0,05 rad mỗi tick); đĩa cánh nhìn nghiêng nên bóp dọc.
const blade = (c) => [P(c, 5, -5, 27, -6, 27, 6, 5, 5)];
save({
  v: 1, key: 'scenery/fan', note: 'Quạt trần cánh sắt, cần dài. Ba cánh quay đều.', ...frame,
  palette: { m1: T('hamic', 'line'), m2: 'c.scene.metal:0', gr: T('t1', 'mid'), gr2: T('hamic', 'accent') },
  parts: [
    { id: 'rod', pivot: [0, 0], z: 1, shapes: [R('m1', -1, -102, 2, 13)] },
    { id: 'disk', pivot: [0, -86], z: 2, shapes: [] },
    ...[0, 1, 2].map((i) => ({ id: `blade${i}`, parent: 'disk', pivot: [0, 0], z: 2, shapes: blade(i === 1 ? 'gr2' : 'gr') })),
    { id: 'hub', pivot: [0, 0], z: 3, shapes: [E('m2', 0, -87, 6, 3), R('m1', -3, -84, 6, 2)] },
  ],
  // Mốc cuối ở tick 127 để vòng khép đúng 360 độ mà không nội suy ngược về 0.
  anims: { base: anim({ disk: { sy: 0.35 } }, 128, [[0, spin(0)], [127, spin(127)]], { loop: true, step: 4 }) },
});
function spin(t) { return Object.fromEntries([0, 1, 2].map((i) => [`blade${i}`, { r: Math.round((i * 120 + (t * 360) / 128) * 1000) / 1000 }])); }
