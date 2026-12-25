// @ts-nocheck: script sinh hình, chạy bằng tsx, không thuộc game
/** 90 biểu tượng chiêu 16×16. O = lớp có viền mực đè lên lớp dưới; I = chi tiết trong lòng, chỉ viền ra chỗ trống. */
export const N = 16;
/** m = màu đơn vị, l = sắc sáng, a = sắc phụ, p = giấy (chỉ An). Mực `k` lấy từ palette. */
export const PEOPLE = {
  an: { m: '#c9304d', l: '#f59a86', a: '#8e9bb3', p: '#f3ead7' },
  quang: { m: '#36aee8', l: '#ffe14a', a: '#8e9bb3' },
  linh: { m: '#f5df45', l: '#f4f6f2', a: '#8a8ed0' },
  son: { m: '#22a062', l: '#dfe7f1', a: '#d9b783' },
  minh: { m: '#3a7fd6', l: '#f2f9ff', a: '#f0c24a' },
  vy: { m: '#2fb98a', l: '#f3b6c4', a: '#c08d58' },
  duong: { m: '#3f76a8', l: '#ecd29a', a: '#f7f1e2' },
  lam: { m: '#6a6cd4', l: '#f4eedc', a: '#3fae62' },
  phong: { m: '#ee8420', l: '#ffffff', a: '#8fd0f4' },
  dat: { m: '#1a8cc6', l: '#f3ead7', a: '#a9b3c0' },
  quyen: { m: '#b8559a', l: '#f0d3e6', a: '#cda46c' },
  lang: { m: '#b8559a', l: '#f0d3e6', a: '#aaa3b8' },
  huan: { m: '#b8559a', l: '#f0d3e6', a: '#e9c46a' },
  kien: { m: '#3f78ea', l: '#dce8ff', a: '#f08f5a' },
  ngu: { m: '#5570b4', l: '#ffffff', a: '#c8705e' },
  thu: { m: '#cc5f5c', l: '#f3e3c2', a: '#f2b63c' },
  giang: { m: '#b83c44', l: '#8e9bb3', a: '#d9a441' },
};
const each = (f) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
const at = (g, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c === '.' ? null : c; };
/** Ô chữ nhật. Màu '.' = khoét. */
export const R = (c, x, y, w, h) => (g) => each((i, j) => { if (i >= x && i < x + w && j >= y && j < y + h) at(g, i, j, c); });
/** Nét gấp khúc, đầu bút w×w tính từ góc trên trái. */
export const L = (c, w, p) => (g) => { for (let i = 0; i + 3 < p.length; i += 2) { const [a, b, x, y] = p.slice(i, i + 4); const n = Math.max(Math.abs(x - a), Math.abs(y - b), 1); for (let k = 0; k <= n; k++) for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) at(g, Math.round(a + ((x - a) * k) / n) + u, Math.round(b + ((y - b) * k) / n) + v, c); } };
/** Đa giác và bầu dục tính theo mép điểm ảnh, tô khi tâm nằm trong. */
export const P = (c, p) => (g) => each((i, j) => { let h = false; const [x, y] = [i + 0.5, j + 0.5]; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) if (p[a + 1] > y !== p[b + 1] > y && x < ((p[b] - p[a]) * (y - p[a + 1])) / (p[b + 1] - p[a + 1]) + p[a]) h = !h; if (h) at(g, i, j, c); });
export const E = (c, x, y, rx, ry = rx) => (g) => each((i, j) => { if (((i + 0.5 - x) / rx) ** 2 + ((j + 0.5 - y) / ry) ** 2 <= 1) at(g, i, j, c); });
export const S = (x, y, ...rows) => (g) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') at(g, x + i, y + j, c); }));
const paint = (over) => (...ps) => (g) => {
  const t = Array(N * N).fill(null); for (const p of ps) p(t);
  each((x, y) => { if (t[y * N + x]) return; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const [u, v] = [x + i, y + j]; if (u >= 0 && v >= 0 && u < N && v < N && t[v * N + u] && t[v * N + u] !== 'k' && (over || !g[y * N + x])) { g[y * N + x] = 'k'; return; } } });
  t.forEach((c, i) => { if (c) g[i] = c; });
};
export const O = paint(true), I = paint(false);
export const art = (note, ...layers) => { const g = Array(N * N).fill(null); for (const f of layers) f(g); return [note, g]; };
/** Dấu "vào từ mép" của mọi hình Hỗ trợ: mũi nhọn dính mép trái. */
export const IN = (c, y = 5) => O(S(0, y, c + '..', c + c + '.', '.' + c + c, c + c + '.', c + '..'));
/** Con tem: mép răng cưa sáng, ruột màu đơn vị. */
const TEM = (x, y, w, h) => (g) => { R('l', x, y, w, h)(g); for (let i = 1; i < w; i += 2) { at(g, x + i, y, '.'); at(g, x + i, y + h - 1, '.'); } for (let j = 1; j < h; j += 2) { at(g, x, y + j, '.'); at(g, x + w - 1, y + j, '.'); } R('m', x + 2, y + 2, w - 4, h - 4)(g); };
/** Bóng người nhỏ: đầu, thân, hai chân. */
const FIG = (c, x, y, legs) => S(x, y, `.${c}${c}.`, `.${c}${c}.`, 'kkkk', c.repeat(4), c.repeat(4), c.repeat(4), ...Array(legs).fill(`${c}kk${c}`));
/** Tờ giấy dài tỏa từ (8, 15) theo góc độ, 0 = thẳng lên. */
const FAN = (c, deg) => { const [u, v] = [Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)]; const q = (r, w) => [8 + u * r - v * w, 14 + v * r + u * w]; return P(c, [...q(3, -2.1), ...q(13.5, -2.1), ...q(13.5, 2.1), ...q(3, 2.1)]); };

export const ICONS = {
  an: {
    attack: art('Thước ngoặc vuông vung chéo, một vệt dưới lưỡi.', O(L('l', 1, [9, 14, 12, 13, 14, 9])), O(L('m', 2, [11, 0, 2, 9]), L('m', 2, [11, 0, 13, 2]), L('m', 2, [2, 9, 4, 11])), I(L('a', 1, [10, 2, 4, 8]))),
    skill1: art('Hai thước chồng lệch: cây sau mảnh, cây trước đặc.', O(L('a', 2, [0, 1, 7, 1, 7, 9, 0, 9])), O(R('m', 5, 5, 9, 2), R('m', 12, 5, 3, 10), R('m', 5, 13, 9, 2))),
    skill2: art('Bút chì cắm đất, dải giấy can vòng về chân bút.', O(L('a', 2, [8, 5, 11, 5, 13, 7, 13, 10, 11, 12, 8, 12])), O(L('l', 1, [4, 7, 1, 10, 4, 13]), L('l', 1, [3, 7, 0, 10, 3, 13])), O(R('m', 6, 0, 3, 11), S(6, 11, 'lll', '.l.', '.l.')), I(R('l', 7, 1, 1, 9))),
    recall: art('Dải giấy quay đầu, mũi nhọn chỉ vào chân bút chì.', O(L('a', 2, [8, 2, 2, 2, 1, 3, 1, 9, 2, 10, 6, 10])), O(P('l', [6, 7, 11, 11, 6, 15])), O(R('m', 11, 0, 3, 11), S(11, 11, 'lll', '.l.', '.l.')), I(R('l', 12, 1, 1, 9))),
    ultimate: art('Ba nhát thước song song trên một trang giấy.', O(R('p', 2, 1, 12, 14)), I(R('m', 0, 3, 8, 1), R('m', 6, 3, 10, 2)), I(R('m', 0, 7, 8, 1), R('m', 6, 7, 10, 2)), I(R('m', 0, 11, 8, 1), R('m', 6, 11, 10, 2))),
    assist: art('Thước ngoặc vuông dựng đứng như thanh chắn.', IN('l', 5), O(R('m', 6, 1, 8, 3), R('m', 10, 1, 4, 14), R('m', 6, 12, 8, 3)), I(R('a', 10, 4, 1, 8))),
  },
  quang: {
    attack: art('Quả nặng bật ra ở đầu lò xo ngắn.', O(R('l', 1, 3, 2, 10)), O(S(3, 6, 'a.a.a', 'aaaaa', '.a.a.', 'aaaaa')), O(E('m', 11, 7.5, 4.1)), I(S(9, 5, 'll', 'l.'), S(9, 10, 'aaaa'))),
    skill1: art('Lò xo căng dài, quả nặng ở xa, hai mũi kéo về tay.', O(L('a', 1, [0, 8, 2, 6, 4, 9, 6, 6, 8, 9, 10, 7]), L('a', 1, [0, 9, 2, 7, 4, 10, 6, 7, 8, 10, 10, 8])), O(E('m', 12.5, 8, 2.9)), I(R('l', 11, 6, 2, 1)), O(L('l', 1, [6, 0, 3, 2, 6, 4]), L('l', 1, [7, 0, 4, 2, 7, 4])), O(L('l', 1, [6, 12, 3, 14, 6, 15]), L('l', 1, [7, 12, 4, 14, 7, 15]))),
    skill2: art('Người cúi vai lao tới, vạch gió phía sau.', O(R('a', 0, 4, 7, 1), R('a', 1, 7, 5, 1)), O(P('m', [1, 14.5, 4, 10, 8, 7, 15, 7, 15, 11, 10, 12, 6, 15])), O(R('l', 10, 2, 4, 5))),
    ultimate: art('Quả nặng to ở giữa, bốn mảnh vụn bị hút từ bốn góc.', O(R('l', 1, 1, 2, 3), R('l', 12, 0, 3, 3), R('l', 1, 12, 3, 3), R('l', 13, 12, 2, 3)), O(E('m', 8, 8, 4.3)), I(S(6, 5, 'll', 'l'), S(6, 11, 'aaaa'))),
    assist: art('Móc lò xo từ mép vào, kéo một khối nhỏ.', IN('l', 6), O(S(3, 7, 'a.a', 'aaa', 'a.a')), O(L('m', 3, [6, 7, 12, 7, 12, 1, 8, 1])), O(R('l', 7, 12, 5, 3))),
  },
  linh: {
    attack: art('Ống nghiệm nghiêng đang bay, một giọt văng lại.', O(L('l', 4, [3, 9, 9, 3])), I(L('m', 2, [4, 10, 8, 6])), O(L('l', 2, [8, 1, 13, 6])), O(S(12, 11, '.m', 'mm', 'mm'), S(1, 4, '.a', 'aa'))),
    skill1: art('Bình tam giác úp ngược, vũng loang dưới đất.', O(L('l', 3, [7, 6, 9, 8]), P('l', [0, 6, 6, 0, 11, 7, 8, 11])), I(P('m', [5, 9, 9, 4, 11, 7, 8, 11]), R('m', 9, 8, 2, 2)), O(R('m', 12, 10, 2, 2)), O(R('m', 4, 13, 12, 2)), I(R('l', 6, 13, 4, 1))),
    skill2: art('Vũng bẹt bật thành cột bắn tung.', O(L('m', 2, [5, 12, 4, 9, 2, 8, 0, 10]), L('m', 2, [9, 12, 10, 9, 12, 8, 14, 10])), O(R('m', 6, 2, 4, 11), L('m', 2, [6, 1, 4, 1, 3, 4]), L('m', 2, [8, 1, 10, 1, 11, 4])), I(R('l', 7, 3, 2, 9)), O(R('m', 1, 13, 14, 2)), O(R('a', 0, 4, 2, 2), R('a', 14, 4, 2, 2))),
    ultimate: art('Ba cột bắn đội mũ khói, cao dần sang phải.', O(S(0, 10, '.mm.', 'mmmm', '.mm.', '.mm.', '.mm.')), O(P('m', [5, 15, 5, 9, 4, 11.5, 4, 8, 5, 6, 8, 6, 9, 8, 9, 11.5, 8, 9, 8, 15])), O(P('m', [10.5, 15, 11, 4, 9, 8, 9, 3, 11, 0, 14, 0, 16, 3, 16, 8, 14, 4, 14.5, 15])), I(R('l', 12, 2, 1, 12), R('l', 6, 8, 1, 6), R('l', 1, 11, 1, 3)), O(R('a', 1, 5, 2, 2), R('a', 5, 1, 2, 2))),
    assist: art('Ống nhỏ giọt thả một giọt xuống vũng.', IN('a', 4), O(R('l', 9, 4, 2, 5)), O(E('a', 10, 2.5, 3)), I(R('l', 8, 5, 4, 1), R('m', 9, 7, 2, 2)), O(S(9, 10, 'mm', 'mm')), O(R('m', 5, 13, 10, 2))),
  },
  son: {
    attack: art('Búa địa chất đầu vuông, mỏ nhọn, cán ngắn.', O(L('a', 1, [1, 8, 1, 4, 4, 1])), O(L('m', 3, [2, 12, 8, 6])), O(P('l', [6, 3, 9, 0, 13, 4, 15, 12, 11, 8]))),
    skill1: art('Trụ tinh thể sáu cạnh, hai trụ con hai bên chân.', O(R('a', 0, 14, 16, 1)), O(P('m', [1, 9, 3, 7, 5, 9, 5, 14, 1, 14]), P('m', [11, 11, 13, 9, 15, 11, 15, 14, 11, 14])), O(P('m', [4, 4, 8, 0, 12, 4, 12, 14, 4, 14])), I(P('l', [5, 5, 8, 2, 8, 13, 5, 13]))),
    skill2: art('Mặt đất nứt, mô đá nhọn chạy sang phải.', O(P('m', [0, 11, 3, 8, 4, 11])), O(P('m', [4, 11, 9, 5, 9, 11])), O(P('m', [8, 11, 15, 1, 15, 11])), I(P('l', [11, 9, 14, 4, 14, 9])), O(R('a', 0, 11, 16, 4)), I(L('k', 1, [2, 12, 4, 13, 6, 12, 8, 14, 11, 12, 13, 13]))),
    ultimate: art('Bốn tinh thể cao dần, ngả dần về trước.', O(P('m', [10, 15, 11, 3, 15, 0, 16, 4, 15, 15])), O(P('m', [6, 15, 7, 6, 10, 3, 12, 7, 11, 15])), O(P('m', [3, 15, 3, 9, 6, 6, 8, 10, 7, 15])), O(P('m', [0, 15, 0, 12, 2, 9, 4, 12, 4, 15])), I(R('l', 12, 5, 1, 8), R('l', 8, 7, 1, 6), R('l', 4, 10, 1, 4), R('l', 1, 12, 1, 2)), O(S(1, 2, 'a..', '.a.', '..a'), S(6, 0, 'a', 'a'))),
    assist: art('Khiên lục giác bằng tinh thể, nhìn nghiêng.', IN('a'), O(P('m', [5, 4, 10, 0, 15, 3, 15, 12, 10, 16, 5, 12])), I(P('l', [6, 5, 10, 2, 10, 14, 6, 11]), R('k', 10, 2, 1, 12))),
  },
  minh: {
    attack: art('Một lưỡi kiếm mảnh, một vệt thẳng song song.', O(L('m', 1, [8, 14, 14, 8])), O(L('l', 2, [5, 9, 13, 1])), O(L('m', 2, [1, 13, 4, 10])), O(L('a', 2, [2, 7, 7, 12]))),
    skill1: art('Hai lưỡi dựng song song, viên đạn bật ngược.', O(P('l', [8, 2, 9.5, 0, 11, 2, 11, 10, 8, 10]), R('m', 9, 11, 1, 4), R('a', 7, 10, 5, 1)), O(P('l', [13, 2, 14.5, 0, 16, 2, 16, 10, 13, 10]), R('m', 14, 11, 1, 4), R('a', 13, 10, 3, 1)), O(L('m', 1, [0, 13, 5, 8, 3, 5])), O(R('a', 1, 2, 3, 3))),
    skill2: art('Một vệt chéo cắt đôi khối vuông.', O(P('m', [1, 1, 11, 1, 1, 11])), O(P('m', [15, 5, 15, 15, 5, 15])), O(L('l', 2, [0, 14, 14, 0]))),
    ultimate: art('Hai mũi tên nối đuôi, gộp thành mũi thứ ba.', O(L('m', 2, [0, 0, 7, 6]), L('m', 2, [1, 0, 8, 6])), O(L('l', 2, [0, 14, 7, 8]), L('l', 2, [1, 14, 8, 8])), O(P('a', [6, 6, 9, 6, 9, 2, 16, 8, 9, 14, 9, 10, 6, 10])), O(L('a', 1, [6, 0, 9, 0]), L('a', 1, [6, 15, 9, 15]))),
    assist: art('Mũi tên dài có vạch chia thước.', IN('a'), O(R('l', 4, 6, 8, 4)), I(R('m', 5, 6, 1, 3), R('m', 7, 6, 1, 2), R('m', 9, 6, 1, 3)), O(P('m', [11, 2, 16, 8, 11, 14]))),
  },
  vy: {
    attack: art('Rễ cây uốn khúc vụt lên từ tay áo, đầu nhọn, ba rễ con.', O(L('a', 1, [6, 7, 4, 5, 4, 3]), L('a', 1, [9, 7, 12, 9, 14, 9]), L('a', 1, [10, 5, 9, 2])), O(L('a', 2, [3, 11, 5, 8, 9, 7, 11, 4]), L('a', 1, [12, 4, 14, 1, 15, 0])), O(P('m', [0, 9, 3, 8, 8, 13, 7, 16, 0, 16])), I(L('l', 1, [3, 9, 7, 13]))),
    skill1: art('Cụm ba nấm bào tử thấp, một mầm nhú.', O(R('l', 7, 5, 2, 9)), O(S(3, 0, '..mmmmmm..', '.mmllmmmm.', 'mmmllmmllm', 'mmmmmmmllm', 'm........m')), O(R('l', 2, 11, 2, 3), R('l', 12, 11, 2, 3)), O(S(0, 8, '.mmmm.', 'mmlmmm', 'mmmmmm'), S(10, 8, '.mmmm.', 'mmmlmm', 'mmmmmm')), O(R('a', 0, 14, 16, 1))),
    skill2: art('Nửa trái là rễ, nửa phải là cánh lá.', O(L('a', 2, [6, 2, 6, 13]), L('a', 1, [5, 6, 2, 8, 2, 13]), L('a', 1, [5, 3, 1, 4, 0, 6])), O(P('m', [8, 9, 9, 3, 15, 0, 16, 5, 13, 11, 8, 14])), I(L('l', 1, [9, 11, 14, 2]), L('l', 1, [11, 8, 13, 8]))),
    ultimate: art('Ba bông hoa nở to trên một thân.', O(R('m', 7, 9, 2, 6), L('m', 1, [3, 8, 7, 12]), L('m', 1, [12, 8, 8, 12])), O(S(0, 4, '.ll.l.', 'llllll', 'llaall', '.laall', 'llllll', '.l.ll.')), O(S(10, 4, '.l.ll.', 'llllll', 'llaall', 'llaal.', 'llllll', '.ll.l.')), O(S(5, 0, '.ll.l.', 'llllll', 'llaall', '.laall', 'llllll', '.l.ll.')), O(S(3, 13, 'mm', '.mm')), O(S(10, 13, '.mm', 'mm'))),
    assist: art('Chậu đất có mầm hai lá.', IN('l'), O(R('m', 9, 5, 2, 4)), O(S(4, 1, 'mmm..', 'mmmm.', '.mmmm', '..mmm')), O(S(11, 0, '..mmm', '.mmmm', 'mmmm.', 'mmm..')), O(R('a', 4, 8, 12, 2), P('a', [5, 10, 15, 10, 14, 15, 6, 15])), I(R('l', 6, 11, 2, 1))),
  },
  duong: {
    attack: art('Thước vạch sơn hai màu vụt ngang, cờ ở đuôi.', O(P('l', [1, 0, 8, 3, 1, 5.5])), O(R('a', 0, 6, 15, 3)), I(R('m', 0, 6, 3, 3), R('m', 6, 6, 3, 3), R('m', 12, 6, 3, 3)), O(L('l', 1, [4, 12, 9, 13, 13, 11]))),
    skill1: art('Cọc tiêu có cờ nhỏ cắm xuống đất.', O(R('a', 5, 1, 2, 13)), O(P('m', [7, 1, 15, 4, 7, 8])), I(R('m', 5, 9, 2, 2)), O(R('l', 3, 13, 6, 1), R('l', 1, 14, 10, 1))),
    skill2: art('Tấm ván nối hai cọc, mũi nhọn đẩy lên.', O(R('a', 2, 2, 2, 13), R('a', 12, 2, 2, 13)), I(R('m', 2, 11, 2, 2), R('m', 12, 11, 2, 2)), O(R('l', 0, 4, 16, 3)), O(S(5, 9, '..mm..', '.mmmm.', 'mmmmmm', '..mm..', '..mm..'))),
    ultimate: art('Một cọc ở giữa, hai mũi tên từ hai bên dồn vào.', O(R('a', 7, 0, 2, 13)), O(P('l', [9, 0, 14, 2, 9, 4])), O(P('m', [0, 7, 3, 7, 3, 4, 7, 8.5, 3, 13, 3, 10, 0, 10])), O(P('m', [16, 7, 13, 7, 13, 4, 9, 8.5, 13, 13, 13, 10, 16, 10])), O(R('l', 2, 14, 12, 2))),
    assist: art('Khung cửa, mũi tên từ mép đi xuyên qua.', IN('l', 7), O(R('m', 4, 0, 12, 15), R('.', 7, 3, 6, 12)), O(R('l', 5, 8, 4, 3), P('l', [9, 5, 15, 9.5, 9, 14]))),
  },
  lam: {
    attack: art('Dây leo quất thẳng, đầu nụ, hai lá so le.', O(S(2, 7, 'aa.', '.aa'), S(8, 11, 'aa.', 'aaa')), O(L('m', 2, [0, 14, 2, 13, 5, 10, 8, 9, 11, 5])), O(E('a', 13, 3, 2.6)), I(R('l', 12, 2, 1, 1))),
    skill1: art('Dây leo thắt thòng lọng quanh cổ chân.', O(R('l', 8, 0, 4, 11), P('l', [8, 10, 13, 10, 15, 12, 15, 15, 8, 15])), O(L('m', 2, [0, 13, 3, 13, 6, 8, 6, 6, 13, 6, 13, 8, 7, 8])), O(R('a', 1, 10, 2, 2))),
    skill2: art('Chổi dây leo quét, gom ba mẩu giấy vụn.', O(L('m', 2, [13, 0, 9, 5])), O(P('a', [8, 4, 12, 7, 11, 15, 1, 11])), I(L('m', 1, [7, 6, 10, 8]), L('k', 1, [6, 9, 4, 11]), L('k', 1, [8, 10, 7, 12])), O(S(13, 12, 'll', 'lll'), S(13, 8, 'll', '.l'), S(1, 6, 'll', 'll'))),
    ultimate: art('Hai lớp dây leo lượn sát mặt sàn trống.', O(L('m', 2, [0, 4, 3, 1, 6, 4, 8, 4, 11, 1, 14, 4])), O(L('a', 2, [0, 10, 3, 7, 6, 10, 8, 10, 11, 7, 14, 10])), O(S(6, 0, 'aa', 'aa'), S(14, 0, 'aa', 'aa')), O(R('l', 0, 13, 16, 2))),
    assist: art('Bao rác buộc miệng, dây leo quấn quanh.', IN('l', 4), O(S(7, 1, 'm.mm.m', 'mmmmmm', '.mmmm.')), O(P('m', [6, 5, 13, 5, 16, 9, 15, 15, 5, 15, 4, 10])), O(R('l', 7, 4, 5, 1)), I(L('a', 2, [5, 12, 9, 10, 13, 7]), R('a', 11, 11, 2, 2))),
  },
  phong: {
    attack: art('Ô gấp đâm ngang như kiếm, mũi nhọn.', O(L('l', 1, [5, 8, 1, 8, 1, 12, 4, 12, 4, 11])), O(P('m', [5, 4, 16, 8, 16, 9, 5, 13])), I(L('l', 1, [6, 8, 12, 8])), O(R('a', 8, 2, 6, 1), R('a', 9, 14, 5, 1))),
    skill1: art('Ô bung bị ba sợi gió đẩy thẳng lên.', O(L('l', 1, [8, 5, 8, 12, 7, 13, 6, 13, 5, 12])), O(E('m', 8, 7, 7.5, 6.6), R('.', 0, 7, 16, 9), R('.', 3, 6, 2, 1), R('.', 7, 6, 2, 1), R('.', 11, 6, 2, 1)), I(L('l', 1, [5, 2, 4, 5]), L('l', 1, [10, 2, 11, 5])), O(L('a', 1, [2, 9, 1, 11, 2, 14])), O(L('a', 1, [13, 9, 14, 11, 13, 14])), O(L('a', 1, [11, 10, 11, 13]))),
    skill2: art('Ô gấp bổ chéo xuống, vạch gió phía trên.', O(L('l', 2, [1, 4, 1, 1, 3, 1, 5, 4])), O(P('m', [3, 9, 9, 3, 15.5, 15.5])), I(L('l', 1, [7, 7, 11, 11])), O(L('a', 1, [9, 0, 14, 5]), L('a', 1, [0, 9, 5, 14]))),
    ultimate: art('Cột gió xoáy thu dần xuống, một chiếc lá bị cuốn.', O(L('m', 3, [0, 1, 13, 0])), O(L('a', 2, [2, 5, 12, 4])), O(L('m', 2, [4, 8, 11, 7])), O(L('a', 2, [6, 11, 10, 10])), O(L('m', 2, [7, 14, 8, 13])), O(S(12, 9, '..ll', '.lll', 'lll.', 'll..'))),
    assist: art('Ô bung ngửa đỡ một khối nhỏ bay lên.', IN('a', 3), O(R('l', 9, 12, 2, 4)), O(E('m', 10, 8, 6, 6), R('.', 4, 0, 12, 9)), I(L('l', 1, [7, 9, 8, 12]), L('l', 1, [12, 9, 11, 12])), O(R('l', 8, 2, 4, 4)), O(R('a', 5, 3, 1, 4), R('a', 14, 3, 1, 4))),
  },
  dat: {
    attack: art('Tập đề cuộn tròn gõ xuống, một vệt ngắn.', O(L('m', 1, [9, 14, 12, 13, 14, 10])), O(P('l', [0, 9, 8, 1, 13, 6, 5, 14])), I(P('m', [3, 6, 5, 4, 10, 9, 8, 11])), O(E('a', 10.5, 3.5, 3)), I(S(10, 3, 'k'))),
    toan: art('Tờ nháp có một nét gạch dài chéo qua.', O(P('l', [3, 0, 10, 0, 13, 3, 13, 16, 3, 16])), I(R('a', 10, 0, 1, 3), R('a', 10, 3, 3, 1), R('a', 5, 3, 3, 1), R('a', 8, 12, 4, 1)), O(L('m', 2, [0, 12, 14, 4]))),
    ly: art('Lò xo xoắn ngang giữa hai mép giấy.', O(R('l', 0, 3, 2, 10)), O(...[2, 5, 8, 11].map((x) => L('m', 2, [x, 11, x + 1, 3]))), O(R('l', 14, 3, 2, 10))),
    hoa: art('Giọt nước to sắp chạm vạch đất.', O(P('m', [8, 0, 12, 7, 4, 7]), E('m', 8, 7.5, 4.1)), I(R('l', 6, 6, 1, 3), R('l', 7, 9, 1, 1)), O(R('l', 2, 14, 12, 1), R('a', 0, 13, 2, 1), R('a', 14, 13, 2, 1))),
    sinh: art('Mầm hai lá mọc từ tờ giấy gập.', O(R('m', 7, 5, 2, 7)), O(S(1, 2, 'mmmm..', 'mmmmm.', '.mmmmm', '..mmm.')), O(S(9, 0, '..mmmm', '.mmmmm', 'mmmmm.', '.mmm..')), O(P('l', [0, 9, 8, 12, 16, 9, 16, 13, 8, 16, 0, 13])), I(R('a', 7, 12, 2, 4))),
    skill2: art('Một trang đang lật, góc cong.', O(R('a', 1, 4, 13, 11)), I(R('m', 1, 13, 13, 2)), O(P('l', [6, 13, 6, 3, 9, 0, 15, 0, 13, 4, 13, 7, 15, 10, 10, 10])), I(L('m', 1, [8, 4, 11, 3]), L('m', 1, [8, 7, 11, 6]))),
    ultimate: art('Cả tập nháp nổ tung thành quạt.', O(FAN('a', -76)), O(FAN('a', 76)), O(FAN('m', -38)), O(FAN('m', 38)), O(FAN('l', 0)), I(R('a', 7, 2, 2, 1), R('a', 7, 4, 2, 1), L('l', 1, [3, 5, 4, 7]), L('l', 1, [12, 5, 11, 7])), O(R('m', 3, 12, 10, 3))),
    assist: art('Máy bay giấy.', IN('m', 8), O(P('l', [3, 5, 16, 1, 12, 14, 9, 10])), I(P('m', [8, 9, 16, 1, 10, 14, 8, 14]), L('k', 1, [8, 8, 14, 2]))),
  },
  quyen: {
    attack: art('Hộp gỗ nhỏ, một đoạn băng phóng ra.', O(L('m', 3, [6, 8, 9, 6, 11, 6, 13, 8, 15, 8])), I(L('l', 1, [9, 7, 11, 7])), O(R('a', 0, 4, 8, 10)), I(R('k', 0, 7, 8, 1), R('l', 3, 8, 2, 2))),
    skill1: art('Bóng người nối với hộp bằng dải băng.', O(S(9, 1, '.lll.', '.lll.', '.lll.', 'kkkkk', 'lllll', 'lllll', 'lllll', 'lllll', 'lllll', 'll.ll', 'll.ll', 'll.ll', 'll.ll', 'll.ll')), O(L('m', 2, [2, 7, 2, 4, 5, 4, 8, 7, 11, 7])), O(R('a', 0, 9, 7, 6)), I(R('k', 0, 11, 7, 1), R('l', 3, 12, 1, 2))),
    skill2: art('Hộp gỗ mở nắp nuốt một mũi tên.', O(L('a', 2, [3, 8, 0, 3])), O(R('m', 8, 0, 3, 5), P('m', [5, 4, 14, 4, 9.5, 9])), O(R('a', 2, 9, 13, 6)), I(R('k', 5, 9, 9, 1), R('l', 8, 11, 2, 2))),
    ultimate: art('Hộp ở giữa, băng tuôn cong ra hai bên.', O(L('m', 2, [6, 6, 4, 2, 0, 1]), L('m', 2, [8, 6, 10, 2, 14, 1])), O(L('m', 2, [6, 9, 4, 12, 0, 13]), L('m', 2, [8, 9, 10, 12, 14, 13])), O(R('l', 0, 7, 16, 2)), O(R('a', 4, 5, 8, 7)), I(R('k', 4, 7, 8, 1), R('l', 7, 8, 2, 2))),
    assist: art('Một người bị dải băng quấn hai vòng, đầu băng kéo về mép.', O(P('l', [4, 15, 5, 9, 8, 7, 12, 7, 15, 9, 16, 15])), O(E('l', 10, 3.4, 3.1)), O(L('m', 2, [0, 11, 4, 11, 14, 8])), O(L('m', 2, [5, 14, 14, 12])), IN('m', 4)),
  },
  lang: {
    attack: art('Giẻ vải phẩy ngang, đầu tua.', O(P('m', [0, 2, 5, 5, 10, 2, 13, 4, 13, 11, 9, 9, 5, 12, 0, 9])), I(L('l', 1, [2, 5, 5, 7, 9, 5]), S(13, 4, 'll', '..', 'll', '..', 'll', '..', 'll')), O(L('a', 1, [3, 14, 10, 13]))),
    skill1: art('Giẻ gập đẩy trên sàn, vệt bóng phía sau.', O(L('a', 3, [4, 1, 9, 6])), O(R('m', 7, 8, 8, 4)), I(R('l', 7, 8, 8, 1), R('k', 8, 10, 7, 1)), O(R('l', 0, 13, 12, 2)), O(S(1, 8, '.l.', 'll.', '.l.'))),
    skill2: art('Dáng người bị lau ngang vai, đầu đã phai màu.', O(R('a', 6, 0, 4, 4)), O(R('m', 4, 7, 8, 4), R('m', 4, 10, 3, 5), R('m', 9, 10, 3, 5)), O(L('l', 2, [0, 7, 14, 4]))),
    ultimate: art('Tấm vải lớn cuốn sạch mặt sàn.', O(P('m', [0, 0, 7, 0, 8, 6, 11, 9, 16, 10, 16, 14, 0, 14])), I(L('l', 1, [2, 0, 3, 7, 7, 12, 11, 12]), L('l', 1, [5, 1, 6, 6, 9, 10, 14, 11])), O(R('l', 0, 14, 16, 1)), O(R('a', 10, 2, 2, 2), R('a', 13, 5, 2, 2), R('a', 14, 1, 1, 1))),
    assist: art('Giẻ lau vòng dưới một chiếc giày.', IN('l', 3), O(R('a', 6, 0, 5, 9), P('a', [6, 6, 12, 6, 15, 8, 15, 11, 6, 11])), I(R('k', 6, 3, 5, 1)), O(L('m', 3, [3, 9, 5, 12, 13, 12]), R('m', 13, 11, 3, 3)), I(L('l', 1, [6, 13, 11, 13]))),
  },
  huan: {
    attack: art('Con dấu gỗ gạch một vạch ngang.', O(R('l', 0, 12, 12, 2)), O(E('m', 10.5, 2.5, 2.6), R('m', 9, 4, 3, 4), R('m', 6, 7, 9, 3)), I(R('a', 6, 9, 9, 1), R('l', 9, 1, 1, 2))),
    skill1: art('Con tem răng cưa dán trên một cột.', O(R('a', 5, 0, 6, 15), R('a', 3, 14, 10, 1)), O(TEM(2, 3, 11, 9)), I(R('l', 6, 6, 3, 3))),
    skill2: art('Bàn tay ấn con dấu, các mẩu nhỏ dồn vào dưới.', O(R('m', 6, 5, 4, 4), R('m', 3, 8, 10, 3)), O(S(4, 0, '..llll..', '..llll..', 'llllllll', 'lklklklk', 'l.l.l.l.')), O(R('a', 0, 10, 2, 2), R('a', 3, 13, 2, 2), R('a', 7, 12, 2, 2), R('a', 11, 13, 2, 2), R('a', 14, 10, 2, 2))),
    ultimate: art('Ba con tem răng cưa bước lên cao dần.', O(TEM(0, 9, 7, 7)), O(TEM(5, 5, 7, 7)), O(TEM(9, 0, 7, 7)), O(L('a', 1, [1, 6, 1, 3]), L('a', 1, [3, 4, 6, 1]), L('a', 1, [13, 14, 14, 10]))),
    assist: art('Con tem nằm bẹt dưới một đôi giày.', IN('a', 3), O(S(4, 1, 'aaa..', 'aaa..', 'aaa..', 'aaa..', 'aaaa.', 'aaaaa')), O(S(10, 1, 'aaa..', 'aaa..', 'aaa..', 'aaa..', 'aaaa.', 'aaaaa')), O(TEM(3, 9, 13, 6))),
  },
  kien: {
    attack: art('Loa nón cầm tay, ba vạch đứng ngắn dần.', O(R('l', 3, 10, 2, 4)), O(R('l', 0, 6, 3, 4), P('m', [3, 6, 8, 1, 8, 15, 3, 10])), I(R('l', 7, 3, 1, 10)), O(R('a', 10, 3, 1, 10)), O(R('a', 12, 5, 1, 6)), O(R('a', 14, 7, 1, 2))),
    skill1: art('Loa nón đứng trên chân ba.', O(L('l', 1, [7, 8, 3, 15]), L('l', 1, [8, 8, 12, 15]), R('l', 7, 8, 2, 7)), O(R('m', 1, 3, 3, 4), P('m', [4, 3, 11, 0, 11, 10, 4, 7])), O(R('a', 11, 0, 3, 10)), I(R('k', 12, 3, 1, 4))),
    skill2: art('Hai loa nhỏ nối nhau bằng dây có gợn vuông.', O(L('a', 1, [2, 7, 2, 2, 5, 2, 5, 5, 8, 5, 8, 2, 11, 2, 11, 5, 13, 5, 13, 7])), O(R('m', 0, 8, 6, 7)), O(R('m', 10, 8, 6, 7)), I(E('l', 3, 11.5, 2), E('l', 13, 11.5, 2), R('k', 2, 11, 2, 1), R('k', 12, 11, 2, 1))),
    ultimate: art('Ba loa xếp tam giác, dây nối thành khung.', O(L('a', 2, [7, 4, 1, 11]), L('a', 2, [7, 4, 13, 11]), R('a', 2, 12, 12, 2)), O(R('m', 5, 0, 6, 6)), O(R('m', 0, 9, 6, 7)), O(R('m', 10, 9, 6, 7)), I(R('l', 6, 1, 4, 4), R('l', 1, 11, 4, 4), R('l', 11, 11, 4, 4), R('k', 7, 2, 2, 2), R('k', 2, 12, 2, 2), R('k', 12, 12, 2, 2))),
    assist: art('Dây căng từ mép vào, đầu có phích cắm.', IN('l', 1), O(L('a', 2, [0, 11, 3, 11, 5, 8, 7, 8])), O(P('m', [7, 5, 9, 3, 12, 3, 12, 14, 9, 14, 7, 12])), O(R('l', 12, 5, 4, 2), R('l', 12, 10, 4, 2))),
  },
  ngu: {
    attack: art('Hai tấm thẻ xòe, xâu trên một dây hở.', O(P('l', [1, 4, 6, 1, 10, 9, 5, 12])), O(P('m', [8, 1, 14, 3, 11, 12, 6, 10])), I(R('l', 9, 4, 3, 1), R('l', 9, 6, 2, 1)), O(L('a', 1, [3, 11, 4, 14, 9, 14, 12, 12]))),
    skill1: art('Một tấm thẻ có kẹp đang bay, vạch gió phía sau.', O(R('m', 0, 4, 4, 1), R('m', 0, 8, 3, 1), R('m', 0, 12, 4, 1)), O(P('l', [6, 3, 16, 2, 16, 13, 6, 14])), I(R('m', 9, 6, 5, 1), R('m', 9, 9, 4, 1)), O(R('a', 5, 6, 3, 4))),
    swap: art('Hai tấm thẻ khác màu đổi chỗ qua hai mũi cong.', O(R('l', 0, 7, 6, 8)), O(R('m', 10, 1, 6, 8)), I(R('m', 2, 9, 2, 1), R('l', 12, 3, 2, 1)), O(L('a', 1, [2, 5, 2, 2, 5, 2]), P('a', [5, 0, 9, 2.5, 5, 5])), O(L('a', 1, [13, 11, 13, 13, 10, 13]), P('a', [11, 11, 7, 13.5, 11, 16]))),
    skill2: art('Tấm thẻ nằm bẹt, lò xo gập bên dưới.', O(L('a', 2, [3, 8, 12, 9, 3, 11, 12, 12])), O(P('l', [4, 2, 16, 2, 12, 7, 0, 7])), I(R('m', 6, 4, 5, 1)), O(R('m', 0, 14, 16, 2))),
    ultimate: art('Ba hàng thẻ dài dần như một câu.', O(R('l', 0, 1, 4, 3)), O(R('m', 0, 6, 4, 3)), O(R('l', 5, 6, 5, 3)), O(R('m', 0, 11, 4, 4)), O(R('l', 5, 11, 5, 4)), O(R('m', 11, 11, 5, 4)), O(S(7, 1, 'a..', 'aa.', 'a..'), S(12, 6, 'a..', 'aa.', 'a..'))),
    assist: art('Hai bóng người đổi chỗ, một tấm thẻ ở giữa.', IN('a', 0), O(FIG('m', 2, 6, 3)), O(FIG('l', 12, 6, 3)), O(R('l', 7, 1, 4, 6)), I(R('a', 8, 3, 2, 1))),
  },
  thu: {
    attack: art('Nẹp gỗ kẹp giấy vung chéo, hai dây buộc, một vệt ngắn.', O(L('l', 1, [10, 14, 13, 13, 14, 10])), O(L('l', 3, [3, 12, 12, 3])), O(L('m', 4, [0, 9, 9, 0])), I(L('a', 2, [2, 7, 5, 10]), L('a', 2, [7, 2, 10, 5]))),
    skill1: art('Tờ can căng đứng hứng một mũi nhọn, giấy võng vào.', O(L('l', 2, [8, 1, 9, 4, 12, 7, 12, 8, 9, 11, 8, 14])), O(R('m', 6, 0, 6, 2), R('m', 6, 14, 6, 2)), O(R('a', 0, 7, 6, 2), P('a', [5, 4, 11, 8, 5, 12]))),
    skill2: art('Tờ giấy rách được miếng vá che lại.', O(P('l', [2, 1, 6, 1, 7, 4, 8, 1, 14, 1, 14, 15, 2, 15])), I(L('k', 1, [6, 1, 7, 4, 6, 6])), O(R('m', 4, 6, 8, 6)), I(R('a', 5, 7, 1, 1), R('a', 7, 7, 1, 1), R('a', 9, 7, 1, 1), R('a', 5, 10, 1, 1), R('a', 7, 10, 1, 1), R('a', 9, 10, 1, 1))),
    ultimate: art('Cuốn sổ trải dài thành dải gập.', O(P('l', [0, 4, 4, 1, 4, 11, 0, 14])), O(P('m', [4, 1, 8, 4, 8, 14, 4, 11])), O(P('l', [8, 4, 12, 1, 12, 11, 8, 14])), O(P('m', [12, 1, 16, 4, 16, 14, 12, 11])), I(R('a', 1, 6, 2, 1), R('a', 9, 6, 2, 1))),
    assist: art('Một gói giấy vuông, dây buộc thắt nơ.', IN('a', 6), O(S(6, 0, 'mm...mm', 'mmm.mmm', '.mmmmm.')), O(R('l', 4, 4, 11, 11)), I(R('m', 4, 8, 11, 2), L('k', 1, [5, 4, 9, 6, 13, 4]), R('a', 11, 12, 2, 1))),
  },
  giang: {
    attack: art('Cờ lê mỏ lết vung chéo, một vệt ngắn.', O(L('a', 1, [0, 6, 2, 3, 5, 1])), O(L('m', 3, [1, 12, 6, 8])), O(E('l', 11, 6, 4.6), P('.', [10, 5, 12, 0, 16, 0, 16, 5, 12, 7])), I(R('a', 2, 13, 1, 1))),
    skill1: art('Mỏ cờ lê kẹp chặt một con ốc sáu cạnh.', O(R('l', 3, 0, 10, 3)), O(P('m', [1, 6, 4, 6, 4, 11, 12, 11, 12, 6, 15, 6, 15, 12, 12, 15, 4, 15, 1, 12])), O(P('a', [6, 3, 10, 3, 12, 6, 12, 8, 10, 11, 6, 11, 4, 8, 4, 6])), I(R('k', 7, 6, 2, 2))),
    skill2: art('Người nằm trượt dưới một thanh ngang.', O(R('l', 1, 1, 14, 2)), O(P('m', [1, 9, 5, 9, 8, 11, 12, 8, 15, 6, 15, 10, 11, 14, 5, 14.5, 1, 12])), O(R('a', 1, 5, 4, 4))),
    ultimate: art('Con ốc to bị cờ lê vặn, vệt cong hai góc.', O(L('m', 3, [0, 13, 5, 9])), O(E('l', 9, 7, 5.6), P('.', [9, 5, 11, 0, 16, 0, 16, 5, 11, 8])), O(P('a', [8, 3, 12, 3, 13, 5, 12, 9, 8, 9, 6, 6])), I(R('k', 9, 5, 2, 2)), O(L('a', 1, [0, 6, 1, 3, 4, 1]), L('a', 1, [8, 15, 12, 14, 14, 11]))),
    assist: art('Khiên nứt đôi dưới mỏ cờ lê.', IN('a', 6), O(P('m', [4, 5, 9, 5, 8, 8, 10, 10, 8, 15, 5, 12, 4, 9])), O(P('l', [11, 5, 16, 5, 16, 9, 14, 13, 10, 15, 12, 10, 10, 8])), O(R('a', 5, 0, 3, 5), R('a', 12, 0, 3, 5), R('a', 5, 3, 10, 3))),
  },
};
