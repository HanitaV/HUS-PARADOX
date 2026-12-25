/**
 * Chép toàn bộ nội dung game vào HUS_PARADOX_Bao_cao_CLB_v4.md, giữa hai mốc BEGIN/END GENERATED.
 *   npx tsx tools/build-club-report.ts [--root <dir>] [--check]
 * Chạy lại bất cứ lúc nào: phần viết tay và ý kiến CLB đã ghi trong bảng được giữ.
 * --check: không ghi, thoát 1 nếu báo cáo đã cũ so với content/ và locales/.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { generate, REPORT_FILE, splice } from './lib/club-report';
import { readRepo } from './lib/read-content';

const LIMIT = 1_500_000;
const { values: opt } = parseArgs({ options: { root: { type: 'string', default: '.' }, check: { type: 'boolean' } } });
const root = resolve(opt.root);
const file = join(root, REPORT_FILE);
const repo = readRepo(root);
if (repo.failures.length > 0) {
  for (const f of repo.failures) console.error(`${f.path}: ${f.message}`);
  process.exit(1);
}
const manifest = join(root, 'assets/manifest.json');
const assets = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')).assets : [];
const old = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const { markdown, stats } = generate(repo, old, assets);
const next = splice(old, markdown);
const size = Buffer.byteLength(next);

if (opt.check) {
  console.log(next === old ? 'club report is up to date' : 'club report is STALE: run npm run report:clb');
  process.exitCode = next === old ? 0 : 1;
} else {
  writeFileSync(file, next, 'utf8');
  console.log(`${REPORT_FILE}: ${size} bytes, ${stats.rows} rows, content ${stats.contentHash}`);
  for (const s of stats.scopes) console.log(`  ${s.scope.padEnd(3)} ${s.nodes} nodes, ${s.lines} lines, ${s.narrates} narrations, ${s.interacts} interactions, ${s.rooms} rooms, ${s.missions} missions, ${s.keys} keys, ${s.unreachable} unreachable`);
  console.log(`  total ${stats.nodes} nodes, ${stats.spoken} spoken lines, ${stats.keys} keys`);
  console.log(`  unused keys: ${stats.orphans.length} ${stats.orphans.join(' ')}`);
  console.log(`  missing keys: ${stats.missing.length} ${stats.missing.join(' ')}`);
  console.log(`  club opinions kept: ${stats.keptOpinions}, moved to the leftover table: ${stats.lostOpinions}`);
  if (size > LIMIT) console.warn(`  WARNING: over ${LIMIT} bytes, split the appendix into docs/clb/`);
}
if (stats.missing.length > 0) process.exitCode = 1;
