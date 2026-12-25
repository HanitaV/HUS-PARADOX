// Chụp khu mẫu: node spikes/t5_map/shot.mjs [thư mục ra]. Mặc định ghi vào spikes/t5_map/shots.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] ?? join(here, 'shots');
mkdirSync(out, { recursive: true });
const url = pathToFileURL(join(here, 'index.html')).href;
const b = await chromium.launch();
const errs = [];
const open = async (query, w, h) => {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(url + query);
  await p.waitForTimeout(250);
  return p;
};
for (const [name, query] of [['toan_canh', '?seed=261&view=all'], ['toan_canh_tron', '?seed=261&view=all&deco=0'], ['toan_canh_656', '?seed=656&view=all']]) {
  const p = await open(query, 1450, 900);
  await p.locator('#cv').screenshot({ path: join(out, `${name}.png`) });
  await p.close();
}
const views = [
  [261, 'san_truoc', 170], [261, 'phong_may', 170], [261, 'hanh_lang_cua_chop', 240], [261, 'giang_duong_bac', 250], [261, 'tu_mau_da', 240], [261, 'ban_cong_sanh', 230],
  [261, 'hoi_truong', 240], [261, 'ban_thi_nghiem', 250], [261, 'mai_ton', 230], [261, 'thu_vien', 230], [261, 'hanh_lang_giua', 230], [261, 'cua_thang_may', 230], [656, 'chieu_nghi', 240], [656, 'ghe_lat_doi', 240],
];
const p = await open('?seed=261', 960, 660);
let seed = 261;
for (const [s, id, x] of views) {
  if (s !== seed) { await p.goto(`${url}?seed=${s}`); await p.waitForTimeout(250); seed = s; }
  if (!(await p.evaluate(([i, px]) => window.__t5.go(i, px), [id, x]))) { errs.push(`no cell ${id}`); continue; }
  await p.waitForTimeout(500);
  await p.locator('#cv').screenshot({ path: join(out, `${id}.png`) });
}
await p.goto(`${url}?seed=261`);
await p.waitForTimeout(250);
await p.evaluate(() => window.__t5.go('hoi_truong', 240));
await p.waitForTimeout(400);
await p.keyboard.press('g');
await p.locator('#cv').screenshot({ path: join(out, 'hoi_truong_xam.png') });
console.log('errors:', errs.length, errs.slice(0, 5));
await b.close();
process.exitCode = errs.length ? 1 : 0;
