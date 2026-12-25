/** Khoảng chậm khi né đúng lúc, và báo sắp trúng đòn. */
import { describe, expect, it } from 'vitest';
import { createSim, makeStoryBot } from '../../src/sim';
import type { Sim, SimEvent, SimSnapshot } from '../../src/contract/sim';
import type { ContentDb } from '../../src/contract/content';
import { Btn, db, ent, rules, story, duel, close } from './util';
import { LEVELS } from './difficulty_util';

type Slow = Extract<SimEvent, { type: 'slow' }>;
const withRules = (patch: (r: any) => void): ContentDb => {
  const r = structuredClone(rules);
  patch(r);
  return { files: { ...db.files, 'content/combat/rules.json': r } };
};
const room = (o = {}, using = db): Sim => story('room.tut.do', ['an'], { seed: 3, ...o }, using);
const bigFoe = (s: SimSnapshot) => s.entities.find((e) => e.kind === 'enemy')!;
interface Seen { tick: number; events: SimEvent[]; snap: SimSnapshot }
/** Đứng yên tới lúc còn `lead` tick thì trúng (theo một lượt chạy trước y hệt), rồi né tại chỗ. */
function firstHitTick(o = {}, using = db, id = 'room.tut.do'): number {
  const s = story(id, ['an'], { seed: 3, ...o }, using);
  const me = ent(s, 0).id;
  for (let i = 0; i < 2400; i++) { s.step([0]); if (s.drainEvents().some((e) => e.type === 'hit' && e.targetId === me && !e.blocked)) return s.tick; }
  throw new Error('no hit');
}
function dodgeAt(press: number, ticks: number, o = {}, using = db, id = 'room.tut.do'): { sim: Sim; log: Seen[] } {
  const s = story(id, ['an'], { seed: 3, ...o }, using);
  const log: Seen[] = [];
  for (let i = 1; i <= ticks; i++) { s.step([i === press ? Btn.Dodge : 0]); log.push({ tick: s.tick, events: s.drainEvents(), snap: s.snapshot() }); }
  return { sim: s, log };
}
const slows = (log: Seen[]): Slow[] => log.flatMap((l) => l.events.filter((e): e is Slow => e.type === 'slow'));

describe('né đúng lúc', () => {
  const hit = firstHitTick();
  const W = rules.slow.window as number;

  it('đúng một dải bấm liền nhau làm chậm: sớm hơn hoặc muộn hơn thì không', () => {
    const ok: number[] = [];
    for (let lead = -2; lead <= 24; lead++) if (slows(dodgeAt(hit - lead, hit + 4).log).some((e) => e.phase === 'start')) ok.push(lead);
    // Cú né lướt đi 5,4 px mỗi tick nên dải thật có thể hẹp hơn cửa sổ (ra khỏi tầm thì không có gì để né)
    expect(ok.length).toBeGreaterThanOrEqual(3);
    expect(ok[0]).toBe(1);
    expect(ok.at(-1)!).toBeLessThanOrEqual(W);
    expect(ok).toEqual(ok.map((_, i) => i + 1));
  });
  it('không đòn nào chạm thì né bao nhiêu cũng không chậm', () => {
    const s = story('room.tut.danh', ['an'], { seed: 3 });
    for (let i = 0; i < 900; i++) { s.step([i % 60 === 0 ? Btn.Dodge : 0]); expect(s.drainEvents().some((e) => e.type === 'slow')).toBe(false); }
    expect(s.snapshot().slow).toEqual({ team: 0, left: 0, total: rules.slow.ticks, cd: [0], cdMax: rules.slow.cooldown });
  });
  it('chỉ cú né cứu được mới tính: bất tử sẵn nhờ thứ khác thì không', () => {
    // Đòn trúng làm hero choáng, không né được: không có gì xảy ra
    const { log } = dodgeAt(hit + 2, hit + 60);
    expect(slows(log)).toEqual([]);
  });

  it('chậm đúng `ticks` tick, hồi đúng `cooldown` tick tính từ lúc chậm, báo đủ ba mốc', () => {
    const { log } = dodgeAt(hit - 3, hit + rules.slow.cooldown + 5);
    const ev = slows(log);
    const at = (p: string) => ev.find((e) => e.phase === p)!.tick;
    expect(ev.map((e) => e.phase).slice(0, 2)).toEqual(['start', 'end']);
    expect(at('end') - at('start')).toBe(rules.slow.ticks);
    expect(at('ready') - at('start')).toBe(rules.slow.cooldown);
    const s0 = log.find((l) => l.tick === at('start'))!.snap.slow!;
    expect([s0.left, s0.cd[0]]).toEqual([rules.slow.ticks, rules.slow.cooldown]);
    for (const p of ['in', 'out', 'ready']) expect(log.some((l) => l.events.some((e) => e.type === 'cue' && e.cueId === `cue.sim.slow_${p}`))).toBe(true);
  });

  it('địch chạy đúng tỷ lệ, người chơi giữ nguyên tốc độ', () => {
    const { log } = dodgeAt(hit - 3, hit + rules.slow.ticks + 40);
    const from = slows(log)[0]!.tick;
    const span = log.filter((l) => l.tick > from && l.tick <= from + rules.slow.ticks);
    // stateTick của địch tăng 1 mỗi tick được chạy
    let ran = 0;
    let live = 0;
    for (let i = 1; i < span.length; i++) {
      if (span[i - 1]!.snap.hitstop > 0) continue;
      const [a, b] = [bigFoe(span[i - 1]!.snap), bigFoe(span[i]!.snap)];
      if (a.state !== b.state) continue;
      live++;
      ran += b.stateTick - a.stateTick;
    }
    expect(live).toBeGreaterThan(100);
    expect(Math.abs(ran / live - rules.slow.rate / 100)).toBeLessThan(0.03);
    // Cú né của người chơi vẫn dài đúng 22 tick
    const mine = (s: SimSnapshot) => s.entities.find((e) => e.kind === 'fighter')!;
    const dodge = log.filter((l) => mine(l.snap).state === 'dodge');
    expect(dodge.length).toBe(rules.dodge.total + log.filter((l) => mine(l.snap).state === 'dodge' && l.snap.hitstop > 0).length);
  });

  it('đang hồi: né đúng lúc vẫn né được, không chậm thêm; đổi người không lách được hồi của đội', () => {
    let after = 0;
    const s = story('room.tut.do', ['an'], { seed: 3 });
    // An một mình: né theo báo hiệu, đếm số lần chậm trong 4 lượt hồi
    const starts: number[] = [];
    let perfect = 0;
    for (let i = 0; i < rules.slow.cooldown * 4; i++) {
      const near = ent(s, 0).threat?.ticks ?? 99;
      s.step([near <= 4 ? Btn.Dodge : 0]);
      for (const e of s.drainEvents()) { if (e.type === 'slow' && e.phase === 'start') starts.push(e.tick); if (e.type === 'dodge' && e.perfect) { perfect++; if (starts.length && e.tick !== starts.at(-1)) after++; } }
    }
    expect(perfect).toBeGreaterThan(starts.length);
    expect(after).toBeGreaterThan(0);
    starts.slice(1).forEach((t, i) => expect(t - starts[i]!).toBeGreaterThanOrEqual(rules.slow.cooldown));

    const two = story('room.tut.doi_gap', ['an', 'quang'], { seed: 3 });
    const at: number[] = [];
    for (let i = 0; i < rules.slow.cooldown * 3; i++) {
      const near = ent(two, 0).threat?.ticks ?? 99;
      two.step([near <= 4 ? Btn.Dodge : i % 200 === 0 ? Btn.Tag : 0]);
      for (const e of two.drainEvents()) if (e.type === 'slow' && e.phase === 'start') at.push(e.tick);
    }
    expect(at.length).toBeGreaterThan(0);
    at.slice(1).forEach((t, i) => expect(t - at[i]!).toBeGreaterThanOrEqual(rules.slow.cooldown));
  });

  it('chạy lại cùng đầu vào: từng snapshot và hash y hệt', () => {
    const a = dodgeAt(hit - 3, hit + 400);
    const b = dodgeAt(hit - 3, hit + 400);
    expect(slows(a.log).length).toBeGreaterThan(0);
    expect(b.sim.hash()).toBe(a.sim.hash());
    expect(b.log.map((l) => l.snap)).toEqual(a.log.map((l) => l.snap));
  });

  it('tắt bằng tham số thì không có trường slow, không có sự kiện', () => {
    const off = withRules((r) => { r.slow.ticks = 0; });
    const { log } = dodgeAt(hit - 3, hit + 50, {}, off);
    expect(slows(log)).toEqual([]);
    expect(log.at(-1)!.snap.slow).toBeUndefined();
  });
});

describe('theo mức khó', () => {
  it('càng khó cửa sổ càng hẹp, chậm càng ngắn, hồi càng lâu, địch càng ít chậm, báo càng muộn', () => {
    const lv = (db.files['content/combat/difficulty.json'] as any).levels;
    const all = LEVELS.map((d) => ({ ...rules.slow, ...lv[d].slow, threat: lv[d].threat ?? rules.threat.ticks }));
    const up = (k: string) => all.slice(1).every((x, i) => x[k] > all[i]![k]);
    const down = (k: string) => all.slice(1).every((x, i) => x[k] < all[i]![k]);
    expect([down('window'), down('ticks'), up('cooldown'), up('rate'), up('rateBoss'), down('threat')]).toEqual([true, true, true, true, true, true]);
    for (const x of all) { expect(Number.isInteger(x.rate) && Number.isInteger(x.rateBoss)).toBe(true); expect(x.rateBoss).toBeGreaterThan(x.rate); expect(x.window).toBeLessThan(rules.dodge.invTo); }
    for (const d of LEVELS) expect(room({ difficulty: d }).snapshot().slow!.total, d).toBe(all[LEVELS.indexOf(d)]!.ticks);
  });
});

describe('Đối kháng', () => {
  /** Đội 1 đánh, đội 0 né đúng lúc nhiều lần. */
  function spar(using: ContentDb): { events: SimEvent[]; snaps: SimSnapshot[] } {
    const s = duel(['an', 'quang'], ['son', 'linh'], {}, using);
    const events: SimEvent[] = [];
    const snaps: SimSnapshot[] = [];
    for (let k = 0; k < 14; k++) {
      close(s, 24);
      for (let i = 0; i < 60; i++) {
        const foe = ent(s, 1);
        const soon = /startup$/.test(foe.state) && foe.stateTick >= 3;
        s.step([soon ? Btn.Dodge | Btn.Left : 0, (i === 2 ? Btn.Attack : 0) | (ent(s, 0).x < foe.x ? Btn.Left : Btn.Right)]);
        events.push(...s.drainEvents());
        snaps.push(s.snapshot());
      }
    }
    return { events, snaps };
  }
  it('mặc định tắt: né hoàn hảo có, chậm và báo né không', () => {
    const { events, snaps } = spar(db);
    expect(events.some((e) => e.type === 'dodge' && e.perfect)).toBe(true);
    expect(events.some((e) => e.type === 'slow')).toBe(false);
    expect(snaps.every((s) => s.slow === undefined && s.entities.every((e) => e.threat === undefined))).toBe(true);
  });
  it('tham số duel bật lên thì chạy được, chậm theo mức của trùm', () => {
    const { events, snaps } = spar(withRules((r) => { r.slow.duel = 1; r.threat.duel = 1; }));
    expect(events.some((e) => e.type === 'slow' && e.phase === 'start')).toBe(true);
    expect(snaps.some((s) => s.entities.some((e) => e.threat))).toBe(true);
  });
});

describe('báo sắp trúng đòn', () => {
  /**
   * Đứng yên trong nhiều phòng: mỗi lần trúng đòn, xem 8 tick trước đó có báo không và số báo lệch bao nhiêu.
   */
  function audit(id: string, seconds: number, seed = 1): { hits: number; warned: number; err: number[]; false: number } {
    const s = story(id, ['an'], { seed, difficulty: 'normal' });
    const me = ent(s, 0).id;
    const seen: (number | null)[] = [];
    const out = { hits: 0, warned: 0, err: [] as number[], false: 0 };
    let last = -99;
    let dueAt = -1;
    for (let i = 0; i < seconds * 60 && !s.result(); i++) {
      s.step([0]);
      const hit = s.drainEvents().some((e) => e.type === 'hit' && e.targetId === me);
      if (hit) {
        const lead = seen.slice(-10, -1).map((v, k, a) => (v === null ? null : v - (a.length - k + 1)));
        const good = lead.filter((v): v is number => v !== null);
        if (s.tick - last > 30) { out.hits++; if (good.length >= 5) { out.warned++; out.err.push(good.at(-1)!); } }
        last = s.tick;
        dueAt = -1;
      }
      const e = s.snapshot().entities.find((x) => x.id === me);
      const v = e?.threat?.ticks ?? null;
      if (v !== null && v <= 3 && dueAt < 0) dueAt = s.tick + v;
      if (dueAt > 0 && s.tick > dueAt + 4) { out.false++; dueAt = -1; }
      seen.push(v);
    }
    return out;
  }
  const spots = ['room.tut.do', 'room.tut.khien', 'room.tut.cham_than', 'room.tut.dau_cheo', 'room.tut.vung', 'room.tut.may_rui'];
  it.each(spots)('%s: đứng yên thì gần như đòn nào cũng được báo trước, lệch không quá 2 tick', (id) => {
    const r = audit(id, 60);
    if (process.env['SLOW_LOG']) console.log(id, JSON.stringify(r));
    expect(r.hits).toBeGreaterThan(1);
    expect(r.warned / r.hits).toBeGreaterThanOrEqual(0.8);
    // Lượt đầu có thể lệch hơn: lúc ấy nhân vật còn đang bị cú trước đẩy hoặc vật còn đang rơi
    expect(r.err.filter((v) => Math.abs(v) <= 2).length / r.err.length).toBeGreaterThanOrEqual(0.9);
    expect(r.false).toBeLessThanOrEqual(Math.ceil(r.hits * 0.25));
  });
  it('không địch nào ra đòn thì không báo; ngưỡng đúng theo mức khó', () => {
    const calm = story('room.tut.danh', ['an'], { seed: 3 });
    for (let i = 0; i < 600; i++) { calm.step([0]); expect(ent(calm, 0).threat).toBeUndefined(); }
    for (const [d, max] of [['easy', 30], ['normal', 24], ['hard', 20], ['paradox', 16]] as const) {
      const s = room({ difficulty: d });
      let top = 0;
      for (let i = 0; i < 1500; i++) { s.step([0]); top = Math.max(top, ent(s, 0).threat?.ticks ?? 0); }
      expect(top, d).toBeLessThanOrEqual(max);
      expect(top, d).toBeGreaterThanOrEqual(max - 4);
    }
  });
});

describe('trùm và Trang Riêng', () => {
  it.each(['room.a2.gt_cuoi', 'room.a1.ds_cuoi', 'room.b1.xs_cuoi', 'room.b2.mach_chuyen'])('%s: chậm giữa trận không làm kẹt trận, không có lúc nào chậm trong Trang Riêng', (id) => {
    let started = 0;
    let page = 0;
    for (let seed = 1; seed <= 3; seed++) {
      const s = createSim({ mode: 'story', seed, roomId: id, teams: [{ control: 'p1', members: ['an', 'quang'] }], difficulty: 'easy' }, db);
      const bot = makeStoryBot();
      while (!s.result() && s.tick < 5 * 3600) {
        s.step([bot(s.snapshot())]);
        started += s.drainEvents().filter((e) => e.type === 'slow' && e.phase === 'start').length;
        const v = s.snapshot();
        // Tick trang bắt đầu còn thấy số cũ, từ tick sau là 0
        if (v.nhot && v.nhot.t > 1) { page++; expect(v.slow!.left, v.nhot.step).toBe(0); }
      }
      expect(s.result()?.outcome, `${id} seed ${seed}`).toMatch(/^(?!lose)./);
    }
    expect(started).toBeGreaterThan(0);
    expect(page).toBeGreaterThan(0);
  });
});
