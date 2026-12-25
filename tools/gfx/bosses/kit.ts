/**
 * Bộ dựng hình ba trùm. Mỗi dáng là một HÀM pose(t) trả vị trí nguyên của từng bộ phận; bộ dựng lấy mẫu theo `step`,
 * chỉ ghi kênh nào đổi so với khung trước (ease: step) nên tệp nhỏ và không có nội suy lẻ điểm ảnh.
 * Khung vẽ của từng dáng tự đo từ hình thật + lề 2 px.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { opaque, type Prim } from '../../../src/gfx/raster';
import { rigFrame, tickOfFrame, validateArt, type PaletteJson, type PartPose, type RigAnim, type RigEvent, type RigFile, type RigKey, type RigPart } from '../../../src/gfx/rig';

const HERE = resolve(import.meta.dirname, '../../..');
const OUT = process.env['GFX_OUT'] ?? HERE;
export const PAL = JSON.parse(readFileSync(join(HERE, 'content/art/palette.json'), 'utf8')) as PaletteJson;

export type Pose = Record<string, PartPose>;
export interface Clip { ticks: number; step?: number; loop?: boolean; phase?: 'startup' | 'active' | 'recovery'; pose: (t: number, i: number) => Pose; events?: RigEvent[] }

export const R = (c: string, x: number, y: number, w: number, h: number): Prim => ({ t: 'rect', c, x, y, w, h });
export const P = (c: string, ...p: number[]): Prim => ({ t: 'poly', c, p });
export const E = (c: string, x: number, y: number, rx: number, ry = rx): Prim => ({ t: 'ellipse', c, x, y, rx, ry });

export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
/** 0→1 khi t đi từ a tới b, có vào/ra êm. */
export const ease = (t: number, a: number, b: number): number => { const k = clamp((t - a) / Math.max(1e-6, b - a)); return k * k * (3 - 2 * k); };
/** Bật nhanh rồi hãm. */
export const snap = (t: number, a: number, b: number): number => { const k = clamp((t - a) / Math.max(1e-6, b - a)); return 1 - (1 - k) ** 3; };
export const wave = (t: number, period: number, phase = 0): number => Math.sin(((t / period) + phase) * Math.PI * 2);
export const round = Math.round;

const REST = { r: 0, x: 0, y: 0, sx: 1, sy: 1 } as const;
type Ch = keyof typeof REST;
const CH = Object.keys(REST) as Ch[];

function build(clip: Clip, parts: Map<string, RigPart>): RigAnim {
  const step = clip.step ?? 5;
  const n = Math.max(1, Math.ceil(clip.ticks / step));
  const times = Array.from({ length: n }, (_, i) => (!clip.loop && n > 1 && i === n - 1 ? clip.ticks : i * step));
  const poses = times.map((t, i) => clip.pose(t, i));
  const used = new Map<string, Set<Ch | 'show'>>();
  const val = (p: Pose, id: string, ch: Ch | 'show'): number | boolean => {
    const v = p[id]?.[ch];
    if (ch === 'show') return v ?? !parts.get(id)?.hidden;
    return v === undefined ? REST[ch] : ch === 'x' || ch === 'y' ? round(v as number) : Number((v as number).toFixed(3));
  };
  for (const p of poses) for (const id of Object.keys(p)) for (const ch of [...CH, 'show'] as const) {
    const base = ch === 'show' ? !parts.get(id)?.hidden : REST[ch];
    if (val(p, id, ch) !== base) (used.get(id) ?? used.set(id, new Set()).get(id) as Set<Ch | 'show'>).add(ch);
  }
  const last = new Map<string, number | boolean>();
  const keys: RigKey[] = [];
  poses.forEach((p, i) => {
    const out: Record<string, PartPose> = {};
    for (const [id, set] of used) for (const ch of set) {
      const v = val(p, id, ch);
      if (last.get(`${id}.${ch}`) === v) continue;
      last.set(`${id}.${ch}`, v);
      (out[id] ??= {} as PartPose)[ch] = v as never;
    }
    if (i === 0 || Object.keys(out).length) keys.push({ t: times[i] as number, ease: 'step', parts: out });
  });
  return { ticks: clip.ticks, ...(clip.phase ? { phase: clip.phase } : {}), ...(clip.loop ? { loop: true } : {}), step, keys, ...(clip.events ? { events: clip.events } : {}) };
}

/** Đo khung thật của một dáng. */
function fit(rig: RigFile, state: string, a: RigAnim): void {
  const S = 260;
  a.size = [S * 2, S * 2]; a.anchor = [S, S + 100];
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  const n = Math.max(1, Math.ceil(a.ticks / (a.step ?? 4)));
  for (let i = 0; i < n; i++) {
    const b = rigFrame(rig, state, tickOfFrame(a, i), PAL);
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.data[(y * b.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  const [ax, ay] = a.anchor;
  const [l, r, u, d] = [ax - x0 + 2, x1 - ax + 3, ay - y0 + 2, Math.max(0, y1 - ay + 1)];
  a.size = [l + r, u + d]; a.anchor = [l, u];
}

export function save(key: string, note: string, palette: Record<string, string>, parts: RigPart[], clips: Record<string, Clip>): RigFile {
  const byId = new Map(parts.map((p) => [p.id, p]));
  const rig: RigFile = { v: 1, key, note, size: [96, 72], anchor: [48, 72], hitbox: [34, 52], palette, parts, anims: {} };
  for (const [s, c] of Object.entries(clips)) { const a = build(c, byId); rig.anims[s] = a; fit(rig, s, a); }
  // Bộ phận ẩn không dáng nào bật lên thì bỏ khỏi tệp.
  const seen = new Set(Object.values(rig.anims).flatMap((a) => a.keys.flatMap((k) => Object.entries(k.parts).filter(([, p]) => p.show).map(([id]) => id))));
  const dead = new Set(parts.filter((p) => p.hidden && !seen.has(p.id) && !parts.some((q) => q.parent === p.id)).map((p) => p.id));
  rig.parts = parts.filter((p) => !dead.has(p.id));
  for (const a of Object.values(rig.anims)) for (const k of a.keys) for (const id of dead) delete k.parts[id];
  const idle = rig.anims['idle'];
  if (idle?.size && idle.anchor) { rig.size = idle.size; rig.anchor = idle.anchor; }
  const bad = validateArt(rig, key, PAL);
  if (bad.length) throw new Error(`${key}: ${bad.slice(0, 6).join(' | ')}`);
  for (const [s, a] of Object.entries(rig.anims)) if ((a.size?.[0] ?? 0) * Math.ceil(a.ticks / (a.step ?? 4)) > 4096) throw new Error(`${key}/${s}: strip too wide (${a.size})`);
  const j = JSON.stringify;
  const { parts: ps, anims, ...head } = rig;
  const text = `{\n${Object.entries(head).map(([k, v]) => `  ${j(k)}: ${j(v)}`).join(',\n')},\n  "parts": [\n${ps.map((p) => `    ${j(p)}`).join(',\n')}\n  ],\n  "anims": {\n${Object.entries(anims).map(([s, { keys, ...a }]) => `    ${j(s)}: { ${j(a).slice(1, -1)}, "keys": [\n${keys.map((k) => `      ${j(k)}`).join(',\n')}\n    ] }`).join(',\n')}\n  }\n}\n`;
  const f = join(OUT, 'assets/gfx/rigs', `${key}.rig.json`);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, text);
  console.log(`${key}: ${Object.keys(anims).length} state, ${ps.length} part, ${Math.round(text.length / 1024)} KB`);
  return rig;
}
export { opaque };
export type { Prim, RigPart, RigFile, RigEvent };
