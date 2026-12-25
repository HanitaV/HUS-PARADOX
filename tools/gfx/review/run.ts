/**
 * npm run gfx:atlas            tờ hình tổng và bảng đếm → docs/art/atlas
 * npm run gfx:maps             toàn cảnh khu và phòng mẫu → docs/art/maps
 *   -- --only <chữ>            chỉ các ảnh có tên chứa chữ này (ví dụ: actors, t5, rooms_)
 *   -- --seed <số>             bố cục khu khác (mặc định 7)
 * Không giữ bộ nhớ đệm: mỗi lần chạy đọc lại assets/gfx và src/render. Mỗi ảnh một trang, mỗi lô vài ảnh một trình duyệt.
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from '@playwright/test';
import { createServer } from 'vite';
import type { GroupCount, Job, Reply } from './page';

const root = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const mode = process.argv[2];
if (mode !== 'atlas' && mode !== 'maps') { console.error('usage: run.ts atlas|maps [--only text] [--seed n]'); process.exit(2); }
const arg = (name: string): string | undefined => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const only = arg('only');
const seed = Number(arg('seed') ?? 7);
const PORT = 5209;
const PER_BROWSER = 4;
const atlasDir = join(root, 'docs/art/atlas');
const mapsDir = join(root, 'docs/art/maps');
const out = mode === 'atlas' ? atlasDir : mapsDir;
mkdirSync(atlasDir, { recursive: true });
mkdirSync(mapsDir, { recursive: true });

// Không theo dõi tệp: người khác đang sửa hình, trang không được tự tải lại giữa chừng.
const server = await createServer({ root, configFile: join(root, 'vite.config.ts'), logLevel: 'error', cacheDir: join(root, 'node_modules/.vite-gfx-review'), server: { port: PORT, strictPort: false, hmr: false, watch: null } });
await server.listen();
const base = server.resolvedUrls?.local[0] ?? `http://localhost:${PORT}/`;
let browser: Browser | null = null;
let used = 0;
const failed: string[] = [];
const notes = new Set<string>();

async function once(job: Job): Promise<Reply> {
  if (browser && used >= PER_BROWSER) { await browser.close(); browser = null; }
  if (!browser) { browser = await chromium.launch(); used = 0; }
  used++;
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => { errors.push(e.message); });
  page.on('console', (m) => { if (/^(gfx|palette):/.test(m.text())) notes.add(m.text()); });
  try {
    page.setDefaultTimeout(60_000);
    await page.goto(`${base}tools/gfx/review/page.html?gfx=rig`);
    await page.waitForFunction('!!window.review').catch(() => { throw new Error(`page did not start: ${errors.join('; ') || 'timeout'}`); });
    return (await page.evaluate(`window.review(${JSON.stringify(job)})`)) as Reply;
  } finally { await page.close().catch(() => undefined); }
}
/** Chạy một việc, thử lại một lần (tệp có thể đang được ghi dở); hỏng thì ghi lại rồi đi tiếp. */
async function run(name: string, job: Job): Promise<Reply | null> {
  for (let k = 0; k < 2; k++) {
    try {
      const r = await once(job);
      for (const s of r.shots) { writeFileSync(join(out, s.file), Buffer.from(s.data, 'base64')); console.log(`${join(out, s.file)}  ${s.w}x${s.h}  ${Math.round((s.data.length * 0.75) / 1024)} KB`); }
      return r;
    } catch (e) {
      if (browser) await (browser as Browser).close().catch(() => undefined);
      browser = null;
      server.moduleGraph.invalidateAll();
      if (k) { failed.push(`${name}: ${e instanceof Error ? e.message.split('\n')[0] : String(e)}`); console.error(`FAILED ${failed.at(-1)}`); }
    }
  }
  return null;
}
const wanted = (name: string): boolean => !only || name.includes(only);

function indexMd(counts: readonly GroupCount[], lost: readonly string[]): string {
  const sum = (f: (g: GroupCount) => number): number => counts.reduce((a, g) => a + f(g), 0);
  const total = (r: GroupCount['keys']): number => r.new + r.borrow + r.old + r.none;
  const row = (name: string, s: GroupCount['keys'], k: GroupCount['keys'], opt: number): string => `| ${name} | ${total(s)} | ${s.new} | ${s.borrow} | ${s.old} | ${s.none} | ${total(k)} | ${k.new} | ${total(k) - k.new} | ${opt} |`;
  const add = (pick: 'shapes' | 'keys'): GroupCount['keys'] => ({ new: sum((g) => g[pick].new), borrow: sum((g) => g[pick].borrow), old: sum((g) => g[pick].old), none: sum((g) => g[pick].none) });
  return [
    '# Bảng đếm hình', '', `Sinh bởi \`npm run gfx:atlas\` lúc ${new Date().toLocaleString('vi-VN')}. Đừng sửa tay.`, '',
    '- **Hình**: một nhân vật, một món, một viên gạch; xét theo dáng đại diện (đứng yên hoặc hình gốc).',
    '- **Khóa**: từng dáng, từng trạng thái trong `assets/gfx/inventory.json`.',
    '- **Mượn**: chưa có tệp riêng, game dùng dáng khác của hình mới. **Chưa có**: không có tệp và cũng không có hình mã riêng.', '',
    '| Nhóm | Hình | Mới | Mượn | Cũ | Chưa có | Khóa | Khóa mới | Khóa còn lại | trong đó tùy chọn |', '|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|',
    ...counts.map((g) => row(g.title, g.shapes, g.keys, g.optional)), row('**Tổng**', add('shapes'), add('keys'), sum((g) => g.optional)), '',
    '## Khóa chưa có hình mới', '',
    ...counts.flatMap((g) => [`### ${g.title}`, '', ...(g.old.length ? g.old.map((o) => `- ${o}`) : ['Đủ.']), '']),
    ...(lost.length ? ['### Khóa không xếp được nhóm', '', ...lost.map((k) => `- \`${k}\``), ''] : []),
  ].join('\n');
}

/** Khổ ảnh PNG đọc từ 24 byte đầu. */
const sizeOf = (file: string): string => { const b = readFileSync(file); return `${b.readUInt32BE(16)}×${b.readUInt32BE(20)}, ${Math.round(statSync(file).size / 1024)} KB`; };
function indexHtml(titles: Readonly<Record<string, string>>): string {
  const pngs = (dir: string): string[] => readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
  const maps = pngs(mapsDir);
  const names: Record<string, string> = { 'atlas_all.png': 'Toàn bộ hình trong một ảnh', 'atlas_actors.png': 'Nhân vật chơi được, các dáng chính', 'atlas_enemies.png': 'Quái và trùm, mọi dáng', 'atlas_items.png': 'Đồ, đạn, vật, biểu tượng', 'atlas_tiles.png': 'Gạch và nền từng theme', 'maps_overview.png': 'Mọi khu, thu nhỏ', ...titles };
  const sets: [string, string, string[], string][] = [
    ['atlas', 'Tờ hình', pngs(atlasDir).sort((a, b) => Number(b === 'atlas_all.png') - Number(a === 'atlas_all.png')), ''],
    ['khu', 'Khu rộng', maps.filter((f) => f.startsWith('map')).sort((a, b) => Number(b === 'maps_overview.png') - Number(a === 'maps_overview.png')), '../maps/'],
    ['phong', 'Phòng mẫu từng theme', maps.filter((f) => f.startsWith('rooms_')), '../maps/'],
  ];
  const label = (f: string): string => names[f] ?? f.replace(/^(rooms|map)_|\.png$/g, '');
  return `<!doctype html>
<html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>HUS: PARADOX, xét duyệt hình</title>
<style>
body{margin:0;background:#12151d;color:#d5dae6;font:15px/1.5 "Segoe UI",Arial,sans-serif}
main{padding:16px 24px;max-width:1500px;margin:auto}h1{margin:0 0 4px}h2{color:#ffe08a;margin:36px 0 8px}h3{margin:20px 0 6px;font-size:16px}
a{color:#8fc1ff}nav ul{columns:3 260px;padding-left:18px;margin:4px 0}small{color:#8f98ad;font-weight:400}
img{max-width:100%;max-height:85vh;display:block;border:1px solid #2b3350;background:#000}#phong+div img{image-rendering:pixelated}
</style>
<main><h1>HUS: PARADOX, xét duyệt hình</h1>
<p>Bấm vào ảnh để mở đúng cỡ gốc. Bảng đếm mới và cũ: <a href="atlas_index.md">atlas_index.md</a>. Dựng lại: <code>npm run gfx:atlas</code>, <code>npm run gfx:maps</code>.</p>
<nav>${sets.map(([id, title, files]) => `<h3><a href="#${id}">${title}</a></h3><ul>${files.map((f) => `<li><a href="#${f}">${label(f)}</a></li>`).join('')}</ul>`).join('\n')}</nav>
${sets.map(([id, title, files, dir]) => `<h2 id="${id}">${title}</h2><div>${files.map((f) => `<h3 id="${f}">${label(f)} <small>${f}, ${sizeOf(join(dir ? mapsDir : atlasDir, f))}</small></h3><a href="${dir}${f}"><img loading="lazy" alt="${label(f)}" src="${dir}${f}"></a>`).join('\n')}</div>`).join('\n')}
</main></html>
`;
}

try {
  const list = (await run('list', { type: 'list' }))?.info as { zones: { id: string; title: string }[]; themes: string[] } | undefined;
  if (!list) throw new Error('review page cannot start');
  const fileOf = (id: string): string => `map_${id.replace(/^zone\./, '').replaceAll('.', '_')}.png`;
  if (mode === 'atlas') {
    for (const s of ['all', 'actors', 'enemies', 'items', 'tiles']) if (wanted(`atlas_${s}`)) await run(s, { type: 'atlas', sheet: s });
    if (wanted('atlas_index')) {
      const r = await run('count', { type: 'atlas', sheet: 'count' });
      if (r) { const { counts, lost } = r.info as { counts: GroupCount[]; lost: string[] }; writeFileSync(join(out, 'atlas_index.md'), indexMd(counts, lost)); console.log(join(out, 'atlas_index.md')); }
    }
  } else {
    for (const z of list.zones) if (wanted(fileOf(z.id))) { const r = await run(z.id, { type: 'zone', id: z.id, seed }); if (r) console.log(`   ${JSON.stringify(r.info)}`); }
    for (const th of list.themes) if (wanted(`rooms_${th}`)) { const r = await run(th, { type: 'room', theme: th }); if (r) console.log(`   ${JSON.stringify(r.info)}`); }
    const have = new Set(readdirSync(mapsDir));
    const maps = list.zones.filter((z) => have.has(fileOf(z.id))).map((z) => ({ url: `/docs/art/maps/${fileOf(z.id)}?${Date.now()}`, title: `${z.title}  (${z.id})` }));
    if (wanted('maps_overview')) await run('overview', { type: 'overview', maps, seed });
  }
  writeFileSync(join(atlasDir, 'index.html'), indexHtml(Object.fromEntries(list.zones.map((z) => [fileOf(z.id), z.title]))));
  console.log(join(atlasDir, 'index.html'));
} finally {
  if (browser) await (browser as Browser).close().catch(() => undefined);
  await server.close();
}
for (const n of notes) console.warn(`note: ${n}`);
if (failed.length) { console.error(`FAILED ${failed.length}:\n${failed.join('\n')}`); process.exitCode = 1; }
process.exit();
