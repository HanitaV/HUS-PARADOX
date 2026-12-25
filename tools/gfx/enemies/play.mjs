import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const D = import.meta.dirname.replaceAll('\\', '/') + '/../../../node_modules/.gfx-export/'; (await import('node:fs')).mkdirSync(D, { recursive: true }); const port = process.argv[2] ?? 5194;
const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(`http://localhost:${port}/src/gfx/preview.html?lot=signals&gfx=rig`); await p.waitForTimeout(2500);
for (const [room, want] of [['room.a.san_khau', 'hang_phu'], ['room.a.kho_diem', 'mau_lap'], ['room.a1.gia_xoay', 'mau_lap'], ['room.a2.buong_say', 'vi_phan'], ['room.a1.day_muc_luc', 'vi_phan'], ['room.c1.giay_nhap', 'ban_nhap'], ['room.test.defeat', 'ban_nhap']]) {
  const shots = await p.evaluate(async ({ room, want }) => {
    const [{ createSim, makeStoryBot }, { CanvasWorldRenderer }, { loadContent }, { Palette }, gfx, { describeInteracts }] = await Promise.all(['/src/sim/index.ts', '/src/render/world.ts', '/src/content/load.ts', '/src/render/palette.ts', '/src/gfx/index.ts', '/src/render/interacts.ts'].map((m) => import(/* @vite-ignore */ m)));
    globalThis.__gfx = gfx.drawGfx; const st = gfx.gfxStores('rig'); for (const s of st) await Promise.all(['enemy/enemy.ban_nhap', 'enemy/enemy.vi_phan', 'enemy/enemy.vi_phan.small', 'enemy/enemy.tia_quet', 'enemy/enemy.hang_phu', 'enemy/enemy.mau_lap', 'enemy/enemy.mau_lap.small', ...['strike', 'unblockable', 'parryable', 'zone', 'certain', 'probable', 'safe', 'objective'].map((x) => `signal/sig.${x}`)].map((k) => s.preload(k)));
    const db = loadContent(); const files = Object.entries(db.files).filter(([k]) => k.startsWith('content/rooms/')).flatMap(([, f]) => f.rooms ?? []); const def = files.find((r) => r.id === room);
    const q = new URLSearchParams(location.search); q.set('gfx', 'rig'); history.replaceState(null, '', `?${q}`);
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 270; const r = new CanvasWorldRenderer(cv.getContext('2d'), new Palette(db), () => ({ shake: false, reduceFlash: false, debug: false }), describeInteracts(def, new Set())); r.resize();
    const sim = createSim({ mode: 'story', seed: 7, roomId: room, teams: [{ control: 'p1', members: ['an', 'linh'] }] }, db); const bot = makeStoryBot(); let prev = structuredClone(sim.snapshot()); const out = {}; 
    for (let i = 0; i < 2600 && !sim.result(); i++) { sim.step([i % 3 ? 0 : bot(sim.snapshot())]); const ev = sim.drainEvents(); const now = structuredClone(sim.snapshot()); r.events(ev); r.draw(prev, now, 1); prev = now; if (i % 40 === 0) await new Promise((k) => setTimeout(k, 5));
      for (const e of now.entities) if (e.defId.endsWith(want)) { const k = e.state.replace(/^move:move\./, '').replace(/:/g, '.'); if (/startup|active/.test(k) || ['turn', 'split'].includes(k)) { out[k] ??= []; if (out[k].length < 1 && e.stateTick > (/startup/.test(k) ? 30 : /turn|split/.test(k) ? 14 : 0)) out[k].push(cv.toDataURL()); } } }
    return Object.entries(out).flatMap(([k, v]) => v.map((u) => [k, u]));
  }, { room, want });
  for (const [k, u] of shots) writeFileSync(`${D}dich_play_${room}_${k}.png`, Buffer.from(u.split(',')[1], 'base64'));
  console.log(room, shots.map((s) => s[0]).join(' '));
}
console.log(errs.slice(0, 3)); await b.close();
