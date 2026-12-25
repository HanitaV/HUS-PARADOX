import type { FighterInfo } from '../app/catalog';
import { gfxStores, lookup } from '../gfx';
import { drawActor } from '../render/actors';
import type { Palette } from '../render/palette';
import { h } from './dom';

/** Quá chừng này khung mà mặt chưa nạp xong (tệp hỏng) thì về hình cũ. */
const PATIENCE = 180;

/** Mặt đấu sĩ từ `icon/face.<id>`: cùng khuôn mặt với thanh máu và trong trận. Tắt lớp hình hoặc thiếu tệp thì vẽ dáng cũ bằng mã. */
export function portrait(palette: Palette, f: FighterInfo, facing: 1 | -1): HTMLCanvasElement {
  const key = `icon/face.${f.id}`;
  const c = h('canvas', { attrs: { width: '48', height: '44', 'aria-hidden': 'true', 'data-icon': key } });
  const old = (): void => {
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.translate(24, 43);
    ctx.scale(facing, 1);
    drawActor(ctx, f.id, 'fighter', { phase: 'idle', tick: 0 }, 16, 36, palette.tone(f.colorKey));
  };
  const face = (left: number): void => {
    const art = lookup(key);
    if (!art) { if (left > 0) requestAnimationFrame(() => face(left - 1)); else old(); return; }
    // Bỏ cột trống hai bên: mặt rộng hẹp khác nhau, để nguyên khung vuông thì mặt rộng đè lên tên. Đổi cỡ canvas cũng xóa sạch nó.
    const [w, tall] = [art.image.width, art.image.height];
    const px = art.image.getContext('2d')?.getImageData(0, 0, w, tall).data ?? [];
    let [l, r] = [w, 0];
    for (let i = 3; i < px.length; i += 4) if (px[i]) { const x = ((i - 3) / 4) % w; l = Math.min(l, x); r = Math.max(r, x + 1); }
    if (r <= l) return old();
    c.width = r - l;
    c.height = tall;
    c.style.aspectRatio = `${r - l} / ${tall}`;
    c.style.marginInline = '0';
    const ctx = c.getContext('2d');
    if (!ctx) return;
    if (facing < 0) { ctx.translate(r - l, 0); ctx.scale(-1, 1); }
    ctx.drawImage(art.image, -l, 0);
  };
  if (gfxStores()) face(PATIENCE); else old();
  return c;
}
