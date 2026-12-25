/**
 * Usage: npx tsx tools/check-content.ts [--json] [--exact [--scope b1]]. Exits 1 when any content error is found.
 * --exact visits story states one by one. That only finishes on small games; with --scope it instead searches one scope both
 * ways and compares the two sets of states.
 */
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { ContentDb } from '../src/contract/content';
import { readContentFromDisk } from '../src/story/node-content';
import { compareScope } from '../src/story/compare';
import { SCOPES } from '../src/story/graph';
import { validateStoryContent, type SearchStats } from '../src/story/validate';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { db, problems } = readContentFromDisk(root);

const args = process.argv.slice(2);
const at = args.indexOf('--scope');
if (at >= 0) {
  const scope = SCOPES.find((s) => s === args[at + 1]);
  if (!scope || !args.includes('--exact')) {
    console.error(`usage: --exact --scope <${SCOPES.join('|')}>`);
    process.exit(2);
  }
  let same = true;
  for (const deaths of [false, true]) {
    const c = compareScope(db, scope, { deaths });
    same &&= c.differences.length === 0;
    console.log(`${scope} ${deaths ? 'with losses' : 'no losses'}: ${c.exactStates} states one by one${c.complete ? '' : ' (budget reached, only checked that each is in the set)'}, ${c.setStates} in the set-based search: ${c.differences.join('; ') || 'same'}`);
  }
  process.exit(same ? 0 : 1);
}

const stats: SearchStats[] = [];
const story = validateStoryContent(db, { exact: args.includes('--exact'), onStats: (s) => stats.push(s) });
const peakMb = Math.round(process.memoryUsage().rss / 2 ** 20);
const errors = [...problems, ...story.errors];
const notes: string[] = [];

const simPath = join(root, 'src', 'sim', 'index.ts');
if (existsSync(simPath)) {
  try {
    const sim = (await import(pathToFileURL(simPath).href)) as { validateCombatContent?: (db: ContentDb) => string[] };
    if (sim.validateCombatContent) errors.push(...sim.validateCombatContent(db).map((e) => `E_COMBAT ${e}`));
    else notes.push('src/sim/index.ts has no validateCombatContent yet, combat content not checked');
  } catch (e) {
    errors.push(`E_SIM_IMPORT src/sim/index.ts: ${e instanceof Error ? e.message : String(e)}`);
  }
} else notes.push('sim not present yet, combat content not checked');

const files = Object.keys(db.files).length;
if (args.includes('--json')) {
  console.log(JSON.stringify({ files, errors, warnings: story.warnings, notes }, null, 2));
} else {
  const section = (title: string, list: string[]): void => {
    if (list.length === 0) return;
    const groups = new Map<string, string[]>();
    for (const line of list) {
      const code = line.split(' ', 1)[0] as string;
      groups.set(code, [...(groups.get(code) ?? []), line.slice(code.length + 1)]);
    }
    console.log(`\n${title} (${list.length})`);
    for (const [code, lines] of groups) {
      console.log(`  ${code} x${lines.length}`);
      for (const l of lines) console.log(`    ${l}`);
    }
  };
  console.log(`check-content: ${files} content files`);
  console.log(`\nstory states searched, by scope (${args.includes('--exact') ? 'one by one' : 'as sets'}; process memory ${peakMb} MB)`);
  for (const s of stats) {
    const scopes = [...s.scopes].map(([name, x]) => `${name} ${Math.round(x.states).toLocaleString('en')}`).join(' | ');
    console.log(`  ${s.search}: ${s.seconds.toFixed(1)} s, ${s.complete ? 'complete' : 'STOPPED AT BUDGET'}\n    ${s.complete ? scopes : '(incomplete)'}`);
  }
  section('ERRORS', errors);
  section('WARNINGS', story.warnings);
  for (const n of notes) console.log(`\nnote: ${n}`);
  console.log(`\n${errors.length === 0 ? 'OK' : 'FAILED'}: ${errors.length} error(s), ${story.warnings.length} warning(s)`);
}
process.exitCode = errors.length === 0 ? 0 : 1;
