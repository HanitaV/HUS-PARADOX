// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
// npx tsx view.mts <rig> <out.png> <scale> <cols> <bg:dark|paper|sil> state[:every] ...
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const ROOT = resolve(import.meta.dirname, '../../..');
const R = '../../../';
const { bitmap, blit, hexRgb, put, outline } = await import(R + 'src/gfx/raster.ts');
const { rigFrame, tickOfFrame, entriesOf, validateArt } = await import(R + 'src/gfx/rig.ts');
const { encodePng } = await import(R + 'tools/gfx/png.ts');
const pal = JSON.parse(readFileSync(`${ROOT}/content/art/palette.json`, 'utf8'));
const [who, out, sc, cols, bg, ...states] = process.argv.slice(2);
const cell: any[] = []; let W = 0, H = 0; const full = process.env.FULL;
for (const w of who.split(',')) {
  const rig = JSON.parse(readFileSync(`${ROOT}/assets/gfx/rigs/actor/${w}.rig.json`, 'utf8'));
  const bad = validateArt(rig, `actor/${w}`, pal); if (bad.length) { console.log(bad.slice(0, 8)); process.exit(1); }
  const crop = process.env.CROP ? process.env.CROP.split(',').map(Number) : null;
  for (const s of states.length ? states : Object.keys(rig.anims)) {
    const [st, ev] = s.split(':'); const a = rig.anims[st]; if (!a) { continue; }
    const n = entriesOf(rig)[`actor/${w}/${st}`].frames;
    const pick = ev?.includes(',') || ev?.startsWith('=') ? ev.replace('=', '').split(',').map(Number) : Array.from({ length: n }, (_, i) => i).filter((i) => i % Number(ev ?? 1) === 0);
    for (const i of pick) {
      const f = rigFrame(rig, st, tickOfFrame(a, i), pal); const b = bitmap(f.w, f.h);
      const c = bg === 'paper' ? '#f3ead7' : bg === 'sil' ? '#f3ead7' : '#151b3a';
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) put(b, x, y, hexRgb(y === rig.anchor[1] ? (bg === 'dark' ? '#3a4686' : '#c9bd9f') : c));
      outline(b, f, hexRgb(pal.ink)); 
      for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const q = (y * f.w + x) * 4; if (f.data[q + 3] > 0) put(b, x, y, bg === 'sil' ? hexRgb(pal.ink) : [f.data[q], f.data[q + 1], f.data[q + 2]]); }
      if (process.env.BOX) { const [hx, hy, hw, hh] = process.env.BOX.split(',').map(Number); for (const [px, py] of [[hx, hy], [hx + hw - 1, hy], [hx, hy + hh - 1], [hx + hw - 1, hy + hh - 1]]) put(b, rig.anchor[0] + px, rig.anchor[1] - 1 - py, [255, 0, 255]); }
      cell.push(b); W = Math.max(W, b.w); H = Math.max(H, b.h);
    }
  }
}
const C = Number(cols), k = Number(sc); const rows = Math.ceil(cell.length / C);
const o = bitmap(C * (W + 1) * k, rows * (H + 1) * k);
for (let i = 0; i < o.data.length; i += 4) o.data.set([90, 90, 110, 255], i);
cell.forEach((b, i) => { const ox = (i % C) * (W + 1) * k, oy = Math.floor(i / C) * (H + 1) * k; for (let y = 0; y < b.h * k; y++) for (let x = 0; x < b.w * k; x++) { const q = (Math.floor(y / k) * b.w + Math.floor(x / k)) * 4; if (b.data[q + 3]) put(o, ox + x, oy + y, [b.data[q], b.data[q + 1], b.data[q + 2]]); } });
writeFileSync(out, encodePng(o)); console.log(cell.length, 'frames', o.w, o.h);
