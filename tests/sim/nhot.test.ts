import { describe, expect, it } from 'vitest';
import { makeStoryBot } from '../../src/sim';
import { solve } from '../../src/sim/ext/nhot_solve';
import { climb, HANG } from '../../src/sim/bot_nhot';
import type { NhotView, Sim, SimConfig, SimEvent, SimSnapshot } from '../../src/contract/sim';
import type { ContentDb } from '../../src/contract/content';
import { ToolBtn } from '../../src/contract/sim';
import { Btn, db, ent, quickBoss, rules, story, withRooms } from './util';

const ROOM = 'room.b2.mach_chuyen';
/** Bỏ trần thời gian của cả trang: để thử từng cơ chế mà không bị trang khép giữa chừng. Trần có nhóm test riêng ở cuối tệp. */
function uncap(using: ContentDb): ContentDb {
  const files = { ...using.files };
  const ds = files['content/combat/boss_ds.json'] = structuredClone(files['content/combat/boss_ds.json']) as { enemies: Record<string, { params: Record<string, number> }> };
  ds.enemies['boss.ds']!.params['nhotCap'] = 0;
  const diff = files['content/combat/difficulty.json'] = structuredClone(files['content/combat/difficulty.json']) as { levels: Record<string, { params?: Record<string, Record<string, number>> }> };
  diff.levels['easy']!.params!['boss.ds']!['nhotCap'] = 0;
  return { files };
}
const capped = quickBoss('boss_ds', 'boss.ds', 2600);
const quick = uncap(capped);
const page = (s: Sim): NhotView => s.snapshot().nhot!;
const cue = (ev: SimEvent[], id: string): number => ev.filter((e) => e.type === 'cue' && e.cueId === `cue.sim.${id}`).length;
/** Bot đánh tới khi thỏa điều kiện. */
function drive(s: Sim, ok: (v: SimSnapshot) => boolean, max = 9000, bot = makeStoryBot({ calc: 0 })): SimEvent[] {
  const out: SimEvent[] = [];
  for (let i = 0; i < max; i++) {
    const v = s.snapshot();
    if (ok(v)) return out;
    if (s.result()) throw new Error(`ended ${s.result()!.outcome} at ${s.tick}`);
    s.step([bot(v)]);
    out.push(...s.drainEvents());
  }
  throw new Error(`stuck: ${JSON.stringify(s.snapshot().nhot)}`);
}
const step = (want: NhotView['step']) => (v: SimSnapshot): boolean => v.nhot?.step === want;
function idle(s: Sim, n: number, mask = 0): SimEvent[] { for (let i = 0; i < n; i++) s.step([mask]); return s.drainEvents(); }
function inside(o: Partial<SimConfig> = {}, members = ['an', 'quang'], using: ContentDb = quick): Sim {
  const s = story(ROOM, members, o, using);
  drive(s, step('bao'));
  drive(s, step('danh'), 900, () => 0); // không đánh lúc báo, để giáp không nứt sẵn
  return s;
}
const me = (s: Sim) => { const p = ent(s, 0); return { ...p, cx: p.x + p.w / 2 }; };
const isRight = (n: NhotView, ix: number): boolean => String(solve(n.q!)) === String(n.pieces.find((p) => p.ix === ix)!.value);
/** Đi tới mảnh đúng (hoặc một mảnh sai) và cầm nó. */
function take(s: Sim, right: boolean): number {
  const n0 = page(s);
  const want = n0.pieces.find((p) => isRight(n0, p.ix) === right)!.ix;
  const mem = { aim: 0 };
  let prev = 0;
  for (let i = 0; i < 1500; i++) {
    const n = page(s);
    if (n.step !== 'danh') throw new Error(`left danh: ${n.step}`);
    if (n.held === want) return want;
    const p = n.pieces.find((x) => x.ix === want)!;
    const m = me(s);
    const there = Math.abs(p.x - m.cx) <= 9 && Math.abs(m.y + m.h - p.y - HANG) < 3;
    prev = there ? (i % 3 === 0 ? Btn.Interact : 0) : climb(s.snapshot(), m, prev, p.x, p.y + HANG, mem);
    s.step([prev]);
  }
  throw new Error('could not take the piece');
}
function toss(s: Sim): SimEvent[] {
  const ev: SimEvent[] = [];
  for (let i = 0; i < 90 && page(s).step === 'danh'; i++) { s.step([i % 20 === 0 ? Btn.Attack : 0]); ev.push(...s.drainEvents()); }
  return ev;
}
const HELD = ['step', 't', 'total', 'subject', 'armor', 'armorMax', 'melee', 'q', 'pieces', 'held', 'clock', 'cap', 'lock', 'hint', 'dim', 'reveal', 'slabs'];

describe('Trang Riêng: bật đúng chỗ', () => {
  const off = structuredClone(db) as ContentDb;
  const bosses = (off.files['content/combat/nhot.json'] as { nhot: { bosses: Record<string, { enabled: boolean; rooms: string[] }> } }).nhot.bosses;
  const on = structuredClone(bosses);
  for (const b of Object.values(bosses)) b.enabled = false;
  it('mọi phòng trùm Giải tích, Đại số, Xác suất của sáu tuyến đều bật; phòng dạy chơi thì không', () => {
    const rooms = Object.values(db.files).flatMap((f) => (f as { rooms?: { id: string; boss?: { bossId: string } }[] }).rooms ?? []);
    for (const id of ['boss.gt', 'boss.ds', 'boss.xs']) {
      expect(on[id]!.enabled, id).toBe(true);
      expect([...on[id]!.rooms].sort(), id).toEqual(rooms.filter((r) => r.boss?.bossId === id && r.id !== 'room.pro.gt').map((r) => r.id).sort());
    }
  });
  it.each(['room.pro.gt'])('%s: không có, và diễn biến y nguyên từng tick', (id) => {
    const a = story(id, ['an', 'quang']);
    const b = story(id, ['an', 'quang'], {}, off);
    const bot = makeStoryBot();
    for (let i = 0; i < 4000 && !a.result(); i++) {
      const m = bot(a.snapshot());
      a.step([m]);
      b.step([m]);
      expect(a.snapshot().nhot).toBeUndefined();
    }
    expect(a.hash()).toBe(b.hash());
  });
  it('phòng mẫu: tắt cờ thì không có trang nào', () => {
    const s = story(ROOM, ['an', 'quang'], {}, off);
    const bot = makeStoryBot();
    while (!s.result() && s.tick < 12000) { s.step([bot(s.snapshot())]); expect(s.snapshot().nhot).toBeUndefined(); }
    expect(s.result()?.outcome).toBe('win');
  });
  it('trước mốc máu không có gì; máu bị kẹp ở 30% tới khi trang mở ra', () => {
    const s = story(ROOM, ['an', 'quang'], {}, quick);
    const hp = () => s.snapshot().entities.find((e) => e.kind === 'boss')!;
    drive(s, (v) => { const b = v.entities.find((e) => e.kind === 'boss')!; if (!v.nhot) expect(b.hp! / b.maxHp!).toBeGreaterThanOrEqual(0.299); return !!v.nhot; });
    expect(page(s)).toMatchObject({ step: 'bao', total: 90, subject: 'ds', q: null, pieces: [] });
    drive(s, step('thuong'), 9000);
    expect(hp().hp! / hp().maxHp!).toBeCloseTo(0.3, 2);
    drive(s, (v) => v.entities.find((e) => e.kind === 'boss')!.hp! < 0.3 * 2600 - 1);
  });
});

const ALL = db.files['content/combat/nhot.json'] as { nhot: { bosses: Record<string, { rooms: string[]; subject: string }> } };
const SHOWS = ['boss.gt', 'boss.ds', 'boss.xs'].flatMap((boss) => ALL.nhot.bosses[boss]!.rooms.map((id) => ({ boss, id })));
describe('Trang Riêng: từng phòng của ba trùm', () => {
  it.each(SHOWS)('$id: vào được, đòn trong trang có báo và không phủ quá nửa sân, ra thì phòng y như cũ, trận xong', ({ boss, id }) => {
    const s = story(id, ['an', 'quang'], { difficulty: 'hard' });
    drive(s, step('bao'), 14_000);
    let before = s.snapshot();
    while (step('bao')(s.snapshot())) { before = s.snapshot(); s.step([0]); }
    expect(page(s).subject).toBe(ALL.nhot.bosses[boss]!.subject);
    drive(s, step('danh'), 900, () => 0);
    // Đứng trên sàn chỉ đỡ và né, không nộp: xem trùm đánh thế nào
    const kinds = new Set<string>();
    for (let i = 0; i < 2400 && step('danh')(s.snapshot()); i++) {
      const v = s.snapshot();
      const b = v.entities.find((e) => e.kind === 'boss')!;
      expect(b.x).toBeGreaterThanOrEqual(-0.01);
      expect(b.x + b.w).toBeLessThanOrEqual(480.01);
      expect(b.y + b.h).toBeLessThanOrEqual(236.01);
      const ts = v.telegraphs.filter((t) => t.signal !== 'sig.safe');
      for (const t of ts) { kinds.add(`${t.shape}:${t.style}`); expect(t.ticksTotal, JSON.stringify(t)).toBeGreaterThanOrEqual(24); }
      const rects = ts.filter((t) => t.shape !== 'line').map((t) => [Math.max(0, t.x), Math.min(480, t.x + (t.w ?? 0))] as const).sort((a, c) => a[0] - c[0]);
      let [wide, edge] = [0, 0];
      for (const [l, r] of rects) { wide += Math.max(0, r - Math.max(l, edge)); edge = Math.max(edge, r); }
      expect(wide, JSON.stringify(rects)).toBeLessThanOrEqual(240);
      s.step([ts.some((t) => t.ticksLeft < 5) ? Btn.Guard : 0]);
      s.drainEvents();
    }
    expect(kinds.size).toBeGreaterThan(0);
    drive(s, step('thuong'), 14_000);
    const after = s.snapshot();
    expect(after.room.solids).toEqual(before.room.solids);
    expect([after.room.w, after.room.h]).toEqual([before.room.w, before.room.h]);
    expect(Math.abs(me(s).x - before.entities.find((e) => e.defId === me(s).defId && e.kind === 'fighter')!.x)).toBeLessThan(6);
    for (let i = 0; i < 40; i++) s.step([0]);
    const bot = makeStoryBot({ calc: 0 });
    while (!s.result() && s.tick < 40_000) s.step([bot(s.snapshot())]);
    expect(s.result(), id).not.toBeNull();
  }, 60_000);
  it('cú lao của Giải tích bị ngắt sát mép (nộp đúng giữa lúc trùm đang lao): trùm vẫn ở trên sàn', () => {
    const f = structuredClone(ALL) as unknown as { nhot: { bosses: Record<string, { attacks: string[] }> } };
    f.nhot.bosses['boss.gt']!.attacks = ['dive'];
    // Lao nhanh hơn thật để lần ngắt nào cũng còn đà lớn: đà ấy từng đẩy trùm ra ngoài mặt sàn trước khi kẹp biên
    const g = structuredClone(db.files['content/combat/boss_gt.json']) as { enemies: Record<string, { params: Record<string, number> }> };
    g.enemies['boss.gt']!.params['diveTicks'] = 2;
    const only: ContentDb = { files: { ...db.files, 'content/combat/nhot.json': f, 'content/combat/boss_gt.json': g } };
    let cut = 0;
    for (let wait = 0; wait < 30; wait++) {
      const s = story('room.a1.gt_muc_luc', ['an', 'quang'], {}, only);
      drive(s, step('danh'), 9000);
      take(s, true);
      const boss = () => s.snapshot().entities.find((e) => e.kind === 'boss');
      // Đứng sát mép phải, đợi trùm ngắm, rồi ném sau `wait` tick kể từ lúc còn 30 tick
      let left = -1;
      for (let i = 0; i < 2500 && page(s).step === 'danh'; i++) {
        const t = s.snapshot().telegraphs.find((x) => x.shape === 'line');
        if (left < 0 && t && t.ticksLeft <= 30 && me(s).cx > 440) left = wait;
        else if (left > 0) left--;
        s.step([left === 0 ? (i % 2 ? Btn.Attack : 0) : me(s).cx < 462 ? Btn.Right : 0]);
      }
      if (page(s).step !== 'dung') continue;
      if (/dive/.test(boss()!.state) || boss()!.y + boss()!.h < 230) cut++;
      for (let i = 0; i < 90 && page(s).step !== 'ra'; i++) { s.step([0]); expect(boss()!.y + boss()!.h, `ném sau ${wait}, tick ${i}`).toBeLessThanOrEqual(236.01); }
    }
    expect(cut).toBeGreaterThan(0); // có ít nhất một lần ngắt đúng lúc trùm còn trên không
  }, 60_000);
});

describe('Trang Riêng: vào và ra', () => {
  it('đúng nhịp, sân phẳng, người và trùm bất tử lúc chuyển; ra thì phòng y như cũ', () => {
    const s = story(ROOM, ['an', 'quang'], {}, quick);
    drive(s, step('bao'));
    let before = s.snapshot();
    let ticks = 0;
    while (page(s).step === 'bao') { before = s.snapshot(); expect(before.telegraphs).toEqual([]); s.step([0]); if (!before.hitstop) ticks++; }
    expect(ticks).toBe(89); // tick đầu của bước là tick bước vào
    const v = s.snapshot();
    expect(v.room).toMatchObject({ w: 480, h: 270, platforms: [], solids: [{ x: 0, y: 236, w: 480, h: 34 }] });
    expect(v.entities.filter((e) => e.kind !== 'fighter' && e.kind !== 'boss')).toEqual([]);
    const at = me(s).cx;
    let n = 1;
    while (step('vao')(s.snapshot())) { s.step([Btn.Right | Btn.Attack]); if (step('vao')(s.snapshot())) n++; }
    expect(n).toBe(78);
    expect(me(s).cx).toBe(at); // khóa phím
    drive(s, step('ra'), 9000);
    const len = 40;
    let left = 0;
    while (step('ra')(s.snapshot())) { s.step([Btn.Left]); left++; }
    expect(left).toBeLessThanOrEqual(len + 8);
    const after = s.snapshot();
    expect(after.nhot!.step).toBe('thuong');
    expect(after.room).toEqual(before.room);
    const props = (x: SimSnapshot) => x.entities.filter((e) => e.kind === 'prop' && e.defId !== 'prop.ds.phantom' && !e.defId.includes('mark') && e.team !== 0).map((e) => [e.id, e.x, e.y, e.defId]);
    expect(props(after)).toEqual(props(before));
    expect(after.telegraphs.filter((t) => t.signal !== 'sig.safe')).toEqual([]);
    expect(Math.abs(me(s).x - before.entities.find((e) => e.id === me(s).id)!.x)).toBeLessThan(4);
  });
  it.each(['hall', 'twin', 'corridor'] as const)('phòng rộng kiểu %s: hình học, camera, chỗ đứng trở lại nguyên vẹn', (template) => {
    const id = 'room.test.trang';
    const wide = withRooms([{ id, zoneKey: 'x', template, theme: 'ds', boss: { bossId: 'boss.ds', tier: 'skirmish' }, objective: { type: 'boss' } } as never]);
    const f = structuredClone(wide.files['content/combat/nhot.json']) as { nhot: { bosses: Record<string, { rooms: string[] }> } };
    f.nhot.bosses['boss.ds']!.rooms.push(id);
    const g = structuredClone(wide.files['content/combat/boss_ds.json']) as { enemies: Record<string, { hp: number }> };
    g.enemies['boss.ds']!.hp = 2400;
    const s = story(id, ['an', 'quang'], {}, { files: { ...wide.files, 'content/combat/nhot.json': f, 'content/combat/boss_ds.json': g } });
    drive(s, step('bao'), 20_000);
    let before = s.snapshot();
    while (page(s).step === 'bao') { before = s.snapshot(); s.step([0]); }
    expect(s.snapshot().room.w).toBe(480);
    expect(s.snapshot().camera).toEqual({ x: 0, y: 0 });
    for (const e of s.snapshot().entities) { expect(e.x).toBeGreaterThanOrEqual(0); expect(e.x + e.w).toBeLessThanOrEqual(480); }
    drive(s, step('thuong'));
    const after = s.snapshot();
    expect(after.room).toEqual(before.room);
    expect(Math.abs(after.camera.x - before.camera.x)).toBeLessThan(6);
    expect(Math.abs(me(s).cx - before.entities.find((e) => e.id === me(s).id)!.x - me(s).w / 2)).toBeLessThan(4);
  });
  it('đánh mạnh lúc báo thì vào với giáp nứt sẵn một nấc', () => {
    const s = story(ROOM, ['an', 'quang'], { difficulty: 'easy' }, quickBoss('boss_ds', 'boss.ds', 1500));
    drive(s, step('bao'));
    const ev = drive(s, step('vao'));
    expect(cue(ev, 'nhot_nut')).toBe(1);
    expect(page(s)).toMatchObject({ armor: 1, armorMax: 2 });
    // Cùng trận ấy mà đứng yên lúc báo thì giáp nguyên
    const calm = story(ROOM, ['an', 'quang'], { difficulty: 'easy' }, quickBoss('boss_ds', 'boss.ds', 1500));
    drive(calm, step('bao'));
    expect(cue(drive(calm, step('vao'), 200, () => 0), 'nhot_nut')).toBe(0);
    expect(page(calm)).toMatchObject({ armor: 2, armorMax: 2 });
  });
  /** Bấm `mask` cách quãng trong lúc trùm báo, tới khi `ok`. */
  const during = (s: Sim, mask: number, ok: (v: SimSnapshot) => boolean): SimSnapshot => {
    for (let i = 0; i < 80; i++) { s.step([i % 12 === 0 ? mask : 0]); s.drainEvents(); const v = s.snapshot(); if (v.nhot?.step !== 'bao') break; if (ok(v)) return v; }
    throw new Error('không kịp trong lúc báo');
  };
  const DECK = 'obj.mark_deck';
  const has = (v: SimSnapshot, id: string): boolean => v.entities.some((e) => e.defId === id);
  it('cầu của Dương dựng trước khi vào không thành bệ vĩnh viễn; vật dựng trong trang không theo ra phòng', () => {
    const s = story(ROOM, ['duong'], {}, quick);
    const plain = s.snapshot().room.platforms.length;
    const fight = makeStoryBot({ calc: 0 });
    drive(s, step('bao'), 9000, (v) => fight(v) & ~(Btn.Skill2 | Btn.Ultimate)); // để dành Chiêu 2 cho lúc báo
    during(s, Btn.Skill2, (v) => has(v, DECK) && v.room.platforms.length === plain + 1);
    drive(s, step('danh'), 900, () => 0);
    expect(has(s.snapshot(), DECK)).toBe(false);
    drive(s, (v) => v.nhot?.step === 'ra' && v.nhot.t === 30, 9000);
    drive(s, step('thuong'), 60, () => 0);
    expect(s.snapshot().room.platforms).toHaveLength(plain);
    expect(s.snapshot().entities.filter((e) => e.defId.startsWith('obj.mark'))).toEqual([]);
  });
  it('ghế nhựa dựng trước khi vào tan theo trang: không vỡ, không nổ trong trang', () => {
    const s = story(ROOM, ['an', 'quang'], { tools: ['tool.ghe_nhua'] }, quick);
    drive(s, step('bao'));
    during(s, ToolBtn.Tool, (v) => has(v, 'obj.tool.chair'));
    const ev = drive(s, step('danh'), 900, () => 0);
    expect(ev.filter((e) => e.type === 'cue' && e.cueId === 'cue.sim.break')).toEqual([]);
    expect(ev.filter((e) => e.type === 'hit' && e.moveId === 'move.tool.ghe_nhua')).toEqual([]);
  });
});

describe('Trang Riêng: nộp mảnh', () => {
  it('đúng: ném từ xa cũng trúng, vỡ một nấc, đề đổi; ba lần thì ra', () => {
    const s = inside();
    const first = page(s);
    expect(first).toMatchObject({ armor: 3, armorMax: 3, melee: false, held: null, reveal: null });
    expect(first.pieces).toHaveLength(4);
    expect(Object.keys(first).sort()).toEqual([...HELD].sort()); // không có trường nào nói mảnh đúng
    const energy = s.snapshot().teams[0]!.energy;
    const boss = () => s.snapshot().entities.find((e) => e.kind === 'boss')!.hp;
    const hp = boss();
    take(s, true);
    const ev = toss(s);
    expect(page(s)).toMatchObject({ step: 'dung', armor: 2 });
    expect([cue(ev, 'nhot_nem'), cue(ev, 'nhot_dung')]).toEqual([1, 1]);
    const seen = new Set([JSON.stringify(first.q)]);
    for (const left of [1, 0]) {
      drive(s, step('danh'));
      expect(seen.has(JSON.stringify(page(s).q))).toBe(false);
      seen.add(JSON.stringify(page(s).q));
      take(s, true);
      toss(s);
      expect(page(s).armor).toBe(left);
    }
    expect(page(s).step).toBe('dung'); // nấc cuối: bệ hạ xong trang mới mở
    drive(s, step('ra'), 60, () => 0);
    expect(page(s).slabs).toEqual([]);
    expect(boss()).toBe(hp);
    expect(s.snapshot().teams[0]!.energy).toBeLessThanOrEqual(energy);
  });
  it('sai (Vừa sức): lộ kết quả đúng, giáp mọc lại không quá ban đầu, một đòn phạt không hạ người, khóa nhặt dài dần', () => {
    const s = inside();
    take(s, true);
    toss(s);
    const locks: number[] = [];
    for (let i = 0; i < 3; i++) {
      drive(s, step('danh'), 900, () => 0);
      const want = solve(page(s).q!);
      take(s, false);
      toss(s);
      const n = page(s);
      expect(n).toMatchObject({ step: 'sai', armor: 3, reveal: want });
      expect(s.snapshot().telegraphs).toHaveLength(1);
      expect(s.snapshot().telegraphs[0]).toMatchObject({ signal: 'sig.unblockable', w: 150 });
      expect(s.snapshot().telegraphs[0]!.ticksTotal).toBeGreaterThanOrEqual(24);
      locks.push(n.lock);
    }
    expect(locks).toEqual([180, 240, 300]);
    // Đứng yên chịu phạt nhiều lần vẫn còn sống
    expect(me(s).hp).toBeGreaterThan(0);
  });
  it('sai (Nhẹ nhàng): không phạt, không mọc giáp, không đồng hồ, luôn có dòng nhắc', () => {
    const s = inside({ difficulty: 'easy' });
    expect(page(s)).toMatchObject({ clock: null, hint: 1 });
    const armor = page(s).armor;
    take(s, false);
    toss(s);
    expect(page(s)).toMatchObject({ step: 'sai', armor, lock: 60 });
    expect(s.snapshot().telegraphs).toEqual([]);
  });
  it('Vừa sức: nhắc lần đầu gặp mỗi mẫu, rồi thôi cho tới khi sai ba lần', () => {
    const s = inside();
    const met = new Set<string>();
    let wrong = 0;
    for (let i = 0; i < 9; i++) {
      drive(s, step('danh'), 900, () => 0);
      const n = page(s);
      expect(n.hint, `đề ${i}`).toBe(!met.has(n.q!.type) || wrong >= 3 ? 1 : 0);
      met.add(n.q!.type);
      take(s, false);
      toss(s);
      wrong++;
    }
  });
  it('hết giờ một đề (Thử thách): đòn nặng, đề mới, giáp không mọc, không khóa thêm', () => {
    const s = inside({ difficulty: 'hard' });
    const left = page(s).armor - 1;
    take(s, true);
    toss(s);
    drive(s, step('danh'), 900, () => 0);
    const q = page(s).q;
    const ev: SimEvent[] = [];
    for (let i = 0; i < 2600 && page(s).step === 'danh'; i++) {
      // Chỉ né đòn, không nhặt gì
      const t = s.snapshot().telegraphs[0];
      s.step([t && t.ticksLeft < 4 ? Btn.Dodge : 0]);
      ev.push(...s.drainEvents());
    }
    expect(page(s)).toMatchObject({ step: 'sai', armor: left, lock: 0 });
    expect(cue(ev, 'nhot_gio')).toBeGreaterThanOrEqual(4);
    drive(s, step('danh'), 900, () => 0);
    expect(page(s).q).not.toEqual(q);
  });
  it('đổi mảnh bằng Tương tác, thả bằng Xuống + Tương tác', () => {
    const s = inside();
    const a = take(s, false);
    const b = take(s, true); // đi qua mảnh khác khi đang cầm thì phải bấm mới đổi
    expect(a).not.toBe(b);
    expect(new Set(page(s).pieces.filter((p) => p.ix !== b).map((p) => `${p.x},${p.y}`)).size).toBe(3);
    idle(s, 2);
    s.step([Btn.Down | Btn.Interact]);
    expect(page(s).held).toBeNull();
    idle(s, 20);
    expect(page(s).held).toBeNull(); // vừa thả thì phải bước ra rồi mới nhặt lại
    const ps = page(s).pieces;
    for (const p of ps) for (const o of ps) if (p !== o) expect(Math.abs(p.x - o.x) >= 40 || Math.abs(p.y - o.y) >= 28, JSON.stringify([p, o])).toBe(true);
    take(s, true);
  });
});

describe('Trang Riêng: Nghịch lý phải cận chiến', () => {
  it('đánh hụt từ xa không nộp; đánh trúng khi sát trùm thì nộp', () => {
    const s = inside({ difficulty: 'paradox' });
    expect(page(s)).toMatchObject({ armor: 4, armorMax: 4, melee: true, hint: 0 });
    expect(page(s).pieces).toHaveLength(4);
    const ix = take(s, true);
    const boss = () => { const b = s.snapshot().entities.find((e) => e.kind === 'boss')!; return b.x + b.w / 2; };
    if (Math.abs(boss() - me(s).cx) > 60) { idle(s, 1, Btn.Attack); expect(page(s).held).toBe(ix); }
    const ev = drive(s, (v) => v.nhot!.step !== 'danh', 900);
    expect(page(s)).toMatchObject({ step: 'dung', armor: 3 });
    expect(cue(ev, 'nhot_nem')).toBe(0);
  });
  it('đòn từ xa của Linh không nộp được', () => {
    const s = inside({ difficulty: 'paradox' }, ['linh', 'an']);
    const ix = take(s, true);
    for (let i = 0; i < 160; i++) {
      const b = s.snapshot().entities.find((e) => e.kind === 'boss')!;
      const dx = b.x + b.w / 2 - me(s).cx;
      if (page(s).step !== 'danh' || page(s).held !== ix || Math.abs(dx) < 70) break;
      s.step([(dx * me(s).facing < 0 ? (dx < 0 ? Btn.Left : Btn.Right) : 0) | (i % 6 === 0 ? Btn.Attack : 0)]);
    }
    expect(page(s).armor).toBe(4);
  });
  it('bị trúng đòn khi cầm mảnh thì rơi, nhặt lại được', () => {
    const s = inside({ difficulty: 'paradox' });
    take(s, true);
    let fell = false;
    for (let i = 0; i < 1500 && page(s).step === 'danh'; i++) {
      s.step([0]);
      if (page(s).held === null) { fell = true; break; }
    }
    expect(fell).toBe(true);
    expect(me(s).state).toMatch(/hitstun|ko/);
    drive(s, (v) => v.nhot?.held !== null && v.nhot?.held !== undefined, 1500);
  });
});

describe('Trang Riêng: đồng đội, gục, hỗ trợ', () => {
  it('đổi người và gọi hỗ trợ bị từ chối; hồi chiêu của đồng đội đứng im', () => {
    const s = inside();
    const cd = s.snapshot().teams[0]!.assistCd;
    const ev = [...idle(s, 1, Btn.Tag), ...idle(s, 12), ...idle(s, 1, Btn.Assist), ...idle(s, 12)];
    expect(ev.filter((e) => e.type === 'denied').map((e) => e.type === 'denied' && e.action)).toEqual(['tag', 'assist']);
    expect(s.snapshot().teams[0]).toMatchObject({ active: s.snapshot().teams[0]!.active, assistCd: cd });
  });
  it('gục còn đồng đội: vào thay, giáp giữ nguyên, có khoảng lặng; gục hết thì thua', () => {
    const s = inside({ difficulty: 'hard' });
    take(s, true);
    toss(s);
    drive(s, step('danh'), 900, () => 0);
    let forced: SimEvent | undefined;
    for (let i = 0; i < 20_000 && !forced; i++) { s.step([0]); forced = s.drainEvents().find((e) => e.type === 'tag'); }
    expect(forced).toMatchObject({ variant: 'forced' });
    expect(page(s).armor).toBe(2);
    let calm = 0;
    while (s.snapshot().telegraphs.length === 0 && !s.result()) { s.step([0]); calm++; }
    expect(calm).toBeGreaterThanOrEqual(150);
    for (let i = 0; i < 20_000 && !s.result(); i++) s.step([0]);
    expect(s.result()).toMatchObject({ outcome: 'lose', reason: 'ko' });
  });
  it('mathHelp time: không đồng hồ, luôn nhắc, sau 10 giây mờ một mảnh SAI', () => {
    const s = inside({ difficulty: 'paradox', mathHelp: 'time' });
    expect(page(s)).toMatchObject({ clock: null, hint: 2, dim: null });
    for (let i = 0; i < 700 && page(s).dim === null; i++) { const t = s.snapshot().telegraphs[0]; s.step([t && t.ticksLeft < 5 ? Btn.Guard : 0]); }
    expect(page(s).dim).not.toBeNull();
    expect(isRight(page(s), page(s).dim!)).toBe(false);
  });
  it('mathHelp fight: gây đủ sát thương cũng vỡ giáp; tắt thì không', () => {
    // Mốc hạ xuống một cú để thử cơ chế: nhân vật áp sát trùm, đánh khi không cầm mảnh
    const low = structuredClone(quick) as ContentDb;
    const rules = (low.files['content/combat/nhot.json'] as { nhot: { rules: Record<string, number> } }).nhot.rules;
    expect(rules['fightDamage']).toBe(500);
    rules['fightDamage'] = 30;
    const beat = (s: Sim): { cracked: boolean; thrown: number } => {
      const a = page(s).armor;
      let thrown = 0;
      for (let i = 0; i < 1500 && page(s).armor === a && page(s).step === 'danh' && !thrown; i++) {
        const v = s.snapshot();
        const b = v.entities.find((e) => e.kind === 'boss')!;
        const dx = b.x + b.w / 2 - me(s).cx;
        s.step([Math.abs(dx) > 34 ? (dx < 0 ? Btn.Left : Btn.Right) : i % 2 ? Btn.Skill1 | Btn.Skill2 : 0]); // chiêu không ném mảnh
        thrown += cue(s.drainEvents(), 'nhot_nem');
      }
      return { cracked: page(s).armor < a, thrown };
    };
    expect(beat(inside({ mathHelp: 'fight' }, undefined, low))).toEqual({ cracked: true, thrown: 0 });
    expect(beat(inside({}, undefined, low))).toEqual({ cracked: false, thrown: 0 });
  });
});

describe('Trang Riêng: tất định và không kẹt', () => {
  it('cùng seed cùng phím cho cùng hash; seed khác cho đề khác', () => {
    const play = (seed: number) => { const s = story(ROOM, ['an', 'quang'], { seed }, quick); const b = makeStoryBot(); const qs: string[] = []; for (let i = 0; i < 5000 && !s.result(); i++) { const v = s.snapshot(); if (v.nhot?.step === 'de' && v.nhot.t === 1) qs.push(JSON.stringify(v.nhot.q)); s.step([b(v)]); } return { h: s.hash(), qs }; };
    const a = play(5);
    expect(a.qs.length).toBeGreaterThan(1);
    expect(play(5)).toEqual(a);
    expect(play(6).qs).not.toEqual(a.qs);
  });
  it.each(['easy', 'normal', 'hard', 'paradox'] as const)('%s: phím bấm loạn 40 giây, sau đó vẫn thoát được', (difficulty) => {
    for (let seed = 1; seed <= 4; seed++) {
      const s = inside({ difficulty, seed });
      let r = seed * 7919;
      let m = 0;
      for (let i = 0; i < 2400 && !s.result() && s.snapshot().nhot; i++) {
        if (i % 5 === 0) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; m = r >>> 14 & 0xffff; }
        s.step([m]);
      }
      if (s.result()) { expect(s.result()!.outcome).toBe('lose'); continue; }
      const b = makeStoryBot({ calc: 0 });
      for (let i = 0; i < 9000 && !s.result() && s.snapshot().nhot; i++) s.step([b(s.snapshot())]);
      expect(!!s.result() || !s.snapshot().nhot).toBe(true);
    }
  });
});

describe('Trang Riêng: đất bay và đáp án quanh sân', () => {
  type Def = { boss: { subject: string; fields: string[] }; field: { slabs: { x: number; y: number; w: number; move?: { kind: string } }[]; spots: [number, number][] } };
  const file = db.files['content/combat/nhot.json'] as { nhot: { bosses: Record<string, Def['boss']>; fields: Record<string, Def['field']>; rules: Record<string, number> } };
  const FIELDS = Object.keys(file.nhot.fields);
  const FIGHTERS = (db.files['content/combat/fighters.json'] as { fighters: { id: string; h: number; jump: number }[] }).fighters;
  /** Vào cõi ngay từ đầu trận, chỉ một bố cục, trùm không ra đòn: để đo đường đi. */
  function lab(ids: string[], member: string[], o: Partial<SimConfig> = {}, calm = true): Sim {
    const s = raw(ids, member, o, calm);
    drive(s, step('danh'), 2000, () => 0);
    return s;
  }
  function raw(ids: string[], member: string[], o: Partial<SimConfig>, calm: boolean, warn?: number): Sim {
    const n = structuredClone(file) as any;
    n.nhot.bosses['boss.ds'].fields = ids;
    n.nhot.bosses['boss.ds'].at.skirmish = 1;
    n.nhot.bosses['boss.ds'].rooms.push('room.test.lab');
    const b = structuredClone(quick.files['content/combat/boss_ds.json']) as any;
    const d = structuredClone(quick.files['content/combat/difficulty.json']) as any;
    if (calm) for (const x of [b.enemies['boss.ds'].params, ...Object.values<any>(d.levels).flatMap((l) => (l.params?.['boss.ds'] ? [l.params['boss.ds']] : []))]) { x.nhotQuiet = 1e6; x.nhotClock = 0; }
    const room = withRooms([{ id: 'room.test.lab', zoneKey: 'x', template: 'arena', theme: 'ds', boss: { bossId: 'boss.ds', tier: 'skirmish' }, objective: { type: 'boss' } } as never]);
    if (warn) b.enemies['boss.ds'].params.nhotWarn = warn;
    return story('room.test.lab', member, o, { files: { ...room.files, 'content/combat/nhot.json': n, 'content/combat/boss_ds.json': b, 'content/combat/difficulty.json': d } });
  }
  const feet = (s: Sim): number => { const m = me(s); return m.y + m.h; };

  it('số đo nhảy: người nhảy thấp nhất vẫn vượt bậc cao nhất cho phép (40 px)', () => {
    expect(FIGHTERS).toHaveLength(17);
    for (const f of FIGHTERS) { let v = f.jump; let y = 0; while (v > 0) { v -= rules.physics.gravity; if (v > 0) y += v; } expect(y, f.id).toBeGreaterThan(42); }
  });
  it.each(FIGHTERS.map((f) => f.id))('%s: tới được mọi chỗ của mọi bố cục, cả khi bệ đang chạy', (id) => {
    for (const f of FIELDS) {
      const s = lab([f], [id], { difficulty: 'hard' });
      const spots = file.nhot.fields[f]!.spots;
      const mem = { aim: 0 };
      let prev = 0;
      spots.forEach(([slab, x], k) => {
        let ok = false;
        for (let i = 0; i < 1100 && !ok; i++) {
          const b = page(s).slabs[slab];
          const [tx, ty] = [x + (b?.x ?? 0), b?.y ?? 236];
          // Đúng điều kiện nhặt của sim
          ok = Math.abs(me(s).cx - tx) <= file.nhot.rules['touch']! && Math.abs(feet(s) - ty) < 9;
          prev = climb(s.snapshot(), me(s), prev, tx, ty, mem);
          s.step([prev]);
          expect(feet(s)).toBeLessThanOrEqual(236.01);
        }
        expect(ok, `${id} ${f} spot ${k}`).toBe(true);
      });
    }
  }, 60_000);
  it('ở mức Nhẹ nhàng chỉ có bệ thấp, Vừa sức bệ đứng yên, Thử thách trở lên có bệ động; giảm chớp thì đứng yên hết', () => {
    for (const f of FIELDS) {
      const at = (o: Partial<SimConfig>) => page(lab([f], ['an'], o)).slabs;
      const all = file.nhot.fields[f]!.slabs;
      expect(at({ difficulty: 'easy' }).every((x) => x.y >= 196 && x.kind === 'dung')).toBe(true);
      expect(at({})).toHaveLength(all.length);
      expect(at({}).every((x) => x.kind === 'dung')).toBe(true);
      expect(at({ difficulty: 'hard' }).some((x) => x.kind !== 'dung'), f).toBe(true);
      const s = lab([f], ['an'], { difficulty: 'paradox', calm: true });
      const was = page(s).slabs;
      idle(s, 400);
      expect(page(s).slabs).toEqual(was);
      expect(was.every((x) => x.kind === 'dung' && x.on)).toBe(true);
    }
  });
  it('mỗi đề một bố cục khác bố cục vừa rồi; mảnh đúng rải đều các chỗ', () => {
    const ids = file.nhot.bosses['boss.ds']!.fields;
    const seen = new Set<string>();
    const where = { san: 0, thap: 0, cao: 0 };
    const all = { san: 0, thap: 0, cao: 0 };
    let asks = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const s = lab(ids, ['an'], { seed });
      let last = '';
      for (let k = 0; k < 6; k++) {
        drive(s, step('danh'), 900, () => 0);
        const n = page(s);
        const now = JSON.stringify(n.slabs.map((x) => [x.x, x.y]));
        expect(now).not.toBe(last);
        last = now;
        seen.add(now);
        asks++;
        for (const p of n.pieces) { const h = 236 - HANG - p.y; const t = h < 1 ? 'san' : h <= 40 ? 'thap' : 'cao'; all[t]++; if (isRight(n, p.ix)) where[t]++; }
        take(s, false);
        toss(s);
      }
    }
    expect(seen.size).toBe(4);
    // Tỉ lệ mảnh đúng ở mỗi tầng xấp xỉ một phần tư số mảnh ở tầng ấy: nhìn chỗ không đoán được
    for (const t of ['san', 'thap', 'cao'] as const) { expect(all[t]).toBeGreaterThan(asks / 3); expect(Math.abs(where[t] / all[t] - 1 / 4), t).toBeLessThan(0.12); }
  }, 60_000);
  it.each([['linh', 'son'], ['quang', 'linh']])('%s gục, %s thay: ra khỏi trang chân đứng đúng chỗ cũ dù cao thấp khác nhau', (a, b) => {
    const s = raw(file.nhot.bosses['boss.ds']!.fields, [a, b], {}, false, 700); // báo lâu cho kịp leo
    drive(s, step('bao'), 100, () => 0);
    // Đứng trên bệ một chiều: đặt lún một điểm ảnh là rơi xuyên xuống sàn
    let at = me(s);
    const near = s.snapshot().room.platforms.slice().sort((p, q) => Math.abs(p.x + p.w / 2 - at.cx) - Math.abs(q.x + q.w / 2 - at.cx) || q.y - p.y)[0]!;
    while (step('bao')(s.snapshot())) { at = me(s); const dx = near.x + near.w / 2 - at.cx; s.step([Math.abs(dx) > 4 ? (dx < 0 ? Btn.Left : Btn.Right) : at.y + at.h > near.y && at.state !== 'fall' ? Btn.Jump : 0]); }
    expect([at.defId, at.y + at.h]).toEqual([a, near.y]);
    drive(s, step('danh'), 900, () => 0);
    drive(s, () => me(s).defId === b, 20_000, () => 0);
    expect(me(s).h).not.toBe(at.h);
    drive(s, step('thuong'), 9000);
    expect(me(s).y + me(s).h).toBeCloseTo(near.y, 1);
  });
  it('đề hiện ra thì không mảnh nào trong tầm chạm, đứng yên không tự cầm: 260 seed, bốn mức', () => {
    const ids = file.nhot.bosses['boss.ds']!.fields;
    const touch = file.nhot.rules['touch']!;
    const check = (s: Sim, tag: string): void => {
      expect(page(s).step, tag).toBe('danh');
      for (const p of page(s).pieces) expect(Math.abs(p.x - me(s).cx), tag).toBeGreaterThan(touch);
      for (let i = 0; i < 45; i++) { expect(page(s).held, `${tag} +${i}`).toBeNull(); s.step([0]); }
    };
    for (let seed = 1; seed <= 200; seed++) check(lab(ids, ['an'], { seed }), `normal ${seed}`);
    for (const difficulty of ['easy', 'hard', 'paradox'] as const) for (let seed = 1; seed <= 20; seed++) check(lab(ids, ['an'], { seed, difficulty }), `${difficulty} ${seed}`);
  }, 60_000);
  it('các đề sau cũng vậy: người chơi đứng ở đâu lúc rải thì chỗ ấy trống', () => {
    const ids = file.nhot.bosses['boss.ds']!.fields;
    for (let seed = 1; seed <= 30; seed++) {
      const s = lab(ids, ['an'], { seed });
      for (let k = 0; k < 4; k++) {
        take(s, k % 2 === 1);
        toss(s);
        if (!drive(s, (v) => v.nhot?.step === 'danh' || v.nhot?.step === 'ra', 900, () => 0) || page(s).step === 'ra') break;
        for (let i = 0; i < 30; i++) { expect(page(s).held, `seed ${seed} đề ${k + 2}`).toBeNull(); s.step([0]); }
      }
    }
  }, 60_000);
  it('chạy sẵn tới mảnh lúc đất đang bay: vào đề còn khóa ngắn rồi mới cầm', () => {
    const s = lab(['ds.dao_giua'], ['an'], { seed: 3 });
    take(s, false);
    toss(s);
    drive(s, (v) => v.nhot?.step === 'de' && v.nhot.t === 1, 900, () => 0);
    const spots = page(s).pieces.filter((x) => x.y + HANG === 236).sort((a, b) => Math.abs(a.x - me(s).cx) - Math.abs(b.x - me(s).cx));
    const p = spots[0]!;
    while (step('de')(s.snapshot())) { const d = p.x - me(s).cx; s.step([Math.abs(d) < 5 ? 0 : d < 0 ? Btn.Left : Btn.Right]); }
    expect(Math.abs(p.x - me(s).cx)).toBeLessThan(16);
    let n = 0;
    while (page(s).held === null && n < 200) { s.step([0]); n++; }
    expect(n).toBeGreaterThanOrEqual(file.nhot.rules['grace']! - 2);
    expect(n).toBeLessThan(50); // vừa nộp sai: khóa 180 tick, bước 'sai' và 'de' đã ăn 135
    expect(page(s).held).toBe(p.ix);
  });
  it('đất nâng thì chở người đứng trên; hạ thì đưa về sàn, không ai kẹt trong nền', () => {
    let rides = 0;
    for (const f of FIELDS) {
      const s = lab([f], ['son'], { difficulty: 'hard' });
      take(s, true);
      toss(s);
      while (step('dung')(s.snapshot())) s.step([0]);
      expect(page(s).slabs.every((x) => x.y === 236)).toBe(true);
      // Đứng giữa bệ đầu tiên trong lúc nứt
      const b = page(s).slabs[0]!;
      let there = false;
      while (step('de')(s.snapshot())) {
        const dx = b.x + b.w / 2 - me(s).cx;
        s.step([Math.abs(dx) > 6 ? (dx < 0 ? Btn.Left : Btn.Right) : 0]);
        const now = page(s).slabs[0]!;
        if (now.y === 236) there = Math.abs(b.x + b.w / 2 - me(s).cx) <= 6;
        else if (there) { expect(Math.abs(feet(s) - now.y)).toBeLessThan(0.1); rides++; }
      }
      take(s, false);
      const t = page(s).pieces.find((p) => p.ix === page(s).held)!;
      expect(t.y).toBeCloseTo(me(s).y - 44, 0);
      toss(s);
      while (step('sai')(s.snapshot())) s.step([0]);
      expect(feet(s)).toBeCloseTo(236, 3);
    }
    expect(rides).toBeGreaterThan(80); // có đứng trên bệ lúc nâng ở ít nhất vài bố cục
  });
  it('bệ nhấp nháy: vắng thì rơi xuống sàn, có báo ít nhất 45 tick, đang vắng không đứng được', () => {
    const s = lab(['xs.thap_giua'], ['an'], { difficulty: 'hard' });
    const kinds = page(s).slabs.map((x) => x.kind);
    expect(kinds).toEqual(['dung', 'dung', 'nhay']);
    let gone = 0;
    let warned = 0;
    for (let i = 0; i < 700; i++) {
      const b = page(s).slabs[2]!;
      if (b.on && b.left <= 45) warned++;
      if (!b.on) { gone++; expect(s.snapshot().room.platforms.some((r) => r.y === b.y && r.x === b.x)).toBe(false); }
      s.step([0]);
    }
    expect(gone).toBeGreaterThan(70);
    expect(warned).toBeGreaterThanOrEqual(45);
  });
  it('Vừa sức: trùm nhịn khi người chơi đang ở trên bệ, nhưng không nhịn mãi; Nghịch lý không nhịn; đòn nào cũng báo trước', () => {
    const first = (o: Partial<SimConfig>): number => {
      const s = lab(['ds.hai_thap'], ['an'], o, false);
      const mem = { aim: 0 };
      let prev = 0;
      for (let i = 0; i < 2000; i++) {
        const b = page(s).slabs[0]!;
        if (page(s).step !== 'danh') return i;
        prev = climb(s.snapshot(), me(s), prev, b.x + 40, b.y, mem);
        s.step([prev]);
        const t = s.snapshot().telegraphs[0];
        if (t) { expect(t.ticksTotal).toBeGreaterThanOrEqual(24); return i; }
      }
      return 2000;
    };
    const calm = first({});
    // nhotQuiet 360 + nhotHold 480, cộng nhịp tới gần: có nhịn, nhưng có hạn
    expect(calm).toBeGreaterThan(360 + 240);
    expect(calm).toBeLessThan(360 + 480 + 100);
    expect(first({ difficulty: 'paradox' })).toBeLessThan(260);
  });
});

describe('Trang Riêng: trần thời gian của cả trang', () => {
  type Params = Record<string, number>;
  const base = (db.files['content/combat/boss_ds.json'] as { enemies: Record<string, { params: Params }> }).enemies['boss.ds']!.params;
  const levels = (db.files['content/combat/difficulty.json'] as { levels: Record<string, { params?: Record<string, Params> }> }).levels;
  const of = (d: string, k: string): number => levels[d]?.params?.['boss.ds']?.[k] ?? base[k]!;
  /** Vào trang rồi đứng yên. */
  const enter = (o: Partial<SimConfig> = {}, members = ['an', 'quang'], using: ContentDb = capped): Sim => {
    const s = story(ROOM, members, o, using);
    drive(s, step('bao'));
    drive(s, step('de'), 300, () => 0);
    return s;
  };
  /** Chỉ né đòn của trùm, không nhặt gì, để chạm trần với máu gần như nguyên. */
  const wait = (v: SimSnapshot): number => (v.telegraphs.some((t) => t.ticksLeft < 5) ? Btn.Dodge : 0);

  it('mọi trùm: Nhẹ nhàng và Vừa sức có trần, hai mức trên không; phạt nhẹ dần theo mức và nằm trong phần máu hồi được', () => {
    for (const id of ['gt', 'ds', 'xs', 'tcc']) {
      const p = (db.files[`content/combat/boss_${id}.json`] as { enemies: Record<string, { params: Params }> }).enemies[`boss.${id}`]!.params;
      const at = (d: string, k: string): number => levels[d]?.params?.[`boss.${id}`]?.[k] ?? p[k]!;
      expect(at('easy', 'nhotCap'), id).toBeGreaterThan(0);
      expect(at('easy', 'nhotCap'), id).toBeLessThan(at('normal', 'nhotCap'));
      expect([at('hard', 'nhotCap'), at('paradox', 'nhotCap')], id).toEqual([0, 0]);
      expect(at('easy', 'nhotTimeoutDmg'), id).toBeLessThan(at('normal', 'nhotTimeoutDmg'));
      // Đòn hết giờ của Thử thách: heavyDamage × taken, trên 1.000 máu của An
      expect(at('normal', 'nhotTimeoutDmg') * 1000, id).toBeLessThan(110);
      expect(at('normal', 'nhotTimeoutDmg'), id).toBeLessThanOrEqual(rules.grey.cap);
      // Một đồng hồ mỗi mức: có trần thì thôi tính giờ từng đề
      expect([at('easy', 'nhotClock'), at('normal', 'nhotClock')], id).toEqual([0, 0]);
    }
  });
  it.each(['easy', 'normal'] as const)('%s: hết trần thì khép, phản kích đúng phần trăm máu, trả phòng, trận tiếp tục', (difficulty) => {
    const s = enter({ difficulty });
    const total = of(difficulty, 'nhotCap');
    expect(page(s).cap).toEqual({ left: total, total });
    const ev: SimEvent[] = [];
    let ran = 0;
    let hp = me(s).hp!;
    while (page(s).step !== 'khep') {
      const v = s.snapshot();
      hp = me(s).hp!;
      s.step([wait(v)]);
      if (!v.hitstop) ran++;
      ev.push(...s.drainEvents());
      expect(ran).toBeLessThanOrEqual(total + 1);
    }
    expect(ran).toBeGreaterThanOrEqual(total - 1);
    expect(cue(ev, 'nhot_quat')).toBe(5); // mỗi giây trong 5 giây cuối
    expect(s.snapshot().telegraphs.filter((t) => t.signal !== 'sig.safe')).toEqual([]);
    expect(page(s).pieces).toEqual([]);
    const max = me(s).maxHp!;
    const grey = me(s).grey ?? 0;
    const reserve = () => { const T = s.snapshot().teams[0]!; return T.members[1 - T.active]!.hp; };
    const rest = reserve();
    const out = drive(s, step('ra'), 200, () => 0);
    const blow = out.filter((e) => e.type === 'hit');
    const want = Math.round(max * of(difficulty, 'nhotTimeoutDmg'));
    expect(blow).toHaveLength(1);
    expect(blow[0]).toMatchObject({ moveId: 'nhot.khep', damage: want, targetId: me(s).id });
    expect(cue(out, 'nhot_khep')).toBe(1);
    expect(me(s).hp).toBe(hp - want);
    expect(me(s).grey).toBeGreaterThanOrEqual(Math.min(grey + want, Math.floor(max * rules.grey.cap)) - 1); // hồi lại được khi đổi người
    expect(reserve()).toBe(rest); // người dự bị không dính
    drive(s, step('thuong'), 60, () => 0);
    expect(s.snapshot().room.w).not.toBe(0);
    const boss = () => s.snapshot().entities.find((e) => e.kind === 'boss')!.hp!;
    const was = boss();
    drive(s, () => boss() < was, 1200); // hết giáp: đánh thường lại mất máu
    const bot = makeStoryBot({ calc: 0 });
    while (!s.result() && s.tick < 20_000) s.step([bot(s.snapshot())]);
    expect(s.result()?.outcome).toBe('win');
  });
  it('máu còn thấp cũng không gục: chừa 1 máu', () => {
    const f = structuredClone(capped.files['content/combat/boss_ds.json']) as { enemies: Record<string, { params: Params }> };
    f.enemies['boss.ds']!.params['nhotTimeoutDmg'] = 0.25;
    // An đi một mình, chịu đòn nặng gấp mấy lần, đứng yên cho trùm đánh; lượt nào vào bước khép khi còn dưới mức phạt thì kiểm
    const R = structuredClone(capped.files['content/combat/rules.json']) as { story: { soloTaken: number } };
    R.story.soloTaken = 1.6;
    let low = 0;
    for (let seed = 1; seed <= 12; seed++) {
      f.enemies['boss.ds']!.params['nhotCap'] = 1500 + seed * 200;
      const s = enter({ seed }, ['an'], { files: { ...capped.files, 'content/combat/rules.json': R, 'content/combat/boss_ds.json': structuredClone(f) } });
      while (!s.result() && s.snapshot().nhot && page(s).step !== 'khep') s.step([0]);
      if (s.result()) continue;
      const before = me(s).hp!;
      drive(s, step('ra'), 200, () => 0);
      expect(me(s).hp).toBe(Math.max(1, before - Math.round(me(s).maxHp! * 0.25)));
      if (before <= me(s).maxHp! * 0.25) low++;
      expect(s.result()).toBeNull();
    }
    expect(low).toBeGreaterThan(0);
  });
  it('phá hết giáp trước trần thì không bị phản kích; mảnh nộp sát giờ vẫn được tính', () => {
    const s = enter();
    const ev = drive(s, step('thuong'), 3000);
    expect(ev.some((e) => e.type === 'hit' && e.moveId === 'nhot.khep')).toBe(false);
    const f = structuredClone(capped.files['content/combat/boss_ds.json']) as { enemies: Record<string, { params: Params }> };
    // Tìm lúc mảnh rời tay, rồi đặt trần rơi đúng vào lúc mảnh đang bay
    const run = (cap: number): Sim => { f.enemies['boss.ds']!.params['nhotCap'] = cap; return enter({}, ['an', 'quang'], { files: { ...capped.files, 'content/combat/boss_ds.json': structuredClone(f) } }); };
    const probe = run(6000);
    drive(probe, (v) => v.nhot!.pieces.some((p) => p.at === 'bay'), 3000);
    const cut = run(6000 - page(probe).cap!.left + 6);
    const armor = page(cut).armor;
    drive(cut, step('dung'), 3000);
    expect(page(cut).armor).toBe(armor - 1);
    drive(cut, step('khep'), 60);
  });
  it('trùm hở theo phần giáp đã vỡ, ít nhất bằng khoảng an toàn', () => {
    const s = enter();
    while (page(s).step !== 'khep') s.step([wait(s.snapshot())]);
    drive(s, step('thuong'), 200, () => 0);
    expect(page(s).total).toBe((db.files['content/combat/nhot.json'] as { nhot: { rules: Params } }).nhot.rules['safe']);
  });
  it('tất định: cùng seed cùng phím thì cùng hash qua lúc khép', () => {
    const go = (): number[] => { const s = enter({ seed: 9 }); const out: number[] = []; for (let i = 0; i < 2600; i++) { s.step([wait(s.snapshot())]); if (i % 100 === 0) out.push(s.hash()); } return out; };
    expect(go()).toEqual(go());
  });
  it('Thử thách, Nghịch lý và hỗ trợ "Thêm giờ" không có trần: không đồng hồ chung, không bao giờ tự khép', () => {
    for (const o of [{ difficulty: 'hard' }, { difficulty: 'paradox' }, { mathHelp: 'time' }] as Partial<SimConfig>[]) {
      const s = enter(o);
      for (let i = 0; i < 3600 && !s.result() && s.snapshot().nhot; i++) {
        expect(page(s).cap).toBeNull();
        expect(page(s).step).not.toBe('khep');
        s.step([wait(s.snapshot())]);
      }
    }
  });
});
