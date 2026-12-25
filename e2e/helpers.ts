import { expect, type Page } from '@playwright/test';
import { layoutChosen } from './keys';
import type { SimResult, SimSnapshot } from '../src/contract/sim';
import type { MomentCue } from '../src/app/moments';
import type { StoryState, StoryStep } from '../src/contract/story';

export interface Hooks {
  screens(): string[];
  snapshot(): SimSnapshot | null;
  battle(): { tick: number; hash: number; paused: boolean; mismatches: number; result: SimResult | null } | null;
  step(): StoryStep | null;
  state(): StoryState | null;
  autoplay(o: { prefer?: string; speed: number; until?: number; idle?: boolean } | null): void;
  replay(): { config: { difficulty?: string; unlocks?: string[]; tools?: string[] } } | null;
  profile(): { currency: number; unlocks: string[]; difficulty: string; lines: string[] } | null;
  drawStats(): number[];
  missingKeys(): string[];
  settings(): { musicVolume: number; mono: boolean; softSound: boolean };
  moment(cue: MomentCue): boolean;
  inject(player: 0 | 1, mask: number): void;
}
declare global {
  interface Window { __paradox: Hooks }
}

/** Gom lỗi console và lỗi trang; gọi hàm trả về để khẳng định là sạch. */
export function watchErrors(page: Page): () => void {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return () => expect(errors).toEqual([]);
}

/** `fresh`: giữ nguyên máy chưa từng chơi, để lời mời hướng dẫn hiện ra khi bấm Cốt truyện. */
export async function open(page: Page, query = 'e2e=1', fresh = false): Promise<void> {
  await layoutChosen(page);
  await page.goto(`/?${query}`);
  await pass(page, fresh);
}
/** Qua lời ghi đầu game (bản rút gọn có thể đã tự trôi: Escape ở menu không làm gì). */
export async function pass(page: Page, fresh = false): Promise<void> {
  // Các bài khác không kiểm lời mời: coi như đã trả lời. Giữ tiến độ nếu đã có.
  if (!fresh) await page.evaluate(() => { const k = 'paradox.tutorial.v1'; if (!localStorage.getItem(k)) localStorage.setItem(k, '{"asked":true,"done":[]}'); });
  const menu = page.locator('[data-screen="main-menu"]');
  await expect(page.locator('[data-screen="notice"]').or(menu)).toBeVisible();
  if (await page.locator('[data-screen="notice"]').count()) await page.keyboard.press('Escape');
  await expect(menu).toBeVisible();
}
export const screen = (page: Page, id: string) => page.locator(`[data-screen="${id}"]`);
export const shot = (page: Page, name: string) => page.screenshot({ path: `e2e/screenshots/${name}.png` });
export const top = (page: Page) => page.evaluate(() => window.__paradox.screens().at(-1) ?? '');
/** Mọi chữ đang hiện đều tra được trong gói ngôn ngữ. */
export async function noMissingKeys(page: Page): Promise<void> {
  expect(await page.evaluate(() => window.__paradox.missingKeys())).toEqual([]);
}

/** Đặt sẵn hồ sơ vòng lặp của ô 1 (DB riêng, src/app/profile.ts). */
export async function putProfile(page: Page, data: Record<string, unknown>): Promise<void> {
  await page.evaluate((d) => new Promise<void>((resolve, reject) => {
    const req = indexedDB.open('hus-paradox-profile', 1);
    req.onupgradeneeded = () => { req.result.createObjectStore('profiles', { keyPath: 'slot' }); };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const tx = req.result.transaction('profiles', 'readwrite');
      tx.objectStore('profiles').put({ slot: 'slot1', data: d });
      tx.oncomplete = () => { req.result.close(); resolve(); };
    };
  }), data);
}

/** Như openAtScene, rồi chờ hoạt cảnh vào phòng (tên khu, gặp trùm) chiếu xong: các bài không kiểm hoạt cảnh thì phím đầu tiên phải tới được sim. */
export async function openAt(page: Page, nodeId: string, extra: Record<string, unknown> = {}, profile?: Record<string, unknown>): Promise<void> {
  await openAtScene(page, nodeId, extra, profile);
  await entered(page);
}
/** Hoạt cảnh vào trận (thẻ mở trận, tên khu, gặp trùm) đã xong, phím bấm từ đây tới được sim. */
export const entered = (page: Page) => page.waitForFunction(() => !document.querySelector('.moment:not([hidden])'), null, { polling: 50 });
/** Đặt sẵn một bản lưu ở nút cho trước vào ô 1 rồi mở nó. */
export async function openAtScene(page: Page, nodeId: string, extra: Record<string, unknown> = {}, profile?: Record<string, unknown>): Promise<void> {
  await open(page);
  // Vào màn ô lưu một lần để kho IndexedDB được tạo.
  await page.keyboard.press('Enter');
  await expect(screen(page, 'slots')).toBeVisible();
  const scope = nodeId.split('.')[0] as string;
  const branch = /^[abc]/.test(scope) ? (scope[0] as string).toUpperCase() : null;
  const route = scope.length === 2 ? scope.toUpperCase() : null;
  const state = {
    saveVersion: 1, seed: 7, d1: branch, d2: route, routeId: route, flags: {}, evidence: {}, permissions: {}, recruited: ['quang'],
    companion: 'quang', nodeId, checkpointNodeId: nodeId, deaths: 0, roomDeaths: 0, seen: ['pro.start'], runUpgrades: [], journal: [], endingId: null, playTicks: 0, ...extra,
  };
  await page.evaluate((s) => new Promise<void>((resolve, reject) => {
    const req = indexedDB.open('hus-paradox');
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const tx = req.result.transaction('saves', 'readwrite');
      tx.objectStore('saves').put({ slot: 'slot1', saveVersion: 1, routeId: s.routeId, d1: s.d1, nodeId: s.nodeId, playTicks: 0, updatedAt: 0, state: s });
      tx.oncomplete = () => { req.result.close(); resolve(); };
    };
  }), state);
  if (profile) await putProfile(page, profile);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Enter');
  await screen(page, 'slots').locator('[data-id="continue-slot1"]').click();
  await page.waitForFunction(() => window.__paradox.step() !== null);
}
