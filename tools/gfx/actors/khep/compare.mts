// @ts-nocheck: script xem hình, chạy bằng tsx, không thuộc game
// npx tsx tools/gfx/actors/khep/compare.mts <ra.png> <phóng> [sil] [người,...]  →  các đấu sĩ đứng cùng mặt đất trên nền tối và nền giấy; sil = bóng một màu
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bitmap, blit, hexRgb, outline, put } from '../../../../src/gfx/raster';
import { rigFrame, tickOfFrame } from '../../../../src/gfx/rig';
import { encodePng } from '../../png';
import { enlarge } from '../../export-png';
const ROOT = resolve(import.meta.dirname, '../../../..'); const J = (p) => JSON.parse(readFileSync(`${ROOT}/${p}`, 'utf8'));
const pal = J('content/art/palette.json'); const [out, k, sil, list] = process.argv.slice(2);
const shots = [['idle', 0], ['run', 2], ['attack.active', 1], ['guard', 4], ['dodge', 3], ['ko', 15]]; const who = (list ?? 'an,quyen,lang,huan,dat').split(',');
const CW = 50, H = 62, C = 2; const rows = Math.ceil(shots.length / C), W = CW * who.length * C; const b = bitmap(W, H * rows * 2);
['#151b3a', '#f3ead7'].forEach((bg, bi) => { for (let y = 0; y < H * rows; y++) for (let x = 0; x < W; x++) put(b, x, y + bi * H * rows, hexRgb(bg));
  shots.forEach(([s, i], si) => who.forEach((w, wi) => { const rig = J(`assets/gfx/rigs/actor/${w}.rig.json`); const a = rig.anims[s]; const f = rigFrame(rig, s, tickOfFrame(a, Math.min(i, Math.ceil(a.ticks / a.step) - 1)), pal);
    const o = bitmap(f.w, f.h); outline(o, f, hexRgb(pal.ink)); blit(o, f); const [ax, ay] = a.anchor ?? rig.anchor;
    if (sil === 'sil') for (let q = 0; q < o.data.length; q += 4) if (o.data[q + 3]) o.data.set(hexRgb(bi ? '#151b3a' : '#f3ead7'), q);
    blit(b, o, (si % C) * CW * who.length + wi * CW + 22 - ax, bi * H * rows + Math.floor(si / C) * H + H - 6 - ay); })); });
writeFileSync(out, encodePng(Number(k) > 1 ? enlarge(b, Number(k)) : b));
