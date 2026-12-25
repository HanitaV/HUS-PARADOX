import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const D = import.meta.dirname.replaceAll('\\', '/') + '/../../../node_modules/.gfx-export/'; (await import('node:fs')).mkdirSync(D, { recursive: true }); const base = 'http://localhost:5191/src/gfx/preview.html';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 1100 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (/error|warn/.test(m.type())) errs.push(m.text()); });
await p.goto(`${base}?lot=signals`); await p.waitForTimeout(12000); await p.screenshot({ path: D + 'dich_pv_signals.png' });
await p.goto(`${base}?lot=enemies&key=enemy/enemy.ban_nhap/attack.active`); await p.waitForTimeout(12000); await p.screenshot({ path: D + 'dich_pv_enemies.png' });
await p.goto(`${base}?lot=enemies&scene=1`); await p.waitForTimeout(1500);
for (let i = 0; i < 12; i++) { await p.waitForTimeout(700); await p.evaluate(() => 0); const url = await p.evaluate(() => document.getElementById('new').toDataURL()); (await import('node:fs')).writeFileSync(`${D}dich_scene_${String(i).padStart(2, '0')}.png`, Buffer.from(url.split(',')[1], 'base64')); }
console.log('errors', errs.length, errs.slice(0, 5)); await b.close();
