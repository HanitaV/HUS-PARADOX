// @ts-nocheck: script xem hình, chạy bằng tsx, không thuộc game
// npx tsx tools/gfx/actors/khoa/xem.mts <ra.png> <phóng> <người,...> <dáng:khung|dáng:*,...> [sil] [cột] [rộng ô] [cao ô]   hai nền; sil = bóng một màu
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bitmap, blit, hexRgb, outline, put } from '../../../../src/gfx/raster';
import { rigFrame, tickOfFrame } from '../../../../src/gfx/rig';
import { encodePng } from '../../png';
import { enlarge } from '../../export-png';
const ROOT = resolve(import.meta.dirname, '../../../..'); const J = (p) => JSON.parse(readFileSync(`${ROOT}/${p}`, 'utf8')); const pal = J('content/art/palette.json');
const [out, k, who, states, mode, cols = '0', cw = '60', ch = '60'] = process.argv.slice(2); const cells = [];
const order = mode?.includes('row') ? states.split(',').flatMap((s) => who.split(',').map((w) => [w, s])) : who.split(',').flatMap((w) => states.split(',').map((s) => [w, s]));
for (const [w, q] of order) { const f0 = `assets/gfx/rigs/actor/${w}.rig.json`, t0 = `${process.env.GFX_OUT}/${f0}`; const rig = process.env.GFX_OUT && existsSync(t0) ? JSON.parse(readFileSync(t0, 'utf8')) : J(f0); const [s0, i0] = q.split(':'); for (const s of s0.includes('*') ? Object.keys(rig.anims).filter((n) => new RegExp(`^${s0.replaceAll('*', '.*')}$`).test(n)) : [s0]) { const a = rig.anims[s]; const n = Math.ceil(a.ticks / a.step);
  const list = i0 === undefined || i0 === '*' ? [...new Set([0, Math.floor(n / 3), Math.floor((2 * n) / 3), n - 1])] : [Math.min(Number(i0), n - 1)];
  for (const i of list) { const f = rigFrame(rig, s, tickOfFrame(a, i), pal); const o = bitmap(f.w + 2, f.h + 2), g = bitmap(f.w + 2, f.h + 2); blit(g, f, 1, 1); outline(o, g, hexRgb(pal.ink)); blit(o, g); const [ax, ay] = a.anchor ?? rig.anchor; cells.push({ o, ax: ax + 1, ay: ay + 1 }); } } }
const C = Number(cols) || cells.length, CW = Number(cw), CH = Number(ch), rows = Math.ceil(cells.length / C); const pages = mode?.includes('dark') ? ['#151b3a'] : ['#151b3a', '#f3ead7']; const b = bitmap(C * CW, rows * CH * pages.length);
pages.forEach((bg, bi) => { for (let y = 0; y < rows * CH; y++) for (let x = 0; x < b.w; x++) put(b, x, y + bi * rows * CH, hexRgb(bg));
  cells.forEach(({ o, ax, ay }, i) => { const c = bitmap(o.w, o.h); c.data.set(o.data); if (mode?.includes('sil')) for (let q = 0; q < c.data.length; q += 4) if (c.data[q + 3]) c.data.set(hexRgb(bi ? '#151b3a' : '#f3ead7'), q); blit(b, c, (i % C) * CW + Math.round(CW * 0.45) - ax, bi * rows * CH + Math.floor(i / C) * CH + CH - 6 - ay); }); });
writeFileSync(out, encodePng(Number(k) > 1 ? enlarge(b, Number(k)) : b)); console.log(out, b.w * k, b.h * k, cells.length);
