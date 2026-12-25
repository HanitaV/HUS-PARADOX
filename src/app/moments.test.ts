import { describe, expect, it } from 'vitest';
import sfx from '../../content/audio/sfx.json';
import { db } from '../../tests/sim/util';
import { createSim, makeStoryBot } from '../sim';
import type { SimConfig, SimEvent, SimSnapshot } from '../contract/sim';
import type { ClueNode } from '../contract/zone';
import ui from '../../locales/vi/ui.json';
import subs from '../../locales/vi/subtitles/sfx.json';
import { Catalog } from './catalog';
import type { UltCut } from './cutin';
import { LOOKS, MomentDirector, MomentWatch, WHEN, listLog, lootCue, momentDefs, storyCues, type MomentCue } from './moments';

const defs = momentDefs(db);
const names = new Catalog(db);
const def = (id: string) => defs.find((d) => d.id === id)!;
const director = (mode: UltCut = 'full', seen: string[] = []) => new MomentDirector(defs, () => mode, listLog(seen));
const cue = (id: MomentCue['id'], key: string = id): MomentCue => ({ id, key });

describe('bảng khoảnh khắc', () => {
  it('đủ loại, đúng điều kiện, đúng kiểu hình; chữ và tiếng đều có thật', () => {
    expect(Object.fromEntries(defs.map((d) => [d.id, d.when]))).toEqual(WHEN);
    for (const d of defs) {
      expect(LOOKS).toContain(d.look);
      for (const k of [d.kickerKey, d.titleKey, d.subKey, ...Object.values(d.kickerKeys ?? {}), ...Object.values(d.subKeys ?? {})]) if (k) expect(ui).toHaveProperty([k]);
      if (d.sound) { expect(sfx.patches).toHaveProperty(d.sound); expect(subs).toHaveProperty([`sub.sim.${d.sound}`]); }
    }
  });
  it('ngắn: trùm tối đa 1,5 giây, đồ tối đa 0,8 giây, bản ngắn luôn ngắn hơn và bỏ qua được trước khi hết', () => {
    for (const d of defs) {
      expect(d.short).toBeLessThan(d.full);
      expect(d.grace).toBeLessThan(d.short);
      if (d.look !== 'slip') expect(d.full).toBeLessThanOrEqual(90);
    }
    expect(def('loot').full).toBeLessThanOrEqual(48);
  });
});

describe('hàng đợi', () => {
  it('lần đầu đủ, lần sau ngắn hoặc thôi; chiếu đúng số tick', () => {
    const d = director();
    expect(d.push(cue('boss', 'boss:x'))).toBe(true);
    let n = 1;
    while (!d.step()) n++;
    expect(n).toBe(def('boss').full);
    d.push(cue('boss', 'boss:x'));
    expect(d.job?.kind).toBe('short');
    d.step();
    const e = director('full', ['parry']);
    expect(e.push(cue('parry'))).toBe(false);
  });
  it('ngắn luôn ngắn; tắt thì không chiếu nhưng vẫn nhớ, bật lại không chiếu bù', () => {
    expect(director('short').push(cue('boss'))).toBe(true);
    const seen: string[] = [];
    const off = director('off', seen);
    expect(off.push(cue('parry'))).toBe(false);
    expect(off.job).toBeNull();
    expect(seen).toEqual(['parry']);
    expect(director('full', seen).push(cue('parry'))).toBe(false);
  });
  it('bỏ qua sau vài tick đầu; nhiều thứ cùng lúc thì không dồn quá hai cảnh', () => {
    const d = director();
    for (const id of ['tag', 'parry', 'riposte'] as const) d.push(cue(id));
    expect(d.skip()).toBe(false);
    for (let i = 0; i < def('tag').grace; i++) d.step();
    expect(d.skip()).toBe(true);
    expect(d.job?.id).toBe('parry');
    for (let i = 0; i < def('parry').grace; i++) d.step();
    d.skip();
    expect(d.job).toBeNull();
  });
});

const freeze = <T>(v: T): T => { if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); Object.values(v).forEach(freeze); } return v; };
/** Một trận thật do bot chơi. `watch`: có người rình khoảnh khắc và có hoạt cảnh chen giữa các tick. */
function play(config: SimConfig, watch: UltCut | null, limit: number, prefer?: string): { hash: number; snap: SimSnapshot; ids: string[]; paused: number } {
  const room = names.room(config.roomId);
  const sim = createSim(config, db);
  const bot = makeStoryBot(prefer ? { prefer } : {});
  const d = director(watch ?? 'off');
  const w = new MomentWatch(names, room, config.mode);
  const ids: string[] = [];
  let paused = 0;
  const show = (m: MomentCue | null): void => { if (!m) return; ids.push(m.id); d.push(m); while (d.job) { d.step(); paused++; } };
  let prev = sim.snapshot();
  if (watch) show(w.start(freeze(prev), room?.titleKey ?? null));
  while (!sim.result() && sim.tick < limit) {
    sim.step([bot(prev)]);
    const curr = sim.snapshot();
    const events: SimEvent[] = sim.drainEvents();
    if (watch) for (const m of w.step(prev, freeze(curr), freeze(events))) show(m);
    prev = curr;
  }
  const r = sim.result();
  if (watch && r) show(w.end(prev, r));
  return { hash: sim.hash(), snap: sim.snapshot(), ids, paused };
}
const team = (...members: string[]): SimConfig['teams'] => [{ control: 'p1', members, upgrades: [] }];

describe('không đổi kết quả sim', () => {
  for (const [name, config, limit, want] of [
    ['trùm', { mode: 'story', seed: 7, roomId: 'room.pro.gt', teams: team('an', 'quang') }, 60 * 120, ['boss', 'boss_down']],
    ['khu rộng', { mode: 'story', seed: 7, roomId: 'room.a.zone_luu_tru', teams: team('an', 'quang'), zone: { layoutSeed: 7 } }, 60 * 60, ['area']],
  ] as [string, SimConfig, number, string[]][]) {
    it(`${name}: đủ, ngắn, tắt và không có hệ này đều ra cùng hash, cùng snapshot`, () => {
      const plain = play(config, null, limit);
      const full = play(config, 'full', limit);
      for (const id of want) expect(full.ids).toContain(id);
      expect(full.paused).toBeGreaterThan(40);
      for (const mode of ['full', 'short', 'off'] as const) {
        const got = mode === 'full' ? full : play(config, mode, limit);
        expect(got.hash).toBe(plain.hash);
        expect(got.snap).toEqual(plain.snap);
      }
      expect(play(config, 'off', limit).paused).toBe(0);
    }, 120_000);
  }
});

describe('nhận ra khoảnh khắc', () => {
  const s = createSim({ mode: 'story', seed: 7, roomId: 'room.a.zone_luu_tru', teams: team('an', 'quang'), zone: { layoutSeed: 7 } }, db).snapshot();
  const me = s.entities.find((e) => e.kind === 'fighter')!;
  const watch = (mode: 'story' | 'duel' = 'story') => new MomentWatch(names, names.room('room.a.zone_luu_tru'), mode);
  const ids = (a: SimSnapshot, b: SimSnapshot, ev: unknown[] = [], mode: 'story' | 'duel' = 'story') => watch(mode).step(a, b, ev as SimEvent[]).map((m) => m.id);
  const events = [
    { type: 'pickup', tick: 90, itemId: 'tool.e_ke' }, { type: 'pickup', tick: 90, itemId: 'currency', amount: 3 },
    { type: 'interact', tick: 90, interactId: 'zone.crank.a.0' }, { type: 'interact', tick: 90, interactId: 'zone.rest.3' },
    { type: 'tag', tick: 90, team: 0, variant: 'normal', from: 'an', to: 'quang' }, { type: 'parry', tick: 90, byId: me.id }, { type: 'counter', tick: 90, team: 0, phase: 'hit', n: 1 },
  ];
  it('từ sự kiện; trang nháp thì không; Đối kháng chỉ có cảnh mở trận', () => {
    expect(ids(s, s, events)).toEqual(['loot', 'gate', 'rest', 'tag', 'parry', 'riposte']);
    expect(ids(s, s, events, 'duel')).toEqual([]);
    expect(watch('duel').start(s, 'x')?.id).toBe('versus');
  });
  it('từ hai snapshot: góc khuất, lối tắt, cửa hết quái canh, quái lớn và tinh nhuệ vào khung', () => {
    const cells = s.zone!.cells;
    const secret = { ...cells[0]!, i: 900, role: 'secret' as const, nodeId: 'n', labelKey: 'k' };
    const cut = { ...cells[0]!, i: 901, role: 'shortcut' as const, nodeId: 'c', labelKey: 'k', done: false };
    const at = (n: number, done: boolean): SimSnapshot => ({ ...s, zone: { ...s.zone!, at: n, cells: [...cells, secret, { ...cut, done }] } });
    expect(ids(at(1, false), at(900, false))).toContain('secret');
    expect(ids(at(1, false), at(1, true))).toContain('shortcut');
    expect(ids(at(1, true), at(1, true))).not.toContain('shortcut');
    const door = { ...(s.interacts[0] ?? { x: 0, y: 0, promptKey: 'k', inRange: false, holdProgress: 0 }), id: 'zone.door.x' } as SimSnapshot['interacts'][number];
    expect(ids({ ...s, interacts: [{ ...door, locked: true }] }, { ...s, interacts: [{ ...door, locked: false }] })).toContain('door');
    const foe = { ...me, id: 999, kind: 'enemy' as const, team: 1, hp: 9, x: s.camera.x + 200, y: s.camera.y + 100 } as SimSnapshot['entities'][number];
    const near = (e: Partial<typeof foe>): SimSnapshot => ({ ...s, entities: [me, { ...foe, ...e }] });
    expect(ids(s, near({ defId: 'mini.khu_gauss' }))).toEqual(['mini']);
    expect(ids(s, near({ defId: 'enemy.vi_phan', elite: true }))).toEqual(['elite']);
    expect(ids(s, near({ defId: 'enemy.vi_phan', elite: true, x: s.camera.x + 900 }))).toEqual([]);
  });
  it('món đồ có tên, mô tả, hình và chỗ bay về', () => {
    expect(lootCue('tool.e_ke', names, { tools: { slots: [{ id: null }, { id: 'tool.e_ke' }] } } as never)).toMatchObject({ titleKey: 'tool.e_ke.name', noteKey: 'tool.e_ke.desc', slot: 'tool1' });
    expect(lootCue('currency', names)).toBeNull();
  });
  it('truyện: chốt ngã rẽ, manh mối lên mức, chuyện bên lề; bước không có gì mới thì im', () => {
    const a = { d1: null, d2: null, evidence: {}, flags: {}, journal: [] };
    const b = { d1: 'B' as const, d2: 'B2' as const, evidence: { e: 'confirmed' as const }, flags: {}, journal: ['b.egg_ngoi_yen', 'b.khac'] };
    const clues = [{ id: 'c', evidence: 'e', titleKey: 'clue.c.title' }] as unknown as ClueNode[];
    const got = storyCues(a, b, clues, () => true);
    expect(got.map((m) => `${m.id}:${m.variant ?? ''}`)).toEqual(['lock:d1', 'lock:d2', 'clue:confirmed', 'egg:']);
    expect(got[0]?.path).toEqual({ n: 1, of: 3 });
    expect(storyCues(b, b, clues, () => true)).toEqual([]);
  });
});
