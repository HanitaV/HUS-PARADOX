import os from 'node:os';
import { expect, it } from 'vitest';
import { close, duel, ent, run } from './util';
import type { SimEvent } from '../../src/contract/sim';

const PAIRS = [['an', 'quang'], ['an', 'linh'], ['an', 'son'], ['quang', 'linh'], ['quang', 'son'], ['linh', 'son']];

it('AI vs AI 120 s: không treo, không NaN, có né/đỡ/đổi người', () => {
  const seen = new Set<string>();
  const wins: Record<string, number> = {};
  const n: Record<string, number> = {};
  const why: Record<string, number> = {};
  let ticks = 0;
  for (const a of PAIRS) for (const b of PAIRS) {
    if (a === b) continue;
    const s = duel(a, b, { seed: 11, control: ['ai', 'ai'] });
    for (let i = 0; i < 7200 && !s.result(); i++) {
      s.step([]);
      for (const e of s.drainEvents()) seen.add(e.type === 'tag' ? `tag:${e.variant}` : e.type === 'hit' ? `hit:${e.blocked}` : e.type);
      if (i % 120 === 0) for (const e of s.snapshot().entities) expect(Number.isFinite(e.x + e.y + (e.hp ?? 0))).toBe(true);
    }
    const r = s.result()!;
    expect(r).not.toBeNull();
    ticks += r.ticks;
    why[r.reason] = (why[r.reason] ?? 0) + 1;
    for (const [t, i] of [[a, 0], [b, 1]] as const) for (const f of t) { n[f] = (n[f] ?? 0) + 1; if (r.winnerTeam === i) wins[f] = (wins[f] ?? 0) + 1; }
  }
  for (const k of ['parry', 'dodge', 'hit:true', 'hit:false', 'tag:normal', 'assist', 'ultimate', 'reaction', 'ko', 'tag:forced', 'tag:emergency']) expect([...seen], k).toContain(k);
  console.log('[AI vs AI] win rate', Object.fromEntries(Object.keys(n).map((k) => [k, `${wins[k] ?? 0}/${n[k]}`])), why, 'avg s', (ticks / 30 / 60).toFixed(1));
});

it('đo step() (số đo, không phải ngưỡng thiết kế)', () => {
  // Chỉ đo khi trận còn đang diễn ra; hết trận thì mở trận mới
  const mk = (seed: number) => duel(['an', 'linh'], ['quang', 'son'], { control: ['ai', 'ai'], seed });
  let s = mk(1);
  run(s, 600);
  const us: number[] = [];
  for (let seed = 2; us.length < 12000; ) {
    if (s.result()) s = mk(seed++);
    const t = process.hrtime.bigint();
    s.step([]);
    us.push(Number(process.hrtime.bigint() - t) / 1000);
    s.drainEvents();
  }
  us.sort((a, b) => a - b);
  const avg = us.reduce((a, b) => a + b, 0) / us.length;
  const t2 = process.hrtime.bigint();
  for (let i = 0; i < 2000; i++) s.hash();
  const hus = Number(process.hrtime.bigint() - t2) / 1000 / 2000;
  console.log(`[perf] step avg ${avg.toFixed(1)} us, p99 ${us[Math.floor(us.length * 0.99)]!.toFixed(1)} us, n=${us.length}, hash ${hus.toFixed(1)} us | ${os.cpus()[0]?.model} x${os.cpus().length}, ${(os.totalmem() / 2 ** 30).toFixed(0)} GB, ${os.type()} ${os.release()}, node ${process.version}`);
  expect(avg).toBeLessThan(4000); // chỉ chặn hồi quy thảm hoạ
});

it('AI hạ được người đứng yên trong 40 giây, mọi đội', () => {
  for (const a of PAIRS) for (let seed = 1; seed <= 5; seed++) {
    const s = duel(a, ['an', 'son'], { seed, control: ['ai', 'p2'] });
    let ko = 0;
    for (let i = 0; i < 2400 && !ko; i++) { s.step([0, 0]); if (s.drainEvents().some((e) => e.type === 'ko' && e.team === 1)) ko = s.tick; }
    expect(ko, `${a} #${seed}`).toBeGreaterThan(0);
  }
});

it('AI chơi Linh: đặt vùng rồi kích nổ, và có trúng', () => {
  let place = 0;
  const hits: SimEvent[] = [];
  for (let seed = 1; seed <= 6; seed++) {
    const s = duel(['linh', 'son'], ['an', 'quang'], { seed, control: ['ai', 'ai'] });
    for (let i = 0; i < 7200 && !s.result(); i++) {
      s.step([]);
      for (const e of s.drainEvents()) {
        if (e.type === 'cue' && e.cueId === 'cue.sim.zone_place') place++;
        if (e.type === 'hit' && e.moveId === 'move.linh.skill2') hits.push(e);
      }
    }
  }
  expect(place).toBeGreaterThan(12);
  expect(hits.length).toBeGreaterThan(12);
});

it('AI có nhịp nghỉ đọc được: sau chuỗi đòn thường có ít nhất 20 tick không vung', () => {
  let rests = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const s = duel(['an', 'son'], ['son', 'an'], { seed, control: ['ai', 'p2'] });
    close(s);
    let calm = 0;
    for (let i = 0; i < 900 && !s.result(); i++) {
      s.step([0, 0]);
      if (ent(s, 0).state.startsWith('move:')) { if (calm >= 20) rests++; calm = 0; } else calm++;
    }
  }
  expect(rests).toBeGreaterThanOrEqual(12); // trung bình ít nhất hai nhịp trong 15 giây
});
