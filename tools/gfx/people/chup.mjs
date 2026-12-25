// node tools/gfx/people/chup.mjs <cổng vite> <phòng> <tệp ra> [số tick] [tỉ lệ] [số tick đi sang phải]: chụp một phòng thật có người đứng, Chrome headless, không Playwright.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [port = '5247', room = 'room.a.quanh_ban', out = 'npc.png', ticks = '150', zoom = '3', walk = '90'] = process.argv.slice(2);
const dbg = 9400 + (Number(port) % 100);
const proc = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${dbg}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'npc-shot-'))}`, '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let page;
  for (let i = 0; i < 40 && !page; i++) { await wait(300); page = await fetch(`http://127.0.0.1:${dbg}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => undefined); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const pend = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } });
  const send = (method, params = {}) => new Promise((r) => { pend.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: `http://localhost:${port}/src/gfx/preview.html?gfx=rig&lot=signals` });
  await wait(9000);
  const run = async ({ room, ticks, zoom, walk }) => {
    const [{ createSim }, { CanvasWorldRenderer }, { loadContent }, { Palette }, gfx, { describeInteracts }] = await Promise.all(['/src/sim/index.ts', '/src/render/world.ts', '/src/content/load.ts', '/src/render/palette.ts', '/src/gfx/index.ts', '/src/render/interacts.ts'].map((m) => import(m)));
    const db = loadContent();
    const def = Object.entries(db.files).filter(([k]) => k.startsWith('content/rooms/')).flatMap(([, f]) => f.rooms ?? []).find((r) => r.id === room);
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 270;
    const r = new CanvasWorldRenderer(cv.getContext('2d'), new Palette(db), () => ({ shake: false, reduceFlash: true, debug: false }), describeInteracts(def, new Set())); r.resize();
    for (const s of gfx.gfxStores('rig')) await Promise.all(['actor/', 'scenery/', `bg/${def.theme}`, `tile/${def.theme}`].map((k) => s.preload(k)));
    const sim = createSim({ mode: 'story', seed: 11, roomId: room, teams: [{ control: 'p1', members: ['an', 'quang'] }] }, db);
    let prev = structuredClone(sim.snapshot());
    for (let i = 0; i < ticks; i++) { sim.step([i < walk ? 2 : 0]); sim.drainEvents(); const now = structuredClone(sim.snapshot()); r.draw(prev, now, 1); prev = now; if (i % 20 === 0) await new Promise((k) => setTimeout(k, 60)); }
    const big = document.createElement('canvas'); big.width = 480 * zoom; big.height = 270 * zoom; const c = big.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(cv, 0, 0, big.width, big.height);
    return big.toDataURL();
  };
  const res = await send('Runtime.evaluate', { expression: `(${run})(${JSON.stringify({ room, ticks: Number(ticks), zoom: Number(zoom), walk: Number(walk) })})`, awaitPromise: true, returnByValue: true });
  if (res.result?.exceptionDetails) throw new Error(res.result.exceptionDetails.exception?.description);
  writeFileSync(out, Buffer.from(res.result.result.value.split(',')[1], 'base64')); console.log(out);
  ws.close();
} finally { proc.kill(); }
