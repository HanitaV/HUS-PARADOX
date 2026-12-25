/**
 * Xuất key cho người biên tập (không lộ tuyến khác), và nhận lại bản biên tập qua cổng kiểm.
 *   npx tsx tools/export-keys.ts --route A1 [--upto <nodeId>] [--format json|md] [--out <file>]
 *   npx tsx tools/export-keys.ts --scope b1 | --all
 *   npx tsx tools/export-keys.ts --apply-patch <file.json> --allow <key|tiền tố,...> [--dry-run]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { ROUTES, type RouteId, type Scope } from '../src/contract/content';
import { exportKeys, toMarkdown, type ExportTarget } from './lib/export';
import { applyPlan, planPatch } from './lib/patch';
import { readRepo } from './lib/read-content';
import { SCOPES } from './lib/rules';

function main(): number {
  const { values: opt } = parseArgs({
    options: {
      route: { type: 'string' }, upto: { type: 'string' }, scope: { type: 'string' }, all: { type: 'boolean' },
      format: { type: 'string', default: 'json' }, out: { type: 'string' }, root: { type: 'string', default: '.' },
      'apply-patch': { type: 'string' }, allow: { type: 'string', multiple: true }, 'dry-run': { type: 'boolean' },
    },
  });
  const root = resolve(opt.root);
  const repo = readRepo(root);
  for (const f of repo.failures) console.error(`warning: ${f.path}: ${f.message}`);

  if (opt['apply-patch']) {
    const allow = (opt.allow ?? []).flatMap((a) => a.split(',')).filter((a) => a.trim() !== '');
    if (allow.length === 0) throw new Error('--apply-patch needs --allow <key or prefix,...>');
    const plan = planPatch(repo, readFileSync(opt['apply-patch'], 'utf8'), allow);
    for (const c of plan.changes) console.log(`${c.key}  (${c.file})\n- ${c.before}\n+ ${c.after}`);
    for (const w of plan.warnings) console.log(`warning ${w.key}  ${w.message}`);
    if (plan.rejected.length > 0) {
      for (const r of plan.rejected) console.log(`REJECTED ${r.key}  ${r.reason}`);
      console.log(`\n${plan.rejected.length} problems; nothing written`);
      return 1;
    }
    if (!opt['dry-run']) applyPlan(root, plan);
    console.log(`\n${plan.changes.length} changes ${opt['dry-run'] ? 'would be' : ''} written to ${plan.writes.size} files`.replace(/ {2,}/g, ' '));
    return 0;
  }

  if ([opt.route, opt.scope, opt.all].filter((x) => x !== undefined).length !== 1) throw new Error('pick exactly one of --route, --scope, --all');
  if (opt.upto && !opt.route) throw new Error('--upto needs --route');
  if (opt.format !== 'json' && opt.format !== 'md') throw new Error('--format must be json or md');
  let target: ExportTarget;
  if (opt.route) {
    if (!ROUTES.includes(opt.route as RouteId)) throw new Error(`--route must be one of ${ROUTES.join(', ')}`);
    target = { route: opt.route as RouteId, ...(opt.upto ? { upto: opt.upto } : {}) };
  } else if (opt.scope) {
    if (!SCOPES.includes(opt.scope as Scope)) throw new Error(`--scope must be one of ${SCOPES.join(', ')}`);
    target = { scope: opt.scope as Scope };
  } else target = { all: true };

  const { rows, warnings } = exportKeys(repo, target);
  for (const w of warnings) console.error(`warning: ${w}`);
  const text = opt.format === 'md' ? toMarkdown(rows) : `${JSON.stringify(rows, null, 2)}\n`;
  if (opt.out) {
    writeFileSync(resolve(opt.out), text, 'utf8');
    console.error(`${rows.length} keys -> ${resolve(opt.out)}`);
  } else process.stdout.write(text);
  return 0;
}

try {
  process.exitCode = main();
} catch (e) {
  console.error(`error: ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 2;
}
