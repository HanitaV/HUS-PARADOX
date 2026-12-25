import { describe, expect, it } from 'vitest';
import { createSim } from '../../src/sim';
import type { Sim, SimEvent } from '../../src/contract/sim';
import { Btn, close, db, duel, ent, rules, run, story, until } from './util';

const rich = { files: { ...db.files, 'content/combat/rules.json': { ...rules, energy: { ...rules.energy, start: 100 } } } };
/** Bấm một nút ở tick đầu rồi chờ n tick, gom sự kiện. */
function press(s: Sim, b: number, n: number): SimEvent[] {
  s.step([b, 0]);
  return [...s.drainEvents(), ...run(s, n)];
}
const reacted = (ev: SimEvent[], id: string): boolean => ev.some((e) => e.type === 'reaction' && e.reactionId === id);
const has = (s: Sim, defId: string) => s.snapshot().entities.filter((e) => e.defId === defId);

describe('sáu phản ứng, sáu hành vi', () => {
  it('An+Quang: Lặp đòn lên người đang bị hút ⇒ treo lơ lửng', () => {
    const s = duel(['an', 'quang'], ['son', 'linh'], {}, rich);
    close(s);
    press(s, Btn.Attack, 22); // có đòn để lặp
    s.step([Btn.Assist, 0]); // Quang kéo
    const pull = until(s, 40, (e) => e.type === 'hit' && e.moveId === 'move.quang.assist');
    expect(pull).toBeTruthy();
    const ev = press(s, Btn.Skill1, 24);
    expect(reacted(ev, 'reaction.lap_lo_lung')).toBe(true);
    run(s, 20);
    expect(ent(s, 1).y + ent(s, 1).h).toBeLessThan(225);
  });
  it('An+Linh: dư ảnh kích lại cặn hoá chất ⇒ nổ lần nữa', () => {
    const s = duel(['linh', 'an'], ['son', 'quang'], {}, rich);
    close(s, 78);
    press(s, Btn.Skill1, 30);
    press(s, Btn.Skill2, 40);
    expect(has(s, 'obj.chem_residue')).toHaveLength(1);
    press(s, Btn.Tag, 1);
    const z = has(s, 'obj.chem_residue')[0]!;
    for (let i = 0; i < 80 && ent(s, 0).x < z.x + 4; i++) s.step([Btn.Right, 0]);
    s.drainEvents();
    const ev = press(s, Btn.Skill1, 24);
    expect(reacted(ev, 'reaction.no_lai')).toBe(true);
    expect(has(s, 'obj.chem_residue')).toHaveLength(0);
  });
  it('An+Sơn: bật về mốc qua tinh thể ⇒ vỡ thành mảnh', () => {
    const s = duel(['an', 'son'], ['quang', 'linh'], {}, rich);
    press(s, Btn.Skill2, 14); // mốc
    press(s, Btn.Tag, 1);
    press(s, Btn.Skill1, 34); // tường trước mặt
    expect(has(s, 'obj.crystal')).toHaveLength(1);
    expect(has(s, 'obj.anchor')).toHaveLength(1);
    // Tag lại phải chờ hồi: dùng Combo Tag sau chiêu tường ở lượt khác
    const s2 = duel(['an', 'son'], ['quang', 'linh'], {}, rich);
    press(s2, Btn.Skill2, 14);
    press(s2, Btn.Tag, 1);
    run(s2, 20, Btn.Right);
    s2.step([Btn.Skill1 | Btn.Right, 0]);
    run(s2, 14);
    press(s2, Btn.Tag, 2); // combo tag → An, đứng cạnh tường
    expect(ent(s2, 0).defId).toBe('an');
    run(s2, 34, Btn.Right | Btn.Jump);
    run(s2, 20, Btn.Right);
    let ev = press(s2, Btn.Skill2, 3);
    ev = [...ev, ...run(s2, 12)];
    expect(reacted(ev, 'reaction.vo_tinh_the')).toBe(true);
    expect(has(s2, 'obj.crystal')).toHaveLength(0);
    expect(has(s2, 'obj.shard').length + ev.filter((e) => e.type === 'hit').length).toBeGreaterThan(0);
  });
  it('Quang+Linh: lực hút kéo vùng hoá chất bám theo mục tiêu', () => {
    const s = duel(['linh', 'quang'], ['son', 'an'], {}, rich);
    close(s, 78);
    press(s, Btn.Skill1, 14);
    expect(has(s, 'obj.chem_zone')).toHaveLength(1);
    press(s, Btn.Tag, 3); // skill1 của Linh cho Combo Tag
    expect(ent(s, 0).defId).toBe('quang');
    const x0 = has(s, 'obj.chem_zone')[0]!.x;
    const ev = press(s, Btn.Skill1, 60);
    expect(reacted(ev, 'reaction.keo_vung')).toBe(true);
    const z = has(s, 'obj.chem_zone')[0]!;
    expect(Math.abs(z.x - x0)).toBeGreaterThan(8);
    expect(Math.abs(z.x + z.w / 2 - ent(s, 1).x - ent(s, 1).w / 2)).toBeLessThan(12);
  });
  it('Quang+Sơn: húc vào tường ⇒ sóng chấn động chạy tới địch', () => {
    const s = duel(['son', 'quang'], ['linh', 'an'], {}, rich);
    s.step([Btn.Skill1, 0]);
    run(s, 14);
    press(s, Btn.Tag, 2);
    expect(ent(s, 0).defId).toBe('quang');
    const ev = press(s, Btn.Skill2, 70);
    expect(reacted(ev, 'reaction.song_chan')).toBe(true);
    expect(ev.some((e) => e.type === 'hit' && e.moveId === 'reaction.song_chan')).toBe(true);
    expect(has(s, 'obj.crystal')).toHaveLength(0);
  });
  it('Linh+Sơn: vùng hoá chất kết tinh thành bẫy giữ chân', () => {
    const s = duel(['linh', 'son'], ['quang', 'an'], {}, rich);
    close(s, 130);
    press(s, Btn.Skill1, 14);
    press(s, Btn.Tag, 3);
    expect(ent(s, 0).defId).toBe('son');
    const ev = press(s, Btn.Skill2, 45); // địa chấn chạy qua vùng
    expect(reacted(ev, 'reaction.ket_tinh')).toBe(true);
    const trap = has(s, 'obj.chem_trap')[0]!;
    expect(trap).toBeTruthy();
    // địch bước vào bẫy: đứng khựng dù vẫn giữ phím đi
    const got = until(s, 200, (e) => e.type === 'cue' && e.cueId === 'cue.sim.trap', () => [0, ent(s, 1).x > trap.x ? Btn.Left : Btn.Right]);
    expect(got).toBeTruthy();
    run(s, 20, 0, Btn.Left);
    const x = ent(s, 1).x;
    run(s, 15, 0, Btn.Left);
    expect(ent(s, 1).x).toBe(x);
  });
});

describe('chặn vòng phản ứng', () => {
  it('spam phản ứng không vượt trần mỗi cửa sổ và không treo', () => {
    // Bỏ mọi hồi chiêu, thừa năng lượng, đổi người liên tục
    const moves = JSON.parse(JSON.stringify(db.files['content/combat/moves.json']));
    for (const m of Object.values(moves.moves) as { cooldown?: number }[]) m.cooldown = 0;
    const r = JSON.parse(JSON.stringify(rules));
    Object.assign(r.energy, { start: 100, onHurt: 50 });
    r.tag.cooldown = 1; r.assist.cooldown = 1; r.tag.comboCost = 0; r.duel.seconds = 60;
    const cheat = { files: { ...db.files, 'content/combat/moves.json': moves, 'content/combat/rules.json': r } };
    const keys = [Btn.Skill1, Btn.Tag, Btn.Skill2, Btn.Assist, Btn.Attack, Btn.Skill1, Btn.Skill2, Btn.Tag];
    let total = 0;
    for (const [a, b] of [['an', 'quang'], ['an', 'linh'], ['an', 'son'], ['quang', 'linh'], ['quang', 'son'], ['linh', 'son']] as const) {
      const s = createSim({ mode: 'duel', seed: 3, roomId: 'arena.t1_san_thuong', teams: [{ control: 'p1', members: [a, b] }, { control: 'p2', members: ['son', 'quang'] }] }, cheat);
      const ticks: number[] = [];
      let maxEnts = 0;
      for (let i = 0; i < 3000 && !s.result(); i++) {
        const dir = ent(s, 1) && ent(s, 0) ? (ent(s, 1).x > ent(s, 0).x ? Btn.Right : Btn.Left) : 0;
        s.step([(i % 5 === 0 ? (keys[(i / 5) % keys.length] as number) : 0) | (i % 3 ? dir : 0), 0]);
        for (const e of s.drainEvents()) if (e.type === 'reaction') ticks.push(e.tick);
        maxEnts = Math.max(maxEnts, s.snapshot().entities.length);
      }
      total += ticks.length;
      for (const t of ticks) expect(ticks.filter((u) => u > t - rules.reaction.window && u <= t).length).toBeLessThanOrEqual(rules.reaction.maxInWindow);
      expect(maxEnts).toBeLessThan(40);
    }
    expect(total).toBeGreaterThan(6);
  });
});

describe('chiêu riêng', () => {
  it('Lặp đòn: ~70% sát thương, lặp lại cùng đòn thì yếu dần, không lặp dư ảnh', () => {
    const s = duel(['an', 'quang'], ['son', 'linh']);
    close(s);
    const dmg = (ev: SimEvent[]): number[] => ev.flatMap((e) => (e.type === 'hit' ? [e.damage] : []));
    const [base] = dmg(press(s, Btn.Attack, 60));
    const [e1] = dmg(press(s, Btn.Skill1, 60));
    expect(e1! / base!).toBeCloseTo(0.7, 1);
    run(s, 300);
    close(s);
    const [e2] = dmg(press(s, Btn.Skill1, 60));
    expect(e2!).toBeLessThan(e1!);
  });
  it('Nội tại An: đỡ đúng lúc xong, Lặp đòn không tốn hồi chiêu', () => {
    const s = duel(['an', 'quang'], ['son', 'linh']);
    close(s);
    s.step([0, Btn.Attack]);
    for (let i = 1; i < 20; i++) s.step([i >= 7 ? Btn.Guard : 0, 0]);
    expect(s.drainEvents().some((e) => e.type === 'parry')).toBe(true);
    run(s, 40);
    const cast = () => press(s, Btn.Skill1, 30).some((e) => e.type === 'cue' && e.cueId === 'cue.sim.echo');
    expect(cast()).toBe(true);
    expect(cast()).toBe(true); // lần một miễn hồi
    expect(cast()).toBe(false);
  });
  it('Điểm quay về: chỉ đổi vị trí, địch đánh vỡ được', () => {
    const s = duel(['an', 'quang'], ['son', 'linh']);
    press(s, Btn.Skill2, 14);
    const x0 = has(s, 'obj.anchor')[0]!.x;
    run(s, 40, Btn.Left);
    expect(Math.abs(ent(s, 0).x - x0)).toBeGreaterThan(50);
    press(s, Btn.Skill2, 12);
    expect(Math.abs(ent(s, 0).x - x0)).toBeLessThan(6);
    const b = duel(['an', 'quang'], ['son', 'linh']);
    press(b, Btn.Skill2, 14);
    run(b, 60, Btn.Left);
    for (let i = 0; i < 200 && ent(b, 1).x > x0 + 24; i++) b.step([0, Btn.Left]);
    b.step([0, Btn.Attack]);
    run(b, 30);
    expect(has(b, 'obj.anchor')).toHaveLength(0);
  });
  it('Động lượng Quang làm húc mạnh hơn', () => {
    const charge = (runUp: number): number => {
      const s = duel(['quang', 'an'], ['son', 'linh']);
      run(s, runUp / 2, Btn.Left);
      run(s, runUp / 2, Btn.Right);
      close(s, 60);
      const h = press(s, Btn.Skill2, 60).find((e) => e.type === 'hit');
      return h && h.type === 'hit' ? h.damage : 0;
    };
    expect(charge(160)).toBeGreaterThan(charge(0) * 1.15);
  });
  it('Assist An phản đòn; Assist Sơn chắn thay', () => {
    for (const [mate, expectCue] of [['an', 'cue.sim.counter'], ['son', 'cue.sim.block']] as const) {
      const s = duel(['quang', mate], ['linh', 'son']);
      // Linh ném ống nghiệm vào đội 0
      close(s, 90);
      const hp = ent(s, 0).hp;
      s.step([Btn.Assist, Btn.Attack]);
      const ev = [...s.drainEvents(), ...run(s, 60)];
      expect(ev.some((e) => e.type === 'cue' && e.cueId === expectCue), mate).toBe(true);
      if (mate === 'son') expect(ent(s, 0).hp).toBe(hp);
    }
  });
  it('tường tinh thể chặn đạn và người', () => {
    const s = duel(['son', 'an'], ['linh', 'quang']);
    s.step([Btn.Skill1, 0]);
    run(s, 40);
    const hp = ent(s, 0).hp;
    for (let i = 0; i < 100; i++) s.step([0, i % 30 === 0 ? Btn.Attack : ent(s, 1).x > 262 ? Btn.Left : 0]);
    expect(ent(s, 0).hp).toBe(hp);
    run(s, 80, 0, Btn.Left);
    const c = has(s, 'obj.crystal')[0];
    if (c) expect(ent(s, 1).x).toBeGreaterThanOrEqual(c.x + c.w - 0.01);
  });
  it('nâng cấp Story: tầm với, và món nguyền rủa trừ máu tối đa', () => {
    const s = story('room.test.defeat', ['an'], { upgrades: ['up.muc_chua_kho'] });
    expect(ent(s, 0).maxHp).toBe(950);
    expect(() => createSim({ mode: 'duel', seed: 1, roomId: 'arena.t1_san_thuong', teams: [{ control: 'p1', members: ['an', 'son'], upgrades: ['up.day_keo_dai'] }, { control: 'p2', members: ['an', 'son'] }] }, db)).toThrow(/upgrades/);
  });
});
