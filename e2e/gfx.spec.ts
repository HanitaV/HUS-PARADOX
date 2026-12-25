import { expect, test, type Page } from '@playwright/test';
import { nodes } from './content';
import { openAt, screen } from './helpers';

/** Phòng có theme archive để thấy gạch; chụp canvas ở đúng một tick, sim tất định nên hai lần chạy ra cùng hình.
 *  Bot đứng yên: autoplay bật trễ vài tick mỗi lần một khác, có bấm phím thì cảnh lệch nhau. */
const TICK = 90;
const node = nodes.find((n) => n.type === 'room' && n.roomId === 'room.a.phong_doc')?.id ?? (nodes.find((n) => n.type === 'room')?.id as string);

async function shoot(page: Page, mode: string | null): Promise<string> {
  // Lớp sáng có bài riêng và chạy cả khi hình hỏng; tắt đi để ở đây chỉ so hình.
  await page.addInitScript((m) => { if (location.search.includes('e2e=1')) history.replaceState(null, '', `/?e2e=1&light=off${m ? `&gfx=${m}` : ''}`); }, mode);
  await openAt(page, node);
  await screen(page, 'battle').waitFor();
  await page.evaluate((until) => window.__paradox.autoplay({ speed: 1, until, idle: true }), TICK);
  await page.waitForFunction((t) => (window.__paradox.snapshot()?.tick ?? 0) >= t, TICK, { timeout: 45_000 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__paradox.snapshot()?.tick)).toBe(TICK);
  return page.locator('#view').evaluate((c) => (c as HTMLCanvasElement).toDataURL());
}
const fresh = async (page: Page, mode: string | null, prepare?: (p: Page) => Promise<unknown>): Promise<{ image: string; warnings: string[]; errors: string[] }> => {
  const ctx = await page.context().browser()!.newContext({ viewport: { width: 1440, height: 810 }, baseURL: test.info().project.use.baseURL! });
  const p = await ctx.newPage();
  const warnings: string[] = []; const errors: string[] = [];
  p.on('console', (m) => { if (m.type() === 'warning' && m.text().startsWith('gfx:')) warnings.push(m.text()); });
  p.on('pageerror', (e) => errors.push(String(e)));
  await prepare?.(p);
  const image = await shoot(p, mode);
  await ctx.close();
  return { image, warnings, errors };
};

/** Hộp bao các điểm khác nhau của hai ảnh, tính theo điểm ảnh 480×270; null = y hệt. */
const differ = (page: Page, a: string, b: string): Promise<{ x: number; y: number; w: number; h: number } | null> => page.evaluate(async ([p, q]) => {
  const read = async (src: string): Promise<ImageData> => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d') as CanvasRenderingContext2D; x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, c.width, c.height);
  };
  const [m, n] = [await read(p as string), await read(q as string)];
  let [x0, y0, x1, y1] = [Infinity, Infinity, -1, -1];
  for (let i = 0; i < m.data.length; i += 4) {
    if (m.data[i] === n.data[i] && m.data[i + 1] === n.data[i + 1] && m.data[i + 2] === n.data[i + 2]) continue;
    const [x, y] = [(i / 4) % m.width, Math.floor(i / 4 / m.width)];
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const k = m.width / 480;
  return x1 < 0 ? null : { x: x0 / k, y: y0 / k, w: (x1 - x0 + 1) / k, h: (y1 - y0 + 1) / k };
}, [a, b]);

/** Làm hỏng đúng một rig trong gói đã build: đổi số phiên bản để bộ kiểm từ chối tệp ấy. Trả số tệp đã sửa. */
const breakRig = (key: string, hit: { n: number }) => (p: Page): Promise<unknown> => p.route(/\/assets\/rig-files[^/]*\.js(\?|$)/, async (r) => {
  const res = await r.fetch();
  const text = await res.text();
  const bad = text.replace(new RegExp(`(\\bv\\\\?"?:)1(,\\\\?"?key\\\\?"?:\\\\?["'\`]${key}\\\\?["'\`])`), (_, head: string, tail: string) => { hit.n++; return `${head}9${tail}`; });
  await r.fulfill({ response: res, body: bad });
});

test('mặc định là bộ hình mới; ?gfx=off là hình cũ; mẫu PNG là bộ thứ ba', async ({ page }) => {
  test.setTimeout(240_000);
  const off = await fresh(page, 'off');
  const again = await fresh(page, 'off');
  expect(again.image, 'cảnh chụp phải tất định').toBe(off.image);
  const normal = await fresh(page, null);
  const rig = await fresh(page, 'rig');
  expect(rig.image, 'không ghi gì trên địa chỉ thì cũng là rig').toBe(normal.image);
  expect(normal.image).not.toBe(off.image);
  const sample = await fresh(page, 'sample');
  expect(sample.image).not.toBe(off.image);
  expect(sample.image).not.toBe(normal.image);
  for (const [name, r] of Object.entries({ off, normal, sample })) {
    expect(r.warnings, name).toEqual([]);
    expect(r.errors, name).toEqual([]);
    await test.info().attach(name, { body: Buffer.from(r.image.split(',')[1] as string, 'base64'), contentType: 'image/png' });
  }
});

test('tệp hỏng thì riêng khóa ấy về hình cũ', async ({ page }) => {
  test.setTimeout(240_000);
  const normal = await fresh(page, null);
  const off = await fresh(page, 'off');

  // Một rig hỏng: chỉ An về hình cũ, phần còn lại của màn giữ nguyên từng điểm ảnh.
  const hit = { n: 0 };
  const one = await fresh(page, null, breakRig('actor/an', hit));
  expect(hit.n).toBe(1);
  expect(one.errors).toEqual([]);
  expect(one.warnings).toHaveLength(1);
  expect(one.warnings[0]).toContain('actor/an.rig.json ignored');
  const box = await differ(page, one.image, normal.image);
  expect(box, 'An phải đổi hình').not.toBeNull();
  expect(box!.w).toBeLessThan(90);
  expect(box!.h).toBeLessThan(90);

  // Mọi PNG mẫu hỏng: cả màn y hệt hình cũ, kể cả độ đậm của tín hiệu.
  let hits = 0;
  const broken = await fresh(page, 'sample', (p) => p.route(/\.png(\?|$)/, (r) => { hits++; return r.fulfill({ status: 200, contentType: 'image/png', body: 'not a png' }); }));
  expect(hits).toBeGreaterThan(0);
  expect(broken.warnings.length).toBeGreaterThan(0);
  expect(broken.errors).toEqual([]);
  expect(await differ(page, broken.image, off.image), 'tệp hỏng: vẽ như cũ').toBeNull();
});
