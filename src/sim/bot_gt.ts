/** Lối chơi của bot trước trùm Giải tích, chỉ đọc SimSnapshot: né theo từng tín hiệu, giữ bậc, đập vạch chia. null = không phải phòng này. */
import { Btn, EntityFlag, type EntityView, type SimSnapshot, type TelegraphView } from '../contract/sim';

const mid = (e: EntityView): number => e.x + e.w / 2;

export function thinkGt(s: SimSnapshot, prev: number): number | null {
  const boss = s.entities.find((e) => e.defId === 'boss.gt');
  const hold = s.entities.find((e) => e.defId === 'obj.gt.giu_bac');
  const cut = s.entities.find((e) => e.kind === 'prop' && e.team === 1 && e.signal === 'sig.objective' && (e.hp ?? 0) > 0);
  const roller = s.entities.find((e) => e.defId === 'prop.gt.con_lan');
  if (!boss && !hold && !roller) return null;
  const T = s.teams[0];
  const me = s.entities.find((e) => e.id === T?.members[T.active]?.entityId);
  if (!T || !me || me.state === 'ko') return 0;
  const cx = mid(me);
  const feet = me.y + me.h;
  const air = (me.flags & EntityFlag.Airborne) !== 0;
  let m = 0;
  const tap = (b: number): void => { if (!(prev & b)) m |= b; };
  const walk = (dir: number): void => { m |= dir < 0 ? Btn.Left : Btn.Right; };
  const jump = (): void => { if (air) m |= prev & Btn.Jump; else tap(Btn.Jump); };
  const ground = [...s.room.solids, ...s.room.platforms];
  const footing = (x: number): boolean => ground.some((r) => x >= r.x && x <= r.x + r.w && r.y >= feet - 2);
  const overlapX = (t: TelegraphView, pad = 0): boolean => cx + me.w / 2 + pad > t.x && cx - me.w / 2 - pad < t.x + (t.w ?? 0);

  // ── Né: đòn nào tới sớm nhất xử lý trước ──
  let busy = false; // sắp phải né: đừng vung đòn dài
  const list = s.telegraphs.filter((t) => t.signal === 'sig.strike' || t.signal === 'sig.unblockable' || t.signal === 'sig.parryable').sort((a, b) => a.ticksLeft - b.ticksLeft);
  for (const t of list) {
    if (t.signal === 'sig.parryable') {
      if (!overlapX(t) || !boss) continue;
      if (t.ticksLeft <= 14) busy = true;
      if (t.ticksLeft > 4) continue;
      if (t.ticksLeft <= 3) tap(Btn.Guard);
      else m |= mid(boss) < cx ? Btn.Left : Btn.Right;
      return m;
    }
    if (t.shape === 'line') {
      if (t.style === 'dashed') continue; // còn đang ngắm: chưa khóa
      const x = t.x2 ?? t.x;
      const near = Math.abs(cx - x) < 46;
      if (!near) continue;
      let dir = cx < x ? -1 : 1;
      if (Math.abs(cx - x) < 14) dir = prev & Btn.Right ? -1 : prev & Btn.Left ? 1 : cx < s.room.w / 2 ? 1 : -1;
      if (x < 60) dir = 1;
      if (x > s.room.w - 60) dir = -1;
      if (hold && !footing(cx + dir * 40)) { // bậc hẹp: đứng tại chỗ mà đỡ
        busy = true;
        if (t.ticksLeft <= 12) return (boss && mid(boss) < cx ? Btn.Left : Btn.Right) | Btn.Guard;
        continue;
      }
      walk(dir);
      if (t.ticksLeft <= 5 && Math.abs(cx - x) < 26) tap(Btn.Dodge);
      return m;
    }
    if (t.shape !== 'rect' || !overlapX(t, 2)) {
      if (t.w === 34 && t.style !== 'dashed' && roller && t.ticksLeft === 0 && !air && Math.abs(t.x + 17 - cx) < 62 && (t.x + 17 - cx) * roller.facing < 0 && feet > t.y) { jump(); return m; }
      continue;
    }
    if (roller && t.style === 'dashed' && t.h === 26) continue; // cả khoảng chạy: chỉ là bản đồ
    if ((t.h ?? 0) <= 30) {
      if (feet < t.y) continue;
      if (t.ticksLeft <= 22) busy = true;
      if (t.ticksLeft <= 5) { jump(); if (!air && prev & Btn.Jump) m |= Btn.Dodge; return m; }
      continue;
    }
    if (feet <= t.y) continue;
    const l = cx - t.x;
    const r = t.x + (t.w ?? 0) - cx;
    const canL = t.x > 16 && (!hold || footing(t.x - 14));
    const canR = t.x + (t.w ?? 0) < s.room.w - 16 && (!hold || footing(t.x + (t.w ?? 0) + 14));
    walk(canL && (!canR || l < r) ? -1 : 1);
    if (t.ticksLeft <= 6) tap(Btn.Dodge);
    return m;
  }
  if (air) m |= prev & Btn.Jump;

  // ── Đổi người khi yếu ──
  const other = T.members[1 - T.active];
  if (T.tagCd === 0 && other && !other.ko && other.hp > me.hp! && me.hp! < me.maxHp! * 0.45) tap(Btn.Tag);

  const strike = (t: EntityView): boolean => {
    const dx = mid(t) - cx;
    const range = me.defId === 'linh' ? 90 : 24 + t.w / 2;
    if (Math.abs(dx) > range || Math.abs(t.y + t.h - feet) > 30) return false;
    if (dx * me.facing < 0) walk(dx);
    if (!busy) { tap(Btn.Attack); if (t.kind === 'boss' && T.energy >= 75) tap(Btn.Ultimate); }
    return true;
  };
  const goTo = (x: number, stop: number): void => {
    const dir = x < cx ? -1 : 1;
    if (Math.abs(x - cx) > stop) { walk(dir); if (!air && !footing(cx + dir * 8)) jump(); }
  };

  if (hold) {
    // Việc chính là giữ bậc; trùm sát bên thì đánh
    if (cx < hold.x + 8 || cx > hold.x + hold.w - 8) { goTo(mid(hold), 4); return m; }
    if (cut && strike(cut)) return m;
    if (boss && boss.state !== 'ko' && strike(boss)) return m;
    goTo(mid(hold), 6);
    return m;
  }
  const open = boss && !(boss.flags & EntityFlag.Ko) && feet - boss.y - boss.h < 24;
  if (cut && (!open || Math.abs(mid(cut) - cx) < Math.abs(mid(boss) - cx) + 40)) {
    if (!air && cut.y + cut.h - feet > 24) { m |= Btn.Down; tap(Btn.Jump); return m; } // đang trên nền cao: tụt xuống
    if (!strike(cut)) goTo(mid(cut) + (cx < mid(cut) ? -20 : 20), 4);
    return m;
  }
  if (open && !strike(boss)) goTo(mid(boss), 30);
  return m;
}
