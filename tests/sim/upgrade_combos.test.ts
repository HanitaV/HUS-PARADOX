/** Dò ngẫu nhiên có seed: 200 bộ 5 món nâng cấp × 3 phòng. Tìm lỗi số học và vòng lặp, không phải bằng chứng cân bằng. */
import { expect, it } from 'vitest';
import { makeStoryBot } from '../../src/sim';
import { db, story } from './util';

const ROOMS = ['room.a.hanh_lang_kho', 'room.a.kho_diem', 'room.a1.xs_xe_sach'] as const;
const SETS = 200;
const LIMIT = 120; // giây mô phỏng cho mỗi phòng
const IDS = (db.files['content/combat/upgrades.json'] as { upgrades: { id: string; status: string }[] }).upgrades.filter((u) => u.status === 'implemented').map((u) => u.id);

/** LCG riêng của test, để bộ đồ không đổi khi sim đổi. */
function picker(seed: number): (n: number) => number {
  let x = seed >>> 0;
  return (n) => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return Math.floor((x / 2 ** 32) * n); };
}
const pick = (seed: number): string[] => {
  const r = picker(seed * 7919 + 1);
  for (let i = 0; i < 8; i++) r(2);
  const pool = [...IDS];
  return Array.from({ length: 5 }, () => pool.splice(r(pool.length), 1)[0]!);
};

it.each(ROOMS)('%s: 200 bộ 5 món không NaN, không sát thương âm, không treo, không thắng dưới 3 giây', (room) => {
  const rows: { t: number; up: string[]; win: boolean }[] = [];
  for (let k = 0; k < SETS; k++) {
    const up = pick(k);
    expect(new Set(up).size).toBe(5);
    const tag = `${room} #${k} ${up}`;
    const s = story(room, ['an', 'son'], { seed: (k % 5) + 1, upgrades: up, storyFlags: { 'pro.folded': true } });
    const bot = makeStoryBot();
    let most = 0;
    for (let i = 0; i < LIMIT * 60 && !s.result(); i++) {
      s.step([bot(s.snapshot())]);
      const ev = s.drainEvents();
      most = Math.max(most, ev.length);
      for (const e of ev) if (e.type === 'hit' && !(e.damage >= 0 && Number.isFinite(e.damage))) throw new Error(`${tag}: damage ${e.damage}`);
      if (i % 20 === 0) for (const e of s.snapshot().entities) if (!Number.isFinite(e.x + e.y + (e.hp ?? 0) + (e.maxHp ?? 0) + (e.meter ?? 0)) || (e.hp ?? 0) < 0) throw new Error(`${tag}: ${e.defId} ${e.x},${e.y},${e.hp}`);
    }
    expect(most, tag).toBeLessThan(200); // chuỗi phản ứng không nổ dây chuyền trong một tick
    expect(s.result(), tag).not.toBeNull();
    expect(s.tick / 60, tag).toBeGreaterThan(3);
    rows.push({ t: s.tick / 60, up, win: s.result()?.outcome !== 'lose' });
  }
  const won = rows.filter((r) => r.win).sort((a, b) => a.t - b.t);
  const med = won[Math.floor(won.length / 2)]!.t;
  const wild = won.filter((r) => r.t < med * 0.35);
  console.log(`[combo] ${room}: thắng ${won.length}/${SETS}, trung vị ${med.toFixed(1)} s, nhanh nhất ${won[0]!.t.toFixed(1)} s (${won[0]!.up.join(', ')}); dưới 35% trung vị: ${wild.length}`);
}, 120_000);
