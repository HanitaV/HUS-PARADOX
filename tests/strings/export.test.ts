import { afterAll, describe, expect, it } from 'vitest';
import { exportKeys, toMarkdown, type ExportTarget } from '../../tools/lib/export';
import { readRepo } from '../../tools/lib/read-content';
import { cleanup, makeRepo } from './fixture';

afterAll(cleanup);

const line = (id: string, next: string) => ({ id, type: 'line', speakerId: 'an', textKey: `dlg.${id}`, next });
const root = makeRepo({
  'content/story/pro.json': {
    scope: 'pro', start: 'pro.start',
    nodes: [
      // Khai lộn xộn để chắc rằng thứ tự lấy từ đồ thị.
      line('pro.join.01', 'pro.cp2'),
      { id: 'pro.start', type: 'choice', options: [
        { id: 'l', textKey: 'choice.pro.l', next: 'pro.left.01' }, { id: 'r', textKey: 'choice.pro.r', next: 'pro.right.01' }] },
      line('pro.right.01', 'pro.join.01'),
      line('pro.left.01', 'pro.join.01'),
      { id: 'pro.cp2', type: 'checkpoint', next: 'pro.fight.01' },
      { id: 'pro.fight.01', type: 'room', roomId: 'room.pro.x', outcomes: { win: 'pro.after.01' }, onLose: 'pro.lose.01' },
      line('pro.lose.01', 'pro.lose.02'),
      { id: 'pro.lose.02', type: 'resume' },
      line('pro.after.01', 'pro.d1'),
      { id: 'pro.d1', type: 'choice', options: [
        { id: 'A', textKey: 'choice.pro.a', next: 'pro.plug_a.01' }, { id: 'B', textKey: 'choice.pro.b', next: 'pro.plug_b.01' }] },
      line('pro.plug_a.01', 'pro.lock_a'), line('pro.plug_b.01', 'pro.lock_b'),
      { id: 'pro.lock_a', type: 'lock', decision: 'D1', value: 'A', next: 'a.start' },
      { id: 'pro.lock_b', type: 'lock', decision: 'D1', value: 'B', next: 'b.start' },
    ],
  },
  'content/story/a.json': { scope: 'a', start: 'a.start', nodes: [line('a.start', 'a.d2'),
    { id: 'a.d2', type: 'branch', cases: [{ cond: { eq: ['$route', 'A2'] }, next: 'a.two.01' }], else: 'a.lock1' },
    line('a.two.01', 'a2.start'), { id: 'a.lock1', type: 'lock', decision: 'D2', value: 'A1', next: 'a1.start' }] },
  'content/story/a1.json': { scope: 'a1', start: 'a1.start', nodes: [line('a1.start', 'a1.end'), { id: 'a1.end', type: 'ending', endingId: 'end.a1' }, line('a1.lost.01', 'a1.end')] },
  'content/story/b.json': { scope: 'b', start: 'b.start', nodes: [line('b.start', 'x')] },
  'content/rooms/pro.json': { rooms: [{ id: 'room.pro.x', titleKey: 'room.pro.x.title', interacts: [{ id: 'i', promptKey: 'ix.pro.i' }] }] },
  'locales/vi/dialogue/pro.json': { 'dlg.pro.left.01': 'Trái | {n}' },
}, {});
const keys = (target: ExportTarget): string[] => exportKeys(readRepo(root), target).rows.map((r) => r.key);

describe('export-keys', () => {
  it('tuyến A1: đúng thứ tự đọc, không có tuyến khác', () => {
    const got = keys({ route: 'A1' });
    expect(got.slice(0, 5)).toEqual(['choice.pro.l', 'choice.pro.r', 'dlg.pro.left.01', 'dlg.pro.right.01', 'dlg.pro.join.01']);
    expect(got).toContain('room.pro.x.title');
    expect(got).toContain('end.a1.title');
    expect(got).toContain('choice.pro.b'); // người chơi thấy cả hai lựa chọn...
    expect(got).not.toContain('dlg.pro.plug_b.01'); // ...nhưng không thấy điều xảy ra sau khi chọn B
    expect(got).not.toContain('dlg.a.two.01');
    expect(got).not.toContain('dlg.a1.lost.01');
    expect(got.filter((k) => /\.b\./.test(k))).toEqual([]);
  });
  it('--upto dừng đúng chỗ; cảnh thua của phòng chưa đánh không lộ', () => {
    const atRoom = keys({ route: 'A1', upto: 'pro.fight.01' });
    expect(atRoom).toContain('ix.pro.i');
    expect(atRoom).not.toContain('dlg.pro.lose.01');
    expect(atRoom).not.toContain('dlg.pro.after.01');
    expect(keys({ route: 'A1', upto: 'pro.after.01' })).toContain('dlg.pro.lose.01');
    expect(keys({ route: 'A1', upto: 'pro.left.01' })).not.toContain('dlg.pro.right.01');
  });
  it('--upto tới nút của tuyến khác thì báo lỗi', () => {
    expect(() => keys({ route: 'A1', upto: 'b.start' })).toThrow(/not reachable/);
  });
  it('--scope gồm cả nút không tới được, có đánh dấu', () => {
    const { rows } = exportKeys(readRepo(root), { scope: 'a1' });
    expect(rows.map((r) => [r.key, r.unreachable ?? false])).toEqual([['dlg.a1.start', false], ['end.a1.title', false], ['dlg.a1.lost.01', true]]);
  });
  it('--all gồm mọi scope và cảnh báo scope thiếu', () => {
    const r = exportKeys(readRepo(root), { all: true });
    expect(r.rows.map((x) => x.key)).toContain('dlg.b.start');
    expect(r.warnings.join()).toContain('content/story/c.json');
  });
  it('kèm ngữ cảnh, và Markdown thoát dấu |', () => {
    const { rows } = exportKeys(readRepo(root), { route: 'A1' });
    expect(rows.find((r) => r.key === 'dlg.pro.left.01')).toMatchObject({
      text: 'Trái | {n}', file: 'locales/vi/dialogue/pro.json', scene: 'scene.pro.left', nodeId: 'pro.left.01', speakerId: 'an', maxLength: 90, placeholders: ['n'],
    });
    expect(toMarkdown(rows)).toContain('| dlg.pro.left.01 | pro.left.01 | an | 90 | Trái \\| {n} |');
  });
});
