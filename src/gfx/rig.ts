/**
 * RIG VẼ BẰNG MÃ: loại tài sản chính. Một tệp dữ liệu = một nhân vật/vật cùng mọi hoạt ảnh của nó.
 *   assets/gfx/rigs/<khóa gốc>.rig.json      vd. rigs/actor/an.rig.json
 *   assets/gfx/shapes/<khóa>.shape.json      vd. shapes/tile/archive/solid.shape.json (vật tĩnh, gạch, nền)
 * Tọa độ: gốc (0,0) ở ĐIỂM NEO (giữa bàn chân), x sang phải, y xuống dưới nên phía trên là số âm. Hình nhìn sang PHẢI.
 * Góc tính bằng độ, dương = xoay theo chiều kim đồng hồ.
 */
import type { GfxEntry, GfxRender } from './manifest';
import { bitmap, blit, hexRgb, mul, opaque, outline, paint, put, FX_ALPHA, IDENTITY, type Bitmap, type Mat, type Prim, type Rgb } from './raster';

/**
 * Giá trị màu: 'c.an:0' (0 chính, 1 tối, 2 nhấn của colorKey), 'ink', 'paper', 'sig.strike',
 * 'theme.archive.top' (sky|far|mid|line|solid|top|accent), hoặc '#rrggbb' cho da, tóc.
 */
export type RigPalette = Record<string, string>;
export interface PaletteJson { ink: string; paper: string; colors: Record<string, readonly string[]>; signals: Record<string, string>; themes: Record<string, Record<string, string>> }

export interface RigPart {
  id: string;
  /** Bỏ trống = gắn thẳng vào điểm neo. */
  parent?: string;
  /** Khớp xoay, trong hệ của cha (cha trống: so với điểm neo). Hình của bộ phận lấy khớp này làm (0,0). */
  pivot: [number, number];
  /** Lớp: số lớn vẽ sau (đè lên trên). */
  z: number;
  /** Viền mực 1 px nằm TRONG thân phía sau, để tay tách khỏi áo. Không làm phình bóng dáng. */
  outline?: boolean;
  /** Ẩn ở tư thế gốc; keyframe `show: true` thì hiện. */
  hidden?: boolean;
  shapes: Prim[];
}
/** Lệch so với tư thế gốc. Trường không ghi thì giữ đường nội suy của lần ghi trước/sau. */
export interface PartPose { r?: number; x?: number; y?: number; sx?: number; sy?: number; show?: boolean }
export interface RigKey {
  /** Tick tính từ đầu hoạt ảnh, 0..ticks. */
  t: number;
  /** Đoạn từ mốc này tới mốc sau: linear (mặc định) hoặc step (giữ nguyên rồi nhảy). */
  ease?: 'linear' | 'step';
  parts: Record<string, PartPose>;
}
/** Hiệu ứng phụ nướng thẳng vào khung. Tọa độ so với điểm neo. */
export type RigEvent =
  /** Vệt đòn hình lưỡi liềm từ góc a0 tới a1 (độ, 0 = phía trước, âm = lên), bán kính r. flat 0..1: bóp dẹt chiều dọc cho đòn quét ngang (0.25 = cao bằng một phần tư). */
  | { t: number; life: number; kind: 'slash'; c: string; x: number; y: number; r: number; a0: number; a1: number; w?: number; flat?: number }
  /** Bụi chân: n hạt bay về phía dir. */
  | { t: number; life: number; kind: 'dust'; c: string; x: number; y: number; n: number; dir: -1 | 1 };

export interface RigAnim {
  /** Độ dài thiết kế, tick 60 Hz. */
  ticks: number;
  /** Có phase thì game tự co giãn cho vừa pha thật của chiêu; ticks chỉ để soạn. Bắt buộc với state '<đòn>.<pha>'. */
  phase?: 'startup' | 'active' | 'recovery';
  loop?: boolean;
  /** Số tick giữ mỗi khung nướng, mặc định 4 (15 hình/giây). */
  step?: number;
  /** Khung và điểm neo riêng của dáng này (chiêu vươn xa). Vắng = theo rig. Đổi khung không làm lệch hình: mọi thứ tính từ điểm neo. */
  size?: [number, number];
  anchor?: [number, number];
  keys: RigKey[];
  events?: RigEvent[];
}
export interface RigFile {
  v: 1;
  /** Khóa gốc, trùng đường dẫn tệp. */
  key: string;
  note?: string;
  /** Khung vẽ [rộng, cao] và điểm neo trong khung. */
  size: [number, number];
  anchor: [number, number];
  hitbox?: [number, number];
  flip?: boolean;
  /** Viền mực quanh bóng dáng. Chỉ cho tín hiệu/biểu tượng: thực thể đã được renderer viền sẵn. */
  outline?: boolean;
  palette: RigPalette;
  parts: RigPart[];
  /** Tên state (cột State trong INVENTORY.md). 'base' = chính khóa gốc, không có đuôi state. */
  anims: Record<string, RigAnim>;
}
/** Vật tĩnh, gạch và nền: không bộ phận, không hoạt ảnh. Tọa độ gốc ở góc trên trái khung. */
export interface ShapeFile {
  v: 1;
  key: string;
  note?: string;
  render: GfxRender;
  size: [number, number];
  /** Mặc định [0, 0]. Vật đứng: [giữa, đáy]. */
  anchor?: [number, number];
  hitbox?: [number, number];
  flip?: boolean;
  slice?: number;
  parallax?: number;
  outline?: boolean;
  palette: RigPalette;
  shapes: Prim[];
  /** Hình vẽ thêm lên bản gốc. Gạch chọn bản theo hash vị trí ô nên tường không lặp đều; vật tĩnh luôn dùng bản gốc. */
  variants?: { weight: number; shapes: Prim[] }[];
  /** Trọng số của bản gốc khi có variants, mặc định 4. */
  baseWeight?: number;
}
/** Khung thật của một dáng. */
export const frameOf = (f: RigFile, a: RigAnim): { size: [number, number]; anchor: [number, number] } => ({ size: a.size ?? f.size, anchor: a.anchor ?? f.anchor });
export const isRig = (f: RigFile | ShapeFile): f is RigFile => 'parts' in f;

export function colorOf(ref: string, p: PaletteJson): string | null {
  if (/^#[0-9a-fA-F]{6}$/.test(ref)) return ref;
  if (ref === 'ink' || ref === 'paper') return p[ref];
  if (ref.startsWith('sig.')) return p.signals[ref] ?? null;
  const theme = /^theme\.([a-z0-9_]+)\.([a-z]+)$/.exec(ref);
  if (theme) return p.themes[theme[1] as string]?.[theme[2] as string] ?? null;
  const tone = /^(c\..+):([012])$/.exec(ref);
  return tone ? (p.colors[tone[1] as string]?.[Number(tone[2])] ?? null) : null;
}
function colorizer(pal: RigPalette, p: PaletteJson): (name: string) => Rgb {
  const cache = new Map<string, Rgb>();
  return (name) => {
    let v = cache.get(name);
    if (!v) cache.set(name, (v = hexRgb(colorOf(pal[name] ?? '', p) ?? '#ff00ff')));
    return v;
  };
}

type Channel = 'r' | 'x' | 'y' | 'sx' | 'sy';
const REST: Readonly<Record<Channel, number>> = { r: 0, x: 0, y: 0, sx: 1, sy: 1 };
function channel(a: RigAnim, part: string, ch: Channel, t: number): number {
  const at = a.keys.filter((k) => k.parts[part]?.[ch] !== undefined).map((k) => ({ t: k.t, v: k.parts[part]?.[ch] as number, step: k.ease === 'step' }));
  const first = at[0];
  const last = at[at.length - 1];
  if (!first || !last) return REST[ch];
  let i = at.length - 1;
  while (i >= 0 && (at[i] as { t: number }).t > t) i--;
  const from = i < 0 ? (a.loop ? { ...last, t: last.t - a.ticks } : first) : (at[i] as typeof first);
  const to = i + 1 < at.length ? (at[i + 1] as typeof first) : a.loop ? { ...first, t: first.t + a.ticks } : last;
  if (from.step || to.t <= from.t) return from.v;
  return from.v + (to.v - from.v) * Math.max(0, Math.min(1, (t - from.t) / (to.t - from.t)));
}
function shown(a: RigAnim, part: RigPart, t: number): boolean {
  let v = !part.hidden;
  for (const k of a.keys) if (k.t <= t && k.parts[part.id]?.show !== undefined) v = k.parts[part.id]?.show as boolean;
  return v;
}

export interface Bone { id: string; parent?: string | undefined; x: number; y: number; visible: boolean; mat: Mat }
/** Ma trận từng bộ phận ở tick t, trong tọa độ khung. Khớp gốc làm tròn về điểm ảnh nguyên để thân không rung. */
export function solve(rig: RigFile, anim: RigAnim, t: number): Bone[] {
  const { anchor } = frameOf(rig, anim);
  const byId = new Map(rig.parts.map((p) => [p.id, p]));
  const done = new Map<string, Bone>();
  /** Con tính theo ma trận chưa làm tròn của cha để sai số không cộng dồn xuống bàn chân. */
  const exact = new Map<string, Mat>();
  const visit = (p: RigPart): Bone => {
    const hit = done.get(p.id);
    if (hit) return hit;
    const parent = p.parent ? visit(byId.get(p.parent) as RigPart) : null;
    const base: Mat = parent ? (exact.get(parent.id) as Mat) : [1, 0, 0, 1, anchor[0], anchor[1]];
    const g = (ch: Channel): number => channel(anim, p.id, ch, t);
    const a = (g('r') * Math.PI) / 180;
    const [cos, sin] = [Math.cos(a), Math.sin(a)];
    const [sx, sy] = [g('sx'), g('sy')];
    const m = mul(base, [cos * sx, sin * sx, -sin * sy, cos * sy, p.pivot[0] + g('x'), p.pivot[1] + g('y')]);
    exact.set(p.id, m);
    const mat: Mat = [m[0], m[1], m[2], m[3], Math.round(m[4]), Math.round(m[5])];
    const bone = { id: p.id, parent: p.parent, x: mat[4], y: mat[5], mat, visible: shown(anim, p, t) && (parent?.visible ?? true) };
    done.set(p.id, bone);
    return bone;
  };
  return rig.parts.map(visit);
}

function drawEvent(b: Bitmap, e: RigEvent, t: number, ax: number, ay: number, rgb: Rgb): void {
  const k = (t - e.t) / Math.max(1, e.life);
  if (k < 0 || k >= 1) return;
  if (e.kind === 'dust') {
    for (let i = 0; i < e.n; i++) {
      const s = 1 + (i % 2) - (k > 0.6 ? 1 : 0);
      const x = Math.round(ax + e.x + e.dir * (2 + i * 2) * (0.4 + k));
      const y = Math.round(ay + e.y - 1 - ((i * 5) % 4) * k * 1.5);
      for (let j = 0; j < Math.max(1, s) ** 2; j++) put(b, x + (j % Math.max(1, s)), y - Math.floor(j / Math.max(1, s)), rgb, FX_ALPHA);
    }
    return;
  }
  // Lưỡi liềm: dày ở đầu đang quét, đuôi mỏng rồi tan từ phía sau.
  const [lo, hi] = [Math.min(e.a0, e.a1), Math.max(e.a0, e.a1)];
  const w = e.w ?? 4;
  const flat = e.flat ?? 1;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const dx = x + 0.5 - ax - e.x;
    const dy = (y + 0.5 - ay - e.y) / flat;
    const a = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (a < lo || a > hi) continue;
    const along = (a - e.a0) / (e.a1 - e.a0 || 1);
    if (along < k * 0.8) continue;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= e.r && d > e.r - w * along && !opaque(b, x, y)) put(b, x, y, rgb, FX_ALPHA);
  }
}

const seenFrames = (a: RigAnim): { frames: number; step: number } => {
  const step = Math.max(1, a.step ?? 4);
  return { frames: Math.max(1, Math.ceil(a.ticks / step)), step };
};
/** Tick mà khung nướng thứ i đại diện. Khung cuối của hoạt ảnh không lặp luôn chạm mốc cuối. */
export function tickOfFrame(a: RigAnim, i: number): number {
  const { frames, step } = seenFrames(a);
  return !a.loop && frames > 1 && i === frames - 1 ? a.ticks : i * step;
}
export function rigFrame(rig: RigFile, state: string, t: number, pal: PaletteJson): Bitmap {
  const anim = rig.anims[state] as RigAnim;
  const color = colorizer(rig.palette, pal);
  const { size, anchor } = frameOf(rig, anim);
  const out = bitmap(size[0], size[1]);
  const bones = new Map(solve(rig, anim, t).map((b) => [b.id, b]));
  for (const p of rig.parts.map((part, i) => ({ part, i })).sort((a, b) => a.part.z - b.part.z || a.i - b.i).map((v) => v.part)) {
    const bone = bones.get(p.id) as Bone;
    if (!bone.visible) continue;
    if (!p.outline) { paint(out, p.shapes, bone.mat, color); continue; }
    const layer = bitmap(out.w, out.h);
    paint(layer, p.shapes, bone.mat, color);
    outline(out, layer, hexRgb(pal.ink), (x, y) => opaque(out, x, y));
    blit(out, layer);
  }
  for (const e of anim.events ?? []) drawEvent(out, e, t, anchor[0], anchor[1], color(e.c));
  if (rig.outline) outline(out, { ...out, data: out.data.slice() }, hexRgb(pal.ink));
  return out;
}
export function shapeFrame(s: ShapeFile, variant: number, pal: PaletteJson): Bitmap {
  const out = bitmap(s.size[0], s.size[1]);
  const color = colorizer(s.palette, pal);
  paint(out, s.shapes, IDENTITY, color);
  if (variant > 0) paint(out, s.variants?.[variant - 1]?.shapes ?? [], IDENTITY, color);
  if (s.outline) outline(out, { ...out, data: out.data.slice() }, hexRgb(pal.ink));
  return out;
}

/** Khóa tài sản mà một tệp đáp ứng. */
export const keysOf = (f: RigFile | ShapeFile): string[] => (isRig(f) ? Object.keys(f.anims).map((s) => (s === 'base' ? f.key : `${f.key}/${s}`)) : [f.key]);
/** Cùng dạng mục với manifest PNG, để kho khung hình dùng chung một đường. */
export function entriesOf(f: RigFile | ShapeFile): Record<string, GfxEntry> {
  const out: Record<string, GfxEntry> = {};
  if (!isRig(f)) {
    out[f.key] = {
      file: f.key, render: f.render, w: f.size[0], h: f.size[1], frames: 1 + (f.variants?.length ?? 0), fps: 0, loop: false, anchor: f.anchor ?? [0, 0], flip: f.flip ?? false,
      ...(f.slice ? { slice: f.slice } : {}), ...(f.parallax !== undefined ? { parallax: f.parallax } : {}), ...(f.hitbox ? { hitbox: f.hitbox } : {}),
      ...(f.variants ? { weights: [f.baseWeight ?? 4, ...f.variants.map((v) => v.weight)] } : {}),
    };
    return out;
  }
  for (const [state, a] of Object.entries(f.anims)) {
    const { frames, step } = seenFrames(a);
    const key = state === 'base' ? f.key : `${f.key}/${state}`;
    const { size, anchor } = frameOf(f, a);
    out[key] = { file: key, render: 'strip', w: size[0], h: size[1], frames, fps: 60 / step, loop: a.loop ?? false, anchor, flip: f.flip ?? true, ...(f.hitbox ? { hitbox: f.hitbox } : {}) };
  }
  return out;
}
/** Nướng cả dải khung của một khóa. */
export function strip(f: RigFile | ShapeFile, key: string, pal: PaletteJson): Bitmap {
  const e = entriesOf(f)[key];
  if (!e) throw new Error(`no ${key} in ${f.key}`);
  const out = bitmap(e.w * e.frames, e.h);
  const state = key === f.key ? 'base' : key.slice(f.key.length + 1);
  for (let i = 0; i < e.frames; i++) blit(out, isRig(f) ? rigFrame(f, state, tickOfFrame(f.anims[state] as RigAnim, i), pal) : shapeFrame(f, i, pal), i * e.w, 0);
  return out;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const NUMS: Readonly<Record<string, readonly string[]>> = { rect: ['x', 'y', 'w', 'h'], ellipse: ['x', 'y', 'rx', 'ry'], repeat: ['nx', 'ny', 'dx', 'dy'], poly: [], line: [] };
const STATE_RE = /^[a-z0-9_]+(\.[a-z0-9_]+)*$/;

/** Lỗi cấu trúc của tệp (thông báo tiếng Anh cho agent đọc). [] = dựng được. */
export function validateArt(raw: unknown, key: string, pal: PaletteJson): string[] {
  const f = raw as RigFile & ShapeFile;
  if (typeof raw !== 'object' || raw === null) return ['not a JSON object'];
  const rigged = 'parts' in raw;
  const err: string[] = [];
  if (f.v !== 1) err.push('"v" must be 1');
  if (f.key !== key) err.push(`"key" is ${JSON.stringify(f.key)} but the path says ${key}`);
  if (!Array.isArray(f.size) || !f.size.every((n) => Number.isInteger(n) && n > 0 && n <= 960)) err.push('"size" must be two integers in 1..960');
  if (typeof f.palette !== 'object' || !f.palette) return [...err, '"palette" missing'];
  for (const [n, ref] of Object.entries(f.palette)) if (typeof ref !== 'string' || !colorOf(ref, pal)) err.push(`palette.${n}: unknown colour ${JSON.stringify(ref)}`);
  const prims = (list: unknown, at: string): void => {
    if (!Array.isArray(list)) { err.push(`${at}: shapes must be an array`); return; }
    list.forEach((s: Prim & { p?: unknown }, i) => {
      const need = NUMS[s?.t];
      if (!need) { err.push(`${at}[${i}]: unknown primitive ${JSON.stringify(s?.t)}`); return; }
      for (const n of need) if (!isNum((s as unknown as Record<string, unknown>)[n])) err.push(`${at}[${i}] ${s.t}: "${n}" must be a number`);
      if ((s.t === 'poly' || s.t === 'line') && !(Array.isArray(s.p) && s.p.length >= (s.t === 'poly' ? 6 : 4) && s.p.length % 2 === 0 && s.p.every(isNum))) err.push(`${at}[${i}] ${s.t}: "p" must be [x0,y0,x1,y1,...]`);
      if (s.t === 'repeat') { if (s.nx * s.ny > 4096) err.push(`${at}[${i}]: repeat is too large`); prims(s.shapes, `${at}[${i}]`); } else if (!(s.c in f.palette)) err.push(`${at}[${i}]: colour "${s.c}" is not in this file's palette`);
    });
  };
  if (!rigged) {
    if (!['strip', 'nine', 'three', 'layer'].includes(f.render)) err.push('"render" must be strip | nine | three | layer');
    const s = f.slice ?? 16;
    if (f.render === 'nine' && (f.size?.[0] !== s * 3 || f.size?.[1] !== s * 3)) err.push(`nine: size must be ${s * 3}x${s * 3}`);
    if (f.render === 'three' && f.size?.[0] !== s * 3) err.push(`three: width must be ${s * 3}`);
    prims(f.shapes, 'shapes');
    (f.variants ?? []).forEach((v, i) => { if (!isNum(v.weight) || v.weight <= 0) err.push(`variants[${i}]: weight must be > 0`); prims(v.shapes, `variants[${i}]`); });
    return err;
  }
  if (!Array.isArray(f.anchor) || !f.anchor.every((n) => Number.isInteger(n))) err.push('"anchor" must be two integers');
  const parts = new Map<string, RigPart>();
  if (!Array.isArray(f.parts) || f.parts.length === 0) return [...err, '"parts" must be a non-empty array'];
  for (const p of f.parts) {
    if (parts.has(p.id)) err.push(`part "${p.id}" is declared twice`);
    parts.set(p.id, p);
    if (!Array.isArray(p.pivot) || !p.pivot.every(isNum) || p.pivot.length !== 2) err.push(`part "${p.id}": pivot must be [x, y]`);
    if (!isNum(p.z)) err.push(`part "${p.id}": z must be a number`);
    prims(p.shapes, `part "${p.id}"`);
  }
  for (const p of f.parts) {
    const seen = new Set<string>();
    for (let q: RigPart | undefined = p; q; q = q.parent ? parts.get(q.parent) : undefined) {
      if (seen.has(q.id)) { err.push(`part "${p.id}": parent loop`); break; }
      seen.add(q.id);
      if (q.parent && !parts.has(q.parent)) { err.push(`part "${q.id}": unknown parent "${q.parent}"`); break; }
    }
  }
  if (typeof f.anims !== 'object' || !f.anims) return [...err, '"anims" missing'];
  for (const [state, a] of Object.entries(f.anims)) {
    const at = `anims.${state}`;
    if (!STATE_RE.test(state)) err.push(`${at}: bad state name`);
    if (a.size && !(Array.isArray(a.size) && a.size.length === 2 && a.size.every((n) => Number.isInteger(n) && n > 0 && n <= 960))) err.push(`${at}: "size" must be two integers in 1..960`);
    if (a.anchor && !(Array.isArray(a.anchor) && a.anchor.length === 2 && a.anchor.every((n) => Number.isInteger(n)))) err.push(`${at}: "anchor" must be two integers`);
    if (a.size && !a.anchor) err.push(`${at}: "size" needs its own "anchor"`);
    if (!isNum(a.ticks) || a.ticks <= 0 || a.ticks > 1200) { err.push(`${at}: ticks must be 1..1200`); continue; }
    if (a.step !== undefined && (!Number.isInteger(a.step) || a.step < 1)) err.push(`${at}: step must be an integer >= 1`);
    if (seenFrames(a).frames > 64) err.push(`${at}: more than 64 frames, raise "step"`);
    const suffix = /\.(startup|active|recovery)$/.exec(state)?.[1];
    if (suffix && a.phase !== suffix) err.push(`${at}: needs "phase": "${suffix}" so the game can fit it to the move`);
    if (a.phase && a.loop) err.push(`${at}: a phase animation cannot loop`);
    if (!Array.isArray(a.keys) || a.keys.length === 0) { err.push(`${at}: keys must be a non-empty array`); continue; }
    a.keys.forEach((k, i) => {
      if (!isNum(k.t) || k.t < 0 || k.t > a.ticks) err.push(`${at}.keys[${i}]: t must be in 0..${a.ticks}`);
      if (i && k.t <= (a.keys[i - 1] as RigKey).t) err.push(`${at}.keys[${i}]: t must increase`);
      if (k.ease && k.ease !== 'linear' && k.ease !== 'step') err.push(`${at}.keys[${i}]: ease must be linear or step`);
      for (const [id, pose] of Object.entries(k.parts ?? {})) {
        if (!parts.has(id)) err.push(`${at}.keys[${i}]: unknown part "${id}"`);
        for (const [ch, v] of Object.entries(pose)) if (ch === 'show' ? typeof v !== 'boolean' : !(ch in REST) || !isNum(v)) err.push(`${at}.keys[${i}].${id}: bad channel "${ch}"`);
      }
    });
    (a.events ?? []).forEach((e, i) => { if (!(e.c in f.palette) || !isNum(e.t) || !isNum(e.life) || !['slash', 'dust'].includes(e.kind) || (e.kind === 'slash' && e.flat !== undefined && !(isNum(e.flat) && e.flat > 0 && e.flat <= 1))) err.push(`${at}.events[${i}]: bad event`); });
  }
  return err;
}
