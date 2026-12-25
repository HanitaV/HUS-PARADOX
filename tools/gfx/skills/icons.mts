// @ts-nocheck: script sinh hình, chạy bằng tsx, không thuộc game
/**
 * npm run gfx:gen -- skills                     →  assets/gfx/shapes/icon/skill.move.*.shape.json (cả hình chung và dụng cụ)
 * npx tsx tools/gfx/skills/icons.mts --sheet    →  thêm docs/art/atlas/{skill,act}_icons_{light,dark}.png
 * Luật vẽ: README.md cạnh tệp này. Hình chiêu ở draw.mts, hình chung và dụng cụ ở common.mts.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { bitmap, blit, hexRgb, put } from '../../../src/gfx/raster';
import { strip } from '../../../src/gfx/rig';
import { encodePng } from '../png';
import { readPalette, ROOT } from '../scan';
import { ICONS, PEOPLE, N } from './draw.mts';
import { COMMON, COMMON_PAL } from './common.mts';

const OUT = join(process.env.GFX_OUT ?? ROOT, 'assets/gfx/shapes');
const pal = readPalette(ROOT);
const SLOTS = ['attack', 'skill1', 'skill2', 'ultimate', 'assist'];
const EXTRA = [['an', 'recall'], ['ngu', 'swap'], ['dat', 'ly'], ['dat', 'hoa'], ['dat', 'sinh']];
/** Chiêu 1 của Đạt là môn Toán: thanh hành động hỏi theo id chiêu, không theo ô. */
const nameOf = (who, slot) => (who === 'dat' && slot === 'skill1' ? 'toan' : slot);

function rects(grid) {
  const left = new Map(); grid.forEach((c, i) => c && left.set(i, c));
  const out = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = left.get(y * N + x); if (!c) continue;
    let n = 1; while (x + n < N && left.get(y * N + x + n) === c) n++;
    let m = 1; while (y + m < N && Array.from({ length: n }, (_, i) => left.get((y + m) * N + x + i)).every((v) => v === c)) m++;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) left.delete((y + j) * N + x + i);
    out.push({ t: 'rect', c, x, y, w: n, h: m });
  }
  return out;
}
const art = {};
const keys = [...Object.keys(PEOPLE).flatMap((who) => SLOTS.map((s) => [who, nameOf(who, s)])), ...EXTRA];
for (const [who, slot] of keys) {
  const [note, grid] = ICONS[who][slot];
  const used = [...new Set(grid.filter(Boolean))];
  if (used.length > 4 || !used.includes('m')) throw new Error(`${who}.${slot}: cần tối đa 4 sắc và phải có màu đơn vị, đang có ${used}`);
  const palette = Object.fromEntries(['k', 'm', 'l', 'a', 'p'].filter((c) => used.includes(c)).map((c) => [c, c === 'k' ? COMMON_PAL.k : PEOPLE[who][c]]));
  const f = { v: 1, key: `icon/skill.move.${who}.${slot}`, note, render: 'strip', size: [N, N], anchor: [8, 8], palette, shapes: rects(grid) };
  art[`${who}.${slot}`] = f;
  save(f);
}
function save(f) {
  const { shapes, ...head } = f;
  const file = join(OUT, `${f.key}.shape.json`); mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `{\n${Object.entries(head).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')},\n  "shapes": [\n${shapes.map((s) => '    ' + JSON.stringify(s)).join(',\n')}\n  ]\n}\n`);
}
const shared = {};
for (const [name, [note, grid]] of Object.entries(COMMON)) {
  const palette = Object.fromEntries(Object.entries(COMMON_PAL).filter(([c]) => grid.includes(c)));
  if (Object.keys(palette).length > 4) throw new Error(`${name}: quá bốn sắc`);
  save(shared[name] = { v: 1, key: `icon/${name}`, note, render: 'strip', size: [N, N], anchor: [8, 8], palette, shapes: rects(grid) });
}
console.log(`${keys.length} skill icons, ${Object.keys(shared).length} shared icons`);

// ───── So dáng: độ chồng (IoU) của bóng đen, cùng ô giữa hai người và năm ô của một người
const sil = Object.fromEntries(Object.keys(art).map((k) => { const [w, s] = k.split('.'); return [k, ICONS[w][s][1].map(Boolean)]; }));
const iou = (a, b) => { let i = 0, u = 0; a.forEach((v, n) => { if (v && b[n]) i++; if (v || b[n]) u++; }); return i / u; };
const slotOf = (k) => { const s = k.split('.')[1]; return ['toan', 'ly', 'hoa', 'sinh', 'swap'].includes(s) ? 'skill1' : s === 'recall' ? 'skill2' : s; };
const pairs = []; const ks = Object.keys(sil);
ks.forEach((a, i) => ks.slice(i + 1).forEach((b) => { if (slotOf(a) === slotOf(b) || a.split('.')[0] === b.split('.')[0]) pairs.push([iou(sil[a], sil[b]), a, b]); }));
pairs.sort((a, b) => b[0] - a[0]);
console.log(pairs.slice(0, 14).map(([v, a, b]) => `${v.toFixed(2)} ${a} ~ ${b}`).join('\n'));

// ───── Tờ xem: 17 hàng × 5 cột, mỗi ô 6× kèm 1×; năm hình thêm nằm ở cột 6–8. --part a|b: chỉ nửa số hàng, --zoom, --out <thư mục>
if (process.argv.includes('--sheet')) {
  const opt = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? undefined : process.argv[i + 1]; };
  const Z = Number(opt('zoom') ?? 6), gap = 8, cw = N * Z + N + gap * 2, ch = N * Z + gap;
  const who = Object.keys(PEOPLE).filter((_, i) => !opt('part') || (opt('part') === 'a' ? i < 9 : i >= 9));
  const dir = opt('out') ?? join(ROOT, 'docs/art/atlas'); mkdirSync(dir, { recursive: true });
  for (const [name, bg] of [['light', '#FFF5DC'], ['dark', '#102F32']]) {
    const b = bitmap(cw * 8 + gap, ch * who.length + gap);
    for (let i = 0; i < b.w * b.h; i++) b.data.set([...hexRgb(bg), 255], i * 4);
    who.forEach((w, r) => [...SLOTS.map((s) => nameOf(w, s)), ...EXTRA.filter(([p]) => p === w).map(([, s]) => s)].forEach((s, c) => stamp(b, art[`${w}.${s}`], gap + c * cw, gap + r * ch)));
    const p = join(dir, `skill_icons_${name}.png`); writeFileSync(p, encodePng(b)); console.log(p, b.w, b.h);
    // Hình chung và dụng cụ: 6 cột, theo thứ tự khai trong common.mts
    const list = Object.values(shared), a = bitmap(cw * 6 + gap, ch * Math.ceil(list.length / 6) + gap);
    for (let i = 0; i < a.w * a.h; i++) a.data.set([...hexRgb(bg), 255], i * 4);
    list.forEach((f, i) => stamp(a, f, gap + (i % 6) * cw, gap + Math.floor(i / 6) * ch));
    const q = join(dir, `act_icons_${name}.png`); writeFileSync(q, encodePng(a)); console.log(q, a.w, a.h);
  }
  function stamp(b, f, x0, y0) {
    const one = strip(f, f.key, pal);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4; if (!one.data[i + 3]) continue; const rgb = [one.data[i], one.data[i + 1], one.data[i + 2]];
      put(b, x0 + N * Z + gap / 2 + x, y0 + N * (Z - 1) + y, rgb);
      for (let j = 0; j < Z; j++) for (let k = 0; k < Z; k++) put(b, x0 + x * Z + k, y0 + y * Z + j, rgb);
    }
  }
}
