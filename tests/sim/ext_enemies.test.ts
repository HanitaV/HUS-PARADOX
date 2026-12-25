import { describe, expect, it } from 'vitest';
import type { Sim, SimEvent, SimSnapshot } from '../../src/contract/sim';
import { Btn, ent, run } from './util';
import { botPlay, custom, find, wave } from './ext_util';

const cx = (e: { x: number; w: number }): number => e.x + e.w / 2;
const lab = (defId: string, o = {}, members = ['son'], count = 1): Sim => custom({ template: 'hall', screens: 1, objective: { type: 'survive', seconds: 600 }, waves: [wave(defId, count)], ...o }, members);
/** Người chơi: đứng yên / đi qua lại / nhảy liên tục. */
const PATTERNS: Record<string, (i: number) => number> = {
  still: () => 0,
  pace: (i) => (i % 160 < 80 ? Btn.Right : Btn.Left),
  hop: (i) => (i % 50 < 14 ? Btn.Jump : 0) | (i % 240 < 120 ? Btn.Right : Btn.Left),
};

describe('mọi đòn đều báo trước', () => {
  it.each(['enemy.hang_phu', 'enemy.mau_lap', 'mini.tiep_tuyen', 'mini.khu_gauss', 'mini.thien_lech'])('%s: không cú trúng nào thiếu cảnh báo ≥ 24 tick', (defId) => {
    let hits = 0;
    for (const [name, input] of Object.entries(PATTERNS)) for (const template of ['hall', 'arena']) {
      const s = lab(defId, { template });
      let last = -999;
      for (let i = 0; i < 2400 && !s.result(); i++) {
        s.step([input(i)]);
        for (const e of s.drainEvents()) {
          // Hàng nền sắp trở lại (sig.safe) không phải cảnh báo nguy hiểm
          if (e.type === 'telegraph' && e.signal !== 'sig.safe') last = i;
          if (e.type === 'hit') { hits++; expect(i - last, `${name} ${template} ${e.moveId}`).toBeGreaterThanOrEqual(24); }
        }
      }
    }
    expect(hits).toBeGreaterThan(3);
  });
});

describe('Hàng phụ', () => {
  it('mỗi lúc đi một trục, đổi trục sau mỗi đòn và vẽ trục mới trước', () => {
    const s = lab('enemy.hang_phu');
    const seq: string[] = [];
    let prev = s.snapshot().entities.find((e) => e.kind === 'enemy');
    let turns = 0;
    for (let i = 0; i < 1500; i++) {
      s.step([PATTERNS['pace']!(i)]);
      const e = s.snapshot().entities.find((x) => x.kind === 'enemy');
      for (const v of s.drainEvents()) if (v.type === 'cue' && v.cueId === 'cue.sim.axis_shift') turns++;
      if (e && prev && e.state === 'run' && prev.state === 'run') expect(Math.min(Math.abs(e.x - prev.x), Math.abs(e.y - prev.y))).toBeLessThan(0.01);
      const m = e && /move:(move\.hang_phu\.\w+):startup/.exec(e.state)?.[1];
      if (m && e!.stateTick === 1) seq.push(m);
      prev = e;
    }
    expect(seq.length).toBeGreaterThan(3);
    for (let i = 1; i < seq.length; i++) expect(seq[i]).not.toBe(seq[i - 1]);
    expect(turns).toBeGreaterThanOrEqual(seq.length - 1);
  });
});

describe('Mẫu lặp', () => {
  it('nhân bản tới 2 bản sao, bản gốc có dấu riêng; hạ bản gốc thì bản sao tan hết', () => {
    const s = lab('enemy.mau_lap', { objective: { type: 'defeat' } }, ['an']); // survive sẽ gọi thêm đợt mới
    let v: SimSnapshot = s.snapshot();
    for (let i = 0; i < 1500 && find(s, 'enemy.mau_lap').length < 3; i++) s.step([i % 60 < 30 ? Btn.Guard : 0]);
    v = s.snapshot();
    const all = v.entities.filter((e) => e.defId === 'enemy.mau_lap');
    expect(all).toHaveLength(3);
    const orig = all.sort((a, b) => b.maxHp! - a.maxHp!)[0]!;
    const copies = all.filter((e) => e.id !== orig.id);
    for (const c of copies) { expect(c.h).toBeLessThan(orig.h); expect(c.signal).not.toBe('sig.objective'); }
    // Đánh tới khi bản gốc gục
    const ko: number[] = [];
    let after = -1;
    for (let i = 0; i < 3000 && after < 0; i++) {
      const o = s.snapshot().entities.find((e) => e.id === orig.id)!;
      const p = ent(s, 0);
      const dx = cx(o) - cx(p);
      s.step([Math.abs(dx) > 26 ? (dx < 0 ? Btn.Left : Btn.Right) : (dx < 0 ? Btn.Left : Btn.Right) | (i % 2 ? Btn.Attack : 0)]);
      for (const e of s.drainEvents()) if (e.type === 'ko') { ko.push(e.entityId); if (e.entityId === orig.id) after = i; }
    }
    expect(ko).toContain(orig.id);
    run(s, 40);
    expect(find(s, 'enemy.mau_lap')).toHaveLength(0);
  });
  it('bản sao đánh lặp lại theo nhịp đều sau bản gốc', () => {
    const s = lab('enemy.mau_lap');
    const at: { id: number; i: number; big: boolean }[] = [];
    for (let i = 0; i < 1800; i++) {
      s.step([0]);
      for (const e of find(s, 'enemy.mau_lap')) if (/:startup$/.test(e.state) && e.stateTick === 0 && at[at.length - 1]?.id !== e.id) at.push({ id: e.id, i, big: e.h > 22 });
    }
    const k = at.findIndex((a, j) => a.big && at[j + 1] && !at[j + 1]!.big && at[j + 2] && !at[j + 2]!.big);
    expect(k).toBeGreaterThanOrEqual(0);
    const d1 = at[k + 1]!.i - at[k]!.i;
    const d2 = at[k + 2]!.i - at[k + 1]!.i;
    expect(d1).toBeGreaterThanOrEqual(40);
    expect(Math.abs(d1 - d2)).toBeLessThanOrEqual(12); // lệch chỉ do hitstop
  });
});

describe('Tiếp Tuyến', () => {
  it('vẽ nét đứt đi qua người chơi, lao đúng theo nét, gõ rồi đổi hướng, hết chuỗi thì nghỉ', () => {
    const s = lab('mini.tiep_tuyen', { screens: 2 });
    let lines = 0;
    let knocks = 0;
    let rest = 0;
    const seen = new Set<number>();
    for (let i = 0; i < 1500; i++) {
      s.step([PATTERNS['pace']!(i)]);
      const v = s.snapshot();
      for (const t of v.telegraphs) {
        if (t.shape !== 'line') continue;
        const b = v.entities.find((e) => e.defId === 'mini.tiep_tuyen')!;
        if (!seen.has(t.id)) {
          seen.add(t.id);
          lines++;
          expect(t.style).toBe('dashed');
          expect(t.ticksTotal).toBeGreaterThanOrEqual(40);
          const p = ent(s, 0);
          expect(Math.min(t.x, t.x2!) - 30).toBeLessThan(cx(p));
          expect(Math.max(t.x, t.x2!) + 30).toBeGreaterThan(cx(p));
        }
        if (t.ticksLeft === 0 && /active/.test(b.state)) { // thân luôn nằm trên nét
          const k = (cx(b) - t.x) / (t.x2! - t.x || 1);
          expect(Math.abs(t.y + (t.y2! - t.y) * k - (b.y + b.h / 2))).toBeLessThan(16);
        }
      }
      if (v.entities.find((e) => e.defId === 'mini.tiep_tuyen')?.state === 'rest') rest++;
      for (const e of s.drainEvents()) if (e.type === 'cue' && e.cueId === 'cue.sim.knock') knocks++;
    }
    expect(lines).toBeGreaterThan(3);
    expect(knocks).toBeGreaterThan(0);
    expect(rest).toBeGreaterThan(60);
  });
});

describe('Khử Gauss', () => {
  it('từng hàng nền biến mất sau khi báo, rồi trở lại đủ; hạ nó thì nền về ngay', () => {
    const s = lab('mini.khu_gauss');
    const full = s.snapshot().room.platforms.length;
    let hatch = -1;
    let gone = 0;
    let back = 0;
    let n = full;
    for (let i = 0; i < 3000; i++) {
      s.step([0]);
      const v = s.snapshot();
      for (const e of s.drainEvents()) if (e.type === 'telegraph' && e.signal === 'sig.zone' && e.sourceDefId === 'mini.khu_gauss') hatch = i;
      const k = v.room.platforms.length;
      if (k < n) { gone++; expect(i - hatch).toBeGreaterThanOrEqual(60); expect(new Set(v.room.platforms.map((p) => p.y)).size).toBeLessThan(2 + 1); }
      if (k > n) back++;
      n = k;
    }
    expect(gone).toBeGreaterThan(1);
    expect(back).toBeGreaterThan(1);
    const t = custom({ template: 'hall', screens: 1, waves: [wave('mini.khu_gauss')] }, ['an', 'son']);
    expect(botPlay(t, 200)?.outcome).toBe('win');
    expect(t.snapshot().room.platforms).toHaveLength(full);
  });
  it('hàng sàn quét sát đất: nhảy là qua', () => {
    const s = lab('mini.khu_gauss', { template: 'corridor' }, ['an']);
    let hits = 0;
    for (let i = 0; i < 2400; i++) {
      const t = s.snapshot().telegraphs.find((x) => x.signal === 'sig.unblockable');
      const p = ent(s, 0);
      const b = find(s, 'mini.khu_gauss')[0];
      // Giữ khoảng với quái, nhảy khi dải còn 8 tick
      s.step([(t && t.ticksLeft <= 9 && p.state !== 'fall' ? Btn.Jump : 0) | (b && Math.abs(cx(b) - cx(p)) < 90 ? (cx(b) > cx(p) ? Btn.Left : Btn.Right) : 0)]);
      for (const e of s.drainEvents()) if (e.type === 'hit' && e.moveId === 'mini.khu_gauss.band') hits++;
    }
    expect(hits).toBe(0);
  });
});

describe('Thiên Lệch', () => {
  it('ô nơi đứng lâu nhất luôn chuyển sig.certain; ô có xác suất hiển thị; vùng hụt tự tắt', () => {
    const s = lab('mini.thien_lech', { template: 'corridor' });
    let casts = 0;
    let sure = 0;
    let stood = -9;
    for (let i = 0; i < 1500; i++) {
      s.step([0]);
      const v = s.snapshot();
      const p = ent(s, 0);
      const under = (t: { x: number; w?: number }): boolean => t.x < p.x + p.w && t.x + t.w! > p.x;
      if (v.telegraphs.some((t) => t.signal === 'sig.probable' && t.probability! >= 0.6 && under(t))) stood = i;
      // Đứng yên trong ô đậm nhất thì ô đó phải thành sig.certain
      if (i - stood === 1 && v.telegraphs.length) { sure++; expect(v.telegraphs.some((t) => t.signal === 'sig.certain' && under(t))).toBe(true); }
      const prob = v.telegraphs.filter((t) => t.signal === 'sig.probable' && t.ticksLeft === 80);
      if (prob.length) { casts++; expect(prob).toHaveLength(5); for (const t of prob) expect(t.probability).toBeGreaterThan(0); }
      
    }
    expect(casts).toBeGreaterThan(1);
    expect(sure).toBeGreaterThan(1);
  });
  it.each(['an', 'son', 'linh', 'quang'])('%s thấy sig.certain rồi đi bộ ra khỏi ô là an toàn: không RNG nào ép trúng', (who) => {
    const s = lab('mini.thien_lech', { template: 'corridor', screens: 2 }, [who]);
    let hits = 0;
    let certain = 0;
    const ev: SimEvent[] = [];
    for (let i = 0; i < 2400 && !s.result(); i++) {
      const v = s.snapshot();
      const p = ent(s, 0);
      const bad = v.telegraphs.filter((t) => t.signal === 'sig.certain');
      certain += bad.length ? 1 : 0;
      const safe = (x: number): boolean => bad.every((t) => x + 9 < t.x || x - 9 > t.x + t.w!);
      let go = 0;
      if (!safe(cx(p))) for (let d = 0; d < 300 && !go; d += 4) { if (safe(cx(p) + d) && cx(p) + d < v.room.w - 10) go = Btn.Right; else if (safe(cx(p) - d) && cx(p) - d > 10) go = Btn.Left; }
      s.step([go]);
      ev.push(...s.drainEvents());
    }
    hits = ev.filter((e) => e.type === 'hit' && e.moveId === 'mini.thien_lech.zone').length;
    expect(certain).toBeGreaterThan(60);
    expect(hits).toBe(0);
  });
});
