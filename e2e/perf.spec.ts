import { mkdirSync, writeFileSync } from 'node:fs';
import { test } from '@playwright/test';
import { nodes } from './content';
import { openAt, screen } from './helpers';

/**
 * Chạy tay: PERF=<thư mục ra> npx playwright test perf.
 * Đo thời gian draw() ở trận trùm và chụp canvas ở tick cố định để đối chiếu hai bản renderer.
 */
const SHOTS: readonly (readonly [string, number])[] = [['room.pro.gt', 700], ['room.a1.ds_cuoi', 900], ['room.b1.xs_cuoi', 900], ['room.pro.t1_do', 200]];
const BENCH = ['room.pro.gt', 'room.a1.ds_cuoi'];

test('đo và chụp renderer', async ({ page }) => {
  const out = process.env.PERF;
  test.skip(!out, 'chỉ chạy khi đặt PERF=<thư mục>');
  test.setTimeout(600_000);
  mkdirSync(out as string, { recursive: true });
  const nodeOf = (room: string) => nodes.find((n) => n.type === 'room' && n.roomId === room)?.id as string;
  for (const [room, tick] of SHOTS) {
    await openAt(page, nodeOf(room));
    await screen(page, 'battle').waitFor();
    await page.evaluate((until) => window.__paradox.autoplay({ speed: 4, until }), tick);
    await page.waitForFunction((t) => (window.__paradox.snapshot()?.tick ?? 0) >= t || !!window.__paradox.battle()?.result, tick, { timeout: 90_000 });
    await page.waitForTimeout(600);
    const url = await page.locator('#view').evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    writeFileSync(`${out}/${room}-${tick}.png`, Buffer.from(url.split(',')[1] as string, 'base64'));
  }
  const report: Record<string, unknown> = {};
  for (const room of BENCH) {
    await openAt(page, nodeOf(room));
    await screen(page, 'battle').waitFor();
    await page.evaluate(() => window.__paradox.autoplay({ speed: 1 }));
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.__paradox.drawStats());
    await page.waitForTimeout(20_000);
    const ms = (await page.evaluate(() => window.__paradox.drawStats())).sort((a, b) => a - b);
    report[room] = { frames: ms.length, mean: ms.reduce((a, b) => a + b, 0) / ms.length, p50: ms[ms.length >> 1], p95: ms[Math.floor(ms.length * 0.95)] };
  }
  writeFileSync(`${out}/draw.json`, JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report));
});
