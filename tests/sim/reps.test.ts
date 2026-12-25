import { describe, expect, it } from 'vitest';
import type { ContentDb } from '../../src/contract/content';
import type { EntityView, Sim, SimEvent } from '../../src/contract/sim';
import type { EntityViewX } from '../../src/sim/snapshot';
import { Btn, close, db, duel, ent, rules, run, until } from './util';

const REPS = ['minh', 'vy', 'duong', 'lam', 'phong'];
/** Đầy năng lượng từ đầu để thử tuyệt kỹ. */
const rich: ContentDb = { files: { ...db.files, 'content/combat/rules.json': { ...rules, energy: { ...rules.energy, start: 100 } } } };
const vs = (id: string, foe = ['son', 'quang'], mate = id === 'an' ? 'linh' : 'an'): Sim => duel([id, mate], foe, {}, rich);
const press = (s: Sim, b: number, n: number, foe = 0): SimEvent[] => { s.step([b, foe]); return [...s.drainEvents(), ...run(s, n, 0, foe)]; };
const objs = (s: Sim, defId: string): EntityViewX[] => s.snapshot().entities.filter((e) => e.defId === defId) as EntityViewX[];
const hitsOf = (ev: SimEvent[], moveId: string) => ev.filter((e) => e.type === 'hit' && e.moveId === moveId && !e.blocked && e.damage > 0);
const feet = (e: EntityView): number => e.y + e.h;
const finite = (s: Sim): void => { for (const e of s.snapshot().entities) expect(Number.isFinite(e.x + e.y + (e.hp ?? 0) + ((e as EntityViewX).meter ?? 0)), e.defId).toBe(true); };

describe('mọi ô chiêu của năm đại diện khoa', () => {
  const SLOTS: [string, number][] = [['skill1', Btn.Skill1], ['skill2', Btn.Skill2], ['ultimate', Btn.Ultimate]];
  for (const id of REPS) {
    it(`${id}: chuỗi ba đòn, đòn trên không, hai chiêu, tuyệt kỹ, hỗ trợ đều ra và chuỗi trúng`, () => {
      const s = vs(id);
      close(s);
      const hit = new Set<string>();
      for (let i = 0; i < 90; i++) { s.step([i % 2 ? Btn.Attack : 0, 0]); for (const e of s.drainEvents()) if (e.type === 'hit') hit.add(e.moveId); }
      for (const k of ['attack', 'attack2', 'attack3']) expect([...hit]).toContain(`move.${id}.${k}`);
      const air = vs(id);
      run(air, 4, Btn.Jump);
      air.step([Btn.Attack, 0]);
      expect(ent(air, 0).state).toContain(`move:move.${id}.air`);
      for (const [slot, b] of SLOTS) {
        const t = vs(id);
        close(t);
        t.step([b, 0]);
        expect(ent(t, 0).state, slot).toBe(`move:move.${id}.${slot}:startup`);
        for (let i = 0; i < 300; i++) { t.step([0, 0]); if (i % 10 === 0) finite(t); }
        expect(ent(t, 0).state, slot).toBe('idle');
      }
      const a = vs('an', ['son', 'quang'], id);
      const ev = press(a, Btn.Assist, 2);
      expect(ev.some((e) => e.type === 'assist' && e.defId === id)).toBe(true);
      expect(a.snapshot().entities.some((e) => e.state.startsWith(`move:move.${id}.assist`))).toBe(true);
      run(a, 120);
      finite(a);
    });
    it(`${id}: tuyệt kỹ và ít nhất một chiêu gây sát thương lên người đứng gần`, () => {
      const s = vs(id);
      close(s);
      const before = ent(s, 1).hp!;
      expect(hitsOf(press(s, Btn.Ultimate, 160), `move.${id}.ultimate`).length).toBeGreaterThan(0);
      expect(ent(s, 1).hp!).toBeLessThan(before - 80);
    });
  }
  it('mọi chiêu của năm người có tên và mô tả trong gói tiếng Việt', async () => {
    const text = (await import('../../locales/vi/content/combat.json')).default as Record<string, string>;
    const f = (db.files['content/combat/fighters.json'] as { fighters: { id: string; moves: Record<string, string> }[] }).fighters;
    for (const id of REPS) for (const m of Object.values(f.find((x) => x.id === id)!.moves)) {
      expect(text[m], m).toBeTruthy();
      expect(text[m]!.length, m).toBeLessThanOrEqual(32);
      expect(text[`${m}.desc`], m).toBeTruthy();
      expect(text[`${m}.desc`]!.length, m).toBeLessThanOrEqual(120);
    }
  });
});

describe('minh: đổi hướng', () => {
  it('Mặt phản xạ bật ống nghiệm của Linh ngược lại đúng người ném', () => {
    const s = vs('minh', ['linh', 'son']);
    close(s, 110);
    s.step([0, Btn.Attack]);
    for (let i = 0; i < 60; i++) {
      const f = objs(s, 'obj.flask')[0];
      const me = ent(s, 0);
      if (f && f.team === 1 && f.x - me.x - me.w < 50) break;
      s.step([0, 0]);
    }
    s.drainEvents();
    const hit = [...press(s, Btn.Skill1, 1), ...run(s, 70)].filter((e) => e.type === 'hit' && e.moveId === 'move.minh.skill1');
    expect(hit.some((e) => e.type === 'hit' && e.targetId === ent(s, 1).id)).toBe(true);
  });
  it('Cắt chéo xuyên qua người, giữ hướng ngược lại thì bẻ về, và chỉ một lần', () => {
    const go = (back: boolean) => {
      const s = vs('minh');
      close(s, 40);
      s.step([Btn.Skill2, 0]);
      const seen: string[] = [];
      let turns = 0;
      for (let i = 0; i < 70; i++) {
        s.step([back && i > 10 ? Btn.Left : 0, 0]);
        const st = ent(s, 0).state;
        if (st.includes('redirect') && !seen[seen.length - 1]?.includes('redirect')) turns++;
        seen.push(st);
      }
      return { s, turns, ev: s.drainEvents() };
    };
    const plain = go(false);
    expect(plain.turns).toBe(0);
    expect(ent(plain.s, 0).x).toBeGreaterThan(ent(plain.s, 1).x);
    const bent = go(true);
    expect(bent.turns).toBe(1);
    expect(ent(bent.s, 0).x).toBeLessThan(ent(plain.s, 0).x);
  });
});

describe('vy: bào tử chín dần và đổi dạng', () => {
  /** Địch bước vào đám bào tử khi nó đã `age` tick. */
  const step = (age: number): number => {
    const s = vs('vy');
    close(s, 90);
    press(s, Btn.Skill1, 14);
    expect(objs(s, 'obj.spore')).toHaveLength(1);
    run(s, age, Btn.Left);
    const ev: SimEvent[] = [];
    for (let i = 0; i < 80 && !ev.some((e) => e.type === 'hit'); i++) ev.push(...run(s, 1, 0, Btn.Left));
    const h = hitsOf(ev, 'move.vy.skill1')[0];
    return h?.type === 'hit' ? h.damage : 0;
  };
  it('để lâu thì mạnh hơn, không quá 1,5 lần', () => {
    const young = step(50);
    const old = step(170);
    expect(young).toBeGreaterThan(0);
    expect(old).toBeGreaterThan(young);
    expect(old).toBeLessThanOrEqual(young * 1.5 + 1);
  });
  it('chưa chín thì chạm vào không nở; hết hạn tự nở; tối đa ba đám', () => {
    const s = vs('vy');
    close(s, 50);
    const ev = press(s, Btn.Skill1, 50);
    expect(hitsOf(ev, 'move.vy.skill1')).toHaveLength(0);
    expect(objs(s, 'obj.spore')[0]!.meter).toBeGreaterThan(0);
    expect(hitsOf(run(s, 40), 'move.vy.skill1').length).toBeGreaterThan(0);
    const far = vs('vy');
    press(far, Btn.Skill1, 260);
    expect(objs(far, 'obj.spore')).toHaveLength(0);
  });
  it('dạng cánh nhảy cao hơn và dùng bộ đòn riêng', () => {
    const top = (s: Sim): number => { let y = 999; for (let i = 0; i < 50; i++) { s.step([Btn.Jump, 0]); y = Math.min(y, ent(s, 0).y); } return y; };
    const root = vs('vy');
    const wing = vs('vy');
    press(wing, Btn.Skill2, 40);
    expect((ent(wing, 0) as EntityViewX).meter).toBe(1);
    expect(top(wing)).toBeLessThan(top(root) - 6);
    run(wing, 30);
    wing.step([Btn.Attack, 0]);
    expect(ent(wing, 0).state).toContain('move.vy.wing_attack');
  });
  it('hỗ trợ trả máu xám cho người đang đánh', () => {
    const s = vs('an', ['son', 'quang'], 'vy');
    close(s);
    for (let i = 0; i < 30; i++) s.step([0, i % 2 ? Btn.Attack : 0]);
    run(s, 90);
    const a = ent(s, 0);
    expect(a.grey).toBeGreaterThan(0);
    press(s, Btn.Assist, 20);
    expect(ent(s, 0).hp!).toBeGreaterThan(a.hp!);
  });
});

describe('duong: mốc, nền, cổng', () => {
  it('nền nối hai mốc đứng được, và tự gỡ sau 4 giây', () => {
    const s = vs('duong');
    const base = s.snapshot().room.platforms.length;
    press(s, Btn.Skill1, 200);
    run(s, 40, Btn.Left);
    press(s, Btn.Skill1, 30);
    expect(objs(s, 'obj.mark')).toHaveLength(2);
    press(s, Btn.Skill2, 30);
    expect(s.snapshot().room.platforms).toHaveLength(base + 1);
    const deck = s.snapshot().room.platforms[base]!;
    run(s, 40, Btn.Jump);
    expect(feet(ent(s, 0))).toBeCloseTo(deck.y, 1);
    run(s, 260);
    expect(s.snapshot().room.platforms).toHaveLength(base);
    expect(objs(s, 'obj.mark_deck')).toHaveLength(0);
  });
  it('đứng gần mốc thì đòn mạnh thêm 10%', () => {
    const dmg = (mark: boolean): number => {
      const s = vs('duong');
      close(s, 28);
      if (mark) { run(s, 1); press(s, Btn.Skill1, 60); }
      close(s, 28);
      const h = until(s, 40, (e) => e.type === 'hit' && e.moveId === 'move.duong.attack', (i) => [i === 0 ? Btn.Attack : 0, 0]);
      return h?.type === 'hit' ? h.damage : 0;
    };
    const plain = dmg(false);
    expect(plain).toBeGreaterThan(0);
    expect(dmg(true)).toBe(Math.round(plain * 1.1));
  });
  it('cổng của Dương đưa đồng đội tới trước một đoạn', () => {
    const s = vs('an', ['son', 'quang'], 'duong');
    const x = ent(s, 0).x;
    press(s, Btn.Assist, 14);
    expect(ent(s, 0).x - x).toBeGreaterThan(80);
  });
});

describe('lam: trói và dọn', () => {
  it('Quăng dây trúng thì trói chân: không đi được, hết giờ thì đi lại', () => {
    const s = vs('lam');
    close(s, 90);
    expect(hitsOf(press(s, Btn.Skill1, 24), 'move.lam.skill1')).toHaveLength(1);
    run(s, 14, 0, Btn.Right);
    const x = ent(s, 1).x;
    run(s, 6, 0, Btn.Right);
    expect(ent(s, 1).x).toBe(x);
    run(s, 50, 0, Btn.Right);
    expect(ent(s, 1).x).toBeGreaterThan(x + 20);
  });
  it('Gom rác xóa vùng hóa chất và đổi thành năng lượng', () => {
    const s = duel(['lam', 'an'], ['linh', 'son']);
    close(s, 80);
    press(s, 0, 40, Btn.Skill1);
    expect(objs(s, 'obj.chem_zone')).toHaveLength(1);
    const e0 = s.snapshot().teams[0]!.energy;
    press(s, Btn.Skill2, 22);
    expect(objs(s, 'obj.chem_zone')).toHaveLength(0);
    expect(s.snapshot().teams[0]!.energy).toBeGreaterThanOrEqual(e0 + 6);
  });
});

describe('phong: gió', () => {
  it('nhảy được lần hai trên không, không có lần ba; người khác thì không', () => {
    const jumps = (id: string): number => {
      const s = vs(id);
      let n = 0;
      for (let k = 0; k < 4; k++) {
        s.step([Btn.Jump, 0]);
        n += s.drainEvents().filter((e) => e.type === 'cue' && e.cueId === 'cue.sim.jump').length;
        run(s, 6);
      }
      return n;
    };
    expect(jumps('phong')).toBe(2);
    expect(jumps('an')).toBe(1);
  });
  it('cột gió hất địch đúng một lần, nâng chính Phong, và tắt đúng hạn', () => {
    const s = vs('phong');
    close(s, 34);
    const ev = press(s, Btn.Skill1, 60);
    expect(hitsOf(ev, 'move.phong.skill1')).toHaveLength(1);
    expect(feet(ent(s, 1))).toBeLessThan(s.snapshot().room.solids[0]!.y);
    expect(hitsOf(run(s, 130), 'move.phong.skill1')).toHaveLength(0);
    expect(objs(s, 'obj.updraft')).toHaveLength(0);
  });
});

describe('tất định và an toàn', () => {
  it('cùng seed, cùng input ⇒ cùng hash; AI vs AI không NaN và có kết quả', () => {
    const teams: [string[], string[]][] = [[['minh', 'vy'], ['duong', 'lam']], [['phong', 'linh'], ['vy', 'minh']], [['lam', 'phong'], ['quang', 'duong']], [['vy', 'duong'], ['vy', 'duong']]];
    for (const [a, b] of teams) {
      const mk = () => duel(a, b, { seed: 9, control: ['ai', 'ai'] });
      const s = mk();
      const t = mk();
      for (let i = 0; i < 7300 && !s.result(); i++) {
        s.step([]);
        t.step([]);
        if (i % 60 === 0) { expect(s.hash()).toBe(t.hash()); finite(s); }
      }
      expect(s.result()).not.toBeNull();
      expect(s.hash()).toBe(t.hash());
    }
  });
  it('bấm loạn xạ (tất định) mọi nút: không văng, không NaN, cùng hash', () => {
    for (const id of REPS) {
      const play = () => {
        const s = vs(id, ['lam', 'phong'], 'linh');
        let x = 12345;
        const next = (): number => (x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff) & 0x1fff;
        for (let i = 0; i < 2400 && !s.result(); i++) { s.step([next(), next()]); if (i % 100 === 0) finite(s); }
        return s.hash();
      };
      expect(play()).toBe(play());
    }
  });
  it('trần combo giữ nguyên: không chuỗi nào quá maxHits đòn', () => {
    for (const id of REPS) {
      const s = duel([id, 'linh'], ['son', 'an'], { seed: 4, control: ['ai', 'none'] });
      let top = 0;
      for (let i = 0; i < 3000 && !s.result(); i++) { s.step([]); top = Math.max(top, s.snapshot().teams[0]!.comboHits); }
      expect(top, id).toBeLessThanOrEqual(rules.combo.maxHits);
    }
  });
});
