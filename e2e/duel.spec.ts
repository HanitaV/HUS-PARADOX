import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { Btn } from '../src/contract/sim';
import { noMissingKeys, open, screen, shot, watchErrors } from './helpers';
import { KEY } from './keys';

test.skip(!existsSync('src/sim/index.ts') || !existsSync('content/rooms/duel.json'), 'chưa có src/sim hoặc content/rooms/duel.json');

test('người đấu máy: đồng hồ và máu đổi, tạm dừng, phát lại khớp hash', async ({ page }) => {
  const clean = watchErrors(page);
  await open(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const pick = screen(page, 'team-select');
  await expect(pick.locator('.fighter[aria-pressed="true"]')).toHaveCount(4);
  await shot(page, '04-team-select');
  await pick.locator('[data-id="start"]').click();
  await expect(screen(page, 'battle')).toBeVisible();
  await expect(page.locator('.hud [role="meter"].bar')).toHaveCount(4);
  const start = await page.evaluate(() => window.__paradox.snapshot());
  await page.keyboard.down(KEY.Right);
  await page.waitForTimeout(900);
  await page.keyboard.up(KEY.Right);
  await page.evaluate((m) => window.__paradox.inject(0, m), Btn.Right);
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press(KEY.Attack, { delay: 40 });
    await page.waitForTimeout(140);
    if (i === 10) await shot(page, '05-duel');
  }
  await page.evaluate(() => window.__paradox.inject(0, 0));
  const now = await page.evaluate(() => window.__paradox.snapshot());
  expect(now?.timerTicks ?? 0).toBeLessThan(start?.timerTicks ?? 0);
  const hp = (s: typeof now) => (s?.teams ?? []).flatMap((x) => x.members.map((m) => m.hp)).reduce((a, b) => a + b, 0);
  expect(hp(now)).toBeLessThan(hp(start));

  await page.keyboard.press('Escape');
  await expect(screen(page, 'pause')).toBeVisible();
  const frozen = await page.evaluate(() => window.__paradox.battle()?.tick);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__paradox.battle()?.tick)).toBe(frozen);
  await shot(page, '06-pause');
  await noMissingKeys(page);
  await screen(page, 'pause').getByRole('button').last().click();
  await expect(screen(page, 'main-menu')).toBeVisible();

  await page.goto('/?debug=1&replay=last');
  await expect(screen(page, 'battle')).toBeVisible();
  await page.waitForFunction((n) => (window.__paradox.battle()?.tick ?? 0) >= n, Math.min(frozen ?? 0, 300));
  expect(await page.evaluate(() => window.__paradox.battle()?.mismatches)).toBe(0);
  await shot(page, '07-replay-debug');
  clean();
});
