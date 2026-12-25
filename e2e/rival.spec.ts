/** Phòng truyện có đấu sĩ đối thủ: mục tiêu đọc được, không có đồ của người chơi ở thanh đối thủ, băng/mờ/lẻ/tem khóa hiện ra. */
import { expect, test, type Page } from '@playwright/test';
import { nodes } from './content';
import { noMissingKeys, openAt, screen, shot, watchErrors } from './helpers';

const node = (room: string) => nodes.find((n) => n.type === 'room' && n.roomId === room)?.id as string;
const ROOMS = [['lang', 'room.a2.lau_dau'], ['quyen', 'room.b2.cai_hop'], ['huan', 'room.c1.phan_le']] as const;
const kit = { runTools: ['tool.thuoc_dai', 'tool.gie_lau'], runUpgrades: ['up.thuoc_chia_khoang'], companion: 'quang', recruited: ['quang'] };

/** Dòng mục tiêu hiện trọn trong khung và không phần HUD nào chạm vào nó. */
const goalClear = (page: Page) => page.evaluate(() => {
  const goal = document.querySelector('.goal') as HTMLElement;
  const f = (document.querySelector('#frame') as HTMLElement).getBoundingClientRect();
  const g = goal.getBoundingClientRect();
  const out: string[] = [];
  if (!goal.checkVisibility() || !g.width) out.push('mục tiêu ẩn');
  if (g.left < f.left || g.right > f.right || goal.scrollWidth > goal.clientWidth + 1) out.push('mục tiêu tràn');
  for (const e of document.querySelectorAll<HTMLElement>('.member, .res, .traits, .sheets, .form, .timer, .act, .flask, .hud-hint, .caption, .bossbar, .clock, .chip')) {
    if (!e.checkVisibility()) continue;
    const r = e.getBoundingClientRect();
    if (r.width && r.left < g.right - 0.5 && g.left < r.right - 0.5 && r.top < g.bottom - 0.5 && g.top < r.bottom - 0.5) out.push(`${e.className} đè mục tiêu`);
  }
  return out;
});

for (const scale of ['normal', 'huge'] as const) for (const [who, room] of ROOMS) {
  test(`${who} (${scale}): mục tiêu không bị che, thanh đối thủ không có trà`, async ({ page }) => {
    const clean = watchErrors(page);
    await page.addInitScript((v) => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant', textScale: v })), scale);
    await openAt(page, node(room), kit);
    await expect(screen(page, 'battle')).toBeVisible();
    await expect(page.locator('.hud')).toHaveClass(/rival/);
    await expect(page.locator('.team.t1 .who')).toBeVisible();
    await expect(page.locator('.actionbar.t0 .flask')).toBeVisible();
    for (const sel of ['.flask', '.toolbar', '.chips']) await expect(page.locator(`.actionbar.t1 ${sel}`), sel).toBeHidden();
    expect(await goalClear(page)).toEqual([]);
    const trait = page.locator('.extras.t1 .traits');
    if (who === 'lang') await expect(page.locator('.goal')).toContainText(/còn 3\d giây/);
    if (who === 'quyen') await expect(trait.locator('[data-trait="tape"] i')).toHaveCount(5);
    if (who === 'huan') await expect(trait.locator('[data-trait="odd"] i')).toHaveCount(5);
    await page.waitForTimeout(2600);
    expect(await goalClear(page)).toEqual([]);
    await shot(page, `70-rival-${who}-${scale}`);
    await noMissingKeys(page);
    clean();
  });
}

test('đối thủ dừng tay thì báo lùi ra, không gạch tên như bị hạ; trong trận băng và phần lẻ chạy theo sim', async ({ page }) => {
  test.setTimeout(150_000);
  await openAt(page, node('room.c1.phan_le'), kit, { difficulty: 'story' });
  await expect(screen(page, 'battle')).toBeVisible();
  const watch = page.evaluate(() => new Promise<{ yield: string; ko: boolean; bad: string[]; seen: string[] }>((done) => {
    const seen = new Set<string>();
    const bad = new Set<string>();
    const id = setInterval(() => {
      const s = window.__paradox.snapshot() as unknown as { teams: { members: { entityId: number }[]; active: number }[]; entities: { id: number; state: string; odd?: { n: number }; sealed?: number; skills?: { skill1: { blocked?: boolean } } }[] } | null;
      if (!s?.teams[1]) return;
      s.teams.forEach((team, i) => {
        const e = s.entities.find((x) => x.id === team.members[team.active]?.entityId);
        if (e?.sealed) seen.add('sealed');
        if (e?.skills?.skill1.blocked) seen.add('blocked');
        if (e?.odd?.n) seen.add('odd');
        if (i === 1 && e?.state === 'yield') {
          requestAnimationFrame(() => requestAnimationFrame(() => {
            clearInterval(id);
            done({ yield: document.querySelector('.goal')?.textContent ?? '', ko: !!document.querySelector('.team.t1 .member.ko'), bad: [...bad], seen: [...seen] });
          }));
        }
      });
    }, 8);
    setTimeout(() => { clearInterval(id); done({ yield: 'hết giờ', ko: false, bad: [...bad], seen: [...seen] }); }, 120_000);
  }));
  // Đứng yên vài nhịp cho Huân ra tay trước: bot vào đòn từ tick 0 thì thắng trước khi kịp thấy phần lẻ
  await page.waitForFunction(() => (window.__paradox.battle()?.tick ?? 0) >= 12);
  await page.evaluate(() => window.__paradox.autoplay({ speed: 4 }));
  const got = await watch;
  console.log(JSON.stringify(got));
  expect(got.yield).toContain('Huân dừng tay, lùi ra.');
  expect(got.ko).toBe(false);
  expect(got.seen).toContain('odd');
  await shot(page, '71-rival-yield');
});
