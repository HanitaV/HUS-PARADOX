import { beast, Px, sin, q, trace } from './kit.mjs';
const D = Math.PI / 180;

// ═════════ Bản nháp: cục giấy vò có đuôi giấy xếp nếp như bọ cạp. Quất đuôi qua đầu. ═════════
function crumple(px, sq, look, fill, open) {
  const t = -19 + sq, m = -11 + Math.round(sq / 2);
  px.P('pa3', [-10, -5, -11, m, -7, t + 3, 0, t, 7, t + 2, 11, m, 10, -5, 5, -2, -5, -2]);
  px.P('pa4', [-7, t + 3, 0, t, 7, t + 2, 3, t + 5, -3, t + 4]);
  px.P('pa2', [-10, -5, -11, m, -7, t + 3, -4, m - 1, -6, -6]);
  px.P('pa1', [-10, -5, -6, -6, 2, -5, 10, -5, 5, -2, -5, -2]);
  px.P('pa2', [-6, -6, 0, -9, 10, -6, 10, -4, 2, -4]);
  px.S('pa1', [-4, m - 1, -6, -6]).S('pa2', [-3, t + 4, -4, m - 1]).S('pa1', [-9, m, -7, m - 2]);
  px.S('blue', [-3, -4, 0, -4]).S('blue', [3, -4, 5, -4]).S('blue', [-8, m + 3, -7, m + 3]); // nét mực còn sót
  px.P('pa4', [7, t + 2, 11, m, 8, m - 1]).P('pa1', [4, t, 11, t + 1, 7, t + 5]).P('pa4', [4, t, 8, t, 6, t + 3]); // góc gấp
  const flat = sq > 7, e = flat ? -6 : m - 1, h = flat ? 3 : open ? 6 : 5; if (flat) { px.R('slot', -1, e - 1, 9, 3).S('pa2', [0, e, 7, e]); return; } px.R('slot', -2, e - 2, 11, h).R('slot', -1, e - 3, 9, 1).R('slot', -1, e - 2 + h, 9, 1);
  if (fill === null) { px.S('pa2', [0, e, 3, e]).S('pa2', [5, e, 7, e]); return; }
  if (fill > 0) px.R('dim', -1, e - 1, Math.round(9 * fill), 3);
  const x = Math.round(-1 + look * 6); px.R('glow', x, e - 1, 3, 3); if (!fill) px.put(x, e - 1, 'dim');
}
/** Đuôi: hướng đầu h0 (độ, 0 = phía trước), mỗi nếp gập thêm c độ. */
function fanTail(px, h0, c, len = 4.4) {
  let x = 0, y = 0, h = h0; const N = 9; const p = [[0, 0, h]];
  for (let i = 0; i < N; i++) { x += Math.cos(h * D) * len; y += Math.sin(h * D) * len; h += c; p.push([x, y, h]); }
  const side = (i, s) => { const w = 3.9 - i * 0.22 + (i % 2 ? 0.7 : -0.4); const [a, b, g] = p[i]; const n = (g - c / 2 + 90) * D; return [a + Math.cos(n) * w * s, b + Math.sin(n) * w * s]; };
  const [tx, ty, th] = p[N]; const d = [Math.cos(th * D), Math.sin(th * D)], n = [-d[1], d[0]];
  px.P('st1', [tx + n[0] * 4, ty + n[1] * 4, tx + d[0] * 10, ty + d[1] * 10, tx - n[0] * 4, ty - n[1] * 4, tx - d[0] * 2, ty - d[1] * 2]);
  px.P('st3', [tx, ty, tx + d[0] * 9, ty + d[1] * 9, tx - n[0] * 3.4, ty - n[1] * 3.4]);
  for (let i = N - 1; i >= 0; i--) { px.P(i % 2 ? 'pa1' : 'pa3', [...side(i, 1), ...side(i + 1, 1), ...side(i + 1, -1), ...side(i, -1)]); const [a, b] = [side(i, 1), side(i, -1)]; px.S(i % 2 ? 'st1' : 'pa4', [a[0], a[1], b[0], b[1]].map((v) => v - 0.5), { clip: true }); }
}
const spike = (px, dx, back) => { px.P(back ? 'pa1' : 'pa2', [-2, -6, 2.5, -6, dx + 1, 0, dx - 0.6, 0]); if (!back) px.S('pa4', [-1, -6, Math.round(dx) - 1, -2], { clip: true }); };
{
  const legs = (p) => [[-7, 1, -3], [6, 1, 3], [-3, 0, -2], [3, 0, 2]].map(([x, back, d], i) => { const w = p.run ? sin(p.ph + (i % 2 ? 0.5 : 0) + (back ? 0.25 : 0)) : 0, up = p.run ? Math.max(0, sin(p.ph + 0.25 + (i % 2 ? 0.5 : 0) + (back ? 0.25 : 0))) * 2 : 0; return [`foot${i}`, x + p.x * 0.6, -up, q(d * p.sp + w * 3), !!back]; });
  beast({ key: 'enemy/enemy.ban_nhap', hitbox: [16, 28], note: 'Cục giấy nháp bị vò, tự đứng dậy trên bốn góc nhọn. Đuôi giấy xếp nếp như bọ cạp: bật ra sau lấy đà rồi quất qua đầu. Khe đen là mắt, con trỏ là con ngươi.',
    order: ['foot0', 'foot1', 'tail', 'body', 'foot2', 'foot3', 'tailF'], base: { x: 0, y: 0, sq: 0, h: -126, c: 21, look: 0.9, fill: 0, sp: 1, run: 0, ph: 0, front: 0, open: 0, up: 0 },
    draw(d, p) { for (const [id, x, y, dx, b] of legs(p)) d.at(id, x, y, spike, dx, b);
      d.at(p.front ? 'tailF' : 'tail', p.x - 8 + p.up * 0.7, p.y - 12 + p.sq * 0.7 - p.up, fanTail, q(p.h, 6), q(p.c, 2)); d.at('body', p.x, p.y - 2, crumple, q(p.sq), q(p.look, 0.17), p.fill === null ? null : q(p.fill, 0.2), p.open > 0.5); },
    anims: {
      idle: { ticks: 72, step: 12, loop: true, keys: [[0, {}], [24, { sq: 1, c: 22 }], [36, { sq: 1, c: 23, h: -132, look: 0.55 }], [60, { c: 20, look: 0.9 }], [72, {}]] },
      run: { ticks: 24, step: 4, loop: true, f: (t, u) => ({ run: 1, ph: u, y: -Math.abs(sin(u)) * 2, x: 1, h: -130 + sin(u * 2) * 8, c: 21 }) },
      hitstun: { ticks: 12, step: 4, keys: [[0, { x: -4, sq: 3, h: -70, c: 14, fill: null, sp: 1.5 }], [12, { x: -1, sq: 1, h: -110, c: 20, fill: null }, 'out']] },
      ko: { ticks: 28, step: 4, keys: [[0, { x: -3, h: -80, c: 12, fill: null }], [8, { sq: 5, h: -150, c: 2, fill: null, sp: 2 }, 'in'], [16, { sq: 10, h: -174, c: -2, fill: null, y: 2, sp: 2.4 }, 'in'], [28, { sq: 12, h: -181, c: 0, y: 2, fill: null, sp: 2.6 }, 'out']] },
      stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -3 + u * 2, sq: 3, h: -104 + sin(u * 2) * 14, c: 27 - 6 * u, fill: null, sp: 1.6 }) },
      'attack.startup': { ticks: 34, step: 4, keys: [[0, {}], [8, { sq: 2, h: -140, c: 16, x: -1, fill: 0.2, look: 0.5 }], [18, { sq: 4, x: -5, h: -168, c: 9, fill: 0.6, sp: 1.6, look: 0.7 }, 'out'], [28, { sq: 5, x: -6, h: -174, c: 8, fill: 1, sp: 1.8, open: 1 }], [34, { sq: 5, x: -6, h: -178, c: 8, fill: 1, sp: 1.8, open: 1 }]] },
      'attack.active': { ticks: 4, step: 2, keys: [[0, { x: 4, sq: 1, h: -46, c: 8, fill: 1, up: 6, sp: 1.8, open: 1 }], [4, { x: 5, sq: 2, h: -32, c: 6, fill: 1, up: 7, sp: 1.8, open: 1 }]], events: [{ t: 0, life: 4, kind: 'slash', c: 'pa4', x: 2, y: -14, r: 36, a0: -95, a1: 6, w: 6 }] },
      'attack.recovery': { ticks: 28, step: 4, keys: [[0, { x: 5, sq: 3, h: -26, c: 8, up: 6, fill: null, sp: 1.8 }], [12, { x: 4, sq: 4, h: -22, c: 9, up: 4, fill: null, sp: 1.6 }], [20, { x: 2, sq: 3, h: -80, c: 18, up: 2, fill: 0 }], [28, {}]] },
    } });
}

// ═════════ Sên Tiệm Cận: thân là một đường cong hạ dần, sát nền mà không chạm hẳn. ═════════
function slug(px, tail, hump, hx, hy, fill) {
  const mid = -4.2 - hump, pts = [[tail, -1.2, 1], [tail * 0.62, -2 - hump * 0.25, 1.9], [-3, mid + 0.6, 3.6], [hx * 0.36, mid - 0.4, 4.3], [hx * 0.74, (hy * 1.25 + mid) / 2.2, 4], [hx, hy, 3.7]];
  px.T('gt', pts);
  px.scan(tail * 0.6, -4, hx * 0.8, 0, (x, y) => { if (px.has(x, y - 1) && !px.has(x, y) && hump < 3) px.put(x, y, 'gt1'); });
  px.each((x, y) => { if (y >= 0) px.m.delete((y + 512) * 2048 + x + 1024); });
  const edge = []; px.each((x, y) => { if (!px.has(x, y + 1) && x < hx * 0.86) edge.push([x, y]); }); for (const [x, y] of edge) px.put(x, y, (x & 3) < 2 ? 'gt4' : 'gt3'); // diềm váy
  px.R('gt4', Math.round(hx) + 1, Math.round(hy) + 1, 2, 1).put(Math.round(hx) + 2, Math.round(hy) + 2, 'eyeD');
  px.slit([tail * 0.55, -2 - hump * 0.3, -3, mid, hx * 0.36, mid - 1.4, hx * 0.7, (hy * 1.25 + mid) / 2.2 - 0.6], fill, 3);
}
const stalk = (px, len, lean, blink) => { const n = Math.round(len); if (n > 0) px.S('gt3', [0, 0, lean, -n]); const x = Math.round(lean), y = -n; px.R('gt4', x - 1, y - 4, 4, 4); if (blink) px.R('gt1', x - 1, y - 2, 4, 1); else px.R('eyeD', x + 1, y - 3, 1, 2); };
const trail = (px, n) => { let x = 0; for (const w of [8, 4, 2, 1].slice(0, n)) { px.R('gt1', x - w, -1, w, 1); x -= w + 2; } };
beast({ key: 'enemy/enemy.tiem_can', hitbox: [24, 14], note: 'Con sên mà lưng là đường cong hạ dần tới nền; vệt ướt phía sau cứ ngắn còn một nửa. Cuộn lưng thành lò xo rồi bật.',
  order: ['trail', 'stB', 'body', 'stF'], base: { x: 0, y: 0, tail: -20, hump: 0, hx: 12, hy: -11, st: 4, ln: 1, fill: 0, tr: 4, bl: 0 },
  draw(d, p) { if (p.tr >= 1) d.at('trail', p.x + p.tail - 1, 0, trail, Math.round(p.tr)); d.at('stB', p.x + p.hx - 2, p.y + p.hy - 2, stalk, q(p.st), q(p.ln - 1), !!p.bl); d.at('body', p.x, p.y, slug, q(p.tail), q(p.hump), q(p.hx), q(p.hy), p.fill === null ? null : q(p.fill, 0.125)); d.at('stF', p.x + p.hx + 2, p.y + p.hy - 2, stalk, q(p.st - 0.6), q(p.ln + 1), !!p.bl); },
  anims: {
    idle: { ticks: 80, step: 10, loop: true, keys: [[0, {}], [20, { ln: 2, hy: -12 }], [40, { hy: -12, st: 5 }], [60, { ln: 0, bl: 1 }], [69, { ln: 0, bl: 1 }], [70, {}], [80, {}]] },
    run: { ticks: 28, step: 4, loop: true, f: (t, u) => { const s = (1 - Math.cos(u * 2 * Math.PI)) / 2; return { tail: -20 + s * 8, hump: s * 5, hx: 12 - s * 2, hy: -10 - s, x: 0, ln: 1 - s * 2, st: 4 }; } },
    turn: { ticks: 12, step: 4, keys: [[0, { hx: 8, hy: -7, st: 0, hump: 2, fill: null }], [12, { hx: 7, hy: -6, st: 0, hump: 3, tail: -18, fill: null, x: -1 }]] },
    hitstun: { ticks: 12, step: 4, keys: [[0, { x: -4, hx: 8, hy: -14, st: 2, ln: -3, bl: 1, fill: null, hump: 2 }], [12, { x: -1, hx: 11, hy: -12, st: 3, ln: -1, bl: 1, fill: null }, 'out']] },
    ko: { ticks: 24, step: 4, keys: [[0, { hx: 8, hy: -14, st: 3, ln: -3, bl: 1, fill: null }], [10, { hx: 14, hy: -5, st: 3, ln: 3, bl: 1, fill: null, tail: -20 }, 'in'], [24, { hx: 16, hy: -3.4, st: 0, ln: 3, hump: -1.6, bl: 1, fill: null, tail: -22, tr: 1 }, 'out']] },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ hx: 9 + sin(u * 2) * 2, hy: -13, st: 3, ln: sin(u * 2) * 3, bl: 1, fill: null, hump: 2, x: -2 }) },
    'attack.startup': { ticks: 36, step: 4, keys: [[0, {}], [10, { tail: -15, hump: 3, hx: 9, hy: -10, st: 3, ln: -1, fill: 0.25 }], [22, { x: -4, tail: -9, hump: 11, hx: 7, hy: -7, st: 2, ln: -2, fill: 0.75, tr: 2 }, 'out'], [30, { x: -5, tail: -8, hump: 13, hx: 6, hy: -6, st: 1, ln: -2, fill: 1, tr: 1 }], [36, { x: -5, tail: -8, hump: 13, hx: 6, hy: -6, st: 1, ln: -2, fill: 1, tr: 1 }]] },
    'attack.active': { ticks: 14, step: 4, keys: [[0, { tail: -20, hump: 4, hx: 17, hy: -9, st: 3, ln: -4, fill: 1, tr: 0, y: -3 }], [7, { tail: -21, hump: 5, hx: 18, hy: -8, st: 3, ln: -5, fill: 1, tr: 0, y: -4 }], [14, { tail: -20, hump: 3, hx: 18, hy: -6, st: 3, ln: -3, fill: 1, tr: 0, y: -1 }]] },
    'attack.recovery': { ticks: 42, step: 6, keys: [[0, { tail: -20, hx: 17, hy: -4, st: 3, ln: 3, hump: -1, fill: null, bl: 1 }], [20, { tail: -20, hx: 16, hy: -4, st: 2, ln: 3, hump: -1, fill: null, bl: 1 }], [32, { hy: -8, hx: 13, st: 3, ln: 2, fill: 0 }], [42, {}]] },
  } });

// ═════════ Cuốn Chiếu Dựng Cột: mỗi đốt là một cột mặt phẳng, cả lưng xấp xỉ một đường cong. ═════════
function bar(px, h, lit, odd) {
  const r = odd ? 'pa' : 'gt'; px.R(r + '3', -3, -h, 7, h).R(r + '2', 1, -h + 2, 3, h - 2).R(r + '1', 3, -h + 1, 1, h - 1).R(r + '1', -3, -2, 7, 2).R(r + '4', -3, -h, 6, 1).put(-3, -h, r + '3'); px.R(r + '4', -3, -h + 1, 1, Math.max(1, h - 6));
  const s = Math.max(2, h - 6); px.R('slot', -1, -h + 2, 2, s); if (lit === 1) px.R('glow', -1, -h + 2, 2, s); else if (lit > 0) px.R('glow', -1, -h + 2 + s - 2, 2, 1);
}
const mite = (px, a, b) => { px.S('st2', [0, 0, a - 1, 3]).S('st1', [3, 0, 3 + b, 3]); };
function milliHead(px, mood, ant) {
  px.S('st3', [2, -9, 5, -13 + ant, 9, -14 + ant]).S('st2', [0, -9, 2, -14 + ant, 5, -16 + ant]); px.R('gt4', 9, -15 + ant, 2, 2).R('gt4', 5, -17 + ant, 2, 2);
  px.E('gt', 1, -5, 5.6, 5.2); px.P('st2', [4, -3, 9, -2, 6, 0, 3, -1]).S('st4', [6, -2, 8, -2]);
  if (mood === 2) px.S('eyeD', [1, -5, 2, -6, 3, -6, 4, -5]); else if (mood === 1) px.R('eyeD', 1, -5, 4, 1); else { px.R('eye', 1, -8, 4, 4).R('eyeD', 3, -7, 2, 3).put(4, -7, 'eye'); }
}
{
  const N = 5, X = [-15, -9, -3, 3, 9];
  beast({ key: 'enemy/enemy.cuon_chieu', hitbox: [32, 14], note: 'Lưng ghép từ những cột mặt phẳng, nhìn xa thành đường cong. Cắm đầu xuống nền, các cột lưng mọc cao dần rồi sập nối nhau.',
    order: [...X.map((_, i) => `foot${i}`), 'head', ...X.map((_, i) => `seg${i}`)], base: { h: [6, 9, 12, 14, 12], up: 2, hx: 15, hy: -3, mood: 0, ant: 0, fill: 0, ph: 0, run: 0, drop: 0 },
    draw(d, p) { X.forEach((x, i) => { const w = p.run ? sin(p.ph + i * 0.22) : 0; d.at(`foot${i}`, x - 1 + p.x, -4, mite, q(w * 2), q(-w * 2));
      const lit = p.fill === null ? 0 : p.fill >= (i + 1) / N ? 1 : p.fill * N > i - 0.01 && p.fill > 0 ? 0.5 : p.fill === 0 && i === p.at ? 0.5 : 0; d.at(`seg${i}`, x + p.x, -p.up - Math.round(p.run ? Math.max(0, w) * 2 : 0), bar, Math.max(5, Math.round(p.h[i])), lit, i % 2); });
      d.at('head', p.hx + p.x, p.hy, milliHead, p.mood, q(p.ant)); },
    anims: (() => {
      const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u); const R = [6, 9, 12, 14, 12], G = [8, 13, 18, 23, 28], F = [6, 6, 6, 6, 6]; const e = (u) => Math.max(0, Math.min(1, u)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, u)));
      const B = { x: 0, at: 0 };
      return {
        idle: { ticks: 60, step: 10, loop: true, f: (t, u) => ({ ...B, h: R.map((v, i) => v + Math.round(sin(u - i * 0.18) * 0.9)), at: Math.floor(u * 5), ant: Math.round(sin(u)), hy: -3 - (u > 0.5 ? 1 : 0) }) },
        run: { ticks: 24, step: 4, loop: true, f: (t, u) => ({ ...B, run: 1, ph: u, h: R, at: Math.floor(u * 5), ant: Math.round(sin(u) * 1.5), hy: -4 - Math.round(sin(u) * 0.8) }) },
        hitstun: { ticks: 12, step: 4, f: (t, u) => ({ ...B, x: -3 + 2 * u, h: mix([13, 12, 9, 8, 7], R, u), mood: 1, fill: null, hy: -8 + 4 * u, hx: 13 + u * 2, ant: 3 }) },
        ko: { ticks: 28, step: 4, f: (t, u) => ({ ...B, h: R.map((v, i) => v + (5 - v) * e(u * 2.2 - i * 0.22)), up: 2 - 2 * e(u * 2), mood: 2, fill: null, hy: -3 + 2 * e(u * 2), ant: Math.round(6 * e(u * 1.5)) }) },
        stagger: { ticks: 40, step: 5, f: (t, u) => ({ ...B, x: -2, h: R.map((v, i) => v - 2 + sin(u * 3 + i * 0.4) * 2), mood: 1, fill: null, hy: -6, hx: 14, ant: Math.round(sin(u * 3) * 2) + 2 }) },
        'attack.startup': { ticks: 46, step: 5, f: (t, u) => ({ ...B, h: mix(R, G, e(u * 1.5)), hy: -3 + Math.round(2 * e(u * 2)), hx: 15 - 2 * e(u * 2), x: -3 * e(u * 1.5), mood: u > 0.3 ? 1 : 0, ant: Math.round(4 * e(u * 2)), fill: Math.min(1, u / 0.75) }) },
        'attack.active': { ticks: 44, step: 4, f: (t, u) => ({ ...B, x: -3, hy: -1, hx: 13, mood: 1, ant: 4, fill: 1, h: G.map((g, i) => { const k = u * 1.6 - (N - 1 - i) * 0.16; return k < 0 ? g : 6 + (g - 6) * Math.max(0, 1 - k * 5) + (k > 0.2 && k < 0.45 ? 3 : 0); }) }) },
        'attack.recovery': { ticks: 40, step: 5, f: (t, u) => ({ ...B, x: -3 * (1 - e(u * 1.4 - 0.4)), h: mix(F, R, e(u * 2 - 1)), up: 1 + e(u * 2 - 1), hy: -2 - e(u * 2 - 1), hx: 14 + e(u), mood: u < 0.6 ? 2 : 0, ant: Math.round(3 * (1 - u)), fill: u < 0.7 ? null : 0 }) },
      }; })() });
}

// ═════════ Kỳ Nhông Gián Đoạn: hai nửa thân không nối nhau, nửa trước cao hơn nửa sau một bậc. ═════════
function rear(px, wag, step, slice) {
  px.T('gt', [[-1, -8, 4.6], [-8, -7.5, 4.2], [-14, -6 + wag * 0.3, 2.6], [-20, -8 + wag * 0.7, 1.6], [-24, -12 + wag, 0.8]]);
  px.P('gt3', [-10, -11, -15, -13 + wag * 0.4, -21, -14 + wag * 0.8, -25, -15 + wag, -21, -8 + wag * 0.6, -14, -8]).S('gt2', [-13, -11, -15, -9]).S('gt2', [-18, -12 + Math.round(wag / 2), -19, -9]);
  px.T('gt', [[-8, -5, 2.2], [-9 + step, -1.6, 1.6]], { lift: -0.25 }); px.R('gt4', Math.round(-9 + step), -1, 3, 1);
  px.S('gt4', [-3, -5, -7, -4]); px.cut((x) => x > 0); px.R('slot', 0, -12, 1, 8).R('gt4', -1, -12, 1, 8).R('glow', 0, -9, 1, 2);
  if (slice) px.cut((x) => ((x + 60) % slice) >= Math.ceil(slice / 2));
}
function fore(px, jaw, step, gill, face, slice) {
  for (const [a, b, l] of [[-150, 0, 8], [-128, 1, 9], [-106, 2, 8]]) { const g = (a + gill) * D; const x = 6 + Math.cos(g) * l, y = -12 + Math.sin(g) * l; px.S('rose', [6, -12, x, y]); for (const k of [0.5, 0.8, 1]) { const u = 6 + (x - 6) * k, v = -12 + (y + 12) * k; px.put(Math.round(u) - 1, Math.round(v), 'rose').put(Math.round(u), Math.round(v) - 1, 'rose'); } px.put(Math.round(x), Math.round(y), 'gt4'); }
  px.T('gt', [[1, -9, 4.8], [6, -9.5, 5]]);
  px.T('gt', [[3, -5, 2.2], [4 + step, -1.6, 1.6]], { lift: -0.1 }); px.R('gt4', Math.round(4 + step), -1, 3, 1);
  const j = Math.round(jaw);
  px.P('gt1', [6, -8, 18, -8 + j, 16, -4 + j, 7, -4]).P('gt4', [8, -7, 17, -7 + j, 15, -5 + j, 8, -5]);
  if (j > 1) px.P('slot', [8, -9, 14, -10 - j / 2, 15, -7 + j, 8, -7]);
  px.E('gt', 11, -11 - j * 0.6, 8.4, 5.4, { lift: -0.16 }); if (j > 1) px.cut((x, y) => false); 
  const e = -13 - Math.round(j * 0.6);
  if (j <= 1) px.S('gt0', [12, -8, 17, -8]).put(18, -9, 'gt0');
  if (face === 1) px.S('eyeD', [11, e, 14, e]).S('eyeD', [11, e + 1, 11, e + 1]); else px.R('eyeD', 11, e - 1, 3, 3).put(13, e - 1, 'eye').put(11, e + 1, 'gt1');
  px.R('rose', 14, e + 3, 2, 1);
  px.cut((x, y) => x < 0 && y > -14 && y < -4); px.R('slot', 0, -13, 1, 8).R('gt4', 1, -13, 1, 8).R('slot', 1, -10, 1, 2);
  if (slice) px.cut((x) => ((x + 60) % slice) >= Math.ceil(slice / 2));
}
const spark = (px, w, k) => { for (let x = 0; x < w; x += 3) px.R(x / 3 === k ? 'glow' : 'dim', x, 0, 1, x / 3 === k ? 2 : 1); };
beast({ key: 'enemy/enemy.gian_doan', hitbox: [22, 16], note: 'Kỳ nhông đứt ở giữa: hai nửa lệch nhau một bậc mà vẫn đi cùng nhịp. Khi cắn, chỉ nửa trước phóng tới.',
  order: ['rear', 'spark', 'fore'], base: { x: 0, g: 4, f: 0, fy: 0, jaw: 0, wag: 0, gill: 0, s: 0, face: 0, sl: 0, k: 0, ry: 0 },
  draw(d, p) { d.at('rear', p.x - 3, p.ry, rear, q(p.wag, 2), q(p.s), p.sl); if (p.sl !== 2) d.at('spark', p.x - 1, -9, spark, Math.max(1, Math.round(p.g + p.f - 3)), Math.floor(p.k)); d.at('fore', p.x - 3 + p.g + p.f, p.fy - 2, fore, q(p.jaw), q(-p.s), q(p.gill, 6), p.face, p.sl); },
  anims: {
    idle: { ticks: 72, step: 9, loop: true, f: (t, u) => ({ wag: sin(u) * 3, gill: sin(u + 0.2) * 8, fy: u > 0.5 ? 1 : 0, face: u > 0.85 ? 1 : 0 }) },
    run: { ticks: 24, step: 4, loop: true, f: (t, u) => ({ wag: sin(u) * 5, s: sin(u) * 3, g: 4 + sin(u + 0.25) * 1.4, fy: -Math.max(0, sin(u)) * 2, ry: -Math.max(0, sin(u + 0.5)) * 2, gill: -14 + sin(u) * 6 }) },
    hitstun: { ticks: 12, step: 4, keys: [[0, { x: -2, f: -3, fy: -4, wag: -6, gill: -30, face: 1, s: 2 }], [12, { fy: -1, gill: -8, face: 1 }, 'out']] },
    ko: { ticks: 24, step: 4, keys: [[0, { fy: -5, f: 3, wag: -6, face: 1 }], [10, { f: 6, fy: 3, ry: 1, wag: 4, face: 1, gill: 20 }, 'in'], [24, { f: 7, fy: 4, ry: 2, wag: 6, face: 1, gill: 40, jaw: 1 }]] },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -2, f: 2 + sin(u * 3) * 2, fy: sin(u * 2) * 2 - 1, wag: sin(u * 3) * 4, gill: 24, face: 1 }) },
    'attack.startup': { ticks: 34, step: 4, keys: [[0, {}], [10, { f: -2, jaw: 1, wag: 4, gill: -18 }], [22, { x: -5, f: -3, jaw: 5, wag: 6, fy: -2, gill: -36, s: 2 }, 'out'], [34, { x: -6, f: -4, jaw: 6, wag: 6, fy: -2, gill: -42, s: 2 }]] },
    'attack.active': { ticks: 4, step: 2, keys: [[0, { f: 13, jaw: 5, wag: -2, gill: -48, k: 1 }], [4, { f: 17, jaw: 0, wag: -4, gill: -48, k: 3 }]], events: [{ t: 0, life: 4, kind: 'dust', c: 'gt4', x: 4, y: 0, n: 4, dir: -1 }] },
    'attack.recovery': { ticks: 34, step: 5, keys: [[0, { f: 17, fy: 2, face: 1, gill: 18, k: 2 }], [14, { f: 15, fy: 2, face: 1, gill: 22, k: 4 }], [26, { f: 3, fy: 0, gill: 0, s: 2 }], [34, {}]] },
    'blink.startup': { ticks: 32, step: 4, f: (t, u) => ({ f: 2 + u * 4, x: -2 * u, wag: 6 * u, gill: -30 * u, sl: u < 0.35 ? 0 : u < 0.6 ? 8 : u < 0.85 ? 4 : 4, k: Math.floor(u * 3) }) },
    'blink.active': { ticks: 2, step: 2, f: () => ({ f: 8, sl: 2 }) },
    'blink.recovery': { ticks: 12, step: 3, f: (t, u) => ({ f: 6 * (1 - u), sl: u < 0.3 ? 4 : u < 0.6 ? 8 : 0, gill: 20 * (1 - u) }) },
  } });

// ═════════ Tê Tê Xúc Xắc: vảy giấy, cuộn thành quả cầu có ba khe đếm. ═════════
/** Vảy ngói xếp theo sống lưng: mép vảy là vòng cung tối, giữa vảy bắt sáng. */
const scaly = (px) => { const top = new Map(); px.each((x, y, c) => { if (c.startsWith('xs')) top.set(x, Math.min(top.get(x) ?? 99, y)); });
  px.tint((x, y, c) => { if (!c.startsWith('xs')) return 0; const t = Math.min(top.get(x) ?? 0, (top.get(x - 1) ?? 0), (top.get(x + 1) ?? 0)); const k = y - t, r = Math.floor(k / 4), v = k % 4, u = (x + 300 + (r & 1) * 3) % 6; return (v === 3 && u > 0 && u < 5) || (v === 2 && (u === 0 || u === 5)) || (v === 1 && u === 5) ? -2 : v === 0 && u > 1 && u < 4 ? 1 : 0; }); };
function pang(px, bob, wag, fill, face) {
  const a = -10 + bob; px.T('xs', [[11, -8 + bob, 4.4], [6, a - 1, 6.6], [-2, a - 1.6, 7.8], [-9, a + 1.4, 6], [-16, -4, 3.4], [-22, -2 + wag * 0.4, 2], [-27, -2 + wag, 0.9]]); px.cut((x, y) => y > -2 || (y > -4 && x > -10 && x < 10)); scaly(px);
  px.T('pa', [[10, -8 + bob, 3.8], [15, -6 + bob, 2.6], [20, -4 + bob, 1.2]]); px.P('xs3', [8, -13 + bob, 13, -12 + bob, 15, -9 + bob, 10, -8 + bob]).S('xs1', [9, -9 + bob, 14, -9 + bob]).put(20, -5 + bob, 'eyeD');
  if (face) px.S('eyeD', [13, -7 + bob, 15, -7 + bob]); else px.R('eyeD', 14, -8 + bob, 2, 2).put(15, -8 + bob, 'eye'); px.P('xs2', [8, -14 + bob, 11, -17 + bob, 12, -12 + bob]).put(10, -15 + bob, 'rose');
  px.S('pa4', [-8, -4, 8, -4], { clip: true });
  [-6, -1, 4].forEach((x, i) => { const y = Math.round(a - 6 + (i !== 1 ? 1 : 0)); px.R('slot', x - 1, y, 3, 5); if (fill !== null && (fill * 3 > i || (fill === 0 && i === 2))) px.R('glow', x, y + 1, 1, fill * 3 > i ? 3 : 1); });
}
const paw = (px, d, back) => { px.T(back ? 'xs' : 'pa', [[0, -4, 1.8], [d, -1.4, 1.5]], { lift: back ? -0.35 : -0.2 }); if (!back) px.R('pa4', Math.round(d), -1, 3, 1); };
function ball(px, rot, squash, fill) {
  const r = 10.6, rx = r + squash * 0.7, ry = r - squash, cy = -ry; const n = 6;
  px.T('xs', [[-7, -4, 3], [-13, -3 + squash * 0.3, 2.2], [-17, -5, 1.2]], { lift: -0.1 });
  px.E('xs', 0, cy, rx, ry);
  const seam = (a, k) => [Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  px.tint((x, y, c) => { const dx = (x + 0.5) / rx, dy = (y + 0.5 - cy) / ry, d = Math.hypot(dx, dy); if (d > 1.05) return 0; const g = (Math.atan2(dy, dx) / D - rot + 720) % 360; const row = d > 0.72 ? 0 : d > 0.4 ? 1 : 2; const w = 360 / (row === 0 ? 12 : 6); const v = (g + (row & 1) * w / 2) % w; return v < w * 0.22 || (d > 0.66 && d < 0.74) || (d > 0.34 && d < 0.42) ? -1 : 0; });
  for (let i = 0; i < 3; i++) { const g = (rot + 120 * i - 90) * D; const [x, y] = squash >= 2 ? [(i - 1) * 7, cy] : seam(g, 0.52); const X = Math.round(x), Y = Math.round(y); px.R('slot', X - 1, Y - 2, 4, 5).R('slot', X, Y - 3, 2, 7); if (fill !== null && fill * 3 > i) px.R('glow', X, Y - 2, 2, 5); }
}
/** Ngửa bụng: vảy úp xuống sàn, bốn chân chổng lên quờ, đầu ngả ra trước. */
function supine(px, k, w) {
  px.T('xs', [[-28, -5, 0.9], [-22, -3, 1.8], [-15, -5, 3.6], [-9, -8, 6.4], [0, -8.6, 8.4], [8, -8, 6.6], [12, -8, 3.8]]); px.cut((_, y) => y >= 0); scaly(px);
  px.T('pa', [[11, -9, 3.8], [16, -6, 2.6], [20, -2, 1.3]]); px.R('eyeD', 20, -2, 2, 1).S('eyeD', [14, -9, 16, -7]).S('eyeD', [16, -9, 14, -7]).P('xs2', [9, -5, 10, 0, 13, -4]).put(11, -3, 'rose');
  px.E('pa', 0, -14, 10, 3.6); for (const x of [-6, -2, 2, 6]) px.S('pa2', [x, -17, x, -11], { clip: true });
  [[-7, -1], [-3, 1], [4, 1], [7, -1]].forEach(([x, s], i) => { const d = x + (x < 0 ? -2 : 2) + Math.round(s * k); px.T(i % 3 ? 'pa' : 'xs', [[x, -14, 2.2], [d, -21 - Math.round(s * w), 1.7]], { lift: i % 3 ? 0 : -0.1 }); px.R('slot', d - 2, -23 - Math.round(s * w), 1, 1).R('slot', d, -23 - Math.round(s * w), 1, 1); });
}
{
  const feet = (d, p) => [[-8, 1, 0], [5, 1, 0.5], [-5, 0, 0.5], [8, 0, 0]].forEach(([x, b, o], i) => { const w = p.run ? sin(p.ph + o) : 0; d.at(`foot${i}`, p.x + x, p.run ? -Math.max(0, sin(p.ph + o + 0.25)) * 1.6 : 0, paw, q(w * 3), !!b); });
  beast({ key: 'enemy/enemy.te_te', hitbox: [22, 20], note: 'Tê tê vảy giấy, trên lưng ba khe đếm. Cuộn tròn: mặt cầu có ba ô như mặt xúc xắc, sáng tới ô nào thì nhảy tới đó.',
    order: ['foot0', 'foot1', 'body', 'foot2', 'foot3', 'ball'], base: { x: 0, y: 0, bob: 0, wag: 0, fill: 0, face: 0, run: 0, ph: 0, ball: 0, rot: 0, sq: 0 },
    draw(d, p) { if (p.belly) { d.at('ball', p.x, p.y, supine, q(p.kick), q(p.wag)); return; } if (p.ball) { d.at('ball', p.x, p.y, ball, ((q(p.rot, 30) % 120) + 120) % 120, q(p.sq), p.fill === null ? null : q(p.fill, 0.25)); return; } feet(d, p); d.at('body', p.x, p.y, pang, q(p.bob), q(p.wag), p.fill === null ? null : q(p.fill, 0.34), !!p.face); },
    anims: {
      idle: { ticks: 72, step: 12, loop: true, f: (t, u) => ({ bob: u > 0.2 && u < 0.7 ? 1 : 0, wag: Math.round(sin(u) * -2), face: u > 0.8 ? 1 : 0 }) },
      run: { ticks: 24, step: 4, loop: true, f: (t, u) => ({ run: 1, ph: u, y: -Math.round(Math.abs(sin(u))), wag: sin(u) * -3 }) },
      hitstun: { ticks: 12, step: 4, keys: [[0, { x: -4, y: -2, bob: -1, wag: -6, face: 1, fill: null }], [12, { x: -1, wag: -2, face: 1, fill: null }, 'out']] },
      ko: { ticks: 28, step: 4, keys: [[0, { x: -3, y: -3, wag: -6, face: 1, fill: null }], [8, { ball: 1, rot: -40, y: -2, fill: null }, 'in'], [18, { ball: 1, rot: -120, sq: 2, fill: null, x: -4 }, 'out'], [28, { ball: 1, rot: -150, sq: 4, fill: null, x: -5 }, 'out']] },
      stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -2 + Math.round(sin(u * 3)), bob: 2, wag: sin(u * 3) * 3, face: 1, fill: null }) },
      rest: { ticks: 48, step: 6, loop: true, f: (t, u) => ({ belly: 1, x: Math.round(sin(u) * 1.2), kick: Math.round(sin(u * 2) * 2), wag: Math.round(sin(u * 2 + 0.25)) }) },
      'attack.startup': { ticks: 34, step: 4, keys: [[0, {}], [6, { bob: 3, wag: 2, x: -2, face: 1, fill: 0.34 }], [8, { ball: 1, x: -3, sq: 2, fill: 0.25, rot: 0 }, 'snap'], [18, { ball: 1, x: -5, sq: 3, rot: -60, fill: 0.5 }], [28, { ball: 1, x: -6, sq: 4, rot: -90, fill: 1 }], [34, { ball: 1, x: -6, sq: 4, rot: -90, fill: 1 }]] },
      'attack.active': { ticks: 22, step: 3, f: (t, u) => ({ ball: 1, rot: u * 450, sq: u < 0.15 ? -1 : 0, y: -2, fill: 1 }) },
      'attack.recovery': { ticks: 10, step: 3, keys: [[0, { ball: 1, rot: 90, sq: 4, fill: null }], [6, { ball: 1, rot: 90, sq: 1, fill: null }], [10, { bob: 2, face: 1, fill: null }, 'snap']], events: [{ t: 0, life: 8, kind: 'dust', c: 'xs3', x: 2, y: 0, n: 4, dir: 1 }, { t: 0, life: 8, kind: 'dust', c: 'xs3', x: -4, y: 0, n: 4, dir: -1 }] },
    } });
}
