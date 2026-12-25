/** Đọc/ghi PNG tối thiểu bằng zlib của Node, chỉ cho công cụ và test. Không hỗ trợ ảnh xen dòng (interlace). */
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { bitmap, type Bitmap } from '../../src/gfx/raster';

export interface PngInfo { w: number; h: number; depth: number; colorType: number; /** Có kênh alpha hoặc tRNS. */ alpha: boolean; interlaced: boolean }
const MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function chunks(buf: Buffer): { type: string; data: Buffer }[] {
  if (buf.length < 45 || !buf.subarray(0, 8).equals(MAGIC)) throw new Error('not a PNG file');
  const out: { type: string; data: Buffer }[] = [];
  for (let at = 8; at + 12 <= buf.length;) {
    const n = buf.readUInt32BE(at);
    if (at + 12 + n > buf.length) throw new Error('truncated PNG');
    const body = buf.subarray(at + 4, at + 8 + n);
    if (crc32(body) !== buf.readUInt32BE(at + 8 + n)) throw new Error('PNG checksum mismatch');
    out.push({ type: body.toString('latin1', 0, 4), data: body.subarray(4) });
    at += 12 + n;
  }
  if (out[0]?.type !== 'IHDR' || out[0].data.length !== 13 || out.at(-1)?.type !== 'IEND') throw new Error('broken PNG structure');
  return out;
}
export function pngInfo(buf: Buffer): PngInfo {
  const list = chunks(buf);
  const d = (list[0] as { data: Buffer }).data;
  const colorType = d[9] as number;
  return { w: d.readUInt32BE(0), h: d.readUInt32BE(4), depth: d[8] as number, colorType, alpha: colorType === 4 || colorType === 6 || list.some((c) => c.type === 'tRNS'), interlaced: d[12] !== 0 };
}
export function decodePng(buf: Buffer): Bitmap {
  const list = chunks(buf);
  const { w, h, depth, colorType, interlaced } = pngInfo(buf);
  if (interlaced) throw new Error('interlaced PNG is not supported, save without interlacing');
  const channels = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[colorType];
  if (!channels) throw new Error(`unknown PNG colour type ${colorType}`);
  if (w * h > 4096 * 4096) throw new Error('PNG too large');
  const plte = list.find((c) => c.type === 'PLTE')?.data;
  const trns = list.find((c) => c.type === 'tRNS')?.data;
  const bits = depth * channels;
  const bpp = Math.max(1, bits >> 3);
  const row = Math.ceil((w * bits) / 8);
  const raw = inflateSync(Buffer.concat(list.filter((c) => c.type === 'IDAT').map((c) => c.data)));
  if (raw.length < (row + 1) * h) throw new Error('PNG pixel data is short');
  const out = bitmap(w, h);
  let prev = Buffer.alloc(row);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)] as number;
    const cur = Buffer.from(raw.subarray(y * (row + 1) + 1, (y + 1) * (row + 1)));
    for (let i = 0; i < row; i++) {
      const a = i >= bpp ? (cur[i - bpp] as number) : 0;
      const b = prev[i] as number;
      const c = i >= bpp ? (prev[i - bpp] as number) : 0;
      let add = 0;
      if (f === 1) add = a;
      else if (f === 2) add = b;
      else if (f === 3) add = (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c;
        const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else if (f !== 0) throw new Error('bad PNG filter');
      cur[i] = ((cur[i] as number) + add) & 255;
    }
    prev = cur;
    const max = 2 ** Math.min(depth, 8) - 1;
    /** Giá trị thô của mẫu thứ i trong dòng (16 bit lấy byte cao). */
    const sample = (i: number): number => (depth === 16 ? (cur[i * 2] as number) : depth === 8 ? (cur[i] as number) : ((cur[(i * depth) >> 3] as number) >> (8 - depth - ((i * depth) & 7))) & max);
    for (let x = 0; x < w; x++) {
      const at = (y * w + x) * 4;
      const v = sample(x * channels);
      let px: [number, number, number, number];
      if (colorType === 3) px = [plte?.[v * 3] ?? 0, plte?.[v * 3 + 1] ?? 0, plte?.[v * 3 + 2] ?? 0, trns?.[v] ?? 255];
      else if (channels <= 2) {
        const g = Math.round((v * 255) / max);
        px = [g, g, g, channels === 2 ? sample(x * 2 + 1) : trns && depth <= 8 && trns.readUInt16BE(0) === v ? 0 : 255];
      } else {
        const [g, b] = [sample(x * channels + 1), sample(x * channels + 2)];
        const key = !!trns && depth === 8 && trns.readUInt16BE(0) === v && trns.readUInt16BE(2) === g && trns.readUInt16BE(4) === b;
        px = [v, g, b, channels === 4 ? sample(x * 4 + 3) : key ? 0 : 255];
      }
      out.data.set(px, at);
    }
  }
  return out;
}
export function encodePng(b: Bitmap): Buffer {
  const chunk = (type: string, data: Buffer): Buffer => {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const head = Buffer.alloc(4);
    head.writeUInt32BE(data.length);
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE(crc32(body));
    return Buffer.concat([head, body, tail]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(b.w, 0);
  ihdr.writeUInt32BE(b.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((b.w * 4 + 1) * b.h);
  for (let y = 0; y < b.h; y++) raw.set(b.data.subarray(y * b.w * 4, (y + 1) * b.w * 4), y * (b.w * 4 + 1) + 1);
  return Buffer.concat([MAGIC, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
