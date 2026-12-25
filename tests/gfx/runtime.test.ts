import { describe, expect, it } from 'vitest';
import { artPhase, entityKeys, phaseKeys, slotOf } from '../../src/gfx/keys';
import { KEY_RE, keyOfArt, keyOfFile, type GfxEntry } from '../../src/gfx/manifest';
import { frameAt, GfxStore } from '../../src/gfx/store';
import { bgKey, farCuts, farShift, floorRows, ninePieces, threePieces, variantAt } from '../../src/gfx/tiles';

const entry = (o: Partial<GfxEntry> = {}): GfxEntry => ({ file: 'f.png', render: 'strip', w: 10, h: 10, frames: 4, fps: 15, loop: true, anchor: [3, 10], flip: true, ...o });
function store(entries: Record<string, GfxEntry>, sizes: Record<string, [number, number]> = {}) {
  const warned: string[] = [];
  const s = new GfxStore<string, string>(entries, {
    load: async (f) => { if (f === 'gone.png') throw new Error('http 404'); return f; },
    size: (f) => sizes[f] ?? [40, 10], cut: (f, x, _w, _h, m) => `${f}@${x}${m ? 'm' : ''}`, warn: (m) => warned.push(m),
  }, { 'move.an.attack': { startup: 5, active: 3, recovery: 9 } });
  return { s, warned };
}
const settle = (): Promise<void> => new Promise((r) => { setTimeout(r, 0); });

describe('tên tệp và khóa', () => {
  it('suy khóa từ đường dẫn, từ chối tên sai', () => {
    expect(keyOfFile('actor/an/run.png')).toEqual({ key: 'actor/an/run', sample: false });
    expect(keyOfFile('_sample/actor/an/run.png')).toEqual({ key: 'actor/an/run', sample: true });
    expect(keyOfFile('actor/An/run.png')).toBeNull();
    expect(keyOfFile('actor/an/run (1).png')).toBeNull();
    expect(keyOfArt('rigs/enemy/enemy.ban_nhap.rig.json')).toBe('enemy/enemy.ban_nhap');
    expect(keyOfArt('shapes/tile/archive/solid.shape.json')).toBe('tile/archive/solid');
    expect(KEY_RE.test('an')).toBe(false);
  });
  it('trạng thái của sim ra khóa theo đúng thứ tự ưu tiên', () => {
    expect(slotOf('boss.gt.dive')).toBe('dive');
    expect(entityKeys('an', 'fighter', 'move:move.an.attack2:active')).toEqual(['actor/an/attack2.active', 'actor/an/attack.active']);
    expect(entityKeys('prop.exit', 'prop', 'door:locked')).toEqual(['door/locked']);
    expect(entityKeys('prop.x', 'pickup', 'pickup:tool.flask')).toEqual(['tool/tool.flask', 'pickup/tool']);
    expect(entityKeys('prop.ds.part', 'prop', 'axis:h')).toEqual(['prop/prop.ds.part/axis.h']);
  });
  it('pha 2 hỏi dáng riêng trước, rồi đúng dáng ấy của pha 1', () => {
    expect(phaseKeys(['boss/boss.gt/dive.active', 'boss/boss.gt/attack.active'], 2)).toEqual(['boss/boss.gt.p2/dive.active', 'boss/boss.gt/dive.active', 'boss/boss.gt.p2/attack.active', 'boss/boss.gt/attack.active']);
    expect(phaseKeys(['boss/boss.gt/idle'], 1)).toEqual(['boss/boss.gt/idle']);
    expect([1, 2, 3, 4].map((p) => artPhase('boss.tcc', p))).toEqual([1, 1, 2, 2]);
    expect(artPhase('boss.gt', 2)).toBe(2);
  });
});

describe('chọn khung theo tick', () => {
  it('lặp, không lặp và co giãn theo pha', () => {
    expect([0, 3, 4, 16].map((t) => frameAt(entry(), t))).toEqual([0, 0, 1, 0]);
    expect(frameAt(entry({ loop: false }), 999)).toBe(3);
    expect([5, 6, 7, 8].map((t) => frameAt(entry({ frames: 3 }), t, { start: 5, ticks: 3 }))).toEqual([0, 1, 2, 2]);
  });
  it('lookup: đang nạp → null, rồi đúng khung, lật thì đổi điểm neo', async () => {
    const { s } = store({ 'actor/an/attack.active': entry({ loop: false }) });
    expect(s.lookup('actor/an', 'move:move.an.attack:active', 5)).toBeNull();
    await settle();
    expect(s.lookup('actor/an', 'move:move.an.attack:active', 5)?.index).toBe(0);
    expect(s.lookup('actor/an', 'move:move.an.attack:active', 7)?.index).toBe(2);
    const back = s.lookup('actor/an', 'move:move.an.attack:active', 5, -1);
    expect([back?.image, back?.ax]).toEqual(['f.png@0m', 7]);
  });
  it('khóa không có → null; tệp hỏng → null và chỉ báo một lần', async () => {
    const { s, warned } = store({ 'prop/a': entry({ file: 'gone.png' }), 'prop/b': entry({ file: 'odd.png' }) }, { 'odd.png': [33, 10] });
    expect(s.lookup('prop/none')).toBeNull();
    for (let i = 0; i < 5; i++) { s.lookup('prop/a'); s.lookup('prop/b'); await settle(); }
    expect([s.lookup('prop/a'), s.lookup('prop/b')]).toEqual([null, null]);
    expect(warned).toHaveLength(2);
  });
});

describe('gạch', () => {
  const room = { w: 480, h: 270 };
  const cells = (r: { x: number; y: number; w: number; h: number }, all = [r]) => ninePieces(r, all, 16, room);
  const covers = (r: { w: number; h: number }, list: ReturnType<typeof ninePieces>): void => {
    expect(list.reduce((n, p) => n + p.sw * p.sh, 0)).toBe(r.w * r.h);
    for (const p of list) { expect(p.sx >= 0 && p.sy >= 0 && p.sx + p.sw <= 48 && p.sy + p.sh <= 48).toBe(true); }
  };
  it('trần dày 12 px lấy hàng mặt dưới, không lấy hàng mặt đứng', () => {
    const r = { x: 0, y: 0, w: 480, h: 12 };
    const list = cells(r);
    covers(r, list);
    // 12 px cuối của hàng dưới: mép dưới của gạch nằm đúng mép dưới của trần
    expect([...new Set(list.map((p) => p.sy))]).toEqual([36]);
  });
  it('tường trái dày 12 px lấy cột mép phải; tường phải lấy cột mép trái', () => {
    const left = { x: 0, y: 12, w: 12, h: 200 };
    const right = { x: 468, y: 12, w: 12, h: 200 };
    covers(left, cells(left)); covers(right, cells(right));
    expect([...new Set(cells(left).map((p) => p.sx))]).toEqual([36]);
    expect([...new Set(cells(right).map((p) => p.sx))]).toEqual([0]);
  });
  it('sàn chạm đáy phòng có mặt đứng ở trên và không có mặt dưới', () => {
    const list = cells({ x: 0, y: 220, w: 480, h: 50 });
    expect(list.filter((p) => p.dy === 0).every((p) => p.sy === 0)).toBe(true);
    expect(list.some((p) => p.sy >= 32)).toBe(false);
  });
  it('khối mỏng lơ lửng thấy đủ cả hai mép', () => {
    const r = { x: 100, y: 100, w: 64, h: 12 };
    const list = cells(r);
    covers(r, list);
    expect([...new Set(list.map((p) => p.sy))]).toEqual([0, 42]);
  });
  it('hai khối kề nhau không có đường nối', () => {
    const a = { x: 100, y: 100, w: 32, h: 32 }; const b = { x: 132, y: 100, w: 32, h: 32 };
    expect(cells(a, [a, b]).some((p) => p.sx >= 32)).toBe(false);
  });
  /** Ruột sâu: ô giữa của gạch. */
  const deep = (p: { sx: number; sy: number }): boolean => p.sx >= 16 && p.sx < 32 && p.sy >= 16 && p.sy < 32;
  const floor = { x: 0, y: 220, w: 480, h: 50 };
  it('sàn dưới chân cột dùng thân gạch, ruột sâu chỉ từ hàng thứ hai', () => {
    const post = { x: 200, y: 100, w: 40, h: 120 };
    const list = cells(floor, [floor, post]);
    covers(floor, list);
    expect(list.filter((p) => p.dy < 16).some(deep)).toBe(false);
    expect(list.filter((p) => p.dy >= 16 && p.dy < 32).every(deep)).toBe(true);
    // mặt đứng hở tới đúng chân cột, không lệch theo ô 16 px
    const topPx = list.filter((p) => p.dy === 0 && p.sy === 0).reduce((n, p) => n + p.sw, 0);
    expect(topPx).toBe(480 - 40);
  });
  it('sàn mỏng hơn ba ô không có dải đen', () => {
    expect(cells({ x: 0, y: 236, w: 480, h: 34 }).some(deep)).toBe(false);
  });
  it('bục đứng trên sàn không có ruột sâu', () => {
    const block = { x: 200, y: 160, w: 90, h: 60 };
    const list = cells(block, [floor, block]);
    covers(block, list);
    expect(list.some(deep)).toBe(false);
  });
  it('hàng thứ hai chỉ hở một phần: viền cắt đúng chỗ hở, phần kín không có mẩu viền', () => {
    const step = { x: 200, y: 196, w: 60, h: 24 };
    const beside = { x: 260, y: 210, w: 60, h: 10 };
    const list = cells(step, [floor, step, beside]);
    covers(step, list);
    const right = list.filter((p) => p.sx + p.sw === 48 && p.dx + p.sw === 60);
    expect(right.reduce((n, p) => n + p.sh, 0)).toBe(14);
    expect(list.some((p) => p.sy >= 32)).toBe(false);
  });
  it('nền dọc: far trôi chậm và khớp đáy; mid/near bám sàn từng tầng', () => {
    expect([farShift({ camY: 0, h: 270 }), farShift({ camY: 2, h: 270 })]).toEqual([0, 0]);
    expect([farShift({ camY: 270, h: 540 }), farShift({ camY: 0, h: 540 })]).toEqual([0, 27]);
    expect(farShift({ camY: 0, h: 270 * 9 })).toBe(64);
    expect(floorRows({ camY: 0, h: 270, zone: false })).toEqual([0]);
    expect(floorRows({ camY: 100, h: 810, zone: true })).toEqual([170, -100]);
    expect(floorRows({ camY: 0, h: 810, zone: false })).toEqual([]);
  });
  it('far chỉ vẽ MỘT bản nguyên vẹn ở mọi chỗ camera, nên không bao giờ có hai mặt trời', () => {
    for (const h of [270, 540, 810, 1620]) for (let camY = 0; camY <= h - 270; camY += 45) {
      const cuts = farCuts({ camY, h });
      expect(cuts.filter((r) => r.sh > 1)).toEqual([{ sy: 0, sh: 270, dy: farShift({ camY, h }), dh: 270 }]);
      const at = (y: number): boolean => cuts.some((r) => y >= r.dy && y < r.dy + r.dh);
      for (let y = 0; y < 270; y++) expect(at(y)).toBe(true);
    }
  });
  it('khóa nền theo trạng thái phòng: có bản riêng thì lấy, không thì bản thường', () => {
    const known = (k: string): boolean => k === 'bg/hamic/far_dawn';
    expect(bgKey('hamic', 'far', 'dawn', known)).toBe('bg/hamic/far_dawn');
    expect(bgKey('hamic', 'mid', 'dawn', known)).toBe('bg/hamic/mid');
    expect(bgKey('hamic', 'far', undefined, known)).toBe('bg/hamic/far');
    expect(bgKey('t1', 'far', 'dawn', known)).toBe('bg/t1/far');
  });
  it('nền một chiều phủ kín; biến thể tất định', () => {
    expect(threePieces(50, 16, 12).reduce((n, p) => n + p.sw, 0)).toBe(50);
    expect(variantAt(3, 4, 4, [4, 2, 1, 1])).toBe(variantAt(3, 4, 4, [4, 2, 1, 1]));
    expect(new Set(Array.from({ length: 200 }, (_, i) => variantAt(i, 0, 4, [4, 2, 1, 1]))).size).toBe(4);
  });
});
