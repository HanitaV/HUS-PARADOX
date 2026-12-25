/** Bot làm từng bước của màn hướng dẫn. Dùng chung: vitest chạy thẳng trên sim, e2e gói lại rồi bấm phím thật trong trang. */
import { EntityFlag, type EntityView, type SimSnapshot } from '../src/contract/sim';
import { APP_BTN as B, BTN_NAMES } from '../src/input/bindings';
import { makeStoryBot } from '../src/sim/bot';

export { BTN_NAMES, B as BTN };
/** Bước → nút của khu mà bot tìm đường tới. */
const ZONE_GOAL: Readonly<Record<string, string>> = {
  ban_do: 'ke', trang_nhap: 'trang', ke_quay: 'ghe', ghe_nghi: 'ghe', tinh_nhue: 'quai', cua_khoa: 'exit', bi_mat: 'goc', nang_cap: 'goc', quay: 'shop', ra_khu: 'exit',
};

export function makeTutorialBot(): (step: string, s: SimSnapshot) => number {
  let bots = new Map<string, (s: SimSnapshot) => number>();
  let step = '';
  let t = 0;
  let x0 = 0;
  let phase = 0;
  const last = new Map<number, number>();
  return (id, s) => {
    if (id !== step) { step = id; t = 0; phase = 0; last.clear(); bots = new Map(); }
    t++;
    const T = s.teams[0];
    const me = s.entities.find((e) => e.id === T?.members[T.active]?.entityId);
    if (!T || !me) return 0;
    const cx = me.x + me.w / 2;
    if (t === 1) x0 = cx;
    const feet = me.y + me.h;
    const air = (me.flags & EntityFlag.Airborne) !== 0;
    const foe = s.entities.filter((e) => e.kind === 'enemy' && (e.hp ?? 0) > 0).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0];
    const tap = (b: number, gap = 14, hold = 4): number => {
      const at = last.get(b) ?? -Infinity;
      if (t - at >= gap) { last.set(b, t); return b; }
      return t - at < hold ? b : 0;
    };
    const go = (x: number, near = 4): number => (x < cx - near ? B.Left : x > cx + near ? B.Right : 0);
    const mid = (e: EntityView): number => e.x + e.w / 2;
    const gap = foe ? Math.max(foe.x - (me.x + me.w), me.x - (foe.x + foe.w)) : 999;
    const face = foe && me.facing !== (mid(foe) > cx ? 1 : -1) ? go(mid(foe), 0) : 0;
    const close = (d = 12): number => (foe && gap > d ? go(mid(foe)) : face);
    const hitIt = (): number => close() | (gap <= 14 && !face ? tap(B.Attack, 9, 3) : 0);
    const sig = (name: string) => s.telegraphs.filter((x) => x.signal === name);
    const story = (prefer?: string): number => {
      const key = prefer ?? '';
      let b = bots.get(key);
      if (!b) bots.set(key, b = makeStoryBot(prefer ? { prefer } : {}));
      return b(s);
    };
    const span = (x: SimSnapshot['telegraphs'][number]): [number, number] => {
      const r = x.shape === 'circle' ? x.r ?? 0 : 0;
      return [Math.min(x.x, x.x2 ?? x.x) - r, Math.max(x.x + (x.shape === 'rect' ? x.w ?? 0 : 0), x.x2 ?? x.x) + r];
    };
    /** Đi tới chỗ trống gần nhất ngoài mọi vùng. */
    const outside = (list: SimSnapshot['telegraphs']): number => {
      const bad = list.map(span).map(([a, b]) => [a - me.w, b + me.w] as const);
      const ok = (x: number) => bad.every(([a, b]) => x <= a || x >= b);
      if (ok(cx)) return 0;
      for (let d = 4; d < 400; d += 4) for (const x of [cx - d, cx + d]) if (x > 24 && x < s.room.w - 24 && ok(x)) return go(x, 1);
      return 0;
    };

    if (s.zone) {
      const pick = s.interacts.find((i) => (id === 'ghe_nghi' && i.id.startsWith('zone.rest.')) || (id === 'nang_cap' && i.id.startsWith('zone.pickup.')));
      const cell = s.zone.cells.find((c) => c.i === s.zone?.at);
      if (id === 'trang_nhap' && cell?.nodeId === 'trang') return B.Right;
      if (pick && Math.abs(pick.y - feet) < 60) {
        if (pick.inRange) return tap(B.Interact);
        const up = pick.y < feet - 6 && Math.abs(pick.x - cx) < 30;
        return go(pick.x) | (up ? tap(B.Jump, 40, 24) : 0);
      }
      // Bot khu chỉ thấy địch trong 130 px và không có việc gì ở ô không có cửa: tới ô rồi thì tự đi tới con quái, đứng trên bệ thì xuống trước.
      if (id === 'tinh_nhue' && foe && !air && cell?.nodeId === ZONE_GOAL[id]) {
        if (foe.y + foe.h > feet + 24) return B.Down | tap(B.Jump);
        if (gap > 90) return go(mid(foe));
      }
      return story(ZONE_GOAL[id]);
    }
    switch (id) {
      case 'di': if (cx > x0 + 60) phase = 1; return phase ? B.Left : B.Right;
      case 'nhay': return tap(B.Jump, 60, 3);
      case 'nhay_cao': return tap(B.Jump, 70, 30);
      case 'len_be': {
        const p = [...s.room.platforms].sort((a, b) => b.y - a.y || Math.abs(a.x - cx) - Math.abs(b.x - cx))[0];
        return p ? go(p.x + p.w / 2) | (Math.abs(p.x + p.w / 2 - cx) < p.w / 2 ? tap(B.Jump, 70, 30) : 0) : 0;
      }
      case 'xuong_be': return B.Down | (t > 10 && !air ? tap(B.Jump, 40) : 0);
      case 'danh': case 'chuoi': case 'nang_luong': return hitIt();
      case 'ne': return tap(B.Dodge, 70);
      case 'do': return close(16) || B.Guard;
      case 'don_khong': return close(10) | (air ? tap(B.Attack, 12) : gap < 14 ? tap(B.Jump, 50, 6) : 0);
      case 'chieu_mot': case 'hoi_chieu': return hitIt() | (t > 40 ? tap(B.Skill1, 23) : 0);
      case 'dat_moc': return tap(B.Skill2, 30);
      case 'quay_ve': return t < 50 ? B.Left : tap(B.Skill2, 20);
      case 'tuyet_chieu': return close() || tap(B.Ultimate, 20);
      case 'phan_don': return sig('sig.parryable').some((x) => x.ticksLeft <= 3) ? tap(B.Guard, 20) : close(16);
      case 'ne_sat': return sig('sig.parryable').some((x) => x.ticksLeft <= 4) ? tap(B.Dodge, 20) : close(12);
      case 'chuoi_do': return s.counter?.ready ? tap(B.Attack) : close(16) || B.Guard;
      case 'cham_than': return sig('sig.strike').some((x) => x.ticksLeft <= 3) ? tap(B.Dodge, 40) : 0;
      case 'dau_cheo': {
        const beam = s.entities.find((e) => e.defId === 'obj.beam');
        return beam && Math.abs(mid(beam) - cx) < 40 ? tap(B.Dodge, 40) | (mid(beam) > cx ? B.Right : B.Left) : 0;
      }
      case 'mai_che': { const safe = s.entities.find((e) => e.signal === 'sig.safe'); return safe ? go(mid(safe), 2) : 0; }
      case 'vung': return sig('sig.zone').length ? outside(sig('sig.zone')) : close(40);
      case 'may_rui': return outside([...sig('sig.probable'), ...sig('sig.certain')]);
      case 'doi_nguoi': return tap(B.Tag, 30);
      case 'ho_tro': return tap(B.Assist, 30);
      case 'doi_don': return hitIt() | (T.tagCd === 0 && foe?.state === 'hitstun' ? tap(B.Tag, 8) : 0);
      case 'doi_gap': return me.state === 'hitstun' ? tap(B.Tag, 8) : close(12);
      case 'dung_cu': case 'dung_cu_hai': return tap(B.Tool, 30);
      case 'doi_dung_cu': return tap(B.ToolSwap, 40);
      case 'tra': return B.Down | (t > 10 ? tap(B.Tool, 30) : 0);
      case 'guc': return close(12);
      case 'mau_xam': case 'so_manh_moi': return 0;
      default: return story();
    }
  };
}
