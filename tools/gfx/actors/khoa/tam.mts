// @ts-nocheck: đo tầm hình so với hộp đòn, chạy bằng tsx, không thuộc game
// npx tsx tools/gfx/actors/khoa/tam.mts [người,...]   thân = điểm ảnh đặc; +vệt = kể cả hiệu ứng. Đơn vị px, trước = theo hướng nhìn.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { rigFrame, tickOfFrame } from '../../../../src/gfx/rig';
const ROOT = resolve(import.meta.dirname, '../../../..'); const J = (p) => JSON.parse(readFileSync(`${ROOT}/${p}`, 'utf8')); const pal = J('content/art/palette.json');
const moves = Object.assign({}, ...readdirSync(`${ROOT}/content/combat`).map((f) => J(`content/combat/${f}`).moves ?? {}));
for (const w of (process.argv[2] ?? 'minh,vy,duong,lam,phong').split(',')) {
  const rig = J(`assets/gfx/rigs/actor/${w}.rig.json`);
  for (const [s, a] of Object.entries(rig.anims)) {
    if (!s.endsWith('.active')) continue; const boxes = moves[`move.${w}.${s.split('.')[0]}`]?.hits?.map((h) => h.box); if (!boxes?.length) continue;
    const [ax, ay] = a.anchor ?? rig.anchor; const e = [0, 0, 0, 0, 0, 0]; const n = Math.max(1, Math.ceil(a.ticks / a.step));
    for (let i = 0; i < n; i++) { const f = rigFrame(rig, s, tickOfFrame(a, i), pal); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const al = f.data[(y * f.w + x) * 4 + 3]; if (!al) continue; const X = x + 1 - ax, L = ax - x, Y = ay - y; if (al === 255) { e[0] = Math.max(e[0], X); e[1] = Math.max(e[1], L); e[2] = Math.max(e[2], Y); } e[3] = Math.max(e[3], X); e[4] = Math.max(e[4], L); e[5] = Math.max(e[5], Y); } }
    const b = [Math.max(...boxes.map((q) => q[0] + q[2])), Math.max(...boxes.map((q) => -q[0])), Math.max(...boxes.map((q) => q[1] + q[3]))];
    console.log(`${w} ${s.replace('.active', '')}`.padEnd(20), `hộp trước ${b[0]} sau ${b[1]} cao ${b[2]}`.padEnd(34), `thân ${e.slice(0, 3)}`.padEnd(18), `+vệt ${e.slice(3)}`.padEnd(18), `lệch trước ${Math.max(e[0], e[3]) - b[0]}`);
  }
}
