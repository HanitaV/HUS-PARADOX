/** Khung đo dùng chung: sim thật + bot thật + vòng lặp như src/app/battle.ts, renderer cắm vào sau. */
import { TICK_HZ, type Sim, type SimConfig, type SimEvent, type SimSnapshot } from '../../src/contract/sim';
import { loadContent } from '../../src/content/load';
import { Palette } from '../../src/render/palette';
import { View } from '../../src/render/view';
import type { RenderOptions, WorldRenderer } from '../../src/render/world';
import { createSim, makeStoryBot } from '../../src/sim/index';

export interface Mounted { renderer: WorldRenderer; canvas: HTMLCanvasElement }
export type Mount = (frame: HTMLElement, palette: Palette, options: () => RenderOptions) => Mounted | Promise<Mounted>;

export interface SpikeResult {
  scene: string; copies: number; mode: string; ticks: number; fights: number;
  /** Mốc tính từ lúc điều hướng, ms. */
  boot: { script: number; ready: number; firstDraw: number; firstFrame: number };
  firstDrawMs: number;
  draw: number[]; interval: number[]; work: number[];
  hashes: number[];
  entities: number; telegraphs: number; maxEntities: number; maxTelegraphs: number;
  isolated: boolean; heap: number | null;
}
declare global {
  interface Window { __spike: { done: boolean; error: string | null; result: SpikeResult | null; grab: (() => string) | null } }
}

const STEP = 1000 / TICK_HZ;
const MAX_STEPS = 6;
const SPREAD = 480;
/** Chẩn đoán: chỉ vẽ thực thể hoặc chỉ vẽ vùng báo, để biết phần nào tốn. */
const ONLY = new URLSearchParams(location.search).get('only');

function config(scene: string, seed: number): SimConfig {
  return scene === 'duel'
    ? { mode: 'duel', seed, roomId: 'arena.t1_san_thuong', teams: [{ control: 'ai', members: ['an', 'quang'] }, { control: 'ai', members: ['linh', 'son'] }] }
    : { mode: 'story', seed, roomId: 'room.c2.xs_cuoi', teams: [{ control: 'p1', members: ['an', 'son'] }] };
}

/** Nhân bản thực thể và telegraph trong khung nhìn. Chỉ là dữ liệu cho lớp vẽ, sim không biết gì. */
function multiply(full: SimSnapshot, copies: number): SimSnapshot {
  const s = ONLY === 'entities' ? { ...full, telegraphs: [] } : ONLY === 'telegraphs' ? { ...full, entities: full.entities.filter((e) => e.kind === 'zone') } : full;
  if (copies <= 1) return s;
  const entities = [...s.entities];
  const telegraphs = [...s.telegraphs];
  const left = s.camera.x;
  for (let i = 1; i < copies; i++) {
    const dy = -((i * 29) % 150);
    const move = (x: number) => left + ((((x - left + i * 53) % SPREAD) + SPREAD) % SPREAD);
    for (const e of s.entities) entities.push({ ...e, id: e.id + i * 1_000_000, x: move(e.x), y: e.y + dy });
    for (const t of s.telegraphs) {
      const x = move(t.x);
      telegraphs.push({ ...t, id: t.id + i * 1_000_000, x, y: t.y + dy, ...(t.x2 === undefined ? {} : { x2: t.x2 + x - t.x }), ...(t.y2 === undefined ? {} : { y2: t.y2 + dy }) });
    }
  }
  return { ...s, entities, telegraphs };
}

export function canvas2d(make: (ctx: CanvasRenderingContext2D, palette: Palette, options: () => RenderOptions) => WorldRenderer): Mount {
  return (frame, palette, options) => {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 270;
    canvas.className = 'fill';
    frame.append(canvas);
    return { canvas, renderer: make(new View(frame, canvas).ctx, palette, options) };
  };
}

export async function run(mount: Mount): Promise<void> {
  const script = performance.now();
  window.__spike = { done: false, error: null, result: null, grab: null };
  try {
    await go(mount, script);
  } catch (e) {
    window.__spike.error = String(e instanceof Error ? e.stack : e);
    throw e;
  }
}

async function go(mount: Mount, script: number): Promise<void> {
  const q = new URLSearchParams(location.search);
  const scene = q.get('scene') ?? 'duel';
  const copies = Number(q.get('copies') ?? 1);
  /** vsync: bước cố định theo đồng hồ thật như game. free: mỗi khung đúng một tick, đo tốc độ tối đa. shot: chạy tới tick rồi dừng. */
  const mode = q.get('mode') ?? 'vsync';
  const ticks = Number(q.get('ticks') ?? 3600);
  let seed = Number(q.get('seed') ?? 1);

  const db = loadContent();
  const options = { shake: true, reduceFlash: false, debug: false };
  const { renderer, canvas } = await mount(document.getElementById('frame') as HTMLElement, new Palette(db), () => options);
  addEventListener('resize', () => renderer.resize());
  const ready = performance.now();

  let sim: Sim = createSim(config(scene, seed), db);
  let bot = makeStoryBot();
  let raw = sim.snapshot();
  let curr = multiply(raw, copies);
  let prev = curr;
  let done = 0;
  let fights = 1;
  const hashes = new Float64Array(ticks);
  let nE = 0;
  let nT = 0;
  let maxE = 0;
  let maxT = 0;

  const tick = () => {
    if (sim.result()) { // hết trận sớm: trận kế tiếp, seed kế tiếp
      sim = createSim(config(scene, ++seed), db);
      bot = makeStoryBot();
      raw = sim.snapshot();
      curr = multiply(raw, copies);
      fights++;
    }
    sim.step(scene === 'duel' ? [0, 0] : [bot(raw)]);
    prev = curr;
    raw = sim.snapshot();
    curr = multiply(raw, copies);
    const list: SimEvent[] = sim.drainEvents();
    renderer.events(list);
    hashes[done++] = sim.hash();
    nE += curr.entities.length;
    nT += curr.telegraphs.length;
    maxE = Math.max(maxE, curr.entities.length);
    maxT = Math.max(maxT, curr.telegraphs.length);
  };

  let t = performance.now();
  renderer.draw(prev, curr, 1);
  const firstDraw = performance.now();
  const firstDrawMs = firstDraw - t;
  const firstFrame = await new Promise<number>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now()))));

  // Cấp phát sẵn để mảng đo không làm nhiễu bộ gom rác. 240 Hz × thời lượng là mức trần.
  const cap = mode === 'free' ? ticks : ticks * 5;
  const draw = new Float64Array(cap);
  const interval = new Float64Array(cap);
  const work = new Float64Array(cap);
  let n = 0;

  if (mode === 'shot') {
    while (done < ticks) { tick(); renderer.draw(prev, curr, 1); }
  } else {
    await new Promise<void>((finish, fail) => {
      let last = performance.now();
      let acc = 0;
      const loop = () => {
        try {
          const now = performance.now();
          const dt = now - last;
          last = now;
          if (mode === 'free') tick();
          else {
            acc = Math.min(acc + dt, STEP * MAX_STEPS);
            while (acc >= STEP && done < ticks) { acc -= STEP; tick(); }
          }
          t = performance.now();
          renderer.draw(prev, curr, mode === 'free' ? 1 : Math.min(1, acc / STEP));
          const end = performance.now();
          if (n < cap) { draw[n] = end - t; interval[n] = dt; work[n] = end - now; n++; }
          if (done >= ticks) finish();
          else requestAnimationFrame(loop);
        } catch (e) { fail(e); }
      };
      requestAnimationFrame(loop);
    });
  }

  const memory = (performance as { memory?: { usedJSHeapSize: number } }).memory;
  window.__spike.grab = () => { renderer.draw(prev, curr, 1); return canvas.toDataURL('image/png'); };
  window.__spike.result = {
    scene, copies, mode, ticks: done, fights,
    boot: { script, ready, firstDraw, firstFrame }, firstDrawMs,
    draw: [...draw.subarray(0, n)], interval: [...interval.subarray(0, n)], work: [...work.subarray(0, n)], hashes: [...hashes],
    entities: nE / done, telegraphs: nT / done, maxEntities: maxE, maxTelegraphs: maxT,
    isolated: crossOriginIsolated, heap: memory ? memory.usedJSHeapSize : null,
  };
  window.__spike.done = true;
}
