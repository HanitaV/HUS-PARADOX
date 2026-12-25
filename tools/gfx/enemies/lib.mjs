import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
export const ROOT = `${process.env['GFX_OUT'] ?? resolve(import.meta.dirname, '../../..')}/assets/gfx/rigs/`;
/** Tranh ASCII → rect theo dải ngang. legend: ký tự → tên màu; '.' = trống. */
export function px(rows, legend, ox, oy) {
  const out = [];
  const w = Math.max(...rows.map((r) => r.length));
  const g = rows.map((r) => r.padEnd(w, '.').split(''));
  for (let y = 0; y < g.length; y++) for (let x = 0; x < w; x++) {
    const ch = g[y][x]; if (ch === '.' || ch === ' ') continue;
    if (!legend[ch]) throw new Error('legend ' + ch);
    let n = 1; while (x + n < w && g[y][x + n] === ch) n++;
    let h = 1; while (y + h < g.length && g[y + h].slice(x, x + n).every((c) => c === ch) && g[y + h][x - 1] !== ch && g[y + h][x + n] !== ch) h++;
    for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) g[y + j][x + i] = '.';
    out.push({ t: 'rect', c: legend[ch], x: ox + x, y: oy + y, w: n, h });
  }
  return out;
}
export const R = (c, x, y, w, h) => ({ t: 'rect', c, x, y, w, h });
export const P = (c, ...p) => ({ t: 'poly', c, p });
export const E = (c, x, y, rx, ry = rx, line) => ({ t: 'ellipse', c, x, y, rx, ry, ...(line ? { line } : {}) });
export const L = (c, w, ...p) => ({ t: 'line', c, p, w });
/** keys: [t, tưthế, 'step'?]; tư thế gộp lên base nên mọi kênh luôn đủ. show không gộp từ base trừ khi có. */
export function anim(base, ticks, keys, extra = {}) {
  const used = {};
  for (const [, p] of keys) for (const [id, c] of Object.entries(p)) for (const k of Object.keys(c)) (used[id] ??= new Set()).add(k);
  for (const [id, c] of Object.entries(base)) for (const k of Object.keys(c)) (used[id] ??= new Set()).add(k);
  const REST = { r: 0, x: 0, y: 0, sx: 1, sy: 1 };
  const ks = keys.map(([t, p, ease]) => {
    const parts = {};
    for (const [id, set] of Object.entries(used)) for (const ch of set) {
      const v = p[id]?.[ch] ?? base[id]?.[ch] ?? REST[ch];
      if (v !== undefined) (parts[id] ??= {})[ch] = v;
    }
    return { t, ...(ease ? { ease } : {}), parts };
  });
  return { ticks, ...extra, keys: ks };
}
export function save(rig) {
  const { parts, anims, ...head } = rig;
  const j = JSON.stringify;
  const h = Object.entries(head).map(([k, v]) => `  ${j(k)}: ${j(v)}`).join(',\n');
  const ps = parts.map((p) => '    ' + j(p)).join(',\n');
  const as = Object.entries(anims).map(([s, a]) => { const { keys, ...r } = a; return `    ${j(s)}: { ${j(r).slice(1, -1)}, "keys": [\n${keys.map((k) => '      ' + j(k)).join(',\n')}\n    ] }`; }).join(',\n');
  const f = `${ROOT}${rig.key}.rig.json`; mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, `{\n${h},\n  "parts": [\n${ps}\n  ],\n  "anims": {\n${as}\n  }\n}\n`);
}
