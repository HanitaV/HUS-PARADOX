/** Phản đòn: chuỗi đỡ, cửa bấm, đòn phản. Chỉ có ở Cốt truyện. */
import { describe, expect, it } from 'vitest';
import { createSim, makeStoryBot } from '../../src/sim';
import type { ContentDb } from '../../src/contract/content';
import type { Difficulty, Sim, SimConfig, SimEvent, SimSnapshot } from '../../src/contract/sim';
import { EntityFlag } from '../../src/contract/sim';
import { Btn, close, db, duel, ent, rules, run, story } from './util';
import { LEVELS } from './difficulty_util';

type Counter = Extract<SimEvent, { type: 'counter' }>;
const R = rules.counter;
const INV = EntityFlag.Invulnerable;
const patched = (file: string, f: (x: any) => void): ContentDb => {
  const path = `content/combat/${file}.json`;
  const x = structuredClone(db.files[path]);
  f(x);
  return { files: { ...db.files, [path]: x } };
};
const foe = (s: SimSnapshot) => s.entities.find((e) => e.kind === 'enemy')!;
interface Log { tick: number; events: SimEvent[]; snap: SimSnapshot }
/** Quay mặt về phía địch và giữ Đỡ. */
const guard = (s: SimSnapshot): number => { const me = s.entities.find((e) => e.kind === 'fighter' && e.team === 0)!; const f = s.entities.find((e) => e.kind === 'enemy'); return Btn.Guard | (f && f.x < me.x ? Btn.Left : Btn.Right); };
function play(s: Sim, ticks: number, input: (v: SimSnapshot) => number, stop: (l: Log) => boolean = () => false): Log[] {
  const out: Log[] = [];
  for (let i = 0; i < ticks; i++) {
    s.step([input(s.snapshot())]);
    const l = { tick: s.tick, events: s.drainEvents(), snap: s.snapshot() };
    out.push(l);
    if (stop(l)) break;
  }
  return out;
}
const counters = (log: Log[]): Counter[] => log.flatMap((l) => l.events.filter((e): e is Counter => e.type === 'counter'));
const has = (l: Log, phase: string): boolean => l.events.some((e) => e.type === 'counter' && e.phase === phase);
const room = (o: Partial<SimConfig> = {}, using = db, members = ['an'], id = 'room.tut.khien'): Sim => story(id, members, { seed: 3, ...o }, using);
const toReady = (s: Sim): Log[] => { const log = play(s, 6000, guard, (l) => has(l, 'ready')); expect(has(log.at(-1)!, 'ready')).toBe(true); return log; };
const guarded = (log: Log[], me: number): number => log.flatMap((l) => l.events).filter((e) => (e.type === 'hit' && e.blocked && e.targetId === me) || (e.type === 'parry' && e.byId === me)).length;

describe('chuỗi đỡ', () => {
  it.each(LEVELS.map((d) => [d, d === 'paradox' ? 5 : 3] as const))('%s: cần đúng %i lần đỡ', (difficulty, need) => {
    const s = room({ difficulty: difficulty as Difficulty });
    const me = ent(s, 0).id;
    const log = toReady(s);
    expect(guarded(log, me)).toBe(need);
    expect(counters(log).filter((e) => e.phase === 'step').map((e) => e.n)).toEqual(Array.from({ length: need }, (_, i) => i + 1));
    expect(s.snapshot().counter).toMatchObject({ n: need, need, ready: R.window, readyMax: R.window });
  });
  it('một đòn nhiều nhịp chỉ tính một lần', () => {
    const two = patched('moves', (x) => { const m = x.moves['move.ban_nhap.swipe']; const h = m.hits[0]; m.active = 14; m.hits = [{ ...h, at: 0, len: 3, poise: 1 }, { ...h, at: 6, len: 3, poise: 1 }]; });
    const s = room({}, two);
    const me = ent(s, 0).id;
    const log = play(s, 6000, guard, (l) => has(l, 'ready'));
    expect(counters(log).filter((e) => e.phase === 'step').length).toBe(3);
    expect(guarded(log, me)).toBeGreaterThanOrEqual(5);
  });
  it('địch đang bị chậm: các nhịp của một đòn giãn ra vẫn chỉ tính một lần', () => {
    const two = patched('moves', (x) => { const m = x.moves['move.ban_nhap.swipe']; const h = m.hits[0]; m.active = 18; m.hits = [{ ...h, at: 0, len: 3, poise: 1 }, { ...h, at: 12, len: 3, poise: 1 }]; });
    const long = structuredClone(rules);
    long.slow.ticks = 20_000;
    const s = room({}, { files: { ...two.files, 'content/combat/rules.json': long } });
    const me = ent(s, 0).id;
    // Né đúng một cú để vào khoảng chậm, rồi chỉ đỡ
    play(s, 3000, (v) => ((v.entities.find((e) => e.id === me)?.threat?.ticks ?? 99) <= 3 ? Btn.Dodge : 0), (l) => (l.snap.slow?.left ?? 0) > 0);
    expect(s.snapshot().slow!.left).toBeGreaterThan(0);
    const log = play(s, 9000, guard, (l) => has(l, 'ready') || has(l, 'lost'));
    expect(s.snapshot().slow!.left).toBeGreaterThan(0);
    const steps = counters(log).filter((e) => e.phase === 'step').length;
    // Hai nhịp cách nhau 12 tick của địch = 40 tick thật: mỗi đòn đỡ được hai nhịp mà chuỗi chỉ lên một
    expect(steps).toBeGreaterThanOrEqual(1);
    expect(guarded(log, me)).toBeGreaterThanOrEqual(steps * 2 - 1);
  });
  it('trúng một đòn là chuỗi về 0', () => {
    const s = room();
    let open = false;
    const log = play(s, 6000, (v) => { if ((v.counter?.n ?? 0) >= 2) open = true; return open ? 0 : guard(v); }, (l) => has(l, 'lost'));
    const last = log.at(-1)!;
    expect(last.events.some((e) => e.type === 'hit' && !e.blocked)).toBe(true);
    expect(last.snap.counter!.n).toBe(0);
  });
  it('quá chainWindow tick không đỡ thêm thì rã', () => {
    const s = room({}, patched('rules', (x) => { x.counter.chainWindow = 20; }));
    const log = play(s, 3000, guard, (l) => has(l, 'lost'));
    const step = log.find((l) => has(l, 'step'))!;
    expect(log.at(-1)!.tick - step.tick).toBeGreaterThanOrEqual(20);
    expect(log.slice(log.indexOf(step), -1).filter((l) => l.snap.hitstop === 0).length).toBeGreaterThanOrEqual(19);
    expect(log.at(-1)!.events.some((e) => e.type === 'hit')).toBe(false);
  });
  it('đổi người thì rã', () => {
    const t = story('room.a.kho_diem', ['an', 'quang'], { seed: 3 });
    const log = play(t, 6000, (v) => (v.entities.some((e) => e.kind === 'enemy') ? ((v.counter?.n ?? 0) >= 1 && v.teams[0]!.tagCd === 0 && v.tick % 2 ? Btn.Tag : guard(v)) : Btn.Right), (l) => l.events.some((e) => e.type === 'tag'));
    expect(log.at(-1)!.events.some((e) => e.type === 'tag')).toBe(true);
    expect(has(log.at(-1)!, 'lost')).toBe(true);
    expect(t.snapshot().counter!.n).toBe(0);
  });
});

describe('cửa phản đòn', () => {
  it('mở đúng `window` tick rồi đóng', () => {
    const s = room();
    const at = toReady(s).at(-1)!.tick;
    const log = play(s, 400, () => 0, (l) => has(l, 'lost'));
    const frozen = log.filter((l, i) => (i ? log[i - 1]!.snap.hitstop : 1) > 0).length;
    expect(log.at(-1)!.tick - at).toBeGreaterThanOrEqual(R.window);
    expect(log.at(-1)!.tick - at - frozen).toBeLessThanOrEqual(R.window + 1);
    expect(s.snapshot().counter).toMatchObject({ n: 0, ready: 0 });
  });
  it('bấm Đánh trong cửa: trúng kẻ vừa đánh, bất khả xâm phạm lúc phản, xong thì chuỗi về 0', () => {
    const s = room();
    const me = ent(s, 0).id;
    toReady(s);
    const id = foe(s.snapshot()).id;
    const hp = foe(s.snapshot()).hp;
    let pressed = false;
    const log = play(s, 60, () => (pressed ? 0 : (pressed = true, Btn.Attack)), (l) => has(l, 'hit'));
    const last = log.at(-1)!;
    expect(counters([last])[0]).toMatchObject({ phase: 'hit', byId: me });
    const hit = last.events.find((e) => e.type === 'hit' && e.attackerId === me) as Extract<SimEvent, { type: 'hit' }>;
    expect(hit.targetId).toBe(id);
    expect(foe(last.snap).hp).toBe(hp! - hit.damage);
    expect(foe(last.snap).state).toBe('hitstun');
    expect(last.events.some((e) => e.type === 'cue' && e.cueId === 'cue.sim.riposte_hit')).toBe(true);
    expect(s.snapshot().counter).toMatchObject({ n: 0, ready: 0 });
  });
  it('bất khả xâm phạm từ lúc lao tới hết pha active', () => {
    const s = room();
    toReady(s);
    for (let i = 0; i < 12 && !/^move:/.test(ent(s, 0).state); i++) s.step([i ? 0 : Btn.Attack]);
    expect(ent(s, 0).state).toMatch(/^move:/);
    const flags: boolean[] = [];
    for (let i = 0; i < 80 && /startup|active/.test(ent(s, 0).state); i++) { flags.push((ent(s, 0).flags & INV) !== 0); s.step([0]); }
    expect(flags.length).toBeGreaterThan(5);
    expect(flags.every(Boolean)).toBe(true);
    for (let i = 0; i < 6; i++) s.step([0]);
    expect((ent(s, 0).flags & INV) !== 0).toBe(false);
  });
  it('mạnh hơn đòn thường mạnh nhất theo `mult`', () => {
    const dmg = (mult: number): number => {
      const s = room({}, patched('rules', (x) => { x.counter.mult = mult; }));
      const me = ent(s, 0).id;
      toReady(s);
      let first = true;
      const l = play(s, 60, () => (first ? (first = false, Btn.Attack) : 0), (x) => has(x, 'hit')).at(-1)!;
      return (l.events.find((e) => e.type === 'hit' && e.attackerId === me) as Extract<SimEvent, { type: 'hit' }>).damage;
    };
    expect(dmg(2) / dmg(1)).toBeCloseTo(2, 1);
  });
  it('tất định: cùng đầu vào cùng hash', () => {
    const go = (): number => { const s = room(); toReady(s); run(s, 1, Btn.Attack); run(s, 200, 0); return s.hash(); };
    expect(go()).toBe(go());
  });
});

describe('ranh giới', () => {
  it('Đối kháng không có: không trường, không sự kiện', () => {
    const s = duel(['an', 'quang'], ['son', 'linh']);
    close(s, 24);
    const ev: SimEvent[] = [];
    for (let i = 0; i < 900; i++) { s.step([Btn.Guard | Btn.Right, i % 40 === 0 ? Btn.Attack : 0]); ev.push(...s.drainEvents()); }
    expect(ev.filter((e) => e.type === 'hit' && e.blocked).length).toBeGreaterThan(3);
    expect(ev.some((e) => e.type === 'counter')).toBe(false);
    expect(s.snapshot().counter).toBeUndefined();
  });
  it('trùm: phản trúng thì chỉ mất máu, không choáng, pha và Trang Riêng vẫn chạy đúng', () => {
    let hits = 0;
    let phases = 0;
    for (const id of ['room.a2.gt_cuoi', 'room.a1.ds_cuoi', 'room.b2.mach_chuyen']) for (let seed = 1; seed <= 2; seed++) {
      const s = createSim({ mode: 'story', seed, roomId: id, teams: [{ control: 'p1', members: ['an', 'quang'] }], difficulty: 'easy' }, db);
      const bot = makeStoryBot({ guard: true });
      while (!s.result() && s.tick < 6 * 3600) {
        s.step([bot(s.snapshot())]);
        const v = s.snapshot();
        for (const e of s.drainEvents()) {
          if (e.type === 'phase') phases++;
          if (e.type === 'counter' && e.phase === 'hit' && e.n) { hits++; expect(v.entities.find((x) => x.kind === 'boss')?.state).not.toBe('hitstun'); }
        }
        if (v.nhot && v.nhot.t > 1) expect(v.counter!.ready).toBe(0);
      }
      expect(s.result()?.outcome, `${id} seed ${seed}`).toMatch(/^(?!lose)./);
    }
    expect(phases).toBeGreaterThan(0);
    expect(hits).toBeGreaterThan(0);
  }, 60000);
});
