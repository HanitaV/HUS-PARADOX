/** Tra ID âm → bản vá trong content/audio/sfx.json. Không có tệp thu nào: mọi tiếng là máy tổng hợp. */
import file from '../../content/audio/sfx.json';
import type { Patch } from './patch';

export interface SfxFile {
  /** Tên âm (đuôi của cue.sim.*, sig.*, ui.*) → bản vá. */
  patches: Record<string, Patch>;
  /** Chất liệu dùng chung cho cue của cảnh truyện. */
  materials: Record<string, Patch>;
  /** cue.<cảnh>.<tên> → chất liệu. */
  story: Record<string, string>;
}
export const SFX = file as unknown as SfxFile;

const FALLBACK = 'interact';
const warned = new Set<string>();

/** Mọi ID đều ra tiếng; ID chưa khai thì dùng tiếng công tắc và cảnh báo một lần. */
export function patchFor(id: string): { name: string; patch: Patch } {
  const name = id.replace(/^cue\.sim\./, '');
  const own = SFX.patches[name];
  if (own) return { name, patch: own };
  const material = SFX.story[id];
  const shared = material ? SFX.materials[material] : undefined;
  if (material && shared) return { name: material, patch: shared };
  if (!warned.has(id)) {
    warned.add(id);
    console.warn(`audio: no patch for ${id}`);
  }
  return { name: FALLBACK, patch: SFX.patches[FALLBACK] as Patch };
}

export const isSignal = (name: string): boolean => name.startsWith('sig.');
