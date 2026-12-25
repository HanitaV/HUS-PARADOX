/** Quầy đổi đồ trong khu (outcome 'door.shop'): hàng, giá và luật đổi. Hàm thuần, không chạm DOM. */
import type { ContentDb } from '../contract/content';
import type { ZoneEntry, ZoneSpec } from '../contract/zone';
import type { Catalog } from './catalog';
import { toolList, unlockList } from './loop';

/**
 * GIÁ LÀ GIẢ THUYẾT CÂN BẰNG, chưa playtest. Mốc so: một phòng đánh thưởng 4 trang, trùm 12, mở khóa rẻ nhất ở HAMIC 15.
 * Nâng cấp kèm nhược điểm rẻ hơn vì người chơi còn trả bằng nhược điểm đó.
 */
export const MARKET_PRICE = { tool: 10, upgrade: 16, cursed: 10 } as const;
/** Số món mỗi loại bày ra mỗi vòng. */
const EACH = 2;
/** sim giữ nguyên id lạ trong ZoneEntry.taken nên hàng của quầy ghi ở đó: đổi vòng thì mất cùng khu. */
const HAS = 'shop.has.';
const SOLD = 'shop.sold.';
const LEFT = 'shop.left.';
export const TOOL_SLOTS = 2;

export interface Bag { currency: number; tools: string[]; upgrades: string[]; taken: string[] }
export interface Offer { id: string; kind: 'tool' | 'upgrade'; price: number; state: 'ready' | 'poor' | 'owned' }

const isTool = (id: string): boolean => id.startsWith('tool.');
const zonesOf = (db: ContentDb): ZoneSpec[] =>
  Object.entries(db.files).flatMap(([path, f]) => (path.startsWith('content/zones/') ? (f as { zones?: ZoneSpec[] }).zones ?? [] : []));

/** FNV-1a: xếp hàng theo seed bố cục, cùng vòng thì cùng hàng. */
function rank(text: string): number {
  let n = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 0x01000193);
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
  return (n ^ (n >>> 13)) >>> 0;
}

/** Cùng luật với bảng rơi của sim: bỏ dụng cụ bị tắt và món cần mở khóa mà chưa mở. */
function allowed(db: ContentDb, id: string, unlocks: readonly string[]): boolean {
  if (isTool(id)) {
    const tool = toolList(db).find((x) => x.id === id);
    return !!tool && !tool.disabled && (!tool.unlock || unlocks.includes(tool.unlock));
  }
  const gates = unlockList(db).filter((u) => u.effect.type === 'upgrade_pool' && u.effect.upgradeId === id);
  return !gates.length || gates.some((u) => unlocks.includes(u.id));
}

/** Lần đầu ghé quầy trong vòng: chọn hàng từ bảng rơi của chính khu đó, bỏ món đang có. Trả `taken` mới. */
export function stockUp(db: ContentDb, zoneId: string, entry: ZoneEntry, bag: Bag, unlocks: readonly string[]): string[] {
  if (bag.taken.some((x) => x.startsWith(HAS))) return bag.taken;
  const spec = zonesOf(db).find((z) => z.id === zoneId);
  const pool = [...new Set((spec?.loot ?? []).flatMap((l) => l.pool.map((p) => p.id)))]
    .filter((id) => (isTool(id) || id.startsWith('up.')) && !bag.tools.includes(id) && !bag.upgrades.includes(id) && allowed(db, id, unlocks))
    .sort((a, b) => rank(`${entry.layoutSeed}:${zoneId}:${a}`) - rank(`${entry.layoutSeed}:${zoneId}:${b}`));
  const picked = [...pool.filter(isTool).slice(0, EACH), ...pool.filter((id) => !isTool(id)).slice(0, EACH)];
  return [...bag.taken, ...picked.map((id) => HAS + id)];
}

const ids = (taken: readonly string[], prefix: string): string[] => taken.filter((x) => x.startsWith(prefix)).map((x) => x.slice(prefix.length));

export function offers(cat: Catalog, bag: Bag): Offer[] {
  const left = ids(bag.taken, LEFT);
  const sold = ids(bag.taken, SOLD);
  return [...new Set([...ids(bag.taken, HAS), ...left])].map((id) => {
    const back = left.includes(id);
    const price = back ? 0 : isTool(id) ? MARKET_PRICE.tool : cat.upgrade(id)?.cursed ? MARKET_PRICE.cursed : MARKET_PRICE.upgrade;
    const owned = !back && (sold.includes(id) || bag.tools.includes(id) || bag.upgrades.includes(id));
    return { id, kind: isTool(id) ? 'tool' as const : 'upgrade' as const, price, state: owned ? 'owned' as const : bag.currency >= price ? 'ready' as const : 'poor' as const };
  });
}

/** Đổi một món. `drop`: dụng cụ đặt xuống khi hai tay đã đủ. Trả túi mới; null khi không đổi được. */
export function trade(cat: Catalog, bag: Bag, id: string, drop?: string): Bag | null {
  const offer = offers(cat, bag).find((o) => o.id === id);
  if (offer?.state !== 'ready') return null;
  const paid = { ...bag, currency: bag.currency - offer.price };
  const taken = [...bag.taken.filter((x) => x !== LEFT + id), ...(bag.taken.includes(SOLD + id) || !bag.taken.includes(HAS + id) ? [] : [SOLD + id])];
  if (offer.kind === 'upgrade') return { ...paid, upgrades: [...bag.upgrades, id], taken };
  if (bag.tools.length < TOOL_SLOTS) return { ...paid, tools: [...bag.tools, id], taken };
  if (!drop || !bag.tools.includes(drop)) return null;
  return { ...paid, tools: bag.tools.map((x) => (x === drop ? id : x)), taken: [...taken, LEFT + drop] };
}

/** Số nâng cấp cùng nhóm môn, tính như sim (`resonant` trong tool_data). */
export function resonance(cat: Catalog, toolId: string, upgrades: readonly string[]): { need: number; have: number; descKey?: string } | null {
  const tool = cat.tool(toolId);
  if (!tool?.resonance) return null;
  const have = upgrades.filter((u) => cat.upgrade(u)?.pools.includes(`pool.${tool.group}`)).length;
  return { need: tool.resonance.need, have, descKey: tool.resonance.descKey };
}
