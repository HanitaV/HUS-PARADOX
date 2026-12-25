/** npm run gfx:manifest → assets/gfx/manifest.json: danh sách PNG cho game nạp. Rig và shape không cần bước này. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GFX_ROOT, type GfxEntry, type GfxManifest, type GfxMeta, type GfxSpec } from '../../src/gfx/manifest';
import { readInventory, type Inventory } from './inventory';
import { pngInfo } from './png';
import { ROOT, scanArt } from './scan';

const SPEC = ['render', 'w', 'h', 'fps', 'loop', 'anchor', 'flip', 'slice', 'parallax', 'hitbox'] as const;

/** Tệp sai tên, khóa lạ hay kích thước không chia hết thì bỏ ra ngoài và ghi vào errors: game sẽ vẽ bằng mã. */
export function buildManifest(root: string, inv: Inventory): { manifest: GfxManifest; errors: string[] } {
  const manifest: GfxManifest = { version: 1, entries: {}, samples: {} };
  const errors: string[] = [];
  const items = new Map(inv.items.map((i) => [i.key, i]));
  for (const p of [...scanArt(root).png].sort((a, b) => (a.path < b.path ? -1 : 1))) {
    const item = p.key ? items.get(p.key) : undefined;
    if (!p.key || !item) { errors.push(`${p.path}: ${p.key ? 'key is not in INVENTORY.md' : 'bad file name'}`); continue; }
    const metaPath = join(root, GFX_ROOT, `${p.path.slice(0, -4)}.meta.json`);
    try {
      const meta: GfxMeta = existsSync(metaPath) ? (JSON.parse(readFileSync(metaPath, 'utf8')) as GfxMeta) : {};
      const odd = Object.keys(meta).filter((k) => !(SPEC as readonly string[]).includes(k));
      if (odd.length) { errors.push(`${p.path}: unknown field in .meta.json: ${odd.join(', ')}`); continue; }
      const spec = Object.fromEntries(SPEC.map((k) => [k, meta[k] ?? item[k]]).filter(([, v]) => v !== undefined)) as unknown as GfxSpec;
      const info = pngInfo(readFileSync(join(root, GFX_ROOT, p.path)));
      if (info.h !== spec.h || info.w % spec.w !== 0) { errors.push(`${p.path}: ${info.w}x${info.h} is not N frames of ${spec.w}x${spec.h}`); continue; }
      const frames = info.w / spec.w;
      // Không ghi fps mà hoạt ảnh có độ dài thật thì trải đều đúng độ dài ấy.
      if (meta.fps === undefined && item.ticks && !/\.(startup|active|recovery)$/.test(p.key)) spec.fps = Math.round((frames * 6000) / item.ticks) / 100;
      (p.sample ? manifest.samples : manifest.entries)[p.key] = { file: p.path, frames, ...spec } satisfies GfxEntry;
    } catch (e) { errors.push(`${p.path}: ${e instanceof Error ? e.message : String(e)}`); }
  }
  return { manifest, errors };
}
export const manifestText = (m: GfxManifest): string => `${JSON.stringify(m, null, 1)}\n`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { manifest, errors } = buildManifest(ROOT, readInventory());
  writeFileSync(join(ROOT, GFX_ROOT, 'manifest.json'), manifestText(manifest));
  for (const e of errors) console.error(`skipped ${e}`);
  console.log(`manifest.json: ${Object.keys(manifest.entries).length} files, ${Object.keys(manifest.samples).length} samples`);
  if (errors.length) process.exitCode = 1;
}
