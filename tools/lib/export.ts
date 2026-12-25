/** Xuất key cho người biên tập, chỉ trong phạm vi được phép đọc. */
import type { RouteId, Scope } from '../../src/contract/content';
import type { StoryNode } from '../../src/contract/story';
import { emptyRefs, refsIn } from './content-refs';
import { isObject, localeMap, type Repo } from './read-content';
import { DEFAULT_LOCALE, lengthRuleFor, scopeOfKey, SCOPES } from './rules';
import { loadGraph, routeOrder, scopeOrder, scopesOf, type Graph } from './story-graph';
import { uniquePlaceholders } from './text-rules';

export interface ExportRow {
  key: string;
  /** Câu hiện tại; null khi key chưa được viết. */
  text: string | null;
  file: string | null;
  scene: string;
  nodeId: string;
  nodeType: string;
  /** Chỉ có ở nút line. */
  speakerId: string | null;
  field: string;
  maxLength: number | null;
  placeholders: string[];
  /** Chỉ xuất hiện khi nút không tới được từ nút vào của scope. */
  unreachable?: true;
}
export interface ExportResult { rows: ExportRow[]; warnings: string[] }
export type ExportTarget = { route: RouteId; upto?: string } | { scope: Scope } | { all: true };

/** Phần nội dung một nút làm hiện ra: bản thân nút, phòng/tương tác nó mở, nhiệm vụ bắt đầu ở nó. */
function shownBy(repo: Repo, node: StoryNode, scope: Scope): { value: unknown; file: string }[] {
  const out: { value: unknown; file: string }[] = [];
  const pick = (file: string, list: string, test: (x: Record<string, unknown>) => boolean): void => {
    const data = repo.db.files[file];
    const items = isObject(data) ? data[list] : undefined;
    if (Array.isArray(items)) for (const x of items) if (isObject(x) && test(x)) out.push({ value: x, file });
  };
  for (const s of SCOPES) pick(`content/story/missions.${s}.json`, 'missions', (m) => m.entryNode === node.id);
  out.push({ value: node, file: `content/story/${scope}.json` });
  if (node.type === 'room') {
    for (const file of Object.keys(repo.db.files)) if (file.startsWith('content/rooms/')) pick(file, 'rooms', (r) => r.id === node.roomId);
  }
  if (node.type === 'interact') {
    for (const s of SCOPES) pick(`content/story/interactions.${s}.json`, 'interactions', (i) => i.id === node.interactionId);
  }
  return out;
}

export function exportKeys(repo: Repo, target: ExportTarget): ExportResult {
  const warnings: string[] = [];
  const scopes = 'route' in target ? scopesOf(target.route) : 'scope' in target ? [target.scope] : SCOPES;
  const g: Graph = loadGraph(repo.db, scopes);
  for (const s of g.missingScopes) warnings.push(`content/story/${s}.json is missing or has no nodes; export is partial`);
  const nodes = 'route' in target
    ? routeOrder(g, target.route, target.upto).map((id) => ({ id, reachable: true }))
    : scopes.flatMap((s) => scopeOrder(g, s));

  const vi = localeMap(repo, DEFAULT_LOCALE);
  const rows: ExportRow[] = [];
  const done = new Set<string>();
  for (const { id, reachable } of nodes) {
    const entry = g.nodes.get(id);
    if (!entry) continue;
    const { node, scope } = entry;
    for (const part of shownBy(repo, node, scope)) {
      const found = emptyRefs();
      refsIn(part.value, part.file, scope, found);
      for (const r of found.refs) {
        if (done.has(r.key)) continue;
        const owner = scopeOfKey(r.key);
        if (owner && !scopes.includes(owner)) {
          warnings.push(`${id}: key ${r.key} belongs to scope ${owner}, withheld`);
          continue;
        }
        done.add(r.key);
        const cur = vi.get(r.key);
        const text = typeof cur?.value === 'string' ? cur.value : null;
        rows.push({
          key: r.key, text, file: cur?.file.path ?? null,
          scene: `scene.${id.split('.').slice(0, 2).join('.')}`,
          nodeId: id, nodeType: node.type, speakerId: node.type === 'line' ? node.speakerId : null,
          field: r.field, maxLength: lengthRuleFor(r.key)?.max ?? null, placeholders: text === null ? [] : uniquePlaceholders(text),
          ...(reachable ? {} : { unreachable: true as const }),
        });
      }
    }
  }
  return { rows, warnings };
}

export function toMarkdown(rows: readonly ExportRow[]): string {
  const cell = (s: string): string => s.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  const out: string[] = [];
  let scene = '';
  for (const r of rows) {
    if (r.scene !== scene) {
      scene = r.scene;
      out.push('', `## ${scene}`, '', '| key | nodeId | speakerId (or node type) | max | text |', '|---|---|---|---|---|');
    }
    out.push(`| ${[r.key, r.nodeId, r.speakerId ?? r.nodeType, String(r.maxLength ?? ''), r.text ?? '(missing)'].map(cell).join(' | ')} |`);
  }
  return `${out.join('\n').trim()}\n`;
}
