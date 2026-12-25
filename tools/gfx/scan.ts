/** Tìm mọi tệp hình dưới assets/gfx và khóa mà từng tệp đáp ứng. */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GFX_ROOT, keyOfArt, keyOfFile, RIG_DIR, SAMPLE_DIR, SHAPE_DIR } from '../../src/gfx/manifest';
import { keysOf, validateArt, type PaletteJson, type RigFile, type ShapeFile } from '../../src/gfx/rig';
import { listFiles } from '../lib/read-content';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export type ArtSource = 'rig' | 'shape' | 'png' | 'none';
export interface ArtFile { path: string; kind: 'rig' | 'shape'; key: string | null; art: RigFile | ShapeFile | null; errors: string[] }
export interface PngFile { path: string; key: string | null; sample: boolean }
export interface ArtScan {
  art: ArtFile[];
  png: PngFile[];
  /** Tệp không thuộc loại nào. */
  strays: string[];
  /** Khóa → nguồn thắng (rig, shape rồi mới png). */
  have: Map<string, ArtSource>;
}
const GENERATED = new Set(['manifest.json', 'inventory.json', 'INVENTORY.md']);
export const readPalette = (root: string): PaletteJson => JSON.parse(readFileSync(join(root, 'content/art/palette.json'), 'utf8')) as PaletteJson;

export function scanArt(root: string, pal: PaletteJson = readPalette(root)): ArtScan {
  const out: ArtScan = { art: [], png: [], strays: [], have: new Map() };
  for (const full of listFiles(root, GFX_ROOT, () => true)) {
    const path = full.slice(GFX_ROOT.length + 1);
    if (GENERATED.has(path) || path.endsWith('.gitkeep')) continue;
    if (path.startsWith(`${RIG_DIR}/`) || path.startsWith(`${SHAPE_DIR}/`)) {
      const kind = path.startsWith(RIG_DIR) ? 'rig' : 'shape';
      const key = keyOfArt(path);
      if (!key) { out.strays.push(path); continue; }
      try {
        const raw: unknown = JSON.parse(readFileSync(join(root, full), 'utf8'));
        const errors = validateArt(raw, key, pal);
        if ((kind === 'rig') !== ('parts' in (raw as object))) errors.push(`a ${kind} file ${kind === 'rig' ? 'needs' : 'cannot have'} "parts"`);
        out.art.push({ path, kind, key, art: errors.length ? null : (raw as RigFile), errors });
      } catch (e) { out.art.push({ path, kind, key, art: null, errors: [`invalid JSON: ${e instanceof Error ? e.message : String(e)}`] }); }
    } else if (path.endsWith('.png')) {
      const k = keyOfFile(path);
      out.png.push({ path, key: k?.key ?? null, sample: path.startsWith(`${SAMPLE_DIR}/`) });
    } else if (!path.endsWith('.meta.json')) out.strays.push(path);
  }
  for (const p of out.png) if (p.key && !p.sample) out.have.set(p.key, 'png');
  for (const a of out.art) if (a.art) for (const k of keysOf(a.art)) out.have.set(k, a.kind);
  return out;
}
