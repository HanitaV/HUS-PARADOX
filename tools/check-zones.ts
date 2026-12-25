/**
 * Usage: npx tsx tools/check-zones.ts [--seeds 50] [--strict-rhythm].
 * Thoát 1 khi có khu ghép hỏng, có chỗ không tới được, có ô rỗng, hoặc slot hazard không có cơ chế.
 * Dấu người (`mark: "ally"`) phải khớp với truyện: cửa có dấu khi và chỉ khi cảnh sau cửa có effect `recruit`.
 * Khu trượt nhịp (lặp mảnh, quá 6 ô không chỗ nghỉ/phần thưởng) chỉ được liệt kê, trừ khi có --strict-rhythm.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkLayout, loadDefs, unknownTags } from '../src/sim/index';
import type { RoomFile } from '../src/contract/content';
import type { StoryFile, StoryNode } from '../src/contract/story';
import { readContentDb } from './lib/read-content';

const at = process.argv.indexOf('--seeds');
const seeds = at >= 0 ? Number(process.argv[at + 1]) : 50;
const db = readContentDb(join(dirname(fileURLToPath(import.meta.url)), '..'));
const { defs } = loadDefs(db);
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
for (const e of allyMarks()) { failed++; console.log(`ALLY MARK: ${e}`); }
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

/** So dấu người trên cửa với effect `recruit` trong đồ thị truyện, đi từ outcome của cửa tới khi quay lại một khu bất kỳ. */
function allyMarks(): string[] {
  const nodes = new Map<string, StoryNode>();
  const zoneOf = new Map<string, string>();
  for (const [p, f] of Object.entries(db.files)) {
    if (p.startsWith('content/story/')) for (const n of (f as Partial<StoryFile>).nodes ?? []) nodes.set(n.id, n);
    if (p.startsWith('content/rooms/')) for (const r of (f as Partial<RoomFile>).rooms ?? []) if (r.zone) zoneOf.set(r.id, r.zone);
  }
  /** Mọi ID nút và effect nhắc tới trong một nút, không cần biết loại nút. */
  const scan = (v: unknown, ids: string[], got: { recruit: boolean }): void => {
    if (typeof v === 'string') { if (nodes.has(v)) ids.push(v); }
    else if (Array.isArray(v)) for (const x of v) scan(x, ids, got);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'recruit') got.recruit = true; if (k !== 'id') scan(x, ids, got); }
  };
  const recruits = (from: string): boolean => {
    const seen = new Set<string>();
    const todo = [from];
    const got = { recruit: false };
    for (let id = todo.pop(); id !== undefined && !got.recruit; id = todo.pop()) {
      const n = nodes.get(id);
      if (!n || seen.has(id)) continue;
      seen.add(id);
      if (n.type === 'room' && zoneOf.has(n.roomId)) continue;
      scan(n, todo, got);
    }
    return got.recruit;
  };
  const out: string[] = [];
  for (const n of nodes.values()) {
    const zone = n.type === 'room' ? defs.zones[zoneOf.get(n.roomId) ?? ''] : undefined;
    if (n.type !== 'room' || !zone) continue;
    for (const d of zone.nodes) {
      const to = d.outcome ? n.outcomes[d.outcome] : undefined;
      // Cửa ra khỏi khu dẫn đi rất xa: chỉ xét cửa vào cảnh.
      if (to && d.outcome?.startsWith('door.') && recruits(to) !== (d.mark === 'ally')) out.push(`${zone.id}: node ${d.id}: ${d.mark ? 'marked, but no recruit behind it' : 'recruits someone, needs mark "ally"'}`);
    }
  }
  return [...new Set(out)];
}
