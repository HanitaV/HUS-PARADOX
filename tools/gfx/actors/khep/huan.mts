// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
// npx tsx tools/gfx/actors/khep/huan.mts  →  rigs/actor/huan.rig.json, rigs/prop/obj.huan_stamp.rig.json
// Huân, 23: "chưa sai bao giờ". Đứng thẳng như thước, hai bên đối xứng, áo cài kín. Động tác gọn theo góc vuông; chỉ dải tem ở cổ tay là không chịu đứng yên.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ROOT, R, L, P, spr, make, legParts, whipParts, tones, seam, on, off, slash, dust, sh, face, runner, onTorso, rot, wantsYield } from './kit.ts';
const HY = -13, at = onTorso(HY);
const pal = { ...tones('huan'), hair: '#4b5273', hairLight: '#7d86ad', hairDark: '#333853', pants: '#8b8399', pantsLight: '#b3abc0', pantsDark: '#6a6279', shoe: '#8a4a74', shoeDark: '#6b3a5b', sole: '#3d3547', gold: '#e9c46a' };
const M = { H: 'hair', h: 'hairLight', k: 'hairDark', S: 'skin', s: 'skinDark', r: 'blush', e: 'eye', b: 'main', B: 'dark', l: 'light', m: 'mid', w: 'white', W: 'shade', y: 'gold' };
const HP: [number, number] = [6, 12]; const F = face(HP, M);
const head = [ // rẽ ngôi giữa, hai mái bằng nhau từng điểm
  '..hhhhkhhhh..',
  '.hHHHHkHHHHh.',
  'hHHHHHkHHHHHh',
  'HHHHHkSkHHHHH',
  'HHHHkSSSkHHHH',
  'HHHkSSSSSkHHH',
  'kHkSSSSSSSkHk',
  '.HkSSSSSSSkH.',
  '.ksSSSSSSSSs.',
  '..sSSSSSSSS..',
  '..ssSSSSSSs..',
  '....ssss.....'];
const torso = [ // vai vuông, sơ mi trắng, gi-lê cài kín, cà vạt
  'wwwwwBBwwwww',
  'wwwwwBBwwwww',
  'wbbwwBBwwbbw',
  'WbbbwBBwbbbw',
  'WbbbbBBbbbbw',
  'WbbbbbBbbbbm',
  '.bbbbbybbbm.',
  '.bbbbbbbbbm.',
  '.Bbbbbybbbm.',
  '.Bbbbbbbbbm.',
  '.Bbbbbybbbm.',
  '.BBBBBBBBBB.'];
/** Con tem w×h, mép răng cưa sáng, giữa là hai mảnh khít bậc thang. Tâm ở (0,0). */
const stamp = (w: number, h: number, step = 4, d = 1): any[] => { const x = -w / 2, y = -h / 2, nx = Math.floor(w / step), ny = Math.floor(h / step), b = Math.max(2, Math.round(w / 12)), iw = w - 2 * (b + d), ih = h - 2 * (b + d), ix = x + b + d, iy = y + b + d, q = 4;
  return [R('light', x + d, y + d, w - 2 * d, h - 2 * d), { t: 'repeat', nx, ny: 2, dx: step, dy: h - d, shapes: [R('light', x + d, y, step - 2 * d, d)] }, { t: 'repeat', nx: 2, ny, dx: w - d, dy: step, shapes: [R('light', x, y + d, d, step - 2 * d)] },
    R('main', ix, iy, iw, ih), R('dark', ix + 1, iy + 1, iw - 2, ih - 2), ...Array.from({ length: q - 1 }, (_, i) => { const cw = Math.floor((iw - 2) / q), ch = Math.floor((ih - 2) / q); return R('mid', ix + 1 + i * cw, iy + 1 + (i + 1) * ch, cw, ih - 2 - (i + 1) * ch); })]; };
const SEG = 6;
const tem = (i: number) => [R('light', -3, 0, 6, 6), R('main', -2, 1, 4, 4), R('dark', 0, 1, 2, 2), R('ink2', -3, 5.5, 1, 1), R('ink2', 2, 5.5, 1, 1)].filter((s) => s.c !== 'ink2');
const parts = [
  ...legParts({ th: ['pants', 'pantsDark'], hi: 'pantsLight', shoe: ['shoe', 'shoeDark'], sole: 'sole', w: 3.6, leg: 5.6, pf: 2, pb: -2 }),
  { id: 'armB', parent: 'torso', pivot: [5, -9.5], z: 14, shapes: [L('shade', [0, 0, 0, 4.2], 3.6)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 4.8], z: 28, shapes: [L('shade', [0, 0, 0, 3.4], 3.2)] },
  { id: 'handB', parent: 'foreB', pivot: [0, 5], z: 29, shapes: [R('main', -1.5, -2, 3, 1), R('skinDark', -1.5, -1, 3, 3)] },
  { id: 'torso', parent: 'hip', pivot: [0, 0], z: 26, shapes: [...spr(torso, 6, 11, M), ...seam(-4, -7)] },
  { id: 'head', parent: 'torso', pivot: [0, -11], z: 30, shapes: spr(head, HP[0], HP[1], M) },
  { id: 'eyes', parent: 'head', pivot: [0, 0], z: 31, shapes: F([[4, 6, 'k', 2, 1], [8, 6, 'k', 2, 1], [5, 7, 'e', 1, 2], [8, 7, 'e', 1, 2], [7, 10, 's', 1, 1]]) },
  { id: 'eyesShut', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: F([[4, 8, 'e', 2, 1], [8, 8, 'e', 2, 1], [7, 10, 's', 1, 1]]) },
  { id: 'eyesFocus', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: F([[4, 6, 'k', 2, 1], [8, 6, 'k', 2, 1], [4, 7, 'e', 2, 1], [8, 7, 'e', 2, 1], [6, 10, 's', 2, 1]]) },
  { id: 'eyesHurt', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: F([[4, 7, 'e', 2, 2], [8, 7, 'e', 2, 2], [5, 7, 'w'], [9, 7, 'w'], [6, 10, 'e', 2, 1]]) },
  { id: 'armF', parent: 'torso', pivot: [-4.5, -9.5], z: 40, outline: true, shapes: [L('white', [0, 0, 0, 4.2], 4), R('shade', -2, 1, 1, 4)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 4.8], z: 42, outline: true, shapes: [L('white', [0, 0, 0, 3.4], 3.6), R('shade', -2, 0, 1, 3)] },
  { id: 'handF', parent: 'foreF', pivot: [0, 5], z: 43, shapes: [R('skin', -1.5, -1, 3, 3)] },
  // Cuộn tem đeo cổ tay: một ống tròn nhìn ngang, hai mép răng sáng.
  { id: 'reel', parent: 'foreF', pivot: [0, 2.6], z: 45, outline: true, shapes: [R('main', -3, -2, 6, 5), R('mid', -2, -2, 1, 5), R('dark', 2, -2, 1, 5), R('light', -3, -3, 6, 1), R('light', -3, 2, 6, 1), R('light', -4, -2, 1, 1), R('light', -4, 0, 1, 1), R('light', 3, -2, 1, 1), R('light', 3, 0, 1, 1)] },
  { id: 'r1', parent: 'reel', pivot: [0, 2], z: 44, shapes: tem(0).slice(0, 3) }, { id: 'r2', parent: 'r1', pivot: [0, 6], z: 44, shapes: tem(1).slice(0, 3) },
  ...whipParts(3, SEG, 44, tem),
  { id: 'press', parent: 'foreF', pivot: [0, 8], z: 46, hidden: true, outline: true, shapes: stamp(16, 16) },
  { id: 'cup', parent: 'foreF', pivot: [0, 6], z: 47, hidden: true, shapes: [R('shade', -2, -1, 4, 5), R('white', -2, -1, 1, 5), R('main', -2, 3, 4, 1)] },
  { id: 'g', pivot: [0, 0], z: 50, hidden: true, outline: true, shapes: stamp(24, 28) },
  { id: 'b1', pivot: [0, 0], z: 6, hidden: true, outline: true, shapes: stamp(36, 36, 6, 2) }, { id: 'b2', pivot: [0, 0], z: 5, hidden: true, outline: true, shapes: stamp(42, 48, 6, 2) }, { id: 'b3', pivot: [0, 0], z: 4, hidden: true, outline: true, shapes: stamp(48, 54, 6, 2) },
  // Tem rời bật ra khi trúng đòn.
  ...['n1', 'n2', 'n3'].map((id) => ({ id, pivot: [0, 0], z: 8, hidden: true, outline: true, shapes: tem(0).slice(0, 3).map((q) => ({ ...q, y: q.y - 3 })) })),
];
const strip = ['r1', 'r2'], W = on('w1', 'w2', 'w3'), noW = off('w1', 'w2', 'w3'), foc = { eyes: false, eyesFocus: true }, cut = { eyes: false, eyesShut: true }, ow = { eyes: false, eyesHurt: true };
const out = { ...W, ...off(...strip) }, home = { ...noW, ...on(...strip) };
const back = (t: number, o: any = {}) => sh({ ...foc, ...out, ...o }, [t, { eyesFocus: false, eyes: true, ...home }]);
const rest = { hx: 0, T: 0, hd: 0, af: 134, ff: 102, ab: 60, fb: 82, ru: 0, pr: 0, cv: 0, fx: 3, bx: -3 };
const tick = (i: number, x: number, y: number, r = 0) => ({ [`n${i}x`]: x, [`n${i}y`]: y, [`n${i}r`]: r });
const drop = (i: number, x: number, y: number) => ({ [`b${i}x`]: x, [`b${i}y`]: y });
for (const i of [1, 2, 3]) Object.assign(rest, tick(i, 0, -14), drop(i, 0, -120));
make({
  id: 'huan', hitbox: [14, 31], pal, rest, hipY: HY, leg: 5.6, feet: [2, -2], neck: [0, -11], sh: { f: [-4.5, -9.5], b: [5, -9.5], u: 4.8, l: 5 },
  note: 'Huân, người dán tem của Nhà Khép. Sinh từ tools/gfx/actors/khep/huan.mts. reel = cuộn tem ở cổ tay; r1, r2 = dải tem thả, trễ nhịp; w1-w3 = dải tem bung thẳng khi đánh; press = tem to trong lòng bàn tay; g, b1-b3 = tem lớn của Chiêu 2 và tuyệt kỹ; n1-n3 = tem rời. Tem là hình khối, không chữ số. Thua thì chỉnh hai tay áo, không ngã.',
  parts, whip: ['w1', 'w2', 'w3'], whipLen: SEG, half: 3,
  chains: [{ ids: strip, at: (p) => { const o = at(p, -4.5, -9.5), a = rot(0, 4.8, p.af - 90), b = rot(0, 3, p.ff - 90); return [o[0] + a[0] + b[0], o[1] + a[1] + b[1]]; }, rate: [0.4, 0.24], hang: 0, drag: 0.4, wave: 8, period: 64, lo: -999, hi: 999, len: 5.6, parentAngle: (p) => p.ff - 90 }],
  extra: (p) => { const o: any = { press: { r: 90 - p.ff + p.pr } }; for (const i of [1, 2, 3]) { o['b' + i] = { x: p[`b${i}x`] ?? 0, y: p[`b${i}y`] ?? -120 }; o['n' + i] = { x: p[`n${i}x`] ?? 0, y: p[`n${i}y`] ?? -14, r: p[`n${i}r`] ?? 0 }; } for (const k of Object.keys(o)) for (const c of Object.keys(o[k])) o[k][c] = Math.round(o[k][c] * 10) / 10 + 0; return o; },
  frames: { 'ultimate.startup': [200, 120, 46, 108], 'ultimate.active': [200, 120, 46, 108], 'ultimate.recovery': [200, 120, 46, 108], 'skill2.active': [130, 72, 46, 60], 'skill2.startup': [130, 72, 46, 60], 'skill2.recovery': [130, 72, 46, 60] },
  anims: ({ A, add, move }) => {
    // Đứng yên: kéo hai tay áo cho dài bằng nhau, so lại, buông.
    add('idle', { ticks: 192, step: 8, loop: true, keys: [{ t: 0, p: {} }, { t: 32, p: { hy: 0.6 } }, { t: 64, p: {} }, { t: 84, p: {} }, { t: 96, p: { af: 74, ff: 6, ab: 96, fb: 176, hd: 5 } }, { t: 108, p: { af: 78, ff: 2, ab: 92, fb: 170, hd: 5 } }, { t: 120, p: { af: 74, ff: 6, ab: 96, fb: 176, hd: 5 } }, { t: 132, p: { af: 78, ff: 2, ab: 92, fb: 170, hd: 5 } }, { t: 148, p: {} }, { t: 170, p: { hy: 0.6 } }],
      show: [[0, { eyes: true, eyesShut: false }], [40, { eyes: false, eyesShut: true }], [48, { eyes: true, eyesShut: false }], [152, { eyes: false, eyesShut: true }], [160, { eyes: true, eyesShut: false }]] });
    const run = runner(2.35, 16, 5, 6, 4);
    add('run', { ticks: 16, step: 2, loop: true, vx: 2.35, keys: [{ t: 0, p: {} }], show: sh({ eyes: true }), events: [dust(4, 5, -8, 3, -1), dust(12, 4, -8, 3, -1)], // tay gập vuông, vung đều
      fn: (t, p) => { const [f, b] = run(t); const s = Math.cos((t / 16) * Math.PI * 2 - 0.35); const bob = Math.cos(((t - 1.6) / 8) * Math.PI * 2);
        return { ...p, hx: 0, hy: 0.3 + 1.1 * bob, T: 5 + bob, hd: 0, hdy: bob > 0.6 ? 1 : 0, fx: f[0], fy: Math.max(0, f[1]), fa: f[2], bx: b[0], by: Math.max(0, b[1]), ba: b[2], af: 96 + 36 * s, ff: 6 + 36 * s, ab: 96 - 36 * s, fb: 6 - 36 * s }; } });
    const air = { free: 1, hy: -1.5 };
    add('jump', { ticks: 16, step: 4, vy: -4, vx: 1, keys: [{ t: 0, p: { ...air, T: 3, af: 100, ff: 96, ab: 84, fb: 80, fx: 2, fy: 0, fa: 45, bx: -2, ba: 50 } }, { t: 8, p: { ...air, T: 2, af: 104, ff: 100, ab: 80, fb: 74, fx: 3, fy: 4, fa: 15, bx: -3, by: 2, ba: 45 } }] });
    add('fall', { ticks: 16, step: 4, loop: true, vy: 4, vx: 1, keys: [{ t: 0, p: { ...air, T: -2, af: 168, ff: 178, ab: 12, fb: 2, fx: 4, fy: 3, fa: 10, bx: -4, by: 3, ba: 30 } }, { t: 8, p: { ...air, T: -2, af: 174, ff: 186, ab: 6, fb: -6, fx: 4, fy: 4, fa: 10, bx: -4, by: 4, ba: 30 } }] });
    // Đỡ: giơ con tem to như tấm biển, tay kia sau lưng.
    const G = { hx: -1, hy: 1, T: -2, af: 60, ff: 4, ab: 110, fb: 170, fx: 4, bx: -5 }, gs = { press: true };
    add('guard', { ticks: 24, step: 2, keys: [{ t: 0, p: { ...G, hx: 0, af: 64, ff: 10 }, e: 'out' }, { t: 2, p: G }, { t: 24, p: { ...G, hy: 1.4 } }], show: sh({ ...foc, ...gs }) });
    add('parry', { ticks: 8, step: 2, keys: [{ t: 0, p: { ...G, hx: 1, T: 5, af: 30, ff: 0 }, e: 'out' }, { t: 4, p: { ...G, hx: 1, T: 5, af: 26, ff: 0 } }, { t: 8, p: G }], show: sh({ ...foc, ...gs }), events: [slash(0, 6, 12, -18, 14, -65, 50, 3)] });
    add('blockstun', { ticks: 16, step: 2, keys: [{ t: 0, p: { ...G, hx: -3, T: -9, af: 76, ff: 0, pr: -8, fx: 2, bx: -7 }, e: 'out' }, { t: 5, p: { ...G, hx: -3, T: -8, af: 72, ff: 0, pr: -6, fx: 2, bx: -7 } }, { t: 16, p: { ...G, hx: -2, T: -4, fx: 2, bx: -7 } }], show: sh({ ...cut, ...gs }), events: [dust(0, 10, -8, 3, -1)] });
    const lit = { ...tick(1, 17, -3, 0), ...tick(2, 24, -3, 90), ...tick(3, -13, -3, 0) };
    add('guardbreak', { ticks: 48, step: 4, keys: [
      { t: 0, p: { hx: -2, T: -13, hd: -8, af: 196, ff: 216, ab: 0, fb: -30, fx: 3, bx: -6, ...tick(1, 13, -20, 20), ...tick(2, 16, -16, -30), ...tick(3, 4, -28, 40) }, e: 'lin' }, { t: 8, p: { hx: -3, T: -18, hd: -10, af: 206, ff: 230, ab: -10, fb: -44, fx: 3, bx: -7, ...tick(1, 16, -28, 60), ...tick(2, 22, -22, -80), ...tick(3, -8, -36, 100) } },
      { t: 20, p: { hx: 0, hy: 2, T: 18, hd: 10, af: 92, ff: 84, ab: 84, fb: 88, fx: 4, bx: -4, ...lit } }, { t: 34, p: { hx: 0, hy: 2.4, T: 20, hd: 12, af: 92, ff: 80, ab: 84, fb: 86, fx: 4, bx: -4, ...lit } }, { t: 42, p: { T: 6, hy: 1, ...lit } }, { t: 48, p: { ...lit } }],
      show: sh({ ...ow, ...on('n1', 'n2', 'n3') }, [36, { eyesHurt: false, eyes: true }]) });
    add('hitstun', { ticks: 24, step: 3, keys: [{ t: 0, p: { hx: -2, T: -15, hd: -9, af: 140, ff: 170, ab: 30, fb: 0, fx: 4, fy: 1, fa: -15, bx: -5, ...tick(1, 12, -18, 10) }, e: 'out' }, { t: 5, p: { hx: -3, hy: 1, T: -19, hd: -11, af: 150, ff: 184, ab: 20, fb: -12, fx: 4, fy: 1, fa: -18, bx: -6, ...tick(1, 17, -25, 80) } }, { t: 14, p: { hx: -1, hy: 1.4, T: 10, hd: 8, af: 90, ff: 70, ab: 80, fb: 60, fx: 4, bx: -5, ...tick(1, 21, -11, 160) } }, { t: 24, p: { hx: -1, hy: 1, T: 6, hd: 5, fx: 4, bx: -5, ...tick(1, 23, -3, 180) } }], show: sh({ ...ow, n1: true }) });
    // Thua: lùi một bước, cuộn dải tem, kéo hai tay áo, chỉnh cà vạt, đứng nghiêm. Không ngã.
    const Q = { hx: -3, hy: 0, T: 0, hd: 8, fx: 0, bx: -6, af: 100, ff: 150, ab: 80, fb: 30 }; const Q2 = { ...Q, hd: 12, hdy: 1, af: 92, ff: 24, ab: 90, fb: 156 };
    const lose = (long: boolean): any => ({ ticks: long ? 80 : 48, step: 4, wave: 0.6, keys: [
      { t: 0, p: { hx: -1, T: -11, hd: -8, af: 120, ff: 60, ab: 40, fb: 10, fx: 3, fy: 1, fa: -12, bx: -3 }, e: 'out' }, { t: 8, p: { ...Q, T: 3, hd: 4, af: 90, ff: 60, ab: 86, fb: 80, fx: 2, fy: 1.6 } }, { t: 14, p: { ...Q2, hd: 14, af: 76, ff: 4, ab: 96, fb: 176 } }, { t: 20, p: { ...Q2, hd: 14, af: 82, ff: 0, ab: 90, fb: 168 } },
      { t: 28, p: { ...Q2, hd: 2, hdy: 0, af: 70, ff: -50, ab: 100, fb: 230 } }, { t: 34, p: { ...Q2, hd: 0, hdy: 0, af: 74, ff: -46, ab: 96, fb: 226 } }, { t: 42, p: Q2 }, { t: 48, p: Q2 }],
      show: sh(ow, [12, { eyesHurt: false, eyes: true }], [16, { r2: false }], [20, { r1: false }], [40, { eyes: false, eyesShut: true }]) });
    add('ko', lose(false)); if (wantsYield('huan')) add('yield', lose(true));
    add('getup', { ticks: 24, step: 3, keys: [{ t: 0, p: Q2 }, { t: 10, p: { ...Q, T: 0, hy: 1, hd: 0, af: 88, ff: 80, ab: 90, fb: 84 } }, { t: 24, p: {} }], show: sh({ ...cut, r1: false, r2: false }, [8, { eyesShut: false, eyes: true, r1: true }], [12, { r2: true }]) });
    add('tag_in', { ticks: 14, step: 2, vx: 2, keys: [{ t: 0, p: { hx: -2, T: 6, af: 130, ff: 60, ab: 60, fb: -20, fx: 6, fy: 2, fa: -15, bx: -7, ba: 20 }, e: 'out' }, { t: 5, p: { hx: 1, hy: 1.4, T: 2, fx: 4, bx: -4 } }, { t: 14, p: {} }], show: sh({ eyes: true }), events: [dust(1, 7, 7, 4, 1)] });
    add('tag_out', { ticks: 14, step: 2, keys: [{ t: 0, p: { flip: -1 }, e: 'out' }, { t: 14, p: { flip: -1, T: 4, af: 110, ff: 60, ab: 70, fb: 0, fx: 6, fy: 1, bx: -5, ba: 30 } }], show: sh(cut) });
    // Né: cả người nghiêng như một cây thước, hạ thấp mà lưng vẫn thẳng.
    const D = { hx: -1, hy: 5, T: 46, hd: -40, af: 220, ff: 226, ab: 214, fb: 222, fx: 9, bx: -9, by: 1, ba: 50 };
    add('dodge', { ticks: 22, step: 2, vx: 3, keys: [{ t: 0, p: { hy: 2, T: 24, hd: -14, af: 150, ff: 160, ab: 150, fb: 160, fx: 5, bx: -5 }, e: 'out' }, { t: 3, p: D, e: 'lin' }, { t: 14, p: { ...D, T: 42, hy: 4.6 } }, { t: 18, p: { hy: 2, T: 10, fx: 5, bx: -3 } }, { t: 22, p: { hy: 0.6 } }], show: sh(foc, [18, { eyesFocus: false, eyes: true }]), events: [dust(0, 8, -4, 5, -1), dust(8, 7, -4, 4, -1)] });

    // Ba cú: dán thẳng, dán ngang hông lên, dập tem to từ trên xuống. Tay kia luôn giữ sau lưng.
    const bk = { ab: 120, fb: 176 };
    const s1 = { ...bk, hx: -1, hy: 0.6, T: -6, hd: 4, af: 176, ff: 270, ru: 250, cv: 30, fx: 4, bx: -4 };
    const h1 = { ...bk, hx: 5, hy: 1.4, T: 8, hd: -6, af: 18, ff: 2, ru: 0, cv: 0, fx: 9, bx: -6, ba: 20 };
    move('attack', [6, [[0, { ...bk, af: 130, ff: 200, ru: 180, cv: 60 }], [4, s1], [6, { ...s1, T: -8 }]], { show: sh({ ...foc, ...out }) }],
      [3, [[0, h1], [3, { ...h1, af: 20, ff: 5, ru: 3 }]], { step: 1, vx: 1, kick: 3, show: sh({ ...foc, ...out }), events: [slash(0, 5, 5, -18, 27, -46, 6, 3), dust(0, 5, -8, 2, -1)] }],
      [11, [[0, { ...h1, af: 22, ff: 8, ru: 8, cv: 10 }], [5, { ...h1, hx: 2, T: 3, af: 50, ff: 10, ru: 10, cv: 80, fx: 6, bx: -4, ba: 0 }], [11, { hx: 1, fx: 4 }]], { show: back(6) }]);
    const s2 = { ...bk, hx: 0, hy: 2, T: 8, hd: -2, af: 140, ff: 180, ru: 150, cv: 30, fx: 5, bx: -5 };
    const h2 = { ...bk, hx: 6, hy: 1, T: 4, hd: -2, af: 14, ff: -4, ru: -8, cv: 0, fx: 10, bx: -6, ba: 24 };
    move('attack2', [6, [[0, { ...s2, T: 4, af: 100, ff: 90, ru: 90, cv: 50 }], [4, s2], [6, s2]], { show: sh({ ...foc, ...out }) }],
      [3, [[0, h2], [3, { ...h2, af: 8, ff: -10, ru: -18 }]], { step: 1, vx: 1, kick: 3, show: sh({ ...foc, ...out }), events: [slash(0, 5, 6, -15, 28, 34, -22, 4), dust(0, 5, -8, 2, -1)] }],
      [12, [[0, { ...h2, af: 4, ff: -14, ru: -24, cv: -8 }], [6, { ...h2, hx: 2, af: 40, ff: -20, ru: 0, cv: 80, fx: 7, bx: -4, ba: 0 }], [12, { hx: 1, fx: 4 }]], { show: back(7) }]);
    const s3 = { ...bk, hx: -2, hy: 1, T: -12, hd: 8, af: 250, ff: 278, pr: -14, fx: 4, fy: 1, fa: -12, bx: -6 };
    const h3 = { ...bk, hx: 8, hy: 3, T: 20, hd: -14, af: 14, ff: 6, fx: 14, bx: -6, ba: 32 };
    move('attack3', [10, [[0, { ...bk, hx: 1, T: 6, af: 60, ff: 0 }], [5, s3, 'lin'], [10, { ...s3, hx: -3, T: -15 }]], { show: sh({ ...foc, press: true }) }],
      [4, [[0, { ...h3, af: -20, ff: -24 }], [1, h3], [4, { ...h3, hy: 3.6, af: 22, ff: 16 }]], { step: 1, vx: 2, kick: 4, show: sh({ ...foc, press: true }), events: [slash(0, 6, 8, -14, 30, -78, 22, 7), dust(0, 8, 16, 5, 1), dust(0, 8, -8, 3, -1)] }],
      [18, [[0, { ...h3, hy: 3.6, af: 26, ff: 20 }], [8, { ...h3, hy: 3.6, T: 18, af: 30, ff: 26 }], [13, { ...bk, hx: 3, hy: 1, T: 5, af: 80, ff: 40, fx: 7, bx: -4 }], [18, { hx: 1, fx: 4 }]], { show: sh({ ...foc, press: true }, [9, { press: false }], [12, { eyesFocus: false, eyes: true }]) }]);
    const aw = { ...air, T: -6, hd: 4, af: 220, ff: 262, ru: 250, cv: 16, ab: 160, fb: 180, fx: 4, fy: 6, fa: 10, bx: -3, by: 5, ba: 45 }, ah = { ...air, hx: 2, T: 18, hd: -4, af: 24, ff: 32, ru: 34, cv: 2, ab: 170, fb: 190, fx: 4, fy: 3, fa: 25, bx: -5, by: 6, ba: 60 };
    move('air', [7, [[0, { ...aw, T: 0, af: 130, ff: 170, ru: 180 }], [4, aw], [7, aw]], { vy: 1, show: sh({ ...foc, ...out }) }], [4, [[0, ah], [4, { ...ah, af: 40, ff: 48, ru: 52 }]], { step: 1, vy: 2, show: sh({ ...foc, ...out }), events: [slash(0, 6, 3, -16, 25, -62, 40, 5)] }],
      [10, [[0, { ...ah, af: 46, ff: 56, ru: 64, cv: 16 }], [10, { ...air, fx: 4, fy: 4, bx: -4, by: 3, ba: 35 }]], { vy: 3, show: back(5) }]);
    // Dán tem xuống sàn: giơ tem cho xem, cúi gập người ấn phẳng.
    const p1 = { ...bk, hx: 5, hy: 5, T: 52, hd: -40, af: 62, ff: 58, fx: 10, bx: -6, ba: 40 };
    move('skill1', [9, [[0, { ...bk, af: 80, ff: 10 }], [5, { ...bk, hx: -1, T: -5, af: 50, ff: -10 }], [9, { ...bk, hx: -1, T: -7, hy: 1, af: 34, ff: -16 }]], { show: sh({ ...foc, press: true }) }], [2, [[0, p1]], { step: 1, kick: 4, show: sh({ ...foc, press: true }), events: [slash(0, 6, 8, -12, 24, -70, 30, 5), dust(0, 7, 20, 5, 1), dust(0, 7, 14, 3, -1)] }],
      [14, [[0, p1], [5, { ...p1, T: 46 }, 'io'], [14, {}]], { show: sh({ ...foc, press: false }, [8, { eyesFocus: false, eyes: true }]) }]);
    // Thu phần lẻ: gom tem rời vào lòng tay thành một con to, rồi đẩy thẳng ra.
    const c1 = { hx: -3, hy: 2.4, T: -10, hd: 6, af: 150, ff: 60, ab: 60, fb: 110, fx: 4, bx: -7 };
    const c2 = { hx: 7, hy: 3, T: 16, hd: -10, af: 6, ff: 2, ab: 8, fb: 4, fx: 14, bx: -7, ba: 34, gx: 33, gy: -19 };
    const orb = (t: number, p: any) => { const q = { ...p }; [[26, -34], [30, -8], [-18, -28]].forEach(([x, y], i) => { const k = Math.min(1, t / 9) ** 2; q[`n${i + 1}x`] = x + (-6 - x) * k; q[`n${i + 1}y`] = y + (-15 - y) * k; q[`n${i + 1}r`] = 90 * i + 120 * k; }); return q; };
    move('skill2', [14, [[0, { af: 120, ff: 40, ab: 40, fb: 100 }], [6, c1, 'lin'], [14, { ...c1, hx: -4, T: -13, gx: -3, gy: -14, gw: 0.6, gh: 0.6 }]], { fn: orb, show: sh({ ...foc, ...on('n1', 'n2', 'n3') }, [10, { ...off('n1', 'n2', 'n3'), press: true }]) }],
      [4, [[0, { ...c2, gx: 29 }], [2, c2], [4, { ...c2, gx: 34 }]], { step: 1, vx: 3, kick: 4, show: sh({ ...foc, g: true }), events: [slash(0, 6, 12, -18, 36, -58, 44, 8), dust(0, 8, 16, 7, 1), dust(0, 8, -9, 4, -1)] }],
      [24, [[0, { ...c2, gx: 34 }], [8, { ...c2, hy: 3.4, T: 14, gx: 33 }, 'io'], [15, { hx: 3, hy: 1, T: 4, af: 70, ff: 40, ab: 70, fb: 50, fx: 7, bx: -4, gx: 33 }, 'io'], [24, {}]], { step: 3, show: sh({ ...foc, g: true }, [6, { g: false }], [15, { eyesFocus: false, eyes: true }]) }]);
    // Đã xác minh: ba con tem lớn dập xuống, mỗi con to hơn, tay hạ theo từng nhịp.
    const up = { ...bk, hx: 0, hy: 0.4, T: -6, hd: -4, af: 236, ff: 266, fx: 4, bx: -4 }, dn = { ...bk, hx: 3, hy: 2, T: 10, hd: -4, af: 10, ff: 20, fx: 8, bx: -5, ba: 16 };
    const X: [number, number, number][] = [[34, -18, 0], [74, -24, 12], [120, -27, 26]];
    const fall = (off0: number) => (t: number, p: any) => { const q = { ...p }; X.forEach(([x, y, hit], i) => { const k = Math.max(0, Math.min(1, (t + off0 - hit + 5) / 5)) ** 2; q[`b${i + 1}x`] = x; q[`b${i + 1}y`] = y - (1 - k) * 46 + (t + off0 - hit === 1 ? 1 : 0); }); return q; };
    move('ultimate', [20, [[0, { ...bk, af: 60, ff: -10 }], [7, { ...bk, hy: 1.4, T: 3, hd: 8, af: 72, ff: -20 }], [14, up], [20, { ...up, T: -8, hy: 0 }]], { fn: fall(-20), show: sh({ ...foc, press: true }, [14, { press: false }], [16, { b1: true }]) }],
      [34, [[0, dn], [6, { ...dn, T: 6 }, 'io'], [9, up, 'in'], [12, dn], [18, { ...dn, T: 6 }, 'io'], [22, { ...up, T: -9 }, 'in'], [26, { ...dn, hy: 3, T: 14, fx: 9 }], [34, { ...dn, hy: 3, T: 12, fx: 9 }]], { step: 2, fn: fall(0), show: sh({ ...foc, b1: true }, [8, { b2: true }], [22, { b3: true }]),
        events: [slash(0, 5, 33, -22, 24, -40, 40, 4), dust(0, 8, 50, 6, 1), dust(0, 8, 16, 4, -1), slash(12, 5, 68, -26, 28, -40, 40, 4), dust(12, 8, 86, 6, 1), slash(26, 7, 112, -30, 34, -46, 46, 6), dust(26, 8, 134, 7, 1), dust(26, 8, 92, 5, -1)] }],
      [24, [[0, { ...dn, hy: 3, T: 12, fx: 9 }], [8, { ...bk, hx: 1, hy: 1, T: 2, af: 80, ff: 30, fx: 6 }, 'io'], [16, { af: 74, ff: 6, ab: 96, fb: 176, hd: 5 }, 'io'], [24, {}]], { step: 3, fn: fall(40), show: sh({ ...foc, ...on('b1', 'b2', 'b3') }, [3, { b3: false }], [6, { b2: false }], [9, { b1: false, eyesFocus: false, eyesShut: true }], [18, { eyesShut: false, eyes: true }]) }]);
    const as = { ...bk, hx: 6, hy: 2.4, T: 18, hd: -10, af: 10, ff: 8, fx: 11, bx: -6, ba: 26, gx: 27, gy: -17 };
    move('assist', [9, [[0, { ...bk, af: 60, ff: 0 }], [5, s3], [9, { ...s3, T: -15 }]], { show: sh({ ...foc, press: true }) }], [3, [[0, { ...as, gy: -22 }], [1, as], [3, as]], { step: 1, kick: 4, show: sh({ ...foc, g: true }), events: [slash(0, 6, 10, -18, 30, -66, 34, 6), dust(0, 7, 24, 5, 1)] }],
      [16, [[0, as], [7, { ...as, T: 10, hx: 3, fx: 7, bx: -4, ba: 0 }, 'io'], [16, {}]], { show: sh({ ...foc, g: true }, [5, { g: false }], [9, { eyesFocus: false, eyes: true }]) }]);
    // Cột tem là vật trên sân (prop/obj.huan_stamp); đây là dáng chờ nếu khóa được hỏi tới.
    const wt = { ...bk, af: 60, ff: 0 };
    move('column', [12, [[0, {}], [12, wt]], { step: 3, show: sh({ eyes: true, press: true }) }], [300, [[0, wt, 'io'], [75, { ...wt, hy: 0.6, ff: -4 }, 'io'], [150, wt, 'io'], [225, { ...wt, hy: 0.6, ff: -4 }, 'io'], [300, wt]], { step: 15, show: sh({ eyes: true, press: true }) }], [1, [[0, {}]], { step: 1, show: sh({ eyes: true }) }]);
    move('tool', [8, [[0, { ...bk, af: 120, ff: 120 }], [5, { ...bk, hx: -1, hy: 1, T: -7, af: 200, ff: 236, fx: 4, bx: -5 }], [8, { ...bk, hx: -1, hy: 1, T: -9, af: 204, ff: 242, fx: 4, bx: -5 }]], { show: sh({ eyes: true }) }], [4, [[0, { ...bk, hx: 2, hy: 1, T: 8, af: 0, ff: -4, fx: 7, bx: -5, ba: 15 }], [4, { ...bk, hx: 2, hy: 1, T: 8, af: 6, ff: 4, fx: 7, bx: -5, ba: 15 }]], { show: sh(foc) }],
      [12, [[0, { ...bk, hx: 2, hy: 1, T: 8, af: 10, ff: 8, fx: 7, bx: -5 }, 'io'], [12, {}]], { step: 3, show: sh({ eyes: true }) }]);
    const dr = { ...bk, T: -5, hd: -10, af: 14, ff: -74 };
    move('flask', [26, [[0, { ...bk, af: 80, ff: 40 }], [8, { ...bk, af: 50, ff: -10 }, 'io'], [14, { ...dr, hd: -4 }, 'io'], [26, dr]], { step: 4, show: sh({ eyes: true, cup: true }, [12, cut]) }], [2, [[0, { ...dr, T: -6 }]], { step: 2, show: sh({ cup: true, ...cut }) }], [14, [[0, dr, 'io'], [6, { ...bk, T: 0, af: 50, ff: 0 }, 'io'], [14, {}]], { step: 3, show: sh({ cup: true, ...cut }, [6, { eyesShut: false, eyes: true }], [12, { cup: false }]) }]);
  },
});
/* Cột tem 40×44: hai ray biên, bệ, con tem treo giữa. Lòng ray để tối: mức dâng (meter) do renderer vẽ đè lên. */
mkdirSync(`${ROOT}/assets/gfx/rigs/prop`, { recursive: true });
const rail = (x: number) => [R('dark', x, -44, 4, 44), R('main', x, -44, 4, 2), R('main', x, -3, 4, 3)];
const prop = { v: 1, key: 'prop/obj.huan_stamp', note: 'Cột tem của Huân. Sinh từ tools/gfx/actors/khep/huan.mts. Lòng hai ray (x -19..-17 và 17..19, y -42..-3) để trống cho renderer vẽ mức niêm.', size: [48, 56], anchor: [24, 52], hitbox: [40, 44], palette: { main: pal.main, dark: pal.dark, light: pal.light, mid: pal.mid },
  parts: [{ id: 'rails', pivot: [0, 0], z: 0, shapes: [...rail(-20), ...rail(16), R('main', -20, -3, 40, 3), R('light', -16, -3, 32, 1), R('dark', -16, -1, 32, 1)] }, { id: 'stamp', pivot: [0, -24], z: 1, shapes: stamp(24, 28) }],
  anims: { base: { ticks: 96, loop: true, step: 12, keys: [{ t: 0, parts: { stamp: { y: 0 } } }, { t: 48, parts: { stamp: { y: -1.6 } } }] } } };
writeFileSync(`${ROOT}/assets/gfx/rigs/prop/obj.huan_stamp.rig.json`, JSON.stringify(prop, null, 1) + '\n');
