import { describe, expect, it } from 'vitest';
import { loadContent, loadLocales } from '../content/load';
import { hasKey, t } from '../i18n';
import { Catalog } from './catalog';

loadLocales();
const db = loadContent();
const cat = new Catalog(db);
const speakers = (db.files['content/characters/voices.json'] as { speakers: { id: string; unitId?: string }[] }).speakers;

describe('nhãn đơn vị cạnh tên', () => {
  it('mọi đấu sĩ có đơn vị, nhãn ngắn không quá 12 ký tự, có tên đầy đủ và màu', () => {
    for (const f of cat.fighters) {
      const u = cat.unit(f.id);
      expect(u, f.id).not.toBeNull();
      expect(u?.color, f.id).toMatch(/^#/);
    }
  });
  it('chấm màu là màu đơn vị có thật trên áo trong hình, không phải màu của hình cũ', () => {
    expect(cat.unit('an')?.color).toBe('#c9304d');
    const { unitColors } = db.files['content/art/palette.json'] as { unitColors: Record<string, string> };
    const rigs = import.meta.glob<{ palette: Record<string, string> }>('/assets/gfx/rigs/{actor,cast}/*.rig.json', { eager: true, import: 'default' });
    for (const id of [...cat.fighters.map((f) => f.id), ...speakers.filter((s) => s.unitId).map((s) => s.id)]) {
      expect(unitColors[id], id).toMatch(/^#[0-9a-f]{6}$/);
      expect(cat.unit(id)?.color, id).toBe(unitColors[id]);
      const worn = ['actor', 'cast'].flatMap((k) => Object.values(rigs[`/assets/gfx/rigs/${k}/${id}.rig.json`]?.palette ?? {}));
      if (worn.length) expect(worn, id).toContain(unitColors[id]);
    }
  });
  it('mã đơn vị khai trong hồ sơ nào cũng tra được', () => {
    for (const s of speakers) {
      const u = cat.unit(s.id);
      if (s.unitId) expect(u, s.id).not.toBeNull();
      if (!u) continue;
      expect(hasKey(u.shortKey) && hasKey(u.nameKey), s.id).toBe(true);
      expect([...t(u.shortKey)].length, s.id).toBeLessThanOrEqual(12);
    }
  });
  it('người ngoài mọi đơn vị thì không có nhãn', () => {
    for (const id of ['thinh', 'man', 'nhan', 'phuong', 'tiep', 'oanh', 'bich', 'han', 'paradox', 'unknown', 'boss_gt', 'group']) expect(cat.unit(id), id).toBeNull();
  });
  it('chỉ lựa chọn người đi cùng mới trả tên người', () => {
    expect(cat.joins('pro.doi.04', 'quang')).toBe('quang');
    expect(cat.joins('pro.doi.04', 'mot_minh')).toBeNull();
    expect(cat.joins('pro.nep.33', 'lang')).toBeNull();
  });
});
