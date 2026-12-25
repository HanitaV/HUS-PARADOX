// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/**
 * KHUNG NGƯỜI ĐỨNG TRONG PHÒNG, cùng tỉ lệ và khuôn mặt với An (tools/gfx/actors/an_quang/an_design.ts).
 * Vẽ bằng lưới chữ. Không xoay khúc nào: thở, quay nhìn, cử chỉ riêng = trượt px nguyên và đổi hình tay vẽ sẵn.
 * Lưới đầu: cột 9, hàng 16 là khớp cổ (ô (x, y) trong lưới của An = cột x + 4, hàng y + 4).
 */
import { Lop, box, writeRig } from './luoi';
export { Lop, box };
const FACE_PAL = { s: '#f6d2ae', S: '#dba380', b: '#ee8f7c', e: '#2a1420', E: '#7a3b32', w: '#fbf6ea' };
export const VUA = { s: '#eebd90', S: '#c98a60', b: '#e58a6c' }, RAM = { s: '#dda274', S: '#b3764c', b: '#cf7a58' };
const put = (g: Lop, x: number, y: number, rows: string[]) => { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && ch !== ' ') g.put(box(x + i, y + j, 1, 1), ch); })); return g; };
export const luoi = (x: number, y: number, rows: string[]) => (g: Lop) => { put(g, x, y, rows); };
export const R = (c: string, x: number, y: number, w: number, h: number) => (g: Lop) => { g.put(box(x, y, w, h), c); };
/** Tay buông hoặc co: các đoạn [x, y, rộng, cao] rồi bàn tay 2×2. */
const F = (g: Lop, x: number, y: number, w: number, h: number, c: string) => g.put(box(x - 5, y - 12, w, h), c);
function face(g: Lop, o: any): void {
  F(g, 2, 2, 9, 7, 's'); F(g, 3, 9, 7, 2, 's'); F(g, 3, 10, 2, 1, 'S'); F(g, 2, 8, 1, 1, 'S'); F(g, 11, 6, 1, 2, 's'); F(g, 4, 11, 4, 2, 'S');
  if (o.blush !== false) { F(g, 4, 7, 2, 1, 'b'); F(g, 10, 7, 1, 1, 'b'); }
}
const EYES = { mo: (g, d = 0) => { F(g, 5 + d, 5, 1, 1, 'w'); F(g, 6 + d, 5, 1, 1, 'E'); F(g, 6 + d, 6, 1, 1, 'e'); F(g, 9 + d, 5, 1, 1, 'E'); F(g, 9 + d, 6, 1, 1, 'e'); }, nham: (g) => { F(g, 5, 6, 2, 1, 'e'); F(g, 8, 6, 2, 1, 'e'); } };

/** Chân đứng: x hai chân, bề rộng, chiều cao; tối cho chân sau. */
export function npc(o: any): void {
  const { id, hip = 13, w = 3, c, cB = c, shoe = 'g', shoeB = 'G', sole = 'n', xB = -4, xF = 1, neck = 13, gesture = [120, 190], hitbox = [14, 30], hx = 0 } = o;
  const parts: any[] = [{ id: 'body', pivot: [0, -hip], z: 0, shapes: [] }, { id: 'head', parent: 'body', pivot: [hx, -neck], z: 0, shapes: [] }];
  const add = (pid: string, z: number, fn: any, x: any = {}): void => { if (!fn) return; const g = new Lop(); for (const f of [fn].flat()) f(g); parts.push({ id: pid, pivot: [0, 0], z, ...x, shapes: g.rects() }); };
  const B = { parent: 'body' }, H = { parent: 'head' };
  if (o.legs !== false) for (const [s, x, cc, sh] of [['B', xB, cB, shoeB], ['F', xF, c, shoe]] as const) {
    add('leg' + s, 10, R(cc, x, -hip, w, hip - 1)); if (o.sock) add('sock' + s, 11, R(s === 'F' ? o.sock[0] : o.sock[1], x, -5, w, 3)); if (o.leg && s === 'F') add('shine', 12, o.leg);
    add('foot' + s, 13, [R(sh, x, -3, w, 2), R(sh, x, -2, w + 1, 1), R(sole, x, -1, w + 2 - (w > 3 ? 1 : 0), 1)]);
  } else add('footF', 13, o.base);
  if (o.legs !== false) add('waist', 14, R(o.waist ?? c, xB, -5, xF + w - xB, 6), B);
  add('back', 2, o.back, B); add('hairB', 3, o.hairB, H); add('body1', 20, o.body, B);
  if (o.face !== false) { add('face', 30, (g) => face(g, o), H); add('eyes', 31, (g) => EYES.mo(g), H); add('eyesBack', 31, (g) => EYES.mo(g, -1), { ...H, hidden: true }); add('eyesShut', 31, EYES.nham, { ...H, hidden: true }); }
  add('hair', 32, o.hair, H); add('front', 40, o.front, B); add('arm0', 42, o.arm0, B); add('arm1', 42, o.arm1, { ...B, hidden: true }); add('arm2', 42, o.arm2, { ...B, hidden: true }); add('over', 45, o.over, H);
  const has = (n: string) => parts.some((p) => p.id === n); const only = (list: string[], n: string) => Object.fromEntries(list.filter(has).map((e) => [e, { show: e === n }]));
  const eye = (n: string) => only(['eyes', 'eyesBack', 'eyesShut'], n), arm = (n: number) => only(['arm0', 'arm1', 'arm2'], has('arm' + n) ? 'arm' + n : 'arm0');
  const [g0, g1] = gesture, T = 240; const at: Record<number, any> = {}; const key = (t: number, p: any) => { at[t] = { ...at[t] }; for (const [k, v] of Object.entries(p)) at[t][k] = { ...at[t][k], ...(v as any) }; };
  key(0, { body: { y: 0 }, head: { x: 0, y: 0 }, ...eye('eyes'), ...arm(0) });
  for (let t = 30; t < T; t += 60) { key(t, { body: { y: 1 } }); key(t + 30, { body: { y: 0 } }); }
  key(50, { head: { x: -1 }, ...eye('eyesBack') }); key(90, { head: { x: 0 }, ...eye('eyesShut') }); key(100, eye('eyes')); // ngoái lại rồi chớp mắt
  key(g0, arm(1)); if (has('arm2')) for (let t = g0 + 20, i = 0; t < g1; t += 20, i++) key(t, arm(i % 2 ? 1 : 2)); key(g1, arm(0));
  key(g0 + 10, { head: { y: o.nod ?? 0 } }); key(g1, { head: { y: 0 } }); key(210, eye('eyesShut')); key(220, eye('eyes'));
  const list = (m: any) => Object.entries(m).map(([t, parts]) => ({ t: +t, ease: 'step', parts })).sort((a, b) => a.t - b.t);
  const anims: any = { idle: { ticks: T, loop: true, step: 10, keys: list(at) } };
  if (o.run) { // tám khung chạy, chân vẽ lại từng khung theo gối và mũi chân
    const N = 8, still = ['legB', 'legF', 'footB', 'footF', 'sockB', 'sockF', 'shine'].filter(has);
    const st = o.stride ?? 7; // [mũi chân x, nâng, gối x] theo pha
    const cyc = [[st, 0, 4], [st * 0.45, 0, 3], [-st * 0.1, 0, 1], [-st * 0.75, 0, -1], [-st - 1, 3, -2], [-st * 0.5, 6, 2], [st * 0.3, 5, 4], [st * 0.9, 2, 5]];
    const draw = (g: Lop, i: number, x0: number, cc: string, sh: string, up = 0): void => { const [fx, fy, kx] = cyc[i % N].map(Math.round); const y0 = -hip - 1, y1 = -3 - fy, ym = Math.round((y0 + y1) / 2); for (let y = y0; y <= y1; y++) { const x = y < ym ? x0 + (kx * (y - y0)) / (ym - y0) : x0 + kx + ((fx - kx) * (y - ym)) / Math.max(1, y1 - ym); g.put(box(Math.round(x), y + up, w, 1), cc); } g.put(box(x0 + fx, y1 + 1 + up, w + 1, 1), sh).put(box(x0 + fx, y1 + 2 + up, w + 2, 1), sole); };
    for (let i = 0; i < N; i++) { add('runB' + i, 10, (g) => draw(g, i + 4, xB + 1, cB, shoeB), { hidden: true }); add('runF' + i, 12, (g) => draw(g, i, xF - 1, c, shoe), { hidden: true }); }
    const runs = Array.from({ length: N }, (_, i) => ['runB' + i, 'runF' + i]).flat(); const legsOff = Object.fromEntries(still.map((k) => [k, { show: false }]));
    const only8 = (i: number) => Object.fromEntries(runs.map((r) => [r, { show: r.endsWith(String(i)) }])); const bob = [1, 1, 0, -1, 1, 1, 0, -1];
    anims.run = { ticks: 40, loop: true, step: 5, keys: Array.from({ length: N }, (_, i) => ({ t: i * 5, ease: 'step', parts: { ...(i ? {} : legsOff), ...only8(i), body: { y: bob[i], x: 1 }, head: { x: 1 }, ...(has('back') ? { back: { x: -1, y: bob[(i + 7) % 8] === bob[i] ? 0 : 1 } } : {}) } })) };
    add('jumpB', 10, (g) => draw(g, 5, xB + 1, cB, shoeB), { hidden: true }); add('jumpF', 12, (g) => draw(g, 7, xF - 1, c, shoe), { hidden: true });
    anims.jump = { ticks: 12, step: 12, keys: [{ t: 0, ease: 'step', parts: { ...legsOff, jumpB: { show: true }, jumpF: { show: true }, body: { y: -1 }, head: { y: -1 }, ...(has('back') ? { back: { y: 2 } } : {}) } }] };
  }
  writeRig({ v: 1, key: `actor/${id}`, note: `${o.note} Sinh bởi tools/gfx/people/npc.mts; sửa ở đó.`, size: o.size ?? [64, 56], anchor: [32, o.size ? o.size[1] - 4 : 52], hitbox, palette: { ...FACE_PAL, ...o.pal }, parts, anims });
}
