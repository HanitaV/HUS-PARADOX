/** Bot cho các phòng có trùm Đại số tuyến tính. Chỉ đọc SimSnapshot, đúng như người chơi: dấu trục, vùng báo, phần, nút, kính. */
import { Btn, EntityFlag, type EntityView, type SimSnapshot, type TelegraphView } from '../contract/sim';

const mid = (e: { x: number; w: number }): number => e.x + e.w / 2;
const axisOf = (state: string): string => /axis:([hvd])/.exec(state)?.[1] ?? '';

/** Trả null nếu phòng không có trùm này (bot chung lo). */
export function thinkDs(s: SimSnapshot, prev: number): number | null {
  const T = s.teams[0];
  const me = s.entities.find((e) => e.id === T?.members[T.active]?.entityId);
  const boss = s.entities.find((e) => e.defId === 'boss.ds');
  if (!T || !me || !boss || me.state === 'ko' || boss.flags & EntityFlag.Ko) return null;
  const cx = mid(me);
  const feet = me.y + me.h;
  const tap = (b: number): number => (prev & b ? 0 : b);
  const go = (x: number, tol = 4): number => (Math.abs(x - cx) <= tol ? 0 : x < cx ? Btn.Left : Btn.Right);

  // 1. Đòn sắp nổ lên mình
  const danger = s.telegraphs.filter((t) => t.ticksLeft <= 26 && (t.signal === 'sig.strike' || t.signal === 'sig.unblockable' || t.signal === 'sig.parryable') && covers(t, me));
  const now = danger.find((t) => t.ticksLeft <= 3);
  if (now) return now.signal === 'sig.unblockable' ? tap(Btn.Dodge) | exitDir(now, cx, s.room.w) : tap(Btn.Guard) | (now.ticksLeft === 0 ? Btn.Guard : 0);
  const big = danger.find((t) => t.signal === 'sig.unblockable');
  if (big) return exitDir(big, cx, s.room.w);
  const partner = T.members[1 - T.active];
  const canTag = !!partner && !partner.ko && T.tagCd === 0;
  const lens = s.interacts.find((i) => i.id === 'ix.sim.ds.lens');
  const flip = (): number => {
    if (canTag) return tap(Btn.Tag);
    if (partner && !partner.ko && T.tagCd < 90) return -1; // sắp đổi được người: đánh tiếp đã
    if (!lens) return -1;
    return lens.inRange && Math.abs(lens.x - cx) < 14 ? Btn.Interact : go(lens.x, 8);
  };

  // 2. Bị ép chiều
  if (s.entities.some((e) => e.defId === 'prop.ds.entry')) { const f = flip(); if (f >= 0) return f; }
  // Đứng che vật bị nhắm
  const ward = s.entities.find((e) => e.kind === 'prop' && e.team === 0 && e.signal === 'sig.objective');
  const aimed = ward && s.telegraphs.find((t) => t.signal === 'sig.strike' && t.shape === 'rect' && Math.abs(t.x + (t.w ?? 0) / 2 - mid(ward)) < 1 && (t.w ?? 0) < 60 && t.ticksLeft < 70);
  if (ward && aimed) {
    if (Math.abs(mid(ward) - cx) > 14) return go(mid(ward), 10);
    return 0;
  }
  if (feet < s.room.solids[0]!.y - 8 && !(me.flags & EntityFlag.Airborne)) return Btn.Down | tap(Btn.Jump);

  const layer = me.flags & EntityFlag.Layer2;
  // 3. A1: phần nằm trong phòng này thì đẩy, hết thì sang phòng kia
  const parts = s.entities.filter((e) => e.defId === 'prop.ds.part' && e.state.startsWith('axis:'));
  if (parts.length) {
    const p = parts.find((e) => (e.flags & EntityFlag.Layer2) === layer);
    const base = p && s.entities.find((e) => e.defId === 'prop.ds.base' && axisOf(e.state) === axisOf(p.state));
    if (p && base) {
      const dir = mid(base) > mid(p) ? 1 : -1;
      return approachHit(me, prev, mid(p), dir);
    }
    if (!p) { const f = flip(); if (f >= 0) return f; }
  }
  // 4. B2: nút sáng lệch trục với dấu trên trùm
  const mark = axisOf(s.entities.find((e) => e.defId === 'prop.ds.axis_mark')?.state ?? '');
  const wrong = s.entities.filter((e) => e.defId === 'prop.ds.node' && e.state.startsWith('lit:') && axisOf(e.state) !== mark).sort((a, b) => Math.abs(mid(a) - cx) - Math.abs(mid(b) - cx) || a.id - b.id)[0];
  if (wrong) return approachHit(me, prev, mid(wrong), mid(wrong) > cx ? 1 : -1);

  // 5. Đánh kẻ gần nhất
  const foe = s.entities.filter((e) => (e.kind === 'enemy' || e.kind === 'boss') && e.team === 1 && !(e.flags & EntityFlag.Ko) && e.state !== 'spawn').sort((a, b) => Math.abs(mid(a) - cx) - Math.abs(mid(b) - cx) || a.id - b.id)[0];
  if (!foe) return 0;
  const m = approachHit(me, prev, mid(foe), mid(foe) > cx ? 1 : -1);
  if (!(m & Btn.Attack)) return m;
  if (T.energy >= 75) return m | tap(Btn.Ultimate);
  return s.tick % 97 < 2 ? m | tap(Btn.Skill1) : m;
}

/** Đứng về phía `-dir` của điểm x rồi đánh theo hướng `dir`. */
function approachHit(me: EntityView, prev: number, x: number, dir: 1 | -1): number {
  const cx = mid(me);
  const reach = me.defId === 'linh' ? 90 : 26;
  const gap = (x - cx) * dir;
  const face = dir > 0 ? Btn.Right : Btn.Left;
  if (gap < 6) return dir > 0 ? Btn.Left : Btn.Right; // còn ở sai phía
  if (gap > reach) return face;
  return (me.facing === dir ? 0 : face) | (prev & Btn.Attack ? 0 : Btn.Attack);
}

export function covers(t: TelegraphView, e: EntityView): boolean {
  const pad = 4;
  if (t.shape === 'rect') return e.x < t.x + (t.w ?? 0) + pad && e.x + e.w > t.x - pad && e.y < t.y + (t.h ?? 0) + pad && e.y + e.h > t.y - pad;
  if (t.shape !== 'line') return false;
  // Đường chéo: bề ngang của dải ở độ cao người đứng
  const k = (t.w ?? 0) / 2 + pad;
  const at = (y: number): number => t.x + (((t.x2 ?? t.x) - t.x) * (y - t.y)) / ((t.y2 ?? t.y) - t.y || 1);
  const a = at(e.y - k);
  const b = at(e.y + e.h + k);
  return e.x < Math.max(a, b) + k && e.x + e.w > Math.min(a, b) - k;
}

/** Hướng ra khỏi vùng nhanh nhất; vùng rộng cả sân thì cứ tiến tới, đợi né xuyên. */
export function exitDir(t: TelegraphView, cx: number, W: number): number {
  if (t.shape === 'rect' && (t.w ?? 0) > W / 2) return 0;
  const c = t.shape === 'rect' ? t.x + (t.w ?? 0) / 2 : (t.x2 ?? t.x);
  if (c < 60) return Btn.Right;
  if (c > W - 60) return Btn.Left;
  return cx < c ? Btn.Left : Btn.Right;
}
