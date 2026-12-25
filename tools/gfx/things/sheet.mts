// @ts-nocheck: tờ xem đồ vật, chạy bằng tsx, không thuộc game
/** npx tsx tools/gfx/things/sheet.mts <ra.png> <tiền tố khóa,...> [--scale 4] [--cols 12] [--one] : mỗi vật có viền mực như trong game, nửa trên nền tối, nửa dưới nền giấy. --one: chỉ nền tối. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { bitmap, blit, hexRgb, outline, put } from '../../../src/gfx/raster';
import { isRig, rigFrame, shapeFrame } from '../../../src/gfx/rig';
import { encodePng } from '../png';
import { enlarge } from '../export-png';
const ROOT = resolve(import.meta.dirname, '../../..'); const a = process.argv.slice(2); const opt = (n, d) => { const i = a.indexOf(`--${n}`); return i < 0 ? d : Number(a[i + 1]); };
const pal = JSON.parse(readFileSync(join(ROOT, 'content/art/palette.json'), 'utf8'));
const walk = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)])) : []);
const frames = []; const pre = a[1].split(',');
for (const p of pre) for (const base of ['shapes', 'rigs']) { const dir = join(ROOT, 'assets/gfx', base); for (const f of walk(dir).sort()) { const key = relative(dir, f).replaceAll('\\', '/').replace(/\.(shape|rig)\.json$/, ''); if (!key.startsWith(p)) continue; const s = JSON.parse(readFileSync(f, 'utf8')); if (isRig(s)) for (const st of Object.keys(s.anims)) frames.push(rigFrame(s, st, 0, pal)); else frames.push(shapeFrame(s, 0, pal)); } }
const lined = frames.map((b) => { const m = bitmap(b.w + 2, b.h + 2); blit(m, b, 1, 1); const o = bitmap(m.w, m.h); outline(o, m, hexRgb(pal.ink)); blit(o, m); return o; });
const cw = Math.max(...lined.map((b) => b.w)) + 2, ch = Math.max(...lined.map((b) => b.h)) + 2; const cols = opt('cols', 12); const rows = Math.ceil(lined.length / cols); const two = a.includes('--one') ? 1 : 2;
const o = bitmap(cw * cols, ch * rows * two); const bg = [hexRgb('#151b3a'), hexRgb('#f3ead7')];
for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) put(o, x, y, bg[y < ch * rows ? 0 : 1]);
for (let k = 0; k < two; k++) lined.forEach((b, i) => blit(o, b, (i % cols) * cw + ((cw - b.w) >> 1), k * ch * rows + Math.floor(i / cols) * ch + ch - 1 - b.h));
writeFileSync(a[0], encodePng(enlarge(o, opt('scale', 4)))); console.log(lined.length, 'hình', o.w, o.h);
