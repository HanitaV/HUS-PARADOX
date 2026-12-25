// node tools/gfx/bosses/shot.mjs <cổng vite> <gt|ds|xs> <thư mục ra> [đường dẫn chrome]
// Chạy trận cuối thật bằng Chrome headless qua giao thức gỡ lỗi (không Playwright), chụp mỗi dáng của trùm một khung.
// Máu trùm được giảm TRONG TRANG để tới được pha 2; không đổi tệp nội dung.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [port = '5231', id = 'gt', out = 'node_modules/.gfx-export/b', chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
const ROOM = { gt: 'room.a2.gt_cuoi', ds: 'room.a1.ds_cuoi', xs: 'room.b1.xs_cuoi' }[id];
mkdirSync(out, { recursive: true });
const dbg = 9300 + Number(port) % 100;
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${dbg}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'boss-shot-'))}`, '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let page;
  for (let i = 0; i < 40 && !page; i++) { await wait(300); page = await fetch(`http://127.0.0.1:${dbg}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => undefined); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const pend = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') console.error('trang lỗi:', d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); });
  const send = (method, params = {}) => new Promise((r) => { pend.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: `http://localhost:${port}/src/gfx/preview.html?gfx=rig&lot=signals` });
  await wait(9000);
  const run = async ({ room, id }) => {
    const [{ createSim, makeStoryBot }, { CanvasWorldRenderer }, { loadContent }, { Palette }, gfx, { describeInteracts }] = await Promise.all(['/src/sim/index.ts', '/src/render/world.ts', '/src/content/load.ts', '/src/render/palette.ts', '/src/gfx/index.ts', '/src/render/interacts.ts'].map((m) => import(m)));
    const keys = [`boss/boss.${id}`, `boss/boss.${id}.p2`, 'actor/an', 'actor/quang', ...['strike', 'unblockable', 'parryable', 'zone', 'certain', 'probable', 'safe', 'objective'].map((x) => `signal/sig.${x}`)];
    for (const s of gfx.gfxStores('rig')) await Promise.all(keys.map((k) => s.preload(k)));
    const db = structuredClone(loadContent());
    for (const f of Object.values(db.files)) if (f?.enemies?.[`boss.${id}`]) f.enemies[`boss.${id}`].params.hpFinal = 3600;
    const def = Object.entries(db.files).filter(([k]) => k.startsWith('content/rooms/')).flatMap(([, f]) => f.rooms ?? []).find((r) => r.id === room);
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 270;
    const r = new CanvasWorldRenderer(cv.getContext('2d'), new Palette(db), () => ({ shake: false, reduceFlash: true, debug: false }), describeInteracts(def, new Set())); r.resize();
    const sim = createSim({ mode: 'story', seed: 11, roomId: room, teams: [{ control: 'p1', members: ['an', 'quang'] }] }, db);
    const bot = makeStoryBot(); let prev = structuredClone(sim.snapshot()); const shots = {}; let phase = 1;
    for (let i = 0; i < 9000 && !sim.result(); i++) {
      sim.step([bot(sim.snapshot())]);
      const ev = sim.drainEvents(); for (const e of ev) if (e.type === 'phase') phase = e.phase;
      const now = structuredClone(sim.snapshot()); r.events(ev); r.draw(prev, now, 1); prev = now;
      if (i % 60 === 0) await new Promise((k) => setTimeout(k, 4));
      const b = now.entities.find((e) => e.kind === 'boss'); const me = now.entities.find((e) => e.kind === 'fighter'); if (!b || !me) continue;
      const k = `p${phase}_${b.state.replace(/^move:(move\.)?/, '').replace(/[^a-z0-9_.]+/gi, '.')}`;
      const at = /startup|cast|phase/.test(k) ? 32 : /recovery|open|stagger/.test(k) ? 12 : 1;
      if (!shots[k] && b.stateTick >= at) shots[k] = cv.toDataURL();
    }
    return Object.entries(shots);
  };
  const res = await send('Runtime.evaluate', { expression: `(${run})(${JSON.stringify({ room: ROOM, id })})`, awaitPromise: true, returnByValue: true });
  if (res.result?.exceptionDetails) throw new Error(res.result.exceptionDetails.exception?.description);
  for (const [k, u] of res.result.result.value) writeFileSync(`${out}/play_${id}_${k}.png`, Buffer.from(u.split(',')[1], 'base64'));
  console.log(id, res.result.result.value.map((s) => s[0]).join(' '));
  ws.close();
} finally { proc.kill(); }
