import { describe, expect, it } from 'vitest';
import { FINAL_BOSS, ROUTES, SUMMIT_PHASES, type RouteId, type SummitPhase } from '../../src/contract/content';
import { makeStoryBot, loadDefs, MIN_WARN, withDifficulty } from '../../src/sim';
import type { Difficulty, EntityView, Sim, SimEvent, SimSnapshot } from '../../src/contract/sim';
import { cloudOf, hasGap, JUMP, jumpFrom, jumpRow, openGap, quantile, riemann, stretchTiles } from '../../src/sim/ext/tcc_math';
import { nextRand } from '../../src/sim/math';
import { Btn, db, story, withRooms } from './util';
import { LEVELS, trial } from './difficulty_util';

const base = loadDefs(db).defs;
const room = (r: RouteId, i: 1 | 2): string => `room.${r.toLowerCase()}.tcc_${i}`;
const boss = (v: SimSnapshot): EntityView | undefined => v.entities.find((e) => e.defId === FINAL_BOSS);
/** Phòng thử một pha đứng đầu, để soi riêng bộ đòn của nó. */
const lab = (phases: SummitPhase[], seed = 1, members = ['an', 'quang'], difficulty: Difficulty = 'normal', echo?: SummitPhase): Sim =>
  story('room.test.tcc', members, { seed, difficulty }, withRooms([{ id: 'room.test.tcc', titleKey: 'room.test.defeat.title', template: 'arena', theme: 'gt', objective: { type: 'boss' }, testOnly: true, boss: { bossId: 'boss.tcc', tier: 'summit', phases, echo } }]));
function play(s: Sim, max: number, input: (v: SimSnapshot, i: number) => number, each?: (v: SimSnapshot, ev: SimEvent[]) => void): SimEvent[] {
  const all: SimEvent[] = [];
  for (let i = 0; i < max && !s.result(); i++) { s.step([input(s.snapshot(), i)]); const ev = s.drainEvents(); all.push(...ev); each?.(s.snapshot(), ev); }
  return all;
}

describe('toán của trùm cuối', () => {
  it('ô giãn, ô co: phủ kín sân, diện tích mực mỗi ô bằng nhau', () => {
    for (const first of [true, false]) {
      const t = stretchTiles(480, 128, 32, 25, first);
      expect(t).toHaveLength(6);
      expect(t.reduce((a, q) => a + q.w, 0)).toBe(480);
      expect(new Set(t.map((q) => q.w * q.h))).toEqual(new Set([3200]));
    }
  });
  it('trục chính: vuông góc, phương sai dọc trục khớp, trục dài đúng hướng đám điểm', () => {
    const o = { rng: 7, aiRng: 0 };
    for (let k = 0; k < 40; k++) {
      const pts = Array.from({ length: 18 }, (_, i): [number, number] => [100 + i * 5 * nextRand(o, 'rng'), 200 - i * 2 * nextRand(o, 'rng')]);
      const c = cloudOf(pts);
      const along = (ux: number, uy: number): number => Math.sqrt(pts.reduce((a, p) => a + ((p[0] - c.x) * ux + (p[1] - c.y) * uy) ** 2, 0) / pts.length);
      expect(c.ux * c.ux + c.uy * c.uy).toBeCloseTo(1, 6);
      expect(along(c.ux, c.uy)).toBeCloseTo(c.long, 4);
      expect(along(-c.uy, c.ux)).toBeCloseTo(c.short, 4);
      for (let a = 0; a < 12; a++) expect(along(Math.cos(a / 4), Math.sin(a / 4))).toBeLessThanOrEqual(c.long + 1e-6);
    }
    expect(cloudOf([[5, 5]])).toMatchObject({ x: 5, y: 5, long: 0, short: 0 });
  });
  it('quân nhảy ổ: đúng bảng ở thiết kế, hội tụ về phân phối dừng, rút mẫu khớp bảng', () => {
    for (const r of JUMP) expect(r.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    const rows: number[][] = [];
    let p = [1, 0, 0];
    for (let i = 0; i < 4; i++) rows.push((p = jumpRow(p)));
    [[0.3, 0.6, 0.1], [0.16, 0.72, 0.12], [0.132, 0.744, 0.124], [0.1264, 0.7488, 0.1248]].forEach((want, i) => want.forEach((v, j) => expect(rows[i]![j]).toBeCloseTo(v, 6)));
    for (const s of [[0, 1, 0], [0, 0, 1]]) { let q = s; for (let i = 0; i < 30; i++) q = jumpRow(q); [0.125, 0.75, 0.125].forEach((v, j) => expect(q[j]).toBeCloseTo(v, 6)); }
    expect([0, 0.29, 0.31, 0.89, 0.91].map((r) => jumpFrom(0, r))).toEqual([0, 0, 1, 1, 2]);
  });
  it('chỗ chia đôi diện tích và tổng Riemann', () => {
    expect(quantile([1, 1, 1, 1], 10, 0.5)).toBeCloseTo(20, 9);
    expect(quantile([3, 1], 10, 0.5)).toBeCloseTo(20 / 3, 9);
    const cells = Array.from({ length: 16 }, (_, i) => (i * 7) % 5);
    for (const n of [4, 8, 16]) expect(riemann(cells, n).reduce((a, b) => a + b, 0) / n).toBeCloseTo(cells.reduce((a, b) => a + b, 0) / 16, 9);
  });
  it('chia mịn dần: luôn chừa ≥ 30 px trong vòng 90 px quanh người chơi', () => {
    const o = { rng: 3, aiRng: 0 };
    for (let k = 0; k < 600; k++) {
      const n = [4, 8, 16][k % 3]!;
      const x = 8 + nextRand(o, 'rng') * 464;
      const hot = Array.from({ length: n }, () => nextRand(o, 'rng') < 0.9);
      const out = openGap(hot, 480 / n, x, 90, 30);
      expect(hasGap(out, 480 / n, x, 90, 30)).toBe(true);
      out.forEach((v, i) => { if (v) expect(hot[i]).toBe(true); });
    }
  });
});

describe('trận trùm cuối', () => {
  it('mười hai phòng đúng thứ tự pha của tuyến', () => {
    for (const r of ROUTES) for (const i of [1, 2] as const) {
      const b = base.rooms[room(r, i)]?.boss;
      expect(b, `${r} ${i}`).toMatchObject({ bossId: FINAL_BOSS, tier: 'summit', phases: SUMMIT_PHASES[r].slice(i * 2 - 2, i * 2) });
      expect(b?.echo).toBe(i === 2 ? SUMMIT_PHASES[r][0] : undefined);
    }
    expect(new Set(Object.values(SUMMIT_PHASES).map((p) => p.join())).size).toBe(6);
  });
  it('17.400 máu; phòng I xong mà trùm không gục, phòng II thì gục; pha báo 1→2, 3→4', () => {
    const hp: number[] = [];
    for (const i of [1, 2] as const) {
      const s = story(room('B2', i), ['an', 'quang'], { seed: 3 });
      hp.push(boss(s.snapshot())!.maxHp!);
      const bot = makeStoryBot();
      const ev = play(s, 14000, bot);
      expect(s.result()?.outcome).toBe('win');
      expect(ev.flatMap((e) => (e.type === 'phase' ? [e.phase] : []))).toEqual(i === 1 ? [1, 2] : [3, 4]);
      expect(ev.some((e) => e.type === 'ko' && e.defId === FINAL_BOSS)).toBe(i === 2);
      expect(s.snapshot().telegraphs.filter((t) => t.signal !== 'sig.safe' && t.signal !== 'sig.objective')).toEqual([]);
    }
    expect(hp).toEqual([8800, 8600]);
  });
  it('tất định: cùng seed cùng hash ở mọi mức, khác seed khác hash', () => {
    const run = (seed: number, difficulty: Difficulty): number => { const s = story(room('C2', 2), ['an', 'linh'], { seed, difficulty }); play(s, 2500, makeStoryBot()); return s.hash(); };
    for (const d of LEVELS) expect(run(5, d)).toBe(run(5, d));
    expect(run(5, 'normal')).not.toBe(run(6, 'normal'));
  });
  it('mọi đòn báo trước đủ: ≥ 24 tick trước khi nổ, vùng xác suất và chỗ chia đôi khóa ≥ 36 tick', () => {
    for (const d of LEVELS) for (const ph of [['gd', 'dx'], ['xg', 'hoi']] as SummitPhase[][]) {
      const seen = new Map<number, number>();
      const s = lab(ph, 2, ['son', 'an'], d, 'gd');
      const bot = makeStoryBot();
      play(s, 7000, bot, (v) => {
        for (const t of v.telegraphs) {
          const live = t.ticksLeft === 0;
          if (!live) seen.set(t.id, (seen.get(t.id) ?? 0) + 1);
          else if (t.signal === 'sig.certain') expect(seen.get(t.id) ?? 0, `${d} certain`).toBeGreaterThanOrEqual(35);
          else expect(seen.get(t.id) ?? 0, `${d} ${t.signal}`).toBeGreaterThanOrEqual(MIN_WARN - 1);
        }
      });
      const D = withDifficulty(base, db, d);
      for (const m of Object.values(D.enemies['boss.tcc']!.moves)) expect(D.moves[m]!.startup).toBeGreaterThanOrEqual(MIN_WARN);
      expect(D.enemies['boss.tcc']!.params['hopLock']).toBe(36);
      expect(D.enemies['boss.tcc']!.params['nuaLock']).toBe(36);
    }
  });
  it('đứng yên chịu trận: mỗi đòn nhiều nhịp trúng tối đa một lần', () => {
    for (const ph of [['xg', 'gd'], ['hoi', 'dx']] as SummitPhase[][]) {
      const s = lab(ph, 4, ['son']);
      let acts = 0;
      let last = '';
      const hits: Record<string, number> = {};
      const starts: Record<string, number> = {};
      play(s, 4000, () => 0, (v, ev) => {
        const st = boss(v)?.state ?? '';
        if (st !== last) { last = st; if (st.startsWith('cast:')) { acts++; const k = `boss.tcc.${st.slice(5)}`; starts[k] = (starts[k] ?? 0) + 1; } }
        for (const e of ev) if (e.type === 'hit' && e.moveId.startsWith('boss.tcc.')) hits[e.moveId] = (hits[e.moveId] ?? 0) + 1;
      });
      expect(acts).toBeGreaterThan(1);
      for (const k of ['boss.tcc.chia_min', 'boss.tcc.hoi_tu', 'boss.tcc.o_gian', 'boss.tcc.nua_dien_tich']) expect(hits[k] ?? 0, k).toBeLessThanOrEqual(starts[k] ?? 0);
    }
  });
  it('đứng yên thì elip bé, chạy dài thì elip dài; đổi người xóa đám điểm', () => {
    const width = (input: (v: SimSnapshot, i: number) => number): number => {
      const s = lab(['dx', 'gd'], 1);
      let w = 0;
      play(s, 700, input, (v) => { for (const t of v.telegraphs) if (!w && t.shape === 'line' && t.signal === 'sig.strike') w = Math.hypot(t.x2! - t.x, t.y2! - t.y); });
      return w;
    };
    const still = width(() => 0);
    const wide = width((_v, i) => (i % 160 < 80 ? Btn.Right : Btn.Left));
    expect(still).toBeCloseTo(80, 0);
    expect(wide).toBeGreaterThan(still + 40);
    const s = lab(['dx', 'gd'], 1);
    const dots = (): number => s.snapshot().entities.filter((e) => e.defId === 'prop.tcc.diem').length;
    play(s, 130, () => 0);
    expect(dots()).toBeGreaterThan(8);
    play(s, 6, (_v, i) => (i === 0 ? Btn.Tag : 0));
    expect(dots()).toBeLessThanOrEqual(1);
  });
  it('lấp đủ hai ghế trống thì trùm hở, không lấp vẫn thắng được', () => {
    const s = lab(['xg', 'gd'], 1, ['quang', 'an'], 'easy');
    let filled = false;
    const seat = (v: SimSnapshot): EntityView | undefined => v.entities.filter((e) => e.defId === 'prop.xs.ghe_vang' && e.signal === 'sig.objective').sort((a, b) => a.x - b.x)[0];
    play(s, 2400, (v) => {
      const t = seat(v);
      const T = v.teams[0]!;
      const me = v.entities.find((e) => e.id === T.members[T.active]!.entityId);
      if (!t || !me) return 0;
      const dx = t.x + t.w / 2 - me.x - me.w / 2;
      return Math.abs(dx) < 8 ? Btn.Interact : dx < 0 ? Btn.Left : Btn.Right;
    }, (v, ev) => { if (ev.some((e) => e.type === 'cue' && e.cueId === 'cue.sim.tcc_open') && !v.entities.some((e) => e.defId === 'prop.xs.ghe_vang')) filled = true; });
    expect(filled).toBe(true);
  });
  it('đỡ cả ba nhát của pha Hội Tụ thì hở dài', () => {
    const s = lab(['hoi', 'gd'], 2, ['an']);
    let run = 0;
    let longest = 0;
    let parries = 0;
    // Chỉ né elip rồi đỡ, không đánh, để không lỡ nhịp vì đang ra đòn
    play(s, 2200, (v) => {
      const T = v.teams[0]!;
      const me = v.entities.find((e) => e.id === T.members[T.active]!.entityId)!;
      const b = boss(v)!;
      const face = b.x + b.w / 2 < me.x + me.w / 2 ? -1 : 1;
      const stab = v.telegraphs.find((t) => t.signal === 'sig.parryable');
      if (stab) return stab.ticksLeft <= 3 ? Btn.Guard : stab.ticksLeft < 10 && me.facing !== face ? (face < 0 ? Btn.Left : Btn.Right) : 0;
      return /^move:move\.tcc.*active$/.test(b.state) ? Btn.Guard : 0;
    }, (v, ev) => { parries += ev.filter((e) => e.type === 'parry').length; run = boss(v)?.state === 'open' ? run + 1 : 0; longest = Math.max(longest, run); });
    expect(parries).toBeGreaterThanOrEqual(3);
    expect(longest).toBeGreaterThan(200);
  });
});

describe('cân bằng trùm cuối', () => {
  it('bot giỏi và bot chậm, 4 mức × 2 phòng × 16 seed', () => {
    // Đo 32 seed cả mười hai phòng: bot chậm 81–100% ở Vừa sức, 25–81% ở Thử thách, 0% ở Nghịch lý; bot giỏi 50–91% ở Nghịch lý.
    // Mười sáu seed thì một trận là 6 điểm, nên trần sàn ở đây nới hơn dải đo khoảng hai trận.
    const mean = [0, 0, 0, 0];
    for (const i of [1, 2] as const) {
      const r = room('B2', i);
      const t = Object.fromEntries((['good', 'slow'] as const).map((who) => [who, LEVELS.map((d) => trial(db, r, d, who, 16))]));
      for (const who of ['good', 'slow']) console.log(`${who} ${r}: ` + t[who]!.map((x, k) => `${LEVELS[k]} ${Math.round(x.win * 100)}% ${x.seconds}s`).join(' | '));
      expect(t['slow']![0]!.win).toBeGreaterThanOrEqual(0.95);
      expect(t['slow']![1]!.win).toBeGreaterThanOrEqual(0.75);
      t['slow']!.forEach((x, k) => { mean[k]! += x.win / 2; });
      for (const k of [0, 1, 2]) expect(t['good']![k]!.win).toBe(1);
      expect(t['good']![3]!.win).toBeGreaterThanOrEqual(0.5);
      expect(t['good']![3]!.win).toBeLessThan(1);
    }
    expect(mean[2]).toBeGreaterThanOrEqual(0.3);
    expect(mean[2]).toBeLessThanOrEqual(0.85);
    expect(mean[1]! - mean[2]!).toBeGreaterThan(0.1);
    expect(mean[3]).toBeLessThanOrEqual(0.3);
  }, 240_000);
  it('An đi một mình qua được cả sáu thứ tự pha ở Nhẹ nhàng và Vừa sức', () => {
    for (const r of ROUTES) for (const i of [1, 2] as const) for (const d of ['easy', 'normal'] as const) expect(trial(db, room(r, i), d, 'good', 2, ['an']).win, `${r} ${i} ${d}`).toBe(1);
  }, 240_000);
  it('đi một mình không khó hơn đi hai người quá 15 điểm (Thử thách, bot chậm, trung bình tuyến C)', () => {
    const avg = (members: string[]): number => (['C1', 'C2'] as const).flatMap((r) => ([1, 2] as const).map((i) => trial(db, room(r, i), 'hard', 'slow', 16, members).win)).reduce((a, x) => a + x / 4, 0);
    const [duo, solo] = [avg(['an', 'quang']), avg(['an'])];
    console.log(`tuyến C, Thử thách, bot chậm: hai người ${Math.round(duo * 100)}% | một mình ${Math.round(solo * 100)}%`);
    expect(duo - solo).toBeLessThanOrEqual(0.15);
  }, 240_000);
});
