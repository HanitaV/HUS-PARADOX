/**
 * Bot trong Trang Riêng. Chỉ đọc SimSnapshot như người chơi: lấy phép tính trên bảng, tự tính bằng ext/nhot_solve.ts,
 * rồi đi tìm mảnh mang đúng số ấy. Snapshot không nói mảnh nào đúng, nên bot không thể nhìn trộm.
 */
import { Btn, EntityFlag, type EntityView, type Rect, type SimSnapshot } from '../contract/sim';
import { covers, exitDir } from './bot_ds';
import { nextRand } from './math';
import { solve } from './ext/nhot_solve';

export interface NhotBotOptions {
  /** Tick giả lập thời gian tính một đề. Mặc định 300 (5 giây). */
  calc?: number;
  /** Tỷ lệ tính sai, 0..1. Mặc định 0. */
  slip?: number;
}
export interface NhotMem { key: string; since: number; n: number; want: string; aim: number }
export const nhotMem = (): NhotMem => ({ key: '', since: 0, n: 0, want: '', aim: 0 });

/** Mảnh lơ lửng cao hơn mặt đứng của nó chừng này (NhotView.pieces). */
export const HANG = 43;
const REACH = 42;

/**
 * Leo tới điểm (tx, mặt đứng ty) qua các bệ: chỉ nhảy đơn thẳng đứng từ bệ dưới gối lên bệ trên, nên đấu sĩ nào cũng làm được.
 * mem.aim: hoành độ đang nhắm khi ở trên không.
 */
export function climb(s: SimSnapshot, me: EntityView, prev: number, tx: number, ty: number, mem: { aim: number }): number {
  const cx = me.x + me.w / 2;
  const feet = me.y + me.h;
  const side = (x: number, tol: number): number => (Math.abs(x - cx) <= tol ? 0 : x < cx ? Btn.Left : Btn.Right);
  if (me.flags & EntityFlag.Airborne) return side(mem.aim, 3) | (prev & Btn.Jump);
  const all: Rect[] = [...s.room.solids, ...s.room.platforms];
  const on = (r: Rect): boolean => Math.abs(r.y - feet) < 1.5 && me.x + me.w > r.x && me.x < r.x + r.w;
  const goal = all.find((r) => Math.abs(r.y - ty) < 3 && tx >= r.x && tx <= r.x + r.w);
  if (!goal) return 0; // bệ đang vắng: đứng chờ
  // Chuỗi bệ từ đích xuống sàn, mỗi bước chọn bệ kê gần mình nhất
  const chain = [goal];
  const lap = (a: Rect, b: Rect): [number, number] => [Math.max(a.x, b.x) + 6, Math.min(a.x + a.w, b.x + b.w) - 6];
  while (chain.length < 6 && !on(chain[0] as Rect)) {
    const top = chain[0] as Rect;
    const next = all.filter((r) => r.y > top.y + 4 && r.y - top.y <= REACH && lap(top, r)[1] >= lap(top, r)[0])
      .sort((a, b) => Number(on(b)) - Number(on(a)) || Math.abs(a.x + a.w / 2 - cx) - Math.abs(b.x + b.w / 2 - cx) || a.x - b.x)[0];
    if (!next) break;
    chain.unshift(next);
  }
  const here = chain[0] as Rect;
  const down = (): number => { mem.aim = cx; return Btn.Down | (prev & Btn.Jump ? 0 : Btn.Jump); };
  if (!on(here)) return feet < (s.room.solids[0]?.y ?? 0) - 1 ? down() : 0;
  const up = chain[1];
  if (!up) return side(tx, 5);
  const [lo, hi] = lap(here, up);
  const x = Math.max(lo, Math.min(hi, cx));
  if (Math.abs(x - cx) > 3) return side(x, 3);
  mem.aim = (lo + hi) / 2;
  return prev & Btn.Jump ? 0 : Btn.Jump;
}

/** Trả null khi không ở trong trang (bot khác lo). */
export function thinkNhot(s: SimSnapshot, prev: number, mem: NhotMem, o: NhotBotOptions): number | null {
  const v = s.nhot;
  if (!v || v.step === 'bao' || v.step === 'thuong') return null;
  const T = s.teams[0];
  const me = s.entities.find((e) => e.id === T?.members[T.active]?.entityId);
  const boss = s.entities.find((e) => e.kind === 'boss');
  if (!me || !boss || me.state === 'ko' || v.step === 'vao' || v.step === 'ra') return 0;
  const cx = me.x + me.w / 2;
  const tap = (b: number): number => (prev & b ? 0 : b);
  const go = (x: number, tol: number): number => (Math.abs(x - cx) <= tol ? 0 : x < cx ? Btn.Left : Btn.Right);

  const danger = s.telegraphs.filter((t) => t.ticksLeft <= 34 && t.signal !== 'sig.safe' && t.signal !== 'sig.objective' && covers(t, me));
  const now = danger.find((t) => t.ticksLeft <= 3);
  if (now) return now.signal === 'sig.unblockable' ? tap(Btn.Dodge) | exitDir(now, cx, s.room.w) : tap(Btn.Guard) | (now.ticksLeft === 0 ? Btn.Guard : 0);
  const big = danger.find((t) => t.signal === 'sig.unblockable');
  if (big) return exitDir(big, cx, s.room.w);
  // Đòn thường còn kịp bước ra thì bước ra, đỡ là việc cuối cùng
  const slow = danger.find((t) => t.ticksLeft > 6 && t.signal === 'sig.strike');
  if (slow) return exitDir(slow, cx, s.room.w);

  if (v.step === 'dung' || v.step === 'sai' || !v.q) return 0;
  const key = `${v.q.type}:${v.q.params.join()}:${v.pieces.map((p) => `${p.ix}=${p.value.join('/')}`).sort().join()}`;
  if (key !== mem.key) {
    mem.key = key;
    mem.since = s.tick;
    mem.n++;
    mem.want = solve(v.q).join('/');
    // Tính nhầm: tất định theo thứ tự đề và tick, để chạy lại vẫn ra đúng trận ấy
    const roll = nextRand({ rng: mem.n * 7919 + s.tick, aiRng: 0 }, 'rng');
    if (roll < (o.slip ?? 0)) mem.want = v.pieces.find((p) => p.value.join('/') !== mem.want)?.value.join('/') ?? mem.want;
  }
  if (s.tick - mem.since < (o.calc ?? 300)) return 0;
  const want = v.pieces.find((p) => p.value.join('/') === mem.want);
  if (!want || want.at === 'bay') return 0;
  const feet = me.y + me.h;
  if (v.held !== want.ix) {
    const ty = want.y + HANG;
    if (Math.abs(want.x - cx) <= 9 && Math.abs(feet - ty) < 3 && !(me.flags & EntityFlag.Airborne)) return v.lock === 0 ? tap(Btn.Interact) : 0; // thường là tự vào tay; vừa bị hất tới đó thì phải bấm
    return climb(s, me, prev, want.x, ty, mem);
  }
  if (!v.melee) return tap(Btn.Attack);
  const bx = boss.x + boss.w / 2;
  if (Math.abs(bx - cx) > 34) return go(bx, 0);
  if (feet < (s.room.solids[0]?.y ?? 0) - 8 && !(me.flags & EntityFlag.Airborne)) return Btn.Down | tap(Btn.Jump); // còn trên bệ: xuống sàn đã
  const face = bx < cx ? Btn.Left : Btn.Right;
  return ((bx - cx) * me.facing < 0 ? face : 0) | tap(Btn.Attack);
}
