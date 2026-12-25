// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
/**
 * KHUNG NGƯỜI TRONG CẢNH THOẠI (cao khoảng 118 px, khung 96×136, neo 48,136).
 * Ba hệ tọa độ: chân (gốc ở sàn), thân (gốc ở hông), đầu (gốc ở cằm). Mỗi người chỉ khai phần riêng của mình.
 * Không khúc nào xoay: thở = trượt 1 px; đưa tay nói = đổi hẳn sang tay đã vẽ sẵn, giữ nguyên từng điểm ảnh.
 */
import { Lop, blob, box, both, cut, join2, line, mix, move, oval, poly, ramp, tube, writeRig } from './luoi';
export * from './luoi';

const da = (m: string, d: string) => [m, d, mix(m, '#fff3da', 0.4), mix(d, '#5a2a2a', 0.45)];
export const SKIN = { sang: da('#f6d2ae', '#dba380'), vua: da('#eebd90', '#c98a60'), ram: da('#dda274', '#b3764c'), hong: da('#f9dcc4', '#e0ad90'), xam: da('#e9c3a0', '#c4957a') };
const EYE = {
  to: [['.kkkk.', 'kkkkkk', 'wkkWWk', 'wkkWWk', 'wkikkk', 'wkiikk', '.kiik.'], ['.kkk.', 'kkkkk', 'kkWWk', 'kkWWk', 'kikkk', 'kiikk', '.iik.']],
  vua: [['.kkkk.', 'kkkkkk', 'wkkWWk', 'wkkkkk', 'wkiikk', '..ii..'], ['.kkk.', 'kkkkk', 'kkWWk', 'kkkkk', 'kiikk', '.ii..']],
  hep: [['kkkkkk', 'wkkWkk', 'wkkkkw', '.kiik.'], ['kkkkk', 'kkWkw', 'kkkkw', '.iik.']],
  lim: [['kkkkkk', 'sssssk', 'kkkkkk', 'wkiikk', '.kiik.'], ['kkkkk', 'sssss', 'kkkkk', 'kiikk', '.iik.']],
};
const LID = { h: 5 };
/** Mắt nhắm (chớp), và mắt cười dùng lâu. */
const SHUT = [['k....k', '.kkkk.'], ['k...k', '.kkk.']], SMILE = [['.kkkk.', 'k....k'], ['.kkk.', 'k...k']];
const MOUTH = {
  cuoi: ['m....m', '.mmmm.'], mim: ['....m', 'mmmm.'], thang: ['mmmm'], nho: ['mmm'], mo: ['.mmmm.', 'mrrrrm', '.mmmm.'], lech: ['...mm', 'mmm..'], tre: ['.mmm.', 'm...m'],
};

/** Mặt: da, tai, mắt, mày, mũi, miệng. Trả về các lớp. */
export const FACE = () => blob([-14, -30], [-14, -15], [-9, -5], [1, 0], [9, 0], [15, -5], [18, -14], [18, -28], [8, -38], [-8, -38]);
export function drawFace(g: Lop, o: any): void {
  const f = o.jaw === 'vuong' ? blob([-14, -30], [-14, -13], [-10, -3], [0, 1], [10, 1], [16, -4], [18, -13], [18, -28], [8, -38], [-8, -38]) : o.jaw === 'tron' ? blob([-15, -30], [-16, -14], [-11, -3], [1, 1], [10, 0], [17, -5], [19, -14], [18, -28], [8, -38], [-8, -38]) : FACE();
  g.mass(f, 'skin', { d: 2, b: 1, l: 0, edge: false });
  if (o.ear !== false) { g.mass(blob([-15, -20], [-10, -20], [-9, -14], [-12, -10], [-16, -14]), 'skin', { d: 1, b: 1, l: 0 }); g.dot(-13, -16, 'skinD', 2, 3); }
  if (o.blush !== false) g.on(box(-3, -10, 5, 2), 'blush').on(box(15, -10, 3, 2), 'blush').dot(-2, -11, 'blush', 3, 1);
  const T = o.turn ?? 0; g.dot(8 + T, -12, 'skinD', 2, 1).dot(9 + T, -13, 'skinD');
  if (o.age) g.on(line([-1, -6], [1, -4]), 'skinD').on(line([14, -5], [15, -7]), 'skinD');
  const m = MOUTH[o.mouth ?? 'mim'] as string[]; g.art(5 + T, -7, m, { m: 'lip', r: 'tongue' });
}
export function drawEyes(o: any, kind: 'mo' | 'nham', brow = 0): Lop {
  const g = new Lop(); const E = o.eyes === 'cuoi' ? SMILE : kind === 'nham' ? SHUT : EYE[o.eyes ?? 'vua']; const low = kind === 'nham' || o.eyes === 'cuoi';
  const y = low ? -15 : o.eyes === 'to' ? -20 : o.eyes === 'vua' || !o.eyes ? -19 : o.eyes === 'lim' ? -18 : -18; const map = { k: 'eyeK', w: 'white', W: 'white', i: 'iris', s: 'skinD' };
  const T = o.turn ?? 0; g.art(-1 + T, y, E[0], map); if (T < 4) g.art(11 + T, y, E[1], map);
  if (o.lash) g.dot(-2 + T, y, 'eyeK').dot(-2 + T, low ? y : y + 1, 'eyeK').dot(16 + T, y, 'eyeK');
  const b = o.brow ?? 'ngang', by = (o.eyes === 'to' ? -25 : -24) - brow;
  const B = { ngang: [[-1, 0, 6], [12, 0, 5]], lo: [[-1, 1, 3], [2, 0, 3], [12, 0, 3], [15, 1, 2]], dam: [[-2, 0, 7], [-1, 1, 5], [12, 0, 6], [12, 1, 4]], cong: [[-1, 1, 2], [1, 0, 4], [12, 0, 4], [16, 1, 1]], nghiem: [[-1, 0, 4], [3, 1, 2], [12, 1, 2], [14, 0, 3]], khong: [] }[b] as number[][];
  for (const [x, dy, w] of B) if (T < 4 || x < 8) g.dot(x + T - (x > 8 ? 1 : 0), by + dy, 'brow', w, 1);
  return g;
}
/** Kính. kieu: vuong | tron | nua. */
export function glasses(g: Lop, c: string, kieu = 'tron'): void {
  const near = kieu === 'vuong' ? box(-3, -21, 10, 9) : kieu === 'nua' ? box(-3, -14, 9, 5) : oval(2, -16, 5.6, 5.6), far = kieu === 'vuong' ? box(10, -21, 9, 9) : kieu === 'nua' ? box(10, -14, 8, 5) : oval(14.5, -16, 5, 5.6);
  for (const m of [near, far]) { const inner = new Set([...m].filter((k) => m.has(k - 1) && m.has(k + 1) && m.has(k - 512) && m.has(k + 512))); g.put(cut(m, inner), c); }
  g.dot(8, -17, c, 2, 1); g.put(line([-12, -18], [-4, -17]), c);
}
export type P2 = [number, number];
/**
 * Tay: vai → khuỷu → cổ tay, tính trong hệ thân. hand: mo (xòe) | nam | cam (nắm vật) | chi (chỉ).
 * cuff: màu gấu tay; bare: khúc cẳng tay để trần.
 */
export function arm(g: Lop, p: P2[], c: string, o: any = {}): void {
  const { r = 5, w = 4, hand = 'nam', cuff, bare, glove, d = 2 } = o; const [s, e, h] = p; const u = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, dir: P2 = [(h[0] - e[0]) / u, (h[1] - e[1]) / u], sk = glove ?? 'skin';
  const at = (t: number, n = 0): P2 => [h[0] + dir[0] * t - dir[1] * n, h[1] + dir[1] * t + dir[0] * n];
  const palm = (): void => {
    if (hand === 'mo') { // ngửa tay: lòng bàn tay, bốn ngón, ngón cái
      const up = dir[0] >= 0 ? -1 : 1; g.mass(join2(tube([at(1), at(6)], 3.4, 3.2), tube([at(6, -2.2), at(11, -2.6)], 1.3), tube([at(6, 0), at(12, 0)], 1.4), tube([at(6, 2.2), at(11, 2.4)], 1.3), tube([at(3, up * 2), at(6, up * 6)], 1.5)), sk, { d: 1, b: 1, l: 0 }); g.put(line(at(8, 1.2).map(Math.round) as P2, at(11, 1.3).map(Math.round) as P2), sk + 'D');
    } else if (hand === 'chi') { g.mass(join2(tube([at(1), at(5)], 3.6, 3.2), tube([at(5, -1.5), at(12, -1.5)], 1.4)), sk, { d: 1, b: 1, l: 0 }); } else if (hand !== 'khong') {
      g.mass(tube([at(1), at(5)], 3.4, 3.8), sk, { d: 1, b: 1, l: 0 }); if (hand === 'cam') for (const t of [3, 6]) { const [x, y] = at(t, 1.5).map(Math.round); g.dot(x, y, sk + 'D', 2, 1); }
    }
  };
  if (!o.over && hand !== 'mo') palm();
  if (bare) { g.mass(tube([[e[0] + dir[0] * bare, e[1] + dir[1] * bare], h], w - 0.6, w - 1), sk, { d: 1, b: 1, l: 0 }); g.mass(tube([s, e, [e[0] + dir[0] * bare, e[1] + dir[1] * bare]], r, w + 0.4), c, { d, b: 1 }); } else g.mass(tube([s, e, h], r, w), c, { d, b: 1 });
  if (cuff) { const q = bare ? bare - u : 0; g.mass(tube([at(q + 2.2, -w + 1), at(q + 2.2, w - 1)], 1.9), cuff, { d: 1, b: 1, l: 0 }); }
  if (o.over || hand === 'mo') palm();
}
export const ARMS = { // [vai, khuỷu, cổ tay]
  xuoiT: [[-13, -28], [-16, -15], [-14, -3]], xuoiP: [[12, -28], [16, -15], [16, -3]], giua: [[12, -28], [18, -16], [27, -21]], len: [[12, -28], [19, -17], [28, -32]],
};
/** Hai ống quần và giày. */
export function pants(g: Lop, c: string, shoe: string, o: any = {}): void {
  const { hip = 42, w = 6, wb = 5, l = -7, r = 7, sole = 'sole', cuff } = o;
  const leg = (x: number, side: number, n: string): void => { shoeOn(g, x, shoe, sole, side); g.mass(poly([x - w - (side < 0 ? 1 : 2), -hip - 2], [x + w + (side < 0 ? 2 : 1), -hip - 2], [x + wb, -6], [x - wb, -6]), n, { d: 3, b: 0, l: 1 }); if (cuff) g.mass(box(x - wb, -8, wb * 2, 3), cuff, { d: 2, b: 1 }); };
  leg(l, -1, c); leg(r, 1, c); g.put(line([0, -hip + 8], [0, -hip + 12]), c + 'K');
}
export function shoeOn(g: Lop, x: number, shoe: string, sole = 'sole', side = 1): void { g.mass(blob([x - 5, -8, 1], [x + 4, -8, 1], [x + 7, -5], [x + 8, -1, 1], [x - 5, -1, 1]), shoe, { d: 2, b: 1 }); g.put(box(x - 5, -2, 13, 2), sole); }
/** Chân trần/tất và giày, dưới váy. */
export function legs(g: Lop, c: string, shoe: string, o: any = {}): void {
  const { top = -32, w = 4.2, l = -6, r = 7, sock, sole = 'sole' } = o;
  for (const x of [l, r]) { shoeOn(g, x, shoe, sole); g.mass(poly([x - w, top], [x + w, top], [x + w - 0.8, -6], [x - w + 0.4, -6]), c, { d: 2, b: 0, l: 1 }); if (sock) g.mass(box(x - 4, -13, 8, 7), sock, { d: 2, b: 0, l: 1 }); }
}
/** Thân áo. sh nửa vai, wa nửa eo, he nửa gấu, len: gấu cách hông bao nhiêu (dương = dưới hông). */
export const trunk = (o: any = {}) => { const { sh = 14, wa = 11, he = 12, len = 2, slope = 3, top = -32 } = o; return blob([-5, top - 2, 1], [6, top - 2, 1], [sh - 3, top + slope - 2], [sh, top + slope + 3], [wa + 1, top + 18], [he, len, 1], [-he, len, 1], [-wa - 1, top + 18], [-sh, top + slope + 3], [-sh + 3, top + slope - 2]); };
export const neck = (g: Lop, w = 4): void => { g.mass(box(-w + 1, -39, w * 2, 9), 'skin', { d: 2, b: 0, l: 0, edge: false }); g.put(box(-w + 1, -36, w * 2, 2), 'skinD'); };

export function cast(o: any): void {
  const { id, hip = 42, neck: nk = 76 } = o;
  const pal = { ...ramp('skin', o.skin ?? SKIN.sang), blush: o.blushC ?? '#ee8f7c', lip: '#a8543f', tongue: '#d8705e', eyeK: o.eyeK ?? '#2a1420', iris: o.iris ?? '#8a4a38', white: '#fbf6ea', brow: '#3a2430', sole: '#fbf6ea', ...Object.assign({}, ...Object.entries(o.c).map(([k, v]) => (k.startsWith('.') ? { [k.slice(1)]: v } : ramp(k, v)))) };
  if (!o.c['.brow'] && pal.hairK) pal.brow = pal.hairK;
  const parts: any[] = [{ id: 'body', pivot: [0, -hip], z: 0, shapes: [] }, { id: 'head', parent: 'body', pivot: [o.hx ?? 0, hip - nk], z: 0, shapes: [] }];
  // Gộp mọi lớp vào một hệ chung để biết chỗ đè.
  const stack: { l: Lop; dx: number; dy: number }[] = [];
  const see = (dx: number, dy: number): Lop => { const u = new Lop(); for (const s of stack) for (const k of s.l.px.keys()) u.px.set(k + (s.dy - dy) * 512 + s.dx - dx, '·'); return u; };
  const layer = (pid: string, frame: 'chan' | 'than' | 'dau', z: number, fn: any, x: any = {}): void => {
    if (!fn) return; const [dx, dy] = frame === 'chan' ? [0, 0] : frame === 'than' ? [0, -hip] : [o.hx ?? 0, -nk];
    const g = new Lop([see(dx, dy)]); fn(g); if (!x.ghost) stack.push({ l: g, dx, dy });
    parts.push({ id: pid, ...(frame === 'chan' ? {} : { parent: frame === 'than' ? 'body' : 'head' }), pivot: [0, 0], z, ...(x.hidden ? { hidden: true } : {}), shapes: g.rects() });
  };
  layer('sau', 'than', 1, o.back); layer('tocSau', 'dau', 2, o.hairB); layer('legs', 'chan', 5, o.legs);
  if (o.farArm) layer('tayXa', 'than', 6, o.farArm);
  layer('torso', 'than', 10, o.torso);
  if (!o.noFace) layer('mat', 'dau', 20, (g: Lop) => { drawFace(g, o.face ?? {}); o.faceMore?.(g); });
  const fe = o.face ?? {}; const eye = (pid: string, k: any, b: number, hidden: boolean): void => { parts.push({ id: pid, parent: 'head', pivot: [0, 0], z: 21, ...(hidden ? { hidden: true } : {}), shapes: drawEyes(fe, k, b).rects() }); };
  if (!o.noFace) { eye('eyes', 'mo', 0, false); eye('eyesUp', 'mo', 1, true); eye('eyesShut', 'nham', 0, true); }
  layer('toc', 'dau', 22, (g: Lop) => { o.hair?.(g); }); 
  layer('truoc', 'than', 30, o.front);
  // Tay nói: idle, giữa, lên. Tay kia đứng yên cùng đồ cầm.
  layer('tayGiu', 'than', o.zHold ?? 32, o.hold);
  const T = o.talk ?? {}; layer('tay0', 'than', o.zArm ?? 34, T.idle, { ghost: true }); layer('tay1', 'than', 34, T.mid, { hidden: true, ghost: true }); layer('tay2', 'than', 34, T.up, { hidden: true, ghost: true });
  layer('ngoai', 'dau', 40, o.over);
  const has = (n: string) => parts.some((p) => p.id === n); const arms = (n: number) => Object.fromEntries([0, 1, 2].filter((i) => has('tay' + i)).map((i) => ['tay' + i, { show: i === n }]));
  const sway = (o.sway ?? []) as string[]; // phần trễ nhịp: trượt 1 px sau thân
  const pose = (b: number, h: number, more: any = {}) => ({ body: { y: b }, head: { y: h }, ...Object.fromEntries(sway.map((s) => [s, { x: b ? -1 : 0 }])), ...more });
  const eyes = (n: string) => Object.fromEntries((o.noFace ? [] : ['eyes', 'eyesUp', 'eyesShut']).map((e) => [e, { show: e === n }]));
  const fix = (keys: any[]) => keys.map(([t, parts]) => ({ t, ease: 'step', parts }));
  const f = { v: 1, key: `cast/${id}`, note: `${o.note} Sinh bởi tools/gfx/people/cast.mts; sửa ở đó.`, size: [96, 136], anchor: [48, 136], outline: true, palette: pal, parts,
    anims: {
      idle: { ticks: 220, loop: true, step: 10, keys: fix([[0, { ...pose(0, 0), ...eyes('eyes') }], [50, { body: { y: 1 } }], [60, { head: { y: 0 }, ...Object.fromEntries(sway.map((s) => [s, { x: -1 }])) }], [110, { body: { y: 0 } }], [120, Object.fromEntries(sway.map((s) => [s, { x: 0 }]))], [150, eyes('eyesShut')], [160, { ...eyes('eyes'), body: { y: 1 } }], [170, Object.fromEntries(sway.map((s) => [s, { x: -1 }]))]]) },
      talk: { ticks: 110, loop: true, step: 10, keys: fix([[0, { ...pose(0, 0), ...eyes('eyes'), ...arms(0) }], [10, { ...arms(1), ...eyes('eyesUp') }], [20, arms(2)], [40, { body: { y: 1 } }], [60, { ...arms(1), ...eyes('eyes') }], [70, { ...arms(2), body: { y: 0 } }], [90, arms(1)], [100, { ...arms(0), ...eyes('eyesShut') }]]) },
    } };
  writeRig(f);
}

/**
 * Tóc trên đầu = khối sọ trừ ô cửa mặt. win: đường viền phần mặt để hở (răng cưa mái ở cạnh trên). L, K: các sợi sáng, tối.
 */
export const SO = [[-18, -9], [-21, -23], [-18, -36], [-7, -44], [6, -44], [16, -39], [20, -28], [19, -16], [8, -20], [-10, -10]];
/** Sọ tóc ngắn kiểu nam: gáy gọn, không phủ má. */
export const SON = [[-15, -13], [-20, -22], [-18, -36], [-7, -44], [6, -44], [16, -39], [20, -28], [19, -18], [8, -22], [-9, -16]];
export function hairCap(g: Lop, win: P2[], o: any = {}): void {
  const m = cut(blob(...(o.so ?? SO)), poly(...win)); const c = o.c ?? 'hair'; g.mass(m, c, { d: o.d ?? 3, b: 2, l: 1 });
  for (const q of o.L ?? []) g.on(line(...q), c + 'L'); for (const q of o.K ?? []) g.on(line(...q), c + 'K'); for (const q of o.D ?? []) g.on(line(...q), c + 'D'); if (o.shine !== false) g.on(blob([-9, -37], [2, -41], [11, -37], [7, -36], [0, -38], [-9, -34]), c + 'L');
}
/** Bộ ba tay nói: buông, đưa ra, nâng lên. dx: vai rộng hơn. */
export const noi = (c: string, o: any = {}) => { const { dx = 0, rest, mid, up, ...a } = o; const s = (p: P2[]) => p.map(([x, y]) => [x + dx, y]) as P2[]; return { idle: (g: Lop) => (rest === false ? 0 : typeof rest === 'function' ? rest(g) : arm(g, rest ?? s(ARMS.xuoiP), c, a)), mid: (g: Lop) => arm(g, mid ?? s(ARMS.giua), c, { ...a, hand: o.hand2 ?? 'mo' }), up: (g: Lop) => arm(g, up ?? s(ARMS.len), c, { ...a, hand: o.hand2 ?? 'mo' }) }; };
/** Áo choàng mở: hai vạt quanh thân. */
export function coat(g: Lop, c: string, o: any = {}): void {
  const { sh = 15, len = 14, w = 16, gap0 = -2, gap1 = 8, lapel = true, top = -34 } = o;
  g.mass(cut(blob([-6, top, 1], [gap0 - 1, top, 1], [gap0 - 2, -14], [gap0 - 3, len, 1], [-w, len, 1], [-sh + 2, -10], [-sh, -26], [-sh + 3, -32]), new Set()), c, { d: 4, b: 2 });
  g.mass(blob([gap1 - 2, top, 1], [sh - 4, -32], [sh, -26], [sh - 2, -10], [w, len, 1], [gap1 + 1, len, 1], [gap1, -14]), c, { d: 2, b: 2 });
  if (lapel) { g.mass(poly([-7, top], [-1, top], [gap0 - 1, -16], [-9, -25]), c, { d: 1, b: 1 }); g.mass(poly([5, top], [9, top], [13, -26], [gap1, -16]), c, { d: 1, b: 1 }); }
}
