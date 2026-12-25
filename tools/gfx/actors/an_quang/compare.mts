// @ts-nocheck: script xem hình, chạy bằng tsx, không thuộc game
// npx tsx tools/gfx/actors/an_quang/compare.mts <ra.png> <phóng> [design|states] [rig khác.json]
//   design: bản đã duyệt (chạy đúng mã của spikes/an_design/index.html) bên trái, rig bên phải, hai nền
//   states: mỗi state vài khung, hai nền
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bitmap, blit, hexRgb, outline, put } from '../../../../src/gfx/raster';
import { rigFrame, tickOfFrame } from '../../../../src/gfx/rig';
import { encodePng } from '../../png';
import { enlarge } from '../../export-png';
const ROOT = resolve(import.meta.dirname, '../../../..'); const J = (p) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const [out, k = '4', mode = 'design', file = 'assets/gfx/rigs/actor/an.rig.json'] = process.argv.slice(2);
const pal = J('content/art/palette.json'); const rig = J(file);
const html = readFileSync(`${ROOT}/spikes/an_design/index.html`, 'utf8');
const cut = (a, b) => html.slice(html.indexOf(a), html.indexOf(b));
/** Canvas giả đủ cho drawAn. */
const ctx = (w, h) => { const b = bitmap(w, h); return { b, fillStyle: '#000000', fillRect(x, y, ww, hh) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) put(b, x + i, y + j, hexRgb(this.fillStyle)); },
  clearRect(x, y, ww, hh) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (i >= 0 && j >= 0 && i < w && j < h) b.data.set([0, 0, 0, 0], (j * w + i) * 4); }, getImageData: () => ({ data: b.data }), putImageData() {} }; };
const g = ctx(64, 56);
const design = new Function('document', `${cut('const C = {', 'const tint')}\n${cut('const q = (t, n)', '/** Vẽ một ô')}\nreturn (pose, t, rim) => { RIM = rim; drawAn({ idle, run, attack, dash }[pose](t)); };`)({ createElement: () => ({ getContext: () => g }) });
const ofDesign = (pose, t, rim) => { design(pose, t, rim); const c = bitmap(64, 56); c.data.set(g.b.data); return { b: c, ax: 30, ay: 53 }; };
const ofRig = (s, i) => { const a = rig.anims[s]; const f = rigFrame(rig, s, tickOfFrame(a, Math.min(i, Math.ceil(a.ticks / a.step) - 1)), pal); const o = bitmap(f.w, f.h); outline(o, f, hexRgb(pal.ink)); blit(o, f); const [ax, ay] = a.anchor ?? rig.anchor; return { b: o, ax, ay }; };
const cells = mode === 'design'
  ? [[['idle', 0], ['idle', 0]], [['run', 4], ['run', 2]], [['run', 12], ['run', 6]], [['attack', 9], ['attack.startup', 2]], [['attack', 13], ['attack.active', 2]], [['dash', 6], ['dodge', 3]]].map(([d, r]) => [(rim) => ofDesign(d[0], d[1], rim), () => ofRig(...r)])
  : ['idle', 'run', 'jump', 'fall', 'guard', 'blockstun', 'guardbreak', 'hitstun', 'ko', 'dodge', ...['attack', 'attack2', 'attack3', 'air', 'small', 'counter', 'skill1', 'skill2', 'recall', 'ultimate', 'assist', 'tool', 'flask'].flatMap((m) => ['.startup', '.active', '.recovery'].map((p) => m + p))].map((s) => { const n = Math.ceil(rig.anims[s].ticks / rig.anims[s].step); return [...new Set([0, Math.floor(n / 3), Math.floor((2 * n) / 3), n - 1])].map((i) => () => ofRig(s, i)); });
const flat = cells.flat(); const CW = mode === 'design' ? 72 : 76, CH = mode === 'design' ? 58 : 56, per = mode === 'design' ? 4 : 12;
const pages = mode === 'design' ? ['#151b3a', '#f3ead7'] : ['#151b3a']; const rows = Math.ceil(flat.length / per); const W = CW * per, H = CH * rows; const b = bitmap(W * (mode === 'design' ? 2 : 1), H);
pages.forEach((bg, bi) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(b, x + bi * W, y, hexRgb(bg));
  flat.forEach((fn, i) => { const f = fn(bi === 0); blit(b, f.b, bi * W + (i % per) * CW + 32 - f.ax, Math.floor(i / per) * CH + CH - 6 - f.ay); }); });
writeFileSync(out, encodePng(Number(k) > 1 ? enlarge(b, Number(k)) : b)); console.log(out, b.w * k, b.h * k);
