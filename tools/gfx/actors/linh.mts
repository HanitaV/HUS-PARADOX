// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
import { clips, emit, pend, sprite, ROOT, type Clip } from './core.mjs';
import { builder, runFoot, missing } from './human.mjs';
type Any = any;
const palette = { yellow: '#f5df45', yellowLight: '#fff3a0', yellowDark: '#c9a322', yellowDeep: '#8f7216', coat: '#e6eaf1', coatShade: '#a4add0', coatDeep: '#737ba8', strap: '#9da2dc', violet: '#6a6ea6', violetDark: '#4a4d80', hair: '#5d4a78', hairLight: '#9180b4', hairDark: '#43345a', skin: '#f6d2ae', skinDark: '#dba380', blush: '#ee8f7c', eye: '#2a1838', eyeLight: '#7a5aa0', lens: '#8fd8e0', lensLight: '#eafcff', glass: '#dfeaf6', liquid: '#35c597', liquidLight: '#b4f5dd', pink: '#e88ab8', trail: '#aab0d8', dust: '#8c93ba' };
const M: Any = { y: 'yellow', Y: 'yellowLight', k: 'yellowDark', K: 'yellowDeep', c: 'coat', C: 'coatShade', D: 'coatDeep', v: 'violet', a: 'strap', V: 'violetDark', h: 'hair', H: 'hairLight', d: 'hairDark', s: 'skin', S: 'skinDark', b: 'blush', e: 'eye', E: 'eyeLight', o: 'lens', O: 'lensLight', g: 'glass', l: 'liquid', L: 'liquidLight', p: 'pink' };
const head = sprite([
  '...hhhhhh...',
  '.hhHHHHhhhh.',
  'hhHHhhhhhhhh',
  'aaaaoOOaoOoa',
  'dhhaoooaoooa',
  'dhhhVVVhVVVh',
  'dhhshhhshhhh',
  'dhhssesssesh',
  '.dhsSEsssEss',
  '..hsbbsssbs.',
  '..Ssssssss..',
  '....SSSs....'], -6, -12, M);
const face = (r: string[], x: number, y: number) => sprite(r, x, y, M);
const near = (c: string, sh: string): Any[] => [{ t: 'poly', c, p: [-3, -2, 1, -2, 0.6, 8, -5.4, 8, -4.5, 4] }, { t: 'poly', c: sh, p: [-3, 0, -2, 0, -3, 8, -5.4, 8, -4.5, 4] }];
const parts: Any[] = [
  { id: 'hip', pivot: [0, -13], z: 0, shapes: [] },
  { id: 'coatIn', parent: 'hip', pivot: [0, -2], z: 6, shapes: [{ t: 'poly', c: 'yellowDeep', p: [-5, 0, 4, 0, 6.5, 8, -7, 8] }, { t: 'poly', c: 'coatDeep', p: [-6.9, 7, 6.2, 7, 6.6, 9, -7.6, 9] }] },
  { id: 'armB', parent: 'hip', pivot: [-3, -7], z: 8, shapes: [{ t: 'rect', c: 'coatShade', x: -1, y: -1, w: 3, h: 6 }] },
  { id: 'foreB', parent: 'armB', pivot: [0, 4], z: 8, shapes: [{ t: 'rect', c: 'coatShade', x: -1, y: -1, w: 3, h: 4 }, { t: 'rect', c: 'yellowDark', x: -1, y: 3, w: 3, h: 1 }, { t: 'rect', c: 'skinDark', x: -1, y: 4, w: 2, h: 2 }] },
  { id: 'propB', parent: 'foreB', pivot: [0, 5], z: 7, hidden: true, shapes: sprite(['pg', 'pg', 'pp', 'pp'], -1, -1, M) },
  ...(['B', 'F'] as const).flatMap((k) => { const f = k === 'F'; const z = f ? 14 : 10; return [
    { id: `thigh${k}`, parent: 'hip', pivot: [f ? 2 : -2, 0], z, shapes: [{ t: 'line', c: f ? 'violet' : 'violetDark', p: [0.5, 0, 0.5, 6], w: 3 }] },
    { id: `shin${k}`, parent: `thigh${k}`, pivot: [0, 6], z, shapes: [{ t: 'line', c: f ? 'violet' : 'violetDark', p: [0.5, 0, 0.5, 5], w: 3 }] },
    { id: `foot${k}`, parent: `shin${k}`, pivot: [0, 6], z: z + 1, shapes: sprite(f ? ['yyYy.', 'KKKKK'] : ['kkkk.', 'KKKKK'], -1, 0, M) }]; }),
  { id: 'apron', parent: 'hip', pivot: [1, -2], z: 18, shapes: [{ t: 'poly', c: 'yellow', p: [-3, 0, 4, 0, 4.6, 8, -3.6, 8] }, { t: 'rect', c: 'yellowLight', x: 1, y: 1, w: 1, h: 5 }, { t: 'rect', c: 'yellowDark', x: -1, y: 2, w: 1, h: 6 }, { t: 'rect', c: 'yellowDark', x: -4, y: 7, w: 9, h: 1 }] },
  { id: 'coatFar', parent: 'hip', pivot: [4, -2], z: 19, shapes: [{ t: 'poly', c: 'coatShade', p: [-0.6, 0, 1, 0, 3, 8, 0.4, 8] }] },
  { id: 'coatNear', parent: 'hip', pivot: [-2, -2], z: 20, shapes: near('coat', 'coatShade') },
  { id: 'lean', parent: 'hip', pivot: [0, 0], z: 0, shapes: [] },
  { id: 'torso', parent: 'lean', pivot: [0, 0], z: 24, shapes: sprite([
    '..cyyyyc.',
    '.ccCyYyyc',
    '.cccCyYyc',
    'CcccCyYyy',
    'CccDyyYyy',
    'CccCyyYyk',
    'CccCyyyyk',
    'CccCpgLvv',
    'CccDplovv'], -5, -9, M) },
  { id: 'bun', parent: 'head', pivot: [-2, -12], z: 28, shapes: sprite(['..hhh..', '.hHHhh.', 'hhHhhhh', 'dhhhhhd', '.ddhhd.', '..yyy..'], -4, -6, M) },
  { id: 'head', parent: 'hip', pivot: [0, -9], z: 30, shapes: head },
  { id: 'faceBlink', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face(['ssssss', 'SssssS'], -1, -5) .concat(face(['EE', ], -1, -4), face(['EE'], 3, -4)) },
  { id: 'faceFocus', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face(['EEs.EE', 'sesses'], -1, -5) },
  { id: 'faceShout', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face(['ee', 'ee'], 1, -3) },
  { id: 'faceHurt', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face(['EsssEs', 'sEsEss', 'EsssEs'], -1, -5).concat(face(['e'], 2, -2)) },
  { id: 'faceSmile', parent: 'head', pivot: [0, 0], z: 31, hidden: true, shapes: face(['sEsssE', 'EsEsEs'], -1, -5).concat(face(['SS'], 2, -2)) },
  { id: 'armF', parent: 'hip', pivot: [3, -7], z: 40, outline: true, shapes: [{ t: 'rect', c: 'coat', x: -1, y: -1, w: 3, h: 6 }, { t: 'rect', c: 'coatShade', x: -1, y: 0, w: 1, h: 5 }] },
  { id: 'foreF', parent: 'armF', pivot: [0, 4], z: 41, shapes: [{ t: 'rect', c: 'coat', x: -1, y: -1, w: 3, h: 4 }, { t: 'rect', c: 'yellow', x: -1, y: 2, w: 3, h: 2 }, { t: 'rect', c: 'skin', x: -1, y: 4, w: 3, h: 2 }] },
  { id: 'prop', parent: 'foreF', pivot: [0, 5], z: 38, outline: true, shapes: [] },
];
const flask = (n: string, rows: string[]) => parts.push({ id: n, parent: 'prop', pivot: [0, 0], z: 38, outline: true, hidden: n !== 'flask', shapes: sprite(rows, -3, 0, M) });
flask('flask', ['.aggO.', '..gO..', '..gO..', '.gggg.', '.llLL.', 'lllLll', 'llllll']);
flask('flaskL', ['.aggO.', '..gO..', '..gO..', '.LLgg.', '.lllL.', 'lllLll', 'llllll']);
flask('flaskR', ['.aggO.', '..gO..', '..gO..', '.ggLL.', '.Llll.', 'lllLll', 'llllll']);
parts.push({ id: 'flaskBig', parent: 'prop', pivot: [0, 0], z: 38, outline: true, hidden: true, shapes: sprite(['..aggga..', '...ggO...', '..ggggg..', '.gggggOg.', '.llllLLg.', 'llllllLll', 'lllllllll', '.lllllll.'], -4, 0, M) });
parts.push({ id: 'tube', parent: 'prop', pivot: [0, 0], z: 38, outline: true, hidden: true, shapes: sprite(['ggg', '.gO', '.gO', '.pp', '.pp', '.pp'], -1, -1, M) });
parts.push({ id: 'cup', parent: 'prop', pivot: [0, 0], z: 42, outline: true, hidden: true, shapes: sprite(['aaaa', 'cccC', 'cccC', '.CC.'], -1, -2, M) });
const hidden = new Set(parts.filter((p) => p.hidden).map((p) => p.id));
const FACES = ['faceBlink', 'faceFocus', 'faceShout', 'faceHurt', 'faceSmile'], PROPS = ['flask', 'flaskL', 'flaskR', 'flaskBig', 'tube', 'cup'];
const build = builder({ hip: -13, th: 9, l1: 6, l2: 6, ankle: -2, legF: 2, legB: -2, shF: [3, -7], shB: [-3, -7], variants: { face: FACES, prop: PROPS, propB: ['propB'] },
  cloth: (p, L, legs) => ({ coatIn: { r: Math.round(L.coat * 0.9 + p.cloth) }, coatNear: { r: Math.round(L.coat + p.cloth) }, coatFar: { r: Math.round(Math.max(-24, Math.min(6, L.coat * 0.35 + p.clothF))) }, apron: { r: Math.round(Math.max(-26, Math.min(10, legs.F * 0.25))) }, bun: { r: Math.round(L.bun + p.bun) } }) });
const base = { t: 0, hx: 0, hy: 0, rot: 0, lean: 0, hd: [0, 0], hr: 0, af: 24, ef: 72, ab: -14, eb: 34, as: 1, sf: [0, 0], sb: [0, 0], p: 0, ff: [3, 0, 0], fb: [-3, 0, 0], wind: 2, cloth: 0, clothF: 0, bun: 0, face: '', prop: 'flask', propB: '' };
const stance = { ff: [5, 0, 0], fb: [-5, 0, 0], hy: 1 };
const list: Clip[] = [];
const add = (name: string, total: number, step: number, keys: Any[], x: Any = {}) => list.push({ name, total, step, keys, ...x });
const move = (name: string, ph: [number, number, number], step: [number, number, number], keys: Any[], events: Any[] = []) => list.push({ name, total: ph[0] + ph[1] + ph[2], phases: ph, step, keys, events });

// ── đứng: thở hai nhịp, giơ bình lên soi, lắc hai cái, gật hài lòng
add('idle', 192, 6, [
  { t: 0 }, { t: 24, hy: 1, af: 22, ab: -12 }, { t: 60, hy: 0, af: 24, ab: -14, ef: 72 },
  { t: 78, af: 62, ef: 62, hd: [1, 0], face: 'faceFocus' }, { t: 84, prop: 'flaskL', p: 14 }, { t: 96, prop: 'flaskR', p: -14 }, { t: 108, prop: 'flaskL', p: 14 }, { t: 120, prop: 'flaskR', p: -14 }, { t: 132, prop: 'flask', p: 0 },
  { t: 138, face: 'faceSmile', hy: 1 }, { t: 156, af: 60, ef: 64, hd: [0, 0] }, { t: 174, af: 24, ef: 72, face: '', hy: 0 }], { loop: true });
// ── chạy: một tay giữ bình cho khỏi sánh, tay kia vung
const runKeys = Array.from({ length: 20 }, (_, t) => { const u = t / 20; const s = Math.cos(2 * Math.PI * u); return { t, hx: 0, hy: Math.round(1.1 + 1.7 * Math.cos(4 * Math.PI * (u - 0.09))), lean: 4, sq: 1, hd: [0, 0], af: 34 + 5 * Math.cos(4 * Math.PI * u), ef: 62, p: 0, prop: ['flask', 'flaskL', 'flask', 'flaskR'][Math.floor(t / 5)], ab: -8 + 52 * s, eb: 50 + 10 * s, ff: runFoot(u, 0.35, 8, 16.5, 7), fb: runFoot(u + 0.5, 0.35, 6.5, 16.5, 7), wind: 34 + 6 * Math.cos(4 * Math.PI * (u - 0.3)), bun: 0 }; });
add('run', 20, 2, runKeys, { loop: true, events: [{ t: 1, life: 6, kind: 'dust', c: 'dust', x: -4, y: 0, n: 2, dir: -1 }, { t: 11, life: 6, kind: 'dust', c: 'dust', x: -4, y: 0, n: 2, dir: -1 }] });
add('jump', 24, 3, [{ t: 0, lean: 2, ff: [3, 0, 30], fb: [-3, 0, 40], af: 60, ef: 60, ab: -50, eb: 20, wind: 6 }, { t: 4, hy: -1, ff: [6, -5, 10], fb: [-5, -1, 50], af: 70, ab: -70, wind: 12 }, { t: 14, ff: [5, -4, 12], fb: [-4, -2, 45], ab: -60 }, { t: 24, lean: 1, ff: [4, -3, 10], fb: [-4, -2, 30], ab: -80, wind: 0 }]);
add('fall', 32, 4, [{ t: 0, lean: 1, ff: [4, -3, 10], fb: [-4, -3, 28], af: 74, ef: 48, ab: -96, eb: 20, wind: 0, face: 'faceFocus' }, { t: 8, ff: [5, -2, 0], fb: [-5, -4, 24], ab: -112, cloth: 10, clothF: -14, bun: -6 }, { t: 20, ab: -100, cloth: 16 }, { t: 32, ab: -108, cloth: 10 }]);
add('dodge', 22, 2, [{ t: 0, lean: 4, hy: 3, ff: [7, 0, 0], fb: [-6, 0, 20], af: 40, ef: 90, ab: -40, face: 'faceFocus', wind: 20 }, { t: 2, lean: 8, hy: 6, hx: 0, hd: [2, 3], ff: [10, 0, -6], fb: [-9, -1, 40], af: 60, ef: 80, ab: -80, eb: 10, wind: 62 }, { t: 14, lean: 8, wind: 58 }, { t: 18, lean: 3, hy: 4, hd: [0, 1], ff: [7, 0, 0], fb: [-5, 0, 0], ab: -30, wind: 10 }, { t: 21, lean: 0, hy: 1, hd: [0, 0], ff: [4, 0, 0], fb: [-4, 0, 0], ab: -14, eb: 34, af: 28, ef: 72, face: '' }],
  { events: [{ t: 0, life: 9, kind: 'dust', c: 'dust', x: -8, y: 0, n: 4, dir: -1 }, { t: 15, life: 6, kind: 'dust', c: 'dust', x: 8, y: 0, n: 3, dir: 1 }] });
// đỡ: bình giơ ngang mặt, tay sau chống sau lưng bình
const guard = { ...stance, lean: -2, hy: 2, af: 78, ef: 58, ab: 60, eb: 60, p: 0, face: 'faceFocus', wind: -2, ff: [5, 0, 0], fb: [-6, 0, 0] };
add('guard', 48, 2, [{ t: 0, ...guard, hy: 1, af: 50 }, { t: 2, ...guard }, { t: 24, hy: 2, ef: 62 }, { t: 48, ef: 58 }]);
add('blockstun', 16, 2, [{ t: 0, ...guard, hx: -3, lean: -4, hy: 3, ef: 84, face: 'faceHurt', wind: -14, prop: 'flaskR' }, { t: 5, hx: -3, prop: 'flaskL' }, { t: 16, hx: -2, lean: -3, ef: 66, face: 'faceFocus', hy: 2, prop: 'flask' }], { events: [{ t: 0, life: 8, kind: 'dust', c: 'dust', x: 6, y: 0, n: 3, dir: 1 }] });
add('guardbreak', 48, 4, [{ t: 0, lean: -5, hx: -1, hy: 1, af: 130, ef: 20, ab: -130, eb: 10, hd: [-1, 0], face: 'faceHurt', ff: [6, -1, -20], fb: [-6, 0, 0], prop: 'flaskR', p: 30 }, { t: 8, lean: -4, af: 120, ab: -120 }, { t: 18, lean: 4, hy: 3, hx: 0, hd: [1, 2], af: 14, ef: 14, ab: 6, eb: 14, p: 0, prop: 'flask', ff: [5, 0, 0], face: 'faceBlink', wind: 0 }, { t: 30, lean: 3, hd: [0, 2] }, { t: 40, lean: 4, hd: [1, 2] }, { t: 48, lean: 1, hy: 1, hd: [0, 0], af: 24, ef: 60 }]);
add('hitstun', 30, 3, [{ t: 0, lean: -5, hx: -2, hd: [-2, 1], af: 74, ef: 26, ab: 48, eb: 20, hy: 1, ff: [5, -1, -22], fb: [-6, 0, 0], face: 'faceHurt', wind: -26, p: 24, prop: 'flaskR', bun: -14 }, { t: 5, lean: -5 }, { t: 14, lean: 2, hy: 3, hd: [1, 2], af: 20, ef: 60, ab: 20, eb: 50, ff: [4, 0, 0], p: 0, prop: 'flask', wind: 6, bun: 0 }, { t: 30, lean: 2, hy: 2 }]);
// ngã: ngồi phịch rồi nằm ngửa, kính sụp xuống mắt, bình vẫn giữ trên bụng
add('ko', 48, 3, [
  { t: 0, local: 1, lean: -4, hd: [-1, 0], af: 80, ef: 20, ab: -60, eb: 10, ff: [5, -1, 0], fb: [-3, 0, 0], face: 'faceHurt', wind: -10, hx: -2, p: 20 },
  { t: 6, rot: -28, hx: -4, hy: 4, ff: [7, -3, 0], fb: [1, -3, 0], ab: 30, eb: 40 }, { t: 12, rot: -62, hx: -3, hy: 8, lean: -2, hd: [0, 0], ff: [6, -4, 0], fb: [0, -5, 0], af: 60, ef: 60, ab: 40 },
  { t: 17, rot: -90, hx: -2, hy: 8, lean: 0, ff: [3, 0, 0], fb: [-2, 0, 0], ab: 6, eb: 10, af: 40, ef: 80, face: 'faceBlink' }, { t: 21, hy: 6, hd: [0, -1], ff: [5, -1, 0] }, { t: 26, hy: 8, hd: [0, 0], ff: [3, 0, 0] }, { t: 48 }],
  { events: [{ t: 16, life: 9, kind: 'dust', c: 'dust', x: 8, y: 0, n: 4, dir: 1 }, { t: 16, life: 9, kind: 'dust', c: 'dust', x: -20, y: 0, n: 4, dir: -1 }] });
// đứng dậy, đổi người, đỡ đúng lúc: tay cầm bình luôn là thứ được giữ trước
add('getup', 24, 2, [{ t: 0, local: 1, rot: -90, hx: -2, hy: 8, ff: [3, 0, 0], fb: [-2, 0, 0], ab: 6, eb: 10, af: 40, ef: 80, face: 'faceBlink' }, { t: 6, rot: -46, hx: -4, hy: 5, ff: [6, -4, 0], fb: [0, -4, 0], ab: -30, eb: 10, af: 60, ef: 70 }, { t: 9, rot: -24, hy: 3 },
  { t: 10, reset: 1, local: 0, hx: -2, hy: 6, lean: 1, ff: [5, 0, 0], fb: [-5, 0, 20], ab: 10, eb: 40, af: 50, ef: 60, face: 'faceBlink', wind: -8 }, { t: 14, lean: 4, hy: 5, hd: [1, 1], face: '', wind: 6 }, { t: 18, lean: 2, hy: 2, hx: 0, fb: [-4, 0, 0], hd: [0, 0], af: 34, ef: 70 }, { t: 24, reset: 1 }],
  { events: [{ t: 9, life: 7, kind: 'dust', c: 'dust', x: -6, y: 0, n: 3, dir: -1 }] });
add('tag_in', 14, 2, [{ t: 0, hx: -4, hy: 3, lean: 5, ff: [7, 0, 0], fb: [-7, -1, 40], af: 44, ef: 60, ab: -50, eb: 30, wind: 46, face: 'faceFocus' }, { t: 5, hx: 1, hy: 4, lean: -2, ff: [8, 0, -8], fb: [-5, 0, 0], af: 56, ef: 66, ab: 30, eb: 30, wind: -8, prop: 'flaskR' }, { t: 9, prop: 'flask', lean: 0, hy: 2, ff: [6, 0, 0], face: '' }, { t: 14, reset: 1 }],
  { events: [{ t: 0, life: 7, kind: 'dust', c: 'dust', x: -8, y: 0, n: 3, dir: -1 }, { t: 4, life: 8, kind: 'dust', c: 'dust', x: 7, y: 0, n: 3, dir: 1 }] });
add('tag_out', 14, 2, [{ t: 0 }, { t: 5, hx: -2, hy: 4, lean: 2, ff: [4, 0, 0], fb: [-5, 0, 0], af: 40, ef: 80, ab: 20, eb: 40, wind: 4 }, { t: 14, hx: -4, hy: -2, lean: -3, ff: [2, -5, 24], fb: [-7, -3, 44], af: 56, ef: 70, ab: -40, eb: 20, wind: -20 }],
  { events: [{ t: 5, life: 8, kind: 'dust', c: 'dust', x: 5, y: 0, n: 3, dir: 1 }] });
add('parry', 7, 1, [{ t: 0, ...guard, hx: 2, lean: 3, af: 98, ef: 26, ff: [8, 0, 0], wind: 12, prop: 'flaskR' }, { t: 3, hx: 1, lean: 1, af: 92, ef: 36, prop: 'flaskL' }, { t: 5, prop: 'flask' }, { t: 7, ...guard }]);
const back = { af: 24, ef: 72, ab: -14, eb: 34, p: 0, lean: 0, hd: [0, 0], hy: 0, hx: 0, ff: [3, 0, 0], fb: [-3, 0, 0], face: '', wind: 2, cloth: 0, clothF: 0 };
// 1: hất từ dưới
move('attack', [9, 2, 13], [3, 2, 3], [{ t: 0 }, { t: 1, lean: -1, af: -10, ef: 30, face: 'faceFocus', hy: 1 }, { t: 5, lean: -3, hy: 2, af: -62, ef: 8, ab: 48, eb: 50, p: -40, ff: [5, -1, -18], fb: [-5, 0, 0] }, { t: 8.9, af: -66 }, { t: 9, lean: 4, hx: 1, af: 84, ef: 0, ab: -50, eb: 20, prop: '', ff: [7, 0, 0], fb: [-6, -1, 24], hy: 2, face: 'faceShout' }, { t: 11, af: 100 }, { t: 15, af: 120, lean: 3, face: 'faceFocus' }, { t: 20, af: 40, ef: 50, ab: -20, prop: 'flask', p: 0, hx: 0 }, { t: 24, ...back }],
  [{ t: 9, life: 7, kind: 'slash', c: 'trail', x: 5, y: -20, r: 15, a0: 105, a1: -6, w: 5 }]);
// 2: vung ngang, vẩy cổ tay
move('attack2', [9, 2, 14], [3, 2, 3], [{ t: 0, ab: -30, lean: 2, prop: 'tube', p: -20 }, { t: 4, lean: 0, hy: 2, af: -96, ef: -10, ab: 62, eb: 40, p: -150, ff: [5, 0, 0], fb: [-4, 0, 0], face: 'faceFocus', hd: [1, 0] }, { t: 8.9, af: -104, lean: -1 }, { t: 9, lean: 5, hx: 2, hy: 2, af: 97, ef: 0, ab: -70, eb: 10, prop: '', ff: [8, 0, 0], fb: [-5, -1, 30], face: 'faceShout' }, { t: 11, af: 92 }, { t: 16, af: 62, ef: 20, lean: 3, face: 'faceFocus' }, { t: 21, af: 34, ef: 60, prop: 'flask', p: 0, ab: -20, hx: 1, hy: 1 }, { t: 25, ...back }],
  [{ t: 9, life: 7, kind: 'slash', c: 'trail', x: 4, y: -20, r: 17, a0: -80, a1: 12, w: 4 }]);
// 3: hai tay bê bình lớn qua đầu rồi quật
move('attack3', [13, 2, 20], [3, 2, 4], [{ t: 0, prop: 'flask' }, { t: 3, prop: 'flaskBig', hy: 3, lean: 1, af: 60, ef: 60, ab: 70, eb: 60, face: 'faceFocus', ff: [5, 0, 0], fb: [-5, 0, 0] }, { t: 8, hy: -1, lean: -4, af: 186, ef: -4, ab: 186, eb: 0, as: 1.35, sf: [4, -2], sb: [3, -2], p: 184, hd: [1, 1], ff: [6, 0, -14], fb: [-6, 0, 0] }, { t: 12.9, lean: -5, hy: 0 }, { t: 13, lean: 6, hx: 2, hy: 4, af: 92, ef: -6, ab: 98, eb: 0, as: 1, sf: [0, 0], sb: [0, 0], prop: '', ff: [9, 0, 0], fb: [-6, -1, 34], face: 'faceShout', hd: [1, 1] }, { t: 15, af: 80, ab: 84 }, { t: 22, lean: 6, hy: 4, af: 30, ef: 10, ab: 20, eb: 10, hd: [1, 2], face: 'faceBlink' }, { t: 27, lean: 5, hy: 4, face: 'faceFocus' }, { t: 31, prop: 'flask', lean: 2, hy: 2, af: 30, ef: 60, hd: [0, 0] }, { t: 35, ...back }],
  [{ t: 13, life: 8, kind: 'slash', c: 'trail', x: 6, y: -21, r: 20, a0: -115, a1: 8, w: 6 }]);
move('air', [8, 2, 13], [2, 2, 3], [{ t: 0, ff: [4, -3, 10], fb: [-4, -3, 28], lean: 0, af: 70, ef: 40 }, { t: 4, af: 150, ef: 20, ab: -60, eb: 10, lean: -3, ff: [6, -7, 0], fb: [-1, -6, 20], face: 'faceFocus', p: 90 }, { t: 7.9 }, { t: 8, af: 40, ef: 0, ab: -110, lean: 5, hd: [1, 1], prop: '', ff: [1, -5, 30], fb: [-6, -5, 60], face: 'faceShout', cloth: 14 }, { t: 10, af: 34 }, { t: 15, af: 10, ef: 16, ab: -90, lean: 4 }, { t: 23, af: 60, ef: 50, ab: -90, lean: 1, hd: [0, 0], ff: [4, -3, 10], fb: [-4, -3, 28], prop: 'flask', p: 0, face: '', cloth: 6 }],
  [{ t: 8, life: 7, kind: 'slash', c: 'trail', x: 5, y: -19, r: 17, a0: -70, a1: 62, w: 5 }]);
// chiêu 1: khuỵu gối, rót một vệt sát đất
move('skill1', [13, 2, 13], [3, 2, 3], [{ t: 0 }, { t: 6, hy: 4, lean: 3, af: 66, ef: 30, ab: 40, eb: 40, ff: [7, 0, 0], fb: [-6, -1, 40], face: 'faceFocus', hd: [1, 1], p: 10 }, { t: 12.9, hy: 4, af: 78 }, { t: 13, hy: 6, lean: 6, hd: [2, 2], af: 52, ef: 14, ab: -60, eb: 10, p: 158, ff: [9, 0, 0], fb: [-7, -2, 60], prop: 'flaskL' }, { t: 15, p: 172 }, { t: 20, af: 48, lean: 5, hy: 5, p: 120 }, { t: 25, hy: 2, lean: 2, p: 0, prop: 'flask', hd: [0, 0], ff: [5, 0, 0], fb: [-4, 0, 0] }, { t: 28, ...back }],
  [{ t: 13, life: 10, kind: 'slash', c: 'liquid', x: 8, y: -16, r: 18, a0: 20, a1: 88, w: 6 }]);
// chiêu 2: ngoảnh mặt, đeo kính, búng tay
move('skill2', [11, 2, 16], [3, 2, 4], [{ t: 0 }, { t: 5, lean: -3, hd: [-1, 0], af: 70, ef: 50, ab: 30, eb: 110, face: 'faceBlink', ff: [5, 0, 0], fb: [-5, 0, 0], hy: 1, prop: '' }, { t: 10.9, lean: -4 }, { t: 11, lean: -2, af: 94, ef: 0, ab: 20, eb: 120, hy: 2, hx: 1, hd: [-2, 0], ff: [6, 0, 0], wind: -30, face: 'faceBlink' }, { t: 13, af: 98 }, { t: 20, af: 88, lean: -2 }, { t: 23, af: 40, ef: 40, face: 'faceSmile', wind: 0, hd: [0, 0], ab: -14, eb: 34 }, { t: 26, prop: 'flask' }, { t: 29, ...back }],
  [25, 17].flatMap((r, i) => [-36, 36].map((a0) => ({ t: 11, life: i ? 6 : 9, kind: 'slash', c: 'trail', x: 4, y: -16, r, a0, a1: 0, w: i ? 3 : 5 }))));
// tuyệt kỹ: ba bước đi bình thản, mỗi bước buông một ống
const stepU = (t: number, n: number) => ({ t, hy: 1, hx: n, lean: 1, af: 84, ef: 0, prop: '', ff: [6, 0, 0], fb: [-5, 0, 10], face: 'faceSmile', ab: -24, eb: 20, wind: 12 });
const passU = (t: number, n: number) => ({ t, hy: 0, hx: n, lean: 0, af: 120, ef: 40, p: 90, prop: 'tube', ff: [1, 0, 0], fb: [1, -3, 24], face: 'faceBlink', ab: 6, wind: 10 });
move('ultimate', [20, 40, 20], [4, 2, 4], [{ t: 0 }, { t: 6, hy: 2, lean: 1, face: 'faceFocus', ab: 90, eb: 30, propB: 'propB' }, { t: 12, hy: -1, lean: -3, af: 170, ef: 0, ab: 166, eb: 0, ff: [4, 0, 0], fb: [-5, 0, 0], prop: 'tube', p: 180, hd: [0, 1] }, { t: 19.9 }, { ...stepU(20, 0), propB: '' }, { ...stepU(26, 1), af: 78 }, passU(30, 1), stepU(34, 2), { ...stepU(40, 2), af: 78 }, passU(44, 2), stepU(48, 3), { ...stepU(60, 3), af: 74 }, { t: 68, hd: [0, 1], face: 'faceBlink', af: 20, ef: 30, hx: 2 }, { t: 74, prop: 'flask', p: 0, af: 24, ef: 60, hd: [0, 0], face: 'faceSmile', hx: 1 }, { t: 80, ...back }],
  [20, 34, 48].map((t) => ({ t, life: 8, kind: 'slash', c: 'trail', x: 5, y: -20, r: 16, a0: -100, a1: 10, w: 5 })));
move('assist', [10, 2, 16], [3, 2, 4], [{ t: 0, hy: 3, lean: 3, ff: [8, 0, -10], fb: [-5, -2, 40], wind: 40, af: -10, ef: 30, face: 'faceFocus' }, { t: 5, lean: -2, hy: 2, af: -50, ef: 6, p: -30, ab: 60, eb: 40, ff: [6, 0, 0], fb: [-5, 0, 0], wind: -6 }, { t: 9.9 }, { t: 10, lean: 4, hx: 1, af: 104, ef: 0, ab: -40, prop: '', ff: [7, 0, 0], fb: [-6, -1, 24], face: 'faceSmile' }, { t: 12, af: 112 }, { t: 18, af: 118, lean: 2 }, { t: 23, af: 50, ef: 40, prop: 'flask', p: 0 }, { t: 28, ...back }],
  [{ t: 10, life: 8, kind: 'slash', c: 'liquid', x: 5, y: -20, r: 15, a0: 100, a1: -20, w: 4 }]);
move('tool', [10, 4, 14], [3, 2, 3], [{ t: 0, prop: '' }, { t: 5, lean: -2, af: -40, ef: 60, ab: 20, eb: 50, hy: 1, face: 'faceFocus', ff: [5, 0, 0], fb: [-5, 0, 0] }, { t: 9.9 }, { t: 10, lean: 3, hx: 1, af: 90, ef: 0, ab: -40, eb: 20, hy: 2, ff: [7, 0, 0], fb: [-5, 0, 10] }, { t: 14 }, { t: 20, af: 60, ef: 30, lean: 1 }, { t: 28, ...back }]);
move('flask', [26, 2, 14], [4, 2, 4], [{ t: 0, prop: '' }, { t: 6, prop: 'cup', af: 30, ef: 70, p: 0, face: 'faceSmile' }, { t: 14, af: 68, ef: 88, p: 20, hd: [0, 0], face: 'faceBlink' }, { t: 20, lean: -2, hd: [-1, 0], af: 84, ef: 84, p: 70 }, { t: 27, af: 86, p: 80, lean: -3 }, { t: 31, af: 60, ef: 70, p: 0, lean: 0, hd: [0, 0], face: 'faceSmile', hy: 1 }, { t: 37, prop: 'flask', af: 24, ef: 72, hy: 0 }, { t: 42, ...back }]);

const lags = (f: Any, n: number, loop: boolean) => ({ coat: pend(n, loop, (t) => { const p = f(t); return { x: p.hx + p.lean * 0.3, y: p.hy, w: p.wind }; }, 0.05, 0.24, 7, 4).map((v) => Math.max(-34, Math.min(72, v))), bun: pend(n, loop, (t) => { const p = f(t); return { x: p.hx + p.lean + p.hd[0], y: p.hy, w: 0 }; }, 0.07, 0.2, -5, -5).map((v) => Math.max(-16, Math.min(16, v))) });
const anims = clips(list, base, hidden, build, lags);
emit(`${ROOT}/assets/gfx/rigs/actor/linh.rig.json`, { v: 1, key: 'actor/linh', note: 'Linh, Hóa học. Vàng ở tạp dề, áo trong, ủng; áo choàng trắng hình chuông trễ nhịp; búi cao, kính đẩy lên trán; bình tam giác luôn được giữ cho khỏi sánh.', size: [80, 60], anchor: [40, 54], hitbox: [14, 29], palette, parts, anims });
console.log(Object.keys(anims).length, 'anims', [...new Set(missing)].slice(0, 30).join(' | '));
