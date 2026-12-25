import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const dir = path.resolve('spikes/an_design');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1120, height: 900 } });
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(pathToFileURL(path.join(dir, 'index.html')).href);
await p.waitForTimeout(700);
await p.screenshot({ path: path.join(dir, 'shot_top.png') });
await p.locator('#a2').scrollIntoViewIfNeeded();
for (const ms of [0, 120, 200, 420]) { await p.waitForTimeout(ms); }
await p.screenshot({ path: path.join(dir, 'shot_mid.png') });
await p.locator('#scene').scrollIntoViewIfNeeded();
await p.screenshot({ path: path.join(dir, 'shot_scene.png') });
console.log('errors:', errs.length, errs.slice(0, 3));
await b.close();
