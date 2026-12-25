/** Xếp các ô hình thành một tờ lớn có tiêu đề khu, nhãn khóa và dấu nguồn. */
import { canvas, type Art, type Source } from './art';

export interface Cell { label: string; name?: string; art: Art; scale: number }
export interface Section { title: string; cells: Cell[]; /** Mọi ô cùng bề rộng, để các cột thẳng hàng giữa các hàng. */ cellW?: number }
export const MARK: Readonly<Record<Source, readonly [color: string, text: string]>> = {
  new: ['#3fd07a', 'MỚI'], borrow: ['#5aa9ff', 'MƯỢN'], old: ['#ff9a3c', 'CŨ'], none: ['#c04a5a', 'CHƯA CÓ'],
};
const FONT = '11px Consolas, "DejaVu Sans Mono", monospace';
const NAME = '600 12px "Segoe UI", Arial, sans-serif';
const LINE = 13;
const GAP = 6;
const PAD = 8;
const UNIT = 64;
const TOP = 18;
const ruler = canvas(1, 1)[1];
const width = (font: string, s: string): number => { ruler.font = font; return ruler.measureText(s).width; };

/** Ngắt dòng ở chỗ nối của khóa, không cắt giữa chữ trừ khi một mảnh dài hơn cả ô. */
function wrap(s: string, font: string, max: number, seam: RegExp): string[] {
  const out: string[] = [];
  let line = '';
  for (const part of s.split(seam).filter(Boolean)) {
    if (line && width(font, line + part) > max) { out.push(line.trim()); line = ''; }
    line += part;
    while (width(font, line) > max) { let n = line.length - 1; while (n > 1 && width(font, line.slice(0, n)) > max) n--; out.push(line.slice(0, n)); line = line.slice(n); }
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

interface Box { cell: Cell; x: number; y: number; w: number; h: number; names: string[]; lines: string[]; artH: number }
export function sheet(title: string, note: string, sections: readonly Section[], maxW: number): HTMLCanvasElement {
  const boxes: Box[] = [];
  const heads: { text: string; y: number }[] = [];
  let y = 74;
  for (const s of sections) {
    if (!s.cells.length) continue;
    heads.push({ text: s.title, y });
    y += 32;
    let x = PAD;
    let row: Box[] = [];
    const close = (): void => { const h = Math.max(0, ...row.map((b) => b.h)); for (const b of row) b.h = h; y += h + GAP; x = PAD; row = []; };
    for (const cell of s.cells) {
      const need = Math.max(cell.art.source === 'none' ? 0 : cell.art.image.width * cell.scale + PAD * 2, UNIT * 1.5);
      const w = s.cellW ?? Math.ceil((need + GAP) / UNIT) * UNIT - GAP;
      if (row.length && x + w > maxW - PAD) close();
      const lines = wrap(cell.label, FONT, w - 10, /(?<=[/._])/);
      const names = cell.name ? wrap(cell.name, NAME, w - 10, /(?<= )/) : [];
      const artH = cell.art.source === 'none' ? 24 : cell.art.image.height * cell.scale;
      const b: Box = { cell, x, y, w, h: TOP + artH + PAD + (lines.length + names.length) * LINE + 8, names, lines, artH };
      boxes.push(b); row.push(b);
      x += w + GAP;
    }
    close();
    y += 10;
  }
  const [el, c] = canvas(maxW, y + 4);
  c.fillStyle = '#12151d'; c.fillRect(0, 0, el.width, el.height);
  c.textBaseline = 'top';
  c.fillStyle = '#ffffff'; c.font = '700 26px "Segoe UI", Arial, sans-serif'; c.fillText(title, PAD, 8);
  c.font = '13px "Segoe UI", Arial, sans-serif';
  let lx = PAD;
  for (const [src, text] of [['new', 'hình mới (rig, shape, PNG)'], ['borrow', 'game mượn dáng khác của hình mới'], ['old', 'hình cũ vẽ bằng mã'], ['none', 'chưa có gì để vẽ']] as const) {
    c.fillStyle = MARK[src][0]; c.fillRect(lx, 47, 14, 14); lx += 19;
    c.fillStyle = '#d5dae6'; const s = `${MARK[src][1]}: ${text}`; c.fillText(s, lx, 45); lx += c.measureText(s).width + 22;
  }
  c.fillStyle = '#8f98ad'; c.fillText(note, lx, 45);
  for (const h of heads) {
    c.fillStyle = '#2b3350'; c.fillRect(0, h.y, el.width, 26);
    c.fillStyle = '#ffe08a'; c.font = '700 16px "Segoe UI", Arial, sans-serif'; c.fillText(h.text, PAD, h.y + 3);
  }
  for (const b of boxes) {
    const { image, source } = b.cell.art;
    const labelH = (b.lines.length + b.names.length) * LINE + 6;
    const boxH = b.h - labelH;
    c.save();
    c.beginPath(); c.rect(b.x, b.y, b.w, boxH); c.clip();
    for (let j = 0; j * 8 < boxH; j++) for (let i = 0; i * 8 < b.w; i++) { c.fillStyle = (i + j) % 2 ? '#3b4256' : '#454d63'; c.fillRect(b.x + i * 8, b.y + j * 8, 8, 8); }
    if (source !== 'none') {
      const [w, h] = [image.width * b.cell.scale, image.height * b.cell.scale];
      c.imageSmoothingEnabled = b.cell.scale < 1; c.imageSmoothingQuality = 'high';
      c.drawImage(image, Math.round(b.x + (b.w - w) / 2), Math.round(b.y + boxH - PAD - h), w, h);
      c.imageSmoothingEnabled = false;
    }
    c.restore();
    const [color, text] = MARK[source];
    c.font = '700 10px "Segoe UI", Arial, sans-serif';
    const tw = Math.ceil(c.measureText(text).width) + 8;
    c.fillStyle = color; c.fillRect(b.x, b.y, tw, 14);
    c.fillStyle = '#10131a'; c.fillText(text, b.x + 4, b.y + 1);
    c.fillStyle = '#1d2230'; c.fillRect(b.x, b.y + boxH, b.w, labelH);
    let ty = b.y + boxH + 3;
    c.font = NAME; c.fillStyle = '#ffffff'; for (const s of b.names) { c.fillText(s, b.x + 5, ty - 1); ty += LINE; }
    c.font = FONT; c.fillStyle = '#aeb8d0'; for (const s of b.lines) { c.fillText(s, b.x + 5, ty); ty += LINE; }
  }
  return el;
}
