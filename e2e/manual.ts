import type { Page } from '@playwright/test';
import type { InteractionKind } from '../src/contract/story';
import { KEY } from './keys';

export async function holdKey(page: Page, key: string, ms: number): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
}
const FINISHED = '.manip-panel.finished';
const HANDS = '.pair.hands > .btn';
/** Giữ phím tới khi điều kiện đạt: máy chậm thì khung thưa, đếm mili giây ngoài đồng hồ sẽ nhả sớm. */
async function holdUntil(page: Page, key: string, selector: string): Promise<void> {
  // Thao tác giữ chỉ nhận sau khi đã thấy phím nhả ít nhất một khung.
  await page.evaluate(() => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))); }));
  await page.keyboard.down(key);
  await page.waitForSelector(selector, { state: 'attached', timeout: 15_000 });
  await page.keyboard.up(key);
}
/** Kéo tay nắm SVG theo đơn vị viewBox (rộng 300). */
async function drag(page: Page, handle: string, dx: number, dy: number): Promise<void> {
  const view = await page.locator('.manip').boundingBox();
  const box = await page.locator(handle).boundingBox();
  if (!view || !box) throw new Error('no handle');
  const k = view.width / 300;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + (dx * k) / 2, y + (dy * k) / 2, { steps: 4 });
  await page.mouse.move(x + dx * k, y + dy * k, { steps: 6 });
  await page.mouse.up();
}
/** Giữ hướng tới khi khớp rồi nhả. */
async function slideUntilMatch(page: Page, key: string): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForSelector('.manip.match', { state: 'attached' });
  await page.keyboard.up(key);
}

export const KEYBOARD: Record<InteractionKind, (p: Page) => Promise<void>> = {
  press: async (p) => { await p.locator('.device .btn:not(.locked)').first().focus(); await p.keyboard.press('Enter'); },
  hold: (p) => holdUntil(p, KEY.Interact, FINISHED),
  fold: (p) => slideUntilMatch(p, KEY.Left),
  align: async (p) => { await slideUntilMatch(p, 'ArrowLeft'); if (!(await p.locator('.manip.match').count())) await slideUntilMatch(p, 'ArrowRight'); await p.keyboard.press('Enter'); },
  pair_hold: async (p) => { await holdUntil(p, KEY.Attack, `${HANDS}:nth-child(2):not([disabled])`); await holdUntil(p, KEY.Tag, `${HANDS}:nth-child(3):not([disabled])`); await holdUntil(p, KEY.Attack, FINISHED); },
  place: async (p) => { await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); },
  stamp: (p) => holdUntil(p, 'ArrowDown', FINISHED),
};
export const MOUSE: Partial<Record<InteractionKind, (p: Page) => Promise<void>>> = {
  hold: async (p) => { await p.locator('.ringbtn').hover(); await p.mouse.down(); await p.waitForSelector(FINISHED, { state: 'attached', timeout: 15_000 }); await p.mouse.up(); },
  fold: (p) => drag(p, '.grip', -88, 0),
  align: (p) => drag(p, '.lower', -74, 0),
  stamp: (p) => drag(p, '.stamper', 0, 74),
  place: (p) => p.locator('.item').dragTo(p.locator('.slot').first()),
};
