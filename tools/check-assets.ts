/**
 * npm run check:assets [-- --lot actor-an] [--strict] [--sample]
 * Soát assets/gfx: rig, shape và PNG. Thiếu hình không phải lỗi (trừ --strict); hình sai thì thoát mã 1.
 * Thông báo bằng tiếng Anh cho agent đọc.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GFX_ROOT, neverDrawn, type GfxEntry } from '../src/gfx/manifest';
import { bitmap, hexRgb, opaque, FX_ALPHA, type Bitmap } from '../src/gfx/raster';
import { entriesOf, isRig, solve, strip, tickOfFrame, type PaletteJson, type RigFile, type ShapeFile } from '../src/gfx/rig';
import { buildManifest, manifestText } from './gfx/build-manifest';
import { readInventory, type Inventory, type InventoryItem } from './gfx/inventory';
import { decodePng } from './gfx/png';
import { readPalette, ROOT, scanArt, type ArtSource } from './gfx/scan';

export interface Problem { level: 'error' | 'warn'; where: string; text: string; lot?: string | undefined }
export interface Report { problems: Problem[]; have: Map<string, ArtSource>; lots: { id: string; done: number; required: number; extra: number; optional: number; missing: string[] }[] }

const MAX_SIDE = 4096;
/** Bóng dáng trùng quá mức này thì hai hình bị coi là khó phân biệt. */
const SAME_ACTOR = 0.86;
const SAME_SIGNAL = 0.72;
/** Khoảng cách OKLab giữa màu chủ đạo của người và màu tín hiệu. */
const NEAR_SIGNAL = 0.13;
const NEAR_PALETTE = 0.09;

export function cutFrames(all: Bitmap, w: number): Bitmap[] {
  return Array.from({ length: Math.floor(all.w / w) }, (_, i) => {
    const b = bitmap(w, all.h);
    for (let y = 0; y < all.h; y++) b.data.set(all.data.subarray((y * all.w + i * w) * 4, (y * all.w + (i + 1) * w) * 4), y * w * 4);
    return b;
  });
}
export function lab(rgb: readonly number[]): [number, number, number] {
  const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const gap = (a: readonly number[], b: readonly number[]): number => { const [p, q] = [lab(a), lab(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
/** Màu → số điểm ảnh của thân hình. */
function colours(list: readonly Bitmap[]): Map<number, number> {
  const n = new Map<number, number>();
  for (const b of list) for (let i = 0; i < b.data.length; i += 4) if ((b.data[i + 3] as number) > 0) { const c = ((b.data[i] as number) << 16) | ((b.data[i + 1] as number) << 8) | (b.data[i + 2] as number); n.set(c, (n.get(c) ?? 0) + 1); }
  return n;
}
const rgbOf = (c: number): [number, number, number] => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
/** Các tông rực chiếm từ 8% thân hình (gộp sắc sáng tối cùng tông, trả sắc nhiều nhất); da, tóc, giấy (ít sắc) bị loại. */
export function mainColours(b: Bitmap): [number, number, number][] {
  const all = [...colours([b])].sort((p, q) => q[1] - p[1]);
  const total = all.reduce((n, [, c]) => n + c, 0);
  const tones: { rgb: [number, number, number]; hue: number; n: number }[] = [];
  for (const [c, n] of all) {
    const [, x, y] = lab(rgbOf(c));
    if (Math.hypot(x, y) < 0.09) continue;
    const hue = Math.atan2(y, x);
    const same = tones.find((t) => Math.abs(Math.atan2(Math.sin(t.hue - hue), Math.cos(t.hue - hue))) < 0.3);
    if (same) same.n += n; else tones.push({ rgb: rgbOf(c), hue, n });
  }
  return tones.filter((t) => t.n / total >= 0.08).map((t) => t.rgb);
}
function box(b: Bitmap): { x0: number; y0: number; x1: number; y1: number } | null {
  let [x0, y0, x1, y1] = [b.w, b.h, -1, -1];
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (opaque(b, x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return x1 < 0 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1 };
}
interface Mask { b: Bitmap; ax: number; ay: number; on: (x: number, y: number) => boolean }
/** Tỷ lệ chồng khít của hai bóng dáng khi đặt trùng điểm neo. */
export function overlap(a: Mask, z: Mask): number {
  let [both, any] = [0, 0];
  const r = Math.max(a.b.w, a.b.h, z.b.w, z.b.h);
  for (let y = -r; y < r; y++) for (let x = -r; x < r; x++) {
    const [p, q] = [a.on(x + a.ax, y + a.ay), z.on(x + z.ax, y + z.ay)];
    if (p || q) any++;
    if (p && q) both++;
  }
  return any ? both / any : 1;
}

/** Luật hình chung cho rig, shape và PNG. */
function checkPicture(frames: readonly Bitmap[], e: GfxEntry, it: InventoryItem, png: boolean, pal: PaletteJson, say: (level: Problem['level'], text: string) => void): void {
  const first = frames[0] as Bitmap;
  if (e.render !== it.render) say('error', `render is "${e.render}", inventory wants "${it.render}"`);
  if (frames.length < it.minFrames) say('error', `${frames.length} frame(s), needs at least ${it.minFrames}`);
  if (frames.some((f) => f.w > MAX_SIDE || f.h > MAX_SIDE) || (e.w * e.frames > MAX_SIDE)) say('error', `strip wider than ${MAX_SIDE} px`);
  if (it.render !== 'strip' && (e.w !== it.w || e.h !== it.h)) say('error', `size ${e.w}x${e.h}, must be ${it.w}x${it.h}`);
  const empty = frames.findIndex((f) => !box(f));
  if (empty >= 0 && it.render !== 'layer') say('error', `frame ${empty} is empty`);
  let clear = 0; let soft = 0;
  for (const f of frames) for (let i = 3; i < f.data.length; i += 4) { const a = f.data[i] as number; if (a === 0) clear++; else if (a !== 255 && a !== FX_ALPHA) soft++; }
  if (it.alpha && clear === 0) say('error', 'background is opaque: leave everything outside the drawing transparent');
  if (!it.alpha && clear > 0) say('error', `${clear} transparent pixels in a picture that must be solid`);
  if (soft) say('warn', `${soft} semi-transparent pixels: use hard pixel edges`);
  if (it.render === 'strip' && !/^(signal|icon)\//.test(it.key)) { // biểu tượng được lấp kín khung
    const cut = frames.findIndex((f) => { for (let x = 0; x < f.w; x++) if (opaque(f, x, 0)) return true; for (let y = 0; y < f.h; y++) if (opaque(f, 0, y) || opaque(f, f.w - 1, y)) return true; return false; });
    if (cut >= 0) say('error', `frame ${cut} touches the top, left or right edge: enlarge the frame, it is being cut off`);
  }
  const used = colours(frames);
  if (used.size > it.maxColors) say('error', `${used.size} colours, limit ${it.maxColors}`);
  if (png) {
    const known = [pal.ink, pal.paper, ...Object.values(pal.colors).flat(), ...Object.values(pal.signals), ...Object.values(pal.themes).flatMap((t) => Object.values(t))].map(hexRgb);
    let [far, all] = [0, 0];
    for (const [c, n] of used) { all += n; if (Math.min(...known.map((k) => gap(rgbOf(c), k))) > NEAR_PALETTE) far += n; }
    if (all && far / all > 0.25) say('warn', `${Math.round((far / all) * 100)}% of the pixels are far from content/art/palette.json`);
  }
  if (it.hitbox && /\/(idle|base)$|^(prop|door|pickup)\//.test(it.key)) {
    const b = box(first);
    const [w, h] = it.hitbox;
    const [ax, ay] = e.anchor;
    if (b && (b.x0 > ax - w / 2 + 2 || b.x1 < ax + w / 2 - 2 || b.y0 > ay - h + 2 || b.y1 < ay - 2)) say(/^(actor|enemy|boss)\//.test(it.key) ? 'error' : 'warn', `drawing ${b.x1 - b.x0}x${b.y1 - b.y0} does not cover the ${w}x${h} hitbox (2 px slack)`);
  }
  if (/^(actor|enemy|boss)\//.test(it.key)) {
    const low = Math.max(...frames.map((f) => (box(f)?.y1 ?? 0) - e.anchor[1]));
    if (low > 4) say('warn', `drawing goes ${low} px below the ground line`);
  }
}
/** Riêng rig: độ dài thật và bàn chân đứng yên. */
function checkRig(rig: RigFile, state: string, it: InventoryItem, say: (level: Problem['level'], text: string) => void): void {
  const a = rig.anims[state]; if (!a) return;
  if (it.ticks && a.ticks !== it.ticks) say(a.phase ? 'warn' : 'error', `${a.ticks} ticks, the game uses ${it.ticks}${a.phase ? ' (it will be stretched to fit)' : ''}`);
  if (it.loop && !a.loop) say('error', 'must loop');
  const feet = rig.parts.filter((p) => /^foot/.test(p.id)).map((p) => p.id);
  if (!/^(idle|guard)$/.test(state)) return;
  if (!feet.length) { if (/^actor\//.test(rig.key)) say('warn', 'no part named foot*: foot sliding cannot be measured'); return; }
  const n = entriesOf(rig)[it.key]?.frames ?? 1;
  const poses = Array.from({ length: n }, (_, i) => new Map(solve(rig, a, tickOfFrame(a, i)).map((b) => [b.id, b])));
  for (const id of feet) {
    // guard: chỉ xét sau khi đã vào thế.
    const list = (state === 'guard' ? poses.slice(-Math.ceil(n / 2)) : poses).map((p) => p.get(id) as { x: number; y: number });
    const slide = Math.max(...list.map((p) => p.x)) - Math.min(...list.map((p) => p.x));
    if (slide > 1) say('error', `${id} slides ${slide} px while standing (limit 1)`);
  }
}

export function checkAssets(root: string, inv: Inventory, pal: PaletteJson, opt: { lot?: string | undefined; sample?: boolean; strict?: boolean } = {}): Report {
  const scan = scanArt(root, pal);
  const problems: Problem[] = [];
  const items = new Map(inv.items.map((i) => [i.key, i]));
  const add = (where: string, lot: string | undefined) => (level: Problem['level'], text: string): void => { problems.push({ level, where, text, lot }); };
  const people: { key: string; m: Mask; kind: string }[] = [];
  const signs: { key: string; m: Mask }[] = [];
  const note = (it: InventoryItem, e: GfxEntry, b: Bitmap): void => {
    const [ax, ay] = e.anchor;
    if (/^(actor|enemy|boss)\/[^/]+\/idle$/.test(it.key) && !/\.(small|p2)\//.test(it.key)) people.push({ key: it.key, kind: it.key.split('/')[0] as string, m: { b, ax, ay, on: (x, y) => opaque(b, x, y) } });
    if (/^signal\//.test(it.key)) { // chỉ tính nét sáng: đĩa nền tối giống nhau ở mọi tín hiệu
      signs.push({ key: it.key, m: { b, ax, ay, on: (x, y) => opaque(b, x, y) && lab([...b.data.subarray((y * b.w + x) * 4, (y * b.w + x) * 4 + 3)])[0] > 0.45 } });
    }
    if (/^actor\/[^/]+\/idle$/.test(it.key)) {
      for (const c of mainColours(b)) {
        const near = Object.entries(pal.signals).map(([id, hex]) => ({ id, d: gap(c, hexRgb(hex)) })).sort((p, q) => p.d - q.d)[0];
        if (near && near.d < NEAR_SIGNAL) add(it.key, it.lot)('warn', `main colour #${c.map((v) => v.toString(16).padStart(2, '0')).join('')} is close to ${near.id} (${near.d.toFixed(2)} < ${NEAR_SIGNAL}). A unit colour may stay, but then the two must be told apart by SHAPE: no danger pattern, ring or ! on the character`);
      }
    }
  };

  for (const a of [...scan.art, ...scan.png]) if (neverDrawn(a.key ?? a.path)) add(a.path, undefined)('error', 'Hà is never drawn, in any form (AGENTS.md, rule 11): delete this file');
  for (const s of scan.strays) add(s, undefined)('error', 'stray file: not a rig, shape, PNG or .meta.json with a valid name');
  for (const a of scan.art) {
    const base = a.key ?? a.path;
    const lotOf = inv.items.find((i) => i.key === base || i.key.startsWith(`${base}/`))?.lot;
    if (!lotOf) add(a.path, undefined)('error', `unknown key ${base}: see INVENTORY.md`);
    for (const e of a.errors) add(a.path, lotOf)('error', e);
    if (!a.art || (opt.lot && lotOf !== opt.lot)) continue;
    const art: RigFile | ShapeFile = a.art;
    const entries = entriesOf(art);
    for (const [key, e] of Object.entries(entries)) {
      const it = items.get(key);
      if (!it) { if (lotOf) add(key, lotOf)('error', 'state is not in INVENTORY.md: the game never asks for it'); continue; }
      const say = add(key, it.lot);
      const frames = cutFrames(strip(art, key, pal), e.w);
      checkPicture(frames, e, it, false, pal, say);
      if (isRig(art)) checkRig(art, key === art.key ? 'base' : key.slice(art.key.length + 1), it, say);
      note(it, e, frames[0] as Bitmap);
    }
    if (isRig(art) && !/\.p2$/.test(base)) {
      const lacks = inv.items.filter((i) => !i.optional && (i.key === base || i.key.startsWith(`${base}/`)) && !(i.key in entries)).map((i) => i.key.slice(base.length + 1) || 'base');
      if (lacks.length) add(a.path, lotOf)('error', `required states missing: ${lacks.join(', ')}`);
    }
  }
  const { manifest, errors } = buildManifest(root, inv);
  for (const e of errors) { const at = e.indexOf(': '); add(e.slice(0, at), items.get(e.slice(0, at).replace(/^_sample\//, '').slice(0, -4))?.lot)('error', e.slice(at + 2)); }
  for (const p of scan.png) {
    const it = p.key ? items.get(p.key) : undefined;
    const e = p.key ? (p.sample ? manifest.samples : manifest.entries)[p.key] : undefined;
    if (!it || !e || (p.sample && !opt.sample) || (opt.lot && it.lot !== opt.lot)) continue;
    try {
      const frames = cutFrames(decodePng(readFileSync(join(root, GFX_ROOT, p.path))), e.w);
      checkPicture(frames, e, it, true, pal, add(p.path, it.lot));
      if (!p.sample && scan.have.get(p.key as string) === 'png') note(it, e, frames[0] as Bitmap);
    } catch (err) { add(p.path, it.lot)('error', `cannot decode: ${err instanceof Error ? err.message : String(err)}`); }
  }
  const file = join(root, GFX_ROOT, 'manifest.json');
  if (scan.png.length && (!existsSync(file) || readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== manifestText(manifest))) add('manifest.json', undefined)('error', 'out of date: run npm run gfx:manifest');

  people.forEach((a, i) => { for (const b of people.slice(i + 1)) if (a.kind === b.kind) { const o = overlap(a.m, b.m); if (o > SAME_ACTOR) add(a.key, items.get(a.key)?.lot)('error', `silhouette is ${Math.round(o * 100)}% the same as ${b.key}`); } });
  signs.forEach((a, i) => { for (const b of signs.slice(i + 1)) { const o = overlap(a.m, b.m); if (o > SAME_SIGNAL) add(a.key, 'signals')('error', `glyph is ${Math.round(o * 100)}% the same shape as ${b.key}: signals must differ by shape, not colour`); } });

  const lots = inv.lots.map((l) => {
    const all = inv.items.filter((i) => i.lot === l.id);
    const must = all.filter((i) => !i.optional);
    const missing = must.filter((i) => !scan.have.has(i.key)).map((i) => i.key);
    if (opt.strict && (!opt.lot || opt.lot === l.id)) for (const k of missing) add(k, l.id)('error', 'missing');
    const more = all.filter((i) => i.optional);
    return { id: l.id, done: must.length - missing.length, required: must.length, extra: more.filter((i) => scan.have.has(i.key)).length, optional: more.length, missing };
  });
  return { problems: opt.lot ? problems.filter((p) => p.lot === opt.lot || p.lot === undefined) : problems, have: scan.have, lots };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const lot = args.includes('--lot') ? args[args.indexOf('--lot') + 1] : undefined;
  const inv = readInventory();
  if (args.includes('--lot') && !inv.lots.some((l) => l.id === lot)) { console.error(`unknown lot "${lot ?? ''}". Lots: ${inv.lots.map((l) => l.id).join(', ')}`); process.exit(2); }
  const r = checkAssets(ROOT, inv, readPalette(ROOT), { lot, strict: args.includes('--strict'), sample: args.includes('--sample') });
  for (const p of r.problems) console.log(`${p.level === 'error' ? 'ERROR' : 'warn '}  ${p.where}: ${p.text}`);
  if (r.problems.length) console.log('');
  for (const l of r.lots) if (!lot || l.id === lot) {
    console.log(`${l.id.padEnd(14)} ${String(Math.floor((l.done / Math.max(1, l.required)) * 100)).padStart(3)}%  ${l.done}/${l.required} required, ${l.extra}/${l.optional} optional`);
    if (lot && l.missing.length) console.log(`  missing: ${l.missing.join(', ')}`);
  }
  const bad = r.problems.filter((p) => p.level === 'error').length;
  console.log(`\n${bad} error(s), ${r.problems.length - bad} warning(s)`);
  process.exitCode = bad ? 1 : 0;
}
