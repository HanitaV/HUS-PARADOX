/**
 * Hồ sơ gửi CLB phải chứa đủ và đúng nội dung hiện có. Đỏ sau khi sửa content/ hoặc locales/ thì chạy: npm run report:clb
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BEGIN, cell, END, generate, PENDING, readOpinions, REPORT_FILE, REPORT_SCOPES, splice } from '../../tools/lib/club-report';
import { localeMap, readRepo } from '../../tools/lib/read-content';
import { loadGraph } from '../../tools/lib/story-graph';

const root = process.cwd();
const repo = readRepo(root);
const vi = localeMap(repo, 'vi');
const report = readFileSync(join(root, REPORT_FILE), 'utf8').replace(/\r\n/g, '\n');
const generated = report.slice(report.indexOf(BEGIN), report.indexOf(END));
const hand = report.slice(0, report.indexOf(BEGIN)) + report.slice(report.indexOf(END));
const HINT = 'run `npm run report:clb`';

const rows = new Map<string, string>();
const duplicates: string[] = [];
for (const line of generated.split('\n')) {
  const id = /^\| `([^`]+)` \|/.exec(line)?.[1];
  if (!id) continue;
  if (rows.has(id)) duplicates.push(id);
  rows.set(id, line);
}
const graph = loadGraph(repo.db, REPORT_SCOPES);
const isStory = (rel: string): boolean => rel.startsWith('dialogue/') || rel.startsWith('content/story.');

describe('club report on disk', () => {
  it('quotes every dialogue and story key with its exact text', () => {
    const story = [...vi].filter(([, v]) => isStory(v.file.rel));
    expect(story.length).toBeGreaterThan(3000);
    const lines = generated.split('\n');
    const byKey = new Map<string, string[]>();
    for (const l of lines) for (const m of l.matchAll(/`([^`]+)`/g)) byKey.set(m[1] ?? '', [...(byKey.get(m[1] ?? '') ?? []), l]);
    const bad = story.filter(([k, v]) => !(byKey.get(k) ?? []).some((l) => l.includes(cell(String(v.value))))).map(([k]) => k);
    expect(bad, HINT).toEqual([]);
  });

  it('has one row per story node and no row for a node that is gone', () => {
    expect(duplicates).toEqual([]);
    expect([...graph.nodes.keys()].filter((id) => !rows.has(id)), HINT).toEqual([]);
    const nodeRow = new RegExp(`^(${REPORT_SCOPES.join('|')})\\.`);
    const stale = [...rows.keys()].filter((id) => nodeRow.test(id) && !graph.nodes.has(id.split('/')[0] ?? ''));
    expect(stale, HINT).toEqual([]);
  });

  it('lists no locale key that does not exist', () => {
    const stale = [...generated.matchAll(/`((?:dlg|ix|journal|preview|mission|obj|sub|end)\.[a-z0-9_.]+)`/g)]
      .map((m) => m[1] ?? '')
      .filter((k) => !vi.has(k) && !vi.has(`${k}.title`));
    expect([...new Set(stale)], HINT).toEqual([]);
  });

  it('only cites real ids in the handwritten part', () => {
    const known = (id: string): boolean => rows.has(id) || vi.has(id) || graph.nodes.has(id);
    const cited = [...hand.matchAll(/`([a-z][a-z0-9]*\.[a-z0-9_.]+)`/g)].map((m) => m[1] ?? '');
    expect(cited.length).toBeGreaterThan(100);
    expect(cited.filter((id) => !known(id))).toEqual([]);
  });

  it('has no missing or unused story key', () => {
    const { stats } = generate(repo);
    expect(stats.missing).toEqual([]);
    expect(stats.orphans).toEqual([]);
  });
});

describe('club report regeneration', () => {
  const shell = `hand\n${BEGIN}\n${END}\ntail\n`;
  const id = 'pro.mic.03';
  const edit = (text: string, status: string, note: string): string =>
    text.split('\n').map((l) => (l.startsWith(`| \`${id}\` |`) ? l.replace(`| ${PENDING} |  |`, `| ${status} | ${note} |`) : l)).join('\n');
  const line = (text: string): string => text.split('\n').find((l) => l.startsWith(`| \`${id}\` |`)) ?? '';

  it('never writes a decision by itself', () => {
    expect(readOpinions(splice(shell, generate(repo).markdown)).size).toBe(0);
  });

  it('keeps handwritten text and club opinions, and is stable', () => {
    const first = edit(splice(shell, generate(repo).markdown), 'Approved', 'ổn');
    const second = splice(first, generate(repo, first).markdown);
    expect(second).toBe(first);
    expect(second.startsWith('hand\n')).toBe(true);
    expect(second.endsWith('\ntail\n')).toBe(true);
  });

  it('sends a decided row back to pending when its text changed', () => {
    const decided = edit(splice(shell, generate(repo).markdown), 'Approved', 'ổn').replace('Chỉ dùng trong phòng hôm nay', 'Câu cũ');
    const again = line(splice(decided, generate(repo, decided).markdown));
    expect(again).toContain(`| ${PENDING} | ổn [nội dung đã đổi`);
  });

  it('refuses to overwrite a row it cannot parse', () => {
    const broken = edit(splice(shell, generate(repo).markdown), 'Approved', 'a | b');
    expect(() => generate(repo, broken)).toThrow(/pro\.mic\.03/);
  });

  it('keeps opinions on rows that no longer exist, across runs', () => {
    const gone = splice(shell, `| \`pro.gone.01\` | lời kể | Câu đã bỏ |  | Rejected | bỏ đi |`);
    const once = splice(gone, generate(repo, gone).markdown);
    const twice = splice(once, generate(repo, once).markdown);
    expect(readOpinions(twice).get('pro.gone.01')).toMatchObject({ status: 'Rejected', note: 'bỏ đi' });
    expect(twice).toBe(once);
  });
});
