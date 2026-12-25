/**
 * npx tsx tools/trailer/run.ts               dựng trailer 1080p60 → node_modules/.trailer/hus_paradox_trailer.mp4
 *   --sheet                                  chỉ ba khung mỗi cảnh, ghép thành sheet.png để duyệt nhanh
 *   --only <chữ>                             chỉ quay lại cảnh có id chứa chữ này; cảnh khác dùng đoạn đã quay (đổi src/ hay assets/ thì chạy đủ)
 *   --workers <n>                            số cảnh quay cùng lúc (mặc định 8)
 * Cần ffmpeg trong PATH. Kịch bản: shots.ts. Không gọi dịch vụ nào, không tải gì.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from '@playwright/test';
import { createServer } from 'vite';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const out = join(root, 'node_modules/.trailer');
const arg = (n: string): string | undefined => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const sheet = process.argv.includes('--sheet');
const only = arg('only');
const workers = Math.max(1, Number(arg('workers') ?? 8));
mkdirSync(out, { recursive: true });

const done = async (p: ChildProcess, name: string): Promise<void> => {
  let err = '';
  p.stderr?.on('data', (d: Buffer) => { err = (err + d.toString()).slice(-2000); });
  const [code] = (await once(p, 'close')) as [number];
  if (code !== 0) throw new Error(`${name}: ffmpeg ${code}\n${err}`);
};
const ffmpeg = (args: string[]): ChildProcess => spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: ['pipe', 'ignore', 'pipe'] });

const server = await createServer({ root, configFile: join(root, 'vite.config.ts'), logLevel: 'error', cacheDir: join(root, 'node_modules/.vite-trailer'), server: { port: 5219, strictPort: false, hmr: false, watch: null } });
await server.listen();
const url = `${server.resolvedUrls?.local[0] ?? 'http://localhost:5219/'}tools/trailer/page.html?gfx=rig`;
const browser: Browser = await chromium.launch();
const newPage = async (): Promise<Page> => {
  const page = await browser.newPage();
  page.setDefaultTimeout(120_000);
  page.on('pageerror', (e) => { console.error(`page: ${e.message}`); });
  page.on('console', (m) => { if (!m.text().startsWith('Canvas2D') && (m.type() === 'warning' || m.type() === 'error')) console.warn(`page: ${m.text()}`); });
  await page.goto(url);
  await page.waitForFunction('!!window.trailer');
  return page;
};

try {
  const first = await newPage();
  const shots = await first.evaluate(() => window.trailer.shots);
  const file = (id: string): string => join(out, `${id}.mp4`);
  const queue = shots.filter((s) => (only ? s.id.includes(only) : true) || (!sheet && !existsSync(file(s.id))));
  const stills = queue.map((s) => s.id);
  if (!sheet) queue.sort((a, b) => b.frames - a.frames); // cảnh dài quay trước để không ai phải đợi cuối hàng
  let next = 0;
  const work = async (page: Page): Promise<void> => {
    for (let s = queue[next++]; s; s = queue[next++]) {
      const { id, frames } = s;
      await page.evaluate((x) => window.trailer.open(x), id);
      if (sheet) {
        for (const [k, at] of [0.2, 0.55, 0.92].entries()) writeFileSync(join(out, `still_${id}_${k}.png`), Buffer.from(await page.evaluate((n) => window.trailer.frame(n), Math.floor(frames * at)), 'base64'));
        continue;
      }
      const enc = ffmpeg(['-f', 'image2pipe', '-c:v', 'png', '-framerate', '60', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-threads', '2',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', file(id)]);
      const end = done(enc, id);
      for (let i = 0; i < frames; i++) if (!enc.stdin?.write(Buffer.from(await page.evaluate(() => window.trailer.frame()), 'base64'))) await Promise.race([once(enc.stdin as NonNullable<typeof enc.stdin>, 'drain'), end]);
      enc.stdin?.end();
      await end;
      console.log(`${id}  ${frames} khung`);
    }
  };
  const pages = [first, ...(await Promise.all(Array.from({ length: Math.min(workers, queue.length) - 1 }, newPage)))];
  const sound = sheet ? null : newPage().then((p) => p.evaluate(() => window.trailer.sound()));
  await Promise.all(pages.map(work));
  if (sheet) {
    const files = stills.flatMap((id) => [0, 1, 2].map((k) => join(out, `still_${id}_${k}.png`)));
    const list = join(out, 'stills.txt');
    writeFileSync(list, files.map((f) => `file '${f.replaceAll('\\', '/')}'`).join('\n'));
    await done(ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-vf', `scale=640:-1:flags=area,tile=3x${stills.length}`, '-frames:v', '1', join(out, 'sheet.png')]), 'sheet');
    for (const f of files) rmSync(f);
    console.log(join(out, 'sheet.png'));
  } else {
    writeFileSync(join(out, 'sound.f32'), Buffer.from((await sound) as string, 'base64'));
    const list = join(out, 'list.txt');
    writeFileSync(list, shots.map((s) => `file '${file(s.id).replaceAll('\\', '/')}'`).join('\n'));
    const mp4 = join(out, 'hus_paradox_trailer.mp4');
    await done(ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', join(out, 'sound.f32'), '-c:v', 'copy', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', mp4]), 'ghép');
    console.log(mp4);
  }
} finally {
  await browser.close();
  await server.close();
}
