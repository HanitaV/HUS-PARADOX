import { describe, expect, it } from 'vitest';
import { db } from '../../../tests/sim/util';
import { makeTutorialBot } from '../../../tests/tut-bot';
import { Btn, type SimConfig, type SimSnapshot } from '../../contract/sim';
import { createSim } from '../../sim';
import { tutorialOf, type RoomItem } from './data';
import { track, type Frame } from './goals';

const file = tutorialOf(db);
const rooms = file.stages.flatMap((s) => s.items.flatMap((i) => ('room' in i ? [[s.id, i] as const] : [])));
const config = (i: RoomItem, more: Partial<SimConfig> = {}): SimConfig => ({
  mode: 'story', seed: 7, roomId: i.room, difficulty: 'easy', teams: [{ control: 'p1', members: i.members ?? ['an'] }],
  ...(i.tools ? { tools: i.tools } : i.layoutSeed ? { tools: [] } : {}), ...(i.flask ? { flask: i.flask } : {}), ...(i.layoutSeed ? { zone: { layoutSeed: i.layoutSeed } } : {}), ...more,
});
/** Tick giữ dòng nhắc cũ sau khi xong bước, như CHEER ở coach.ts. */
const CHEER = 36;
/**
 * Chạy một phòng bằng bot, đúng thứ tự bước như Coach. Trả số tick của từng bước.
 * `frame`: số tick mỗi khung hình; bot chỉ nghĩ một lần mỗi khung và còn làm bước cũ trong lúc Coach giữ dấu "được rồi", như trong trang thật.
 */
function play(item: RoomItem, limit = 60 * 60, frame?: () => number): { took: Record<string, number>; stuck: string | null; minHp: number } {
  let sim = createSim(config(item), db);
  const bot = makeTutorialBot();
  const took: Record<string, number> = {};
  let minHp = Infinity;
  const all = new Map(item.steps.map((s) => [s.id, track(s.goal)]));
  for (const step of item.steps) {
    if (step.goal.k === 'journal') continue; // vỏ app báo, xem e2e/tutorial.spec.ts
    let i = 0;
    let cheer = frame ? CHEER : 0;
    let left = 0;
    let input = 0;
    for (; i < limit && (!(step.id in took) || cheer-- > 0); i++) {
      const prev = sim.snapshot();
      if (--left <= 0) { input = bot(step.id, prev); left = frame?.() ?? 1; }
      sim.step([input]);
      const f: Frame = { prev, snap: sim.snapshot(), events: sim.drainEvents(), input, result: sim.result() };
      minHp = Math.min(minHp, ...f.snap.teams[0]!.members.map((m) => m.hp));
      for (const s of item.anyOrder ? item.steps : [step]) if (!(s.id in took) && all.get(s.id)?.(f) === 'done') took[s.id] = i;
      const r = sim.result();
      if (r?.outcome === 'door.shop') sim = createSim(config(item, { zone: r.zone!, storyFlags: { 'tut.ghe_quay': true } }), db);
      else if (r && !(step.id in took)) return { took, stuck: `${step.id}:${r.outcome}`, minHp };
    }
    if (!(step.id in took) && process.env['TUT_LOG']) { const z = sim.snapshot(); console.log(JSON.stringify([z.interacts, z.zone?.at, z.entities.filter((e) => e.kind !== 'enemy').map((e) => [e.defId, e.x, e.y, e.state]), z.room.platforms.slice(0, 40)])); }
    if (!(step.id in took)) return { took, stuck: step.id, minHp };
  }
  return { took, stuck: null, minHp };
}

describe('màn hướng dẫn', () => {
  it.each(rooms.map(([stage, i]) => [i.room, stage, i] as const))('%s (%s): mọi bước làm được', (_, stage, item) => {
    const r = play(item);
    if (process.env['TUT_LOG']) console.log(item.room, JSON.stringify(r));
    expect(r.stuck).toBeNull();
    if (stage === 'co_ban') expect(r.minHp).toBeGreaterThan(0);
  });

  it('khu tập: khung hình rớt không đều thì bot vẫn đi hết', () => {
    const [, khu] = rooms.find(([, i]) => i.room === 'room.tut.khu')!;
    for (let seed = 1; seed <= 24; seed++) {
      let r = seed * 7919;
      const rnd = () => ((r = (Math.imul(r, 1103515245) + 12345) >>> 0) / 2 ** 32);
      expect(play(khu, 60 * 60, () => 1 + Math.floor(rnd() * 4) + (rnd() < 0.02 ? 5 : 0)).stuck, `seed ${seed}`).toBeNull();
    }
  });

  it('khu tập: từ mọi chỗ quanh bệ ở ô có quái, người chơi chỉ giữ phải là tới được con quái', () => {
    const [, khu] = rooms.find(([, i]) => i.room === 'room.tut.khu')!;
    let sim = createSim(config(khu), db);
    const bot = makeTutorialBot();
    const path: number[] = [];
    const hero = (s: SimSnapshot) => s.entities.find((e) => e.id === s.teams[0]!.members[s.teams[0]!.active]!.entityId)!;
    const quai = (s: SimSnapshot) => s.zone!.cells.find((c) => c.nodeId === 'quai')!.i;
    for (let i = 0; i < 3600 && sim.snapshot().zone!.at !== quai(sim.snapshot()); i++) {
      path.push(bot('tinh_nhue', sim.snapshot()));
      sim.step([path.at(-1)!]);
    }
    expect(sim.snapshot().zone!.at).toBe(quai(sim.snapshot()));
    // Vừa giữ phải vừa nhảy tại từng nhịp khác nhau: qua bệ, dưới bệ, sát mép bệ.
    for (let wait = 0; wait < 60; wait += 3) {
      sim = createSim(config(khu), db);
      for (const b of path) sim.step([b]);
      let near = false;
      for (let i = 0; i < 600 && !near; i++) {
        sim.step([Btn.Right | (i >= wait && i < wait + 30 ? Btn.Jump : 0)]);
        const s = sim.snapshot();
        near = s.entities.some((e) => e.kind === 'enemy' && Math.abs(e.x - hero(s).x) < 60);
      }
      expect(near, `jump at ${wait}`).toBe(true);
    }
  });

  it('đứng yên thì không bước nào tự qua, trừ bước chờ bạn hồi máu', () => {
    for (const [, item] of rooms) {
      if (item.steps.some((s) => s.goal.k === 'result')) continue;
      const sim = createSim(config(item), db);
      const all = item.steps.filter((s) => s.goal.k !== 'evade').map((s) => [s.id, track(s.goal)] as const);
      const done: string[] = [];
      for (let i = 0; i < 1200; i++) {
        const prev = sim.snapshot();
        sim.step([0]);
        const f: Frame = { prev, snap: sim.snapshot(), events: sim.drainEvents(), input: 0, result: null };
        for (const [id, tr] of all) if (tr(f) === 'done') done.push(id);
      }
      expect(done, item.room).toEqual([]);
    }
  });

  it('chạm nhẹ phím nhảy thì chưa tính là nhảy cao', () => {
    const goal = file.stages[0]!.items.flatMap((i) => ('room' in i ? i.steps : [])).find((s) => s.goal.k === 'height')!.goal;
    const best = (hold: number): number => {
      const sim = createSim(config(rooms[0]![1]), db);
      const rise = (s: SimSnapshot): number => s.entities.find((e) => e.kind === 'fighter')!.y;
      const tr = track(goal);
      let ok = 0;
      const y0 = rise(sim.snapshot());
      let top = 0;
      for (let i = 0; i < 90; i++) {
        const prev = sim.snapshot();
        const input = i >= 10 && i < 10 + hold ? 16 : 0;
        sim.step([input]);
        const snap = sim.snapshot();
        top = Math.max(top, y0 - rise(snap));
        if (tr({ prev, snap, events: sim.drainEvents(), input, result: null }) === 'done') ok = 1;
      }
      if (process.env['TUT_LOG']) console.log('jump', hold, top);
      return ok;
    };
    expect([best(3), best(30)]).toEqual([0, 1]);
  });

  it('dòng nhắc ngắn, chỉ dùng phím theo tên nút', () => {
    const vi = (Object.values(import.meta.glob('../../../locales/vi/content/tutorial.json', { eager: true, import: 'default' })) as Record<string, string>[])[0]!;
    for (const [k, v] of Object.entries(vi)) {
      if (k.startsWith('tut.s.')) expect(v.replace(/\[key:\w+\]/g, 'X').length, k).toBeLessThanOrEqual(60);
      expect(v, k).not.toMatch(/\b(Enter|Space|WASD)\b/);
    }
  });
});

describe('phòng tập (objective drill)', () => {
  const run = (roomId: string, members: string[], ticks: number, input = 0) => {
    const sim = createSim({ mode: 'story', seed: 3, roomId, difficulty: 'easy', teams: [{ control: 'p1', members }] }, db);
    let hp = Infinity;
    for (let i = 0; i < ticks; i++) { sim.step([input]); hp = Math.min(hp, sim.snapshot().teams[0]!.members[0]!.hp); }
    return { sim, hp };
  };
  it('đứng chịu đòn một phút vẫn không gục và phòng không tự hết', () => {
    for (const id of ['room.tut.do', 'room.tut.cham_than', 'room.tut.dau_cheo', 'room.tut.vung', 'room.tut.may_rui']) {
      const { sim, hp } = run(id, ['an'], 3600);
      expect(hp, id).toBeGreaterThanOrEqual(400);
      expect(sim.result(), id).toBeNull();
    }
  });
  it('bia đứng yên không ra đòn', () => {
    const { sim, hp } = run('room.tut.danh', ['an'], 1200);
    expect(hp).toBe(sim.snapshot().teams[0]!.members[0]!.maxHp);
  });
  it('tất định', () => {
    expect(run('room.tut.do', ['an'], 900).sim.hash()).toBe(run('room.tut.do', ['an'], 900).sim.hash());
  });
});
