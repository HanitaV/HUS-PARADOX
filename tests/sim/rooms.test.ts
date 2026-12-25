import { describe, expect, it } from 'vitest';
import { makeStoryBot } from '../../src/sim';
import type { RoomSpec } from '../../src/contract/content';
import type { Sim, SimEvent, SimResult } from '../../src/contract/sim';
import { Btn, db, duel, ent, rooms, run, story, until, withRooms } from './util';

/** Bot chơi tới khi phòng xong hoặc quá giờ. */
export function play(s: Sim, seconds: number, prefer?: string, ev: SimEvent[] = []): SimResult | null {
  const bot = makeStoryBot({ prefer });
  for (let i = 0; i < seconds * 60 && !s.result(); i++) {
    s.step([bot(s.snapshot())]);
    ev.push(...s.drainEvents());
  }
  return s.result();
}
const mk = (o: Partial<RoomSpec>): RoomSpec => ({ id: 'room.test.x', titleKey: 'room.test.defeat.title', template: 'corridor', theme: 't1', objective: { type: 'defeat' }, testOnly: true, ...o });
const custom = (o: Partial<RoomSpec>, members = ['an', 'son'], seed = 1): Sim => story('room.test.x', members, { seed }, withRooms([mk(o)]));

describe('phòng thử', () => {
  it.each(rooms('content/rooms/test.json').filter((r) => r.id !== 'room.test.carry').map((r) => r.id))('%s: bot chơi xong', (id) => {
    const wins = [1, 2, 3].map((seed) => play(story(id, ['an', 'son'], { seed }), 150)?.outcome);
    expect(wins).toEqual(['win', 'win', 'win']);
  });
  it.each([['ix.test.plug_a', 'plug.A'], ['ix.test.plug_b', 'plug.B'], ['ix.test.plug_c', 'plug.C']])('carry: %s ⇒ %s', (ix, outcome) => {
    const ev: SimEvent[] = [];
    expect(play(story('room.test.carry'), 90, ix, ev)).toMatchObject({ outcome, reason: 'interact', winnerTeam: 0, dealtDamage: false });
    expect(ev.some((e) => e.type === 'pickup' && e.itemId === 'prop.bo_luu_dien')).toBe(true);
  });
  it('carry: nhả nút thì quay đầu được, không mang thì không cắm được', () => {
    const s = story('room.test.carry');
    const bot = makeStoryBot({ prefer: 'ix.test.plug_a' });
    for (let i = 0; i < 4000; i++) {
      const v = s.snapshot();
      if (v.interacts.some((x) => x.inRange)) break;
      s.step([bot(v)]);
    }
    run(s, 10);
    run(s, 50, Btn.Interact);
    expect(s.snapshot().interacts[0]!.holdProgress).toBeGreaterThan(0.5);
    run(s, 2);
    expect(s.snapshot().interacts[0]!.holdProgress).toBe(0);
    expect(s.result()).toBeNull();
    const t = story('room.test.carry');
    for (let i = 0; i < 600 && ent(t, 0).x < 0.35 * 1440 - 8; i++) t.step([Btn.Right]);
    run(t, 120, Btn.Interact);
    expect(t.result()).toBeNull();
  });
  it("companions 'none': chỉ còn An", () => {
    expect(story('room.test.hub', ['quang', 'an']).snapshot().teams[0]!.members.map((m) => m.defId)).toEqual(['an']);
  });
  it('rơi hố: mất máu nhưng không chết, về chỗ an toàn', () => {
    const s = story('room.test.reach', ['an']);
    for (let i = 0; i < 400 && ent(s, 0).hp === 1000; i++) s.step([ent(s, 0).x < 160 ? Btn.Right : 0]);
    expect(ent(s, 0).hp).toBe(940);
    expect(ent(s, 0).y + ent(s, 0).h).toBeCloseTo(236, 0);
  });
});

describe('dựng phòng', () => {
  it.each(['hub', 'corridor', 'hall', 'arena', 'vertical', 'twin', 'bridge'] as const)('template %s tới được lối ra với cả bốn đấu sĩ', (template) => {
    for (const id of ['an', 'quang', 'linh', 'son']) {
      for (const seed of [1, 2, 3]) expect(play(custom({ template, objective: { type: 'reach' } }, [id], seed), 90)?.outcome, `${id} ${seed}`).toBe('win');
    }
  });
  it.each(['none', 'defeat', 'survive', 'protect', 'escort', 'hold', 'carry', 'sort', 'reach', 'boss'] as const)('objective %s kết thúc được', (type) => {
    const labelKey = 'obj.sim.defeat';
    const spec = { type, seconds: 5, propId: 'prop.x', hp: 300, labelKey, lanes: 1, zones: 1, pairs: 2 } as unknown as RoomSpec['objective'];
    const s = custom({
      objective: spec, waves: type === 'reach' || type === 'none' || type === 'carry' ? undefined : [{ at: 'start', enemies: [{ defId: 'enemy.hang_phu', count: 1, side: 'right' }] }],
      ...(type === 'boss' ? { template: 'arena', waves: undefined, boss: { bossId: 'boss.gt', tier: 'skirmish' } } : {}),
      ...(type === 'carry' ? { carry: { propId: 'prop.x', labelKey, at: 0.2 }, interacts: [{ id: 'ix.x', at: 0.6, promptKey: 'x', requiresCarry: true }] } : {}),
    });
    expect(play(s, 150)?.outcome).toBe('win');
  });
  it.each(['boss.gt', 'boss.ds', 'boss.xs'] as const)('%s: skirmish rút ở 50%%, final phải hết máu', (bossId) => {
    const s = custom({ template: 'arena', objective: { type: 'boss' }, boss: { bossId, tier: 'skirmish' } });
    const r = play(s, 180);
    expect(r?.outcome).toBe('win');
    const b = s.snapshot().entities.find((e) => e.kind === 'boss')!;
    expect(b.hp! / b.maxHp!).toBeGreaterThan(0.3);
    const f = custom({ template: 'arena', objective: { type: 'boss' }, boss: { bossId, tier: 'final' } });
    expect(play(f, 240)?.outcome).toBe('win');
  });
});

describe('kẻ địch', () => {
  it('mọi đòn địch trúng người đều có tín hiệu trước ít nhất 24 tick', () => {
    for (const defId of ['enemy.ban_nhap', 'enemy.vi_phan', 'enemy.tia_quet', 'enemy.mau_lap'] as const) {
      const s = custom({ template: 'arena', waves: [{ at: 'start', enemies: [{ defId, count: 1, side: 'right' }] }] }, ['son']);
      let last = -1;
      let hits = 0;
      for (let i = 0; i < 1500; i++) {
        s.step([0]);
        for (const e of s.drainEvents()) {
          if (e.type === 'telegraph') last = i;
          if (e.type === 'hit') { hits++; expect(i - last, defId).toBeGreaterThanOrEqual(24); }
        }
        if (s.result()) break;
      }
      expect(hits, defId).toBeGreaterThan(0);
    }
  });
  it('tia quét không đỡ được, nhưng nấp sau nếp gấp thì an toàn', () => {
    const waves: RoomSpec['waves'] = [{ at: 'start', enemies: [{ defId: 'enemy.tia_quet', count: 1, side: 'right' }] }];
    const s = custom({ template: 'arena', waves }, ['son']);
    const h = until(s, 1200, (e) => e.type === 'hit', () => [Btn.Guard, 0]);
    expect(h).toMatchObject({ blocked: false, moveId: 'move.tia_quet.scan' });
    const t = custom({ template: 'arena', waves }, ['son']);
    const fold = t.snapshot().entities.find((e) => e.defId === 'prop.fold')!;
    expect(fold.signal).toBe('sig.safe');
    let beams = 0;
    for (let i = 0; i < 1500; i++) {
      const x = ent(t, 0).x + 9;
      const c = fold.x + 13;
      t.step([x < c - 2 ? Btn.Right : x > c + 2 ? Btn.Left : 0]);
      for (const e of t.drainEvents()) { if (e.type === 'cue' && e.cueId === 'cue.sim.beam') beams++; expect(e.type).not.toBe('hit'); }
    }
    expect(beams).toBeGreaterThan(2);
  });
  it('vi phân tách đôi khi bị hạ', () => {
    const s = custom({ template: 'arena', waves: [{ at: 'start', enemies: [{ defId: 'enemy.vi_phan', count: 1, side: 'air' }] }] });
    const ev: SimEvent[] = [];
    expect(play(s, 120, undefined, ev)?.outcome).toBe('win');
    expect(ev.filter((e) => e.type === 'ko' && e.defId === 'enemy.vi_phan')).toHaveLength(3);
  });
});

describe('phòng của writer', () => {
  const all = Object.keys(db.files).filter((p) => p.startsWith('content/rooms/')).flatMap((p) => rooms(p)).filter((r) => !r.id.startsWith('arena.') && !r.testOnly);
  it('tạo được và chạy 10 s không lỗi, không NaN', () => {
    for (const r of all) {
      const s = story(r.id, ['an', 'linh'], { seed: 4 });
      const bot = makeStoryBot();
      for (let i = 0; i < 600; i++) s.step([bot(s.snapshot())]);
      expect(JSON.stringify(s.snapshot()), r.id).not.toMatch(/null,"y"|NaN/);
      for (const e of s.snapshot().entities) expect(Number.isFinite(e.x + e.y), r.id).toBe(true);
    }
  });
});

describe('phòng của writer: đi tới cùng', () => {
  const all = Object.keys(db.files).filter((p) => p.startsWith('content/rooms/')).flatMap((p) => rooms(p)).filter((r) => !r.id.startsWith('arena.') && !r.testOnly);
  it('mọi phòng đều kết thúc được trong 4 phút sim với outcome hợp lệ', () => {
    const bad: string[] = [];
    for (const r of all) {
      const doors = (r.interacts ?? []).filter((i) => i.outcome).map((i) => i.id);
      for (const prefer of doors.length ? doors : [undefined]) {
        const x = play(story(r.id, ['an', 'son'], { seed: 4 }), 240, prefer);
        if (!x || x.outcome === 'lose' || !['win', ...(r.outcomes ?? [])].includes(x.outcome)) bad.push(`${r.id} ${prefer ?? ''} ${x?.outcome}`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('vật cần bảo vệ chịu được hp / perHit đòn', () => {
    const s = custom({ template: 'arena', objective: { type: 'boss' }, boss: { bossId: 'boss.gt', tier: 'final', protect: { propId: 'prop.x', labelKey: 'obj.sim.protect', hp: 30 } } }, ['son']);
    let n = 0;
    for (let i = 0; i < 4000 && !s.result(); i++) {
      s.step([ent(s, 0).x < 228 ? Btn.Right : 0]);
      const prop = s.snapshot().entities.find((e) => e.defId === 'prop.x');
      for (const e of s.drainEvents()) if (e.type === 'hit' && e.targetId === prop?.id) { n++; expect(e.damage).toBe(10); }
    }
    expect(n).toBeGreaterThan(1);
    expect(s.result()?.outcome).toBe('lose');
  });
});

describe('arena duel', () => {
  it.each(rooms('content/rooms/duel.json').map((r) => r.id))('%s: AI đấu AI xong trận', (roomId) => {
    const s = duel(['an', 'linh'], ['quang', 'son'], { roomId, control: ['ai', 'ai'], seed: 2 });
    run(s, 7200);
    expect(s.result()).not.toBeNull();
  });
});
