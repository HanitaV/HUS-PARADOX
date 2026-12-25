/** Đọc phần Markdown mà hồ sơ CLB thực sự dùng. Không phải bộ CommonMark đầy đủ. */
export interface Span { text: string; b?: boolean; i?: boolean; code?: boolean; href?: string; br?: boolean }
export type Align = 'left' | 'center' | 'right';
export type Block =
  | { t: 'heading'; level: number; spans: Span[] }
  | { t: 'para'; spans: Span[] }
  | { t: 'quote'; spans: Span[] }
  /** `list`: số của danh sách, để mỗi danh sách có thứ tự đếm lại từ `start`. */
  | { t: 'item'; ordered: boolean; level: number; list: number; start: number; spans: Span[] }
  | { t: 'table'; head: Span[][]; rows: Span[][][]; align: Align[] }
  | { t: 'code'; lines: string[] }
  | { t: 'rule' }
  /** Mốc bắt đầu phần sinh tự động. */
  | { t: 'generated' };

export const plain = (spans: readonly Span[]): string => spans.map((s) => (s.br ? ' ' : s.text)).join('');
const PUNCT = /[!-/:-@[-`{-~]/;

/** Vị trí của `mark` từ `from`, bỏ qua đoạn mã và ký tự có `\`. */
function closer(s: string, mark: string, from: number): number {
  for (let i = from; i < s.length; i++) {
    if (s[i] === '\\') { i++; continue; }
    if (s[i] === '`') { const e = s.indexOf('`', i + 1); if (e > 0) { i = e; continue; } }
    if (!s.startsWith(mark, i)) continue;
    if (mark === '*' && s[i + 1] === '*') { i++; continue; }
    if (i > from && !/\s/.test(s[i - 1] as string)) return i;
  }
  return -1;
}
export function inline(s: string, style: Omit<Span, 'text'> = {}): Span[] {
  const out: Span[] = [];
  let buf = '';
  const flush = (): void => { if (buf) out.push({ ...style, text: buf }); buf = ''; };
  for (let i = 0; i < s.length;) {
    const c = s[i] as string;
    const rest = s.slice(i, i + 6);
    if (c === '\\' && PUNCT.test(s[i + 1] ?? '')) { buf += s[i + 1]; i += 2; continue; }
    if (c === '`') {
      const run = /^`+/.exec(s.slice(i))?.[0] as string;
      const e = s.indexOf(run, i + run.length);
      if (e > 0) { flush(); out.push({ ...style, code: true, text: s.slice(i + run.length, e).replace(/^ (.*[^ ].*) $/, '$1') }); i = e + run.length; continue; }
      buf += run; i += run.length; continue;
    }
    const br = /^<br\s*\/?>/i.exec(rest);
    if (br) { flush(); out.push({ ...style, text: '', br: true }); i += br[0].length; continue; }
    if (c === '[' || (c === '!' && s[i + 1] === '[')) {
      const m = /^!?\[((?:\\.|[^\]\\])*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/.exec(s.slice(i));
      if (m) { flush(); out.push(...inline(m[1] as string, c === '!' ? style : { ...style, href: m[2] as string })); i += m[0].length; continue; }
    }
    if (c === '*') {
      const mark = s[i + 1] === '*' ? '**' : '*';
      const at = i + mark.length;
      const e = /\S/.test(s[at] ?? ' ') ? closer(s, mark, at) : -1;
      if (e > 0) { flush(); out.push(...inline(s.slice(at, e), { ...style, ...(mark === '**' ? { b: true } : { i: true }) })); i = e + mark.length; continue; }
      buf += mark; i = at; continue;
    }
    buf += c; i++;
  }
  flush();
  return out;
}
/** Tách ô: `\|` là chữ, không phải vách ô. */
function cells(line: string): string[] {
  const out = [''];
  const s = line.trim().replace(/^\|/, '');
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') { out[out.length - 1] += '\\|'; i++; } else if (s[i] === '|') out.push(''); else out[out.length - 1] += s[i] as string;
  }
  if (/(^|[^\\])\|$/.test(s)) out.pop();
  // Trong đoạn mã, `\|` của bảng cũng chỉ là `|`.
  return out.map((c) => c.trim().replace(/`[^`]*`/g, (m) => m.replaceAll('\\|', '|')));
}
const SPLIT = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const ITEM = /^(\s*)([-*+]|(\d+)[.)])\s+(.*)$/;

export function parse(md: string, warn: (s: string) => void = () => undefined): Block[] {
  const lines = md.replace(/^\uFEFF/, '').normalize('NFC').split(/\r?\n/);
  const out: Block[] = [];
  let list = 0;
  let inList = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] as string;
    const next = lines[i + 1] ?? '';
    if (!line.trim()) continue;
    const item = ITEM.exec(line);
    if (!item) inList = false;
    if (/^\s*<!--/.test(line)) {
      if (/BEGIN GENERATED/.test(line)) out.push({ t: 'generated' });
      while (!(lines[i] ?? '-->').includes('-->')) i++;
      continue;
    }
    const fence = /^\s*(```+|~~~+)/.exec(line)?.[1];
    if (fence) {
      const code: string[] = [];
      while (++i < lines.length && !(lines[i] as string).trim().startsWith(fence)) code.push(lines[i] as string);
      out.push({ t: 'code', lines: code });
      continue;
    }
    const h = /^(#{1,6})\s+(.*?)\s*#*$/.exec(line);
    if (h) { out.push({ t: 'heading', level: (h[1] as string).length, spans: inline(h[2] as string) }); continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push({ t: 'rule' }); continue; }
    if (line.includes('|') && SPLIT.test(next) && next.includes('-') && next.includes('|')) {
      const head = cells(line);
      const align = cells(next).map((c): Align => (/^:.*:$/.test(c) ? 'center' : /:$/.test(c) ? 'right' : 'left'));
      const rows: Span[][][] = [];
      for (i += 2; i < lines.length && /^\s*\|/.test(lines[i] as string); i++) {
        const row = cells(lines[i] as string);
        if (row.length !== head.length) warn(`dòng ${i + 1}: hàng có ${row.length} ô, đầu bảng có ${head.length}`);
        // Thừa ô thì dồn vào ô cuối, không bỏ chữ nào.
        if (row.length > head.length) row.splice(head.length - 1, Infinity, row.slice(head.length - 1).join(' | '));
        rows.push(head.map((_, k) => inline(row[k] ?? '')));
      }
      i--;
      out.push({ t: 'table', head: head.map((c) => inline(c)), rows, align });
      continue;
    }
    /** Gom các dòng nối tiếp của cùng một đoạn. Hai dấu cách cuối dòng là ngắt dòng. */
    const gather = (first: string, strip: (s: string) => string | null): Span[] => {
      let text = first;
      for (; i + 1 < lines.length; i++) {
        const more = strip(lines[i + 1] as string);
        if (more === null || !more.trim()) break;
        text = / {2,}$/.test(text) ? `${text.trimEnd()}<br>${more.trim()}` : `${text.trimEnd()} ${more.trim()}`;
      }
      return inline(text.trim());
    };
    const lazy = (s: string): string | null => (ITEM.test(s) || /^\s*(#{1,6}\s|>|\||<!--|```|~~~)/.test(s) ? null : s);
    if (/^\s*>/.test(line)) {
      const un = (s: string): string => s.replace(/^\s*>\s?/, '');
      out.push({ t: 'quote', spans: inline(un(line)) }); // mỗi dòng `>` một đoạn: hồ sơ viết mỗi dòng một ý
      continue;
    }
    if (item) {
      if (!inList) list++;
      inList = true;
      out.push({ t: 'item', ordered: !!item[3], level: Math.min(8, Math.floor((item[1] as string).replaceAll('\t', '    ').length / 2)), list, start: Number(item[3] ?? 1), spans: gather(item[4] as string, lazy) });
      continue;
    }
    out.push({ t: 'para', spans: gather(line, lazy) });
  }
  return out;
}
