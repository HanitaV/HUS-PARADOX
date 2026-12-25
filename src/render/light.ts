/**
 * Lớp ánh sáng, cố ý tối giản: nền đã vẽ sẵn nắng, trời và tán cây, lớp này chỉ tách nhân vật khỏi nền.
 *   backdrop  thay cho nền gốc: lớp far ngả nhẹ về màu trời, rồi mid, near nguyên bản.
 *   paint     sau gạch và đồ cảnh, TRƯỚC tín hiệu và thực thể: một sắc ấm rất nhạt, rồi tấm mực dưới vùng báo đòn.
 *   shadow    bóng dưới chân bằng điểm ảnh nguyên.
 * Nắng, quầng mặt trời, nón đèn đã có trong hình nền: ở đây không vẽ thêm chùm hay quầng, không rắc hạt, không gì chuyển động, không phủ lên nhân vật, quái, tín hiệu.
 * Số liệu: content/art/lighting.json.
 */
import type { SimSnapshot, TelegraphView } from '../contract/sim';
import { bgKeyOf, lookup, type Stores } from '../gfx';
import { farCuts, floorRows } from '../gfx/tiles';
import { lightLevel, type LightLevel } from './light-level';
import { lightOf, type LightFile, type SceneLight } from './light-math';

type Ctx = CanvasRenderingContext2D;
const file = Object.values(import.meta.glob<LightFile>('/content/art/lighting.json', { eager: true, import: 'default' }))[0] as LightFile;

export class LightLayer {
  private level: LightLevel = 'off';
  /** Theme của khung trước. Khung đầu của theme mới phải để nền gốc vẽ: chính nó nạp hình mới và nhả hình cũ. */
  private theme = '';
  private light: { id: string; light: SceneLight } | null = null;
  /** Lớp far đã lùi, nướng một lần cho mỗi ảnh gốc. */
  private readonly far = new WeakMap<HTMLCanvasElement, { id: string; image: HTMLCanvasElement }>();

  constructor(private readonly ctx: Ctx, private readonly stores: Stores | null, private readonly ink: string) {}

  /** Vẽ nền trong hệ tọa độ màn hình. false = hãy vẽ nền gốc (tắt, mức nhẹ, hình chưa tới, vừa đổi theme). */
  backdrop(s: SimSnapshot, camX: number, camY: number): boolean {
    this.level = this.stores ? lightLevel() : 'off';
    const { theme } = s.room;
    this.light = lightOf(file, theme, s.room.id);
    if (this.level !== 'full') return false;
    if (theme !== this.theme) { this.theme = theme; return false; }
    const layers = (['far', 'mid', 'near'] as const).map((l) => lookup(bgKeyOf(this.stores, theme, l, this.mood(s)), undefined, 0, 1, this.stores));
    if (!layers[0]) return false;
    const { ctx } = this;
    const view = { camY, h: s.room.h, zone: s.zone !== undefined };
    layers.forEach((f, i) => {
      if (!f) return;
      const w = f.entry.w;
      const image = i ? f.image : this.receded(f.image);
      const off = Math.round((((camX * (f.entry.parallax ?? 0.4)) % w) + w) % w);
      for (let x = -off; x < ctx.canvas.width; x += w) {
        if (i) { for (const y of floorRows(view)) ctx.drawImage(image, x, y); continue; }
        for (const r of farCuts(view)) ctx.drawImage(image, 0, r.sy, w, r.sh, x, r.dy, w, r.dh); // một bản, một mặt trời
      }
    });
    return true;
  }

  /** Trạng thái của phòng (dawn…) theo lighting.json, để chọn bản nền riêng; dùng cả khi lớp sáng tắt. */
  mood(s: SimSnapshot): string | undefined { return lightOf(file, s.room.theme, s.room.id).id.split('.')[1]; }

  private receded(from: HTMLCanvasElement): HTMLCanvasElement {
    const { id, light } = this.light as { id: string; light: SceneLight };
    const hit = this.far.get(from);
    if (hit?.id === id) return hit.image;
    const image = document.createElement('canvas');
    image.width = from.width;
    image.height = from.height;
    const c = image.getContext('2d') as Ctx;
    c.drawImage(from, 0, 0);
    c.globalAlpha = light.recede;
    c.fillStyle = light.air;
    c.fillRect(0, 0, image.width, image.height);
    this.far.set(from, { id, image });
    return image;
  }

  /** Gọi trong hệ tọa độ thế giới, sau gạch và đồ cảnh. */
  paint(s: SimSnapshot, camX: number, camY: number): void {
    if (this.level === 'off' || !this.light) return;
    const { ctx } = this;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = this.light.light.tint;
    ctx.fillRect(camX, camY, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
    this.veil(s);
  }

  /** Bóng elip bằng hàng điểm ảnh. false = tắt lớp sáng, hãy vẽ bóng cũ. */
  shadow(cx: number, ground: number, half: number, alpha: number): boolean {
    if (this.level === 'off') return false;
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.ink;
    for (let y = 0; y < 5; y++) {
      const w = Math.round(half * Math.sqrt(1 - ((y - 2) / 2.6) ** 2));
      ctx.fillRect(Math.round(cx) - w, Math.round(ground) - 1 + y, w * 2, 1);
    }
    ctx.restore();
    return true;
  }

  /** Tấm mực dưới vùng báo đòn: họa tiết của tín hiệu vốn vẽ cho nền tối, trên nền sáng thì chìm. */
  private veil(s: SimSnapshot): void {
    const { ctx } = this;
    const zones = s.entities.filter((e) => e.kind === 'zone').map((e): Pick<TelegraphView, 'shape' | 'x' | 'y' | 'w' | 'h'> => ({ shape: 'rect', x: e.x, y: e.y, w: e.w, h: e.h }));
    ctx.save();
    ctx.fillStyle = ctx.strokeStyle = this.ink;
    for (const t of [...s.telegraphs, ...zones] as TelegraphView[]) {
      ctx.beginPath();
      if (t.shape === 'line') { ctx.moveTo(t.x, t.y); ctx.lineTo(t.x2 ?? t.x, t.y2 ?? t.y); } else if (t.shape === 'circle') ctx.arc(t.x, t.y, Math.max(1, t.r ?? 8), 0, 7);
      else ctx.rect(t.x, t.y, t.w ?? 8, t.h ?? 8);
      if (t.shape !== 'line') { ctx.globalAlpha = 0.5; ctx.fill(); }
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = t.shape === 'line' ? 6 : 4;
      ctx.stroke();
    }
    ctx.restore();
  }
}
