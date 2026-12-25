import { describe, expect, it } from 'vitest';
import { validateCombatContent } from '../../src/sim';
import { dsqrt, turnSin } from '../../src/sim/math';
import { Btn, close, db, duel, ent, moves, rules, run, story, until } from './util';

/** Input giả ngẫu nhiên nhưng cố định cho test (LCG), không dính Math.random. */
function script(seed: number, n: number): [number, number][] {
  let x = seed;
  const next = (): number => (x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff) >> 8;
  let a = 0;
  let b = 0;
  return Array.from({ length: n }, (_, i) => {
    if (i % 7 === 0) a = next() & 0x3fff;
    if (i % 9 === 0) b = next() & 0x3fff;
    return [a, b];
  });
}

describe('nội dung', () => {
  it('combat hợp lệ (bỏ qua lỗi thuộc phòng của writer)', () => {
    expect(validateCombatContent(db).filter((e) => !/^room (?!room\.test)/.test(e))).toEqual([]);
  });
  it('mã sim không dùng nguồn bất định', async () => {
    const src = import.meta.glob('/src/sim/**/*.ts', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
    expect(Object.keys(src).length).toBeGreaterThan(15);
    for (const [p, raw] of Object.entries(src)) {
      const code = raw.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(code, p).not.toMatch(/Math\.(random|sin|cos|tan|atan2?|pow|sqrt|exp|log|hypot)|\bDate\b|performance\.|\*\*/);
    }
  });
  it('dsqrt và turnSin đủ chính xác', () => {
    for (const v of [0.01, 1, 2, 144, 98765.4]) expect(Math.abs(dsqrt(v) - Math.sqrt(v))).toBeLessThan(1e-9 * Math.max(1, v));
    for (let t = 0; t < 1; t += 0.05) expect(Math.abs(turnSin(t) - Math.sin(t * 2 * Math.PI))).toBeLessThan(0.002);
  });
});

describe('tất định', () => {
  it.each([1, 99])('cùng seed + input ⇒ cùng chuỗi hash (seed %i)', (seed) => {
    const inp = script(seed, 2400);
    const go = (): number[] => {
      const s = duel(['an', 'linh'], ['quang', 'son'], { seed });
      return inp.map((i) => { s.step(i); return s.hash(); });
    };
    const a = go();
    expect(go()).toEqual(a);
    expect(new Set(a).size).toBeGreaterThan(2300);
  });
  it('snapshot/drainEvents không đổi hash', () => {
    const s = duel(['an', 'linh'], ['quang', 'son']);
    run(s, 50, Btn.Right);
    const h = s.hash();
    s.snapshot(); s.drainEvents(); s.snapshot();
    expect(s.hash()).toBe(h);
  });
  it('khác seed cho phòng khác nhưng vẫn hợp lệ', () => {
    const hs = [1, 2, 3, 4].map((seed) => { const s = story('room.test.defeat', ['an', 'son'], { seed }); run(s, 200, Btn.Right); return s.hash(); });
    expect(new Set(hs).size).toBe(4);
  });
  it('replay qua JSON cho đúng checkpoint mỗi 60 tick', () => {
    const inp = script(7, 1200);
    const s1 = story('room.test.defeat', ['linh', 'son'], { seed: 5 });
    const cp: number[] = [];
    inp.forEach((i, k) => { s1.step(i); if (k % 60 === 59) cp.push(s1.hash()); });
    const rep = JSON.parse(JSON.stringify({ inputs: inp, checkpoints: cp })) as { inputs: [number, number][]; checkpoints: number[] };
    const s2 = story('room.test.defeat', ['linh', 'son'], { seed: 5 });
    rep.inputs.forEach((i, k) => { s2.step(i); if (k % 60 === 59) expect(s2.hash()).toBe(rep.checkpoints[(k - 59) / 60]); });
  });
});

describe('di chuyển', () => {
  it('nhả nút sớm thì nhảy thấp hơn', () => {
    const peak = (hold: number): number => {
      const s = duel(['an', 'linh'], ['quang', 'son']);
      const y0 = ent(s, 0).y;
      let top = y0;
      for (let i = 0; i < 60; i++) { s.step([i < hold ? Btn.Jump : 0, 0]); top = Math.min(top, ent(s, 0).y); }
      return y0 - top;
    };
    expect(peak(40)).toBeGreaterThan(50);
    expect(peak(3)).toBeLessThan(peak(40) * 0.6);
  });
  it('coyote time: rời mép vài tick vẫn nhảy được', () => {
    const tryJump = (delay: number): boolean => {
      const s = duel(['an', 'linh'], ['quang', 'son']);
      // leo lên nền trái (x 72..160) rồi đi ra mép phải
      for (let i = 0; i < 200 && !(ent(s, 0).x < 120); i++) s.step([Btn.Left, 0]);
      for (let i = 0; i < 40; i++) s.step([Btn.Jump, 0]);
      expect(ent(s, 0).y + ent(s, 0).h).toBeLessThan(200);
      for (let i = 0; i < 200 && ent(s, 0).y + ent(s, 0).h < 190.5 && ent(s, 0).state !== 'fall'; i++) s.step([Btn.Right, 0]);
      run(s, delay, Btn.Right);
      const y = ent(s, 0).y;
      s.step([Btn.Right | Btn.Jump, 0]);
      return ent(s, 0).y < y;
    };
    expect(tryJump(2)).toBe(true);
    expect(tryJump(12)).toBe(false);
  });
  it('jump buffer: bấm trước khi chạm đất vẫn nhảy', () => {
    const s = duel(['an', 'linh'], ['quang', 'son']);
    run(s, 3, Btn.Jump);
    let land = 0;
    for (let i = 1; i < 90 && !land; i++) { s.step([0, 0]); if (s.drainEvents().some((e) => e.type === 'cue' && e.cueId === 'cue.sim.land')) land = i; }
    const s2 = duel(['an', 'linh'], ['quang', 'son']);
    run(s2, 3, Btn.Jump);
    run(s2, land - 3);
    run(s2, 12, Btn.Jump);
    expect(ent(s2, 0).y).toBeLessThan(ent(s, 0).y - 10);
  });
});

describe('frame data', () => {
  it.each(['an', 'quang', 'son'])('%s: đòn trúng đúng tick startup, chiêu dài đúng tổng', (id) => {
    const mv = moves[`move.${id}.attack`]!;
    const s = duel([id, 'linh'], ['an', 'linh'].includes(id) ? ['quang', 'son'] : ['an', 'linh']);
    close(s, 28);
    s.step([Btn.Attack, 0]);
    const t0 = s.tick;
    expect(ent(s, 0).state).toBe(`move:move.${id}.attack:startup`);
    s.drainEvents();
    const hit = until(s, 40, (e) => e.type === 'hit');
    expect(hit && hit.tick - t0).toBe(mv.startup);
    // đánh hụt: không hitstop nên tổng đúng bằng dữ liệu
    const w = duel([id, 'linh'], ['an', 'son'].includes(id) ? ['quang', 'linh'] : ['an', 'linh']);
    w.step([Btn.Attack, 0]);
    let n = 1;
    while (ent(w, 0).state.startsWith('move:')) { w.step([0, 0]); n++; if (n > 200) break; }
    expect(n - 1).toBe(mv.startup + mv.active + mv.recovery);
  });
  it('input buffer 6 tick và chuỗi ba đòn', () => {
    const s = duel(['an', 'linh'], ['son', 'quang']);
    close(s);
    const seen = new Set<string>();
    for (let i = 0; i < 90; i++) { s.step([i % 6 < 3 ? Btn.Attack : 0, 0]); seen.add(ent(s, 0).state.split(':')[1] ?? ''); }
    expect([...seen]).toEqual(expect.arrayContaining(['move.an.attack', 'move.an.attack2', 'move.an.attack3']));
  });
  it('normal → skill khi chạm, không được khi đánh hụt', () => {
    const go = (near: boolean): string => {
      const s = duel(['quang', 'linh'], ['son', 'an']);
      if (near) close(s);
      s.step([Btn.Attack, 0]);
      run(s, 11);
      s.step([Btn.Skill1, 0]);
      run(s, 5);
      return ent(s, 0).state;
    };
    expect(go(true)).toContain('move.quang.skill1');
    expect(go(false)).toContain('move.quang.attack');
  });
});

describe('phòng thủ', () => {
  /** Đội 1 (Sơn) đánh đội 0; `act` nhận số tick còn lại tới lúc trúng. */
  function defend(act: (left: number) => number, attacker = 'son'): { ev: ReturnType<typeof run>; s: ReturnType<typeof duel>; hp0: number } {
    const s = duel(['an', 'quang'], [attacker, 'linh']);
    close(s);
    const hp0 = ent(s, 0).hp!;
    const S = moves[`move.${attacker}.attack`]!.startup;
    const ev = [] as ReturnType<typeof run>;
    for (let i = 0; i <= S + 30; i++) { s.step([act(S - i), i === 0 ? Btn.Attack : 0]); ev.push(...s.drainEvents()); }
    return { ev, s, hp0 };
  }
  it('né: i-frame bỏ qua đòn, có né hoàn hảo; né sớm quá thì trúng', () => {
    // Né ngược hướng vẫn ở trong hộp đòn đủ lâu; kiểm bằng sự kiện
    const good = defend((l) => (l === 3 ? Btn.Dodge | Btn.Right : 0));
    expect(good.ev.some((e) => e.type === 'dodge' && e.perfect)).toBe(true);
    expect(good.ev.some((e) => e.type === 'hit')).toBe(false);
    const none = defend(() => 0);
    expect(none.ev.some((e) => e.type === 'hit' && !e.blocked)).toBe(true);
  });
  it('đỡ giữ: chỉ mất chip, có blocked', () => {
    const r = defend((l) => (l <= 9 ? Btn.Guard : 0));
    const h = r.ev.find((e) => e.type === 'hit');
    expect(h && h.type === 'hit' && h.blocked).toBe(true);
    expect(r.hp0 - ent(r.s, 0).hp!).toBeLessThanOrEqual(6);
  });
  it('đỡ đúng lúc: không mất máu, địch choáng, hồi năng lượng', () => {
    const r = defend((l) => (l <= 4 && l > -6 ? Btn.Guard : 0));
    expect(r.ev.some((e) => e.type === 'parry')).toBe(true);
    expect(ent(r.s, 0).hp).toBe(r.hp0);
    expect(r.s.snapshot().teams[0]!.energy).toBe(rules.energy.start + rules.guard.parryEnergy);
  });
  it('cửa sổ đỡ đúng lúc rộng đúng parryWindow tick', () => {
    const W = rules.guard.parryWindow as number;
    const ok = (lead: number): boolean => defend((l) => (l <= lead ? Btn.Guard : 0)).ev.some((e) => e.type === 'parry');
    expect(ok(W - 1)).toBe(true);
    expect(ok(W)).toBe(false);
  });
  it('spam nút đỡ bị khoá cửa sổ parry', () => {
    // bấm ở 8 rồi bấm lại ở 2: lần hai nằm trong parryLockout
    const r = defend((l) => (l === 8 || l <= 0 ? Btn.Guard : 0));
    expect(r.ev.some((e) => e.type === 'parry')).toBe(false);
  });
});
