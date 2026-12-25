/** Vật truyện vẽ bằng mã trong ô thao tác; màn chọn Đối kháng đủ mười ba đấu sĩ. */
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { nodes } from './content';
import { noMissingKeys, open, openAt, screen, shot, watchErrors } from './helpers';

const kinds = new Map(readdirSync('content/story').filter((f) => f.startsWith('interactions.')).flatMap((f) =>
  (JSON.parse(readFileSync(`content/story/${f}`, 'utf8')) as { interactions: { id: string; kind: string }[] }).interactions.map((i) => [i.id, i.kind] as const)));
const at = (ix: string): string => nodes.find((n) => n.type === 'interact' && n.interactionId === ix)?.id as string;
const huge = (page: Page) => page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textScale: 'huge', textSpeed: 'instant' })));
/** Số điểm ảnh có màu và chữ ký hình. */
const ink = (page: Page) => page.locator('canvas.held').first().evaluate((c) => {
  const d = (c as HTMLCanvasElement).getContext('2d')?.getImageData(0, 0, (c as HTMLCanvasElement).width, (c as HTMLCanvasElement).height).data ?? [];
  let n = 0; let sum = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { n++; sum = (sum * 31 + (d[i] as number) * 7 + (d[i + 1] as number) + i) % 1_000_003; }
  return { n, sum };
});
const fits = (page: Page) => page.locator('.manip-panel').evaluate((e) => {
  const r = e.getBoundingClientRect();
  return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1 && e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1;
});

test('giữ nút: dải niêm bong dần theo tiến độ, nhả ra thì khép lại', async ({ page }) => {
  const clean = watchErrors(page);
  await huge(page);
  await openAt(page, at('ix.a.boc_vo_chu'));
  await expect(screen(page, 'interact-hold')).toBeVisible();
  const art = page.locator('canvas.held');
  await expect(art).toHaveAttribute('data-prop', 'prop.tem_niem');
  await expect(art).toHaveAttribute('data-art', 'file'); // hình từ tệp tới muộn hơn khung đầu; tới rồi thì ô tự vẽ lại
  const rest = await ink(page);
  expect(rest.n).toBeGreaterThan(50);
  await page.keyboard.down('Enter');
  await expect.poll(async () => Number(await art.getAttribute('data-meter')), { intervals: [20] }).toBeGreaterThan(0.45);
  await shot(page, '64-prop-peel');
  const mid = await ink(page);
  await page.keyboard.up('Enter');
  expect(mid.sum).not.toBe(rest.sum);
  await expect(art).toHaveAttribute('data-meter', '0.00');
  expect((await ink(page)).sum).toBe(rest.sum);
  clean();
});

test('đưa vật: cầm vật thật thay ô vuông, đặt xuống thì vật nằm trong chỗ', async ({ page }) => {
  await huge(page);
  await openAt(page, at('ix.b.ct_mot'));
  await expect(screen(page, 'interact-place')).toBeVisible();
  await expect(page.locator('.item canvas.held')).toHaveAttribute('data-prop', 'prop.cau_chi');
  await openAt(page, at('ix.a2.tra_ghe'));
  await expect(page.locator('.item canvas.held')).toHaveAttribute('data-prop', 'prop.ghe');
  await page.keyboard.press('ArrowRight');
  await shot(page, '65-prop-place');
  await page.locator('.slot').first().click();
  await expect(page.locator('.slot .item.set canvas.held')).toBeVisible();
  await shot(page, '66-prop-placed');
});

test('vật chưa có hình vẫn là ô vuông cũ', async ({ page }) => {
  const seen: string[] = [];
  for (const n of nodes.filter((x) => x.type === 'interact' && kinds.get(x.interactionId) === 'place')) {
    await openAt(page, n.id);
    await expect(screen(page, 'interact-place')).toBeVisible();
    if (await page.locator('canvas.held').count()) continue;
    expect(await page.locator('.item').evaluate((e) => [getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)', e.clientWidth > 20])).toEqual([true, true]);
    seen.push(n.id);
    break;
  }
  expect(seen).toHaveLength(1);
});

test('mọi vật truyện đều hiện hình và vừa màn ở cỡ chữ lớn nhất', async ({ page }) => {
  test.setTimeout(240_000);
  const clean = watchErrors(page);
  await huge(page);
  const done = new Set<string>();
  const bad: string[] = [];
  for (const n of nodes) {
    if (n.type !== 'interact') continue;
    const kind = kinds.get(n.interactionId) as string;
    if (!['place', 'hold', 'press', 'pair_hold'].includes(kind)) continue;
    await openAt(page, n.id);
    await expect(screen(page, `interact-${kind}`)).toBeVisible();
    const art = page.locator('canvas.held');
    if (!(await art.count())) continue;
    done.add(await art.getAttribute('data-prop') as string);
    if ((await ink(page)).n < 30) bad.push(`${n.id} trống`);
    if (!(await fits(page))) bad.push(`${n.id} tràn`);
  }
  console.log(`${done.size} vật: ${[...done].join(' ')}`);
  expect(bad).toEqual([]);
  expect(done.size).toBeGreaterThan(35);
  clean();
});

test('Đối kháng: đủ đấu sĩ trong dữ liệu, ba người Nhà Khép vào trận được', async ({ page }) => {
  const clean = watchErrors(page);
  await huge(page);
  const ids = (JSON.parse(readFileSync('content/combat/fighters.json', 'utf8')) as { fighters: { id: string; playable: boolean }[] }).fighters.filter((f) => f.playable).map((f) => f.id);
  expect(ids).toEqual(expect.arrayContaining(['quyen', 'lang', 'huan']));
  await open(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const pick = screen(page, 'team-select');
  await expect(pick.locator('.pick.t0 .fighter')).toHaveCount(ids.length);
  for (const id of ['quyen', 'lang']) await pick.locator(`[data-id="f0-${id}"]`).click();
  for (const id of ['huan']) await pick.locator(`[data-id="f1-${id}"]`).click();
  await shot(page, '67-duel-thirteen');
  expect(await pick.locator('.panel').evaluate((e) => { const r = e.getBoundingClientRect(); return [r.top >= -1 && r.bottom <= innerHeight + 1, e.scrollHeight <= e.clientHeight + 1, e.scrollWidth <= e.clientWidth + 1]; })).toEqual([true, true, true]);
  expect(await pick.locator('.fighter strong').evaluateAll((l) => l.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent))).toEqual([]);
  await pick.locator('[data-id="start"]').click();
  await expect(screen(page, 'battle')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__paradox.snapshot()?.teams.map((x) => x.members.map((m) => m.defId)))).toEqual([['quyen', 'lang'], expect.arrayContaining(['huan'])]);
  await page.waitForTimeout(600);
  await shot(page, '68-duel-khep');
  await noMissingKeys(page);
  clean();
});
