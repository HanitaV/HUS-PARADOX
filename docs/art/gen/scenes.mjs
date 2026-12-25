// Nền, tín hiệu, HUD.
import { Canvas } from './lib.mjs';
import { P1, eraPal } from './palette.mjs';
export const FLOOR = 224; // mặt sàn đề xuất cho phòng một màn hình

function clock(c, x, y, r, h, m) { // không số: 12 vạch
  c.disc(x, y, r + 1, 'ink'); c.disc(x, y, r, 'paper1');
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.px(x + Math.sin(a) * (r - 1), y - Math.cos(a) * (r - 1), k % 3 ? 'mist' : 'ink'); }
  const H = (h % 12 + m / 60) / 12 * Math.PI * 2, M = m / 60 * Math.PI * 2;
  c.line(x, y, x + Math.sin(H) * r * 0.5, y - Math.cos(H) * r * 0.5, 'ink', 2); c.line(x, y, x + Math.sin(M) * (r - 2), y - Math.cos(M) * (r - 2), 'ink');
}
function tube(c, x, y, w, lit = true) { c.line(x + 6, y - 8, x + 6, y - 1, 'mist'); c.line(x + w - 7, y - 8, x + w - 7, y - 1, 'mist'); c.rect(x, y - 1, w, 2, 'slate'); c.rect(x + 2, y + 1, w - 4, 2, lit ? 'paper1' : 'haze'); }

/**
 * Hành lang T1 (dựng theo trí tưởng tượng, KHÔNG đo từ ảnh). Ba mốc định hướng giữ nguyên vị trí qua các thời:
 * (1) cửa đôi có ô thoáng bán nguyệt x=52..112, (2) đồng hồ tròn dưới gờ tường x=250, (3) vòm cầu thang xuống tầng một x=300..372.
 * Lặp ngang 480 px: cột ở x=0 bọc qua mép.
 */
export function corridor(era = 2026) {
  const c = new Canvas(480, 270, eraPal(era), { wrap: true }), now = era === 2026, D = now ? 0 : 2;
  c.rect(0, 0, 480, 270, 'paper2');
  c.rect(0, 0, 480, 26, 'paper3'); c.rect(0, 26, 480, 3, 'haze'); c.line(0, 29, 479, 29, 'mist', 1, D);
  // quầng đèn trên tường
  const lamps = now ? [126, 366] : [240];
  for (const L of lamps) { c.poly([[L - 26, 46], [L + 26, 46], [L + 66, 172], [L - 66, 172]], 'paper1', 50); c.poly([[L - 20, 46], [L + 20, 46], [L + 44, 172], [L - 44, 172]], 'paper1'); }
  // chân tường sơn thẫm, gờ, sàn gạch
  c.rect(0, 172, 480, 46, 'paper3'); c.line(0, 172, 479, 172, 'mist', 1, D); c.line(0, 174, 479, 174, 'haze');
  c.rect(0, 218, 480, 6, 'haze'); c.rect(0, FLOOR, 480, 46, 'paper3'); c.line(0, FLOOR, 479, FLOOR, 'ink2');
  for (let i = 0; i < 12; i++) { if (i % 2) c.rect(i * 40, FLOOR + 2, 40, 12, 'haze'); else c.rect(i * 40, FLOOR + 14, 40, 32, 'haze'); }
  c.line(0, FLOOR + 14, 479, FLOOR + 14, 'mist', 1, D); for (let i = 0; i < 12; i++) c.line(i * 40, FLOOR + 2, i * 40, 269, 'mist', 1, 2);
  // (1) cửa đôi + ô thoáng bán nguyệt
  c.poly(Array.from({ length: 21 }, (_, k) => [82 + Math.cos(Math.PI + Math.PI * k / 20) * 33, 104 + Math.sin(Math.PI + Math.PI * k / 20) * 26]), now ? 'night' : 'paper1');
  c.arc(82, 104, 33, 26, Math.PI, Math.PI * 2, 'slate', 2); for (const a of [1.25, 1.5, 1.75]) c.line(82, 103, 82 + Math.cos(Math.PI * a) * 31, 103 + Math.sin(Math.PI * a) * 24, 'slate');
  c.rect(49, 104, 66, 120, 'slate'); for (const x of [52, 83]) { c.rect(x, 107, 29, 117, now ? 'haze' : 'wood'); for (let y = 112; y < 166; y += 4) c.rect(x + 4, y, 21, 1, now ? 'mist' : 'ink2'); c.frame(x + 4, 174, 21, 40, now ? 'mist' : 'ink2'); }
  c.rect(78, 166, 2, 7, 'ink2'); c.rect(85, 166, 2, 7, 'ink2');
  // cửa sổ song sắt
  c.rect(163, 88, 62, 62, 'slate'); c.rect(166, 91, 56, 56, 'night');
  if (now) { for (const [x, y] of [[176, 104], [208, 98], [196, 132]]) c.px(x, y, 'anL'); } else { c.poly([[166, 130], [222, 112], [222, 147], [166, 147]], 'haze', 50); }
  for (let x = 176; x < 222; x += 12) c.rect(x, 91, 1, 56, 'mist'); c.rect(166, 118, 56, 1, 'mist'); for (let x = 176; x < 222; x += 12) c.ring(x, 118, 4, 'mist'); c.rect(159, 150, 70, 3, 'haze'); c.line(159, 153, 228, 153, 'mist');
  // (2) đồng hồ
  clock(c, 250, 72, 12, 11, 59);
  // (3) vòm cầu thang xuống tầng một
  const arch = (m, k) => { c.rect(300 + m, 128, 73 - 2 * m, 96, k); c.disc(336, 128, 36 - m, k); };
  arch(-3, 'mist'); arch(-1, 'paper1'); arch(2, 'night'); c.dither(302, 150, 69, 16, 'slate', 50); c.rect(302, 166, 69, 58, 'mist'); c.dither(302, 166, 69, 8, 'slate', 50); /* lòng vòm sáng dần ở dải người chơi đứng để viền mực không chìm */ for (let i = 0; i < 5; i++) { c.rect(302 + i * 10, 187 + i * 7, 68 - i * 10, 7, i % 2 ? 'haze' : 'paper3'); c.rect(302 + i * 10, 187 + i * 7, 68 - i * 10, 1, 'slate'); }
  c.line(304, 150, 368, 194, 'paper3', 2); for (let x = 312; x < 366; x += 9) c.line(x, 150 + (x - 304) * 0.69, x, 178 + (x - 304) * 0.69, 'paper3');
  c.rect(297, 222, 78, 2, 'ink2');
  if (now) { // bảng tin: giấy trống, chữ do UI
    c.box(396, 98, 62, 54, 'mist', 'slate'); for (const [x, y, w, h, k] of [[401, 103, 18, 24, 'paper1'], [423, 101, 15, 20, 'paper2'], [442, 104, 12, 16, 'paper1'], [424, 126, 26, 20, 'paper1'], [402, 131, 16, 14, 'paper2']]) { c.rect(x, y, w, h, k); c.px(x + w / 2, y + 1, 'ink'); }
    c.box(384, 180, 12, 36, 'paper1', 'mist'); c.rect(387, 184, 6, 8, 'haze'); // hộp điện
    lamps.forEach((L) => tube(c, L - 30, 44, 60));
  } else {
    // thập niên 90 (hư cấu): khung gỗ trống, ghế băng, xe đạp phác bằng chì
    c.frame(396, 98, 62, 54, 'wood'); c.frame(398, 100, 58, 50, 'mist', 2);
    c.rect(132, 200, 92, 4, 'wood'); c.rect(136, 204, 4, 20, 'wood'); c.rect(216, 204, 4, 20, 'wood'); c.line(132, 204, 223, 204, 'ink2');
    for (const x of [404, 440]) { c.ring(x, 212, 11, 'ink2'); c.ring(x, 212, 10, 'mist', 2); } c.line(404, 212, 416, 194, 'ink2'); c.line(416, 194, 434, 194, 'ink2'); c.line(434, 192, 440, 212, 'ink2'); c.line(416, 194, 422, 212, 'ink2'); c.line(422, 212, 434, 196, 'ink2'); c.line(404, 212, 422, 212, 'ink2'); c.rect(412, 191, 8, 2, 'ink2'); c.line(432, 189, 438, 188, 'ink2');
    c.line(240, 29, 240, 40, 'mist'); c.poly([[230, 46], [234, 40], [246, 40], [250, 46]], 'slate'); c.rect(237, 46, 6, 3, 'paper1');
  }
  // cột (bọc qua mép) và lớp giấy can thứ hai: mép giấy chì đứt
  c.rect(-12, 29, 24, 195, 'paper3'); c.rect(-12, 29, 7, 195, 'paper1'); c.rect(8, 29, 4, 195, 'haze'); c.line(-13, 29, -13, 223, 'mist', 1, D); c.line(12, 29, 12, 223, 'mist', 1, D);
  c.rect(-16, 29, 32, 5, 'paper1'); c.line(-16, 34, 15, 34, 'mist'); c.rect(-16, 212, 32, 12, 'paper3'); c.line(-16, 212, 15, 212, 'mist');
  c.line(136, 60, 156, 84, 'mist', 1, 2); c.line(230, 160, 290, 160, 'mist', 1, 2); c.line(270, 100, 290, 90, 'mist', 1, 2);
  return c;
}

/** Phòng HAMIC (hư cấu): bảng trắng trống, bàn máy, máy thu băng, ghế trống có dây mic của Hà. */
export function hamic() {
  const c = new Canvas(480, 270, P1);
  c.rect(0, 0, 480, 270, 'paper2'); c.rect(0, 0, 480, 26, 'paper3'); c.rect(0, 26, 480, 3, 'haze'); c.line(0, 29, 479, 29, 'mist');
  for (const L of [150, 330]) { c.poly([[L - 26, 46], [L + 26, 46], [L + 80, 182], [L - 80, 182]], 'paper1', 50); c.poly([[L - 20, 46], [L + 20, 46], [L + 52, 182], [L - 52, 182]], 'paper1'); }
  c.rect(0, 182, 480, 36, 'paper3'); c.line(0, 182, 479, 182, 'mist'); c.rect(0, 218, 480, 6, 'haze'); c.rect(0, FLOOR, 480, 46, 'paper3'); c.line(0, FLOOR, 479, FLOOR, 'ink2'); for (let i = 0; i < 12; i++) c.rect(i * 40 + (i % 2 ? 0 : 0), FLOOR + (i % 2 ? 2 : 14), 40, i % 2 ? 12 : 32, 'haze'); c.line(0, FLOOR + 14, 479, FLOOR + 14, 'mist');
  // cửa ra hành lang
  c.rect(14, 96, 50, 128, 'slate'); c.rect(17, 99, 44, 125, 'haze'); c.rect(22, 106, 34, 34, 'night'); c.rect(55, 164, 3, 8, 'ink2'); c.frame(22, 150, 34, 64, 'mist');
  // bảng trắng: vùng trống cho lời giải do UI dựng
  c.box(92, 62, 176, 88, 'paper1', 'slate'); c.frame(93, 63, 174, 86, 'mist'); c.rect(92, 150, 176, 4, 'slate'); c.rect(110, 148, 10, 2, 'an'); c.rect(124, 148, 10, 2, 'red'); c.rect(236, 146, 14, 4, 'ink2');
  c.line(104, 134, 212, 134, 'mist', 1, 2); // đúng một dòng để trống
  clock(c, 296, 76, 12, 11, 59);
  // kệ hồ sơ
  c.box(388, 70, 78, 154, 'wood', 'ink2'); for (let r = 0; r < 4; r++) { const y = 74 + r * 37; c.rect(392, y, 70, 32, 'ink2'); let x = 394; const W = [7, 9, 6, 8, 10, 7, 6, 8]; W.forEach((w, k) => { if (x + w > 461 || (r === 2 && k === 3)) { x += w; return; } const h = 20 + ((k * 7 + r * 5) % 9); c.rect(x, y + 32 - h, w - 1, h, ['paper1', 'haze', 'paper3', 'mist'][(k + r) % 4]); c.rect(x + 1, y + 36 - h, w - 3, 2, 'slate'); x += w; }); }
  // bàn dài + máy + máy thu băng
  c.rect(112, 188, 196, 5, 'wood'); c.line(112, 193, 307, 193, 'ink2'); for (const x of [116, 208, 300]) c.rect(x, 194, 4, 30, 'slate');
  c.box(132, 160, 40, 26, 'ink2', 'ink'); c.rect(135, 163, 34, 19, 'night'); c.rect(138, 166, 28, 2, 'anL'); c.rect(138, 171, 19, 2, 'mist'); c.rect(138, 176, 24, 2, 'mist'); c.rect(149, 186, 6, 2, 'ink'); c.rect(128, 186, 16, 2, 'haze');
  c.box(196, 172, 38, 16, 'slate', 'ink'); c.disc(206, 180, 4, 'paper1'); c.disc(223, 180, 4, 'paper1'); c.px(206, 180, 'ink'); c.px(223, 180, 'ink'); c.rect(212, 184, 6, 2, 'amber'); // máy thu chạy pin
  c.poly([[250, 186], [270, 184], [272, 188], [250, 188]], 'paper1'); c.line(250, 187, 271, 185, 'mist'); c.box(278, 181, 18, 7, 'linhL', 'ink'); c.rect(281, 179, 10, 2, 'paper1'); // sổ can; sách kẹp bưu thiếp
  // ghế
  const chair = (x, k) => { c.rect(x, 180, 3, 44, k); c.rect(x, 182, 14, 3, k); c.rect(x, 190, 14, 2, k); c.rect(x, 202, 20, 3, k); c.rect(x + 17, 205, 3, 19, k); };
  chair(146, 'ink2'); chair(262, 'ink2');
  // ghế trống của Hà ở mép vùng thu: chỉ có dây mic đã rút, không vẽ người
  chair(336, 'ink'); c.arc(348, 200, 16, 22, 0.2, Math.PI * 0.75, 'ink', 1); c.rect(362, 203, 5, 3, 'ink'); c.rect(367, 204, 2, 1, 'haze'); c.line(318, 221, 337, 218, 'ink');
  tube(c, 120, 44, 60); tube(c, 300, 44, 60);
  return c;
}

/** Nếp gấp giấy can: tấm giấy hai lớp dựng đứng, mép gập có lằn. Đáy-giữa tại (x, y). */
export function fold(c, x, y, h = 74, K = { a: 'paper1', b: 'paper2', line: 'ink', crease: 'cyan', dash: 'mist' }) {
  const t = new Canvas(c.w, c.h, c.pal);
  t.poly([[x - 16, y - h + 12], [x + 3, y - h], [x + 3, y], [x - 12, y]], K.b); t.poly([[x + 3, y - h], [x + 14, y - h + 16], [x + 12, y], [x + 3, y]], K.a);
  t.outline(K.line); for (let k = 0; k < 5; k++) t.line(x - 11, y - h + 22 + k * 9, x - 1, y - h + 18 + k * 9, K.dash, 1, 2);
  t.line(x + 3, y - h, x + 3, y - 1, K.crease, 2); t.poly([[x + 3, y - h], [x + 14, y - h + 16], [x + 4, y - h + 15]], K.crease); c.blit(t, 0, 0);
}

// ───── Tín hiệu 16×16. Khác nhau bằng HÌNH: đặc/rỗng, góc/tròn, liền/đứt ─────
export const SIGNALS = {
  'sig.strike': (c) => { c.poly([[1, 3], [15, 3], [8, 14]], 'red'); c.outline('ink'); c.rect(7, 5, 2, 4, 'paper1'); },
  'sig.unblockable': (c) => { c.line(3, 3, 12, 12, 'red', 4); c.line(12, 3, 3, 12, 'red', 4); c.outline('ink'); },
  'sig.parryable': (c) => { c.rect(2, 2, 2, 12, 'paper1'); c.rect(4, 2, 2, 2, 'paper1'); c.rect(4, 12, 2, 2, 'paper1'); c.rect(12, 2, 2, 12, 'paper1'); c.rect(10, 2, 2, 2, 'paper1'); c.rect(10, 12, 2, 2, 'paper1'); c.rect(7, 7, 2, 2, 'amber'); c.outline('ink'); },
  'sig.zone': (c) => { c.rect(1, 7, 14, 8, 'redL'); c.dither(1, 7, 14, 8, 'red', 'diag'); c.frame(0, 6, 16, 10, 'ink'); for (const x of [2, 7, 12]) { c.rect(x, 1, 2, 4, 'red'); } },
  'sig.certain': (c) => { c.disc(8, 8, 5, 'red'); c.outline('ink'); c.rect(7, 0, 2, 3, 'ink'); c.rect(7, 13, 2, 3, 'ink'); c.rect(0, 7, 3, 2, 'ink'); c.rect(13, 7, 3, 2, 'ink'); c.rect(7, 7, 2, 2, 'paper1'); },
  'sig.probable': (c) => { for (const [a, b, d, e] of [[8, 0, 15, 7], [15, 8, 8, 15], [7, 15, 0, 8], [0, 7, 7, 0]]) { c.line(a, b, d, e, 'ink', 2, 2); } c.rect(7, 7, 2, 2, 'red'); },
  'sig.safe': (c) => { c.poly([[8, 1], [15, 8], [15, 11], [8, 5], [1, 11], [1, 8]], 'cyan'); c.rect(3, 13, 10, 2, 'cyan'); c.outline('ink'); },
  'sig.objective': (c) => { c.rect(3, 1, 2, 14, 'ink'); c.poly([[5, 1], [14, 5], [5, 9]], 'amber'); c.line(5, 0, 14, 4, 'ink'); c.line(14, 5, 5, 9, 'ink'); c.rect(1, 14, 6, 2, 'ink'); },
};
export function signal(id) { const c = new Canvas(16, 16, P1); SIGNALS[id](c); return c; }

// ───── HUD 480×48, đối xứng, lòng thanh để trong suốt cho engine vẽ máu ─────
export const HUD = { w: 480, h: 48, active: [32, 8, 144, 9], reserve: [32, 21, 104, 6], energy: [32, 31, 80, 4], portrait: [6, 6, 22, 22], tag: [142, 21, 12, 12], assist: [158, 21, 12, 12], name: [32, 38, 144, 10], timer: [212, 4, 56, 24] };
export function hudFrame(pal = P1, K = { line: 'ink', bg: 'paper1', dim: 'mist' }) {
  const c = new Canvas(HUD.w, HUD.h, pal);
  const half = (mir) => {
    const R = ([x, y, w, h], f) => f(mir ? 480 - x - w : x, y, w, h);
    const slot = (r, t = 1) => R(r, (x, y, w, h) => { for (let k = 1; k <= t; k++) c.frame(x - k, y - k, w + 2 * k, h + 2 * k, k === t ? K.line : K.bg); });
    slot(HUD.active, 2); slot(HUD.reserve); slot(HUD.energy);
    R(HUD.portrait, (x, y, w, h) => { c.frame(x, y, w, h, K.line); c.frame(x + 1, y + 1, w - 2, h - 2, K.bg); });
    // đội 0: tai giấy vuông; đội 1: tai giấy vát → phân biệt bên không cần màu
    R([176, 6, 10, 13], (x, y) => { if (mir) c.poly([[x + 10, y], [x, y], [x + 10, y + 13]], K.line); else c.rect(x + 2, y, 6, 13, K.line); });
    R([32 + 144 / 2, 5, 1, 3], (x, y) => c.rect(x, y, 1, 3, K.line)); // vạch nửa máu (trùm rút lui)
    R(HUD.tag, (x, y, w, h) => { c.frame(x, y, w, h, K.line); c.px(x, y, null); c.px(x + w - 1, y, null); c.px(x, y + h - 1, null); c.px(x + w - 1, y + h - 1, null); });
    R(HUD.assist, (x, y) => { c.poly([[x + 6, y - 1], [x + 13, y + 6], [x + 6, y + 13], [x - 1, y + 6]], K.line); c.poly([[x + 6, y + 1], [x + 11, y + 6], [x + 6, y + 11], [x + 1, y + 6]], null); });
  };
  half(false); half(true);
  { const [x, y, w, h] = HUD.timer; c.frame(x, y, w, h, K.line); c.frame(x + 1, y + 1, w - 2, h - 2, K.bg); c.line(x + 6, y + h, x + w - 7, y + h, K.dim, 1, 2); }
  return c;
}
