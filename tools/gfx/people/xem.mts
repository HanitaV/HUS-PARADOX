// @ts-nocheck: công cụ xem hình của lô người, chạy bằng tsx, không thuộc game
/**
 * Ghép nhiều khóa lên một tờ, có viền mực như trong game, trên nền tối và nền giấy.
 *   npx tsx tools/gfx/people/xem.mts <ra.png> <phóng> <rộng ô> <cao ô> <số cột> [--sil] [--one] khóa[@khung] ...
 */
import { writeFileSync } from 'node:fs';
import { bitmap, blit, hexRgb, outline, put } from '../../../src/gfx/raster';
import { entriesOf, isRig, rigFrame, tickOfFrame } from '../../../src/gfx/rig';
import { encodePng } from '../png';
import { enlarge } from '../export-png';
import { readPalette, ROOT, scanArt } from '../scan';

const [out, k, cw, ch, cols, ...rest] = process.argv.slice(2);
const pal = readPalette(ROOT), art = scanArt(ROOT, pal).art.filter((a) => a.art);
const sil = rest.includes('--sil'), one = rest.includes('--one');
const keys = rest.filter((r) => !r.startsWith('--'));
const [W, H, C] = [+cw, +ch, +cols], rows = Math.ceil(keys.length / C);
const grounds = one ? ['#151b3a'] : ['#151b3a', '#f3ead7'];
const page = bitmap(W * C, H * rows * grounds.length);
grounds.forEach((g, gi) => {
  for (let y = 0; y < H * rows; y++) for (let x = 0; x < W * C; x++) put(page, x, y + gi * H * rows, hexRgb(sil ? '#8a8a8a' : g));
  keys.forEach((ref, i) => {
    const [key, f = '0'] = ref.split('@'), a = art.find((v) => key.startsWith(`${v.key}/`));
    if (!a) { console.warn(`thiếu ${key}`); return; }
    const state = key.slice(a.key.length + 1), an = a.art.anims[state];
    if (!an) { console.warn(`thiếu ${key}`); return; }
    const e = entriesOf(a.art)[key], b = rigFrame(a.art, state, tickOfFrame(an, +f), pal);
    const big = bitmap(b.w + 2, b.h + 2); blit(big, b, 1, 1);
    if (!a.art.outline) outline(big, { ...big, data: big.data.slice() }, hexRgb(pal.ink));
    if (sil) for (let p = 0; p < big.data.length; p += 4) if (big.data[p + 3]) big.data.set([12, 12, 16], p);
    blit(page, big, (i % C) * W + Math.floor(W / 2) - e.anchor[0] - 1, gi * H * rows + (Math.floor(i / C) + 1) * H - 5 - e.anchor[1] - 1);
  });
});
writeFileSync(out, encodePng(enlarge(page, +k)));
console.log(out, page.w * +k, page.h * +k);
