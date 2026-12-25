// @ts-nocheck: ghép nhiều PNG thành một tờ. npx tsx tile_png.mts <ra.png> <số cột> <a.png> <b.png>...
import { readFileSync, writeFileSync } from 'node:fs';
import { bitmap, blit } from '../../../src/gfx/raster';
import { decodePng, encodePng } from '../png';
const [out, cols, ...files] = process.argv.slice(2); const n = Number(cols); const bs = files.map((f) => decodePng(readFileSync(f)));
const w = Math.max(...bs.map((b) => b.w)) + 6, h = Math.max(...bs.map((b) => b.h)) + 6; const o = bitmap(w * n, h * Math.ceil(bs.length / n));
for (let i = 3; i < o.data.length; i += 4) o.data[i] = 255; bs.forEach((b, i) => blit(o, b, (i % n) * w, Math.floor(i / n) * h)); writeFileSync(out, encodePng(o));
