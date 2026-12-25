/** Câu nói ngắn trong trận: hiện bên đội người nói, đủ chữ, không che máu, năng lượng, mục tiêu hay phụ đề. */
import { expect, test, type Page } from '@playwright/test';
import { CONTRACT_VERSION } from '../src/contract/sim';
import { nodes } from './content';
import { entered, noMissingKeys, openAt, screen, shot, watchErrors } from './helpers';

const bark = (page: Page) => page.locator('.bark:not([hidden])');
/** Tên các phần HUD mà câu nói chạm vào, hoặc 'tràn' nếu lòi khỏi khung. */
const touching = (page: Page) => page.evaluate(() => {
  const box = document.querySelector('.bark') as HTMLElement;
  const f = (document.querySelector('#frame') as HTMLElement).getBoundingClientRect();
  const g = box.getBoundingClientRect();
  const out: string[] = [];
  if (!g.width) out.push('ẩn');
  if (g.left < f.left || g.right > f.right || box.scrollWidth > box.clientWidth + 1) out.push('tràn');
  for (const e of document.querySelectorAll<HTMLElement>('.member, .res, .traits, .sheets, .form, .combo.show, .timer, .goal, .act, .flask, .hud-hint, .caption, .bossbar, .room-title')) {
    if (!e.checkVisibility()) continue;
    const r = e.getBoundingClientRect();
    if (r.width && r.left < g.right - 0.5 && g.left < r.right - 0.5 && r.top < g.bottom - 0.5 && g.top < r.bottom - 0.5) out.push(e.className);
  }
  return out;
});

for (const scale of ['normal', 'huge'] as const) {
  for (const side of [0, 1] as const) test(`đối kháng (${scale}): đội ${side} nói lúc vào trận, không che gì`, async ({ page }) => {
    const clean = watchErrors(page);
    // Bản ghi trống với seed chẵn/lẻ: seed quyết bên nào được nói câu vào trận.
    await page.addInitScript(([v, contract, seed]) => {
      localStorage.setItem('paradox.settings.v1', JSON.stringify({ textScale: v }));
      localStorage.setItem('paradox.replay.v1', JSON.stringify({ contract, inputs: [], checkpoints: [], config: { mode: 'duel', seed, roomId: 'arena.phong_hamic', teams: [{ control: 'p1', members: ['dat', 'an'] }, { control: 'p2', members: ['quyen', 'huan'] }] } }));
    }, [scale, CONTRACT_VERSION, side] as const);
    await page.goto('/?debug=1&replay=last');
    await expect(screen(page, 'battle')).toBeVisible();
    await entered(page);
    await expect(bark(page)).toBeVisible({ timeout: 15_000 });
    await expect(bark(page)).toHaveClass(`bark t${side}`);
    await expect(bark(page)).toHaveAttribute('data-key', `fighter.${side ? 'quyen' : 'dat'}.bark.start`);
    expect(await touching(page)).toEqual([]);
    await shot(page, `72-bark-t${side}-${scale}`);
    await expect(bark(page)).toHaveCount(0, { timeout: 6000 });
    await noMissingKeys(page);
    clean();
  });

  test(`phòng có đối thủ (${scale}): câu nói không che mục tiêu`, async ({ page }) => {
    await page.addInitScript((v) => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant', textScale: v })), scale);
    const id = nodes.find((n) => n.type === 'room' && n.roomId === 'room.b2.cai_hop')?.id as string;
    await openAt(page, id, { companion: 'quang', recruited: ['quang'] });
    await expect(screen(page, 'battle')).toBeVisible();
    await expect(bark(page)).toBeVisible({ timeout: 20_000 });
    expect(await touching(page)).toEqual([]);
    await shot(page, `73-bark-rival-${scale}`);
  });
}
