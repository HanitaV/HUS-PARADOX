// @ts-nocheck: script xem hình, chạy bằng tsx, không thuộc game
// npx tsx tools/gfx/actors/dat/compare.mts <ra.png> <phóng>  →  An, Đạt, Quang đứng cùng mặt đất trên nền tối và nền giấy
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bitmap, blit, hexRgb, outline, put } from '../../../../src/gfx/raster';
import { rigFrame, tickOfFrame } from '../../../../src/gfx/rig';
import { encodePng } from '../../png';
import { enlarge } from '../../export-png';
const ROOT = resolve(import.meta.dirname, '../../../..'); const J = (p) => JSON.parse(readFileSync(`${ROOT}/${p}`, 'utf8'));
const pal = J('content/art/palette.json'); const [out, k] = process.argv.slice(2);
const shots = [['idle', 0], ['run', 2], ['attack.startup', 2], ['attack.active', 1], ['guard', 4], ['dodge', 3], ['ko', 15]]; const who = ['an', 'dat', 'quang'];
const CW = 50, W = CW * 3 * 4, H = 62; const rows = Math.ceil(shots.length / 4); const b = bitmap(W, H * rows * 2);
['#151b3a', '#f3ead7'].forEach((bg, bi) => { for (let y = 0; y < H * rows; y++) for (let x = 0; x < W; x++) put(b, x, y + bi * H * rows, hexRgb(bg));
  shots.forEach(([s, i], si) => who.forEach((w, wi) => { const rig = J(`assets/gfx/rigs/actor/${w}.rig.json`); const a = rig.anims[s]; const f = rigFrame(rig, s, tickOfFrame(a, Math.min(i, Math.ceil(a.ticks / a.step) - 1)), pal);
    const o = bitmap(f.w, f.h); outline(o, f, hexRgb(pal.ink)); blit(o, f); const [ax, ay] = a.anchor ?? rig.anchor;
    blit(b, o, (si % 4) * CW * 3 + wi * CW + 24 - ax, bi * H * rows + Math.floor(si / 4) * H + H - 6 - ay); })); });
writeFileSync(out, encodePng(Number(k) > 1 ? enlarge(b, Number(k)) : b));
