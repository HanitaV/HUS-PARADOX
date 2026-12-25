import type { Catalog } from '../app/catalog';
import { t } from '../i18n';
import { h } from './dom';

/**
 * Nhãn đơn vị cạnh tên nhân vật; null nếu người này không thuộc đơn vị nào. Chỉ là chữ, không logo hay huy hiệu.
 * Cài đặt "Hiện đơn vị cạnh tên" ẩn mọi nhãn bằng lớp `no-units` ở thẻ gốc, nên nơi vẽ không phải tự hỏi cài đặt.
 */
export function unitTag(cat: Catalog, id: string): HTMLElement | null {
  const u = cat.unit(id);
  if (!u) return null;
  const el = h('span', { cls: 'unit-tag', key: u.shortKey, aria: u.nameKey, attrs: { role: 'img', title: t(u.nameKey), 'data-unit': u.id } });
  if (u.color) el.style.setProperty('--unit', u.color);
  return el;
}
