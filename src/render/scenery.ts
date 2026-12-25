import type { Palette, Tone } from './palette';
import { box, disc, poly, ring } from './shapes';
import { drawStoryProp, isStoryProp, storyPropSize } from './story-props';

type Ctx = CanvasRenderingContext2D;
type Material = 'wood' | 'metal' | 'paper' | 'glass';
type Paint = (c: Ctx, tone: Tone, tick: number) => void;
/** Vật đứng cạnh điểm tương tác. person: ID nhân vật (vẽ bằng drawActor). */
export type Scenery = { shape: string } | { person: string };

const line = (c: Ctx, color: string, w: number, ...p: number[]): void => {
  c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(p[0] as number, p[1] as number);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] as number, p[i + 1] as number);
  c.stroke();
};
const table = (c: Ctx, [m, d]: Tone, w = 40): void => { box(c, m, -w / 2, -18, w, 3); box(c, d, -w / 2 + 3, -15, 3, 15); box(c, d, w / 2 - 6, -15, 3, 15); };

/** Gốc (0,0) ở sàn. Vật treo tường vẽ trong khoảng cao 58..98, chừa chỗ cho biểu tượng ở giữa. */
const SHAPES: Readonly<Record<string, [Material, Paint]>> = {
  thermos: ['metal', (c, [m, d, a]) => { for (const x of [-9, 3]) { box(c, m, x, -19, 8, 19); box(c, d, x, -7, 8, 2); box(c, a, x + 2, -24, 4, 5); } }],
  lamp: ['metal', (c, [m, d, a]) => { box(c, d, -7, -2, 14, 2); line(c, m, 2, 0, -2, 5, -14, -4, -22); poly(c, a, -14, -18, -5, -26, 0, -20, -10, -12); }],
  notebook: ['wood', (c, t) => { table(c, t, 34); poly(c, t[2], -11, -19, 9, -19, 12, -23, -8, -23); line(c, t[1], 1, -6, -21, 7, -21); }],
  books: ['wood', (c, t) => { table(c, t, 34); const [, d, a] = t; box(c, a, -10, -22, 18, 4); box(c, d, -8, -26, 18, 4); box(c, a, -11, -30, 16, 4); }],
  clock: ['paper', (c, [m, d]) => { disc(c, d, 0, -80, 13); disc(c, m, 0, -80, 11); line(c, d, 2, -3, -87, 0, -80, -1, -89); }],
  window: ['glass', (c, [m, d, a]) => { box(c, d, -17, -98, 34, 38); box(c, m, -15, -96, 14, 16); box(c, m, 1, -96, 14, 16); box(c, m, -15, -78, 14, 16); box(c, m, 1, -78, 14, 16); line(c, a, 1, -12, -84, -5, -93); }],
  door: ['wood', (c, [m, d, a]) => { box(c, d, -15, -62, 30, 62); box(c, m, -12, -59, 24, 59); box(c, d, -8, -53, 16, 20); box(c, a, 7, -30, 3, 4); }],
  door_open: ['wood', (c, [m, d, a]) => { box(c, d, -17, -64, 34, 64); box(c, '#0a0b10', -14, -61, 28, 61); poly(c, m, -14, -61, -2, -54, -2, 0, -14, 0); box(c, a, -6, -30, 2, 4); }],
  cabinet: ['metal', (c, [m, d, a]) => { box(c, m, -13, -29, 26, 29); for (const y of [-26, -17, -8]) { box(c, d, -11, y, 22, 7); box(c, a, -3, y + 2, 6, 2); } }],
  desk: ['wood', (c, t) => { table(c, t, 44); box(c, t[2], -8, -20, 14, 2); }],
  desk_x: ['wood', (c, t) => { table(c, t, 44); line(c, t[2], 1.6, -6, -25, 6, -19); line(c, t[2], 1.6, 6, -25, -6, -19); }],
  cutter: ['metal', (c, t) => { table(c, t, 46); poly(c, t[2], -16, -19, 18, -30, 18, -26, -14, -18); }],
  exposure: ['metal', (c, t) => { table(c, t, 46); for (let i = -2; i <= 2; i++) box(c, t[2], i * 8 - 2, -23, 4, 4); box(c, t[1], -20, -33, 40, 3); }],
  sleeper: ['wood', (c, t) => { table(c, t, 40); disc(c, t[1], -6, -23, 5); poly(c, t[2], -1, -18, 4, -26, 16, -24, 18, -18); }],
  board: ['wood', (c, [m, d, a]) => { box(c, m, -26, -98, 52, 36); box(c, d, -24, -96, 48, 32); for (const [y, w] of [[-90, 34], [-83, 24], [-76, 38]] as const) box(c, a, -20, y, w, 1.6); }],
  pinboard: ['wood', (c, [m, d, a]) => { box(c, d, -24, -98, 48, 36); box(c, m, -22, -96, 44, 32); for (const [x, y] of [[-18, -92], [-3, -94], [9, -88], [-12, -78], [4, -76]] as const) box(c, a, x, y, 10, 9); }],
  calendar: ['paper', (c, [m, d, a]) => { box(c, m, -12, -94, 24, 30); box(c, a, -12, -94, 24, 7); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) box(c, d, -9 + k * 5, -84 + r * 6, 3, 3); }],
  tray: ['wood', (c, t) => { table(c, t, 36); const [, d, a] = t; box(c, d, -13, -20, 26, 2); box(c, a, -10, -26, 6, 6); box(c, a, 0, -26, 6, 6); ring(c, a, 8, -23, 2, 1); }],
  radio: ['metal', (c, [m, d, a], n) => { box(c, m, -16, -24, 32, 24); ring(c, d, -7, -13, 5, 2); box(c, d, 3, -20, 10, 5); box(c, a, 3 + ((n >> 5) % 3) * 3, -20, 2, 5); line(c, m, 1.6, 12, -24, 18, -36); }],
  tape: ['metal', (c, [m, d, a]) => { box(c, m, -15, -20, 30, 20); disc(c, d, -7, -12, 5); disc(c, d, 7, -12, 5); disc(c, a, -7, -12, 1.5); disc(c, a, 7, -12, 1.5); poly(c, a, 13, -6, 24, -3, 22, 0, 12, -3); }],
  headphones: ['metal', (c, t) => { table(c, t, 30); ring(c, t[2], 0, -24, 6, 2, Math.PI, Math.PI * 2); box(c, t[2], -8, -24, 4, 6); box(c, t[2], 4, -24, 4, 6); }],
  mic: ['metal', (c, [m, d, a]) => { box(c, d, -8, -2, 16, 2); box(c, m, -1, -24, 2, 22); disc(c, a, 0, -26, 4.5); box(c, d, -4, -26, 8, 1); }],
  chair: ['wood', (c, [m, d]) => { box(c, m, -9, -28, 3, 28); box(c, m, 6, -13, 3, 13); box(c, m, -9, -15, 18, 3); box(c, d, -7, -27, 2, 11); }],
  sign: ['wood', (c, [m, d, a]) => { box(c, d, -1.5, -26, 3, 26); box(c, m, -13, -28, 26, 13); box(c, a, -9, -24, 18, 1.6); box(c, a, -9, -20, 12, 1.6); }],
  phone: ['glass', (c, t) => { table(c, t, 28); box(c, t[1], -5, -30, 10, 13); box(c, t[2], -4, -29, 8, 10); }],
  fan: ['metal', (c, [m, d, a], n) => { box(c, d, -1, -98, 2, 10); c.save(); c.translate(0, -86); c.scale(1, 0.35); c.rotate(n * 0.05); for (let i = 0; i < 3; i++) { c.rotate((Math.PI * 2) / 3); box(c, m, 0, -3, 24, 6); } c.restore(); disc(c, a, 0, -86, 3); }],
  fan_floor: ['metal', (c, [m, d, a]) => { box(c, d, -6, -2, 12, 2); box(c, d, -1, -14, 2, 12); ring(c, m, 0, -21, 8, 2); disc(c, a, 0, -21, 2); line(c, m, 1.4, -6, -21, 6, -21, 0, -21, 0, -27, 0, -15); }],
  crate: ['wood', (c, [m, d, a]) => { box(c, m, -14, -20, 28, 20); box(c, d, -14, -14, 28, 1.6); box(c, a, -5, -11, 10, 6); }],
  paper: ['paper', (c, [m, d]) => { poly(c, m, -11, -1, -7, -8, 12, -6, 9, 1); line(c, d, 1, -5, -5, 7, -3); poly(c, m, -2, -10, 2, -16, 12, -13, 8, -7); }],
  tag: ['paper', (c, [m, d, a]) => { line(c, d, 4, -20, -3, -8, -10, 6, -4, 20, -9); poly(c, m, -4, -26, 6, -26, 9, -21, 6, -12, -4, -12); disc(c, a, 5, -21, 1.4); }],
  switch: ['paper', (c, [m, d, a]) => { box(c, m, -6, -74, 12, 16); box(c, d, -3, -71, 6, 10); box(c, a, -3, -71, 6, 4); }],
  bolt: ['metal', (c, [m, d]) => { box(c, d, -10, -76, 20, 14); disc(c, m, 0, -69, 5); line(c, d, 2, -3, -72, 3, -66); }],
  shelf: ['wood', (c, [m, d, a]) => { box(c, d, -16, -29, 32, 29); for (const y of [-28, -15, -2]) box(c, m, -16, y, 32, 2); for (let i = 0; i < 5; i++) { box(c, i % 2 ? a : m, -13 + i * 5, -25 + (i % 2), 4, 10 - (i % 2)); box(c, i % 2 ? m : a, -13 + i * 5, -12, 4, 10); } }],
  screen: ['paper', (c, [m, d, a]) => { box(c, d, -28, -98, 56, 3); box(c, m, -26, -95, 52, 32); box(c, a, -20, -88, 30, 2); box(c, d, -20, -82, 38, 2); box(c, d, -20, -76, 22, 2); }],
  socket: ['metal', (c, [m, d, a]) => { box(c, d, -13, -30, 26, 30); box(c, m, -11, -28, 22, 18); disc(c, d, -4, -19, 2.4); disc(c, d, 4, -19, 2.4); box(c, a, -8, -7, 16, 2); }],
  marks: ['paper', (c, [m, d]) => { box(c, d, -20, -2, 40, 2); for (let i = -2; i <= 2; i++) box(c, m, i * 8 - 1, -5, 2, 4); }],
  stairs_up: ['wood', (c, [m, d]) => { for (let i = 0; i < 5; i++) { box(c, d, -20 + i * 8, -6 * (i + 1), 40 - i * 8, 6); box(c, m, -20 + i * 8, -6 * (i + 1), 8, 2); } }],
  stairs_down: ['wood', (c, [m, d]) => { box(c, '#0a0b10', -20, -3, 40, 3); for (let i = 0; i < 4; i++) box(c, i % 2 ? d : m, -18 + i * 9, -3 + i, 8, 2); box(c, m, -21, -26, 2, 24); box(c, m, 19, -26, 2, 24); box(c, d, -21, -26, 42, 2); }],
  type_case: ['wood', (c, t) => { table(c, t, 44); for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) box(c, (i + k) % 2 ? t[2] : t[1], -18 + i * 6, -27 + k * 4, 5, 3); }],
  misprints: ['paper', (c, [m, d]) => { for (let i = 0; i < 6; i++) box(c, i % 2 ? d : m, -14 + (i % 3) * 2, -4 - i * 4, 26, 4); }],
  tablet: ['glass', (c, t) => { table(c, t, 32); box(c, t[1], -10, -32, 20, 14); box(c, t[2], -8, -30, 16, 10); }],
  cover: ['paper', (c, [m, d, a]) => { poly(c, d, -11, 0, -8, -26, 14, -24, 12, 0); poly(c, m, -8, -2, -5, -23, 11, -21, 9, -2); line(c, a, 1.6, -1, -23, -2, -1); }],
  cart: ['metal', (c, [m, d, a]) => { box(c, m, -16, -22, 32, 3); box(c, m, -16, -9, 32, 3); box(c, d, -16, -26, 2, 22); box(c, d, 14, -26, 2, 22); for (let i = 0; i < 4; i++) box(c, i % 2 ? a : d, -11 + i * 6, -19, 5, 10); disc(c, d, -11, -3, 3); disc(c, d, 11, -3, 3); }],
  cart_light: ['paper', (c, t, n) => (SHAPES['cart'] as [Material, Paint])[1](c, t, n)],
  handcart: ['wood', (c, [m, d, a]) => { box(c, m, -16, -20, 28, 10); disc(c, d, -9, -5, 5); ring(c, a, 7, -5, 5, 1.4); line(c, d, 2, 12, -18, 20, -27); }],
  stage_mark: ['paper', (c, [m, d]) => { box(c, m, -12, -2, 24, 2); line(c, m, 2, -5, -8, 5, -2); line(c, d, 2, 5, -8, -5, -2); }],
  plan: ['paper', (c, [m, d, a]) => { box(c, m, -20, -94, 40, 30); c.strokeStyle = d; c.lineWidth = 1; c.strokeRect(-15.5, -89.5, 31, 20); line(c, d, 1, 0, -89, 0, -69); line(c, a, 2, 6, -69, 13, -69); }],
  drinks: ['wood', (c, t) => { // quầy nước: ấm, ba cốc, thùng đá dưới gầm, ghế nhựa thấp
    table(c, t, 40); const [m, d, a] = t;
    poly(c, a, -16, -18, -15, -28, -6, -28, -5, -18); line(c, a, 2, -5, -21, -1, -26); ring(c, d, -10.5, -29, 4, 1.4, Math.PI, Math.PI * 2);
    for (const x of [2, 7, 12]) box(c, a, x, -23, 3, 5);
    box(c, d, -12, -10, 16, 10); box(c, a, -13, -11, 18, 2);
    poly(c, m, 24, 0, 26, -10, 36, -10, 38, 0, 35, 0, 34, -5, 28, -5, 27, 0); box(c, a, 25, -11, 12, 2);
  }],
  fan_stool: ['metal', (c, [m, d, a]) => { // quạt cổ đứng khập khiễng trên một cái ghế nhựa
    poly(c, a, -9, 0, -7, -12, 7, -12, 9, 0, 6, 0, 4, -7, -4, -7, -6, 0); box(c, a, -9, -14, 18, 3);
    c.save(); c.translate(0, -14); c.rotate(0.12);
    box(c, d, -6, -2, 12, 2); box(c, d, -1, -9, 2, 8); ring(c, m, 0, -17, 8, 2); line(c, m, 1.6, -6, -17, 6, -17, 0, -17, 0, -23, 0, -11); disc(c, d, 0, -17, 2);
    c.restore();
  }],
  dozer: ['wood', (c, [m, d, a]) => { // người ngủ gật ngồi bệt, ôm cái ghế nhựa
    poly(c, m, -12, 0, -11, -14, -6, -20, 1, -18, 3, -6, 12, -4, 13, 0);
    disc(c, '#e9c39b', 1, -21, 4.6); poly(c, '#4a4350', -5, -19, -5, -26, 1, -28, 6, -25, 5, -22, -1, -22);
    poly(c, a, 2, 0, 4, -14, 16, -14, 18, 0, 15, 0, 14, -8, 6, -8, 5, 0); box(c, a, 2, -16, 16, 3);
    line(c, d, 3, -5, -15, 3, -11, 11, -12);
  }],
  lit_window: ['glass', (c, [m, d]) => { box(c, d, -22, -99, 44, 38); box(c, '#f2c96b', -19, -96, 38, 32); box(c, m, -19, -96, 12, 32); box(c, d, -1, -96, 2, 32); for (let y = -92; y < -64; y += 6) box(c, d, -19, y, 12, 1); box(c, d, 8, -72, 8, 8); disc(c, d, 12, -76, 5); box(c, d, -24, -62, 48, 3); }],
  tube_light: ['metal', (c, [m, d]) => { box(c, d, -18, -102, 1, 9); box(c, d, 17, -102, 1, 9); box(c, m, -29, -93, 58, 4); box(c, d, -28, -89, 3, 5); box(c, d, 25, -89, 3, 5); box(c, '#fff6d8', -25, -88, 50, 3); }],
  solar_panel: ['metal', (c, [m, d, a]) => { poly(c, d, -26, -8, 26, -8, 20, -30, -20, -30); for (let x = -18; x <= 12; x += 10) poly(c, m, x, -11, x + 7, -11, x + 6, -27, x + 1, -27); box(c, a, -20, -31, 40, 1); box(c, d, -2, -8, 4, 8); box(c, d, -8, -1, 16, 1); }],
  tube_spare: ['metal', (c, [m, d, a]) => { box(c, d, -14, -10, 28, 10); box(c, m, -12, -8, 24, 6); box(c, a, -16, -14, 32, 3); box(c, d, -17, -15, 2, 5); box(c, d, 15, -15, 2, 5); }],
  lab_bench: ['glass', (c, [m, d, a]) => { box(c, a, -29, -22, 58, 3); box(c, d, -27, -19, 54, 19); for (const x of [-25, -8, 9]) box(c, m, x, -16, 15, 14); for (const x of [-25, -19]) { box(c, m, x, -36, 4, 14); box(c, a, x, -30, 4, 8); } poly(c, m, 14, -22, 18, -30, 18, -35, 22, -35, 22, -30, 26, -22); line(c, d, 2, -12, -22, -12, -36, -6, -36, -6, -32); }],
  lift_door: ['metal', (c, [m, d, a]) => { box(c, d, -26, -86, 52, 86); box(c, m, -20, -72, 19, 72); box(c, m, 1, -72, 19, 72); box(c, a, -15, -68, 2, 62); box(c, a, 6, -68, 2, 62); box(c, '#f2b84b', -7, -81, 5, 4); box(c, a, 2, -81, 5, 4); box(c, a, 22, -40, 3, 8); }],
  seats: ['wood', (c, [m, d]) => { for (const x of [-22, -6, 10]) { box(c, m, x, -22, 3, 22); box(c, d, x, -11, 12, 3); box(c, d, x + 9, -11, 3, 11); } }],
};

const at = (shape: string, ...ids: string[]): [string, Scenery][] => ids.map((id) => [id, { shape }]);
const who = (person: string, ...ids: string[]): [string, Scenery][] => ids.map((id) => [id, { person }]);
/** ID tương tác → vật đứng ở đó. src/render/interacts.test.ts bắt mọi ID trong content/rooms phải có mặt ở đây. */
const TABLE = new Map<string, Scenery>([
  ...at('thermos', 'ix.a.ban_doc.phich', 'ix.b.may_phich'),
  ...at('lamp', 'ix.a.ban_doc.den_ban', 'ix.b2.bong_den'),
  ...at('notebook', 'ix.a.ban_doc.vo', 'ix.a.ban_doc.so_muon', 'ix.a1.phong_doc_sau.so_muon', 'ix.b.may_so', 'vo', 'so'),
  ...at('books', 'ix.a1.gia_ben.sach', 'ix.a2.xuong_kham.sach', 'ix.pro.xem_sach'),
  ...at('clock', 'ix.a.ban_doc.dong_ho', 'ix.pro.xem_dong_ho', 'ix.pro.sap_dong_ho', 'tuong'),
  ...at('window', 'ix.a.ban_doc.o_kinh', 'ix.b1.hau_cua', 'cua_so'),
  ...at('lit_window', 'cua_so_sang'), ...at('solar_panel', 'tam_thu_nang'), ...at('tube_spare', 'bong_du_phong'),
  // Cửa khu T5: đèn giảng đường còn sáng, bàn thí nghiệm chưa rửa, thang máy.
  ...at('tube_light', 'zone.door.giang_duong'), ...at('lab_bench', 'zone.door.ban_thi_nghiem'), ...at('lift_door', 'zone.door.thang_may'),
  ...at('door_open', 'ix.a.ban_doc.leave', 'ix.a.quanh_ban.leave', 'ix.a.tung_ban.leave', 'ix.a1.gia_ben.leave', 'ix.a1.phong_doc_sau.leave', 'ix.b.may_ra', 'ix.b1.hau_ra', 'ix.b1.ghe_ra', 'ix.b2.ham_ra', 'mo_cua', 'xong',
    'ix.pro.vao_ban_dung', 'ix.pro.vao_lop', 'ix.pro.loi_sau', 'ix.pro.sang_sanh', 'ix.pro.sap_di', 'ix.pro.tra_cho_bo', 'ix.pro.to_cuoi_bo', 'ix.pro.loi_sau_bo', 'ix.test.door'),
  ...at('door', 'ix.b.cua_quat', 'ix.b.cua_loa', 'ix.b.cua_nuoc', 'ix.b.cua_trong', 'ix.b.cua_duy', 'ix.b.cua_dong_ho', 'cua'),
  ...at('cabinet', 'ix.a.tra_to.ngan', 'ix.a1.phong_doc_sau.ngan_tra', 'ix.b2.ham_tu', 'ix.b2.ham_phieu', 'tu'),
  ...at('desk', 'ix.a.tung_ban.an', 'ix.a.tung_ban.thu', 'ban_kiem', 'chan_ban', 'ix.pro.ban_ngang', 'ix.pro.ban_thang', 'ix.pro.ban_khop'),
  ...at('desk_x', 'ban'),
  ...at('cutter', 'ix.a.hai_ban.dat_cat'), ...at('exposure', 'ix.a.hai_ban.dat_phoi'),
  ...at('sleeper', 'ix.a.tung_ban.nguoi_ngu'), ...at('drinks', 'ix.b1.hau_nuoc'), ...at('fan_stool', 'ix.b1.ghe_quat'), ...at('dozer', 'ix.b1.ghe_ngu'),
  ...at('board', 'bang', 'ix.pro.xem_bang', 'ix.b1.hau_bien'), ...at('pinboard', 'ghim'),
  ...at('calendar', 'ix.a2.xuong_kham.lich', 'ix.pro.xem_lich', 'lich'),
  ...at('tray', 'ix.pro.xem_tra', 'ix.pro.sap_tra'),
  ...at('radio', 'ix.b.may_thu', 'may', 'ix.pro.xem_may_thu', 'ix.pro.sap_may_thu'),
  ...at('tape', 'ix.b.may_giay'), ...at('headphones', 'ix.b.may_tai_nghe'), ...at('mic', 'ix.pro.xem_mic'),
  ...at('chair', 'ngoi', 'ix.pro.xem_ghe', 'ix.pro.sap_ghe'),
  ...at('sign', 'ix.pro.bien_di', 'ix.pro.bien_nhay', 'ix.pro.bien_danh', 'ix.pro.bien_do', 'ix.pro.bien_do_dung_luc', 'ix.pro.bien_ne', 'ix.pro.bien_ne_don', 'ix.pro.bien_tag', 'ix.pro.bien_assist'),
  ...at('phone', 'ix.b1.hau_dien_thoai'), ...at('fan', 'tran'), ...at('fan_floor', 'ix.b1.hau_quat', 'quat'),
  ...at('bolt', 'ix.b.day_chon'), ...at('screen', 'ix.b2.bong_tuong'), ...at('tag', 'ix.b2.bong_nhan'),
  ...at('crate', 'ix.b1.hau_hop', 'ix.pro.sap_phan', 'ix.pro.vac_nguon'),
  ...at('tag', 'ix.b2.ham_the'), ...at('switch', 'cong_tac'), ...at('bolt', 'oc_hai', 'oc_ba', 'oc_bon'),
  ...at('shelf', 'ke', 'ix.a1.gia_ben.do', 'ix.a1.tang_gia.leave'), ...at('screen', 'man'),
  ...at('socket', 'ix.b.day_phat', 'ix.b.day_thu', 'ix.pro.cam_a', 'ix.pro.cam_b', 'ix.pro.cam_c', 'ix.test.plug_a', 'ix.test.plug_b', 'ix.test.plug_c'),
  ...at('notebook', 'ix.tut.so'), ...at('socket', 'ix.tut.o_cam'),
  ...at('marks', 'ix.b2.ham_bac'), ...at('stairs_up', 'ix.a1.tang_gia.bac', 'bac', 'ix.pro.len_thang'), ...at('stairs_down', 'dau', 'ix.pro.xuong_thang'),
  ...at('type_case', 'ix.a2.xuong_kham.chu'), ...at('misprints', 'ix.a2.xuong_kham.ban_hong'), ...at('tablet', 'ix.a2.xuong_kham.bang'),
  ...at('cover', 'ix.a2.xuong_kham.bia', 'ix.a2.dong_bia.truoc', 'ix.a2.dong_bia.sau'),
  ...at('cart_light', 'ix.a1.tang_gia.xe_trang'), ...at('cart', 'ix.a1.tang_gia.xe_den'), ...at('handcart', 'ix.b2.lap_banh'),
  ...at('stage_mark', 'ix.pro.dat_loa'), ...at('plan', 'ix.a1.phong_doc_sau.ban_ve'), ...at('seats', 'phat'),
  ...who('chi', 'ix.a.hai_ban.xem_cat'), ...who('moc', 'ix.a.hai_ban.xem_phoi'), ...who('minh', 'ix.a1.gia_ben.minh'),
  ...who('chi', 'ix.a.quanh_ban.chi'), ...who('moc', 'ix.a.quanh_ban.moc'), ...who('thu', 'ix.a.quanh_ban.thu'), ...who('tin', 'ix.a.quanh_ban.tin'),
  ...who('kien', 'ix.b.day_kien'), ...who('man', 'ix.b1.ghe_co'), ...who('unknown', 'ix.b.day_ai'), ...who('group', 've'), ...who('class', 'do'), ...who('reader', 'canh'), ...who('mai', 'mai'), ...who('last_seat', 'cuoi'),
  ...who('class', 'khan_gia'), ...who('reader', 'ghe'), ...at('paper', 'ix.pro.chao'),
  ...who('thu', 'ix.pro.hoi_thu'), ...who('kien', 'ix.pro.hoi_kien'), ...who('yen', 'ix.pro.hoi_yen'),
]);

/**
 * Cửa khu rộng dẫn tới một cảnh có vật riêng: vật đứng cạnh hoặc treo trên khung cửa. ID = `zone.door.<nút>`; dx, dy so với chân cửa.
 * shape: khóa hình vẽ mới (scenery/<shape>, neo giữa chân cửa); thiếu hình thì vẫn vẽ vật truyện ở dx, dy.
 */
const AT_DOOR: Readonly<Record<string, readonly [prop: string, dx: number, dy: number, shape?: string]>> = {
  hoi_truong: ['prop.bien_tram', 0, -76, 'centenary_sign'], secret_goc_ghe: ['prop.tu_kinh', 36, 0, 'relic_case'], secret_xo_muc: ['prop.xo_muc', 30, 0],
  secret_ghe_xep: ['prop.vach_nuoc', 36, 0], secret_hang_ba: ['prop.cot_diem_danh', 30, 0],
};
/** Tên hình → vật truyện vẽ thay ở cửa. */
const DOOR_PROPS = new Map<string, readonly [prop: string, dx: number, dy: number]>();
for (const [node, [prop, dx, dy, shape = `door:${node}`]] of Object.entries(AT_DOOR)) {
  DOOR_PROPS.set(shape, [prop, dx, dy]);
  TABLE.set(`zone.door.${node}`, { shape });
}

export const sceneryOf = (id: string): Scenery | null => TABLE.get(id) ?? null;
export const hasSceneryShape = (shape: string): boolean => shape in SHAPES || DOOR_PROPS.has(shape);

export function drawScenery(c: Ctx, shape: string, palette: Palette, tick: number): void {
  const door = DOOR_PROPS.get(shape);
  if (door && isStoryProp(door[0])) {
    const [id, dx, dy] = door;
    const [w, h] = storyPropSize(id);
    c.save(); c.translate(dx, dy);
    drawStoryProp(c, id, w, h, palette.tone(`c.${id}`), { phase: 'idle', tick });
    c.restore();
    return;
  }
  const s = SHAPES[shape];
  if (s) s[1](c, palette.tone(`c.scene.${s[0]}`), tick);
}
