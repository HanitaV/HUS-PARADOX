// node docs/art/gen/render.mjs <thư mục ra>  → mở mọi SVG/PNG bằng Chromium của Playwright, kiểm XML bằng DOMParser, xuất PNG 2×.
import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './lib.mjs';
const dir = resolve(process.argv[2]); mkdirSync(dir, { recursive: true });
const man = JSON.parse(readFileSync(resolve(ROOT, 'assets/manifest.json'), 'utf8')); const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 }); let ok = 0, bad = 0;
for (const a of man.assets.filter((x) => x.file)) {
  const raw = readFileSync(resolve(ROOT, a.file)), svg = a.file.endsWith('.svg'), uri = `data:image/${svg ? 'svg+xml' : 'png'};base64,${raw.toString('base64')}`; await p.setViewportSize({ width: a.width, height: a.height });
  await p.setContent(`<style>*{margin:0}body{background:#DCE5E2}img{display:block;image-rendering:pixelated}</style><img src="${uri}">`);
  const r = await p.evaluate(async (s) => { const i = document.querySelector('img'); await i.decode(); const d = s ? new DOMParser().parseFromString(s, 'image/svg+xml') : null; return { w: i.naturalWidth, h: i.naturalHeight, err: d ? d.querySelectorAll('parsererror').length : 0, text: d ? d.querySelectorAll('text,tspan').length : 0 }; }, svg ? raw.toString('utf8') : null);
  const good = r.w === a.width && r.h === a.height && !r.err && !r.text; good ? ok++ : (bad++, console.log('HỎNG', a.file, r)); await p.screenshot({ path: resolve(dir, a.id + '.png') });
}
console.log(`Chromium ${b.version()}: mở được ${ok}, hỏng ${bad}`); await b.close(); process.exitCode = bad ? 1 : 0;
