// node docs/art/gen/check.mjs  → kiểm tệp thật trên đĩa. Thoát mã 1 nếu có lỗi cứng. Số đo in ra để người đọc tự xét.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { resolve, relative } from 'node:path';
import { ROOT, crc32, contrast, gray } from './lib.mjs';
import { P1, P2, P3, ERA, eraPal } from './palette.mjs';

const man = JSON.parse(readFileSync(resolve(ROOT, 'assets/manifest.json'), 'utf8')), errs = [], log = (...a) => console.log(...a);
export function decodePng(file) { // giải mã độc lập với hàm ghi: chữ ký, CRC từng chunk, IHDR, filter 0
  const b = readFileSync(file); if (b.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('sai chữ ký PNG');
  let o = 8, w, h, z = [], end = false; while (o < b.length) { const n = b.readUInt32BE(o), t = b.toString('latin1', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + n); if (crc32(b.subarray(o + 4, o + 8 + n)) !== b.readUInt32BE(o + 8 + n)) throw new Error('CRC ' + t); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[9] !== 6) throw new Error('không phải RGBA8'); } if (t === 'IDAT') z.push(d); if (t === 'IEND') end = true; o += 12 + n; }
  if (!end) throw new Error('thiếu IEND'); const r = inflateSync(Buffer.concat(z)); if (r.length !== (w * 4 + 1) * h) throw new Error('sai độ dài dữ liệu');
  return { w, h, at: (x, y) => { const q = y * (w * 4 + 1) + 1 + x * 4; return r[q + 3] ? '#' + r.toString('hex', q, q + 3).toUpperCase() : null; }, alphas: () => { const s = new Set(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) s.add(r[y * (w * 4 + 1) + 4 + x * 4]); return [...s]; } };
}
function checkXml(s) { // đủ chặt cho tập con mà bộ sinh dùng; render.mjs kiểm lại bằng DOMParser của Chromium
  const st = []; const re = /<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+="[^"<&]*")*)\s*(\/?)>|<\?xml[^>]*\?>|([^<]+)|(<)/g; let m;
  while ((m = re.exec(s))) { if (m[6]) throw new Error('thẻ hỏng tại ' + m.index); if (!m[2]) continue; if (m[1]) { if (st.pop() !== m[2]) throw new Error('đóng sai ' + m[2]); } else if (!m[4]) st.push(m[2]); } if (st.length) throw new Error('chưa đóng ' + st);
}
// 1. Tệp
let nS = 0, nP = 0; const P = {}, ids = new Set();
for (const a of man.assets) {
  if (ids.has(a.id)) errs.push('trùng id ' + a.id); ids.add(a.id); for (const k of ['alpha', 'status', 'license']) if (a[k] == null) errs.push(`${a.id}: thiếu ${k}`);
  if (!a.file) { if (a.status !== 'prompt_pending') errs.push(a.id + ': thiếu tệp'); continue; }
  try {
    const f = resolve(ROOT, a.file);
    if (f.endsWith('.png')) { nP++; const p = (P[a.id] = decodePng(f)); if (p.w !== a.width || p.h !== a.height) throw new Error(`kích thước ${p.w}×${p.h} ≠ manifest`); const al = p.alphas(); if (al.some((v) => v !== 0 && v !== 255)) throw new Error('alpha mờ'); if (a.alpha === 'none' && al.includes(0)) throw new Error('có điểm trong suốt'); if (a.grid && (a.grid.cols * a.grid.frameW !== p.w || a.grid.rows * a.grid.frameH !== p.h)) throw new Error('lưới không khớp'); } else {
      nS++; const s = readFileSync(f, 'utf8'); checkXml(s); if (/<(text|tspan|image|foreignObject|script|style)\b/i.test(s)) throw new Error('thẻ cấm'); if (!s.includes('viewBox="0 0 480 270"') || !s.includes('shape-rendering="crispEdges"')) throw new Error('sai viewBox/crispEdges'); for (const [, d] of s.matchAll(/ d="([^"]*)"/g)) if (!/^(M\d+ \d+h\d+v\d+h-\d+z)+$/.test(d)) throw new Error('path không phải chữ nhật nguyên'); const n = new Set([...s.matchAll(/fill="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1])).size; if (n > 24) throw new Error('quá 24 màu: ' + n); a._n = n; }
  } catch (e) { errs.push(`${a.file}: ${e.message}`); }
}
const walk = (d) => readdirSync(d).flatMap((n) => { const f = resolve(d, n); return statSync(f).isDirectory() ? walk(f) : [f]; });
const known = new Set([...man.assets.map((a) => a.file), 'assets/manifest.json', 'assets/palette_huong_1.json']); for (const f of walk(resolve(ROOT, 'assets'))) { const r = relative(ROOT, f).replaceAll('\\', '/'); if (!known.has(r)) errs.push('ngoài manifest: ' + r); }
log(`## 1. Tệp\nPNG ${nP}, SVG ${nS}, chờ vẽ ${man.assets.filter((a) => !a.file).length}. Số màu: H1 ${Object.keys(P1).length}, H2 ${Object.keys(P2).length}, H3 ${Object.keys(P3).length} (trong tệp mockup: ${[1, 2, 3].map((i) => man.assets.find((a) => a.id === 'mock.huong_' + i)._n).join('/')})`);

// 2. Tương phản
const r2 = (x) => x.toFixed(2); log('\n## 2. Tương phản WCAG (màu với màu)\n| Màu | tường paper2 | chân tường paper3 | sáng paper1 | tường 1993 | tường 1995 |\n|---|---|---|---|---|---|');
for (const k of ['ink', 'an', 'quang', 'linh', 'son', 'red', 'redL', 'cyan', 'amber', 'mist']) log(`| ${k} | ${[P1.paper2, P1.paper3, P1.paper1, ERA[1993].paper2, ERA[1995].paper2].map((b) => r2(contrast(P1[k], b))).join(' | ')} |`);
log('\n| H2: màu / nền board1 | tỉ lệ | H3: màu / giấy stock | tỉ lệ |\n|---|---|---|---|'); [['chalk1', 'black'], ['an', 'blue'], ['quang', 'pink'], ['warn', 'pink2'], ['safe', 'yellow']].forEach(([a, b]) => log(`| ${a} | ${r2(contrast(P2[a], P2.board1))} | ${b} | ${r2(contrast(P3[b], P3.stock))} |`));
log('\nDải người chơi đứng (y 190..223), tỉ lệ điểm nền mà viền ink đạt ≥ 3:1 / ≥ 4,5:1, và thấp nhất:');
for (const id of ['bg.t1_hanh_lang', 'bg.t1_hanh_lang_1995', 'bg.hamic']) { let n = 0, a = 0, b = 0, lo = 99; for (let y = 190; y < 224; y++) for (let x = 0; x < 480; x++) { const c = contrast(P1.ink, P[id].at(x, y)); n++; a += c >= 3; b += c >= 4.5; lo = Math.min(lo, c); } log(`- ${id}: ${(a / n * 100).toFixed(1)}% / ${(b / n * 100).toFixed(1)}%, thấp nhất ${r2(lo)}`); }

// 3. Hình ở thang xám
const frame = (id, an, i = 0) => { const a = man.assets.find((x) => x.id === id), g = a.grid, q = g.animations[an]; return { w: g.frameW, h: g.frameH, at: (x, y) => P[id].at((q.col + i) * g.frameW + x, q.row * g.frameH + y) }; };
const iou = (a, b, t = (c) => !!c) => { let i = 0, u = 0; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const p = t(a.at(x, y)), q = t(b.at(x, y)); i += p && q; u += p || q; } return i / u; };
const G = (c) => (c ? parseInt(gray(c).slice(1, 3), 16) : parseInt(gray(P1.paper2).slice(1, 3), 16));
const gd = (a, b) => { let n = 0; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) n += Math.abs(G(a.at(x, y)) - G(b.at(x, y))) >= 48; return n / (a.w * a.h); };
const pairs = (L) => L.flatMap((a, i) => L.slice(i + 1).map((b) => [a, b])); const sig = man.assets.filter((a) => a.id.startsWith('sig.')).map((a) => a.id);
log('\n## 3. Tín hiệu ở thang xám, trên nền paper2'); const sp = pairs(sig).map(([a, b]) => ({ a, b, iou: iou(P[a], P[b]), d: gd(P[a], P[b]) }));
log(`${sp.length} cặp. IoU silhouette cao nhất (giống nhất): ${[...sp].sort((x, y) => y.iou - x.iou).slice(0, 3).map((p) => `${p.a}–${p.b} ${r2(p.iou)}`).join('; ')}`); log(`Tỉ lệ điểm ảnh lệch ≥ 48/255 mức xám, thấp nhất: ${[...sp].sort((x, y) => x.d - y.d).slice(0, 3).map((p) => `${p.a}–${p.b} ${(p.d * 100).toFixed(0)}%`).join('; ')}`); for (const p of sp) if (p.d < 0.15) errs.push(`tín hiệu quá giống: ${p.a} ${p.b}`);
const H = ['an', 'quang', 'linh', 'son']; log('Silhouette đấu sĩ, khung idle 0 (IoU): ' + pairs(H).map(([a, b]) => `${a}–${b} ${r2(iou(frame('spr.' + a, 'idle'), frame('spr.' + b, 'idle')))}`).join('; ')); log('Idle so với startup (IoU, thấp = dễ thấy sắp ra đòn): ' + H.map((h) => `${h} ${r2(iou(frame('spr.' + h, 'idle'), frame('spr.' + h, 'attack', 0)))}`).join('; ')); log('Độ xám màu áo: ' + H.map((h) => `${h} ${parseInt(gray(P1[h]).slice(1, 3), 16)}`).join(', '));

// 4. Chân, pivot, tỉ lệ — đo từ điểm ảnh
const FJ = JSON.parse(readFileSync(resolve(ROOT, 'content/combat/fighters.json'), 'utf8')).fighters; log('\n## 4. Chân và tỉ lệ\n| Nhân vật | hàng thấp nhất 4 khung run | chân trụ dịch mỗi khung (px) | quãng chạy mỗi khung (px) | trượt | cao idle / AABB | % cao màn hình |\n|---|---|---|---|---|---|---|');
for (const h of H) {
  const a = man.assets.find((x) => x.id === 'spr.' + h), f = FJ.find((x) => x.id === h), bot = [], foot = [];
  for (let i = 0; i < 4; i++) { const fr = frame(a.id, 'run', i); let b = -1; for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) if (fr.at(x, y)) b = y; bot.push(b); const xs = []; for (let x = 0; x < fr.w; x++) if (fr.at(x, fr.h - 1)) xs.push(x); const run = [xs[xs.length - 1]]; for (let k = xs.length - 2; k >= 0 && xs[k] === run[0] - 1; k--) run.unshift(xs[k]); foot.push(run.at(-1)); }
  const step = [foot[0] - foot[1], foot[2] - foot[3]], t = a.grid.animations.run.ticksPerFrame, go = f.speed * t; let top = 99; const id = frame(a.id, 'idle'); for (let y = 0; y < id.h; y++) for (let x = 0; x < id.w; x++) if (id.at(x, y)) top = Math.min(top, y); const hh = id.h - top;
  log(`| ${h} | ${bot.join(',')} | ${step.join(', ')} | ${go.toFixed(1)} (${t} tick) | ${step.map((s) => (go - s).toFixed(1)).join(', ')} | ${hh} / ${f.h} | ${(hh / 270 * 100).toFixed(1)} |`); if (bot.some((b) => b !== id.h - 1)) errs.push(h + ': chân rời đáy khung');
}
// Tầm đòn thường: điểm xa nhất trước pivot ở khung active so với mép xa của hits[].box
const MV = JSON.parse(readFileSync(resolve(ROOT, 'content/combat/moves.json'), 'utf8')).moves; log('Tầm khung active / tầm box (px trước pivot): ' + H.map((h) => { const f = frame('spr.' + h, 'attack', 1); let m = 0; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.at(x, y)) m = Math.max(m, x); const b = MV[`move.${h}.attack`]?.hits?.[0]?.box; return `${h} ${m + 1 - f.w / 2} / ${b ? b[0] + b[2] : 'đạn, không có box'}`; }).join('; '));
// 5. Nền ghép mép
for (const id of ['bg.t1_hanh_lang', 'bg.t1_hanh_lang_1995']) { const d = (a, b) => { let n = 0; for (let y = 0; y < 270; y++) n += P[id].at(a, y) !== P[id].at(b, y); return n; }; let s = 0; for (let x = 0; x < 479; x++) s += d(x, x + 1); log(`${id === 'bg.t1_hanh_lang' ? '\n## 5. Ghép ngang\n' : ''}${id}: cột 479→0 khác ${d(479, 0)}/270 điểm; trung bình hai cột kề ${(s / 479).toFixed(1)}`); }
// Cắt khung: vẽ chạm mép trái/phải/trên khung
const cut = []; for (const a of man.assets.filter((x) => x.grid)) for (const [n, q] of Object.entries(a.grid.animations)) for (let i = 0; i < q.frames; i++) { const f = frame(a.id, n, i); let e = 0; for (let y = 0; y < f.h; y++) e += !!f.at(0, y) + !!f.at(f.w - 1, y); for (let x = 0; x < f.w; x++) e += !!f.at(x, 0); if (e) cut.push(`${a.id}/${n}/${i}`); } log(`\n## 6. Khung có điểm chạm mép (nguy cơ bị cắt): ${cut.length ? cut.join(', ') : 'không'}`);
log(`\nLỗi cứng: ${errs.length}`); errs.forEach((e) => log('- ' + e)); process.exitCode = errs.length ? 1 : 0;
