import { describe, expect, it } from 'vitest';
import type { ContentDb } from '../../src/contract/content';
import { createSim, makeStoryBot } from '../../src/sim';
import { EntityFlag, type Sim, type SimEvent, type SimSnapshot } from '../../src/contract/sim';
import type { EntityViewX } from '../../src/sim/snapshot';
import { loadDefs } from '../../src/sim/defs';
import { withRival } from '../../src/sim/rival';
import { Btn, close, db, duel, ent, rules, run, story } from './util';
import { trial } from './difficulty_util';

const rich: ContentDb = { files: { ...db.files, 'content/combat/rules.json': { ...rules, energy: { ...rules.energy, start: 100 } } } };
const me = (s: Sim, t = 0): EntityViewX => ent(s, t) as EntityViewX;
const all = (s: Sim, def: string) => s.snapshot().entities.filter((e) => e.defId === def);
const press = (s: Sim, b: number, n: number, foe = 0): SimEvent[] => { s.step([b, foe]); return [...s.drainEvents(), ...run(s, n, 0, foe)]; };
const mid = (e: { x: number; w: number }): number => e.x + e.w / 2;
const ROOMS = [['room.a2.lau_dau', 'lang'], ['room.b2.cai_hop', 'quyen'], ['room.c1.phan_le', 'huan']] as const;
const NEW = ['quyen', 'lang', 'huan'];

describe('Quyên: diễn lại', () => {
  it('bóng đứng đúng chỗ cũ, đánh đúng chuỗi cũ; trúng thì băng giữ nguyên, trượt thì mất một đoạn', () => {
    const go = (near: boolean): { left: number; ids: string[]; dx: number } => {
      const s = duel(['quyen', 'an'], ['son', 'quang']);
      if (near) close(s);
      const x0 = mid(me(s));
      press(s, Btn.Attack, 12);
      press(s, Btn.Attack, 40);
      expect(me(s).tape!.spot!.moves).toEqual(['move.quyen.attack', 'move.quyen.attack2']);
      s.step([Btn.Skill1, 0]);
      const ids = new Set<string>();
      let dx = 999;
      for (let i = 0; i < 90; i++) { s.step([0, 0]); for (const g of all(s, 'obj.quyen_image')) { const m = /^move:([^:]+)/.exec(g.state); if (m) ids.add(m[1]!); if (dx === 999) dx = Math.abs(mid(g) - x0); } }
      return { left: me(s).tape!.left, ids: [...ids], dx };
    };
    const miss = go(false);
    expect(miss.ids).toEqual(['move.quyen.attack', 'move.quyen.attack2']);
    expect(miss.dx).toBeLessThan(10);
    expect(miss.left).toBe(4);
    expect(go(true).left).toBe(5);
  });
  it('hết băng thì khóa chiêu, và snapshot báo trước', () => {
    const s = duel(['quyen', 'an'], ['son', 'quang']);
    for (let i = 0; i < 5; i++) press(s, Btn.Skill1, 300);
    expect(me(s).tape!.left).toBe(0);
    expect(me(s).skills!.skill1.blocked).toBe(true);
    s.step([Btn.Skill1, 0]);
    expect(me(s).state).not.toContain('skill1');
  });
  it('Thuộc lời bắt được đòn đã lặp, đòn mới thì xuyên qua', () => {
    const go = (seen: number): boolean => {
      const t = duel(['quyen', 'an'], ['an', 'quang']);
      for (let i = 0; i < seen; i++) { t.step([0, Btn.Attack]); run(t, 60); }
      close(t, 24);
      t.step([Btn.Skill2, Btn.Attack]);
      const got = run(t, 40);
      return got.some((e) => e.type === 'cue' && e.cueId === 'cue.sim.counter');
    };
    expect(go(0)).toBe(false);
    expect(go(2)).toBe(true);
  });
});

describe('Lãng: xóa dấu', () => {
  it('lau mất đồ đối thủ đặt, để lại vệt sạch nơi đồ mới đặt cũng mất', () => {
    const s = duel(['lang', 'an'], ['huan', 'quang']);
    close(s, 90);
    run(s, 1, 0, Btn.Skill1);
    run(s, 16);
    expect(all(s, 'obj.huan_stamp')).toHaveLength(1);
    const e0 = s.snapshot().teams[0]!.energy;
    press(s, Btn.Skill1, 40);
    expect(all(s, 'obj.huan_stamp')).toHaveLength(0);
    expect(all(s, 'obj.lang_clean')).toHaveLength(1);
    expect(s.snapshot().teams[0]!.energy).toBeGreaterThan(e0);
  });
  it('mờ đi thì đòn lớn, tuyệt kỹ và mọi đòn có tín hiệu luôn hiện rõ', () => {
    const s = duel(['lang', 'an'], ['son', 'quang'], {}, rich);
    press(s, Btn.Skill2, 14);
    expect(me(s).faint!).toBeGreaterThan(0.5);
    press(s, Btn.Ultimate, 1);
    expect(me(s).state).toContain('ultimate:startup');
    expect(me(s).faint).toBe(0);
  });
  it('không gỡ vật phải bảo vệ và không đụng đồ của đội mình', () => {
    const s = duel(['lang', 'huan'], ['son', 'quang']);
    press(s, Btn.Assist, 40, Btn.Right); // đối thủ bước ra khỏi cột
    expect(all(s, 'obj.huan_stamp')).toHaveLength(1);
    press(s, Btn.Skill1, 40, Btn.Right);
    expect(all(s, 'obj.huan_stamp')).toHaveLength(1);
  });
});

describe('Huân: tem và phần lẻ', () => {
  it('đứng lâu trong cột thì bị khóa chiêu có hạn; bước ra kịp thì không', () => {
    const go = (leave: boolean): number => {
      const s = duel(['huan', 'an'], ['son', 'quang']);
      close(s, 50);
      s.step([Btn.Skill1, 0]);
      for (let i = 0; i < 70; i++) s.step([0, leave && i > 20 ? Btn.Right : 0]);
      return me(s, 1).sealed ?? 0;
    };
    expect(go(true)).toBe(0);
    const n = go(false);
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(120);
  });
  it('lặp đúng một đòn thì tem không bong, đổi đòn thì bong và phần lẻ mất hết', () => {
    const s = duel(['huan', 'an'], ['an', 'quang']);
    close(s, 88); // đứng ngoài cột, tay vẫn với tới
    s.step([Btn.Skill1, 0]);
    run(s, 24);
    const stamp = (): number => all(s, 'obj.huan_stamp')[0]?.hp ?? 0;
    for (let i = 0; i < 2; i++) { s.step([0, Btn.Attack]); run(s, 26); }
    expect(stamp()).toBe(1);
    s.step([0, Btn.Attack]); run(s, 10); s.step([0, Btn.Attack]); run(s, 20);
    expect(stamp()).toBe(0);
    expect(me(s).odd!.n).toBe(0);
  });
  it('Làm tròn thu cả phần lẻ; bị đỡ thì mất trắng', () => {
    const go = (guard: boolean): { dmg: number; odd: number } => {
      const s = duel(['huan', 'an'], ['son', 'quang']);
      close(s);
      press(s, Btn.Attack, 11); press(s, Btn.Attack, 60);
      expect(me(s).odd!.n).toBe(2);
      close(s);
      const ev = press(s, Btn.Skill2, 40, guard ? Btn.Guard : 0);
      return { dmg: ev.reduce((a, e) => a + (e.type === 'hit' && e.moveId === 'move.huan.skill2' ? e.damage : 0), 0), odd: me(s).odd!.n };
    };
    const open = go(false);
    expect(open.dmg).toBeGreaterThan(80);
    expect(open.odd).toBe(0);
    const shut = go(true);
    expect(shut.dmg).toBeLessThan(20);
    expect(shut.odd).toBe(0);
  });
});

describe('ba người ở Đối kháng', () => {
  it('tất định, và máy đấu máy luôn xong trận', () => {
    for (const x of NEW) {
      const go = (): number[] => { const s = duel([x, 'an'], [NEW[(NEW.indexOf(x) + 1) % 3]!, 'linh'], { seed: 9, control: ['ai', 'ai'] }); const h: number[] = []; while (!s.result()) { s.step([0, 0]); if (s.tick % 100 === 0) h.push(s.hash()); } return h; };
      const a = go();
      expect(a.length).toBeGreaterThan(5);
      expect(go()).toEqual(a);
    }
  });
  it('không ai bị khóa choáng quá trần combo', () => {
    for (const x of NEW) for (let seed = 1; seed <= 4; seed++) {
      const s = duel([x, 'an'], ['son', 'quang'], { seed, control: ['ai', 'none'] });
      let n = 0;
      let worst = 0;
      while (!s.result() && s.tick < 3000) { s.step([0, 0]); n = me(s, 1)?.state === 'hitstun' ? n + 1 : 0; worst = Math.max(worst, n); }
      expect(worst, x).toBeLessThan(420);
    }
  });
});

/** Không đánh: chỉ đỡ về phía đòn đang tới. */
const guardOnly = (v: SimSnapshot): number => {
  const m = v.entities.find((e) => e.id === v.teams[0]!.members[v.teams[0]!.active]!.entityId);
  const t = v.telegraphs.filter((x) => x.ticksLeft <= 5 && Math.abs(x.x + (x.w ?? 0) / 2 - (m?.x ?? 0)) < 90).sort((a, b) => a.ticksLeft - b.ticksLeft)[0];
  if (!m || !t) return 0;
  const src = v.entities.find((e) => e.id === t.id - 1_000_000);
  return Btn.Guard | (src && mid(src) < mid(m) ? Btn.Left : Btn.Right);
};

describe('phòng truyện: đấu sĩ làm đối thủ', () => {
  it.each(ROOMS)('%s: đối thủ là đấu sĩ %s, mọi đòn gây hại báo trước ≥ 24 tick và có tín hiệu, ở mọi mức', (id, who) => {
    const v = story(id).snapshot();
    expect(v.teams[1]!.members[0]!.defId).toBe(who);
    expect(v.entities.filter((e) => e.kind === 'enemy')).toHaveLength(0);
    const d = loadDefs(db).defs;
    for (const lv of ['easy', 'normal', 'hard', 'paradox'] as const) {
      const r = withRival(d, db, d.rooms[id], lv);
      for (const m of Object.values(r.moves)) if (m.id.startsWith(`move.${who}.`) && m.hits.length) { expect(m.startup, m.id).toBeGreaterThanOrEqual(24); expect(m.signal, m.id).toBeTruthy(); }
      expect(r.moves['move.an.attack']).toBe(d.moves['move.an.attack']);
    }
  });
  it.each(ROOMS)('%s: chạy thật, cú trúng nào cũng đã lấy đà đủ lâu; người chơi không bị khóa choáng', (id, who) => {
    let hits = 0;
    for (const difficulty of ['normal', 'paradox'] as const) for (const bot of [null, makeStoryBot()]) {
      const s = createSim({ mode: 'story', seed: 3, roomId: id, teams: [{ control: 'p1', members: ['an', 'quang'] }], difficulty }, db);
      const wind = new Map<string, { t: number; at: number }>(); // theo từng người và từng bóng
      let n = 0;
      while (!s.result() && s.tick < 3600) {
        const cols = all(s, 'obj.huan_stamp') as EntityViewX[];
        s.step([bot ? bot(s.snapshot()) : 0]);
        const v = s.snapshot();
        for (const e of v.entities) { const m = /^move:([^:]+):startup$/.exec(e.state); if (e.team === 1 && m) wind.set(`${m[1]}#${e.id}`, { t: e.stateTick, at: s.tick }); if (e.defId === who) expect((e as EntityViewX).faint && /:startup$/.test(e.state) && e.signal ? 1 : 0).toBe(0); }
        n = me(s)?.state === 'hitstun' ? n + 1 : 0;
        expect(n).toBeLessThan(115); // tuyệt kỹ ba nhịp có báo trước (~84 tick) cộng một nhát ngay trước nó
        for (const e of s.drainEvents()) if (e.type === 'hit' && v.teams[0]!.members.some((x) => x.entityId === e.targetId)) {
          hits++;
          if (e.moveId === 'move.huan.column') expect(cols.some((c) => c.stateTick >= 24 && (c.meter ?? 0) > 0.8)).toBe(true);
          else expect(Math.max(0, ...[...wind].filter(([k, x]) => k.startsWith(`${e.moveId}#`) && s.tick - x.at < 60).map(([, x]) => x.t)), e.moveId).toBeGreaterThanOrEqual(23);
        }
      }
    }
    expect(hits).toBeGreaterThan(5);
  });
  it.each(ROOMS)('%s: đứng yên thì thua; bot chậm thắng phần lớn; bot giỏi thắng', (id) => {
    const s = story(id);
    while (!s.result() && s.tick < 7200) s.step([0]);
    expect(s.result()?.outcome).toBe('lose');
    const slow = trial(db, id, 'normal', 'slow', 24).win;
    expect(slow).toBeGreaterThanOrEqual(0.6);
    expect(slow).toBeLessThan(1);
    expect(trial(db, id, 'normal', 'good', 12).win).toBeGreaterThanOrEqual(0.9);
  }, 60_000);
  it('thua là lùi lại: không có sự kiện ko, đồ trên sân tắt hết, phòng xong sau một nhịp', () => {
    for (const [id, who] of ROOMS) {
      const s = story(id, ['an', 'quang'], { seed: 2 });
      const bot = makeStoryBot();
      const ev: SimEvent[] = [];
      let out: SimSnapshot | null = null;
      while (!s.result() && s.tick < 7200) { s.step([bot(s.snapshot())]); ev.push(...s.drainEvents()); if (!out && me(s, 1).state === 'yield') out = s.snapshot(); }
      expect(s.result()?.outcome, id).not.toBe('lose');
      expect(ev.some((e) => e.type === 'ko' && e.defId === who), id).toBe(false);
      expect(out, id).not.toBeNull();
      expect(out!.entities.filter((e) => e.team === 1 && e.defId !== who)).toHaveLength(0);
      expect(out!.entities.find((e) => e.defId === who)!.flags & EntityFlag.Ko).toBeTruthy();
    }
  });
  it('A2: chỉ lấy thân che, không đánh, vẫn giữ được bản thử ở phần lớn lượt', () => {
    let win = 0;
    for (let seed = 1; seed <= 10; seed++) { const s = story('room.a2.lau_dau', ['an', 'quang'], { seed }); const bot = makeStoryBot({ pacifist: true }); while (!s.result() && s.tick < 7200) s.step([bot(s.snapshot())]); if (s.result()?.outcome === 'che_du') { win++; expect(s.result()!.dealtDamage).toBe(false); } }
    expect(win).toBeGreaterThanOrEqual(5);
  });
  it('B2: chỉ đỡ, không đánh, thì băng của Quyên hết và chị dừng', () => {
    let win = 0;
    for (let seed = 1; seed <= 10; seed++) { const s = story('room.b2.cai_hop', ['an', 'quang'], { seed }); while (!s.result() && s.tick < 10800) s.step([guardOnly(s.snapshot())]); if (s.result()?.outcome === 'concede') { win++; expect(s.result()!.dealtDamage).toBe(false); } }
    expect(win).toBeGreaterThanOrEqual(5);
  });
  it('C1: bóc đủ năm tem thì Huân dừng dù còn máu', () => {
    const files = structuredClone(db.files);
    for (const r of (files['content/rooms/c1.json'] as { rooms: { id: string; rival?: { hp: number } }[] }).rooms) if (r.rival) r.rival.hp = 90000;
    const s = story('room.c1.phan_le', ['an', 'quang'], { seed: 2, upgrades: [] }, { files });
    let k = 0;
    while (!s.result() && s.tick < 10800) {
      const v = s.snapshot();
      const m = me(s);
      const z = v.entities.find((e) => e.defId === 'obj.huan_stamp');
      const g = guardOnly(v);
      const dx = z && m ? mid(z) - mid(m) : 0;
      s.step([g || !z ? g : Math.abs(dx) > 42 ? (dx < 0 ? Btn.Left : Btn.Right) : dx * m.facing < 0 ? (dx < 0 ? Btn.Left : Btn.Right) : k++ % 6 === 0 ? Btn.Attack : 0]);
    }
    expect(s.result()?.outcome).toBe('concede');
    expect(s.snapshot().objective).toMatchObject({ progress: 5, goal: 5, labelKey: 'obj.sim.rival.huan' });
  });
  it('đánh tới khi đối thủ hết máu: A2 trả danh_lui, B2 và C1 trả win; phòng không khai outcomes thì vẫn là win', () => {
    const files = structuredClone(db.files);
    const plain = structuredClone(db.files);
    for (const f of ['a2', 'b2', 'c1']) for (const F of [files, plain]) for (const r of (F[`content/rooms/${f}.json`] as { rooms: { rival?: { hp: number }; outcomes?: string[] }[] }).rooms) if (r.rival) { r.rival.hp = 60; if (F === plain) delete r.outcomes; }
    const beat = (id: string, F: typeof files): string | undefined => { const s = story(id, ['an', 'quang'], { seed: 2 }, { files: F }); const bot = makeStoryBot(); while (!s.result() && s.tick < 7200) s.step([bot(s.snapshot())]); return s.result()?.outcome; };
    expect(ROOMS.map(([id]) => beat(id, files))).toEqual(['danh_lui', 'win', 'win']);
    expect(ROOMS.map(([id]) => beat(id, plain))).toEqual(['win', 'win', 'win']);
  });
});
