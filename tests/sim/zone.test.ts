import { describe, expect, it } from 'vitest';
import { assemble, checkLayout, createSim, loadDefs, makeStoryBot, validateCombatContent } from '../../src/sim';
import type { Sim, SimConfig, SimEvent } from '../../src/contract/sim';
import type { ContentDb } from '../../src/contract/content';
import type { ChunkFile, ZoneEntry, ZoneFile, ZoneSpec } from '../../src/contract/zone';
import { dropAllowed } from '../../src/sim/zone/runtime';
import { Btn, db, ent, run } from './util';
import { arrived, ROOM, spec, travel } from './zone_util';

const defs = loadDefs(db).defs;
const vi = (Object.values(import.meta.glob('../../locales/vi/content/zones.json', { eager: true, import: 'default' })) as Record<string, string>[])[0]!;
const open = (o: Partial<SimConfig> = {}, members = ['an', 'son'], using: ContentDb = db): Sim =>
  createSim({ mode: 'story', seed: 5, roomId: ROOM, teams: [{ control: 'p1', members }], ...o }, using);
/** Bot chạy tới khi `stop` đúng, hết phòng, hoặc hết giờ. */
function go(s: Sim, prefer: string, stop: (e: SimEvent[]) => boolean = () => false, max = 60 * 120, ev: SimEvent[] = []): SimEvent[] {
  const bot = makeStoryBot({ prefer });
  for (let i = 0; i < max && !s.result() && !stop(ev); i++) { s.step([bot(s.snapshot())]); ev.push(...s.drainEvents()); }
  return ev;
}
const all: Record<string, boolean> = Object.fromEntries(spec.nodes.flatMap((n) => [[`a.khu.${n.id}`, true] as const, ...(n.needFlag ? [[n.needFlag, true] as const] : [])]));

describe('ghép khu', () => {
  it('500 seed: không khu nào hỏng, đúng thứ tự điểm mốc; mỗi seed một bố cục', () => {
    const bad: string[] = [];
    const shapes = new Set<string>();
    let retries = 0;
    for (let seed = 1; seed <= 500; seed++) {
      const r = checkLayout(defs, spec.id, seed, {}, seed <= 60);
      retries = Math.max(retries, r.attempts);
      bad.push(...r.errors.map((e) => `${seed}: ${e}`));
      shapes.add(JSON.stringify(assemble(spec, defs.chunks, seed).cells.map((c) => [c.cx, c.cy, c.chunk.id])));
    }
    expect(bad).toEqual([]);
    expect(shapes.size).toBeGreaterThan(495);
    expect(retries).toBeLessThan(100);
  });
  it('cùng seed ⇒ cùng bố cục và cùng hash; seed khác ⇒ khác', () => {
    expect(assemble(spec, defs.chunks, 7)).toEqual(assemble(spec, defs.chunks, 7));
    const play = (layoutSeed: number): number => { const s = open({ zone: { layoutSeed } }); go(s, 'hanh_lang_kho', undefined, 600); return s.hash(); };
    expect(play(7)).toBe(play(7));
    expect(play(7)).not.toBe(play(8));
  });
  it('cờ truyện bật giữa vòng không dời ô nào, chỉ đổi mảnh gắn cờ', () => {
    let changed = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const a = assemble(spec, defs.chunks, seed);
      const b = assemble(spec, defs.chunks, seed, { 'a.side.ba_to': true });
      expect(b.grid).toEqual(a.grid);
      a.cells.forEach((c, i) => { if (c.chunk.id !== b.cells[i]!.chunk.id) { changed++; expect(b.cells[i]!.chunk.needFlag).toBe('a.side.ba_to'); } });
    }
    expect(changed).toBeGreaterThan(0);
  });
  it('thư viện: đủ mảnh, đủ vai, dữ liệu hợp lệ, nhãn ≤ 32 ký tự', () => {
    const chunks = (db.files['content/zones/chunks.archive.json'] as ChunkFile).chunks;
    expect(chunks.length).toBeGreaterThanOrEqual(18);
    expect(new Set(chunks.flatMap((c) => c.roles)).size).toBe(7);
    expect(chunks.filter((c) => c.gates).length).toBeGreaterThan(0);
    expect(validateCombatContent(db)).toEqual([]);
    for (const [k, v] of Object.entries(vi)) { expect(v.length, k).toBeLessThanOrEqual(32); expect(v).toBe(v.normalize('NFC')); }
  });
  it('khu không có mảnh phù hợp thì báo lỗi rõ, không trả khu hỏng', () => {
    const only = Object.fromEntries(Object.entries(defs.chunks).filter(([, c]) => !c.roles.includes('shop')));
    expect(() => assemble(spec, only, 1)).toThrow(/no layout/);
  });
});

describe('bot đi khu mẫu', () => {
  it.each([[['an', 'son']], [['an']]])('%s: 20 seed đều tới lối ra', (members) => {
    const lost: number[] = [];
    const secs: number[] = [];
    for (let seed = 1; seed <= 20; seed++) { const t = travel(seed, members); if (!arrived(t)) lost.push(seed); secs.push(Math.round(t.ticks / 60)); }
    console.log(`khu ${spec.id} ${members.join('+')}: ${Math.min(...secs)}..${Math.max(...secs)} s, trung bình ${Math.round(secs.reduce((a, b) => a + b, 0) / secs.length)} s`);
    expect(lost).toEqual([]);
  }, 120_000);
  it('mọi cửa ở nhánh, quầy đổi đồ, ngõ bí mật và đường tắt cũng tới được', () => {
    const side = spec.nodes.filter((n) => n.from);
    for (let seed = 1; seed <= 6; seed++) for (const n of side) {
      const s = open({ zone: { layoutSeed: seed }, storyFlags: Object.fromEntries(Object.entries(all).filter(([k]) => k !== `a.khu.${n.id}`)) });
      const at = (): boolean => { const z = s.snapshot().zone!; return z.cells[z.at]!.nodeId === n.id; };
      const ev = go(s, n.id, (e) => (n.outcome ? false : at() && (n.role !== 'shortcut' || e.some((x) => x.type === 'interact' && x.interactId.startsWith('zone.shortcut')))));
      if (n.outcome) expect(s.result()?.outcome, `${seed} ${n.id}`).toBe(n.outcome);
      else expect(at() || ev.some((x) => x.type === 'interact' && x.interactId.startsWith('zone.shortcut')), `${seed} ${n.id}`).toBe(true);
    }
  }, 120_000);
});

describe('cửa và trạng thái khu', () => {
  it('vào cửa: outcome, spawnAt; vào lại đứng đúng cửa, ô đã dọn không có địch, đồ đã nhặt không còn', () => {
    const t = travel(3, ['an', 'son'], { targets: ['hanh_lang_kho', 'phong_doc'] });
    expect(t.legs.map((l) => l.result!.outcome)).toEqual(['door.hanh_lang_kho', 'door.phong_doc']);
    const e = t.entry;
    expect(e.spawnAt).toBe('phong_doc');
    expect(e.cleared!.length).toBeGreaterThan(0);
    expect(e.seenCells!.length).toBeGreaterThanOrEqual(e.cleared!.length - 3);
    const back = open({ zone: { ...e, taken: [] }, storyFlags: t.flags });
    const me = ent(back, 0);
    expect(back.snapshot().entities.some((v) => v.state === 'door:done' && Math.abs(v.x + v.w / 2 - me.x - me.w / 2) < 2 && Math.abs(v.y + v.h - me.y - me.h) < 2)).toBe(true);
    expect(back.snapshot().zone!.cells.filter((c) => c.cleared).map((c) => c.i)).toEqual(e.cleared);
    const items = (s: Sim) => s.snapshot().entities.filter((v) => v.state.startsWith('pickup:')).length;
    const before = items(back);
    // Đánh dấu mọi slot là đã nhặt: không còn món nào
    const L = assemble(spec, defs.chunks, 3, t.flags);
    const taken = L.cells.flatMap((c) => c.chunk.slots.map((_, k) => `${c.i}.${c.chunk.id}.${k}`));
    expect(before).toBeGreaterThan(0);
    expect(items(open({ zone: { ...e, taken }, storyFlags: t.flags }))).toBe(0);
  });
  it('cửa khóa: hiện lý do, bấm không kết thúc phòng; cửa xong thì không còn nút', () => {
    const at: ZoneEntry = { layoutSeed: 2, spawnAt: 'kho_diem' };
    const press = (s: Sim): Sim => { run(s, 5); run(s, 2, Btn.Interact); return s; };
    const locked = press(open({ zone: at }));
    expect(locked.result()).toBeNull();
    expect(locked.snapshot().interacts.find((i) => i.inRange)).toMatchObject({ id: 'zone.door.kho_diem', locked: true, promptKey: 'zone.a.luu_tru.kho_diem.khoa' });
    expect(locked.snapshot().zone!.cells.find((c) => c.nodeId === 'kho_diem')!.locked).toBe(true);
    const ok = press(open({ zone: at, storyFlags: { 'a.khu.phong_doc': true } }));
    expect(ok.result()).toMatchObject({ outcome: 'door.kho_diem', reason: 'interact', winnerTeam: 0, zone: { spawnAt: 'kho_diem', layoutSeed: 2 } });
    const done = press(open({ zone: at, storyFlags: all }));
    expect(done.result()).toBeNull();
    expect(done.snapshot().interacts.some((i) => i.id === 'zone.door.kho_diem')).toBe(false);
  });
  it('đường tắt: ban đầu cài chốt; mở từ phía trong rồi thì đi hai chiều và giữ sang vòng mới', () => {
    const s = open({ zone: { layoutSeed: 4 } });
    expect(s.snapshot().interacts.find((i) => i.id === 'zone.shortcut.shortcut.entry')).toMatchObject({ locked: true });
    const cut = open({ zone: { layoutSeed: 4, spawnAt: 'shortcut' } });
    run(cut, 5);
    run(cut, 2, Btn.Interact);
    run(cut, 10);
    run(cut, 2, Btn.Interact);
    const z = cut.snapshot().zone!;
    expect(z.cells[z.at]!.role).toBe('entry');
    const cam = cut.snapshot().camera;
    expect(Math.abs(cam.x + 240 - ent(cut, 0).x)).toBeLessThan(260);
    for (const o of [{ zone: { layoutSeed: 99, shortcuts: ['shortcut'] } }, { zone: { layoutSeed: 99 }, unlocks: ['unlock.shortcut_a'] }]) {
      expect(open(o).snapshot().interacts.find((i) => i.id === 'zone.shortcut.shortcut.entry')?.locked, JSON.stringify(o)).toBeUndefined();
    }
  });
  it('kệ cuốn: chắn lối, quay tay quay thì mở và nhớ', () => {
    const seed = Array.from({ length: 200 }, (_, i) => i + 1).find((n) => { const c = assemble(spec, defs.chunks, n).cells; return c[1]!.chunk.gates && c[1]!.links.join('') === 'lr'; })!;
    const s = open({ zone: { layoutSeed: seed } });
    const ev = go(s, 'hanh_lang_kho');
    expect(ev.some((e) => e.type === 'interact' && e.interactId.startsWith('zone.crank.1:0'))).toBe(true);
    expect(s.result()?.zone?.gates).toContain('1:0');
  });
  it('gục trong khu: thua, vẫn trả ZoneEntry', () => {
    const frail: ContentDb = { files: { ...db.files, 'content/combat/fighters.json': JSON.parse(JSON.stringify(db.files['content/combat/fighters.json']).replaceAll('"hp":1000', '"hp":1')) } };
    const s = open({ zone: { layoutSeed: 3 } }, ['an'], frail);
    const bot = makeStoryBot({ prefer: 'hanh_lang_kho', pacifist: true });
    let met = false; // gặp địch thì đứng yên chịu đòn
    for (let i = 0; i < 6000 && !s.result(); i++) {
      const v = s.snapshot();
      met ||= v.entities.some((e) => e.kind === 'enemy' && e.state !== 'idle' && e.state !== 'spawn');
      s.step([met ? 0 : bot(v)]);
    }
    expect(s.result()).toMatchObject({ outcome: 'lose', reason: 'ko', zone: { layoutSeed: 3, spawnAt: 'entry' } });
  });
});

describe('đồ nhặt và mở khóa', () => {
  it('nâng cấp gắn mở khóa và dụng cụ chưa có chiêu không rơi khi chưa mở', () => {
    const gated = Object.values(defs.unlocks).flatMap((u) => (u.effect.type === 'upgrade_pool' ? [[u.id, u.effect.upgradeId] as const] : []));
    expect(gated).toHaveLength(5);
    for (const [u, id] of gated) { expect(dropAllowed(defs, id, [])).toBe(false); expect(dropAllowed(defs, id, [u])).toBe(true); }
    expect(dropAllowed(defs, 'up.hop_phieu', [])).toBe(true);
    for (const t of Object.values(defs.tools)) expect(dropAllowed(defs, t.id, Object.keys(defs.unlocks)), t.id).toBe(!t.disabled);
    expect(Object.values(defs.tools).filter((t) => !t.disabled)).toHaveLength(16);
  });
  it('trang nháp tự nhặt khi chạm; sự kiện có số lượng và slot; slot vào taken', () => {
    const t = travel(12, ['an', 'son']);
    const got = t.events.filter((e) => e.type === 'pickup');
    for (const e of got) if (e.itemId === 'currency') { expect(e.amount).toBeGreaterThan(0); expect(t.entry.taken).toContain(e.slotId); }
  });
  it('dụng cụ thứ ba đổi với ô đang chọn, cái cũ nằm lại dưới đất và nhặt lại được', () => {
    // Bảng rơi chỉ có một dụng cụ, để mọi slot đều là nó
    const f = structuredClone(db.files['content/zones/a.json']) as ZoneFile;
    f.zones[0]!.loot = f.zones[0]!.loot.map((l) => ({ ...l, pool: [{ id: 'tool.tui_bi', weight: 1 }] }));
    // Ngõ này giờ có cửa truyện: bỏ cửa trong bản thử để bot tới lấy đồ thay vì vào cửa
    for (const n of f.zones[0]!.nodes) if (n.id === 'secret_ngan_tra') { delete n.outcome; delete n.needFlag; }
    const using: ContentDb = { files: { ...db.files, 'content/zones/a.json': f } };
    const s = open({ zone: { layoutSeed: 6 }, tools: ['tool.thuoc_dai', 'tool.gie_lau'], storyFlags: all }, ['an', 'son'], using);
    const ev = go(s, 'secret_ngan_tra', (e) => e.some((x) => x.type === 'pickup'));
    expect(ev.find((e) => e.type === 'pickup')).toMatchObject({ itemId: 'tool.tui_bi', dropped: 'tool.thuoc_dai' });
    expect(s.snapshot().tools!.slots.map((v) => v.id)).toEqual(['tool.tui_bi', 'tool.gie_lau']);
    expect(s.snapshot().entities.some((e) => e.state === 'pickup:tool.thuoc_dai')).toBe(true);
    run(s, 40);
    run(s, 2, Btn.Interact);
    expect(s.snapshot().tools!.slots.map((v) => v.id)).toEqual(['tool.thuoc_dai', 'tool.gie_lau']);
  });
});

describe('tốc độ', () => {
  it('khu 40 ô: chỉ mô phỏng quanh người chơi', () => {
    const big: ZoneSpec = { ...structuredClone(spec), id: 'zone.test.big' };
    for (const n of big.nodes) if (n.from) n.gap = [4, 4]; else if (n.role !== 'entry' && !n.chunkId) n.gap = [2, 2];
    const files = { ...db.files, 'content/zones/_t.json': { zones: [big] } satisfies ZoneFile, 'content/rooms/_t.json': { rooms: [{ ...defs.rooms[ROOM]!, id: 'room.test.big', zone: big.id }] } };
    const s = open({ roomId: 'room.test.big', zone: { layoutSeed: 1 } }, ['an', 'son'], { files });
    const cells = s.snapshot().zone!.cells.length;
    const bot = makeStoryBot({ prefer: 'hanh_lang_kho' });
    let us = 0;
    let n = 0;
    let most = 0;
    for (; n < 3000 && !s.result(); n++) {
      const v = s.snapshot();
      most = Math.max(most, v.entities.filter((e) => e.kind === 'enemy').length);
      const b = bot(v);
      const t0 = performance.now();
      s.step([b]);
      us += (performance.now() - t0) * 1000;
    }
    console.log(`khu ${cells} ô: ${(us / n).toFixed(1)} µs/step qua ${n} step, nhiều nhất ${most} địch cùng lúc`);
    expect(cells).toBeGreaterThanOrEqual(40);
    expect(us / n).toBeLessThan(1000);
  });
});
