/** Usage: npx tsx tools/trace-routes.ts [--route A1] [--json]. Exits 1 when a route or probe fails. */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTES, type RouteId } from '../src/contract/content';
import { createMemoryStore } from '../src/save/memory';
import { readContentFromDisk } from '../src/story/node-content';
import { ESTIMATE, traceAll, traceOk } from '../src/story/trace';

const args = process.argv.slice(2);
const at = args.indexOf('--route');
const wanted = at >= 0 ? args[at + 1] : undefined;
if (at >= 0 && !ROUTES.includes(wanted as RouteId)) {
  console.error(`--route must be one of ${ROUTES.join(', ')}`);
  process.exit(2);
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { db, problems } = readContentFromDisk(root);
const report = await traceAll(db, createMemoryStore, wanted ? [wanted as RouteId] : ROUTES);

if (args.includes('--json')) {
  console.log(JSON.stringify({ problems, assumedSeconds: ESTIMATE, ...report }, null, 2));
} else {
  for (const p of problems) console.log(p);
  for (const t of report.traces) {
    console.log(`\n== ${t.route}  D1=${t.d1}  D2=${t.d2}  ${t.endingId}`);
    console.log(`   nodes ${t.nodes} | text lines ${t.textSteps} | choices ${t.choices} | interactions ${t.interacts}`);
    console.log(`   rooms ${Object.entries(t.roomsByObjective).map(([k, v]) => `${k}:${v}`).join(' ') || '-'}`);
    console.log(`   bosses after D2: ${t.bosses.join(' > ') || '-'}`);
    console.log(`   missions: ${t.missions.join(', ') || '-'}`);
    console.log(`   checkpoints: ${t.checkpoints.join(', ') || '-'}`);
    console.log(`   build length, ESTIMATE from assumed seconds per step (not measured): ~${t.estimatedMinutes} min`);
    console.log(`   authors' targets for these missions: build ${t.targetMinutesBuild} min | full version ${t.targetMinutesFull} min (unmeasured budget)`);
  }
  console.log('\nprobes');
  for (const p of report.probes) console.log(`   ${p.ok ? 'ok  ' : 'FAIL'} ${p.route} ${p.name}: ${p.detail}`);
  console.log('\nsibling journeys after D2, closing interaction removed (0% = nothing shared)');
  for (const c of report.comparisons) {
    console.log(`   ${c.ok ? 'ok  ' : 'FAIL'} ${c.routes.join(' vs ')}: ids ${Math.round(c.idOverlap * 100)}% | type of play ${Math.round(c.playOverlap * 100)}%`);
  }
  for (const f of report.failures) console.log(`\nFAILED ${f}`);
  console.log(`\n${traceOk(report) ? 'OK' : 'FAILED'}: ${report.traces.length} route(s) played, ${report.failures.length} failed`);
}
process.exitCode = traceOk(report) ? 0 : 1;
