/** Dò 200 bộ (2 dụng cụ + 5 nâng cấp) × 3 phòng: lỗi số học, treo, thắng quá nhanh, và tổ hợp mạnh bất thường. */
import { expect, it } from 'vitest';
import { makeStoryBot } from '../../src/sim';
import { ToolBtn } from '../../src/contract/sim';
import { db, story } from './util';

const ROOMS = ['room.a.hanh_lang_kho', 'room.a.kho_diem', 'room.a1.xs_xe_sach'] as const;
const SETS = 200;
const LIMIT = 120;
const ids = (file: string, key: string): string[] => (db.files[file] as Record<string, { id: string; status?: string }[]>)[key]!.filter((u) => !u.status || u.status === 'implemented').map((u) => u.id);
const UPS = ids('content/combat/upgrades.json', 'upgrades');
const TOOLS = ids('content/combat/tools.json', 'tools');
function picker(seed: number): (n: number) => number {
  let x = seed >>> 0;
  return (n) => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return Math.floor((x / 2 ** 32) * n); };
}

it.each(ROOMS)('%s: 200 bộ dụng cụ + nâng cấp không NaN, không treo, không xong dưới 3 giây', (room) => {
  const rows: { t: number; set: string[]; win: boolean }[] = [];
  const used = new Set<string>();
  for (let k = 0; k < SETS; k++) {
    const r = picker(k * 7919 + 11);
    for (let i = 0; i < 8; i++) r(2);
    const draw = (from: string[], n: number): string[] => { const pool = [...from]; return Array.from({ length: n }, () => pool.splice(r(pool.length), 1)[0]!); };
    const tools = draw(TOOLS, 2);
    const upgrades = draw(UPS, 5);
    tools.forEach((t) => used.add(t));
    const tag = `${room} #${k} ${tools} ${upgrades}`;
    const s = story(room, ['an', 'son'], { seed: (k % 5) + 1, upgrades, tools, storyFlags: { 'pro.folded': true } });
    const bot = makeStoryBot();
    let most = 0;
    for (let i = 0; i < LIMIT * 60 && !s.result(); i++) {
      // Bot không biết dụng cụ: cứ hồi xong là bấm, thỉnh thoảng đổi ô
      const tap = i % 24 === 0 ? ToolBtn.Tool : i % 24 === 12 && (s.snapshot().tools?.slots[s.snapshot().tools!.selected]?.cd ?? 0) > 0 ? ToolBtn.ToolSwap : 0;
      s.step([bot(s.snapshot()) | tap]);
      const ev = s.drainEvents();
      most = Math.max(most, ev.length);
      for (const e of ev) if (e.type === 'hit' && !(e.damage >= 0 && Number.isFinite(e.damage))) throw new Error(`${tag}: damage ${e.damage}`);
      if (i % 20 === 0) for (const e of s.snapshot().entities) if (!Number.isFinite(e.x + e.y + e.w + (e.hp ?? 0) + (e.meter ?? 0)) || (e.hp ?? 0) < 0) throw new Error(`${tag}: ${e.defId} ${e.x},${e.y},${e.hp}`);
    }
    expect(most, tag).toBeLessThan(200);
    expect(s.result(), tag).not.toBeNull();
    expect(s.tick / 60, tag).toBeGreaterThan(3);
    rows.push({ t: s.tick / 60, set: [...tools, ...upgrades], win: s.result()?.outcome !== 'lose' });
  }
  expect(used.size).toBe(16);
  const won = rows.filter((x) => x.win).sort((a, b) => a.t - b.t);
  const med = won[Math.floor(won.length / 2)]!.t;
  const wild = won.filter((x) => x.t < med * 0.35);
  // Mỗi dụng cụ: trung vị thời gian của các bộ có nó so với trung vị chung
  const per = TOOLS.map((t) => { const v = won.filter((x) => x.set.includes(t)).map((x) => x.t); return [t.slice(5), +(v[Math.floor(v.length / 2)]! / med).toFixed(2)] as const; }).sort((a, b) => a[1] - b[1]);
  console.log(`[tool combo] ${room}: thắng ${won.length}/${SETS}, trung vị ${med.toFixed(1)} s, nhanh nhất ${won[0]!.t.toFixed(1)} s (${won[0]!.set.join(', ')}); dưới 35% trung vị: ${wild.length}${wild.map((x) => `\n   ${x.t.toFixed(1)} s ${x.set.join(', ')}`).join('')}\n   ${per.map((p) => p.join(' ')).join(' | ')}`);
}, 180_000);
