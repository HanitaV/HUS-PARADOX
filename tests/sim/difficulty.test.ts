import { describe, expect, it } from 'vitest';
import { createSim, difficultyFile, loadDefs, makeStoryBot, MIN_WARN, withDifficulty } from '../../src/sim';
import type { ContentDb } from '../../src/contract/content';
import type { Difficulty } from '../../src/contract/sim';
import { db, duel, story } from './util';
import { duelTrial, LEVELS, trial } from './difficulty_util';

const base = loadDefs(db).defs;
const at = (d: Difficulty) => withDifficulty(base, db, d);
const ROOMS = ['room.a.kho_diem', 'room.a1.xs_xe_sach', 'room.b1.xs_cuoi'] as const; // thường, chạm trán, trùm cuối
const pct = (x: number): string => `${Math.round(x * 100)}%`;

describe('mức độ khó', () => {
  it('normal = không khai báo = Defs gốc; hash giống nhau, mức khác thì khác', () => {
    expect(at('normal')).toBe(base);
    const L = difficultyFile(db).levels.normal;
    expect([L.taken, L.enemyHp, L.bossHp, L.warn, L.zoneDensity]).toEqual([1, 1, 1, 1, 1]);
    expect([L.parryWindow, L.attackTokens]).toEqual([base.rules.guard.parryWindow, base.rules.enemy.attackTokens]);
    expect(L.params).toBeUndefined();
    const play = (difficulty?: Difficulty): number => {
      const s = createSim({ mode: 'story', seed: 4, roomId: 'room.a1.gt_muc_luc', teams: [{ control: 'p1', members: ['an', 'quang'] }], difficulty }, db);
      const bot = makeStoryBot();
      for (let i = 0; i < 900; i++) s.step([bot(s.snapshot())]);
      return s.hash();
    };
    expect(play('normal')).toBe(play());
    expect(new Set(LEVELS.map(play)).size).toBe(4);
    expect(play('paradox')).toBe(play('paradox'));
  });
  it('báo trước không bao giờ dưới 24 tick, mức càng cao càng ngắn', () => {
    for (const d of LEVELS) {
      const D = at(d);
      for (const m of Object.values(D.moves)) if ((m.kind as string) === 'enemy') {
        expect(m.startup, `${d} ${m.id}`).toBeGreaterThanOrEqual(MIN_WARN);
        expect(m.total).toBe(m.startup + m.active + m.recovery);
        for (const x of m.motion) expect(x.at).toBeLessThan(m.total);
      }
      for (const e of Object.values(D.enemies)) for (const [k, v] of Object.entries(e.params)) if (/Warn$/.test(k) && v > 3) expect(v, `${d} ${e.id}.${k}`).toBeGreaterThanOrEqual(MIN_WARN);
    }
    const s = LEVELS.map((d) => at(d).moves['move.khu_gauss.swipe']!.startup);
    expect([...s].sort((a, b) => b - a)).toEqual(s);
    expect(new Set(s).size).toBe(4);
  });
  it('chỉ đổi số liệu địch và luật chung: chiêu người chơi, phòng, dụng cụ, khu giữ nguyên', () => {
    for (const d of LEVELS) {
      const D = at(d);
      for (const k of ['fighters', 'rooms', 'objects', 'upgrades', 'reactions', 'zones', 'chunks', 'tools', 'unlocks', 'objectives'] as const) expect(D[k]).toBe(base[k]);
      for (const m of Object.values(base.moves)) if ((m.kind as string) !== 'enemy') expect(D.moves[m.id]).toBe(m);
    }
  });
  it('hard/paradox: trùm chạm trán lộ bài pha 2 sớm, easy/normal thì không', () => {
    for (const d of LEVELS) {
      const s = createSim({ mode: 'story', seed: 2, roomId: 'room.a1.gt_muc_luc', teams: [{ control: 'p1', members: ['an', 'quang'] }], difficulty: d }, db);
      const bot = makeStoryBot();
      let phase = false;
      while (!s.result() && s.tick < 12000) { s.step([bot(s.snapshot())]); phase ||= s.drainEvents().some((e) => e.type === 'phase'); }
      expect(phase, d).toBe(d === 'hard' || d === 'paradox');
    }
  });
  it('khu rộng: mật độ địch theo mức, bố cục không đổi', () => {
    const run = (difficulty: Difficulty) => {
      const s = createSim({ mode: 'story', seed: 1, roomId: 'room.a.zone_luu_tru', teams: [{ control: 'p1', members: ['an', 'son'] }], zone: { layoutSeed: 5 }, difficulty }, db);
      const ids = new Set<number>();
      const bot = makeStoryBot({ prefer: 'phong_doc' });
      while (!s.result() && s.tick < 4000) { const v = s.snapshot(); for (const e of v.entities) if (e.kind === 'enemy') ids.add(e.id); s.step([bot(v)]); }
      return { n: ids.size, cells: s.snapshot().zone!.cells.map((c) => [c.cx, c.cy]) };
    };
    const [e, n, , p] = LEVELS.map(run);
    expect(e!.n).toBeLessThanOrEqual(n!.n);
    expect(p!.n).toBeGreaterThan(n!.n);
    expect(p!.cells).toEqual(n!.cells);
  });
  it('đấu tay đôi: mức khó không đổi máu/luật, chỉ đổi máy; tỷ lệ thắng giảm dần', () => {
    const s = createSim({ mode: 'duel', seed: 1, roomId: 'arena.t1_san_thuong', teams: [{ control: 'p1', members: ['an', 'quang'] }, { control: 'p2', members: ['linh', 'son'] }], difficulty: 'hard' }, db);
    const t = duel(['an', 'quang'], ['linh', 'son']);
    for (let i = 0; i < 300; i++) { s.step([1 << (i % 11), 1 << (i % 7)]); t.step([1 << (i % 11), 1 << (i % 7)]); }
    expect(s.hash()).toBe(t.hash()); // hai người chơi: không có gì khác
    const r = (['easy', 'normal', 'hard'] as const).map((d) => duelTrial(db, d, 24));
    console.log('đấu máy (người chơi tầm trung): ' + r.map((x, i) => `${['easy', 'normal', 'hard'][i]} thắng ${pct(x.win)} ${x.seconds}s`).join(' | '));
    expect(r[0]!.win).toBeGreaterThan(r[1]!.win);
    expect(r[1]!.win).toBeGreaterThan(r[2]!.win);
  }, 120_000);
  it('thiếu tệp hoặc mức lạ thì báo lỗi', () => {
    const files = { ...db.files };
    delete files['content/combat/difficulty.json'];
    const using: ContentDb = { files };
    expect(() => story('room.a.kho_diem', ['an'], {}, using)).toThrow(/difficulty/);
    expect(() => at('x' as Difficulty)).toThrow(/unknown difficulty/);
  });
});

describe('bảng cân bằng', () => {
  it('4 mức × 3 phòng × 8 seed, bot giỏi và bot chậm', () => {
    const t = Object.fromEntries((['good', 'slow'] as const).map((who) => [who, ROOMS.map((r) => LEVELS.map((d) => trial(db, r, d, who, 8)))]));
    for (const who of ['good', 'slow']) ROOMS.forEach((r, i) => console.log(`${who} ${r}: ` + t[who]![i]!.map((x, k) => `${LEVELS[k]} ${pct(x.win)} ${x.seconds}s`).join(' | ')));
    ROOMS.forEach((_, i) => {
      expect(t['slow']![i]![0]!.win).toBeGreaterThanOrEqual(0.9);
      for (const k of [0, 1]) expect(t['good']![i]![k]!.win).toBe(1);
      expect(t['good']![i]![3]!.win).toBeGreaterThan(0);
    });
    const last = t['slow']![2]!.map((x) => x.win);
    expect(last[1]).toBeGreaterThanOrEqual(0.7);
    // Đo 48 seed: normal 0,90–0,92, hard 0,46–0,52. Tám seed thì một trận đã là 12 điểm phần trăm, trần đặt ngay giá trị thật sẽ đỏ xanh theo may rủi
    const [normal, hard] = (['normal', 'hard'] as const).map((d) => trial(db, ROOMS[2]!, d, 'slow', 48).win) as [number, number];
    expect(hard).toBeLessThanOrEqual(0.6);
    expect(hard).toBeGreaterThanOrEqual(0.25);
    expect(normal).toBeGreaterThanOrEqual(0.75);
    expect(normal - hard).toBeGreaterThanOrEqual(0.25);
    expect(last[3]).toBeLessThan(0.25);
  }, 240_000);
  it('An một mình qua được mọi phòng truyện ở easy và normal', () => {
    const stuck: string[] = [];
    const main = Object.values(base.rooms).filter((r) => !r.testOnly && !/^(arena|room\.test)\./.test(r.id));
    for (const r of main) for (const d of ['easy', 'normal'] as const) if (trial(db, r.id, d, 'good', 2, ['an']).win === 0) stuck.push(`${r.id} ${d}`);
    expect(main.length).toBeGreaterThan(50);
    expect(stuck).toEqual([]);
  }, 240_000);
});
