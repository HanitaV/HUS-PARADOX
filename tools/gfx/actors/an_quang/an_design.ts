// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/**
 * HÌNH CỦA AN, chép từng điểm ảnh từ bản đã duyệt `spikes/an_design/index.html` (hàm drawAn, tư thế đứng):
 * màu, đầu 14×13, thân 8×9, váy 10×5, chân 2 px, giày 4×2, thước 16 px, dải giấy hai sắc.
 * Luật giữ mặt: đầu, thân, váy KHÔNG xoay khi đứng/chạy/đánh. Nghiêng người = trượt ba khúc thân từng px nguyên (như `lean` của bản gốc).
 * Chỉ `ko` (p.lie = 1) mới xoay thật để nằm xuống.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { D2R, rot, type Pose } from './lib';

export const palette = {
  jacket: '#d8392b', jacketDark: '#a02318', jacketLight: '#f4705a', cream: '#fbf6ea', creamDark: '#cfc7b4',
  skirt: '#34407e', skirtLight: '#5c6cc0', hair: '#4a2530', hairLight: '#8a4638',
  skin: '#f6d2ae', skinDark: '#dba380', blush: '#ee8f7c', eye: '#2a1420', eyeLight: '#7a3b32',
  pencil: '#f2b63c', pencilDark: '#b8801c', paper: '#f3ead7', paperDark: '#d8cbb0', steel: '#e6ecf3', steelDark: '#8e9bb3', phone: '#1b2147',
};
const R = (c: string, x: number, y: number, w: number, h: number) => ({ t: 'rect', c, x, y, w, h });
/** Ô trong lưới đầu của bản gốc (hx, hy) → hệ của bộ phận head (khớp ở cổ). */
const H = (c: string, x: number, y: number, w = 1, h = 1) => R(c, x - 5, y - 12, w, h);
/** Ô trong lưới thân của bản gốc (tx, ty) → hệ của hip. */
const B = (c: string, x: number, y: number, w = 1, h = 1) => R(c, x - 4, y - 13, w, h);

const body = (y0: number, y1: number) => [
  ['jacket', 0, 0, 8, 9], ['jacketDark', 0, 0, 2, 9], ['jacketLight', 5, 0, 1, 7], ['cream', 6, 0, 1, 8], ['paper', 0, 8, 8, 1], ['jacketDark', 3, 5, 2, 1], ['jacketDark', 7, 1, 1, 6],
].flatMap(([c, x, y, w, h]: any) => { const a = Math.max(y, y0), b = Math.min(y + h, y1); return b > a ? [B(c, x, a, w, b - a)] : []; });

const legParts = (s: 'F' | 'B', px: number, z: number) => { const F = s === 'F'; return [
  { id: 'thigh' + s, parent: 'hip', pivot: [px, 0], z, shapes: [R(F ? 'skin' : 'skinDark', -1, 0, 2, 6)] },
  { id: 'shin' + s, parent: 'thigh' + s, pivot: [0, 5.6], z: z + 1, shapes: [R(F ? 'cream' : 'creamDark', -1, -0.6, 2, 6.4)] },
  { id: 'foot' + s, parent: 'shin' + s, pivot: [0, 5.6], z: z + 2, shapes: [R('jacket', -2, 0, 4, 1), R('jacketLight', 1, 0, 1, 1), R('cream', -2, 1, 4, 1)] }]; };

const STRIP = 6, SEG = 3.3;
const strip = Array.from({ length: STRIP }, (_, i) => ({ id: 'strip' + (i + 1), parent: i ? 'strip' + i : 'torso', pivot: i ? [0, SEG] : [-3, -11.5], z: 8 - i, shapes: [R(i % 2 ? 'paperDark' : 'paper', -1.3, -0.4, 2.6, SEG + 0.8)] })).reverse();

const ruler = [R('steelDark', -1, -2, 2, 19), R('steel', -1, -2, 1, 19), { t: 'repeat', nx: 1, ny: 5, dx: 0, dy: 3, shapes: [R('phone', 0, 2, 1, 1)] }, R('steel', -1, 15, 4, 2)];
const sleeve = [R('jacket', -1, -1, 2, 5), R('cream', -1, 3, 2, 2)], fore = [R('jacket', -1, 0, 2, 3), R('skin', -1, 3, 2, 2)];
/** Bật tay-sau-đầu cho một hoạt ảnh; back = tick trở lại tay trước. */
export const overShoulder = (a: any, armed = true, back?: number): void => { const fn = a.fn; a.fn = (t, p) => ({ ...(fn ? fn(t, p) : p), over: 1 });
  a.show = [...(a.show ?? []).filter(([t]) => t !== 0), [0, { ...(a.show?.find(([t]) => t === 0)?.[1] ?? {}), armF: false, armO: true, rulerO: armed }], ...(back ? [[back, { armF: true, armO: false }]] : [])]; };

export const parts: any[] = [
  { id: 'hip', pivot: [0, -13], z: 0, shapes: [] },
  { id: 'armB', parent: 'torso', pivot: [-2, -10], z: 1, shapes: [R('jacketDark', -1, -1, 2, 5.5)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 4], z: 2, shapes: [R('jacketDark', -1, -0.5, 2, 3.5), R('skinDark', -1, 3, 2, 2)] },
  ...strip,
  ...legParts('B', -2, 10), ...legParts('F', 1, 20),
  { id: 'hem', parent: 'hip', pivot: [0, 0], z: 23, shapes: [R('skirt', -5, -1, 10, 1), ...[-3, 0, 3].map((x) => R('skirtLight', x, -1, 1, 1)), R('skirtLight', -5, 0, 10, 1)] },
  { id: 'skirt', parent: 'hip', pivot: [0, 0], z: 24, shapes: [R('skirt', -4, -4, 7, 1), R('skirt', -4, -3, 8, 1), R('skirt', -5, -2, 9, 1), ...[-2, 1].map((x) => R('skirtLight', x, -3, 1, 1)), ...[-3, 0, 3].map((x) => R('skirtLight', x, -2, 1, 1))] },
  { id: 'waist', parent: 'hip', pivot: [0, 0], z: 25, shapes: body(6, 9) },
  { id: 'belly', parent: 'hip', pivot: [0, 0], z: 26, shapes: body(3, 6) },
  { id: 'torso', parent: 'hip', pivot: [0, 0], z: 27, shapes: [...body(0, 3), B('phone', 1, -1, 6, 1), B('cream', 0, -1, 1, 2), B('cream', 7, -1, 1, 2), B('paper', 0, 0, 2, 2)] },
  { id: 'head', parent: 'torso', pivot: [0, -13], z: 30, shapes: [
    H('skin', 2, 2, 9, 7), H('skin', 3, 9, 7, 1), H('skin', 3, 10, 7, 1), H('skinDark', 3, 10, 2, 1), H('skin', 11, 6, 1, 2),
    H('skinDark', 5, 4, 2, 1), H('skinDark', 8, 4, 2, 1), H('blush', 4, 7, 2, 1), H('blush', 10, 7, 1, 1),
    H('hair', 1, 2, 2, 8), H('hair', 1, 0, 10, 3), H('hair', 2, -1, 8, 1), H('hair', 0, 1, 1, 2), H('hair', 11, 1, 1, 6), H('hair', 4, 3, 7, 1), H('hair', 7, 4), H('hair', 10, 4, 2, 1),
    H('hairLight', 3, 1, 4, 1), H('hairLight', 8, 1),
    H('skirtLight', 3, -2, 7, 1), H('skirtLight', 10, -1), H('skirtLight', 11, 0)] },
  { id: 'eyes', parent: 'head', pivot: [0, 0], z: 31, shapes: [H('cream', 5, 5), H('eyeLight', 6, 5), H('eye', 6, 6), H('eyeLight', 9, 5), H('eye', 9, 6)] },
  { id: 'eyesShut', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: [H('eye', 5, 6, 2, 1), H('eye', 8, 6, 2, 1)] },
  { id: 'eyesFierce', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: [H('hair', 8, 4), H('cream', 5, 5), H('eye', 6, 5, 1, 2), H('eye', 9, 5, 1, 2), H('eyeLight', 8, 9)] },
  { id: 'eyesHurt', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: [H('eye', 5, 6), H('eye', 6, 5), H('eye', 8, 5), H('eye', 9, 6), H('eyeLight', 7, 9, 2, 1)] },
  { id: 'hair', parent: 'head', pivot: [0, 0], z: 32, shapes: [H('hair', -1, 2, 4, 8), H('hair', 0, 10, 3, 1), H('hair', -2, 8, 1, 2), H('hairLight', 0, 5, 1, 3)] },
  { id: 'pencil', parent: 'head', pivot: [0, 0], z: 33, shapes: [H('pencilDark', 3, 2), H('pencil', 2, 1), H('pencil', 1, 0), H('pencil', 0, -1), H('pencil', -1, -2), H('paper', -2, -3)] },
  { id: 'ruler', parent: 'foreF', pivot: [0, 4], z: 40, shapes: ruler },
  { id: 'hook', parent: 'ruler', pivot: [0, 0], z: 40, hidden: true, shapes: [R('steel', -1, -3, 5, 2)] },
  { id: 'armF', parent: 'torso', pivot: [3, -10], z: 43, shapes: sleeve },
  { id: 'foreF', parent: 'armF', pivot: [0, 4], z: 42, shapes: fore },
  // bản sao của tay trước và thước, nằm SAU đầu: dùng khi vung qua vai để không che mặt (xem overShoulder)
  { id: 'rulerO', parent: 'foreO', pivot: [0, 4], z: 28, hidden: true, shapes: ruler },
  { id: 'armO', parent: 'torso', pivot: [3, -10], z: 29, hidden: true, shapes: sleeve },
  { id: 'foreO', parent: 'armO', pivot: [0, 4], z: 29, shapes: fore },
  { id: 'cup', parent: 'foreF', pivot: [0, 4], z: 44, hidden: true, shapes: [R('steelDark', -2, -1, 4, 5), R('steel', -2, -1, 1, 5), R('pencil', -2, 3, 4, 1)] },
];

/** Tư thế cũ (nghiêng bằng góc) → tư thế của bản gốc (trượt px nguyên, đầu thẳng). */
export function stylise(p: Pose): Pose {
  const q = { ...p, hx: Math.round(p.hx!), hy: Math.round(p.hy!), hdx: Math.round(p.hdx!), hdy: Math.round(p.hdy!), tx: 0, ty: Math.round(p.ty!) };
  const foot = (a: number) => (Math.abs(a) < 40 ? 0 : 90 * Math.sign(a)); // giày chỉ nằm ngang hoặc chúi mũi: 4×2 px xoay lưng chừng thì vỡ
  q.fa = foot(p.fa!); q.ba = foot(p.ba!);
  if (p.lie && Math.abs(p.T!) > 35) return q;
  q.lie = 0;
  const s = Math.sin(p.T! * D2R);
  q.tx = Math.max(-5, Math.min(6, Math.round(11 * s))); q.ty = Math.round(p.ty!) + Math.round(8 * (1 - Math.cos(p.T! * D2R))); q.T = 0;
  q.hdx += Math.max(-2, Math.min(1, Math.round(p.hd! / 9))); q.hdy += p.hd! > 9 ? 1 : 0; q.hd = 0;
  return q;
}
export const legs = { hipY: -13, fx: 1, bx: -2, l1: 5.6, l2: 5.6, ank: -2 };
export const sh = { f: [3, -10], b: [-2, -10], u: 4, l: 4 };
const at = (x: number, y: number) => (p: Pose): [number, number] => { const q = rot(x, y, p.T!); return [p.hx! + p.tx! + q[0], -13 + p.hy! + p.ty! + q[1]]; };
export const chains = [
  { ids: Array.from({ length: STRIP }, (_, i) => 'strip' + (i + 1)), at: at(-3, -11.5), rate: [0.5, 0.38, 0.3, 0.24, 0.2, 0.17], hang: 56, drag: 1, len: SEG, wave: 11, period: 64, lo: -999, hi: 999, parentAngle: (p) => p.T! },
  { ids: ['hair'], at: at(0, -16), rate: [0.4], hang: 0, drag: 0.22, wave: 1.5, period: 64, lo: -8, hi: 16, stiff: (p) => (p.lie ? p.hd! : null), parentAngle: (p) => p.hd! },
  { ids: ['hem'], at: (p) => [p.hx!, p.hy!], rate: [0.4], hang: 0, drag: 0.2, wave: 1, period: 64, lo: -9, hi: 16, parentAngle: () => 0 }];
export function extra(p: Pose, w: any): any {
  // thước không cắm xuống sàn: nằm chéo thì ngả bớt, đang chĩa xuống thì tay trượt dọc thước
  const hy = w.hand[1] + p.ty!; let ru = p.ru!, y = 0; const s = Math.sin(ru * D2R);
  if (hy + 17 * s > -0.5) { if (Math.abs(s) > 0.93) y = -Math.min(12, (hy + 17 * s + 0.5) / s); else { const a = Math.asin(Math.min(1, Math.max(0, (-0.5 - hy) / 17))) / D2R; ru = Math.cos(ru * D2R) >= 0 ? a : 180 - a; } }
  const k = (f: number) => ({ r: p.T!, x: Math.round(p.tx! * f), y: Math.round(p.ty! * f) });
  const over = p.over ? { armO: { r: p.af! - 90 - p.T! }, foreO: { r: p.ff! - p.af! }, rulerO: { r: ru - p.ff!, y } } : {};
  return { ...over, torso: { r: p.T!, x: p.tx!, y: p.ty! }, belly: k(0.66), waist: k(0.33), skirt: { r: p.lie ? p.T! : 0 }, ruler: { r: Math.round((ru - p.ff!) * 10) / 10, y: Math.round(y * 10) / 10 } };
}
/** Tóc và gấu váy trễ nhịp bằng cách trượt px nguyên thay cho xoay, để nét không vỡ. */
export function slideNotSpin(path: string): void {
  const text = readFileSync(path, 'utf8').split('\n').map((line) => {
    const m = /^( {3})(\{"t":.*\})(,?)$/.exec(line); if (!m) return line;
    const k = JSON.parse(m[2]!);
    for (const id of ['hair', 'hem']) { const v = k.parts[id]; if (v?.r !== undefined) { v.x = Math.round(-v.r * 12) / 100 + 0; delete v.r; } }
    return m[1] + JSON.stringify(k) + m[3];
  }).join('\n');
  writeFileSync(path, text);
}
