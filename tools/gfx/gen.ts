/**
 * npm run gfx:gen [-- <tên>...] [--check]
 * Sinh lại rig/shape từ script của đợt thiết kế. Không tên = tất cả. --check: sinh ra thư mục tạm rồi so với assets/gfx, không ghi vào repo.
 * Hình người qua hai bước: script nền, rồi chuỗi STYLE (kiểu D) theo đúng thứ tự khai. Sinh bất kỳ người nào cũng chạy lại chuỗi ấy.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listFiles } from '../lib/read-content';
import { ROOT } from './scan';

const SCRIPTS: Readonly<Record<string, string>> = {
  an: 'actors/an_quang/an.ts', quang: 'actors/an_quang/quang.ts', linh: 'actors/linh.mts', son: 'actors/son.mts', dat: 'actors/dat/dat.ts', quyen: 'actors/khep/quyen.mts', lang: 'actors/khep/lang.mts', huan: 'actors/khep/huan.mts',
  minh: 'actors/khoa/minh.mts', vy: 'actors/khoa/vy.mts', duong: 'actors/khoa/duong.mts', lam: 'actors/khoa/lam.mts', phong: 'actors/khoa/phong.mts',
  npc: 'people/npc.mts', cast: 'people/cast.mts',
  enemies: 'enemies/beasts/all.mjs', signals: 'enemies/signals.mjs',
  tiles: 'tiles/calm.mjs', scenery: 'tiles/scenery.mjs', motion: 'tiles/motion.mjs', t5: 'tiles/t5.mjs',
  items: 'things/items.mjs', 'props-common': 'things/common.mjs', 'props-story': 'things/story.mjs', 'props-boss': 'things/boss.mjs', 'props-objects': 'things/objects.mjs', held: 'things/held.mjs', 'held-story': 'props/story.mjs',
  'boss-gt': 'bosses/gt.ts', 'boss-ds': 'bosses/ds.ts', 'boss-xs': 'bosses/xs.ts', 'boss-tcc': 'bosses/tcc.ts',
  rieng: 'rieng/gen.mjs', skills: 'skills/icons.mts',
};
/** Chạy sau các script nền. an-d trước (đấu sĩ khách dựng từ rig của An), icons cuối (cắt mặt từ rig đấu sĩ). */
const STYLE: Readonly<Record<string, string>> = { 'an-d': 'an-d.mjs', 'sync-d': 'sync-d.mjs', 'guests-d': 'guests-d.mjs', 'alive-d': 'alive-d.mjs', 'dialogue-d': 'dialogue-d.mjs', icons: 'icons.mts' };
const isPerson = (n: string): boolean => /^(actors|people)\//.test(SCRIPTS[n] ?? '') || n in STYLE;
const args = process.argv.slice(2);
const check = args.includes('--check');
const names = args.filter((a) => !a.startsWith('--'));
const known = { ...SCRIPTS, ...STYLE };
const odd = names.filter((n) => !known[n]);
if (odd.length) { console.error(`unknown generator ${odd.join(', ')}. Known: ${Object.keys(known).join(', ')}`); process.exit(2); }
const base = names.length ? names.filter((n) => n in SCRIPTS) : Object.keys(SCRIPTS);
const plan = [...base, ...(!names.length || names.some(isPerson) ? Object.keys(STYLE) : [])];

const out = check ? mkdtempSync(join(tmpdir(), 'gfx-gen-')) : ROOT;
for (const d of ['rigs/actor', 'rigs/cast', 'rigs/enemy', 'rigs/signal', 'rigs/scenery', 'rigs/prop', 'shapes']) mkdirSync(join(out, 'assets/gfx', d), { recursive: true });
let bad = 0;
for (const n of plan) {
  const r = spawnSync(process.execPath, ['--import', 'tsx', join(ROOT, 'tools/gfx', known[n] as string)], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, GFX_OUT: out } });
  console.log(`${r.status === 0 ? 'ok   ' : 'FAIL '} ${n}`);
  if (r.status !== 0) { bad++; console.error(r.stderr.split('\n').map((l) => l.slice(0, 300)).join('\n')); }
}
if (check) {
  const text = (p: string): string => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
  const made = listFiles(out, 'assets/gfx', () => true);
  const differ = made.filter((f) => !existsSync(join(ROOT, f)) || text(join(ROOT, f)) !== text(join(out, f)));
  for (const f of differ) console.log(`differs: ${f}`);
  console.log(`${made.length} files generated, ${differ.length} differ from the repo`);
  bad += differ.length;
  rmSync(out, { recursive: true, force: true });
}
process.exitCode = bad ? 1 : 0;
