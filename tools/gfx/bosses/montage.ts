/** npx tsx tools/gfx/bosses/montage.ts <ra.png> <số cột> <phóng> <ảnh>... : ghép ảnh cùng cỡ thành một tờ. */
import { readFileSync, writeFileSync } from 'node:fs';
import { bitmap, blit } from '../../../src/gfx/raster';
import { enlarge } from '../export-png';
import { decodePng, encodePng } from '../png';
const [out = '', cols = '2', k = '1', ...files] = process.argv.slice(2);
const pics = files.map((f) => decodePng(readFileSync(f)));
const [w, h] = [Math.max(...pics.map((p) => p.w)) + 4, Math.max(...pics.map((p) => p.h)) + 4];
const o = bitmap(w * Number(cols), h * Math.ceil(pics.length / Number(cols)));
pics.forEach((p, i) => blit(o, p, (i % Number(cols)) * w, Math.floor(i / Number(cols)) * h));
writeFileSync(out, encodePng(enlarge(o, Number(k))));
console.log(out, pics.length);
