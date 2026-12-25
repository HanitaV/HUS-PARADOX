import type { InteractSpec, RoomSpec } from '../contract/content';
import { box, disc, poly, ring } from './shapes';
import { sceneryOf, type Scenery } from './scenery';

type Ctx = CanvasRenderingContext2D;

/** Loại điểm tương tác; mỗi loại một hình, không chỉ khác màu. */
export type InteractKind = 'look' | 'talk' | 'pick' | 'place' | 'hold' | 'leave' | 'sign';
export interface InteractInfo { kind: InteractKind; seen: boolean; scenery: Scenery | null }

/** Tương tác mở lời với một người. */
const TALK = /(?:\.hoi_\w+|\.xem_cat|\.xem_phoi|\.minh|\.chao|^khan_gia|^ghe)$/;
const PICK = /^(?:chan_ban|ke|quat)$/;

export function kindOf(i: InteractSpec, room: RoomSpec): InteractKind {
  if (i.requiresCarry) return 'place';
  if (/\.bien_/.test(i.id)) return 'sign';
  if (TALK.test(i.id)) return 'talk';
  if (!i.outcome) return !i.holdSeconds && PICK.test(i.id) ? 'pick' : 'hold';
  if (/^look\./.test(i.outcome)) return 'look';
  if (/^cua\./.test(i.outcome)) return 'hold';
  // Còn lại đều đưa người chơi đi tiếp hoặc bỏ dở phòng.
  return room.objective.type === 'none' || i.outcome === 'bo' ? 'leave' : 'hold';
}

/** Tra cho renderer; ID do sim tự dựng (thấu kính…) không có trong RoomSpec thì coi là chỗ phải giữ. */
export function describeInteracts(room: RoomSpec | null, seen: ReadonlySet<string>): (id: string) => InteractInfo {
  const known = new Map((room?.interacts ?? []).map((i) => [i.id, { kind: kindOf(i, room as RoomSpec), seen: seen.has(i.id), scenery: sceneryOf(i.id) }]));
  return (id) => known.get(id) ?? { kind: 'hold', seen: false, scenery: sceneryOf(id) };
}

/** Huy hiệu 17×17 quanh (0,0). Đã xem: nền rỗng, viền đứt và một dấu tích. */
export function drawInteractIcon(c: Ctx, kind: InteractKind, x: number, y: number, color: string, ink: string, seen = false, progress = 0, toLeft = false): void {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.lineJoin = 'round';
  if (kind === 'leave' && toLeft) c.scale(-1, 1); // cửa ở mép trái thì mũi tên chỉ sang trái
  disc(c, ink, 0, 0, 10);
  if (kind === 'leave') { // khiên mũi tên: hình bao khác hẳn để thấy từ xa
    poly(c, color, -9, -9, 3, -9, 11, 0, 3, 9, -9, 9);
    poly(c, ink, -7, -7, 2, -7, 8, 0, 2, 7, -7, 7);
  } else if (seen) {
    c.setLineDash([2, 2]);
    ring(c, color, 0, 0, 8.5, 1);
    c.setLineDash([]);
  } else ring(c, color, 0, 0, 8.5, 1);
  c.fillStyle = color;
  c.strokeStyle = color;
  c.lineWidth = 1.6;
  c.beginPath();
  switch (kind) {
    case 'look': // mắt
      c.moveTo(-6, 0); c.quadraticCurveTo(0, -6.5, 6, 0); c.quadraticCurveTo(0, 6.5, -6, 0); c.stroke();
      disc(c, color, 0, 0, 1.9);
      break;
    case 'talk': // bong bóng thoại
      poly(c, color, -6, -5, 6, -5, 6, 2, 0, 2, -3, 6, -3, 2, -6, 2);
      for (const dx of [-4, -1, 2]) box(c, ink, dx, -2.5, 2, 2);
      break;
    case 'pick': // mũi tên lên khỏi khay
      poly(c, color, 0, -7, 4.5, -2, 1.5, -2, 1.5, 3, -1.5, 3, -1.5, -2, -4.5, -2);
      box(c, color, -5, 4, 10, 2);
      break;
    case 'place': // mũi tên xuống khay
      poly(c, color, 0, 3, 4.5, -2, 1.5, -2, 1.5, -7, -1.5, -7, -1.5, -2, -4.5, -2);
      box(c, color, -6, 4, 12, 2); box(c, color, -6, 1, 2, 5); box(c, color, 4, 1, 2, 5);
      break;
    case 'hold': // phím bị ấn giữa một vành chờ đầy dần
      ring(c, color, 0, 0, 5.5, 2, -Math.PI / 2, Math.PI);
      box(c, color, -2, -2, 4, 4);
      break;
    case 'leave': poly(c, color, -4, -4.5, 3, 0, -4, 4.5); break;
    case 'sign': box(c, color, -1, -6, 2, 2.4); box(c, color, -1, -2, 2, 7); break;
  }
  if (progress > 0) ring(c, color, 0, 0, 12, 2.4, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
  if (seen) { // dấu tích ở góc
    disc(c, ink, 7, 6, 4.5);
    c.strokeStyle = color;
    c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(4.5, 6); c.lineTo(6.5, 8); c.lineTo(10, 3.5); c.stroke();
  }
  c.restore();
}
