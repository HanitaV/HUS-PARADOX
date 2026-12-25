// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
// npx tsx tools/gfx/actors/khep/quyen.mts  →  rigs/actor/quyen.rig.json
// Quyên, 29: thợ khép giỏi nhất. Chạy lại một cuộn băng 212 lần. Vai xuôi, đầu cúi, lúc nào cũng ôm cái hộp gỗ; không cử động thừa.
import { R, L, P, spr, rot, make, legParts, whipParts, tones, seam, on, off, slash, dust, sh, face, runner, onTorso, flap, wantsYield } from './kit.ts';
const HY = -11, at = onTorso(HY);
const pal = { ...tones('quyen'), hair: '#75645f', hairLight: '#a08d83', hairDark: '#4a3c3f', grey: '#c9bfd6', knit: '#a99db8', knitDark: '#7f738f', skirt: '#74688a', skirtLight: '#968aad', skirtDark: '#574c69', sock: '#ddd3e4', shoe: '#a5865f', shoeDark: '#7b6347', sole: '#4d4658', wood: '#a37a4c', woodLight: '#cda46c', woodDark: '#6c4d33', glow: '#fff3c4', tape: '#6a5160' };
const M = { H: 'hair', h: 'hairLight', k: 'hairDark', g: 'grey', S: 'skin', s: 'skinDark', r: 'blush', e: 'eye', b: 'main', B: 'dark', l: 'light', m: 'mid', n: 'knit', N: 'knitDark', w: 'woodLight', o: 'wood', O: 'woodDark', y: 'glow', t: 'tape', x: 'white' };
const HP: [number, number] = [6, 13]; const F = face(HP, M);
// Tóc vuốt sát, rẽ lệch, buộc thấp sau gáy (đuôi tóc là dây trễ nhịp). Một lọn đã bạc.
const head = [
  '....hhhh.....',
  '..hhHHHHhh...',
  '.hHHHHhHHHH..',
  '.HHHHhHHHHHH.',
  'HHHHhHkHHHHH.',
  'HHHHHkSSkHHHk',
  'kHHHkSSSSkHHk',
  'kHHkSSSSSSSk.',
  '.kHkSSSSSSSS.',
  '.kksSSSSSSSS.',
  '..ksSSSSSSS..',
  '...ssSSSSS...',
  '....ssss.....'];
const torso = [ // khăn choàng tam giác phủ hai vai, tua sáng; áo len xám ở dưới
  '...mmmmmm...',
  '..mbbBbbbm..',
  '.mbbbbBbbbm.',
  'mbbbbbbBbbbm',
  'BbbbbbbbbbbB',
  'BBbbbbbbbbbB',
  'lBBbbbbbbBBl',
  '.lBBbbbbBBl.',
  '.NlBBBBBBl..',
  '.NnlllllL.n.'.replace('L', 'l').replace('.n.', 'n..'),
  '.NNnnnnnnn..'];
const box = [
  'wwwwwwwwwwww',
  'oooooooooooO',
  'OyyyyyyyyyyO',
  'oooooooooooO',
  'owooooooowoO',
  'ooooooooooOO',
  'OOOOOOOOOOOO'];
const frame = (len: number) => [R('tape', -1.5, 0, 3, len), R('light', -2.5, 0, 1, len), R('light', 1.5, 0, 1, len), R('mid', -0.5, 1, 1, 2), R('mid', -0.5, 4, 1, 2)];
const SEG = 6.6;
const parts = [
  ...legParts({ th: ['sock', 'knit'], hi: 'white', shoe: ['shoe', 'shoeDark'], sole: 'sole', w: 3, leg: 4.6, pf: 1.5, pb: -2 }),
  { id: 'skB', parent: 'hip', pivot: [-1, -1], z: 17, shapes: [P('skirtDark', -4, 0, 3, 0, 4, 7, -5, 7)] },
  { id: 'skF', parent: 'hip', pivot: [0, -1], z: 24, shapes: [P('skirt', -5, 0, 5, 0, 5.4, 7, -5.4, 7), R('skirtDark', -2, 1, 1, 6), R('skirtLight', 2, 1, 1, 6), R('skirtLight', -5, 6, 10, 1)] },
  { id: 'q1', parent: 'head', pivot: [-5, -5], z: 22, shapes: [R('dark', -2, -1, 4, 2), R('hair', -2, 1, 4, 4), R('hairLight', 0, 1, 1, 4)] },
  { id: 'q2', parent: 'q1', pivot: [0, 4.6], z: 22, shapes: [R('hair', -2, -0.5, 4, 5), R('hairDark', -2, 0, 1, 4), R('grey', 1, 0, 1, 4)] },
  { id: 'q3', parent: 'q2', pivot: [0, 4.2], z: 22, shapes: [P('hair', -2, -0.5, 2, -0.5, 1, 4.5, -1, 4.5), R('grey', 0, 0, 1, 2)] },
  { id: 'armB', parent: 'torso', pivot: [3, -7], z: 14, shapes: [L('knitDark', [0, 0, 0, 3.4], 3.6)] },
  { id: 'torso', parent: 'hip', pivot: [0, 0], z: 26, shapes: [...spr(torso, 6, 10, M)] },
  { id: 'head', parent: 'torso', pivot: [0.5, -9], z: 30, shapes: [...spr(head, HP[0], HP[1], M), ...F([[8, 2, 'g', 1, 1], [9, 3, 'g', 2, 1], [10, 4, 'g', 2, 1], [11, 5, 'g', 1, 2]])] },
  { id: 'eyes', parent: 'head', pivot: [0, 0], z: 31, shapes: F([[5, 7, 'k', 2, 1], [9, 7, 'k', 2, 1], [6, 8, 'e'], [9, 8, 'e'], [5, 9, 's', 2, 1], [9, 9, 's', 2, 1]]) },
  { id: 'eyesShut', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: F([[5, 8, 'e', 2, 1], [9, 8, 'e', 2, 1], [5, 9, 's', 2, 1], [9, 9, 's', 2, 1]]) },
  { id: 'eyesFocus', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: F([[5, 7, 'k', 2, 1], [9, 7, 'k', 2, 1], [6, 8, 'e', 1, 2], [9, 8, 'e', 1, 2], [5, 9, 's', 1, 1], [10, 9, 's', 1, 1]]) },
  { id: 'eyesHurt', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: F([[5, 8, 'e', 2, 1], [9, 8, 'e', 2, 1], [7, 10, 'e', 2, 1]]) },
  { id: 'lip', parent: 'head', pivot: [0, 0], z: 32, hidden: true, shapes: F([[7, 10, 's', 2, 1], [8, 11, 'e', 1, 1]]) },
  { id: 'box', parent: 'torso', pivot: [7, -1.5], z: 34, outline: true, shapes: spr(box, 6, 3.5, M) },
  { id: 'lid', parent: 'box', pivot: [5, -3], z: 29, shapes: [R('woodLight', -11, -1, 12, 1), R('wood', -11, 0, 12, 1)] },
  { id: 'ray', parent: 'box', pivot: [0, -3], z: 29, hidden: true, shapes: [P('glow', -5, 1, 5, 1, 4, -1, -5, -4)] },
  { id: 't1', parent: 'box', pivot: [5, 3.5], z: 33, shapes: frame(4).slice(0, 4) }, { id: 't2', parent: 't1', pivot: [0, 4], z: 33, shapes: frame(4).slice(0, 4) }, { id: 't3', parent: 't2', pivot: [0, 4], z: 33, shapes: frame(3).slice(0, 4) },
  { id: 'foreB', parent: 'armB', pivot: [0, 4.2], z: 25, shapes: [L('knitDark', [0, 0, 0, 3.4], 3.2)] },
  { id: 'handB', parent: 'foreB', pivot: [0, 4.6], z: 37, shapes: [R('skinDark', -1.5, -1, 3, 2)] },
  { id: 'armF', parent: 'torso', pivot: [-2.5, -7], z: 40, outline: true, shapes: [L('main', [0, 0, 0, 3.8], 4)] },
  // Khăn choàng phủ qua vai trước, mép tua sáng.
  { id: 'cape', parent: 'torso', pivot: [-2, -9], z: 42, outline: true, shapes: [P('main', -4, 0, 5, 0, 4, 4, 1, 7, -5, 8, -5.5, 3), P('dark', -5.5, 3, -4, 3, -3, 8, -5, 8), R('mid', -3, 0, 7, 1), R('light', -5, 7, 2, 2), R('light', -2, 7, 2, 1), R('light', 1, 6, 2, 1), R('light', 3, 4, 1, 2), ...seam(-2, 2)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 4.2], z: 41, shapes: [L('main', [0, 0, 0, 3], 3.6), R('light', -2, 2.4, 4, 1)] },
  { id: 'handF', parent: 'foreF', pivot: [0, 4.6], z: 43, shapes: [R('skin', -1.5, -1, 3, 3)] },
  ...whipParts(3, SEG, 39, (i) => [...frame(SEG + 0.6), ...(i === 2 ? [R('main', -2.5, 5, 5, 3), R('light', -2.5, 7, 5, 1)] : [])]),
  { id: 'cup', parent: 'foreF', pivot: [0, 5], z: 45, hidden: true, shapes: [R('shade', -2, -1, 4, 5), R('white', -2, -1, 1, 5), R('main', -2, 3, 4, 1)] },
  // Tuyệt kỹ: các quãng băng căng ngang hai phía, rồi tự rút vào hộp.
  ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: 'u' + i, pivot: [0, 0], z: 5 + (i % 2), hidden: true, outline: true, shapes: [R('tape', 0, -2, 70, 4), R('light', 0, -3, 70, 1), R('light', 0, 2, 70, 1), { t: 'repeat', nx: 9, ny: 1, dx: 8, dy: 0, shapes: [R(i % 3 === 0 ? 'main' : 'mid', 2, -1, 4, 2)] }] })),
];
const W = on('w1', 'w2', 'w3'), foc = { eyes: false, eyesFocus: true }, cut = { eyes: false, eyesShut: true }, ow = { eyes: false, eyesHurt: true };
const back = (t: number, o: any = {}) => sh({ ...foc, ...W, ...o }, [t, { eyesFocus: false, eyes: true, ...off('w1', 'w2', 'w3') }]);
const rest = { hx: 0, T: 5, hd: 11, hdx: 1, hb: 1, hf: 1, af: 80, ff: 20, ab: 70, fb: 20, ru: 60, cv: 0, fx: 3, bx: -3, lid: 0, ph: 0, u: 0 };
/** Băng căng: u1,u2 = lượt một; u3,u4 = lượt hai; u5,u6 = lượt ba. */
const bands: [number, number, number][] = [[-14, 0, -4], [-31, 14, 5], [-46, 26, -3]];
const ease = (k: number) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;
make({
  id: 'quyen', hitbox: [14, 29], pal, rest, hipY: HY, leg: 4.6, feet: [1.5, -2], neck: [0.5, -9], sh: { f: [-2.5, -7], b: [3, -7], u: 4.2, l: 4.6 },
  note: 'Quyên, thợ khép của Nhà Khép. Sinh từ tools/gfx/actors/khep/quyen.mts. box = hộp gỗ luôn ôm trước bụng, lid = nắp, ray = khe sáng khi mở; t1-t3 = đuôi băng thò khỏi hộp, trễ nhịp; q1-q3 = tóc buộc thấp, trễ nhịp; w1-w3 = quãng băng kéo ra để đánh; u1-u6 = băng căng của tuyệt kỹ; lip = môi mấp máy theo hộp. Thua thì cuốn băng, đậy nắp, không ngã.',
  held: { id: 'box', at: [7, -1.5], b: [3, 3], f: [-1, -4] }, parts, whip: ['w1', 'w2', 'w3'], whipLen: SEG, half: 2.5,
  chains: [
    { ids: ['q1', 'q2', 'q3'], at: (p) => { const n = at(p, 0.5, -9), h = rot(-5, -5, p.hd); return [n[0] + p.hdx + h[0], n[1] + p.hdy + h[1]]; }, rate: [0.4, 0.28, 0.2], hang: 6, drag: 0.3, wave: 3, period: 96, lo: -20, hi: 110, len: 4, parentAngle: (p) => p.hd },
    { ids: ['t1', 't2', 't3'], at: (p) => at(p, 12 + p.ox, 2 + p.oy), rate: [0.45, 0.3, 0.2], hang: -4, drag: 0.35, wave: 7, period: 64, lo: -999, hi: 999, len: 3.8, parentAngle: (p) => p.or }],
  extra: (p) => { const o: any = { skF: { r: flap((p.fx + p.bx) / 2 + 1, p.hx, 11, 0.7) }, skB: { r: flap(p.bx, p.hx, 11, 0.5) }, lid: { r: Math.min(40, Math.round(-p.lid * 6) / 10 + 0) } };
    for (let i = 1; i <= 6; i++) o['u' + i] = { x: p[`u${i}x`] ?? 0, y: p[`u${i}y`] ?? -20, r: p[`u${i}r`] ?? 0, sx: Math.round((p[`u${i}s`] ?? 0.01) * 100) / 100 || 0.01 }; return o; },
  frames: { 'ultimate.active': [180, 84, 90, 72], 'ultimate.recovery': [180, 84, 90, 72] },
  anims: ({ A, add, move }) => {
    // Đứng yên: môi nhẩm theo hộp, rồi đầu gục dần, giật nhẹ tỉnh lại.
    const lips = [40, 56, 72, 80].flatMap((t) => [[t, { lip: true }], [t + 8, { lip: false }]]);
    add('idle', { ticks: 192, step: 8, loop: true, wave: 1, keys: [{ t: 0, p: {} }, { t: 32, p: { hy: 0.6, hd: 12 } }, { t: 64, p: {} }, { t: 96, p: { hy: 0.6, hd: 12 } }, { t: 112, p: { hd: 13 } }, { t: 144, p: { hy: 0.6, hd: 22, hdy: 1, T: 8 }, e: 'in' }, { t: 152, p: { hd: 6, T: 3 } }, { t: 168, p: { hd: 10 } }],
      show: [[0, { eyes: true, eyesShut: false, lip: false }], ...lips, [120, { eyes: false, eyesShut: true }], [152, { eyes: true, eyesShut: false }]].sort((a, b) => a[0] - b[0]) as any });
    const run = runner(2.4, 16, 5, 5.4, 3.4);
    add('run', { ticks: 16, step: 2, loop: true, vx: 2.4, keys: [{ t: 0, p: {} }], show: sh({ eyes: true }), events: [dust(4, 5, -7, 3, -1), dust(12, 4, -7, 3, -1)],
      fn: (t, p) => { const [f, b] = run(t); const bob = Math.cos(((t - 1.6) / 8) * Math.PI * 2), late = Math.cos(((t - 3) / 8) * Math.PI * 2);
        return { ...p, hx: 0, hy: 0.2 + 1.1 * bob, T: 14 + 2 * bob, hd: 10, hdx: 1, hdy: bob > 0.6 ? 1 : 0, oy: 0.7 * late, or: 4 * late, fx: f[0], fy: Math.max(0, f[1]), fa: f[2], bx: b[0], by: Math.max(0, b[1]), ba: b[2] }; } });
    const air = { free: 1, hy: -1.5 };
    add('jump', { ticks: 16, step: 4, vy: -4, vx: 1, keys: [{ t: 0, p: { ...air, T: 8, hd: 2, oy: 1, fx: 2, fy: 1, fa: 45, bx: -4, ba: 50 } }, { t: 8, p: { ...air, T: 6, hd: 4, oy: 0, fx: 4, fy: 5, fa: 15, bx: -4, by: 2, ba: 50 } }] });
    add('fall', { ticks: 16, step: 4, loop: true, vy: 4, vx: 1, keys: [{ t: 0, p: { ...air, T: 2, hd: 16, oy: -2, ox: -1, fx: 4, fy: 3, fa: 10, bx: -4, by: 3, ba: 30 } }, { t: 8, p: { ...air, T: 3, hd: 17, oy: -2.6, ox: -1, fx: 4, fy: 4, fa: 15, bx: -5, by: 3, ba: 35 } }] });
    // Đỡ: giơ hộp ngang ngực, cằm sau nắp hộp.
    const G = { hx: -1, hy: 1.4, T: -2, hd: 12, ox: 1, oy: -4.6, or: -4, fx: 4, bx: -5 };
    add('guard', { ticks: 24, step: 2, keys: [{ t: 0, p: { ...G, hx: 0, T: 2, oy: -2 }, e: 'out' }, { t: 2, p: G }, { t: 24, p: { ...G, hy: 1.8 } }], show: sh(foc) });
    add('parry', { ticks: 8, step: 2, keys: [{ t: 0, p: { ...G, hx: 1, T: 6, ox: 3, lid: -24 }, e: 'out' }, { t: 4, p: { ...G, hx: 1, T: 6, ox: 3, lid: -34 } }, { t: 8, p: G }], show: sh({ ...foc, ray: true }, [6, { ray: false }]), events: [slash(0, 6, 9, -17, 13, -65, 50, 3)] });
    add('blockstun', { ticks: 16, step: 2, keys: [{ t: 0, p: { ...G, hx: -3, T: -10, ox: -0.5, fx: 2, bx: -7 }, e: 'out' }, { t: 5, p: { ...G, hx: -3, T: -9, ox: 0, fx: 2, bx: -7 } }, { t: 16, p: { ...G, hx: -2, T: -4, fx: 2, bx: -7 } }], show: sh(cut), events: [dust(0, 10, -8, 3, -1)] });
    // Vỡ thế: hộp tuột xuống, băng xổ ra; chị với theo rồi ôm lại.
    add('guardbreak', { ticks: 48, step: 4, keys: [
      { t: 0, p: { hx: -2, T: -14, hd: -4, ox: 3, oy: -8, or: -30, hf: 0, hb: 0.4, af: 200, ff: 230, ab: -20, fb: -40, ru: 260, cv: 14, lid: -50, fx: 3, bx: -6 }, e: 'lin' },
      { t: 8, p: { hx: -3, T: -20, hd: -8, ox: 4, oy: -5, or: -44, hf: 0, hb: 0.4, af: 210, ff: 240, ab: -10, fb: -30, ru: 230, cv: 20, lid: -60, fx: 3, bx: -7 } },
      { t: 20, p: { hx: 0, hy: 2, T: 24, hd: 10, ox: 2, oy: 4, or: 10, hf: 0, hb: 1, af: 80, ff: 50, ru: 40, cv: 34, lid: -40, fx: 4, bx: -4 } }, { t: 34, p: { hx: 0, hy: 3, T: 30, hd: 10, ox: 1, oy: 4, or: 14, hf: 0, hb: 1, af: 70, ff: 40, ru: 20, cv: 60, lid: -30, fx: 4, bx: -4 } },
      { t: 42, p: { hy: 1.4, T: 16, hd: 12, oy: 1, hf: 1, lid: -8 } }, { t: 48, p: { hy: 0.6 } }], show: sh({ ...ow, ...W, ray: true }, [36, { ...off('w1', 'w2', 'w3'), ray: false, eyesHurt: false, eyes: true }]) });
    add('hitstun', { ticks: 24, step: 3, keys: [{ t: 0, p: { hx: -2, T: -16, hd: -12, hdx: 0, ox: -1, oy: -1, or: -18, lid: -14, fx: 4, fy: 1, fa: -15, bx: -5 }, e: 'out' }, { t: 5, p: { hx: -3, hy: 1, T: -20, hd: -14, hdx: 0, ox: -1, oy: -2, or: -24, lid: -20, fx: 4, fy: 1, fa: -18, bx: -6 } }, { t: 14, p: { hx: -1, hy: 1.6, T: 12, hd: 20, fx: 4, bx: -5 } }, { t: 24, p: { hx: -1, hy: 1.2, T: 9, hd: 16, fx: 4, bx: -5 } }], show: sh(ow) });
    // Thua: lùi một bước, cuốn quãng băng thừa vào hộp, đậy nắp, kéo khăn, cúi đầu. Không ngã.
    const Q = { hx: -3, hy: 0.6, T: 8, hd: 22, hdy: 1, oy: 1.4, fx: -1, bx: -5 };
    const lose = (long: boolean): any => ({ ticks: long ? 80 : 48, step: 4, wave: 0.6, keys: [
      { t: 0, p: { hx: -1, T: -10, hd: -2, hf: 0, af: 60, ff: 10, ru: 0, cv: 30, lid: -40, fx: 3, fy: 1, fa: -12, bx: -3 }, e: 'out' },
      { t: 8, p: { hx: -3, hy: 1, T: 2, hd: 10, hf: 0, af: 70, ff: 30, ru: 0, cv: 42, lid: -40, fx: 3, bx: -5 } }, { t: 14, p: { ...Q, hf: 0, af: 60, ff: 0, ru: -20, cv: 62, lid: -40, fx: 1, fy: 1.6 } }, { t: 18, p: { ...Q, hf: 0, af: 86, ff: 24, ru: -30, cv: 86, lid: -34 } },
      { t: 24, p: { ...Q, hf: 0, af: 60, ff: -20, lid: -30 } }, { t: 30, p: { ...Q, hf: 1, lid: 0 } }, { t: 36, p: { ...Q, hf: 0, af: 110, ff: -60, hd: 14 } }, { t: 42, p: { ...Q, hf: 0, af: 104, ff: -48, hd: 14 } }, { t: 48, p: Q }],
      show: sh({ ...ow, ...W, ray: true }, [12, { eyesHurt: false, eyes: true }], [22, { ...off('w1', 'w2', 'w3', 't3') }], [26, { t2: false }], [30, { t1: false, ray: false }], [44, { eyes: false, eyesShut: true }]) });
    add('ko', lose(false)); if (wantsYield('quyen')) add('yield', lose(true));
    add('getup', { ticks: 24, step: 3, keys: [{ t: 0, p: Q }, { t: 10, p: { ...Q, T: 12, hy: 2, lid: -12, hd: 12 } }, { t: 24, p: {} }], show: sh({ ...cut, ...off('t1', 't2', 't3') }, [8, { eyesShut: false, eyes: true, t1: true }], [12, { t2: true }], [16, { t3: true }]) });
    add('tag_in', { ticks: 14, step: 2, vx: 2, keys: [{ t: 0, p: { hx: -2, T: 16, hd: 4, ox: 1, fx: 6, fy: 2, fa: -15, bx: -6, ba: 20 }, e: 'out' }, { t: 5, p: { hx: 1, hy: 1.6, T: 10, oy: 1, fx: 4, bx: -4 } }, { t: 14, p: {} }], show: sh({ eyes: true }), events: [dust(1, 7, 7, 4, 1)] });
    add('tag_out', { ticks: 14, step: 2, keys: [{ t: 0, p: { flip: -1, T: 8 }, e: 'out' }, { t: 14, p: { flip: -1, T: 14, hd: 16, fx: 6, fy: 1, bx: -5, ba: 30 } }], show: sh(cut) });
    const D = { hx: 1, hy: 4.6, T: 40, hd: -8, hdx: 1, ox: -3, oy: 1, or: 12, fx: 8, fa: -4, bx: -8, by: 1, ba: 48 };
    add('dodge', { ticks: 22, step: 2, vx: 3, keys: [{ t: 0, p: { hy: 2, T: 20, fx: 5, bx: -5 }, e: 'out' }, { t: 3, p: D, e: 'lin' }, { t: 14, p: { ...D, T: 36, hy: 4.2 } }, { t: 18, p: { hy: 2, T: 16, fx: 5, bx: -3 } }, { t: 22, p: { hy: 0.6 } }], show: sh(cut, [18, { eyesShut: false, eyes: true }]), events: [dust(0, 8, -4, 5, -1), dust(8, 7, -4, 4, -1)] });

    // Đòn thường: rút một quãng băng khỏi hộp, thả căng ra, thu lại. Người gần như không đổi nét mặt.
    const N = { hf: 0 };
    const s1 = { ...N, hx: -1, hy: 0.6, T: -4, hd: 10, af: 150, ff: 214, ru: 250, cv: 40, lid: -12, fx: 4, bx: -4 };
    const h1 = { ...N, hx: 4, hy: 1, T: 13, hd: 0, af: 4, ff: 0, ru: 0, cv: 0, lid: -12, fx: 8, bx: -5, ba: 20 };
    move('attack', [6, [[0, { ...N, af: 60, ff: 20, ru: 40, cv: 50, lid: -10 }], [4, s1], [6, { ...s1, T: -6 }]], { show: sh({ ...foc, ...W }) }],
      [3, [[0, h1], [3, { ...h1, af: 8, ff: 5, ru: 6, cv: 3 }]], { step: 1, vx: 1, kick: 3, show: sh({ ...foc, ...W }), events: [slash(0, 5, 5, -16, 26, -50, 4, 3), dust(0, 5, -7, 2, -1)] }],
      [10, [[0, { ...h1, af: 10, ff: 8, ru: 12, cv: 10 }], [4, { ...N, hx: 3, hy: 1, T: 10, af: 40, ff: 10, ru: 30, cv: 45, fx: 6, bx: -4 }], [10, { hx: 1.5, fx: 4 }]], { show: back(6) }]);
    const s2 = { ...N, hx: 0, hy: 2, T: 16, hd: 0, af: 118, ff: 130, ru: 150, cv: 30, lid: -12, fx: 5, bx: -5 };
    const h2 = { ...N, hx: 5, hy: 0.6, T: 7, hd: 4, af: -6, ff: -12, ru: -4, cv: -5, lid: -12, fx: 9, bx: -5, ba: 25 };
    move('attack2', [6, [[0, { ...s2, T: 10, af: 80, ff: 70, ru: 90, cv: 40 }], [4, s2], [6, s2]], { show: sh({ ...foc, ...W }) }],
      [3, [[0, h2], [3, { ...h2, af: -14, ff: -22, ru: -16, cv: -10 }]], { step: 1, vx: 1, kick: 3, show: sh({ ...foc, ...W }), events: [slash(0, 5, 6, -13, 27, 40, -20, 4), dust(0, 5, -7, 2, -1)] }],
      [12, [[0, { ...h2, af: -18, ff: -28, ru: -26, cv: -20 }], [5, { ...N, hx: 3, T: 6, af: 10, ff: -40, ru: 10, cv: 50, fx: 7, bx: -4 }], [12, { hx: 1.5, fx: 4 }]], { show: back(7) }]);
    // Đòn ba: rút một quãng dài qua đầu rồi hạ xuống, như gạt cần tua lại.
    const s3 = { ...N, hx: -2, hy: 1.4, T: -12, hd: 14, af: 222, ff: 262, ru: 236, cv: 18, lid: -34, fx: 4, fy: 1, fa: -12, bx: -5 };
    const h3 = { ...N, hx: 7, hy: 2.6, T: 24, hd: -8, af: 8, ff: 4, ru: 2, cv: 6, lid: -34, fx: 11, bx: -5, ba: 32 };
    move('attack3', [10, [[0, { ...N, hx: 1, T: 10, af: 60, ff: 10, ru: 30, cv: 40, lid: -20 }], [5, s3, 'lin'], [10, { ...s3, hx: -3, T: -15, ru: 226 }]], { show: sh({ ...foc, ...W, ray: true }) }],
      [4, [[0, { ...h3, af: -16, ff: -18, ru: -24 }], [1, h3], [4, { ...h3, hy: 3, af: 14, ff: 12, ru: 12, cv: 8 }]], { step: 1, vx: 2, kick: 4, show: sh({ ...foc, ...W, ray: true }), events: [slash(0, 6, 7, -14, 31, -78, 24, 7), dust(0, 8, 12, 5, 1), dust(0, 8, -7, 3, -1)] }],
      [17, [[0, { ...h3, hy: 3, af: 18, ff: 16, ru: 22, cv: 14 }], [8, { ...h3, hy: 3, T: 22, af: 40, ff: 30, ru: 40, cv: 22 }], [13, { hx: 3, hy: 1, T: 10, hf: 0.6, fx: 7, bx: -4 }], [17, { hx: 1.5, fx: 4 }]], { show: back(12, { ray: true }).map(([t, o], i) => [t, i ? { ...o, ray: false } : o]) }]);
    const aw = { ...N, ...air, T: -4, hd: 10, af: 210, ff: 250, ru: 240, cv: 24, fx: 4, fy: 6, fa: 10, bx: -3, by: 5, ba: 45 };
    const ah = { ...N, ...air, hx: 1, T: 20, hd: 0, af: 24, ff: 34, ru: 30, cv: 10, fx: 4, fy: 3, fa: 25, bx: -5, by: 6, ba: 60 };
    move('air', [6, [[0, { ...aw, T: 0, af: 120, ff: 160, ru: 180 }], [4, aw], [6, aw]], { vy: 1, show: sh({ ...foc, ...W }) }],
      [4, [[0, ah], [4, { ...ah, af: 48, ff: 58, ru: 62 }]], { step: 1, vy: 2, show: sh({ ...foc, ...W }), events: [slash(0, 6, 3, -14, 26, -64, 40, 5)] }],
      [9, [[0, { ...ah, af: 54, ff: 66, ru: 74, cv: 24 }], [9, { ...air, T: 3, hd: 14, fx: 4, fy: 4, bx: -4, by: 3, ba: 35 }]], { vy: 3, show: back(5) }]);
    // Diễn lại: mở nắp, tua. Quãng băng chạy ra phía trước rồi rút về.
    const o1 = { hx: 1, hy: 1, T: 8, hd: 16, ox: 2, oy: -3, or: -4, lid: -70, fx: 5, bx: -4 };
    move('skill1', [7, [[0, { oy: 1, T: 10, hd: 18 }], [4, { ...o1, oy: 1, hx: -1, lid: -20 }], [7, { ...o1, oy: 0, hx: -1, lid: -36 }]], { show: sh(foc, [4, { ray: true }]) }],
      [2, [[0, o1], [2, { ...o1, ox: 3 }]], { step: 1, kick: 4, show: sh({ ...cut, ray: true, lip: true }), events: [slash(0, 5, 8, -14, 18, -60, 20, 3)] }],
      [10, [[0, { ...o1, lid: -64 }], [5, { ...o1, ox: 1, lid: -30 }], [10, {}]], { show: sh({ ...cut, ray: true, lip: true }, [4, { lip: false }], [7, { ray: false, eyesShut: false, eyes: true }]) }]);
    // Đã thuộc: áp hộp lên tai, nhắm mắt nghe, tay trước để hờ.
    const ls = { hx: -1, hy: 0.6, T: -3, hd: 26, hdx: 1, ox: 1, oy: -6, or: -14, hf: 0, af: 60, ff: -30, lid: -10, fx: 4, bx: -4 };
    move('skill2', [3, [[0, { oy: -3, hf: 0, af: 70, ff: 0 }], [3, ls]], { step: 1, show: sh(foc) }], [20, [[0, ls], [10, { ...ls, hy: 1.2, ff: -36 }, 'io'], [20, ls]], { step: 4, show: sh(cut, [4, { lip: true }], [8, { lip: false }], [12, { lip: true }], [16, { lip: false }]) }],
      [16, [[0, ls], [8, { ...ls, oy: -4, hd: 14, af: 80, ff: 20 }, 'io'], [16, {}]], { step: 3, show: sh(cut, [9, { eyesShut: false, eyes: true }]) }]);
    // Đọc lại: trả đúng đòn vừa nghe. Tay mở ra, nắp bật, không nhìn.
    const rc = { hx: 3, hy: 0.6, T: 6, hd: 4, hf: 0, af: 6, ff: -8, ox: 1, oy: -2, lid: -80, fx: 7, bx: -5, ba: 14 };
    move('recite', [3, [[0, { ...ls, ff: -50 }], [3, { ...ls, hx: -2, af: 80, ff: -70 }]], { step: 1, show: sh(cut) }], [2, [[0, rc]], { step: 1, kick: 4, show: sh({ ...cut, ray: true, lip: true }), events: [slash(0, 5, 5, -17, 20, -54, 40, 4)] }],
      [14, [[0, rc], [6, { ...rc, hx: 1, af: 30, ff: 0, lid: -30, fx: 5, bx: -3 }, 'io'], [14, {}]], { show: sh({ ...cut, ray: true }, [7, { ray: false, eyesShut: false, eyes: true }]) }]);
    const as = { hx: 3, hy: 2, T: 22, hd: -4, ox: 3, oy: 1, lid: -76, fx: 7, bx: -5, ba: 16 };
    move('assist', [8, [[0, { oy: -1 }], [4, { hx: -1, T: 0, oy: -5, hd: 14 }], [8, { hx: -2, T: -2, oy: -6, hd: 14, lid: -10 }]], { show: sh(foc) }], [2, [[0, as]], { step: 1, kick: 4, show: sh({ ...foc, ray: true }), events: [slash(0, 5, 8, -11, 18, -56, 28, 3)] }],
      [16, [[0, as], [7, { ...as, T: 16, ox: 1, lid: -30, fx: 5, bx: -3 }, 'io'], [16, {}]], { show: sh({ ...foc, ray: true }, [9, { ray: false, eyesFocus: false, eyes: true }]) }]);
    // Lần thứ hai trăm mười ba: mỗi nhịp căng thêm hai quãng băng hai phía; nhịp cuối tất cả rút vào hộp.
    const U = { hx: 0, hy: 1, T: 2, hd: 10, ox: 0, oy: -4, lid: -84, hf: 0, fx: 4, bx: -4 };
    const pull = (t: number, p: any) => { const q = { ...p }; bands.forEach(([y, from, tilt], i) => [1, -1].forEach((d, j) => { const n = i * 2 + j + 1; const open = ease((t - from + 2) / 5) * (1 - Math.max(0, Math.min(1, (t - 33) / 5)) ** 2); q[`u${n}x`] = d * 6; q[`u${n}y`] = y + (i === 1 ? d : -d) * 2; q[`u${n}r`] = d * tilt * (1 + 0.15 * Math.sin(t / 3 + i)); q[`u${n}s`] = d * Math.max(0.02, open * (1 - 0.06 * i)); })); return q; };
    move('ultimate', [18, [[0, { oy: 1, T: 9, hd: 18 }], [6, { hy: 2, T: 12, hd: 18, oy: 2, lid: -6 }], [12, { ...U, af: 230, ff: 262, lid: -40 }], [18, { ...U, hy: 0.4, af: 238, ff: 270, lid: -60 }]], { show: sh(cut, [10, { ray: true }]) }],
      [40, [[0, { ...U, af: 8, ff: 0 }], [9, { ...U, af: 30, ff: -20 }, 'io'], [13, { ...U, af: 200, ff: 230, T: -2 }, 'io'], [16, { ...U, af: 0, ff: -8, T: 5 }], [25, { ...U, af: -30, ff: -60 }, 'io'], [32, { ...U, af: -60, ff: -80, T: -4, hd: 4 }, 'in'], [35, { ...U, hy: 3, T: 12, hd: 14, hf: 1, lid: -20, oy: 0, fx: 5, bx: -5 }], [40, { ...U, hy: 3, T: 12, hd: 16, hf: 1, lid: 0, oy: 0, fx: 5, bx: -5 }]],
        { step: 2, fn: pull, show: sh({ ...cut, ray: true, lip: true, u1: true, u2: true }, [8, { lip: false }], [14, { u3: true, u4: true, lip: true }], [22, { lip: false }], [26, { u5: true, u6: true }], [36, { ray: false }], [38, off('u1', 'u2', 'u3', 'u4', 'u5', 'u6')]),
          events: [slash(0, 6, 0, -16, 74, -14, 10, 4, 0.7), slash(0, 6, 0, -16, 74, 170, 194, 4, 0.7), slash(16, 6, 0, -30, 74, -14, 10, 4, 0.7), slash(16, 6, 0, -30, 74, 170, 194, 4, 0.7), slash(34, 6, 0, -20, 60, -60, 20, 7, 0.7), slash(34, 6, 0, -20, 60, 160, 240, 7, 0.7), dust(34, 6, 10, 7, 1), dust(34, 6, -8, 7, -1)] }],
      [22, [[0, { hy: 3, T: 12, hd: 16, fx: 5, bx: -5 }], [10, { hy: 2, T: 12, hd: 20, hdy: 1, fx: 4, bx: -4 }, 'io'], [22, {}]], { step: 3, show: sh(cut, [15, { eyesShut: false, eyes: true }]) }]);
    move('tool', [8, [[0, { hf: 0, af: 110, ff: 100 }], [5, { hf: 0, hx: -1, hy: 1, T: -4, af: 200, ff: 236, fx: 4, bx: -5 }], [8, { hf: 0, hx: -1, hy: 1, T: -6, af: 204, ff: 242, fx: 4, bx: -5 }]], { show: sh({ eyes: true }) }], [4, [[0, { hf: 0, hx: 2, hy: 1, T: 12, hd: 2, af: 0, ff: -6, fx: 7, bx: -5, ba: 15 }], [4, { hf: 0, hx: 2, hy: 1, T: 12, hd: 2, af: 8, ff: 4, fx: 7, bx: -5, ba: 15 }]], { show: sh(foc) }],
      [12, [[0, { hf: 0, hx: 2, hy: 1, T: 12, af: 12, ff: 8, fx: 7, bx: -5 }, 'io'], [12, {}]], { step: 3, show: sh({ eyes: true }) }]);
    const dr = { hf: 0, T: -5, hd: -10, af: 14, ff: -92 };
    move('flask', [26, [[0, { hf: 0, af: 70, ff: 36 }], [8, { hf: 0, T: 0, af: 40, ff: -20 }, 'io'], [14, { ...dr, hd: -4 }, 'io'], [26, dr]], { step: 4, show: sh({ eyes: true, cup: true }, [12, cut]) }], [2, [[0, { ...dr, T: -6 }]], { step: 2, show: sh({ cup: true, ...cut }) }], [14, [[0, dr, 'io'], [6, { hf: 0, T: 3, af: 50, ff: 0 }, 'io'], [14, {}]], { step: 3, show: sh({ cup: true, ...cut }, [6, { eyesShut: false, eyes: true }], [12, { cup: false }]) }]);
  },
});

/* Không sinh prop/obj.quyen_image: vật chỉ được hỏi khóa gốc, và một dải khung bị trải lại từ đầu ở MỖI pha đòn (frameAt), nên bóng sẽ đánh ba lần trong một nhát.
   Renderer nên lấy thẳng khung `actor/quyen` cùng state rồi tô một màu; tới lúc đó hình mã cũ vẫn đúng pha. */
