import { describe, expect, it } from 'vitest';
import file from '../../content/meta/clues.json';
import type { ClueNode } from '../contract/zone';
import { loadContent, loadLocales } from '../content/load';
import { hasKey } from '../i18n';
import { newStoryState } from '../app/deps';
import { clueLevel, clueLost } from './journal';

loadLocales();
const clues = file.clues as ClueNode[];
const lostOn = (flag: string) => {
  const s = { ...newStoryState(1), flags: { [flag]: true, 'pro.folded': true }, evidence: Object.fromEntries(clues.flatMap((c) => (c.evidence ? [[c.evidence, 'confirmed' as const]] : []))) };
  return clues.flatMap((c) => { const x = clueLost(c, s); return x ? [`${c.id}:${x.how}`] : []; }).sort();
};

describe('manh mối bị mất', () => {
  it.each([
    ['a1.trong_ngan', ['clue.after_0003:locked', 'clue.tin_0003:locked', 'clue.two_buttons:locked']],
    ['a2.can_chay', ['clue.blank:burnt', 'clue.fold:burnt']],
    ['b1.het_pin', ['clue.hours:faded', 'clue.tin_0003:faded', 'clue.vach:faded']],
    ['b2.xoa_minh_oan', ['clue.cuts:erased']],
    ['pro.folded', []],
  ])('%s', (flag, want) => expect(lostOn(flag)).toEqual(want));

  it('chưa biết thì không có gì để mất; mất rồi vẫn giữ mức hiểu', () => {
    const c = clues.find((x) => x.id === 'clue.blank') as ClueNode;
    const s = { ...newStoryState(1), flags: { 'a2.can_chay': true } };
    expect(clueLost(c, s)).toBeNull();
    const known = { ...s, evidence: { [c.evidence as string]: 'confirmed' as const } };
    expect([clueLevel(c, known), clueLost(c, known)?.how]).toEqual([2, 'burnt']);
  });

  it('mọi lostKey có chữ, mọi lostFlag có nút truyện ghi', () => {
    const story = JSON.stringify(loadContent().files);
    for (const x of clues.flatMap((c) => c.lost ?? [])) {
      expect(hasKey(x.lostKey), x.lostKey).toBe(true);
      expect(story, x.lostFlag).toContain(`{"set":["${x.lostFlag}",true]}`);
    }
  });
});
