// node tools/gfx/actors/khep/shot.mjs <cổng> <thư mục ra>  →  chụp trang xem trước và cảnh thật có ba người Nhà Khép (cần npx vite đang chạy ở cổng ấy)
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port = '5195', out = 'node_modules/.gfx-export'] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const base = `http://localhost:${port}/src/gfx/preview.html`; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(`${base}?lot=actor-quyen&key=actor/quyen/attack.active`); await p.waitForTimeout(9000); await p.screenshot({ path: `${out}/khep_rig_preview.png` });
for (const team of ['quyen,lang', 'huan,quyen', 'lang,huan']) { await p.goto(`${base}?lot=actor-quyen&scene=1&party=${team}`); await p.waitForTimeout(2500);
  for (let i = 0; i < 5; i++) { await p.waitForTimeout(900); const url = await p.evaluate(() => document.getElementById('new').toDataURL()); writeFileSync(`${out}/khep_scene_${team.split(',')[0]}_${i}.png`, Buffer.from(url.split(',')[1], 'base64')); } }
console.log('errors', errs.length, errs.slice(0, 5)); await b.close();
