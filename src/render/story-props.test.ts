import { describe, expect, it } from 'vitest';
import { filesUnder, loadContent } from '../content/load';
import { hasPropShape } from './props';
import { HELD_ART, heldKey, isStoryProp, STORY_PROPS, storyPropLinks } from './story-props';

const db = loadContent();
const colors = (db.files['content/art/palette.json'] as { colors: Record<string, string[]> }).colors;

describe('vật của truyện', () => {
  it('mọi vật có màu; bảng thao tác chỉ trỏ tới vật có dáng', () => {
    expect(STORY_PROPS.filter((id) => !colors[`c.${id}`])).toEqual([]);
    expect([...new Set(storyPropLinks().values())].filter((id) => !hasPropShape(id) && !id.startsWith('prop.c.'))).toEqual([]);
  });
  it('vật có hình từ tệp: mỗi nấc bong một tệp có thật', () => {
    const keys = Object.keys(import.meta.glob('/assets/gfx/rigs/prop/*.rig.json'));
    const rigs = import.meta.glob<{ anims: object }>('/assets/gfx/rigs/prop/*.rig.json', { eager: true, import: 'default' });
    for (const [id, n] of Object.entries(HELD_ART)) {
      expect(isStoryProp(id), id).toBe(true);
      const file = `/assets/gfx/rigs/prop/${id}.rig.json`;
      const shape = `/assets/gfx/shapes/prop/${id}.shape.json`;
      if (n > 1) for (const m of [0, 0.31, 1]) expect(Object.keys(rigs[file]?.anims ?? {}), id).toContain(heldKey(id, m)?.split('/').pop());
      else expect(keys.includes(file) || shape in import.meta.glob('/assets/gfx/shapes/prop/*.shape.json'), id).toBe(true);
    }
    expect(heldKey('prop.tem_khep', 1)).toBe('prop/prop.tem_khep/peel.6');
    expect(heldKey('prop.cay_the', 0)).toBeNull();
  });
  it('bảng thao tác không trỏ tới ID đã bị bỏ khỏi truyện', () => {
    const known = new Set(filesUnder(db, 'content/story/interactions.').flatMap(([, f]) => (f as { interactions: { id: string }[] }).interactions.map((i) => i.id)));
    expect([...storyPropLinks().keys()].filter((id) => !known.has(id))).toEqual([]);
  });
});
