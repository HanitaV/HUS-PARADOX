/** Khối Markdown + ảnh → các tệp của .docx (WordprocessingML). Không phụ thuộc thư viện nào. */
import { plain, type Align, type Block, type Span } from './markdown';
import { zip, type ZipFile } from './zip';

/** Một ảnh: `neo` là văn bản tiêu đề, hoặc phần mã đứng đầu tiêu đề (`5.1`, `II.2`, `Phần V`), hoặc `Cảnh pro.mic`. */
export interface Picture { neo: string; tep: string; chu_thich: string; rong_cm: number; tam?: boolean }
export interface Built { file: Buffer; pictures: number; temporary: number; pages: number; warnings: string[] }

const CM = 567; // twip
const EMU = 360_000;
/** Lề 2 cm; phần sinh tự động nằm ngang vì bảng có tới 9 cột. */
const PORTRAIT = { w: 11906, h: 16838, text: 17 * CM, tall: 25 * CM };
const LANDSCAPE = { w: 16838, h: 11906, text: 26.7 * CM, tall: 17.5 * CM };
type Page = typeof PORTRAIT;

export const esc = (s: string): string => s
  // eslint-disable-next-line no-control-regex
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const key = (s: string): string => s.normalize('NFC').replace(/[`*]/g, '').replace(/\s+/g, ' ').trim();

export function pngSize(b: Uint8Array): { w: number; h: number } {
  const v = Buffer.from(b.buffer, b.byteOffset, b.byteLength);
  if (v.length < 24 || v.readUInt32BE(0) !== 0x89504e47) throw new Error('không phải PNG');
  return { w: v.readUInt32BE(16), h: v.readUInt32BE(20) };
}

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

function styles(): string {
  const heading = (n: number, size: number, color: string, before: number): string =>
    `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${before}" w:after="100"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr></w:style>`;
  const para = (id: string, name: string, pPr: string, rPr = ''): string =>
    `<w:style w:type="paragraph" w:customStyle="1" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:pPr>${pPr}</w:pPr><w:rPr>${rPr}</w:rPr></w:style>`;
  const toc = [1, 2, 3].map((n) => `<w:style w:type="paragraph" w:styleId="TOC${n}"><w:name w:val="toc ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="39"/><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${PORTRAIT.text}"/></w:tabs><w:spacing w:before="0" w:after="30"/><w:ind w:left="${(n - 1) * 280}"/></w:pPr>${n === 1 ? '<w:rPr><w:b/></w:rPr>' : ''}</w:style>`).join('');
  const line = (side: string): string => `<w:${side} w:val="single" w:sz="4" w:space="0" w:color="A6A6A6"/>`;
  return `${XML}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="vi-VN" w:eastAsia="vi-VN" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
    + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
    + '<w:style w:type="character" w:default="1" w:styleId="DefaultParagraphFont"><w:name w:val="Default Paragraph Font"/></w:style>'
    + '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="70" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>'
    + heading(1, 36, 'A3161B', 360) + heading(2, 28, '1F2A5A', 320) + heading(3, 24, '1F2A5A', 260) + heading(4, 21, '444444', 220) + toc
    + para('MucLuc', 'Mục lục', '<w:keepNext/><w:spacing w:before="240" w:after="100"/>', '<w:b/><w:color w:val="A3161B"/><w:sz w:val="28"/>')
    + para('Canh', 'Tên cảnh', '<w:keepNext/><w:spacing w:before="200" w:after="80"/>')
    + para('Bang', 'Chữ trong bảng', '<w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/>', '<w:sz w:val="16"/><w:szCs w:val="16"/>')
    + para('DauBang', 'Đầu bảng', '<w:keepNext/><w:spacing w:before="30" w:after="30" w:line="240" w:lineRule="auto"/>', '<w:b/><w:sz w:val="16"/><w:szCs w:val="16"/>')
    + para('TrichDan', 'Trích dẫn', '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="A3161B"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="F7F1E6"/><w:ind w:left="240"/>')
    + para('DanhSach', 'Mục danh sách', '<w:spacing w:after="60"/>')
    + para('KhoiMa', 'Khối mã', '<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/>', '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="18"/>')
    + para('Anh', 'Ảnh', '<w:keepNext/><w:keepLines/><w:spacing w:before="100" w:after="40" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>')
    + para('ChuThich', 'Chú thích ảnh', '<w:keepLines/><w:spacing w:after="160" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>', '<w:i/><w:color w:val="555555"/><w:sz w:val="18"/><w:szCs w:val="18"/>')
    + para('Het', 'Sau bảng', '<w:spacing w:after="0" w:line="160" w:lineRule="exact"/>', '<w:sz w:val="8"/>')
    + '<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0"/><w:jc w:val="center"/></w:pPr><w:rPr><w:color w:val="666666"/><w:sz w:val="17"/></w:rPr></w:style>'
    + '<w:style w:type="character" w:customStyle="1" w:styleId="Ma"><w:name w:val="Mã"/><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:noProof/><w:color w:val="3B4A7A"/></w:rPr></w:style>'
    + '<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="0B5394"/><w:u w:val="single"/></w:rPr></w:style>'
    + `<w:style w:type="table" w:customStyle="1" w:styleId="BangVien"><w:name w:val="Bảng viền"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(line).join('')}</w:tblBorders></w:tblPr><w:tblStylePr w:type="firstRow"><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="E9ECF5"/></w:tcPr></w:tblStylePr></w:style></w:styles>`;
}

const run = (text: string, rPr = ''): string => `<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
const para = (style: string, body: string, extra = ''): string => `<w:p>${style || extra ? `<w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${extra}</w:pPr>` : ''}${body}</w:p>`;
const field = (code: string, shown: string): string => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${code} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>${shown}</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
const spans = (list: readonly Span[], link: (href: string) => string): string => list.map((s) => {
  if (s.br) return '<w:r><w:br/></w:r>';
  // Đúng thứ tự phần tử trong rPr của lược đồ: rStyle, b, i.
  const rPr = (s.code ? '<w:rStyle w:val="Ma"/>' : s.href ? '<w:rStyle w:val="Hyperlink"/>' : '') + (s.b ? '<w:b/>' : '') + (s.i ? '<w:i/>' : '');
  const r = run(s.text, rPr);
  return s.href && /^(https?:|mailto:)/.test(s.href) ? `<w:hyperlink r:id="${link(s.href)}">${r}</w:hyperlink>` : r;
}).join('');

/** Bề rộng cột theo độ dài chữ của MỌI bảng cùng đầu cột, để các bảng cùng loại thẳng hàng nhau. */
function widths(tables: Extract<Block, { t: 'table' }>[]): Map<string, number[]> {
  const seen = new Map<string, { sum: number; n: number; word: number }[]>();
  for (const t of tables) {
    const id = t.head.map(plain).join('|');
    const cols = seen.get(id) ?? t.head.map((h) => ({ sum: 0, n: 0, word: Math.max(...plain(h).split(/\s/).map((w) => w.length)) }));
    for (const row of t.rows) row.forEach((c, k) => {
      const col = cols[k];
      const text = plain(c);
      if (!col || !text) return;
      col.sum += Math.min(text.length, 260);
      col.n++;
      col.word = Math.max(col.word, ...text.split(/[\s/]/).map((w) => Math.min(w.length, 18)));
    });
    seen.set(id, cols);
  }
  const out = new Map<string, number[]>();
  for (const [id, cols] of seen) {
    const names = id.split('|');
    const w = cols.map((c, k) => (names[k] === 'Ý kiến CLB' ? 22 : Math.max(c.word * 1.15 + 1, Math.min(70, (/^Nguyên văn/.test(names[k] ?? '') ? 5 : 3.2) * Math.sqrt(c.n ? c.sum / c.n : 1)), 8)));
    const total = w.reduce((a, b) => a + b, 0);
    out.set(id, w.map((x) => x / total));
  }
  return out;
}

export function buildDocx(blocks: readonly Block[], pictures: readonly Picture[], read: (path: string) => Uint8Array | null, now = new Date()): Built {
  const warnings: string[] = [];
  const rels: string[] = [];
  const rel = (type: string, target: string, external = false): string => {
    rels.push(`<Relationship Id="rId${rels.length + 1}" Type="${REL}/${type}" Target="${esc(target)}"${external ? ' TargetMode="External"' : ''}/>`);
    return `rId${rels.length}`;
  };
  rel('styles', 'styles.xml'); rel('numbering', 'numbering.xml'); rel('settings', 'settings.xml'); rel('fontTable', 'fontTable.xml');
  const footer = rel('footer', 'footer1.xml');
  const links = new Map<string, string>();
  const link = (href: string): string => { const id = links.get(href) ?? rel('hyperlink', href, true); links.set(href, id); return id; };

  // ---- Ảnh: neo vào đúng một khối
  const anchors = blocks.map((b) => (b.t === 'heading' ? key(plain(b.spans)) : b.t === 'para' ? /^Cảnh [\w.]+(?!.*\(tiếp\))/.exec(key(plain(b.spans)))?.[0] ?? '' : ''));
  const find = (neo: string): number => {
    const want = key(neo);
    const exact = anchors.indexOf(want);
    if (exact >= 0 || want.startsWith('Cảnh ')) return exact;
    const near = anchors.flatMap((a, i) => (blocks[i]?.t === 'heading' && a.startsWith(want) && /^[.:·\s]/.test(a.slice(want.length)) ? [i] : []));
    if (near.length > 1) warnings.push(`neo mơ hồ, lấy tiêu đề đầu tiên: "${neo}" khớp ${near.length} tiêu đề`);
    return near[0] ?? -1;
  };
  const at = new Map<number, Picture[]>();
  for (const p of pictures) {
    const i = find(p.neo);
    if (i < 0) warnings.push(`KHÔNG THẤY TIÊU ĐỀ "${p.neo}": bỏ ảnh ${p.tep}`);
    else at.set(i, [...at.get(i) ?? [], p]);
  }
  const media = new Map<string, { id: string; name: string; data: Uint8Array; w: number; h: number }>();
  const load = (path: string) => {
    const had = media.get(path);
    if (had) return had;
    const data = read(path);
    if (!data) { warnings.push(`KHÔNG CÓ TỆP ẢNH ${path}`); return null; }
    try {
      const name = `image${media.size + 1}.png`;
      const size = pngSize(data);
      const m = { id: rel('image', `media/${name}`), name, data, ...size };
      media.set(path, m);
      return m;
    } catch (e) { warnings.push(`ảnh hỏng ${path}: ${(e as Error).message}`); return null; }
  };
  let figure = 0;
  let temporary = 0;
  let page: Page = PORTRAIT;
  let used = 0; // chiều cao ước lượng của phần đang viết, twip
  let pages = 0;
  const lines = (chars: number, width: number, perChar: number): number => Math.max(1, Math.ceil((chars * perChar) / width));
  /** Các ảnh cùng neo xếp cạnh nhau khi còn chỗ, không thì xuống hàng. */
  const draw = (list: readonly Picture[]): string => {
    const items = list.flatMap((p) => {
      const m = load(p.tep);
      if (!m) return [];
      const cm = Math.min(p.rong_cm, page.text / CM, ((page.tall / CM - 3) * m.w) / m.h);
      const n = ++figure;
      if (p.tam) temporary++;
      const [cx, cy] = [Math.round(cm * EMU), Math.round((cm * EMU * m.h) / m.w)];
      const pic = `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Hình ${n}" descr="${esc(p.chu_thich)}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="${m.name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${m.id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
      return [{ cm, high: (cy / EMU) * CM + 700, xml: para('Anh', pic) + para('ChuThich', run(`Hình ${n}. ${p.chu_thich}`)) }];
    });
    const rows: (typeof items)[] = [];
    for (const it of items) {
      const last = rows.at(-1);
      if (last && last.reduce((a, x) => a + x.cm + 0.25, it.cm + 0.25) * CM <= page.text) last.push(it); else rows.push([it]);
    }
    return rows.map((row) => {
      used += Math.max(...row.map((x) => x.high));
      if (row.length === 1) return row[0]?.xml ?? '';
      const w = Math.floor(page.text / row.length);
      return `<w:tbl><w:tblPr><w:tblW w:w="${w * row.length}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(row.length)}</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>${row.map((x) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${x.xml}</w:tc>`).join('')}</w:tr></w:tbl>${para('Het', '')}`;
    }).join('');
  };
  const section = (p: Page): string => `<w:sectPr><w:footerReference w:type="default" r:id="${footer}"/><w:type w:val="nextPage"/><w:pgSz w:w="${p.w}" w:h="${p.h}"${p === LANDSCAPE ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="1134" w:right="${(p.w - p.text) >> 1}" w:bottom="1020" w:left="${(p.w - p.text) >> 1}" w:header="567" w:footer="510" w:gutter="0"/></w:sectPr>`;

  // ---- Mục lục: điền sẵn mục và liên kết; số trang do trình soạn thảo tự điền khi cập nhật trường
  const toc = (): string => {
    const items = blocks.flatMap((b, i) => (b.t === 'heading' && b.level <= 3 ? [{ i, level: b.level, text: plain(b.spans) }] : [])).slice(1);
    if (!items.length) return '';
    const open = `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>`;
    used += items.length * 310 + 900;
    return para('MucLuc', run('Mục lục'))
      + para('', run('Giữ Ctrl rồi bấm vào một dòng để tới mục đó. Muốn hiện số trang trong Word: bấm chuột phải vào mục lục, chọn Update Field (Cập nhật trường).', '<w:i/><w:color w:val="555555"/><w:sz w:val="18"/>'))
      + items.map((x, k) => para(`TOC${x.level}`, `${k ? '' : open}<w:hyperlink w:anchor="_Toc${x.i}" w:history="1">${run(x.text)}</w:hyperlink>`)).join('')
      + para('', '<w:r><w:fldChar w:fldCharType="end"/></w:r>');
  };

  const cols = widths(blocks.filter((b) => b.t === 'table'));
  const lists = new Map<number, { id: number; start: number }>();
  const body: string[] = [];
  let headings = 0;
  blocks.forEach((b, i) => {
    switch (b.t) {
      case 'generated':
        if (page === LANDSCAPE) break;
        body.push(para('Het', '', section(PORTRAIT)));
        pages += Math.ceil(used / page.tall);
        used = 0;
        page = LANDSCAPE;
        break;
      case 'heading': {
        if (headings++ === 1) body.push(toc());
        const level = Math.min(b.level, 4);
        body.push(para(`Heading${level}`, `<w:bookmarkStart w:id="${i}" w:name="_Toc${i}"/>${spans(b.spans, link)}<w:bookmarkEnd w:id="${i}"/>`));
        used += 700;
        break;
      }
      case 'para':
        body.push(para(anchors[i] ? 'Canh' : '', spans(b.spans, link)));
        used += lines(plain(b.spans).length, page.text, 105) * 290 + 120;
        break;
      case 'quote':
        body.push(para('TrichDan', spans(b.spans, link)));
        used += lines(plain(b.spans).length, page.text, 105) * 290 + 120;
        break;
      case 'item': {
        let num = 1;
        if (b.ordered) {
          const l = lists.get(b.list) ?? { id: lists.size + 2, start: b.start };
          lists.set(b.list, l);
          num = l.id;
        }
        body.push(para('DanhSach', spans(b.spans, link), `<w:numPr><w:ilvl w:val="${b.level}"/><w:numId w:val="${num}"/></w:numPr>`));
        used += lines(plain(b.spans).length, page.text - 400, 105) * 290 + 60;
        break;
      }
      case 'code':
        body.push(...b.lines.map((l) => para('KhoiMa', run(l))), para('Het', ''));
        used += b.lines.length * 220;
        break;
      case 'rule':
        body.push(para('', '', '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="999999"/></w:pBdr>'));
        used += 400;
        break;
      case 'table': {
        const w = (cols.get(b.head.map(plain).join('|')) ?? []).map((x) => Math.floor(x * page.text));
        const cell = (c: readonly Span[], k: number, style: string): string => {
          const a: Align = b.align[k] ?? 'left';
          return `<w:tc><w:tcPr><w:tcW w:w="${w[k]}" w:type="dxa"/></w:tcPr>${para(style, spans(c, link), a === 'left' ? '' : `<w:jc w:val="${a}"/>`)}</w:tc>`;
        };
        body.push(`<w:tbl><w:tblPr><w:tblStyle w:val="BangVien"/><w:tblW w:w="${w.reduce((x, y) => x + y, 0)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblLook w:val="0020" w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr><w:tblGrid>${w.map((x) => `<w:gridCol w:w="${x}"/>`).join('')}</w:tblGrid>`
          + `<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${b.head.map((c, k) => cell(c, k, 'DauBang')).join('')}</w:tr>`
          + b.rows.map((r) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((c, k) => cell(c, k, 'Bang')).join('')}</w:tr>`).join('')
          + `</w:tbl>${para('Het', '')}`);
        for (const r of [b.head, ...b.rows]) used += 50 + 190 * Math.max(...r.map((c, k) => {
          const parts = c.reduce<number[]>((a, s) => { if (s.br) a.push(0); else a[a.length - 1] = (a.at(-1) ?? 0) + s.text.length * (s.code ? 1.12 : 1); return a; }, [0]);
          return parts.reduce((a, n) => a + lines(n, (w[k] ?? 500) - 140, 95), 0);
        }));
        used += 160;
        break;
      }
    }
    const pics = at.get(i);
    if (pics) body.push(draw(pics));
  });
  pages += Math.ceil(used / page.tall);

  const level = (n: number, ordered: boolean): string => `<w:lvl w:ilvl="${n}"><w:start w:val="1"/><w:numFmt w:val="${ordered ? ['decimal', 'lowerLetter', 'lowerRoman'][n % 3] : 'bullet'}"/><w:lvlText w:val="${ordered ? `%${n + 1}.` : ['•', '–', '▪'][n % 3]}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${(n + 1) * 400}" w:hanging="300"/></w:pPr></w:lvl>`;
  const abstract = (id: number, ordered: boolean): string => `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="hybridMultilevel"/>${Array.from({ length: 9 }, (_, n) => level(n, ordered)).join('')}</w:abstractNum>`;
  const numbering = `${XML}<w:numbering ${NS}>${abstract(0, false)}${abstract(1, true)}<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${[...lists.values()].map((l) => `<w:num w:numId="${l.id}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="${l.start}"/></w:lvlOverride></w:num>`).join('')}</w:numbering>`;
  const doc = `${XML}<w:document ${NS} xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${body.join('')}${section(page)}</w:body></w:document>`;
  const stamp = now.toISOString().replace(/\.\d+Z$/, 'Z');
  const title = blocks.find((b) => b.t === 'heading');
  const part = (name: string, type: string): string => `<Override PartName="${name}" ContentType="application/vnd.openxmlformats-${type}+xml"/>`;
  const word = 'officedocument.wordprocessingml';
  const text: [string, string][] = [
    ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${part('/word/document.xml', `${word}.document.main`)}${['styles', 'numbering', 'settings', 'fontTable'].map((x) => part(`/word/${x}.xml`, `${word}.${x}`)).join('')}${part('/word/footer1.xml', `${word}.footer`)}${part('/docProps/core.xml', 'package.core-properties')}${part('/docProps/app.xml', 'officedocument.extended-properties')}</Types>`],
    ['_rels/.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="${REL}/extended-properties" Target="docProps/app.xml"/></Relationships>`],
    ['docProps/core.xml', `${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(title ? plain(title.spans) : 'HUS: PARADOX')}</dc:title><dc:creator>HUS: PARADOX</dc:creator><cp:lastModifiedBy>HUS: PARADOX</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${stamp}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${stamp}</dcterms:modified><dc:language>vi-VN</dc:language></cp:coreProperties>`],
    ['docProps/app.xml', `${XML}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>HUS: PARADOX</Application></Properties>`],
    ['word/document.xml', doc],
    ['word/styles.xml', styles()],
    ['word/numbering.xml', numbering],
    ['word/settings.xml', `${XML}<w:settings ${NS}><w:zoom w:percent="100"/><w:defaultTabStop w:val="567"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat><w:themeFontLang w:val="vi-VN"/></w:settings>`],
    ['word/fontTable.xml', `${XML}<w:fonts ${NS}><w:font w:name="Arial"><w:altName w:val="Liberation Sans"/><w:family w:val="swiss"/><w:pitch w:val="variable"/></w:font><w:font w:name="Consolas"><w:altName w:val="Liberation Mono"/><w:family w:val="modern"/><w:pitch w:val="fixed"/></w:font></w:fonts>`],
    ['word/footer1.xml', `${XML}<w:ftr ${NS}>${para('Footer', `${run('HUS: PARADOX · Trang ')}${field('PAGE', '1')}${run(' / ')}${field('NUMPAGES', String(pages))}`)}</w:ftr>`],
    ['word/_rels/document.xml.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`],
  ];
  const files: ZipFile[] = [...text.map(([name, s]) => ({ name, data: Buffer.from(s, 'utf8') })), ...[...media.values()].map((m) => ({ name: `word/media/${m.name}`, data: m.data }))];
  return { file: zip(files), pictures: figure, temporary, pages, warnings };
}
