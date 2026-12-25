/** Nhận ra từng động tác của màn hướng dẫn. Hàm thuần trên snapshot, sự kiện và nút bấm: chạy được ngoài trình duyệt. */
import { EntityFlag, type EntityView, type PlayerInput, type SimEvent, type SimResult, type SimSnapshot, Btn } from '../../contract/sim';
import type { Goal } from './data';

export interface Frame { prev: SimSnapshot; snap: SimSnapshot; events: readonly SimEvent[]; input: PlayerInput; result: SimResult | null }
/** 'miss': vừa làm hỏng một lượt (không phạt, chỉ nhắc). */
export type Verdict = 'done' | 'miss' | null;
export type Tracker = (f: Frame) => Verdict;

/** Cách vùng nguy hiểm bao xa vẫn tính là đang tập với nó. */
const NEAR = 90;
/** Bấm xuống trước khi rơi bao nhiêu tick thì vẫn tính là chủ động rơi. */
const DOWN_MEMORY = 12;

export const hero = (s: SimSnapshot): EntityView | null => {
  const t = s.teams[0];
  const id = t?.members[t.active]?.entityId;
  return s.entities.find((e) => e.id === id) ?? null;
};
const feet = (e: EntityView): number => e.y + e.h;
const mid = (e: EntityView): number => e.x + e.w / 2;
const airborne = (e: EntityView): boolean => (e.flags & EntityFlag.Airborne) !== 0;
const moveOf = (e: EntityView): string => (e.state.startsWith('move:') ? e.state.split(':')[1] ?? '' : '');
const starts = (id: string, list: readonly string[]): boolean => id !== '' && list.some((p) => id.startsWith(p));
const under = (s: SimSnapshot, e: EntityView) => (airborne(e) ? undefined : s.room.platforms.find((p) => Math.abs(p.y - feet(e)) < 2 && e.x + e.w > p.x && e.x < p.x + p.w));

/** Đếm `n` lần `test` đúng. */
const times = (n: number, test: (f: Frame, me: EntityView) => boolean | number): Tracker => {
  let left = n;
  return (f) => {
    const me = hero(f.snap);
    if (me) left -= Number(test(f, me));
    return left <= 0 ? 'done' : null;
  };
};
const count = (f: Frame, test: (e: SimEvent) => boolean): number => f.events.filter(test).length;

function height(px: number): Tracker {
  let from: number | null = null;
  return ({ snap }) => {
    const me = hero(snap);
    if (!me) return null;
    if (!airborne(me)) { from = feet(me); return null; }
    return from !== null && from - feet(me) >= px ? 'done' : null;
  };
}

function drop(): Tracker {
  let on: { x: number; y: number; w: number } | undefined;
  let down = 0;
  return ({ snap, input }) => {
    const me = hero(snap);
    if (!me) return null;
    down = input & Btn.Down ? DOWN_MEMORY : Math.max(0, down - 1);
    const now = under(snap, me);
    if (now) { on = now; return null; }
    if (!on) return null;
    if (feet(me) > on.y + 2) {
      const through = down > 0 && mid(me) > on.x && mid(me) < on.x + on.w;
      on = undefined;
      return through ? 'done' : null;
    }
    // Nhảy lên khỏi bệ thì thôi, phải đứng lại trên bệ mới tính.
    if (feet(me) < on.y - 4) on = undefined;
    return null;
  };
}

function evade(g: Extract<Goal, { k: 'evade' }>): Tracker {
  // sig.probable luôn chuyển sang sig.certain trước khi nổ: cùng một lượt.
  const signals: string[] = g.signal === 'sig.probable' ? ['sig.probable', 'sig.certain'] : [g.signal];
  let left = g.n;
  let live = false;
  let near = false;
  let hurt = false;
  let dodged = false;
  let sheltered = false;
  let wait = 0;
  return ({ snap, events }) => {
    const me = hero(snap);
    if (!me) return null;
    const mine = snap.telegraphs.filter((x) => signals.includes(x.signal));
    if (mine.length && !live) { live = true; near = hurt = dodged = sheltered = false; }
    if (!live) return null;
    for (const x of mine) {
      const half = x.shape === 'circle' ? x.r ?? 0 : 0;
      const a = Math.min(x.x, x.x2 ?? x.x) - half;
      const b = Math.max(x.x + (x.shape === 'rect' ? x.w ?? 0 : 0), x.x2 ?? x.x) + half;
      near ||= mid(me) > a - NEAR && mid(me) < b + NEAR;
    }
    hurt ||= events.some((e) => e.type === 'hit' && e.targetId === me.id);
    dodged ||= events.some((e) => e.type === 'dodge' && e.byId === me.id);
    sheltered ||= !mine.length && snap.entities.some((e) => e.signal === 'sig.safe' && mid(me) >= e.x && mid(me) <= e.x + e.w);
    if (mine.length) { wait = 0; return null; }
    if (++wait < g.grace) return null;
    live = false;
    if (!near) return null;
    if (hurt || (g.dodge && !dodged) || (g.shelter && !sheltered)) return 'miss';
    return --left <= 0 ? 'done' : null;
  };
}

function grey(hp: number): Tracker {
  let back = 0;
  return ({ prev, snap }) => {
    const [a, b] = [prev.teams[0], snap.teams[0]];
    if (!a || !b || a.active !== b.active) return null;
    b.members.forEach((m, i) => { if (i !== b.active) back += Math.max(0, m.hp - (a.members[i]?.hp ?? m.hp)); });
    return back >= hp ? 'done' : null;
  };
}

function cells(n: number): Tracker {
  const seen = new Set<number>();
  return ({ snap }) => {
    if (snap.zone) seen.add(snap.zone.at);
    return seen.size >= n ? 'done' : null;
  };
}

function walk(g: Extract<Goal, { k: 'walk' }>): Tracker {
  let { left, right } = g;
  return ({ prev, snap, input }) => {
    const [a, b] = [hero(prev), hero(snap)];
    if (!a || !b) return null;
    if (input & Btn.Left) left -= Math.max(0, a.x - b.x);
    if (input & Btn.Right) right -= Math.max(0, b.x - a.x);
    return left <= 0 && right <= 0 ? 'done' : null;
  };
}

export function track(g: Goal): Tracker {
  switch (g.k) {
    case 'walk': return walk(g);
    case 'state': return times(g.n, ({ prev }, me) => me.state === g.is && hero(prev)?.state !== g.is);
    case 'height': return height(g.px);
    case 'platform': return times(1, ({ snap }, me) => under(snap, me) !== undefined);
    case 'drop': return drop();
    case 'hit': return times(g.n, (f, me) => count(f, (e) => e.type === 'hit' && e.attackerId === me.id && !e.blocked && starts(e.moveId, g.moves)));
    case 'move': return times(g.n, ({ prev }, me) => {
      const was = hero(prev);
      return starts(moveOf(me), g.moves) && (!was || moveOf(was) !== moveOf(me));
    });
    case 'block': return times(g.n, (f, me) => count(f, (e) => (e.type === 'hit' && e.targetId === me.id && e.blocked) || (e.type === 'parry' && e.byId === me.id)));
    case 'parry': return times(g.n, (f, me) => count(f, (e) => e.type === 'parry' && e.byId === me.id));
    case 'dodge': return times(g.n, (f, me) => count(f, (e) => e.type === 'dodge' && e.byId === me.id && (!g.perfect || e.perfect)));
    case 'evade': return evade(g);
    case 'energy': return times(1, ({ snap }) => (snap.teams[0]?.energy ?? 0) >= g.at);
    case 'event': return times(1, (f) => count(f, (e) => e.type === g.is && 'team' in e && e.team === 0 && (!g.variant || (e.type === 'tag' && e.variant === g.variant))));
    case 'riposte': return times(1, (f) => count(f, (e) => e.type === 'counter' && e.team === 0 && e.phase === 'hit' && e.n > 0));
    case 'grey': return grey(g.hp);
    case 'swap': return times(1, ({ prev, snap }) => prev.tools !== undefined && prev.tools.selected !== snap.tools?.selected);
    case 'flask': return times(1, ({ prev, snap }) => (snap.flask?.left ?? 0) < (prev.flask?.left ?? 0));
    case 'map': return cells(g.n);
    case 'cell': return times(1, ({ snap }) => snap.zone?.cells.find((c) => c.i === snap.zone?.at)?.role === g.role);
    case 'pickup': return times(1, (f) => count(f, (e) => e.type === 'pickup' && e.itemId.startsWith(g.id)));
    case 'interact': return times(1, (f) => count(f, (e) => e.type === 'interact' && e.interactId.startsWith(g.id)));
    case 'near': return times(1, ({ snap }) => snap.interacts.some((x) => x.id === g.id && x.inRange));
    case 'ko': return times(g.n, (f) => count(f, (e) => e.type === 'ko' && e.team !== 0));
    // Mở sổ là việc của vỏ app: Coach.journalClosed() báo.
    case 'journal': return () => null;
    case 'result': return ({ result }) => (result && (g.outcome ? result.outcome === g.outcome : result.outcome !== 'lose' && !result.outcome.startsWith('door.')) ? 'done' : null);
  }
}
