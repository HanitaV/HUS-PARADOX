/**
 * Đo dung lượng bộ skill nội bộ và ƯỚC LƯỢNG token.
 *   npx tsx tools/measure-skills.ts            in bảng Markdown
 *   npx tsx tools/measure-skills.ts --write    in và ghi vào .claude/skills/README.md, giữa hai mốc <!-- do-token --> … <!-- /do-token -->
 *
 * token ≈ làm tròn lên (số ký tự Unicode NFC / 3,2). Đây là ước lượng, KHÔNG phải số đo từ tokenizer thật:
 * tỷ lệ thật đổi theo model, theo mật độ dấu tiếng Việt và theo phần mã trong tệp.
 * Thoát 1 khi một skill thiếu frontmatter, name lệch tên thư mục, hoặc description không mở đầu bằng "Dùng khi".
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHARS_PER_TOKEN = 3.2;
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '.claude', 'skills');
const readme = join(root, 'README.md');

interface Size { lines: number; chars: number }
interface Row { name: string; always: number; main: Size; extra: Size; files: string[] }

const sizeOf = (text: string): Size => ({ lines: text.replace(/\n$/, '').split('\n').length, chars: [...text.normalize('NFC')].length });
const add = (a: Size, b: Size): Size => ({ lines: a.lines + b.lines, chars: a.chars + b.chars });
const tokens = (chars: number): number => Math.ceil(chars / CHARS_PER_TOKEN);
const read = (path: string): string => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const vi = (n: number): string => n.toLocaleString('vi-VN');

const problems: string[] = [];

function measure(name: string): Row {
  const dir = join(root, name);
  const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => relative(dir, join(f.parentPath, f.name)).replace(/\\/g, '/')).sort();
  if (!files.includes('SKILL.md')) {
    problems.push(`${name}: không có SKILL.md`);
    return { name, always: 0, main: { lines: 0, chars: 0 }, extra: { lines: 0, chars: 0 }, files };
  }
  const text = read(join(dir, 'SKILL.md'));
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
  const field = (key: string): string => new RegExp(`^${key}: *(.+)$`, 'm').exec(front)?.[1]?.trim() ?? '';
  const id = field('name');
  const description = field('description');
  if (id !== name) problems.push(`${name}: name "${id}" lệch tên thư mục`);
  if (!description.startsWith('Dùng khi')) problems.push(`${name}: description phải mở đầu bằng "Dùng khi"`);
  const extras = files.filter((f) => f !== 'SKILL.md');
  return {
    name,
    always: sizeOf(`${id}: ${description}`).chars,
    main: sizeOf(text),
    extra: extras.map((f) => sizeOf(read(join(dir, f)))).reduce(add, { lines: 0, chars: 0 }),
    files: extras,
  };
}

const rows = readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => measure(d.name)).sort((a, b) => (a.name < b.name ? -1 : 1));
const sum = (pick: (r: Row) => number): number => rows.reduce((n, r) => n + pick(r), 0);
// Tổng token = tổng các dòng đã làm tròn, để cộng tay theo cột vẫn khớp
const cells = (r: Row): number[] => [r.always, tokens(r.always), r.main.lines, r.main.chars, tokens(r.main.chars), r.extra.lines, r.extra.chars, tokens(r.extra.chars), tokens(r.main.chars) + tokens(r.extra.chars)];
const line = (name: string, v: number[]): string => `| ${name} | ${v.map(vi).join(' | ')} |`;

const table = [
  '| Skill | Luôn nạp: ký tự | ≈ token | SKILL.md: dòng | ký tự | ≈ token | Tệp phụ: dòng | ký tự | ≈ token | Nạp hết khi dùng ≈ token |',
  '|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|',
  ...rows.map((r) => line(`\`${r.name}\``, cells(r))),
  line(`**Tổng ${rows.length} skill**`, cells(rows[0] as Row).map((_, i) => sum((r) => cells(r)[i] as number))),
].join('\n');

console.log(table);
console.log(`\nƯỚC LƯỢNG: token ≈ ký tự / ${vi(CHARS_PER_TOKEN)}, làm tròn lên. Không phải số đo từ tokenizer thật.`);
if (process.argv.includes('--write')) {
  const text = read(readme);
  const next = text.replace(/(<!-- do-token -->\n)[\s\S]*?(<!-- \/do-token -->)/, (_, open: string, close: string) => `${open}${table}\n${close}`);
  if (!/<!-- do-token -->\n[\s\S]*?<!-- \/do-token -->/.test(text)) problems.push('README.md: thiếu mốc <!-- do-token --> … <!-- /do-token -->');
  else if (next !== text) writeFileSync(readme, next);
}
for (const p of problems) console.error(`LỖI ${p}`);
process.exitCode = problems.length ? 1 : 0;
