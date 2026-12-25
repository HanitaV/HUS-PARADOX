/**
 * Người Nhà Khép (docs/design/antagonists.md §5): một màu hồng mận, một dấu "hai mảnh khít", mỗi người một bóng dáng.
 * Vải phẳng, mép thẳng, ít thứ trễ nhịp. Gốc tọa độ ở hông, hướng +x, đơn vị theo chiều cao người = 40.
 */
import type { Tone } from './palette';
import { box, disc, limb, poly, ring, SKIN } from './shapes';

type Ctx = CanvasRenderingContext2D;
const SHIRT = '#e8e2ea';
const SHADE = '#b7abba';
const SLATE = '#8f8798';
const PAPER = '#fff6e0';
const INK = '#2a2430';

/** Dấu tự chế: hình vuông chia đôi bằng đường bậc thang ba nấc, hai nửa hai độ đậm, không hở. (x, y) là góc trên trái. */
export function seam(c: Ctx, light: string, dark: string, x: number, y: number, s = 6): void {
  const u = s / 6;
  box(c, dark, x, y, s, s);
  for (let i = 0; i < 3; i++) box(c, light, x + i * 2 * u, y + (1 + i * 2) * u, 2 * u, (5 - i * 2) * u);
}

export type KhepTorso = 'apron' | 'lean' | 'vest' | 'cloak';
export function khepTorso(c: Ctx, kind: KhepTorso, [main, dark, acc]: Tone): void {
  switch (kind) {
    case 'apron': // Lựu: dáng cong, hông đẩy ra sau; tạp dề ngắn
      poly(c, SHIRT, -8, 1, 4, 1, 3.4, -5, 6, -11, 3.4, -14, -4, -14, -5, -8);
      poly(c, SHADE, -8, 1, -5, 1, -2.6, -8, -2.6, -14, -4, -14, -5, -8);
      poly(c, main, -8, -3, 4.4, -5, 6, 5, -8.6, 5); box(c, dark, -6.6, -5, 10.6, 2);
      break;
    case 'lean': // Lãng: thân ống dài, cổ đứng; chỉ găng và giẻ mang màu nhà
      poly(c, SLATE, -4, 5, 4, 5, 4, -14, -4, -14); box(c, '#665e70', -4, -14, 2.6, 19); box(c, dark, -4, -1, 8, 2);
      break;
    case 'vest': // Huân: vai vuông, hai bên đối xứng, gi-lê cài kín, cà vạt
      box(c, SHIRT, -8, -14, 16, 5); box(c, SHIRT, -5.4, -14, 10.8, 15);
      box(c, main, -5.4, -12, 10.8, 14); poly(c, SHIRT, -2.6, -14, 2.6, -14, 0, -7); box(c, dark, -1, -14, 2, 8);
      for (const y of [-4.6, -1.6]) box(c, acc, -0.7, y, 1.4, 1.4);
      break;
    case 'cloak': // Cẩm: áo choàng len phủ như chuông, viền sáng
      poly(c, main, -12.6, 4, 12.6, 4, 10.6, -7, 6.4, -13, -6.4, -13, -10.6, -7);
      poly(c, dark, -12.6, 4, -8.6, 4, -7, -6, -7, -12, -10.6, -7); box(c, dark, 1.4, -8, 1.4, 11);
      box(c, acc, -12.6, 3, 25.2, 2.2);
      break;
  }
}

export type KhepCarry = 'sign' | 'wipe' | 'stamps' | 'card';
/** Hai tay và đồ nghề. floor = khoảng cách từ hông xuống sàn. */
export function khepCarry(c: Ctx, kind: KhepCarry, [main, dark, acc]: Tone, sway: number): void {
  switch (kind) {
    case 'sign': // cặp hồ sơ mở trên tay trái, bút luôn đang ký
      limb(c, SHADE, 3.4, -4, -11, 0, -4, 8, -2);
      poly(c, dark, 5, -3, 20, -6, 20.6, -3.4, 5.6, -0.4); poly(c, PAPER, 6, -4.6, 19, -7.2, 19.4, -5.6, 6.4, -3);
      disc(c, SKIN, 7, -1.6, 1.9);
      limb(c, SHIRT, 3.4, 4, -12, 10, -9, 13, -12); disc(c, SKIN, 14, -12.4, 2);
      limb(c, main, 2.2, 16.8, -18, 14.6, -10.6); limb(c, INK, 1.6, 14.6, -10.6, 13.8, -7.4);
      seam(c, acc, dark, -4, 0, 4.8);
      break;
    case 'wipe': // giẻ gấp vuông đang lau, chai xịt ở tay kia; găng màu nhà
      limb(c, '#665e70', 3, -3, -12, -7, -4); box(c, main, -9.4, -5, 4.6, 4.4);
      box(c, SHIRT, -10, -1, 5, 8); box(c, SHADE, -10, 4, 5, 3); box(c, INK, -9, -3, 4, 2); box(c, INK, -11, -3, 2, 1.4);
      limb(c, SLATE, 3, 2, -12, 7, -9, 12, -12); box(c, main, 10.6, -15, 4.6, 5);
      poly(c, acc, 12, -14.6, 21, -16.6, 23, -5, 18.4, -6.6, 14.4, -3.6); poly(c, dark, 17, -15.7, 21, -16.6, 23, -5, 18.4, -6.6); disc(c, INK, 16, -8.6, 1.5);
      poly(c, main, -4.4, -14.6, 1.4, -14.6, 0.6, -6, -4.4, -6); seam(c, acc, dark, -4, -12.4, 4.8); // giẻ thứ hai vắt vai
      break;
    case 'stamps': // cuộn tem đeo cổ tay, dải tem thả thẳng xuống
      limb(c, SHIRT, 3.4, -7, -12, -7, 0); disc(c, SKIN, -7, 1, 1.9);
      limb(c, SHIRT, 3.4, 7, -12, 7, -5, 12, -5); disc(c, SKIN, 13.6, -5, 1.9);
      disc(c, acc, 12, -5, 5); disc(c, main, 12, -5, 3.4); disc(c, INK, 12, -5, 1.4);
      for (let i = 0; i < 3; i++) { box(c, acc, 14.4, -4 + i * 4.6, 5, 4); box(c, dark, 15.6, -2.8 + i * 4.6, 2.6, 1.8); }
      seam(c, acc, dark, -5, -11, 4.8);
      break;
    case 'card': // hộp bánh tròn kẹp nách, tay kia chìa danh thiếp
      poly(c, SHIRT, -5, -13, 5, -13, 7, -10.4, 0, -8.4, -7, -10.4); poly(c, SHADE, 1, -10, 5, -10, 5.6, -2 + sway * 0.4, 2, -2 + sway * 0.4); // khăn len
      limb(c, main, 4.4, 6, -8, 12, -4); disc(c, SKIN, 14, -4.6, 2);
      box(c, PAPER, 14.6, -9.6, 9.6, 6); box(c, main, 14.6, -9.6, 2, 6); box(c, SHADE, 18, -7, 4.6, 1.2);
      box(c, '#d9b36a', -9.6, -5, 10, 6.4); box(c, '#8a6a3f', -9.6, -5, 10, 1.6); disc(c, SKIN, -0.4, -1, 1.9);
      seam(c, acc, dark, -7, -3, 4);
      break;
  }
}

/** Khi là đấu sĩ và đang ra đòn, đỡ, né: tay vươn theo góc aim cùng món nghề. Tầm vươn khớp hits[].box của content/combat/fighter_*.json. */
export function khepStrike(c: Ctx, kind: 'stamps' | 'wipe' | 'musicbox', aim: number, out: boolean, [main, dark, acc]: Tone): void {
  if (kind === 'musicbox') { box(c, '#8a6a3f', -3, -8, 12, 10); box(c, '#5b4130', -3, -8, 12, 2); box(c, '#fff6d8', 0, -4, 6, 1.8); poly(c, main, -9, -13, -6, -17, 7, -17, 9, -12, 3, -9.5, -6, -9.5); }
  c.save();
  c.translate(4, -11);
  c.rotate(aim);
  const arm = out ? 12 : 8;
  box(c, kind === 'stamps' ? SHIRT : kind === 'wipe' ? SLATE : dark, 0, -1.8, arm, 3.6);
  if (kind === 'wipe') box(c, main, arm - 1, -2.6, 5, 5.2); else disc(c, SKIN, arm + 1, 0, 2);
  const L = out ? 19 : 11;
  c.translate(arm + 2, 0);
  if (kind === 'stamps') { // cuộn tem bung thành dải thẳng
    disc(c, acc, 1, 0, 4.4); disc(c, main, 1, 0, 2.8);
    for (let x = 4; x + 5 <= L + 1; x += 5) { box(c, acc, x, -2.4, 4.4, 4.8); box(c, dark, x + 1.2, -1.2, 2, 2.4); }
  } else if (kind === 'wipe') { // giẻ quật thẳng ra
    poly(c, acc, 2, -3, L, -5.4, L + 1.6, 4.4, L * 0.6, 3, 2, 3.4); poly(c, dark, L - 4, -4.8, L, -5.4, L + 1.6, 4.4, L - 3, 3.6);
  } else { // vạt khăn quất ra, đầu khăn sáng
    poly(c, main, 0, -2, L * 0.6, -4, L, -2, L, 3, L * 0.5, 1.4, 0, 2.4); poly(c, acc, L - 4, -2.8, L, -2, L, 3, L - 4, 2.3);
  }
  c.restore();
}

export type KhepHair = 'pens' | 'crop' | 'part' | 'lowbun';
/** Tóc; gốc ở giữa đầu (đầu 8×9 quanh gốc). */
export function khepHair(c: Ctx, kind: KhepHair, [main, , acc]: Tone): void {
  switch (kind) {
    case 'pens': // búi cao cài năm cây bút
      for (const [x, y, k] of [[-14.4, -5, 0], [-13.4, -11.6, 1], [-7.4, -16.8, 2], [-0.6, -15.4, 0], [3.6, -10.6, 1]] as const) limb(c, [acc, main, '#e0c06a'][k] as string, 1.9, -5, -7.4, x, y);
      disc(c, '#5a3f52', -5, -7.4, 3.4); box(c, '#5a3f52', -5, -7, 10, 4); box(c, '#5a3f52', -5.4, -5, 3, 6.4); box(c, main, 0.6, 4.4, 2, 1.2);
      break;
    case 'crop': box(c, '#6d6474', -4.8, -6.4, 9.4, 3); box(c, '#6d6474', -4.8, -5, 2.4, 5); break;
    case 'part': // rẽ ngôi đều, mép tóc thẳng
      box(c, '#3b3448', -5.4, -7.4, 10.8, 4); box(c, '#3b3448', -5.4, -5, 2.4, 6); box(c, '#3b3448', 4, -5, 1.6, 2.4); box(c, acc, 0.4, -7.4, 1.2, 3);
      break;
    case 'lowbun': // tóc hoa râm búi thấp, má hồng, mắt cười
      disc(c, '#a89fae', -6.6, 1.4, 3.6); poly(c, '#a89fae', -5.4, 2, -6, -4, -3, -7.6, 2.6, -7.6, 5.4, -4, 4, -3, -1, -4, -2.6, 1);
      box(c, '#d98f86', 1.6, 1.8, 2.2, 1.4); ring(c, main, -4, 3.6, 0.8, 1.2);
      break;
  }
}
