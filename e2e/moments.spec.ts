/** Hoạt cảnh khoảnh khắc: chiếu, bỏ qua được, lần hai ngắn, tắt thì không có, giảm chớp chỉ trượt. Ảnh: e2e/screenshots/mo-*.png. */
import { expect, test, type Page } from '@playwright/test';
import { noMissingKeys, open, openAtScene as openAt, screen, shot, watchErrors } from './helpers';
import type { MomentCue } from '../src/app/moments';

declare global { interface Window { __stop?: { id: string; t: number } | null } }

/** Dừng vòng vẽ của trang đúng ở tick `t` của hoạt cảnh `id`, để ảnh lần nào cũng như nhau. */
async function stoppable(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf(function tick(now) {
      const el = document.querySelector<HTMLElement>('.moment:not([hidden])');
      const s = window.__stop;
      if (s && el?.dataset.moment === s.id && Number(el.dataset.t) >= s.t) { raf(tick); return; }
      cb(now);
    });
  });
}
const stopAt = (page: Page, id: string, t: number) => page.evaluate((s) => { window.__stop = s; }, { id, t });
const go = (page: Page) => page.evaluate(() => { window.__stop = null; });
const settings = (page: Page, s: Record<string, unknown>) => page.addInitScript((v) => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant', ...v })), s);
const moment = (page: Page) => page.locator('.moment:not([hidden])');
const tick = (page: Page) => page.evaluate(() => window.__paradox.battle()?.tick ?? -1);
/** Chụp vài khung của một hoạt cảnh; mỗi lần dừng ở đúng tick rồi mới chụp. */
async function frames(page: Page, id: string, at: number[], name = id): Promise<void> {
  for (const t of at) {
    await stopAt(page, id, t);
    await page.waitForFunction((s) => { const el = document.querySelector<HTMLElement>('.moment:not([hidden])'); return el?.dataset.moment === s.id && Number(el.dataset.t) >= s.t; }, { id, t }, { timeout: 40_000, polling: 50 });
    await shot(page, `mo-${name}-${t}`);
  }
  await go(page);
}
const BOSS = 'pro.gt.12';

for (const [name, node] of [['gt', BOSS], ['ds', 'a1.chieu.12'], ['xs', 'a1.xe.16'], ['tcc', 'b2.tcc.10']] as const) {
  test(`ảnh: gặp trùm ${name}`, async ({ page }) => {
    const clean = watchErrors(page);
    await stoppable(page);
    await settings(page, {});
    await openAt(page, node);
    await frames(page, 'boss', [18, 30, 60], `boss-${name}`);
    await noMissingKeys(page);
    clean();
  });
}
const SHOW: Record<string, [MomentCue, number[]]> = {
  phase: [{ id: 'phase', key: 'phase', titleKey: 'name.boss_gt', subject: 'gt' }, [10, 28]],
  mini: [{ id: 'mini', key: 'mini', titleKey: 'enemy.khu_gauss.name' }, [12, 28]],
  elite: [{ id: 'elite', key: 'elite', titleKey: 'enemy.vi_phan.name' }, [20]],
  secret: [{ id: 'secret', key: 'secret', titleKey: 'zone.pro.t5.secret_gam_thang' }, [10, 30]],
  gate: [{ id: 'gate', key: 'gate' }, [8, 24]],
  door: [{ id: 'door', key: 'door' }, [8, 24]],
  shortcut: [{ id: 'shortcut', key: 'shortcut', titleKey: 'zone.pro.t1.shortcut' }, [12, 32]],
  rest: [{ id: 'rest', key: 'rest' }, [24]],
  tag: [{ id: 'tag', key: 'tag', who: ['an', 'quang'] }, [6, 18]],
  parry: [{ id: 'parry', key: 'parry' }, [16]],
  riposte: [{ id: 'riposte', key: 'riposte' }, [16]],
  loot: [{ id: 'loot', key: 'loot', variant: 'tool', titleKey: 'tool.e_ke.name', noteKey: 'tool.e_ke.desc', icon: 'icon/tool.e_ke', slot: 'tool0' }, [6, 24, 42]],
};
test('ảnh: các dải giấy và hộp đồ', async ({ page }) => {
  test.setTimeout(180_000);
  const clean = watchErrors(page);
  await stoppable(page);
  await settings(page, {});
  await openAt(page, 'pro.khu.02');
  await frames(page, 'area', [14, 40]);
  await expect(moment(page)).toHaveCount(0);
  for (const [id, [cue, at]] of Object.entries(SHOW)) {
    await page.evaluate((c) => {
      const s = window.__paradox.snapshot();
      const me = s?.entities.find((e) => e.kind === 'fighter');
      const e = me && { ...me, defId: { mini: 'mini.khu_gauss', elite: 'enemy.vi_phan', phase: 'boss.gt' }[c.id as string] ?? '', kind: c.id === 'phase' ? 'boss' : 'enemy', w: 30, h: 40, colorKey: `c.${{ mini: 'mini.khu_gauss', elite: 'enemy.vi_phan', phase: 'boss.gt' }[c.id as string]}` };
      window.__paradox.moment({ ...c, ...(['mini', 'elite', 'phase'].includes(c.id) ? { entity: e } : {}) } as typeof c);
    }, cue);
    await frames(page, id, at);
    await expect(moment(page)).toHaveCount(0);
  }
  await noMissingKeys(page);
  clean();
});

test('ảnh: hạ trùm từng môn, trùm tan đúng chỗ đang đứng', async ({ page }) => {
  test.setTimeout(240_000);
  await stoppable(page);
  await settings(page, {});
  for (const [name, node] of [['gt', BOSS], ['ds', 'a1.chieu.12'], ['xs', 'a1.xe.16'], ['tcc', 'b2.tcc.18']] as const) {
    await openAt(page, node);
    await expect(screen(page, 'battle')).toBeVisible();
    await page.waitForFunction(() => (window.__paradox.battle()?.tick ?? 0) > 60, null, { polling: 50, timeout: 30_000 });
    await page.evaluate((v) => {
      const e = window.__paradox.snapshot()?.entities.find((x) => x.kind === 'boss');
      window.__paradox.moment({ id: 'boss_down', key: `t${v}`, subject: v as 'gt', variant: 'down', titleKey: `name.boss_${v}`, ...(e ? { entity: e } : {}) });
    }, name);
    await frames(page, 'boss_down', [26, 38], `down-${name}`);
  }
});

test('ảnh: mở trận Đối kháng', async ({ page }) => {
  await stoppable(page);
  await settings(page, {});
  await open(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.locator('[data-screen="team-select"]').waitFor();
  await page.locator('[data-id="start"], [data-id="fight"]').first().click();
  await frames(page, 'versus', [12, 28, 50]);
});

test('hạ trùm thật: trùm rời sân trong cảnh, bấm phím thì đi tiếp ngay', async ({ page }) => {
  test.setTimeout(180_000);
  const clean = watchErrors(page);
  await stoppable(page);
  await settings(page, {});
  await openAt(page, BOSS);
  await stopAt(page, 'boss_down', 34);
  await page.evaluate(() => window.__paradox.autoplay({ speed: 8 }));
  await page.waitForFunction(() => document.querySelector<HTMLElement>('.moment:not([hidden])')?.dataset.moment === 'boss_down', null, { timeout: 120_000, polling: 50 });
  await page.waitForTimeout(400);
  await shot(page, 'mo-down-that');
  await page.evaluate(() => window.__paradox.autoplay(null));
  await go(page);
  await page.keyboard.press('Enter');
  await expect(screen(page, 'battle')).toHaveCount(0);
  clean();
});

test('chốt D1, nhận nâng cấp, chuyện bên lề, màn sập', async ({ page }) => {
  test.setTimeout(240_000);
  const clean = watchErrors(page);
  await stoppable(page);
  await settings(page, {});
  await openAt(page, 'pro.cau.28', { d1: null });
  await page.evaluate(() => window.__paradox.autoplay({ prefer: 'ix.pro.cam_b', speed: 8 }));
  await frames(page, 'lock', [20, 40, 64]);
  await expect.poll(() => page.evaluate(() => window.__paradox.state()?.d1)).toBe('B');
  await page.evaluate(() => window.__paradox.autoplay(null));
  await expect(screen(page, 'moment')).toHaveCount(0);

  await openAt(page, 'a1.xe.25');
  await page.locator('.card').first().waitFor();
  await page.waitForTimeout(700); // người chơi còn đọc thẻ; hình món đồ nạp trong lúc ấy
  await page.locator('.card').first().click();
  await frames(page, 'loot', [24], 'reward');
  await expect(screen(page, 'moment')).toHaveCount(0);

  await openAt(page, 'pro.ham.24');
  for (let i = 0; i < 12 && !(await page.locator('.slip').count()); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(200); }
  await expect(page.locator('.slip')).toBeVisible();
  await page.waitForTimeout(400);
  await shot(page, 'mo-egg');

  await openAt(page, BOSS);
  await page.evaluate(() => window.__paradox.autoplay({ idle: true, speed: 16 }));
  await expect(screen(page, 'collapse')).toBeVisible({ timeout: 120_000 });
  await expect(screen(page, 'collapse')).toHaveAttribute('data-moment', 'full');
  await page.waitForTimeout(500);
  await shot(page, 'mo-rewind-1');
  await page.waitForTimeout(700);
  await shot(page, 'mo-rewind-2');
  await expect(screen(page, 'collapse')).toHaveCount(0);
  await noMissingKeys(page);
  clean();
});

test('bỏ qua bằng phím bất kỳ: sim đứng yên trong cảnh, phím bỏ qua không thành đòn', async ({ page }) => {
  await settings(page, {});
  await openAt(page, BOSS);
  await expect(moment(page)).toHaveAttribute('data-moment', 'boss');
  expect(await tick(page)).toBe(0);
  await expect(page.locator('.room-title')).toHaveCount(0);
  await expect(page.locator('.moment + .sr[role="status"]')).toContainText('Giải tích');
  await page.waitForFunction(() => Number(document.querySelector<HTMLElement>('.moment')?.dataset.t) >= 12);
  await page.keyboard.down('KeyJ');
  await expect(moment(page)).toHaveCount(0, { timeout: 500 });
  await page.waitForFunction(() => (window.__paradox.battle()?.tick ?? 0) > 6);
  const state = await page.evaluate(() => window.__paradox.snapshot()?.entities.find((e) => e.kind === 'fighter')?.state);
  expect(state).not.toMatch(/move/);
  await page.keyboard.up('KeyJ');
  await page.waitForTimeout(120); // sim phải thấy phím nhả ở ít nhất một lần lấy mẫu
  await page.keyboard.down('KeyJ');
  await page.waitForFunction(() => /move/.test(window.__paradox.snapshot()?.entities.find((e) => e.kind === 'fighter')?.state ?? ''));
  await page.keyboard.up('KeyJ');
});

test('Escape bỏ qua chứ không mở menu; lần hai cùng trùm chiếu bản ngắn', async ({ page }) => {
  await settings(page, {});
  const profile = { v: 1, currency: 0, unlocks: [], difficulty: 'normal', lines: [], ended: false, clues: {} };
  await openAt(page, BOSS, {}, { ...profile });
  await expect(moment(page)).toHaveClass(/full/);
  await page.waitForFunction(() => Number(document.querySelector<HTMLElement>('.moment')?.dataset.t) >= 12);
  await page.keyboard.press('Escape');
  await expect(moment(page)).toHaveCount(0, { timeout: 500 });
  await expect(screen(page, 'pause')).toHaveCount(0);
  await openAt(page, BOSS, {}, { ...profile, moments: ['boss:room.pro.gt'] });
  await expect(moment(page)).toHaveClass(/short/);
});

test('tắt: không cảnh nào, tên phòng hiện như cũ; ngắn: luôn ngắn', async ({ page }) => {
  await settings(page, { ultCut: 'off' });
  await openAt(page, BOSS);
  await expect(page.locator('.room-title')).toBeVisible();
  expect(await page.evaluate(() => window.__paradox.moment({ id: 'parry', key: 'x' }))).toBe(false);
  await expect(moment(page)).toHaveCount(0);
  await page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant', ultCut: 'short' })));
  await openAt(page, BOSS);
  await expect(moment(page)).toHaveClass(/short/);
});

test('đủ, ngắn, tắt: cùng trận cho cùng hash', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => { const m = sessionStorage.getItem('mode') ?? 'full'; localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant', ultCut: m })); });
  // Bot cầm lái từ tick 0: chờ trang nạp xong mới gọi thì mỗi lượt đứng yên một lúc dài ngắn khác nhau
  await page.addInitScript(() => { const id = setInterval(() => { if (window.__paradox) { clearInterval(id); window.__paradox.autoplay({ speed: 4, until: 900 }); } }, 5); });
  const got: number[] = [];
  for (const mode of ['full', 'short', 'off']) {
    await open(page);
    await page.evaluate((m) => sessionStorage.setItem('mode', m), mode);
    await openAt(page, BOSS);
    await page.waitForFunction(() => window.__paradox.battle()?.tick === 900 && !document.querySelector('.moment:not([hidden]), .cutin:not([hidden])'), null, { timeout: 40_000 });
    got.push(await page.evaluate(() => window.__paradox.battle()?.hash ?? 0));
  }
  expect(new Set(got).size).toBe(1);
});

test('giảm chớp và bình thường: độ sáng cả màn không nhấp nháy', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => localStorage.setItem('paradox.settings.v1', JSON.stringify({ textSpeed: 'instant', reduceFlash: sessionStorage.getItem('calm') === '1' })));
  for (const calm of ['1', '0']) {
    await open(page);
    await page.evaluate((c) => sessionStorage.setItem('calm', c), calm);
    await openAt(page, BOSS);
    const seen = await page.evaluate(() => new Promise<{ still: boolean; light: number[] }>((done) => {
      const light: number[] = [];
      let still = false;
      const look = () => {
        const el = document.querySelector<HTMLElement>('.moment');
        if (!el || el.hidden) { if (light.length) { done({ still, light }); return; } } else {
          still = el.classList.contains('still');
          const cs = [document.querySelector<HTMLCanvasElement>('#frame canvas')!, el.querySelector('canvas')!];
          const out = Object.assign(document.createElement('canvas'), { width: 48, height: 27 }).getContext('2d')!;
          for (const c of cs) out.drawImage(c, 0, 0, 48, 27);
          const d = out.getImageData(0, 0, 48, 27).data;
          let sum = 0;
          for (let i = 0; i < d.length; i += 4) sum += d[i]! * 0.21 + d[i + 1]! * 0.72 + d[i + 2]! * 0.07;
          light.push(sum / (d.length / 4) / 255);
        }
        requestAnimationFrame(look);
      };
      look();
    }));
    expect(seen.still).toBe(calm === '1');
    // Một chớp = sáng lên rồi tối xuống (hoặc ngược lại) quá 10%
    let turns = 0;
    let [low, high, dir] = [seen.light[0]!, seen.light[0]!, 0];
    for (const v of seen.light) {
      low = Math.min(low, v); high = Math.max(high, v);
      if (dir <= 0 && v - low > 0.1) { turns++; dir = 1; high = v; } else if (dir >= 0 && high - v > 0.1) { turns++; dir = -1; low = v; }
    }
    expect(turns).toBeLessThanOrEqual(3);
  }
});

test('Đối kháng: chỉ mở trận, đấu lại cùng cặp thì ngắn', async ({ page }) => {
  await settings(page, {});
  await open(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.locator('[data-id="start"]').click();
  await expect(moment(page)).toHaveClass(/m-versus full/);
  await expect(moment(page)).toHaveCount(0, { timeout: 15_000 });
  await page.keyboard.press('Escape');
  await page.locator('[data-screen="pause"]').getByRole('button', { name: 'Đấu lại' }).click();
  await expect(moment(page)).toHaveClass(/m-versus short/);
});
