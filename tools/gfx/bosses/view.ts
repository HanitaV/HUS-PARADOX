/**
 * npx tsx tools/gfx/bosses/view.ts <ra.png> <phóng> <dark|paper|sil|gray> <số cột> <khóa>:<dáng>[:i,j,k] ...
 * Xếp khung cạnh nhau, chân thẳng hàng, có viền mực như trong game. Khóa: boss/boss.gt, actor/an, signal/sig.strike...
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bitmap, hexRgb, opaque, outline, put, type Bitmap } from '../../../src/gfx/raster';
import { frameOf, rigFrame, tickOfFrame, type RigAnim, type RigFile } from '../../../src/gfx/rig';
import { enlarge } from '../export-png';
import { encodePng } from '../png';
import { PAL } from './kit';

const ROOT = resolve(import.meta.dirname, '../../..');
const [out = '', sc = '3', bg = 'dark', cols = '6', ...specs] = process.argv.slice(2);
const rigs = new Map<string, RigFile>();
const cells: { b: Bitmap; ax: number; ay: number }[] = [];
for (const s of specs) {
  const [key = '', state = 'idle', pick] = s.split(':');
  const rig = rigs.get(key) ?? JSON.parse(readFileSync(`${ROOT}/assets/gfx/rigs/${key}.rig.json`, 'utf8')) as RigFile;
  rigs.set(key, rig);
  const a = rig.anims[state] as RigAnim;
  if (!a) { console.error(`no ${s}`); continue; }
  const n = Math.max(1, Math.ceil(a.ticks / (a.step ?? 4)));
  for (const i of pick ? pick.split(',').map(Number) : Array.from({ length: n }, (_, k) => k)) {
    const f = rigFrame(rig, state, tickOfFrame(a, Math.min(i, n - 1)), PAL);
    cells.push({ b: f, ax: frameOf(rig, a).anchor[0], ay: frameOf(rig, a).anchor[1] });
  }
}
const C = Math.min(Number(cols), cells.length);
const rows = Math.ceil(cells.length / C);
const L = Math.max(...cells.map((c) => c.ax)) + 2;
const Rr = Math.max(...cells.map((c) => c.b.w - c.ax)) + 2;
const U = Math.max(...cells.map((c) => c.ay)) + 3;
const D = Math.max(...cells.map((c) => c.b.h - c.ay)) + 4;
const [cw, ch] = [L + Rr, U + D];
const o = bitmap(cw * C, ch * rows);
const back = hexRgb(bg === 'paper' || bg === 'sil' ? '#f3ead7' : bg === 'gray' ? '#24262c' : '#151b3a');
for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) put(o, x, y, back);
cells.forEach(({ b, ax, ay }, i) => {
  const [ox, oy] = [(i % C) * cw + L - ax, Math.floor(i / C) * ch + U - ay];
  for (let x = 0; x < cw; x++) put(o, (i % C) * cw + x, oy + ay, hexRgb(bg === 'dark' ? '#3a4686' : '#c9bd9f'));
  const big = bitmap(b.w + 2, b.h + 2);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) big.data.set(b.data.subarray((y * b.w + x) * 4, (y * b.w + x) * 4 + 4), ((y + 1) * big.w + x + 1) * 4);
  const ink = bitmap(big.w, big.h);
  outline(ink, big, hexRgb(PAL.ink));
  for (let y = 0; y < big.h; y++) for (let x = 0; x < big.w; x++) {
    const q = (y * big.w + x) * 4;
    if (opaque(ink, x, y)) put(o, ox + x - 1, oy + y - 1, hexRgb(PAL.ink));
    if (big.data[q + 3]) { const v = [big.data[q], big.data[q + 1], big.data[q + 2]] as [number, number, number]; const g = Math.round(v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11); put(o, ox + x - 1, oy + y - 1, bg === 'sil' ? hexRgb(PAL.ink) : bg === 'gray' ? [g, g, g] : v); }
  }
});
writeFileSync(out, encodePng(enlarge(o, Number(sc))));
console.log(`${out}: ${cells.length} khung, ô ${cw}x${ch}`);
