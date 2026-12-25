/** Lối chơi của bot trước trùm cuối Toán Cao Cấp. Chỉ đọc SimSnapshot: tránh theo hình vùng báo, đỡ nhát đỡ được, đánh khi trống. null = không phải phòng này. */
import { Btn, EntityFlag, type EntityView, type SimSnapshot, type TelegraphView } from '../contract/sim';

const mid = (e: { x: number; w: number }): number => e.x + e.w / 2;
const HOT = ['sig.strike', 'sig.unblockable', 'sig.zone', 'sig.certain'];
/** Cú nhảy đưa chân lên quá chừng này ở khoảng tick 7–26. */
const LIFT = 34;
const PACE = 2.1;

/** Thân người đứng ở (x, chân feet) có chạm vùng không? */
function covers(t: TelegraphView, x: number, feet: number, w: number, h: number): boolean {
  const [l, r, top] = [x - w / 2 - 3, x + w / 2 + 3, feet - h];
  if (t.shape === 'rect') return l < t.x + (t.w ?? 0) && r > t.x && top < t.y + (t.h ?? 0) && feet > t.y;
  if (t.shape !== 'line') return false;
  // Đoạn thẳng dày: cắt đoạn với hộp thân nới thêm nửa bề dày
  const k = (t.w ?? 0) / 2;
  let [lo, hi] = [0, 1];
  for (const [p, q, a, b] of [[t.x, t.x2 ?? t.x, l - k, r + k], [t.y, t.y2 ?? t.y, top - k, feet + k]] as const) {
    const d = q - p;
    if (Math.abs(d) < 1e-9) { if (p < a || p > b) return false; continue; }
    lo = Math.max(lo, Math.min((a - p) / d, (b - p) / d));
    hi = Math.min(hi, Math.max((a - p) / d, (b - p) / d));
  }
  return lo <= hi;
}

export function thinkTcc(s: SimSnapshot, prev: number): number | null {
  const boss = s.entities.find((e) => e.defId === 'boss.tcc');
  const T = s.teams[0];
  const me = s.entities.find((e) => e.id === T?.members[T.active]?.entityId);
  if (!boss || !T || !me) return null;
  if (me.state === 'ko' || boss.flags & EntityFlag.Ko) return 0;
  const cx = mid(me);
  const feet = me.y + me.h;
  const air = (me.flags & EntityFlag.Airborne) !== 0;
  let m = 0;
  const tap = (b: number): void => { if (!(prev & b)) m |= b; };
  const walk = (dir: number): void => { m |= dir < 0 ? Btn.Left : Btn.Right; };

  // ── Nhát đỡ được ──
  const stab = s.telegraphs.find((t) => t.signal === 'sig.parryable' && t.ticksLeft > 0 && t.ticksLeft <= 20 && covers({ ...t, x: t.x - 30, w: (t.w ?? 0) + 60 }, cx, feet, me.w, me.h));
  if (stab && !air) {
    if (stab.ticksLeft <= 3) return Btn.Guard;
    return (mid(boss) - cx) * me.facing < 0 && stab.ticksLeft < 8 ? (mid(boss) < cx ? Btn.Left : Btn.Right) : 0;
  }

  // ── Vùng sắp nổ: bỏ hình báo thuần (đường nhấp nháy) và đường lao còn đang ngắm ──
  const aiming = boss.state === 'move:boss.tcc.lao:startup';
  const hot = s.telegraphs.filter((t) => HOT.includes(t.signal) && t.ticksLeft <= 42 && !(t.shape === 'line' && (t.signal === 'sig.zone' || (aiming && t.style === 'dashed'))));
  const first = Math.min(...hot.map((t) => t.ticksLeft));
  const now = hot.filter((t) => t.ticksLeft <= first + 4);
  if (now.length) {
    const floor = s.room.solids[0]?.y ?? feet;
    const base = air ? floor : feet;
    const clear = (x: number, lift = 0): boolean => !now.some((t) => covers(t, x, base - lift, me.w, me.h));
    let best: { x: number; low: boolean } | null = null;
    let cost = Infinity;
    for (let d = 0; d <= 168; d += 6) for (const x of d ? [cx - d, cx + d] : [cx]) {
      if (x < me.w / 2 || x > s.room.w - me.w / 2 || d / PACE > first + 1) continue;
      const low = !clear(x);
      if (low && !clear(x, LIFT)) continue;
      const c = d + (low ? 40 : 0);
      if (c < cost) { cost = c; best = { x, low }; }
    }
    if (!best) { // không kịp đi: né xuyên
      if (first <= 4) tap(Btn.Dodge);
      walk(cx < s.room.w / 2 ? 1 : -1);
      return m;
    }
    if (Math.abs(best.x - cx) > 4) { walk(best.x - cx); if (best.low && first <= 8 && !air) tap(Btn.Jump); return m | (air ? prev & Btn.Jump : 0); }
    if (best.low) {
      if (air) return prev & Btn.Jump;
      if (first <= 8) { tap(Btn.Jump); return m; }
    } else if (first <= 16 && !(Math.abs(mid(boss) - cx) < 40)) return air ? prev & Btn.Jump : 0;
  }
  if (air) m |= prev & Btn.Jump;

  // ── Đổi người khi yếu; đánh ──
  const other = T.members[1 - T.active];
  if (T.tagCd === 0 && other && !other.ko && other.hp > (me.hp ?? 0) && (me.hp ?? 0) < (me.maxHp ?? 1) * 0.45) tap(Btn.Tag);
  if (!air && s.room.platforms.some((p) => Math.abs(p.y - feet) < 1)) { tap(Btn.Jump); return m | Btn.Down; }
  strike(boss);
  return m;

  function strike(foe: EntityView): void {
    const dx = mid(foe) - cx;
    const reach = me!.defId === 'linh' ? 90 : 36;
    const goal = cx + Math.sign(dx) * 8;
    if (Math.abs(dx) > reach) { if (!now.some((t) => covers(t, goal, feet, me!.w, me!.h))) walk(dx); return; }
    if (dx * me!.facing < 0) walk(dx);
    if (foe.y + foe.h < feet - 40) return;
    tap(Btn.Attack);
    if (T!.energy >= 75) tap(Btn.Ultimate);
    if (s.tick % 97 < 2) tap(Btn.Skill1);
  }
}
