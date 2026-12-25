/**
 * Usage: npx tsx tools/check-zones.ts [--seeds 50] [--strict-rhythm].
 * Thoát 1 khi có khu ghép hỏng, có chỗ không tới được, có ô rỗng, hoặc slot hazard không có cơ chế.
 * Khu trượt nhịp (lặp mảnh, quá 6 ô không chỗ nghỉ/phần thưởng) chỉ được liệt kê, trừ khi có --strict-rhythm.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkLayout, loadDefs, unknownTags } from '../src/sim/index';
import { readContentDb } from './lib/read-content';

const at = process.argv.indexOf('--seeds');
const seeds = at >= 0 ? Number(process.argv[at + 1]) : 50;
const { defs } = loadDefs(readContentDb(join(dirname(fileURLToPath(import.meta.url)), '..')));
let failed = 0;
const strict = process.argv.includes('--strict-rhythm');
const offBeat: string[] = [];
const range = (v: number[]): string => `${Math.min(...v)}..${Math.max(...v)}`;
for (const id of Object.keys(defs.zones)) {
  const seen = new Map<string, number>();
  // Mảnh gắn cờ truyện chỉ hiện khi cờ bật: kiểm cả hai phía
  const flags = Object.fromEntries(Object.values(defs.chunks).flatMap((c) => (c.needFlag ? [[c.needFlag, true]] : [])));
  const runs = Array.from({ length: seeds }, (_, s) => checkLayout(defs, id, s + 1, s % 2 ? flags : {}, true, s % 5 === 0)); // 1/5 số seed kiểm với ống leo bậc dày (mức dễ)
  runs.forEach((r, s) => { for (const e of r.errors) { failed++; if (!seen.has(e)) seen.set(e, s + 1); } });
  const cells = runs.reduce((a, r) => a + r.cells, 0);
  const empty = runs.reduce((a, r) => a + r.empty, 0);
  console.log(`${id}: ${seeds} seeds | cells ${range(runs.map((r) => r.cells))} | main ${range(runs.map((r) => r.main))} | branches ${range(runs.flatMap((r) => r.branches))} | empty ${((100 * empty) / cells).toFixed(1)}% | retries max ${Math.max(...runs.map((r) => r.attempts))}`);
  for (const [e, s] of seen) console.log(`   seed ${s}: ${e}`);
  const bad = runs.filter((r) => r.rhythm.length);
  if (bad.length) offBeat.push(`${id}: ${bad.length}/${seeds} seeds, vd. ${bad[0]?.rhythm[0]}`);
}
const tags = unknownTags(defs);
const list = new Map<string, Set<string>>();
for (const t of tags) { const k = `${t.kind} ${t.tag}: ${t.why}`; list.set(k, (list.get(k) ?? new Set()).add(t.chunk)); if (t.kind === 'hazard') failed++; }
console.log(list.size ? 'TAGS WITHOUT A MECHANISM:' : 'tags: every hazard/prop tag is implemented or listed as scenery');
for (const [k, v] of list) console.log(`   ${k} (${[...v].join(', ')})`);
console.log(offBeat.length ? 'RHYTHM:' : 'rhythm: OK');
for (const o of offBeat) console.log(`   ${o}`);
if (strict) failed += offBeat.length;
console.log(failed ? `FAILED: ${failed} problem(s)` : 'OK');
process.exitCode = failed ? 1 : 0;
