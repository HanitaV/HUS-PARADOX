/** Bốn đấu sĩ trường bạn (chỉ ở Đối kháng): luật riêng trong docs/design/doi_khang_truong_ban.md §5–6. */
import { describe, expect, it } from 'vitest';
import type { ContentDb } from '../../src/contract/content';
import type { EntityView, Sim, SimEvent } from '../../src/contract/sim';
import type { EntityViewX } from '../../src/sim/snapshot';
import { createSim, loadDefs } from '../../src/sim';
import { Btn, close, db, duel, ent, rules, run } from './util';

const D = loadDefs(db).defs;
const GUESTS = ['kien', 'ngu', 'thu', 'giang'];
const rich: ContentDb = { files: { ...db.files, 'content/combat/rules.json': { ...rules, energy: { ...rules.energy, start: 100 } } } };
const vs = (id: string, foe = ['son', 'quang'], mate = 'an'): Sim => duel([id, mate], foe, {}, rich);
const press = (s: Sim, b: number, n: number, foe = 0): SimEvent[] => { s.step([b, foe]); return [...s.drainEvents(), ...run(s, n, 0, foe)]; };
const me = (s: Sim, t: 0 | 1): EntityViewX => ent(s, t) as EntityViewX;
const objs = (s: Sim, defId: string): EntityView[] => s.snapshot().entities.filter((e) => e.defId === defId);
const mid = (e: EntityView): number => e.x + e.w / 2;
const hits = (ev: SimEvent[], moveId: string) => ev.filter((e): e is Extract<SimEvent, { type: 'hit' }> => e.type === 'hit' && e.moveId === moveId && !e.blocked && e.damage > 0);

describe('mọi ô chiêu của bốn người', () => {
  for (const id of GUESTS) it(`${id}: chuỗi ba đòn, trên không, hai chiêu, tuyệt kỹ, hỗ trợ`, () => {
    const s = vs(id);
    close(s);
    const seen = new Set<string>();
    for (let i = 0; i < 90; i++) { s.step([i % 2 ? Btn.Attack : 0, 0]); for (const e of s.drainEvents()) if (e.type === 'hit') seen.add(e.moveId); }
    for (const k of ['attack', 'attack2', 'attack3']) expect([...seen]).toContain(`move.${id}.${k}`);
    const air = vs(id);
    run(air, 4, Btn.Jump);
    air.step([Btn.Attack, 0]);
    expect(ent(air, 0).state).toContain(`move:move.${id}.air`);
    for (const [slot, b] of [['skill1', Btn.Skill1], ['skill2', Btn.Skill2], ['ultimate', Btn.Ultimate]] as const) {
      if (id === 'thu' && slot === 'skill2') continue; // cần phiếu, thử riêng bên dưới
      const t = vs(id);
      close(t);
      t.step([b, 0]);
      expect(ent(t, 0).state, slot).toBe(`move:move.${id}.${slot}:startup`);
      run(t, 300);
      expect(ent(t, 0).state, slot).toBe('idle');
    }
    const u = vs(id);
    close(u);
    const before = me(u, 1).hp!;
    expect(hits(press(u, Btn.Ultimate, 160), `move.${id}.ultimate`).length).toBe(3);
    expect(before - me(u, 1).hp!).toBeGreaterThan(120);
    const a = vs('an', ['son', 'quang'], id);
    close(a);
    expect(hits(press(a, Btn.Assist, 60), `move.${id}.assist`).length).toBeGreaterThan(0);
  });
  it('không có trong danh sách rủ của Cốt truyện và đứng sau mười ba người cũ', () => {
    const list = (db.files['content/combat/fighters.json'] as { fighters: { id: string }[] }).fighters.map((f) => f.id);
    expect(list).toHaveLength(17);
    expect(list.slice(-4)).toEqual(GUESTS);
    for (const [p, f] of Object.entries(db.files)) if (/^content\/(story|rooms|zones)\//.test(p)) expect(JSON.stringify(f), p).not.toMatch(/"(rival|companion|recruit)[A-Za-z]*":\s*"(kien|ngu|thu|giang)"/);
  });
  it('tất định: cùng seed, cùng input thì cùng hash', () => {
    const play = (): string => {
      const s = createSim({ mode: 'duel', seed: 7, roomId: 'arena.t1_san_thuong', teams: [{ control: 'ai', members: ['kien', 'ngu'] }, { control: 'ai', members: ['thu', 'giang'] }], difficulty: 'normal' }, db);
      while (!s.result() && s.tick < 3000) { s.step([]); s.drainEvents(); }
      return `${s.tick}:${s.hash()}`;
    };
    expect(play()).toBe(play());
  });
});

describe('kiên: dây giữa mình và loa', () => {
  it('tối đa hai loa; đường báo ít nhất 8 tick rồi mới trúng người đứng giữa', () => {
    const s = vs('kien');
    close(s, 90);
    for (let i = 0; i < 3; i++) press(s, Btn.Skill1, 210);
    expect(objs(s, 'obj.kien_loa')).toHaveLength(2);
    const t = vs('kien');
    close(t, 30);
    press(t, Btn.Skill1, 30); // loa cắm sau lưng đối thủ
    t.step([Btn.Skill2, 0]);
    let warned = 0; let hitAt = -1;
    for (let i = 0; i < 40 && hitAt < 0; i++) {
      const w = t.snapshot().telegraphs.some((q) => q.shape === 'line' && q.signal === 'sig.zone' && q.ticksLeft > 0);
      if (w) warned++;
      t.step([0, 0]);
      if (hits(t.drainEvents(), 'move.kien.skill2').length) hitAt = i;
    }
    expect(warned).toBeGreaterThanOrEqual(8);
    expect(hitAt).toBeGreaterThan(0);
  });
  it('bị đánh lúc đường còn đang báo thì đường tắt', () => {
    const s = vs('kien', ['ngu', 'quang']);
    close(s, 30);
    press(s, Btn.Skill1, 30);
    s.step([Btn.Skill2, 0]);
    run(s, 2);
    s.step([0, Btn.Attack]);
    const ev = run(s, 40);
    expect(hits(ev, 'move.ngu.attack').length).toBeGreaterThan(0);
    expect(hits(ev, 'move.kien.skill2')).toHaveLength(0);
  });
  it('loa bị phá thì Cắm loa phải hồi lại từ đầu', () => {
    const s = vs('kien', ['son', 'quang']);
    close(s, 60);
    press(s, Btn.Skill1, 100);
    const before = me(s, 0).skills!.skill1.cd;
    for (let i = 0; i < 80 && objs(s, 'obj.kien_loa').length; i++) s.step([0, i % 12 ? 0 : Btn.Attack]);
    expect(objs(s, 'obj.kien_loa')).toHaveLength(0);
    expect(me(s, 0).skills!.skill1.cd).toBeGreaterThan(before);
  });
});

describe('ngữ: kẹp thẻ rồi đổi chỗ', () => {
  const carded = (guard = false): Sim => {
    const s = vs('ngu');
    close(s, 70);
    press(s, Btn.Skill1, 34, guard ? Btn.Guard : 0);
    return s;
  };
  it('đổi đúng chỗ, không gây choáng, không ra ngoài sân; đỡ được thì không dính thẻ', () => {
    const s = carded();
    expect(me(s, 1).carded).toBeGreaterThan(0);
    const [a, b] = [mid(me(s, 0)), mid(me(s, 1))];
    s.step([Btn.Skill1, 0]);
    expect(me(s, 0).state).toBe('move:move.ngu.swap:startup');
    const ev = run(s, 10);
    expect(ev.filter((e) => e.type === 'hit')).toHaveLength(0);
    expect(Math.abs(mid(me(s, 0)) - b)).toBeLessThan(6);
    expect(Math.abs(mid(me(s, 1)) - a)).toBeLessThan(6);
    expect(me(s, 1).state).toBe('idle');
    expect(me(s, 1).carded).toBeUndefined();
    expect(me(carded(true), 1).carded).toBeUndefined();
  });
  it('đánh trúng Ngữ thì thẻ rơi', () => {
    const s = carded();
    for (let i = 0; i < 120 && me(s, 1).carded; i++) s.step([Btn.Right, i % 14 ? 0 : Btn.Attack]);
    expect(me(s, 0).hp!).toBeLessThan(me(s, 0).maxHp!);
    expect(me(s, 1).carded).toBeUndefined();
  });
  it('Vế sau báo trước hơn 30 tick', () => {
    const s = vs('ngu');
    close(s, 26);
    s.step([Btn.Skill2, 0]);
    let first = -1; let at = -1;
    for (let i = 0; i < 80 && at < 0; i++) { s.step([0, 0]); if (first < 0 && objs(s, 'obj.ngu_clause').length) first = i; if (hits(s.drainEvents(), 'move.ngu.skill2').length) at = i; }
    expect(at - first).toBeGreaterThanOrEqual(30);
  });
});

describe('thư: phiếu và máu xám', () => {
  it('không có phiếu thì không vá; đỡ được thì có phiếu; vá không vượt phần xám', () => {
    const s = vs('thu', ['quang', 'son']);
    close(s);
    press(s, Btn.Skill2, 3);
    expect(me(s, 0).state).toBe('idle');
    for (let i = 0; i < 40; i++) s.step([0, i % 6 ? 0 : Btn.Attack]); // ăn vài đòn cho có máu xám
    run(s, 60);
    for (let i = 0; i < 150; i++) s.step([Btn.Guard, i % 10 ? 0 : Btn.Attack]);
    run(s, 30);
    const v = me(s, 0);
    expect(v.slips!.n).toBeGreaterThan(0);
    expect(v.grey!).toBeGreaterThan(0);
    press(s, Btn.Skill2, 20);
    expect(me(s, 0).hp! - v.hp!).toBeGreaterThan(0);
    expect(me(s, 0).hp! - v.hp!).toBeLessThanOrEqual(v.grey! + 1);
    expect(me(s, 0).slips!.n).toBe(0);
  });
  it('tờ can hứng đòn trước mặt, không hứng đòn kẹp', () => {
    const s = vs('thu', ['quang', 'son']);
    close(s);
    s.step([0, Btn.Attack]);
    run(s, 1);
    s.step([Btn.Skill1, 0]);
    run(s, 8);
    expect(me(s, 0).hp).toBe(me(s, 0).maxHp);
    expect(me(s, 0).slips!.n).toBe(1);
    const g = vs('thu', ['giang', 'son']);
    close(g);
    g.step([0, Btn.Skill1]);
    run(g, 12);
    g.step([Btn.Skill1, 0]);
    expect(hits(run(g, 16), 'move.giang.skill1')).toHaveLength(1);
  });
  it('Bọc giấy giảm nửa đúng một cú', () => {
    const take = (assist: boolean): number[] => {
      const s = duel(['an', 'thu'], ['quang', 'son'], {}, rich);
      close(s, 70);
      if (assist) press(s, Btn.Assist, 40); else run(s, 41);
      const ev: SimEvent[] = [];
      for (let i = 0; i < 120 && hits(ev, 'move.quang.attack').length < 2; i++) { s.step([0, Btn.Left | (i % 30 ? 0 : Btn.Attack)]); ev.push(...s.drainEvents()); }
      return hits(ev, 'move.quang.attack').map((h) => h.damage);
    };
    const [bare, wrap] = [take(false), take(true)];
    expect(wrap[0]! / bare[0]!).toBeCloseTo(0.5, 1);
    expect(wrap[1]!).toBeGreaterThan(wrap[0]! * 1.5);
  });
});

describe('giang: kẹp chặt', () => {
  const G = D.moves['move.giang.skill1']!;
  /** Đối thủ làm `foe(i)` ở tick i tính từ lúc bấm kẹp. */
  const grab = (foe: (i: number) => number): { ev: SimEvent[]; sig: number } => {
    const s = vs('giang');
    close(s);
    let sig = 0; const ev: SimEvent[] = [];
    for (let i = 0; i < 60; i++) {
      s.step([i === 0 ? Btn.Skill1 : 0, foe(i)]);
      ev.push(...s.drainEvents());
      if (s.snapshot().telegraphs.some((t) => t.signal === 'sig.unblockable' && t.style === 'hatch')) sig++;
    }
    return { ev, sig };
  };
  it('xuyên qua thế đỡ, có hình báo gạch chéo suốt lúc lấy đà', () => {
    expect(G.startup).toBeGreaterThanOrEqual(24);
    const r = grab(() => Btn.Guard);
    expect(hits(r.ev, 'move.giang.skill1')).toHaveLength(1);
    expect(r.sig).toBeGreaterThanOrEqual(22);
  });
  it('phản ứng ở tick 12 vẫn thoát bằng lăn, nhảy hoặc lùi', () => {
    for (const [name, f] of [['lăn', (i: number) => (i === 18 ? Btn.Dodge | Btn.Right : 0)], ['nhảy', (i: number) => (i >= 12 && i < 40 ? Btn.Jump : 0)], ['lùi', (i: number) => (i >= 12 ? Btn.Right : 0)]] as const) expect(hits(grab(f).ev, 'move.giang.skill1'), name).toHaveLength(0);
  });
  it('không nối được từ chuỗi đòn: người đang choáng thì trượt qua', () => {
    const s = vs('giang');
    close(s);
    const ev: SimEvent[] = [];
    for (let i = 0; i < 70; i++) { s.step([i === 0 || i === 14 ? Btn.Attack : i === 26 ? Btn.Skill1 : 0, i > 26 ? Btn.Right : 0]); ev.push(...s.drainEvents()); }
    expect(hits(ev, 'move.giang.attack').length).toBeGreaterThan(0);
    expect(hits(ev, 'move.giang.skill1')).toHaveLength(0);
  });
  it('đòn thường bị đỡ thì lên nấc, tối đa ba; kẹp dùng hết nấc', () => {
    const s = vs('giang');
    close(s);
    for (let i = 0; i < 100; i++) s.step([i % 2 ? Btn.Attack : 0, Btn.Guard]);
    expect(me(s, 0).torque!.n).toBeGreaterThan(0);
    expect(me(s, 0).torque!.n).toBeLessThanOrEqual(3);
  });
});
