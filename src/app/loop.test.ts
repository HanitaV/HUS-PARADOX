import { describe, expect, it } from 'vitest';
import { loadContent, loadLocales } from '../content/load';
import vi from '../../locales/vi/content/loop.json';
import { newStoryState } from './deps';
import { buy, keepRatio, knowsStop, shownLoop, shownUnlocks, storyParams, takeLoopLines, tapeOver, unlockState } from './loop';
import { newProfile } from './profile';

loadLocales();

describe('lời của vòng lặp', () => {
  it('dòng loop.* nào cũng tới lượt qua các tuyến, không lặp trong bậc khi còn dòng mới', () => {
    const p = newProfile();
    const mates = ['quang', 'linh', 'son', 'dat'];
    for (let route = 0; route < 3; route++) {
      for (let deaths = 1; deaths <= 18; deaths++) {
        const before = new Set(p.lines);
        const known = deaths > 14;
        const wake = takeLoopLines(p, deaths, mates[deaths % mates.length] as string, false, known)[0] as string;
        const tier = wake.slice(0, -2);
        const left = Object.keys(vi).filter((k) => k.startsWith(tier) && !before.has(k));
        if (left.length) expect(before.has(wake), wake).toBe(false);
      }
    }
    expect(Object.keys(vi).filter((k) => !p.lines.includes(k))).toEqual([]);
  });
  it('lời tỉnh dậy đi theo đúng số lần gục, kể cả khi hồ sơ đã nghe hết; sau cảnh lộ thì sang nhóm riêng', () => {
    const p = newProfile();
    const tier = (d: number) => (d >= 7 ? 'v7' : d >= 4 ? 'v4' : `v${d}`);
    let last = '';
    for (let i = 0; i < 60; i++) {
      const deaths = (i % 12) + 1;
      const wake = takeLoopLines(p, deaths, null)[0] as string;
      expect(wake).toMatch(new RegExp(`^loop\\.wake\\.${tier(deaths)}\\.`));
      expect(wake).not.toBe(last);
      last = wake;
    }
    expect(takeLoopLines(p, 1, null, false, true)[0]).toMatch(/^loop\.wake\.biet\./);
    // Tiêu đề đã có số vòng: lời không được nói một con số khác.
    for (const [k, v] of Object.entries(vi)) if (k.startsWith('loop.wake.')) expect(v, k).not.toMatch(/lần thứ|vòng (thứ|\d)|(hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)( một| hai| ba)? (lần|vòng|lượt)/i);
  });
  it('bản rút gọn chỉ có một dòng, không lặp, không tiêu mất lời của lần sau', () => {
    const p = newProfile();
    const [a, b] = [takeLoopLines(p, 1, 'quang', true), takeLoopLines(p, 2, 'quang', true)];
    expect([a.length, b.length]).toEqual([1, 1]);
    expect(a).not.toEqual(b);
    expect(takeLoopLines(p, 3, 'quang')[0]).toMatch(/^loop\.wake\./);
  });
});

describe('quầy ẩn món giữ trang nháp vô tác dụng', () => {
  const db = loadContent();
  const at = (difficulty: 'easy' | 'normal' | 'hard' | 'paradox', unlocks: string[] = []) => ({ ...newProfile(), difficulty, unlocks, currency: 999 });
  const keeps = (p: ReturnType<typeof at>) => shownUnlocks(db, p).filter((u) => u.effect.type === 'keep_currency');
  it.each([['easy', []], ['normal', [55, 70]], ['hard', [40, 55, 70]], ['paradox', [40, 55, 70]]] as const)('%s', (d, want) => {
    expect(keeps(at(d)).map((u) => (u.effect.type === 'keep_currency' ? u.effect.percent : 0))).toEqual(want);
  });
  it('món nào còn bày, mua theo thứ tự cũng nâng được phần giữ lại', () => {
    for (const d of ['normal', 'hard', 'paradox'] as const) {
      const p = at(d);
      for (let list = keeps(p).filter((u) => !p.unlocks.includes(u.id)); list.length; list = keeps(p).filter((u) => !p.unlocks.includes(u.id))) {
        const before = keepRatio(db, p);
        expect(buy(list[0]!, p), `${d} ${list[0]!.id}`).toBe(true);
        expect(keepRatio(db, p)).toBeGreaterThan(before);
      }
      expect(keepRatio(db, p)).toBe(0.7);
    }
  });
  it('đã mua bậc cao thì đổi mức khó cũng không bày lại bậc thấp; món đã mua mà còn ích thì vẫn hiện', () => {
    expect(keeps(at('paradox', ['unlock.keep_55'])).map((u) => u.id)).toEqual(['unlock.keep_55', 'unlock.keep_70']);
  });
  it('không món nào đang bày bị khóa bởi một món không bày', () => {
    for (const d of ['easy', 'normal', 'hard', 'paradox'] as const) {
      const p = at(d);
      const ids = shownUnlocks(db, p).map((u) => u.id);
      for (const u of shownUnlocks(db, p)) if (unlockState(u, p) === 'locked') expect(ids).toEqual(expect.arrayContaining(u.requires ?? []));
    }
  });
});

describe('số vòng sau cảnh lộ "Dừng khi"', () => {
  const at = (deaths: number, flags: Record<string, boolean> = {}, journal: string[] = []) => ({ ...newStoryState(1), deaths, flags, journal });
  it.each(['a1', 'a2', 'b1', 'b2', 'c1', 'c2'])('%s: cờ biet_dung_khi cộng mười một lượt vào số hiện ra', (scope) => {
    expect(shownLoop(at(2))).toBe(3);
    const s = at(2, { [`${scope}.biet_dung_khi`]: true });
    expect([knowsStop(s), shownLoop(s)]).toEqual([true, 14]);
  });
  it('cuống phiếu đếm từ 12 ngay từ vòng đầu, không đợi An biết', () => {
    expect(storyParams(at(0))).toEqual({ loop: 1, ticket: 12 });
    expect(storyParams(at(3, { 'a1.biet_dung_khi': true }))).toEqual({ loop: 15, ticket: 15 });
  });
  it('hết băng, hết pin: cờ hoặc mục nhật ký', () => {
    expect(tapeOver(at(1, { 'a.bo_bang': true, 'c1.khu.thao_bang': true }))).toBe(false);
    for (const f of ['a1.het_bang', 'a2.het_bang', 'b1.het_pin']) expect(tapeOver(at(1, { [f]: true })), f).toBe(true);
    expect(tapeOver(at(1, {}, ['b2.het_bang']))).toBe(true);
  });
});
