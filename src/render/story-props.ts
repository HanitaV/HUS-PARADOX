/**
 * Vật của truyện (docs/design/antagonists.md, side_quests.md): tem, sổ, bút, thẻ, máy gọi cổng, dấu năm 2067...
 * Mỗi vật vẽ ở cỡ gốc [w, h], gốc tọa độ giữa đáy; không chữ, không số. Tông nằm ở `c.<id>` trong palette.
 */
import type { Pose } from './actors';
import { seam } from './khep';
import type { Palette, Tone } from './palette';
import { box, disc, limb, poly, ring } from './shapes';

type Ctx = CanvasRenderingContext2D;
type Paint = (c: Ctx, tone: Tone, pose: Pose) => void;
const INK = '#1b1b24';
const PAPER = '#fff6e0';
const FADE = '#cdbf9c';
const WOOD = '#8a6a3f';
const STEEL = '#c4ccd8';
const PLUM = '#b8559a';
const PLUM_D = '#6e2f5c';
const PLUM_L = '#f0d3e6';

/** Mức bong 0..1: lấy meter nếu có, không thì state 'peel:1'..'peel:3'. */
const peelOf = (p: Pose): number => Math.max(0, Math.min(1, p.meter ?? Number(/^peel:(\d)/.exec(p.state ?? '')?.[1] ?? 0) / 3));

/** Tem vuông mép răng cưa, góc dưới phải bong dần lên và lật mặt trắng ra. */
const stampOf = (motif: (c: Ctx, tone: Tone) => void): Paint => (c, tone, p) => {
  const [m, d, a] = tone;
  const cut = 4 + peelOf(p) * 36;
  const [L, T, S] = [-10, -22, 20];
  box(c, '#a99f84', L, T, S, S); // vệt keo còn lại
  for (let i = 0; i < 3; i++) box(c, '#d8cba6', L + 2 + i * 6, T + 4 + i * 5, 5, 2);
  if (cut >= 40) { poly(c, PAPER, L, T, L, T - 9, L - 7, T - 7, L - 8, T); return; }
  const k = S * 2 - cut;
  const kept = k >= S ? [L, T, L + S, T, L + S, T + k - S, L + k - S, T + S, L, T + S] : [L, T, L + k, T, L, T + k];
  c.save();
  c.beginPath(); c.moveTo(kept[0] as number, kept[1] as number);
  for (let i = 2; i < kept.length; i += 2) c.lineTo(kept[i] as number, kept[i + 1] as number);
  c.closePath(); c.clip();
  box(c, a, L, T, S, S); box(c, m, L + 2, T + 2, S - 4, S - 4);
  for (let i = 0; i < 5; i++) { const q = 1 + i * 4; box(c, d, L + q, T, 2, 1); box(c, d, L + q, T + S - 1, 2, 1); box(c, d, L, T + q, 1, 2); box(c, d, L + S - 1, T + q, 1, 2); }
  motif(c, tone);
  c.restore();
  // Mặt sau: phần đã bong soi gương qua đường gấp.
  if (k >= S) poly(c, PAPER, L + S, T + k - S, L + k - S, T + k - S, L + k - S, T + S);
  else poly(c, PAPER, L + k, T, L + k, T + k - S, L + k - S, T + k - S, L + k - S, T + k, L, T + k);
  const [x0, y0, x1, y1] = k >= S ? [L + S, T + k - S, L + k - S, T + S] : [L + k, T, L, T + k];
  limb(c, d, 1, x0, y0, x1, y1);
};
const lines = (c: Ctx, color: string, x: number, y: number, w: number, n: number, gap = 3): void => { for (let i = 0; i < n; i++) box(c, color, x, y + i * gap, i === n - 1 ? Math.round(w * 0.6) : w, 1); };
const wheel = (c: Ctx, m: string, d: string, x: number, y: number): void => { ring(c, d, x, y, 7, 2); limb(c, m, 0.8, x - 6, y, x + 6, y); limb(c, m, 0.8, x, y - 6, x, y + 6); disc(c, m, x, y, 1.4); };
const cloth = (c: Ctx, m: string, d: string, a: string): void => { box(c, d, -10, -14, 20, 14); box(c, m, -10, -14, 19, 12); box(c, a, -10, -14, 9, 12); box(c, d, -1, -14, 1, 12); box(c, d, -10, -8, 19, 1); };

const S: Readonly<Record<string, [number, number, Paint]>> = {
  // ── Đồ nghề của Nhà Khép ──
  'prop.tem_khep': [24, 24, stampOf((c, [, d, a]) => seam(c, a, d, -6, -18, 12))],
  'prop.tem_du': [24, 24, stampOf((c, [, d, a]) => { for (let i = 0; i < 9; i++) { const [x, y] = [-7 + (i % 3) * 5, -19 + Math.floor(i / 3) * 5]; box(c, d, x, y, 4, 4); box(c, a, x, y, 3, 3); } })], // chín ô kín chỗ
  'prop.tem_bao_tri': [24, 24, stampOf((c, [, d, a]) => { box(c, a, -7, -19, 14, 4); lines(c, d, -7, -13, 14, 3); })],
  'prop.tem_niem': [32, 22, (c, [m, d, a], p) => { // dải niêm bắc ngang khe cửa, đầu phải bong trước
    const k = peelOf(p);
    const end = 16 - Math.round(k * 24);
    box(c, INK, -1, -14, 2, 14);
    box(c, m, -16, -11, 16 + end, 8); box(c, a, -16, -11, 16 + end, 1); box(c, d, -16, -4, 16 + end, 1);
    poly(c, PAPER, end, -11, end - 5, -14 - k * 3, end - 6, -7 - k * 3, end, -3);
    if (k < 0.5) seam(c, a, d, -4, -11, 8);
  }],
  'prop.to_don': [22, 28, (c, [m, d, a]) => { // đơn điền gần kín: một ô bị bôi đen, một ô giá để trống
    box(c, PAPER, -11, -28, 22, 28); box(c, m, -11, -28, 22, 5); seam(c, a, d, 5, -28, 5);
    box(c, INK, -8, -20, 16, 4); lines(c, '#857a5c', -8, -14, 16, 2);
    box(c, d, -8, -8, 16, 6); box(c, PAPER, -7, -7, 14, 4);
  }],
  'prop.cuong_phieu': [28, 16, (c, [m, d, a]) => { // cuống phiếu: mép phải xé răng cưa, hàng lỗ đục
    poly(c, PAPER, -14, -15, 9, -15, 13, -12.5, 9, -10, 13, -7.5, 9, -5, 13, -2.5, 9, 0, -14, 0);
    box(c, m, -14, -15, 7, 15); seam(c, a, d, -13, -10, 5);
    for (let y = -14; y < 0; y += 3) box(c, d, 6, y, 1, 1);
    box(c, d, -4, -11, 7, 2); box(c, FADE, -4, -7, 8, 1); box(c, FADE, -4, -4, 5, 1);
  }],
  'prop.may_goi_cong': [20, 42, (c, [m, d, a]) => { // chỉ là cái máy: lưới loa, mắt kính, khe phiếu
    box(c, d, -3, -14, 6, 14); box(c, d, -8, -2, 16, 2);
    box(c, d, -10, -42, 20, 29); box(c, m, -9, -41, 18, 27); box(c, PLUM, -9, -41, 18, 3);
    for (let i = 0; i < 3; i++) box(c, d, -6, -35 + i * 3, 8, 1);
    disc(c, INK, 6, -32, 2.4); box(c, a, 6, -34, 1, 1);
    box(c, INK, -6, -23, 12, 2); box(c, PAPER, -4, -22, 8, 5); box(c, PLUM, -4, -22, 2, 5);
  }],
  'prop.danh_thiep': [22, 13, (c, [m, d, a]) => { box(c, d, -10, -11, 21, 11); box(c, PAPER, -11, -12, 21, 11); box(c, m, -11, -12, 3, 11); seam(c, a, d, 2, -10, 6); box(c, FADE, -5, -4, 11, 1); }],
  'prop.hop_go': [26, 20, (c, [m, d, a]) => { // hộp gỗ có khe hắt sáng
    box(c, d, -13, -19, 26, 19); box(c, m, -12, -18, 24, 5); box(c, m, -12, -10, 24, 9);
    box(c, a, -11, -13, 22, 2); box(c, PAPER, -5, -13, 10, 2);
    box(c, d, -12, -5, 24, 1); box(c, '#d9b36a', -2, -11, 4, 4); box(c, INK, -1, -9, 2, 1); box(c, '#a98a5c', -12, -18, 24, 1);
  }],
  'prop.gie_den': [22, 16, (c, [m, d, a]) => { cloth(c, m, d, a); poly(c, INK, -6, -10, -1, -12, 5, -9, 6, -5, 0, -3, -5, -5); box(c, INK, 6, -11, 2, 2); }], // giẻ gấp vuông đã đen
  // ── Giấy tờ, sổ ──
  'prop.so_ban_giao': [32, 20, (c, [m, d, a]) => { // sổ mở, hai cột nhận và trao; ô trao cuối để trống
    poly(c, m, -16, 0, -16, -16, 16, -16, 16, 0); box(c, PAPER, -14, -18, 13, 16); box(c, PAPER, 1, -18, 13, 16); box(c, d, -1, -18, 2, 18);
    for (let i = 0; i < 4; i++) { box(c, d, -12, -15 + i * 3, 9, 1); if (i < 3) box(c, d, 3, -15 + i * 3, 9, 1); }
    c.strokeStyle = a; c.lineWidth = 1; c.strokeRect(3.5, -6.5, 8, 3); box(c, a, 6, -2, 2, 5);
  }],
  'prop.so_that': [22, 25, (c, [m, d, a]) => { // vở thật: góc quăn, gáy dán băng, giấy phồng, vệt cốc
    poly(c, PAPER, -7, 0, 11, -1, 11, -22, -7, -24); lines(c, FADE, 9, -21, 2, 7);
    poly(c, m, -10, 0, 8, -1, 9, -17, 4, -24, -9, -23); poly(c, FADE, 4, -24, 9, -17, 3, -18);
    box(c, d, -10, -23, 4, 23); box(c, STEEL, -11, -16, 6, 4); box(c, STEEL, -11, -7, 6, 4);
    box(c, a, -3, -15, 7, 5); ring(c, d, 3, -5, 3, 1, 0.4, 4.6);
  }],
  'prop.so_ban_dung': [22, 25, (c, [m, d, a]) => { // bản dựng: phẳng lì, góc trên đang vỡ thành ô vuông
    poly(c, m, -9, 0, -9, -24, 1, -24, 1, -22, 5, -22, 5, -20, 7, -20, 7, -17, 9, -17, 9, 0); box(c, d, -9, -24, 4, 24); box(c, a, -3, -15, 7, 5);
    for (const [x, y, s] of [[6, -24, 2], [10, -22, 2], [10, -27, 2], [3, -27, 2], [9, -18, 1]] as const) box(c, '#7fe7ff', x, y, s, s);
    box(c, '#7fe7ff', -9, 0, 18, 1); box(c, '#7fe7ff', 9, -16, 1, 16);
  }],
  'prop.phieu': [20, 24, (c, [m, d, a]) => { box(c, m, -10, -24, 20, 24); box(c, d, -10, -12, 20, 1); box(c, a, -7, -21, 5, 5); box(c, m, -6, -20, 3, 3); box(c, d, 0, -19, 7, 1); poly(c, d, 6, 0, 10, -4, 10, 0); }],
  'prop.the_trang': [28, 17, (c, [m, d, a]) => { box(c, d, -11, -13, 24, 14); poly(c, m, -14, -7, -10, -14, 12, -14, 12, -1, -10, -1); disc(c, INK, -9, -7.5, 1.4); limb(c, a, 1.4, -9, -8, -13, -14, -8, -17); }],
  'prop.the_ca': [24, 16, (c, [m, d, a]) => { box(c, d, -11, -14, 23, 14); box(c, m, -12, -15, 23, 14); box(c, a, -12, -15, 23, 4); box(c, d, -8, -8, 13, 1); disc(c, a, 7, -5, 2); }],
  'prop.nhan_dan': [28, 14, (c, [m, d, a]) => { poly(c, m, -14, -12, 13, -13, 14, -1, -13, 0); poly(c, d, 9, -1, 14, -6, 14, -1); limb(c, a, 1.6, -9, -6, -6, -8, -3, -5, 0, -8, 4, -6); }],
  'prop.dai_giay': [32, 20, (c, [m, d, a]) => { ring(c, m, -8, -10, 7, 5); ring(c, d, -8, -10, 4, 1); poly(c, m, -8, -5, 5, -5, 9, -12, 16, -14, 16, -8, 11, -7, 7, 0, -8, 0); for (let x = -5; x < 6; x += 3) box(c, a, x, -4, 1, 2); }],
  'prop.may_bay_giay': [28, 16, (c, [m, d, a]) => { poly(c, a, 14, -9, -14, -16, -7, -9); poly(c, m, 14, -9, -7, -9, -11, -4); poly(c, d, 14, -9, -7, -9, -4, -1); }],
  'prop.sach_mo': [30, 18, (c, [m, d, a]) => { poly(c, m, -15, 0, -15, -13, 0, -10, 15, -13, 15, 0, 0, 0); poly(c, PAPER, -13, -3, -13, -17, 0, -13, 0, -1); poly(c, PAPER, 13, -3, 13, -17, 0, -13, 0, -1); for (let i = 0; i < 3; i++) { box(c, FADE, -10, -12 + i * 3, 7, 1); box(c, FADE, 3, -12 + i * 3, 7, 1); } box(c, d, -0.5, -13, 1, 13); box(c, a, 8, -17, 3, 8); }],
  // ── Đồ nhỏ cầm tay ──
  'prop.cay_but': [26, 24, (c, [m, d, a]) => { limb(c, m, 5, 9, -21, -4, -8); limb(c, d, 5, 12, -24, 6, -18); limb(c, a, 1.4, 12, -19, 6, -13); limb(c, STEEL, 4, -4, -8, -7, -5); poly(c, INK, -9.6, -6, -6, -2.6, -12, 0); }],
  'prop.hop_bang': [30, 19, (c, [m, d, a]) => { // băng cát-xét, nhãn bị đè sơn trắng, mép nhãn cũ còn hở
    box(c, d, -15, -19, 30, 19); box(c, m, -14, -18, 28, 17); box(c, a, -12, -17, 24, 6);
    poly(c, '#ffffff', -10, -18, 11, -17, 10, -11, 6, -11, 5, -8, 3, -11, -6, -11, -7, -9, -9, -11);
    box(c, INK, -9, -8, 18, 6); for (const x of [-5, 5]) { disc(c, PAPER, x, -5, 2.6); disc(c, INK, x, -5, 1); }
  }],
  'prop.may_thu_31': [34, 26, (c, [m, d, a]) => { // máy thu cũ: quai da, hai cuộn, nhãn kiểm kê là mảng màu, hàng vạch chì
    c.strokeStyle = WOOD; c.lineWidth = 2; c.beginPath(); c.moveTo(-13, -19); c.quadraticCurveTo(0, -31, 13, -19); c.stroke();
    box(c, d, -17, -20, 34, 20); box(c, m, -16, -19, 32, 17);
    for (const x of [-9, 3]) { disc(c, d, x, -12, 5); ring(c, PAPER, x, -12, 3.4, 1); disc(c, INK, x, -12, 1.2); }
    box(c, a, 9, -18, 6, 7); box(c, '#e07a4a', 9, -18, 6, 2);
    for (let i = 0; i < 6; i++) box(c, d, 9 + i, -9 + (i % 2), i % 2 ? 0 : 1, 4);
    for (let i = 0; i < 4; i++) box(c, i === 3 ? '#d8492f' : PAPER, -14 + i * 5, -5, 4, 2);
  }],
  'prop.cuc_pin': [24, 13, (c, [m, d, a]) => { box(c, m, -12, -12, 20, 12); box(c, a, -12, -12, 6, 12); box(c, STEEL, 8, -9, 3, 6); box(c, d, -12, -3, 20, 3); box(c, PAPER, -4, -10, 10, 2); }],
  'prop.dien_thoai': [24, 26, (c, [m, d, a]) => { box(c, d, -11, -24, 14, 24); box(c, m, -10, -22, 12, 19); box(c, a, -8, -20, 7, 4); box(c, PAPER, -5, -14, 6, 4); poly(c, a, 4, -26, 13, -26, 13, -18, 8, -18, 5, -15, 5, -18, 4, -18); for (const x of [6, 8, 10]) box(c, d, x, -23, 1, 2); }],
  'prop.khan_am': [26, 22, (c, [m, d, a]) => { box(c, '#8a6a3f', -12, -20, 24, 2); poly(c, d, -5, -18, 9, -18, 10, -7, 5, -5, -4, -6); poly(c, m, -9, -20, 6, -20, 6, -5, 1, -7, -4, -4, -9, -6); limb(c, a, 1.4, -5, -18, -5, -7); limb(c, d, 1, 2, -18, 2, -8); for (const [x, y] of [[-4, 0], [6, 0]] as const) poly(c, '#7fd0e8', x, y - 5, x + 2, y - 2, x, y, x - 2, y - 2); }],
  'prop.cuc_tay': [26, 14, (c, [m, d, a]) => { poly(c, m, -11, -12, 0, -12, 0, -2, -13, -2, -13, -9); box(c, a, -1, -13, 12, 12); box(c, d, -1, -4, 12, 3); box(c, PAPER, 2, -10, 6, 2); for (const x of [-12, -8, -4]) box(c, m, x, -1, 2, 1); }],
  'prop.vien_phan': [26, 14, (c, [m, d, a]) => { limb(c, d, 6, -8, -4, 9, -10); limb(c, m, 5, -8, -5, 9, -11); disc(c, a, 9.4, -11, 2.2); for (const [x, w] of [[-13, 6], [-5, 3], [1, 5]] as const) box(c, m, x, -1, w, 1); }],
  'prop.cai_ghim': [16, 22, (c, [m, d, a]) => { box(c, STEEL, -1, -8, 1.6, 8); box(c, m, -7, -10, 14, 3); box(c, m, -4, -18, 8, 8); box(c, d, 1, -18, 3, 8); box(c, m, -6, -22, 12, 4); box(c, a, -4, -21, 3, 1); }],
  'prop.cau_chi': [28, 12, (c, [m, d, a]) => { box(c, a, -8, -10, 16, 8); limb(c, d, 1.4, -8, -6, -3, -8, 2, -4, 8, -6); for (const x of [-14, 7]) { box(c, m, x, -12, 7, 12); box(c, d, x, -3, 7, 3); } }],
  'prop.dai_do_gio': [26, 34, (c, [m, d, a]) => { box(c, d, -11, -34, 2, 34); box(c, d, -14, -2, 8, 2); for (const [y, k, w] of [[-33, m, 22], [-27, a, 17], [-21, m, 11]] as const) poly(c, k, -9, y, -9 + w * 0.5, y + 2, -9 + w, y, -9 + w - 2, y + 4, -9 + w * 0.5, y + 6, -9, y + 4); }],
  'prop.tua_vit': [26, 26, (c, [m, d, a]) => { limb(c, STEEL, 2.4, 1, -11, -10, -1); limb(c, m, 7, 10, -21, 2, -13); limb(c, a, 1.4, 11, -19, 4, -12); limb(c, d, 7, 3, -13.4, 1.4, -12); }],
  'prop.ao_khoac': [28, 28, (c, [m, d, a]) => { limb(c, STEEL, 1.6, 0, -24, 0, -28); poly(c, m, -9, 0, -8, -16, -14, -8, -14, -14, -5, -24, 5, -24, 14, -14, 14, -8, 8, -16, 9, 0); box(c, d, -9, -3, 18, 3); box(c, a, -1, -22, 2, 19); poly(c, d, -4, -24, 4, -24, 0, -19); }],
  'prop.cai_phim': [22, 19, (c, [m, d, a]) => { poly(c, d, -11, 0, -9, -10, 9, -10, 11, 0); poly(c, m, -9, -6, -7, -18, 7, -18, 9, -6); poly(c, a, -3, -15, 4, -12, -3, -9); }],
  'prop.thuoc_go': [36, 9, (c, [m, d, a]) => { box(c, d, -18, -8, 36, 8); box(c, m, -18, -9, 36, 7); for (let i = 0; i < 9; i++) box(c, d, -16 + i * 4, -9, 1, i % 2 ? 2 : 4); disc(c, a, 15, -4.5, 1.2); }],
  'prop.loa_tay': [30, 22, (c, [m, d, a]) => { poly(c, m, -6, -15, 11, -22, 11, -3, -6, -9); box(c, a, 11, -22, 3, 19); box(c, d, -12, -15, 6, 6); poly(c, d, -4, -9, 1, -7, -1, 0, -5, 0); }],
  'prop.com_pa': [20, 28, (c, [m, d, a]) => { limb(c, m, 2.4, 0, -22, -8, -1); limb(c, m, 2.4, 0, -22, 7, -6); limb(c, a, 2.4, 7, -6, 8, 0); disc(c, d, 0, -22, 3.2); box(c, m, -1, -28, 2, 4); limb(c, d, 1.2, -4, -10, 4, -12); }],
  'prop.chen_nuoc': [22, 18, (c, [m, d, a]) => { box(c, d, -10, -2, 20, 2); poly(c, m, -7, -11, 7, -11, 5, -2, -5, -2); box(c, a, -6, -11, 12, 2); for (const x of [-3, 2]) limb(c, '#dce5e2', 1.2, x, -13, x + 1.4, -15, x, -18); }],
  'prop.chum_chia': [22, 24, (c, [m, d, a]) => { ring(c, a, 0, -18, 5, 1.6); for (const [x, k] of [[-7, m], [0, a], [7, m]] as const) { limb(c, d, 1, x * 0.6, -14, x, -11); disc(c, k, x, -9, 2.8); box(c, k, x - 1, -8, 2, 8); box(c, k, x + 1, -3, 2, 1.4); } }],
  // ── Bàn ghế, quầy, xô ──
  'prop.xo_muc': [24, 26, (c, [m, d, a]) => { // xô mực: quai, mặt mực đen loáng, vệt chảy
    c.strokeStyle = STEEL; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -17, 10, Math.PI, Math.PI * 2); c.stroke();
    poly(c, m, -11, -17, 11, -17, 8, 0, -8, 0); poly(c, d, 4, -17, 11, -17, 8, 0, 4, 0); box(c, INK, -11, -18, 22, 4); box(c, a, -7, -17, 6, 1);
    poly(c, INK, -7, -14, -3, -14, -3, -7, -5, -5, -7, -8);
  }],
  'prop.ban_dai': [60, 24, (c, [m, d, a]) => { box(c, m, -30, -19, 60, 4); box(c, d, -30, -15, 60, 2); for (const x of [-27, -1, 24]) box(c, d, x, -13, 3, 13); for (let i = 0; i < 6; i++) { box(c, a, -26 + i * 9, -21, 7, 2); } box(c, FADE, 17, -23, 9, 2); }],
  'prop.quay': [48, 32, (c, [m, d, a]) => { box(c, m, -24, -24, 48, 4); box(c, d, -22, -20, 44, 20); for (const x of [-19, -5, 9]) box(c, m, x, -17, 11, 14); poly(c, a, 9, -24, 11, -30, 17, -30, 19, -24); box(c, d, 13, -32, 2, 2); box(c, PAPER, -18, -26, 13, 2); }],
  'prop.ghe': [20, 28, (c, [m, d, a]) => { box(c, d, -8, -28, 3, 28); box(c, d, 6, -13, 3, 13); box(c, m, -8, -15, 17, 4); box(c, m, -8, -27, 4, 9); box(c, a, -4, -15, 12, 1); }],
  // ── Dấu của năm 2067 ──
  'prop.cot_diem_danh': [22, 44, (c, [m, d, a]) => { // cột có sơ đồ chín ghế, một ghế ở hàng ba rỗng ruột
    box(c, d, -9, -3, 18, 3); box(c, m, -3, -20, 6, 17); box(c, d, -11, -44, 22, 25); box(c, INK, -9, -42, 18, 21);
    for (let i = 0; i < 9; i++) {
      const [x, y] = [-7 + (i % 3) * 5, -40 + Math.floor(i / 3) * 6];
      if (i === 7) { box(c, '#f2b84b', x, y, 4, 4); box(c, INK, x + 1, y + 1, 2, 2); } else box(c, a, x, y, 4, 4);
    }
    box(c, m, -2, -16, 4, 2);
  }],
  'prop.bien_tram': [40, 26, (c, [m, d, a]) => { // biển đồng để trống; hai lỗ khoan cũ lệch bên cạnh
    box(c, INK, -20, -24, 2, 2); box(c, INK, 18, -4, 2, 2);
    box(c, d, -17, -25, 34, 24); box(c, m, -16, -26, 32, 23); box(c, d, -13, -23, 26, 17); box(c, m, -12, -22, 24, 15);
    poly(c, a, -9, -7, -3, -22, 2, -22, -4, -7); for (const [x, y] of [[-15, -25], [14, -25], [-15, -5], [14, -5]] as const) box(c, a, x, y, 1, 1);
  }],
  'prop.tu_kinh': [34, 44, (c, [m, d, a]) => { // tủ kính đồ học cũ: com-pa, ê ke, bàn tính
    box(c, d, -17, -44, 34, 44); box(c, m, -17, -44, 34, 3); box(c, m, -15, -9, 30, 7); box(c, '#2f4a5e', -14, -40, 28, 29);
    box(c, m, -14, -26, 28, 2);
    limb(c, a, 1.6, -7, -39, -11, -28); limb(c, a, 1.6, -7, -39, -3, -28); poly(c, '#e8c47a', 2, -28, 12, -28, 12, -38); poly(c, '#2f4a5e', 7, -30, 10, -30, 10, -33);
    box(c, WOOD, -11, -22, 22, 10); for (let i = 0; i < 5; i++) { box(c, '#e07a4a', -9 + i * 4, -20 + (i % 2) * 2, 3, 2); box(c, PAPER, -9 + i * 4, -15, 3, 2); }
    limb(c, '#86a9bd', 1, 8, -12, 13, -22); box(c, a, -2, -6, 4, 1);
  }],
  'prop.vach_nuoc': [34, 44, (c, [m, d, a]) => { // mảng tường: vệt bùn khô nằm cao hơn tấm mốc sơn mới
    box(c, m, -17, -44, 34, 44); poly(c, d, -17, 0, -17, -27, -10, -29, -3, -26, 5, -29, 11, -27, 17, -28, 17, 0);
    poly(c, '#9b7a55', -17, -24, -17, -27, -10, -29, -3, -26, 5, -29, 11, -27, 17, -28, 17, -25, 8, -26, -3, -23, -10, -26);
    box(c, PAPER, -7, -18, 15, 9); box(c, a, -7, -18, 15, 2); for (let x = -5; x < 7; x += 4) poly(c, a, x, -12, x + 2, -14, x + 4, -12);
    box(c, a, -17, -14, 9, 1); box(c, a, 9, -14, 8, 1);
  }],
  'prop.ngoi_nang': [44, 24, (c, [m, d, a]) => { // mái ngói dốc, ba viên thu nắng xanh kính, một viên bị lá che
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
      const [x, y] = [-20 + i * 8 + (r % 2) * 4 - 2, -23 + r * 7];
      const sun = r === 1 && i > 0 && i < 4;
      poly(c, sun ? '#2b5f9c' : i % 2 ? m : d, x, y, x + 8, y, x + 8, y + 5, x + 4, y + 8, x, y + 5);
      if (sun) { box(c, a, x + 1, y + 1, 2, 3); box(c, '#7fb6e8', x + 5, y + 1, 1, 4); }
    }
    poly(c, '#8fc76b', 6, -14, 13, -18, 16, -12, 9, -9);
  }],
  'prop.xe_treo': [30, 46, (c, [m, d, a]) => { // xe đạp cũ treo dọc bằng móc ở bánh trước, không chạm đất
    box(c, STEEL, -3, -46, 9, 3); limb(c, STEEL, 2, 1, -44, 1, -39, 4, -38);
    wheel(c, m, d, 1, -35); wheel(c, m, d, 1, -12);
    limb(c, m, 2, 1, -35, -8, -29, -9, -20, 1, -12); limb(c, m, 2, -8, -29, 0, -22, 1, -12); limb(c, m, 2, 0, -22, -9, -20);
    limb(c, a, 2, -8, -29, -12, -32, -12, -36); box(c, a, -14, -22, 3, 7); disc(c, INK, 1, -30, 1);
  }],
  'prop.cay_the': [34, 48, (c, [m, d, a]) => { // cây non có thẻ buộc ngang thân
    box(c, '#6f5230', -2, -24, 5, 24); box(c, '#9a7a54', -2, -24, 2, 24); limb(c, '#6f5230', 2, 1, -20, 8, -27);
    for (const [x, y, r] of [[-7, -30, 8], [7, -31, 8], [0, -39, 9]] as const) disc(c, d, x, y, r);
    for (const [x, y, r] of [[-8, -32, 6], [6, -33, 6], [-1, -41, 7]] as const) disc(c, m, x, y, r);
    limb(c, a, 1.2, -3, -14, 4, -13); limb(c, a, 1.2, 3, -13, 6, -11); poly(c, PAPER, 5, -11, 9, -13, 15, -13, 15, -5, 5, -5); box(c, INK, 8, -11, 1, 1);
  }],
  'prop.den_cuoi': [46, 22, (c, [m, d, a]) => { // máng ba ống: hai ống đã tắt, ống cuối còn sáng
    for (const x of [-17, 15]) limb(c, d, 1.4, x, -22, x, -17); box(c, m, -23, -18, 46, 5); box(c, d, -23, -14, 46, 1);
    for (const x of [-22, -7]) { box(c, d, x, -12, 13, 3); box(c, INK, x + 1, -11, 11, 1); }
    box(c, PAPER, 8, -13, 14, 4); box(c, a, 8, -10, 14, 1); for (const [x, l] of [[8, 3], [12, 6], [16, 6], [20, 3]] as const) box(c, a, x, -7, 1, l);
  }],
};

export const STORY_PROPS: readonly string[] = Object.keys(S);
export const isStoryProp = (id: string): boolean => id in S;
/** Cỡ gốc [w, h], để nơi gọi chừa chỗ. */
export const storyPropSize = (id: string): readonly [number, number] => { const s = S[id]; return s ? [s[0], s[1]] : [24, 24]; };
/** Vật cầm tay có hình từ tệp (tools/gfx/things/held.mjs). Số nấc bong > 1: mỗi nấc một khóa `peel.<n>`. */
export const HELD_ART: Readonly<Record<string, number>> = {
  'prop.tem_khep': 7, 'prop.tem_du': 7, 'prop.tem_bao_tri': 7, 'prop.tem_niem': 7, 'prop.to_don': 1, 'prop.cuong_phieu': 1,
  'prop.may_goi_cong': 1, 'prop.danh_thiep': 1, 'prop.hop_go': 1, 'prop.gie_den': 1, 'prop.cay_but': 1, 'prop.khan_am': 1,
  // 38 vật truyện vẽ thêm (tools/gfx/props/story.mjs)
  'prop.so_ban_giao': 1, 'prop.so_that': 1, 'prop.so_ban_dung': 1, 'prop.phieu': 1, 'prop.the_trang': 1, 'prop.the_ca': 1, 'prop.nhan_dan': 1, 'prop.dai_giay': 1, 'prop.may_bay_giay': 1, 'prop.sach_mo': 1, 'prop.hop_bang': 1, 'prop.may_thu_31': 1, 'prop.cuc_pin': 1, 'prop.dien_thoai': 1, 'prop.cuc_tay': 1, 'prop.vien_phan': 1, 'prop.cai_ghim': 1, 'prop.cau_chi': 1, 'prop.dai_do_gio': 1, 'prop.tua_vit': 1, 'prop.ao_khoac': 1, 'prop.cai_phim': 1, 'prop.thuoc_go': 1, 'prop.loa_tay': 1, 'prop.com_pa': 1, 'prop.chen_nuoc': 1, 'prop.chum_chia': 1, 'prop.xo_muc': 1, 'prop.ban_dai': 1, 'prop.quay': 1, 'prop.ghe': 1, 'prop.cot_diem_danh': 1, 'prop.bien_tram': 1, 'prop.tu_kinh': 1, 'prop.vach_nuoc': 1, 'prop.ngoi_nang': 1, 'prop.xe_treo': 1, 'prop.den_cuoi': 1,
};
export const heldKey = (id: string, peel: number): string | null => {
  const n = HELD_ART[id];
  return n ? `prop/${id}${n > 1 ? `/peel.${Math.round(peel * (n - 1))}` : ''}` : null;
};
/** Hàm vẽ hình từ tệp, do scene.ts đăng ký. Không import thẳng ../gfx: công cụ chạy bằng node cũng đọc tệp này. */
let art: (c: Ctx, key: string, tick: number) => boolean = () => false;
let late: Promise<void> | null = null;
export function useHeldArt(f: typeof art, ready: Promise<void>): void {
  art = f;
  late = ready;
  void ready.then(() => { late = null; });
}
/** Số lần đã vẽ lên từng canvas cầm tay. */
const turns = new WeakMap<Ctx, number>();
/** Ô thao tác (src/ui/interactions/held.ts, canvas mang `data-prop`) chỉ vẽ khi tiến độ đổi: hình tới muộn thì vẽ lại đúng lần cuối. */
function again(c: Ctx, id: string, paint: () => void): void {
  if (c.canvas?.dataset?.['prop'] !== id) return;
  const n = (turns.get(c) ?? 0) + 1;
  turns.set(c, n);
  const at = late && c.getTransform();
  if (at) void late?.then(() => {
    if (turns.get(c) !== n) return;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(at);
    paint();
    c.restore();
  });
}
/** Gần cỡ gốc thì vẽ đúng cỡ gốc cho nét pixel không nhòe; nhỏ hoặc to hẳn thì co giãn. */
export function drawStoryProp(c: Ctx, id: string, w: number, h: number, tone: Tone, pose: Pose): void {
  const s = S[id];
  if (!s) return;
  if (id in HELD_ART) again(c, id, () => drawStoryProp(c, id, w, h, tone, pose));
  const k = Math.min(w / s[0], h / s[1]);
  c.save();
  if (k < 0.6 || k > 1.5) c.scale(k, k);
  const key = heldKey(id, peelOf(pose));
  const filed = !!key && art(c, key, pose.tick);
  if (!filed) s[2](c, tone, pose);
  if (key && c.canvas?.dataset?.['prop'] === id) c.canvas.dataset['art'] = filed ? 'file' : 'code';
  c.restore();
}

type Art = readonly [prop: string, ...interactions: string[]];
/** Thao tác tay của truyện → vật đang cầm. Tệp content/story/interactions.*.json; thiếu thì storyPropOf trả tờ nháp. */
const HELD: readonly Art[] = [
  ['prop.tem_niem', 'ix.a.boc_vo_chu', 'ix.b.xoa_vo_chu', 'ix.a.boc_phieu'],
  ['prop.tem_du', 'ix.c1.cay_tem', 'ix.c.boc_tem'],
  ['prop.tem_bao_tri', 'ix.pro.cay_tem'],
  ['prop.to_don', 'ix.a.to_giao', 'ix.b.don_12', 'ix.b.ky_thay', 'ix.b1.cao_muc', 'ix.b1.o_gia', 'ix.b1.ky_hen', 'ix.a2.gap_don', 'ix.c1.ky_du', 'ix.c2.rut_don', 'ix.a1.gach_ky', 'ix.a1.viet_ten', 'ix.a2.viet_ten', 'ix.c1.viet_ten', 'ix.c2.viet_ten'],
  ['prop.cuong_phieu', 'ix.pro.cuong_phieu', 'ix.a1.dat_cuong', 'ix.a2.dat_cuong', 'ix.b2.dat_cuong', 'ix.c1.dat_cuong', 'ix.c2.dat_cuong'],
  ['prop.may_goi_cong', 'ix.c2.cho_may', 'ix.a1.bam_chuong'],
  ['prop.hop_go', 'ix.b2.cua_hai_canh'],
  ['prop.gie_den', 'ix.a1.lau_dau', 'ix.a2.lau_tay', 'ix.a2.rut_tay', 'ix.b2.lau_mot', 'ix.b2.lau_hai', 'ix.c1.gie_lau'],
  ['prop.so_ban_giao', 'ix.pro.so_dau', 'ix.pro.so_giua', 'ix.pro.so_giua_2', 'ix.pro.so_cuoi', 'ix.b1.ghi_so', 'ix.b2.ky_trao', 'ix.c1.ky_so', 'ix.c2.so_net', 'ix.a1.so_lenh'],
  ['prop.so_that', 'ix.pro.so_lech', 'ix.pro.lat_so', 'ix.a.giu_cho', 'ix.c.doi_vach', 'ix.c.ben_le', 'ix.a2.tay_hoi'],
  ['prop.so_ban_dung', 'ix.pro.hai_vo'],
  ['prop.phieu', 'ix.a.to_chi', 'ix.a.dat_phieu_do', 'ix.a.phieu_an', 'ix.a.phieu_trong', 'ix.a.tra_goc', 'ix.a1.phieu_han', 'ix.a1.de_phieu', 'ix.a1.day_not', 'ix.b2.phieu_viec', 'ix.b2.ky_nhan', 'ix.pro.ky_nhan', 'ix.c2.soi_phieu', 'ix.c2.soi_net', 'ix.c2.soi_hai', 'ix.c2.tay_nam', 'ix.c2.tay_hai', 'ix.c2.chia_nguoc'],
  ['prop.the_trang', 'ix.b2.viet_the', 'ix.b2.khe_phieu', 'ix.b2.lat_the', 'ix.b2.ky_the', 'ix.pro.lat_the', 'ix.b2.o_muoi_ba', 'ix.a1.xep_boc'],
  ['prop.the_ca', 'ix.c2.xep_mai', 'ix.c2.xep_cuoi_lop', 'ix.c2.xep_an'],
  ['prop.nhan_dan', 'ix.a.dan_nhan', 'ix.b.dan_nhan', 'ix.b.gan_dau', 'ix.b.gan_cuoi', 'ix.a.nhan_nghi', 'ix.a.nhan_sua', 'ix.a.nhan_chu', 'ix.a.ky_huong', 'ix.a2.dat_mieng_che'],
  ['prop.dai_giay', 'ix.a1.mo_cuon', 'ix.c1.keo_giay', 'ix.c1.vuot_dau', 'ix.a1.so_240'],
  ['prop.may_bay_giay', 'ix.pro.nem_huong'],
  ['prop.sach_mo', 'ix.a1.lat_trang', 'ix.a1.soi_ban', 'ix.a2.trang_canh', 'ix.a2.viet_tiep', 'ix.pro.khung_dau', 'ix.pro.lat_trang', 'ix.c2.chon_luu'],
  ['prop.cay_but', 'ix.a1.dua_but', 'ix.c.tra_but', 'ix.c.cam_but', 'ix.a.dat_dau_hoi', 'ix.a.so_gio', 'ix.c2.di_quan', 'ix.c.danh_sach', 'ix.c1.ke_cot', 'ix.a2.thay_so', 'ix.c2.ky_ve', 'ix.c2.ky_ra_ca'],
  ['prop.hop_bang', 'ix.a.nap_bang', 'ix.b1.hop_bang', 'ix.b1.mon_doan_thu', 'ix.b1.mon_nhip_tho', 'ix.c.tua_bang', 'ix.c1.keo_bang', 'ix.c1.lat_cuon', 'ix.pro.dat_den'],
  ['prop.may_thu_31', 'ix.pro.vach_may', 'ix.b1.nap_pin', 'ix.b1.do_doi', 'ix.b2.dat_may', 'ix.b2.lat_may', 'ix.b2.giu_quai', 'ix.c1.dat_may', 'ix.c1.qua_may', 'ix.c.rut_giac', 'ix.a2.in_rap'],
  ['prop.cuc_pin', 'ix.b1.rut_pin', 'ix.b1.lap_pin'],
  ['prop.dien_thoai', 'ix.a.xoa_anh', 'ix.b.may_khoi', 'ix.b1.mon_tin', 'ix.b1.loi_nhan', 'ix.b1.tin_len_khay', 'ix.a2.gui_anh', 'ix.c1.tra_loi', 'ix.c2.tra_loi', 'ix.c.dang_nhap'],
  ['prop.khan_am', 'ix.a1.lam_am'],
  ['prop.cuc_tay', 'ix.a.tay_ten', 'ix.c2.tay_net'],
  ['prop.vien_phan', 'ix.c.dat_phan', 'ix.c.giang_lai', 'ix.c.giang_lai_hai', 'ix.c.bon_cham', 'ix.c.noi_cham', 'ix.c1.chuyen_phan', 'ix.c2.hai_dong', 'ix.a1.ghi_bac', 'ix.pro.bac_thua'],
  ['prop.cai_ghim', 'ix.b2.cai_ghim', 'ix.b2.giu_goc'],
  ['prop.cau_chi', 'ix.b.ct_mot', 'ix.b.ct_hai', 'ix.b.ct_ba', 'ix.b.ct_nam'],
  ['prop.dai_do_gio', 'ix.b1.dai_gio', 'ix.b1.dat_dai'],
  ['prop.tua_vit', 'ix.c1.dat_tua_vit', 'ix.c.thao_oc'],
  ['prop.ao_khoac', 'ix.c1.dat_ao'],
  ['prop.cai_phim', 'ix.a1.thao_phim', 'ix.a1.trao_phim', 'ix.b1.phim_bat_lai'],
  ['prop.thuoc_go', 'ix.pro.dat_thuoc', 'ix.c.giu_thuoc', 'ix.a1.muc_tiep'],
  ['prop.loa_tay', 'ix.b1.loa_tay'],
  ['prop.com_pa', 'ix.pro.canh_com_pa'],
  ['prop.chen_nuoc', 'ix.c1.chen_nuoc', 'ix.c1.chen_thua', 'ix.pro.rot_tra', 'ix.a.rot_nuoc', 'ix.c2.am_nuoc'],
  ['prop.chum_chia', 'ix.a1.chia_ky', 'ix.pro.soi_chia', 'ix.pro.chia_tui', 'ix.c2.trao_quyen'],
  ['prop.xo_muc', 'ix.b2.ben_lam', 'ix.b2.thay_o'],
  ['prop.ghe', 'ix.a1.dat_ghe', 'ix.a2.tra_ghe', 'ix.b1.tra_ghe', 'ix.b1.ke_ghe', 'ix.b1.ghe_ke_quat', 'ix.b1.ghe_ngu_gat', 'ix.b1.ghe_hai_muoi', 'ix.c.tra_ghe', 'ix.c1.dat_ghe', 'ix.c1.ngoi_ghe', 'ix.c2.cho_ngoi', 'ix.c2.ngoi_thu', 'ix.c2.ngoi_ho'],
  ['prop.cot_diem_danh', 'ix.c2.khai_ghe', 'ix.c2.thao_dem'],
  ['prop.bien_tram', 'ix.pro.soi_nghieng'],
  ['prop.tu_kinh', 'ix.pro.goc_hamic', 'ix.pro.goc_hamic_2'],
  ['prop.vach_nuoc', 'ix.b1.tim_vet', 'ix.b1.nap_o_dien'],
  ['prop.ngoi_nang', 'ix.pro.quet_la'],
  ['prop.xe_treo', 'ix.c.moc_xe', 'ix.c.be_xe', 'ix.c.nhan_xe', 'ix.c.vet_la'],
  ['prop.den_cuoi', 'ix.pro.do_bong', 'ix.pro.thao_bong', 'ix.b2.tat_den', 'ix.c2.tat_den'],
  // Vật đã có dáng từ trước (props.ts, terrain.ts).
  ['prop.a.to_can', 'ix.a.giu_can', 'ix.a.cat_can', 'ix.a.phoi_can', 'ix.a.chong_ban', 'ix.a.gap_huong', 'ix.a1.ghep_khoa', 'ix.a1.chon_nep', 'ix.a1.mot_manh', 'ix.a2.dung_man', 'ix.c.soi_to'],
  ['prop.a.to_goc', 'ix.a.to_goc'],
  ['prop.a2.mau_giay', 'ix.a.doi_manh', 'ix.a.gap_phieu', 'ix.a2.ghi_gi', 'ix.a1.so_sem'],
  ['prop.a2.ban_thu', 'ix.a2.chong_ban', 'ix.a2.tim_xuoc', 'ix.a2.soi_chu', 'ix.a2.chu_nguoc'],
  ['prop.c.xe_dap', 'ix.b.chen_cua'],
  ['prop.bang_lop', 'ix.c1.bac_bang', 'ix.c.tam_hai'],
  ['prop.dau_day', 'ix.pro.do_day', 'ix.b1.kep_met', 'ix.b1.cam_lai', 'ix.b.rut_loa', 'ix.b1.rut_loa', 'ix.b1.rut_man', 'ix.b2.rut_day_loa', 'ix.c.rut_day'],
  ['prop.to_nhap', 'ix.pro.nhap_dau', 'ix.b.day_giay', 'ix.b1.mon_nhat_ky', 'ix.b1.dong_bay', 'ix.b2.dan_lich_1', 'ix.b2.dan_lich_2', 'ix.b2.dan_lich_3', 'ix.b2.day_giay', 'ix.b2.doc_to', 'ix.c1.tra_nhap', 'ix.c1.che_to', 'ix.c2.xep_to'],
];
const BY_IX = new Map<string, string>(HELD.flatMap(([prop, ...ids]) => ids.map((id) => [id, prop] as const)));
/** Vật ứng với một thao tác; null = thao tác không cầm vật gì (bấm nút, đếm bậc, ngồi yên). */
export const storyPropOf = (interactionId: string): string | null => BY_IX.get(interactionId) ?? null;
export const storyPropLinks = (): ReadonlyMap<string, string> => BY_IX;
export const storyTone = (palette: Palette, id: string): Tone => palette.tone(`c.${id}`);
