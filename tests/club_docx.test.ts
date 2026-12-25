/** Hồ sơ .docx gửi CLB: gói ZIP đúng, XML cân thẻ, ảnh có quan hệ và tệp, chữ có dấu còn nguyên. */
import { existsSync, readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { buildDocx, type Built, type Picture } from '../tools/clb/docx';
import { inline, parse, plain, type Block } from '../tools/clb/markdown';
import { unzip, zip } from '../tools/clb/zip';

/** Đầu PNG đủ để đọc kích thước. */
const png = (w: number, h: number): Buffer => {
  const b = Buffer.alloc(40);
  b.write('89504e470d0a1a0a0000000d49484452', 'hex');
  b.writeUInt32BE(w, 16);
  b.writeUInt32BE(h, 20);
  return b;
};
/** XML cân thẻ, thuộc tính đóng ngoặc, không có & hay < lạc. */
function wellFormed(xml: string): void {
  const open: string[] = [];
  const tag = /<(\/?)([\w:.-]+)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>|<\?xml [^>]*\?>|([^<]+)|(<)/g;
  let roots = 0;
  for (let m = tag.exec(xml); m; m = tag.exec(xml)) {
    if (m[6]) throw new Error(`thẻ lạ: ${xml.slice(m.index, m.index + 80)}`);
    const loose = (m[5] ?? m[3] ?? '').replace(/&(amp|lt|gt|quot);/g, '');
    if (loose.includes('&')) throw new Error(`dấu & lạc: ${loose.slice(0, 80)}`);
    if (!m[2]) continue;
    if (m[1]) { const was = open.pop(); if (was !== m[2]) throw new Error(`</${m[2]}> đóng <${was}>`); } else {
      if (!open.length) roots++;
      if (!m[4]) open.push(m[2]);
    }
  }
  expect(open).toEqual([]);
  expect(roots).toBe(1);
}
const texts = (xml: string): string => [...xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('');
/** Mọi điều phải đúng với bất kỳ .docx nào công cụ ghi ra. */
function check(built: Built): { doc: string; files: Map<string, Buffer> } {
  const files = unzip(built.file);
  for (const need of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/styles.xml', 'word/numbering.xml', 'word/_rels/document.xml.rels', 'docProps/core.xml']) expect(files.has(need), need).toBe(true);
  for (const [name, data] of files) if (/\.(xml|rels)$/.test(name)) wellFormed(data.toString('utf8'));
  const doc = files.get('word/document.xml')?.toString('utf8') ?? '';
  const rels = new Map([...(files.get('word/_rels/document.xml.rels')?.toString('utf8') ?? '').matchAll(/Id="(\w+)" Type="([^"]+)" Target="([^"]+)"/g)].map((m) => [m[1], { type: m[2], target: m[3] as string }]));
  for (const [, id] of doc.matchAll(/r:embed="(\w+)"/g)) {
    expect(rels.get(id)?.type).toMatch(/\/image$/);
    expect(files.has(`word/${rels.get(id)?.target}`), id).toBe(true);
  }
  for (const [, id] of doc.matchAll(/r:id="(\w+)"/g)) expect(rels.has(id), id).toBe(true);
  expect([...doc.matchAll(/r:embed=/g)]).toHaveLength(built.pictures);
  // Bảng: mỗi hàng đủ ô như lưới cột
  for (const [table] of doc.matchAll(/<w:tbl>.*?<\/w:tbl>/gs)) {
    const cols = [...table.matchAll(/<w:gridCol /g)].length;
    for (const row of table.split('<w:tr>').slice(1)) if ([...row.matchAll(/<w:tc>/g)].length !== cols) throw new Error(`hàng thiếu ô: ${texts(row).slice(0, 80)}`);
  }
  // Mục lục trỏ tới dấu trang có thật; mọi kiểu dùng tới đều được khai
  for (const [, a] of doc.matchAll(/w:anchor="([^"]+)"/g)) expect(doc).toContain(`w:name="${a}"`);
  const styles = files.get('word/styles.xml')?.toString('utf8') ?? '';
  for (const id of new Set([...doc.matchAll(/<w:(?:pStyle|rStyle|tblStyle) w:val="([^"]+)"/g)].map((m) => m[1]))) expect(styles, id).toContain(`w:styleId="${id}"`);
  return { doc, files };
}

const MD = `# Hồ sơ thử

> **Trạng thái:** Pending Review.

## 5.1. Đấu sĩ & "chiêu" <mới>

Chữ **đậm có \`mã\`**, *nghiêng*, [liên kết](https://hus.vnu.edu.vn/a_(b)?x=1&y=2), 2 * 3 * 4.
Dòng nối tiếp.

1. Một
2. Hai
   - lồng nhau

Đoạn chen giữa.

1. Đếm lại

**Cảnh \`pro.mic\`** · nhiệm vụ

| ID | Nguyên văn | Số |
|---|:---:|---:|
| \`a\` | Trái \\| phải<br>xuống dòng | 1 |
| b | thiếu ô |
| \\ | ượ ẫ ỷ Đ “” ▇ | 3 |

---

\`\`\`
<b> & khối mã
\`\`\`

<!-- BEGIN GENERATED -->

### II.1. Phần sinh ra

<!-- chú thích
nhiều dòng -->
`;
const pic = (neo: string, tep = 'a.png', more: Partial<Picture> = {}): Picture => ({ neo, tep, chu_thich: 'Phòng HAMIC “thử” & <ảnh>', rong_cm: 8, ...more });

describe('đọc Markdown', () => {
  it('ô bảng: vách có `\\`, xuống dòng, thiếu ô, dấu `\\` đơn', () => {
    const notes: string[] = [];
    const table = parse(MD, (s) => notes.push(s)).find((b): b is Extract<Block, { t: 'table' }> => b.t === 'table');
    expect(table?.rows.map((r) => r.map(plain))).toEqual([['a', 'Trái | phải xuống dòng', '1'], ['b', 'thiếu ô', ''], ['\\', 'ượ ẫ ỷ Đ “” ▇', '3']]);
    expect(table?.align).toEqual(['left', 'center', 'right']);
    expect(notes).toHaveLength(1);
  });
  it('đậm, nghiêng, mã lồng nhau; dấu * rời là chữ', () => {
    expect(inline('**đậm `x*y`** và *ng* 2 * 3')).toEqual([{ b: true, text: 'đậm ' }, { b: true, code: true, text: 'x*y' }, { text: ' và ' }, { i: true, text: 'ng' }, { text: ' 2 * 3' }]);
  });
  it('danh sách mới thì đếm lại, chú thích HTML bị bỏ', () => {
    const items = parse(MD).filter((b) => b.t === 'item');
    expect(items.map((b) => [b.ordered, b.level, b.list])).toEqual([[true, 0, 1], [true, 0, 1], [false, 1, 1], [true, 0, 2]]);
    expect(JSON.stringify(parse(MD))).not.toContain('nhiều dòng');
  });
});

describe('ZIP', () => {
  it('ghi rồi đọc lại y nguyên; hỏng một byte thì báo', () => {
    const files = [{ name: 'chữ/có dấu.txt', data: Buffer.from('Đấu '.repeat(500)) }, { name: 'ngắn', data: Buffer.from('x') }, { name: 'nén sẵn', data: deflateSync(Buffer.from('abc')) }];
    const z = zip(files);
    expect([...unzip(z)].map(([name, data]) => ({ name, data }))).toEqual(files);
    const at = z.indexOf('ngắn') + Buffer.byteLength('ngắn');
    z[at] = (z[at] as number) ^ 1;
    expect(() => unzip(z)).toThrow(/CRC/);
  });
});

describe('dựng docx', () => {
  const pictures = [pic('5.1'), pic('5.1', 'b.png', { tam: true }), pic('Cảnh pro.mic'), pic('II.1', 'cao.png', { rong_cm: 20 }), pic('Không có mục này'), pic('5.1', 'mat.png')];
  const sizes: Record<string, Buffer> = { 'a.png': png(1440, 810), 'b.png': png(1440, 810), 'cao.png': png(100, 400) };
  const built = buildDocx(parse(MD), pictures, (p) => sizes[p] ?? null);
  const { doc, files } = check(built);

  it('chữ có dấu và ký tự đặc biệt còn nguyên', () => {
    const all = texts(doc);
    for (const s of ['Đấu sĩ &amp; &quot;chiêu&quot; &lt;mới&gt;', 'ượ ẫ ỷ Đ “” ▇', 'Trái | phải', '2 * 3 * 4', '&lt;b&gt; &amp; khối mã', 'Hình 1. Phòng HAMIC “thử” &amp; &lt;ảnh&gt;']) expect(all).toContain(s);
  });
  it('ảnh: sau đúng tiêu đề, đánh số theo thứ tự, giữ tỉ lệ, vừa trang; thiếu thì cảnh báo', () => {
    expect(built).toMatchObject({ pictures: 4, temporary: 1 });
    expect(built.warnings).toEqual([expect.stringContaining('Không có mục này'), expect.stringContaining('mat.png')]);
    expect([...files.keys()].filter((f) => f.startsWith('word/media/'))).toHaveLength(3); // ảnh dùng hai lần chỉ lưu một
    expect(texts(doc)).toMatch(/Hình 1\..*Hình 2\..*Hình 3\..*Hình 4\./);
    const ext = [...doc.matchAll(/<wp:extent cx="(\d+)" cy="(\d+)"/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
    expect(ext[0]).toEqual([8 * 360_000, 4.5 * 360_000]);
    const last = ext.at(-1) as readonly [number, number];
    expect(last[1] / last[0]).toBeCloseTo(4, 3);
    expect(last[1]).toBeLessThan(17.5 * 360_000);
  });
  it('mục lục, đầu bảng lặp lại, trang dọc rồi ngang, không tên người', () => {
    expect(doc).toContain('TOC \\o "1-3"');
    expect(doc).toContain('<w:tblHeader/>');
    expect([...doc.matchAll(/<w:pgSz w:w="(\d+)"/g)].map((m) => m[1])).toEqual(['11906', '16838']);
    expect(files.get('docProps/core.xml')?.toString()).toContain('<dc:creator>HUS: PARADOX</dc:creator>');
  });
});

describe.skipIf(!existsSync('HUS_PARADOX_Bao_cao_CLB_v4.md'))('hồ sơ thật', () => {
  it('dựng được trọn, không sót hàng bảng nào, không có đường dẫn máy cá nhân', () => {
    const md = readFileSync('HUS_PARADOX_Bao_cao_CLB_v4.md', 'utf8');
    const { anh } = JSON.parse(readFileSync('docs/clb/anh.json', 'utf8')) as { anh: Picture[] };
    const notes: string[] = [];
    const built = buildDocx(parse(md, (s) => notes.push(s)), anh, () => png(1440, 810));
    const { doc, files } = check(built);
    expect(notes).toEqual([]);
    const rows = [...doc.matchAll(/<w:pStyle w:val="Bang"\/>.*?<\/w:tr>/gs)].length;
    expect(rows).toBe(md.split(/\r?\n/).filter((l, i, a) => l.startsWith('|') && !/^\|[-:|]+\|$/.test(l) && !/^\|[-:|]+\|$/.test(a[i + 1] ?? '')).length);
    for (const [name, data] of files) if (/xml|rels/.test(name)) expect(data.toString('utf8'), name).not.toMatch(/[A-Z]:[\\/]+Users/i);
  }, 60_000);
});
