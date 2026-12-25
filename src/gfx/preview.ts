/** CÔNG CỤ DEV: xem thử hình (preview.html). Chuỗi ở đây cố ý viết thẳng, không qua locales: người chơi không thấy trang này. */
import type { SimSnapshot } from '../contract/sim';
import { loadContent } from '../content/load';
import { drawActor, poseOf } from '../render/actors';
import { Backgrounds } from '../render/backgrounds';
import { describeInteracts, drawInteractIcon, type InteractKind } from '../render/interacts';
import { Palette } from '../render/palette';
import { drawScenery } from '../render/scenery';
import { drawIconCode } from '../render/signals';
import { CanvasWorldRenderer } from '../render/world';
import { createSim, makeStoryBot } from '../sim/index';
import type { RoomFile } from '../contract/content';
import type { SignalId } from '../contract/sim';
import { gfxStores, setArt, type Frame, type Stores } from './index';
import * as art from './rig-files';
import { isRig, keysOf, solve, tickOfFrame, type RigFile, type ShapeFile } from './rig';
import type { GfxSpec } from './manifest';

type Ctx = CanvasRenderingContext2D;
interface Item extends GfxSpec { key: string; lot: string; optional?: boolean; ticks: number | null; frames: number; note?: string }
const inventory = Object.values(import.meta.glob<{ lots: { id: string; title: string }[]; items: Item[] }>('/assets/gfx/inventory.json', { eager: true, import: 'default' }))[0] ?? { lots: [], items: [] };
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const db = loadContent();
const palette = new Palette(db);
const colours = (db.files['content/art/palette.json'] as { colors: Record<string, unknown> }).colors;
const url = new URLSearchParams(location.search);

let files: Record<string, RigFile | ShapeFile> = art.artFiles;
const stores = gfxStores('rig') as Stores;
setArt(files, art.paletteJson);
const owner = (key: string): RigFile | ShapeFile | undefined => Object.values(files).find((f) => { try { return keysOf(f).includes(key); } catch { return false; } });

// ───── hình cũ ─────
const units: Record<string, { colorKey?: string }> = Object.assign({}, ...Object.entries(db.files).filter(([p]) => p.startsWith('content/combat/')).map(([, f]) => { const o = f as Record<string, object>; return { ...(o['objects'] ?? {}), ...(o['enemies'] ?? {}) }; }));
function tone(id: string): ReturnType<Palette['tone']> {
  const key = [units[id]?.colorKey, `c.${id}`, `c.${id.replace(/^prop\./, 'prop.')}`].find((k) => k && k in colours);
  return palette.tone(key ?? 'c.scene.paper');
}
const bgs = new Backgrounds(palette);
/** Vẽ hình mã hiện nay của khóa, điểm neo ở gốc tọa độ. false = game không có hình cũ riêng cho khóa này. */
function drawOld(c: Ctx, it: Item, tick: number): boolean {
  const [family, rawId, state = ''] = it.key.split('/') as [string, string, string?];
  const id = rawId.replace(/\.(small|p2)$/, '');
  const [w, h] = it.hitbox ?? [it.w, it.h];
  const phase = /\.(startup|active|recovery)$/.exec(state)?.[1];
  const raw = phase ? `move:x:${phase}` : state || 'idle';
  if (['actor', 'enemy', 'boss', 'prop'].includes(family)) {
    const kind = family === 'actor' ? 'fighter' : family;
    drawActor(c, id, kind, { ...poseOf(raw, tick), state: raw.replace('.', ':') }, w, h, tone(id));
    return true;
  }
  if (family === 'door' || family === 'pickup' || family === 'tool' || family === 'upgrade') {
    const def = family === 'door' ? (rawId.startsWith('portal') ? 'prop.layer_door' : 'prop.exit') : 'prop.to_nhap';
    drawActor(c, def, 'prop', { phase: 'idle', tick, state: family === 'door' ? (rawId.startsWith('portal') ? rawId.replace('.', ':') : `door:${rawId}`) : `pickup:${rawId}` }, w, h, tone(def));
    return true;
  }
  if (family === 'signal') { drawIconCode(c, rawId as SignalId, 0, 0, palette.signal(rawId as SignalId), palette.ink); return true; }
  if (family === 'scenery') { drawScenery(c, rawId, palette, tick); return true; }
  if (family === 'icon' && rawId.startsWith('interact.')) { drawInteractIcon(c, rawId.slice(9) as InteractKind, 0, 0, palette.signal('sig.objective'), palette.ink); return true; }
  if (family === 'cast') {
    const boss = rawId.startsWith('boss_');
    const def = boss ? `boss.${rawId.slice(5)}` : rawId;
    drawActor(c, def, boss ? 'boss' : 'npc', { phase: 'idle', tick }, boss ? 90 : 40, 118, tone(def));
    return true;
  }
  if (family === 'tile') {
    const t = palette.theme(rawId);
    if (state === 'shelf' || state === 'shutter') return false;
    c.fillStyle = state === 'solid' ? t.solid : t.top; c.fillRect(0, 0, it.w, state === 'solid' ? it.h : 3);
    c.fillStyle = state === 'solid' ? t.top : t.line;
    if (state === 'solid') c.fillRect(0, 0, it.w, 3); else for (let x = 2; x < it.w - 2; x += 8) c.fillRect(x, 3, 4, 2);
    return true;
  }
  if (family === 'bg' && state === 'far') { bgs.draw(c, rawId, 0); return true; }
  return false;
}

// ───── hình từ tệp ─────
const kindOfKey = (it: Item): string | undefined => (/\.(startup|active|recovery)$/.test(it.key) && it.ticks ? 'phase' : undefined);
/** Khung ở tick t; hoạt ảnh pha được trải đúng độ dài thật như trong game. */
function newFrame(it: Item, t: number): Frame | null {
  for (const s of stores) {
    const e = s.entries[it.key];
    if (!e || !s.lookup(it.key)) continue;
    const n = kindOfKey(it) ? Math.floor((t * e.frames) / (it.ticks as number)) : Math.floor((t * e.fps) / 60);
    return s.at(it.key, e.render === 'strip' ? (e.loop ? n % e.frames : Math.min(e.frames - 1, n)) : 0);
  }
  return null;
}
const hasFile = (it: Item): boolean => stores.some((s) => s.has(it.key));
function lengthOf(it: Item): number {
  const e = stores.map((s) => s.entries[it.key]).find(Boolean);
  return Math.max(1, it.ticks ?? (e && e.fps > 0 ? Math.round((e.frames * 60) / e.fps) : 60));
}

interface Card { it: Item; el: HTMLButtonElement; old: HTMLCanvasElement; now: HTMLCanvasElement | null }
let cards: Card[] = [];
let picked: Item | null = null;
let clock = 0;
let playing = true;
let seen = new Set<Element>();
const watch = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
const zoom = (): number => Number($<HTMLSelectElement>('zoom').value);
const on = (id: string): boolean => $<HTMLInputElement>(id).checked;
function size(c: HTMLCanvasElement, w: number, h: number, k: number): void { c.width = w; c.height = h; c.style.width = `${w * k}px`; c.style.height = `${h * k}px`; }

function build(): void {
  const lot = $<HTMLSelectElement>('lot').value;
  const src = $<HTMLSelectElement>('src').value;
  const all = inventory.items.filter((i) => i.lot === lot);
  const list = all.filter((i) => src === 'all' || hasFile(i) === (src === 'file'));
  watch.disconnect(); seen = new Set();
  cards = list.map((it) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'card'; el.dataset['key'] = it.key;
    const pair = document.createElement('div'); pair.className = 'pair';
    const k = it.render === 'layer' ? 0.5 : zoom();
    const old = document.createElement('canvas'); size(old, it.w, it.h, k); pair.append(old);
    let now: HTMLCanvasElement | null = null;
    if (hasFile(it)) {
      const e = stores.map((s) => s.entries[it.key]).find(Boolean) as GfxSpec;
      now = document.createElement('canvas'); size(now, e.w, e.h, k); pair.append(now);
    } else { const no = document.createElement('span'); no.className = 'none'; no.textContent = 'thiếu'; pair.append(no); } // i18n-ignore: dev tool page, never shown to players
    const name = document.createElement('small'); name.textContent = `${it.key}${it.optional ? ' (tùy chọn)' : ''}`; // i18n-ignore: dev tool page, never shown to players
    el.append(pair, name);
    el.onclick = () => { pick(it); };
    watch.observe(el);
    return { it, el, old, now };
  });
  $('grid').replaceChildren(...cards.map((c) => c.el));
  $('count').textContent = `${all.filter(hasFile).length}/${all.length} khóa đã có tệp`; // i18n-ignore: dev tool page, never shown to players
}
function pick(it: Item): void {
  picked = it; clock = 0;
  $('detail').hidden = false;
  for (const c of cards) c.el.setAttribute('aria-pressed', String(c.it === it));
  $<HTMLInputElement>('tick').max = String(lengthOf(it) - 1);
  const f = owner(it.key);
  $('info').textContent = [it.key, `khung ${it.w}×${it.h}, neo ${it.anchor.join(',')}, hộp ${it.hitbox?.join('×') ?? 'không có'}`, `dài thật: ${it.ticks ?? 'tự do'} tick`, it.note ?? '', f ? `tệp: ${isRig(f) ? 'rigs' : 'shapes'}/${f.key}\n${f.note ?? ''}` : ''].filter(Boolean).join('\n'); // i18n-ignore: dev tool page, never shown to players
}
function overlay(c: Ctx, ax: number, ay: number, box: readonly [number, number] | undefined): void {
  if (!on('boxes')) return;
  c.lineWidth = 1; c.strokeStyle = '#00d0a0';
  if (box) c.strokeRect(ax - box[0] / 2 + 0.5, ay - box[1] + 0.5, box[0] - 1, box[1] - 1);
  c.fillStyle = '#ff2fd0'; c.fillRect(ax - 2, ay, 5, 1); c.fillRect(ax, ay - 2, 1, 5);
}
function paintOld(c: HTMLCanvasElement, it: Item, t: number): void {
  const x = c.getContext('2d') as Ctx;
  x.clearRect(0, 0, c.width, c.height);
  x.save(); x.translate(it.anchor[0], it.anchor[1]);
  const ok = drawOld(x, it, t);
  x.restore();
  if (ok) overlay(x, it.anchor[0], it.anchor[1], it.hitbox); else { x.fillStyle = '#888'; x.fillRect(0, c.height / 2, c.width, 1); }
}
function big(): void {
  const it = picked; if (!it) return;
  const cv = $<HTMLCanvasElement>('big');
  const t = Math.floor(clock) % lengthOf(it);
  const f = newFrame(it, t);
  const e = f?.entry ?? it;
  if (cv.width !== e.w || cv.height !== e.h) size(cv, e.w, e.h, it.render === 'layer' ? 1 : Math.max(2, Math.min(8, Math.floor(720 / e.w))));
  const c = cv.getContext('2d') as Ctx;
  c.clearRect(0, 0, cv.width, cv.height);
  if (!f) paintOld(cv, it, t);
  else {
    if (on('onion') && f.entry.frames > 1) for (const d of [-1, 1]) { const g = stores.find((s) => s.has(it.key))?.at(it.key, (f.index + d + f.entry.frames) % f.entry.frames); if (g) { c.globalAlpha = 0.28; c.drawImage(g.image, 0, 0); } }
    c.globalAlpha = on('bones') ? 0.55 : 1;
    c.drawImage(f.image, 0, 0);
    c.globalAlpha = 1;
    overlay(c, f.ax, f.ay, it.hitbox);
    const rig = owner(it.key);
    const a = rig && isRig(rig) ? rig.anims[it.key === rig.key ? 'base' : it.key.slice(rig.key.length + 1)] : undefined;
    if (on('bones') && rig && isRig(rig) && a) {
      const bones = new Map(solve(rig, a, tickOfFrame(a, f.index)).map((b) => [b.id, b]));
      c.strokeStyle = '#ffe08a'; c.fillStyle = '#ff2fd0';
      for (const b of bones.values()) if (b.visible) {
        const p = b.parent ? bones.get(b.parent) : undefined;
        if (p) { c.beginPath(); c.moveTo(p.x + 0.5, p.y + 0.5); c.lineTo(b.x + 0.5, b.y + 0.5); c.stroke(); }
        c.fillRect(b.x, b.y, 1, 1);
      }
    }
  }
  $<HTMLInputElement>('tick').value = String(t);
  $('tickOut').textContent = `tick ${t}/${lengthOf(it)}${f ? `, khung ${f.index + 1}/${f.entry.frames}` : ', hình cũ'}`; // i18n-ignore: dev tool page, never shown to players
}
function step(d: number): void {
  const it = picked; if (!it) return;
  setPlaying(false);
  const n = lengthOf(it);
  const start = newFrame(it, Math.floor(clock) % n)?.index;
  for (let i = 0; i < n; i++) { clock = (Math.floor(clock) + d + n) % n; if (newFrame(it, clock)?.index !== start) break; }
}
function setPlaying(v: boolean): void { playing = v; $('play').textContent = v ? 'Dừng' : 'Chạy'; } // i18n-ignore: dev tool page, never shown to players

// ───── cảnh thật ─────
/** ?party=quang,son: đội hình của cảnh thật; tên lạ bị bỏ qua. */
function partyOf(q: string | null): string[] {
  const known = new Set((db.files['content/combat/fighters.json'] as { fighters: { id: string; playable: boolean }[] }).fighters.filter((f) => f.playable).map((f) => f.id));
  const list = [...new Set((q ?? '').split(',').map((s) => s.trim()).filter((s) => known.has(s)))].slice(0, 2);
  return list.length ? list : ['an', 'linh'];
}
let scene: { step(): void } | null = null;
function startScene(): void {
  const room = Object.entries(db.files).filter(([p]) => p.startsWith('content/rooms/zones')).flatMap(([, f]) => (f as RoomFile).rooms).find((r) => r.theme === 'archive');
  if (!room) return;
  const sim = createSim({ mode: 'story', seed: 11, roomId: room.id, teams: [{ control: 'p1', members: partyOf(url.get('party')) }] }, db);
  const bot = makeStoryBot();
  const about = describeInteracts(room, new Set());
  // Renderer đọc chế độ từ địa chỉ lúc khởi tạo, nên đặt tạm ?gfx cho từng bản.
  const make = (id: string, mode: string): CanvasWorldRenderer => {
    const q = new URLSearchParams(location.search); q.set('gfx', mode);
    history.replaceState(null, '', `?${q}`);
    const r = new CanvasWorldRenderer($<HTMLCanvasElement>(id).getContext('2d') as Ctx, palette, () => ({ shake: false, reduceFlash: false, debug: false }), about);
    r.resize();
    return r;
  };
  const pair = [make('old', 'off'), make('new', 'rig')];
  let prev: SimSnapshot = structuredClone(sim.snapshot());
  scene = { step() {
    if (sim.result()) return;
    sim.step([bot(sim.snapshot())]);
    const events = sim.drainEvents();
    const now = structuredClone(sim.snapshot());
    for (const r of pair) { r.events(events); r.draw(prev, now, 1); }
    prev = now;
  } };
}
let last = performance.now();
let owed = 0;
function loop(now: number): void {
  const dt = Math.min(100, now - last); last = now;
  if (playing) clock += dt * 0.06;
  owed += dt * 0.06;
  for (; owed >= 1; owed--) if (scene && !$('scene').hidden) scene.step();
  for (const c of cards) if (seen.has(c.el)) {
    const t = Math.floor(clock) % lengthOf(c.it);
    paintOld(c.old, c.it, t);
    const f = c.now && newFrame(c.it, t);
    if (c.now && f) { const x = c.now.getContext('2d') as Ctx; x.clearRect(0, 0, c.now.width, c.now.height); x.drawImage(f.image, 0, 0); overlay(x, f.ax, f.ay, c.it.hitbox); }
  }
  big();
  requestAnimationFrame(loop);
}

for (const l of inventory.lots) $('lot').append(new Option(`${l.id}: ${l.title}`, l.id));
if (url.get('lot')) $<HTMLSelectElement>('lot').value = url.get('lot') as string;
for (const id of ['lot', 'src', 'zoom']) $(id).onchange = build;
$('paper').onchange = () => { document.body.classList.toggle('paper', on('paper')); };
$('play').onclick = () => { setPlaying(!playing); };
$('prev').onclick = () => { step(-1); };
$('next').onclick = () => { step(1); };
$('tick').oninput = () => { setPlaying(false); clock = Number($<HTMLInputElement>('tick').value); };
const showScene = (): void => { const s = $('scene'); s.hidden = !s.hidden; if (!s.hidden && !scene) startScene(); };
$('sceneBtn').onclick = showScene;
build();
const key = url.get('key');
const start = inventory.items.find((i) => i.key === key);
if (start) pick(start);
if (url.get('scene')) showScene();
requestAnimationFrame(loop);

// Sửa rig/shape là thấy ngay, không mất chỗ đang xem.
import.meta.hot?.accept('./rig-files.ts', (m) => {
  if (!m) return;
  files = (m as unknown as typeof art).artFiles;
  setArt(files, (m as unknown as typeof art).paletteJson);
  build();
  if (picked) { const t = clock; pick(picked); clock = t; }
});
