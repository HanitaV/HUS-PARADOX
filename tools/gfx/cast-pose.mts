// @ts-nocheck: script sinh hình, chạy bằng tsx, không thuộc game
/**
 * TƯ THẾ TAY của 40 người trong cảnh thoại. dialogue-d.mjs gọi tệp này thay cho people/cast.mts: cùng người, cùng áo và tóc, chỉ thay hai tay và đồ cầm.
 * Hệ tọa độ thân của cast_kit: gốc ở hông, vai y -28, cằm y -34, mắt y -50. Khung thoại chỉ để lộ tới khoảng y -9, nên mọi bàn tay phải nằm trên mức đó.
 * Ai làm gì và vì sao: cast-acting.mjs.
 */
import { arm, blob, box, cast, cut, line, oval, poly, tube } from './people/cast_kit';
import * as A from './people/cast_dau_si';
import * as B from './people/cast_sinh_vien';
import * as C from './people/cast_ngoai_le';
import * as D from './people/cast_chi_noi';

/** Tay áo từng người: màu, độ to, gấu; s = nửa vai. */
const SLEEVE = {
  an: ['ao', { cuff: 'kem' }], quang: ['ao', { bare: 4, r: 5.6, w: 4.4 }, 15], linh: ['ao', { cuff: 'vang' }], son: ['ao', { r: 6.5, w: 5.4 }, 19], dat: ['ao', { r: 6, w: 5.4 }],
  quyen: ['len', { cuff: 'ao' }], lang: ['ao', { glove: 'gang', cuff: 'hong' }, 12], huan: ['so', { cuff: 'gile' }], minh: ['so', { r: 4.4, w: 3.6, cuff: 'gile' }, 11], vy: ['ao', { cuff: 'kem' }],
  duong: ['so', { bare: 4 }], lam: ['ao', { bare: 3, glove: 'xanh', cuff: 'nhat' }], phong: ['ao', { cuff: 'trang' }], thu: ['kem', { glove: 'gang' }], chi: ['ao', { cuff: 'nga' }],
  tin: ['so', { bare: 4 }], moc: ['ao', { bare: 3 }], kien: ['ao', { cuff: 'dem' }, 14], ngu: ['ao', { cuff: 'khan' }], duy: ['ao', { r: 5.4, w: 4.6 }], nhi: ['trang', { bare: 3 }, 12],
  khoi: ['ao', { r: 5.8, w: 4.6, cuff: 'so' }, 17], yen: ['vay', { r: 4.6, w: 3.6, cuff: 'nhat' }, 12], mai: ['ao', { cuff: 'trang' }, 12], loc: ['so', { bare: 4 }], mien: ['ao', {}, 12],
  last_seat: ['ao', { r: 5.4, w: 5.2 }], unknown: ['ao', { r: 5.6, w: 5, glove: 'toi' }], thinh: ['ao', { r: 5.8, w: 4.8 }, 15], tiep: ['ao', { cuff: 'thung' }], han: ['ao', { cuff: 'hong' }],
  man: ['ao', { r: 5.8, w: 5 }, 14], phuong: ['ao', { cuff: 'trong' }], trac: ['ao', { cuff: 'so' }], luu: ['so', { bare: 4 }], cam: ['ao', { r: 5, w: 4.4 }, 17], tung: ['ao', { r: 6, w: 5.2 }, 15],
  doan: ['so', { cuff: 'ao' }, 14], nhan: ['ao', { bare: 8 }], bich: ['ao', { r: 5.6, w: 4.6, bare: 7 }, 14],
};
/** Đường tay: [khuỷu, cổ tay]. s: nửa vai; bên trái (T) đối xứng bên phải (P). */
const WAY = {
  buong: (s) => [[s + 4, -15], [s + 3, 0]], hong: (s) => [[s + 13, -18], [s + 1, -10]], ngang: (s) => [[s + 6, -13], [-1, -13]],
  quai: (s) => [[s + 6, -13], [7, -20]], nguc: (s) => [[s + 6, -13], [3, -21]], giua: (s) => [[s + 6, -15], [s + 14, -21]], len: (s) => [[s + 8, -16], [s + 15, -31]],
};
const way = (side, s, p) => { const [e, h] = typeof p === 'string' ? WAY[p](s) : p; const f = typeof p === 'string' && side < 0 ? ([x, y]) => [-x, y] : (q) => q; return [[side * s, -28], f(e), f(h)]; };

/** Mỗi người: T(tay trái và đồ đứng yên), P(tay phải lúc nghỉ), và hai nấc khi nói (không khai = giữ nguyên tư thế, tay nhích lên 1 rồi 3 px). d: độ nhích của tay cầm đồ. */
const di = (f) => ({ idle: (g) => f(g, 0, 0), mid: (g) => f(g, 2, -2), up: (g) => f(g, 4, -5) });
const POSE = {
  an: (t, p) => ({ hold: (g) => t(g, 'hong', 'nam'), ...di((g, x, y) => { const X = 24 + x, Y = -20 + y; g.mass(tube([[X - 3, Y + 7], [X + 8, Y - 26]], 1.8), 'thep', { d: 1, b: 0, l: 1 }); g.mass(poly([X + 7, Y - 28], [X - 1, Y - 31], [X - 2, Y - 28], [X + 6, Y - 25]), 'thep', { d: 1, b: 1 }); for (let i = 0; i < 5; i++) g.dot(X + 2 + Math.round(i * 1.3), Y - 9 - i * 4, 'thepK', 2, 1); p(g, [[20 + x / 2, -13], [X, Y]], 'cam'); }) }),
  quang: (t, p) => ({ hold: (g) => { t(g, 'hong', 'nam'); }, idle: (g) => dam(g, p, 23, -30), mid: (g) => dam(g, p, 24, -27), up: (g) => dam(g, p, 25, -36) }),
  linh: (t, p) => ({ hold: (g) => { const y = -33; g.mass(poly([-9, y], [-4, y], [-4, y + 5], [3, y + 14], [1, y + 17], [-14, y + 17], [-16, y + 14], [-9, y + 5]), 'kinh', { d: 2, b: 1, l: 2 }); g.on(poly([-12, y + 9], [-1, y + 9], [3, y + 14], [1, y + 17], [-14, y + 17], [-16, y + 14]), 'nuoc').on(box(-11, y + 9, 10, 1), 'nuocL').dot(-4, y + 12, 'nuocL', 2, 2); t(g, [[-20, -11], [-9, -13]], 'cam'); }, idle: (g) => p(g, [[22, -15], [23, -28]], 'chi'), mid: (g) => p(g, [[22, -14], [26, -25]], 'chi'), up: (g) => p(g, [[22, -16], [25, -34]], 'chi') }),
  son: (t, p) => ({ hold: (g) => t(g, [[-23, -14], [4, -12]], 'khong'), idle: (g) => { p(g, [[23, -15], [-7, -17]], 'nam'); } }),
  dat: (t, p) => ({ hold: (g) => { g.mass(tube([[-24, -28], [10, -15]], 5.2), 'giay', { d: 3, b: 3, l: 2 }); g.mass(oval(-25, -28.5, 3.8, 5.6), 'giay', { d: 0, b: 0, l: 1 }); g.on(oval(-25, -28.5, 2, 3.2), 'giayD').on(oval(-25, -28.5, 0.9, 1.4), 'giayK'); t(g, [[-21, -13], [-3, -14]], 'nam'); }, idle: (g) => p(g, [[21, -12], [7, -17]], 'nam'), up: (g) => p(g, [[23, -16], [23, -24]], 'chi', { way: [1, -0.25] }) }),
  quyen: (t, p) => ({ hold: (g) => { g.mass(box(-12, -24, 26, 18), 'go', { d: 4, b: 3, l: 1 }); g.on(box(-12, -19, 26, 1), 'goK').on(box(-11, -18, 25, 1), 'goL'); g.dot(-1, -21, 'glow', 5, 5).dot(0, -20, 'white', 2, 2); t(g, [[-20, -13], [-9, -11]], 'cam'); }, idle: (g) => p(g, [[20, -13], [11, -13]], 'cam') }),
  lang: (t, p) => { const cl = (g, x, y) => { g.mass(blob([x - 7, y - 4], [x, y - 7], [x + 8, y - 5], [x + 10, y + 3], [x + 5, y + 9], [x - 2, y + 6], [x - 8, y + 8]), 'hong', { d: 2, b: 2 }); g.on(line([x - 3, y + 4], [x + 2, y - 4]), 'hongD').on(line([x + 5, y + 4], [x + 6, y - 3]), 'hongD'); }; return { hold: (g) => { cl(g, 1, -18); t(g, [[-18, -11], [-6, -16]], 'nam'); }, idle: (g) => p(g, [[18, -11], [8, -18]], 'nam'), mid: (g) => p(g, [[18, -12], [10, -20]], 'nam'), up: (g) => p(g, [[18, -13], [12, -22]], 'nam') }; },
  huan: (t, p) => ({ back: true, ...di((g, x, y) => { const X = 22 + x, Y = -26 + y; g.mass(poly([X - 1, Y], [X + 3, Y], [X + 3, Y - 7], [X + 7, Y - 13], [X - 5, Y - 13], [X - 1, Y - 7]), 'giay', { d: 1, b: 0 }); g.mass(box(X - 6, Y - 16, 14, 3), 'vang', { d: 1, b: 0 }); g.mass(box(X - 5, Y - 18, 12, 2), 'gile', { d: 0, b: 0, l: 0 }); p(g, [[21, -14], [X, Y + 2]], 'cam'); }) }),
  minh: (t, p) => ({ hold: (g) => t(g, [[-16, -12], [12, -13]], 'nam'), idle: (g) => p(g, [[22, -19], [22, -41]], 'chi', { way: [-0.45, -1] }), mid: (g) => p(g, [[21, -15], [25, -28]], 'chi'), up: (g) => p(g, [[21, -16], [25, -33]], 'chi') }),
  vy: (t, p) => ({ hold: (g) => { g.mass(tube([[1, -20], [1, -28]], 1), 'la', { d: 0, b: 0, l: 0 }); g.mass(blob([1, -27, 1], [-4, -33], [-11, -32, 1], [-7, -26]), 'la', { d: 1, b: 1 }); g.mass(blob([2, -26, 1], [6, -31], [13, -30, 1], [9, -25]), 'la', { d: 1, b: 1 }); g.mass(poly([-9, -21], [12, -21], [9, -6], [-6, -6]), 'thiec', { d: 3, b: 2, l: 2 }); g.on(box(-9, -18, 21, 2), 'hong'); t(g, [[-20, -11], [-9, -12]], 'cam'); }, idle: (g) => p(g, [[20, -11], [11, -12]], 'cam') }),
  duong: (t, p) => ({ keepFar: true, hold: (g) => t(g, 'hong', 'nam'), idle: (g) => p(g, [[22, -15], [25, -27]], 'cam') }),
  lam: (t, p) => ({ hold: (g) => t(g, 'quai', 'cam'), idle: (g) => p(g, [[20, -13], [27, -18]], 'mo'), mid: (g) => p(g, 'giua', 'mo'), up: (g) => p(g, [[20, -14], [28, -23]], 'mo') }),
  phong: (t, p) => ({ hold: (g) => t(g, [[-30, -39], [-19, -52]], 'nam'), idle: (g) => p(g, 'hong', 'nam'), up: (g) => p(g, 'giua', 'mo') }),
  thu: (t, p) => ({ hold: (g) => { g.mass(poly([-13, -29], [15, -31], [17, -10], [-11, -7]), 'can', { d: 2, b: 2, l: 1 }); for (const y of [-25, -21, -17]) g.on(line([-8, y], [10 - (y & 3) * 2, y - 2]), 'canD'); t(g, [[-20, -13], [-12, -17]], 'cam'); }, idle: (g) => p(g, [[21, -13], [15, -19]], 'cam') }),
  chi: (t, p) => ({ hold: (g) => { g.mass(poly([-13, -30], [6, -31], [8, -7], [-11, -6]), 'bia', { d: 3, b: 2, l: 1 }); g.on(poly([-10, -30], [3, -31], [3, -28], [-10, -27]), 'nga'); t(g, [[-21, -13], [3, -16]], 'nam'); }, ...di((g, x, y) => { const X = 22 + x, Y = -21 + y; g.mass(tube([[X, Y - 1], [X + 11, Y - 7]], 1.4), 'but', { d: 0, b: 1, l: 1 }); p(g, [[20, -12], [X, Y]], 'cam'); }) }),
  tin: (t, p) => ({ hold: (g) => { g.mass(poly([-13, -29], [8, -31], [11, -6], [-10, -4]), 'go', { d: 2, b: 2 }); g.mass(poly([-10, -26], [6, -28], [9, -8], [-8, -6]), 'so', { d: 1, b: 1, edge: false }); for (let i = 0; i < 4; i++) g.on(line([-6, -21 + i * 4], [1 + (i % 2) * 3, -22 + i * 4]), 'soD').dot(-7, -21 + i * 4, i === 1 ? 'gile' : 'vangD', 2, 2); g.mass(box(-5, -32, 7, 4), 'vang', { d: 1, b: 1 }); t(g, [[-21, -12], [-9, -10]], 'cam'); }, idle: (g) => p(g, [[23, -13], [18, -20]], 'chi', { way: [-1, 0.05] }), up: (g) => p(g, 'giua', 'mo') }),
  moc: (t, p) => ({ hold: C0(B.moc), idle: (g) => co(g, p, 25, -29), mid: (g) => co(g, p, 27, -27), up: (g) => co(g, p, 28, -33) }),
  kien: (t, p) => ({ hold: (g) => { g.mass(poly([-9, -20], [15, -20], [16, -6], [-10, -6]), 'hop', { d: 3, b: 3, l: 2 }); for (const [x, c] of [[-5, 'cam'], [2, 'nhat'], [9, 'nhat']]) { g.mass(oval(x + 1, -13, 3, 3), c, { d: 1, b: 1 }); g.dot(x + 1, -15, 'demK', 1, 2); } t(g, [[-29, -33], [-15, -45]], 'nam'); }, idle: (g) => p(g, [[23, -11], [13, -12]], 'cam') }),
  ngu: (t, p) => ({ hold: (g) => t(g, [[-19, -12], [13, -12]], 'nam'), idle: (g) => p(g, [[21, -14], [14, -29]], 'chi', { way: [-0.35, -1] }), up: (g) => p(g, [[21, -15], [23, -28]], 'chi') }),
  duy: (t, p) => ({ hold: (g) => { t(g, [[-20, -11], [5, -13]], 'nam'); g.mass(tube([[-3, -16], [-3, -10]], 1.8), 'navy', { d: 1, b: 0 }); }, idle: (g) => p(g, [[21, -15], [10, -19]], 'chi', { way: [-1, 0.7] }), mid: (g) => p(g, [[21, -14], [12, -20]], 'chi', { way: [-1, 0.7] }) }),
  nhi: (t, p) => ({ hold: (g) => { g.mass(poly([-9, -31], [9, -31], [9, -5], [-9, -5]), 'trang', { d: 2, b: 2 }); for (const [y, c] of [[-29, 'hong'], [-24, 'vang'], [-19, 'ao']]) g.mass(box(9, y, 4, 4), c, { d: 0, b: 1 }); for (const y of [-27, -24, -21]) g.on(box(-6, y, 11, 1), 'xam'); t(g, [[-19, -11], [4, -11]], 'nam'); }, idle: (g) => p(g, [[19, -13], [-4, -16]], 'nam'), up: (g) => p(g, [[20, -15], [22, -29]], 'chi') }),
  khoi: (t, p) => ({ hold: (g) => t(g, [[-26, -14], [-34, -24]], 'mo'), ...di((g, x, y) => { const X = 23 + x / 2, Y = -27 + y / 2; g.mass(tube([[X + 2, Y + 7], [X - 3, Y - 9]], 1.8, 2.2), 'mic', { d: 1, b: 0 }); g.mass(oval(X - 4, Y - 12, 4, 4), 'mic', { d: 2, b: 2, l: 2 }); p(g, [[28, -14], [X + 1, Y + 1]], 'cam'); }) }),
  yen: (t, p) => ({ hold: (g) => { g.put(line([-12, -31], [-20, 0]), 'tuiD').put(line([-11, -31], [-19, 0]), 'tui'); t(g, 'nguc', 'nam', { way: [1, -0.1] }); }, idle: (g) => p(g, [[18, -12], [26, -15]], 'mo'), mid: (g) => p(g, [[18, -13], [27, -17]], 'mo'), up: (g) => p(g, 'giua', 'mo') }),
  mai: (t, p) => ({ hold: (g) => t(g, [[-18, -12], [13, -12]], 'nam'), idle: (g) => p(g, [[19, -14], [13, -31]], 'nam', { way: [-0.4, -1] }), mid: (g) => p(g, [[20, -14], [17, -27]], 'nam', { way: [-0.2, -1] }), up: (g) => p(g, [[20, -14], [20, -25]], 'mo') }),
  loc: (t, p) => ({ hold: (g) => { g.mass(poly([-11, -26], [11, -29], [14, -9], [-8, -6]), 'to', { d: 2, b: 2 }); for (const y of [-22, -18, -14]) g.on(line([-6, y], [5 - (y & 3), y - 2]), 'toD'); t(g, [[-20, -12], [-9, -11]], 'cam'); }, ...di((g, x, y) => { const X = 13 + x / 2, Y = -16 - y / 3; g.mass(tube([[X - 5, Y + 1], [X + 2, Y - 10]], 1.3), 'but', { d: 1, b: 0 }); p(g, [[22, -11], [X, Y]], 'cam'); }) }),
  mien: (t, p) => ({ hold: (g) => { g.mass(poly([-25, -16], [25, -23], [26, -17], [-24, -10]), 'go', { d: 1, b: 1, l: 1 }); for (let i = 0; i < 12; i++) g.dot(-21 + i * 4, -15 - Math.round(i * 0.56), 'goK', 1, 2); t(g, [[-22, -13], [-16, -12]], 'nam', { way: [1, -0.1] }); }, idle: (g) => p(g, [[22, -13], [23, -17]], 'nam', { way: [-1, -0.1] }) }),
  last_seat: (t, p) => ({ hold: (g) => t(g, [[-19, -15], [-17, 0]], 'khong'), idle: (g) => p(g, [[19, -11], [-8, -14]], 'nam') }),
  unknown: (t, p) => ({ hold: (g) => t(g, [[-20, -13], [0, -15]], 'khong', { w: 6 }), idle: (g) => p(g, [[20, -13], [3, -15]], 'khong', { w: 6.4 }) }),
  thinh: (t, p) => ({ back: true, ...di((g, x, y) => { const X = 22 + x, Y = -33 + y; const ky = Y + 7; g.mass(cut(oval(X + 6, ky, 5, 5), oval(X + 6, ky, 3, 3)), 'chia', { d: 1, b: 1 }); for (const [dx, h] of [[0, 9], [4, 12], [8, 8]]) { g.mass(box(X + dx + 1, ky + 4, 3, h), 'chia', { d: 1, b: 0 }); g.dot(X + dx + 3, ky + 3 + h - 1, 'chiaD', 2, 1); } p(g, [[25, -13], [X, Y + 8]], 'cam'); }) }),
  tiep: (t, p) => { const w = (g, x, y) => { g.mass(box(x, y, 6, 6), 'gio', { d: 0, b: 1 }); g.dot(x + 1, y + 1, 'mu', 4, 3); }; return { hold: (g) => t(g, 'quai', 'cam'), idle: (g) => { p(g, [[25, -20], [5, -25]], 'nam', { cuff: null }); w(g, 8, -28); }, mid: (g) => { p(g, [[25, -21], [6, -26]], 'nam', { cuff: null }); w(g, 9, -29); }, up: (g) => p(g, 'giua', 'mo') }; },
  han: (t, p) => ({ hold: (g) => { g.mass(poly([-20, -13], [-16, -29], [-12, -13]), 'o', { d: 1, b: 0 }); g.mass(box(-10, -21, 8, 9), 'giay', { d: 1, b: 0 }); g.mass(blob([-24, -14, 1], [-1, -14, 1], [0, 0], [-4, 6], [-21, 6], [-25, 0]), 'tui', { d: 4, b: 3, l: 2 }); g.on(box(-24, -12, 23, 1), 'tuiK'); t(g, [[-24, -21], [-12, -15]], 'khong', { cuff: null }); }, idle: (g) => p(g, [[28, -32], [22, -51]], 'nam', { way: [-1, -0.25], cuff: null }), up: (g) => p(g, [[23, -19], [26, -29]], 'chi', { way: [1, -0.3] }) }),
  man: (t, p) => ({ hold: (g) => t(g, 'hong', 'nam'), idle: (g) => p(g, 'hong', 'nam'), mid: (g) => p(g, 'giua', 'mo'), up: (g) => p(g, 'len', 'mo') }),
  phuong: (t, p) => { const k = (g, y) => { g.mass(tube([[-15, -27 + y], [10, -17 + y]], 0.9), 'kim', { d: 0, b: 1, l: 0 }); g.mass(tube([[16, -28 + y], [-8, -17 + y]], 0.9), 'kim', { d: 0, b: 1, l: 0 }); }; return { hold: (g) => { for (let i = 0; i < 4; i++) g.mass(poly([-6, -18 + i * 4], [9, -19 + i * 4], [9, -13 + i * 4], [-6, -12 + i * 4]), i % 2 ? 'trong' : 'len', { d: 2, b: 0, l: 0 }); t(g, [[-21, -12], [-10, -18]], 'cam'); }, idle: (g) => { k(g, 0); p(g, [[21, -12], [12, -19]], 'cam'); }, mid: (g) => { k(g, -2); p(g, [[21, -13], [13, -21]], 'cam'); }, up: (g) => { k(g, 0); p(g, [[21, -12], [12, -19]], 'cam'); } }; },
  trac: (t, p) => ({ hold: (g) => t(g, 'nguc', 'nam', { way: [1, -0.1] }), ...di((g, x, y) => { const X = 21 + x, Y = -30 + y; g.mass(poly([X, Y], [X + 14, Y - 3], [X + 17, Y + 15], [X + 3, Y + 18]), 'to', { d: 1, b: 2, l: 0 }); g.on(poly([X + 5, Y + 3], [X + 12, Y + 2], [X + 13, Y + 9], [X + 6, Y + 10]), 'ao').on(poly([X + 7, Y + 5], [X + 11, Y + 4], [X + 12, Y + 8], [X + 8, Y + 8]), 'toL').on(line([X + 5, Y + 14], [X + 13, Y + 12]), 'toD'); p(g, [[20, -13], [X + 2, Y + 11]], 'cam'); }) }),
  luu: (t, p) => ({ hold: (g) => { g.mass(poly([-13, -19], [10, -22], [12, -6], [-11, -3]), 'so', { d: 1, b: 2 }); for (const y of [-14, -10]) g.on(line([-7, y], [5, y - 2]), 'soD'); t(g, [[-21, -11], [-11, -9]], 'cam'); }, ...di((g, x, y) => { const X = 21 + x, Y = -30 + y; g.mass(tube([[X + 5, Y + 8], [X, Y - 15]], 1.2), 'ao', { d: 1, b: 0 }); g.mass(box(X - 1, Y - 12, 4, 2), 'vang', { d: 0, b: 0 }); g.mass(tube([[X, Y - 16], [X - 1, Y - 20]], 0.8), 'muc', { d: 0, b: 0, l: 0 }); p(g, [[21, -13], [X + 1, Y + 2]], 'cam'); }) }),
  cam: (t, p) => ({ hold: (g) => { g.mass(blob([-12, -18, 1], [15, -18, 1], [15, 0, 1], [-12, 0, 1]), 'hop', { d: 3, b: 3, l: 2 }); g.mass(box(-14, -22, 31, 5), 'hop', { d: 3, b: 1, l: 1 }); g.on(box(-3, -14, 9, 7), 'hong').on(box(-3, -14, 5, 4), 'ao'); t(g, [[-24, -11], [-13, -9]], 'cam'); }, idle: (g) => p(g, [[24, -11], [16, -10]], 'cam'), mid: (g) => p(g, [[25, -13], [30, -17]], 'mo'), up: (g) => p(g, [[25, -13], [31, -20]], 'mo') }),
  tung: (t, p) => ({ hold: (g) => { for (let i = 0; i < 9; i++) { const x = -10 + [0, 1, -1, 1, 0, 2, 0, -1, 1][i]; g.mass(box(x, -7 - i * 3, 22, 4), 'phieu', { d: 2, b: 0, l: 0 }); if (i % 4 === 2) g.on(box(x + 13, -6 - i * 3, 4, 2), 'hom'); } t(g, [[-22, -11], [4, -10]], 'nam'); g.mass(poly([-25, -20], [-15, -18], [-16, -12], [-26, -14]), 'hom', { d: 2, b: 1 }); }, idle: (g) => p(g, [[23, -14], [-1, -17]], 'nam') }),
  doan: (t, p) => ({ hold: (g) => { g.mass(box(-12, -16, 25, 17), 'hop', { d: 4, b: 2, l: 1 }); g.mass(box(-13, -18, 27, 4), 'hop', { d: 4, b: 1, l: 1 }); g.on(box(-8, -12, 9, 5), 'phieu'); g.mass(box(-2, -23, 8, 6), 'phieu', { d: 1, b: 0, l: 0 }); t(g, [[-21, -13], [-11, -11]], 'cam'); }, ...di((g, x, y) => { const X = 23 + x, Y = -26 + y; g.mass(tube([[X - 1, Y + 1], [X + 5, Y - 9]], 1.6), 'thep', { d: 1, b: 1 }); g.mass(tube([[X + 4, Y + 2], [X + 8, Y - 7]], 1.6), 'thep', { d: 1, b: 1 }); g.mass(oval(X + 8, Y - 12, 4, 4), 'thep', { d: 1, b: 1 }); g.dot(X + 8, Y - 13, 'thepK', 2, 2); p(g, [[22, -13], [X, Y + 2]], 'cam'); }) }),
  nhan: (t, p) => ({ hold: (g) => { for (let i = 0; i < 4; i++) { const y = -10 - i * 5, x = -15 + (i % 2); g.mass(box(x, y, 21, 5), 'gach', { d: 3, b: 1, l: 1 }); g.on(box(x + 4, y + 2, 4, 1), 'hoa').on(box(x + 12, y + 2, 4, 1), 'hoa'); } t(g, [[-23, -13], [1, -8]], 'nam'); }, ...di((g, x, y) => { const X = 22 + x, Y = -25 + y; g.mass(poly([X - 1, Y - 11], [X + 9, Y - 11], [X + 6, Y - 27]), 'thep', { d: 2, b: 0, l: 1 }); g.mass(tube([[X, Y + 3], [X + 4, Y - 9]], 1.9), 'go', { d: 1, b: 1 }); p(g, [[21, -12], [X, Y + 2]], 'cam'); }) }),
  bich: (t, p) => ({ hold: (g) => { t(g, 'hong', 'nam'); g.mass(poly([-24, -13], [-14, -14], [-13, -4], [-17, 2], [-24, -2]), 'gie', { d: 3, b: 2, l: 1 }); g.on(box(-20, -9, 4, 3), 'dau'); }, ...di((g, x, y) => { const X = 23 + x, Y = -22 + y; g.mass(tube([[X - 2, Y + 5], [X + 6, Y - 17]], 1.9), 'vang', { d: 1, b: 1 }); g.mass(cut(oval(X + 7, Y - 21, 5.4, 5.4), box(X + 6, Y - 28, 4, 7)), 'vang', { d: 1, b: 1 }); p(g, [[22, -12], [X, Y]], 'cam'); }) }),
};
/** Đồ gốc giữ nguyên (cuộn giấy cao hơn đầu của Mộc). */
function C0(p) { return p.hold; }
/** Nắm đấm của Quang: bốn đốt ngón, ngón cái khóa ngang. */
function dam(g, p, X, Y) { p(g, [[25, -15], [X, Y + 3]], 'khong'); g.art(X - 6, Y - 8, ['..kkkkkkkkk..', '.kssksskssks.', 'kssksskssksss', 'kssksskssksss', 'kssksskssksss', 'kdkkdkkdkkdss', '.kkkkkkkkksss', 'ksssssssssksd', 'ksssssssskssd', '.kkkkkkkkssd.', '..dssssssdd..'], { k: 'skinK', s: 'skin', d: 'skinD' }); }
/** Mộc giơ cọ thẳng đứng để đo tỉ lệ. */
function co(g, p, X, Y) { g.mass(tube([[X + 1, Y + 6], [X + 1, Y - 12]], 1.2), 'cuon', { d: 1, b: 0 }); g.mass(blob([X - 1, Y - 12, 1], [X + 4, Y - 12, 1], [X + 4, Y - 16], [X + 1, Y - 20, 1], [X - 1, Y - 16]), 'son', { d: 1, b: 1 }); p(g, [[22, -14], [X, Y + 2]], 'cam'); }

const AN = { ao: ['#c9304d', '#861a34', '#f4705a', '#581b39'], hair: ['#433d60', '#28243e', '#84789f', '#1b1a32'], bang: ['#433d60', '#34407e', '#83769b', '#262f62'] }; // áo và tóc bản D
let lift = 0;
const only = process.env.CAST ? process.env.CAST.split(',') : null;
for (const o of [A, B, C, D].flatMap((m) => Object.values(m))) {
  if (only && !only.includes(o.id)) continue;
  const [c, spec, s = 13] = SLEEVE[o.id];
  const draw = (side) => (g, path, hand, more = {}) => {
    const { way: dir, ...x } = more; const pts = way(side, s, path).map(([x, y], i) => [x, i === 2 ? y - lift : y]);
    if (!dir) return arm(g, pts, c, { ...spec, hand, over: true, ...x });
    // Cổ tay bẻ: ống tay trước, rồi bàn tay theo hướng riêng.
    arm(g, pts, c, { ...spec, hand: 'khong', over: true, ...x });
    const n = Math.hypot(...dir), u = dir.map((v) => v / n), h = pts[2], at = (t, m = 0) => [h[0] + u[0] * t - u[1] * m, h[1] + u[1] * t + u[0] * m], sk = spec.glove ?? 'skin';
    if (hand === 'chi') { g.mass(tube([at(4, -1.4), at(11, -1.4)], 1.5), sk, { d: 1, b: 1, l: 0 }); }
    g.mass(tube([at(1), at(4)], 3.5, 3.5), sk, { d: 1, b: 1, l: 0 });
    for (const m of [0, 2]) g.dot(...at(5, m - 0.5).map(Math.round), sk + 'D', 2, 1);
  };
  const t = draw(-1), p = draw(1), q = POSE[o.id](t, p);
  const n = { ...o, zHold: 32, zArm: 34, hold: q.hold, talk: { idle: q.idle, mid: q.mid ?? ((g) => { lift = 1; q.idle(g); lift = 0; }), up: q.up ?? ((g) => { lift = 3; q.idle(g); lift = 0; }) } };
  if (q.back) { // tay chắp sau lưng: bắp tay trước thân, cẳng tay khuất sau
    n.hold = (g) => arm(g, [[-s, -28], [-s - 4, -21], [-s - 7, -15]], c, { ...spec, cuff: null, bare: 0, hand: 'khong' });
    const far = o.farArm; n.farArm = (g) => { far?.(g); g.mass(tube([[-s - 7, -15], [-s + 4, -8]], spec.w ?? 4), c, { d: 2, b: 1 }); };
  }
  if (o.id === 'son' || (o.farArm && !q.keepFar && !q.back)) n.farArm = undefined;
  if (o.id === 'lam') n.front = undefined;
  if (o.id === 'an') n.c = { ...o.c, ...AN };
  try { cast(n); } catch (e) { console.error(o.id, e); process.exitCode = 1; }
}
