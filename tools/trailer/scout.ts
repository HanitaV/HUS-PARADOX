/**
 * Tìm đoạn đáng quay: cho bot chơi một phòng rồi in các mốc (tuyệt kỹ, đổi người, đổi pha, đỡ đúng lúc) và cửa sổ dày đòn nhất.
 *   npx tsx tools/trailer/scout.ts <phòng> <đấu sĩ,đấu sĩ> [đối thủ,đối thủ] [--seed 1..n] [--ticks 3600] [--window 120]
 */
import type { SimConfig } from '../../src/contract/sim';
import { createSim, makeStoryBot } from '../../src/sim/index';
import { readContentDb } from '../lib/read-content';

const args = process.argv.slice(2);
const opt = (n: string, d: number): number => { const i = args.indexOf(`--${n}`); return i < 0 ? d : Number(args[i + 1]); };
const [roomId = '', a = 'an', b] = args.filter((x, i) => !x.startsWith('--') && !args[i - 1]?.startsWith('--'));
const db = readContentDb(process.cwd());
const window = opt('window', 120);
for (let seed = 1; seed <= opt('seed', 3); seed++) {
  const config: SimConfig = b
    ? { mode: 'duel', seed, roomId, teams: [{ control: 'ai', members: a.split(',') }, { control: 'ai', members: b.split(',') }] }
    : { mode: 'story', seed, roomId, teams: [{ control: 'p1', members: a.split(',') }] };
  const sim = createSim(config, db);
  const think = makeStoryBot();
  const marks: string[] = [];
  const hits: number[] = [];
  while (!sim.result() && sim.tick < opt('ticks', 3600)) {
    sim.step([b ? 0 : think(sim.snapshot()), 0]);
    for (const e of sim.drainEvents()) {
      if (e.type === 'hit' && !e.blocked) hits.push(e.tick);
      if (e.type === 'ultimate' || e.type === 'assist') marks.push(`${e.tick}:${e.type}:${e.defId}`);
      if (e.type === 'tag') marks.push(`${e.tick}:tag:${e.from}>${e.to}`);
      if (e.type === 'phase' || e.type === 'parry' || e.type === 'reaction') marks.push(`${e.tick}:${e.type}`);
      if (e.type === 'ko') marks.push(`${e.tick}:ko:${e.defId}`);
    }
  }
  const best = hits.map((t) => [t, hits.filter((x) => x >= t && x < t + window).length] as const).sort((x, y) => y[1] - x[1]).filter((x, i, l) => l.findIndex((y) => Math.abs(y[0] - x[0]) < window) === i).slice(0, 4);
  console.log(`seed ${seed} end ${sim.tick} ${sim.result()?.outcome ?? '-'} | dày nhất ${best.map(([t, n]) => `${t}(${n})`).join(' ')}\n   ${marks.join(' ')}`);
}
