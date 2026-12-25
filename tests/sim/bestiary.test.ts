/** Quái của khu rộng (docs/design/bestiary.md, src/sim/ext/beasts_*.ts): báo trước, đọc được, tránh được, không khóa choáng, tất định, và không đụng phòng cũ. */
import { describe, expect, it } from 'vitest';
import { createSim, loadDefs, makeStoryBot } from '../../src/sim';
import type { ContentDb } from '../../src/contract/content';
import { type Difficulty, type EntityView, type Sim, type SimEvent, type SimSnapshot } from '../../src/contract/sim';
import type { ZoneFile } from '../../src/contract/zone';
import { Btn, db, ent, withRooms } from './util';
import { find, mk, wave } from './ext_util';

const FILE = 'content/combat/enemies_bestiary.json';
const data = db.files[FILE] as { enemies: Record<string, { params: Record<string, number> }>; moves: Record<string, unknown> };
const IDS = Object.keys(data.enemies);
const D = loadDefs(db).defs;
const cx = (e: { x: number; w: number }): number => e.x + e.w / 2;
const feet = (e: { y: number; h: number }): number => e.y + e.h;
/** Phòng phẳng, bất tận; đợt gồm các (loại, số con). */
function lab(list: [string, number][], o: { members?: string[]; difficulty?: Difficulty; seed?: number; template?: 'corridor' | 'hall'; screens?: number } = {}): Sim {
  const room = mk({ template: o.template ?? 'corridor', screens: o.screens ?? 1, objective: { type: 'survive', seconds: 900 }, waves: [{ at: 'start', enemies: list.map(([defId, count]) => wave(defId, count).enemies[0]!) }] });
  const s = createSim({ mode: 'story', seed: o.seed ?? 1, roomId: 'room.x', teams: [{ control: 'p1', members: o.members ?? ['son'] }], difficulty: o.difficulty }, withRooms([room]));
  s.step([0]); // đợt đầu xuất hiện ở tick 1
  return s;
}
const PACE = (i: number): number => (i % 160 < 80 ? Btn.Right : Btn.Left);
const HOP = (i: number): number => (i % 50 < 14 ? Btn.Jump : 0) | (i % 240 < 120 ? Btn.Right : Btn.Left);
const toward = (me: EntityView, x: number, near = 26): number => (Math.abs(x - cx(me)) > near ? (x < cx(me) ? Btn.Left : Btn.Right) : 0);
/** Đi tới và đánh `foe`. */
const chase = (me: EntityView, foe: EntityView, i: number): number => toward(me, cx(foe)) || ((cx(foe) - cx(me)) * me.facing < 0 ? (cx(foe) < cx(me) ? Btn.Left : Btn.Right) : i % 2 ? Btn.Attack : 0);
const mine = (v: SimSnapshot, id: number): boolean => v.teams[0]!.members.some((m) => m.entityId === id);

describe('dữ liệu', () => {
  it('đủ 12 quái thường và 2 trùm nhỏ, có tên, mô tả, màu; mọi con đều được rải vào khu', () => {
    expect(IDS.filter((k) => k.startsWith('enemy.'))).toHaveLength(12);
    expect(IDS.filter((k) => k.startsWith('mini.'))).toHaveLength(2);
    const pal = (db.files['content/art/palette.json'] as { colors: Record<string, unknown> }).colors;
    const used = new Set(Object.values(D.zones).flatMap((z) => z.enemies.flatMap((b) => b.pool.map((p) => p.defId))));
    for (const id of IDS) {
      expect(pal[D.enemies[id]!.colorKey], id).toBeTruthy();
      expect(used.has(id as never), id).toBe(true);
    }
  });
  it('mỗi khu có địch gồm 5–7 loại; dải đầu của khu mở màn không có trùm nhỏ', () => {
    for (const [p, f] of Object.entries(db.files)) for (const z of /^content\/zones\/[^_]/.test(p) ? ((f as Partial<ZoneFile>).zones ?? []) : []) {
      if (!z.enemies.length || z.id === 'zone.tut.khu') continue; // khu tập của màn hướng dẫn: chỉ một con để làm quen
      const kinds = new Set(z.enemies.flatMap((b) => b.pool.map((x) => x.defId)));
      expect(kinds.size, z.id).toBeGreaterThanOrEqual(5);
      expect(kinds.size, z.id).toBeLessThanOrEqual(7);
      expect(z.enemies[0]!.pool.some((x) => x.defId.startsWith('mini.')), z.id).toBe(false);
    }
  });
  // Phòng được thiết kế cho quái mới từ truyện đợt 3; thêm phòng thì ghi vào đây cho có chủ đích
  const USES = ['room.c1.so_lung', 'room.c1.so_lung_2', /* màn hướng dẫn: mỗi con tập báo đúng một loại vùng */ 'room.tut.vung', 'room.tut.may_rui'];
  it('phòng truyện không dùng quái mới, trừ phòng đã ghi tên', () => {
    for (const r of Object.values(D.rooms)) for (const w of r.waves ?? []) for (const e of w.enemies) if (!USES.includes(r.id)) expect(IDS, r.id).not.toContain(e.defId);
  });
  it('phòng cũ giữ nguyên hash khi có hay không có dữ liệu quái mới', () => {
    const files = { ...db.files };
    delete files[FILE];
    // Bỏ tệp quái thì khu trỏ vào khoảng không: bỏ luôn bảng địch của khu trong bản đối chứng (phòng thường không đọc tới)
    const old: ContentDb = { files };
    let n = 0;
    for (const r of Object.values(D.rooms)) {
      if (r.zone || r.id.startsWith('arena.') || USES.includes(r.id)) continue;
      for (const difficulty of ['normal', 'paradox'] as const) {
        const [a, b] = [db, old].map((using) => {
          const s = createSim({ mode: 'story', seed: 7, roomId: r.id, teams: [{ control: 'p1', members: ['an', 'son'] }], difficulty }, using);
          const bot = makeStoryBot();
          const h: number[] = [];
          for (let i = 0; i < 600 && !s.result(); i++) { s.step([bot(s.snapshot())]); if (i % 60 === 59) h.push(s.hash()); }
          return h;
        });
        expect(a, `${r.id} ${difficulty}`).toEqual(b);
        n++;
      }
    }
    expect(n).toBeGreaterThan(100);
  }, 120_000);
});

describe('luật công bằng', () => {
  /** Mỗi cú trúng phải có vùng báo đã hiện ≥ 24 tick, hoặc kẻ đánh đã lấy đà ≥ 24 tick. */
  it.each(IDS)('%s: mọi cú trúng đều báo trước ≥ 24 tick, cả ở mức cao nhất', (id) => {
    let hits = 0;
    for (const difficulty of ['normal', 'paradox'] as const) for (const input of [() => 0, PACE, HOP]) {
      const s = lab([[id, 1]], { difficulty });
      const born = new Map<number, number>();
      const wind = new Map<number, number>();
      for (let i = 0; i < 1800 && !s.result(); i++) {
        const live = s.snapshot().telegraphs.filter((t) => t.ticksLeft <= 1).map((t) => t.id);
        s.step([input(i)]);
        const v = s.snapshot();
        for (const t of v.telegraphs) if (!born.has(t.id)) born.set(t.id, i);
        for (const e of v.entities) if (/:startup$/.test(e.state)) wind.set(e.id, e.stateTick);
        for (const e of s.drainEvents()) if (e.type === 'hit' && mine(v, e.targetId)) {
          hits++;
          if (e.moveId.startsWith('beast.')) for (const t of live) expect(i - born.get(t)!, `${e.moveId} ${difficulty}`).toBeGreaterThanOrEqual(24);
          else expect(wind.get(e.attackerId) ?? 0, `${e.moveId} ${difficulty}`).toBeGreaterThanOrEqual(23);
        }
      }
    }
    expect(hits).toBeGreaterThan(2);
  });
  it.each(IDS)('%s: đứng yên trước ba con ở mức cao nhất cũng không bị khóa choáng', (id) => {
    const s = lab([[id, id.startsWith('mini.') ? 1 : 3]], { difficulty: 'paradox' });
    let run = 0;
    let worst = 0;
    for (let i = 0; i < 1500 && !s.result(); i++) { s.step([0]); run = ent(s, 0)?.state === 'hitstun' ? run + 1 : 0; worst = Math.max(worst, run); }
    expect(worst).toBeLessThan(90);
  });
  it('tất định: cùng seed, cùng input ⇒ cùng hash', () => {
    for (const id of IDS) {
      const play = (): number[] => { const s = lab([[id, 2], ['enemy.ban_nhap', 1]], { seed: 5 }); const bot = makeStoryBot(); const h: number[] = []; for (let i = 0; i < 900; i++) { s.step([bot(s.snapshot())]); if (i % 60 === 0) h.push(s.hash()); } return h; };
      expect(play(), id).toEqual(play());
    }
  });
  it.each(IDS)('%s: An một mình hạ được ở mọi mức', (id) => {
    for (const difficulty of ['easy', 'normal', 'hard', 'paradox'] as const) {
      const s = createSim({ mode: 'story', seed: 3, roomId: 'room.x', teams: [{ control: 'p1', members: ['an'] }], difficulty }, withRooms([mk({ waves: [wave(id)] })]));
      const bot = makeStoryBot();
      while (!s.result() && s.tick < 7200) s.step([bot(s.snapshot())]);
      expect(s.result()?.outcome, difficulty).toBe('win');
    }
  });
});

describe('Giải tích', () => {
  it('Sên Tiệm Cận: mỗi nhịp đi một phần của quãng còn lại, không tự chạm; bước sát vào thì nó giật lùi', () => {
    const s = lab([['enemy.tiem_can', 1]]);
    let back = false;
    let min = 999;
    for (let i = 0; i < 700; i++) {
      s.step([0]);
      const [e] = find(s, 'enemy.tiem_can');
      if (!e || /^move/.test(e.state)) break;
      min = Math.min(min, Math.abs(cx(e) - cx(ent(s, 0))));
    }
    expect(min).toBeGreaterThan(24);
    expect(min).toBeLessThan(62);
    const t = lab([['enemy.tiem_can', 1]]);
    for (let i = 0; i < 700 && !back; i++) { const [e] = find(t, 'enemy.tiem_can'); t.step([e ? toward(ent(t, 0), cx(e), 2) : 0]); back = find(t, 'enemy.tiem_can')[0]?.state === 'turn'; }
    expect(back).toBe(true);
  });
  it('Cuốn Chiếu: cột cao dần và nổ lần lượt; trúng một cột thì các cột còn lại tan', () => {
    const s = lab([['enemy.cuon_chieu', 1]]);
    let seen = 0;
    for (let i = 0; i < 1500; i++) {
      const c = s.snapshot().telegraphs.filter((t) => t.signal === 'sig.zone').sort((a, b) => a.ticksTotal - b.ticksTotal);
      if (c.length >= 3 && !seen) { seen = c.length; for (let k = 1; k < c.length; k++) { expect(c[k]!.h!).toBeGreaterThan(c[k - 1]!.h!); expect(c[k]!.ticksTotal).toBeGreaterThan(c[k - 1]!.ticksTotal); } }
      s.step([0]);
      if (s.drainEvents().some((e) => e.type === 'hit')) { for (let k = 0; k < 8; k++) s.step([0]); expect(s.snapshot().telegraphs.filter((t) => t.signal === 'sig.zone')).toHaveLength(0); }
    }
    expect(seen).toBeGreaterThanOrEqual(3);
  });
  it('Đom Đóm: nổ trúng cả bầy của nó; bước ra khỏi vòng thì không sao', () => {
    const s = lab([['enemy.hoi_tu', 1], ['enemy.ban_nhap', 1]], { members: ['an'] });
    const ev: SimEvent[] = [];
    for (let i = 0; i < 1500; i++) {
      const me = ent(s, 0);
      const c = s.snapshot().telegraphs.find((t) => t.shape === 'circle');
      s.step([c && Math.abs(cx(me) - c.x) < c.r! + 14 ? (cx(me) > 60 && cx(me) <= c.x ? Btn.Left : Btn.Right) : 0]);
      ev.push(...s.drainEvents());
    }
    const boom = ev.filter((e) => e.type === 'hit' && e.moveId === 'beast.hoi_tu.blast');
    expect(boom.length).toBeGreaterThan(0);
    expect(boom.some((e) => e.type === 'hit' && mine(s.snapshot(), e.targetId))).toBe(false);
  });
  it('Kỳ Nhông: hiện đúng chỗ đã vẽ, rồi mới lấy đà', () => {
    const s = lab([['enemy.gian_doan', 1]]);
    let spot: { x: number; w?: number } | undefined;
    let jumps = 0;
    let was = 0;
    for (let i = 0; i < 1500; i++) {
      s.step([toward(ent(s, 0), 220, 8)]);
      const v = s.snapshot();
      const e = v.entities.find((x) => x.defId === 'enemy.gian_doan')!;
      const mark = v.telegraphs.find((t) => t.style === 'pulse');
      if (Math.abs(cx(e) - was) > 40 && was) { jumps++; expect(spot).toBeTruthy(); expect(Math.abs(cx(e) - spot!.x - spot!.w! / 2)).toBeLessThan(2); expect(e.state).not.toMatch(/bite/); }
      if (mark) spot = mark;
      was = cx(e);
    }
    expect(jumps).toBeGreaterThan(1);
  });
  it('Rùa Tổng Riêng: 1, 2, 3, 4 đợt sóng rồi lật ngửa; nhảy đúng nhịp thì không trúng sóng nào', () => {
    const s = lab([['mini.rua_tong', 1]], { members: ['an'], screens: 2 });
    const n: number[] = [];
    let rest = 0;
    let waves = 0;
    let last = 0;
    for (let i = 0; i < 1500 && !rest; i++) {
      const v = s.snapshot();
      const me = ent(s, 0);
      const b = v.entities.find((e) => e.defId === 'mini.rua_tong')!;
      const w = v.telegraphs.filter((t) => t.signal === 'sig.unblockable');
      const c = new Set(w.map((t) => t.ticksTotal)).size;
      if (/stomp:startup/.test(b.state) && b.stateTick === 2) n.push(c);
      // Giữ khoảng 110 px, nhảy khi sóng sắp tới chân
      const near = w.some((t) => t.ticksLeft === 0 && Math.abs(t.x + 9 - cx(me)) < 34 && (t.x + 9 - cx(b)) * (cx(me) - cx(b)) > 0);
      const d = cx(b) - cx(me);
      s.step([(near ? Btn.Jump : 0) | (Math.abs(d) < 110 ? (d > 0 ? Btn.Left : Btn.Right) : Math.abs(d) > 150 ? (d > 0 ? Btn.Right : Btn.Left) : 0)]);
      for (const e of s.drainEvents()) if (e.type === 'hit' && e.moveId === 'beast.rua_tong.wave') waves++;
      last = i;
      if (b.state === 'rest') rest++;
    }
    expect(n).toEqual([1, 2, 3, 4]);
    expect(rest, `${last}`).toBeGreaterThan(0);
    expect(waves).toBeLessThanOrEqual(1);
  });
});

describe('Đại số tuyến tính', () => {
  it('Cua Chuyển Vị: hàng rồi mới cột; nhảy qua hàng, bước khỏi cột thì không mất máu', () => {
    const s = lab([['enemy.chuyen_vi', 1]], { members: ['an'] });
    let hits = 0;
    let casts = 0;
    let had = false;
    for (let i = 0; i < 2400; i++) {
      const v = s.snapshot();
      const me = ent(s, 0);
      const row = v.telegraphs.find((t) => t.signal === 'sig.unblockable' && t.shape === 'rect');
      const col = v.telegraphs.find((t) => t.signal === 'sig.zone' && t.shape === 'rect');
      if (row && col) { expect(col.ticksLeft).toBeGreaterThan(row.ticksLeft + 24); if (!had) casts++; }
      had = !!row;
      let b = row && row.ticksLeft <= 10 ? Btn.Jump : 0;
      if (!row && col && Math.abs(cx(me) - col.x - col.w! / 2) < 30) b |= col.x < 60 || (cx(me) > col.x + col.w! / 2 && col.x + col.w! < v.room.w - 60) ? Btn.Right : Btn.Left;
      s.step([b]);
      for (const e of s.drainEvents()) if (e.type === 'hit') hits++;
    }
    expect(casts).toBeGreaterThan(3);
    expect(hits).toBe(0);
  });
  it('Ốc Dựng Vách: vách chắn đòn từ phía trước, phá được', () => {
    const s = lab([['enemy.oc_vach', 1]], { members: ['an'] });
    let wall = 0;
    let broke = 0;
    let through = 0;
    for (let i = 0; i < 1800 && !broke; i++) {
      const v = s.snapshot();
      const me = ent(s, 0);
      const w = v.entities.find((e) => e.defId === 'obj.beast.vach');
      const foe = v.entities.find((e) => e.defId === 'enemy.oc_vach');
      if (w) wall++;
      s.step([w ? chase(me, w, i) : 0]);
      const between = w && foe && (cx(w) - cx(me)) * (cx(foe) - cx(w)) > 0;
      for (const e of s.drainEvents()) if (e.type === 'hit') { if (between && foe && e.targetId === foe.id) through++; if (w && e.targetId === w.id && !find(s, 'obj.beast.vach').length) broke++; }
    }
    expect(wall).toBeGreaterThan(0);
    expect(broke).toBe(1);
    expect(through).toBe(0);
  });
  it('Nấm San Đều: tổng phần máu của bầy không đổi, chỉ chia lại; đánh trúng nó thì thôi', () => {
    const s = lab([['enemy.nam_san', 1], ['enemy.oc_vach', 1]], { members: ['an'] });
    const ratio = (): number[] => s.snapshot().entities.filter((e) => e.kind === 'enemy').map((e) => e.hp! / e.maxHp!);
    let ok = false;
    for (let i = 0; i < 3000 && !ok; i++) {
      const v = s.snapshot();
      const foe = v.entities.find((e) => e.defId === 'enemy.oc_vach');
      if (!foe) break;
      const before = ratio();
      s.step([foe.hp! / foe.maxHp! > 0.6 ? chase(ent(s, 0), foe, i) : 0]);
      const after = ratio();
      if (before.length === 2 && after.length === 2 && after[0]! > before[0]! + 0.05 !== after[1]! > before[1]! + 0.05) {
        ok = true;
        expect(Math.abs(after[0]! + after[1]! - before[0]! - before[1]!)).toBeLessThan(0.03);
        expect(Math.abs(after[0]! - after[1]!)).toBeLessThan(0.03);
      }
    }
    expect(ok).toBe(true);
  });
});

describe('Xác suất thống kê', () => {
  it('Tê Tê: số cú nhảy khớp mặt đã ngửa (meter), xong thì nằm choáng', () => {
    const s = lab([['enemy.te_te', 1]]);
    const faces = new Set<number>();
    let face = 0;
    let hops = 0;
    let done = 0;
    let was = '';
    for (let i = 0; i < 4000; i++) {
      s.step([0]);
      const e = find(s, 'enemy.te_te')[0] as (EntityView & { meter?: number }) | undefined;
      if (!e) break;
      if (/hop:startup$/.test(e.state) && !/hop:startup$/.test(was)) { if (!hops) face = Math.round((e.meter ?? 0) * 3); hops++; }
      if (e.state === 'rest' && was !== 'rest') { done++; faces.add(face); expect(hops).toBe(face); hops = 0; }
      was = e.state;
    }
    expect(done).toBeGreaterThan(5);
    expect(faces.size).toBe(3);
  });
  it('Diệc Ngoại Lai: còn bầy thì lông đau gấp đôi lúc còn một mình', () => {
    const shot = (list: [string, number][]): number => {
      const s = lab(list, { members: ['an'] });
      for (let i = 0; i < 2400; i++) { s.step([0]); for (const e of s.drainEvents()) if (e.type === 'hit' && e.moveId === 'move.ngoai_lai.quill') return e.damage; }
      return 0;
    };
    const alone = shot([['enemy.ngoai_lai', 1]]);
    expect(alone).toBeGreaterThan(0);
    expect(shot([['enemy.ngoai_lai', 1], ['enemy.nam_san', 1]])).toBeGreaterThanOrEqual(alone * 1.9);
  });
  it('Sứa: năm tua hình chuông, tua giữa luôn thành sig.certain; thấy certain rồi bước ra là an toàn', () => {
    const s = lab([['enemy.sua_chuong', 1]], { members: ['an'] });
    let casts = 0;
    let sure = 0;
    let hits = 0;
    for (let i = 0; i < 2400; i++) {
      const v = s.snapshot();
      const me = ent(s, 0);
      const p = v.telegraphs.filter((t) => t.signal === 'sig.probable').sort((a, b) => a.x - b.x);
      if (p.length === 5 && p[0]!.ticksLeft === 60) { casts++; const q = p.map((t) => t.probability!); expect(q[2]).toBeGreaterThan(q[1]!); expect(q[1]).toBeGreaterThan(q[0]!); expect(q[0]).toBe(q[4]); }
      const bad = v.telegraphs.filter((t) => t.signal === 'sig.certain');
      if (bad.length) sure++;
      const safe = (x: number): boolean => bad.every((t) => x + 12 < t.x || x - 12 > t.x + t.w!);
      let b = 0;
      if (!safe(cx(me))) for (let d = 0; d < 200 && !b; d += 4) { if (cx(me) + d < v.room.w - 12 && safe(cx(me) + d)) b = Btn.Right; else if (cx(me) - d > 12 && safe(cx(me) - d)) b = Btn.Left; }
      s.step([b]);
      for (const e of s.drainEvents()) if (e.type === 'hit') hits++;
    }
    expect(casts).toBeGreaterThan(2);
    expect(sure).toBeGreaterThan(60);
    expect(hits).toBe(0);
  });
  it('Bạch Tuộc Ba Trạng Thái: khoe tín hiệu của đòn kế ≥ 24 tick trước khi ra đòn; ba đòn thì nghỉ', () => {
    const s = lab([['mini.xich_ba', 1]], { screens: 2 });
    const kinds = new Set<string>();
    let tell = 0;
    let sig = '';
    let run = 0;
    let rests = 0;
    let was = '';
    for (let i = 0; i < 3600; i++) {
      s.step([PACE(i)]);
      const e = find(s, 'mini.xich_ba')[0]!;
      const start = /:startup$/.test(e.state) && !/:startup$/.test(was);
      if (start) { run++; kinds.add(e.state); if (rests) { expect(tell, e.state).toBeGreaterThanOrEqual(24); expect(sig).toBe(e.signal); } }
      if (e.state === 'rest' && was !== 'rest') { rests++; expect(run).toBe(3); run = 0; tell = 0; }
      if (!/^move/.test(e.state)) { tell = e.signal && e.signal === sig ? tell + 1 : 0; sig = e.signal ?? ''; }
      was = e.state;
    }
    expect(kinds.size).toBe(3);
    expect(rests).toBeGreaterThan(3);
  });
});

describe('Sinh và Hóa', () => {
  it('Trùng Phân Bào: đánh lúc phồng thì tách, tổng máu không tăng; để yên thì xẹp', () => {
    const play = (greedy: boolean): { max: number; hp: number[]; slump: boolean } => {
      const s = lab([['enemy.phan_bao', 1]], { members: ['an'] });
      let max = 1;
      let slump = false;
      const hp: number[] = [];
      for (let i = 0; i < 900; i++) {
        const all = find(s, 'enemy.phan_bao').filter((e) => e.hp! > 0);
        max = Math.max(max, all.length);
        hp.push(all.reduce((a, e) => a + e.hp!, 0));
        if (!all.length || all.some((e) => e.state === 'rest')) { slump ||= all.length > 0; if (!all.length || !greedy) break; }
        const e = all[0]!;
        s.step([e.state === 'swell' && greedy ? chase(ent(s, 0), e, i) : 0]);
      }
      return { max, hp, slump };
    };
    const g = play(true);
    expect(g.max).toBeGreaterThan(1);
    for (let i = 1; i < g.hp.length; i++) expect(g.hp[i]).toBeLessThanOrEqual(g.hp[i - 1]! + 1);
    const calm = play(false);
    expect(calm).toMatchObject({ max: 1, slump: true });
  });
  it('Bọ Dây Chuyền: gục giữa bầy thì nổ trúng bầy; ngòi cháy đủ lâu để lùi ra; gục cùng lúc thì chung một ngòi', () => {
    const s = lab([['enemy.day_chuyen', 1], ['enemy.ban_nhap', 2]], { members: ['an'] });
    let foes = 0;
    let own = 0;
    for (let i = 0; i < 1500; i++) {
      const v = s.snapshot();
      const me = ent(s, 0);
      const fuse = v.telegraphs.find((t) => t.shape === 'circle');
      const bug = v.entities.find((e) => e.defId === 'enemy.day_chuyen' && e.hp! > 0);
      const away = fuse && Math.abs(fuse.x - cx(me)) < fuse.r! + 24;
      s.step([away ? (cx(me) > 80 ? Btn.Left : Btn.Right) : bug ? chase(me, bug, i) : 0]);
      for (const e of s.drainEvents()) if (e.type === 'hit' && e.moveId === 'beast.day_chuyen.blast') { if (mine(v, e.targetId)) own++; else foes++; }
    }
    expect(foes).toBeGreaterThan(0);
    expect(own).toBe(0);
    const t = lab([['enemy.day_chuyen', 3]], { members: ['an'] });
    let dead = 0;
    let most = 0;
    for (let i = 0; i < 600 && dead < 3; i++) {
      const bug = find(t, 'enemy.day_chuyen').find((e) => e.hp! > 0);
      t.step([bug ? chase(ent(t, 0), bug, i) : 0]);
      dead += t.drainEvents().filter((e) => e.type === 'ko').length;
      most = Math.max(most, t.snapshot().telegraphs.filter((x) => x.shape === 'circle').length);
    }
    expect(dead).toBe(3);
    expect(most).toBe(1);
  });
});
