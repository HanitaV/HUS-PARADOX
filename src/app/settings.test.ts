import { describe, expect, it } from 'vitest';
import { BTN_NAMES, PRESETS, defaultBindings, presetKeys, rebind } from '../input/bindings';
import { activeBindings, defaultKeys, isCustom, readKeys } from './settings';

const old = () => ({ bindings: defaultBindings(), journalKey: 'KeyJ', volume: 0.3 });

describe('bố cục phím', () => {
  it.each(PRESETS)('%s: mọi nút có phím, không phím nào làm hai việc', (id) => {
    const set = presetKeys(id);
    const codes = [...BTN_NAMES.flatMap((n) => set.bindings[n]), set.journalKey].filter(Boolean);
    expect(new Set(codes).size).toBe(codes.length);
    for (const n of BTN_NAMES) expect(set.bindings[n][0], n).not.toBe('');
  });
  it('bộ Đối kháng: hai người không chung phím nào', () => {
    const codes = defaultBindings().flatMap((b) => BTN_NAMES.flatMap((n) => b[n])).filter(Boolean);
    expect(new Set(codes).size).toBe(codes.length);
  });
  it('cổ điển đúng bằng bộ cũ của người chơi 1', () => {
    expect(presetKeys('co_dien')).toEqual({ bindings: defaultBindings()[0], journalKey: 'KeyJ' });
  });
});

describe('chuyển cài đặt bản 1', () => {
  it('chưa tự đổi phím: giữ bộ Đối kháng, coi như chưa chọn bố cục', () => {
    expect(readKeys(old())).toEqual(defaultKeys());
    expect(defaultKeys().story).toMatchObject({ preset: 'hai_tay', chosen: false });
    expect(readKeys({ volume: 0.3 })).toEqual(defaultKeys());
  });
  it('đã tự đổi phím: cả hai hồ sơ giữ nguyên phím ấy và không hỏi nữa', () => {
    const s = old();
    s.bindings[0].Attack = ['KeyP', ''];
    const k = readKeys(s);
    expect(k.duel).toEqual(s.bindings);
    expect(k.story).toEqual({ preset: 'co_dien', chosen: true, bindings: s.bindings[0], journalKey: 'KeyJ' });
    expect(isCustom(k.story)).toBe(true);
    // Hai hồ sơ độc lập: sửa một bên không lan sang bên kia.
    k.story.bindings.Attack[0] = 'KeyM';
    expect(k.duel[0].Attack[0]).toBe('KeyP');
  });
  it('chỉ đổi phím của người chơi 2 hoặc phím mở sổ cũng là đã tự đổi', () => {
    const p2 = old();
    p2.bindings[1].Jump = ['Numpad5', ''];
    expect(readKeys(p2).story.chosen).toBe(true);
    expect(readKeys({ ...old(), journalKey: 'KeyB' }).story).toMatchObject({ chosen: true, journalKey: 'KeyB' });
  });
  it('bản 2 đọc lại đúng như đã ghi, phần hỏng rơi về bố cục đang chọn', () => {
    const k = defaultKeys();
    Object.assign(k.story, presetKeys('mui_ten'), { preset: 'mui_ten', chosen: true });
    k.story.bindings.Dodge = ['KeyB', ''];
    expect(readKeys(JSON.parse(JSON.stringify({ v: 2, keys: k })) as Record<string, unknown>)).toEqual(k);
    expect(readKeys({ v: 2, keys: { story: { preset: 'mui_ten', chosen: true, bindings: { Attack: 5 } } } }).story).toEqual({ preset: 'mui_ten', chosen: true, ...presetKeys('mui_ten') });
  });
});

describe('gán phím', () => {
  it('trùng thì tráo; không lấy phím duy nhất của nút khác vào ô trống', () => {
    const b = presetKeys('hai_tay').bindings;
    expect(rebind([b], 0, 'Attack', 0, 'KeyK')).toBeNull();
    expect([b.Attack[0], b.Dodge[0]]).toEqual(['KeyK', 'KeyJ']);
    expect(rebind([b], 0, 'Guard', 1, 'KeyK')).toBe('Attack');
    expect([b.Guard[1], b.Attack[0]]).toEqual(['', 'KeyK']);
  });
  it('hồ sơ đang dùng', () => {
    const keys = defaultKeys();
    expect(activeBindings({ keys }, 'story', 0)?.Attack[0]).toBe('KeyJ');
    expect(activeBindings({ keys }, 'story', 1)).toBeNull();
    expect(activeBindings({ keys }, 'duel', 0)?.Attack[0]).toBe('KeyF');
    expect(activeBindings({ keys }, 'duel', 1)?.Attack[0]).toBe('Numpad1');
  });
});
