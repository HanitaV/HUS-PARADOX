// @ts-nocheck: script sinh hình, chạy bằng tsx, không thuộc game
/**
 * npm run gfx:gen -- icons  →  assets/gfx/shapes/icon/{face,map}.*.shape.json
 * Mặt: cắt đầu và vai từ chính rig đấu sĩ (khung 0 của idle), nên đổi rig thì chạy lại là mặt đổi theo. Bản đồ: bảy dấu 9×9, khác nhau bằng dáng.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { opaque } from '../../src/gfx/raster';
import { rigFrame, solve, frameOf } from '../../src/gfx/rig';
import { readPalette, ROOT } from './scan';

const OUT = join(process.env.GFX_OUT ?? ROOT, 'assets/gfx');
const pal = readPalette(ROOT);
const hex = (r, g, b) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

/** Lưới màu → rect, hàng trước rồi nối dọc. */
function rects(grid, w, h) {
  const left = new Map(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (grid[y * w + x]) left.set(y * w + x, grid[y * w + x]);
  const out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = left.get(y * w + x); if (!c) continue;
    let n = 1; while (x + n < w && left.get(y * w + x + n) === c) n++;
    let m = 1; while (y + m < h && Array.from({ length: n }, (_, i) => left.get((y + m) * w + x + i)).every((v) => v === c)) m++;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) left.delete((y + j) * w + x + i);
    out.push([c, x, y, n, m]);
  }
  return out;
}
function save(key, note, size, anchor, list, palette) {
  const names = new Map(); const id = (c) => { if (!names.has(c)) names.set(c, palette ? c : `m${names.size}`); return names.get(c); };
  const shapes = list.map(([c, x, y, w, h]) => ({ t: 'rect', c: id(c), x, y, w, h }));
  const head = { v: 1, key, note, render: 'strip', size, anchor, palette: Object.fromEntries([...names].map(([c, n]) => [n, palette ? palette[c] : c])) };
  const file = join(OUT, 'shapes', `${key}.shape.json`); mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `{\n${Object.entries(head).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')},\n  "shapes": [\n${shapes.map((s) => '    ' + JSON.stringify(s)).join(',\n')}\n  ]\n}\n`);
}

// ───── MẶT: [dx, dy] chỉnh khung cho người có tóc, mũ hay đồ lệch hẳn một bên
const FACES = { an: [0, 0], quang: [0, 0], linh: [0, 4], son: [0, 0], minh: [0, 0], vy: [0, 9], duong: [0, 0], lam: [0, 0], phong: [1, 0], dat: [0, 0], quyen: [0, 0], lang: [0, 0], huan: [0, 0] };
const N = 24, MAX = 16;
for (const [id, [dx, dy]] of Object.entries(FACES)) {
  const rig = JSON.parse(readFileSync([OUT, join(ROOT, 'assets/gfx')].map((d) => join(d, `rigs/actor/${id}.rig.json`)).find(existsSync), 'utf8'));
  // Ô của Phong nằm trên vai: cắt 24×24 chỉ còn một góc cam, trông như cái mũ.
  if (id === 'phong') for (const p of rig.parts) if (/^um/.test(p.id)) p.shapes = [];
  const b = rigFrame(rig, 'idle', 0, pal); const { anchor } = frameOf(rig, rig.anims.idle);
  const bone = solve(rig, rig.anims.idle, 0).find((v) => /^(head|dau)$/.test(v.id)); if (!bone) throw new Error(`${id}: không thấy bộ phận đầu: ${rig.parts.map((p) => p.id)}`);
  const cx = Math.round(bone.mat[4]) + dx;
  let top = 0; scan: for (; top < b.h; top++) for (let x = cx - 5; x <= cx + 5; x++) if (opaque(b, x, top)) break scan;
  const [x0, y0] = [cx - N / 2, top - 2 + dy];
  const at = (x, y) => { const [i, j] = [x + x0, y + y0]; return i >= 0 && j >= 0 && i < b.w && j < b.h && opaque(b, i, j) ? hex(...b.data.subarray((j * b.w + i) * 4, (j * b.w + i) * 4 + 3)) : null; };
  const grid = Array.from({ length: N * N }, (_, i) => at(i % N, Math.floor(i / N)));
  const ink = pal.ink.toLowerCase();
  const line = grid.map((c, i) => { const [x, y] = [i % N, Math.floor(i / N)]; return c ?? ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => at(x + p, y + q)) ? ink : null); });
  // Gộp màu hiếm vào màu gần nhất cho đủ 16 màu.
  for (;;) {
    const n = new Map(); for (const c of line) if (c) n.set(c, (n.get(c) ?? 0) + 1);
    if (n.size <= MAX) break;
    const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); let best = null;
    for (const [a, na] of n) for (const [z, nz] of n) { if (a === z || na > nz) continue; const [p, q] = [rgb(a), rgb(z)]; const d = Math.hypot(...p.map((v, i) => v - q[i])) ** 2 * na; if (!best || d < best.d) best = { d, a, z }; }
    for (let i = 0; i < line.length; i++) if (line[i] === best.a) line[i] = best.z;
  }
  save(`icon/face.${id}`, `Đầu và vai của ${id}, cắt từ rigs/actor/${id}.rig.json bằng tools/gfx/icons.mts.`, [N, N], [12, 12], rects(line, N, N));
}

// ───── BẢN ĐỒ: k viền mực, chữ khác = màu
const MAP = { k: 'ink', w: 'sig.objective', y: 'c.scene.t5_light:0', g: 'sig.safe', b: 'c.scene.paper:2', r: 'c.kien:2', s: 'c.scene.metal:0' };
const map = (id, note, rows) => { if (rows.length !== 9 || rows.some((r) => r.length !== 9)) throw new Error(`icon/map.${id}: phải 9×9`); save(`icon/map.${id}`, note, [9, 9], [4, 4], rects(rows.join('').split('').map((c) => (c === '.' ? null : c)), 9, 9), MAP); };
map('entry', 'Chỗ vào: mũi tên đi xuống qua một khe mở.', ['.kkkkkkk.', '.kwkkkwk.', '.kwkgkwk.', '.kwkgkwk.', 'kkkkgkkkk', 'kgggggggk', '.kkgggkk.', '...kgk...', '....k....']);
map('path', 'Lối đi: một chấm nhỏ.', ['.........', '.........', '...kkk...', '..kwwwk..', '..kwwwk..', '..kwwwk..', '...kkk...', '.........', '.........']);
map('landmark', 'Mốc: lá cờ trên cột.', ['.kkk.....', '.kwkkkkk.', '.kwyyyyyk', '.kwyyyyk.', '.kwyyyyyk', '.kwkkkkk.', '.kwk.....', 'kkwkk....', 'kwwwk....']);
map('secret', 'Bí mật: con mắt khép hờ sau khe.', ['....k....', '...kbk...', '..kbbbk..', '.kbbkbbk.', 'kbbkwkbbk', '.kbbkbbk.', '..kbbbk..', '...kbk...', '....k....']);
map('shop', 'Quầy: mái che sọc, mặt quầy.', ['kkkkkkkkk', 'krwrwrwrk', 'krwrwrwrk', '.kkkkkkk.', '.kk...kk.', '.kk...kk.', 'kkkkkkkkk', 'kyyyyyyyk', 'kkkkkkkkk']);
map('shortcut', 'Đường tắt: bậc thang gấp khúc.', ['.....kkkk', '.....kssk', '...kkkssk', '...kssskk', '.kkksskk.', '.kssskk..', 'kksskk...', 'ksskk....', 'kkkk.....']);
map('exit', 'Lối ra: khung cửa có mũi tên chỉ ra ngoài.', ['kkkkkk...', 'kwwwwk...', 'kwkkkkkk.', 'kwkggkggk', 'kwkgggggk', 'kwkggkggk', 'kwkkkkkk.', 'kwwwwk...', 'kkkkkk...']);
