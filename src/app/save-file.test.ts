import { describe, expect, it, vi } from 'vitest';
import { loadContent, loadLocales } from '../content/load';
import { hasKey } from '../i18n';
import { createStoryRunner, newStoryState } from './deps';
import { exportText, importText, type ImportResult } from './save-file';

const db = loadContent();
loadLocales();
const accept = (s: Parameters<typeof createStoryRunner>[1]) => void createStoryRunner(db, s);
const state = () => ({ ...newStoryState(42), flags: { 'pro.x': true }, seen: ['pro.ham.11'], playTicks: 600 });
const wrap = (s: unknown, o: object = {}) => JSON.stringify({ format: 'hus-paradox-save', formatVersion: 1, state: s, ...o });
const key = (r: ImportResult) => (r.ok ? null : r.errorKey);

describe('xuất/nhập bản lưu', () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  it('xuất rồi nhập ra đúng trạng thái cũ', () => {
    expect(importText(exportText(state()), accept)).toEqual({ ok: true, state: state() });
    expect(importText(`\uFEFF${exportText(state())}`, accept).ok).toBe(true);
  });
  it('bản lưu v0 trong tệp được nâng lên', () => {
    const r = importText(wrap({ seed: 3, route: null, node: 'pro.start' }), accept);
    expect(r).toMatchObject({ ok: true, state: { saveVersion: 1, seed: 3, nodeId: 'pro.start' } });
  });
  it('nút đã bị gỡ khỏi nội dung thì bộ chạy truyện đưa về đầu chương, không từ chối', () => {
    expect(importText(wrap({ ...state(), nodeId: 'pro.khong.co', checkpointNodeId: 'pro.khong.co' }), accept).ok).toBe(true);
  });
  it('hồ sơ vòng lặp đi kèm tệp', () => {
    expect(importText(exportText(state(), { loop: 2 }), accept)).toMatchObject({ ok: true, profile: { loop: 2 } });
  });
  it.each([
    ['không phải JSON', '{oops', 'err.save_import_format'],
    ['rỗng', '', 'err.save_import_format'],
    ['JSON của thứ khác', '{"a":1}', 'err.save_import_format'],
    ['null', 'null', 'err.save_import_format'],
    ['vỏ mới hơn', wrap(state(), { formatVersion: 2 }), 'err.save_import_future'],
    ['save mới hơn', wrap({ ...state(), saveVersion: 99 }), 'err.save_import_future'],
    ['thiếu trường', wrap({ saveVersion: 1 }), 'err.save_import_corrupt'],
    ['D2 ngoài nhánh D1', wrap({ ...state(), d1: 'A', d2: 'B1', routeId: 'B1' }), 'err.save_import_corrupt'],
    ['chữ hiển thị lẫn vào', wrap({ ...state(), journal: ['Xin chào'] }), 'err.save_import_corrupt'],
    ['cả chương không tồn tại', wrap({ ...state(), nodeId: 'zz.khong.co', checkpointNodeId: 'zz.khong.co' }), 'err.save_import_corrupt'],
  ])('từ chối: %s', (_name, text, want) => {
    const got = key(importText(text, accept));
    expect(got).toBe(want);
    expect(hasKey(want)).toBe(true);
  });
});
