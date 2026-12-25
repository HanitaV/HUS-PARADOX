import { describe, expect, it } from 'vitest';
import { makeStoryBot } from '../../src/sim';
import type { ContentDb, RoomSpec } from '../../src/contract/content';
import { Btn, EntityFlag, type EntityView, type Sim, type SimEvent, type SimSnapshot, type TelegraphView } from '../../src/contract/sim';
import { db, ent, run, story, withRooms } from './util';

const FILE = 'content/combat/boss_ds.json';
/** db với vài params của trùm đổi đi, và phòng thử `room.test.ds`. */
function tweak(params: Record<string, number>, boss: Partial<NonNullable<RoomSpec['boss']>> = {}, o: Partial<RoomSpec> = {}): ContentDb {
  const raw = structuredClone(db.files[FILE]) as { enemies: Record<string, { params: Record<string, number> }> };
  Object.assign(raw.enemies['boss.ds']!.params, params);
  const room: RoomSpec = { id: 'room.test.ds', titleKey: 'room.test.defeat.title', template: 'arena', theme: 'ds', objective: { type: 'boss' }, testOnly: true, boss: { bossId: 'boss.ds', tier: 'final', ...boss }, ...o };
  return { files: { ...withRooms([room]).files, [FILE]: raw } };
}
const mk = (members: string[], params: Record<string, number> = {}, boss: Partial<NonNullable<RoomSpec['boss']>> = {}, seed = 1, o: Partial<RoomSpec> = {}): Sim => story('room.test.ds', members, { seed }, tweak(params, boss, o));
const TWIN = { gimmick: 'g.a1.twin_basis' as const };
const NODES = { gimmick: 'g.b2.false_projection' as const };
const mid = (e: { x: number; w: number }): number => e.x + e.w / 2;
const all = (s: SimSnapshot, id: string): EntityView[] => s.entities.filter((e) => e.defId === id);
const boss = (s: Sim): EntityView => all(s.snapshot(), 'boss.ds')[0]!;
const markAxis = (s: SimSnapshot): string => all(s, 'prop.ds.axis_mark')[0]?.state ?? '';

function bot(s: Sim, max: number, stop: (e: SimEvent) => boolean = () => false): SimEvent[] {
  const b = makeStoryBot();
  const ev: SimEvent[] = [];
  for (let i = 0; i < max && !s.result(); i++) {
    s.step([b(s.snapshot())]);
    const got = s.drainEvents();
    ev.push(...got);
    if (got.some(stop)) break;
  }
  return ev;
}
const toPhase2 = (s: Sim): SimEvent[] => bot(s, 9000, (e) => e.type === 'phase');
function waitFor(s: Sim, max: number, ok: (v: SimSnapshot) => boolean, input = 0): SimSnapshot {
  for (let i = 0; i < max; i++) {
    const v = s.snapshot();
    if (ok(v)) return v;
    s.step([input]);
  }
  throw new Error('waitFor: timeout');
}
const squeezed = (v: SimSnapshot): boolean => v.room.solids.length === 3;
/** Đứng cách x đúng tầm, quay mặt về nó, đánh một cái rồi đứng yên. side: đứng bên trái (-1) hay phải (1). */
function strike(s: Sim, x: number, side: 1 | -1): SimEvent[] {
  for (let i = 0; i < 400; i++) {
    const d = x + side * 18 - mid(ent(s, 0));
    if (Math.abs(d) < 4) break;
    s.step([d < 0 ? Btn.Left : Btn.Right]);
  }
  run(s, 12);
  run(s, 2, side < 0 ? Btn.Right : Btn.Left);
  run(s, 1, Btn.Attack | (side < 0 ? Btn.Right : Btn.Left));
  return run(s, 50);
}

describe('trùm Đại số tuyến tính: khung trận', () => {
  it('skirmish: rút ở ngưỡng, không sang pha 2', () => {
    const s = mk(['an', 'son'], {}, { tier: 'skirmish' });
    const ev = bot(s, 9000);
    expect(s.result()?.outcome).toBe('win');
    expect(ev.some((e) => e.type === 'phase')).toBe(false);
    const b = boss(s);
    expect(b.hp! / b.maxHp!).toBeLessThanOrEqual(0.5);
    expect(b.hp! / b.maxHp!).toBeGreaterThan(0.4);
  });
  it('final: sang pha 2 đúng một lần, ở nửa máu', () => {
    const s = mk(['an', 'son']);
    const ev = toPhase2(s);
    expect(ev.at(-1) && ev.filter((e) => e.type === 'phase')).toMatchObject([{ bossId: 'boss.ds', phase: 2 }]);
    const b = boss(s);
    expect(b.hp! / b.maxHp!).toBeLessThanOrEqual(0.5);
    expect(b.hp! / b.maxHp!).toBeGreaterThan(0.4);
    expect(bot(s, 12000).filter((e) => e.type === 'phase')).toHaveLength(0);
    expect(s.result()?.outcome).toBe('win');
  });
  it('tất định: cùng input ⇒ cùng hash', () => {
    for (const g of [TWIN, NODES]) {
      const a = mk(['an', 'quang'], {}, g, 7);
      const b = mk(['an', 'quang'], {}, g, 7);
      const think = makeStoryBot();
      for (let i = 0; i < 5000 && !a.result(); i++) {
        const m = think(a.snapshot());
        a.step([m]);
        b.step([m]);
        if (i % 60 === 0) expect(b.hash()).toBe(a.hash());
      }
      expect(b.hash()).toBe(a.hash());
    }
  });
});

const touches = (t: TelegraphView, e: EntityView): boolean => {
  if (t.shape === 'rect') return e.x < t.x + t.w! && e.x + e.w > t.x && e.y < t.y + t.h! && e.y + e.h > t.y;
  const k = t.w!; // đường: nới cả bề dày cho chắc
  return e.x < Math.max(t.x, t.x2!) + k && e.x + e.w > Math.min(t.x, t.x2!) - k && e.y < Math.max(t.y, t.y2!) + k && e.y + e.h > Math.min(t.y, t.y2!) - k;
};
/** Đối chiếu từng cú trúng người với vùng báo phủ lên chỗ đó. Trả số cú trúng. */
function audit(s: Sim, ticks: number, play: boolean): number {
  const first = new Map<number, { at: number; t: TelegraphView; seen: number }>();
  const think = makeStoryBot();
  let n = 0;
  for (let i = 0; i < ticks && !s.result(); i++) {
    const v = s.snapshot();
    for (const t of v.telegraphs) first.set(t.id, { at: first.get(t.id)?.at ?? i, t, seen: i });
    s.step([play ? think(v) : 0]);
    for (const e of s.drainEvents()) {
      if (e.type !== 'hit') continue;
      const id = v.teams[0]!.members.find((m) => m.entityId === e.targetId);
      if (!id) continue;
      n++;
      const who = v.entities.find((x) => x.id === e.targetId)!;
      const lead = [...first.values()].filter((z) => i - z.seen < 12 && z.t.ticksLeft <= 1 && !['sig.zone', 'sig.safe'].includes(z.t.signal) && touches(z.t, who)).map((z) => i - z.at);
      const need = e.moveId === 'boss.ds.project' ? 40 : 24;
      expect(Math.max(-1, ...lead), `${e.moveId} @${i}`).toBeGreaterThanOrEqual(need);
    }
  }
  return n;
}

describe('đòn có báo trước', () => {
  it('mọi cú trúng người đều có vùng báo phủ đúng chỗ, đủ sớm', () => {
    expect(audit(mk(['son']), 4000, false)).toBeGreaterThan(3);
    for (const g of [{}, TWIN, NODES]) for (const seed of [1, 2]) expect(audit(mk(['an', 'son'], {}, g, seed), 6000, true)).toBeGreaterThan(0);
  });
  it('đòn quét và phép chiếu luôn đi dọc trục đã báo; trục được báo trước ít nhất 40 tick', () => {
    // Đứng yên, máu trùm còn nguyên: ba lượt đầu là đủ ba trục
    const axes = new Set<string>();
    for (const [members, play] of [[['son'], false], [['an'], true], [['an', 'son'], true]] as const) checkAxes(mk([...members], play ? {} : { sweepDamage: 1, projDamage: 1 }, {}, 3), play, axes);
    expect(axes).toEqual(new Set(['axis:h', 'axis:v', 'axis:d']));
  });
  function checkAxes(s: Sim, play: boolean, axes: Set<string>): void {
    const think = makeStoryBot();
    const seen = new Set<number>();
    let axis = '';
    let since = 0;
    for (let i = 0; i < 9000 && !s.result(); i++) {
      const v = s.snapshot();
      if (markAxis(v) !== axis) { axis = markAxis(v); since = i; }
      for (const t of v.telegraphs) {
        if (seen.has(t.id) || t.id >= 1_000_000 || !['sig.strike', 'sig.unblockable'].includes(t.signal)) continue;
        seen.add(t.id);
        axes.add(axis);
        expect(t.shape === 'line' ? 'axis:d' : t.w === v.room.w ? 'axis:h' : 'axis:v').toBe(axis);
        expect(i - since).toBeGreaterThanOrEqual(40);
      }
      s.step([play ? think(v) : 0]);
    }
  }
  it('nền trượt theo trục, chỗ tới được vẽ trước', () => {
    const s = mk(['son'], {}, {}, 2);
    const home = JSON.stringify(s.snapshot().room.platforms);
    let shown = 0;
    let told = false;
    for (let i = 0; i < 3000 && !s.result(); i++) {
      const v = s.snapshot();
      if (v.telegraphs.some((t) => t.signal === 'sig.safe')) shown++;
      if (JSON.stringify(v.room.platforms) !== home && !told) { told = true; expect(shown).toBeGreaterThanOrEqual(40); }
      s.step([0]);
    }
    expect(told).toBe(true);
  });
});

describe('ép chiều', () => {
  const quick = { hpFinal: 600, phaseTicks: 1 };
  it('Tag mở lại lối ngay, người vào ở phía bên kia bức tường', () => {
    const s = mk(['an', 'son'], quick);
    toPhase2(s);
    const v = waitFor(s, 400, squeezed);
    expect(v.room.platforms).toHaveLength(0);
    const entry = all(v, 'prop.ds.entry')[0]!;
    const side = Math.sign(mid(ent(s, 0)) - v.room.w / 2);
    expect(Math.sign(mid(boss(s)) - v.room.w / 2)).toBe(-side);
    s.step([Btn.Tag]);
    const u = s.snapshot();
    expect(u.teams[0]!.active).toBe(1);
    expect(squeezed(u)).toBe(false);
    expect(u.room.platforms).toHaveLength(2);
    expect(Math.abs(mid(ent(s, 0)) - mid(entry))).toBeLessThan(6);
    expect(ent(s, 0).flags & EntityFlag.Invulnerable).toBeTruthy();
  });
  it('bị ép thì không nhảy cao được, không đi sang được', () => {
    const s = mk(['an'], { ...quick, projDamage: 0, sweepDamage: 0 });
    toPhase2(s);
    const v = waitFor(s, 400, squeezed);
    const side = Math.sign(mid(ent(s, 0)) - v.room.w / 2);
    for (let i = 0; i < 300; i++) {
      s.step([(side < 0 ? Btn.Right : Btn.Left) | (i % 40 < 20 ? Btn.Jump : 0)]);
      const e = ent(s, 0);
      expect(e.y).toBeGreaterThanOrEqual(236 - 58 - 0.01);
      expect(Math.sign(mid(e) - v.room.w / 2)).toBe(side);
    }
  });
  it('An một mình: giữ kính mở lại được, chậm hơn Tag', () => {
    const s = mk(['an'], quick);
    toPhase2(s);
    const v = waitFor(s, 400, squeezed);
    expect(v.interacts.map((i) => i.id)).toEqual(['ix.sim.ds.lens']);
    s.step([Btn.Tag]);
    expect(squeezed(s.snapshot())).toBe(true);
    const at = s.tick;
    const think = makeStoryBot();
    for (let i = 0; i < 1500 && squeezed(s.snapshot()); i++) s.step([think(s.snapshot())]);
    expect(squeezed(s.snapshot())).toBe(false);
    expect(s.tick - at).toBeGreaterThanOrEqual(75);
  });
});

describe('vật được bảo vệ', () => {
  const P = { tier: 'skirmish' as const, protect: { propId: 'prop.x', labelKey: 'obj.sim.protect', hp: 60 } };
  it('bỏ mặc thì vỡ ⇒ lose, chỉ vì đòn nhắm vào nó', () => {
    const s = mk(['son'], { sweepDamage: 1, projDamage: 1 }, P);
    const id = all(s.snapshot(), 'prop.x')[0]!.id;
    const hits: string[] = [];
    for (let i = 0; i < 9000 && !s.result(); i++) { s.step([0]); for (const e of s.drainEvents()) if (e.type === 'hit' && e.targetId === id) hits.push(e.moveId); }
    expect(s.result()).toMatchObject({ outcome: 'lose', reason: 'objective' });
    expect(hits).toEqual(['boss.ds.aim', 'boss.ds.aim', 'boss.ds.aim']);
  });
  it('đứng đỡ trong cột thì vật không hề gì', () => {
    const s = mk(['son'], {}, P);
    const o = all(s.snapshot(), 'prop.x')[0]!;
    let aims = 0;
    for (let i = 0; i < 1500 && !s.result(); i++) {
      const v = s.snapshot();
      const d = mid(o) - mid(ent(s, 0));
      const t = v.telegraphs.find((z) => z.signal === 'sig.strike' && Math.abs(z.x + (z.w ?? 0) / 2 - mid(o)) < 0.5 && z.w === 52);
      if (t?.ticksLeft === 1) aims++;
      s.step([Math.abs(d) > 5 ? (d < 0 ? Btn.Left : Btn.Right) : t && t.ticksLeft < 20 ? Btn.Guard : 0]);
    }
    expect(aims).toBeGreaterThan(1);
    expect(all(s.snapshot(), 'prop.x')[0]!.hp).toBe(60);
  });
});

describe('g.a1.twin_basis', () => {
  const still = { hpFinal: 1200, phaseTicks: 99999 };
  const part = (v: SimSnapshot, layer2: boolean): EntityView => all(v, 'prop.ds.part').find((e) => e.state.startsWith('axis:') && !!(e.flags & EntityFlag.Layer2) === layer2)!;
  it('phần chỉ nhận đòn khi đứng cùng phòng; Tag đổi phòng; đúng dấu thì tính, sai bên thì về chỗ cũ', () => {
    const s = mk(['an', 'quang'], still, TWIN);
    toPhase2(s);
    run(s, 40);
    expect(all(s.snapshot(), 'prop.ds.screen')[0]!.signal).toBe('sig.safe');
    const far = part(s.snapshot(), true);
    strike(s, mid(far), -1);
    expect(mid(part(s.snapshot(), true))).toBe(mid(far));
    s.step([Btn.Tag]);
    expect(ent(s, 0).flags & EntityFlag.Layer2).toBeTruthy();
    strike(s, mid(far), -1);
    expect(mid(part(s.snapshot(), true))).toBeGreaterThan(mid(far) + 20);

    // Đẩy sai bên trước, rồi đúng bên
    const right = part(s.snapshot(), true).state === 'axis:v';
    const push = (dir: 1 | -1): SimEvent[] => {
      const ev: SimEvent[] = [];
      const id = part(s.snapshot(), true).id;
      for (let i = 0; i < 14; i++) {
        const p = s.snapshot().entities.find((e) => e.id === id);
        if (!p || !p.state.startsWith('axis:')) break;
        ev.push(...strike(s, mid(p), dir === 1 ? -1 : 1));
        if (ev.some((e) => e.type === 'cue' && e.cueId === 'cue.sim.ds_wrong')) break;
      }
      return ev;
    };
    push(right ? -1 : 1);
    expect(s.snapshot().objective?.progress).toBe(0);
    expect(mid(part(s.snapshot(), true))).toBeCloseTo(mid(far), 0);
    push(right ? 1 : -1);
    expect(s.snapshot().objective).toMatchObject({ progress: 1, goal: 6, labelKey: 'obj.sim.ds.twin' });
    expect(all(s.snapshot(), 'prop.ds.part').some((e) => e.state.startsWith('home:'))).toBe(true);
  }, 20000);
  it('chưa đủ phần thì trùm trụ lại ở 1 máu, chưa thắng', () => {
    const s = mk(['an'], { hpFinal: 300, phaseTicks: 1, twinSqueezeDelay: 99999, sweepDamage: 1, projDamage: 1 }, TWIN);
    toPhase2(s);
    for (let i = 0; i < 3000 && boss(s).hp! > 1; i++) {
      const d = mid(boss(s)) - mid(ent(s, 0));
      s.step([Math.abs(d) > 26 ? (d < 0 ? Btn.Left : Btn.Right) : (d < 0 ? Btn.Left : Btn.Right) | (i % 2 ? Btn.Attack : 0)]);
    }
    run(s, 120);
    expect(boss(s).hp).toBe(1);
    expect(s.result()).toBeNull();
    expect(s.snapshot().objective!.progress).toBeLessThan(6);
    bot(s, 9000);
    expect(s.result()?.outcome).toBe('win');
  });
});

describe('g.b2.false_projection', () => {
  const calm = { rest: 99999, projDamage: 0, sweepDamage: 0 };
  it('nút sai đọc được từ dấu trục; đánh nút sai thì tắt cùng bóng giả; nhầm nút đúng chỉ khóa một nhịp', () => {
    const s = mk(['an'], calm, NODES, 2);
    const v = waitFor(s, 600, (x) => all(x, 'prop.ds.node').some((n) => n.state.startsWith('lit:')));
    const lit = all(v, 'prop.ds.node').filter((n) => n.state.startsWith('lit:'));
    const wrong = lit.filter((n) => n.state !== `lit:${markAxis(v)}`);
    const right = lit.filter((n) => n.state === `lit:${markAxis(v)}`);
    expect([wrong.length, right.length]).toEqual([2, 1]);
    const ghosts = all(v, 'prop.ds.phantom');
    expect(ghosts).toHaveLength(2);
    for (const g of ghosts) expect(g).toMatchObject({ state: 'phantom', colorKey: 'c.boss.ds.phantom', team: -1 });

    const hp = ent(s, 0).hp;
    strike(s, mid(right[0]!), mid(right[0]!) < 240 ? 1 : -1);
    expect(all(s.snapshot(), 'prop.ds.node').filter((n) => n.state.startsWith('lock:'))).toHaveLength(3);
    expect(s.snapshot().objective).toMatchObject({ progress: 0, goal: 5, labelKey: 'obj.sim.ds.nodes' });
    expect(ent(s, 0).hp).toBe(hp);
    run(s, 100);
    strike(s, mid(wrong[0]!), mid(wrong[0]!) < 240 ? 1 : -1);
    expect(s.snapshot().objective!.progress).toBe(1);
    expect(all(s.snapshot(), 'prop.ds.phantom')).toHaveLength(1);
    expect(all(s.snapshot(), 'prop.ds.node').filter((n) => n.state.startsWith('cut:'))).toHaveLength(1);
  });
  it('đòn giả không gây hại và lệch trục đã báo', () => {
    const s = mk(['son'], calm, NODES, 2);
    let fakes = 0;
    const seen = new Set<number>();
    for (let i = 0; i < 1500; i++) {
      const v = s.snapshot();
      for (const t of v.telegraphs) {
        if (seen.has(t.id) || t.signal !== 'sig.strike' || t.ticksTotal !== 50) continue;
        seen.add(t.id);
        fakes++;
        expect(t.shape === 'line' ? 'axis:d' : t.w! > t.h! ? 'axis:h' : 'axis:v').not.toBe(markAxis(v));
      }
      s.step([0]);
    }
    expect(fakes).toBeGreaterThan(3);
  });
});

/** Sáu phòng thật dùng trùm này, bốn seed mỗi đội hình. */
describe('bot chơi giỏi thắng, đứng yên thì không', () => {
  it.each([
    ['room.a2.ds_ban_kem', ['an', 'quang'], 90], ['room.b1.may_phat', ['an', 'linh'], 90], ['room.c1.ds_mot_cach', ['an', 'son'], 90], ['room.c2.ds_ba_ban', ['an'], 90],
    ['room.a1.ds_cuoi', ['an', 'quang'], 185], ['room.a1.ds_cuoi', ['an', 'linh'], 185], ['room.a1.ds_cuoi', ['an', 'son'], 185], ['room.a1.ds_cuoi', ['an'], 185],
    // Mọi phòng đều có Trang Riêng: dài thêm chừng 14–28 giây. Riêng phòng dưới đo 48 trận (12 seed mỗi đội): 126–157 giây
    ['room.b2.mach_chuyen', ['an', 'quang'], 170], ['room.b2.mach_chuyen', ['an', 'linh'], 170], ['room.b2.mach_chuyen', ['an', 'son'], 170], ['room.b2.mach_chuyen', ['an'], 170],
  ] as const)('%s %j', (id, members, seconds) => {
    for (const seed of [1, 2, 3, 4]) {
      const s = story(id, [...members], { seed });
      const ev = bot(s, seconds * 60);
      expect(s.result()?.outcome, `seed ${seed}`).toBe('win');
      if (id === 'room.a1.ds_cuoi') expect(ev.filter((e) => (members.length > 1 ? e.type === 'tag' : e.type === 'interact')).length).toBeGreaterThan(1);
    }
  });
  it.each(['room.a2.ds_ban_kem', 'room.a1.ds_cuoi', 'room.b2.mach_chuyen'])('%s: đứng yên không thắng', (id) => {
    const s = story(id, ['an', 'son']);
    run(s, 14400);
    expect(s.result()?.outcome).not.toBe('win');
  });
});
