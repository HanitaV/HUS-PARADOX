import { beast, sin, q } from './kit.mjs';
const D = Math.PI / 180;
const e01 = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

// ═════════ Đom Đóm Hội Tụ: bụng có các vạch khép dần về một điểm ở chót đuôi. ═════════
function lantern(px, s, band, core) {
  const R = 6.4 * s; px.T('gt', [[2, 0, R], [-5 * s, 1.4 * s, R * 0.8], [-10 * s, 3.4 * s, R * 0.3], [-12.5 * s, 4.6 * s, 0.6]]);
  [[1.5, 2], [-3.2, 2], [-6.6, 1], [-9, 1]].forEach(([x, w], i) => { const X = Math.round(x * s); px.scan(X, -9, X + w, 10, (a, b) => { const k = a + Math.round(((b + 0.5) / R) ** 2 * 1.2); px.put(k, b, i < band ? 'glow' : 'slot', { clip: true }); }); });
  if (core > 0) px.E('glow', 1.5, 0, core, core, { clip: true });
}
function flyHead(px, mood) { px.E('st', 0, 0, 4, 3.8, { lift: 0.15 }); if (mood === 1) px.S('glow', [0, 0, 2, 0]); else if (mood === 2) px.S('glow', [0, 0, 1, -1, 2, 0]); else px.R('glow', 0, -2, 3, 3).R('eyeD', 1, -1, 2, 2); px.S('st3', [1, -4, 3, -7, 6, -7]).S('st2', [-1, -4, 0, -8, 3, -9]); px.put(6, -8, 'gt4').put(3, -10, 'gt4'); }
/** Cánh: a = góc nâng, 90 là dựng đứng. */
function wing(px, a, len, back) { const c = Math.cos(a * D), n = Math.sin(a * D); const P = (l, w) => [-c * l - n * w, -n * l + c * w]; const [t, b1, b2] = [P(len, 0), P(len * 0.75, 3.4), P(len * 0.7, -2.2)]; px.P(back ? 'gt1' : 'pa3', [0, 1, ...b1, ...t, ...b2, 1, -1]); px.S(back ? 'gt2' : 'gt3', [0, 0, ...P(len * 0.85, 0)], { clip: true }); if (!back) px.S('glow', [...P(len * 0.4, -1.6), ...b2, ...t], { clip: true }); }
const burst = (px, r) => { for (let i = 0; i < 12; i++) { const a = i * 30 * D + (i % 2 ? 0 : 0.1), k = i % 2 ? 0.75 : 1; px.S(i % 2 ? 'gt3' : 'glow', [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, Math.cos(a) * r * k, Math.sin(a) * r * k]); } };
beast({ key: 'enemy/enemy.hoi_tu', fly: true, hitbox: [14, 14], note: 'Đom đóm có các vạch trên bụng khép dần về một điểm. Càng gần lúc nổ, thân càng co lại quanh lõi sáng.',
  order: ['wingB', 'burst', 'body', 'head', 'wingF'], base: { x: 0, y: 0, s: 1, band: 0, core: 0, w: 50, wl: 13, hx: 8, hy: -9, mood: 0, b: 0 },
  draw(d, p) { d.at('wingB', p.x + 1, p.y - 12, wing, q(p.w + 26, 10), q(p.wl - 1)); if (p.b) d.at('burst', p.x, p.y - 8, burst, q(p.b)); d.at('body', p.x - 1, p.y - 7, lantern, q(p.s, 0.1), Math.round(p.band), q(p.core, 0.5)); d.at('head', p.x + p.hx, p.y + p.hy, flyHead, p.mood); d.at('wingF', p.x - 1, p.y - 12, wing, q(p.w, 10), q(p.wl)); },
  anims: {
    idle: { ticks: 60, step: 6, loop: true, f: (t, u) => ({ y: Math.round(sin(u)) - 1, w: (t / 6) % 2 ? 20 : 62, band: Math.floor(u * 5), mood: u > 0.88 ? 1 : 0 }) },
    run: { ticks: 24, step: 4, loop: true, f: (t, u) => ({ y: Math.round(sin(u)) - 1, w: (t / 4) % 2 ? 6 : 50, band: Math.floor(u * 4), x: 1 }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, y: -2, w: 90, mood: 1, hx: 7, hy: -11 + u }) },
    ko: { ticks: 24, step: 4, f: (t, u) => ({ y: Math.round(6 * e01(u)) - 3 + (u >= 1 ? 1 : 0), w: 90 - 94 * u, s: 1 - 0.2 * u, mood: 1, hy: -9 + 3 * u, wl: 13 }) },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ y: Math.round(sin(u * 2) * 2), x: Math.round(sin(u * 3) * 2) - 2, w: 80 + sin(u * 4) * 20, mood: 1, hy: -8 }) },
    'attack.startup': { ticks: 64, step: 4, f: (t, u) => { const k = Math.min(4, Math.floor(u * 5)); const hop = (u * 5) % 1; return { s: 1 - k * 0.1, band: k, core: k * 0.8 + (hop > 0.5 ? 0.5 : 0), w: 50 - k * 14 + ((t / 4) % 2 ? 20 : 0), wl: 13 - k, x: -k * 0.8, hx: 8 - k * 0.7, hy: -9 + k * 0.5, mood: k > 1 ? 1 : 0, y: -Math.round(Math.sin(hop * Math.PI) * 2) }; } },
    'attack.active': { ticks: 6, step: 2, f: (t, u) => ({ s: 1.2, band: 4, core: 6 - u * 2, w: 90, wl: 14, b: 14 + u * 8, mood: 1, hx: 9 }) },
    'attack.recovery': { ticks: 10, step: 5, f: (t, u) => ({ s: 0.8, w: 30, wl: 10, mood: 2, hx: 6, hy: -8, y: 1 }) },
  } });

// ═════════ Cua Chuyển Vị: mai vuông ba nhân ba ô, đường chéo đứng yên; một càng dựng, một càng ngang. ═════════
function shellBox(px, sq, lit) {
  const t = -16 + sq; px.R('ds2', -10, t + 1, 21, 11 - sq).R('ds3', -9, t, 19, 2).R('ds4', -8, t, 17, 1).R('ds1', -10, -6, 21, 2).R('ds1', 9, t + 2, 2, 9 - sq).R('ds3', -10, t + 1, 1, 8 - sq); px.R('ds1', -8, -4, 17, 1);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = -7 + i * 5, y = t + 2 + j * 3; if (j === 2 && sq > 3) continue; if (i === j) px.R('slot', x, y, 4, 2).R(lit > j ? 'glow' : 'ds0', x + 1, y, 2, lit > j ? 2 : 1); else px.R('ds1', x, y, 4, 2); }
}
function crabEye(px, m) { px.S('ds1', [0, 0, 0, -3]); if (m) px.R('ds4', -1, -6, 4, 3).R('ds1', -1, -5, 4, 1); else px.R('eye', -1, -7, 5, 4).R('eyeD', 1, -6, 2, 3).R('ds2', -1, -4, 5, 1); }
const crabLeg = (px, s, w) => { px.S('ds1', [0, 0, s * 4, -3, s * (7 + w), 4]).S('ds2', [0, -1, s * 4, -4, s * (8 + w), 4]); };
/** Càng: a = hướng mở của kìm (độ), o = độ há. Tay nối từ (sx, sy). */
function claw(px, sx, sy, a, o, fill, dark) {
  px.T('ds', [[sx, sy, 2.4], [sx * 0.5 - Math.sin(a * D) * -1, sy * 0.4, 2.2], [0, 0, 2.6]], { lift: dark ? -0.3 : 0 }); if (fill > 0) px.slit([sx, sy, sx * 0.5, sy * 0.4, 0, 0], fill, 2);
  const u = [Math.cos(a * D), Math.sin(a * D)], n = [-u[1], u[0]]; const at = (l, w) => [u[0] * l + n[0] * w, u[1] * l + n[1] * w];
  const [cx, cy] = at(4, 0); px.E('ds', cx, cy, 5.2, 5.2, { lift: dark ? -0.2 : 0.08 });
  for (const s of [-1, 1]) { const [bx, by] = at(5, s * 2.6), [mx, my] = at(9.5, s * (2.6 + o)), [tx, ty] = at(13, s * (0.6 + o * 0.7)); px.T(s < 0 ? 'ds' : 'pa', [[bx, by, 2.8], [mx, my, 2], [tx, ty, 0.7]], { lift: s < 0 ? 0.1 : -0.1 }); }
  const [hx, hy] = at(5, 0); px.put(Math.round(hx), Math.round(hy), 'slot').put(Math.round(hx) - 1, Math.round(hy), 'slot').put(Math.round(hx), Math.round(hy) - 1, 'slot').put(Math.round(hx) - 1, Math.round(hy) - 1, 'slot');
}
beast({ key: 'enemy/enemy.chuyen_vi', hitbox: [30, 18], note: 'Cua mai vuông, trên mai là ô lưới có đường chéo đứng yên. Càng dựng và càng ngang làm thành góc vuông; khi đánh, hàng đi trước rồi lật thành cột.',
  order: ['clawV', 'legB0', 'legB1', 'eyeB', 'body', 'eyeF', 'foot0', 'foot1', 'foot2', 'foot3', 'clawH'], base: { x: 0, y: 0, sq: 0, lit: 0, vx: -15, vy: -20, va: -90, vo: 1.6, hx: 16, hy: -9, ha: 0, ho: 1.6, f: 0, g: 0, m: 0, run: 0, ph: 0 },
  draw(d, p) {
    const w = (o) => (p.run ? sin(p.ph + o) : 0), up = (o) => (p.run ? -Math.max(0, sin(p.ph + o + 0.25)) * 2 : 0); const Y = p.y;
    d.at('clawV', p.x + p.vx, Y + p.vy, claw, q(-9 - p.vx), q(-9 - p.vy), q(p.va, 15), q(p.vo, 0.8), q(p.f, 0.25), true);
    [[-8, -1, 0], [-5, -1, 0.5], [6, 1, 0.5], [9, 1, 0]].forEach(([x, s, o], i) => d.at(`foot${i}`, p.x + x, -5 + up(o), crabLeg, s, q(w(o) * 2)));
    d.at('eyeB', p.x - 1, Y - 16 + p.sq, crabEye, p.m); d.at('body', p.x, Y, shellBox, q(p.sq), Math.round(p.lit)); d.at('eyeF', p.x + 7, Y - 15 + p.sq, crabEye, p.m);
    d.at('clawH', p.x + p.hx, Y + p.hy, claw, q(8 - p.hx), q(-9 - p.hy), q(p.ha, 15), q(p.ho, 0.8), q(p.g, 0.25), false); },
  anims: {
    idle: { ticks: 72, step: 12, loop: true, f: (t, u) => ({ y: u > 0.4 ? 1 : 0, vo: u > 0.5 && u < 0.7 ? 0 : 1.6, ho: u > 0.15 && u < 0.35 ? 0 : 1.6, lit: Math.floor(u * 4), m: u > 0.82 ? 1 : 0 }) },
    run: { ticks: 20, step: 4, loop: true, f: (t, u) => ({ run: 1, ph: u, y: -Math.round(Math.abs(sin(u))), vy: -20 + sin(u) * 1.4, hy: -9 - sin(u) * 1.4 }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -4 + 3 * u, y: -1, vx: -17, vy: -14, va: -135, vo: 3.2, hx: 13, hy: -15, ha: -60, ho: 3.2, m: 1 }) },
    ko: { ticks: 28, step: 4, keys: [[0, { x: -2, y: -3, va: -135, vo: 3, ha: -45, ho: 3, m: 1 }], [12, { sq: 3, y: 2, vx: -17, vy: -8, va: -165, vo: 3, hx: 17, hy: -6, ha: 15, ho: 3, m: 1 }, 'in'], [28, { sq: 5, y: 4, vx: -18, vy: -4, va: -180, vo: 0, hx: 18, hy: -4, ha: 0, ho: 0, m: 1 }, 'out']] },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -2, sq: 1, y: 1, vx: -17, vy: -12 + sin(u * 2) * 2, va: -135, vo: 3, hx: 15, hy: -6 - sin(u * 2) * 2, ha: 30, ho: 3, m: 1 }) },
    'attack.startup': { ticks: 72, step: 6, keys: [[0, {}], [18, { sq: 1, y: 1, vx: -13, vy: -18, vo: 0, hx: 10, hy: -9, ho: 0, lit: 1, g: 0.25 }], [36, { x: -2, sq: 2, y: 1, vx: -14, vy: -21, vo: 2.4, hx: 5, hy: -9, ho: 1.6, lit: 2, g: 0.5, f: 0.5 }], [54, { x: -4, sq: 3, y: 1, vx: -14, vy: -23, vo: 3.2, hx: 3, hy: -9, ho: 3.2, lit: 3, g: 1, f: 1 }], [72, { x: -4, sq: 3, y: 1, vx: -14, vy: -23, vo: 3.2, hx: 2, hy: -9, ho: 3.2, lit: 3, g: 1, f: 1 }]] },
    'attack.active': { ticks: 38, step: 3, keys: [[0, { x: 1, hx: 25, hy: -9, ho: 0, lit: 3, g: 1, vx: -13, vy: -16, vo: 0, f: 1 }], [14, { x: 1, hx: 26, hy: -9, ho: 0, lit: 3, g: 1, vx: -13, vy: -14, vo: 0, f: 1 }], [24, { sq: 2, hx: 14, ho: 1.6, lit: 3, vx: -14, vy: -15, vo: 3.2, f: 1 }], [27, { sq: -1, hx: 14, ho: 0, lit: 3, vx: -15, vy: -31, vo: 0, f: 1 }, 'out'], [38, { sq: -1, hx: 14, ho: 0, lit: 3, vx: -15, vy: -31, vo: 0, f: 1 }]] },
    'attack.recovery': { ticks: 40, step: 5, keys: [[0, { sq: 1, vy: -26, vo: 3.2 }], [10, { sq: 3, y: 1, vx: -17, vy: -9, va: -150, vo: 3.2, hx: 17, hy: -5, ha: 15, ho: 3.2, m: 1 }, 'in'], [26, { sq: 3, y: 1, vx: -17, vy: -9, va: -150, vo: 2.4, hx: 17, hy: -5, ha: 15, ho: 2.4, m: 1 }], [40, {}]] },
  } });

// ═════════ Ốc Dựng Vách: vỏ xoắn gấp bằng giấy, mỗi mặt một nếp; vách chia đôi phòng. ═════════
/** Vỏ xoắn tám cạnh, nhìn nghiêng. w, h: bề rộng một phần tư và chiều cao; rãnh xoắn là khe sáng, đầy từ tâm ra miệng vỏ. */
function shell(px, w, h, fill) {
  const rx = w * 1.95, ry = h / 2, cy = -ry; const N = 8, W = 360 / N;
  px.scan(-rx, -h, rx, 0, (x, y, u, v) => {
    const nx = u / rx, ny = (v - cy) / ry; const a = (Math.atan2(ny, nx) / D + 360 + 11) % 360, k = Math.floor(a / W), mid = (k + 0.5) * W; const r = Math.hypot(nx, ny) * Math.cos((a - mid) * D) / Math.cos((W / 2) * D); if (r > 1.02) return;
    const m = (mid - 11) * D, l = Math.cos(m) * -0.3 + Math.sin(m) * -0.9; const edge = Math.abs(a - mid) > W / 2 - 3; // mặt nếp: sáng đều từng mặt, gờ nếp sáng hơn
    let t = 2 + Math.round(l * 1.5) + (k % 2 ? 0 : 0); if (r < 0.62) t = 2 + Math.round(l * 1.1); if (r < 0.28) t = 3; if (edge && r > 0.62) t += l > 0 ? 1 : -1;
    px.put(x, y, `ds${Math.max(1, Math.min(4, t))}`);
  });
  if (h < 9) return;
  const p = []; for (let i = 0; i <= 26; i++) { const g = (-40 + i * 25) * D, r = 0.1 + (i / 26) * 0.76; p.push(Math.cos(g) * rx * r, cy + Math.sin(g) * ry * r); } px.slit(p, fill, 2);
}
function snailFoot(px, l, r, hx, hy, m) {
  px.T('st', [[l, -1.4, 1.2], [l + 8, -2.6, 2.6], [r - 6, -2.8, 2.8], [hx - 1, hy + 4, 3.2], [hx, hy, 3.4]], { lift: 0.12 }); px.cut((x, y) => y >= 0); const e = []; px.each((x, y) => { if (!px.has(x, y + 1) && y > -4) e.push([x, y]); }); for (const [x, y] of e) px.put(x, y, (x & 3) < 2 ? 'ds4' : 'ds3');
  const X = Math.round(hx), Y = Math.round(hy); for (const [k, l2] of [[-3, 5], [3, 4]]) { if (m === 2) continue; const L = m === 1 ? 2 : l2; px.S('st3', [X + k, Y - 3, X + k + 1, Y - 3 - L]); px.R('eye', X + k - 1, Y - 6 - L, 4, 4).R('eyeD', X + k + 1, Y - 5 - L, 1, 2); if (m === 1) px.R('ds2', X + k - 1, Y - 6 - L, 4, 2); else px.R('ds2', X + k - 1, Y - 7 - L, 4, 1); }
  px.S('st0', [X + 1, Y + 1, X + 3, Y + 1]);
}
beast({ key: 'enemy/enemy.oc_vach', hitbox: [26, 22], note: 'Ốc cõng vỏ xoắn gấp bằng giấy, rãnh xoắn là khe sáng. Dựng vách thì kéo vỏ cao lên như bình phong; khi húc thì rụt đầu, đẩy cả vỏ tới.',
  order: ['foot', 'shell'], base: { x: 0, w: 6, h: 21, sx: -3, sy: -3, l: -16, r: 14, hx: 15, hy: -9, m: 0, f: 0 },
  draw(d, p) { d.at('foot', p.x, 0, snailFoot, q(p.l), q(p.r), q(p.hx), q(p.hy), p.m); d.at('shell', p.x + p.sx, p.sy, shell, q(p.w), q(p.h), p.f === null ? null : q(p.f, 0.2)); },
  anims: {
    idle: { ticks: 72, step: 12, loop: true, f: (t, u) => ({ hy: u > 0.5 ? -10 : -9, sy: u > 0.3 && u < 0.8 ? -2 : -3, m: u > 0.8 ? 1 : 0 }) },
    run: { ticks: 32, step: 4, loop: true, f: (t, u) => { const s = (1 - Math.cos(u * 2 * Math.PI)) / 2; return { l: -16 + s * 5, hx: 14 + (1 - s) * 2, sx: -3 + s * 1.4, sy: -3 - Math.round(s) }; } },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, sx: -5 + 2 * u, w: 5, hx: 12, hy: -8, m: 1, f: null }) },
    ko: { ticks: 28, step: 4, keys: [[0, { m: 1, f: null, x: -2 }], [12, { w: 7, h: 12, sy: -2, m: 1, hy: -5, f: null }, 'in'], [20, { w: 8, h: 5, sy: -1, m: 1, hy: -4, hx: 19, f: null }, 'in'], [28, { w: 9, h: 3, sy: -1, m: 1, hy: -4, hx: 21, r: 18, l: -20, f: null }]] },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -2, sx: -4 + sin(u * 3) * 1.6, w: 6 + (sin(u * 3) > 0 ? 1 : 0), hx: 14, hy: -6, m: 1, f: null }) },
    'attack.startup': { ticks: 40, step: 5, keys: [[0, {}], [12, { x: -2, sx: -5, hx: 12, hy: -7, m: 1, f: 0.4 }], [26, { x: -5, sx: -7, w: 5, h: 23, hx: 7, hy: -6, r: 9, m: 2, f: 1, l: -19 }, 'out'], [40, { x: -6, sx: -8, w: 4, h: 24, hx: 6, hy: -5, r: 8, m: 2, f: 1, l: -19 }]] },
    'attack.active': { ticks: 5, step: 2, keys: [[0, { x: 6, sx: 13, w: 7, h: 20, sy: -2, hx: 8, hy: -5, r: 10, m: 2, f: 1, l: -14 }], [5, { x: 7, sx: 16, w: 7, h: 20, sy: -2, hx: 8, hy: -5, r: 10, m: 2, f: 1, l: -12 }]], events: [{ t: 0, life: 5, kind: 'dust', c: 'ds3', x: 8, y: 0, n: 4, dir: -1 }] },
    'attack.recovery': { ticks: 38, step: 5, keys: [[0, { x: 6, sx: 14, w: 7, h: 19, sy: -2, hx: 4, hy: -5, r: 8, m: 2, f: null }], [14, { x: 5, sx: 6, w: 6, h: 19, sy: -2, hx: 16, hy: -5, m: 1, f: null }], [26, { x: 2, sx: 0, hx: 16, hy: -7, m: 1, f: null }], [38, {}]] },
    'raise.startup': { ticks: 36, step: 4, keys: [[0, {}], [14, { sx: -4, w: 5, h: 24, hx: 13, hy: -7, m: 1, f: 0.4 }], [28, { x: -3, sx: -4, sy: -4, w: 4, h: 29, hx: 11, hy: -5, m: 1, f: 1 }, 'out'], [36, { x: -3, sx: -4, sy: -4, w: 4, h: 31, hx: 11, hy: -5, m: 1, f: 1 }]] },
    'raise.active': { ticks: 4, step: 2, keys: [[0, { sy: 0, w: 8, h: 16, hx: 18, hy: -6, m: 1, f: 1 }], [4, { sy: 0, w: 8, h: 17, hx: 18, hy: -6, m: 1, f: 1 }]], events: [{ t: 0, life: 4, kind: 'dust', c: 'ds4', x: 14, y: 0, n: 5, dir: 1 }] },
    'raise.recovery': { ticks: 34, step: 5, keys: [[0, { sy: 0, w: 8, h: 17, hx: 17, hy: -6, m: 1, f: null }], [18, { sy: -1, w: 7, h: 18, hx: 16, hy: -6, m: 1, f: null }], [34, {}]] },
  } });

// ═════════ Nấm San Đều: tán là một ống thăng bằng, sợi buông xuống cùng một mức. ═════════
function cap(px, w, h, tilt, fill, bub) {
  const W = Math.round(w), o = (x) => Math.round((x / w) * tilt); const g = Math.max(1, Math.round(h * 0.16)); // phiến dưới tán, thu về cuống
  for (let x = -W + 2; x <= W - 2; x++) { const n = Math.round(g * Math.sqrt(1 - (x / W) ** 2)) + 1; for (let y = 0; y < n; y++) px.put(x, y + o(x) + 1, (x + 60) % 3 === 0 ? 'pa2' : 'pa1'); }
  for (let x = -W; x <= W; x++) { const s = x / (W + 0.4), k = Math.sqrt(1 - s * s), top = -Math.round(h * k ** 0.85); for (let y = top; y < 2; y++) { const v = (y + h) / (h + 2) * 0.62 + Math.max(0, s + 0.25) ** 2 * 0.34; px.put(x, y + o(x), y === top && s < 0.6 ? 'ds4' : v < 0.12 ? 'ds4' : v < 0.36 ? 'ds3' : v < 0.7 ? 'ds2' : 'ds1'); } }
  if (h > 5) for (const [x, y, r] of [[-10, 0.34, 2], [-3, 0.74, 2.8], [6, 0.5, 2.3], [12, 0.24, 1.4]]) px.E('pa4', (x * w) / 17, -h * y + (x / w) * tilt, r, r * 0.8, { clip: true });
  const I = W - 4; for (let x = -I; x <= I; x++) px.R('slot', x, o(x) - 1, 1, 2, { clip: true }); if (fill > 0) for (let x = -I + 1; x < -I + 1 + (2 * I - 1) * fill; x++) px.put(x, o(x) - 1, 'dim'); if (fill !== null) px.R('glow', Math.round(bub) - 1, o(bub) - 1, 3, 2);
}
/** Cuống trơn: vòng cổ rủ ở trên, gốc phình bám đất. Không có mặt. */
function stem(px, h) {
  px.T('pa', [[0, -h, 2.6], [0, -h * 0.5, 2.7], [0, -4, 4.6]]); px.cut((x, y) => y > -2);
  const y = -Math.round(h * 0.7); if (h > 9) { px.P('pa3', [-3, y, 3, y, 5, y + 3, -5, y + 3]).S('pa4', [-3, y, 2, y]).S('pa1', [-5, y + 3, 4, y + 3]); }
  px.S('pa1', [-4, -4, 4, -4], { clip: true }).S('pa2', [1, -Math.round(h * 0.4), 1, -6], { clip: true });
}
/** Mầm nấm con mọc cạnh gốc. */
const bud = (px) => { px.R('pa2', -1, -3, 2, 3).E('ds', 0, -4, 3, 2).put(-1, -5, 'pa4').R('ds1', -2, -3, 5, 1); };
const root = (px, d) => px.T('pa', [[0, -4, 2.2], [d, -1.3, 1.5]], { lift: -0.28 });
function threads(px, len, out, lit) { for (const [x, s] of [[-14, -1], [-9, -1], [9, 1], [14, 1]]) { const L = Math.round(len), a = Math.abs(x) > 10 ? out : out * 0.6; const X = Math.round(x + s * a); px.S('ds3', [x, 0, Math.round(x + s * a * 0.4), Math.round(L * 0.6), X, L]); px.R(lit ? 'glow' : 'ds4', X - 1, L, 2, 2); } }
const spores = (px, r) => { for (let i = 0; i < 20; i++) { const g = ((i * 137) % 180) * D, l = r * (0.55 + 0.45 * (((i * 53) % 17) / 16)); const x = Math.cos(g) * l, y = -4 - Math.sin(g) * l * 0.62; const w = i % 3 ? 1 : 2; px.R(i % 2 ? 'ds3' : 'pa4', Math.round(x), Math.round(y), w, w); } };
beast({ key: 'enemy/enemy.nam_san', hitbox: [22, 26], note: 'Cây nấm biết đi trên ba rễ. Vành tán là ống thăng bằng có bọt sáng; dưới tán là phiến, trên cuống có vòng cổ. Khi san máu, sợi nấm buông xuống đều cùng một mức.',
  order: ['bud', 'foot0', 'foot2', 'stem', 'foot1', 'threads', 'cap', 'spores'], base: { x: 0, y: 0, w: 16, h: 12, cy: -16, tilt: 0, f: 0, bub: 0, sh: 16, m: 0, look: 1, tl: 5, out: 0, lit: 0, run: 0, ph: 0, sp: 0 },
  draw(d, p) { [[-4, 0], [0, 0.33], [4, 0.66]].forEach(([x, o], i) => { const w = p.run ? sin(p.ph + o) : 0; d.at(`foot${i}`, p.x + x, p.run ? -Math.max(0, sin(p.ph + o + 0.25)) * 2 : 0, root, q(w * 2.4 + (i - 1) * 1.4)); });
    d.at('stem', p.x, p.y, stem, q(p.sh)); if (!p.run) d.at('bud', p.x + 9, 0, bud); if (p.out > 0) d.at('threads', p.x, p.y + p.cy + 2, threads, q(p.tl), q(p.out), !!p.lit); d.at('cap', p.x, p.y + p.cy, cap, q(p.w), q(p.h), q(p.tilt), p.f === null ? null : q(p.f, 0.2), q(p.bub, 2)); if (p.sp) d.at('spores', p.x, p.y, spores, q(p.sp), 1); },
  anims: {
    idle: { ticks: 80, step: 10, loop: true, f: (t, u) => ({ cy: u > 0.3 && u < 0.8 ? -15 : -16, tl: u > 0.4 && u < 0.9 ? 4 : 5, bub: sin(u) * 3, m: u > 0.86 ? 1 : 0 }) },
    run: { ticks: 32, step: 4, loop: true, f: (t, u) => ({ run: 1, ph: u, y: -Math.round(Math.abs(sin(u))), tilt: sin(u) * 2, bub: -sin(u) * 8, tl: 5 }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, tilt: -4 + 3 * u, bub: 10 - 8 * u, m: 1, cy: -15, tl: 3, f: null }) },
    ko: { ticks: 28, step: 4, keys: [[0, { tilt: -4, m: 1, f: null }], [12, { cy: -7, tilt: 4, sh: 10, m: 1, f: null, tl: 4 }, 'in'], [20, { cy: -3, h: 8, w: 18, tilt: 0, sh: 6, m: 1, f: null, tl: 1 }, 'in'], [28, { cy: -3, h: 7, w: 19, sh: 5, m: 1, f: null, tl: 0 }]] },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -1, tilt: sin(u * 2) * 4, bub: -sin(u * 2) * 11, m: 2, tl: 4, cy: -13, f: null }) },
    'attack.startup': { ticks: 42, step: 5, keys: [[0, {}], [14, { cy: -11, h: 12, sh: 13, m: 1, f: 0.4, tl: 4 }], [30, { cy: -6, h: 8, w: 19, sh: 9, f: 1, tl: 2, m: 1 }, 'out'], [42, { cy: -5, h: 7, w: 20, sh: 8, f: 1, tl: 1, m: 1 }]] },
    'attack.active': { ticks: 6, step: 2, keys: [[0, { cy: -18, h: 16, w: 15, sh: 20, f: 1, tl: 8, sp: 20 }], [6, { cy: -17, h: 15, w: 15, sh: 19, f: 1, tl: 9, sp: 32 }]] },
    'attack.recovery': { ticks: 40, step: 5, keys: [[0, { cy: -17, h: 14, w: 16, sh: 19, f: null, tl: 8, m: 2 }], [12, { cy: -12, tilt: 3, sh: 14, f: null, m: 2, tl: 5 }], [26, { cy: -12, tilt: -2, sh: 14, f: null, m: 1, tl: 5 }], [40, {}]] },
    'share.startup': { ticks: 64, step: 8, keys: [[0, {}], [20, { cy: -15, sh: 17, tl: 7, out: 3, f: 0.3, m: 1 }], [48, { cy: -17, sh: 19, tl: 12, out: 9, f: 1, m: 1, lit: 1 }], [64, { cy: -17, sh: 19, tl: 13, out: 11, f: 1, m: 1, lit: 1 }]] },
    'share.active': { ticks: 4, step: 4, keys: [[0, { cy: -13, tl: 13, out: 13, f: 1, lit: 1 }]] },
    'share.recovery': { ticks: 44, step: 6, keys: [[0, { cy: -12, sh: 14, tl: 11, out: 9, f: null, m: 2 }], [24, { cy: -12, sh: 14, tl: 8, out: 3, f: null, m: 1 }], [44, {}]] },
  } });

// ═════════ Diệc Ngoại Lai: cao nhất bầy; một chiếc lông mào đứng tách hẳn khỏi những chiếc còn lại. ═════════
const reed = (px, k, d) => px.S('st3', [0, 0, k, 7, d, 14]).S('st2', [k, 6, k, 8]).R('st3', d - 1, 14, 5, 1).put(d - 2, 13, 'st2');
function heronBody(px, lean, up) {
  px.T('pa', [[7, -3 - lean, 3.2], [1, -1, 6], [-7, 2, 4.2], [-14, 5, 1]]);
  px.P('st1', [-17, 8, -8, -3, 0, -6, 2, 0, -6, 5]).P('st2', [-15, 5, -7, -4, 1, -6, 1, -2, -7, 3]).S('st3', [-12, 4, -5, 0]).S('st3', [-9, 5, -2, 1]);
  if (up > 0) for (const i of [2, 1, 0]) { const a = (-160 + i * 24) * D, l = 8 + up * 8 - i; px.T(i === 1 ? 'pa' : 'st', [[-3, -3, 1.6], [-3 + Math.cos(a) * l * 0.6, -3 + Math.sin(a) * l * 0.6, 1.8], [-3 + Math.cos(a) * l, -3 + Math.sin(a) * l, 0.6]], { lift: 0.1 }); }
}
function neck(px, hx, hy, bend, fill) { const mx = hx * 0.4 + bend, my = hy * 0.5; px.T('pa', [[0, 0, 3], [mx + bend * 0.5, my + hy * -0.12, 2.5], [hx * 0.7 - bend * 0.5, hy * 0.78, 2.3], [hx, hy, 2.6]]); px.slit([1, -1, mx + bend * 0.4, my + hy * -0.1, hx * 0.7 - bend * 0.4, hy * 0.78, hx, hy + 1], fill, 2); }
function heronHead(px, a, m, crest) {
  const u = [Math.cos(a * D), Math.sin(a * D)], n = [-u[1], u[0]]; const at = (l, w) => [u[0] * l + n[0] * w, u[1] * l + n[1] * w];
  px.E('pa', 0, 0, 4.2, 3.6, { lift: 0.1 }); px.T('xs', [[...at(3, 0), 2], [...at(10, 0.3), 1.3], [...at(18, 0.8), 0.5]], { raw: true }); px.S('xs1', [...at(4, 0.8), ...at(14, 1)], { clip: true });
  px.P('st1', [...at(1, -4), ...at(-3, -4), ...at(-9, -1.5), ...at(-3, -1)]); px.S('st3', [...at(-3, -2), ...at(-10, -1 - crest)]).S('st2', [...at(-3, -1), ...at(-9, 1.4)]);
  if (m) px.R('eyeD', 0, -1, 3, 1); else px.R('eye', 0, -2, 3, 3).R('eyeD', 1, -2, 2, 2);
}
const odd = (px, k) => { px.S('blue', [0, 0, 5, 1]).S('glow', [0, -1, 3, -1]); if (k) px.put(-1, -1, 'glow'); };
beast({ key: 'enemy/enemy.ngoai_lai', hitbox: [16, 38], note: 'Diệc giấy cao nhất bầy, luôn đứng tách ra. Mào có một chiếc lông rời hẳn khỏi nhóm. Rụt cổ, giương lông cánh rồi mới phóng.',
  order: ['legB', 'neck', 'body', 'legF', 'head', 'odd'], base: { x: 0, y: 0, by: -19, lean: 0, up: 0, hx: 3, hy: -14, bend: -3, a: 8, m: 0, f: 0, cr: 1, k: 0, lb: -2, lf: 2, kb: -1, kf: 1, lift: 0, ox: -16, oy: -7 },
  draw(d, p) { d.at('legB', p.x - 1, -15 - (p.lb2 ?? 0), reed, q(p.kb), q(p.lb)); d.at('legF', p.x + 3, -15 - p.lift, reed, q(p.kf), q(p.lf)); d.at('body', p.x, p.y + p.by, heronBody, q(p.lean), q(p.up, 0.5)); const X = p.x + 7, Y = p.y + p.by - 4 - p.lean; d.at('neck', X, Y, neck, q(p.hx), q(p.hy), q(p.bend), p.f === null ? null : q(p.f, 0.2)); d.at('head', X + p.hx, Y + p.hy, heronHead, q(p.a, 6), p.m, p.cr); d.at('odd', X + p.hx + p.ox, Y + p.hy + p.oy, odd, p.k); },
  anims: {
    idle: { ticks: 80, step: 10, loop: true, f: (t, u) => ({ hy: u > 0.4 && u < 0.9 ? -13 : -14, oy: -7 + Math.round(sin(u) * 1.2), m: u > 0.86 ? 1 : 0, cr: u > 0.5 ? 2 : 1, k: Math.floor(u * 4) % 2 }) },
    run: { ticks: 32, step: 4, loop: true, f: (t, u) => ({ lb: Math.round(sin(u + 0.5) * 5), lf: Math.round(sin(u) * 5), kb: Math.round(sin(u + 0.6) * 3), kf: Math.round(sin(u + 0.1) * 3), lift: Math.max(0, Math.round(sin(u + 0.25) * 3)), lb2: Math.max(0, Math.round(sin(u + 0.75) * 3)), hx: 4 + sin(u * 2) * 2, y: -Math.round(Math.abs(sin(u))) }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, hx: -3 + 4 * u, hy: -13, a: -24 + 20 * u, m: 1, up: 1 - u, f: null, ox: -14, oy: -9 }) },
    ko: { ticks: 28, step: 4, keys: [[0, { hx: -2, a: -24, m: 1, f: null }], [10, { by: -14, hx: 8, hy: -8, a: 30, kb: -4, kf: 4, lb: -4, lf: 4, m: 1, f: null, oy: -9 }, 'in'], [20, { by: -7, hx: 13, hy: 0, a: 18, bend: 0, kb: -7, kf: 7, lb: -8, lf: 8, m: 1, f: null, oy: -5 }, 'in'], [28, { by: -6, hx: 14, hy: 6, a: 0, bend: 0, kb: -8, kf: 8, lb: -9, lf: 9, m: 1, f: null, oy: 2, ox: -20 }]] },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -1, hx: 2 + sin(u * 2) * 4, hy: -11, a: 30, m: 1, f: null, kb: -2, kf: 3, oy: -8 }) },
    'attack.startup': { ticks: 54, step: 6, keys: [[0, {}], [16, { hx: 0, hy: -12, bend: -4, a: 6, up: 0.5, f: 0.3, lift: 2, kf: 3 }], [36, { x: -3, hx: -6, hy: -9, bend: 3, a: 0, up: 1, f: 1, lift: 5, kf: 5, lf: 3, lean: -1 }, 'out'], [54, { x: -4, hx: -7, hy: -8, bend: 4, a: 0, up: 1, f: 1, lift: 5, kf: 5, lf: 3, lean: -1, k: 1 }]] },
    'attack.active': { ticks: 4, step: 2, keys: [[0, { x: 2, hx: 11, hy: -4, bend: 0, a: 0, up: 0, f: 1, lf: 5, kf: 3, lb: -5, oy: -4 }], [4, { x: 2, hx: 12, hy: -3, bend: 0, a: 0, up: 0, f: 1, lf: 5, kf: 3, lb: -5, oy: -4 }]] },
    'attack.recovery': { ticks: 46, step: 6, keys: [[0, { x: 2, hx: 12, hy: -2, bend: 0, a: 6, f: null, lf: 5, kf: 3, lb: -5 }], [18, { x: 1, hx: 11, hy: 2, bend: 1, a: 36, f: null, lf: 4, kf: 2, lb: -4, m: 1 }], [34, { hx: 8, hy: -6, bend: -1, a: 18, f: null }], [46, {}]] },
  } });

// ═════════ Sứa Rải Chuông: vòm là đường hình chuông, tua giữa dài nhất. ═════════
function bell(px, h, s, fill, m) {
  const W = Math.round(s * 1.5 + 4); for (let x = -W; x <= W; x++) { const top = -Math.round(1 + h * Math.exp(-((x + 0.5) ** 2) / (2 * s * s))); const g = -(x / (s * s)) * h * Math.exp(-(x * x) / (2 * s * s)); const bot = 1 + Math.round(1.6 * Math.sqrt(Math.max(0, 1 - (x / (W + 1)) ** 2))); for (let y = top; y < bot; y++) { const v = (y - top) / Math.max(2, bot - top); const l = 0.98 - v * 0.7 + g * 0.1; px.put(x, y, l > 0.93 ? 'xs4' : l > 0.7 ? 'xs3' : l > 0.42 ? 'xs2' : 'xs1'); } if ((x + 60) % 6 < 3 && Math.abs(x) < W) px.put(x, bot, 'xs3').put(x, bot - 1, 'xs4'); }
  for (const k of [-1, 1]) for (let y = -Math.round(h * 0.75); y < -1; y++) { const w = s * Math.sqrt(2 * Math.log(Math.max(1.02, h / Math.max(1, -y)))) * 0.55; px.tint((i, j) => (j === y && i === Math.round(k * w) ? -1 : 0)); } // gân dọc
  const n = (W - 3) * 2; px.R('slot', -W + 2, -1, W * 2 - 3, 2); if (fill > 0) px.R('dim', -W + 3, -1, Math.round(n * fill), 1); if (fill !== null) px.R('glow', -W + 3 + Math.round((n - 3) * Math.max(0, fill)), -1, 3, 1);
  const y = -Math.round(h * 0.4); if (m) px.R('eyeD', -1, y + 1, 3, 1).R('eyeD', 5, y + 1, 3, 1); else px.R('eyeD', -1, y - 1, 2, 3).R('eyeD', 4, y - 1, 2, 3).put(0, y - 1, 'eye').put(5, y - 1, 'eye'); px.R('rose', -4, y + 2, 2, 1).R('rose', 6, y + 2, 2, 1); px.S('glow', [-3, -Math.round(h * 0.86), -5, -Math.round(h * 0.6)], { clip: true });
}
function tua(px, len, wave, main, lit) { const w = main ? 1.7 : 1.1; px.T(main ? 'pa' : 'xs', [[0, 0, w], [wave, len * 0.35, w], [-wave, len * 0.72, w * 0.9], [0, len, w * 0.8]], { lift: main ? 0 : -0.12 }); px.R(lit ? 'glow' : main ? 'pa4' : 'xs4', -1, Math.round(len), 3, 2).put(0, Math.round(len) + 2, lit ? 'glow' : 'xs2'); }
{ const X = [-10, -5, 0, 5, 10], L = [6, 10, 15, 10, 6];
  beast({ key: 'enemy/enemy.sua_chuong', fly: true, hitbox: [26, 22], note: 'Sứa có vòm hình chuông: chỗ giữa cao nhất cũng là chỗ tua dài nhất, hai bên thấp dần. Rải xong thì xẹp và sà xuống.',
    order: ['t0', 't4', 't1', 't3', 't2', 'bell'], base: { y: 0, h: 15, s: 6.5, f: 0, m: 0, k: 1, w: 1, ph: 0, lit: 0, add: 0, x: 0 },
    draw(d, p) { X.forEach((x, i) => d.at(`t${i}`, p.x + x * (p.k2 ?? 1), p.y - 15, tua, q(Math.max(1, L[i] * p.k + p.add)), q(sin(p.ph + i * 0.2) * p.w), i === 2, p.lit > Math.abs(i - 2))); d.at('bell', p.x, p.y - 16, bell, q(p.h), q(p.s, 0.5), p.f === null ? null : q(p.f, 0.125), p.m); },
    anims: {
      idle: { ticks: 72, step: 9, loop: true, f: (t, u) => ({ ph: u, y: Math.round(sin(u) * 1.4), h: 15 - (u > 0.5 ? 1 : 0), m: u > 0.86 ? 1 : 0, w: 2 }) },
      run: { ticks: 32, step: 4, loop: true, f: (t, u) => ({ ph: u, y: Math.round(sin(u)), h: 14 + sin(u) * 2, s: 6.5 - sin(u) * 0.6, w: 2, k: 1 - sin(u) * 0.12 }) },
      hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, y: -2, h: 11 + 3 * u, s: 8, w: 3, ph: u, m: 1, f: null }) },
      ko: { ticks: 28, step: 4, f: (t, u) => ({ y: Math.round(-2 + 15 * e01(u)), h: 14 - 8 * e01(u), s: 6.5 + 2.5 * u, k: 1 - 0.9 * e01(u), w: 1, m: 1, f: null }) },
      stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: Math.round(sin(u * 2) * 2) - 1, y: 1, h: 12, s: 7.5, w: 3, ph: u * 2, m: 1, f: null }) },
      'attack.startup': { ticks: 88, step: 8, keys: [[0, {}], [28, { y: -1, h: 17, s: 6, k: 0.8, f: 0.3, w: 0.8 }], [56, { y: -3, h: 20, s: 5.5, k: 0.55, f: 0.8, lit: 1, w: 0.4, m: 1 }], [72, { y: -4, h: 22, s: 5, k: 0.4, f: 1, lit: 2, w: 0, m: 1 }], [88, { y: -4, h: 22, s: 5, k: 0.4, f: 1, lit: 3, w: 0, m: 1 }]] },
      'attack.active': { ticks: 6, step: 2, keys: [[0, { y: -2, h: 11, s: 8, k: 1.3, f: 1, lit: 3, w: 0 }], [6, { y: 0, h: 9, s: 9, k: 1.4, f: 1, lit: 3, w: 0 }]] },
      'attack.recovery': { ticks: 90, step: 9, f: (t, u) => { const b = e01(u * 3 - 2); return { y: Math.round(6 - 6 * b), h: 8 + 7 * b + (u < 0.66 && sin(u * 4) > 0 ? 1 : 0), s: 9 - 2.5 * b, k: 0.7 + 0.3 * b, w: 1.4, ph: u * 3, f: u > 0.8 ? 0 : null, m: u < 0.75 ? 1 : 0 }; } },
    } });
}

// ═════════ Trùng Phân Bào: hai thùy trong mờ thắt eo, mỗi thùy một nhân. ═════════
function lobe(px, rx, ry, look, m, back, fill) {
  const cy = -ry + 0.5; px.E('lab', 0, cy, rx, ry, { lift: back ? -0.12 : 0.02 }); px.P(back ? 'lab1' : 'lab2', [-rx - 3, 0, -rx * 0.7, -3, rx * 0.7, -3, rx + 3, 0]); px.cut((x, y) => y >= 0);
  const e = []; px.each((x, y) => { if (!px.has(x + 1, y) || !px.has(x - 1, y)) e.push([x, y]); }); for (const [x, y] of e) px.put(x, y, y < cy ? 'lab3' : 'lab2'); px.rim('lab4');
  px.E('lab1', rx * 0.45, cy + ry * 0.45, 1.3).E('lab4', -rx * 0.5, cy + ry * 0.5, 1).E('lab1', -rx * 0.55, cy - ry * 0.1, 1); px.S('glow', [-rx * 0.35, cy - ry * 0.68, -rx * 0.6, cy - ry * 0.4]);
  const X = Math.round(look), Y = Math.round(cy - 0.6); if (rx < 4) return; px.E('lab0', X, Y, 3.6, 3.4, { clip: true }).E('slot', X, Y, 2.8, 2.6, { clip: true });
  if (m) px.R('lab3', X - 2, Y, 4, 1); else px.R('glow', X, Y - 2, 2, 2); if (fill > 0) px.R('dim', X - 2, Y + 1, Math.max(1, Math.round(4 * fill)), 1);
}
function gulp(px, rx, ry, open) { // thùy trước há ra như bao tay, miệng hướng về phía trước
  const cy = -ry; px.E('lab', 0, cy, rx, ry, { lift: 0.04 }); px.cut((x, y) => y >= 0); const a = open * D; px.cut((x, y) => { const g = Math.atan2(y + 0.5 - cy - 1, x + 0.5 + rx * 0.35); return Math.abs(g + 0.12) < a && x > -rx * 0.35; });
  const inn = []; px.each((x, y) => { if (!px.has(x + 1, y) || !px.has(x, y + 1) || !px.has(x, y - 1)) inn.push([x, y]); }); for (const [x, y] of inn) px.put(x, y, 'lab4');
  px.scan(-rx * 0.35, cy - ry, rx * 0.55, 0, (x, y) => { if (!px.has(x, y) && ((x + 0.5) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 0.62) px.put(x, y, x < 0 ? 'slot' : 'lab0'); }); px.E('slot', -rx * 0.45, cy - ry * 0.45, 2.4, 2).R('glow', Math.round(-rx * 0.45), Math.round(cy - ry * 0.45) - 1, 2, 2);
}
const waist = (px, w, h, f) => { px.P('lab1', [-w, 0, -w, -h - 2, 0, -h, w, -h - 2, w, 0]).S('lab3', [-w, -h - 2, 0, -h - 1, w, -h - 2], { clip: true }); px.slit([0, -2, 0, -h], f, 3); };
beast({ key: 'enemy/enemy.phan_bao', hitbox: [26, 20], note: 'Giọt sống hai thùy, mỗi thùy một nhân biết nhìn. Eo thắt là khe đen; lấy đà thì thùy trước há ra như chiếc găng rồi trùm tới.',
  order: ['back', 'waist', 'front'], base: { x: 0, bx: -7, br: 8, bh: 7.5, fx: 6, fr: 9.5, fh: 9.5, wh: 6, ww: 4, f: 0, m: 0, lb: 2, lf: 3, g: 0, y: 0 },
  draw(d, p) { d.at('back', p.x + p.bx, p.y, lobe, q(p.br, 0.5), q(p.bh, 0.5), q(p.lb), p.m, true, 0); d.at('waist', p.x + (p.bx + p.fx) / 2 - 1, 0, waist, q(p.ww), q(p.wh), p.f === null ? null : q(p.f, 0.25)); if (p.g > 0) d.at('front', p.x + p.fx, p.y, gulp, q(p.fr, 0.5), q(p.fh, 0.5), q(p.g, 6)); else d.at('front', p.x + p.fx, p.y, lobe, q(p.fr, 0.5), q(p.fh, 0.5), q(p.lf), p.m, false, 0); },
  anims: {
    idle: { ticks: 72, step: 9, loop: true, f: (t, u) => ({ fh: 9.5 + sin(u) * 0.8, fr: 9.5 - sin(u) * 0.5, bh: 7.5 - sin(u) * 0.8, br: 8 + sin(u) * 0.5, m: u > 0.86 ? 1 : 0, lf: u > 0.5 ? 1 : 3, lb: u > 0.5 ? 0 : 2 }) },
    run: { ticks: 28, step: 4, loop: true, f: (t, u) => ({ fx: 6 + sin(u) * 2.4, bx: -7 + sin(u + 0.3) * 2.4, fh: 9.5 - sin(u), fr: 9.5 + sin(u), bh: 7.5 + sin(u + 0.3) }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, fr: 7.5 + 2 * u, fh: 11.5 - 2 * u, br: 9.5, bh: 6, m: 1, f: null }) },
    ko: { ticks: 28, step: 4, f: (t, u) => { const k = e01(u * 1.2); return { fr: 9.5 + 4 * k, fh: 9.5 - 6.5 * k, br: 8 + 4 * k, bh: 7.5 - 5 * k, wh: 6 - 4.5 * k, fx: 6 + 2 * k, bx: -7 - 2 * k, m: 1, f: null }; } },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -1, fr: 10 + sin(u * 3), fh: 8.5 - sin(u * 3), br: 8 - sin(u * 3), bh: 7 + sin(u * 3), m: 1, f: null }) },
    'attack.startup': { ticks: 36, step: 4, keys: [[0, {}], [10, { fx: 4, fr: 8.5, fh: 11, g: 0.1, f: 0.4, lf: 2 }], [12, { fx: 2, fr: 9, fh: 11.5, g: 18, f: 0.5 }, 'snap'], [26, { x: -4, fx: 1, bx: -8, fr: 10, fh: 13, g: 42, f: 1, br: 9.5, bh: 6 }, 'out'], [36, { x: -5, fx: 0, bx: -8, fr: 10, fh: 13.5, g: 48, f: 1, br: 9.5, bh: 6 }]] },
    'attack.active': { ticks: 5, step: 2, keys: [[0, { fx: 20, bx: -4, fr: 13, fh: 10.5, g: 30, f: 1, wh: 4, ww: 12, br: 7, bh: 6 }], [5, { fx: 21, bx: -3, fr: 13, fh: 9.5, g: 6, f: 1, wh: 4, ww: 12, br: 7, bh: 6 }]] },
    'attack.recovery': { ticks: 34, step: 5, keys: [[0, { fx: 18, bx: -4, fr: 12, fh: 7.5, f: null, wh: 3, ww: 10, br: 7, bh: 6, m: 1 }], [14, { fx: 13, bx: -5, fr: 11.5, fh: 7, f: null, wh: 3, ww: 7, m: 1 }], [34, {}]] },
    swell: { ticks: 78, step: 6, f: (t, u) => { const k = e01(u * 1.1), j = u > 0.5 && (t / 6) % 2 ? 0.5 : 0; return { fx: 6 + 5 * k, bx: -7 - 5 * k, fr: 9.5 + 2.5 * k + j, fh: 9.5 + 3 * k + j, br: 8 + 3.5 * k + j, bh: 7.5 + 4 * k + j, wh: 6 + 3 * k, ww: 4 + 2 * k, f: u }; } },
    rest: { ticks: 60, step: 10, loop: true, f: (t, u) => ({ fr: 12, fh: 5.5 + sin(u) * 0.6, br: 10.5, bh: 4.5, wh: 2, fx: 7, bx: -8, m: 1, f: null }) },
  } });

// ═════════ Bọ Dây Chuyền: bụng là bình thủy tinh có chất lỏng sóng sánh, đuôi là sợi ngòi. ═════════
function flask(px, lvl, tilt, hot) {
  px.E('lab', 0, 0, 8.2, 7.8, { lift: -0.12 }); px.each(() => {}); const top = 7 - lvl * 14;
  px.scan(-7, -8, 8, 8, (x, y) => { const d = ((x + 0.5) / 6.8) ** 2 + ((y + 0.5) / 6.4) ** 2; if (d > 1) return; const s = top + x * tilt * 0.2; px.put(x, y, y < s - 1 ? 'lab1' : y < s ? (hot ? 'glow' : 'lab4') : hot === 2 ? (d > 0.55 ? 'dim' : 'glow') : hot ? (d > 0.6 ? 'lab3' : 'glow') : d > 0.62 ? 'lab2' : 'lab3'); });
  px.S('glow', [-4, -5, -6, -2]).put(-3, -6, 'glow').put(5, 4, 'lab4'); for (const [x, y] of [[-2, 3], [2, 1], [0, 5]]) if (y > top + 1) px.put(x, y, hot ? 'lab1' : 'lab4');
  px.R('st1', -3, -9, 6, 2).R('st3', -3, -9, 5, 1);
}
function fuse(px, a, spark) { const p = [[0, 0], [-2, -4], [-5, -6 - a], [-8, -5 - a], [-9, -2 - a]]; for (let i = 0; i + 1 < p.length; i++) px.S('slot', [...p[i], ...p[i + 1]]).S('pa2', [p[i][0], p[i][1] - 1, p[i + 1][0], p[i + 1][1] - 1]); const [x, y] = p[4]; if (spark === 2) px.R('glow', x - 2, y - 2, 4, 4).put(x - 4, y - 1, 'glow').put(x + 1, y - 4, 'glow').put(x - 1, y + 3, 'dim'); else if (spark) px.R('glow', x - 1, y - 2, 3, 3); else px.R('lab4', x - 1, y - 2, 2, 3); }
function bugHead(px, nk, jaw, m) { if (nk > 1) px.T('st', [[-nk, 0, 1.8], [0, 0, 2]], { lift: -0.1 }); px.E('st', 1, 0, 4.4, 3.8, { lift: 0.12 }); const j = Math.round(jaw); px.S('pa3', [4, 0, 7, -1 - j, 9, -j]).S('pa2', [4, 2, 7, 3 + j, 8, 3 + j]); if (m) px.R('eye', 1, -1, 3, 1); else px.R('eye', 0, -3, 3, 3).R('eyeD', 1, -2, 2, 2); px.S('st3', [0, -4, 2, -7]).put(3, -7, 'lab4'); }
const bugLeg = (px, w) => px.S('st2', [0, 0, 1 + w, 2, w, 5]).put(1 + w, 5, 'st3');
beast({ key: 'enemy/enemy.day_chuyen', hitbox: [16, 14], note: 'Bọ nhỏ kéo cái bụng thủy tinh to hơn thân, chất lỏng sóng sánh theo bước. Gục rồi thì chất lỏng sáng lên và ngòi cháy.',
  order: ['fuse', 'foot0', 'foot1', 'foot2', 'head', 'belly'], base: { x: 0, y: 0, lv: 0.5, tl: 0, hot: 0, a: 0, sp: 0, hx: 8, hy: -5, nk: 0, jaw: 0, m: 0, run: 0, ph: 0, by: 0 },
  draw(d, p) { d.at('fuse', p.x - 4, p.y - 15 + p.by, fuse, q(p.a), p.sp); [-6, -1, 4].forEach((x, i) => { const o = i * 0.5; d.at(`foot${i}`, p.x + x, -6 - (p.run ? Math.max(0, sin(p.ph + o + 0.25)) * 1.6 : 0), bugLeg, q(p.run ? sin(p.ph + o) * 2 : 0)); }); d.at('head', p.x + p.hx, p.y + p.hy, bugHead, q(p.nk), q(p.jaw), p.m); d.at('belly', p.x - 2, p.y - 10 + p.by, flask, q(p.lv, 0.1), q(p.tl), p.hot); },
  anims: {
    idle: { ticks: 60, step: 10, loop: true, f: (t, u) => ({ tl: Math.round(sin(u) * 1.4), by: u > 0.5 ? 1 : 0, a: u > 0.5 ? 1 : 0, m: u > 0.8 ? 1 : 0 }) },
    run: { ticks: 16, step: 3, loop: true, f: (t, u) => ({ run: 1, ph: u, tl: sin(u) * 3, by: -Math.round(Math.abs(sin(u)) * 1.4), a: Math.round(sin(u) * 1.4) }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, tl: 4 - 4 * u, hx: 7, hy: -7, m: 1, jaw: 2, a: 3 }) },
    ko: { ticks: 48, step: 4, f: (t, u) => ({ y: 0, by: u < 0.2 ? -2 : 2, hx: 9, hy: -3, m: 1, jaw: 1, lv: 0.5 + 0.4 * u, hot: u < 0.15 ? 0 : (t / 4) % 2 ? 1 : 2, sp: (t / 4) % 2 ? 1 : 2, a: 0 }) },
    stagger: { ticks: 40, step: 5, f: (t, u) => ({ x: -1, tl: sin(u * 3) * 4, by: 1, hx: 8, hy: -4, m: 1, jaw: 2 }) },
    'attack.startup': { ticks: 30, step: 4, keys: [[0, {}], [10, { x: -2, hx: 6, jaw: 1, lv: 0.6, tl: -2, sp: 1 }], [22, { x: -5, hx: 5, hy: -6, jaw: 3, lv: 0.8, tl: -4, by: 1, a: 2, sp: 1, hot: 1 }, 'out'], [30, { x: -5, hx: 5, hy: -6, jaw: 3, lv: 0.8, tl: -4, by: 1, a: 2, sp: 1, hot: 1 }]] },
    'attack.active': { ticks: 4, step: 2, keys: [[0, { x: 3, hx: 16, hy: -6, nk: 9, jaw: 3, lv: 0.6, tl: 4, a: -1, sp: 1 }], [4, { x: 4, hx: 17, hy: -5, nk: 10, jaw: 0, lv: 0.6, tl: 4, a: -1, sp: 1 }]] },
    'attack.recovery': { ticks: 30, step: 5, keys: [[0, { x: 4, hx: 15, hy: -4, nk: 8, m: 1, tl: 3 }], [14, { x: 2, hx: 12, hy: -4, nk: 5, m: 1, tl: -2 }], [30, {}]] },
  } });
/** Đời thứ hai: chỉ còn một thùy một nhân, mắt to gần bằng thân. */
beast({ key: 'enemy/enemy.phan_bao.small', hitbox: [14, 12], note: 'Con phân bào đời cuối: một giọt một nhân, không chia được nữa.',
  order: ['b'], base: { x: 0, y: 0, r: 7, h: 6.2, l: 1, m: 0, f: 0, g: 0 },
  draw(d, p) { if (p.g > 0) d.at('b', p.x, p.y, gulp, q(p.r, 0.5), q(p.h, 0.5), q(p.g, 6)); else d.at('b', p.x, p.y, lobe, q(p.r, 0.5), q(p.h, 0.5), q(p.l), p.m, false, q(p.f, 0.5)); },
  anims: {
    idle: { ticks: 60, step: 10, loop: true, f: (t, u) => ({ h: 6.2 + sin(u) * 0.6, r: 7 - sin(u) * 0.5, l: u > 0.5 ? 0 : 2, m: u > 0.8 ? 1 : 0 }) },
    run: { ticks: 20, step: 4, loop: true, f: (t, u) => ({ y: -Math.round(Math.abs(sin(u)) * 2), h: 6.2 + sin(u * 2) * 0.8, r: 7 - sin(u * 2) * 0.6, l: 2 }) },
    hitstun: { ticks: 12, step: 4, f: (t, u) => ({ x: -3 + 2 * u, h: 7.5 - u, r: 6, m: 1 }) },
    ko: { ticks: 24, step: 4, f: (t, u) => ({ r: 7 + 3 * e01(u), h: 6 - 4 * e01(u), m: 1 }) },
    'attack.startup': { ticks: 36, step: 4, keys: [[0, {}], [12, { x: -2, h: 7, r: 6.5, g: 18 }], [28, { x: -4, h: 8, r: 7, g: 42 }, 'out'], [36, { x: -4, h: 8, r: 7, g: 48 }]] },
    'attack.active': { ticks: 5, step: 2, keys: [[0, { x: 9, r: 9, h: 6.5, g: 30 }], [5, { x: 11, r: 9, h: 6, g: 6 }]] },
    'attack.recovery': { ticks: 34, step: 5, keys: [[0, { x: 10, r: 9, h: 4.5, m: 1 }], [16, { x: 6, r: 8.5, h: 4.5, m: 1 }], [34, {}]] },
  } });
