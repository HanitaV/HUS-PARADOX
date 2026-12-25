import { describe, expect, it } from 'vitest';
import { makeStoryBot } from '../../src/sim';
import type { RoomSpec } from '../../src/contract/content';
import { EntityFlag, type Sim, type SimEvent } from '../../src/contract/sim';
import { Btn, ent, run, story } from './util';
import { FOLDED, botPlay, custom, find, wave, writerRooms } from './ext_util';

const K = 'obj.sim.hold';
const cx = (e: { x: number; w: number }): number => e.x + e.w / 2;
/** Đi tới x rồi đứng. */
function walk(s: Sim, x: number, max = 900): void {
  for (let i = 0; i < max && Math.abs(cx(ent(s, 0)) - x) > 4; i++) s.step([cx(ent(s, 0)) < x ? Btn.Right : Btn.Left]);
}

describe('protect', () => {
  const room = (o: Partial<RoomSpec> = {}): Partial<RoomSpec> => ({ template: 'arena', objective: { type: 'protect', propId: 'prop.x', hp: 50, seconds: 20, labelKey: K }, waves: [wave('enemy.ban_nhap', 2, 'both')], ...o });
  it('bot giữ được đủ giây thì thắng, view đếm giây', () => {
    const s = custom(room());
    const v = s.snapshot().objective!;
    expect(v).toMatchObject({ type: 'protect', labelKey: K, progress: 0, goal: 20 });
    expect(find(s, 'prop.x')[0]!.signal).toBe('sig.objective');
    expect(botPlay(s, 40)).toMatchObject({ outcome: 'win', reason: 'objective' });
  });
  it('bỏ mặc thì địch nhắm vật chứ không nhắm người, vật vỡ là thua', () => {
    const s = custom(room());
    const prop = find(s, 'prop.x')[0]!.id;
    const ev = run(s, 1100);
    const hits = ev.filter((e) => e.type === 'hit');
    expect(hits.length).toBeGreaterThan(3);
    expect(hits.every((e) => e.type === 'hit' && e.targetId === prop)).toBe(true);
    expect(s.result()).toMatchObject({ outcome: 'lose', reason: 'objective' });
  });
  it('lấy thân che và đỡ thì vật không mất máu', () => {
    const o = room({ waves: [wave('enemy.ban_nhap', 1, 'right')] });
    const s = custom(o, ['son']);
    walk(s, 253);
    for (let i = 0; i < 900; i++) s.step([cx(ent(s, 0)) < 246 ? Btn.Right : Btn.Guard | Btn.Right]); // đỡ thì bị đẩy lùi, phải bước lại chỗ che
    expect(find(s, 'prop.x')[0]!.hp).toBe(50);
    const t = custom(o, ['son']);
    run(t, 960);
    expect(find(t, 'prop.x')[0]?.hp ?? 0).toBeLessThan(50);
  });
});

describe('hold', () => {
  const room = (zones: number, seconds: number, o: Partial<RoomSpec> = {}): Partial<RoomSpec> => ({ template: 'corridor', screens: 1, objective: { type: 'hold', zones, seconds, labelKey: K }, ...o });
  it('seconds là TỔNG: rời vùng thì ngừng tích, không tụt, quay lại tích tiếp', () => {
    const s = custom(room(1, 6));
    walk(s, 240);
    run(s, 180);
    const a = s.snapshot().objective!.progress;
    expect(a).toBeGreaterThanOrEqual(2);
    walk(s, 60);
    run(s, 300);
    expect(s.snapshot().objective!.progress).toBeLessThanOrEqual(a + 1);
    const kept = s.snapshot().objective!.progress;
    expect(kept).toBeGreaterThanOrEqual(a);
    expect(s.result()).toBeNull();
    walk(s, 240);
    run(s, 60 * (6 - kept) + 10);
    expect(s.result()?.outcome).toBe('win');
  });
  it('nhiều vùng: vùng sáng đổi chỗ, báo trước 90 tick ở vùng kế', () => {
    const s = custom(room(3, 60, { screens: 2 }));
    const bot = makeStoryBot();
    let warn = -1;
    let moved = 0;
    let at = cx(find(s, 'prop.hold_zone')[0]!);
    for (let i = 0; i < 3600 && !s.result(); i++) {
      s.step([bot(s.snapshot())]);
      for (const e of s.drainEvents()) if (e.type === 'telegraph' && e.signal === 'sig.objective') warn = i;
      const z = find(s, 'prop.hold_zone');
      expect(z).toHaveLength(1);
      if (cx(z[0]!) !== at) { at = cx(z[0]!); moved++; expect(i - warn).toBeGreaterThanOrEqual(89); }
    }
    expect(moved).toBeGreaterThan(1);
  });
  it('thua được: hết giờ, hoặc bị hạ', () => {
    const s = custom(room(1, 6, { timeLimitSeconds: 4 }));
    run(s, 300);
    expect(s.result()).toMatchObject({ outcome: 'lose', reason: 'timeout' });
    const t = custom(room(1, 60, { waves: [wave('enemy.ban_nhap', 3, 'both')] }), ['an']);
    run(t, 7200);
    expect(t.result()).toMatchObject({ outcome: 'lose', reason: 'ko' });
  });
  it.each(['bridge', 'vertical'] as const)('biến thể có người đi theo (%s + noKillWin): chỉ bước khi có người giữ, tới nơi là thắng', (template) => {
    const s = custom(room(2, 8, { template, screens: 2, noKillWin: true }));
    const start = find(s, 'npc.nguoi_di_theo')[0]!;
    run(s, 120);
    expect(find(s, 'npc.nguoi_di_theo')[0]).toMatchObject({ x: start.x, state: 'idle' });
    const gaps0 = s.snapshot().room.platforms.length;
    const bot = makeStoryBot({ pacifist: true });
    let bridged = 0;
    let before = s.snapshot();
    for (let i = 0; i < 7200 && !s.result(); i++) {
      s.step([bot(before)]);
      const now = s.snapshot();
      const a = before.entities.find((e) => e.defId === 'npc.nguoi_di_theo')!;
      const b = now.entities.find((e) => e.defId === 'npc.nguoi_di_theo')!;
      if (a.x !== b.x || a.y !== b.y) {
        const p = now.entities.find((e) => e.kind === 'fighter')!;
        const z = before.entities.find((e) => e.defId === 'prop.hold_zone')!;
        expect(Math.abs(cx(p) - cx(z))).toBeLessThanOrEqual(z.w / 2 + 6);
      }
      bridged = Math.max(bridged, now.room.platforms.length - gaps0);
      before = now;
    }
    expect(s.result()).toMatchObject({ outcome: 'win', dealtDamage: false });
    if (template === 'bridge') expect(bridged).toBeGreaterThan(0);
  });
});

describe('escort', () => {
  const room = (lanes: 1 | 2, o: Partial<RoomSpec> = {}): Partial<RoomSpec> => ({ template: 'hall', screens: 2, objective: { type: 'escort', lanes, labelKey: K }, ...o });
  it('xe tự lăn, có người kèm thì nhanh hơn, bỏ trống thì chậm chứ không chết', () => {
    const go = (stay: boolean): number => { const s = custom(room(1)); run(s, 30, Btn.Right); if (!stay) walk(s, 10); const a = find(s, 'prop.xe_ho_tong')[0]!.x; run(s, 60); return find(s, 'prop.xe_ho_tong')[0]!.x - a; };
    expect(go(false)).toBeGreaterThan(5);
    expect(go(true)).toBeGreaterThan(go(false) * 1.8);
  });
  it('địch đứng chắn thì xe dừng, mòn máu; bỏ mặc thì thua', () => {
    const s = custom(room(1, { waves: [wave('enemy.ban_nhap', 3, 'right')] }));
    let blocked = 0;
    for (let i = 0; i < 9000 && !s.result(); i++) { s.step([Btn.Left]); if (find(s, 'prop.xe_ho_tong')[0]?.state === 'blocked') blocked++; }
    expect(blocked).toBeGreaterThan(60);
    expect(s.result()).toMatchObject({ outcome: 'lose', reason: 'objective' });
  });
  it('hai làn: hai xe hai tầng; Tag cạnh xe thì người vừa rời sân ở lại đẩy', () => {
    const s = custom(room(2));
    const y = find(s, 'prop.xe_ho_tong').map((c) => c.y);
    expect(new Set(y).size).toBe(2);
    run(s, 20, Btn.Right);
    run(s, 2);
    s.step([Btn.Tag]);
    run(s, 5);
    const n = s.snapshot().entities.find((e) => e.kind === 'npc');
    expect(n?.defId).toBe('an');
    walk(s, 400);
    const low = (): number => find(s, 'prop.xe_ho_tong').find((c) => c.y > 180)!.x;
    const a = low();
    run(s, 60);
    expect(low() - a).toBeGreaterThan(35); // không ai của người chơi ở cạnh mà vẫn đủ tốc
  });
  it('hai làn: An một mình vẫn thắng, chậm hơn đi hai người', () => {
    const time = (m: string[]): number => { let t = 0; for (const seed of [1, 2, 3]) { const s = story('room.a1.gia_xoay', m, { seed, ...FOLDED }); expect(botPlay(s, 240)?.outcome, `${m} ${seed}`).toBe('win'); t += s.tick; } return t; };
    expect(time(['an'])).toBeGreaterThan(time(['an', 'son']));
  });
});

describe('sort', () => {
  const room = (pairs: number, o: Partial<RoomSpec> = {}): Partial<RoomSpec> => ({ template: 'corridor', screens: 2, objective: { type: 'sort', pairs, labelKey: K }, ...o });
  it('mỗi vật khóa đúng vào vùng cùng dấu', () => {
    const s = custom(room(5));
    expect(botPlay(s, 200)?.outcome).toBe('win');
    expect(s.result()!.dealtDamage).toBe(false);
    const v = s.snapshot();
    const toks = v.entities.filter((e) => e.defId.startsWith('prop.sort.'));
    expect(toks).toHaveLength(5);
    expect(new Set(toks.map((t) => t.defId)).size).toBe(3);
    for (const t of toks) {
      expect(t.state).toBe('locked');
      expect(v.entities.some((z) => z.defId === t.defId.replace('sort.', 'sort_zone.') && z.state === 'locked' && Math.abs(cx(z) - cx(t)) < 1)).toBe(true);
    }
    expect(v.objective).toMatchObject({ progress: 5, goal: 5 });
  });
  it('đánh trúng thì vật văng đi', () => {
    const s = custom(room(1), ['an']);
    const t = find(s, 'prop.sort.tron')[0]!;
    walk(s, cx(t) - 22);
    const x = cx(find(s, 'prop.sort.tron')[0]!);
    s.step([Btn.Right]);
    s.step([Btn.Attack]);
    run(s, 40);
    expect(cx(find(s, 'prop.sort.tron')[0]!)).toBeGreaterThan(x + 20);
  });
  it('không đẩy gì thì hết giờ là thua', () => {
    const s = custom(room(2, { timeLimitSeconds: 3 }));
    run(s, 200);
    expect(s.result()).toMatchObject({ outcome: 'lose', reason: 'timeout' });
  });
  it('twin: vật ở hai lớp, Tag là sang lớp kia, không Tag thì không chạm được vật lớp kia', () => {
    const s = custom(room(4, { template: 'twin', screens: 1 }));
    const lay = (e: { flags: number }): number => e.flags & EntityFlag.Layer2;
    expect(new Set(s.snapshot().entities.filter((e) => e.defId.startsWith('prop.sort.')).map(lay)).size).toBe(2);
    expect(lay(ent(s, 0))).toBe(0);
    s.step([Btn.Tag]);
    run(s, 2);
    expect(lay(ent(s, 0))).toBe(EntityFlag.Layer2);
    expect(find(s, 'prop.layer_door')).toHaveLength(0);
    expect(botPlay(s, 200)?.outcome).toBe('win');
  });
  it('twin: đi một mình có cửa đổi lớp nên không kẹt', () => {
    const s = custom(room(4, { template: 'twin', screens: 1 }), ['an']);
    expect(find(s, 'prop.layer_door')).toHaveLength(1);
    expect(botPlay(s, 200)?.outcome).toBe('win');
  });
});

describe('noKillWin và giới hạn giờ', () => {
  it('mọi phòng noKillWin thắng được mà không gây sát thương', () => {
    const list = writerRooms.filter((r) => r.noKillWin);
    expect(list.length).toBeGreaterThan(8);
    for (const r of list) {
      const s = story(r.id, ['an', 'quang'], { seed: 1, ...FOLDED });
      const x = botPlay(s, 240, { pacifist: true, prefer: r.interacts?.find((i) => i.outcome)?.id });
      expect(x, r.id).toMatchObject({ dealtDamage: false, winnerTeam: 0 });
    }
  });
  it('có đánh trúng thì dealtDamage là true', () => {
    const s = custom({ noKillWin: true, screens: 1, objective: { type: 'survive', seconds: 12 }, waves: [wave('enemy.ban_nhap')] });
    botPlay(s, 20);
    expect(s.result()).toMatchObject({ outcome: 'win', dealtDamage: true });
  });
  it('defeat + noKillWin: địch không bị đánh thì tự bỏ đi', () => {
    const s = custom({ noKillWin: true, screens: 1, waves: [wave('enemy.ban_nhap'), { at: { afterWave: 0 }, enemies: [{ defId: 'enemy.ban_nhap', count: 1, side: 'right' }] }] });
    expect(botPlay(s, 120, { pacifist: true })).toMatchObject({ outcome: 'win', dealtDamage: false });
  });
  it('timeLimitSeconds của phòng thật', () => {
    const r = writerRooms.find((x) => x.timeLimitSeconds)!;
    const s = story(r.id, ['an', 'son'], FOLDED);
    expect(s.snapshot().timerTicks).toBe(r.timeLimitSeconds! * 60);
  });
});

describe('vật theo cờ truyện: nếp gấp chắn tia', () => {
  const shot = (flag: boolean): { folds: number; hits: number; beams: number } => {
    const s = story('room.pro.nep_gap', ['son'], { storyFlags: { 'pro.folded': flag } });
    let hits = 0;
    let beams = 0;
    for (let i = 0; i < 1800; i++) {
      const x = cx(ent(s, 0));
      s.step([x < 198 ? Btn.Right : x > 202 ? Btn.Left : 0]);
      for (const e of s.drainEvents()) { if (e.type === 'hit') hits++; if (e.type === 'cue' && e.cueId === 'cue.sim.beam') beams++; }
    }
    return { folds: s.snapshot().entities.filter((e) => e.signal === 'sig.safe').length, hits, beams };
  };
  it('có cờ: đứng sau nếp gấp thì tia bị chặn; không cờ: không có nếp gấp và trúng tia', () => {
    const on = shot(true);
    const off = shot(false);
    expect(on.folds).toBeGreaterThan(0);
    expect(on.beams).toBeGreaterThan(3);
    expect(on.hits).toBe(0);
    expect(off.folds).toBe(0);
    expect(off.hits).toBeGreaterThan(0);
  });
});

describe('phòng của biên kịch', () => {
  it('bot kết thúc được mọi phòng không trùm, không ném lỗi, không NaN', () => {
    const lost: string[] = [];
    for (const r of writerRooms) for (const members of [['an', 'son'], ['an']]) {
      const s = story(r.id, members, { seed: 5, ...FOLDED });
      const x = botPlay(s, 240, { prefer: r.interacts?.find((i) => i.outcome)?.id });
      expect(x, `${r.id} ${members}`).not.toBeNull();
      expect(JSON.stringify(s.snapshot()), r.id).not.toMatch(/"(x|y)":null/);
      if (x!.outcome === 'lose') lost.push(`${r.id} ${members}`);
    }
    // Bot chơi vụng nên được phép thua ít phòng khó; danh sách in ra để cân bằng
    if (lost.length) console.info(`bot lost: ${lost.join(', ')}`);
    expect(lost.length).toBeLessThanOrEqual(4);
  }, 60000);
  it('tất định: cùng seed + input ⇒ cùng hash, mọi phòng', () => {
    for (const r of writerRooms) {
      const go = (): number[] => {
        const s = story(r.id, ['an', 'linh'], { seed: 9, upgrades: ['up.toan_cao_cap_vnu', 'up.nhip_go_hut', 'up.giay_than'], ...FOLDED });
        const bot = makeStoryBot();
        const h: number[] = [];
        for (let i = 0; i < 1800 && !s.result(); i++) { s.step([bot(s.snapshot())]); if (i % 60 === 0) h.push(s.hash()); }
        return h;
      };
      expect(go(), r.id).toEqual(go());
    }
  }, 60000);
  it('phát sự kiện objective khi tiến độ đổi', () => {
    const ev: SimEvent[] = [];
    botPlay(story('room.b.tach_ma', ['an', 'son'], FOLDED), 240, {}, ev);
    expect(ev.filter((e) => e.type === 'objective' && e.objectiveType === 'sort').length).toBeGreaterThanOrEqual(4);
  });
});

describe('cờ b2.side.banh_xe', () => {
  it('xe ở phòng B2 lăn nhanh hơn khi đã lắp lại bánh; phòng ngoài B2 không đổi', () => {
    const far = (roomId: string, flags: Record<string, boolean>): number => {
      const s = story(roomId, ['an'], { storyFlags: flags });
      const x0 = find(s, 'prop.xe_ho_tong')[0]!.x;
      for (let i = 0; i < 200; i++) s.step([0]);
      return find(s, 'prop.xe_ho_tong')[0]!.x - x0;
    };
    const on = { 'b2.side.banh_xe': true };
    for (const id of ['room.b2.bo_dem', 'room.b2.bo_dem_tat']) expect(far(id, on) / far(id, {})).toBeCloseTo(1.2, 1);
    const s = (f: Record<string, boolean>): number => { const g = custom({ template: 'hall', screens: 2, objective: { type: 'escort', lanes: 1, labelKey: 'obj.sim.escort' } }, ['an'], { storyFlags: f }); const x = find(g, 'prop.xe_ho_tong')[0]!.x; for (let i = 0; i < 200; i++) g.step([0]); return find(g, 'prop.xe_ho_tong')[0]!.x - x; };
    expect(s(on)).toBe(s({}));
  });
});
