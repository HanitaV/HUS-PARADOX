// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
// npx tsx tools/gfx/actors/khep/lang.mts  →  rigs/actor/lang.rig.json
// Lãng, 31: người xóa dấu. Cao, gầy, thẳng, tóc cắt sát đã xám. Đi găng, giẻ gấp vuông; làm xong thì như chưa ai tới, nên động tác nào cũng kết bằng gấp lại.
import { R, L, P, spr, rot, make, legParts, whipParts, tones, seam, on, off, slash, dust, sh, face, runner, onTorso, flap, wantsYield } from './kit.ts';
const HY = -14, at = onTorso(HY);
const pal = { ...tones('lang'), hair: '#8d8798', hairLight: '#b9b3c4', hairDark: '#5e586c', coat: '#857e94', coatLight: '#aaa3b8', coatDark: '#5f586e', pants: '#6d6680', pantsLight: '#8d869f', pantsDark: '#544d66', shoe: '#c0b7c9', shoeDark: '#938a9f', sole: '#4d4658', clothDark: '#cfa3c2' };
const M = { H: 'hair', h: 'hairLight', k: 'hairDark', S: 'skin', s: 'skinDark', r: 'blush', e: 'eye', b: 'main', B: 'dark', l: 'light', m: 'mid', g: 'coat', G: 'coatDark', u: 'coatLight', w: 'white', W: 'shade', c: 'clothDark' };
const HP: [number, number] = [5, 13]; const F = face(HP, M);
const head = [ // tóc húi, mặt dài, tai lộ
  '...hhhhh...',
  '.hhHHHHHhh.',
  '.HHHHHHHHHh',
  'kHHHHHHHHHH',
  'kHkHHHkHHkH',
  'kHkksSSSSsS',
  '.kksSSSSSSS',
  '.sSsSSSSSSS',
  '.ssSSSSSSSS',
  '..sSSSSSSSS',
  '..sSSSSSSS.',
  '...sSSSSS..',
  '....ssss...'];
const torso = [
  '...uuuu..',
  '..uggggu.',
  '.uggggggu',
  'uggbggbgg',
  'ugbbbbbbg',
  'ggbbbbbbm',
  'ggbbbbbbm',
  'Ggbbbbbbm',
  'GgbbbbbbB',
  'GBBBBBBBB',
  'Ggbbbbbbm',
  'Ggbbbbbbm',
  'GGbbbbbbm'];
const SEG = 7.6;
const cloth = (i: number) => i === 0 ? [P('light', -2, 0, 2, 0, 3.6, SEG + 0.6, -3.6, SEG + 0.6), P('clothDark', -2, 0, -0.6, 0, -1.6, SEG + 0.6, -3.6, SEG + 0.6)]
  : i === 1 ? [R('light', -3.6, 0, 7.2, SEG + 0.6), R('clothDark', -3.6, 0, 2, SEG + 0.6), R('white', 2, 1, 1, 6)]
  : [P('light', -3.6, 0, 3.6, 0, 4.4, 6, -4.4, 7), P('clothDark', -3.6, 0, -1.6, 0, -2, 7, -4.4, 7), P('main', -4.4, 5, 4.2, 4, 4.4, 7, -4.4, 8)];
const parts = [
  ...legParts({ th: ['pants', 'pantsDark'], hi: 'pantsLight', shoe: ['shoe', 'shoeDark'], sole: 'sole', w: 3, leg: 6.1, pf: 1.5, pb: -1.5 }),
  { id: 'skB', parent: 'hip', pivot: [-1, -1], z: 17, shapes: [P('coatDark', -3.6, 0, 2, 0, 1.6, 9, -5, 9)] },
  { id: 'skF', parent: 'hip', pivot: [1, -1], z: 24, shapes: [P('coat', -5, 0, -1, 0, -2, 9, -5.6, 9), P('main', -3, 0, 4, 0, 4.4, 8, -3, 8), R('mid', 3, 1, 1, 6), R('dark', -3, 7, 7, 1)] },
  { id: 'bottle', parent: 'hip', pivot: [-4, -1], z: 25, shapes: [R('white', -2, 1, 4, 5), R('shade', -2, 1, 1, 5), R('main', -2, 4, 4, 1), R('dark', -1, -1, 2, 2), R('dark', -3, -1, 3, 1)] },
  { id: 'armB', parent: 'torso', pivot: [2.5, -10], z: 14, shapes: [L('coatDark', [0, 0, 0, 4.6], 3.4)] },
  { id: 'foreB', parent: 'armB', pivot: [0, 5.2], z: 15, shapes: [L('coatDark', [0, 0, 0, 3.6], 3)] },
  { id: 'handB', parent: 'foreB', pivot: [0, 5.4], z: 16, shapes: [R('dark', -2, -2, 4, 1), R('main', -1.5, -1, 3, 3)] },
  { id: 'torso', parent: 'hip', pivot: [0, 0], z: 26, shapes: [...spr(torso, 5, 12, M), ...seam(-1, -7)] },
  { id: 's1', parent: 'torso', pivot: [-3.5, -11], z: 28, shapes: [P('light', -2.4, 0, 1.6, 0, 1.6, 5, -2.6, 5), R('clothDark', -2.6, 0, 1.4, 5)] },
  { id: 's2', parent: 's1', pivot: [-0.5, 4.6], z: 28, shapes: [P('light', -2.2, 0, 2.2, 0, 2.4, 5, -2.6, 5.4), R('clothDark', -2.4, 0, 1.4, 4), R('main', -2.4, 3, 4.6, 1.4)] },
  { id: 'pad', parent: 'torso', pivot: [-2, -11.5], z: 41, hidden: false, shapes: [P('light', -3, 0, 3, -0.5, 3, 1.5, -3, 2)] },
  { id: 'head', parent: 'torso', pivot: [0.5, -11], z: 30, shapes: spr(head, HP[0], HP[1], M) },
  { id: 'eyes', parent: 'head', pivot: [0, 0], z: 31, shapes: F([[5, 6, 'k', 2, 1], [8, 6, 'k', 2, 1], [5, 7, 'e', 1, 2], [9, 7, 'e', 1, 2], [7, 10, 's', 2, 1]]) },
  { id: 'eyesShut', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: F([[4, 8, 'e', 2, 1], [8, 8, 'e', 2, 1], [7, 10, 's', 2, 1]]) },
  { id: 'eyesFocus', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: F([[4, 6, 'k', 2, 1], [8, 6, 'k', 2, 1], [5, 7, 'e', 1, 1], [9, 7, 'e', 1, 1], [5, 8, 's', 1, 1], [9, 8, 's', 1, 1], [7, 10, 'k', 2, 1]]) },
  { id: 'eyesHurt', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: F([[4, 7, 'e', 2, 1], [8, 7, 'e', 2, 1], [5, 6, 'k', 1, 1], [9, 6, 'k', 1, 1], [7, 10, 'e', 2, 1]]) },
  { id: 'armF', parent: 'torso', pivot: [-2, -10], z: 40, outline: true, shapes: [L('coat', [0, 0, 0, 4.6], 3.8), R('coatLight', 0.6, 0, 1, 4)] },
  { id: 'foreF', parent: 'armF', pivot: [0, 5.2], z: 42, outline: true, shapes: [L('coat', [0, 0, 0, 3.6], 3.4), R('coatLight', 0.6, 0, 1, 3)] },
  { id: 'fold', parent: 'foreF', pivot: [0, 5.4], z: 43, outline: true, shapes: spr(['llllllm', 'llllllm', 'lllllbm', 'llllbbm', 'lllbbbm', 'mmmmmmm'], 1, 3, M) },
  { id: 'handF', parent: 'foreF', pivot: [0, 5.4], z: 45, shapes: [R('dark', -2, -2, 4, 1), R('main', -1.5, -1, 3, 3), R('mid', 0.5, -1, 1, 2)] },
  ...whipParts(3, SEG, 44, cloth),
  { id: 'cup', parent: 'foreF', pivot: [0, 6], z: 46, hidden: true, shapes: [R('shade', -2, -1, 4, 5), R('white', -2, -1, 1, 5), R('main', -2, 3, 4, 1)] },
  // Tấm giẻ lớn: che kín người (Chiêu 2) hoặc quét ngang sân (tuyệt kỹ).
  { id: 'g', pivot: [0, 0], z: 60, hidden: true, outline: true, shapes: [P('light', -12, -22, 8, -24, 13, -8, 10, 6, 14, 22, -10, 22, -14, 6, -9, -8), P('clothDark', -12, -22, -7, -22, -4, -8, -9, 6, -5, 22, -10, 22, -14, 6, -9, -8), P('white', 3, -22, 6, -22, 10, -8, 7, 6, 10, 20, 7, 20, 4, 6, 7, -8), P('main', -10, 18, 13, 18, 14, 22, -10, 22)] },
];
const W = on('w1', 'w2', 'w3'), noW = off('w1', 'w2', 'w3'), foc = { eyes: false, eyesFocus: true }, cut = { eyes: false, eyesShut: true }, ow = { eyes: false, eyesHurt: true };
const out = { ...W, fold: false };
const back = (t: number, o: any = {}) => sh({ ...foc, ...out, ...o }, [t, { eyesFocus: false, eyes: true, ...noW, fold: true }]);
const rest = { hx: 0, T: 0, hd: 3, af: 66, ff: -6, ab: 98, fb: 86, ru: 0, cv: 0, fx: 3, bx: -3 };
make({
  id: 'lang', hitbox: [14, 32], pal, rest, hipY: HY, leg: 6.1, feet: [1.5, -1.5], neck: [0.5, -11], sh: { f: [-2, -10], b: [2.5, -10], u: 5.2, l: 5.6 },
  note: 'Lãng, người xóa dấu của Nhà Khép. Sinh từ tools/gfx/actors/khep/lang.mts. fold = giẻ gấp vuông ở tay trước; w1-w3 = giẻ quật ra khi đánh; s1, s2 = giẻ vắt vai, trễ nhịp; skF = tạp dề, skB = vạt áo sau; g = tấm giẻ lớn của Chiêu 2 và tuyệt kỹ. Độ mờ của Chiêu 2 do renderer lo. Thua thì gấp giẻ, không ngã.',
  parts, whip: ['w1', 'w2', 'w3'], whipLen: SEG, half: 4,
  chains: [{ ids: ['s1', 's2'], at: (p) => at(p, -3.5, -11), rate: [0.4, 0.24], hang: 4, drag: 0.32, wave: 5, period: 64, lo: -10, hi: 120, parentAngle: (p) => p.T }],
  extra: (p) => ({ fold: { r: Math.round((90 - p.ff) * 10) / 10 }, skF: { r: flap((p.fx * 2 + p.bx) / 3 + 1, p.hx, 13, 0.75) }, skB: { r: flap(p.bx, p.hx, 13, 0.7) } }),
  frames: { 'ultimate.active': [240, 84, 120, 72], 'ultimate.recovery': [240, 84, 120, 72] },
  anims: ({ A, add, move }) => {
    // Đứng yên: lau khoảng không trước mặt ba lượt, nhìn lại, hạ tay. Chỗ ấy sạch rồi.
    const wipe = [[96, 40, -40], [106, 58, -10], [116, 44, -48], [126, 60, -14], [136, 44, -44]].map(([t, af, ff]) => ({ t, p: { af, ff, hd: 6, T: 2 } }));
    add('idle', { ticks: 192, step: 8, loop: true, keys: [{ t: 0, p: {} }, { t: 32, p: { hy: 0.6, ff: -3 } }, { t: 64, p: {} }, { t: 84, p: { hy: 0.4 } }, ...wipe, { t: 148, p: { af: 60, ff: -30, hd: 0, hdx: -1 } }, { t: 164, p: { af: 62, ff: -20, hd: 0, hdx: -1 } }, { t: 176, p: {} }],
      show: [[0, { eyes: true, eyesShut: false }], [40, { eyes: false, eyesShut: true }], [48, { eyes: true, eyesShut: false }], [168, { eyes: false, eyesShut: true }], [176, { eyes: true, eyesShut: false }]] });
    const run = runner(2.4, 16, 5, 6.4, 4);
    add('run', { ticks: 16, step: 2, loop: true, vx: 2.4, keys: [{ t: 0, p: {} }], show: sh({ eyes: true }), events: [dust(4, 5, -8, 3, -1), dust(12, 4, -8, 3, -1)],
      fn: (t, p) => { const [f, b] = run(t); const s = Math.cos((t / 16) * Math.PI * 2 - 0.35); const bob = Math.cos(((t - 1.6) / 8) * Math.PI * 2);
        return { ...p, hx: 0, hy: 0.4 + 1.1 * bob, T: 7 + 1.5 * bob, hd: 0, hdy: bob > 0.6 ? 1 : 0, fx: f[0], fy: Math.max(0, f[1]), fa: f[2], bx: b[0], by: Math.max(0, b[1]), ba: b[2], af: 84 + 22 * s, ff: 10 + 22 * s, ab: 100 - 30 * s, fb: 60 - 30 * s }; } });
    const air = { free: 1, hy: -1.5 };
    add('jump', { ticks: 16, step: 4, vy: -4, vx: 1, keys: [{ t: 0, p: { ...air, T: 4, af: 50, ff: -30, ab: 130, fb: 120, fx: 2, fy: 1, fa: 50, bx: -3, ba: 55 } }, { t: 8, p: { ...air, T: 2, af: 40, ff: -40, ab: 140, fb: 130, fx: 4, fy: 6, fa: 15, bx: -4, by: 1, ba: 55 } }] });
    add('fall', { ticks: 16, step: 4, loop: true, vy: 4, vx: 1, keys: [{ t: 0, p: { ...air, T: -3, hd: 10, af: 20, ff: -50, ab: 170, fb: 200, fx: 4, fy: 4, fa: 10, bx: -4, by: 2, ba: 35 } }, { t: 8, p: { ...air, T: -2, hd: 10, af: 14, ff: -58, ab: 176, fb: 208, fx: 4, fy: 5, fa: 15, bx: -5, by: 2, ba: 40 } }] });
    // Đỡ: căng giẻ thẳng đứng trước ngực.
    const G = { hx: -1, hy: 1, T: -3, hd: 6, af: 20, ff: -30, ru: 76, cv: 4, ab: 60, fb: 14, fx: 4, bx: -5 };
    add('guard', { ticks: 24, step: 2, keys: [{ t: 0, p: { ...G, hx: 0, T: 0, af: 40, ru: 60, cv: 20 }, e: 'out' }, { t: 2, p: G }, { t: 24, p: { ...G, hy: 1.4 } }], show: sh({ ...foc, ...out }) });
    add('parry', { ticks: 8, step: 2, keys: [{ t: 0, p: { ...G, hx: 1, T: 4, af: 0, ff: -40, ru: 60, cv: -8 }, e: 'out' }, { t: 4, p: { ...G, hx: 1, T: 4, af: 0, ff: -44, ru: 84, cv: 6 } }, { t: 8, p: G }], show: sh({ ...foc, ...out }), events: [slash(0, 6, 9, -18, 14, -65, 50, 3)] });
    add('blockstun', { ticks: 16, step: 2, keys: [{ t: 0, p: { ...G, hx: -3, T: -10, ru: 96, cv: 14, fx: 2, bx: -7 }, e: 'out' }, { t: 5, p: { ...G, hx: -3, T: -9, ru: 88, cv: 10, fx: 2, bx: -7 } }, { t: 16, p: { ...G, hx: -2, T: -5, fx: 2, bx: -7 } }], show: sh({ ...cut, ...out }), events: [dust(0, 10, -8, 3, -1)] });
    add('guardbreak', { ticks: 48, step: 4, keys: [
      { t: 0, p: { hx: -2, T: -14, hd: -8, af: 210, ff: 240, ru: 250, cv: 14, ab: 20, fb: -30, fx: 3, bx: -6 }, e: 'lin' }, { t: 8, p: { hx: -3, T: -19, hd: -12, af: 216, ff: 250, ru: 220, cv: 20, ab: 10, fb: -44, fx: 3, bx: -7 } },
      { t: 20, p: { hx: 0, hy: 2, T: 20, hd: 14, af: 96, ff: 80, ru: 40, cv: 26, ab: 100, fb: 90, fx: 4, bx: -4 } }, { t: 34, p: { hx: 0, hy: 2.4, T: 22, hd: 16, af: 94, ff: 76, ru: 40, cv: 30, ab: 100, fb: 92, fx: 4, bx: -4 } }, { t: 42, p: { T: 8, hy: 1, af: 80, ff: 20, ru: 0, cv: 60 } }, { t: 48, p: { hy: 0.6 } }],
      show: sh({ ...ow, ...out }, [40, { ...noW, fold: true, eyesHurt: false, eyes: true }]) });
    add('hitstun', { ticks: 24, step: 3, keys: [{ t: 0, p: { hx: -2, T: -16, hd: -10, af: 130, ff: 90, ab: 40, fb: 0, fx: 4, fy: 1, fa: -15, bx: -5 }, e: 'out' }, { t: 5, p: { hx: -3, hy: 1, T: -20, hd: -12, af: 140, ff: 110, ab: 30, fb: -10, fx: 4, fy: 1, fa: -18, bx: -6 } }, { t: 14, p: { hx: -1, hy: 1.4, T: 10, hd: 12, af: 84, ff: 40, ab: 90, fb: 70, fx: 4, bx: -5 } }, { t: 24, p: { hx: -1, hy: 1, T: 7, hd: 9, af: 80, ff: 24, fx: 4, bx: -5 } }], show: sh(ow) });
    // Thua: lùi một bước, giũ giẻ, gấp làm hai, làm bốn, vuốt phẳng, đứng thẳng.
    const Q = { hx: -3, hy: 0.4, T: 2, hd: 16, hdy: 1, af: 78, ff: 14, ab: 84, fb: 16, fx: -1, bx: -5 };
    const lose = (long: boolean): any => ({ ticks: long ? 80 : 48, step: 4, wave: 0.6, keys: [
      { t: 0, p: { hx: -1, T: -10, hd: -4, af: 90, ff: 40, ru: 20, cv: 30, ab: 60, fb: 40, fx: 3, fy: 1, fa: -12, bx: -3 }, e: 'out' }, { t: 8, p: { ...Q, hd: 6, af: 60, ff: 0, ru: 30, cv: 20, fx: 2, fy: 1.6 } },
      { t: 14, p: { ...Q, af: 50, ff: -30, ru: 80, cv: 4, ab: 50, fb: -20 } }, { t: 20, p: { ...Q, af: 60, ff: -10, ru: 40, cv: 90, ab: 60, fb: -10 } }, { t: 26, p: { ...Q, af: 70, ff: 0, ab: 70, fb: -24 } }, { t: 32, p: { ...Q, ab: 80, fb: 0 } }, { t: 38, p: { ...Q, ab: 70, fb: -14 } }, { t: 48, p: Q }],
      show: sh({ ...ow, ...out }, [12, { eyesHurt: false, eyes: true }], [24, { ...noW, fold: true }], [44, { eyes: false, eyesShut: true }]) });
    add('ko', lose(false)); if (wantsYield('lang')) add('yield', lose(true));
    add('getup', { ticks: 24, step: 3, keys: [{ t: 0, p: Q }, { t: 10, p: { ...Q, T: 5, hy: 1.4, hd: 6, ab: 100, fb: 70 } }, { t: 24, p: {} }], show: sh(cut, [8, { eyesShut: false, eyes: true }]) });
    add('tag_in', { ticks: 14, step: 2, vx: 2, keys: [{ t: 0, p: { hx: -2, T: 8, af: 60, ff: 0, ab: 140, fb: 120, fx: 6, fy: 2, fa: -15, bx: -7, ba: 20 }, e: 'out' }, { t: 5, p: { hx: 1, hy: 1.4, T: 4, fx: 4, bx: -4 } }, { t: 14, p: {} }], show: sh({ eyes: true }), events: [dust(1, 7, 7, 4, 1)] });
    add('tag_out', { ticks: 14, step: 2, keys: [{ t: 0, p: { flip: -1 }, e: 'out' }, { t: 14, p: { flip: -1, T: 6, hd: 4, af: 90, ff: 30, fx: 6, fy: 1, bx: -5, ba: 30 } }], show: sh(cut) });
    // Né: quỳ trượt, tay miết giẻ dưới sàn. Chỗ vừa đứng đã sạch.
    const D = { hx: 0, hy: 6.6, T: 34, hd: -20, hdx: 1, af: 74, ff: 62, ab: 170, fb: 190, fx: 9, fa: -4, bx: -9, by: 1, ba: 60 };
    add('dodge', { ticks: 22, step: 2, vx: 3, keys: [{ t: 0, p: { hy: 3, T: 18, af: 80, ff: 60, fx: 5, bx: -5 }, e: 'out' }, { t: 3, p: D, e: 'lin' }, { t: 14, p: { ...D, T: 30, hy: 6, af: 84, ff: 70 } }, { t: 18, p: { hy: 2.4, T: 10, fx: 5, bx: -3 } }, { t: 22, p: { hy: 0.6 } }], show: sh(foc, [18, { eyesFocus: false, eyes: true }]), events: [dust(0, 8, -4, 4, -1), dust(8, 7, -4, 3, -1)] });

    // Ba nhát: quật thẳng, hất ngược, giũ qua đầu. Sau mỗi nhát giẻ gấp lại.
    const s1 = { hx: -1, hy: 0.6, T: -8, hd: 6, af: 190, ff: 240, ru: 240, cv: 24, ab: 60, fb: 10, fx: 4, bx: -4 };
    const h1 = { hx: 4, hy: 1.4, T: 10, hd: -4, af: 0, ff: 0, ru: 0, cv: 1, ab: 150, fb: 170, fx: 9, bx: -6, ba: 20 };
    move('attack', [7, [[0, { af: 120, ff: 160, ru: 200, cv: 50 }], [4, s1], [7, { ...s1, T: -10 }]], { show: sh({ ...foc, ...out }) }],
      [3, [[0, h1], [3, { ...h1, af: 7, ff: 6, ru: 8, cv: 5 }]], { step: 1, vx: 1, kick: 3, show: sh({ ...foc, ...out }), events: [slash(0, 5, 6, -18, 31, -46, 4, 4), dust(0, 5, -8, 2, -1)] }],
      [10, [[0, { ...h1, af: 12, ff: 10, ru: 18, cv: 14 }], [4, { ...h1, hx: 2, T: 5, af: 36, ff: 0, ru: 30, cv: 50, ab: 110, fb: 100, fx: 6, bx: -4, ba: 0 }], [10, { hx: 1, fx: 4 }]], { show: back(6) }]);
    const s2 = { hx: 0, hy: 2, T: 12, hd: 0, af: 132, ff: 146, ru: 170, cv: 16, ab: 60, fb: 20, fx: 5, bx: -5 };
    const h2 = { hx: 5, hy: 0.6, T: 3, hd: 0, af: -4, ff: -8, ru: -2, cv: -6, ab: 150, fb: 160, fx: 10, bx: -6, ba: 25 };
    move('attack2', [7, [[0, { ...s2, T: 6, af: 90, ff: 80, ru: 90, cv: 40 }], [4, s2], [7, { ...s2, T: 14 }]], { show: sh({ ...foc, ...out }) }],
      [3, [[0, h2], [3, { ...h2, af: -14, ff: -20, ru: -14, cv: -12 }]], { step: 1, vx: 1, kick: 3, show: sh({ ...foc, ...out }), events: [slash(0, 5, 7, -14, 32, 34, -22, 5), dust(0, 5, -8, 2, -1)] }],
      [12, [[0, { ...h2, af: -20, ff: -30, ru: -26, cv: -20 }], [5, { ...h2, hx: 2, af: 10, ff: -40, ru: 0, cv: 56, ab: 110, fb: 100, fx: 7, bx: -4, ba: 0 }], [12, { hx: 1, fx: 4 }]], { show: back(7) }]);
    const s3 = { hx: -2, hy: 1.4, T: -15, hd: 8, af: 236, ff: 262, ru: 236, cv: -14, ab: 220, fb: 250, fx: 4, fy: 1, fa: -12, bx: -6 };
    const h3 = { hx: 8, hy: 3.4, T: 20, hd: -10, af: 12, ff: 8, ru: 2, cv: 5, ab: 40, fb: 20, fx: 13, bx: -6, ba: 32 };
    move('attack3', [12, [[0, { hx: 1, T: 8, af: 110, ff: 90, ru: 80, cv: 10 }], [6, s3, 'lin'], [12, { ...s3, hx: -3, T: -18, ru: 226 }]], { show: sh({ ...foc, ...out }) }],
      [4, [[0, { ...h3, af: -14, ff: -16, ru: -24 }], [1, h3], [4, { ...h3, hy: 4, af: 16, ff: 14, ru: 12, cv: 6 }]], { step: 1, vx: 2, kick: 4, show: sh({ ...foc, ...out }), events: [slash(0, 6, 8, -14, 36, -64, 20, 8), dust(0, 8, 14, 5, 1), dust(0, 8, -8, 3, -1)] }],
      [18, [[0, { ...h3, hy: 4, af: 20, ff: 18, ru: 20, cv: 10 }], [8, { ...h3, hy: 3.6, T: 17, af: 40, ff: 26, ru: 34, cv: 20 }], [14, { hx: 3, hy: 1, T: 6, af: 60, ff: 0, ru: 10, cv: 70, fx: 7, bx: -4 }], [18, { hx: 1, fx: 4 }]], { show: back(14) }]);
    const aw = { ...air, T: -8, hd: 6, af: 214, ff: 250, ru: 244, cv: 14, ab: 200, fb: 220, fx: 4, fy: 7, fa: 10, bx: -3, by: 5, ba: 45 };
    const ah = { ...air, hx: 1, T: 18, hd: 0, af: 20, ff: 32, ru: 28, cv: 8, ab: 190, fb: 210, fx: 4, fy: 4, fa: 25, bx: -5, by: 6, ba: 60 };
    move('air', [7, [[0, { ...aw, T: 0, af: 130, ff: 160, ru: 180 }], [4, aw], [7, aw]], { vy: 1, show: sh({ ...foc, ...out }) }], [4, [[0, ah], [4, { ...ah, af: 40, ff: 50, ru: 50 }]], { step: 1, vy: 2, show: sh({ ...foc, ...out }), events: [slash(0, 6, 3, -17, 29, -64, 44, 6)] }],
      [9, [[0, { ...ah, af: 44, ff: 58, ru: 64, cv: 20 }], [9, { ...air, T: 0, fx: 4, fy: 4, bx: -4, by: 3, ba: 35 }]], { vy: 3, show: back(5) }]);
    // Lau sàn: quỳ thấp, đẩy giẻ dưới tay, lướt qua.
    const wd = { hx: 0, hy: 7, T: 46, hd: -34, hdx: 1, af: 50, ff: 46, ru: 6, cv: 4, ab: 56, fb: 50, fx: 6, fa: 0, bx: -11, by: 1, ba: 56 };
    const slide = (n: string, s: number, a: number, r: number) => move(n, [s, [[0, { T: 6, af: 90, ff: 70, hy: 1 }], [5, { hx: -3, hy: 4, T: 8, hd: 4, af: 150, ff: 170, ru: 170, cv: 20, ab: 60, fb: 40, fx: 3, bx: -7 }], [s, { hx: -3, hy: 5, T: 16, hd: 0, af: 130, ff: 140, ru: 150, cv: 14, ab: 60, fb: 40, fx: 4, bx: -8 }]], { show: sh({ ...foc, ...out }) }],
      [a, [[0, wd], [Math.round(a / 2), { ...wd, hx: 1, af: 40, ff: 40, ru: 2 }], [a, wd]], { step: 2, vx: 5, kick: 4, show: sh({ ...foc, ...out, w3: false }), events: [slash(0, 6, 4, -8, 26, -70, 14, 5), dust(1, 7, -8, 5, -1), dust(5, 6, -8, 4, -1)] }],
      [r, [[0, { ...wd, vx: 0 }], [5, { ...wd, hy: 5, T: 30, hd: -18, af: 80, ff: 70, ru: 20, cv: 30, fx: 5, bx: -6, ba: 10 }], [r, {}]], { show: back(8, { w3: false }) }]);
    slide('skill1', 9, 10, 15); slide('assist', 9, 9, 14);
    // Anh qua đây chưa? Tấm giẻ kéo ngang người; hạ xuống thì đã quay mặt đi chỗ khác.
    const hd = { hx: -2, hy: 0.6, T: -4, hd: 6, af: 10, ff: -30, ab: 20, fb: -20, fx: 3, bx: -5 };
    move('skill2', [3, [[0, { gx: 14, gy: -18, gw: 0.3, gh: 0.9 }], [3, { ...hd, gx: 6, gy: -20, gw: 0.8, gh: 0.92 }]], { step: 1, vx: -3, show: sh({ ...foc, fold: false, g: true }) }], [2, [[0, { ...hd, gx: 0, gy: -20, gw: 1, gh: 0.92 }], [2, { ...hd, gx: -4, gy: -20, gw: 1, gh: 0.92 }]], { step: 1, vx: -3, show: sh({ ...cut, fold: false, g: true }), events: [slash(0, 6, 0, -18, 22, 60, -60, 4)] }],
      [6, [[0, { ...hd, gx: -8, gy: -18, gw: 0.7, gh: 0.9 }], [3, { ...hd, T: 0, af: 70, ff: 40, ab: 90, fb: 60, gx: -13, gy: -14, gw: 0.25, gh: 0.7 }], [6, { gx: -13, gy: -12, gw: 0.2, gh: 0.5 }]], { step: 1, show: sh({ ...cut, fold: false, g: true }, [4, { g: false, fold: true, eyesShut: false, eyes: true }]) }]);
    // Lau sạch sân: tấm giẻ quét từ sau ra trước, rồi quét ngược về tay.
    const U = { hx: 0, hy: 1.4, T: -8, hd: 6, fx: 5, bx: -5, gy: -23 };
    move('ultimate', [20, [[0, { af: 80, ff: 20 }], [7, { hy: 1, T: 5, hd: 14, af: 70, ff: 0, ru: 60, cv: 8, ab: 70, fb: 10 }], [14, { ...U, af: 214, ff: 246, ru: 236, cv: -8, ab: 190, fb: 214 }], [20, { ...U, T: -13, af: 206, ff: 226, ru: 214, cv: -8, ab: 184, fb: 204 }]], { show: sh(foc, [8, out]) }],
      [26, [[0, { ...U, T: 2, af: 190, ff: 186, gx: -88 }, 'io'], [5, { ...U, hx: 4, T: 14, hd: -6, af: 6, ff: 0, ab: 170, fb: 180, fx: 9, bx: -6, ba: 18, gx: 90 }, 'out'], [12, { ...U, hx: 4, T: 10, hd: -4, af: -6, ff: -14, ab: 160, fb: 170, fx: 9, bx: -6, ba: 10, gx: 96 }, 'io'], [17, { ...U, hx: 4, T: 13, af: -10, ff: -20, ab: 150, fb: 160, fx: 9, bx: -6, ba: 10, gx: 90 }, 'in'], [23, { ...U, hx: -3, T: -14, hd: 8, af: 170, ff: 180, ab: 40, fb: 0, fx: 4, bx: -8, gx: -90 }, 'out'], [26, { ...U, hx: -3, T: -12, hd: 8, af: 176, ff: 190, ab: 44, fb: 6, fx: 4, bx: -8, gx: -94 }]],
        { step: 2, show: sh({ ...foc, fold: false, g: true }), events: [slash(0, 9, 0, -20, 98, -30, 24, 9, 0.7), slash(1, 9, 0, -20, 98, 156, 210, 7, 0.7), slash(18, 8, 0, -20, 104, 150, 212, 10, 0.75), slash(18, 8, 0, -20, 104, -34, 28, 8, 0.75), dust(1, 8, 20, 8, 1), dust(19, 7, -14, 8, -1)] }],
      [24, [[0, { ...U, hx: -3, T: -12, hd: 8, af: 176, ff: 190, ru: 180, cv: 10, ab: 44, fb: 6, fx: 4, bx: -8 }], [8, { hx: -1, hy: 0.6, T: 0, hd: 12, af: 60, ff: -20, ru: 70, cv: 6, ab: 60, fb: -10, bx: -5 }, 'io'], [14, { hd: 14, af: 66, ff: -4, ru: 40, cv: 80, ab: 70, fb: -10 }, 'io'], [24, {}]], { step: 3, show: sh({ ...cut, ...out }, [14, { ...noW, fold: true }], [18, { eyesShut: false, eyes: true }]) }]);
    // Chỗ vừa lau là vật trên sân, không phải người; đây là dáng chờ nếu khóa được hỏi tới.
    const kn = { hy: 6, T: 24, hd: -4, af: 80, ff: 60, ab: 100, fb: 80, fx: 5, bx: -7, by: 1, ba: 50 };
    move('clean', [1, [[0, kn]], { step: 1, show: sh({ eyes: true }) }], [119, [[0, kn, 'io'], [30, { ...kn, af: 66, ff: 44 }, 'io'], [60, kn, 'io'], [90, { ...kn, af: 66, ff: 44 }, 'io'], [119, kn]], { step: 10, show: sh({ eyes: true }) }], [1, [[0, kn]], { step: 1, show: sh({ eyes: true }) }]);
    const nf = { fold: false };
    move('tool', [8, [[0, { af: 120, ff: 120 }], [5, { hx: -1, hy: 1, T: -8, af: 200, ff: 236, fx: 4, bx: -5 }], [8, { hx: -1, hy: 1, T: -10, af: 204, ff: 242, fx: 4, bx: -5 }]], { show: sh({ eyes: true, ...nf }) }], [4, [[0, { hx: 2, hy: 1, T: 9, af: 0, ff: -6, ab: 130, fb: 140, fx: 7, bx: -5, ba: 15 }], [4, { hx: 2, hy: 1, T: 9, af: 8, ff: 4, ab: 130, fb: 140, fx: 7, bx: -5, ba: 15 }]], { show: sh({ ...foc, ...nf }) }],
      [12, [[0, { hx: 2, hy: 1, T: 9, af: 12, ff: 8, fx: 7, bx: -5 }, 'io'], [12, {}]], { step: 3, show: sh({ eyes: true, ...nf }, [9, { fold: true }]) }]);
    const dr = { T: -7, hd: -12, af: 20, ff: -100 };
    move('flask', [26, [[0, { af: 80, ff: 40 }], [8, { af: 50, ff: -10 }, 'io'], [14, { ...dr, hd: -4 }, 'io'], [26, dr]], { step: 4, show: sh({ eyes: true, cup: true, ...nf }, [12, cut]) }], [2, [[0, { ...dr, T: -8 }]], { step: 2, show: sh({ cup: true, ...cut, ...nf }) }], [14, [[0, dr, 'io'], [6, { T: 0, af: 50, ff: 0 }, 'io'], [14, {}]], { step: 3, show: sh({ cup: true, ...cut, ...nf }, [6, { eyesShut: false, eyes: true }], [12, { cup: false, fold: true }]) }]);
  },
});
