import { describe, expect, it } from 'vitest';
import type { EntityView, SimEvent, SimResult, SimSnapshot } from '../contract/sim';
import { loadContent, loadLocales } from '../content/load';
import { hasKey } from '../i18n';
import { BARK_GAP, BarkDirector, barkList, isBarkMoment } from './barks';
import { createSim } from './deps';

loadLocales();
const db = loadContent();
const list = barkList(db);

/** Snapshot tối thiểu: đội 0 là `a`, đội 1 là `b`. */
const snap = (tick: number, a: Partial<EntityView> & { hp?: number } = {}, b: Partial<EntityView> = {}): SimSnapshot => {
  const ent = (id: number, team: 0 | 1, x: Partial<EntityView>): EntityView => ({ id, kind: 'fighter', defId: team ? 'quyen' : 'dat', team, x: 0, y: 0, w: 16, h: 28, facing: 1, state: 'idle', stateTick: 0, hp: 100, maxHp: 100, flags: 0, colorKey: '', ...x });
  const ents = [ent(1, 0, a), ent(2, 1, b)];
  return { tick, entities: ents, teams: ents.map((e) => ({ active: 0, members: [{ defId: e.defId, hp: e.hp, maxHp: 100, grey: 0, ko: false, entityId: e.id }] })) } as unknown as SimSnapshot;
};
const ult = (tick: number, team: 0 | 1 = 0): SimEvent => ({ type: 'ultimate', tick, team, defId: team ? 'quyen' : 'dat' });
const win = (team: 0 | 1): SimResult => ({ outcome: 'win', winnerTeam: team, reason: 'ko', ticks: 1, teamHpRatio: [], dealtDamage: true });

describe('bark trận', () => {
  it('dữ liệu: lúc gọi nào cũng được hỗ trợ, câu nào cũng có chữ, không trùng', () => {
    for (const b of list) {
      expect(isBarkMoment(b.when), `${b.fighterId} ${b.when}`).toBe(true);
      expect(hasKey(b.key), b.key).toBe(true);
    }
    expect(new Set(list.map((b) => b.key)).size).toBe(list.length);
  });
  it('hai câu cách nhau ít nhất 6 giây, không nói lại câu vừa nói', () => {
    const d = new BarkDirector(list, 1);
    expect(d.next([ult(10)], snap(10), null)?.key).toBe('fighter.dat.bark.ultimate');
    expect(d.next([ult(100, 1)], snap(100), null)).toBeNull();
    expect(d.next([], snap(150), null)).toBeNull(); // câu vào trận cũng không chen vào
    expect(d.next([ult(10 + BARK_GAP)], snap(10 + BARK_GAP), null)).toBeNull();
    expect(d.next([ult(11 + BARK_GAP, 1)], snap(11 + BARK_GAP), null)?.key).toBe('fighter.quyen.bark.ultimate');
  });
  it('một lúc gọi có nhiều câu thì thay phiên, cùng seed cùng thứ tự', () => {
    const at = list.filter((b) => b.fighterId === 'an' && b.when === 'ultimate').map((b) => b.key);
    expect(at.length).toBeGreaterThan(1);
    const run = (seed: number) => {
      const d = new BarkDirector(list, seed);
      return at.map((_, i) => d.next([{ ...ult(10 + i * (BARK_GAP + 1)), defId: 'an' } as SimEvent], snap(10 + i * (BARK_GAP + 1)), null)?.key);
    };
    expect([...run(1)].sort()).toEqual([...at].sort());
    expect(run(1)).toEqual(run(1));
    expect(run(0)[0]).not.toBe(run(1)[0]);
  });
  it('sắp gục nói một lần mỗi trận, chờ tới lượt nếu vừa có câu khác', () => {
    const d = new BarkDirector(list, 1);
    d.next([ult(10)], snap(10), null);
    const said: string[] = [];
    for (let t = 11; t < 2000; t++) { const b = d.next([], snap(t, { hp: 20 }), null); if (b) said.push(b.key); }
    expect(said.filter((k) => k === 'fighter.dat.bark.low')).toHaveLength(1);
  });
  it('thắng được ưu tiên hơn gục; hai bên ngang mức thì seed quyết', () => {
    const ko: SimEvent = { type: 'ko', tick: 900, entityId: 2, team: 1, defId: 'quyen' };
    expect(new BarkDirector(list, 1).next([ko], snap(900), win(0))?.key).toBe('fighter.dat.bark.win');
    const both = (seed: number) => new BarkDirector(list, seed).next([ult(10), ult(10, 1)], snap(10), null)?.team;
    expect([both(0), both(1)]).toEqual([0, 1]);
    expect(both(7)).toBe(both(7));
  });
  it('đang nhắc phím thì im, câu vào trận lùi tới lúc nhắc xong', () => {
    const d = new BarkDirector(list, 1, 500);
    expect(d.next([ult(200)], snap(200), null)).toBeNull();
    expect(d.next([], snap(500), null)?.key).toMatch(/\.bark\.start$/);
  });
  it('đối thủ đang lùi ra thì không nói', () => {
    expect(new BarkDirector(list, 1).next([ult(10, 1)], snap(10, {}, { state: 'yield' }), null)).toBeNull();
  });

  const play = (seed: number, teams: [string[], string[]], barks: boolean) => {
    const sim = createSim({ mode: 'duel', seed, roomId: 'arena.phong_hamic', teams: teams.map((members) => ({ control: 'ai' as const, members })) }, db);
    const d = new BarkDirector(list, seed);
    const said: { tick: number; key: string }[] = [];
    while (!sim.result() && sim.tick < 7300) {
      sim.step([0, 0]);
      const events = sim.drainEvents();
      const b = barks ? d.next(events, sim.snapshot(), sim.result()) : null;
      if (b) said.push({ tick: sim.tick, key: b.key });
    }
    return { hash: sim.hash(), said };
  };
  it('trận thật: có nói, giữ nhịp, cùng seed cùng câu, và không đổi hash của sim', () => {
    const heard = new Set<string>();
    for (const [seed, teams] of [[3, [['dat', 'quyen'], ['lang', 'huan']]], [4, [['huan', 'lang'], ['quyen', 'dat']]], [5, [['lang', 'dat'], ['huan', 'an']]]] as [number, [string[], string[]]][]) {
      const a = play(seed, teams, true);
      expect(a).toEqual(play(seed, teams, true));
      expect(a.hash).toBe(play(seed, teams, false).hash);
      expect(a.said.length).toBeGreaterThan(3);
      a.said.forEach((x, i) => {
        heard.add(x.key);
        const before = a.said[i - 1];
        if (!before) return;
        expect(x.tick - before.tick).toBeGreaterThanOrEqual(BARK_GAP);
        expect(x.key).not.toBe(before.key);
      });
    }
    expect(heard.size).toBeGreaterThan(8);
    console.log([...heard].sort().join(' '));
  });
});
