/**
 * Quét JSON để biết vị trí token và key trùng trong cùng tệp (JSON.parse lặng lẽ bỏ key trước).
 * Chỉ gọi sau khi JSON.parse đã xác nhận cú pháp.
 */
export interface TopEntry { key: string; valueStart: number; valueEnd: number; line: number }

const STRING_END = /"(?:[^"\\]|\\.)*"/y;

export function lineAt(text: string, pos: number): number {
  let line = 1;
  for (let i = text.indexOf('\n'); i !== -1 && i < pos; i = text.indexOf('\n', i + 1)) line++;
  return line;
}

/** Mọi cặp key/value ở tầng ngoài cùng, kể cả key lặp, theo đúng thứ tự trong tệp. */
export function topLevelEntries(raw: string): TopEntry[] {
  const out: TopEntry[] = [];
  let depth = 0;
  let key: { text: string; pos: number } | null = null;
  let valueStart = -1;
  let lastEnd = -1;
  const flush = (): void => {
    if (key && valueStart >= 0) out.push({ key: key.text, valueStart, valueEnd: lastEnd, line: lineAt(raw, key.pos) });
    key = null;
    valueStart = -1;
  };
  for (let i = 0; i < raw.length; ) {
    const c = raw[i] as string;
    if (/[\s\uFEFF]/.test(c)) { i++; continue; }
    if (depth === 1 && c === ':') { i++; continue; }
    if (depth === 1 && c === ',') { flush(); i++; continue; }
    if (depth === 1 && c === '}') { flush(); depth--; i++; continue; }
    const start = i;
    if (c === '"') {
      STRING_END.lastIndex = i;
      const m = STRING_END.exec(raw);
      if (!m) break;
      i += m[0].length;
      if (depth === 1 && !key) { key = { text: JSON.parse(m[0]) as string, pos: start }; continue; }
    } else {
      if (c === '{' || c === '[') depth++;
      else if (c === '}' || c === ']') depth--;
      i++;
      if (start === 0 || (depth === 1 && !key && c === '{')) continue;
    }
    if (key) {
      if (valueStart < 0) valueStart = start;
      lastEnd = i;
    }
  }
  return out;
}
