// npx tsx tools/gfx/enemies/beasts/view.mjs <ra.png> <phóng> <dark|paper|sil|both> <khóa[:state[,state]]>...   → xem khung có viền mực như trong game
import { readFileSync, writeFileSync } from 'node:fs';
import { bitmap, blit, hexRgb, outline, put } from '../../../../src/gfx/raster.ts';
import { rigFrame, tickOfFrame, frameOf } from '../../../../src/gfx/rig.ts';
import { encodePng } from '../../png.ts';
import { enlarge } from '../../export-png.ts';
const ROOT = import.meta.dirname + '/../../../../'; const pal = JSON.parse(readFileSync(`${ROOT}content/art/palette.json`, 'utf8'));
export const load = (k) => JSON.parse(readFileSync(`${ROOT}assets/gfx/rigs/${k}.rig.json`, 'utf8'));
export const inked = (b, sil) => { if (sil) for (let i = 0; i < b.data.length; i += 4) if (b.data[i + 3] === 255) { b.data[i] = 17; b.data[i + 1] = 19; b.data[i + 2] = 28; } const o = bitmap(b.w, b.h); outline(o, b, hexRgb(pal.ink)); blit(o, b); return o; };
export const paintBg = (b, c, x0 = 0, y0 = 0, w = b.w, h = b.h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) put(b, x, y, hexRgb(c)); };
if (process.argv[1]?.replaceAll('\\', '/').endsWith('beasts/view.mjs')) {
  const [out, k, mode, ...what] = process.argv.slice(2); const W = 440; const rows = []; let row = null;
  for (const w of what) { const [id, st] = w.split(':'); const r = load(id.includes('/') ? id : `enemy/${id}`); const names = st ? st.split(',') : Object.keys(r.anims);
    for (const s of names) { const a = r.anims[s]; if (!a) { console.log('no', id, s); continue; } const { size, anchor } = frameOf(r, a); const n = Math.max(1, Math.ceil(a.ticks / a.step)); const pick = st === undefined || st === 'idle' ? Math.min(n, st ? 1 : 12) : n;
      for (let i = 0; i < pick; i++) { const f = pick === n ? i : Math.round((i * (n - 1)) / Math.max(1, pick - 1)); const c = { b: inked(rigFrame(r, s, tickOfFrame(a, f), pal), mode === 'sil'), size, anchor };
        if (!row || row.w + size[0] > W || (i === 0 && !st && row.w > W * 0.6)) rows.push((row = { w: 0, up: 0, dn: 0, c: [] })); c.x = row.w; row.c.push(c); row.w += size[0] - 2; row.up = Math.max(row.up, anchor[1]); row.dn = Math.max(row.dn, size[1] - anchor[1]); } } }
  const H = rows.reduce((n, r) => n + r.up + r.dn, 0); const w = Math.max(...rows.map((r) => r.w)) + 4; const bgs = mode === 'both' ? ['#151b3a', '#f3ead7'] : [mode === 'dark' ? '#151b3a' : '#f3ead7'];
  const b = bitmap(w, H * bgs.length); bgs.forEach((bg, j) => { paintBg(b, bg, 0, j * H, w, H); let y = j * H; for (const r of rows) { for (const c of r.c) { for (let x = 4; x < c.size[0] - 4; x++) put(b, c.x + x, y + r.up, hexRgb(bg === '#151b3a' ? '#2c3560' : '#cdbf9f')); blit(b, c.b, c.x, y + r.up - c.anchor[1]); } y += r.up + r.dn; } });
  writeFileSync(out, encodePng(enlarge(b, Number(k))));
}
