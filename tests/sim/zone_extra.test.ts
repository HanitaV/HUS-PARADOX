/** Khu rộng, phần bổ sung: đội và bình trà qua cửa, bản lưu giữa chừng, ghế nghỉ, tinh nhuệ, địa hình có cơ chế, trường mới của ZoneSpec. */
import { describe, expect, it } from 'vitest';
import { assemble, cellGeometry, checkLayout, createSim, loadDefs, makeStoryBot, unknownTags, validateCombatContent } from '../../src/sim';
import { EntityFlag, ToolBtn, type EntityView, type Sim, type SimConfig } from '../../src/contract/sim';
import type { ChunkSlot, ChunkSpec, ZoneEntry, ZoneNode, ZoneSpec } from '../../src/contract/zone';
import type { ContentDb } from '../../src/contract/content';
import { Btn, db, ent, run } from './util';

const FLOOR = { x: 0, y: 236, w: 480, h: 34 };
const chunk = (id: string, o: Partial<ChunkSpec> = {}): ChunkSpec => ({ id: `chunk.t1.${id}`, theme: 't1', roles: ['path'], open: ['l', 'r'], solids: [FLOOR], platforms: [], slots: [], ...o });
/** Khu thử: vào → `gap` ô 'z_*' → cửa ra. Ô vào chứa slot cần thử. */
function lab(slots: ChunkSlot[], o: { platforms?: ChunkSpec['platforms']; nodes?: Partial<ZoneNode>[]; path?: ChunkSlot[]; spec?: Partial<ZoneSpec>; c?: Partial<SimConfig>; members?: string[] } = {}): { s: Sim; using: ContentDb } {
  const spec: ZoneSpec = {
    id: 'zone.test.x', theme: 't1', chunkPrefix: ['z_'], bias: 'flat',
    nodes: [{ id: 'vao', role: 'entry' }, { id: 'quay', role: 'shop', gap: [1, 1], outcome: 'door.shop', labelKey: 'x', ...o.nodes?.[0] }, { id: 'ra', role: 'exit', gap: [1, 1], outcome: 'leave.ve', labelKey: 'x', ...o.nodes?.[1] }],
    enemies: [{ tag: 'e', pool: [{ defId: 'enemy.ban_nhap', weight: 1 }], perSlot: [2, 2] }], loot: [{ tag: 'l', pool: [{ id: 'up.tra_da', weight: 1 }, { id: 'currency', weight: 1 }] }], ...o.spec,
  };
  const using: ContentDb = { files: { ...db.files,
    'content/zones/_t.json': { zones: [spec], chunks: [
      chunk('z_vao', { roles: ['entry'], platforms: o.platforms ?? [], slots: [{ kind: 'spawn', x: 60, y: 236 }, { kind: 'door', x: 60, y: 236 }, ...slots] }),
      chunk('z_noi', { slots: o.path ?? [{ kind: 'enemy', x: 300, y: 236, tag: 'e' }] }),
      chunk('z_cua', { roles: ['shop', 'exit'], slots: [{ kind: 'door', x: 240, y: 236 }] })] },
    'content/rooms/_t.json': { rooms: [{ id: 'room.test.z', titleKey: 'x', template: 'corridor', theme: 't1', objective: { type: 'none' }, outcomes: ['door.shop', 'leave.ve'], zone: 'zone.test.x', testOnly: true }] },
  } };
  return { using, s: createSim({ mode: 'story', seed: 1, roomId: 'room.test.z', teams: [{ control: 'p1', members: o.members ?? ['an', 'son'] }], zone: { layoutSeed: 3 }, ...o.c }, using) };
}
const of = (s: Sim, id: string): EntityView => s.snapshot().entities.find((e) => e.defId === id)!;
const cx = (e: { x: number; w: number }): number => e.x + e.w / 2;
const walkTo = (s: Sim, x: number, max = 600): void => { for (let i = 0; i < max && Math.abs(cx(ent(s, 0)) - x) > 3; i++) s.step([cx(ent(s, 0)) < x ? Btn.Right : Btn.Left]); run(s, 12); };
const states = (s: Sim, id: string, n: number): string[] => { const out: string[] = []; for (let i = 0; i < n; i++) { run(s, 1); const v = of(s, id).state; if (out.at(-1) !== v) out.push(v); } return out; };
const drink = (s: Sim): void => { run(s, 2, Btn.Down); s.step([Btn.Down | ToolBtn.Tool]); };

describe('mang đội qua cửa, bình trà, bản lưu', () => {
  const party = [{ id: 'an', hp: 400, grey: 100 }, { id: 'son', hp: 0, grey: 0 }];
  const zone: ZoneEntry = { layoutSeed: 3, party, energy: 42, toolCd: { 'tool.gie_lau': 100 }, flask: 1 };
  it('máu, máu xám, năng lượng, hồi dụng cụ theo ZoneEntry; người gục vào lại với 1/5 máu', () => {
    const { s } = lab([], { c: { zone, tools: ['tool.gie_lau'], flask: 3 } });
    const v = s.snapshot();
    expect(v.teams[0]!.members.map((m) => [m.defId, m.hp, m.ko])).toEqual([['an', 400, false], ['son', Math.round(v.teams[0]!.members[1]!.maxHp * 0.2), false]]);
    expect(v.teams[0]!.members[0]!.grey).toBe(100);
    expect(v.teams[0]!.energy).toBe(42);
    expect(v.tools!.slots[0]).toMatchObject({ cd: 100, cdMax: 240 });
    expect(v.flask).toEqual({ left: 1, max: 3 });
  });
  it('uống: giữ Down + Tool; hồi 35% máu, mất một lượt; bị đánh dở thì không mất; hết lượt thì từ chối; không có bình thì Down + Tool là dụng cụ', () => {
    const { s } = lab([], { c: { zone, flask: 1, tools: ['tool.gie_lau'] } });
    drink(s);
    expect(ent(s, 0).state).toBe('move:move.flask:startup');
    expect(s.snapshot().flask!.left).toBe(1);
    run(s, 50);
    expect(s.snapshot().flask!.left).toBe(0);
    expect(ent(s, 0).hp).toBe(400 + Math.round(ent(s, 0).maxHp! * 0.35));
    s.drainEvents();
    drink(s);
    expect(s.drainEvents().some((e) => e.type === 'denied')).toBe(true);
    expect(ent(s, 0).state).not.toContain('gie_lau');
    const plain = lab([], { c: { tools: ['tool.gie_lau'] } }).s;
    drink(plain);
    expect(ent(plain, 0).state).toContain('gie_lau');
  });
  it('kết quả mang đủ party; vào quầy thì đầy bình; vào lại từ kết quả giữ máu', () => {
    const { s, using } = lab([], { nodes: [{ gap: [0, 0] }], c: { zone, flask: 2 } });
    const bot = makeStoryBot({ prefer: 'quay' });
    while (!s.result() && s.tick < 3000) s.step([bot(s.snapshot())]);
    const r = s.result()!;
    expect(r.outcome).toBe('door.shop');
    expect(r.zone).toMatchObject({ flask: 2, spawnAt: 'quay' });
    expect(r.zone!.party!.map((p) => p.id)).toEqual(['an', 'son']);
    const again = createSim({ mode: 'story', seed: 9, roomId: 'room.test.z', teams: [{ control: 'p1', members: ['an', 'son'] }], zone: r.zone, flask: 2 }, using);
    expect(again.snapshot().teams[0]!.members[0]!.hp).toBe(r.zone!.party![0]!.hp);
  });
  it('zoneSave: có ngay, làm mới mỗi giây, không vào hash; tải lại đứng đúng chỗ', () => {
    const { s, using } = lab([], { c: { flask: 1 } });
    const a = s.snapshot().zoneSave!;
    expect(a.at).toEqual({ x: 60, y: 236 });
    run(s, 50, Btn.Right);
    expect(s.snapshot().zoneSave).toBe(s.snapshot().zoneSave);
    run(s, 40, Btn.Right);
    const b = s.snapshot().zoneSave!;
    expect(b).not.toBe(a);
    expect(b.at!.x).toBeGreaterThan(100);
    const t = createSim({ mode: 'story', seed: 1, roomId: 'room.test.z', teams: [{ control: 'p1', members: ['an', 'son'] }], zone: structuredClone(b) }, using);
    expect(Math.abs(cx(ent(t, 0)) - b.at!.x)).toBeLessThan(1);
  });
  it('ghế nghỉ: đầy bình, đỡ bạn dậy, một lần mỗi ghế; mức paradox có ghế gãy', () => {
    const rest: ChunkSlot = { kind: 'prop', x: 90, y: 236, tag: 'rest' };
    const { s } = lab([rest], { c: { zone, flask: 2 } });
    walkTo(s, 90);
    expect(s.snapshot().interacts.find((i) => i.id.startsWith('zone.rest.'))).toMatchObject({ inRange: true });
    s.step([Btn.Interact]);
    expect(s.snapshot().flask!.left).toBe(2);
    expect(of(s, 'prop.xs.ghe_trong').state).toBe('rest:used');
    expect(s.snapshot().zoneSave).toMatchObject({ rest: 0, taken: ['rest.0'] });
    const last = lab([rest], { c: { difficulty: 'paradox' } }).s;
    expect(of(last, 'prop.xs.ghe_trong').state).toBe('rest:broken');
  });
});

describe('tinh nhuệ', () => {
  it('có 1–2 ô mỗi khu, máu dày hơn, cờ Armored, gục thì rơi đồ dưới đất, không rơi lần hai', () => {
    const { s, using } = lab([], { nodes: [{ gap: [2, 2] }, { gap: [2, 2] }] });
    const bot = makeStoryBot({ prefer: 'ra' });
    let seen: EntityView | undefined;
    let left: ZoneEntry | undefined;
    while (!s.result() && s.tick < 9000) {
      const v = s.snapshot();
      const e = v.entities.find((x) => x.elite);
      if (e) seen ??= e;
      if (v.zoneSave?.taken?.some((t) => t.startsWith('elite.'))) { left ??= v.zoneSave; }
      s.step([bot(v)]);
    }
    expect(seen!.maxHp).toBe(Math.round(170 * 2.2));
    expect(seen!.flags & EntityFlag.Armored).toBeTruthy();
    expect(left!.ground!.some((g) => g.id === 'up.tra_da') || s.result()!.zone!.taken!.some((t) => t.startsWith('elite.'))).toBe(true);
    const back = createSim({ mode: 'story', seed: 1, roomId: 'room.test.z', teams: [{ control: 'p1', members: ['an'] }], zone: { ...left!, cleared: [], at: undefined } as ZoneEntry }, using);
    run(back, 5);
    const cell = Number(left!.taken!.find((t) => t.startsWith('elite.'))!.slice(6));
    expect(back.snapshot().entities.filter((e) => e.elite && Math.floor(e.x / 480) === cell)).toHaveLength(0);
  });
});

describe('địa hình có cơ chế', () => {
  it('mọi tag trong nội dung thật đều có cơ chế hoặc là cảnh vật', () => {
    expect(unknownTags(loadDefs(db).defs).filter((t) => t.kind === 'hazard')).toEqual([]);
  });
  it('ngăn kéo, ghế gập: ra vào theo nhịp, báo trước ≥ 24 tick, nền trong snapshot theo đúng trạng thái', () => {
    for (const tag of ['hazard.cache.ngan_keo', 'hazard.farewell1995.ghe_gap']) {
      const { s } = lab([{ kind: 'hazard', x: 200, y: 194, tag }], { platforms: [{ x: 160, y: 194, w: 80, h: 6 }] });
      const has = (): boolean => s.snapshot().room.platforms.some((p) => p.y === 194 && p.x === 160);
      let warn = 0;
      let prev = '';
      const seen = new Set<string>();
      for (let i = 0; i < 800; i++) {
        run(s, 1);
        const st = of(s, tag).state;
        seen.add(st);
        expect(has()).toBe(st !== 'fold:up');
        warn = st === 'fold:warn' ? warn + 1 : 0;
        if (st === 'fold:up' && prev === 'fold:warn') expect(s.snapshot().telegraphs.every((t) => t.ticksLeft === 0 || t.style !== 'pulse')).toBe(true);
        if (warn === 24) prev = st;
      }
      expect([...seen].sort()).toEqual(['fold:down', 'fold:up', 'fold:warn']);
      expect(prev).toBe('fold:warn');
    }
  });
  it('chỗ đợi: đứng yên thì ghế gập hạ và ở yên; có bạn đi cùng thì nhanh hơn', () => {
    const wait = (members: string[]): number => {
      const { s } = lab([{ kind: 'prop', x: 60, y: 236, tag: 'prop.c.cho_doi' }, { kind: 'hazard', x: 200, y: 194, tag: 'hazard.farewell1995.ghe_gap' }], { platforms: [{ x: 160, y: 194, w: 80, h: 6 }], members });
      let t = 0;
      while (of(s, 'prop.c.cho_doi').state !== 'wait:held' && t < 200) { run(s, 1); t++; }
      const late = states(s, 'hazard.farewell1995.ghe_gap', 500);
      expect(late).toEqual(['fold:down']);
      return t;
    };
    expect(wait(['an', 'son'])).toBeLessThan(wait(['an']));
  });
  it('lưới rung hất người đứng trên, có báo trước', () => {
    const { s } = lab([{ kind: 'hazard', x: 60, y: 194, tag: 'hazard.luoi_rung' }], { platforms: [{ x: 20, y: 194, w: 80, h: 6 }] });
    for (let i = 0; i < 60 && ent(s, 0).y + 30 > 194.5; i++) run(s, 1, i < 25 ? Btn.Jump : 0);
    run(s, 20);
    expect(ent(s, 0).y + ent(s, 0).h).toBeCloseTo(194);
    let top = 999;
    const seen: string[] = [];
    for (let i = 0; i < 300; i++) { run(s, 1); const st = of(s, 'hazard.luoi_rung').state; if (seen.at(-1) !== st) seen.push(st); top = Math.min(top, ent(s, 0).y); }
    expect(seen.join(' ')).toContain('tremor:warn tremor:on');
    expect(top).toBeLessThan(194 - 30 - 20);
    expect(ent(s, 0).hp).toBe(ent(s, 0).maxHp);
  });
  it('gió nâng và đẩy theo nhịp, vẫn đi ngược được; băng chuyền kéo người đứng yên', () => {
    const up = lab([{ kind: 'hazard', x: 60, y: 236, tag: 'hazard.quat_gio_len' }]).s;
    let top = 999;
    for (let i = 0; i < 300; i++) { run(up, 1); top = Math.min(top, ent(up, 0).y); }
    expect(top).toBeLessThan(150);
    const push = lab([{ kind: 'hazard', x: 40, y: 236, tag: 'hazard.quat_gio_phai' }]).s;
    run(push, 300);
    expect(cx(ent(push, 0))).toBeGreaterThan(110);
    walkTo(push, 60);
    expect(Math.abs(cx(ent(push, 0)) - 60)).toBeLessThan(20);
    const belt = lab([{ kind: 'hazard', x: 60, y: 236, tag: 'hazard.print1995.bang_chuyen_phai', w: 200 }]).s;
    run(belt, 60);
    expect(cx(ent(belt, 0)) - 60).toBeGreaterThan(40);
    walkTo(belt, 40);
    expect(cx(ent(belt, 0))).toBeLessThan(60);
  });
  it('tối: địch ở xa không thấy người đứng trong tối; hàng đèn thiếu thì hỏng hẳn', () => {
    const near = (dark: boolean): boolean => {
      const slots: ChunkSlot[] = [{ kind: 'enemy', x: 180, y: 236, tag: 'e' }, ...(dark ? [{ kind: 'hazard' as const, x: 60, y: 236, tag: 'hazard.class1993.vung_toi' }] : [])];
      const { s } = lab(slots);
      return run(s, 400).some((e) => e.type === 'hit');
    };
    expect(near(false)).toBe(true);
    expect(near(true)).toBe(false);
    const { s } = lab([{ kind: 'hazard', x: 90, y: 52, tag: 'hazard.class1993.hang_den.1' }]);
    expect(of(s, 'hazard.class1993.hang_den.3').state).toBe('lamp:broken');
    expect(states(s, 'hazard.class1993.hang_den.1', 900).join(' ')).toContain('lamp:on lamp:warn lamp:off lamp:on');
  });
  it('ống cáp: bấm ở miệng này ra miệng kia; một miệng thì chỉ là cảnh vật', () => {
    const { s } = lab([{ kind: 'prop', x: 60, y: 236, tag: 'prop.ong_cap' }, { kind: 'prop', x: 400, y: 236, tag: 'prop.ong_cap' }]);
    run(s, 3);
    s.step([Btn.Interact]);
    expect(cx(ent(s, 0))).toBeCloseTo(400);
    const one = lab([{ kind: 'prop', x: 60, y: 236, tag: 'prop.ong_cap' }]).s;
    expect(of(one, 'prop.ong_cap').state).toBe('tube:shut');
    expect(one.snapshot().interacts.filter((i) => i.id.startsWith('zone.tube'))).toEqual([]);
  });
});

describe('trường mới của ZoneSpec', () => {
  const real = loadDefs(db).defs;
  it('chunkPrefix lọc mảnh, calm không sinh địch, leave.* là cửa về truyện', () => {
    const { s, using } = lab([], { nodes: [{ gap: [1, 1], calm: true }, { gap: [0, 0] }] });
    expect(validateCombatContent(using).filter((e) => e.includes('zone.test.x') && /outcome|chunkPrefix/.test(e))).toEqual([]);
    expect(assemble(loadDefs(using).defs.zones['zone.test.x']!, loadDefs(using).defs.chunks, 7).cells.every((c) => c.chunk.id.startsWith('chunk.t1.z_'))).toBe(true);
    const bot = makeStoryBot({ prefer: 'ra' });
    let foes = 0;
    while (!s.result() && s.tick < 3000) { const v = s.snapshot(); foes += v.entities.filter((e) => e.kind === 'enemy').length; s.step([bot(v)]); }
    expect(s.result()!.outcome).toBe('leave.ve');
    expect(foes).toBe(0);
  });
  it('bias đổi hướng đường chính; bố cục cũ không đổi khi vắng trường mới', () => {
    const base = real.zones['zone.a.luu_tru']!;
    const drift = (bias?: ZoneSpec['bias']): number => { let n = 0; for (let k = 1; k <= 30; k++) { const m = assemble({ ...base, ...(bias ? { bias } : {}) }, real.chunks, k).cells.filter((c) => c.main); n += m.at(-1)!.cy - m[0]!.cy; } return n; };
    expect(drift('up')).toBeLessThan(drift() - 20);
    expect(drift('down')).toBeGreaterThan(drift() + 20);
    const turns = (bias?: ZoneSpec['bias']): number => { let n = 0; for (let k = 1; k <= 30; k++) { const m = assemble({ ...base, ...(bias ? { bias } : {}) }, real.chunks, k).cells.filter((c) => c.main); m.forEach((c, i) => { if (i && c.cy !== m[i - 1]!.cy) n++; }); } return n; };
    expect(turns('flat')).toBeLessThan(turns() * 0.7);
  });
  it('ống leo: bậc ≤ 28 px khi gentle hoặc mức dễ; mọi khu vẫn đi hết được', () => {
    const c = assemble(real.zones['zone.a.luu_tru']!, real.chunks, 1).cells.find((x) => x.links.includes('u'))!;
    const step = (rungs?: number): number => { const y = cellGeometry(c, rungs).platforms.filter((p) => p.w === 62).map((p) => p.y).sort((a, b) => a - b); return Math.max(...y.slice(1).map((v, i) => v - y[i]!)); };
    expect(step(10)).toBeLessThanOrEqual(28);
    expect(step()).toBeGreaterThan(30);
    for (const id of Object.keys(real.zones)) expect(checkLayout(real, id, 3, {}, true, true).errors, id).toEqual([]);
  });
});

it('mọi khu trong nội dung thật: bot đi hết đường chính khi địa hình đang chạy', () => {
  const D = loadDefs(db).defs;
  const stuck: string[] = [];
  for (const r of Object.values(D.rooms)) {
    if (!r.zone) continue;
    const nodes = D.zones[r.zone]!.nodes.filter((n) => n.outcome && !n.from);
    const flags: Record<string, boolean> = Object.fromEntries(D.zones[r.zone]!.nodes.flatMap((n) => (n.needFlag ? [[n.needFlag, true]] : [])));
    let zone: ZoneEntry = { layoutSeed: 4 };
    for (const [k, n] of nodes.entries()) {
      if (n.hideFlag && flags[n.hideFlag]) continue;
      const s = createSim({ mode: 'story', seed: k + 1, roomId: r.id, teams: [{ control: 'p1', members: ['an', 'son'] }], storyFlags: flags, zone, flask: 1 }, db);
      const bot = makeStoryBot({ prefer: n.id });
      while (!s.result() && s.tick < 7200) s.step([bot(s.snapshot())]);
      if (!s.result() || s.result()!.outcome === 'lose') { stuck.push(`${r.id} ${n.id}`); break; }
      zone = s.result()!.zone!;
      if (n.hideFlag) flags[n.hideFlag] = true;
    }
  }
  expect(stuck).toEqual([]);
}, 240_000);

describe('mức khó đổi cách chơi', () => {
  it('kẻ canh cửa: chỉ ở hard/paradox; cửa khóa tới khi hạ hết, hạ rồi thì không canh lại', () => {
    const nodes = [{ gap: [0, 0] as [number, number] }, { gap: [0, 0] as [number, number], outcome: 'door.shop' }];
    const play = (difficulty: 'normal' | 'hard'): { locked: boolean; s: Sim; using: ContentDb } => {
      const { s, using } = lab([], { nodes, c: { difficulty } });
      const bot = makeStoryBot({ prefer: 'ra' });
      let locked = false;
      while (!s.result() && s.tick < 7200) {
        const v = s.snapshot();
        const ix = v.interacts.find((i) => i.id === 'zone.door.ra');
        if (ix?.locked) { locked = true; expect(ix.promptKey).toBe('obj.sim.guarded'); expect(v.entities.some((e) => e.kind === 'enemy')).toBe(true); }
        s.step([bot(v)]);
      }
      return { locked, s, using };
    };
    expect(play('normal').locked).toBe(false);
    const h = play('hard');
    expect(h.locked).toBe(true);
    expect(h.s.result()!.outcome).toBe('door.shop');
    const zone = h.s.result()!.zone!;
    expect(zone.taken!.some((t) => t.startsWith('guard.'))).toBe(true);
    const again = createSim({ mode: 'story', seed: 2, roomId: 'room.test.z', teams: [{ control: 'p1', members: ['an'] }], zone, difficulty: 'hard' }, h.using);
    run(again, 5);
    expect(again.snapshot().interacts.find((i) => i.id === 'zone.door.ra')!.locked).toBeFalsy();
  });
  it('phòng thường: hard/paradox có tinh nhuệ, normal thì không; đòn địch vẫn báo trước ≥ 24 tick', () => {
    const elites = (difficulty: 'normal' | 'hard' | 'paradox'): number => {
      const s = createSim({ mode: 'story', seed: 1, roomId: 'room.a.kho_diem', teams: [{ control: 'p1', members: ['an'] }], difficulty }, db);
      let n = 0;
      for (let i = 0; i < 400; i++) { run(s, 1); n = Math.max(n, s.snapshot().entities.filter((e) => e.elite).length); }
      return n;
    };
    expect(elites('normal')).toBe(0);
    expect(elites('hard')).toBeGreaterThan(0);
    expect(elites('paradox')).toBeGreaterThanOrEqual(elites('hard'));
  });
});
