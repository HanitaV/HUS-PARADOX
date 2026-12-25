import { describe, expect, it } from 'vitest';
import type { ContentDb } from '../../src/contract/content';
import type { Sim, SimEvent } from '../../src/contract/sim';
import type { EntityViewX } from '../../src/sim/snapshot';
import { SHEETS } from '../../src/sim/fighters/dat';
import { Btn, close, db, duel, ent, rules, run, story } from './util';
import { trial } from './difficulty_util';

const rich: ContentDb = { files: { ...db.files, 'content/combat/rules.json': { ...rules, energy: { ...rules.energy, start: 100 } } } };
const vs = (foe = ['son', 'quang'], mate = 'an'): Sim => duel(['dat', mate], foe, {}, rich);
const me = (s: Sim): EntityViewX => ent(s, 0) as EntityViewX;
const press = (s: Sim, b: number, n: number, foe = 0): SimEvent[] => { s.step([b, foe]); return [...s.drainEvents(), ...run(s, n, 0, foe)]; };
const hits = (ev: SimEvent[], id?: string) => ev.flatMap((e) => (e.type === 'hit' && !e.blocked && e.damage > 0 && (id ? e.moveId === id : e.moveId.startsWith('move.dat.')) ? [e] : []));
/** Rút lại ngay mỗi khi còn mạch. */
function route(s: Sim, ticks = 200): SimEvent[] {
  const ev: SimEvent[] = [];
  for (let i = 0; i < ticks; i++) { s.step([i % 2 === 0 && (i === 0 || me(s).sheets!.flow > 0) ? Btn.Skill1 : 0, 0]); ev.push(...s.drainEvents()); }
  return ev;
}

describe('Đạt: rút nháp bốn môn', () => {
  it('rút theo thứ tự Toán, Lý, Hóa, Sinh rồi quay lại; snapshot cho thấy trước môn kế', () => {
    const s = vs();
    for (let i = 0; i < 5; i++) {
      expect(me(s).sheets!.next).toBe(i % 4);
      s.step([Btn.Skill1, 0]);
      expect(me(s).state).toBe(`move:${SHEETS[i % 4]}:startup`);
      run(s, 260);
    }
    expect(me(s).sheets!.marks).toEqual([1, 1, 1, 1]);
  });
  it('trúng thì nối được trọn bốn tờ, tờ sau mạnh hơn, và chỉ một mạch', () => {
    const s = vs();
    close(s);
    const got = hits(route(s));
    expect(got.map((h) => h.moveId)).toEqual(SHEETS);
    expect(me(s).sheets).toMatchObject({ marks: [2, 2, 2, 2], chain: 3, flow: 0 });
    expect(me(s).meter).toBe(1);
  });
  it('trượt thì phải chờ gần trọn hồi chiêu; trúng thì chờ ngắn hơn hẳn', () => {
    const wait = (near: boolean): number => {
      const s = vs();
      if (near) close(s);
      press(s, Btn.Skill1, 30);
      run(s, 40); // hết mạch
      let n = 70;
      while (n < 400 && !me(s).state.startsWith('move:')) { s.step([n % 2 ? Btn.Skill1 : 0, 0]); n++; }
      return n;
    };
    expect(wait(false)).toBeGreaterThan(wait(true) + 90);
  });
  it('Lật trang cất một môn như tờ gạch và cho rút lại sớm sau khi trượt', () => {
    const s = vs();
    press(s, Btn.Skill1, 40);
    press(s, Btn.Skill2, 30);
    expect(me(s).sheets).toMatchObject({ next: 2, marks: [1, 1, 0, 0] });
    run(s, 60);
    s.step([Btn.Skill1, 0]);
    expect(me(s).state).toContain('move.dat.hoa');
  });
  it('Lật trang xuyên đòn thì mở mạch và tờ kế mạnh hơn', () => {
    const go = (read: boolean): number => {
      const s = vs(['an', 'quang']);
      close(s, 24);
      if (read) { s.step([0, Btn.Attack]); run(s, 1); }
      s.step([Btn.Skill2, 0]);
      run(s, 8);
      expect(me(s).sheets!.flow > 0).toBe(read);
      return hits(press(s, Btn.Skill1, 40), 'move.dat.ly')[0]?.damage ?? 0;
    };
    const plain = go(false);
    expect(plain).toBeGreaterThan(0);
    expect(go(true)).toBeGreaterThan(plain * 1.2);
  });
  it('tuyệt kỹ mạnh theo tập nháp, tờ gạch cũng tính, xong thì tập về trắng', () => {
    const ult = (n: number): number => {
      const s = vs();
      for (let i = 0; i < n; i++) press(s, Btn.Skill1, 260);
      close(s);
      const d = hits(press(s, Btn.Ultimate, 100), 'move.dat.ultimate').reduce((a, h) => a + h.damage, 0);
      expect(me(s).sheets!.marks).toEqual([0, 0, 0, 0]);
      return d;
    };
    const none = ult(0);
    expect(none).toBeGreaterThan(80);
    expect(ult(2)).toBeGreaterThan(none * 1.2);
  });
  it('tờ Toán chỉ xóa đúng một viên đạn', () => {
    const s = duel(['dat', 'an'], ['linh', 'son']);
    close(s, 110);
    s.step([0, Btn.Attack]);
    const near = (): number => s.snapshot().entities.filter((e) => e.defId === 'obj.flask' && e.x - me(s).x < 78).length;
    for (let i = 0; i < 60 && !near(); i++) s.step([0, 0]);
    expect(near()).toBe(1);
    const hp = me(s).hp;
    press(s, Btn.Skill1, 24);
    expect(me(s).hp).toBe(hp);
  });
  it('hỗ trợ bớt hồi chiêu cho người đang đánh', () => {
    const again = (help: boolean): boolean => {
      const s = duel(['an', 'dat'], ['son', 'quang']);
      press(s, Btn.Skill1, 60);
      press(s, help ? Btn.Assist : 0, 100);
      s.step([Btn.Skill1, 0]);
      return ent(s, 0).state.includes('move.an.skill1');
    };
    expect(again(false)).toBe(false);
    expect(again(true)).toBe(true);
  });
});

describe('Đạt: dữ liệu và an toàn', () => {
  it('tên, biệt danh, chiêu, bark có trong gói tiếng Việt', async () => {
    const text = (await import('../../locales/vi/content/combat.json')).default as Record<string, string>;
    const f = (db.files['content/combat/fighters.json'] as { fighters: { id: string; moves: Record<string, string> }[] }).fighters.find((x) => x.id === 'dat')!;
    expect(text['fighter.dat.title']).toBe('Học sinh giỏi sẵn');
    for (const m of Object.values(f.moves)) { expect(text[m], m).toBeTruthy(); expect(text[`${m}.desc`], m).toBeTruthy(); }
    const barks = (db.files['content/catalog/barks.json'] as { barks: { key: string }[] }).barks;
    expect(barks.length).toBeGreaterThanOrEqual(12);
    for (const b of barks) expect(text[b.key]!.length, b.key).toBeLessThanOrEqual(40);
  });
  it('bấm loạn và AI vs AI: cùng seed cùng hash, không quá trần combo', () => {
    const play = (ai: boolean): number => {
      const s = duel(['dat', 'linh'], ['an', 'dat'], { seed: 5, control: ai ? ['ai', 'ai'] : ['p1', 'p2'] });
      let x = 777;
      const next = (): number => (x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff) & 0x1fff;
      for (let i = 0; i < 3000 && !s.result(); i++) {
        s.step(ai ? [] : [next(), next()]);
        const v = s.snapshot();
        for (const t of v.teams) expect(t.comboHits).toBeLessThanOrEqual(rules.combo.maxHits);
        if (i % 50 === 0) for (const e of v.entities) expect(Number.isFinite(e.x + e.y + (e.hp ?? 0))).toBe(true);
      }
      return s.hash();
    };
    for (const ai of [true, false]) expect(play(ai)).toBe(play(ai));
  });
});

describe('snapshot: hồi chiêu cho thanh hành động', () => {
  it('đúng chiêu sắp ra, đếm về 0, còn mạch thì free', () => {
    const s = vs();
    expect(me(s).skills).toMatchObject({ skill1: { moveId: 'move.dat.toan', cd: 0, cdMax: 230, free: false }, skill2: { moveId: 'move.dat.skill2', cd: 0 }, dodge: { cd: 0 } });
    close(s);
    press(s, Btn.Skill1, 16);
    expect(me(s).skills!.skill1).toMatchObject({ moveId: 'move.dat.ly', free: true });
    run(s, 120);
    expect(me(s).skills!.skill1).toMatchObject({ cd: 0, free: false });
    press(s, Btn.Dodge, 4);
    expect(me(s).skills!.dodge.cd).toBeGreaterThan(0);
    const a = duel(['an', 'linh'], ['son', 'quang']);
    press(a, Btn.Skill2, 20);
    expect(me(a).skills!.skill2.moveId).toBe('move.an.recall');
  });
});

describe('Đạt: đồng đội Cốt truyện', () => {
  it('đi cùng An, đổi vào sân được, chết thật khi hết máu; phòng companions none thì ở ngoài', () => {
    const s = story('room.a1.gt_muc_luc', ['an', 'dat']);
    expect(s.snapshot().teams[0]!.members.map((m) => m.defId)).toEqual(['an', 'dat']);
    press(s, Btn.Tag, 5);
    expect(me(s).defId).toBe('dat');
    expect(me(s).sheets!.next).toBe(0);
    expect(story('room.test.hub', ['an', 'dat']).snapshot().teams[0]!.members.map((m) => m.defId)).toEqual(['an']);
  });
  it('soloTaken chỉ giảm sát thương khi đi một mình; mức khó nhân đúng', () => {
    const first = (members: string[], using: ContentDb = db): number => {
      const s = story('room.a1.gt_muc_luc', members, { seed: 2 }, using);
      for (let i = 0; i < 6000 && !s.result(); i++) {
        const v = s.snapshot();
        const f = v.entities.find((e) => (e.kind === 'enemy' || e.kind === 'boss') && e.team === 1);
        s.step([f && Math.abs(f.x - me(s).x) > 30 ? (f.x > me(s).x ? Btn.Right : Btn.Left) : 0]);
        for (const e of s.drainEvents()) if (e.type === 'hit' && e.targetId === me(s).id && e.damage > 0) return e.damage;
      }
      return 0;
    };
    const raw: ContentDb = { files: { ...db.files, 'content/combat/rules.json': { ...rules, story: { ...rules.story, soloTaken: 1 } } } };
    const pair = first(['dat', 'an']);
    expect(pair).toBeGreaterThan(0);
    expect(first(['dat'], raw)).toBe(pair);
    expect(first(['dat'])).toBeCloseTo(pair * rules.story.soloTaken, -0.5);
  });
  it('bot chậm cùng Đạt qua được phòng thường ở normal', () => {
    for (const r of ['room.a1.gt_muc_luc', 'room.b1.may_phat']) expect(trial(db, r, 'normal', 'slow', 3, ['an', 'dat']).win, r).toBe(1);
  });
});
