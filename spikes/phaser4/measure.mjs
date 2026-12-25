/**
 * Đo spike renderer. Chạy từ gốc repo:
 *   node spikes/phaser4/measure.mjs [size,env,boot,run,free,split,shots]   (bỏ trống = tất cả)
 * Kết quả gộp vào spikes/phaser4/results.json, ảnh vào spikes/phaser4/shots/.
 */
import { chromium } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { preview } from 'vite';

const here = fileURLToPath(new URL('./', import.meta.url));
const root = fileURLToPath(new URL('../../', import.meta.url));
const OUT = `${root}node_modules/.spike-phaser4`;
const FILE = `${here}results.json`;
const KINDS = ['canvas', 'blocks', 'phaser'];
const phases = new Set((process.argv[2] ?? 'size,env,boot,run,free,split,shots').split(','));
const results = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const save = () => fs.writeFileSync(FILE, `${JSON.stringify(results, null, 1)}\n`);
const round = (x, d = 3) => (x === null || x === undefined ? null : Number(x.toFixed(d)));

/** Bỏ `skip` khung đầu (làm nóng JIT/shader) khỏi thống kê. */
function stats(list, skip = 60) {
  const a = list.slice(skip).sort((x, y) => x - y);
  const at = (p) => round(a[Math.min(a.length - 1, Math.floor(a.length * p))]);
  return { n: a.length, mean: round(a.reduce((s, x) => s + x, 0) / a.length), p50: at(0.5), p95: at(0.95), p99: at(0.99), max: round(a[a.length - 1]) };
}
const over = (list, ms, skip = 60) => list.slice(skip).filter((x) => x > ms).length;
const cpuTimes = () => os.cpus().reduce((s, c) => { const t = Object.values(c.times).reduce((x, y) => x + y, 0); return { idle: s.idle + c.times.idle, all: s.all + t }; }, { idle: 0, all: 0 });

// ---------- build ----------
if (phases.has('size')) {
  results.size = {};
  for (const kind of KINDS) {
    const r = spawnSync(process.execPath, [`${root}node_modules/vite/bin/vite.js`, 'build', '-c', 'spikes/phaser4/vite.config.ts', '--logLevel', 'error'], { cwd: root, env: { ...process.env, SPIKE_ENTRY: kind }, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`build ${kind}: ${r.stderr}`);
    const dir = `${OUT}/${kind}/assets/`;
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(dir + f));
    results.size[kind] = {
      raw: files.reduce((s, b) => s + b.length, 0),
      gzip9: files.reduce((s, b) => s + gzipSync(b, { level: 9 }).length, 0),
      brotli: files.reduce((s, b) => s + brotliCompressSync(b).length, 0),
    };
  }
  const lines = (f) => fs.readFileSync(here + f, 'utf8').split('\n').filter((l) => l.trim()).length;
  const src = (f) => fs.readFileSync(`${root}src/render/${f}`, 'utf8').split('\n').filter((l) => l.trim()).length;
  results.lines = {
    'phaser-renderer.ts': lines('phaser-renderer.ts'), 'blocks-renderer.ts': lines('blocks-renderer.ts'), 'block-scene.ts': lines('block-scene.ts'),
    'src/render (world+actors+props+signals+backgrounds+palette)': ['world.ts', 'actors.ts', 'props.ts', 'signals.ts', 'backgrounds.ts', 'palette.ts'].reduce((s, f) => s + src(f), 0),
    'src/render/world.ts': src('world.ts'),
  };
  save();
  console.log(results.size, results.lines);
}

const server = await preview({ configFile: `${here}vite.config.ts`, root, build: { outDir: OUT }, preview: { port: 5198, strictPort: true }, logLevel: 'error' });
const url = (kind, params = {}) => `http://localhost:5198/${kind}/spikes/phaser4/${kind}.html?${new URLSearchParams(params)}`;

const BASE = ['--enable-precise-memory-info', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'];
const FREE = ['--disable-gpu-vsync', '--disable-frame-rate-limit'];
const launch = (headless, extra = []) => chromium.launch({ headless, args: [...BASE, ...extra] });

async function open(browser, target, dpr = 1) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.goto(target);
  await page.waitForFunction(() => window.__spike?.done || window.__spike?.error, null, { timeout: 600_000, polling: 250 });
  const err = await page.evaluate(() => window.__spike.error);
  if (err) throw new Error(err);
  return { ctx, page, errors };
}

async function measure(browser, kind, params) {
  const before = cpuTimes();
  const { ctx, page, errors } = await open(browser, url(kind, params));
  const after = cpuTimes();
  const r = await page.evaluate(() => window.__spike.result);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('HeapProfiler.enable');
  await cdp.send('HeapProfiler.collectGarbage');
  await cdp.send('Performance.enable');
  const { metrics } = await cdp.send('Performance.getMetrics');
  await ctx.close();
  return {
    kind, scene: r.scene, copies: r.copies, mode: r.mode, ticks: r.ticks, fights: r.fights,
    draw: stats(r.draw), work: stats(r.work), interval: stats(r.interval),
    drawOver16: over(r.draw, 16.7), workOver16: over(r.work, 16.7), intervalOver16: over(r.interval, 16.7), intervalOver25: over(r.interval, 25),
    firstDrawMs: round(r.firstDrawMs), entities: round(r.entities, 1), telegraphs: round(r.telegraphs, 1), maxEntities: r.maxEntities, maxTelegraphs: r.maxTelegraphs,
    heapMB: round(r.heap / 1048576, 1), heapAfterGcMB: round(metrics.find((m) => m.name === 'JSHeapUsedSize').value / 1048576, 1),
    systemCpuBusy: round(1 - (after.idle - before.idle) / (after.all - before.all), 2),
    hash: createHash('sha256').update(r.hashes.join()).digest('hex').slice(0, 16), isolated: r.isolated, errors: [...new Set(errors)].slice(0, 5),
  };
}
const show = (tag, r) => console.log(tag, r.kind.padEnd(6), r.scene, `x${r.copies}`, 'draw', JSON.stringify(r.draw), 'int', r.interval.mean, r.interval.p99, 'late25', r.intervalOver25, 'heap', r.heapMB, r.heapAfterGcMB, 'cpu', r.systemCpuBusy, r.hash, r.errors.join('|').slice(0, 200));

// ---------- máy ----------
if (phases.has('env')) {
  results.env = { cpu: os.cpus()[0].model, threads: os.cpus().length, ramGB: round(os.totalmem() / 2 ** 30, 1), os: `${os.version()} ${os.release()}`, node: process.version, date: new Date().toISOString() };
  for (const headless of [true, false]) {
    const browser = await launch(headless);
    const cdp = await browser.newBrowserCDPSession();
    const info = await cdp.send('SystemInfo.getInfo');
    const page = await browser.newPage();
    const gl = await page.evaluate(() => {
      const c = document.createElement('canvas').getContext('webgl');
      const x = c?.getExtension('WEBGL_debug_renderer_info');
      return c ? { renderer: x ? c.getParameter(x.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER), maxTextures: c.getParameter(c.MAX_TEXTURE_IMAGE_UNITS) } : null;
    });
    const hz = await page.evaluate(() => new Promise((done) => { let n = 0; let t0 = 0; const f = (t) => { if (n++ === 0) t0 = t; if (n > 180) done((180 - 0) / ((t - t0) / 1000)); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
    const s = info.gpu.featureStatus ?? {};
    results.env[headless ? 'headless' : 'headed'] = { chromium: browser.version(), gl, canvas2d: s['2d_canvas'], webgl: s.webgl, compositing: s.gpu_compositing, devices: info.gpu.devices.map((d) => `${d.vendorString} ${d.deviceString}`.trim()), rafHz: round(hz, 1) };
    await browser.close();
  }
  save();
  console.log(JSON.stringify(results.env, null, 1));
}

// ---------- khởi động ----------
if (phases.has('boot')) {
  results.boot = {};
  for (const headless of [false, true]) {
    const browser = await launch(headless);
    const raw = Object.fromEntries(KINDS.map((k) => [k, []]));
    for (let i = 0; i < 11; i++) for (const kind of KINDS) { // xen kẽ; context mới = cache HTTP lạnh
      const { ctx, page } = await open(browser, url(kind, { ticks: '1', mode: 'shot' }));
      raw[kind].push(await page.evaluate(() => window.__spike.result.boot));
      await ctx.close();
    }
    const med = (l) => round(l.sort((a, b) => a - b)[Math.floor(l.length / 2)], 1);
    results.boot[headless ? 'headless' : 'headed'] = Object.fromEntries(KINDS.map((k) => {
      const l = raw[k].slice(1); // lần đầu mỗi trình duyệt là làm nóng
      return [k, { script: med(l.map((b) => b.script)), ready: med(l.map((b) => b.ready)), firstDraw: med(l.map((b) => b.firstDraw)), firstFrame: med(l.map((b) => b.firstFrame)), minFirstFrame: round(Math.min(...l.map((b) => b.firstFrame)), 1), maxFirstFrame: round(Math.max(...l.map((b) => b.firstFrame)), 1) }];
    }));
    await browser.close();
  }
  save();
  console.log(JSON.stringify(results.boot, null, 1));
}

// ---------- 60 giây thời gian thật ----------
if (phases.has('run')) {
  results.run = [];
  for (const [headless, rounds] of [[false, 2], [true, 1]]) {
    for (let i = 0; i < rounds; i++) {
      for (const [scene, copies] of [['duel', 1], ['boss', 1], ['boss', 10]]) {
        for (const kind of i % 2 ? [...KINDS].reverse() : KINDS) {
          const browser = await launch(headless); // tiến trình mới để heap không dính lượt trước
          const r = await measure(browser, kind, { scene, copies: String(copies), ticks: '3600' });
          results.run.push({ headless, round: i, ...r });
          show(headless ? 'headless' : 'headed', r);
          await browser.close();
          save();
        }
      }
    }
  }
}

// ---------- tốc độ tối đa (tắt vsync), tìm ngưỡng ----------
if (phases.has('free')) {
  results.free = [];
  for (const headless of [false, true]) {
    for (const copies of headless ? [1, 10] : [1, 10, 30, 100]) {
      for (const kind of KINDS) {
        const browser = await launch(headless, FREE);
        const r = await measure(browser, kind, { scene: 'boss', copies: String(copies), ticks: String(copies >= 30 ? 600 : 1500), mode: 'free' });
        results.free.push({ headless, ...r });
        show(headless ? 'headless-free' : 'headed-free', r);
        await browser.close();
        save();
      }
    }
  }
}

// ---------- phần nào của renderer hiện tại tốn? ----------
if (phases.has('split')) {
  results.split = [];
  for (const kind of KINDS) {
    for (const only of ['', 'entities', 'telegraphs']) {
      const browser = await launch(false, FREE);
      const r = await measure(browser, kind, { scene: 'boss', copies: '10', ticks: '600', mode: 'free', only });
      results.split.push({ only: only || 'all', ...r });
      show(`split-${only || 'all'}`, r);
      await browser.close();
      save();
    }
  }
}

// ---------- ảnh ----------
if (phases.has('shots')) {
  fs.mkdirSync(`${here}shots`, { recursive: true });
  results.shots = { diff: [], scale: [] };
  const png = (d) => Buffer.from(d.split(',')[1], 'base64');
  const browser = await launch(false);
  const lab = await browser.newPage();
  const compare = (a, b) => lab.evaluate(async ([x, y]) => {
    const load = async (d) => { const i = new Image(); i.src = d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); };
    const [p, q] = [await load(x), await load(y)];
    const out = document.createElement('canvas');
    out.width = p.width; out.height = p.height;
    const c = out.getContext('2d');
    const o = c.createImageData(p.width, p.height);
    let any = 0; let big = 0;
    const colors = [new Set(), new Set()];
    for (let i = 0; i < p.data.length; i += 4) {
      const d = Math.max(...[0, 1, 2].map((k) => Math.abs(p.data[i + k] - q.data[i + k])));
      if (d > 2) any++;
      if (d > 32) big++;
      colors[0].add(p.data[i] << 16 | p.data[i + 1] << 8 | p.data[i + 2]);
      colors[1].add(q.data[i] << 16 | q.data[i + 1] << 8 | q.data[i + 2]);
      o.data.set(d > 32 ? [255, 0, 80, 255] : d > 2 ? [255, 200, 0, 255] : [p.data[i] / 4, p.data[i + 1] / 4, p.data[i + 2] / 4, 255], i);
    }
    c.putImageData(o, 0, 0);
    const n = p.width * p.height;
    return { size: `${p.width}x${p.height}`, differ: any / n, differOver32: big / n, colors: colors.map((s) => s.size), png: out.toDataURL() };
  }, [a, b]);
  for (const [scene, ticks] of [['duel', 900], ['boss', 560], ['boss', 1500], ['boss', 2260], ['boss', 2980]]) {
    const img = {};
    const hash = {};
    for (const kind of KINDS) {
      const { ctx, page, errors } = await open(browser, url(kind, { scene, ticks: String(ticks), mode: 'shot' }));
      img[kind] = await page.evaluate(() => window.__spike.grab());
      hash[kind] = await page.evaluate(() => window.__spike.result.hashes.at(-1));
      fs.writeFileSync(`${here}shots/${scene}-${ticks}-${kind}.png`, png(img[kind]));
      if (errors.length) console.log(kind, errors);
      await ctx.close();
    }
    for (const [a, b] of [['blocks', 'phaser'], ['canvas', 'phaser']]) {
      const d = await compare(img[a], img[b]);
      fs.writeFileSync(`${here}shots/${scene}-${ticks}-diff-${a}-${b}.png`, png(d.png));
      results.shots.diff.push({ scene, ticks, a, b, size: d.size, differPct: round(d.differ * 100, 2), differOver32Pct: round(d.differOver32 * 100, 2), colors: d.colors, sameHash: new Set(Object.values(hash)).size === 1 });
    }
  }
  // Phóng nguyên lần: mỗi điểm ảnh nội bộ phải là một khối k×k đồng màu trên màn hình.
  for (const dpr of [1, 1.25, 1.5, 2]) {
    for (const kind of KINDS) {
      const { ctx, page } = await open(browser, url(kind, { scene: 'boss', ticks: '560', mode: 'shot' }), dpr);
      const native = await page.evaluate(() => window.__spike.grab());
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const shot = `data:image/png;base64,${(await page.screenshot()).toString('base64')}`;
      const k = Math.floor(Math.min((1440 * dpr) / 480, (810 * dpr) / 270));
      const r = await lab.evaluate(async ([x, y, k]) => {
        const load = async (d) => { const i = new Image(); i.src = d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); };
        const [n, s] = [await load(x), await load(y)];
        let bad = 0;
        for (let j = 0; j < 270; j++) for (let i = 0; i < 480; i++) {
          let ok = true;
          for (let v = 0; v < k && ok; v++) for (let u = 0; u < k && ok; u++) {
            const a = ((j * k + v) * s.width + i * k + u) * 4;
            const b = (j * 480 + i) * 4;
            for (let c = 0; c < 3; c++) if (Math.abs(s.data[a + c] - n.data[b + c]) > 2) ok = false;
          }
          if (!ok) bad++;
        }
        return { page: `${s.width}x${s.height}`, badPct: (bad / (480 * 270)) * 100 };
      }, [native, shot, k]);
      results.shots.scale.push({ dpr, kind, k, page: r.page, badPct: round(r.badPct, 3) });
      await ctx.close();
    }
  }
  await browser.close();
  save();
  console.log(JSON.stringify(results.shots, null, 1));
}

await server.close();
