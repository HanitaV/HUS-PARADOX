/** Trùm Xác suất thống kê + g.b1.dependent_sources + g.c2.absent_sample. Số đo in ra bằng `--silent=false`. */
import { describe, expect, it } from 'vitest';
import { makeStoryBot } from '../../src/sim';
import type { RoomSpec } from '../../src/contract/content';
import { EntityFlag, type EntityView, type Sim, type SimEvent, type SimSnapshot, type TelegraphView } from '../../src/contract/sim';
import { Btn, quickBoss, story, withRooms } from './util';

type Bot = (s: SimSnapshot) => number;
const A1 = 'room.a1.xs_xe_sach';
const B1 = 'room.b1.xs_cuoi';
const C2 = 'room.c2.xs_cuoi';
const CERTAIN = 30;

const custom = (boss: Partial<NonNullable<RoomSpec['boss']>>, seed = 1, members = ['an', 'son']): Sim =>
  story('room.test.x', members, { seed }, withRooms([{ id: 'room.test.x', titleKey: 'room.test.defeat.title', template: 'arena', theme: 'xs', objective: { type: 'boss' }, testOnly: true, boss: { bossId: 'boss.xs', tier: 'final', ...boss } }]));

const mid = (e: { x: number; w: number }): number => e.x + e.w / 2;
const feet = (e: { y: number; h: number }): number => e.y + e.h;
const player = (s: SimSnapshot): EntityView | undefined => s.entities.find((e) => e.id === s.teams[0]!.members[s.teams[0]!.active]!.entityId);
const boss = (s: SimSnapshot): EntityView => s.entities.find((e) => e.kind === 'boss')!;
const of = (s: SimSnapshot, id: string): EntityView[] => s.entities.filter((e) => e.defId === id);
const cues = (ev: SimEvent[], id: string): number => ev.filter((e) => e.type === 'cue' && e.cueId === `cue.sim.xs_${id}`).length;
const isBar = (t: TelegraphView): boolean => t.probability !== undefined;
const covers = (t: TelegraphView, e: { x: number; y: number; w: number; h: number }, pad = 0): boolean =>
  t.shape === 'rect' && t.x < e.x + e.w + pad && t.x + t.w! > e.x - pad && t.y < e.y + e.h && t.y + t.h! > e.y;

/** Chạy tới khi hết giờ, có kết quả, hoặc `stop`. */
function drive(s: Sim, bot: Bot, seconds: number, see: (v: SimSnapshot, ev: SimEvent[]) => boolean | void = () => undefined): SimEvent[] {
  const all: SimEvent[] = [];
  let v = s.snapshot();
  for (let i = 0; i < seconds * 60 && !s.result(); i++) {
    s.step([bot(v)]);
    v = s.snapshot();
    const ev = s.drainEvents();
    all.push(...ev);
    if (see(v, ev)) break;
  }
  return all;
}

/**
 * Bộ kiểm công bằng. Với mỗi cột: đếm số tick nó THẬT SỰ trôi ở trạng thái chắc chắn (hitstop không tính).
 * Mỗi cú trúng người từ vùng xác suất phải nằm trong một cột đã chắc chắn >= 30 tick, đứng yên một chỗ.
 */
class Fairness {
  hits = 0;
  minCertain = Infinity;
  bad: string[] = [];
  private seen = new Map<number, { left: number; n: number; x: number; w: number }>();
  private before: TelegraphView[] = [];
  see(v: SimSnapshot, ev: SimEvent[], tag: string): void {
    const me = player(v);
    for (const e of ev) {
      if (e.type !== 'hit' || e.moveId !== 'xs.sample' || !v.teams[0]!.members.some((m) => m.entityId === e.targetId)) continue;
      this.hits++;
      const cols = [...v.telegraphs, ...this.before].filter((t) => isBar(t) && t.ticksLeft === 0 && !!me && covers(t, me, 1));
      const best = Math.max(0, ...cols.map((t) => this.seen.get(t.id)?.n ?? 0));
      this.minCertain = Math.min(this.minCertain, best);
      if (best < CERTAIN) this.bad.push(`${tag} tick ${v.tick}: ${best}`);
    }
    for (const t of v.telegraphs) {
      if (!isBar(t)) continue;
      const r = this.seen.get(t.id);
      if (t.signal !== 'sig.certain') { if (t.ticksLeft === 0) this.bad.push(`${tag} tick ${v.tick}: live without certain`); continue; }
      if (!r) this.seen.set(t.id, { left: t.ticksLeft, n: t.ticksLeft > 0 ? 1 : 0, x: t.x, w: t.w! });
      else {
        if (r.x !== t.x || r.w !== t.w) this.bad.push(`${tag}: column moved`);
        if (t.ticksLeft < r.left) { r.left = t.ticksLeft; if (t.ticksLeft > 0) r.n++; }
      }
    }
    this.before = v.telegraphs;
  }
}

/** Đếm kết quả thật của từng cột ở loạt đầu mỗi lượt (loạt lặp chép lại kết quả nên không tính thêm). */
class Tally {
  bins = new Map<number, { n: number; hit: number }>();
  perSample: number[] = [];
  private open = new Map<number, { p: number; left: number }>();
  private locked = 0;
  private any = false;
  see(v: SimSnapshot): void {
    const now = new Map(v.telegraphs.filter((t) => isBar(t) && t.ticksTotal > 90).map((t) => [t.id, t]));
    for (const [id, q] of this.open) {
      const t = now.get(id);
      if (t?.signal === 'sig.probable') { q.left = t.ticksLeft; continue; }
      this.open.delete(id);
      if (!t && q.left > 37) continue; // cả lượt bị huỷ (trùm lộ điểm yếu), chưa có kết quả
      const b = this.bins.get(q.p) ?? { n: 0, hit: 0 };
      b.n++;
      this.any = true;
      if (t) { b.hit++; this.locked++; }
      this.bins.set(q.p, b);
    }
    if (this.any && this.open.size === 0) { this.perSample.push(this.locked); this.any = false; this.locked = 0; }
    for (const [id, t] of now) if (t.signal === 'sig.probable' && !this.open.has(id)) this.open.set(id, { p: t.probability!, left: t.ticksLeft });
  }
}

/** Kiểu bấm vô tội vạ nhưng tất định. */
function noisy(seed: number): Bot {
  let r = (seed * 2654435761) >>> 0;
  let m = 0;
  return (v) => {
    if (v.tick % 11 === 0) { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; m = r >>> 18; }
    return m & (Btn.Left | Btn.Right | Btn.Jump | Btn.Attack | Btn.Dodge | Btn.Guard | Btn.Skill1 | Btn.Tag | Btn.Down);
  };
}
const idle: Bot = () => 0;
const pacing: Bot = (v) => (v.tick % 100 < 50 ? Btn.Right : Btn.Left);

/** Người chơi khá: chỉ đọc snapshot. Thấy cột chắc chắn sau 12 tick phản xạ thì bước ra; đỡ đòn gõ bút; né khi kẹt. */
function skilled(o: { patient?: boolean } = {}): Bot {
  const base = makeStoryBot();
  let prev = 0;
  const act = (v: SimSnapshot): number => {
    const me = player(v);
    let plan = base(v);
    if (!me || me.state === 'ko') return 0;
    const tap = (b: number): number => (prev & b ? 0 : b);
    const danger = v.telegraphs.filter((t) => t.shape === 'rect' && t.ticksTotal - t.ticksLeft > 12 && (t.signal === 'sig.certain' ? t.ticksLeft <= 24 : t.signal === 'sig.strike'));
    const on = (x: number): TelegraphView | undefined => danger.find((t) => t.x < x + me.w / 2 + 5 && t.x + t.w! > x - me.w / 2 - 5);
    const parry = v.telegraphs.find((t) => t.signal === 'sig.parryable' && covers(t, me, 6));
    if (parry) { if (parry.ticksLeft <= 4) return tap(Btn.Guard); if (parry.ticksLeft <= 10) return 0; }
    // `patient`: thấy báo gõ bút thì thôi đánh: một đòn thường dài hơn mười tick, còn đang ra đòn thì không đỡ được
    if (o.patient && parry && parry.ticksLeft <= 26) plan &= Btn.Left | Btn.Right;
    const x = mid(me);
    const hot = on(x);
    if (hot) {
      if (hot.ticksLeft <= 4) return tap(Btn.Dodge) | (me.facing > 0 ? Btn.Right : Btn.Left);
      for (let d = 4; d < 260; d += 4) {
        const l = x - d > 12 && !on(x - d);
        const r = x + d < v.room.w - 12 && !on(x + d);
        if (l || r) return l ? Btn.Left : Btn.Right;
      }
    }
    const step = plan & Btn.Left ? -14 : plan & Btn.Right ? 14 : 0;
    if (step && !(me.flags & EntityFlag.Airborne) && on(x + step)) return plan & Btn.Attack; // đừng bước vào cột sắp nổ
    return plan;
  };
  return (v) => (prev = act(v));
}

/** Che một số thứ khỏi mắt bot Story, để nó chơi thiếu việc riêng của tuyến. */
const blind = (hide: (v: SimSnapshot) => SimSnapshot): Bot => { const b = makeStoryBot(); return (v) => b(hide(v)); };
const noWires = (v: SimSnapshot): SimSnapshot => ({ ...v, telegraphs: v.telegraphs.filter((t) => t.shape !== 'line') });
const noSeats = (v: SimSnapshot): SimSnapshot => ({ ...v, entities: v.entities.filter((e) => e.defId !== 'prop.xs.ghe_vang') });
const hpOf = (v: SimSnapshot): number => v.teams[0]!.members.reduce((a, m) => a + m.hp, 0);

describe('XS pha 1', () => {
  it('skirmish: rút ở ngưỡng, không sang pha 2', () => {
    const s = story(A1);
    const ev = drive(s, makeStoryBot(), 120);
    expect(s.result()?.outcome).toBe('win');
    const b = boss(s.snapshot());
    expect(b.hp! / b.maxHp!).toBeLessThanOrEqual(0.5);
    expect(b.hp! / b.maxHp!).toBeGreaterThan(0.4);
    expect(ev.some((e) => e.type === 'phase')).toBe(false);
  });

  it('công bằng: mọi cú trúng từ vùng xác suất đều đã chắc chắn >= 30 tick; tần suất khớp xác suất hiển thị', () => {
    const F = new Fairness();
    const T = new Tally();
    for (let seed = 1; seed <= 56; seed++) {
      const bots: [string, () => Bot][] = [['idle', () => idle], ['noisy', () => noisy(seed)], ['pacing', () => pacing], ['story', makeStoryBot]];
      for (const [name, bot] of bots) {
        const room = [A1, B1, C2, 'final'][seed % 4]!;
        const s = room === 'final' ? custom({}, seed) : story(room, seed % 2 ? ['an', 'son'] : ['quang', 'linh'], { seed });
        const t = new Tally();
        const f = new Fairness();
        drive(s, bot(), 30, (v, ev) => { f.see(v, ev, `${room} ${name} ${seed}`); t.see(v); });
        F.hits += f.hits; F.bad.push(...f.bad); F.minCertain = Math.min(F.minCertain, f.minCertain);
        for (const [p, b] of t.bins) { const q = T.bins.get(p) ?? { n: 0, hit: 0 }; q.n += b.n; q.hit += b.hit; T.bins.set(p, q); }
      }
    }
    const rows = [...T.bins].sort((a, b) => a[0] - b[0]);
    console.log('XS fairness: hits', F.hits, 'min certain ticks', F.minCertain, '\n' + rows.map(([p, b]) => `p=${p} n=${b.n} hit=${(b.hit / b.n).toFixed(3)}`).join('\n'));
    expect(F.bad).toEqual([]);
    expect(F.hits).toBeGreaterThan(200);
    for (const [p, b] of rows) {
      if (b.n < 200) continue;
      expect(Math.abs(b.hit / b.n - p), `p=${p} n=${b.n}`).toBeLessThan(4 * Math.sqrt((p * (1 - p)) / b.n) + 0.005);
    }
    expect(rows.filter(([, b]) => b.n >= 200).length).toBeGreaterThanOrEqual(4);
  }, 120_000);

  it('mỗi loạt chỉ trúng một người một lần, dù đứng giữa hai cột', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const last = new Map<number, number>();
      drive(custom({}, seed), idle, 40, (_v, ev) => {
        for (const e of ev) if (e.type === 'hit' && e.moveId === 'xs.sample') { expect(e.tick - (last.get(e.targetId) ?? -999)).toBeGreaterThan(40); last.set(e.targetId, e.tick); }
      });
    }
  });

  it('ghế trống xuất hiện sau mỗi lượt lấy mẫu, và che được một loạt', () => {
    const s = custom({}, 3);
    let ends = 0;
    let had = false;
    const ev = drive(s, pacing, 60, (v) => { const bars = v.telegraphs.some(isBar); if (had && !bars) ends++; had = bars; });
    expect(ends).toBeGreaterThan(3);
    expect(Math.abs(cues(ev, 'chair') - ends)).toBeLessThanOrEqual(1);
    expect(of(s.snapshot(), 'prop.xs.ghe_trong').length).toBeGreaterThan(0);

    // Luôn đứng trong ghế gần nhất: có loạt cột trúng chỗ đứng mà người không mất máu vì cột
    let shielded = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const log = drive(custom({}, seed), (v) => {
        const me = player(v);
        const c = me && of(v, 'prop.xs.ghe_trong').sort((a, b) => Math.abs(mid(a) - mid(me)) - Math.abs(mid(b) - mid(me)))[0];
        return !c || Math.abs(mid(c) - mid(me)) < 4 ? 0 : mid(c) < mid(me) ? Btn.Left : Btn.Right;
      }, 40);
      shielded += log.filter((e) => e.type === 'cue' && e.cueId === 'cue.sim.blocked_shot').length;
    }
    expect(shielded).toBeGreaterThan(3);
  });

  it('"trung bình" phạt đứng một chỗ, đi khỏi chỗ cũ thì trượt', () => {
    let still = 0;
    let moved = 0;
    for (let seed = 1; seed <= 10; seed++) {
      still += drive(custom({}, seed), idle, 25).filter((e) => e.type === 'hit' && e.moveId === 'xs.mean').length;
      let zone = 0;
      let way = 0;
      moved += drive(custom({}, seed), (v) => {
        const me = player(v);
        const z = v.telegraphs.find((t) => t.shape === 'rect' && t.signal === 'sig.strike');
        if (!me || !z) return 0;
        if (z.id !== zone) { zone = z.id; way = mid(me) < v.room.w / 2 ? Btn.Right : Btn.Left; } // chọn một hướng rồi đi thẳng
        return way;
      }, 25).filter((e) => e.type === 'hit' && e.moveId === 'xs.mean').length;
    }
    console.log('XS mean hits over 10 seeds: standing', still, 'moving', moved);
    expect(still).toBeGreaterThanOrEqual(8);
    expect(moved).toBe(0);
  });

  it('gõ bút: báo trước >= 24 tick, đỡ đúng lúc được và làm trùm choáng', () => {
    let taps = 0;
    let parries = 0;
    let stunned = 0;
    for (let seed = 1; seed <= 6; seed++) {
      let warned = 0;
      drive(custom({}, seed), skilled({ patient: true }), 40, (v, ev) => {
        const t = v.telegraphs.find((q) => q.signal === 'sig.parryable');
        if (t && !warned) taps++;
        warned = t ? warned + 1 : ev.some((e) => e.type === 'hit') ? warned : 0;
        for (const e of ev) {
          if (e.type === 'hit' && e.moveId === 'move.xs.tap') expect(warned).toBeGreaterThanOrEqual(24);
          if (e.type === 'parry' && e.againstId === boss(v).id) { parries++; if (boss(v).state === 'hitstun') stunned++; }
        }
      });
    }
    console.log('XS taps', taps, 'parries', parries);
    // Phần còn lại là lúc bot kẹt giữa một chiêu dài không ngắt được
    expect(parries).toBeGreaterThanOrEqual(taps / 2);
    expect(parries).toBeGreaterThanOrEqual(9);
    expect(stunned).toBe(parries);
  });
  it.each([['nhịp thường', false], ['trùm đang bị chậm', true]] as const)('gõ bút, %s: bấm Đỡ trong cửa bảy tick cuối thì lần nào cũng đỡ đúng', (_name, slowed) => {
    const using = withRooms([{ id: 'room.test.x', titleKey: 'room.test.defeat.title', template: 'arena', theme: 'xs', objective: { type: 'boss' }, testOnly: true, boss: { bossId: 'boss.xs', tier: 'final' } }]);
    const rules = structuredClone(using.files['content/combat/rules.json']) as { slow: { ticks: number }; guard: { parryWindow: number } };
    rules.slow.ticks = slowed ? 6000 : 0;
    const db = { files: { ...using.files, 'content/combat/rules.json': rules } };
    const ok: number[] = [];
    for (let lead = 1; lead <= 12; lead++) {
      const s = story('room.test.x', ['an', 'son'], { seed: 2 }, db);
      let pressed = false;
      let parried = false;
      drive(s, (v) => {
        const me = player(v);
        const left = me?.threat?.ticks ?? 99; // tick thật, cũng là thứ ô báo né cho người chơi thấy
        if (slowed && !v.slow?.left) return left <= 3 ? Btn.Dodge : 0;
        if (!pressed && left === lead && v.telegraphs.some((t) => t.signal === 'sig.parryable')) { pressed = true; return Btn.Guard; }
        return 0;
      }, 60, (_v, ev) => {
        if (!pressed) return false;
        if (ev.some((e) => e.type === 'parry')) parried = true;
        return parried || ev.some((e) => e.type === 'hit' && e.moveId === 'move.xs.tap');
      });
      expect(pressed, `lead ${lead}`).toBe(true);
      if (parried) ok.push(lead);
    }
    expect(ok).toEqual(Array.from({ length: rules.guard.parryWindow }, (_, i) => i + 1));
  });

  it('protect: vật vỡ ⇒ lose; đứng đỡ cạnh vật thì vật đỡ mòn hơn', () => {
    const protect = { propId: 'prop.a1.xe_sach', labelKey: 'obj.a1.xs_xe_sach', hp: 20 };
    const s = custom({ tier: 'skirmish', protect }, 2);
    drive(s, idle, 120);
    expect(s.result()).toMatchObject({ outcome: 'lose', reason: 'objective' });
    const lost = (bot: Bot): number => {
      let n = 0;
      for (let seed = 1; seed <= 6; seed++) n += drive(custom({ tier: 'skirmish', protect: { ...protect, hp: 900 } }, seed), bot, 40).filter((e) => e.type === 'hit' && e.moveId === 'xs.sample' && e.damage === 10).length;
      return n;
    };
    const guarding = lost((v) => {
      const me = player(v);
      const prop = of(v, 'prop.a1.xe_sach')[0];
      if (!me || !prop) return 0;
      if (Math.abs(mid(me) - mid(prop)) > 22) return mid(me) < mid(prop) ? Btn.Right : Btn.Left;
      return v.telegraphs.some((t) => t.signal === 'sig.certain' && covers(t, prop)) ? Btn.Guard : 0;
    });
    const alone = lost(idle);
    console.log('XS protect: prop hits idle', alone, 'guarded', guarding);
    expect(guarding).toBeLessThan(alone * 0.6);
  });

  it('đứng yên không thắng ở trận nào', () => {
    for (const id of [A1, 'room.a2.xs_ban_thu', 'room.b2.dau_day', 'room.c1.xs_dem_nguoi', B1, C2]) {
      const s = story(id, ['an', 'son'], { seed: 3 });
      drive(s, idle, 240);
      expect(s.result()?.outcome ?? 'none', id).not.toBe('win');
    }
  });
});

describe('XS pha 2: cùng nguồn bị đếm nhiều lần', () => {
  /** Đưa trận tới lúc trùm nhân bản. */
  const sealed = (seed: number): Sim => {
    const s = custom({}, seed);
    const ev = drive(s, makeStoryBot(), 120, (v) => of(v, 'prop.xs.mau_trung').length > 0);
    expect(ev.filter((e) => e.type === 'phase')).toEqual([expect.objectContaining({ bossId: 'boss.xs', phase: 2 })]);
    return s;
  };
  it('đổi pha ở 50%, có dây nối từng bản', () => {
    const v = sealed(1).snapshot();
    const b = boss(v);
    expect(b.hp).toBe(b.maxHp! / 2);
    expect(b.flags & EntityFlag.Invulnerable).toBeTruthy();
    const copies = of(v, 'prop.xs.mau_trung');
    expect(copies).toHaveLength(3);
    for (const c of copies) expect(v.telegraphs.some((t) => t.shape === 'line' && Math.abs(t.x2! - mid(c)) < 3)).toBe(true);
  });
  it('đánh bản trùng không trừ máu trùm; đẩy gộp hết thì trùm lộ điểm yếu và mất máu', () => {
    const s = sealed(2);
    const start = boss(s.snapshot()).hp!;
    let copyHits = 0;
    let opened = false;
    let prev = 0;
    const ids = new Set<number>();
    const story2 = makeStoryBot();
    const ev = drive(s, (v) => {
      const me = player(v);
      const b = boss(v);
      if (!me) return 0;
      const c = of(v, 'prop.xs.mau_trung').sort((p, q) => Math.abs(mid(p) - mid(me)) - Math.abs(mid(q) - mid(me)))[0];
      if (!c) return (prev = story2(v));
      // đứng phía ngoài bản trùng, quay mặt về trùm rồi đánh
      const dir = mid(b) < mid(c) ? -1 : 1;
      const x = Math.max(12, Math.min(v.room.w - 12, mid(c) - dir * 16));
      let m = 0;
      if (feet(me) < feet(b) - 20) m = Btn.Down | (prev & Btn.Jump ? 0 : Btn.Jump);
      else if (Math.abs(x - mid(me)) > 8) m = x < mid(me) ? Btn.Left : Btn.Right;
      else if (me.facing !== dir) m = dir < 0 ? Btn.Left : Btn.Right;
      else m = prev & Btn.Attack ? 0 : Btn.Attack;
      return (prev = m);
    }, 90, (v, e2) => {
      const copies = of(v, 'prop.xs.mau_trung');
      for (const c of copies) ids.add(c.id);
      copyHits += e2.filter((e) => e.type === 'hit' && ids.has(e.targetId)).length;
      if (e2.some((e) => e.type === 'cue' && e.cueId === 'cue.sim.xs_open')) opened = true;
      if (!opened) expect(boss(v).hp).toBe(start);
      return opened && boss(v).hp! < start;
    });
    expect(copyHits).toBeGreaterThan(2);
    expect(cues(ev, 'merge')).toBe(3);
    expect(cues(ev, 'seat')).toBeLessThan(3); // ít nhất một bản gộp bằng cách đẩy
    expect(opened).toBe(true);
    expect(boss(s.snapshot()).hp).toBeLessThan(start);
  });
  it('khôi phục mẫu thiếu bằng ghế trống rồi hạ được trùm', () => {
    const s = custom({}, 5);
    const ev = drive(s, makeStoryBot(), 240);
    expect(cues(ev, 'seat')).toBeGreaterThan(0);
    expect(cues(ev, 'open')).toBeGreaterThan(0);
    expect(s.result()?.outcome).toBe('win');
  });
  it('loạt lặp chép y kết quả loạt đầu', () => {
    let echoes = 0;
    let first = '';
    drive(sealed(4), pacing, 30, (v) => {
      const bars = v.telegraphs.filter((t) => isBar(t) && t.signal === 'sig.certain' && t.ticksLeft === 20);
      if (!bars.length) return;
      const key = bars.map((t) => t.x).join();
      if (bars[0]!.ticksTotal > 90) first = key;
      else if (first) { echoes++; expect(key).toBe(first); }
    });
    expect(echoes).toBeGreaterThan(0);
  });
});

describe('g.b1.dependent_sources', () => {
  const wires = (v: SimSnapshot): TelegraphView[] => v.telegraphs.filter((t) => t.shape === 'line' && of(v, 'prop.xs.nguon').some((e) => Math.abs(mid(e) - t.x2!) < 1) && t.signal === 'sig.objective');
  it('ba bản ghi, hai dây cùng một gốc; gốc đổi theo seed', () => {
    const roots = new Set<number>();
    for (let seed = 1; seed <= 20; seed++) {
      const s = story(B1, ['an'], { seed });
      s.step([0]);
      const v = s.snapshot();
      expect(of(v, 'prop.xs.nguon')).toHaveLength(3);
      expect(wires(v)).toHaveLength(2);
      expect(new Set(wires(v).map((t) => t.x)).size).toBe(1);
      roots.add(wires(v)[0]!.x);
    }
    expect(roots.size).toBe(3);
  });
  it('chưa cắt thì đòn nhân ba và hạ trùm cũng chưa thắng; cắt đủ rồi hạ thì thắng', () => {
    const s = story(B1, ['an', 'son'], { seed: 4 }, quickBoss('boss_xs', 'boss.xs', 5200));
    let volleys = 0;
    let max = 0;
    let was = false;
    const ev = drive(s, blind(noWires), 150, (v, e2) => {
      const bar = v.telegraphs.find((t) => isBar(t) && t.ticksLeft === t.ticksTotal - 1);
      if (bar && !was) { volleys = bar.ticksTotal > 90 ? 1 : volleys + 1; max = Math.max(max, volleys); }
      was = !!bar;
      return e2.some((e) => e.type === 'cue' && e.cueId === 'cue.sim.xs_recount');
    });
    expect(max).toBe(3);
    expect(cues(ev, 'recount')).toBe(1);
    expect(s.result()).toBeNull();
    expect(s.snapshot().objective).toMatchObject({ labelKey: 'obj.sim.xs_sources', progress: 0, goal: 2 });
    drive(s, skilled(), 260);
    expect(s.result()?.outcome).toBe('win');
    expect(of(s.snapshot(), 'prop.xs.nguon').map((e) => e.state)).toEqual(['cut', 'cut', 'cut']);
  });
  it('cắt nhầm gốc: dây vừa cắt mọc lại, không mất máu vì chuyện đó', () => {
    const s = story(B1, ['an', 'son'], { seed: 4 });
    drive(s, makeStoryBot(), 60, (v) => v.objective!.progress === 1);
    expect(wires(s.snapshot())).toHaveLength(1);
    // Tráo mắt bot: gốc trông như nguồn phụ
    const b = makeStoryBot();
    const ev = drive(s, (v) => {
      const root = of(v, 'prop.xs.nguon').find((e) => Math.abs(mid(e) - (wires(v)[0]?.x ?? -9)) < 1);
      return b({ ...v, telegraphs: v.telegraphs.map((t) => (t.shape === 'line' && root ? { ...t, x2: mid(root) } : t)), entities: v.entities.map((e) => (e === root ? { ...e, signal: 'sig.objective' as const } : e)) });
    }, 60, (_v, e2) => e2.some((e) => e.type === 'cue' && e.cueId === 'cue.sim.xs_regrow'));
    expect(cues(ev, 'regrow')).toBe(1);
    s.step([0]);
    expect(s.snapshot().objective!.progress).toBe(0);
    for (let i = 0; i < 20; i++) s.step([0]);
    expect(wires(s.snapshot())).toHaveLength(2);
    drive(s, makeStoryBot(), 180);
    expect(s.result()?.outcome).toBe('win');
  });
});

describe('g.c2.absent_sample', () => {
  it('bảy ghế vắng: thiếu thì hạ trùm chưa thắng, đủ thì thắng; ghế không bao giờ bị đánh', () => {
    const s = story(C2, ['an', 'son'], { seed: 4 });
    const seats = of(s.snapshot(), 'prop.xs.ghe_vang');
    expect(seats).toHaveLength(7);
    const ev = drive(s, blind(noSeats), 180, (_v, e2) => e2.some((e) => e.type === 'cue' && e.cueId === 'cue.sim.xs_recount'));
    expect(cues(ev, 'recount')).toBe(1);
    expect(s.result()).toBeNull();
    ev.push(...drive(s, makeStoryBot(), 180));
    expect(s.result()?.outcome).toBe('win');
    expect(of(s.snapshot(), 'prop.xs.ghe_vang').every((e) => e.state === 'counted')).toBe(true);
    const ids = new Set(seats.map((e) => e.id));
    expect(ev.some((e) => e.type === 'hit' && ids.has(e.targetId))).toBe(false);
  });
  it('càng tính thêm ghế, càng ít cột chắc chắn', () => {
    const avg = (count: boolean): number => {
      const n: number[] = [];
      for (let seed = 1; seed <= 12; seed++) {
        const s = story(C2, ['an', 'son'], { seed });
        if (count) drive(s, makeStoryBot(), 60, (v) => v.entities.filter((e) => e.state === 'counted').length === 7);
        const t = new Tally();
        drive(s, pacing, 30, (v) => t.see(v));
        n.push(...t.perSample);
      }
      return n.reduce((a, b) => a + b, 0) / n.length;
    };
    const none = avg(false);
    const all = avg(true);
    console.log('XS C2 certain columns per sample: 0 seats', none.toFixed(2), '7 seats', all.toFixed(2));
    expect(all).toBeLessThan(none * 0.6);
  });
});

describe('XS tổng thể', () => {
  it('tất định: cùng seed cùng input ⇒ cùng hash', () => {
    for (const id of [A1, B1, C2]) {
      const a = story(id, ['an', 'linh'], { seed: 9 });
      const b = story(id, ['an', 'linh'], { seed: 9 });
      const x = skilled();
      const y = skilled();
      for (let i = 0; i < 2400; i++) {
        a.step([x(a.snapshot())]);
        b.step([y(b.snapshot())]);
        if (i % 60 === 0) expect(a.hash()).toBe(b.hash());
      }
      expect(a.hash()).toBe(b.hash());
    }
  });
  it('người chơi khá (chỉ đọc snapshot) thắng cả ba loại trận, ít dính vùng xác suất', () => {
    const out: string[] = [];
    for (const id of [A1, B1, C2]) {
      for (const team of [['an', 'son'], ['quang', 'linh']]) {
        const time: number[] = [];
        const lost: number[] = [];
        const bars: number[] = [];
        for (let seed = 1; seed <= 8; seed++) {
          const s = story(id, team, { seed });
          const max = hpOf(s.snapshot());
          const ev = drive(s, skilled(), 240);
          expect(s.result()?.outcome, `${id} ${team} ${seed}`).toBe('win');
          const v = s.snapshot();
          time.push(s.tick / 60);
          lost.push(1 - hpOf(v) / max);
          bars.push(ev.reduce((a, e) => a + (e.type === 'hit' && e.moveId === 'xs.sample' && v.teams[0]!.members.some((m) => m.entityId === e.targetId) && !e.blocked ? e.damage : 0), 0));
        }
        const avg = (a: number[]): number => a.reduce((x, y) => x + y, 0) / a.length;
        out.push(`${id} ${team}: ${avg(time).toFixed(0)}s (max ${Math.max(...time).toFixed(0)}), lost ${(avg(lost) * 100).toFixed(0)}% hp, columns ${avg(bars).toFixed(0)} dmg (max ${Math.max(...bars)})`);
        expect(avg(bars) / (avg(time) / 60), `${id}: sát thương cột mỗi phút`).toBeLessThan(130);
        expect(Math.max(...time)).toBeLessThan(200);
      }
    }
    console.log('XS skilled bot\n' + out.join('\n'));
  }, 60_000);
});
