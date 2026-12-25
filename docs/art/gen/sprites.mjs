// Nhân vật, quái, trùm: dựng từ khung xương + bản đồ điểm ảnh đầu. Gốc tọa độ pose = pivot giữa-đáy (0,0), y âm là lên.
import { Canvas } from './lib.mjs';
import { P1 } from './palette.mjs';

export const FW = 64, FH = 48, PX = 32, PY = 48;

// H tóc, h tóc sáng, S da, s da tối, E mắt, A màu riêng, a màu riêng sáng, W trắng, M miệng
export const HEADS = {
  an: [
    '.A...HH.H...', 'A..HHHHHHH..', 'A.HHHHhhHHHH', 'AHHHHHHHHHH.', '.AHHHHSHHSH.', 'HHHHHSSSSSS.', '.HHHSSESSES.', '..HHSSESSES.', '..HsSSSSSSS.', '...ssSSMMS..', '.....sss....'],
  quang: [
    'HH..HHH.....', '.HHHHHHHHH..', 'HHHHHHHHHHH.', '.HHHHhhHHHH.', 'aAAAAAAAAAAA', 'HHHHSSSSSSS.', '.HHSSSESSES.', '...SSSESSES.', '...sSSSSSSS.', '...ssSSMMS..', '.....sss....'],
  linh: [
    'HHH.........', 'HHHHHHHHH...', '.HAAAAAAAAA.', '.HAWaaAWaaA.', '.HHAAAHAAAH.', '.HHHhHHSHHS.', '.HHSSSESSES.', '.HHSSSESSES.', '.HHsSSSSSSS.', '..HHsSSMMS..', '..H..sss....'],
  son: [
    '...AAAAAAA..', '..AaaAAAAAA.', '..AAAAAAAAA.', '.AAAAAAAAAA.', 'AAAAAAAAAAAA', '.HHSSSSSSSS.', '.HsSSHHSHHS.', '.ssSSSESSES.', '.ssSSSSSSSS.', '..ssSSMMMS..', '...ssssss...'],
};
export const SPEC = {
  an: { c: 'an', l: 'anL', hair: 'ink', hairL: 'ink2', pants: 'ink2', shoe: 'paper1', sw: 4, hw: 3, leg: 3, arm: 2, hip: -11, sh: -19, neck: -19 },
  quang: { c: 'quang', l: 'quangL', hair: 'ink', hairL: 'skin2', pants: 'slate', shoe: 'ink', sw: 6, hw: 3, leg: 3, arm: 3, hip: -11, sh: -20, neck: -20 },
  linh: { c: 'linh', l: 'linhL', hair: 'ink', hairL: 'night', pants: 'ink2', shoe: 'ink', sw: 4, hw: 4, leg: 2, arm: 2, hip: -11, sh: -18, neck: -18, coat: true },
  son: { c: 'son', l: 'sonL', hair: 'ink', hairL: 'ink2', pants: 'ink2', shoe: 'wood', sw: 8, hw: 6, leg: 4, arm: 4, hip: -10, sh: -20, neck: -20 },
};
// d: hạ thân (px). lean: vai lệch trước. fF/fB: bàn chân trước/sau [x, y]. hF/hB: bàn tay. wa: góc vũ khí (độ, 0 = ra trước, -90 = lên).
export const POSES = {
  idle: [
    { d: 0, lean: 0, fF: [4, 0], fB: [-4, 0], hF: [7, -11], hB: [-6, -10], wa: -60 },
    { d: 1, lean: 0, fF: [4, 0], fB: [-4, 0], hF: [7, -10], hB: [-6, -9], wa: -60 }],
  // Chân trụ lùi đều: +9 → 0 → (đổi chân) để đo được độ trượt
  run: [
    { d: 1, lean: 3, fF: [9, 0], fB: [-9, -4], hF: [-3, -10], hB: [8, -13], wa: -20, plant: 'F' },
    { d: 0, lean: 3, fF: [0, 0], fB: [-3, -5], hF: [3, -10], hB: [2, -11], wa: -25, plant: 'F' },
    { d: 1, lean: 3, fF: [-9, -4], fB: [9, 0], hF: [10, -13], hB: [-5, -11], wa: -30, plant: 'B' },
    { d: 0, lean: 3, fF: [-3, -5], fB: [0, 0], hF: [5, -11], hB: [-1, -10], wa: -25, plant: 'B' }],
  attack: [
    { d: 1, lean: -2, fF: [5, 0], fB: [-5, 0], hF: [-7, -19], hB: [6, -13], wa: -150, phase: 'startup' },
    { d: 2, lean: 4, fF: [10, 0], fB: [-8, 0], hF: [13, -14], hB: [-6, -13], wa: 0, phase: 'active' },
    { d: 1, lean: 2, fF: [7, 0], fB: [-6, 0], hF: [10, -7], hB: [-5, -11], wa: 50, phase: 'recovery' }],
  jump: [{ d: -2, lean: 1, fF: [5, -7], fB: [-4, -2], hF: [7, -20], hB: [-7, -16], wa: -80 }],
  fall: [{ d: -2, lean: 1, fF: [5, -3], fB: [-5, -5], hF: [9, -19], hB: [-9, -20], wa: -40 }],
  dodge: [{ d: 5, lean: 6, fF: [9, 0], fB: [-9, 0], hF: [3, -5], hB: [-6, -10], wa: 170 }],
  guard: [{ d: 2, lean: -1, fF: [5, 0], fB: [-6, 0], hF: [9, -16], hB: [7, -11], wa: -90, guard: true }],
  hitstun: [{ d: 1, lean: -5, fF: [5, 0], fB: [-5, 0], hF: [7, -19], hB: [3, -21], wa: -110, hit: true }],
  ko: [{ lie: true }],
};
export const GRID = { cols: 4, rows: [['idle', 2], ['run', 4], ['attack', 3], ['jump', 1, 'fall', 1, 'dodge', 1, 'guard', 1], ['hitstun', 1, 'ko', 1]] };

const rot = (a, l) => [Math.cos(a * Math.PI / 180) * l, Math.sin(a * Math.PI / 180) * l];
function limb(c, a, b, bend, k, t) { const m = [(a[0] + b[0]) / 2 + bend, (a[1] + b[1]) / 2]; c.line(a[0], a[1], m[0], m[1], k, t); c.line(m[0], m[1], b[0], b[1], k, t); }
const part = (c, fn, line) => { const t = new Canvas(c.w, c.h, c.pal); fn(t); t.outline(line); c.blit(t, 0, 0); };

const WEAPON = {
  // An: thước hình dấu ngoặc vuông, ôm lấy một đoạn để "lặp lại"
  an(c, x, y, a, p) { const [ux, uy] = rot(a, 1), n = [uy, -ux], q = (s, t) => [x + ux * s + n[0] * t, y + uy * s + n[1] * t]; const act = p.phase === 'active', lo = act ? 1 : -6, hi = act ? 14 : 10, f = Math.abs(a) > 90 ? -1 : 1; const A = q(lo, 0), B = q(hi, 0); c.line(...A, ...B, 'paper1', 2); c.line(...B, ...q(hi, -5 * f), 'paper1', 2); c.line(...A, ...q(lo, -4 * f), 'paper1', 2); const m = q((lo + hi) / 2, 0); c.rect(Math.round(m[0]), Math.round(m[1]), 2, 2, 'an'); },
  // Quang: quả nặng trên dây
  quang(c, x, y, a, p) { const L = p.phase === 'active' ? 11 : 6, aa = p.phase || p.plant || p.guard ? a : 90; const [ux, uy] = rot(aa, L); c.line(x, y, x + ux, y + uy, 'paper1'); const bx = Math.round(x + ux), by = Math.round(y + uy); c.disc(bx, by, 3, 'slate'); c.rect(bx - 1, by - 2, 2, 1, 'paper1'); c.px(bx - 2, by - 1, 'paper1'); },
  // Linh: bình tam giác, chất lỏng thấy được
  linh(c, x, y, a, p) { x = Math.round(x); y = Math.round(y); const up = p.phase === 'active'; if (up) { c.poly([[x + 1, y - 1], [x + 8, y - 5], [x + 8, y + 5], [x + 1, y + 2]], 'paper1'); c.poly([[x + 4, y - 2], [x + 8, y - 4], [x + 8, y + 5], [x + 4, y + 2]], 'linhL'); } else { c.rect(x - 1, y - 5, 3, 3, 'paper1'); c.poly([[x - 1, y - 2], [x + 2, y - 2], [x + 5, y + 4], [x - 4, y + 4]], 'paper1'); c.poly([[x - 2, y + 1], [x + 3, y + 1], [x + 5, y + 4], [x - 4, y + 4]], 'linhL'); } },
  // Sơn: khiên tinh thể lục giác gắn cẳng tay
  son(c, x, y, a, p) { x = Math.round(x); y = Math.round(y); const h = p.guard ? 13 : 9, w = p.guard ? 5 : 4; const pts = [[x, y - h], [x + w, y - h + 4], [x + w, y + h - 5], [x, y + h - 1], [x - w, y + h - 5], [x - w, y - h + 4]]; c.poly(pts, 'sonL'); c.poly([[x, y - h], [x + w, y - h + 4], [x + w, y + h - 5], [x, y + h - 1]], 'son'); c.line(x - 1, y - h + 2, x - w + 1, y + h - 7, 'paper1'); },
};

function head(c, id, x, y, p) {
  const S = SPEC[id]; const eye = p.hit ? 'skin2' : 'ink';
  c.stamp(HEADS[id], Math.round(x) - 6, Math.round(y) - 11, { H: S.hair, h: S.hairL, S: 'skin', s: 'skin2', E: eye, M: p.hit ? 'ink' : 'skin2', A: S.c, a: S.l, W: 'paper1' });
}
function lie(c, id) { // KO: nằm ngang, vật nhận dạng rơi bên cạnh
  const S = SPEC[id], ox = PX, oy = PY - 1;
  c.line(ox + 2, oy - 2, ox + 13, oy - 2, S.pants, S.leg); c.rect(ox + 13, oy - 4, 3, 4, S.shoe);
  c.poly([[ox - 7, oy - S.sw - 1], [ox + 4, oy - 5], [ox + 4, oy], [ox - 7, oy]], S.c); c.line(ox - 6, oy - 3, ox + 2, oy - 3, S.l);
  c.line(ox - 5, oy - 1, ox + 1, oy - 1, 'skin', 2); head(c, id, ox - 12, oy, { hit: true }); c.outline('ink');
}
/** Vẽ một khung 64×48, trả Canvas. noOutline: chỉ lớp màu (dùng cho hướng in lệch bản). */
export function fighterFrame(id, anim, i, pal = P1) {
  const c = new Canvas(FW, FH, pal), S = SPEC[id], p = POSES[anim][i];
  if (p.lie) { lie(c, id); return c; }
  const at = ([x, y]) => [PX + x, PY - 1 + y];
  const hip = at([0, S.hip + p.d]), sh = at([p.lean, S.sh + p.d]), wide = id === 'son' ? 1.2 : 1;
  const fF = at([p.fF[0] * wide, p.fF[1]]), fB = at([p.fB[0] * wide, p.fB[1]]);
  const reach = id === 'son' ? (p.phase === 'active' ? 11 : 2) : id === 'quang' ? 1 : 0;
  const hF = at([p.hF[0] + (p.hF[0] > 0 ? reach : -reach), p.hF[1] + p.d]), hB = at([p.hB[0] - (p.hB[0] > 0 ? 0 : reach), p.hB[1] + p.d]);
  const foot = (f, k) => c.rect(Math.round(f[0]) - 2, Math.round(f[1]) - 1, id === 'son' ? 6 : 5, 2, k);
  // sau lưng
  if (id === 'an') { c.poly([[sh[0] - 8, sh[1] + 1], [sh[0] - 3, sh[1]], [hip[0] - 2, hip[1]], [hip[0] - 7, hip[1]]], 'slate'); c.rect(Math.round(sh[0]) - 8, Math.round(sh[1]) + 5, 3, 1, 'haze'); }
  if (id === 'quang') { const w = p.plant || p.phase === 'active' ? 0 : 3; c.line(sh[0] - 5, sh[1] - 6, sh[0] - 11, sh[1] - 7 + w, 'quang', 2); c.line(sh[0] - 5, sh[1] - 5, sh[0] - 9, sh[1] - 3 + w, 'quangL', 1); }
  if (id === 'son') { c.poly([[sh[0] - 9, sh[1] + 3], [sh[0] - 12, sh[1] - 5], [sh[0] - 7, sh[1] - 1], [sh[0] - 5, sh[1] - 8], [sh[0] - 2, sh[1] + 2]], 'sonL'); }
  limb(c, [sh[0] - S.sw + 2, sh[1] + 2], hB, -1, 'ink2', S.arm); c.rect(Math.round(hB[0]) - 1, Math.round(hB[1]) - 1, 2, 2, 'skin2');
  limb(c, [hip[0] - 2, hip[1]], [fB[0], fB[1] - 2], p.plant ? 2 : 0, id === 'quang' ? 'ink2' : 'ink2', S.leg); foot(fB, id === 'an' ? 'haze' : S.shoe);
  part(c, (t) => { limb(t, [hip[0] + 2, hip[1]], [fF[0], fF[1] - 2], 1, S.pants, S.leg); }, 'ink'); foot(fF, S.shoe);
  // thân
  part(c, (t) => {
    t.poly([[sh[0] - S.sw, sh[1]], [sh[0] + S.sw, sh[1]], [hip[0] + S.hw, hip[1] + 1], [hip[0] - S.hw, hip[1] + 1]], S.c);
    if (S.coat) { const sway = p.plant ? 3 : 0; t.poly([[hip[0] - S.hw, hip[1] - 1], [hip[0] + S.hw, hip[1] - 1], [hip[0] + 5 - sway, hip[1] + 7], [hip[0] - 6 - sway, hip[1] + 6]], S.c); }
  }, 'ink');
  const X = Math.round(sh[0]), Y = Math.round(sh[1]);
  if (id === 'an') { c.rect(X - 4, Y, 7, 2, 'anL'); c.rect(X + 1, Y + 2, 1, 4, 'anL'); }
  if (id === 'quang') { for (let k = 0; k < 4; k++) { c.px(X + 3 - k, Y + 3 + k, 'quangL'); c.px(X + 3 - k, Y + 4 + k, 'quangL'); c.px(X + k - 1 + 0, Y + 0 + k, 'quangL'); } }
  if (id === 'linh') { c.line(X + 2, Y, hip[0] + 3, hip[1] + 6, 'linhL'); c.rect(X - 2, Y, 4, 2, 'paper1'); }
  if (id === 'son') { c.rect(X - 6, Y + 7, 13, 2, 'wood'); c.rect(X + 1, Y + 7, 2, 2, 'paper1'); c.line(X - 6, Y + 1, X + 5, Y + 1, 'sonL'); }
  head(c, id, sh[0] + 1, sh[1] + 1, p);
  // tay trước + vũ khí
  const w = (t) => WEAPON[id](t, hF[0], hF[1], p.wa, p);
  if (id !== 'son') part(c, w, 'ink');
  part(c, (t) => { limb(t, [sh[0] + S.sw - 3, sh[1] + 3], hF, id === 'son' ? 0 : -1, S.c, S.arm); }, 'ink');
  c.rect(Math.round(hF[0]) - 1, Math.round(hF[1]) - 1, 3, 2, 'skin');
  if (id === 'son') part(c, w, 'ink');
  c.outline('ink');
  return c;
}

// ───── Quái ─────
export const ENEMY = {
  'enemy.ban_nhap': { file: 'enemy_ban_nhap', w: 48, h: 40, rows: [['idle', 2], ['run', 4], ['attack', 3], ['hitstun', 1, 'ko', 1]], cols: 4 },
  'enemy.tia_quet': { file: 'enemy_tia_quet', w: 32, h: 32, rows: [['idle', 2], ['attack', 3], ['hitstun', 1, 'ko', 1]], cols: 3 },
  'enemy.vi_phan': { file: 'enemy_vi_phan', w: 32, h: 32, rows: [['idle', 2], ['attack', 3], ['split', 1, 'ko', 1]], cols: 3 },
};
export function enemyFrame(id, anim, i, pal = P1) {
  const E = ENEMY[id], c = new Canvas(E.w, E.h, pal), cx = E.w / 2, by = E.h - 1;
  if (id === 'enemy.ban_nhap') {
    // Tờ nháp vò, đứng bằng hai nếp gấp; mặt là vết gạch đỏ. Không có đầu tách khỏi thân → khác hẳn người.
    if (anim === 'ko') { c.poly([[cx - 15, by - 4], [cx - 6, by - 7], [cx + 4, by - 3], [cx + 14, by - 6], [cx + 16, by + 1], [cx - 16, by + 1]], 'paper1'); c.line(cx - 9, by - 3, cx + 8, by - 2, 'mist', 1, 2); c.outline('ink'); return c; }
    const run = [[7, -7], [1, -2], [-7, 7], [-2, 1]][i] || [4, -4]; const a = anim === 'attack' ? i : -1;
    const f = anim === 'run' ? run : a === 1 ? [9, -6] : [5, -5]; const lean = anim === 'run' ? 3 : [-4, 7, 3][a] ?? (anim === 'hitstun' ? -5 : 0); const b = anim === 'idle' ? i : a === 1 ? 3 : 0;
    const ly = (k) => (anim === 'run' && ((i < 2) !== (k === 0)) ? -3 : 0);
    [0, 1].forEach((k) => { c.poly([[cx - 4 + k * 5, by - 9], [cx + 1 + k * 5, by - 9], [cx + f[k] + 2, by + 1 + ly(k)], [cx + f[k] - 2, by + 1 + ly(k)]], k ? 'haze' : 'paper3'); });
    const T = by - 27 + b; c.poly([[cx - 7 + lean, T + 2], [cx + 3 + lean, T], [cx + 8 + lean, T + 5], [cx + 7, by - 7], [cx, by - 9], [cx - 8, by - 6]], 'paper1');
    c.poly([[cx + 3 + lean, T], [cx + 8 + lean, T + 5], [cx + 3 + lean, T + 5]], 'haze'); // góc giấy gập
    for (let r = 0; r < 4; r++) c.line(cx - 5 + lean * (1 - r / 4), T + 9 + r * 3, cx + 4 + lean * (1 - r / 4), T + 9 + r * 3, 'mist', 1, 2);
    const arm = { x: [-13, 17, 14][a] ?? (anim === 'run' ? 10 : 9), y: [T + 1, T + 10, by - 6][a] ?? T + 15 };
    c.poly([[cx + 2 + lean, T + 9], [cx + 5 + lean, T + 13], [cx + arm.x, arm.y + 2], [cx + arm.x + (a === 0 ? -3 : 3), arm.y - 2]], 'paper3'); c.outline('ink');
    c.line(cx - 4 + lean, T + 4, cx + 1 + lean, T + 8, 'red', 2); c.line(cx + 1 + lean, T + 4, cx - 4 + lean, T + 8, 'red', 2);
    if (a === 1) c.line(cx + 12, T + 3, cx + 20, T + 11, 'red', 2);
    return c;
  }
  if (id === 'enemy.tia_quet') {
    const y = (anim === 'idle' && i ? 13 : 12), t = anim === 'ko' ? 14 : 0, on = anim === 'attack' && i === 1;
    c.poly([[cx - 11, y - 3 + t], [cx + 9, y - 3 + (t ? 11 : 0)], [cx + 11, y + 3 + t], [cx - 11, y + 5 + t]], 'slate'); // thanh máy quét
    c.rect(cx - 8, y - 6 + t, 12, 3, 'ink2'); c.rect(cx - 11, y + 3 + t, 22, 2, t ? 'mist' : on ? 'paper1' : 'redL');
    c.poly([[cx - 5, y + 5 + t], [cx + 5, y + 5 + t], [cx + 2, y + 10 + t], [cx - 2, y + 10 + t]], 'ink2'); c.outline('ink');
    if (!t) { c.rect(cx - 1, y + 7, 3, 2, 'red'); if (anim === 'attack' && i === 0) { c.line(cx, y + 12, cx, y + 18, 'red', 1, 2); } if (on) c.rect(cx - 1, y + 11, 3, 9, 'red'); if (anim === 'hitstun') c.line(cx - 8, y - 2, cx + 6, y + 3, 'paper1'); }
    return c;
  }
  // vi_phan: mũi tam giác Δ mang đoạn cong, lao theo tiếp tuyến; vỡ thành hai nửa giống hệt
  const tri = (x, y, r, a, k) => { const q = [0, 135, 225].map((d) => { const [u, v] = rot(a + d, d ? r * 0.95 : r); return [x + u, y + v]; }); c.poly(q, k); return q; };
  const cy = 16;
  if (anim === 'split') { tri(cx - 7, cy - 4, 7, -25, 'paper1'); tri(cx + 6, cy + 5, 7, 25, 'paper1'); c.outline('ink'); c.px(cx - 6, cy - 4, 'red'); c.px(cx + 7, cy + 5, 'red'); return c; }
  if (anim === 'ko') { tri(cx - 6, by - 4, 6, 80, 'haze'); tri(cx + 7, by - 4, 6, 100, 'haze'); c.outline('ink'); return c; }
  const a = anim === 'attack' ? [-35, 0, 20][i] : 0, r = anim === 'attack' && i === 1 ? 13 : 11, yy = cy + (anim === 'idle' ? i : 0);
  tri(cx, yy, r, a, 'paper1'); const [u, v] = rot(a, 1); c.line(cx - u * 8, yy - v * 8, cx + u * 5, yy + v * 5, 'haze', 2); c.outline('ink');
  c.rect(Math.round(cx + u * 2) - 1, Math.round(yy + v * 2) - 1, 3, 3, 'red');
  if (anim === 'attack' && i < 2) { const s = i ? 'red' : 'mist'; c.line(cx - 15, yy - (i ? 6 : 0), cx - 10, yy - (i ? 4 : 2), s, 1, i ? 0 : 2); c.line(cx - 15, yy + 6, cx - 10, yy + 4, s, 1, i ? 0 : 2); }
  return c;
}

// ───── Trùm Giải tích: các dải giấy chia đôi đứng dưới một đường cong (tổng dưới), mỗi dải hẹp bằng nửa dải trước,
// đỉnh tiến sát chấm đỏ ở mép trước mà không chạm. Tiếp tuyến là giáo. Không có mặt, tay, chân người. ─────
export const BOSS = { file: 'boss_gt_sheet', w: 128, h: 80, cols: 3, rows: [['idle', 2], ['attack', 3], ['phase2', 2, 'hitstun', 1]] };
export function bossFrame(anim, i, pal = P1) {
  const c = new Canvas(BOSS.w, BOSS.h, pal), cx = 64, by = 80, a = anim === 'attack' ? i : -1, p2 = anim === 'phase2', hit = anim === 'hitstun';
  const lean = [-9, 10, 5][a] ?? (hit ? -12 : 2), bob = (anim === 'idle' || p2) ? i : 0, gap = p2 ? 3 : 1;
  const W = [18, 9, 5, 3, 2], H = [25, 38, 45, 49, 52]; const total = W.reduce((x, y) => x + y) + gap * 4;
  const skew = (x, up) => x + lean * (up / 52) ** 2;
  // dải giấy kéo lê phía sau
  let x = cx - total / 2; const x0 = x;
  c.poly([[x0 + 2, by - 20], [x0 - 9, by - 13 + bob], [x0 - 17, by - 3], [x0 - 12, by - 1], [x0 - 5, by - 9 + bob], [x0 + 2, by - 10]], 'haze');
  c.poly([[x0 + 2, by - 9], [x0 - 7, by - 3], [x0 - 9, by], [x0 + 2, by]], 'paper3');
  const S = [];
  W.forEach((w, k) => { const h = H[k] - bob * (k > 0 ? 1 : 0), lift = p2 && k ? [0, 5, 2, 7, 4][k] : 0; S.push([x, w, h, lift]); x += w + gap; });
  S.forEach(([sx, w, h, lift], k) => { for (let u = lift; u < h; u++) { const y = by - 1 - u, xx = Math.round(skew(sx, u)); c.rect(xx, y, w, 1, k % 2 ? 'paper2' : 'paper1'); if (w > 4) c.rect(xx, y, Math.ceil(w / 4), 1, 'haze'); } });
  c.outline('ink');
  S.forEach(([sx, w, h, lift], k) => { // mép dải + vạch chia đôi kế tiếp bằng chì đứt
    if (k && !p2) for (let u = 0; u < H[k - 1]; u++) c.px(Math.round(skew(sx - 1, u)), by - 1 - u, 'ink');
    if (w > 4) for (let u = 3; u < h - 3; u++) if (Math.floor(u / 2) % 2) c.px(Math.round(skew(sx + w / 2 + 1, u)), by - 1 - u, 'mist');
    if (p2) for (let u = lift; u < lift + h * [0.62, 0.5, 0.4, 0.3, 0.2][k]; u++) c.rect(Math.round(skew(sx, u)), by - 1 - u, w, 1, 'ink2'); // mực tích lũy
  });
  // đường cong trùm lên các đỉnh, tiến về chấm giới hạn
  const L = [skew(cx + total / 2 + 5, 58), by - 60 + bob], C0 = [skew(x0 - 3, 20), by - 22]; let prev = C0;
  for (let t = 1; t <= 24; t++) { const u = t / 24; const q = [C0[0] + (L[0] - 4 - C0[0]) * u, C0[1] + (L[1] - C0[1]) * (1 - (1 - u) ** 2.4)]; c.line(...prev, ...q, 'ink', 2); prev = q; }
  c.disc(Math.round(L[0]), Math.round(L[1]), 2, hit ? 'mist' : 'red'); c.ring(Math.round(L[0]), Math.round(L[1]), 5, 'ink', p2 ? 0 : 2);
  // tiếp tuyến
  const [P, Q, col, dash] = { 0: [[-46, -70], [44, -34], 'red', 3], 1: [[-22, -56], [57, -8], 'red', 0], 2: [[-14, -46], [54, -2], 'slate', 0] }[a] ?? [[-48, -22 + bob], [0, -70 + bob], 'slate', 0];
  const p = [cx + P[0], by + P[1]], q = [cx + Q[0], by + Q[1]];
  if (dash) c.line(...p, ...q, col, 2, dash); else { const t = new Canvas(c.w, c.h, pal); t.line(...p, ...q, col, 2); t.outline('ink'); c.blit(t, 0, 0); }
  return c;
}
export function sheet(rows, cols, w, h, fn, pal = P1) {
  const s = new Canvas(cols * w, rows.length * h, pal), anims = {};
  rows.forEach((r, j) => { let x = 0; for (let k = 0; k < r.length; k += 2) { anims[r[k]] = { row: j, col: x, frames: r[k + 1] }; for (let i = 0; i < r[k + 1]; i++) s.blit(fn(r[k], i, pal), (x++) * w, j * h); } });
  return { canvas: s, anims };
}
