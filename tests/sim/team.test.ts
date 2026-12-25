import { describe, expect, it } from 'vitest';
import type { ContentDb } from '../../src/contract/content';
import { Btn, close, db, duel, ent, rules, run, until } from './util';

/** db với rules.json bị vá, để dựng ca biên mà không cần chơi dài. */
function patch(fn: (r: any) => void, extra: Record<string, unknown> = {}): ContentDb {
  const r = JSON.parse(JSON.stringify(rules));
  fn(r);
  return { files: { ...db.files, 'content/combat/rules.json': r, ...extra } };
}
const members = (s: ReturnType<typeof duel>, t: number) => s.snapshot().teams[t]!.members;

describe('Tag', () => {
  it('đổi người, hồi đúng 6 s (360 tick), bấm sớm bị từ chối', () => {
    const s = duel(['an', 'linh'], ['quang', 'son']);
    const ev = run(s, 1, Btn.Tag);
    const t0 = s.tick;
    expect(ev.find((e) => e.type === 'tag')).toMatchObject({ from: 'an', to: 'linh', variant: 'normal' });
    expect(s.snapshot().teams[0]!.tagCd).toBe(360);
    run(s, 100);
    const denied = run(s, 8, Btn.Tag).filter((e) => e.type === 'denied');
    expect(denied).toHaveLength(1);
    expect(denied[0]).toMatchObject({ action: 'tag', reason: 'cooldown' });
    run(s, 1);
    const e = until(s, 400, (x) => x.type === 'tag', (i) => [i % 2 ? Btn.Tag : 0, 0]);
    expect(e!.tick - t0).toBeGreaterThanOrEqual(360);
    expect(e!.tick - t0).toBeLessThanOrEqual(362);
  });
  it('Assist hồi đúng 12 s (720 tick)', () => {
    const s = duel(['an', 'son'], ['quang', 'linh']);
    expect(run(s, 1, Btn.Assist).some((e) => e.type === 'assist')).toBe(true);
    const t0 = s.tick;
    run(s, 1);
    const e = until(s, 800, (x) => x.type === 'assist', (i) => [i % 2 ? Btn.Assist : 0, 0]);
    expect(e!.tick - t0).toBeGreaterThanOrEqual(720);
    expect(e!.tick - t0).toBeLessThanOrEqual(722);
  });
  it('Combo Tag: trừ năng lượng, bỏ qua hồi, người ra đánh nốt chiêu', () => {
    const s = duel(['quang', 'linh'], ['son', 'an']);
    close(s, 60);
    const before = s.snapshot().teams[0]!.energy;
    s.step([Btn.Skill1, 0]);
    const hit = until(s, 40, (e) => e.type === 'hit');
    expect(hit).toBeTruthy();
    const mid = s.snapshot().teams[0]!.energy;
    const tag = until(s, 14, (e) => e.type === 'tag', (i) => [i === 0 ? Btn.Tag : 0, 0]);
    expect(tag).toMatchObject({ variant: 'combo', to: 'linh' });
    expect(s.snapshot().teams[0]!.energy).toBe(mid - rules.tag.comboCost);
    expect(mid).toBeGreaterThan(before);
    expect(s.snapshot().entities.filter((e) => e.team === 0 && e.kind === 'fighter')).toHaveLength(2);
    run(s, 60);
    expect(s.snapshot().entities.filter((e) => e.team === 0 && e.kind === 'fighter')).toHaveLength(1);
  });
  it('Emergency Tag: chỉ khi đang bị đánh, cần đủ năng lượng, đẩy địch ra', () => {
    const go = (start: number): ReturnType<typeof run> => {
      const s = duel(['an', 'linh'], ['son', 'quang'], {}, patch((r) => { r.energy.start = start; }));
      close(s);
      s.step([0, Btn.Attack]);
      until(s, 40, (e) => e.type === 'hit');
      const ev = [] as ReturnType<typeof run>;
      for (let i = 0; i < 16; i++) { s.step([i === 0 ? Btn.Tag : 0, 0]); ev.push(...s.drainEvents()); }
      if (start >= 50) expect(s.snapshot().teams[0]!.energy).toBeLessThan(start - 45);
      return ev;
    };
    expect(go(60).find((e) => e.type === 'tag')).toMatchObject({ variant: 'emergency' });
    const poor = go(10);
    expect(poor.some((e) => e.type === 'tag')).toBe(false);
    expect(poor.find((e) => e.type === 'denied')).toMatchObject({ reason: 'energy' });
  });
  it('đòn trúng đúng tick Tag bị trượt; muộn một tick thì Tag thường không còn', () => {
    const S = 10; // startup move.son.attack
    const go = (tagAt: number): { hit: boolean; tag?: string } => {
      const s = duel(['an', 'linh'], ['son', 'quang'], {}, patch((r) => { r.energy.start = 0; }));
      close(s);
      let hit = false;
      let tag: string | undefined;
      for (let i = 0; i <= S + 6; i++) {
        s.step([i === tagAt ? Btn.Tag : 0, i === 0 ? Btn.Attack : 0]);
        for (const e of s.drainEvents()) { if (e.type === 'hit') hit = true; if (e.type === 'tag') tag = e.variant; }
      }
      return { hit, tag };
    };
    expect(go(S)).toEqual({ hit: false, tag: 'normal' });
    expect(go(S + 1)).toEqual({ hit: true, tag: undefined });
  });
});

describe('máu', () => {
  it('máu xám chỉ hồi một phần, chỉ khi dự bị', () => {
    const s = duel(['an', 'linh'], ['son', 'quang']);
    close(s);
    s.step([0, Btn.Attack]);
    until(s, 40, (e) => e.type === 'hit');
    run(s, 60);
    const m0 = members(s, 0)[0]!;
    const lost = m0.maxHp - m0.hp;
    expect(m0.grey).toBeGreaterThan(0);
    expect(m0.grey).toBeLessThan(lost);
    run(s, 60);
    expect(members(s, 0)[0]!.hp).toBe(m0.hp);
    run(s, 1, Btn.Tag);
    run(s, 400, Btn.Left);
    const m1 = members(s, 0)[0]!;
    expect(m1.hp).toBeGreaterThan(m0.hp);
    expect(m1.hp).toBeLessThan(m1.maxHp);
    expect(m1.grey).toBe(0);
  });
  it('bị hạ thì đồng đội tự vào (forced); hạ cả hai là thua', () => {
    const weak = JSON.parse(JSON.stringify(db.files['content/combat/fighters.json']));
    for (const f of weak.fighters) if (f.id === 'an' || f.id === 'linh') f.hp = 20;
    const s = duel(['an', 'linh'], ['son', 'quang'], {}, patch(() => {}, { 'content/combat/fighters.json': weak }));
    close(s);
    let forced = false;
    for (let i = 0; i < 1500 && !s.result(); i++) {
      const gap = ent(s, 0) ? ent(s, 1).x - ent(s, 0).x : 0;
      s.step([0, (i % 8 < 2 ? Btn.Attack : 0) | (gap > 24 ? Btn.Left : gap < -24 ? Btn.Right : 0)]);
      if (s.drainEvents().some((e) => e.type === 'tag' && e.variant === 'forced')) forced = true;
    }
    expect(forced).toBe(true);
    expect(s.result()).toMatchObject({ outcome: 'lose', winnerTeam: 1, reason: 'ko' });
  });
  it('KO đồng thời cùng tick ⇒ hòa double_ko', () => {
    const weak = JSON.parse(JSON.stringify(db.files['content/combat/fighters.json']));
    for (const f of weak.fighters) f.hp = 20;
    const s = duel(['an', 'quang'], ['an', 'quang'], {}, patch(() => {}, { 'content/combat/fighters.json': weak }));
    close(s, 24);
    const kos: number[] = [];
    // vòng 1: hai An đánh cùng tick; vòng 2: hai Quang
    for (let round = 0; round < 2; round++) {
      close(s, 24);
      s.step([Btn.Attack, Btn.Attack]);
      for (let i = 0; i < 40; i++) { s.step([0, 0]); for (const e of s.drainEvents()) if (e.type === 'ko') kos.push(e.tick); }
      run(s, 120);
    }
    expect(kos).toHaveLength(4);
    expect(kos[0]).toBe(kos[1]);
    expect(kos[2]).toBe(kos[3]);
    expect(s.result()).toMatchObject({ outcome: 'draw', winnerTeam: null, reason: 'double_ko', teamHpRatio: [0, 0] });
  });
});

describe('luật trận', () => {
  it.each(['an', 'quang', 'linh', 'son'])('trần combo: %s spam mọi nút vẫn phải nhả nạn nhân', (id) => {
    const mate = id === 'linh' ? 'son' : 'linh';
    const s = duel([id, mate], ['quang', 'an'], {}, patch((r) => { r.energy.start = 100; r.energy.onHurt = 50; r.duel.seconds = 60; }));
    close(s, 30);
    const spam = [Btn.Attack, Btn.Skill1, Btn.Attack, Btn.Skill2, Btn.Attack, Btn.Assist, Btn.Attack, Btn.Tag, Btn.Attack, Btn.Ultimate, Btn.Jump];
    let stun = 0;
    let longest = 0;
    let most = 0;
    for (let i = 0; i < 3600 && !s.result(); i++) {
      const b = ent(s, 1);
      const a = ent(s, 0);
      const dir = b.x > a.x + 18 ? Btn.Right : b.x < a.x - 18 ? Btn.Left : 0;
      s.step([(i % 2 ? (spam[(i >> 1) % spam.length] as number) : 0) | dir, 0]);
      const v = s.snapshot();
      most = Math.max(most, v.teams[0]!.comboHits);
      if (v.hitstop === 0) stun = ent(s, 1).state === 'hitstun' ? stun + 1 : 0;
      longest = Math.max(longest, stun);
    }
    expect(most).toBeGreaterThan(2);
    expect(most).toBeLessThanOrEqual(rules.combo.maxHits);
    expect(longest).toBeLessThan(rules.combo.maxTicks + 60);
  });
  it('hết giờ 120 s: so tổng tỷ lệ máu', () => {
    const s = duel(['an', 'linh'], ['son', 'quang']);
    close(s);
    s.step([Btn.Attack, 0]);
    run(s, 7199 - s.tick);
    expect(s.result()).toBeNull();
    run(s, 1);
    expect(s.tick).toBe(7200);
    expect(s.result()).toMatchObject({ outcome: 'win', winnerTeam: 0, reason: 'timeout', dealtDamage: true });
    expect(s.result()!.teamHpRatio[0]).toBe(2);
  });
  it('không ai chạm ai ⇒ hòa, và cả hai bị rút năng lượng vì kéo giờ', () => {
    const s = duel(['an', 'linh'], ['son', 'quang']);
    run(s, 7200);
    expect(s.result()).toMatchObject({ outcome: 'draw', reason: 'timeout', dealtDamage: false });
    expect(s.snapshot().teams.map((t) => t.energy)).toEqual([0, 0]);
  });
  it('cấu hình sai bị từ chối', () => {
    const mk = (m: string[], upgrades?: string[]) => () => {
      const s = duel(m, ['son', 'quang']);
      return s && upgrades;
    };
    expect(mk(['an', 'an'])).toThrow(/differ/);
    expect(mk(['an'])).toThrow(/size/);
    expect(mk(['an', 'tin'])).toThrow(/playable/);
    expect(duel(['an', 'linh'], ['an', 'linh']).result()).toBeNull();
  });
});
