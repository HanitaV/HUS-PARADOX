/**
 * Hình mã của địa hình có cơ chế (hazard.*) và vật của khu rộng. Nghĩa nằm ở `state` (src/sim/ext/README.md).
 * Dấu chung của BẪY: tấm đế sọc chéo. Vật thường không có đế này.
 */
import type { Pose } from './actors';
import type { Tone } from './palette';
import { box, disc, poly, ring } from './shapes';

type Ctx = CanvasRenderingContext2D;
type Shape = (c: Ctx, w: number, h: number, tone: Tone, pose: Pose) => void;
const DARK = '#0a0b10';

const stroke = (c: Ctx, color: string, w: number, ...p: number[]): void => {
  c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(p[0] as number, p[1] as number);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] as number, p[i + 1] as number);
  c.stroke();
};
/** Đế sọc chéo, đỉnh ở y. */
function plate(c: Ctx, w: number, a: string, y = -4): void {
  box(c, DARK, -w / 2, y, w, 4);
  for (let x = -w / 2; x < w / 2 - 2; x += 6) poly(c, a, x, y + 4, x + 3, y, Math.min(w / 2, x + 6), y, x + 3, y + 4);
}
const at = (p: Pose): string => p.state?.split(':')[1] ?? '';

/** Quạt trong lồng, mũi tên chỉ hướng thổi; đang thổi thì có vệt gió. dir: góc xoay so với bên phải. */
const fan = (dir: number): Shape => (c, w, _h, [m, d, a], p) => {
  plate(c, w, a);
  box(c, d, -2, -8, 4, 5);
  const on = at(p) === 'on';
  c.save();
  c.translate(0, -16);
  c.rotate(dir);
  disc(c, DARK, 0, 0, 9);
  ring(c, m, 0, 0, 9, 2);
  if (dir === Math.PI) c.scale(1, -1);
  poly(c, on ? a : m, -5, -2, 0, -2, 0, -6, 7, 0, 0, 6, 0, 2, -5, 2);
  if (on || at(p) === 'warn') {
    const s = on ? (p.tick % 32) / 4 : 0;
    for (const [y, l] of on ? [[-6, 9], [0, 13], [6, 9]] as const : [[0, 5]] as const) box(c, a, 11 + s * 0.5, y - 0.75, l, 1.5);
  }
  c.restore();
};
/** Băng chuyền: hai con lăn, mặt băng có mũi tên chạy theo hướng kéo. */
const belt = (dir: 1 | -1): Shape => (c, w, h, [m, d, a], p) => {
  box(c, d, -w / 2, -h, w, h);
  box(c, m, -w / 2, -h, w, 2);
  const s = ((p.tick % 32) / 32) * 10;
  for (let i = -1; i < w / 10; i++) {
    const x = -w / 2 + i * 10 + (dir > 0 ? s : 10 - s);
    if (x < -w / 2 + 1 || x > w / 2 - 6) continue;
    if (dir > 0) poly(c, a, x, -h + 2, x + 5, -h / 2 + 1, x, 0); else poly(c, a, x + 5, -h + 2, x, -h / 2 + 1, x + 5, 0);
  }
  for (const x of [-w / 2 + 3, w / 2 - 3]) { disc(c, DARK, x, -h / 2, 3); disc(c, m, x, -h / 2, 1.5); }
};
/** Hàng đèn: số bóng = số hàng, đếm được khi mất màu. on: có quầng; warn: tia ngắn; off: bóng rỗng; broken: vỡ. */
const lampRow = (n: number): Shape => (c, w, h, [m, d, a], p) => {
  const s = at(p);
  plate(c, w, a, -h);
  stroke(c, d, 2, -7, -h + 4, -7, -h + 9, 7, -h + 9, 7, -h + 4);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 8;
    box(c, d, x - 2, -h + 9, 4, 3);
    if (s === 'on' || s === 'warn') { disc(c, a, x, -h + 15, 3.4); if (s === 'on') poly(c, m, x - 2, -h + 19, x + 2, -h + 19, x + 4, 0, x - 4, 0); else box(c, m, x - 0.5, -h + 20, 1, 3); }
    else if (s === 'broken') { stroke(c, m, 1.4, x - 3, -h + 12, x - 1, -h + 17, x + 1, -h + 14, x + 3, -h + 18); }
    else ring(c, m, x, -h + 15, 2.8, 1.2);
  }
};

export const TERRAIN: Readonly<Record<string, Shape>> = {
  'hazard.cache.ngan_keo'(c, w, h, [m, d, a], p) { // tủ có ngăn thò ra làm bậc; thụt vào là mất bậc
    plate(c, w, a);
    box(c, d, -w * 0.4, -h, w * 0.5, h - 4);
    for (const y of [-h + 2, -h + 15]) box(c, m, -w * 0.4 + 2, y, w * 0.5 - 4, 4);
    const out = { down: 12, warn: 6, up: 0 }[at(p)] ?? 12;
    box(c, DARK, -w * 0.4 + 2, -h + 8, w * 0.5 - 4, 5);
    box(c, m, -w * 0.4 + 2, -h + 8, w * 0.5 - 4 + out, 5);
    box(c, a, w * 0.1 - 3 + out, -h + 9, 2, 3);
  },
  'hazard.farewell1995.ghe_gap'(c, w, h, [m, d, a], p) { // mặt ghế hạ = đứng được, dựng = mất chỗ
    plate(c, w, a);
    box(c, d, -9, -h, 3, h - 4);
    box(c, m, -10, -h, 5, 8);
    stroke(c, d, 2, -6, -4, 6, -13);
    const lift = { down: 0, warn: 0.6, up: 1.35 }[at(p)] ?? 0;
    c.save(); c.translate(-6, -13); c.rotate(-lift); box(c, m, 0, -2, 16, 4); box(c, a, 13, -2, 3, 4); c.restore();
  },
  'hazard.luoi_rung'(c, w, h, [m, d, a], p) { // lưới căng trên hai lò xo; hất thì phồng lên
    plate(c, w, a);
    for (const x of [-w / 2 + 3, w / 2 - 3]) for (let i = 0; i < 4; i++) stroke(c, d, 1.6, x - 3, -5 - i * 2.4, x + 3, -6.2 - i * 2.4);
    const up = { on: 9, warn: -3, off: 0 }[at(p)] ?? 0;
    c.strokeStyle = m; c.lineWidth = 2;
    for (const y of [-15, -18]) { c.beginPath(); c.moveTo(-w / 2, y); c.quadraticCurveTo(0, y - up * 2, w / 2, y); c.stroke(); }
    for (let x = -w / 2 + 2; x < w / 2; x += 4) box(c, m, x, -18 - up * (1 - (2 * x / w) ** 2), 1, 4);
    if (at(p) === 'on') for (const x of [-7, 0, 7]) poly(c, a, x - 3, -h - 2, x, -h - 7, x + 3, -h - 2);
  },
  'hazard.quat_gio_len': fan(-Math.PI / 2),
  'hazard.quat_gio_trai': fan(Math.PI),
  'hazard.quat_gio_phai': fan(0),
  'hazard.print1995.bang_chuyen_trai': belt(-1),
  'hazard.print1995.bang_chuyen_phai': belt(1),
  'hazard.class1993.hang_den.1': lampRow(1),
  'hazard.class1993.hang_den.2': lampRow(2),
  'hazard.class1993.hang_den.3': lampRow(3),
  'hazard.class1993.vung_toi'(c, w, h, [m, d, a]) { // màn che và con mắt nhắm: ở đây không ai thấy
    plate(c, w, a);
    box(c, d, -w / 2, -h, w, 3);
    poly(c, DARK, -w / 2 + 1, -h + 3, w / 2 - 1, -h + 3, w / 2 - 3, -4, -w / 2 + 3, -4);
    c.strokeStyle = m; c.lineWidth = 2; c.beginPath(); c.arc(0, -h + 8, 7, 0.35, Math.PI - 0.35); c.stroke();
    for (const [x, y] of [[-5, 4], [0, 6], [5, 4]] as const) stroke(c, m, 1.4, x * 0.8, -h + 10 + y, x * 1.2, -h + 13 + y);
  },
  'hazard.t1.den_chap_chon'(c, w, h, [m, d, a], p) { // một ống đèn dài treo lệch, tia chớp ở giữa
    const s = at(p);
    plate(c, w, a, -h);
    stroke(c, d, 1.4, -8, -h + 4, -9, -h + 9); stroke(c, d, 1.4, 8, -h + 4, 9, -h + 12);
    c.save(); c.translate(0, -h + 12); c.rotate(0.14);
    box(c, d, -12, -3, 24, 6); box(c, s === 'off' ? DARK : s === 'broken' ? d : a, -10, -1.5, 20, 3);
    c.restore();
    if (s !== 'off' && s !== 'broken') poly(c, m, 2, -h + 16, -4, -h + 22, 0, -h + 22, -3, h > 24 ? -1 : -2, 5, -h + 20, 1, -h + 20);
  },
  'prop.ong_cap'(c, w, h, [m, d, a], p) { // miệng ống: rỗng là chui được, nắp chéo là không
    const r = Math.min(w, h) * 0.46;
    box(c, d, -w / 2, -5, w, 5);
    disc(c, m, 0, -h / 2, r); disc(c, d, 0, -h / 2, r - 2.5);
    if (at(p) === 'shut') { disc(c, m, 0, -h / 2, r - 4); stroke(c, d, 2.4, -5, -h / 2 - 5, 5, -h / 2 + 5); stroke(c, d, 2.4, 5, -h / 2 - 5, -5, -h / 2 + 5); }
    else { disc(c, DARK, 0, -h / 2, r - 4); for (const [x, y] of [[-3, 2], [1, -3], [4, 3]] as const) disc(c, a, x, -h / 2 + y, 1.2); }
  },
  'prop.c.xe_dap'(c, w, h, [m, d, a]) {
    for (const x of [-w * 0.34, w * 0.34]) { ring(c, d, x, -6, 5.4, 2); disc(c, m, x, -6, 1.2); }
    stroke(c, m, 2, -w * 0.34, -6, -3, -16, 5, -15, 0, -6, -w * 0.34, -6); stroke(c, m, 2, 0, -6, -3, -16); stroke(c, m, 2, w * 0.34, -6, 5, -19);
    box(c, a, -7, -19, 7, 2.4); stroke(c, a, 2, 2, -h * 0.82, 8, -h * 0.78);
  },
  'prop.c.phich_nuoc'(c, _w, h, [m, d, a]) {
    box(c, m, -6, -h + 6, 12, h - 6); box(c, d, -6, -5, 12, 2); box(c, d, -6, -h + 9, 12, 2); box(c, a, -3, -h, 6, 6);
    c.strokeStyle = d; c.lineWidth = 2; c.beginPath(); c.arc(6, -h * 0.5, 5, -1.3, 1.3); c.stroke();
  },
  'prop.c.may_thu_pin'(c, w, h, [m, d, a]) { // máy thu nhỏ, hai cục pin nằm ngoài buộc dây
    box(c, m, -w / 2, -h * 0.7, w * 0.72, h * 0.7); disc(c, d, -w * 0.24, -h * 0.34, 5); box(c, a, w * 0.02, -h * 0.6, 4, 7);
    stroke(c, d, 1.6, w * 0.12, -h * 0.7, w * 0.34, -h); for (const y of [-9, -4]) { box(c, d, w * 0.26, y, 7, 4); box(c, a, w * 0.26 + 7, y + 1, 1.5, 2); }
  },
  'prop.c.re_cay'(c, w, h, [m, d]) { // rễ bò, đội nền lên
    for (const [x, k] of [[-w * 0.5, 0.45], [-w * 0.2, 0.9], [w * 0.22, 1], [w * 0.5, 0.5]] as const) {
      c.strokeStyle = d; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -h * 0.9); c.quadraticCurveTo(x * 0.4, -h * k * 0.6, x, -1); c.stroke();
      c.strokeStyle = m; c.lineWidth = 2; c.stroke();
    }
    box(c, m, -4, -h, 8, 7);
  },
  'prop.c.day_bam'(c, _w, h, [m, d, a]) { // hai dây rủ, lá so le
    for (const [x, s] of [[-5, 1], [5, -1]] as const) {
      c.strokeStyle = d; c.lineWidth = 2; c.beginPath(); c.moveTo(x, -h); c.quadraticCurveTo(x + 5 * s, -h / 2, x, 0); c.stroke();
      for (let i = 0; i < 4; i++) { const y = -h + 4 + i * 6; const k = i % 2 ? 1 : -1; poly(c, i === 2 ? a : m, x + s * 2, y, x + s * 2 + 6 * k, y - 3, x + s * 2 + 5 * k, y + 3); }
    }
  },
  'prop.c.cho_doi'(c, w, h, [m, d, a], p) { // hai đôi bàn chân trên nền và cọc đo thời gian đợi
    box(c, d, -w / 2 - 6, -3, w + 12, 3);
    for (const x of [-11, -6, 3, 8]) box(c, m, x, -6, 3, 3);
    box(c, d, -3, -h, 6, h - 7);
    const k = at(p) === 'held' ? 1 : at(p) === 'filling' ? Math.max(0.15, p.meter ?? 0.5) : 0;
    const full = h - 11;
    box(c, DARK, -1.5, -h + 2, 3, full); box(c, a, -1.5, -h + 2 + full * (1 - k), 3, full * k);
    if (k === 1) poly(c, a, -7, -h + 1, 0, -h - 7, 7, -h + 1);
  },
};
/** Vật có mũi tên hoặc vệt gió chạy: một vòng 32 tick. */
export const terrainMoves = (id: string, state: string | undefined): boolean => id.includes('bang_chuyen') || (id.includes('quat_gio') && state === 'wind:on');
