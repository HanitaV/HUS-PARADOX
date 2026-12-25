import { describe, expect, it } from 'vitest';
import file from '../../content/combat/nhot.json';
import { dress, frac, keyOf, KINDS, less, makeQuestion, nextQuestion, same, type Frac, type Question, type TypeSpec } from '../../src/sim/ext/nhot_math';
import { solve } from '../../src/sim/ext/nhot_solve';
import { nextRand } from '../../src/sim/math';
import { boxOf, FIG, figureOf } from '../../src/render/nhot-figure';

const { types, bosses } = file.nhot as unknown as { types: Record<string, TypeSpec>; bosses: Record<string, { types: string[] }> };
const SEEDS = 10_000;
const stream = (seed: number) => { const o = { rng: seed ^ 0x2f6e2b1, aiRng: 0 }; return () => nextRand(o, 'rng'); };
const cases = Object.entries(types).flatMap(([type, s]) => Object.entries(s.ranges).map(([tier, ranges]) => ({ type, tier: Number(tier), ranges })));
const make = (seed: number, type: string, tier: number, wrongN: number): Question => {
  const r = stream(seed);
  for (let i = 0; i < 400; i++) { const q = makeQuestion(r, type, tier, types[type]!.ranges[tier]!, wrongN); if (q) return q; }
  throw new Error(`${type} ${tier}: no question for seed ${seed}`);
};
const num = (f: Frac): number => f[0] / f[1];

describe('Trang Riêng: bộ sinh đề', () => {
  it('đủ 18 mẫu của ba môn, mỗi trùm sáu mẫu', () => {
    expect(Object.keys(types).filter((t) => /^(gt|ds|xs)\./.test(t))).toHaveLength(18);
    for (const b of ['boss.gt', 'boss.ds', 'boss.xs'].map((id) => bosses[id]!)) { expect(b.types).toHaveLength(6); for (const t of b.types) expect(types[t]).toBeDefined(); }
  });

  it.each(cases)('$type bậc $tier: 10.000 seed, đáp án khớp cách tính thứ hai, mảnh khác nhau, có lỗi điển hình', ({ type, tier }) => {
    const wrongN = tier === 3 ? 3 : 2;
    const bad: string[] = [];
    for (let seed = 0; seed < SEEDS; seed++) {
      const q = make(seed, type, tier, wrongN);
      const second = solve(q);
      if (!same(second, q.answer)) bad.push(`${keyOf(q)}: ${q.answer} khác ${second}`);
      if (q.pieces.length !== wrongN + 1 || !same(q.pieces[q.right]!, q.answer)) bad.push(`${keyOf(q)}: mảnh đúng`);
      if (new Set(q.pieces.map(String)).size !== q.pieces.length) bad.push(`${keyOf(q)}: trùng mảnh ${q.pieces}`);
      if (q.pieces.some((p) => !p.every(Number.isInteger) || p[1] < 1 || String(frac(...p)) !== String(p) || Object.is(p[0], -0))) bad.push(`${keyOf(q)}: chưa tối giản ${q.pieces}`);
      if (!q.typical.length || q.typical.includes(q.right)) bad.push(`${keyOf(q)}: thiếu lỗi điển hình`);
      if (Math.max(...q.pieces.map((p) => Math.abs(p[0]))) > 999) bad.push(`${keyOf(q)}: số quá dài`);
    }
    expect(bad.slice(0, 5)).toEqual([]);
  }, 60_000);

  it('cùng dòng ngẫu nhiên thì cùng đề', () => {
    for (const { type, tier } of cases) for (let s = 0; s < 50; s++) expect(make(s, type, tier, 3)).toEqual(make(s, type, tier, 3));
  });

  const games = Object.entries(bosses).filter(([, b]) => b.types.length).flatMap(([boss, b]) => ([['1', [1], 2], ['2', [2], 2], ['23', [2, 3], 3], ['3', [3], 3]] as const).map(([name, tiers, wrongN]) => ({ boss, name, tiers, wrongN, types: b.types })));
  it.each(games)('$boss bậc $name: 12 đề liên tiếp không trùng; mẹo mù không quá 45%', ({ boss, name, tiers, wrongN, types: list }) => {
    const tricks: Record<string, (v: number[]) => number> = {
      'nhỏ nhất': (v) => v.indexOf(Math.min(...v)),
      'lớn nhất': (v) => v.indexOf(Math.max(...v)),
      'thứ hai từ dưới': (v) => v.indexOf([...v].sort((a, b) => a - b)[1]!),
      'trị tuyệt đối nhỏ nhất': (v) => { const a = v.map(Math.abs); return a.indexOf(Math.min(...a)); },
      'trị tuyệt đối lớn nhất': (v) => { const a = v.map(Math.abs); return a.indexOf(Math.max(...a)); },
      'chỗ ngoài cùng bên trái': () => 0,
    };
    const won: Record<string, number> = {};
    let n = 0;
    for (let seed = 0; seed < 3000; seed++) {
      const r = stream(seed);
      const bag: string[] = [];
      const seen: string[] = [];
      const keys = new Set<string>();
      for (let i = 0; i < 12; i++) {
        const q = nextQuestion(r, types, list, tiers, wrongN, bag, seen);
        keys.add(keyOf(q));
        n++;
        const v = q.pieces.map(num);
        for (const [k, f] of Object.entries(tricks)) won[k] = (won[k] ?? 0) + Number(f(v) === q.right);
      }
      expect(keys.size, `seed ${seed}`).toBe(12);
    }
    const rate = Object.fromEntries(Object.entries(won).map(([k, v]) => [k, Math.round((v / n) * 1000) / 10]));
    console.log(boss, name, JSON.stringify(rate));
    for (const [k, v] of Object.entries(rate)) expect(v, k).toBeLessThanOrEqual(45);
  }, 60_000);

  describe('toàn miền tham số', () => {
    /** Mọi bộ tham số mà bộ sinh có thể rút: chạy `gen` như một cây lựa chọn. */
    function* domain(type: string, ranges: TypeSpec['ranges'][string]): Generator<number[]> {
      const pick: number[] = [];
      for (;;) {
        const size: number[] = [];
        const p = KINDS[type]!.gen((n) => { const [lo, hi, st = 1] = ranges![n]!; const i = size.length; size.push(Math.floor((hi - lo) / st) + 1); pick[i] ??= 0; return lo + st * pick[i]!; });
        if (p) yield p;
        pick.length = size.length;
        while (pick.length && pick.at(-1)! + 1 >= size[pick.length - 1]!) pick.pop();
        if (!pick.length) return;
        pick[pick.length - 1]!++;
      }
    }
    /** Miền quá lớn thì lấy cách quãng đều, bước lẻ để không khớp chu kỳ của miền. */
    const params = (type: string, tier: number, cap = 40_000): number[][] => {
      const all = new Map<string, number[]>();
      let n = 0;
      for (const p of domain(type, types[type]!.ranges[tier]!)) { if (n++ > 400_000) break; all.set(p.join(), p); }
      const list = [...all.values()];
      const by = Math.ceil(list.length / cap) | 1;
      return list.filter((_, i) => i % by === 0);
    };
    it.each(cases)('$type bậc $tier: hai cách tính khớp; hình nằm trọn trong khung; mảnh sai cùng kiểu và cùng dấu với mảnh đúng', ({ type, tier }) => {
      const bad: string[] = [];
      const wrongN = tier === 3 ? 3 : 2;
      const r = stream(tier);
      let made = 0;
      for (const p of params(type, tier)) {
        const q0 = { type, params: p };
        const a = KINDS[type]!.solve(p);
        if (!same(a, solve(q0))) bad.push(`${type} ${p}: ${a} khác ${solve(q0)}`);
        for (const done of [false, true]) {
          const f = figureOf(q0, done);
          if (!f?.marks.length) { bad.push(`${type} ${p}: không có hình`); continue; }
          for (const m of f.marks) {
            if (m.k === 'seg' && m.guide) continue;
            const [x0, y0, x1, y1] = boxOf(m);
            if (!(x0 >= FIG.x - FIG.w - 1 && x1 <= FIG.x + FIG.w + 1 && y0 >= FIG.y - FIG.h - 1 && y1 <= FIG.y + FIG.h + 1)) { bad.push(`${type} ${p} ${done ? 'xong' : 'chưa'}: ${m.k} [${[x0, y0, x1, y1].map(Math.round)}] ngoài khung`); break; }
          }
        }
        for (let i = 0; i < 3; i++) {
          const q = dress(r, type, p, tier, wrongN);
          if (!q) continue;
          made++;
          const wrong = q.pieces.filter((_, k) => k !== q.right);
          if (wrong.some((f) => (f[1] === 1) !== (a[1] === 1))) bad.push(`${type} ${p}: ${q.pieces} lẫn số nguyên với phân số`);
          const sign = Math.sign(a[0]);
          if (wrong.some((f) => Math.sign(f[0]) === -sign) && !wrong.some((f) => Math.sign(f[0]) === sign)) bad.push(`${type} ${p}: ${q.pieces} chỉ mảnh đúng mang dấu ấy`);
        }
      }
      expect(bad.slice(0, 5)).toEqual([]);
      expect(made).toBeGreaterThan(0);
    }, 120_000);
    it('vuông góc và suy biến: bậc nào đáp án cũng có cả hai dấu, "chọn mảnh âm" hay "chọn mảnh dương" không quá 45%', () => {
      for (const type of ['ds.vuong_goc', 'ds.suy_bien']) for (const tier of [1, 2, 3]) {
        const ans = params(type, tier).map((p) => Math.sign(KINDS[type]!.solve(p)[0]));
        const neg = ans.filter((x) => x < 0).length / ans.length;
        expect(neg, `${type} ${tier}`).toBeGreaterThan(0.35);
        expect(neg, `${type} ${tier}`).toBeLessThan(0.65);
        const won = { am: 0, duong: 0 };
        for (let s = 0; s < 3000; s++) {
          const q = make(s, type, tier, tier === 3 ? 3 : 2);
          const v = q.pieces.map(num);
          const at = (sg: number): number => { const m = v.filter((x) => Math.sign(x) === sg).length; return m ? (Math.sign(v[q.right]!) === sg ? 1 / m : 0) : 1 / v.length; };
          won.am += at(-1); won.duong += at(1);
        }
        for (const [k, x] of Object.entries(won)) expect(x / 3000, `${type} ${tier} ${k}`).toBeLessThan(0.45);
      }
    });
    it('chọn nhóm: bậc 3 khó hơn bậc 2 (thêm điều kiện, số lớn hơn)', () => {
      const [two, three] = [2, 3].map((t) => params('xs.to_hop', t));
      const vals = (l: number[][]): number[] => l.map((p) => num(KINDS['xs.to_hop']!.solve(p))).sort((a, b) => a - b);
      const mid = (v: number[]): number => v[v.length >> 1]!;
      expect(two!.every((p) => p[0] === 1)).toBe(true);
      expect(three!.every((p) => p[0] === 2)).toBe(true);
      expect(mid(vals(three!))).toBeGreaterThan(mid(vals(two!)));
    });
    it('hình không lộ đáp số khi chưa nộp: nét chưa nộp không có hạt hay mũi tên của đáp án', () => {
      const tips = (type: string, p: number[], done: boolean): number => figureOf({ type, params: p }, done)!.marks.filter((m) => m.k === 'tip' || m.k === 'bead').length;
      for (const [t, p] of [['ds.vuong_goc', [2, 3, 4]], ['ds.nhan', [1, 2, 3, 1, 2, 1]], ['gt.cuc_tri', [1, 3, 0]], ['xs.rut_hai', [2, 5, 3]]] as [string, number[]][]) expect(tips(t, p, false), t).toBeLessThan(tips(t, p, true));
    });
  });

  it('so sánh phân số không qua số thực', () => {
    expect(less([1, 3], [2, 5])).toBe(true);
    expect(less([-1, 2], [-2, 3])).toBe(false);
    expect(frac(-4, -6)).toEqual([2, 3]);
    expect(frac(0, 5)).toEqual([0, 1]);
  });
});
