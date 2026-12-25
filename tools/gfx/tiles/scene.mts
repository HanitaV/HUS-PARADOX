// @ts-nocheck: công cụ xem của đợt vẽ gạch và nền, chạy bằng tsx, không thuộc game
/**
 * Dựng một phòng mẫu 480×270 cho từng theme bằng đúng hàm xếp gạch của game: ba lớp nền, sàn, bục, hai nền mỏng, An và một địch.
 *   npx tsx tools/gfx/tiles/scene.mts <theme,...|all> [--cam 0] [--scale 3] [--gray] [--bare] [--before <thư mục shapes cũ>] [--out <thư mục>] [--name canh_{t}_3x] [--with scenery/a@120,prop/b@300]
 * --before: xếp bản cũ bên trái, bản mới bên phải; palette.json đặt cạnh thư mục cũ thì bản cũ tô bằng bảng màu đó; --gray: thêm ô xám của bản mới.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { bitmap, blit, hexRgb, outline, put } from '../../../src/gfx/raster';
import { isRig, keysOf, rigFrame, shapeFrame } from '../../../src/gfx/rig';
import { ninePieces, threePieces, variantAt } from '../../../src/gfx/tiles';
import { encodePng } from '../png';
import { enlarge } from '../export-png';
export const ROOT = resolve(import.meta.dirname, '../../..');
const pal = () => JSON.parse(readFileSync(join(ROOT, 'content/art/palette.json'), 'utf8'));
export const THEMES = ['archive', 't1', 'hamic', 'cache', 'signal', 'class1993', 'print1995', 'farewell1995', 'gt', 'ds', 'xs', 't5'];
const read = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);
const frameOfKey = (key, p, dir) => {
  const s = read(join(dir, `${key}.shape.json`)); if (s) return { b: shapeFrame(s, 0, p), a: s.anchor ?? [0, 0] };
  const parts = key.split('/');
  for (let n = parts.length; n > 1; n--) { const r = read(join(ROOT, 'assets/gfx/rigs', `${parts.slice(0, n).join('/')}.rig.json`)); if (r && isRig(r)) { const st = parts.slice(n).join('/') || (r.anims.idle ? 'idle' : 'base'); return r.anims[st] ? { b: rigFrame(r, st, 0, p), a: r.anims[st].anchor ?? r.anchor } : null; } }
  return null;
};
const cut = (src, p) => { const o = bitmap(p.sw, p.sh); for (let y = 0; y < p.sh; y++) for (let x = 0; x < p.sw; x++) { const i = ((p.sy + y) * src.w + p.sx + x) * 4; if (src.data[i + 3]) put(o, x, y, [src.data[i], src.data[i + 1], src.data[i + 2]]); } return o; };
export function scene(theme, { dir = join(ROOT, 'assets/gfx/shapes'), cam = 0, bare = false, extra = [], colors = null } = {}) {
  const now = pal(); const p = colors ?? now; const W = 480, H = 270; const out = bitmap(W, H);
  for (const l of ['far', 'mid', 'near']) { const s = read(join(dir, `bg/${theme}/${l}.shape.json`)); if (!s) continue; const b = shapeFrame(s, 0, p); const off = Math.round((cam * (s.parallax ?? 0.4)) % 480); blit(out, b, -off, 0); if (off) blit(out, b, 480 - off, 0); }
  const solids = [{ x: 0, y: 236, w: 1440, h: 34 }, { x: 0, y: 0, w: 1440, h: 4 }, { x: 392, y: 206, w: 48, h: 30 }, { x: 0, y: 0, w: 8, h: 98 }];
  const plats = [{ x: 36, y: 184, w: 80 }, { x: 300, y: 164, w: 76 }];
  if (!bare) {
    const room = { w: 1440, h: 270 };
    const t = read(join(dir, `tile/${theme}/solid.shape.json`));
    const bake = (s) => Array.from({ length: 1 + (s.variants?.length ?? 0) }, (_, i) => shapeFrame(s, i, p)); const w = (s) => [s.baseWeight ?? 4, ...(s.variants ?? []).map((v) => v.weight)];
    const tb = bake(t);
    for (const r of solids) for (const q of ninePieces(r, solids, 16, room)) blit(out, cut(tb[variantAt((r.x + q.gx) >> 4, (r.y + q.gy) >> 4, tb.length, w(t))], q), r.x + q.dx - cam, r.y + q.dy);
    const f = read(join(dir, `tile/${theme}/platform.shape.json`)); const fb = bake(f);
    for (const r of plats) for (const q of threePieces(r.w, 16, 12)) blit(out, cut(fb[variantAt((r.x + q.gx) >> 4, r.y >> 4, fb.length, w(f))], q), r.x + q.dx - cam, r.y);
  }
  const stand = (key, x, y, ink = true) => { const f = frameOfKey(key, key.startsWith('scenery') ? p : now, dir); if (!f) return; if (ink) { const o = bitmap(f.b.w + 2, f.b.h + 2); const m = bitmap(o.w, o.h); blit(m, f.b, 1, 1); outline(o, m, hexRgb(p.ink)); blit(o, m); blit(out, o, x - f.a[0] - 1, y - f.a[1] - 1); } else blit(out, f.b, x - f.a[0], y - f.a[1]); };
  for (const [k, x, y] of extra) stand(k, x, y ?? 236, !k.startsWith('scenery'));
  stand('actor/an/idle', 232, 236); stand('enemy/enemy.ban_nhap/idle', 284, 236); stand('enemy/enemy.vi_phan/idle', 340, 164);
  return out;
}
export const beside = (list, gap = 4) => { const o = bitmap(list.reduce((n, b) => n + b.w + gap, -gap), Math.max(...list.map((b) => b.h))); for (let i = 3; i < o.data.length; i += 4) o.data[i] = 255; let x = 0; for (const b of list) { blit(o, b, x, 0); x += b.w + gap; } return o; };
export const gray = (b) => { const o = bitmap(b.w, b.h); for (let i = 0; i < b.data.length; i += 4) { const v = 0.299 * b.data[i] + 0.587 * b.data[i + 1] + 0.114 * b.data[i + 2]; o.data.set([v, v, v, b.data[i + 3]], i); } return o; };
if (process.argv[1]?.endsWith('scene.mts')) {
  const a = process.argv.slice(2); const opt = (n, d) => { const i = a.indexOf(`--${n}`); return i < 0 ? d : a[i + 1]; };
  const list = !a[0] || a[0] === 'all' ? THEMES : a[0].split(',');
  const out = resolve(opt('out', join(ROOT, 'node_modules/.gfx-export'))); mkdirSync(out, { recursive: true });
  const extra = (opt('with', '') || '').split(',').filter(Boolean).map((s) => { const [k, x, y] = s.split('@'); return [k, Number(x), y ? Number(y) : undefined]; });
  for (const t of list) {
    const o = { cam: Number(opt('cam', 0)), bare: a.includes('--bare'), extra };
    let b = scene(t, o); const now = b; if (opt('before')) b = beside([scene(t, { ...o, dir: resolve(opt('before')), colors: read(resolve(opt('before'), '../palette.json')) }), b]); if (a.includes('--gray')) b = beside([b, gray(now)]);
    writeFileSync(join(out, `${opt('name', 'canh_{t}').replace('{t}', t)}.png`), encodePng(enlarge(b, Number(opt('scale', 3)))));
  }
}
