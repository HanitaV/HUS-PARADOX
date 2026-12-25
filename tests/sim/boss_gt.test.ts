import { describe, expect, it } from 'vitest';
import { makeStoryBot } from '../../src/sim';
import type { RoomSpec } from '../../src/contract/content';
import { Btn, type EntityView, type Sim, type SimEvent, type SimSnapshot, type TelegraphView } from '../../src/contract/sim';
import { ent, quickBoss, story, withRooms } from './util';

const PRO = 'room.pro.gt';
const A2 = 'room.a2.gt_cuoi';
const C1 = 'room.c1.gt_cuoi';
type Pilot = (v: SimSnapshot, i: number) => number;
const mk = (boss: Partial<NonNullable<RoomSpec['boss']>>, members = ['an'], seed = 1): Sim =>
  story('room.test.gt', members, { seed }, withRooms([{ id: 'room.test.gt', titleKey: 'room.test.defeat.title', template: 'arena', theme: 'gt', objective: { type: 'boss' }, boss: { bossId: 'boss.gt', tier: 'skirmish', ...boss }, testOnly: true }]));
const boss = (v: SimSnapshot): EntityView => v.entities.find((e) => e.kind === 'boss')!;
const npc = (v: SimSnapshot): EntityView => v.entities.find((e) => e.defId === 'last_seat')!;
const mids = (e: EntityView): number => e.x + e.w / 2;
const hero = (v: SimSnapshot): EntityView => v.entities.find((e) => e.id === v.teams[0]!.members[v.teams[0]!.active]!.entityId)!;

interface Log { ev: SimEvent[]; hits: Record<string, number>; ticks: number; outcome: string | undefined; v: SimSnapshot }
function fight(s: Sim, pilot: Pilot, max: number, each?: (v: SimSnapshot, ev: SimEvent[]) => void): Log {
  const ev: SimEvent[] = [];
  const hits: Record<string, number> = {};
  let v = s.snapshot();
  for (let i = 0; i < max && !s.result(); i++) {
    s.step([pilot(v, i)]);
    v = s.snapshot();
    const now = s.drainEvents();
    const team = new Set(v.entities.filter((e) => e.kind === 'fighter' && e.team === 0).map((e) => e.id));
    for (const e of now) if (e.type === 'hit' && team.has(e.targetId) && !e.blocked) hits[e.moveId] = (hits[e.moveId] ?? 0) + 1;
    each?.(v, now);
    ev.push(...now);
  }
  return { ev, hits, ticks: s.tick, outcome: s.result()?.outcome, v };
}
const idle: Pilot = () => 0;
const good = (): Pilot => { const b = makeStoryBot(); return (v) => b(v); };
/** Chỉ né, không đánh: đo xem có đòn nào ép trúng không. */
const dodger = (): Pilot => { const b = makeStoryBot(); return (v) => b(v) & ~(Btn.Attack | Btn.Ultimate | Btn.Skill1 | Btn.Skill2); };
/** Người mới: thấy muộn `lag` tick, không biết đỡ. */
const novice = (lag: number): Pilot => { const b = makeStoryBot(); const q: SimSnapshot[] = []; return (v) => { q.push(v); return b(q.length > lag ? q.shift()! : q[0]!) & ~Btn.Guard; }; };

/** Vùng báo có phủ khung người `r` (nới `pad`)? */
function covers(t: TelegraphView, r: { x: number; y: number; w: number; h: number }, pad = 6): boolean {
  if (t.signal === 'sig.safe' || t.signal === 'sig.objective') return false;
  const box = (x: number, y: number, k: number): boolean => x >= r.x - k && x <= r.x + r.w + k && y >= r.y - k && y <= r.y + r.h + k;
  if (t.shape === 'rect') return t.x < r.x + r.w + pad && t.x + t.w! > r.x - pad && t.y < r.y + r.h + pad && t.y + t.h! > r.y - pad;
  if (t.shape === 'circle') return box(t.x, t.y, t.r! + pad);
  for (let i = 0; i <= 60; i++) if (box(t.x + ((t.x2! - t.x) * i) / 60, t.y + ((t.y2! - t.y) * i) / 60, (t.w ?? 0) / 2 + pad)) return true;
  return false;
}
/** Bộ kiểm công bằng: mọi đòn trúng phe người chơi phải có vùng báo PHỦ ĐÚNG CHỖ BỊ TRÚNG suốt 24 tick mô phỏng (không tính hitstop) trước đó. */
function auditor(): { see(v: SimSnapshot, ev: SimEvent[]): void; bad: string[]; checked: Record<string, number> } {
  const past: { t: TelegraphView[]; at: Map<number, EntityView> }[] = [];
  const bad: string[] = [];
  const checked: Record<string, number> = {};
  return {
    bad, checked,
    see(v, ev) {
      const before = past[past.length - 1];
      for (const e of ev) {
        const me = e.type === 'hit' ? before?.at.get(e.targetId) : undefined;
        if (e.type !== 'hit' || !me || me.team !== 0) continue;
        checked[e.moveId] = (checked[e.moveId] ?? 0) + 1;
        const w = past.slice(-24);
        const seen = w.filter((p) => p.t.some((t) => covers(t, me))).length;
        if (w.length < 24 || seen < 24) bad.push(`${e.moveId}@${e.tick} chỉ báo ${seen}/24`);
      }
      if (v.hitstop > 0 && past.length) past[past.length - 1]!.at = new Map(v.entities.map((e) => [e.id, e]));
      else past.push({ t: v.telegraphs, at: new Map(v.entities.map((e) => [e.id, e])) });
      if (past.length > 40) past.shift();
    },
  };
}

describe('Giải tích: khung trận', () => {
  it('skirmish: rút ở ngưỡng, thắng, không có pha 2, không có mực', () => {
    const r = fight(mk({}), good(), 9000);
    expect(r.outcome).toBe('win');
    const b = boss(r.v);
    expect(b.hp! / b.maxHp!).toBeLessThanOrEqual(0.5);
    expect(b.hp! / b.maxHp!).toBeGreaterThan(0.4);
    expect(r.ev.some((e) => e.type === 'phase' || (e.type === 'cue' && e.cueId === 'cue.sim.gt_ink'))).toBe(false);
  });
  it('final: đổi pha đúng một lần khi máu chạm 50%', () => {
    let at = 1;
    const r = fight(mk({ tier: 'final' }, ['an', 'son']), good(), 12000, (v, ev) => { if (ev.some((e) => e.type === 'phase')) at = boss(v).hp! / boss(v).maxHp!; });
    expect(r.outcome).toBe('win');
    expect(r.ev.filter((e) => e.type === 'phase')).toMatchObject([{ bossId: 'boss.gt', phase: 2 }]);
    expect(at).toBeLessThanOrEqual(0.5);
    expect(at).toBeGreaterThan(0.38);
  });
  it('tất định: cùng seed và input ⇒ cùng chuỗi hash', () => {
    for (const id of [PRO, A2, C1]) {
      const log = (): number[] => { const s = story(id, ['an', 'quang'], { seed: 9 }); const h: number[] = []; fight(s, good(), 2400, () => h.push(s.hash())); return h; };
      expect(log(), id).toEqual(log());
    }
  });
});

describe('Giải tích: đòn đọc được', () => {
  it('mọi đòn trúng đều được báo đúng chỗ ít nhất 24 tick', () => {
    const total: Record<string, number> = {};
    const jitter: Pilot = (_v, i) => (i % 170 < 60 ? Btn.Right : i % 170 < 85 ? 0 : i % 170 < 140 ? Btn.Left : 0) | (i % 97 < 12 ? Btn.Jump : 0) | (i % 40 < 2 ? Btn.Attack : 0);
    for (const make of [
      () => story(PRO, ['son']), () => mk({}, ['son']), () => mk({ tier: 'final' }, ['son']), () => story(A2, ['an', 'son']), () => story(C1, ['an', 'son']),
      () => mk({ protect: { propId: 'prop.x', labelKey: 'obj.sim.protect', hp: 200 } }, ['son']),
    ]) {
      for (const pilot of [idle, jitter, good()]) {
        const a = auditor();
        fight(make(), pilot, 6000, a.see);
        expect(a.bad).toEqual([]);
        for (const [k, n] of Object.entries(a.checked)) total[k] = (total[k] ?? 0) + n;
      }
    }
    for (const id of ['boss.gt.dive', 'boss.gt.sweep', 'boss.gt.halve', 'boss.gt.ink', 'g.a2.roller_partition.roll', 'move.gt.thrust', 'move.gt.thrust_easy', 'move.gt.strike_prop']) expect(total[id] ?? 0, id).toBeGreaterThan(0);
  });

  /** Chạy phải khi đường nét đứt hiện ra; sau nhịp gõ làm theo `after`. */
  function runner(after: number): { hit: boolean; lead: number; warn: number } {
    const s = mk({});
    let tap = -1;
    let lead = 0;
    let warn = 0;
    let hit = false;
    let line = false;
    for (let i = 0; i < 400; i++) {
      s.step([tap >= 0 ? after : line ? Btn.Right : 0]);
      const v = s.snapshot();
      const t = v.telegraphs.find((x) => x.shape === 'line');
      line = !!t;
      for (const e of s.drainEvents()) {
        if (e.type === 'hit') hit = true;
        if (e.type === 'cue' && e.cueId === 'cue.sim.gt_tap') { tap = i; lead = t!.x2! - mids(hero(v)); warn = t!.ticksLeft; }
      }
      if (tap >= 0 && !line) break;
    }
    return { hit, lead, warn };
  }
  it('cú lao đoán theo VẬN TỐC: chạy đều thì trúng, đổi hướng hoặc dừng sau nhịp gõ thì thoát', () => {
    const steady = runner(Btn.Right);
    expect(steady.hit).toBe(true);
    expect(steady.lead).toBeGreaterThan(70); // ngắm trước mặt, không ngắm vào người
    expect(steady.warn).toBeGreaterThanOrEqual(28);
    expect(runner(Btn.Left).hit).toBe(false);
    expect(runner(0).hit).toBe(false);
  });
  it('đứng yên thì bị ngắm vào người và trúng', () => {
    const r = fight(mk({}), idle, 260);
    expect(r.hits['boss.gt.dive']).toBe(1);
  });
  it('nhát chấm: đỡ đúng lúc được và trùm hở lâu; bấm sớm chỉ là đỡ thường', () => {
    for (const [press, kind] of [[3, 'parry'], [20, 'block']] as const) {
      const s = mk({});
      let out = '';
      let open = 0;
      const b = makeStoryBot();
      for (let i = 0; i < 3000 && !(out && open > 90); i++) {
        const v = s.snapshot();
        const t = v.telegraphs.find((x) => x.signal === 'sig.parryable' && covers(x, hero(v), 0));
        const face = mids(boss(v)) < mids(hero(v)) ? Btn.Left : Btn.Right;
        s.step([out ? 0 : t ? (t.ticksLeft <= press ? Btn.Guard : t.ticksLeft <= press + 1 ? face : 0) : b(v) & ~Btn.Attack]);
        for (const e of s.drainEvents()) if (!out && (e.type === 'parry' || (e.type === 'hit' && e.moveId === 'move.gt.thrust'))) out = e.type === 'parry' ? 'parry' : e.blocked ? 'block' : 'hit';
        if (out) open++;
        if (out === 'parry' && open > 1) expect(s.snapshot().telegraphs.filter((x) => x.signal !== 'sig.safe')).toEqual([]);
      }
      expect(out).toBe(kind);
    }
  });
  it('không ép trúng: người chỉ né, không đánh, hầu như không mất máu', () => {
    const r = fight(mk({}), dodger(), 3600);
    expect(r.outcome).toBeUndefined();
    console.info('gt dodger skirmish 3600 ticks', r.hits);
    expect(Object.values(r.hits).reduce((a, n) => a + n, 0)).toBeLessThanOrEqual(3);
  });
});

describe('Giải tích: vật được bảo vệ', () => {
  const protect = { propId: 'prop.x', labelKey: 'obj.sim.protect', hp: 40 };
  it('bỏ mặc thì vật vỡ ⇒ thua dù còn máu', () => {
    const r = fight(mk({ protect }, ['son']), idle, 9000);
    expect(r.outcome).toBe('lose');
    expect(r.ev.some((e) => e.type === 'hit' && e.moveId === 'move.gt.strike_prop')).toBe(true);
    expect(hero(r.v).hp).toBeGreaterThan(0);
  });
  it('đánh đủ mạnh lúc nó nhắm vật thì đòn bị ngắt', () => {
    let broke = 0;
    for (const seed of [1, 2, 3]) broke += fight(mk({ protect: { ...protect, hp: 200 } }, ['an', 'son'], seed), good(), 6000).ev.filter((e) => e.type === 'cue' && e.cueId === 'cue.sim.gt_break').length;
    expect(broke).toBeGreaterThan(0);
  });
});

describe('Giải tích: mực và tờ can', () => {
  const ink = (v: SimSnapshot): TelegraphView[] => v.telegraphs.filter((t) => t.signal === 'sig.zone');
  it('mực tích dần, luôn chừa quá nửa sân; đánh rách tờ can thì mảng mực mất', () => {
    let max = 0;
    let torn = 0;
    let was = 0;
    const r = fight(mk({ tier: 'final' }, ['an', 'son']), good(), 12000, (v, ev) => {
      if (v.entities.some((e) => e.kind === 'boss' && e.hp! > 0)) {
        if (ev.some((e) => e.type === 'cue' && e.cueId === 'cue.sim.gt_tear')) { torn++; expect(ink(v).length).toBeLessThan(was); }
        was = ink(v).length;
        max = Math.max(max, ink(v).reduce((a, t) => a + t.w!, 0));
        for (const e of v.entities) if (e.defId === 'prop.gt.to_can') expect(e.signal).toBe('sig.objective');
      }
    });
    expect(r.outcome).toBe('win');
    expect(torn).toBeGreaterThan(0);
    expect(max).toBeGreaterThan(40);
    expect(max).toBeLessThanOrEqual(240);
  });
});

describe('g.a2.roller_partition', () => {
  it('không chia: hạ trùm rồi vẫn chưa thắng; chia đủ mới thắng', () => {
    const s = story(A2, ['an', 'son'], { seed: 3 }, quickBoss('boss_gt', 'boss.gt', 3400));
    const b = makeStoryBot();
    // Che vạch chia khỏi mắt bot để nó chỉ đánh trùm, và không vung đòn khi vạch ở trong tầm
    const blind: Pilot = (v) => {
      const c = v.entities.find((e) => e.defId === 'prop.gt.vach_chia');
      const m = b({ ...v, entities: v.entities.filter((e) => e !== c) }) & ~Btn.Ultimate;
      const d = c ? (mids(c) - mids(hero(v))) * hero(v).facing : 999;
      return d > -30 && d < 56 ? m & ~Btn.Attack : m;
    };
    let koAt = 0;
    const one = fight(s, blind, 14000, (v) => { if (!koAt && !(boss(v).hp! > 0)) koAt = v.tick; });
    expect(koAt).toBeGreaterThan(0);
    expect(one.outcome).toBeUndefined();
    expect(one.v.objective).toMatchObject({ goal: 3, labelKey: 'obj.sim.gt_roller' });
    expect(one.v.objective!.progress).toBeLessThan(3);
    expect(one.v.tick - koAt).toBeGreaterThan(600); // trùm đã hạ lâu mà phòng vẫn chưa xong
    const two = fight(s, good(), 6000);
    expect(two.outcome).toBe('win');
    expect(two.outcome).toBe('win');
    expect(two.ev.filter((e) => e.type === 'objective').map((e) => (e.type === 'objective' ? e.progress : 0)).slice(-1)).toEqual([3]);
  });
  it('mỗi lần chia, con lăn không bao giờ sang lại nửa đã khóa; đủ vạch thì dừng', () => {
    const range: [number, number][] = [[480, 0]];
    let last = -1;
    const r = fight(story(A2, ['an', 'son']), good(), 14000, (v, ev) => {
      if (ev.some((e) => e.type === 'objective')) range.push([480, 0]);
      const c = v.entities.find((e) => e.defId === 'prop.gt.con_lan');
      if (!c) { expect(v.nhot).toBeDefined(); return; } // đang ở trong Trang Riêng: vật của phòng tạm ẩn
      const k = range[range.length - 1]!;
      k[0] = Math.min(k[0], c.x);
      k[1] = Math.max(k[1], c.x + c.w);
      if (range.length === 4) { if (last >= 0) expect(c.x).toBe(last); last = c.x; }
    });
    expect(r.outcome).toBe('win');
    expect(range).toHaveLength(4);
    [480, 240, 120, 60].forEach((w, i) => expect(range[i]![1] - range[i]![0]).toBeLessThanOrEqual(w + 0.01));
  });
});

describe('g.c1.limit_bridge', () => {
  const runRight: Pilot = (v) => {
    const me = hero(v);
    const x = mids(me);
    const air = (me.flags & 8) !== 0;
    const ok = v.room.solids.some((r) => x + 10 >= r.x && x + 10 <= r.x + r.w);
    return Btn.Right | (air || !ok ? Btn.Jump : 0);
  };
  it('bậc hội tụ: bậc sau ngắn hơn bậc trước', () => {
    const seen = new Map<number, number>();
    fight(story(C1, ['an', 'son']), good(), 6000, (v) => { for (const r of v.room.solids) seen.set(r.x, r.w); });
    const w = [...seen].sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(1, -1);
    expect(w).toHaveLength(6);
    for (let i = 1; i < w.length; i++) expect(w[i]!).toBeLessThan(w[i - 1]!);
  });
  it('đứng yên ở bờ thì bạn không đi, không tự thắng', () => {
    const r = fight(story(C1, ['an', 'son']), idle, 9000);
    expect(r.outcome).not.toBe('win');
    expect(r.v.objective!.progress).toBe(0);
    expect(mids(npc(r.v))).toBeLessThan(130);
  });
  it('chạy một mạch sang bờ kia: tới nơi được nhưng bạn kẹt lại, không thắng', () => {
    let far = 0;
    const r = fight(story(C1, ['an', 'son']), runRight, 2400, (v) => { far = Math.max(far, mids(hero(v))); });
    expect(far).toBeGreaterThan(800);
    expect(r.outcome).not.toBe('win');
    expect(r.v.objective!.progress).toBe(0);
  });
  it('giữ bậc thì bạn tiến; bỏ chạy lên trước thì bạn lùi; quay lại giữ thì tới đích và thắng', () => {
    const s = story(C1, ['an', 'son'], { seed: 5 });
    const b = good();
    let top = 0;
    for (let i = 0; i < 6000 && top < 2; i++) { s.step([b(s.snapshot(), i)]); top = s.snapshot().objective!.progress; }
    expect(top).toBe(2);
    s.drainEvents();
    const away = fight(s, runRight, 1500);
    expect(away.v.objective!.progress).toBeLessThan(2);
    expect(away.outcome).toBeUndefined();
    const back = fight(s, good(), 9000);
    expect(back.outcome).toBe('win');
    expect(boss(back.v).hp).toBeGreaterThan(0); // không cần đánh hết máu
    expect(mids(npc(back.v))).toBeGreaterThan(800);
  });
});

describe('g.c1.limit_bridge: khoan dung và cờ nhiệm vụ phụ', () => {
  const ANCHOR = { storyFlags: { 'c1.side.giang_cham': true } };
  const spans = (v: SimSnapshot): { x: number; w: number }[] => v.room.solids.map((r) => ({ x: r.x, w: r.w }));
  it('đi hoặc lăn né ra mép thì dừng ở mép, chỉ nhảy mới rời bậc', () => {
    for (const pilot of [(() => Btn.Right) as Pilot, ((_v, i) => Btn.Right | (i % 40 === 0 ? Btn.Dodge : 0)) as Pilot]) {
      const s = story(C1, ['an', 'son']);
      const r = fight(s, pilot, 200);
      expect(r.ev.filter((e) => e.type === 'cue' && e.cueId === 'cue.sim.fall_pit')).toHaveLength(0);
      expect(mids(hero(r.v))).toBeLessThanOrEqual(spans(r.v)[0]!.w);
    }
  });
  it('c1.side.giang_cham: có người đứng giữ một bậc giữa cầu; bậc đó rộng hơn và không bao giờ tan', () => {
    const plain = story(C1, ['an', 'son']);
    const helped = story(C1, ['an', 'son'], ANCHOR);
    const keeper = helped.snapshot().entities.find((e) => e.defId === 'npc.nguoi_di_theo')!;
    expect(plain.snapshot().entities.some((e) => e.defId === 'npc.nguoi_di_theo')).toBe(false);
    expect(keeper.signal).toBe('sig.safe');
    const under = (v: SimSnapshot) => spans(v).find((r) => mids(keeper) > r.x && mids(keeper) < r.x + r.w);
    const wide = under(helped.snapshot())!;
    let gone = 0;
    // Đứng ở bờ rất lâu: bậc thường thì tan, bậc có người giữ thì còn nguyên
    fight(helped, idle, 1500, (v) => { if (!under(v)) gone++; });
    expect(gone).toBe(0);
    let max = 0;
    fight(plain, good(), 6000, (v) => { for (const r of spans(v)) if (Math.abs(r.x - wide.x) < 2) max = Math.max(max, r.w); });
    expect(max).toBeGreaterThan(0);
    expect(wide.w).toBeGreaterThan(max);
    expect(fight(story(C1, ['an'], ANCHOR), good(), 12000).outcome).toBe('win');
  });
  it('bot chậm 16 tick, không biết đỡ, vẫn qua được cầu ở ít nhất 60% số trận', () => {
    let win = 0;
    for (let i = 0; i < 10; i++) {
      const p = novice(16);
      if (fight(story(C1, ['an'], { seed: i + 1 }), (v, k) => (k < i * 7 ? 0 : p(v, k)), 14400).outcome === 'win') win++;
    }
    expect(win).toBeGreaterThanOrEqual(6);
  }, 60_000);
});

describe('số đo với bot (ghi thật, không phải cảm giác chơi)', () => {
  it.each([PRO, A2, C1, 'room.a1.gt_muc_luc', 'room.b1.ban_nhap', 'room.b2.van_xoay', 'room.c2.gt_giu_bang'])('%s: bot giỏi thắng, đứng yên không thắng', (id) => {
    for (const [name, pilot] of [['good', good], ['novice', () => novice(16)], ['idle', () => idle]] as const) {
      const out = [1, 2, 3].map((seed) => {
        const s = story(id, ['an', 'son'], { seed });
        const r = fight(s, pilot(), 14400);
        if (name === 'good') expect(r.outcome, `${id} ${seed}`).toBe('win');
        if (name === 'idle') expect(r.outcome, `${id} ${seed}`).not.toBe('win');
        return `${r.outcome}@${r.ticks} hp${(s.result()?.teamHpRatio[0] ?? -1).toFixed(2)}`;
      });
      console.info('gt', id, name, out.join(' | '));
    }
  });
});
