/** Lời nhắc hư cấu thường trực: có ở mọi màn, không đè lên chữ hay HUD nào. */
import { expect, test, type Page } from '@playwright/test';
import { firstOf, nodes } from './content';
import { open, openAt, screen, shot } from './helpers';

const OTHERS = '.minimap, .act, .flask, .chip, .goal, .timer, .bossbar, .deck, .extras > *, .prompt, .preview, .clock, .hud-hint, .caption, .toast, .talk, .panel, .btn, .room-title, .beat-ring';
async function check(page: Page, where: string): Promise<void> {
  const badge = page.locator('.fiction-badge');
  await expect(badge, where).toHaveCount(1);
  await expect(badge, where).toBeVisible();
  await expect(badge).toHaveText('Bối cảnh hư cấu, không có thật.');
  await expect(badge).toHaveAttribute('aria-hidden', 'true');
  const r = await page.evaluate((sel) => {
    const el = document.querySelector<HTMLElement>('.fiction-badge') as HTMLElement;
    const b = el.getBoundingClientRect();
    const f = (document.querySelector('#frame') as HTMLElement).getBoundingClientRect();
    const hit = [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => {
      if (!e.checkVisibility()) return false;
      const q = e.getBoundingClientRect();
      // Mục cuộn khuất trong bảng không hiện ra ngoài bảng.
      const box = e.closest('.scroll, .stack, .panel')?.getBoundingClientRect() ?? f;
      return q.width > 0 && q.left < b.right && q.right > b.left && Math.max(q.top, box.top) < b.bottom && Math.min(q.bottom, box.bottom) > b.top;
    }).map((e) => e.className);
    const s = getComputedStyle(el);
    const hud = document.querySelector('.hud');
    return {
      hit, inFrame: b.left >= f.left && b.right <= f.right && b.top >= f.top && b.bottom <= f.bottom, pointer: s.pointerEvents, animation: s.animationName,
      smaller: !hud || parseFloat(s.fontSize) < parseFloat(getComputedStyle(hud).fontSize),
      top: el.nextElementSibling === null,
    };
  }, OTHERS);
  expect(r, where).toEqual({ hit: [], inFrame: true, pointer: 'none', animation: 'none', smaller: true, top: true });
}
const roomNode = (id: string) => nodes.find((n) => n.type === 'room' && n.roomId === id)?.id as string;

for (const scale of ['normal', 'huge'] as const) {
  test(`dòng hư cấu có ở mọi màn, không đè gì (${scale})`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.addInitScript((s) => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textScale: s, textSpeed: 'instant' })), scale);
    const snap = (name: string) => shot(page, `badge/${name}-${scale}`);
    await page.goto('/?e2e=1');
    await expect(screen(page, 'notice')).toBeVisible();
    await check(page, 'notice');
    await open(page);
    await check(page, 'main-menu');
    await snap('menu');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(screen(page, 'settings')).toBeVisible();
    await check(page, 'settings');
    await expect(screen(page, 'settings')).not.toContainText('hư cấu');
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(screen(page, 'team-select')).toBeVisible();
    await check(page, 'team-select');
    await screen(page, 'team-select').locator('[data-id="start"]').click();
    await expect(screen(page, 'battle')).toBeVisible();
    await page.waitForTimeout(400);
    await check(page, 'duel');
    await snap('duel');

    await openAt(page, 'pro.khu.02', { runTools: ['tool.thuoc_dai', 'tool.gie_lau'] });
    await expect(page.locator('.minimap')).toBeVisible();
    await page.waitForTimeout(400);
    await check(page, 'zone');
    await snap('zone');
    await page.keyboard.press('Escape');
    await expect(screen(page, 'pause')).toBeVisible();
    await check(page, 'pause');
    await snap('pause');
    await openAt(page, roomNode('room.pro.gt'), { runTools: ['tool.thuoc_dai', 'tool.gie_lau'] });
    await expect(page.locator('.bossbar')).toBeVisible();
    await check(page, 'boss');
    const [bar, tools] = await Promise.all([page.locator('.bossbar').boundingBox(), page.locator('.actionbar').boundingBox()]);
    // Bố cục H1: thanh trùm ở giữa mép trên, dải hành động ở đáy.
    expect((bar?.y ?? 9999) + (bar?.height ?? 0)).toBeLessThanOrEqual(tools?.y ?? 0);
    await snap('boss');
    await page.evaluate(() => window.__paradox.autoplay({ speed: 16, idle: true }));
    await screen(page, 'wake').waitFor({ timeout: 60_000 });
    await check(page, 'wake');
    await snap('wake');
    await openAt(page, firstOf('line') as string);
    await expect(page.locator('.talk')).toBeVisible();
    await check(page, 'story');
    await snap('story');
    await openAt(page, firstOf('ending', (n) => n.id.startsWith('a1.')) as string);
    await expect(screen(page, 'ending')).toBeVisible();
    await check(page, 'ending');
    await snap('ending');
    await page.keyboard.press('Enter');
    await expect(screen(page, 'credits')).toBeVisible();
    await check(page, 'credits');
  });
}
