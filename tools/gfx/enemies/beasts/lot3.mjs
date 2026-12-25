import { beast, sin, q } from './kit.mjs';
const D = Math.PI / 180;
const e01 = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const spin = (a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return (...p) => p.map((_, i) => (i % 2 ? p[i - 1] * s + p[i] * c : p[i] * c - p[i + 1] * s)); };

// ═════════ Tia Quét: con bọ treo, cả bụng là một con mắt nhìn xuống. ═════════
function visor(px, f, k) {
  for (let x = -13; x <= 13; x++) { const t = -Math.round(8 * Math.sqrt(1 - (x / 13.6) ** 2)); for (let y = t; y < 1; y++) { const v = (y - t) / (1 - t); px.put(x, y, v < 0.16 ? 'st4' : v < 0.42 ? (x > 8 ? 'st2' : 'st3') : 'st2'); } px.put(x, 1, 'st1'); }
  px.S('st1', [-1, -7, -1, -4]).S('st4', [0, -7, 0, -5]).S('st1', [-8, -4, -6, -6]).S('st1', [7, -6, 9, -4]);
  px.R('slot', -11, -3, 23, 3); if (f === null) return; if (f > 0) px.R('dim', -10, -2, Math.round(21 * f), 1); px.R('glow', -10 + Math.round(18 * k), -2, 3, 1);
}
function iris(px, r, pup, hot, lx) { px.E('pa', 0, 0, r, r, { lift: -0.05 }); const y = r * 0.32; px.E('gt1', lx, y, r * 0.62, r * 0.6).E('gt3', lx, y + 0.4, r * 0.46, r * 0.42); if (hot) { px.R('dim', -Math.round(r * 0.72), Math.round(y) - 1, Math.round(r * 1.44), 4).R('glow', -Math.round(r * 0.72), Math.round(y), Math.round(r * 1.44), 2); return; } px.E('slot', lx, y + 0.6, Math.max(0.8, pup), Math.max(1, pup * 1.2)); px.put(Math.round(lx) - 2, Math.round(y) - 2, 'glow'); }
/** Hai mí: o = 0 khép, 1 mở. */
function lids(px, o, droop) { for (const s of [-1, 1]) for (let y = -2; y < 7; y++) { const w = Math.sqrt(Math.max(0, 1 - ((y - 0.5) / 7) ** 2)) * 7.6; const gap = o * 5.6; const n = Math.round(w), i = Math.round(gap); if (n <= i && y > 1) continue; const a = Math.min(i, n - 2); for (let k = a; k < n + (y < 2 ? 1 : 0); k++) px.put(s > 0 ? k : -k - 1, y + (s < 0 ? droop : 0), k === a ? 'st4' : k > n - 2 ? 'st1' : y < 1 ? 'st3' : 'st2'); } }
function cable(px, a, b) { const p = [[0, 0], [-4, -1 + a], [-8, 2 + a + b], [-11, 7 + b], [-12 - b, 11]]; for (let i = 0; i < 4; i++) px.S(i % 2 ? 'st1' : 'st2', [...p[i], ...p[i + 1]]).S('st1', [p[i][0], p[i][1] + 1, p[i + 1][0], p[i + 1][1] + 1]); const [x, y] = p[4]; px.R('pa2', x - 2, y, 4, 3).R('pa4', x - 2, y, 4, 1).put(x - 2, y + 3, 'st3').put(x + 1, y + 3, 'st3'); }
const buzz = (px, up) => { for (const s of [-1, 1]) px.P(s < 0 ? 'pa2' : 'pa3', up ? [s * 1, 0, s * 4, -9, s * 9, -11, s * 8, -5, s * 3, 0] : [s * 1, 0, s * 8, -6, s * 14, -5, s * 11, -2, s * 3, 0]); };
const beam = (px, w) => { for (let y = 0; y < 5; y++) px.R(y % 2 ? 'dim' : 'glow', -w - y, y, (w + y) * 2, 1); };
beast({ key: 'enemy/enemy.tia_quet', fly: true, hitbox: [20, 18], note: 'Con bọ máy quét tuột khỏi máy. Bụng là một con mắt nhìn thẳng xuống, hai mí là hai lá chắn: mí mở hết là sắp chiếu.',
  order: ['cable', 'wing', 'beam', 'eye', 'lids', 'bar'], base: { x: 0, y: 0, f: 0, k: 0, r: 6.6, pup: 2, hot: 0, lx: 0, o: 0.6, dr: 0, a: 0, b: 0, up: 0, bm: 0 },
  draw(d, p) { const X = p.x, Y = p.y - 11; d.at('cable', X - 11, Y - 3, cable, q(p.a), q(p.b)); d.at('wing', X, Y - 8, buzz, !!p.up); if (p.bm) d.at('beam', X, Y + 11, beam, q(p.bm)); d.at('eye', X, Y + 4, iris, q(p.r, 0.4), q(p.pup, 0.6), !!p.hot, q(p.lx)); d.at('lids', X, Y + 3, lids, q(p.o, 0.2), q(p.dr)); d.at('bar', X, Y, visor, p.f === null ? null : q(p.f, 0.1), q(p.k, 0.2)); },
  anims: {
    idle: { ticks: 72, step: 6, loop: true, f: (t, u) => ({ up: (t / 6) % 2, y: Math.round(sin(u) * 1.4), k: 0.5 + sin(u) * 0.5, lx: Math.round(sin(u) * 1.4), a: Math.round(sin(u + 0.2)), o: u > 0.84 ? 0 : 0.6 }) },
    run: { ticks: 24, step: 4, loop: true, f: (t, u) => ({ up: (t / 4) % 2, y: Math.round(sin(u)), x: 1, k: u, lx: 2, a: -2 + Math.round(sin(u)), b: 2 }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, y: -2, up: 1, o: 0, a: 3, b: -2, f: null }) },
    ko: { ticks: 28, step: 4, f: (t, u) => ({ y: Math.round(-2 + 4 * e01(u * 1.2)), up: u < 0.4 ? 1 : 0, o: 0, dr: u > 0.5 ? 1 : 0, r: 6.6 - 2.4 * e01(u), a: -2 + Math.round(3 * u), b: Math.round(-2 * u), f: null }) },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ up: (t / 5) % 2, x: Math.round(sin(u * 2) * 2) - 1, y: Math.round(sin(u * 4)), o: 0.2, dr: 2, lx: Math.round(sin(u * 3) * 3), f: null, a: Math.round(sin(u * 3) * 2) }) },
    'attack.startup': { ticks: 56, step: 4, f: (t, u) => { const k = e01(u * 1.6); return { up: (t / 4) % 2, y: Math.round(-4 * k), o: 0.6 + 0.4 * k - (u < 0.12 ? 0.6 : 0), r: 6.6 + 2.2 * k, pup: 2 - 1.4 * k, f: Math.min(1, u * 1.4), k: Math.min(1, u * 1.4), hot: u > 0.72 ? 1 : 0, a: Math.round(-3 * k), b: Math.round(2 * k), lx: 0 }; } },
    'attack.active': { ticks: 60, step: 5, f: (t, u) => ({ up: (t / 5) % 2, y: -5 + ((t / 5) % 2), o: 1, r: 9, pup: 0.6, hot: 1, f: 1, k: 1, bm: 3 + ((t / 5) % 2), a: -3 + ((t / 5) % 2), b: 2 }) },
    'attack.recovery': { ticks: 40, step: 5, f: (t, u) => ({ up: (t / 5) % 2, y: Math.round(3 - 3 * e01(u * 2 - 1)), o: u < 0.6 ? 0.2 : 0.6, dr: u < 0.6 ? 2 : 0, r: 6.2, pup: 2.6, f: u < 0.7 ? null : 0, a: u < 0.6 ? 2 : 0, b: u < 0.6 ? -1 : 0 }) },
  } });

// ═════════ Vi Phân: én giấy mũi nhọn; sau đuôi là chính nó, nhỏ dần một nửa. ═════════
function swift(px, a, w, sx, f) {
  const r = spin(a), k = sx; const P = (c, ...p) => px.P(c, r(...p.map((v, i) => (i % 2 ? v / k : v * k))));
  const S = (c, ...p) => px.S(c, r(...p.map((v, i) => (i % 2 ? v / k : v * k))));
  P('st2', 2, 0, -4, w * -7, -13, 1 + w * -10, -8, 1); // cánh xa
  P('pa2', -8, -2, -21, -7, -15, -1, -8, 1); P('pa1', -8, 0, -15, 1, -20, 6, -8, 3); // đuôi chẻ đôi
  P('st1', 17, 1, 10, -1.6, 9, 2.6); // mỏ
  P('pa2', 11, 1, 10, -3, 7, -5.4, 3, -5, 0, -3.8, -5, -3.6, -11, -1, -10, 1.6, -4, 4.6, 3, 5.4, 9, 3.6); P('pa3', 10, -3, 7, -5.4, 3, -5, 0, -3.8, -5, -3.6, -11, -1, 0, -1.8, 7, -2.4); S('pa4', 8, -4.4, 4, -4.6); P('pa1', 9, 3.6, 3, 5.4, -4, 4.6, -10, 1.6, 0, 2.8); P('pa2', 10, 1.6, 0, 1.6, -9, 1, 0, 3.2);
  for (const o of [0, 1]) S('slot', -7, 0.2 + o, 2, 0.2 + o); if (f > 0) S('dim', -7, 0.6, -7 + 9 * f, 0.6);
  const [ex, ey] = r(6.4 * k, -1.2).map(Math.round); px.R('slot', ex - 1, ey - 1, 4, 4); if (f === null) px.R('pa2', ex, ey, 3, 1); else px.R('glow', ex + 1, ey, 2, 2);
  P('pa3', 4, -2, -3, -3 - w * 9, -14, -5 - w * 15, -10, -3 - w * 7, -8, -3 - w * 3, -5, 0); P('pa2', -5, 0, -8, -3 - w * 3, -10, -3 - w * 7, -14, -5 - w * 15, -8, -3 - w * 6, -3, -1); S('pa4', 3, -2.4, -3, -3 - w * 9, -14, -5 - w * 15); S('blue', 1, -2, -11, -4 - w * 12);
}
const scrap = (px, n) => { if (n < 1) px.put(0, 0, 'st2'); else px.P('pa1', [n * 1.6, 0, -n, -n, -n * 0.4, 0, -n, n]).S('pa3', [0, 0, Math.round(n), 0]); };
beast({ key: 'enemy/enemy.vi_phan', fly: true, hitbox: [16, 16], note: 'Én giấy gấp, mũi nhọn. Theo sau là chính nó nhỏ dần một nửa, rồi một nửa nữa. Ngóc mũi, dựng cánh, khóa hướng rồi mới lao.',
  order: ['c2', 'c1', 'c0', 'body'], base: { x: 0, y: 0, a: 0, w: 1, sx: 1, f: 0, l: 1, ty: 0, fly: 0 },
  draw(d, p) { const r = spin(Math.abs(p.a) > 80 ? 0 : p.a * 0.5); [[-23, 3], [-29, 1.6], [-33, 0.5]].forEach(([x, n], i) => { const [a, b] = r(x * p.l, 0); d.at(`c${i}`, p.x + a, p.y - 8 + b + Math.round(p.ty * (i + 1) * 0.6), scrap, n); }); d.at('body', p.x, p.y - 8, swift, q(p.a, 9), q(p.w, 0.25), q(p.sx, 0.1), p.f === null ? null : q(p.f, 0.25)); },
  anims: {
    idle: { ticks: 60, step: 6, loop: true, f: (t, u) => ({ y: Math.round(sin(u) * 1.6), w: Math.cos(u * 4 * Math.PI) * 0.75 + 0.15, ty: Math.round(-sin(u - 0.15) * 1.4) }) },
    run: { ticks: 20, step: 4, loop: true, f: (t, u) => ({ a: 9, w: Math.cos(u * 2 * Math.PI) * 0.6 + 0.2, y: Math.round(sin(u)), ty: Math.round(sin(u)), l: 1.1 }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, a: -45 + 27 * u, w: 1, f: null, l: 0.9, ty: 3 - 2 * u }) },
    ko: { ticks: 28, step: 4, f: (t, u) => ({ y: Math.round(-2 + 5 * e01(u * 1.2)), a: -36 + 45 * e01(u), w: 1 - 1.2 * e01(u), f: null, ty: Math.round(2 * u) }) },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ a: 36 + sin(u * 2) * 27, y: Math.round(sin(u * 2) * 2), x: -2, w: 0.5 + sin(u * 4) * 0.5, f: null, l: 0.8 }) },
    'attack.startup': { ticks: 40, step: 4, keys: [[0, {}], [10, { a: -18, x: -2, w: 1, f: 0.3 }], [24, { a: -45, x: -6, y: 1, w: 1.25, f: 0.8, l: 0.7, ty: 1 }, 'out'], [32, { a: -45, x: -7, y: 1, w: 1.25, f: 1, l: 0.5, ty: 1 }], [36, { a: 9, x: -8, w: 1.25, f: 1, l: 0.45, sx: 0.8 }], [40, { a: 9, x: -9, w: 1.25, f: 1, l: 0.4, sx: 0.8 }]] },
    'attack.active': { ticks: 18, step: 3, f: (t, u) => ({ a: 9, w: (t / 3) % 2 ? -0.25 : 0, sx: 1.2, f: 1, l: 1.3 + 0.2 * u }) },
    'attack.recovery': { ticks: 28, step: 4, f: (t, u) => ({ a: 360 * e01(u) + 0, w: 0.75, f: u < 0.75 ? null : 0, y: Math.round(Math.sin(u * Math.PI) * 2), l: 0.8 }) },
  } });
/** Con non: tròn, mắt to, cánh cụt, chưa có đuôi. */
function chick(px, a, w, sx, f) {
  const r = spin(a), k = sx; const P = (c, ...p) => px.P(c, r(...p.map((v, i) => (i % 2 ? v / k : v * k))));
  P('st3', -4, 0, -10, -4, -8, 0, -10, 3); P('st1', 11, 1, 6, -1.6, 6, 3); P('st2', 0, -5, -2, -9, -1, -7, 1, -9, 2, -4); P('pa3', 7, 1, 3, -4, -2, -5.4, -6, -2, -5, 3, 0, 5, 4, 4); P('pa4', 7, 0, 3, -4, -2, -5.4, -4, -3, 1, -1); P('pa1', 7, 1, 4, 4, 0, 5, -5, 3, -2, 2);
  const [x, y] = r(1.5 * k, -0.4).map(Math.round); px.R('slot', x - 2, y - 2, 5, 4); if (f === null) px.R('pa2', x - 1, y, 3, 1); else px.R('glow', x, y - 1, 2, 2).R('dim', x - 1, y - 1, f > 0 ? 1 : 0, 2);
  P('pa2', -1, 1, -4, 1 - w * 5, -9, -1 - w * 6, -5, 2); P('blue', -2, 1, -5, 0 - w * 4, -4, 1);
}
beast({ key: 'enemy/enemy.vi_phan.small', fly: true, hitbox: [11, 12], note: 'Én non sau khi con lớn tách đôi: tròn, mắt to, cánh cụt, chưa kéo được bản sao nào.',
  order: ['body'], base: { x: 0, y: 0, a: 0, w: 1, sx: 1, f: 0 }, draw(d, p) { d.at('body', p.x, p.y - 6, chick, q(p.a, 9), q(p.w, 0.5), q(p.sx, 0.1), p.f === null ? null : q(p.f)); },
  anims: {
    idle: { ticks: 48, step: 6, loop: true, f: (t, u) => ({ y: Math.round(sin(u) * 1.4), w: (t / 6) % 2 ? 1 : -0.5 }) }, run: { ticks: 16, step: 4, loop: true, f: (t, u) => ({ a: 9, w: (t / 4) % 2 ? 1 : -0.5, y: Math.round(sin(u)) }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, a: -45 + 27 * u, f: null }) }, ko: { ticks: 24, step: 4, f: (t, u) => ({ y: Math.round(-2 + 3 * e01(u)), a: -36 + 27 * e01(u), sx: 1 + 0.3 * u, w: 1 - 1.5 * u, f: null }) },
    'attack.startup': { ticks: 40, step: 5, keys: [[0, {}], [20, { a: -36, x: -4, w: 1.5, f: 1 }, 'out'], [32, { a: -36, x: -5, w: 1.5, f: 1 }], [40, { a: 9, x: -6, sx: 0.8, w: 1.5, f: 1 }]] },
    'attack.active': { ticks: 18, step: 3, f: (t) => ({ a: 9, sx: 1.3, w: (t / 3) % 2 ? 0 : -0.5, f: 1 }) }, 'attack.recovery': { ticks: 28, step: 4, f: (t, u) => ({ a: 360 * e01(u), f: u < 0.75 ? null : 0 }) },
  } });

// ═════════ Hạng Phụ: hai mảnh vỏ ôm ba thanh trượt như bàn tính; thanh giữa có mắt. ═════════
function clamp(px, a, s, open) { const r = spin(a); const L = 14, k = s * open; const p = (x, y) => r(x, y); px.T('ds', [[...p(-s * 6 + k, -L), 1.2], [...p(-s * 1 + k, -L - 0.5), 2], [...p(s * 0.8 + k, -L + 5), 2.5], [...p(s * 1.6 + k, 0), 3], [...p(s * 0.8 + k, L - 5), 2.5], [...p(-s * 1 + k, L + 0.5), 2], [...p(-s * 6 + k, L), 1.2]]);
  for (const y of [-8, 0, 8]) { const [x, z] = p(s * 1.4 + k, y).map(Math.round); px.R('ds1', x - 1, z - 1, 2, 2); } const [x, y] = p(-s * 7 + k, -L).map(Math.round), [u, v] = p(-s * 7 + k, L).map(Math.round); px.put(x, y, 'ds4').put(u, v, 'ds4'); }
function rail(px, a, eye, f, lit, m) {
  const r = spin(a); px.T(eye ? 'pa' : 'ds', [[...r(-6, 0), 3], [...r(6, 0), 3]], { raw: true, lift: eye ? 0 : 0.1 });
  if (!eye) { for (const x of [-4, 0, 4]) { const [u, v] = r(x, 0).map(Math.round); px.R(lit ? 'glow' : 'ds0', u - 1, v - 1, 2, 2); } return; }
  const n = a % 180 ? 90 : 0; for (let i = -5; i <= 5; i++) { const [u, v] = r(i, 0).map(Math.round); px.R('slot', u - 1, v - 1, 3, 3); } if (f === null) { const [u, v] = r(1, 0).map(Math.round); px.R('pa2', u - 1, v, 3, 1); return; } if (f > 0) for (let i = -5; i <= -5 + 10 * f; i++) { const [u, v] = r(i, 0).map(Math.round); px.put(u, v, 'dim'); } const [u, v] = r(m, 0).map(Math.round); px.R('glow', u - 1, v - 1, 2, 3);
}
beast({ key: 'enemy/enemy.hang_phu', fly: true, hitbox: [18, 30], note: 'Hai mảnh vỏ ôm ba thanh trượt như bàn tính biết bay. Thanh giữa có mắt: nó thò ra ngang là đánh ngang, cả ba dựng đứng là sắp giáng xuống.',
  order: ['cB', 'r0', 'r2', 'cF', 'r1'], base: { x: 0, y: 0, a: 0, ca: 0, open: 0, s0: 0, s1: 0, s2: 0, f: 0, lit: 0, m: 2, gap: 9, cx: 0 },
  draw(d, p) { const X = p.x, Y = p.y - 16; const c = spin(p.ca); const [ux, uy] = c(9.5, 0); d.at('cB', X - ux + p.cx, Y - uy, clamp, q(p.ca, 30), -1, q(p.open)); d.at('cF', X + ux + p.cx, Y + uy, clamp, q(p.ca, 30), 1, q(p.open)); const n = spin(p.a); [p.s0, p.s1, p.s2].forEach((s, i) => { const [x, y] = n(s, (i - 1) * p.gap); d.at(`r${i}`, X + x, Y + y, rail, q(p.a, 30), i === 1, i === 1 ? (p.f === null ? null : q(p.f, 0.25)) : 0, !!p.lit, i === 1 ? q(p.m) : 0); }); },
  anims: {
    idle: { ticks: 72, step: 8, loop: true, f: (t, u) => ({ y: Math.round(sin(u) * 1.6), s0: Math.round(sin(u + 0.1) * 1.4), s2: Math.round(-sin(u + 0.1) * 1.4), m: Math.round(2 + sin(u) * 2) }) },
    run: { ticks: 24, step: 4, loop: true, f: (t, u) => ({ y: Math.round(sin(u)), s0: 1 + Math.round(sin(u)), s1: 2 + Math.round(sin(u + 0.3)), s2: 1 + Math.round(sin(u + 0.6)), m: 4 }) },
    turn: { ticks: 20, step: 5, f: (t) => { const k = Math.min(3, Math.floor(t / 5) + 1); return { a: k * 30, ca: 0, open: k === 3 ? 1 : 2, gap: 8, lit: 1, m: 0 }; } },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, open: 3 - 2 * u, s0: -4 + 3 * u, s1: 2, s2: -3 + 2 * u, f: null }) },
    ko: { ticks: 32, step: 4, f: (t, u) => { const k = e01(u * 1.3); return { y: Math.round(2 * k), open: 2 + 3 * k, gap: 9 - 4 * k, s0: -3 * k, s1: 4 * k, s2: -1, ca: 0, f: null, cx: 0 }; } },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -1, open: 2, s0: Math.round(sin(u * 3) * 4), s1: Math.round(sin(u * 3 + 0.33) * 4), s2: Math.round(sin(u * 3 + 0.66) * 4), f: null }) },
    'attack.startup': { ticks: 40, step: 4, keys: [[0, {}], [14, { s1: -5, open: 1, f: 0.4, m: 3 }], [28, { x: -4, s1: -12, open: 2, f: 1, s0: 2, s2: 2, m: 4 }, 'out'], [40, { x: -5, s1: -13, open: 2, f: 1, s0: 2, s2: 2, m: 4, lit: 1 }]] },
    'attack.active': { ticks: 24, step: 4, f: (t, u) => ({ s1: 12 - (t / 4) % 2, s0: -3, s2: -3, cx: -3, open: 0, f: 1, m: 4, lit: 1 }) },
    'attack.recovery': { ticks: 34, step: 5, f: (t, u) => ({ s1: Math.round(10 * (1 - e01(u * 1.2))), s0: Math.round(-3 * (1 - e01(u * 1.6))), s2: Math.round(4 * Math.sin(u * 6) * (1 - u)), open: Math.round(2 * (1 - u)), y: Math.round(3 * (1 - e01(u))), f: u < 0.7 ? null : 0 }) },
    'column.startup': { ticks: 44, step: 4, f: (t, u) => { const k = Math.min(3, Math.floor(u * 6)); return { a: k * 30, gap: 8, y: -Math.round(6 * e01(u * 1.4)), open: 2 - (u > 0.7 ? 2 : 0), f: Math.min(1, u * 1.4), m: -3, lit: u > 0.6 ? 1 : 0, s0: u > 0.6 ? -3 : 0, s2: u > 0.6 ? -3 : 0, s1: u > 0.6 ? -4 : 0 }; } },
    'column.active': { ticks: 18, step: 3, f: (t, u) => ({ a: 90, gap: 8, y: 0, s0: 3, s1: 7 - (t / 3) % 2, s2: 3, open: 0, f: 1, m: 4, lit: 1 }) },
    'column.recovery': { ticks: 52, step: 6, f: (t, u) => { const b = e01(u * 2.4 - 1.4); return { a: u < 0.7 ? 90 : u < 0.8 ? 60 : u < 0.9 ? 30 : 0, gap: 8 + b, y: 2 - Math.round(2 * b), open: Math.round(4 - 4 * b), s0: Math.round(5 * (1 - b)), s1: Math.round(2 * (1 - b)), s2: Math.round(4 * (1 - b)), f: b > 0.8 ? 0 : null }; } },
  } });

// ═════════ Mẫu Lặp: ba con y hệt đứng chồng lên nhau, con trên làm trễ con dưới một nhịp. ═════════
function clone(px, sq, look, m, f, hair) {
  const rx = 6.6 + sq * 0.5, ry = 5.4 - sq * 0.5; px.E('blue', -1.4, -ry - 0.4, rx, ry); px.E('st', 0, -ry, rx, ry, { lift: 0.36 }); px.P('pa3', [-3, -2, 5, -2, 3, 0, -2, 0]);
  if (hair) px.S('st3', [0, -ry * 2, -1, -ry * 2 - 3, -3, -ry * 2 - 4]).S('st3', [1, -ry * 2, 2, -ry * 2 - 3]).put(-4, Math.round(-ry * 2 - 4), 'pa4').put(2, Math.round(-ry * 2 - 4), 'pa4');
  const y = Math.round(-ry - 0.6); px.R('slot', -3, y - 2, 8, 4).R('slot', -2, y - 3, 6, 6); if (m === 1) { px.R('pa2', -1, y, 4, 1); return; } if (f > 0) px.R('dim', -2, y - 1, Math.round(6 * f), 2); px.R('glow', -1 + look, y - 2, 2, 3);
}
const toe = (px, d) => px.R('st2', Math.round(d) - 1, -2, 4, 2).R('pa3', Math.round(d) - 1, -1, 4, 1);
const link = (px, dx, dy) => px.S('st2', [0, 0, dx, dy]).S('st1', [0, 1, dx, dy + 1]);
beast({ key: 'enemy/enemy.mau_lap', hitbox: [16, 26], note: 'Ba con giống hệt nhau chồng thành cột, con trên bắt chước con dưới nhưng trễ một nhịp. Lấy đà thì cả cột ngả ra sau, đánh thì quật thành một hàng ngang.',
  order: ['foot0', 'foot1', 'l0', 'l1', 'b0', 'b1', 'b2'], base: { x: 0, x0: 0, y0: -2, x1: 0, y1: -11, x2: 0, y2: -20, q0: 0, q1: 0, q2: 0, m: 0, f: 0, k: 1, link: 0, fs: 0, fl: 0 },
  draw(d, p) { d.at('foot0', p.x + p.x0 - 4, -Math.max(0, -p.fl), toe, q(-p.fs)); d.at('foot1', p.x + p.x0 + 3, -Math.max(0, p.fl), toe, q(p.fs)); const B = [[p.x0, p.y0, p.q0], [p.x1, p.y1, p.q1], [p.x2, p.y2, p.q2]].map((b) => b.map(Math.round)); if (p.link) for (const i of [0, 1]) d.at(`l${i}`, p.x + B[i][0], B[i][1] - 5, link, B[i + 1][0] - B[i][0], B[i + 1][1] - B[i][1]); B.forEach(([x, y, s], i) => d.at(`b${i}`, p.x + x, y, clone, s, q(p.k), p.m, p.f === null ? 0 : q(p.f, 0.34), i === 2)); },
  anims: {
    idle: { ticks: 72, step: 9, loop: true, f: (t, u) => { const w = (o) => (((u - o + 1) % 1) < 0.3 ? 1 : 0); return { q0: w(0.05), q1: w(0.2), q2: w(0.35), y1: -11 + w(0.05), y2: -20 + w(0.05) + w(0.2), k: u > 0.5 ? 2 : 1, m: u > 0.87 ? 1 : 0 }; } },
    run: { ticks: 24, step: 4, loop: true, f: (t, u) => ({ y0: -2 - Math.round(Math.abs(sin(u)) * 2), y1: -11 - Math.round(Math.abs(sin(u - 0.08)) * 2), y2: -20 - Math.round(Math.abs(sin(u - 0.16)) * 2), x0: 1, x1: Math.round(sin(u - 0.1) * 1.4), x2: -1 + Math.round(sin(u - 0.2) * 1.8), fs: sin(u) * 3, fl: Math.round(sin(u + 0.25) * 2) }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -2, x1: -4 + 4 * u, x2: -9 + 8 * u, y2: -18, m: 1 }) },
    ko: { ticks: 32, step: 4, f: (t, u) => { const k = e01(u * 1.2); return { x0: 0, y0: -1 + k, x1: -4 - 8 * k, y1: -11 + 11 * k * k, x2: -2 + 14 * k, y2: -20 + 20 * k * k, q0: 2 * k, q1: 2 * k, q2: 2 * k, m: 1, fs: 2 }; } },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -1, x1: sin(u * 2) * 2, x2: sin(u * 2 - 0.15) * 5, m: 1 }) },
    split: { ticks: 36, step: 4, f: (t, u) => { const k = e01(u * 1.1); return { x0: 0, x1: -13 * k, x2: 13 * k, y1: -11 + 11 * k - 5 * Math.sin(k * Math.PI), y2: -20 + 20 * k - 4 * Math.sin(k * Math.PI), y0: -2, link: u > 0.15 && u < 0.85 ? 1 : 0, f: u, k: 1, q0: u < 0.3 ? 1 : 0 }; } },
    'attack.startup': { ticks: 38, step: 4, keys: [[0, {}], [10, { x1: -2, x2: -5, y2: -19, f: 0.34, q0: 1 }], [24, { x: -3, x1: -8, y1: -11, x2: -17, y2: -16, f: 1, q0: 2, link: 1, k: 3, fs: 3 }, 'out'], [38, { x: -4, x1: -9, y1: -11, x2: -19, y2: -15, f: 1, q0: 2, link: 1, k: 3, fs: 3 }]] },
    'attack.active': { ticks: 4, step: 2, keys: [[0, { x: 1, x0: 0, x1: 15, y1: -9, x2: 29, y2: -10, f: 1, link: 1, k: 3, fs: 3 }], [4, { x: 2, x0: 0, x1: 16, y1: -6, x2: 32, y2: -5, f: 1, link: 1, k: 3, fs: 3 }]], events: [{ t: 0, life: 4, kind: 'slash', c: 'st4', x: 0, y: -8, r: 40, a0: -80, a1: 4, w: 5 }] },
    'attack.recovery': { ticks: 30, step: 5, keys: [[0, { x: 1, x1: 14, y1: -2, x2: 28, y2: 0, link: 1, m: 1, q2: 2, q1: 1 }], [12, { x: 1, x1: 12, y1: -2, x2: 24, y2: 0, link: 1, m: 1, q2: 1 }], [22, { x1: 5, y1: -9, x2: 10, y2: -14, link: 1 }], [30, {}]] },
  } });
/** Bản sao mờ: chỉ còn một con, kiễng chân, mào dựng cao cho bằng bạn. */
function lone(px, sq, m, f, nk) { if (nk > 0) px.T('st', [[-nk, 0, 2.4], [0, 0, 3]], { lift: -0.1 }); const t = new Array(1); px.S('st2', [-1, -9 + sq, -3, -14 + sq, -6, -15 + sq]).S('st3', [1, -9 + sq, 1, -15 + sq]).S('st3', [2, -9 + sq, 4, -13 + sq]); px.R('pa3', -7, -16 + sq, 2, 2).R('pa3', 0, -17 + sq, 2, 2).R('pa3', 4, -14 + sq, 2, 2); clone(px, sq, 1, m, f, false); }
const stilt = (px, d) => px.S('st2', [0, -5, d, -1]).S('st3', [1, -5, d + 1, -1]).R('pa3', d - 1, -1, 4, 1);
beast({ key: 'enemy/enemy.mau_lap.small', hitbox: [11, 19], note: 'Bản sao tách ra: chỉ còn một con, kiễng chân và dựng mào cho cao bằng cả cột.',
  order: ['foot0', 'foot1', 'b'], base: { x: 0, y: 0, sq: 0, m: 0, f: 0, nk: 0, fs: 0, fl: 0, hx: 0 }, draw(d, p) { d.at('foot0', p.x - 3, -Math.max(0, -p.fl), stilt, Math.round(-p.fs)); d.at('foot1', p.x + 2, -Math.max(0, p.fl), stilt, Math.round(p.fs)); d.at('b', p.x + p.hx, p.y - 4, lone, q(p.sq), p.m, q(p.f, 0.34), q(p.nk)); },
  anims: {
    idle: { ticks: 48, step: 12, loop: true, f: (t, u) => ({ sq: u > 0.4 && u < 0.8 ? 1 : 0, m: u > 0.7 ? 1 : 0 }) }, run: { ticks: 16, step: 4, loop: true, f: (t, u) => ({ y: -Math.round(Math.abs(sin(u)) * 2), fs: sin(u) * 3, fl: Math.round(sin(u + 0.25) * 2) }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, sq: 1, m: 1 }) }, ko: { ticks: 24, step: 4, f: (t, u) => ({ y: Math.round(4 * e01(u)), sq: Math.round(3 * e01(u)), m: 1, fs: 5 * u }) },
    'attack.startup': { ticks: 38, step: 5, keys: [[0, {}], [24, { x: -5, sq: 2, f: 1, fs: 3 }, 'out'], [38, { x: -6, sq: 2, f: 1, fs: 3 }]] }, 'attack.active': { ticks: 4, step: 2, f: () => ({ x: 3, hx: 14, nk: 13, f: 1, fs: 3 }) },
    'attack.recovery': { ticks: 30, step: 5, keys: [[0, { x: 2, hx: 12, nk: 11, m: 1, y: 2 }], [14, { x: 1, hx: 7, nk: 6, m: 1, y: 2 }], [30, {}]] },
  } });
