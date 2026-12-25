/**
 * npm run gfx:sample → sáu PNG mẫu kỹ thuật trong assets/gfx/_sample, chỉ để thử đường ống (?gfx=sample).
 * Hình khối thô có ý: KHÔNG phải mỹ thuật của game.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { GFX_ROOT, SAMPLE_DIR } from '../../src/gfx/manifest';
import { bitmap, blit, hexRgb, IDENTITY, paint, type Bitmap, type Prim } from '../../src/gfx/raster';
import { readInventory } from './inventory';
import { encodePng } from './png';
import { ROOT } from './scan';

const rect = (c: string, x: number, y: number, w: number, h: number): Prim => ({ t: 'rect', c, x, y, w, h });
const items = new Map(readInventory().items.map((i) => [i.key, i]));
function make(key: string, frames: number, draw: (i: number, w: number, h: number) => Prim[]): void {
  const it = items.get(key);
  if (!it) throw new Error(`${key} is not in the inventory`);
  const out: Bitmap = bitmap(it.w * frames, it.h);
  for (let i = 0; i < frames; i++) {
    const one = bitmap(it.w, it.h);
    paint(one, draw(i, it.w, it.h), IDENTITY, hexRgb);
    blit(out, one, i * it.w, 0);
  }
  const file = join(ROOT, GFX_ROOT, SAMPLE_DIR, `${key}.png`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, encodePng(out));
  console.log(`${file}  ${out.w}x${out.h}`);
}
const RED = '#d8392b'; const PAPER = '#efe6d0'; const INK = '#11131c'; const WOOD = '#8a6d4c';
/** Hình nộm: hộp thân, đầu, mũi chỉ hướng nhìn, hai chân. */
const dummy = (w: number, h: number, bob: number, l: number, r: number): Prim[] => {
  const x = w / 2;
  return [rect(INK, x - 5 + l, h - 9, 4, 9), rect(INK, x + 1 + r, h - 9, 4, 9), rect(RED, x - 7, h - 20 + bob, 14, 12), rect(PAPER, x - 6, h - 31 + bob, 12, 11), rect(PAPER, x + 6, h - 26 + bob, 2, 2), rect(INK, x + 3, h - 27 + bob, 1, 3)];
};
make('actor/an/idle', 2, (i, w, h) => dummy(w, h, i, 0, 0));
make('actor/an/run', 4, (i, w, h) => dummy(w, h, i % 2, [4, 0, -4, 0][i] as number, [-4, 0, 4, 0][i] as number));
make('tile/archive/solid', 2, (i) => [rect('#352a24', 0, 0, 48, 48), rect('#5b4a3c', 0, 0, 1, 48), rect('#5b4a3c', 47, 0, 1, 48), rect('#211d1c', 0, 46, 48, 2), rect(WOOD, 0, 0, 48, 3), ...(i ? [{ t: 'repeat', nx: 3, ny: 3, dx: 16, dy: 16, shapes: [rect('#40352e', 6, 7, 4, 3)] } as Prim] : [])]);
make('signal/sig.strike', 1, () => [{ t: 'ellipse', c: INK, x: 8.5, y: 8.5, rx: 7.5, ry: 7.5 }, rect('#ffe08a', 7, 3, 3, 7), rect('#ffe08a', 7, 12, 3, 2)]);
make('prop/prop.a.to_goc', 1, (_i, w, h) => [rect('#857a5c', w / 2 - 9, h - 25, 18, 25), rect('#d8cba6', w / 2 - 8, h - 24, 16, 23), rect(INK, w / 2 - 5, h - 19, 10, 1), rect(INK, w / 2 - 5, h - 15, 7, 1)]);
make('icon/interact.look', 1, () => [{ t: 'ellipse', c: PAPER, x: 10.5, y: 10.5, rx: 8, ry: 5, line: 1 }, { t: 'ellipse', c: PAPER, x: 10.5, y: 10.5, rx: 2, ry: 2 }]);
