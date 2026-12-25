/**
 * Xuất hình học của vài seed khu zone.test.t5 vào giữa hai dấu LAYOUT trong index.html (tệp xem thử không cần build).
 * Dùng: npx tsx spikes/t5_map/export.mts 261 656
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDefs } from '../../src/sim/index';
import { assemble, cellGeometry } from '../../src/sim/zone/assemble';
import { readContentDb } from '../../tools/lib/read-content';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const { defs } = loadDefs(readContentDb(root));
const spec = defs.zones['zone.test.t5'];
if (!spec) throw new Error('zone.test.t5 not found');
const loc = JSON.parse(readFileSync(join(root, 'locales/vi/content/zones.json'), 'utf8')) as Record<string, string>;
const quad = (r: { x: number; y: number; w: number; h: number }): number[] => [r.x, r.y, r.w, r.h];
const seeds = process.argv.slice(2).map(Number);
const layouts = (seeds.length ? seeds : [261, 656]).map((seed) => {
  const L = assemble(spec, defs.chunks, seed);
  return { seed, cols: L.cols, rows: L.rows, cells: L.cells.map((c) => {
    const g = cellGeometry(c);
    const key = spec.nodes.find((n) => n.id === c.nodeId)?.labelKey;
    return { cx: c.cx, cy: c.cy, role: c.role, links: c.links.join(''), main: c.main, id: c.chunk.id.replace('chunk.t1.t5_', ''), label: key ? loc[key] : undefined,
      S: g.solids.map(quad), P: g.platforms.map(quad), own: { s: c.chunk.solids.map(quad), p: c.chunk.platforms.map(quad) },
      slots: c.chunk.slots.map((s) => [s.kind, s.x, s.y, s.tag ?? '']) };
  }) };
});
const file = join(here, 'index.html');
const html = readFileSync(file, 'utf8');
const next = html.replace(/\/\*LAYOUT\*\/[\s\S]*?\/\*END\*\//, () => `/*LAYOUT*/${JSON.stringify(layouts)}/*END*/`);
writeFileSync(file, next);
console.log(layouts.map((l) => `seed ${l.seed}: ${l.cells.length} cells, ${l.cols}x${l.rows}`).join('\n'));
