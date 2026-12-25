// @ts-nocheck: công cụ xem, chạy bằng tsx, không thuộc game
/**
 * Tờ ghép ngày / đêm của các theme có nền `far_<trạng thái>`, dựng bằng scene.mts (đúng hàm xếp gạch của game) mà không cần bật trạng thái ấy trong game.
 *   npx tsx tools/gfx/night.mts [theme,...] [--mood night] [--scale 2] [--cam 0] [--out docs/art/maps/bg_night.png]
 * Mỗi hàng một theme: trái là bản thường, phải là bản của trạng thái. In kèm trung vị L* của dải sau người (y 140–236).
 */
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { bitmap, blit } from '../../src/gfx/raster';
import { enlarge } from './export-png';
import { encodePng } from './png';
import { beside, ROOT, scene, THEMES } from './tiles/scene.mts';

const a = process.argv.slice(2);
const opt = (n, d) => { const i = a.indexOf(`--${n}`); return i < 0 ? d : a[i + 1]; };
const shapes = join(ROOT, 'assets/gfx/shapes');
const mood = opt('mood', 'night');
const cam = Number(opt('cam', 0));
const has = (t) => existsSync(join(shapes, `bg/${t}/far_${mood}.shape.json`));
const list = (a[0] && !a[0].startsWith('--') ? a[0].split(',') : THEMES).filter(has);
if (!list.length) { console.error(`no theme has far_${mood}`); process.exit(1); }

/** Bản sao tạm của bg và tile một theme, trong đó lớp của trạng thái thế chỗ lớp thường. */
function withMood(t) {
  const dir = mkdtempSync(join(tmpdir(), 'gfx-mood-'));
  const put = (from, to) => { if (!existsSync(join(shapes, from))) return; mkdirSync(dirname(join(dir, to)), { recursive: true }); copyFileSync(join(shapes, from), join(dir, to)); };
  for (const l of ['far', 'mid', 'near']) { const own = `bg/${t}/${l}_${mood}.shape.json`; put(existsSync(join(shapes, own)) ? own : `bg/${t}/${l}.shape.json`, `bg/${t}/${l}.shape.json`); }
  for (const k of ['solid', 'platform']) put(`tile/${t}/${k}.shape.json`, `tile/${t}/${k}.shape.json`);
  return dir;
}
const lin = (v) => { const u = v / 255; return u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; };
const Lstar = (r, g, b) => { const y = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; };
function median(b, y0, y1) { const v = []; for (let y = y0; y < y1; y++) for (let x = 0; x < b.w; x++) { const i = (y * b.w + x) * 4; v.push(Lstar(b.data[i], b.data[i + 1], b.data[i + 2])); } return v.sort((p, q) => p - q)[v.length >> 1]; }

const rows = list.map((t) => {
  const dir = withMood(t);
  try {
    const bare = scene(t, { dir, cam, bare: true });
    console.log(`${t}: L* sau người ${median(bare, 140, 236).toFixed(0)}, cả màn ${median(bare, 0, 236).toFixed(0)} (bản thường ${median(scene(t, { cam, bare: true }), 140, 236).toFixed(0)})`);
    return beside([scene(t, { cam }), scene(t, { dir, cam })]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
const sheet = bitmap(rows[0].w, rows.reduce((n, r) => n + r.h + 4, -4));
for (let i = 3; i < sheet.data.length; i += 4) sheet.data[i] = 255;
rows.forEach((r, i) => blit(sheet, r, 0, i * (r.h + 4)));
const out = resolve(ROOT, opt('out', `docs/art/maps/bg_${mood}.png`));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, encodePng(enlarge(sheet, Number(opt('scale', 2)))));
console.log(out);
