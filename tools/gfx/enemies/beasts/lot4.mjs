import { beast, sin, q, trace } from './kit.mjs';
const D = Math.PI / 180;
const e01 = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

// ═════════ Rùa Tổng Riêng: mai là chồng tấm, tấm sau nhỏ hơn tấm trước, xếp mãi không quá một chiều cao. ═════════
function plate(px, w, h, k, lit) {
  for (let y = 0; y < h; y++) { const i = y === 0 ? 2 : y === 1 ? 1 : y === h - 1 ? 1 : 0; const c = y === 0 ? 'gt4' : y === 1 ? 'gt3' : y < h - 1 ? 'gt2' : 'gt1'; px.R(c, -w + i, y - h, (w - i) * 2, 1); }
  px.R('gt1', w - 3, -h + 2, 2, h - 2).R('gt3', -w + 1, -h + 2, 1, Math.max(0, h - 3)); const n = k; for (let i = 0; i < n; i++) { const x = Math.round(-w + ((i + 0.5) * 2 * w) / n); px.R('gt1', x - 3, -h + 2, 1, h - 3).R('gt3', x - 2, -h + 2, 3, 1); }
  px.R('slot', -w + 2, 0, w * 2 - 4, 2); if (lit > 0) px.R(lit >= 1 ? 'glow' : 'dim', -w + 3, 0, Math.max(3, Math.round((w * 2 - 6) * lit)), 1); else if (lit === 0) px.R('glow', -w + 3, 0, 3, 1);
}
function shellBase(px) {
  for (let y = -10; y < 0; y++) { const w = [16, 19, 21, 22, 23, 24, 24, 24, 23, 21][y + 10]; px.R(y < -8 ? 'gt4' : y < -6 ? 'gt3' : y < -3 ? 'gt2' : 'gt1', -w, y, w * 2, 1); }
  for (let i = 0; i < 6; i++) { const x = -21 + i * 8; px.P('gt1', [x, -7, x + 6, -7, x + 5, -3, x + 1, -3]).P('gt3', [x + 1, -6, x + 6, -6, x + 5, -4, x + 2, -4]).S('gt4', [x + 1, -6, x + 4, -6]); } px.R('gt4', -24, -2, 47, 1).R('gt0', -21, -1, 42, 1);
}
function tortoise(px, nx, ny, m, jaw) { // cổ từ (0,0) tới đầu (nx, ny)
  px.T('st', [[-6, 2, 4.6], [nx * 0.45, ny * 0.3 + 1.5, 4], [nx, ny, 4]], { lift: 0.05 }); for (let i = 1; i < 4; i++) { const x = Math.round((nx * i) / 4), y = Math.round((ny * i) / 4 + 1); px.S('st1', [x, y - 1, x + 1, y + 2], { clip: true }); }
  px.E('st', nx + 3, ny - 1, 7, 5.4, { lift: 0.14 }); const X = Math.round(nx), Y = Math.round(ny); if (jaw > 0) px.P('slot', [X + 4, Y + 1, X + 11, Y - 1, X + 10, Y + 2 + jaw, X + 4, Y + 3]); px.P('pa3', [X + 6, Y - 3, X + 11, Y - 2, X + 12, Y + 2, X + 8, Y + 1]).P('pa2', [X + 4, Y + 2 + jaw, X + 10, Y + 2 + jaw, X + 8, Y + 4 + jaw, X + 3, Y + 4 + jaw]).S('st0', [X + 5, Y + 1, X + 8, Y + 1]);
  px.R('slot', X + 2, Y - 4, 5, 4); if (m === 1) px.R('st3', X + 2, Y - 3, 5, 1); else px.R('glow', X + 4, Y - 3, 2, 2).R('st3', X + 1, Y - 5, 6, 1).R('st4', X + 2, Y - 4, 4, m === 2 ? 1 : 0); px.P('pa3', [X - 2, Y + 4, X + 3, Y + 4, X + 1, Y + 9]).S('pa1', [X, Y + 5, X + 1, Y + 7]);
}
const pillar = (px, back, dx, h) => { px.T('st', [[0, -h, 4.6], [dx, -3, 4.4]], { lift: back ? -0.3 : 0.05 }); px.cut((_, y) => y >= 0); if (!back) for (const i of [-3, 0, 3]) px.R('pa4', Math.round(dx) + i, -2, 2, 2); else px.R('st1', Math.round(dx) - 4, -1, 8, 1); };
const stub = (px, w) => px.T('st', [[4, 0, 2.6], [-2, 1 + w, 1.6], [-6, w, 0.6]]);
beast({ key: 'enemy/mini.rua_tong', hitbox: [44, 34], note: 'Rùa già cõng chồng mai: tấm sau nhỏ hơn tấm trước. Mỗi lần dậm, các tấm bung khỏi nhau rồi sập xuống; khe giữa các tấm sáng dần từ dưới lên.',
  order: ['stub', 'foot0', 'foot1', 'head', 'foot2', 'foot3', 'base', 'p0', 'p1', 'p2'], base: { x: 0, y: 0, nx: 14, ny: -4, m: 2, jaw: 0, f: 0, gap: 0, dx: [0, 0, 0], sp: 0, run: 0, ph: 0, tail: 0, lh: 0, fl: 0, flat: 0 },
  draw(d, p) {
    const w = (o) => (p.run ? sin(p.ph + o) * 3 : 0), up = (o) => (p.run ? Math.max(0, sin(p.ph + o + 0.25)) * 3 : 0); const Y = p.y - 7 + p.flat;
    d.at('stub', p.x - 22, Y - 4, stub, q(p.tail)); [[-12, 1, 0.5], [9, 1, 0], [-17, 0, 0], [15, 0, 0.5]].forEach(([x, b, o], i) => d.at(`foot${i}`, p.x + x, -up(o) + p.y * 0.8 - (i % 2 ? p.lh : 0), pillar, !!b, q(w(o) + (x > 0 ? p.sp : -p.sp)), 8));
    d.at('head', p.x + 19, Y - 7, tortoise, q(p.nx), q(p.ny), p.m, q(p.jaw)); d.at('base', p.x, Y, shellBase); let y = Y - 10; [[20, 6, 4], [15, 6, 3], [9, 6, 2]].forEach(([W, h, k], i) => { y -= 1 + p.gap; const l = p.f === null ? -1 : q(Math.max(0, Math.min(1, p.f * 3 - i)), 0.34); d.at(`p${i}`, p.x + (p.dx[i] ?? 0), y, plate, W, h, k, l); y -= h; }); },
  anims: {
    idle: { ticks: 96, step: 12, loop: true, f: (t, u) => ({ ny: -4 + (u > 0.4 && u < 0.9 ? 1 : 0), m: u > 0.86 ? 1 : 2, dx: [0, 0, 0], tail: Math.round(sin(u) * 2), gap: u > 0.5 ? 0 : 0.34 }) },
    run: { ticks: 40, step: 5, loop: true, f: (t, u) => ({ run: 1, ph: u, y: -Math.round(Math.abs(sin(u))), nx: 14 + Math.round(sin(u * 2)), ny: -4 + Math.round(sin(u * 2 + 0.2)), dx: [0, Math.round(sin(u - 0.1)), Math.round(sin(u - 0.2) * 1.6)] }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, nx: 9, ny: -8 + 3 * u, m: 1, dx: mix([-2, -4, -7], [0, 0, -1], u), f: null, jaw: 1 }) },
    ko: { ticks: 40, step: 5, f: (t, u) => { const k = e01(u * 1.3); return { nx: 14 + 2 * k, ny: -4 + 8 * k, m: 1, flat: 5 * k, sp: 4 * k, dx: [-2 * k, 4 * k, -7 * k], f: null, jaw: k > 0.6 ? 1 : 0, tail: 3 * k }; } },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -2, nx: 12, ny: 2 + Math.round(sin(u * 2) * 2), m: 1, jaw: 1, f: null, dx: [Math.round(sin(u * 2)), Math.round(sin(u * 2 - 0.1) * 3), Math.round(sin(u * 2 - 0.2) * 5)] }) },
    'attack.startup': { ticks: 44, step: 4, keys: [[0, { d1: 0 }], [16, { nx: 8, ny: -5, x: -2, m: 2, f: 0.4 }], [30, { x: -5, nx: -1, ny: -2, f: 1, jaw: 1, sp: 2 }, 'out'], [44, { x: -7, nx: -3, ny: -2, f: 1, jaw: 1, sp: 2 }]] },
    'attack.active': { ticks: 5, step: 2, keys: [[0, { x: 5, nx: 21, ny: -4, f: 1, jaw: 2, sp: 2 }], [5, { x: 6, nx: 23, ny: -4, f: 1, jaw: 0, sp: 2 }]], events: [{ t: 0, life: 5, kind: 'dust', c: 'gt4', x: -10, y: 0, n: 6, dir: -1 }] },
    'attack.recovery': { ticks: 40, step: 5, keys: [[0, { x: 6, nx: 22, ny: 0, f: null, m: 1, sp: 2 }], [16, { x: 4, nx: 20, ny: 5, f: null, m: 1, sp: 1 }], [30, { x: 1, nx: 16, ny: 0, f: null }], [40, {}]] },
    'stomp.startup': { ticks: 50, step: 5, f: (t, u) => { const k = e01(u * 1.7); return { y: -Math.round(5 * k), lh: 4 * k, gap: Math.round(3 * e01(u * 1.7 - 0.4)), nx: 13, ny: -4 - 6 * k, f: Math.min(1, u * 1.3), sp: 1, m: 2, x: -2 * k }; } },
    'stomp.active': { ticks: 8, step: 2, f: (t, u) => ({ flat: u < 0.4 ? 3 : 2, gap: 0, nx: 15, ny: 1, f: 1, sp: 4, m: 1, x: 0 }), events: [{ t: 0, life: 8, kind: 'dust', c: 'gt4', x: 22, y: 0, n: 6, dir: 1 }, { t: 0, life: 8, kind: 'dust', c: 'gt4', x: -22, y: 0, n: 6, dir: -1 }] },
    'stomp.recovery': { ticks: 30, step: 5, f: (t, u) => ({ flat: Math.round(2 * (1 - e01(u * 1.4))), nx: 15, ny: Math.round(2 - 6 * e01(u)), f: null, sp: Math.round(4 * (1 - u)), m: u < 0.7 ? 1 : 2, dx: [0, Math.round(sin(u * 2) * 1.5 * (1 - u)), Math.round(sin(u * 2 - 0.1) * 3 * (1 - u))] }) },
    rest: { ticks: 60, step: 10, loop: true, f: (t, u) => ({ nx: 16, ny: 5 + Math.round(sin(u)), flat: 5, sp: 5, m: 1, jaw: 1, f: null, dx: [0, 2, -3] }) },
  } });

// ═════════ Bạch Tuộc Ba Trạng Thái: ba nhóm tua ba dáng; nhóm nào sáng khe thì nhóm ấy sắp ra tay. ═════════
function mantle(px, sx, sy, f, m, lx) {
  const rx = 13.6 + sx, ry = 12.4 - sy; px.T('xs', [[-7, -ry * 1.15, rx * 0.5], [-3, -ry, rx * 0.86], [1, -ry * 0.55, rx * 0.9], [2, 0, rx * 0.72]], { lift: 0.02 });
  for (const [x, y, r] of [[-10, -ry * 1.4, 2], [-4, -ry * 1.62, 1.6], [-13, -ry * 0.8, 1.5], [3, -ry * 1.4, 1.2]]) px.E('xs1', x, y, r + 0.6, r, { clip: true }).E('xs2', x - 0.4, y - 0.5, r, r * 0.6, { clip: true });
  const y = -4; px.R('slot', -9, y - 2, 21, 6).R('slot', -7, y - 3, 17, 8); if (f > 0) px.R('dim', -7, y + 3, Math.round(17 * f), 1);
  if (m === 1) px.R('pa2', -5, y, 5, 1).R('pa2', 4, y, 5, 1); else if (m === 2) px.S('pa2', [-5, y + 1, -3, y - 1, 0, y + 1]).S('pa2', [4, y + 1, 6, y - 1, 8, y + 1]); else { px.R('pa4', -5 + lx, y - 2, 5, 5).R('pa4', 4 + lx, y - 2, 5, 5).R('eyeD', -3 + lx, y - 1, 2, 3).R('eyeD', 6 + lx, y - 1, 2, 3); if (m === 3) px.P('slot', [-6 + lx, y - 3, 1 + lx, y - 3, 1 + lx, y]).P('slot', [4 + lx, y, 4 + lx, y - 3, 10 + lx, y - 3]); }
}
/** Tua: đường pts, đầu mút kiểu tip; on = phần khe sáng (null: không có khe). */
function arm(px, pts, r0, tip, on, back) {
  const n = pts.length - 1; const P = pts.map(([x, y], i) => [x, y, r0 * (1 - (i / n) * 0.5)]); px.T('xs', P, { lift: back ? -0.28 : 0 }); const [ex, ey] = pts[n], [bx, by] = pts[n - 1]; const l = Math.hypot(ex - bx, ey - by) || 1, u = [(ex - bx) / l, (ey - by) / l];
  if (tip === 'club') { px.T('xs', [[ex - u[0] * 2, ey - u[1] * 2, 2.4], [ex + u[0] * 3, ey + u[1] * 3, 4.2], [ex + u[0] * 8, ey + u[1] * 8, 1]], { lift: 0.1 }); for (const k of [1, 4]) px.R('rose', Math.round(ex + u[0] * k - u[1] * 1.6) - 1, Math.round(ey + u[1] * k + u[0] * 1.6) - 1, 2, 2); }
  if (tip === 'fin') px.P('xs3', [ex - u[0] * 4, ey - 1.6, ex + u[0] * 6, ey + 1.4, ex - u[0] * 4, ey + 2.4]).P('xs1', [ex - u[0] * 4, ey + 1, ex + u[0] * 6, ey + 1.6, ex - u[0] * 4, ey + 2.6]);
  if (tip === 'drop') px.T('xs', [[ex, ey - 2, 1.4], [ex, ey, 2.4], [ex, ey + 1, 1.6]]);
  if (on === null) return; const line = trace(pts.flat()); const s = Math.floor(line.length * 0.22), e = Math.floor(line.length * 0.86); for (let i = s; i < e; i++) { const [x, y] = line[i]; px.R('slot', x - 1, y - 1, 2, 2, { clip: true }); } if (on > 0) for (let i = s; i < s + (e - s) * on; i++) { const [x, y] = line[i]; px.R(on >= 1 ? 'glow' : 'dim', x - 1, y - 1, 1, 2, { clip: true }); }
}
const Q = (a) => a.map(([x, y]) => [q(x), q(y)]);
{
  const A = [[0, 0], [8, 2], [14, -6], [13, -16]], Bb = [[0, 0], [-7, 7], [-14, 9], [-21, 9]], Bf = [[0, 0], [7, 7], [14, 9], [21, 9]];
  const B0 = { x: 0, y: 0, my: 0, sx: 0, sy: 0, f: 0, m: 0, lx: 0, A, Bb, Bf, c: [0, 0, 0], ln: 10, oa: 0, ob: 0, oc: 0, ph: 0, wob: 0 };
  beast({ key: 'enemy/mini.xich_ba', hitbox: [36, 36], note: 'Bạch tuộc có ba nhóm tua ba dáng: một tua chùy giơ chéo, hai tua vây bò ngang, ba tua giọt đứng thẳng. Chỉ nhóm có khe đang sáng mới sắp đánh.',
    order: ['bb', 'c0', 'c2', 'c1', 'bf', 'mantle', 'arm'], base: B0,
    draw(d, p) { const X = p.x, Y = p.y - 11; const o = (v) => (p.f === null ? null : q(v, 0.34)); const W = (pts, k) => Q(pts.map(([x, y], i) => [x + sin(p.ph + i * 0.2 + k) * p.wob * (i / 3), y + (i === 3 && k < 1 ? sin(p.ph + k) * p.wob * 0.5 : 0)])); d.at('bb', X - 8, Y, arm, W(p.Bb, 0.5), 3.4, 'fin', o(p.ob), true); d.at('bf', X + 8, Y, arm, W(p.Bf, 0.2), 3.4, 'fin', o(p.ob), false); [-6, 0, 6].forEach((x, i) => d.at(`c${i}`, X + x, Y + p.my * 0.5, arm, Q([[0, 0], [p.c[i] * 0.5, p.ln * 0.4], [p.c[i], p.ln * 0.75], [p.c[i], p.ln]]), 3, 'drop', o(p.oc), i !== 1)); d.at('mantle', X, Y - 5 + p.my, mantle, q(p.sx), q(p.sy), p.f === null ? 0 : q(p.f, 0.25), p.m, q(p.lx)); d.at('arm', X + 11, Y - 5 + p.my * 0.7, arm, W(p.A, 1), 3.6, 'club', o(p.oa), false); },
    anims: {
      idle: { ticks: 96, step: 12, loop: true, f: (t, u) => ({ ph: u, wob: 1.6, my: u > 0.4 && u < 0.9 ? 1 : 0, sx: u > 0.4 && u < 0.9 ? 1 : 0, sy: u > 0.4 && u < 0.9 ? 1 : 0, m: u > 0.87 ? 1 : 0, lx: u > 0.5 ? 1 : 0 }) },
      run: { ticks: 32, step: 4, loop: true, f: (t, u) => ({ ph: u, wob: 2.4, my: -Math.round(Math.abs(sin(u)) * 2), c: [sin(u) * 3, sin(u + 0.33) * 3, sin(u + 0.66) * 3], lx: 1, Bb: [[0, 0], [-7, 7], [-13 + sin(u) * 3, 9], [-20 + sin(u) * 4, 9]], Bf: [[0, 0], [7, 7], [13 - sin(u) * 3, 9], [20 - sin(u) * 4, 9]] }) },
      hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, sx: -1, sy: -2, m: 2, f: null, A: [[0, 0], [5, 4], [12, 4], [18, 0]], c: [-3, -3, -3] }) },
      ko: { ticks: 40, step: 5, f: (t, u) => { const k = e01(u * 1.3); return { m: 1, f: null, my: 9 * k, sx: 4 * k, sy: 4 * k, ln: 10 - 3 * k, A: [[0, 0], [8, 2 + 6 * k], [14 + 2 * k, -6 + 18 * k], [13 + 10 * k, -16 + 29 * k]], Bb: [[0, 0], [-8, 8], [-16, 9], [-22 - 3 * k, 9]], Bf: [[0, 0], [8, 8], [16, 9], [22 + 2 * k, 9]] }; } },
      stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -1, ph: u * 2, wob: 3, m: 2, f: null, my: 2, sy: 1, A: [[0, 0], [7, 5], [13, 8], [17, 12]] }) },
      'attack.startup': { ticks: 38, step: 4, f: (t, u) => { const k = e01(u * 1.7); return { x: -5 * k, my: Math.round(2 * k), sy: Math.round(k), f: Math.min(1, u * 1.35), oa: Math.min(1, u * 1.35), m: 3, A: [mix(A[0], [0, 0], k), mix(A[1], [2, -10], k), mix(A[2], [-12, -24], k), mix(A[3], [-26, -22], k)] }; } },
      'attack.active': { ticks: 5, step: 2, f: (t, u) => ({ x: 4, my: 1, f: 1, oa: 1, m: 3, lx: 1, A: u < 0.3 ? [[0, 0], [12, -9], [24, -8], [33, -1]] : [[0, 0], [12, -4], [24, -3], [33, 3]] }), events: [{ t: 0, life: 5, kind: 'slash', c: 'xs4', x: 8, y: -18, r: 46, a0: -100, a1: 8, w: 7 }] },
      'attack.recovery': { ticks: 34, step: 5, f: (t, u) => { const k = e01(u * 1.6 - 0.6); return { x: 3 * (1 - k), my: 2 - Math.round(2 * k), m: u < 0.7 ? 1 : 0, f: u < 0.75 ? null : 0, A: mix2([[0, 0], [10, 6], [20, 13], [30, 13]], A, k) }; } },
      'row.startup': { ticks: 54, step: 6, f: (t, u) => { const k = e01(u * 1.6); return { my: Math.round(3 * k), sx: 2 * k, sy: 2 * k, f: Math.min(1, u * 1.3), ob: Math.min(1, u * 1.3), m: 3, Bb: mix2(Bb, [[0, 0], [-9, 2], [-13, -5], [-6, -8]], k), Bf: mix2(Bf, [[0, 0], [9, 2], [13, -5], [7, -8]], k), A: mix2(A, [[0, 0], [5, 3], [6, -3], [2, -6]], k) }; } },
      'row.active': { ticks: 8, step: 2, f: (t, u) => { const e = 34 + 4 * u; return { my: 5, sx: 3, sy: 3, f: 1, ob: 1, m: 3, Bb: [[0, 0], [-10, 7], [-22, 9], [-e, 9]], Bf: [[0, 0], [10, 7], [22, 9], [e, 9]], A: [[0, 0], [5, 3], [9, -2], [9, -8]] }; }, events: [{ t: 0, life: 8, kind: 'dust', c: 'xs4', x: 36, y: 0, n: 5, dir: 1 }, { t: 0, life: 8, kind: 'dust', c: 'xs4', x: -36, y: 0, n: 5, dir: -1 }] },
      'row.recovery': { ticks: 32, step: 5, f: (t, u) => { const k = e01(u * 1.6 - 0.5); return { my: Math.round(4 - 4 * k), sx: 2 - 2 * k, sy: 3 - 3 * k, m: u < 0.7 ? 1 : 0, f: u < 0.75 ? null : 0, Bb: mix2([[0, 0], [-10, 7], [-20, 9], [-32, 9]], Bb, k), Bf: mix2([[0, 0], [10, 7], [20, 9], [32, 9]], Bf, k) }; } },
      'column.startup': { ticks: 50, step: 5, f: (t, u) => { const k = e01(u * 1.6); return { my: -Math.round(8 * k), sx: -2 * k, sy: -3 * k, f: Math.min(1, u * 1.3), oc: Math.min(1, u * 1.3), m: 3, ln: 10 - 2 * k, c: [-4 * k, 0, 4 * k], A: mix2(A, [[0, 0], [4, -8], [5, -16], [2, -22]], k), Bb: mix2(Bb, [[0, 0], [-6, 5], [-9, 9], [-15, 9]], k), Bf: mix2(Bf, [[0, 0], [6, 5], [9, 9], [15, 9]], k) }; } },
      'column.active': { ticks: 8, step: 2, f: (t, u) => ({ my: 5, sx: 3, sy: 4, f: 1, oc: 1, m: 3, ln: 10, c: [-5, 0, 5], A: [[0, 0], [6, 4], [13, 6], [18, 11]], Bb: [[0, 0], [-8, 4], [-16, -2], [-20, -9]], Bf: [[0, 0], [8, 4], [16, -2], [20, -9]] }), events: [{ t: 0, life: 8, kind: 'dust', c: 'xs4', x: 8, y: 0, n: 5, dir: 1 }, { t: 0, life: 8, kind: 'dust', c: 'xs4', x: -8, y: 0, n: 5, dir: -1 }] },
      'column.recovery': { ticks: 32, step: 5, f: (t, u) => { const k = e01(u * 1.6 - 0.5); return { my: Math.round(4 - 4 * k), sy: 3 - 3 * k, sx: 2 - 2 * k, m: u < 0.7 ? 1 : 0, f: u < 0.75 ? null : 0, A: mix2([[0, 0], [6, 4], [13, 6], [18, 11]], A, k) }; } },
      rest: { ticks: 60, step: 10, loop: true, f: (t, u) => ({ my: 7 + Math.round(sin(u)), sx: 3, sy: 3, m: 1, f: null, ln: 8, A: [[0, 0], [8, 6], [15, 10], [22, 12]] }) },
    } });
}
function mix2(a, b, k) { return a.map((p, i) => mix(p, b[i], k)); }

// ═════════ Tiếp Tuyến: cá mũi kiếm cuộn mình thành vòng, mũi kiếm chỉ chạm vòng ở đúng một chỗ. ═════════
/** a: góc quay cả thân (0 = mũi kiếm nằm ngang trên đỉnh vòng). R: bán kính vòng. */
function coil(px, a, R, sq, band, f, m, sail) {
  const pts = []; const N = 26, T0 = -90 - 480; for (let i = 0; i <= N; i++) { const u = i / N, th = (T0 + 480 * u + a) * D, r = R * (0.16 + 0.84 * Math.min(1, u * 1.75)); pts.push([Math.cos(th) * r, Math.sin(th) * r * sq, 0.8 + 4.3 * Math.min(1, u * 1.35)]); }
  const rot = (x, y) => [x * Math.cos(a * D) - y * Math.sin(a * D), (x * Math.sin(a * D) + y * Math.cos(a * D))];
  for (let i = 9; i < N; i += 2) { const [x, y, w] = pts[i], [x2, y2] = pts[i + 1]; const l = Math.hypot(x, y) || 1, o = [x / l, y / l], h = (w + 1.5 + sail * (2 + 3.4 * Math.sin(((i - 9) / (N - 9)) * Math.PI))); px.P(i % 4 === 1 ? 'gt1' : 'st2', [x, y, x + o[0] * h - (x2 - x) * 1.1, y + o[1] * h - (y2 - y) * 1.1, x2 + (x2 - x), y2 + (y2 - y)]); }
  const [hx, hy] = pts[N]; const H = (x, y) => { const [u, v] = rot(x, y); return [hx + u, hy + v]; };
  px.P('pa2', [...H(5, -1.8), ...H(37, 0.2), ...H(5, 2)]).P('pa4', [...H(5, -1.8), ...H(37, 0.2), ...H(5, 0.2)]).S('st1', [...H(6, 2), ...H(24, 1.2)]);
  px.T('gt', pts, { raw: true }); pts.forEach(([x, y, w], i) => { if (i > 4 && i < N - 2 && (i + band) % 4 === 0) { const l = Math.hypot(x, y) || 1; px.S('gt1', [x - (x / l) * w * 0.9, y - (y / l) * w * 0.9, x + (x / l) * w * 0.1, y + (y / l) * w * 0.1], { clip: true }); } });
  const mid = pts.slice(5, N - 1).flatMap(([x, y]) => [x, y]); const line = trace(mid); for (const [x, y] of line) px.put(x, y, 'slot'); if (f !== null && f > 0) line.slice(0, Math.round(line.length * f)).forEach(([x, y]) => px.put(x, y, 'glow'));
  px.T('gt', [[...H(-3, 0.4), 4.8], [...H(3, 0.4), 4.2], [...H(8, 0.2), 2]], { raw: true, lift: 0.1 }); px.S('gt0', [...H(3, 2.4), ...H(8, 1.4)]); const [ex, ey] = H(2, -1).map(Math.round); px.R('slot', ex - 1, ey - 1, 4, 4); if (m) px.R('gt4', ex - 1, ey, 4, 1); else px.R('glow', ex + 1, ey, 2, 2); px.P('rose', [...H(-4, 0), ...H(-2, 3.6), ...H(-7, 4)]);
}
beast({ key: 'enemy/mini.tiep_tuyen', fly: true, hitbox: [26, 38], note: 'Cá mũi kiếm cuộn tròn: thân là vòng, mũi kiếm là đường thẳng chạm vòng đúng một điểm. Muốn đổi hướng thì cả vòng xoay tới góc mới rồi dừng lại.',
  order: ['coil'], base: { x: 0, y: 0, a: 0, R: 11.5, sq: 1, b: 0, f: 0, m: 0, s: 1 }, draw(d, p) { d.at('coil', p.x - 2, p.y - 18, coil, q(p.a, 10), q(p.R, 0.5), q(p.sq, 0.1), ((Math.round(p.b) % 4) + 4) % 4, p.f === null ? null : q(p.f, 0.2), p.m, q(p.s, 0.5)); },
  anims: {
    idle: { ticks: 72, step: 9, loop: true, f: (t, u) => ({ y: Math.round(sin(u) * 2), b: Math.floor(u * 4), s: u > 0.5 ? 0.5 : 1, m: u > 0.87 ? 1 : 0 }) },
    run: { ticks: 32, step: 4, loop: true, f: (t, u) => ({ y: Math.round(sin(u) * 1.6), a: 10, b: Math.floor(u * 8) }) },
    turn: { ticks: 24, step: 4, f: (t, u) => ({ a: -80 + 80 * e01(u * 1.6), b: u < 0.6 ? Math.floor(t / 4) : 0, R: 11, f: Math.min(1, u * 1.5) }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -4 + 3 * u, a: -40 + 30 * u, R: 12.5, m: 1, f: null, s: 0 }) },
    ko: { ticks: 40, step: 5, f: (t, u) => { const k = e01(u * 1.2); return { y: Math.round(9 * k), a: 30 * k, sq: 1 - 0.5 * k, R: 11.5 + 2 * k, m: 1, f: null, s: 0, b: Math.floor(u * 3) }; } },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -2, a: 30 + Math.round(sin(u * 2)) * 20, y: Math.round(sin(u * 2) * 2), m: 1, f: null, s: 0 }) },
    rest: { ticks: 64, step: 8, loop: true, f: (t, u) => ({ y: 7 + Math.round(sin(u)), a: 30, sq: u > 0.5 ? 0.7 : 0.6, R: 12.5, m: 1, f: null, s: 0 }) },
    'attack.startup': { ticks: 46, step: 4, keys: [[0, {}], [12, { a: -30, x: -2, f: 0.3 }], [26, { a: -30, x: -5, R: 10, f: 0.8, b: 3 }, 'out'], [36, { a: 0, x: -7, R: 9, f: 1, s: 1.5, b: 4 }], [46, { a: 0, x: -8, R: 9, f: 1, s: 1.5, b: 4 }]] },
    'attack.active': { ticks: 34, step: 2, f: (t) => ({ a: 0, x: 2, R: 11, f: 1, b: Math.floor(t / 2), s: 0 }) },
    'attack.recovery': { ticks: 6, step: 3, f: (t, u) => ({ a: 10 - 10 * u, x: 1, m: 1, f: null, R: 12, s: 0.5 }) },
  } });

// ═════════ Khử Gauss: hà mã béo bị cắt thành bốn hàng; mõm lùi dần theo bậc thang như ma trận đã khử. ═════════
/** Hàng i (1 dưới cùng): 1 hàm dưới có nanh, 2 mõm trên có lỗ mũi, 3 mắt, 4 trán và tai. Mép trái theo đường mông, mép phải bo tròn. */
function slab(px, w, kind, lit, m) {
  const h = 9, L = [[1, 0, 0, 0, 0, 0, 0, 1, 3], [0, 0, 0, 0, 0, 0, 0, 0, 0], [3, 2, 1, 1, 0, 0, 0, 0, 0], [9, 6, 4, 3, 2, 1, 1, 0, 0]][kind - 1], R = [[1, 0, 0, 0, 0, 0, 1, 2, 4], [4, 2, 1, 0, 0, 0, 0, 0, 1], [3, 2, 1, 1, 0, 0, 0, 0, 0], [4, 2, 1, 1, 0, 0, 0, 0, 0]][kind - 1];
  const base = [1.1, 1.6, 2.1, 2.7][kind - 1];
  for (let j = 0; j < h; j++) for (let x = L[j]; x < w - R[j]; x++) { const u = x / w; let t = base + 0.9 - j * 0.16 - Math.max(0, u - 0.8) * 3 - Math.max(0, 0.14 - u) * 4; if (j === 0) t += 0.9; if (j === h - 1) t = 0; px.put(x, j - h, `ds${Math.max(j === h - 1 ? 0 : 1, Math.min(4, Math.round(t)))}`); }
  if (lit) px.R(lit === 2 ? 'glow' : 'dim', 5, -4, w - (kind === 3 ? 20 : 12), 1);
  if (kind === 1) { px.R('slot', w - 17, -h, 16, 2).R('rose', w - 15, -h + 1, 11, 1); for (const [x, n] of [[w - 12, 4], [w - 5, 6]]) px.P('pa4', [x, -h + 2, x + 0.5, -h - n + 1, x + 3, -h + 2]).R('pa2', x + 2, -h + 1, 1, 1); }
  if (kind === 2) { px.E('ds3', w - 5, -h + 0.5, 3.4, 2.4).R('slot', w - 6, -h - 1, 3, 2).put(w - 6, -h - 2, 'ds4').put(w - 4, -h - 2, 'ds4'); for (const [x, y] of [[w - 12, -4], [w - 9, -3], [w - 6, -4]]) px.put(x, y, 'ds1'); }
  if (kind === 3) { const x = w - 11; px.R('rose', x + 1, -3, 4, 1); px.R('slot', x, -h + 1, 7, 5).put(x, -h + 1, 'ds3').put(x + 6, -h + 1, 'ds3'); if (m === 1) px.R('ds4', x + 1, -h + 3, 5, 1); else { px.R('glow', x + 3, -h + 2, 3, 3).R('blue', x + 3, -h + 4, 3, 1); if (m === 2) px.P('ds4', [x - 1, -h, x + 3, -h, x + 8, -h + 3, x + 8, -h + 2]).S('ds1', [x - 1, -h + 1, x + 7, -h + 2]); } }
  if (kind === 4) { px.E('ds1', 7, -h, 3, 3).E('ds3', w - 7, -h - 0.5, 3.6, 3.6).E('rose', w - 6.5, -h - 0.5, 1.7, 1.8); px.R('ds4', w - 11, -h + 2, 7, 1); }
}
const track = (px, l) => { px.R('st1', 0, -6, l, 3).R('st3', 0, -6, l, 1); for (let x = 1; x < l - 1; x += 4) px.R('slot', x, -5, 2, 1); };
const rump = (px, w) => { px.S('ds2', [1, 0, -2, 1, -3, 5 + w]).S('ds1', [1, 1, -1, 2, -2, 5 + w]).R('st1', -4, 5 + w, 3, 2); };
const foot4 = (px, back, dx) => { px.T('ds', [[0, -6, 4.2], [dx, -3, 4]], { lift: back ? -0.45 : -0.15 }); px.cut((_, y) => y >= 0); if (!back) px.R('pa3', Math.round(dx) - 3, -1, 2, 1).R('pa3', Math.round(dx), -1, 2, 1).R('pa3', Math.round(dx) + 3, -1, 1, 1); };
{
  const W = [42, 40, 31, 24], X0 = [-22, -23, -22, -20];
  beast({ key: 'enemy/mini.khu_gauss', hitbox: [30, 40], note: 'Con hà mã béo bị cắt ngang thành bốn hàng, mõm lùi theo bậc thang; hàng dưới cùng là hàm có nanh. Lấy đà: các hàng lùi dần; đánh: cả bốn phóng ra. Khử hàng: hàng mõm thò ra rồi sập vào.',
    order: ['tail', 'foot0', 'foot1', 'foot2', 'foot3', 't0', 't1', 't2', 't3', 's0', 's1', 's2', 's3'], base: { x: 0, o: [0, 0, 0, 0], g: [0, 0, 0, 0], m: 0, lit: [0, 0, 0, 0], y: 0, run: 0, ph: 0, sp: 0, rail: 0 },
    draw(d, p) { d.at('tail', p.x - 22 + p.o[1], -20 + p.y, rump, p.run ? Math.round(sin(p.ph) * 2) : p.m === 1 ? 1 : 0); [[-11, 1, 0.5], [8, 1, 0], [-15, 0, 0], [13, 0, 0.5]].forEach(([x, b, o], i) => d.at(`foot${i}`, p.x + x, p.run ? -Math.max(0, sin(p.ph + o + 0.25)) * 3 : 0, foot4, !!b, q((p.run ? sin(p.ph + o) * 3 : 0) + (x > 0 ? p.sp : -p.sp)))); let y = -4 + p.y; W.forEach((w, i) => { y -= p.g[i]; const x = X0[i] + p.o[i]; if (p.o[i] > 5) d.at(`t${i}`, p.x + X0[i] + 3, y, track, Math.round(p.o[i])); d.at(`s${i}`, p.x + x, y, slab, w, i + 1, p.lit[i], i === 2 ? p.m : 0); y -= 9; }); },
    anims: {
      idle: { ticks: 96, step: 12, loop: true, f: (t, u) => ({ o: [0, 0, u > 0.5 ? 1 : 0, u > 0.6 ? 1 : 0], g: [0, u > 0.4 && u < 0.8 ? 1 : 0, 0, 0], m: u > 0.87 ? 1 : 0 }) },
      run: { ticks: 40, step: 5, loop: true, f: (t, u) => ({ run: 1, ph: u, y: -Math.round(Math.abs(sin(u)) * 1.4), o: [0, 1, 2, 3].map((i) => Math.round(sin(u - i * 0.1) * (1 + i * 0.5))) }) },
      hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -2, o: mix([0, -3, -6, -10], [0, 0, -1, -2], u).map(Math.round), m: 1 }) },
      ko: { ticks: 40, step: 5, f: (t, u) => { const k = e01(u * 1.3); return { o: [0, 5 * k, -5 * k, 12 * k].map(Math.round), y: Math.round(4 * k), m: 1, sp: 4 * k }; } },
      stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -1, o: [0, 1, 2, 3].map((i) => Math.round(sin(u * 2 - i * 0.12) * i * 1.8)), m: 1 }) },
      'attack.startup': { ticks: 42, step: 4, f: (t, u) => { const k = e01(u * 1.7); return { x: -3 * k, o: [-1, -5, -10, -15].map((v) => Math.round(v * k)), g: [0, Math.round(5 * k), 0, 0], m: 2, lit: [0, 1, 2, 3].map((i) => (u > 0.2 + i * 0.16 ? (u > 0.75 ? 2 : 1) : 0)), sp: 2 * k }; } },
      'attack.active': { ticks: 5, step: 2, f: (t, u) => ({ x: 4, o: u < 0.3 ? [8, 16, 24, 32] : [10, 20, 29, 38], m: 2, lit: [2, 2, 2, 2], sp: 3 }), events: [{ t: 0, life: 5, kind: 'dust', c: 'ds4', x: -14, y: 0, n: 6, dir: -1 }] },
      'attack.recovery': { ticks: 36, step: 4, f: (t, u) => ({ x: 4 * (1 - e01(u * 2 - 1)), o: [8, 18, 26, 34].map((v, i) => Math.round(v * (1 - e01(u * 2.4 - i * 0.35)))), m: u < 0.85 ? 1 : 0, sp: Math.round(3 * (1 - u)) }) },
      'row.startup': { ticks: 64, step: 6, f: (t, u) => { const k = e01(u * 2.6); const on = u > 0.75 || (t / 6) % 2 ? 2 : 1; return { o: [0, 0, 0, 0].map((_, i) => (i === 1 ? Math.round(13 * k) : Math.round(-2 * k))), g: [0, 1, 1, 0], m: 2, lit: [0, on, 0, 0], x: -2 * k }; } },
      'row.active': { ticks: 6, step: 2, f: (t, u) => ({ o: [0, -3, 0, 0], g: [0, 0, 0, 0], y: 2, m: 2, lit: [0, 2, 0, 0], sp: 3 }), events: [{ t: 0, life: 6, kind: 'dust', c: 'ds4', x: 18, y: 0, n: 6, dir: 1 }, { t: 0, life: 6, kind: 'dust', c: 'ds4', x: -18, y: 0, n: 6, dir: -1 }] },
      'row.recovery': { ticks: 40, step: 5, f: (t, u) => ({ o: [0, Math.round(-7 * (1 - e01(u * 1.6 - 0.5))), 0, 0], y: u < 0.6 ? 2 : u < 0.8 ? 1 : 0, m: u < 0.7 ? 1 : 0, sp: Math.round(3 * (1 - u)) }) },
    } });
}

// ═════════ Thiên Lệch: thân là quả chuông lệch, dốc đứng phía trước và thoải dần thành cái đuôi rất dài phía sau. ═════════
function hump(px, pk, h, f, ball, m, wr) {
  const L = -19, W = wr; for (let x = L; x < W; x++) { const u = x < pk ? e01((x + 0.5 - L + 3) / (pk - L + 3)) : Math.sqrt(Math.max(0, 1 - ((x + 0.5 - pk) / (W - pk)) ** 2)); const top = -Math.max(3, Math.round(h * u)); const s = x < pk ? 0.1 : -0.28 * ((x - pk) / (W - pk)); const band = Math.floor((x + 60) / 5) % 2; for (let y = top; y < 0; y++) { const v = (y - top) / 34; const l = 0.92 - v * 0.85 + s - (band && x < pk + 2 ? 0.22 : 0); px.put(x, y, l > 0.86 ? 'xs4' : l > 0.56 ? 'xs3' : l > 0.28 ? 'xs2' : 'xs1'); } }
  const X = Math.round(pk), T = -Math.round(h); px.P('xs2', [X - 6, T + 4, X - 7, T - 4, X - 1, T + 1]).P('rose', [X - 5, T + 2, X - 6, T - 2, X - 3, T + 1]).P('xs3', [X + 1, T + 1, X + 5, T - 5, X + 6, T + 3]).P('rose', [X + 3, T, X + 5, T - 3, X + 5, T + 2]);
  const y = Math.round(T * 0.68); px.R('slot', X - 2, y - 3, 6, 7).R('slot', X - 3, y - 2, 8, 5); const far = pk <= 4 && pk > -4; if (far) px.R('slot', X + 7, y - 1, 3, 4); // hai mắt lệch cỡ
  if (m === 1) px.R('pa2', X - 1, y, 5, 1).R('pa2', X + 7, y + 1, far ? 3 : 0, 1); else px.R('glow', X + 1, y - 2, 3, 4).put(X + 1, y - 2, 'dim').R('glow', X + 8, y, far ? 1 : 0, 2); if (m === 2) px.P('xs1', [X - 4, y - 4, X + 5, y - 4, X + 5, y - 1]); px.R('rose', X + 6, y + 5, 3, 1); px.S('xs0', [X + 3, y + 7, X + 6, y + 8, X + 9, y + 6], { clip: true });
  const a = -14, b = W - 5; if (h > 20) px.R('slot', a, -6, b - a, 4); if (f > 0) px.R('dim', a + 1, -5, Math.round((b - a - 2) * f), 2); const bx = Math.round(a + 1 + (b - a - 5) * ball); if (h > 20) px.R('glow', bx, -5, 3, 2); // quả nặng lăn trong máng: nghiêng bên nào là ưu tiên bên ấy
  px.R('xs1', L + 2, -1, W - L - 4, 1);
}
/** Đuôi vằn: vằn thưa dần về chót. */
function ringTail(px, pts, r0) { const n = pts.length - 1; px.T('xs', pts.map(([x, y], i) => [x, y, r0 * (1 - (i / n) * 0.62)]), { lift: 0.08 }); const line = trace(pts.flat()); let k = 3, w = 5; while (k < line.length) { for (let i = k; i < Math.min(line.length, k + Math.max(1, Math.round(w * 0.55))); i++) { const [x, y] = line[i]; for (let a = -4; a <= 4; a++) for (const [u, v] of [[x + a, y], [x, y + a]]) if (Math.hypot(u - x, v - y) < 4.4) { const c = px.get(u, v); if (c === 'xs4' || c === 'xs3') px.put(u, v, 'st2'); else if (c === 'xs2' || c === 'xs1') px.put(u, v, 'st1'); } } k += Math.round(w * 1.4) + 1; w += 0.4; } const [x, y] = pts[n]; px.E('pa', x, y, 2.6, 2.2); }
const mitt = (px, back) => px.T('xs', [[-1, -2, 2.4], [2, -1.6, 2]], { lift: back ? -0.35 : 0 }).cut((_, y) => y >= 0);
{
  const T0 = [[0, 0], [-10, 3], [-20, 4], [-30, 1], [-35, -6]];
  beast({ key: 'enemy/mini.thien_lech', hitbox: [26, 38], note: 'Con thú thân lệch: dốc đứng phía trước, thoải dần thành đuôi vằn rất dài phía sau. Quả nặng sáng lăn trong máng bụng, nghiêng về bên nào là nó thiên về bên ấy.',
    order: ['tail', 'foot0', 'foot1', 'body', 'tailF'], base: { x: 0, pk: 0, h: 34, f: 0, ball: 0.72, m: 0, wr: 15, T: T0, front: 0, fd: 0, tx: -14, ty: -5, ph: 0 },
    draw(d, p) { d.at(p.front ? 'tailF' : 'tail', p.x + p.tx, p.ty, ringTail, Q(p.T), 4.2); d.at('foot0', p.x - 8 - p.fd, -Math.max(0, -p.ph), mitt, true); d.at('foot1', p.x + 9 + p.fd, -Math.max(0, p.ph), mitt, false); d.at('body', p.x, -1, hump, q(p.pk), q(p.h), p.f === null ? 0 : q(p.f, 0.2), q(p.ball, 0.1), p.m, q(p.wr)); },
    anims: (() => { const wv = (u, k = 1) => T0.map(([x, y], i) => [x, y + sin(u - i * 0.18) * i * 0.8 * k]); return {
      idle: { ticks: 96, step: 12, loop: true, f: (t, u) => ({ T: wv(u), h: 34 + (u > 0.4 && u < 0.9 ? -1 : 0), ball: 0.7 + sin(u) * 0.2, m: u > 0.87 ? 1 : 0 }) },
      run: { ticks: 32, step: 4, loop: true, f: (t, u) => ({ T: wv(u, 1.6), pk: Math.round(sin(u) * 2), h: 34 - Math.round(Math.abs(sin(u)) * 2), fd: Math.round(sin(u) * 3), ph: Math.round(sin(u + 0.25) * 2), ball: 0.5 + sin(u + 0.25) * 0.4 }) },
      hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, pk: -6 + 5 * u, h: 32, m: 1, ball: 0.1, f: null }) },
      ko: { ticks: 40, step: 5, f: (t, u) => { const k = e01(u * 1.3); return { h: 34 - 21 * k, wr: 15 + 5 * k, pk: 3 * k, m: 1, ball: 0.9, f: null, fd: 3 * k, T: mix2(T0, [[0, 1], [-10, 3], [-20, 3], [-30, 3], [-38, 3]], k) }; } },
      stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -1, pk: Math.round(sin(u * 2) * 5), h: 32, m: 1, ball: 0.5 + sin(u * 2 + 0.1) * 0.45, f: null }) },
      'attack.startup': { ticks: 38, step: 4, f: (t, u) => { const k = e01(u * 1.7); return { x: -5 * k, pk: -7 * k, h: 34 - 3 * k, ball: 0.72 - 0.7 * k, m: 2, f: Math.min(1, u * 1.35), T: mix2(T0, [[0, 0], [-11, -5], [-17, -16], [-15, -28], [-6, -35]], k), fd: 2 * k }; } },
      'attack.active': { ticks: 4, step: 2, f: (t, u) => ({ x: 3, pk: 5, h: 32, ball: 1, m: 2, f: 1, front: 1, tx: 6, ty: -9, T: u < 0.3 ? [[0, 0], [10, 1], [20, -1], [29, -5], [35, -10]] : [[0, 0], [10, 2], [20, 3], [29, 1], [36, -3]], fd: 3 }), events: [{ t: 0, life: 4, kind: 'slash', c: 'xs4', x: 4, y: -12, r: 44, a0: -80, a1: 14, w: 7 }] },
      'attack.recovery': { ticks: 32, step: 4, f: (t, u) => { const k = e01(u * 2 - 0.7); return u < 0.6 ? { x: 3 - 2 * u, pk: 4 - 3 * k, h: 31, ball: 0.9, m: 1, f: null, front: 1, tx: 6, ty: -6, T: mix2([[0, 0], [10, 2], [20, 3], [29, 3], [36, 2]], [[0, 0], [6, 1], [12, 2], [17, 2], [20, 1]], k) } : { m: u < 0.8 ? 1 : 0, h: 33, f: null, T: mix2([[0, 0], [-6, 2], [-12, 4], [-17, 3], [-20, 0]], T0, e01(u * 2.5 - 1.5)) }; } },
      'cast.startup': { ticks: 90, step: 6, f: (t, u) => { const k = e01(t / 48); const w = t < 48 ? sin(t / 24) * 5 * (1 - k * 0.6) : 0; return { pk: Math.round(w + 8 * k), h: 34 + 4 * k, wr: 15 + 2 * k, ball: Math.max(0, Math.min(1, 0.5 + w * 0.08 + 0.5 * k)), m: t < 48 ? 0 : 2, f: Math.min(1, u * 1.35), T: mix2(T0, [[0, 0], [-9, 0], [-17, -5], [-22, -14], [-20, -24]], k), fd: 2 * k }; } },
      'cast.active': { ticks: 6, step: 2, f: () => ({ pk: 6, h: 24, wr: 19, ball: 1, m: 2, f: 1, fd: 4, T: [[0, 0], [-11, 2], [-22, 3], [-32, 3], [-39, 2]] }), events: [{ t: 0, life: 6, kind: 'dust', c: 'xs4', x: 18, y: 0, n: 6, dir: 1 }, { t: 0, life: 6, kind: 'dust', c: 'xs4', x: -18, y: 0, n: 6, dir: -1 }] },
      'cast.recovery': { ticks: 44, step: 5, f: (t, u) => ({ h: 34 - Math.round(8 * Math.cos(u * 9) * (1 - u) ** 1.4), pk: Math.round(5 * (1 - e01(u))), ball: 1 - 0.3 * u, m: u < 0.8 ? 1 : 0, f: null, wr: 15 + Math.round(3 * (1 - u)) }) },
    }; })() });
}
