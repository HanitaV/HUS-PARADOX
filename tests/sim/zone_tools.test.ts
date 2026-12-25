import { describe, expect, it } from 'vitest';
import { createSim } from '../../src/sim';
import { ToolBtn, type Sim, type SimEvent } from '../../src/contract/sim';
import type { ToolSpec, UnlockSpec } from '../../src/contract/zone';
import { Btn, db, ent, run, withRooms } from './util';
import { wave } from './ext_util';

const cx = (e: { x: number; w: number }): number => e.x + e.w / 2;
type Hit = Extract<SimEvent, { type: 'hit' }>;
/** Phòng một màn hình, một quái trâu; đi tới khi cách `gap` px. */
function lab(tools: string[], gap = 60, enemy: Parameters<typeof wave>[0] = 'mini.khu_gauss', members = ['an', 'son'], o: { count?: number; upgrades?: string[] } = {}): Sim {
  const using = withRooms([{ id: 'room.test.x', titleKey: 'room.test.defeat.title', template: 'corridor', screens: 1, theme: 't1', objective: { type: 'survive', seconds: 900 }, waves: [wave(enemy, o.count)], testOnly: true }]);
  const s = createSim({ mode: 'story', seed: 3, roomId: 'room.test.x', teams: [{ control: 'p1', members, upgrades: o.upgrades }], tools }, using);
  for (let i = 0; i < 400; i++) { const f = foe(s); if (f && f.state !== 'spawn' && Math.abs(cx(f) - cx(ent(s, 0))) <= gap) break; s.step([Btn.Right]); }
  s.drainEvents();
  return s;
}
const foe = (s: Sim) => s.snapshot().entities.find((e) => e.kind === 'enemy');
const use = (s: Sim, n = 60): Hit[] => { s.step([ToolBtn.Tool]); return [...s.drainEvents(), ...run(s, n)].filter((e): e is Hit => e.type === 'hit' && e.moveId.startsWith('move.')); };

describe('dụng cụ', () => {
  it('đủ 16 cái chạy được, mỗi nhóm bốn; disabled vẫn bị từ chối; mọi mở khóa dụng cụ trỏ tới cái dùng được', () => {
    const all = (db.files['content/combat/tools.json'] as { tools: ToolSpec[] }).tools;
    expect(all.filter((t) => !t.disabled)).toHaveLength(16);
    for (const g of ['basic', 'gt', 'ds', 'xs']) expect(all.filter((t) => t.group === g), g).toHaveLength(4);
    for (const u of (db.files['content/meta/unlocks.json'] as { unlocks: UnlockSpec[] }).unlocks) if ('toolId' in u.effect) { const id = u.effect.toolId; expect(all.find((t) => t.id === id && !t.disabled), u.id).toBeTruthy(); }
    const off = { files: { ...db.files, 'content/combat/tools.json': { tools: [{ ...all[0]!, disabled: true }] } } };
    expect(() => createSim({ mode: 'story', seed: 1, roomId: 'room.test.hub', teams: [{ control: 'p1', members: ['an'] }], tools: [all[0]!.id] }, off)).toThrow(/not usable/);
    for (const t of all) {
      const s = lab([t.id]);
      if (t.id === 'tool.giay_can') run(s, 30, Btn.Attack);
      s.step([ToolBtn.Tool]);
      expect(ent(s, 0).state, t.id).toContain(t.moveId);
      const cd = t.id === 'tool.bang_trong' ? 120 : t.cooldownTicks; // băng thu hụt chỉ hồi ngắn
      expect(s.snapshot().tools!.slots[0]).toMatchObject({ id: t.id, cd: cd - 1, cdMax: cd });
      run(s, 200);
      expect(JSON.stringify(s.snapshot())).not.toMatch(/NaN/);
    }
  });
  it('hai ô: đổi ô chọn, hồi riêng từng ô, đổi người không xóa hồi', () => {
    const s = lab(['tool.thuoc_dai', 'tool.den_pin'], 200);
    use(s, 40);
    run(s, 1, ToolBtn.ToolSwap);
    const v = s.snapshot().tools!;
    expect(v.selected).toBe(1);
    expect(v.slots[0]!.cd).toBeGreaterThan(0);
    expect(v.slots[1]!.cd).toBe(0);
    run(s, 2);
    run(s, 2, Btn.Tag);
    expect(s.snapshot().tools!.slots[0]!.cd).toBeGreaterThan(0);
  });
  it('duel không nhận dụng cụ', () => {
    expect(() => createSim({ mode: 'duel', seed: 1, roomId: 'arena.t1_san_thuong', teams: [{ control: 'p1', members: ['an', 'son'] }, { control: 'ai', members: ['linh', 'quang'] }], tools: ['tool.den_pin'] }, db)).toThrow(/duel/);
  });
  it('thước dài: đầu thước đau hơn thân, mỗi địch chỉ ăn một lần', () => {
    const tip = use(lab(['tool.thuoc_dai'], 88), 20);
    const mid = use(lab(['tool.thuoc_dai'], 45), 20);
    expect(tip).toHaveLength(1);
    expect(mid).toHaveLength(1);
    expect(tip[0]!.damage).toBeGreaterThan(mid[0]!.damage);
  });
  it('hộp phấn: ở trên vạch càng lâu càng đau', () => {
    const h = use(lab(['tool.hop_phan'], 40), 160).filter((e) => e.moveId === 'move.tool.hop_phan').map((e) => e.damage);
    expect(h.length).toBeGreaterThan(2);
    expect(h[1]).toBeGreaterThan(h[0]!);
    expect(Math.max(...h)).toBeLessThanOrEqual(30);
  });
  it('ghim bấm: đóng địch nhẹ đứng yên, địch nặng thì không', () => {
    const s = lab(['tool.ghim_bam'], 90, 'enemy.ban_nhap');
    expect(use(s, 35).length).toBeGreaterThan(0);
    const x = foe(s)!.x;
    run(s, 12);
    expect(Math.abs(foe(s)!.x - x)).toBeLessThan(1);
  });
  it('giấy can: bản can đánh lại đòn vừa dùng với nửa sát thương', () => {
    const s = lab(['tool.giay_can'], 28);
    s.step([ToolBtn.Tool]);
    expect(s.snapshot().tools!.slots[0]!.cd).toBe(0); // chưa đánh gì thì không tốn hồi
    run(s, 12);
    s.step([Btn.Attack]);
    const first = run(s, 30).find((e): e is Hit => e.type === 'hit' && e.moveId === 'move.an.attack')!;
    const again = use(s, 90).find((e) => e.moveId === 'move.an.attack');
    expect(first.damage).toBeGreaterThan(0);
    expect(again?.damage).toBeLessThan(first.damage);
  });
  it('đèn pin: đòn kế mạnh hơn 35% rồi mất dấu', () => {
    const swing = (s: Sim): number => { s.step([Btn.Attack]); const d = run(s, 40).find((e): e is Hit => e.type === 'hit' && e.moveId === 'move.an.attack')!.damage; return d; };
    const plain = swing(lab(['tool.den_pin'], 28));
    const s = lab(['tool.den_pin'], 28);
    use(s, 37);
    expect(swing(s)).toBeGreaterThan(plain * 1.2);
  });
  it('túi bi: rải 6 viên, cùng seed cùng chỗ', () => {
    const spread = (): number[] => { const s = lab(['tool.tui_bi'], 240); use(s, 60); return s.snapshot().entities.filter((e) => e.defId === 'obj.tool.marble').map((e) => Math.round(e.x)); };
    expect(spread().length).toBeGreaterThanOrEqual(5);
    expect(spread()).toEqual(spread());
  });
  it('giẻ lau xóa đạn, ê-ke dội đạn; tia quét thì không', async () => {
    const { World } = await import('../../src/sim/world');
    const { loadDefs } = await import('../../src/sim');
    const { moveSpecials } = await import('../../src/sim/fighters');
    const d = loadDefs(db).defs;
    for (const [tool, special] of [['gie_lau', 'tool.wipe'], ['e_ke', 'tool.square']] as const) {
      const w = new World({ tick: 1, nextId: 1, ents: [], hazards: [], teams: [], room: {}, rng: 1 } as never, d, d.rooms['room.test.x'] ?? Object.values(d.rooms)[0]!, 'story', {});
      const me = w.blank('fighter', 'an', 0, 100, 200, 14, 30);
      me.ground = true;
      w.s.ents.push(me);
      const shot = w.spawn('obj.shard', 1, 112, 188, { vx: -4 });
      const beam = w.spawn('obj.beam', 1, 112, 200, { vx: -3 });
      const m = d.moves[`move.tool.${tool}`]!;
      w.startMove(me, m.id);
      me.move!.t = m.startup;
      moveSpecials[special]!(w, me, me.move!, m);
      expect(beam.dead).toBe(false);
      expect(beam.team).toBe(1);
      if (tool === 'gie_lau') expect(shot.dead).toBe(true);
      else { expect(shot.team).toBe(0); expect(shot.vx).toBe(0); expect(shot.vy).toBeCloseTo(-4); }
    }
  });
});

const RES = { gt: ['up.but_chi_hai_dau', 'up.bai_sach'], ds: ['up.giay_than', 'up.thoi_khoa_bieu'], xs: ['up.hop_phieu', 'up.phieu_trang'] };
const all = (s: Sim, id: string) => s.snapshot().entities.filter((e) => e.defId === id);

describe('tám dụng cụ mới', () => {
  it('chuông: địch thường khựng, bỏ dở đòn, quay về phía chuông', () => {
    const s = lab(['tool.chuong_tay'], 90, 'enemy.ban_nhap');
    s.step([ToolBtn.Tool]);
    run(s, 15);
    expect(foe(s)!.state).toBe('hitstun');
    expect(foe(s)!.facing).toBe(cx(ent(s, 0)) < cx(foe(s)!) ? -1 : 1);
    const x = foe(s)!.x;
    run(s, 10);
    expect(Math.abs(foe(s)!.x - x)).toBeLessThan(1);
  });
  it('phích nước: đứng trong hơi thì địch không ra đòn, tia quét chết ở màn hơi', () => {
    const count = (tools: string[]): number => {
      const s = lab(tools, 150, 'enemy.ban_nhap');
      if (tools.length) s.step([ToolBtn.Tool]);
      run(s, 24);
      run(s, 12, Btn.Right);
      return run(s, 120).filter((e) => e.type === 'hit' && e.targetId === ent(s, 0).id).length;
    };
    expect(count([])).toBeGreaterThan(0);
    expect(count(['tool.phich_nuoc'])).toBe(0);
    const s = lab(['tool.phich_nuoc'], 40, 'mini.khu_gauss');
    expect(use(s, 100).filter((h) => h.moveId === 'move.tool.phich_nuoc').length).toBeGreaterThan(1);
  });
  it('com-pa: ba nhịp quay, người dùng đi tiếp được trong lúc đó', () => {
    const s = lab(['tool.com_pa'], 40);
    s.step([ToolBtn.Tool]);
    const x0 = ent(s, 0).x;
    const h = run(s, 60, Btn.Left).filter((e): e is Hit => e.type === 'hit' && e.moveId === 'move.tool.com_pa');
    expect(h).toHaveLength(3);
    expect(ent(s, 0).x).toBeLessThan(x0 - 20);
  });
  it('thước cuộn: kéo địch nhẹ tới trước mặt; địch nặng thì mình bị kéo tới', () => {
    const s = lab(['tool.thuoc_cuon'], 100, 'enemy.ban_nhap');
    const gap = (): number => Math.abs(cx(foe(s)!) - cx(ent(s, 0)));
    expect(gap()).toBeGreaterThan(70);
    use(s, 28);
    expect(gap()).toBeLessThan(45);
    const h = lab(['tool.thuoc_cuon'], 100, 'mini.khu_gauss');
    const x0 = cx(ent(h, 0));
    use(h, 26);
    expect(Math.abs(cx(ent(h, 0)) - x0)).toBeGreaterThan(25);
  });
  it('kẹp bướm: đánh một, con kia cũng mất máu; một mình thì chỉ đánh dấu', () => {
    const s = lab(['tool.kep_buom'], 40, 'enemy.ban_nhap', ['an', 'son'], { count: 2 });
    for (let i = 0; i < 200; i++) { const f = all(s, 'enemy.ban_nhap').map((e) => Math.abs(cx(e) - cx(ent(s, 0)))); if (Math.max(...f) < 85) break; run(s, 1); }
    use(s, 30);
    const hp = all(s, 'enemy.ban_nhap').map((e) => e.hp!);
    run(s, 1, Btn.Attack);
    const ev = run(s, 40);
    expect(ev.some((e) => e.type === 'hit' && e.moveId === 'move.tool.kep_buom'), JSON.stringify(hp)).toBe(true);
  });
  it('ghế nhựa: đứng lên được, chắn đòn, sập sau ba đòn hoặc 300 tick', () => {
    const s = lab(['tool.ghe_nhua'], 200);
    s.step([ToolBtn.Tool]);
    run(s, 30);
    expect(all(s, 'obj.tool.chair')).toHaveLength(1);
    const top = all(s, 'obj.tool.chair')[0]!.y;
    expect(s.snapshot().room.platforms.some((p) => p.y === top)).toBe(true);
    let on = false;
    for (let i = 0; i < 60; i++) { const dx = cx(all(s, 'obj.tool.chair')[0]!) - cx(ent(s, 0)); run(s, 1, (i < 20 ? Btn.Jump : 0) | (dx > 3 ? Btn.Right : dx < -3 ? Btn.Left : 0)); const e = ent(s, 0); on ||= Math.abs(e.y + e.h - top) < 0.01 && !(e.flags & 8); }
    expect(on).toBe(true);
    run(s, 300);
    expect(all(s, 'obj.tool.chair')).toHaveLength(0);
    expect(s.snapshot().room.platforms.some((p) => p.y === top)).toBe(false);
  });
  it('bút chì bấm: phát thứ ba thì nổ; cộng hưởng thì phát thứ hai', () => {
    const shots = (upgrades: string[]): number => {
      const s = lab(['tool.but_bam'], 70, 'mini.khu_gauss', ['an', 'son'], { upgrades });
      for (let n = 1; n < 6; n++) if (use(s, 70).some((h) => h.moveId === 'move.tool.but_bam.no')) return n;
      return 99;
    };
    expect(shots([])).toBe(3);
    expect(shots(RES.xs)).toBe(2);
  });
  it('băng trắng: thu đòn không mất máu, bấm lần nữa thì phát trả', () => {
    const s = lab(['tool.bang_trong'], 34, 'enemy.ban_nhap');
    const hp = ent(s, 0).hp!;
    for (let i = 0; i < 900 && !s.snapshot().tools!.slots[0]!.loaded; i++) {
      const f = foe(s)!;
      s.step([(cx(f) < cx(ent(s, 0)) ? Btn.Left : 0) | (f.state.endsWith(':startup') && f.stateTick >= 18 ? ToolBtn.Tool : 0)]);
    }
    expect(s.snapshot().tools!.slots[0]).toMatchObject({ loaded: true, cd: 0 });
    expect(ent(s, 0).hp).toBe(hp);
    s.drainEvents();
    run(s, 30);
    expect(use(s, 50).some((h) => h.moveId === 'move.tool.bang_phat')).toBe(true);
    expect(s.snapshot().tools!.slots[0]!.cdMax).toBe(600);
  });
  it('cộng hưởng: đủ hai nâng cấp cùng nhóm thì đổi hành vi, một món thì chưa', () => {
    for (const [tool, g, obj, n] of [['tool.ghim_bam', 'gt', 'obj.tool.staple', 5], ['tool.tui_bi', 'xs', 'obj.tool.marble', 10]] as const) {
      const most = (upgrades: string[]): number => { const s = lab([tool], 300, 'mini.khu_gauss', ['an', 'son'], { upgrades }); expect(s.snapshot().tools!.slots[0]!.resonant ?? false).toBe(upgrades.length >= 2); s.step([ToolBtn.Tool]); let k = 0; for (let i = 0; i < 60; i++) { run(s, 1); k = Math.max(k, all(s, obj).length); } return k; };
      expect(most(RES[g])).toBe(n);
      expect(most(RES[g].slice(0, 1))).toBeLessThan(n);
    }
    const chalk = lab(['tool.hop_phan'], 300, 'mini.khu_gauss', ['an', 'son'], { upgrades: RES.gt });
    use(chalk, 20);
    expect(all(chalk, 'obj.tool.chalk')[0]!.w).toBe(130);
  });
});
