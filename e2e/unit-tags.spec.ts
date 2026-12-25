/** Nhãn đơn vị cạnh tên: hiện ở HUD, thoại, chọn đấu sĩ, chọn người đi cùng; không đè lên phần khác; tắt được trong Cài đặt. */
import { expect, test, type Page } from '@playwright/test';
import { CONTRACT_VERSION } from '../src/contract/sim';
import { nodes } from './content';
import { noMissingKeys, open, openAt, screen, shot, watchErrors } from './helpers';

const node = (room: string) => nodes.find((n) => n.type === 'room' && n.roomId === room)?.id as string;
const settings = (page: Page, s: Record<string, unknown>) =>
  page.addInitScript((v) => { if (!localStorage.getItem('paradox.settings.v1')) localStorage.setItem('paradox.settings.v1', JSON.stringify(v)); }, { textSpeed: 'instant', ...s });

/** Nhãn hay tên chạm vào thứ khác trên HUD, hoặc lòi khỏi chỗ của mình. */
const touching = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  const f = (document.querySelector('#frame') as HTMLElement).getBoundingClientRect();
  const seen = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > 0);
  const others = seen('.member .bar, .res, .traits, .sheets, .form, .timer, .goal, .hud-hint, .caption, .bossbar, .bark, .coach, .clock');
  for (const m of seen('.member .who')) {
    const range = document.createRange();
    range.selectNodeContents(m);
    const g = range.getBoundingClientRect();
    if (g.left < f.left || g.right > f.right || g.height > (m.parentElement?.getBoundingClientRect().height ?? 0) * 1.7) out.push(`tràn: ${m.textContent}`);
    for (const e of others) {
      const r = e.getBoundingClientRect();
      if (r.left < g.right - 0.5 && g.left < r.right - 0.5 && r.top < g.bottom - 0.5 && g.top < r.bottom - 0.5) out.push(`${m.textContent} chạm ${e.className}`);
    }
  }
  for (const b of seen('.bark')) for (const e of seen('.member, .res, .traits, .goal, .caption')) {
    const [g, r] = [b.getBoundingClientRect(), e.getBoundingClientRect()];
    if (r.left < g.right - 0.5 && g.left < r.right - 0.5 && r.top < g.bottom - 0.5 && g.top < r.bottom - 0.5) out.push(`câu nói chạm ${e.className}`);
  }
  return out;
});

const duel = (page: Page, scale: string, left: string[], right: string[]) => page.addInitScript(([v, contract, l, r]) => {
  localStorage.setItem('paradox.settings.v1', JSON.stringify({ textScale: v }));
  localStorage.setItem('paradox.replay.v1', JSON.stringify({ contract, inputs: [], checkpoints: [], config: { mode: 'duel', seed: 0, roomId: 'arena.phong_hamic', teams: [{ control: 'p1', members: l }, { control: 'p2', members: r }] } }));
}, [scale, CONTRACT_VERSION, left, right] as const);

for (const scale of ['normal', 'large', 'huge'] as const) {
  test(`trận Đối kháng (${scale}): nhãn dài nhất không đè lên thanh máu`, async ({ page }) => {
    const clean = watchErrors(page);
    await duel(page, scale, ['minh', 'phong'], ['duong', 'quyen']);
    await page.goto('/?debug=1&replay=last');
    await expect(screen(page, 'battle')).toBeVisible();
    await page.waitForTimeout(900);
    await expect(page.locator('.member .unit-tag:visible')).toHaveCount(scale === 'huge' ? 0 : 4);
    expect(await touching(page)).toEqual([]);
    await shot(page, `95-unit-hud-${scale}`);
    await noMissingKeys(page);
    clean();
  });
}

for (const scale of ['normal', 'large', 'huge'] as const) {
  test(`chọn đấu sĩ (${scale}): đơn vị hiện ở dòng mô tả, màn không tràn`, async ({ page }) => {
    await settings(page, { textScale: scale });
    await open(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    const pick = screen(page, 'team-select');
    await expect(pick.locator('.pick.t0 .fighter')).toHaveCount(17);
    for (const f of await pick.locator('.pick.t0 .fighter').all()) {
      await f.focus();
      expect(await pick.evaluate((root) => {
        const box = (q: string) => (root.querySelector(q) as HTMLElement).getBoundingClientRect();
        const cells = [...root.querySelectorAll<HTMLElement>('.fighter')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent);
        const panel = root.querySelector('.panel') as HTMLElement;
        return { cells, foot: box('.t0 .role').bottom <= box('footer').top, keys: box('.t0 .role').bottom <= box('.duel-keys').top + 1, over: panel.scrollHeight > panel.clientHeight + 1 };
      })).toEqual({ cells: [], foot: true, keys: true, over: false });
    }
    await pick.locator('[data-id="f0-phong"]').focus();
    const line = pick.locator(`.t0 .unit-line ${scale === 'huge' ? '.unit-tag' : '.unit-full'}`);
    await expect(line).toBeVisible();
    await expect(line).toHaveText(scale === 'huge' ? 'HMO' : 'Khoa Khí tượng Thủy văn và Hải dương học');
    await shot(page, `95-unit-duel-select-${scale}`);
    await pick.locator('[data-id="f0-giang"]').focus();
    await expect(line).toHaveText('Bách khoa');
  });
}

for (const scale of ['normal', 'huge'] as const) {
  test(`chọn người đi cùng (${scale})`, async ({ page }) => {
    await settings(page, { textScale: scale });
    await openAt(page, 'pro.doi.04', { recruited: ['quang', 'linh', 'son', 'dat'] });
    const list = page.locator('.choice');
    await expect(list).toBeVisible();
    await expect(list.locator('.unit-tag:visible')).toHaveCount(4);
    await expect(list.locator('[data-id="mot_minh"] .unit-tag')).toHaveCount(0);
    await shot(page, `95-unit-team-${scale}`);
    await noMissingKeys(page);
  });

  test(`thoại (${scale}): nhãn cạnh tên người nói, đọc tên đầy đủ`, async ({ page }) => {
    await settings(page, { textScale: scale });
    const line = nodes.find((n) => n.type === 'line' && n.speakerId === 'linh' && n.id.startsWith('pro.')) as { id: string };
    await openAt(page, line.id);
    const tag = page.locator('.speaker .unit-tag');
    await expect(tag).toHaveText('Hóa học');
    await expect(tag).toHaveAttribute('aria-label', 'Khoa Hóa học');
    await expect(page.locator('.stage [aria-live="polite"]').first()).toContainText('Linh, Khoa Hóa học: ');
    await shot(page, `95-unit-dialogue-${scale}`);
  });

  test(`phòng có đối thủ (${scale})`, async ({ page }) => {
    await settings(page, { textScale: scale });
    await openAt(page, node('room.b2.cai_hop'), { companion: 'quang', recruited: ['quang'] });
    await expect(screen(page, 'battle')).toBeVisible();
    await expect(page.locator('.bark:not([hidden])')).toBeVisible({ timeout: 20_000 });
    expect(await touching(page)).toEqual([]);
    await expect(page.locator('.bark .unit-tag')).toBeVisible();
    await shot(page, `95-unit-rival-${scale}`);
  });
}

test('tắt trong Cài đặt thì nhãn biến mất và cột tên về như cũ', async ({ page }) => {
  await duel(page, 'normal', ['an', 'quang'], ['linh', 'son']);
  await page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ unitTags: false })));
  await page.goto('/?debug=1&replay=last');
  await expect(screen(page, 'battle')).toBeVisible();
  await expect(page.locator('.member .unit-tag:visible')).toHaveCount(0);
  await expect(page.locator('.fiction-badge')).toBeVisible();
  expect(await touching(page)).toEqual([]);
});
