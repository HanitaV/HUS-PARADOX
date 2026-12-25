/**
 * Đóng hồ sơ gửi CLB thành .docx có ảnh: `npm run report:docx`.
 * Chỉ ĐỌC HUS_PARADOX_Bao_cao_CLB_v4.md (sinh bằng `npm run report:clb`) và docs/clb/anh.json; ghi vào dist-clb/.
 * Ảnh trong game chụp lại bằng `npx playwright test -c docs/clb/chup.config.ts`. Không thêm thư viện: bộ ghi ZIP và OOXML ở tools/clb/.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { userInfo } from 'node:os';
import { dirname } from 'node:path';
import { buildDocx, type Picture } from './clb/docx';
import { parse } from './clb/markdown';

const SOURCE = 'HUS_PARADOX_Bao_cao_CLB_v4.md';
const PICTURES = 'docs/clb/anh.json';
const OUT = 'dist-clb/HUS_PARADOX_Ho_so_CLB_v4.docx';
const LIMIT_MB = 25;

const md = readFileSync(SOURCE, 'utf8');
const { anh } = JSON.parse(readFileSync(PICTURES, 'utf8')) as { anh: Picture[] };
const notes: string[] = [];
const blocks = parse(md, (s) => notes.push(s));
const built = buildDocx(blocks, anh, (p) => (existsSync(p) ? readFileSync(p) : null));
const user = userInfo().username;
if (/[A-Z]:[\\/]+Users[\\/]/i.test(md) || (user.length > 3 && md.includes(user))) notes.push('hồ sơ có đường dẫn hoặc tên tài khoản máy cá nhân: xem lại trước khi gửi');

mkdirSync(dirname(OUT), { recursive: true });
try { writeFileSync(OUT, built.file); } catch (e) {
  if (!['EBUSY', 'EPERM'].includes((e as NodeJS.ErrnoException).code ?? '')) throw e;
  console.error(`Không ghi được ${OUT}: tệp đang mở trong Word? Đóng lại rồi chạy lại.`);
  process.exit(1);
}
const mb = built.file.length / 1024 / 1024;
console.log(`${OUT}\n  khoảng ${built.pages} trang (ước lượng) · ${built.pictures} ảnh, trong đó ${built.temporary} ảnh tạm · ${mb.toFixed(1)} MB`);
for (const w of [...notes, ...built.warnings]) console.warn(`  cảnh báo: ${w}`);
if (mb > LIMIT_MB) { console.error(`  QUÁ ${LIMIT_MB} MB: bớt ảnh trong ${PICTURES}`); process.exitCode = 1; }
