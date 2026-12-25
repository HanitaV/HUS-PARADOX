/**
 * Khuôn toán của Trang Riêng, dựng bằng DOM + lưới CSS (không MathML, xem docs/design/tuyet_ky_nhot.md §3.7).
 * Chuỗi trong locales chứa thẻ ⟨tên ô;ô⟩, lồng nhau được:
 *   ⟨mt a;b;c;d⟩ ma trận 2×2 · ⟨vt x;y⟩ cột · ⟨fr tử;mẫu⟩ · ⟨sup 2⟩ · ⟨int dưới;trên⟩ · ⟨lim biến;tới⟩
 *   ⟨tb cột1;cột2;hàng1;hàng2;a;b;c;d⟩ bảng 2×2 có tên hàng, cột
 * Chữ cái đứng một mình, và các tích hai chữ trong công thức nhắc (ax, bc…), là biến, in nghiêng. Phần nhìn luôn aria-hidden; câu đọc nằm ở a11y.nhot.*.
 */
import { h } from './dom';

export type Frac = readonly [num: number, den: number];

/** Dấu âm rộng bằng chữ số, không phải gạch nối. */
export const num = (n: number): string => (n < 0 ? `−${-n}` : String(n));
export const fracMarkup = ([n, d]: Frac): string => (d === 1 ? num(n) : `${n < 0 ? '−' : ''}⟨fr ${Math.abs(n)};${d}⟩`);

/** Đa thức theo x: [hệ số, bậc]… → "2x² − 5x + 3", bỏ hạng tử 0 và hệ số 1. */
export function poly(terms: readonly (readonly [coef: number, pow: number])[]): string {
  let out = '';
  for (const [c, p] of terms) {
    if (c === 0) continue;
    const a = Math.abs(c);
    const body = p === 0 ? String(a) : `${a === 1 ? '' : a}x${p > 1 ? `⟨sup ${p}⟩` : ''}`;
    out += out ? ` ${c < 0 ? '−' : '+'} ${body}` : `${c < 0 ? '−' : ''}${body}`;
  }
  return out || '0';
}

/** Tách theo dấu chấm phẩy ở lớp ngoài cùng. */
function args(s: string): string[] {
  const out = [''];
  let depth = 0;
  for (const c of s) {
    if (c === '⟨') depth++;
    if (c === '⟩') depth--;
    if (c === ';' && depth === 0) out.push('');
    else out[out.length - 1] += c;
  }
  return out;
}

function words(text: string): Node[] {
  return text.split(/(?<![\p{L}])(ax|bx|by|ad|bc|ak|dx|[A-Za-z])(?![\p{L}])/u).flatMap((part, i): Node[] => {
    if (!part) return [];
    if (i % 2 === 0) return [document.createTextNode(part)];
    const v = h('var');
    v.textContent = part;
    return [v];
  });
}

const cell = (s: string, cls = ''): HTMLElement => h('span', { cls }, ...parse(s));
const TAGS: Record<string, (a: string[]) => HTMLElement> = {
  mt: (a) => h('span', { cls: 'm-mat' }, ...a.map((x) => cell(x))),
  vt: (a) => h('span', { cls: 'm-mat col' }, ...a.map((x) => cell(x))),
  fr: ([n = '', d = '']) => h('span', { cls: 'm-frac' }, cell(n), cell(d)),
  sup: ([x = '']) => h('sup', {}, ...parse(x)),
  int: ([lo = '', hi = '']) => h('span', { cls: 'm-int' }, cell('∫', 'sign'), h('span', { cls: 'ends' }, cell(hi), cell(lo))),
  lim: ([v = '', to = '']) => h('span', { cls: 'm-lim' }, cell('lim'), cell(`${v} → ${to}`, 'under')),
  tb: ([c1 = '', c2 = '', r1 = '', r2 = '', ...n]) => h('span', { cls: 'm-table' }, cell(''), cell(c1), cell(c2), cell(r1), cell(n[0] ?? ''), cell(n[1] ?? ''), cell(r2), cell(n[2] ?? ''), cell(n[3] ?? '')),
};

export function parse(s: string): Node[] {
  const out: Node[] = [];
  let i = 0;
  while (i < s.length) {
    const at = s.indexOf('⟨', i);
    if (at < 0) { out.push(...words(s.slice(i))); break; }
    out.push(...words(s.slice(i, at)));
    let depth = 0;
    let end = at;
    do { const c = s[end++]; if (c === '⟨') depth++; else if (c === '⟩') depth--; } while (depth > 0 && end < s.length);
    const body = s.slice(at + 1, end - 1);
    const sp = body.indexOf(' ');
    const make = TAGS[body.slice(0, sp)];
    out.push(...(make ? [make(args(body.slice(sp + 1)))] : words(body)));
    i = end;
  }
  return out;
}

export function setMath(el: HTMLElement, text: string): void { el.replaceChildren(...parse(text)); }
