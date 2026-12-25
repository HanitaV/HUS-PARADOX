import { describe, expect, it } from 'vitest';
import { loadContent, loadLocales } from '../content/load';
import type { ZoneSpec } from '../contract/zone';
import { hasKey } from '../i18n';
import { Catalog } from './catalog';
import { flaskCharges, shownUnlocks, unlockList } from './loop';
import { MARKET_PRICE, offers, resonance, stockUp, trade, type Bag } from './market';
import { newProfile } from './profile';

const db = loadContent();
loadLocales();
const cat = new Catalog(db);
const zones = Object.entries(db.files).flatMap(([p, f]) => (p.startsWith('content/zones/') ? (f as { zones?: ZoneSpec[] }).zones ?? [] : []));
const shops = zones.filter((z) => z.nodes.some((n) => n.role === 'shop'));
const empty = (over: Partial<Bag> = {}): Bag => ({ currency: 100, tools: [], upgrades: [], taken: [], ...over });
const open = (zone: string, layoutSeed: number, bag: Bag, unlocks: string[] = []): Bag => ({ ...bag, taken: stockUp(db, zone, { layoutSeed }, bag, unlocks) });

describe('quầy đổi đồ trong khu', () => {
  it('khu nào có quầy cũng có hàng, có tên quầy, và chỉ bán món được phép rơi', () => {
    expect(shops.length).toBeGreaterThan(10);
    for (const z of shops) {
      expect(hasKey(`${z.id}.shop`), z.id).toBe(true);
      const loot = new Set(z.loot.flatMap((l) => l.pool.map((p) => p.id)));
      for (let seed = 0; seed < 12; seed++) {
        const list = offers(cat, open(z.id, seed, empty()));
        expect(list.length, z.id).toBeGreaterThan(0);
        for (const o of list) {
          expect(loot.has(o.id)).toBe(true);
          expect(cat.tool(o.id)?.unlock).toBeUndefined();
        }
      }
    }
  });
  it('cùng vòng thì cùng hàng kể cả sau khi nhặt thêm đồ; vòng khác thì đổi', () => {
    const z = shops[0]!.id;
    const first = open(z, 1, empty());
    expect(open(z, 1, empty()).taken).toEqual(first.taken);
    const later = { ...first, tools: ['tool.gie_lau'] };
    expect(stockUp(db, z, { layoutSeed: 1 }, later, [])).toEqual(first.taken);
    expect(new Set([1, 2, 3, 4, 5, 6].map((s) => open(z, s, empty()).taken.join())).size).toBeGreaterThan(1);
  });
  it('mua nâng cấp trừ đúng giá và không mua được lần hai; thiếu trang thì không đổi', () => {
    const bag = empty({ taken: ['shop.has.up.thuoc_chia_khoang'], currency: MARKET_PRICE.upgrade });
    const next = trade(cat, bag, 'up.thuoc_chia_khoang');
    expect(next).toMatchObject({ currency: 0, upgrades: ['up.thuoc_chia_khoang'] });
    expect(trade(cat, next!, 'up.thuoc_chia_khoang')).toBeNull();
    expect(trade(cat, { ...bag, currency: MARKET_PRICE.upgrade - 1 }, 'up.thuoc_chia_khoang')).toBeNull();
    expect(trade(cat, bag, 'up.khong_bay')).toBeNull();
  });
  it('hai tay đủ đồ thì phải chọn món đặt xuống; món đó lấy lại không mất trang', () => {
    const bag = empty({ tools: ['tool.gie_lau', 'tool.e_ke'], taken: ['shop.has.tool.hop_phan'] });
    expect(trade(cat, bag, 'tool.hop_phan')).toBeNull();
    const swapped = trade(cat, bag, 'tool.hop_phan', 'tool.gie_lau')!;
    expect(swapped).toMatchObject({ currency: 100 - MARKET_PRICE.tool, tools: ['tool.hop_phan', 'tool.e_ke'] });
    expect(offers(cat, swapped).find((o) => o.id === 'tool.gie_lau')).toMatchObject({ price: 0, state: 'ready' });
    const undone = trade(cat, swapped, 'tool.gie_lau', 'tool.hop_phan')!;
    expect(undone).toMatchObject({ currency: 100 - MARKET_PRICE.tool, tools: ['tool.gie_lau', 'tool.e_ke'] });
    expect(offers(cat, undone).find((o) => o.id === 'tool.hop_phan')).toMatchObject({ price: 0, state: 'ready' });
    expect(new Set(undone.taken).size).toBe(undone.taken.length);
  });
  it('đếm cộng hưởng theo nhóm môn', () => {
    expect(resonance(cat, 'tool.hop_phan', ['up.thuoc_chia_khoang', 'up.day_keo_dai'])).toMatchObject({ need: 2, have: 2 });
    expect(resonance(cat, 'tool.gie_lau', [])).toBeNull();
  });
});

describe('bình trà', () => {
  it('mức khó đặt nền, mỗi mở khóa thêm một lượt; Nghịch lý không có bình nên không bán', () => {
    const p = (difficulty: 'easy' | 'normal' | 'hard' | 'paradox', unlocks: string[] = []) => ({ ...newProfile(difficulty), unlocks });
    const flasks = unlockList(db).filter((u) => u.effect.type === 'flask').map((u) => u.id);
    expect((['easy', 'normal', 'hard', 'paradox'] as const).map((d) => flaskCharges(db, p(d)))).toEqual([2, 1, 1, 0]);
    expect([1, 2, 3].map((n) => flaskCharges(db, p('normal', flasks.slice(0, n))))).toEqual([2, 3, 4]);
    expect(flaskCharges(db, p('paradox', flasks))).toBe(0);
    const sold = (d: 'normal' | 'paradox') => shownUnlocks(db, p(d)).filter((u) => u.effect.type === 'flask').length;
    expect([sold('normal'), sold('paradox')]).toEqual([3, 0]);
  });
});
