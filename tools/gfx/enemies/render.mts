// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
import { resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { bitmap, blit, hexRgb, outline, put, type Bitmap } from '../../../src/gfx/raster';
import { rigFrame, tickOfFrame, type RigFile } from '../../../src/gfx/rig';
import { encodePng } from '../png';
import { enlarge } from '../export-png';
const ROOT = resolve(import.meta.dirname, '../../..');
const pal = JSON.parse(readFileSync(`${ROOT}/content/art/palette.json`, 'utf8'));
const load = (k: string): RigFile => JSON.parse(readFileSync(`${ROOT}/assets/gfx/rigs/${k}.rig.json`, 'utf8'));
const OUT = `${ROOT}/node_modules/.gfx-export/`; mkdirSync(OUT, { recursive: true });
const fill = (b: Bitmap, c: string, x0 = 0, y0 = 0, w = b.w, h = b.h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) put(b, x, y, hexRgb(c)); };
const gray = (b: Bitmap) => { for (let i = 0; i < b.data.length; i += 4) { const v = 0.299 * b.data[i]! + 0.587 * b.data[i + 1]! + 0.114 * b.data[i + 2]!; b.data[i] = b.data[i + 1] = b.data[i + 2] = v; } return b; };
const black = (b: Bitmap) => { for (let i = 0; i < b.data.length; i += 4) if (b.data[i + 3]) { b.data[i] = 17; b.data[i + 1] = 19; b.data[i + 2] = 28; } return b; };
const inked = (b: Bitmap) => { const o = bitmap(b.w, b.h); outline(o, b, hexRgb(pal.ink)); blit(o, b); return o; };
const [mode, arg, sc] = process.argv.slice(2);
if (mode === 'sig') {
  const ids = ['strike', 'unblockable', 'parryable', 'zone', 'certain', 'probable', 'safe', 'objective'];
  const rows: [string, (b: Bitmap) => Bitmap, number][] = [['#211d1c', (b) => b, 0], ['#211d1c', (b) => b, 18], ['#f3ead7', (b) => b, 0], ['#6b6b6b', gray, 0], ['#6b6b6b', gray, 18], ['#f3ead7', black, 0]];
  const b = bitmap(8 * 21 + 4, rows.length * 21 + 4);
  rows.forEach(([bg, f, t], j) => { fill(b, bg, 0, j * 21, b.w, 21 + 4); ids.forEach((id, i) => blit(b, f(rigFrame(load(`signal/sig.${id}`), 'base', t, pal)), 4 + i * 21, 3 + j * 21)); });
  writeFileSync(OUT + 'sig.png', encodePng(enlarge(b, 6)));
} else if (mode === 'sheet') {
  const rig = load(`enemy/${arg}`); const k = Number(sc ?? 3);
  const [w, h] = rig.size;
  const list = Object.entries(rig.anims).map(([s, a]) => { const n = Math.ceil(a.ticks / (a.step ?? 4)); const pick = 6; const idx = n <= pick ? Array.from({ length: n }, (_, i) => i) : Array.from({ length: pick }, (_, i) => Math.round((i * (n - 1)) / (pick - 1))); return { s, a, idx }; });
  const cols = 6; const b = bitmap(cols * (w + 1), list.length * (h + 1)); fill(b, '#2e2a35');
  list.forEach(({ s, a, idx }, j) => idx.forEach((f, i) => {
    const x = i * (w + 1), y = j * (h + 1);
    fill(b, '#4a5060', x, y + rig.anchor[1], w, 1);
    const box = ({ 'enemy.ban_nhap/attack': [0, 2, 36, 26], 'enemy.vi_phan/attack': [-10, -2, 20, 20], 'enemy.hang_phu/attack': [-10, 2, 24, 26], 'enemy.hang_phu/column': [-13, -4, 26, 32], 'enemy.mau_lap/attack': [0, 0, 40, 26] } as Record<string, number[]>)[`${arg!.replace('.small', '')}/${s.replace('.active', '')}`];
    if (box && s.endsWith('.active')) fill(b, '#5a3340', x + rig.anchor[0] + box[0]!, y + rig.anchor[1] - box[1]! - box[3]!, box[2]!, box[3]!);
    blit(b, inked(rigFrame(rig, s, tickOfFrame(a, f), pal)), x, y);
    const [hw, hh] = rig.hitbox!; for (const [cx, cy] of [[-hw / 2, -hh], [hw / 2 - 1, -hh], [-hw / 2, -1], [hw / 2 - 1, -1]]) put(b, x + rig.anchor[0] + cx!, y + rig.anchor[1] + cy!, [255, 238, 0]);
  }));
  console.log(list.map((l) => l.s).join(' | '));
  writeFileSync(OUT + `sheet_${arg}.png`, encodePng(enlarge(b, k)));
} else if (mode === 'line') { // cả bầy: idle, lấy đà, đòn; màu, bóng đen, xám
  const ids = ['actor/an', 'enemy/enemy.ban_nhap', 'enemy/enemy.vi_phan', 'enemy/enemy.vi_phan.small', 'enemy/enemy.tia_quet', 'enemy/enemy.hang_phu', 'enemy/enemy.mau_lap', 'enemy/enemy.mau_lap.small'];
  const CW = 78, H = 72; const rows: [string, (b: Bitmap) => Bitmap, string, number][] = [['#211d1c', inked, 'idle', 0], ['#f3ead7', inked, 'idle', 0], ['#1b2326', inked, 'attack.startup', 1], ['#211d1c', inked, 'attack.active', 0.6], ['#f3ead7', black, 'idle', 0], ['#f3ead7', black, 'attack.startup', 1], ['#6b6b6b', (b) => gray(inked(b)), 'idle', 0]];
  const b = bitmap(CW * ids.length, H * rows.length);
  rows.forEach(([bg, f, s, at], j) => { fill(b, bg, 0, j * H, b.w, H); ids.forEach((id, i) => { const r = load(id); const a = r.anims[s]!; blit(b, f(rigFrame(r, s, Math.floor(a.ticks * at), pal)), i * CW + 36 - r.anchor[0], j * H + 66 - r.anchor[1]); }); });
  writeFileSync(OUT + 'line.png', encodePng(enlarge(b, Number(sc ?? 2))));
}
