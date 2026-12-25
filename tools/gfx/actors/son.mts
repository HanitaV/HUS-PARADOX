// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
import { clips, emit, pend, sprite, ROOT, type Clip } from './core.mjs';
import { builder, runFoot, missing } from './human.mjs';
type Any = any;
const palette = { green: '#22a062', greenLight: '#52cc8a', greenDark: '#12704a', greenDeep: '#0f5c3a', leather: '#8a6242', leatherLight: '#b98a5e', leatherDark: '#5b3c28', hat: '#d9b783', hatLight: '#f3dcae', hatDark: '#a87f50', band: '#6b4630', pants: '#b7a184', pantsDark: '#87745f', brick: '#e8564f', brickDark: '#a83a3a', skin: '#e9b98c', skinDark: '#c08a60', hair: '#3f2d2a', eye: '#241618', steel: '#dfe7f1', steelDark: '#8c9ab4', steelDeep: '#5f6c88', crystal: '#cdbcf4', crystalLight: '#f3edff', crystalDark: '#8670c4', gold: '#f2c14e', cream: '#f3ead7', trail: '#a9b6cf', dust: '#a08c74' };
const M: Any = { g: 'green', G: 'greenLight', D: 'greenDark', d: 'greenDeep', b: 'leather', B: 'leatherLight', k: 'leatherDark', t: 'hat', T: 'hatLight', n: 'hatDark', N: 'band', p: 'pants', P: 'pantsDark', r: 'brick', R: 'brickDark', s: 'skin', S: 'skinDark', h: 'hair', e: 'eye', w: 'steel', W: 'steelDark', V: 'steelDeep', c: 'crystal', C: 'crystalLight', v: 'crystalDark', y: 'gold', m: 'cream' };
const face = (r: string[], x: number, y: number) => sprite(r, x, y, M);
const HAMMER: Any[] = [
  { t: 'rect', c: 'leatherLight', x: 0, y: -3, w: 1, h: 16 }, { t: 'rect', c: 'leather', x: -1, y: -3, w: 1, h: 16 }, { t: 'rect', c: 'leatherDark', x: -1, y: -4, w: 2, h: 5 },
  { t: 'poly', c: 'steelDark', p: [-2, 11.4, -2, 17, -5, 17, -8, 18, -10.4, 18, -8, 14.4, -5, 12] }, { t: 'line', c: 'steel', p: [-2.5, 12.5, -5, 13, -7.5, 15.5], w: 1 },
  { t: 'rect', c: 'steelDark', x: -2, y: 11, w: 4, h: 7 }, { t: 'rect', c: 'steel', x: -1, y: 11, w: 2, h: 3 }, { t: 'rect', c: 'steelDeep', x: 2, y: 12, w: 1, h: 5 }, { t: 'rect', c: 'steel', x: 3, y: 11, w: 4, h: 7 }, { t: 'rect', c: 'steelDark', x: 3, y: 16, w: 4, h: 2 }];
const DROPPED = sprite(['...............wwww', '...............wwWW', '...............VVVV', 'kkkBBBBBBBBBBBBwwWW', 'kkkbbbbbbbbbbbbwWWW', '...............WWW.', '...............WW..'], -9, -4, M);
const parts: Any[] = [
  { id: 'hip', pivot: [0, -11], z: 0, shapes: [] },
  { id: 'armB', parent: 'hip', pivot: [-6, -11], z: 8, shapes: [{ t: 'rect', c: 'greenDark', x: -2, y: -2, w: 5, h: 7 }] },
  { id: 'foreB', parent: 'armB', pivot: [0, 5], z: 8, shapes: [{ t: 'rect', c: 'greenDark', x: -2, y: -1, w: 5, h: 3 }, { t: 'rect', c: 'greenDeep', x: -2, y: 1, w: 5, h: 1 }, { t: 'rect', c: 'skinDark', x: -1, y: 2, w: 3, h: 1 }, { t: 'rect', c: 'leatherDark', x: -2, y: 3, w: 4, h: 4 }] },
  { id: 'shield', parent: 'foreB', pivot: [0, 4], z: 45, outline: true, hidden: true, shapes: sprite([
    '....cc....', '..ccCCcc..', '.cCCCCcccc', 'cCCCCccccv', 'cCCCcccccv', 'cCCccccccv', 'cCcccccccv', 'cccccccvvv', 'cccccccvvv', 'ccccccvvvv', 'ccccccvvvv', 'vccccvvvvv', '.vvccvvvv.', '..vvvvvv..', '....vv....'], -4, -9, M) },
  ...(['B', 'F'] as const).flatMap((k) => { const f = k === 'F'; const z = f ? 14 : 10; const c = f ? 'pants' : 'pantsDark'; return [
    { id: `thigh${k}`, parent: 'hip', pivot: [f ? 4 : -4, 0], z, shapes: [{ t: 'line', c, p: [0.5, -0.5, 0.5, 4], w: 5 }] },
    { id: `shin${k}`, parent: `thigh${k}`, pivot: [0, 4.6], z, shapes: [{ t: 'line', c, p: [0.5, 0, 0.5, 3.4], w: 5 }] },
    { id: `foot${k}`, parent: `shin${k}`, pivot: [0, 4.6], z: z + 1, shapes: sprite(f ? ['BbbBb..', 'bbbbbBb', 'kkkkkkk'] : ['bbbbb..', 'bbbbbbb', 'kkkkkkk'], -2, 0, M) }]; }),
  { id: 'lean', parent: 'hip', pivot: [0, 0], z: 0, shapes: [] },
  { id: 'torso', parent: 'lean', pivot: [0, 0], z: 24, shapes: sprite([
    '....DggggggG....',
    '..DggggggggggG..',
    '.DgbbgggggggggG.',
    '.DggbbggggGgggG.',
    'DDgggbbgggGggggG',
    'DDggggbbggDggggG',
    'DDgggggbbgDGGGgg',
    'DDggggggbbDgDggg',
    'DDgggggggbbggggg',
    'DDggggggggbbggDg',
    'dDDgggggggDbbDDg',
    'kbbbbbbbbbyybbbb',
    'kkbbbbbbbbyybbbk',
    '.dDggggggDgggggD',
    '.ddDDDDDDdDDDDd.'], -8, -14, M) },
  { id: 'bag', parent: 'hip', pivot: [-6, -5], z: 26, outline: true, shapes: sprite(['.cv.....', '.Cv.cc..', 'bCcbCvb.', 'bbbbbbbb', 'BbbbbbbB', 'kBBkBBkb', 'kbbybbkk', 'kbbbbbbk', '.kkkkkk.'], -5, -3, M) },
  { id: 'scarf', parent: 'hip', pivot: [1, -14], z: 27, shapes: sprite(['.rrrrrrrr.', '.RrrrrrrR.', '...RrrR...', '....rR....'], -5, 0, M) },
  { id: 'cord', parent: 'head', pivot: [-3, -4], z: 33, shapes: [{ t: 'rect', c: 'band', x: 0, y: 0, w: 1, h: 6 }, { t: 'rect', c: 'gold', x: 0, y: 6, w: 2, h: 2 }] },
  { id: 'head', parent: 'hip', pivot: [1, -13], z: 30, shapes: sprite([
    'hhhhSSSSSSS.',
    'hhhSsshhshh.',
    'hhhssesssess',
    '.hSssesssesS',
    '.hssssssssS.',
    '..ssssSSss..',
    '..SsssssS...'], -6, -7, M) },
  { id: 'faceBlink', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face(['ssssss', 'hssshs'], -1, -5) },
  { id: 'faceHurt', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face(['essses', 'sesess', 'ssssss', 'ssshhs'], -1, -5) },
  { id: 'faceShout', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face(['eee', 'Rrr'], 1, -3) },
  { id: 'faceSmile', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face(['shsssh', 'hshshs'], -1, -5).concat(face(['SssS', '.SS.'], 0, -3)) },
  { id: 'hat', parent: 'head', pivot: [0, -7], z: 34, shapes: sprite([
    '......nttttt.......',
    '....nttTTTtttt.....',
    '....ntTTttttttt....',
    '...nttTtttttttt....',
    '...NNNNNNNNNNNN....',
    'nttTTTTTTTttttttttt',
    '.nnnnnnnnnnnnnnnnn.'], -10, -6, M) },
  { id: 'armF', parent: 'hip', pivot: [6, -11], z: 40, outline: true, shapes: [{ t: 'rect', c: 'green', x: -2, y: -2, w: 5, h: 7 }, { t: 'rect', c: 'greenDark', x: -2, y: 0, w: 1, h: 5 }, { t: 'rect', c: 'greenLight', x: 0, y: -2, w: 2, h: 1 }] },
  { id: 'foreF', parent: 'armF', pivot: [0, 5], z: 41, shapes: [{ t: 'rect', c: 'green', x: -2, y: -1, w: 5, h: 3 }, { t: 'rect', c: 'greenLight', x: -2, y: 1, w: 5, h: 1 }, { t: 'rect', c: 'skin', x: -1, y: 2, w: 3, h: 1 }, { t: 'rect', c: 'leather', x: -2, y: 3, w: 5, h: 4 }, { t: 'rect', c: 'leatherLight', x: -2, y: 3, w: 5, h: 1 }] },
  { id: 'prop', parent: 'foreF', pivot: [0, 5], z: 38, outline: true, shapes: [] },
  { id: 'hammer', parent: 'prop', pivot: [0, 0], z: 38, outline: true, shapes: HAMMER },
  { id: 'hammerBack', parent: 'prop', pivot: [0, 0], z: 5, outline: true, hidden: true, shapes: HAMMER },
  { id: 'dropped', pivot: [27, -3], z: 3, hidden: true, outline: true, shapes: DROPPED },
  { id: 'rock', parent: 'hip', pivot: [0, 0], z: 46, outline: true, hidden: true, shapes: sprite(['.cc.', 'cCcv', 'ccvv', '.vv.'], -2, -2, M) },
  { id: 'cup', parent: 'foreF', pivot: [0, 6], z: 42, outline: true, hidden: true, shapes: sprite(['mmmm', 'ggGg', 'ggGg', 'gggg', 'DDDD'], -1, -2, M) },
];
// cụm tinh thể mọc từ đất (chiêu 1, chiêu 2)
const shard = (id: string, x: number, w: number, h: number, tilt: number) => parts.push({ id, pivot: [x, 0], z: 4, hidden: true, outline: true, shapes: [{ t: 'poly', c: 'crystal', p: [-w, 1, -w, -h * 0.72, tilt, -h, w, -h * 0.66, w, 1] }, { t: 'poly', c: 'crystalDark', p: [w * 0.25, 1, w * 0.25, -h * 0.7, tilt, -h, w, -h * 0.66, w, 1] }, { t: 'rect', c: 'crystalLight', x: -w + 1, y: Math.round(-h * 0.66), w: 1, h: Math.round(h * 0.4) }] });
shard('shard1', 21, 3, 17, -1); shard('shard2', 28, 4, 34, 1); shard('shard3', 37, 4, 24, 3);
const hidden = new Set(parts.filter((p) => p.hidden).map((p) => p.id));
const FACES = ['faceBlink', 'faceShout', 'faceHurt', 'faceSmile'];
const raw = builder({ hip: -11, th: 14, l1: 4.6, l2: 4.6, ankle: -3, legF: 4, legB: -4, shF: [6, -11], shB: [-6, -11], variants: { face: FACES, prop: ['hammer', 'hammerBack', 'cup'], back: ['shield', 'rock'], floor: ['dropped'], shards: ['shard1', 'shard2', 'shard3'] },
  cloth: (p, L) => { const l = Math.round(p.lean); const o: Any = { hammer: { sx: p.fl === 'y' ? -1 : 1 }, hammerBack: { sx: p.fl === 'y' ? -1 : 1 }, bag: { x: Math.round(l * 0.35 + p.bx), y: Math.round(L.bagY), r: Math.round(L.bag + p.cloth) }, scarf: { x: l, y: Math.round(p.hd[1] * 0.5) }, cord: { r: Math.round(L.cord) }, hat: { x: Math.round(p.hat[0]), y: Math.round(p.hat[1]), r: Math.round(p.hat[2]) }, rock: { x: Math.round(-6 + 5 * Math.sin(p.ab / 57.3) + 7 * Math.sin((p.ab + p.eb) / 57.3)), y: Math.round(-11 + 5 * Math.cos(p.ab / 57.3) + 7 * Math.cos((p.ab + p.eb) / 57.3) - 3 + p.rock) }, shield: { r: Math.round(p.ab + p.eb + p.sr) } }; for (const [i, k] of ['shard1', 'shard2', 'shard3'].entries()) if (p.grow !== 1) o[k] = { sy: Math.max(0.12, Math.min(1, p.grow - i * 0.12)) }; return o; } });
/** Búa không cắm xuống đất: tuột tay cầm lên trước, rồi mới xoay cán. */
const build = (p0: Any, lag: Any, name: string, t: number): Any => {
  const p = { ...p0 }; if (!String(p.prop).startsWith('hammer') || p.local) return raw(p, lag, name, t);
  const air = /^(air|jump|fall)/.test(name); const lim = air ? 3.5 : 0.6; const d = Math.PI / 180;
  const f = -(-11) / 14; const hx = 0; const hy = -11 + Math.round(p.hy) - 11 + Math.round(p.sf[1]) + 5 * p.as * Math.cos(p.af * d) + 5 * Math.cos((p.af + p.ef) * d); void f; void hx;
  const low = (slide: number, a: number) => Math.max(...[[-10, 18], [7, 18], [7, 11], [-5, 12]].map(([x, y]) => hy + (y - slide) * Math.cos(a * d) - x * (p.fl === 'y' ? -1 : 1) * Math.sin(a * d) * -1 * -1));
  let slide = 0; while (low(slide, p.p) > lim && slide < 6) slide++;
  let n = 0; while (low(slide, p.p) > lim && n++ < 60) p.p += p.p < 0 ? -2 : 2;
  const o = raw(p, lag, name, t); for (const k of ['hammer', 'hammerBack']) o[k] = { ...o[k], y: -slide }; return o; };
const base = { t: 0, hx: 0, hy: 0, rot: 0, lean: 0, hd: [0, 0], hr: 0, af: 38, ef: 50, ab: -10, eb: 30, as: 1, sf: [0, 0], sb: [0, 0], p: 0, ff: [5, 0, 0], fb: [-5, 0, 0], wind: 0, cloth: 0, face: '', prop: 'hammer', back: '', hat: [0, 0, 0], rock: 0, fl: '', sr: 0, bx: 0, sq: 0, floor: '', grow: 1, shards: [] };
const wide = { ff: [7, 0, 0], fb: [-7, 0, 0], hy: 1 };
const list: Clip[] = [];
const add = (name: string, total: number, step: number, keys: Any[], x: Any = {}) => list.push({ name, total, step, keys, ...x });
const move = (name: string, ph: [number, number, number], step: [number, number, number], keys: Any[], events: Any[] = []) => list.push({ name, total: ph[0] + ph[1] + ph[2], phases: ph, step, keys, events });

// ── đứng: chống búa thở chậm; móc viên đá trong túi ra, tung lên bắt hai lần, gật gù cất đi
add('idle', 192, 6, [
  { t: 0 }, { t: 24, hy: 1 }, { t: 54, hy: 0, ab: -10, eb: 30 },
  { t: 66, back: 'rock', ab: -38, eb: -56, rock: 0 }, { t: 72, e: 'out', ab: -34 }, { t: 87, e: 'in', rock: -12, hd: [0, -1], ab: -40 }, { t: 102, e: 'out', rock: 0, hd: [0, 0], ab: -32 }, { t: 117, e: 'in', rock: -12, hd: [0, -1], ab: -40 }, { t: 132, rock: 0, hd: [0, 0], ab: -32, face: 'faceSmile', hy: 1 }, { t: 150, ab: -36 }, { t: 162, back: '', ab: -10, eb: 30 }, { t: 174, face: '', hy: 0 }], { loop: true });
const runKeys = Array.from({ length: 16 }, (_, t) => { const u = t / 16; const s = Math.cos(2 * Math.PI * u); return { t, hy: Math.round(1 + 1.4 * Math.cos(4 * Math.PI * (u - 0.1))), lean: 4, sq: 2, prop: 'hammerBack', af: -56 - 8 * s, ef: 10, p: -100 + 4 * Math.cos(4 * Math.PI * (u - 0.15)), ab: -4 + 44 * s, eb: 46, ff: runFoot(u, 0.45, 8, 14, 5), fb: runFoot(u + 0.5, 0.45, 4.5, 14, 5), wind: 14, hat: [0, Math.cos(4 * Math.PI * (u - 0.3)) > 0.6 ? -1 : 0, 0] }; });
add('run', 16, 2, runKeys, { loop: true, events: [{ t: 1, life: 6, kind: 'dust', c: 'dust', x: -4, y: 0, n: 3, dir: -1 }, { t: 9, life: 6, kind: 'dust', c: 'dust', x: -4, y: 0, n: 3, dir: -1 }] });
const airLegs = { ff: [6, -3, 12], fb: [-6, -1, 30] };
add('jump', 24, 3, [{ t: 0, lean: 2, ff: [5, 0, 26], fb: [-5, 0, 34], af: 60, ef: 40, p: 10, ab: -50, eb: 20 }, { t: 4, ff: [7, -4, 8], fb: [-6, 0, 40], af: 74, p: 24, ab: -66 }, { t: 14, ...airLegs, ab: -56, af: 66, p: 10 }, { t: 24, lean: 1, af: 70, ab: -74 }]);
add('fall', 32, 4, [{ t: 0, lean: 1, ...airLegs, af: 74, ef: 30, p: 40, ab: -84, eb: 16, hat: [0, -1, 0] }, { t: 8, hat: [0, -2, 0], ab: -100, p: 56, cloth: -8 }, { t: 20, ab: -90, p: 48, hat: [0, -1, 0] }, { t: 32, ab: -98, p: 54, hat: [0, -2, 0] }]);
add('dodge', 22, 2, [{ t: 0, lean: 4, hy: 2, ff: [9, 0, 0], fb: [-7, 0, 20], af: 20, ef: 40, p: -40, ab: 20, eb: 70 }, { t: 2, lean: 9, hy: 4, hd: [1, 4], ff: [10, 0, -6], fb: [-10, -1, 40], af: -40, ef: 0, p: -78, ab: 50, eb: 70, prop: 'hammerBack', hat: [0, 1, 0], face: 'faceShout' }, { t: 14, lean: 9 }, { t: 18, lean: 3, hy: 3, hd: [0, 1], ff: [8, 0, 0], fb: [-6, 0, 0], af: 10, p: -10, ab: 20, prop: 'hammer', face: '', hat: [0, 0, 0] }, { t: 21, lean: 0, hy: 1, hd: [0, 0], ff: [6, 0, 0], fb: [-5, 0, 0], af: 36, ef: 50, p: 0, ab: -10, eb: 30 }],
  { events: [{ t: 0, life: 10, kind: 'dust', c: 'dust', x: -9, y: 0, n: 5, dir: -1 }, { t: 15, life: 6, kind: 'dust', c: 'dust', x: 10, y: 0, n: 4, dir: 1 }] });
// đỡ: khiên tinh thể trước mặt, búa giấu sau lưng
const guard = { lean: -1, hy: 3, ff: [8, 0, 0], fb: [-8, 0, 0], ab: 66, eb: 30, sb: [7, 0], back: 'shield', prop: 'hammerBack', af: -30, ef: 20, p: -80, hd: [0, 1] };
add('guard', 48, 2, [{ t: 0, ...guard, hy: 2, ab: 50 }, { t: 2, ...guard }, { t: 24, ab: 68 }, { t: 48, ab: 66 }]);
add('blockstun', 16, 2, [{ t: 0, ...guard, hx: -3, lean: -3, hy: 4, eb: 48, face: 'faceHurt', hat: [0, -1, 0] }, { t: 5, eb: 44, hat: [0, 0, 0] }, { t: 16, hx: -2, lean: -2, hy: 3, eb: 34, face: '' }], { events: [{ t: 0, life: 8, kind: 'dust', c: 'dust', x: 9, y: 0, n: 4, dir: 1 }] });
add('guardbreak', 48, 4, [{ t: 0, lean: -5, hx: -1, hy: 1, af: -66, ef: -6, p: -106, ab: 150, eb: 10, hd: [-1, 0], face: 'faceHurt', ff: [8, -1, -18], fb: [-7, 0, 0], hat: [0, -3, 0] }, { t: 8, lean: -5, hat: [0, -1, 0] }, { t: 18, lean: 3, hx: 0, hy: 3, hd: [1, 3], af: 14, ef: 10, p: 6, ab: 10, eb: 10, ff: [7, 0, 0], hat: [0, 2, 0], face: 'faceBlink' }, { t: 30, lean: 4 }, { t: 40, lean: 3, hd: [0, 3] }, { t: 48, lean: 1, hy: 1, hd: [0, 0], af: 34, ef: 50, p: 0, hat: [0, 0, 0] }]);
add('hitstun', 30, 3, [{ t: 0, lean: -5, hx: -2, hd: [-2, 1], af: 70, ef: 10, p: 40, ab: 40, eb: 20, hy: 1, ff: [7, -1, -20], fb: [-7, 0, 0], face: 'faceHurt', hat: [-1, -3, 0], cloth: 14 }, { t: 5, lean: -4, hat: [0, -1, 0] }, { t: 14, lean: 2, hy: 3, hd: [1, 2], af: 26, ef: 40, p: 0, ab: 20, ff: [6, 0, 0], hat: [0, 1, 0], cloth: 0 }, { t: 30, lean: 2, hy: 2, hat: [0, 0, 0] }]);
// ngã: đổ ngửa như cây gỗ, mũ úp xuống mặt như người ngủ trưa
add('ko', 48, 3, [
  { t: 0, local: 1, lean: -4, hx: -2, af: 60, ef: 10, p: 30, ab: -60, eb: 10, ff: [6, -1, 0], fb: [-4, 0, 0], face: 'faceHurt', hat: [0, -3, 0] },
  { t: 6, ab: 30, eb: 40, rot: -30, hx: -3, hy: 1, lean: -2, ff: [8, -3, 0], fb: [0, -2, 0], p: 60 }, { t: 12, rot: -64, hx: -2, hy: 3, ff: [7, -3, 0], fb: [0, -3, 0], hat: [4, -5, 40], prop: '', floor: 'dropped', bx: 3 },
  { t: 17, rot: -90, hx: -4, hy: 3, lean: 0, ff: [4, 0, 0], fb: [-4, 0, 0], af: 10, ef: 14, ab: -6, eb: 10, face: 'faceBlink', hat: [4, 5, 90], bx: 5 }, { t: 21, hy: 1, ff: [6, -1, 0], hat: [4, 7, 90] }, { t: 26, hy: 3, ff: [4, 0, 0], hat: [1, 7, 90] }, { t: 48 }],
  { events: [{ t: 16, life: 10, kind: 'dust', c: 'dust', x: 12, y: 0, n: 6, dir: 1 }, { t: 16, life: 10, kind: 'dust', c: 'dust', x: -24, y: 0, n: 6, dir: -1 }] });
// đứng dậy, đổi người, đỡ đúng lúc
add('getup', 24, 2, [{ t: 0, local: 1, rot: -90, hx: -4, hy: 3, ff: [4, 0, 0], fb: [-4, 0, 0], af: 10, ef: 14, ab: -6, eb: 10, face: 'faceBlink', hat: [1, 7, 90], prop: '', floor: 'dropped', bx: 5 }, { t: 6, rot: -48, hx: -5, hy: 1, ff: [8, -4, 0], fb: [0, -4, 0], ab: -40, eb: 10, hat: [1, 0, 20], bx: 3 }, { t: 9, rot: -24, hy: -1 },
  { t: 10, reset: 1, local: 0, hx: -2, hy: 6, lean: 2, ff: [7, 0, 0], fb: [-6, 0, 20], af: 50, ef: 40, ab: 20, eb: 40, face: 'faceBlink', prop: 'hammer', hat: [0, 1, 0] }, { t: 15, lean: 4, hy: 5, hd: [1, 2], face: '', hat: [0, 0, 0] }, { t: 19, lean: 2, hy: 2, hx: 0, fb: [-5, 0, 0], hd: [0, 0], af: 42, ef: 50, hat: [0, -1, 0] }, { t: 24, reset: 1 }],
  { events: [{ t: 9, life: 8, kind: 'dust', c: 'dust', x: -8, y: 0, n: 4, dir: -1 }] });
add('tag_in', 14, 2, [{ t: 0, hx: -4, hy: 3, lean: 5, ff: [9, 0, 0], fb: [-8, -1, 36], af: -40, ef: 6, p: -90, prop: 'hammerBack', ab: 30, eb: 60, wind: 14, hat: [0, -1, 0] }, { t: 5, hx: 1, hy: 4, lean: -2, ff: [9, 0, 0], fb: [-7, 0, 0], af: 30, ef: 44, p: 0, prop: 'hammer', ab: -30, hat: [0, 1, 0] }, { t: 9, lean: 0, hy: 2, ff: [7, 0, 0], af: 38, ef: 50, hat: [0, 0, 0] }, { t: 14, reset: 1 }],
  { events: [{ t: 0, life: 8, kind: 'dust', c: 'dust', x: -9, y: 0, n: 4, dir: -1 }, { t: 4, life: 9, kind: 'dust', c: 'dust', x: 9, y: 0, n: 5, dir: 1 }] });
add('tag_out', 14, 2, [{ t: 0 }, { t: 5, hx: -2, hy: 4, lean: 2, ff: [5, 0, 0], fb: [-7, 0, 0], af: 20, ef: 40, p: -20, ab: 20, eb: 40, hat: [0, 1, 0] }, { t: 14, hx: -4, hy: -1, lean: -3, ff: [3, -4, 20], fb: [-8, -2, 40], af: -20, ef: 20, p: -60, prop: 'hammerBack', ab: -50, eb: 20, hat: [0, -2, 0] }],
  { events: [{ t: 5, life: 8, kind: 'dust', c: 'dust', x: 7, y: 0, n: 4, dir: 1 }] });
add('parry', 7, 1, [{ t: 0, ...guard, hx: 2, lean: 3, ab: 80, eb: 12, sb: [9, 0], ff: [10, 0, 0], hat: [0, -1, 0], face: 'faceShout' }, { t: 3, hx: 1, lean: 1, ab: 76, eb: 18, hat: [0, 0, 0] }, { t: 7, ...guard, face: '' }]);
const back = { af: 38, ef: 50, ab: -10, eb: 30, p: 0, lean: 0, hd: [0, 0], hy: 0, hx: 0, ff: [5, 0, 0], fb: [-5, 0, 0], face: '', hat: [0, 0, 0], sf: [0, 0], sb: [0, 0], cloth: 0, as: 1, ps: 1 };
// 1: thúc đầu búa thẳng tới
move('attack', [10, 3, 15], [3, 3, 4], [{ t: 0 }, { t: 5, lean: -4, hy: 1, af: -62, ef: 60, p: 78, ab: 50, eb: 40, ff: [7, 0, 0], fb: [-7, 0, 0], hd: [0, 0] }, { t: 9.9, lean: -5, af: -66 }, { t: 10, lean: 4, hx: 2, hy: 2, af: 88, ef: 0, p: 90, ab: -60, eb: 30, ff: [10, 0, 0], fb: [-7, 0, 20], face: 'faceShout', hat: [-1, 0, 0] }, { t: 13 }, { t: 18, lean: 3, af: 70, ef: 16, p: 74, face: '', hat: [0, 0, 0] }, { t: 23, lean: 2, hx: 1, hy: 1, af: 50, ef: 40, p: 24, ab: -20, ff: [7, 0, 0], fb: [-5, 0, 0] }, { t: 28, ...back }],
  [{ t: 10, life: 7, kind: 'slash', c: 'trail', x: 4, y: -18, r: 38, a0: -30, a1: 26, w: 4 }]);
// 2: hất từ đất lên
move('attack2', [12, 4, 16], [3, 2, 4], [{ t: 0, lean: 3, af: 60, ef: 20, p: 60 }, { t: 6, lean: 4, hy: 3, af: -56, ef: 0, prop: 'hammerBack', p: -86, ab: 30, eb: 50, ff: [9, 0, 0], fb: [-7, 0, 0], hd: [1, 1] }, { t: 11.9, af: -62, p: -92 }, { t: 12, prop: 'hammer', lean: 2, hx: 2, hy: 1, af: 92, ef: 0, p: 98, ab: -50, ff: [9, 0, 0], fb: [-7, 0, 24], face: 'faceShout', hd: [0, 0], hat: [0, -1, 0] }, { t: 16, af: 112, p: 122, lean: 0 }, { t: 21, af: 134, p: 150, lean: -2, face: '', hat: [0, 0, 0] }, { t: 27, lean: 0, hx: 1, af: 70, ef: 36, p: 60, ab: -20, ff: [7, 0, 0], fb: [-5, 0, 0] }, { t: 32, ...back }],
  [{ t: 12, life: 8, kind: 'slash', c: 'trail', x: 4, y: -18, r: 35, a0: 30, a1: -30, w: 8 }]);
// 3: hai tay bổ từ trên đầu, tinh thể bật lên
const over = { lean: -4, hy: -1, af: 176, ef: 10, p: 214, ab: 176, eb: 6, sb: [6, -2], sf: [2, 0], as: 1.3, fl: 'y', ff: [8, 0, -10], fb: [-7, 0, 0], hd: [0, 1] };
move('attack3', [18, 5, 22], [3, 2, 4], [{ t: 0, af: 90, ef: 10, p: 100, lean: 1 }, { t: 4, hy: 3, lean: 2, af: 40, ef: 30, p: 60, ab: 40, eb: 40, sb: [5, 0] }, { t: 9, ...over }, { t: 17.9, lean: -5, p: 220 }, { t: 18, lean: 6, hx: 4, hy: 4, af: 66, ef: 0, p: 76, ab: 70, eb: 10, sb: [8, 0], sf: [0, 0], as: 1, ff: [11, 0, 0], fb: [-7, -1, 30], face: 'faceShout', hd: [1, 1], hat: [0, 1, 0] }, { t: 20, af: 58, p: 64 }, { t: 23, hat: [0, 0, 0] }, { t: 33, face: 'faceBlink', hd: [1, 2] }, { t: 38, fl: '', lean: 3, hx: 2, hy: 2, af: 44, ef: 40, p: 20, ab: 0, eb: 30, sb: [0, 0], face: '', hd: [0, 0], ff: [8, 0, 0], fb: [-5, 0, 0] }, { t: 45, ...back }],
  [{ t: 18, life: 8, kind: 'slash', c: 'trail', x: 5, y: -17, r: 37, a0: -112, a1: 24, w: 10 }, { t: 19, life: 9, kind: 'dust', c: 'dust', x: 28, y: 0, n: 7, dir: 1 }, { t: 19, life: 9, kind: 'dust', c: 'dust', x: 26, y: 0, n: 5, dir: -1 }]);
// trên không: dồn búa thẳng xuống
move('air', [12, 4, 18], [3, 2, 3], [{ t: 0, ...airLegs, af: 70, ef: 30, p: 40 }, { t: 6, af: 168, ef: 14, p: 200, ab: 160, eb: 10, sb: [6, -1], sf: [2, 0], as: 1.2, fl: 'y', lean: -2, ff: [6, -6, 0], fb: [-1, -5, 10] }, { t: 11.9, p: 206 }, { t: 12, af: 30, ef: 0, p: 8, ab: 30, eb: 20, sb: [8, 0], sf: [0, -2], as: 1, lean: 3, hd: [1, 1], ff: [3, -5, 20], fb: [-6, -5, 40], face: 'faceShout', hat: [0, -2, 0] }, { t: 16, p: 4 }, { t: 24, face: '', af: 34, p: 10, lean: 2, hat: [0, -1, 0] }, { t: 34, af: 70, ef: 30, p: 46, ab: -80, eb: 16, sb: [0, 0], sf: [0, 0], fl: '', lean: 1, hd: [0, 0], ...airLegs }],
  [{ t: 12, life: 7, kind: 'slash', c: 'trail', x: 3, y: -16, r: 22, a0: -70, a1: 64, w: 7 }]);
// chiêu 1: cắm khiên, tường tinh thể mọc
move('skill1', [13, 2, 14], [3, 1, 3], [{ t: 0 }, { t: 6, lean: -4, hy: 0, ab: 104, eb: 20, sb: [7, -2], back: 'shield', prop: 'hammerBack', af: -40, ef: 10, p: -60, ff: [8, 0, 0], fb: [-7, 0, 0] }, { t: 12.9, lean: -5 }, { t: 13, lean: 5, hx: 2, hy: 5, ab: 62, eb: 0, sb: [9, 2], af: -60, p: -80, ff: [10, 0, 0], fb: [-8, -1, 40], face: 'faceShout', hd: [1, 1], shards: ['shard1', 'shard2', 'shard3'], grow: 1 }, { t: 15 }, { t: 19, grow: 0.75, face: '' }, { t: 22, grow: 0.3 }, { t: 23, shards: [], grow: 1 }, { t: 25, lean: 2, hy: 2, hx: 1, ab: 20, eb: 30, sb: [2, 0], back: '', prop: 'hammer', af: 10, ef: 40, p: 0, hd: [0, 0], ff: [7, 0, 0], fb: [-6, 0, 0] }, { t: 29, ...back }]);
// chiêu 2: chậm nhất, giữ búa sau lưng rồi nện đất
move('skill2', [20, 3, 24], [4, 3, 4], [{ t: 0 }, { t: 5, hy: 4, lean: 3, af: 20, ef: 20, p: 30, ab: 30, eb: 40, sb: [5, 0] }, { t: 10, ...over, lean: -6, hy: 0, p: 236, ff: [9, -2, -20], hd: [-1, 1], face: 'faceShout' }, { t: 19.9, p: 244 }, { t: 20, lean: 8, hx: 3, hy: 6, af: 50, ef: 0, p: 58, ab: 54, eb: 10, sb: [8, 0], sf: [0, 0], as: 1, ff: [11, 0, 0], fb: [-8, -2, 50], hd: [1, 3], hat: [0, 1, 0] }, { t: 23, face: 'faceBlink' }, { t: 34, hat: [0, 0, 0] }, { t: 40, fl: '', lean: 4, hx: 2, hy: 3, af: 40, ef: 40, p: 16, ab: 0, eb: 30, sb: [0, 0], face: '', hd: [0, 0], ff: [8, 0, 0], fb: [-5, 0, 0] }, { t: 47, ...back }],
  [{ t: 20, life: 8, kind: 'slash', c: 'trail', x: 5, y: -14, r: 34, a0: -100, a1: 26, w: 9 }, { t: 20, life: 12, kind: 'dust', c: 'dust', x: 26, y: 0, n: 9, dir: 1 }, { t: 20, life: 10, kind: 'dust', c: 'dust', x: 22, y: 0, n: 5, dir: -1 }]);
// tuyệt kỹ: quỳ, úp tay xuống đất, giữ
move('ultimate', [24, 40, 24], [4, 4, 4], [{ t: 0 }, { t: 8, ...over, p: 190, lean: -3 }, { t: 16, lean: -4, p: 194 }, { t: 21, fl: '', lean: 6, hy: 4, af: 40, ef: 0, p: 20, ab: 40, eb: 10, sb: [6, 0], sf: [0, 0], as: 1, ff: [9, 0, 0], fb: [-7, -1, 40], hd: [1, 2] }, { t: 24, lean: 8, hy: 6, hx: 1, af: 34, ef: -10, p: 0, ab: 44, eb: 0, sb: [9, 3], ff: [10, 0, 0], fb: [-8, -2, 60], face: 'faceShout', hat: [0, 1, 0], hd: [1, 3] }, { t: 32, hat: [0, 0, 0] }, { t: 40, lean: 7 }, { t: 48, lean: 8 }, { t: 56, lean: 7 }, { t: 64, lean: 8, face: 'faceBlink' }, { t: 74, lean: 5, hy: 4 }, { t: 82, lean: 1, hy: 1, hx: 0, af: 38, ef: 50, ab: 0, eb: 30, sb: [0, 0], hd: [0, 0], face: 'faceSmile', ff: [6, 0, 0], fb: [-5, 0, 0] }, { t: 88, ...back }],
  [24, 32, 40, 48, 56].map((t) => ({ t, life: 8, kind: 'dust', c: 'dust', x: 16, y: 0, n: 7, dir: 1 })));
move('assist', [4, 48, 12], [2, 6, 3], [{ t: 0, hy: 2, lean: 5, ff: [9, 0, 0], fb: [-7, 0, 30], ab: 90, eb: 10, sb: [6, 0], back: 'shield', prop: 'hammerBack', af: -30, p: -50 }, { t: 4, ...guard, hy: 4, lean: 1, ab: 74, eb: 14, sb: [9, 0], ff: [9, 0, 0], fb: [-8, 0, 0] }, { t: 28, ab: 76 }, { t: 52, ab: 74 }, { t: 58, hy: 2, ab: 20, eb: 30, sb: [2, 0], back: '', prop: 'hammer', af: 10, ef: 40, p: -10, hd: [0, 0] }, { t: 64, ...back }], [{ t: 1, life: 8, kind: 'dust', c: 'dust', x: 10, y: 0, n: 5, dir: 1 }]);
move('tool', [10, 4, 14], [3, 2, 3], [{ t: 0, prop: '' }, { t: 5, lean: -3, af: -40, ef: 60, ab: 20, eb: 40, hy: 1, ...wide }, { t: 9.9 }, { t: 10, lean: 3, hx: 1, af: 90, ef: 0, ab: -40, hy: 2, ff: [9, 0, 0], fb: [-7, 0, 10] }, { t: 14 }, { t: 20, af: 60, ef: 30, lean: 1 }, { t: 26, prop: 'hammer' }, { t: 28, ...back }]);
move('flask', [26, 2, 14], [4, 2, 4], [{ t: 0, prop: '' }, { t: 6, prop: 'cup', af: 34, ef: 70, face: 'faceSmile' }, { t: 14, af: 74, ef: 74, face: 'faceBlink' }, { t: 20, lean: -3, hd: [-1, 0], af: 84, ef: 72 }, { t: 27, af: 88, lean: -4, hat: [-1, 0, 0] }, { t: 31, af: 60, ef: 70, lean: 0, hd: [0, 0], face: 'faceSmile', hy: 1, hat: [0, 0, 0] }, { t: 37, prop: 'hammer', af: 38, ef: 50, hy: 0 }, { t: 42, ...back }]);

const lags = (f: Any, n: number, loop: boolean) => { const g = (w: number) => (t: number) => { const p = f(t); return { x: p.hx + p.lean * 0.4, y: p.hy, w: p.wind * w }; };
  const dy = pend(n, loop, (t) => ({ x: f(t).hy, y: 0, w: 0 }), 0.12, 0.2, -1.6, 0);
  return { bag: pend(n, loop, g(1), 0.06, 0.18, 6, 3).map((v) => Math.max(-24, Math.min(30, v))), bagY: dy.map((v) => Math.max(-2, Math.min(2, v))), cord: pend(n, loop, g(2.4), 0.06, 0.16, 9, 6).map((v) => Math.max(-40, Math.min(60, v))) }; };
const anims = clips(list, base, hidden, build, lags);
emit(`${ROOT}/assets/gfx/rigs/actor/son.rig.json`, { v: 1, key: 'actor/son', note: 'Sơn, Địa chất. Áo lục vuông khối, mũ vành tròn, đồ da; búa địa chất chống đất như gậy; túi mẫu đá và dây mũ trễ nhịp; khiên tinh thể chỉ hiện khi đỡ.', size: [100, 68], anchor: [50, 62], hitbox: [18, 32], palette, parts, anims });
console.log(Object.keys(anims).length, 'anims', [...new Set(missing)].slice(0, 30).join(' | '));
