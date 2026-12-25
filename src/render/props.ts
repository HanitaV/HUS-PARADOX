import type { Pose } from './actors';
import { box, disc, poly, ring } from './shapes';
import type { Tone } from './palette';
import { drawStoryProp, isStoryProp } from './story-props';

type Ctx = CanvasRenderingContext2D;
type PropShape = (c: Ctx, w: number, h: number, tone: Tone, pose: Pose) => void;

/** Dấu trục h/v/d: vạch ngang, dọc, chéo có hai đầu mũi tên. Đọc được không cần màu. */
function axisMark(c: Ctx, axis: string | undefined, x: number, y: number, r: number, color: string): void {
  if (axis !== 'h' && axis !== 'v' && axis !== 'd') return;
  c.save();
  c.translate(x, y);
  c.rotate({ h: 0, v: Math.PI / 2, d: -Math.PI / 4 }[axis]);
  box(c, color, -r, -1.5, r * 2, 3);
  poly(c, color, r, -r * 0.5, r * 1.5, 0, r, r * 0.5);
  poly(c, color, -r, -r * 0.5, -r * 1.5, 0, -r, r * 0.5);
  c.restore();
}
const axisOf = (p: Pose) => /axis:([hvd])$/.exec(p.state ?? '')?.[1];

/** Mục tiêu "sort": vật đặc và ổ rỗng cùng hình tròn/vuông/tam giác. Khớp xong thì có vạch khóa. */
function sortMark(c: Ctx, mark: string, w: number, h: number, [m, d, a]: Tone, zone: boolean, locked: boolean): void {
  if (zone) {
    c.strokeStyle = d;
    c.lineWidth = 2;
    c.strokeRect(-w / 2 + 1, -h + 1, w - 2, h - 2);
  }
  const r = Math.min(w, h) * (zone ? 0.34 : 0.48);
  const y = -h / 2;
  c.beginPath();
  if (mark === 'tron') c.arc(0, y, r, 0, 7);
  else if (mark === 'vuong') c.rect(-r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
  else { c.moveTo(0, y - r); c.lineTo(r, y + r * 0.85); c.lineTo(-r, y + r * 0.85); c.closePath(); }
  c.fillStyle = m;
  c.strokeStyle = m;
  c.lineWidth = 2;
  if (zone && !locked) { c.setLineDash([3, 2]); c.stroke(); c.setLineDash([]); }
  else c.fill();
  if (locked) box(c, a, -r, y - 1.5, r * 2, 3);
}

function chair(c: Ctx, w: number, h: number, color: string, seat: string): void {
  box(c, color, -w * 0.4, -h, w * 0.16, h);
  box(c, color, w * 0.24, -h * 0.45, w * 0.16, h * 0.45);
  box(c, seat, -w * 0.4, -h * 0.5, w * 0.8, h * 0.12);
  box(c, seat, -w * 0.4, -h, w * 0.16, h * 0.3);
}

/** Thanh đứng cạnh ghế: phần đã giữ được. */
function fill(c: Ctx, p: Pose, color: string, h: number): void {
  if (p.meter === undefined || p.meter <= 0) return;
  box(c, '#0a0b10', 11, -h, 4, h);
  box(c, color, 12, -h * p.meter, 2, h * p.meter);
}

/** Khung xe chung: thùng, trục, hai bánh. */
function cart(c: Ctx, w: number, h: number, body: string, dark: string, tick: number, moving: boolean): void {
  box(c, body, -w / 2, -h * 0.5, w, h * 0.26);
  box(c, dark, -w / 2, -h * 0.3, w, 2);
  for (const x of [-w * 0.32, w * 0.32]) {
    disc(c, dark, x, -h * 0.15, h * 0.15);
    c.save(); c.translate(x, -h * 0.15); c.rotate(moving ? tick * 0.2 : 0); box(c, body, -h * 0.12, -0.6, h * 0.24, 1.2); c.restore();
  }
}
const isMoving = (p: Pose): boolean => p.state === 'run' || p.state === 'walk';
const sheet = (c: Ctx, w: number, h: number, m: string, d: string): void => {
  poly(c, m, -w * 0.5, 0, -w * 0.5, -h, w * 0.24, -h, w * 0.5, -h * 0.76, w * 0.5, 0);
  poly(c, d, w * 0.24, -h, w * 0.5, -h * 0.76, w * 0.24, -h * 0.76);
};

const SPECIAL: Readonly<Record<string, PropShape>> = {
  'prop.hold_zone'(c, w, h, [m, d]) { box(c, d, -w / 2, -3, w, 3); box(c, m, -w / 2, -h, 2, h); box(c, m, w / 2 - 2, -h, 2, h); },
  'prop.escort_goal'(c, w, h, [m, d, a]) { // cột chốt có thanh chắn mở
    box(c, d, -2, -h, 4, h);
    box(c, m, -w / 2, -4, w, 4);
    for (let i = 0; i < 4; i++) box(c, i % 2 ? d : a, i * w * 0.14, -h, w * 0.14, 5);
  },
  'prop.layer_door'(c, w, h, [m, d, a]) { // hai khung cửa lệch: sang lớp kia
    c.strokeStyle = d; c.lineWidth = 3; c.strokeRect(-w / 2 + 5, -h + 1, w - 7, h);
    c.strokeStyle = m; c.setLineDash([4, 2]); c.strokeRect(-w / 2 + 1, -h + 5, w - 7, h - 5); c.setLineDash([]);
    poly(c, a, -4, -h * 0.55, 4, -h * 0.45, -4, -h * 0.35);
  },
  'prop.ds.axis_mark'(c, w, h, [m, d], p) { ring(c, d, 0, -h / 2, w * 0.55, 1); axisMark(c, axisOf(p), 0, -h / 2, w * 0.34, m); },
  'prop.ds.part'(c, w, h, [m, d, a], p) {
    box(c, d, -w / 2, -h, w, h);
    if (p.state?.startsWith('home:')) { box(c, a, -w / 2, -h, w, 2); box(c, a, -w / 2, -2, w, 2); }
    axisMark(c, axisOf(p), 0, -h / 2, w * 0.26, m);
  },
  'prop.ds.base'(c, w, h, [m, d], p) {
    box(c, d, -w / 2, -h, w, h);
    box(c, m, -w / 2, -h, w, 2);
    axisMark(c, axisOf(p), 0, -h - 8, 6, m);
  },
  'prop.ds.node'(c, w, h, [m, d, a], p) {
    const mode = /^(lit|off|cut|lock)/.exec(p.state ?? '')?.[1];
    box(c, d, -w / 2, -h, w, h);
    if (mode === 'lit') { ring(c, a, 0, -h * 0.68, w * 0.5, 2); axisMark(c, axisOf(p), 0, -h * 0.68, w * 0.24, m); }
    else axisMark(c, axisOf(p), 0, -h * 0.68, w * 0.22, '#5f6070');
    if (mode === 'cut') { c.strokeStyle = a; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * 0.5, -h * 0.4); c.lineTo(w * 0.5, 0); c.moveTo(w * 0.5, -h * 0.4); c.lineTo(-w * 0.5, 0); c.stroke(); }
    if (mode === 'lock') { ring(c, a, 0, -h * 0.28, 3, 2, Math.PI, Math.PI * 2); box(c, a, -5, -h * 0.28, 10, 7); }
  },
  'prop.ds.screen'(c, w, h, [m, d]) {
    box(c, d, -w / 2, -h, w, 3);
    box(c, d, -w / 2, -h, 3, h);
    box(c, d, w / 2 - 3, -h, 3, h);
    for (let x = -w / 2 + 4; x < w / 2 - 5; x += 7) box(c, m, x, -h + 3, 4, h * 0.42);
  },
  'prop.ds.lens'(c, w, h, [m, d, a]) { ring(c, m, 0, -h + w * 0.5, w * 0.44, 3); disc(c, a, -w * 0.1, -h + w * 0.4, 2); box(c, d, -2, -h + w, 4, h - w); box(c, d, -w * 0.4, -3, w * 0.8, 3); },
  'prop.ds.entry'(c, w, h, [m]) { c.strokeStyle = m; c.lineWidth = 2; c.setLineDash([3, 3]); c.strokeRect(-w / 2 + 1, -h + 1, w - 2, h - 2); c.setLineDash([]); poly(c, m, -5, -h * 0.5, 5, -h * 0.5, 0, -h * 0.28); },
  'prop.gt.vach_chia'(c, w, h, [m, d, a]) { box(c, d, -2, -h, 4, h); for (let i = 0; i < 6; i++) box(c, i % 2 ? m : a, -w / 2, -h + (i * h) / 6, i % 2 ? w * 0.5 : w, 2); },
  'prop.gt.thuoc_chan'(c, w, h, [m, d]) { box(c, m, -w / 2, -h, w, h); for (let y = 4; y < h; y += 5) box(c, d, -w / 2, -y, w * (y % 10 ? 0.4 : 0.7), 1); },
  'prop.gt.con_lan'(c, w, h, [m, d, a], p) {
    const r = Math.min(w, h) / 2;
    disc(c, d, 0, -r, r);
    ring(c, m, 0, -r, r - 1.5, 3);
    c.save(); c.translate(0, -r); c.rotate(p.tick * 0.12); box(c, a, -r * 0.7, -1, r * 1.4, 2); box(c, a, -1, -r * 0.7, 2, r * 1.4); c.restore();
  },
  'prop.gt.to_can'(c, w, h, [m, d, a]) { // tờ can kẻ ô, hai dấu chồng khớp
    c.globalAlpha = 0.8;
    box(c, m, -w / 2, -h, w, h);
    c.globalAlpha = 1;
    for (let y = 5; y < h; y += 6) box(c, d, -w / 2 + 1, -y, w - 2, 1);
    for (let x = -w / 2 + 4; x < w / 2; x += 5) box(c, d, x, -h + 1, 1, h - 2);
    for (const y of [-h + 4, -4]) { box(c, a, -4, y - 0.5, 8, 1.6); box(c, a, -0.8, y - 3.5, 1.6, 8); }
  },
  // Ba ghế khác hẳn nhau: trống = ghế liền, thấp; vắng = ghế nét rời với đầu người rỗng; có người = khối người đặc che lưng ghế.
  'prop.xs.ghe_trong'(c, w, h, [m, d], p) { chair(c, w, h, d, m); fill(c, p, m, h); },
  'prop.xs.ghe_vang'(c, w, h, [m, d, a], p) {
    const counted = p.state === 'counted';
    c.setLineDash(counted ? [] : [3, 2]);
    c.strokeStyle = m;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-w * 0.32, 0); c.lineTo(-w * 0.32, -h); c.moveTo(-w * 0.32, -h * 0.5); c.lineTo(w * 0.32, -h * 0.5); c.lineTo(w * 0.32, 0);
    c.stroke();
    ring(c, counted ? a : m, w * 0.06, -h * 1.02, h * 0.17, 1.6); // chỗ của cái đầu không có ai
    c.setLineDash([]);
    if (counted) { box(c, a, -w * 0.3, -h * 0.56, w * 0.62, 4); c.strokeStyle = a; c.beginPath(); c.moveTo(-3, -h * 1.42); c.lineTo(1, -h * 1.3); c.lineTo(8, -h * 1.56); c.stroke(); }
    else box(c, d, -w * 0.2, -h * 0.72, w * 0.5, 1.5);
    fill(c, p, a, h);
  },
  'prop.xs.ghe_nguoi'(c, w, h, [m, d, a]) {
    chair(c, w, h * 0.76, d, d);
    poly(c, m, -w * 0.32, -h * 0.34, -w * 0.28, -h * 0.72, w * 0.26, -h * 0.72, w * 0.3, -h * 0.34);
    box(c, m, w * 0.08, -h * 0.4, w * 0.32, h * 0.12);
    box(c, m, w * 0.28, -h * 0.4, w * 0.12, h * 0.4);
    disc(c, a, 0, -h * 0.85, h * 0.14);
  },
  'prop.tcc.diem'(c, w, h, [m, d]) { box(c, d, -w / 2, -h, w, h); box(c, m, -w / 2 + 1, -h + 1, w - 2, h - 2); },
  'prop.tcc.quan'(c, w, h, [m, d, a]) { disc(c, d, 0, -h / 2, w / 2); disc(c, m, 0, -h / 2, w / 2 - 2); box(c, a, -3, -h * 0.75, 3, 3); },
  'prop.tcc.o'(c, w, h, [m, d]) { box(c, d, -w / 2, -h, w, h); box(c, m, -w / 2, -h - 1, 3, h); box(c, m, w / 2 - 3, -h - 1, 3, h); },
  'prop.xs.nguon'(c, w, h, [m, d, a], p) { // nguồn: mũi tên ra = phát, mũi tên vào = nhận, dây đứt = đã cắt
    box(c, d, -w / 2, -h * 0.82, w, h * 0.82);
    box(c, m, -w / 2, -h * 0.82, w, 3);
    box(c, m, -w * 0.4, -2, 3, 2); box(c, m, w * 0.4 - 3, -2, 3, 2);
    const y = -h * 0.42;
    if (p.state === 'cut') {
      c.strokeStyle = m; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-w * 0.36, y); c.lineTo(-3, y); c.moveTo(3, y); c.lineTo(w * 0.36, y); c.stroke();
      c.strokeStyle = a; c.beginPath(); c.moveTo(-4, y - 6); c.lineTo(4, y + 6); c.stroke();
    } else if (p.state === 'emit' || p.state === 'receive') {
      const out = p.state === 'emit' ? 1 : -1;
      disc(c, a, 0, y, 3.2);
      for (const s of [-1, 1]) { const x = s * w * 0.3; poly(c, a, x - 3 * s * out, y - 5, x + 4 * s * out, y, x - 3 * s * out, y + 5); }
      if (out > 0) for (const s of [-1, 1]) ring(c, a, 0, -h * 0.9, 5, 1.6, s > 0 ? -0.9 : Math.PI - 0.9, s > 0 ? 0.9 : Math.PI + 0.9);
    } else ring(c, m, 0, y, 4, 1.6);
    box(c, m, -1, -h, 2, h * 0.2);
  },
  // ── Đồ vật truyện ──
  'prop.a.to_can'(c, w, h, [m, d, a]) { sheet(c, w, h, m, d); for (let i = 0; i < 4; i++) box(c, d, -w * 0.38, -h * (0.66 - i * 0.15), w * 0.72, 1); ring(c, a, w * 0.14, -h * 0.22, Math.max(2, w * 0.13), 1.5); },
  'prop.a.to_goc'(c, w, h, [m, d, a]) { sheet(c, w, h, m, d); box(c, d, -w * 0.34, -h * 0.6, w * 0.5, 1.5); box(c, d, -w * 0.34, -h * 0.4, w * 0.6, 1.5); disc(c, a, w * 0.2, -h * 0.2, w * 0.13); },
  'prop.a1.nua_muc_luc'(c, w, h, [m, d, a]) { // sổ mục lục bị xé dọc
    poly(c, m, -w * 0.5, 0, -w * 0.5, -h, w * 0.2, -h, w * 0.05, -h * 0.8, w * 0.26, -h * 0.6, w * 0.04, -h * 0.4, w * 0.24, -h * 0.2, w * 0.1, 0);
    box(c, d, -w * 0.5, -h, 4, h);
    for (let i = 0; i < 4; i++) { box(c, d, -w * 0.24, -h * (0.84 - i * 0.2), w * 0.24, 1.6); box(c, a, -w * 0.32, -h * (0.84 - i * 0.2), 2, 2); }
  },
  'prop.a1.xe_sach'(c, w, h, [m, d, a], p) { cart(c, w, h, m, d, p.tick, false); for (let i = 0; i < 5; i++) box(c, i % 2 ? a : d, -w * 0.42 + i * w * 0.17, -h * (i % 2 ? 0.94 : 0.86), w * 0.14, h * (i % 2 ? 0.44 : 0.36)); },
  'prop.a2.ban_thu'(c, w, h, [m, d, a]) { sheet(c, w, h, m, d); for (const [x, y] of [[-0.36, 0.86], [0.02, 0.86], [-0.36, 0.14], [0.3, 0.14]] as const) { box(c, a, x * w, -h * y, 5, 1.4); box(c, a, x * w + 1.8, -h * y - 1.8, 1.4, 5); } box(c, d, -w * 0.3, -h * 0.6, w * 0.6, h * 0.3); },
  'prop.a2.dong_trong'(c, w, h, [m, d, a]) { sheet(c, w, h, m, d); for (const y of [0.7, 0.24]) box(c, d, -w * 0.36, -h * y, w * 0.68, 2); c.strokeStyle = a; c.lineWidth = 1.4; c.setLineDash([3, 2]); c.strokeRect(-w * 0.4, -h * 0.58, w * 0.8, h * 0.24); c.setLineDash([]); },
  'prop.a2.mau_giay'(c, w, h, [m, d, a]) { poly(c, m, -w * 0.5, -h * 0.1, -w * 0.4, -h * 0.8, -w * 0.1, -h * 0.66, w * 0.2, -h * 0.86, w * 0.5, -h * 0.6, w * 0.38, -h * 0.06, 0, 0); box(c, d, -w * 0.24, -h * 0.5, w * 0.44, 1.5); box(c, a, -w * 0.24, -h * 0.3, w * 0.28, 1.5); },
  'prop.a2.tam_kem'(c, w, h, [m, d, a]) { poly(c, m, -w * 0.5, 0, -w * 0.36, -h, w * 0.5, -h, w * 0.36, 0); poly(c, a, -w * 0.1, -h * 0.94, w * 0.06, -h * 0.94, -w * 0.12, -h * 0.06, -w * 0.28, -h * 0.06); for (const [x, y] of [[-0.3, 0.9], [0.4, 0.9], [-0.4, 0.1], [0.28, 0.1]] as const) disc(c, d, x * w, -h * y, 1.6); },
  'prop.ba_tam_the'(c, w, h, [m, d, a]) { for (const [x, y] of [[-0.5, 0.62], [-0.1, 0.8], [-0.32, 0.34]] as const) { box(c, d, x * w - 1, -h * y - 1, w * 0.6 + 2, h * 0.28 + 2); box(c, m, x * w, -h * y, w * 0.6, h * 0.28); box(c, a, x * w + 3, -h * y + 3, w * 0.34, 2); } },
  'prop.ban_nhap_an'(c, w, h, [m, d, a]) { sheet(c, w, h, m, d); for (let i = 0; i < 3; i++) box(c, d, -w * 0.36, -h * (0.7 - i * 0.2), w * (0.66 - i * 0.12), 2); c.strokeStyle = a; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * 0.38, -h * 0.42); c.lineTo(w * 0.28, -h * 0.56); c.stroke(); },
  'prop.bang_cau'(c, w, h, [m, d, a]) { box(c, d, -w * 0.62, -h * 0.62, w * 1.24, 7); box(c, m, -w * 0.62, -h * 0.62, w * 1.24, 3); for (const x of [-w * 0.5, w * 0.38]) { box(c, d, x, -h * 0.4, 4, h * 0.4); disc(c, a, x + 2, -h * 0.5, 1.6); } },
  'prop.bang_lop'(c, w, h, [m, d, a]) { box(c, d, -w * 0.6, -h, w * 1.2, h * 0.72); box(c, m, -w * 0.6 + 2, -h + 2, w * 1.2 - 4, h * 0.72 - 4); for (const y of [0.84, 0.62, 0.5]) box(c, y === 0.84 ? a : d, -w * 0.44, -h * y, w * (y === 0.84 ? 0.7 : 0.88), 1.6); box(c, d, -w * 0.44, -h * 0.28, 3, h * 0.28); box(c, d, w * 0.36, -h * 0.28, 3, h * 0.28); },
  'prop.banh_xe'(c, w, h, [m, d, a]) { const r = Math.min(w, h) / 2; disc(c, d, 0, -r, r); ring(c, m, 0, -r, r * 0.62, 1.6); for (let i = 0; i < 3; i++) { c.save(); c.translate(0, -r); c.rotate((i * Math.PI) / 3); box(c, m, -r * 0.6, -0.7, r * 1.2, 1.4); c.restore(); } disc(c, a, 0, -r, 2); },
  'prop.bo_luu_dien'(c, w, h, [m, d, a]) { box(c, m, -w / 2, -h, w, h); box(c, d, -w / 2, -h * 0.26, w, h * 0.26); poly(c, a, 1, -h * 0.94, -4, -h * 0.58, -0.5, -h * 0.58, -2, -h * 0.3, 4, -h * 0.68, 0.5, -h * 0.68); box(c, d, -w * 0.28, -h - 3, w * 0.56, 2); },
  'prop.bo_noi_am'(c, w, h, [m, d, a]) { box(c, m, -w / 2, -h * 0.62, w, h * 0.62); box(c, d, -w / 2, -h * 0.14, w, h * 0.14); for (const x of [-w * 0.3, 0, w * 0.3]) { disc(c, d, x, -h * 0.4, 3); box(c, a, x - 0.6, -h * 0.5, 1.2, 3); } ring(c, d, -w * 0.3, -h * 0.68, 5, 2, Math.PI, Math.PI * 2); ring(c, d, w * 0.3, -h * 0.68, 5, 2, Math.PI, Math.PI * 2); },
  'prop.bon_banh'(c, w, h, [m, d, a], p) { cart(c, w * 1.2, h, m, d, p.tick, false); box(c, m, -w * 0.36, -h * 0.92, w * 0.72, h * 0.44); box(c, d, -w * 0.26, -h * 0.84, w * 0.52, h * 0.22); disc(c, a, -w * 0.12, -h * 0.73, 2); disc(c, a, w * 0.12, -h * 0.73, 2); },
  'prop.dau_day'(c, w, h, [m, d, a]) { ring(c, m, -w * 0.06, -h * 0.3, h * 0.24, 4); ring(c, d, -w * 0.06, -h * 0.3, h * 0.12, 2); c.strokeStyle = m; c.lineWidth = 3; c.beginPath(); c.moveTo(w * 0.24, -h * 0.4); c.quadraticCurveTo(w * 0.5, -h * 0.7, w * 0.1, -h * 0.82); c.stroke(); box(c, d, -w * 0.24, -h * 0.94, w * 0.36, h * 0.18); box(c, a, -w * 0.42, -h * 0.91, 4, 1.6); box(c, a, -w * 0.42, -h * 0.82, 4, 1.6); },
  'prop.hom_phieu'(c, w, h, [m, d, a]) { box(c, m, -w / 2, -h * 0.84, w, h * 0.84); box(c, d, -w / 2, -h * 0.84, w, 2.4); box(c, '#0a0b10', -w * 0.26, -h * 0.76, w * 0.52, 2); poly(c, a, -w * 0.16, -h * 0.84, -w * 0.12, -h * 1.12, w * 0.2, -h * 1.08, w * 0.16, -h * 0.84); disc(c, d, 0, -h * 0.34, 2); },
  'prop.loa'(c, w, h, [m, d, a]) { box(c, m, -w * 0.42, -h, w * 0.84, h); disc(c, d, 0, -h * 0.34, w * 0.27); disc(c, a, 0, -h * 0.34, w * 0.1); disc(c, d, 0, -h * 0.78, w * 0.13); },
  'prop.may_phat'(c, w, h, [m, d, a], p) { box(c, m, -w * 0.58, -h * 0.68, w * 1.16, h * 0.5); box(c, d, -w * 0.58, -h * 0.18, w * 1.16, 3); box(c, d, -w * 0.5, -h * 0.18, 3, h * 0.18); box(c, d, w * 0.38, -h * 0.18, 3, h * 0.18); box(c, d, -w * 0.4, -h * 0.82, w * 0.5, h * 0.14); for (let i = 0; i < 4; i++) box(c, d, -w * 0.46 + i * 4, -h * 0.58, 2, h * 0.28); ring(c, a, w * 0.3, -h * 0.44, 4, 2); box(c, a, w * 0.42, -h * 0.94 - (p.tick % 24 < 12 ? 1 : 0), 2, h * 0.26); },
  'prop.to_nhap'(c, w, h, [m, d, a]) { // mép răng cưa bên phải
    const pts = [-w * 0.5, 0, -w * 0.5, -h];
    for (let i = 0; i <= 6; i++) pts.push(w * (i % 2 ? 0.34 : 0.5), -h + (i * h) / 6);
    poly(c, m, ...pts);
    for (let i = 0; i < 3; i++) box(c, i === 1 ? a : d, -w * 0.36, -h * (0.76 - i * 0.22), w * 0.56, Math.max(1, h * 0.05));
  },
  // Hộ tống: cùng một thực thể, mỗi phòng một dáng (xem variantOf).
  'prop.xe_ho_tong'(c, w, h, [m, d, a], p) { cart(c, w, h, m, d, p.tick, isMoving(p)); box(c, a, -w * 0.34, -h * 0.86, w * 0.4, h * 0.36); box(c, m, w * 0.12, -h * 0.76, w * 0.24, h * 0.26); },
  'prop.xe_ho_tong.sach'(c, w, h, [m, d, a], p) { cart(c, w, h, m, d, p.tick, isMoving(p)); for (let i = 0; i < 6; i++) box(c, i % 3 === 1 ? a : i % 2 ? d : m, -w * 0.4 + i * w * 0.135, -h * (0.96 - (i % 3) * 0.06), w * 0.11, h * (0.46 - (i % 3) * 0.06)); },
  'prop.xe_ho_tong.bon_banh'(c, w, h, [m, d, a], p) { // Bốn Bánh: robot chở đồ, có mắt và cần
    cart(c, w, h, m, d, p.tick, isMoving(p));
    box(c, d, -w * 0.3, -h * 0.98, w * 0.6, h * 0.5);
    box(c, '#0a0b10', -w * 0.2, -h * 0.88, w * 0.4, h * 0.24);
    const blink = p.state === 'blocked' && p.tick % 40 < 20;
    for (const x of [-w * 0.1, w * 0.1]) box(c, a, x - 1.5, -h * 0.82, 3, blink ? 1 : 3.4);
    box(c, m, w * 0.24, -h * 1.24, 1.6, h * 0.34); disc(c, a, w * 0.26, -h * 1.26, 2);
  },
  'prop.xe_ho_tong.ghe'(c, w, h, [m, d, a], p) { cart(c, w, h * 0.7, d, m, p.tick, isMoving(p)); c.save(); c.translate(0, -h * 0.34); chair(c, w * 0.6, h * 0.9, a, m); c.restore(); },
  'prop.xe_ho_tong.nhom'(c, w, h, [m, d, a], p) { // ba khán giả đi sát nhau, một người cầm đèn điện thoại
    const step = isMoving(p) ? Math.sin(p.tick * 0.3) * 2 : 0;
    for (const [x, k, s] of [[-w * 0.32, 0.98, 1], [w * 0.02, 1.12, -1], [w * 0.32, 1.02, 1]] as const) {
      const H = h * k;
      box(c, d, x - 3 + step * s, -H * 0.36, 2.4, H * 0.36); box(c, d, x + 1 - step * s, -H * 0.36, 2.4, H * 0.36);
      box(c, s > 0 ? m : a, x - 4.5, -H * 0.76, 9, H * 0.44);
      disc(c, '#e9c39b', x, -H * 0.88, H * 0.12); box(c, '#2a2430', x - H * 0.12, -H, H * 0.24, H * 0.09);
    }
    box(c, d, w * 0.36, -h * 0.72, 8, 2); box(c, '#fff6d8', w * 0.36 + 8, -h * 0.8, 3, 5);
  },
  'prop.xs.mau_trung'(c, w, h, [m, d, a]) { for (let i = 2; i >= 0; i--) { box(c, i ? d : m, -w * 0.5 + i * 4, -h + i * 5, w * 0.7, h - i * 5); box(c, a, -w * 0.3 + i * 4, -h * 0.8 + i * 5, 3, 3); } },
};

/** Xe hộ tống dùng chung một defId; phòng cho biết thật ra đang đưa ai/cái gì đi. */
const ESCORT: Readonly<Record<string, string>> = {
  'room.a1.gia_xoay': 'sach', 'room.b1.soi_duong': 'nhom', 'room.b2.bo_dem': 'bon_banh', 'room.b2.bo_dem_tat': 'bon_banh', 'room.c.hanh_lang_thu': 'ghe',
};
export function variantOf(defId: string, roomId: string): string {
  const v = defId === 'prop.xe_ho_tong' ? ESCORT[roomId] : undefined;
  return v ? `${defId}.${v}` : defId;
}

export const hasPropShape = (id: string): boolean => id in SPECIAL || isStoryProp(id) || id === 'prop.exit' || id === 'prop.fold' || /^prop\.sort(_zone)?\.(tron|vuong|tam_giac)$/.test(id);

/** Món chưa có dáng riêng thì suy theo loại đồ trong ID; props.test.ts giữ số món rơi về đây bằng 0. */
export function drawProp(c: Ctx, id: string, w: number, h: number, tone: Tone, pose: Pose): void {
  const [m, d, a] = tone;
  const special = SPECIAL[id];
  if (special) return special(c, w, h, tone, pose);
  if (isStoryProp(id)) return drawStoryProp(c, id, w, h, tone, pose);
  const sort = /^prop\.sort(_zone)?\.(\w+)$/.exec(id);
  if (sort) return sortMark(c, sort[2] as string, w, h, tone, sort[1] !== undefined, pose.state === 'locked');
  if (id === 'prop.exit') { // khung cửa mở, mũi tên chỉ hướng ra
    box(c, d, -w / 2, -h, w, h);
    box(c, '#0a0b10', -w / 2 + 3, -h + 3, w - 6, h - 3);
    poly(c, a, -w * 0.2, -h * 0.6, w * 0.28, -h * 0.44, -w * 0.2, -h * 0.28);
    box(c, m, -w / 2, -h, 3, h);
  } else if (id === 'prop.fold') { // tờ giấy gập đứng thành vách chắn
    poly(c, m, -w * 0.5, 0, -w * 0.12, -h, w * 0.06, -h * 0.94, -w * 0.1, 0);
    poly(c, d, w * 0.06, -h * 0.94, w * 0.5, -h * 0.72, w * 0.5, 0, -w * 0.1, 0);
    box(c, a, -w * 0.02, -h * 0.9, 1.5, h * 0.9);
  } else if (/xe_|banh/.test(id)) {
    box(c, m, -w / 2, -h, w, h * 0.68);
    box(c, d, -w / 2, -h * 0.6, w, 3);
    disc(c, d, -w * 0.3, -h * 0.16, h * 0.16);
    disc(c, d, w * 0.3, -h * 0.16, h * 0.16);
  } else if (/bang/.test(id)) {
    box(c, d, -w / 2, -h, w, h * 0.72);
    box(c, m, -w / 2 + 2, -h + 2, w - 4, h * 0.72 - 4);
    box(c, d, -w * 0.4, -h * 0.28, 3, h * 0.28);
    box(c, d, w * 0.4 - 3, -h * 0.28, 3, h * 0.28);
    box(c, a, -w * 0.32, -h * 0.76, w * 0.4, 2);
  } else if (/to_|ban_|thu|dong_|tam_|phieu|muc_luc/.test(id)) {
    poly(c, m, -w * 0.5, 0, -w * 0.5, -h, w * 0.24, -h, w * 0.5, -h * 0.76, w * 0.5, 0);
    poly(c, d, w * 0.24, -h, w * 0.5, -h * 0.76, w * 0.24, -h * 0.76);
    for (let i = 0; i < 3; i++) box(c, i === 1 ? a : d, -w * 0.32, -h * (0.62 - i * 0.2), w * 0.6, Math.max(1, h * 0.05));
  } else if (/day/.test(id)) {
    ring(c, m, 0, -h * 0.5, Math.min(w, h) * 0.4, 4);
    ring(c, d, 0, -h * 0.5, Math.min(w, h) * 0.2, 2);
    box(c, a, 0, -3, w * 0.7, 3);
  } else {
    box(c, m, -w / 2, -h, w, h);
    box(c, d, -w / 2, -h * 0.3, w, h * 0.3);
    box(c, a, -w * 0.3, -h * 0.84, w * 0.6, Math.max(2, h * 0.12));
    disc(c, a, w * 0.3, -h * 0.15, 1.6);
  }
}
