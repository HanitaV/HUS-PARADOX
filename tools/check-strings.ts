/**
 * Kiểm mọi chuỗi hướng tới người chơi.
 *   npx tsx tools/check-strings.ts [--json] [--all] [--root <dir>]
 * Thoát 1 khi có lỗi. --all in hết từng nhóm (mặc định 12 dòng mỗi nhóm).
 */
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { checkStrings, type Issue } from './lib/check';

const { values: opt } = parseArgs({
  options: { json: { type: 'boolean' }, all: { type: 'boolean' }, root: { type: 'string', default: '.' } },
});
const report = checkStrings(resolve(opt.root));

if (opt.json) {
  console.log(JSON.stringify(report, (_k, v: unknown) => (v instanceof RegExp ? v.source : v), 2));
} else {
  const limit = opt.all ? Infinity : 12;
  const list = (lines: string[]): void => {
    for (const l of lines.slice(0, limit)) console.log(`  ${l}`);
    if (lines.length > limit) console.log(`  ... ${lines.length - limit} more (--all)`);
  };
  console.log('Keys per file');
  for (const f of report.keyCounts) console.log(`  ${String(f.keys).padStart(5)}  ${f.path}`);
  console.log(`  ${String(report.totals.keys).padStart(5)}  total vi, ${report.totals.referenced} referenced`);

  const groups = new Map<string, Issue[]>();
  for (const i of report.issues) {
    const id = `${i.level === 'error' ? 'ERROR' : 'warn '} ${i.rule}`;
    groups.set(id, [...(groups.get(id) ?? []), i]);
  }
  for (const [id, items] of [...groups].sort(([a], [b]) => (a < b ? -1 : 1))) {
    console.log(`\n${id} (${items.length})`);
    list(items.map((i) => `${i.where}${i.key ? `  ${i.key}` : ''}  ${i.message}`));
  }
  if (report.dynamic.length > 0) {
    console.log(`\ninfo  dynamic t() lookups (${report.dynamic.length})`);
    list(report.dynamic.map((d) => `${d.file}:${d.line}  ${d.code}${d.pattern ? '' : '  [not checked statically]'}`));
  }
  if (report.ignored.length > 0) {
    console.log(`\ninfo  i18n-ignore (${report.ignored.length})`);
    for (const h of report.ignored) console.log(`  ${h.file}:${h.line}  ${h.message}  -- ${h.reason}`);
  }
  console.log(`\n${report.totals.errors} errors, ${report.totals.warnings} warnings`);
}
process.exitCode = report.totals.errors > 0 ? 1 : 0;
