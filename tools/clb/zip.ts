/** Ghi và đọc ZIP tối thiểu (deflate, không ZIP64, không mã hóa), đủ cho .docx. */
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';

export interface ZipFile { name: string; data: Uint8Array }
/** 01/01/1980: ngày cố định để cùng nội dung ra cùng tệp. */
const DOS_DATE = 0x21;

export function zip(files: readonly ZipFile[]): Buffer {
  const out: Buffer[] = [];
  const dir: Buffer[] = [];
  let at = 0;
  for (const f of files) {
    const name = Buffer.from(f.name, 'utf8');
    const packed = deflateRawSync(f.data, { level: 9 });
    const store = packed.length >= f.data.length; // PNG đã nén sẵn: để nguyên
    const body = store ? Buffer.from(f.data) : packed;
    const head = Buffer.alloc(26);
    head.writeUInt16LE(20, 0);
    head.writeUInt16LE(0x800, 2); // tên tệp là UTF-8
    head.writeUInt16LE(store ? 0 : 8, 4);
    head.writeUInt16LE(DOS_DATE, 8);
    head.writeUInt32LE(crc32(f.data), 10);
    head.writeUInt32LE(body.length, 14);
    head.writeUInt32LE(f.data.length, 18);
    head.writeUInt16LE(name.length, 22);
    out.push(Buffer.from('PK\x03\x04', 'latin1'), head, name, body);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(at, 10);
    dir.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), head, tail, name);
    at += 30 + name.length + body.length;
  }
  const central = Buffer.concat(dir);
  const end = Buffer.alloc(22);
  end.write('PK\x05\x06', 'latin1');
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...out, central, end]);
}

/** Đọc lại và kiểm chữ ký, độ dài, CRC của từng tệp. */
export function unzip(b: Buffer): Map<string, Buffer> {
  const end = b.length - 22;
  if (end < 0 || b.readUInt32LE(end) !== 0x06054b50) throw new Error('không thấy cuối ZIP');
  const files = new Map<string, Buffer>();
  let p = b.readUInt32LE(end + 16);
  for (let i = 0; i < b.readUInt16LE(end + 10); i++) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error('hỏng thư mục ZIP');
    const [method, crc, packed, size, nameLen, extra, note, at] = [b.readUInt16LE(p + 10), b.readUInt32LE(p + 16), b.readUInt32LE(p + 20), b.readUInt32LE(p + 24), b.readUInt16LE(p + 28), b.readUInt16LE(p + 30), b.readUInt16LE(p + 32), b.readUInt32LE(p + 42)];
    const name = b.toString('utf8', p + 46, p + 46 + nameLen);
    if (b.readUInt32LE(at) !== 0x04034b50) throw new Error(`hỏng đầu tệp ${name}`);
    const start = at + 30 + b.readUInt16LE(at + 26) + b.readUInt16LE(at + 28);
    const raw = b.subarray(start, start + packed);
    const data = method === 8 ? inflateRawSync(raw) : Buffer.from(raw);
    if (data.length !== size || crc32(data) !== crc) throw new Error(`sai CRC hoặc độ dài: ${name}`);
    if (files.has(name)) throw new Error(`trùng tên ${name}`);
    files.set(name, data);
    p += 46 + nameLen + extra + note;
  }
  return files;
}
