/**
 * Xuất rig/shape ra PNG.
 *   npm run gfx:export -- actor/an                 mọi state của An, mỗi state một dải khung PNG
 *   npm run gfx:export -- actor/an/run             một state
 *   npm run gfx:export -- actor/an --sheet --scale 4   một tờ tổng: mỗi state một hàng, phóng to, có mặt đất và hộp va chạm
 * Mặc định ghi vào node_modules/.gfx-export (không vào repo); đổi bằng --out <thư mục>.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bitmap, blit, hexRgb, put, type Bitmap } from '../../src/gfx/raster';
import { entriesOf, isRig, keysOf, strip, type PaletteJson, type RigFile, type ShapeFile } from '../../src/gfx/rig';
import { encodePng } from './png';
import { readPalette, ROOT, scanArt } from './scan';

export function enlarge(b: Bitmap, k: number): Bitmap {
  const out = bitmap(b.w * k, b.h * k);
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) {
    const i = (Math.floor(y / k) * b.w + Math.floor(x / k)) * 4;
    out.data.set(b.data.subarray(i, i + 4), (y * out.w + x) * 4);
  }
  return out;
}
/** Tờ tổng: mỗi khóa một hàng trên nền tối. */
export function sheet(f: RigFile | ShapeFile, pal: PaletteJson, only?: (key: string) => boolean): Bitmap {
  const entries = Object.entries(entriesOf(f)).filter(([k]) => !only || only(k));
  const w = Math.max(...entries.map(([, e]) => (e.w + 2) * e.frames));
  const h = entries.reduce((n, [, e]) => n + e.h + 2, 0);
  const out = bitmap(w, h);
  for (let i = 0; i < w * h; i++) out.data.set([46, 39, 37, 255], i * 4);
  let y = 0;
  for (const [key, e] of entries) {
    const all = strip(f, key, pal);
    for (let i = 0; i < e.frames; i++) {
      const x = i * (e.w + 2);
      if (isRig(f)) {
        for (let k = 0; k < e.w; k++) put(out, x + k, y + e.anchor[1], hexRgb('#5b4a3c'));
        const [hw, hh] = f.hitbox ?? [0, 0];
        for (const [cx, cy] of [[-hw / 2, -hh], [hw / 2 - 1, -hh]]) put(out, x + e.anchor[0] + (cx as number), y + e.anchor[1] + (cy as number), [255, 238, 0]);
      }
      const one = bitmap(e.w, e.h);
      for (let r = 0; r < e.h; r++) one.data.set(all.data.subarray((r * all.w + i * e.w) * 4, (r * all.w + (i + 1) * e.w) * 4), r * e.w * 4);
      blit(out, one, x, y);
    }
    y += e.h + 2;
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (n: string): string | undefined => { const i = args.indexOf(`--${n}`); return i < 0 ? undefined : args[i + 1]; };
  const want = args.find((a, i) => !a.startsWith('--') && !['--out', '--scale'].includes(args[i - 1] ?? ''));
  const dir = resolve(opt('out') ?? join(ROOT, 'node_modules/.gfx-export'));
  const scale = Math.max(1, Math.floor(Number(opt('scale') ?? 1)));
  const pal = readPalette(ROOT);
  let n = 0;
  for (const a of scanArt(ROOT, pal).art) {
    if (!a.art) { console.warn(`${a.path}: ${a.errors[0]}`); continue; }
    const match = (k: string): boolean => !want || k === want || k.startsWith(`${want}/`);
    const keys = keysOf(a.art).filter(match);
    if (!keys.length) continue;
    const write = (name: string, b: Bitmap): void => { const p = join(dir, name); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, encodePng(scale > 1 ? enlarge(b, scale) : b)); console.log(`${p}  ${b.w * scale}x${b.h * scale}`); n++; };
    if (args.includes('--sheet')) write(`${a.art.key}.sheet.png`, sheet(a.art, pal, match));
    else for (const k of keys) write(`${k}.png`, strip(a.art, k, pal));
  }
  if (!n) { console.error(`no rig or shape matches ${want ?? '(anything)'}`); process.exitCode = 1; }
}
