/**
 * Quét mã nguồn tìm (1) key được tham chiếu, (2) chữ hướng tới người chơi viết cứng.
 * TypeScript: AST thật từ `typescript/sync` (TS 7). HTML/CSS: bộ quét nhỏ bên dưới.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { API } from 'typescript/sync';
import {
  isArrayLiteralExpression, isArrowFunction, isAsExpression, isBinaryExpression, isCallExpression, isConditionalExpression, isIdentifier,
  isFunctionDeclaration, isFunctionExpression, isImportDeclaration, isLiteralTypeNode, isMethodDeclaration, isNewExpression, isNonNullExpression, isNoSubstitutionTemplateLiteral,
  isObjectLiteralExpression, isParenthesizedExpression, isPropertyAccessExpression, isPropertyAssignment,
  isPropertyDeclaration, isShorthandPropertyAssignment, isStringLiteral, isTemplateExpression, isVariableDeclaration, SyntaxKind, type Node,
} from 'typescript/ast';
import { lineAt } from './flat-json';
import { listFiles } from './read-content';
import { expectedFile, KEY_FORMAT, NON_LOCALE_KEY_FIELDS, type Level } from './rules';

export interface SourceKeyUse {
  key: string;
  file: string;
  line: number;
  /** Tên tham số truyền vào; [] khi không truyền; null khi không suy được tĩnh. */
  params: string[] | null;
  via: 't' | 'field';
}
export interface DynamicUse { file: string; line: number; code: string; /** Đầu cố định của key, '' nếu không biết. */ prefix: string; pattern: RegExp | null }
export interface HardcodeHit { rule: 'hardcode' | 'fragments' | 'unsafe-html' | 'ignore-reason'; level: Level; file: string; line: number; message: string }
export interface IgnoredHit extends HardcodeHit { reason: string }
export interface SourceFacts {
  uses: SourceKeyUse[];
  dynamic: DynamicUse[];
  /** Mọi literal trông như locale key hoặc tiền tố key ('ui.btn.'), tham chiếu mềm. */
  literals: { text: string; file: string; line: number }[];
  /** Tên thuộc tính viết dạng literal ('ui.move': ...): bảng ID riêng của code, không phải locale key. */
  propNames: Set<string>;
  hits: HardcodeHit[];
  ignored: IgnoredHit[];
}

/** Thuộc tính DOM mà gán chuỗi vào là người chơi thấy/nghe. */
const TEXT_PROPS = new Set([
  'textContent', 'innerText', 'innerHTML', 'outerHTML', 'placeholder', 'title', 'alt', 'nodeValue',
  'ariaLabel', 'ariaDescription', 'ariaValueText', 'ariaRoleDescription', 'ariaPlaceholder',
]);
const TEXT_ATTRS = new Set([
  'title', 'alt', 'placeholder', 'aria-label', 'aria-description', 'aria-valuetext', 'aria-roledescription', 'aria-placeholder',
]);
const HTML_SINKS = new Set(['innerHTML', 'outerHTML', 'insertAdjacentHTML']);
/** Lời gọi -> chỉ số đối số là chữ hiển thị ('all' = mọi đối số). */
const TEXT_CALLS: Readonly<Record<string, number | 'all'>> = {
  fillText: 0, strokeText: 0, alert: 0, confirm: 0, prompt: 'all', createTextNode: 0, insertAdjacentText: 1,
  insertAdjacentHTML: 1, append: 'all', prepend: 'all', replaceChildren: 'all', replaceWith: 'all', Option: 0, Notification: 0,
};
/** Cùng tên với API không hiển thị (FormData.append...): chỉ bắt chuỗi giống câu. */
const NODE_LIST_CALLS = new Set(['append', 'prepend', 'replaceChildren', 'replaceWith']);
/** Tên trường hay dùng trong helper dựng UI: chỉ cảnh báo vì có thể là dữ liệu kỹ thuật. */
const SOFT_TEXT_FIELDS = new Set(['label', 'text', 'caption', 'message', 'tooltip', 'hint', 'subtitle', 'heading']);

/** Trường của helper dựng DOM (src/ui/dom.ts) nhận locale key -> trường params đi kèm. */
const HELPER_KEY_FIELDS: Readonly<Record<string, string>> = { key: 'params', aria: 'ariaParams' };

const NON_ASCII_LETTER = /[^\P{L}A-Za-z]/u;
const hasWord = (s: string): boolean => /\p{L}{2,}/u.test(s);
const quote = (s: string): string => JSON.stringify(s.length > 60 ? `${s.slice(0, 57)}...` : s);
const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class Collector {
  readonly facts: SourceFacts = { uses: [], dynamic: [], literals: [], propNames: new Set(), hits: [], ignored: [] };
  private ignores = new Map<number, string>();
  private seen = new Map<string, HardcodeHit>();
  file = '';
  private text = '';

  open(file: string, text: string): void {
    this.file = file;
    this.text = text;
    this.ignores.clear();
    text.split('\n').forEach((lineText, i) => {
      const m = /(?:\/\/|\/\*|<!--)\s*i18n-ignore\b:?\s*(.*?)\s*(?:\*\/|-->|$)/.exec(lineText.replace(/\r$/, ''));
      if (!m) return;
      const line = i + 1;
      if (!m[1]) {
        this.facts.hits.push({ rule: 'ignore-reason', level: 'error', file, line, message: 'i18n-ignore needs a reason: // i18n-ignore: <reason>' });
        return;
      }
      this.ignores.set(line, m[1]);
      // Chú thích đứng một mình áp dụng cho dòng ngay dưới.
      if (/^\s*(?:\/\/|\/\*|<!--)/.test(lineText)) this.ignores.set(line + 1, m[1]);
    });
  }
  line(pos: number): number {
    return lineAt(this.text, pos);
  }
  hit(rule: HardcodeHit['rule'], level: Level, pos: number, message: string): void {
    const line = this.line(pos);
    // Một literal có thể khớp nhiều luật (vừa ngoài ASCII vừa nằm trong textContent): báo một lần, giữ mức nặng nhất.
    const id = `${this.file}:${pos}:${rule}`;
    const before = this.seen.get(id);
    if (before) {
      if (level === 'error') before.level = level;
      return;
    }
    const h: HardcodeHit = { rule, level, file: this.file, line, message };
    this.seen.set(id, h);
    const reason = this.ignores.get(line);
    if (reason) this.facts.ignored.push(Object.assign(h, { reason }));
    else this.facts.hits.push(h);
  }
}

// ---------------------------------------------------------------- TypeScript

function unwrap(n: Node): Node {
  while (isParenthesizedExpression(n) || isAsExpression(n) || isNonNullExpression(n)) n = n.expression;
  return n;
}
function literalText(n: Node): string | null {
  return isStringLiteral(n) || isNoSubstitutionTemplateLiteral(n) ? n.text : null;
}
function calleeName(n: Node): string {
  if (!isCallExpression(n) && !isNewExpression(n)) return '';
  const e = n.expression;
  return isIdentifier(e) ? e.text : isPropertyAccessExpression(e) ? e.name.text : '';
}
const isT = (n: Node): boolean => isCallExpression(n) && calleeName(n) === 't';
const isPlus = (n: Node): boolean => isBinaryExpression(n) && n.operatorToken.kind === SyntaxKind.PlusToken;

function contains(n: Node, test: (n: Node) => boolean): boolean {
  return test(n) || n.forEachChild((c) => contains(c, test) || undefined) === true;
}
/** Các nhánh giá trị của biểu thức: a ? x : y, a ?? b, a || b. */
function branches(n: Node): Node[] {
  n = unwrap(n);
  if (isConditionalExpression(n)) return [...branches(n.whenTrue), ...branches(n.whenFalse)];
  if (isBinaryExpression(n) && [SyntaxKind.QuestionQuestionToken, SyntaxKind.BarBarToken, SyntaxKind.AmpersandAmpersandToken].includes(n.operatorToken.kind)) {
    return [...branches(n.left), ...branches(n.right)];
  }
  return [n];
}
/** Các mảnh của phép ghép chuỗi: literal tĩnh hoặc biểu thức. */
function pieces(n: Node): (string | Node)[] {
  n = unwrap(n);
  const lit = literalText(n);
  if (lit !== null) return [lit];
  if (isBinaryExpression(n) && isPlus(n)) return [...pieces(n.left), ...pieces(n.right)];
  if (isTemplateExpression(n)) return [n.head.text, ...n.templateSpans.flatMap((s) => [...pieces(s.expression), s.literal.text])];
  return [n];
}
function paramNames(arg: Node | undefined): string[] | null {
  if (!arg) return [];
  arg = unwrap(arg);
  if (!isObjectLiteralExpression(arg)) return null;
  const names: string[] = [];
  for (const p of arg.properties) {
    if (!isPropertyAssignment(p) && !isShorthandPropertyAssignment(p)) return null;
    if (!isIdentifier(p.name) && !isStringLiteral(p.name)) return null;
    names.push(p.name.text);
  }
  return names.sort();
}
function propName(n: Node): string {
  return isIdentifier(n) || isStringLiteral(n) ? n.text : '';
}

/** Hàm bọc t(): đối số thứ `key` là locale key, đối số thứ `params` (nếu biết) là tham số. */
interface Wrapper { key: number; params: number }

/** Suy các hàm bọc như setKey(el, key, params) hay button(key, ...) để kiểm cả lời gọi của chúng. */
function findWrappers(root: Node, out: Map<string, Wrapper[]>): void {
  const visit = (n: Node, name: string): void => {
    if (isFunctionDeclaration(n) || isMethodDeclaration(n) || isArrowFunction(n) || isFunctionExpression(n)) {
      const own = 'name' in n && n.name ? propName(n.name as Node) : name;
      const params = n.parameters.map((p) => propName(p.name));
      const index = (e: Node | undefined): number => (e && isIdentifier(e) ? params.indexOf(e.text) : -1);
      const inside = (x: Node): void => {
        let key = -1;
        let args = -1;
        if (isCallExpression(x) && isT(x)) { key = index(x.arguments[0]); args = index(x.arguments[1]); }
        else if (isShorthandPropertyAssignment(x) && Object.hasOwn(HELPER_KEY_FIELDS, propName(x.name))) key = index(x.name);
        else if (isPropertyAssignment(x) && Object.hasOwn(HELPER_KEY_FIELDS, propName(x.name))) key = index(x.initializer);
        if (own && own !== 't' && key >= 0) out.set(own, [...(out.get(own) ?? []), { key, params: args }]);
        x.forEachChild((c) => { inside(c); });
      };
      if (n.body) inside(n.body);
    }
    const next = (isVariableDeclaration(n) || isPropertyDeclaration(n) || isPropertyAssignment(n)) ? propName(n.name) : '';
    n.forEachChild((c) => { visit(c, next); });
  };
  visit(root, '');
}

function scanTypeScript(c: Collector, root: Node, wrappers: ReadonlyMap<string, readonly Wrapper[]>): void {
  const facts = c.facts;

  const recordKeyExpr = (expr: Node, params: string[] | null, via: 't' | 'field'): void => {
    for (const b of branches(expr)) {
      const line = c.line(b.getStart());
      const lit = literalText(b);
      if (lit !== null) {
        facts.uses.push({ key: lit, file: c.file, line, params, via });
        continue;
      }
      if (via === 'field') continue;
      const parts = pieces(b);
      const prefix = typeof parts[0] === 'string' ? parts[0] : '';
      const pattern = prefix.includes('.')
        ? new RegExp(`^${parts.map((p) => (typeof p === 'string' ? escapeRe(p) : '.+')).join('')}$`)
        : null;
      facts.dynamic.push({ file: c.file, line, code: b.getText().replace(/\s+/g, ' ').slice(0, 80), prefix, pattern });
    }
  };

  /** Chữ tĩnh chảy vào một chỗ hiển thị. */
  const checkSink = (expr: Node, sink: string, soft = false): void => {
    const html = HTML_SINKS.has(sink);
    if (html && contains(expr, isT)) c.hit('unsafe-html', 'error', expr.getStart(), `t() result flows into ${sink}; use the safe markup renderer`);
    for (const b of branches(expr)) {
      const parts = pieces(b);
      if (html) {
        const markup = parts.map((p) => (typeof p === 'string' ? p : '0')).join('');
        for (const h of htmlTexts(markup)) c.hit('hardcode', 'error', b.getStart(), `${sink}: ${h.what} ${quote(h.text)}`);
        continue;
      }
      for (const p of parts) {
        if (typeof p !== 'string') {
          for (const inner of branches(p)) if (inner !== p) checkSink(inner, sink, soft);
          continue;
        }
        if (!hasWord(p) || KEY_FORMAT.test(p)) continue;
        const sentence = /\s\S/.test(p.trim()) || /^\s*\p{Lu}/u.test(p);
        if (!sentence && (soft || NODE_LIST_CALLS.has(sink))) continue;
        c.hit('hardcode', sentence && !soft ? 'error' : 'warning', b.getStart(), `${sink}: ${quote(p)}`);
      }
    }
  };

  /** quiet: trong console.* (bỏ qua hết). dev: trong throw/new Error (chỉ bắt chữ ngoài ASCII). */
  const visit = (n: Node, quiet: boolean, dev: boolean, inConcat: boolean): void => {
    if (isImportDeclaration(n) || isLiteralTypeNode(n)) return;
    if (isCallExpression(n) && isPropertyAccessExpression(n.expression) && isIdentifier(n.expression.expression) && n.expression.expression.text === 'console') quiet = true;
    if (n.kind === SyntaxKind.ThrowStatement || (isNewExpression(n) && /(Error|Exception)$/.test(calleeName(n)))) dev = true;

    const chunk = literalText(n)
      ?? (n.kind === SyntaxKind.TemplateHead || n.kind === SyntaxKind.TemplateMiddle || n.kind === SyntaxKind.TemplateTail
        ? (n as Node & { text: string }).text : null);
    if (chunk !== null && !quiet) {
      if (NON_ASCII_LETTER.test(chunk)) c.hit('hardcode', 'error', n.getStart(), `non-ASCII text in code: ${quote(chunk)}`);
      else if (!dev && /^[A-Z][a-z]+(?:[ ,;:]+[A-Za-z][A-Za-z']*){2,}[.!?]?$/.test(chunk)) {
        c.hit('hardcode', 'warning', n.getStart(), `sentence-like literal: ${quote(chunk)}`);
      }
      if (/^[a-z][a-z0-9]*\.[A-Za-z0-9_.-]*$/.test(chunk) && expectedFile(chunk.endsWith('.') ? `${chunk}x` : chunk)) {
        facts.literals.push({ text: chunk, file: c.file, line: c.line(n.getStart()) });
      }
    }

    if (isCallExpression(n) || isNewExpression(n)) {
      const name = calleeName(n);
      const args = n.arguments ?? [];
      for (const w of wrappers.get(name) ?? []) {
        const a = args[w.key];
        if (a) recordKnown(a, w.params < 0 ? null : paramNames(args[w.params]));
      }
      if (isCallExpression(n) && (name === 't' || name === 'hasKey') && args[0]) {
        recordKeyExpr(args[0], name === 't' ? paramNames(args[1]) : null, 't');
      }
      if (!quiet && Object.hasOwn(TEXT_CALLS, name)) {
        const which = TEXT_CALLS[name];
        args.forEach((a, i) => { if (which === 'all' || which === i) checkSink(a, name); });
      }
      const attr = args[0] && literalText(unwrap(args[0]));
      if (name === 'setAttribute' && attr && TEXT_ATTRS.has(attr) && args[1]) checkSink(args[1], `setAttribute(${attr})`);
      if (name === 'join' && isCallExpression(n) && isPropertyAccessExpression(n.expression)) {
        const list = unwrap(n.expression.expression);
        if (isArrayLiteralExpression(list) && list.elements.filter((e) => contains(e, isT)).length > 1) {
          c.hit('fragments', 'error', n.getStart(), 'sentence assembled by joining several t() results');
        }
      }
    }
    if (isBinaryExpression(n) && (n.operatorToken.kind === SyntaxKind.EqualsToken || n.operatorToken.kind === SyntaxKind.PlusEqualsToken)) {
      const left = unwrap(n.left);
      const name = isPropertyAccessExpression(left) ? left.name.text : '';
      if (TEXT_PROPS.has(name)) checkSink(n.right, name);
      if (/Key$/.test(name) && !NON_LOCALE_KEY_FIELDS.has(name)) recordField(n.right);
    }
    if (isPropertyAssignment(n)) {
      const name = propName(n.name);
      if (TEXT_PROPS.has(name) || TEXT_ATTRS.has(name)) checkSink(n.initializer, name);
      else if (SOFT_TEXT_FIELDS.has(name)) checkSink(n.initializer, name, true);
      if (/Keys?$/.test(name) && !NON_LOCALE_KEY_FIELDS.has(name)) recordField(n.initializer);
      if (isStringLiteral(n.name)) facts.propNames.add(name);
    }
    if (isObjectLiteralExpression(n)) {
      const field = (f: string): Node | undefined => n.properties.find((p) => isPropertyAssignment(p) && propName(p.name) === f);
      for (const [keyField, paramsField] of Object.entries(HELPER_KEY_FIELDS)) {
        const k = field(keyField);
        if (!k || !isPropertyAssignment(k)) continue;
        const p = field(paramsField);
        const open = n.properties.some((x) => !isPropertyAssignment(x) || (x !== p && propName(x.name) === paramsField));
        recordKnown(k.initializer, p && isPropertyAssignment(p) ? paramNames(p.initializer) : open ? null : []);
      }
    }
    const concat = isPlus(n) || isTemplateExpression(n);
    if (concat && !inConcat && !quiet && !dev) {
      const parts = pieces(n);
      const calls = parts.filter((p) => typeof p !== 'string' && branches(p).some(isT)).length;
      if (calls > 1) c.hit('fragments', 'error', n.getStart(), 'sentence assembled from several t() results; use one key with placeholders');
      else if (calls === 1 && parts.some((p) => typeof p !== 'string' || /[\p{L}\p{N}:,.!?;()/-]/u.test(p)) && parts.length > 1
        && parts.some((p) => (typeof p === 'string' ? /\S/.test(p) : !branches(p).some(isT)))) {
        c.hit('fragments', 'warning', n.getStart(), 't() result glued to other text; prefer a placeholder inside the string');
      }
    }
    n.forEachChild((child) => { visit(child, quiet, dev, concat); });
  };
  /** Chỉ nhận literal có tiền tố trong bảng hợp đồng: tên hàm bọc/trường có thể trùng với thứ khác. */
  const recordKnown = (expr: Node, params: string[] | null): void => {
    for (const b of branches(expr)) {
      const lit = literalText(b);
      if (lit !== null && expectedFile(lit)) recordKeyExpr(b, params, 't');
      else if (lit === null && isTemplateExpression(b) && expectedFile(`${b.head.text}x`)) recordKeyExpr(b, params, 't');
    }
  };
  const recordField = (expr: Node): void => {
    const e = unwrap(expr);
    if (isArrayLiteralExpression(e)) { for (const x of e.elements) recordField(x); return; }
    for (const b of branches(e)) {
      const lit = literalText(b);
      if (lit !== null && expectedFile(lit)) recordKeyExpr(b, null, 'field');
    }
  };
  visit(root, false, false, false);
}

// ---------------------------------------------------------------- HTML, CSS

/** Chữ hiển thị trong một đoạn HTML: text node và thuộc tính đọc được. pos là vị trí trong đoạn. */
export function htmlTexts(html: string): { what: string; text: string; pos: number }[] {
  const out: { what: string; text: string; pos: number }[] = [];
  const blank = (s: string): string => s.replace(/[^\n]/g, ' ');
  const src = html
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi, (_m, open: string, _tag, body: string, close: string) => open + blank(body) + close);
  const token = /<[A-Za-z/!](?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+|</g;
  for (const m of src.matchAll(token)) {
    const s = m[0];
    if (!/^<[A-Za-z/!]/.test(s)) {
      const text = s.replace(/&[A-Za-z]+;|&#x?[0-9A-Fa-f]+;/g, ' ');
      if (/\p{L}/u.test(text)) out.push({ what: 'text node', text: text.trim(), pos: m.index + s.search(/\S/) });
      continue;
    }
    const attrs = [...s.matchAll(/([A-Za-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/g)]
      .map((a) => ({ name: (a[1] ?? '').toLowerCase(), value: a[2] ?? a[3] ?? a[4] ?? '', pos: m.index + a.index }));
    const get = (n: string): string => (attrs.find((a) => a.name === n)?.value ?? '').toLowerCase();
    const spokenMeta = /^<meta\b/i.test(s) && /description|title|site_name|image:alt|application-name/.test(get('name') || get('property'));
    const button = /^<input\b/i.test(s) && ['button', 'submit', 'reset'].includes(get('type'));
    for (const a of attrs) {
      if ((TEXT_ATTRS.has(a.name) || (a.name === 'content' && spokenMeta) || (a.name === 'value' && button)) && /\p{L}/u.test(a.value)) {
        out.push({ what: `attribute ${a.name}`, text: a.value, pos: a.pos });
      }
    }
  }
  return out;
}

function scanCss(c: Collector, css: string, offset = 0): void {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, (s) => ' '.repeat(s.length));
  for (const m of src.matchAll(/(?<![\w-])content\s*:\s*([^;}]*)/g)) {
    for (const s of (m[1] ?? '').matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g)) {
      const text = (s[1] ?? s[2] ?? '').replace(/\\[0-9A-Fa-f]{1,6}\s?/g, '');
      if (/\p{L}/u.test(text)) c.hit('hardcode', 'error', offset + m.index, `CSS content: ${quote(text)}`);
    }
  }
}

// ---------------------------------------------------------------- Cửa vào

export function scanSource(root: string): SourceFacts {
  const c = new Collector();
  const read = (p: string): string => readFileSync(join(root, p), 'utf8');
  const sources: { file: string; text: string }[] = listFiles(root, 'src', (p) => /\.[mc]?ts$/.test(p) && !/\.(test|spec|d)\.[mc]?ts$/.test(p))
    .map((file) => ({ file, text: read(file) }));

  let html = '';
  try { html = read('index.html'); } catch { /* chưa có index.html: check.ts vẫn chạy phần còn lại */ }
  if (html) {
    c.open('index.html', html);
    for (const h of htmlTexts(html)) c.hit('hardcode', 'error', h.pos, `HTML ${h.what}: ${quote(h.text)}`);
    for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)) scanCss(c, m[1] ?? '', m.index + m[0].indexOf('>') + 1);
    for (const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)) {
      // Giữ nguyên số dòng bằng cách đệm dòng trống phía trước.
      if (m[1]?.trim()) sources.push({ file: 'index.html', text: '\n'.repeat(lineAt(html, m.index + m[0].indexOf('>')) - 1) + m[1] });
    }
  }
  for (const file of listFiles(root, 'src', (p) => p.endsWith('.css'))) {
    const css = read(file);
    c.open(file, css);
    scanCss(c, css);
  }
  if (sources.length > 0) {
    const api = new API({ cwd: root });
    try {
      const trees = sources.map((s, i) => ({ ...s, ast: api.createSourceFile(join(root, s.file === 'index.html' ? `index.inline${i}.ts` : s.file), s.text).sourceFile }));
      const wrappers = new Map<string, Wrapper[]>();
      for (const s of trees) findWrappers(s.ast, wrappers);
      for (const s of trees) {
        c.open(s.file, s.text);
        scanTypeScript(c, s.ast, wrappers);
      }
    } finally {
      api.close();
    }
  }
  return c.facts;
}
