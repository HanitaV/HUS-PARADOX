import type { Page } from '@playwright/test';
import { BTN_NAMES, defaultBindings, presetKeys, type Bindings, type BtnName } from '../src/input/bindings';

const main = (b: Bindings) => Object.fromEntries(BTN_NAMES.map((n) => [n, b[n][0]])) as Record<BtnName, string>;
/** Phím chính của bố cục mặc định, là bộ mọi phép thử dùng trừ khi tự đặt. Đừng viết mã phím cứng trong spec. */
export const KEY = { ...main(presetKeys('hai_tay').bindings), Journal: presetKeys('hai_tay').journalKey };
/** Hai người chung bàn phím. */
export const DUEL_KEYS = [main(defaultBindings()[0]), main(defaultBindings()[1])] as const;

/** Coi như đã qua màn chọn bố cục. Chạy ở mỗi lần tải trang, sau các addInitScript đăng ký trước đó; không đụng bản đã có phím. */
export async function layoutChosen(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const at = 'paradox.settings.v1';
    const s = JSON.parse(localStorage.getItem(at) ?? '{}');
    if (!s.keys && !s.bindings) localStorage.setItem(at, JSON.stringify({ ...s, v: 2, keys: { story: { preset: 'hai_tay', chosen: true } } }));
  });
}
