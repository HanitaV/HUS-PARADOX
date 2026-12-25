/** Mọi tệp rig/shape. Mô-đun riêng để game chỉ tải khi bật ?gfx=rig, và để trang xem thử tải lại nóng. */
import type { PaletteJson, RigFile, ShapeFile } from './rig';

const rigs = import.meta.glob<RigFile>('/assets/gfx/rigs/**/*.rig.json', { eager: true, import: 'default' });
const shapes = import.meta.glob<ShapeFile>('/assets/gfx/shapes/**/*.shape.json', { eager: true, import: 'default' });
const pal = import.meta.glob<PaletteJson>('/content/art/palette.json', { eager: true, import: 'default' });

/** Đường dẫn tương đối với assets/gfx → nội dung thô (chưa kiểm). */
export const artFiles: Record<string, RigFile | ShapeFile> = Object.fromEntries(
  [...Object.entries(rigs), ...Object.entries(shapes)].map(([p, f]) => [p.replace('/assets/gfx/', ''), f]),
);
export const paletteJson = Object.values(pal)[0] as PaletteJson;
