/** Lấy hình của từng khóa trong bảng kê, đúng thứ tự game dùng: khóa riêng → khóa mượn → hình mã cũ. Chạy trong trình duyệt. */
import type { ContentDb } from '../../../src/contract/content';
import type { SignalId } from '../../../src/contract/sim';
import { loadContent, loadLocales } from '../../../src/content/load';
import { t } from '../../../src/i18n';
import { gfxStores, type Stores } from '../../../src/gfx/index';
import { candidates } from '../../../src/gfx/keys';
import { drawActor, poseOf } from '../../../src/render/actors';
import { Backgrounds } from '../../../src/render/backgrounds';
import { drawInteractIcon, type InteractKind } from '../../../src/render/interacts';
import { Palette, type Tone } from '../../../src/render/palette';
import { drawScenery } from '../../../src/render/scenery';
import { drawIconCode } from '../../../src/render/signals';
import { drawGate } from '../../../src/render/world';

export type Ctx = CanvasRenderingContext2D;
export interface Item { key: string; lot: string; render: string; w: number; h: number; anchor: [number, number]; hitbox?: [number, number]; frames: number; ticks: number | null; optional?: boolean; wired?: boolean }
/** new: có tệp riêng. borrow: game mượn khóa khác. old: hình mã cũ. none: không có gì để vẽ. */
export type Source = 'new' | 'borrow' | 'old' | 'none';
export interface Art { image: HTMLCanvasElement; source: Source }

export const inventory = Object.values(import.meta.glob<{ items: Item[] }>('/assets/gfx/inventory.json', { eager: true, import: 'default' }))[0] as { items: Item[] };
export const db: ContentDb = loadContent();
loadLocales();
export const palette = new Palette(db);
const colours = (db.files['content/art/palette.json'] as { colors: Record<string, unknown> }).colors;
export const playable = (db.files['content/combat/fighters.json'] as { fighters: { id: string; playable: boolean; moves: Record<string, string> }[] }).fighters.filter((f) => f.playable);

export function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const el = document.createElement('canvas');
  el.width = Math.max(1, Math.round(w));
  el.height = Math.max(1, Math.round(h));
  const c = el.getContext('2d', { willReadFrequently: true }) as Ctx;
  c.imageSmoothingEnabled = false;
  return [el, c];
}
export const wait = (ms: number): Promise<void> => new Promise((r) => { setTimeout(r, ms); });

/** Kho hình của game; rig tải lười nên phải đợi kho rig vào danh sách. */
export async function readyStores(): Promise<Stores> {
  const stores = gfxStores('rig') as Stores;
  const { artFiles } = await import('../../../src/gfx/rig-files');
  const first = Object.values(artFiles)[0]?.key;
  for (let i = 0; i < 200 && first && !stores.some((s) => Object.keys(s.entries).some((k) => k === first || k.startsWith(`${first}/`))); i++) await wait(25);
  return stores;
}
export const preload = async (stores: Stores, prefix: string): Promise<void> => { for (const s of stores) await s.preload(prefix); };

// ───── tên tiếng Việt ─────
const units: Record<string, { colorKey?: string; nameKey?: string }> = {};
(function scan(v: unknown, id: string): void {
  if (!v || typeof v !== 'object') return;
  const o = v as Record<string, unknown>;
  const name = typeof o['id'] === 'string' ? o['id'] : id;
  if (typeof o['nameKey'] === 'string' || typeof o['colorKey'] === 'string') units[name] ??= o;
  for (const [k, x] of Object.entries(o)) scan(x, k);
})(Object.entries(db.files).filter(([p]) => p.startsWith('content/combat/')).map(([, f]) => f), '');
const say = (key: string | undefined): string => { const s = key ? t(key) : ''; return !s || s === key || s.includes(key as string) ? '' : s; };
export const nameOf = (id: string): string => { const base = id.replace(/\.(small|p2)$/, ''); return say(units[base]?.nameKey) || say(`name.${base.replace(/^face\./, '')}`); };

// ───── hình mã cũ (cùng cách gọi với src/gfx/preview.ts) ─────
function tone(id: string): Tone {
  return palette.tone([units[id]?.colorKey, `c.${id}`].find((k) => k && k in colours) ?? 'c.scene.paper');
}
const moves = new Map(playable.map((f) => [f.id, f.moves]));
/** Trạng thái thô của sim ứng với đuôi khóa. */
function rawState(id: string, state: string): string {
  const m = /^(.+)\.(startup|active|recovery)$/.exec(state);
  return m ? `move:${moves.get(id)?.[m[1] as string] ?? `move.${id.split('.').pop()}.${m[1]}`}:${m[2]}` : state ? state.replace('.', ':') : 'idle';
}
const bgs = new Backgrounds(palette);
function drawOld(c: Ctx, it: Item, tick: number): boolean {
  const [family, rawId, state = ''] = it.key.split('/') as [string, string, string?];
  const id = rawId.replace(/\.(small|p2)$/, '');
  const [w, h] = it.hitbox ?? [it.w, it.h];
  const idle = { phase: 'idle' as const, tick };
  switch (family) {
    case 'actor': case 'enemy': case 'boss': case 'prop': {
      const raw = rawState(id, state);
      drawActor(c, id, family === 'actor' ? 'fighter' : family, { ...poseOf(raw, tick), state: raw }, w, h, tone(id));
      return true;
    }
    case 'door': { const portal = rawId.startsWith('portal'); const def = portal ? 'prop.layer_door' : 'prop.exit'; drawActor(c, def, 'prop', { ...idle, state: portal ? rawId.replace('.', ':') : `door:${rawId}` }, w, h, tone(def)); return true; }
    case 'pickup': case 'tool': case 'upgrade': {
      const def = family === 'tool' || rawId === 'tool' ? 'prop.bo_noi_am' : family === 'upgrade' || rawId === 'upgrade' ? 'prop.ba_tam_the' : 'prop.to_nhap';
      drawActor(c, def, 'prop', { ...idle, state: `pickup:${rawId}` }, w, h, tone(def));
      return true;
    }
    case 'signal': drawIconCode(c, rawId as SignalId, 0, 0, palette.signal(rawId as SignalId), palette.ink); return true;
    case 'scenery': drawScenery(c, rawId, palette, tick); return true;
    case 'icon': if (!rawId.startsWith('interact.')) return false; drawInteractIcon(c, rawId.slice(9) as InteractKind, 0, 0, palette.signal('sig.objective'), palette.ink); return true;
    case 'cast': { const boss = rawId.startsWith('boss_'); const def = boss ? `boss.${rawId.slice(5)}` : rawId; drawActor(c, def, boss ? 'boss' : 'npc', idle, boss ? 90 : 40, 118, tone(def)); return true; }
    case 'tile': {
      const th = palette.theme(rawId);
      if (state === 'shelf' || state === 'shutter') { drawGate(c, { x: (it.w - 24) / 2, y: 0, w: 24, h: it.h }, state, th); return true; } // cửa thật rộng 20–24 px
      c.fillStyle = state === 'solid' ? th.solid : th.top; c.fillRect(0, 0, it.w, state === 'solid' ? it.h : 3);
      c.fillStyle = state === 'solid' ? th.top : th.line;
      if (state === 'solid') c.fillRect(0, 0, it.w, 3); else for (let x = 2; x < it.w - 2; x += 8) c.fillRect(x, 3, 4, 2);
      return true;
    }
    case 'bg': if (state !== 'far') return false; bgs.draw(c, rawId, 0, 0); return true;
    default: return false;
  }
}

/** Khóa mượn theo đúng luật của src/gfx/keys.ts. */
function borrowed(key: string): string[] {
  const [family, rawId, state = ''] = key.split('/') as [string, string, string?];
  if (family === 'tool') return ['pickup/tool'];
  if (family === 'upgrade') return ['pickup/upgrade'];
  if (!/^(actor|enemy|boss|prop)$/.test(family)) return [];
  const own = candidates(`${family}/${rawId}`, rawState(rawId, state));
  return family === 'boss' && rawId.endsWith('.p2') ? own.flatMap((k) => [k, k.replace('.p2/', '/')]) : own;
}

/** Bỏ phần trong suốt quanh hình. */
function trim(src: HTMLCanvasElement): HTMLCanvasElement | null {
  const d = (src.getContext('2d') as Ctx).getImageData(0, 0, src.width, src.height).data;
  let [x0, y0, x1, y1] = [src.width, src.height, -1, -1];
  for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) if (d[(y * src.width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const [el, c] = canvas(x1 - x0 + 1, y1 - y0 + 1);
  c.drawImage(src, -x0, -y0);
  return el;
}
/** Viền mực 1 px mà renderer thêm quanh thực thể; vệt bán trong suốt không có viền. */
function inked(src: HTMLCanvasElement, rig: boolean): HTMLCanvasElement {
  const [mask, m] = canvas(src.width, src.height);
  m.drawImage(src, 0, 0);
  const px = m.getImageData(0, 0, mask.width, mask.height);
  if (rig) { for (let i = 3; i < px.data.length; i += 4) if (px.data[i] !== 255) px.data[i] = 0; m.putImageData(px, 0, 0); }
  m.globalCompositeOperation = 'source-in'; m.fillStyle = palette.ink; m.fillRect(0, 0, mask.width, mask.height);
  const [el, c] = canvas(src.width + 2, src.height + 2);
  for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]] as const) c.drawImage(mask, x, y);
  c.drawImage(src, 1, 1);
  return el;
}
const FLAT = /^(tile|bg|ui)\//;
const ENTITY = /^(actor|enemy|boss|prop|door|pickup|tool|upgrade)\//;
/** Khung đại diện, tính theo phần của hoạt ảnh. */
const POSE_AT = (key: string): number => (/\/(idle|spawn|guard)$/.test(key) ? 0 : /\/run$/.test(key) ? 0.25 : /\/(ko|jump|fall)$/.test(key) ? 0.99 : /\.(startup)$/.test(key) ? 0.8 : /\.(active|recovery)$/.test(key) ? 0.4 : /\/dodge$/.test(key) ? 0.4 : 0);

/** Hình đại diện của một khóa. Kho phải đã nạp các khóa ứng viên (hàm này tự nạp). */
export async function artOf(stores: Stores, it: Item): Promise<Art> {
  for (const key of new Set([it.key, ...borrowed(it.key)])) for (const s of stores) {
    const e = s.entries[key];
    if (!e) continue;
    await s.preload(key);
    let index = e.render === 'strip' ? Math.min(e.frames - 1, Math.floor(e.frames * POSE_AT(it.key))) : 0;
    let f = s.lookup(key) && s.at(key, index);
    for (let i = 0; !f && i < 40; i++) { await wait(25); f = s.lookup(key) && s.at(key, index); }
    if (!f) continue; // tệp hỏng: game cũng bỏ qua
    let image = f.image;
    if (FLAT.test(it.key)) {
      if (key.startsWith('tile/') && e.frames > 1) { // mọi biến thể đứng cạnh nhau
        const [el, c] = canvas(e.frames * (e.w + 4) - 4, e.h);
        for (index = 0; index < e.frames; index++) { const v = s.at(key, index); if (v) c.drawImage(v.image, index * (e.w + 4), 0); }
        image = el;
      }
    } else { const cut = trim(image); if (!cut) continue; image = ENTITY.test(it.key) ? inked(cut, true) : cut; }
    return { image, source: key === it.key ? 'new' : 'borrow' };
  }
  const flat = FLAT.test(it.key);
  const pad = flat ? 0 : 150;
  const [el, c] = canvas(it.w + pad * 2, it.h + pad * 2);
  c.translate(pad + it.anchor[0], pad + it.anchor[1]);
  const tick = /\/run$/.test(it.key) ? 8 : /\.(startup|active|recovery)$|\/ko$/.test(it.key) ? 6 : 0;
  if (!drawOld(c, it, tick)) return { image: el, source: 'none' };
  c.setTransform(1, 0, 0, 1, 0, 0);
  const cut = flat ? el : trim(el);
  return cut ? { image: ENTITY.test(it.key) ? inked(cut, false) : cut, source: 'old' } : { image: el, source: 'none' };
}
