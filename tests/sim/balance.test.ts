/**
 * Test hồi quy của đợt cân chỉnh chung (docs/design/balance.md). Khoảng cố ý rộng: bắt lúc một số trượt hẳn, không khóa số.
 * Bot không phải người chơi: đạt khoảng này không có nghĩa là đã vui hay đã công bằng.
 */
import { describe, expect, it } from 'vitest';
import { assemble, createSim, loadDefs, makeStoryBot } from '../../src/sim';
import type { Difficulty, SimSnapshot } from '../../src/contract/sim';
import type { ZoneSpec } from '../../src/contract/zone';
import { Btn, db } from './util';
import { trial } from './difficulty_util';

const D = loadDefs(db).defs;

/** AI đấu AI, đổi bên từng ván. Trả tỉ lệ thắng của đội a (hòa tính nửa). */
function duels(a: string[], b: string[], n: number, difficulty: Difficulty, using = db): number {
  let score = 0;
  for (let k = 0; k < n; k++) {
    const swap = k % 2 === 1;
    const s = createSim({ mode: 'duel', seed: 100 + (k >> 1), roomId: 'arena.t1_san_thuong', teams: [{ control: 'ai', members: swap ? b : a }, { control: 'ai', members: swap ? a : b }], difficulty }, using);
    while (!s.result() && s.tick < 9000) { s.step([]); s.drainEvents(); }
    const w = s.result()?.winnerTeam;
    score += w === undefined || w === null ? 0.5 : (w === 0) !== swap ? 1 : 0;
  }
  return score / n;
}
const PARTNERS = ['quang', 'linh', 'son', 'duong'];
/** Trung bình của một người khi ghép với từng bạn, gặp cặp không có mình. */
const share = (id: string, difficulty: Difficulty): number => {
  const mates = PARTNERS.filter((p) => p !== id);
  return mates.map((m, i) => duels([id, m], [mates[(i + 1) % mates.length]!, mates[(i + 2) % mates.length]!], 20, difficulty)).reduce((x, y) => x + y, 0) / mates.length;
};

describe('đấu tay đôi', () => {
  it.each(['an', 'dat', 'lang', 'kien', 'ngu', 'thu', 'giang'])('%s không quá yếu cũng không quá mạnh ở AI thường', (id) => {
    const v = share(id, 'normal');
    expect(v).toBeGreaterThan(0.25);
    expect(v).toBeLessThan(0.78);
  }, 120_000);
  it('AI cầm Đạt có lật trang', () => {
    let flips = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const s = createSim({ mode: 'duel', seed, roomId: 'arena.t1_san_thuong', teams: [{ control: 'ai', members: ['dat', 'son'] }, { control: 'ai', members: ['quang', 'linh'] }], difficulty: 'normal' }, db);
      let was = false;
      while (!s.result() && s.tick < 6000) {
        s.step([]); s.drainEvents();
        const now = s.snapshot().entities.some((e) => e.defId === 'dat' && e.state.startsWith('move:move.dat.skill2'));
        if (now && !was) flips++;
        was = now;
      }
    }
    expect(flips).toBeGreaterThan(6);
  }, 60_000);
});

describe('phòng đối thủ', () => {
  const ROOMS = ['room.a2.lau_dau', 'room.b2.cai_hop', 'room.c1.phan_le'];
  it('An một mình ở mức thường không bị khóa ngoài', () => {
    for (const r of ROOMS) expect(trial(db, r, 'normal', 'slow', 20, ['an']).win, r).toBeGreaterThanOrEqual(0.45);
  }, 120_000);
  it('khó dần: thường > nghịch lý, nghịch lý vẫn có người qua', () => {
    for (const r of ROOMS) {
      const [n, p] = [trial(db, r, 'normal', 'slow', 24).win, trial(db, r, 'paradox', 'slow', 24).win];
      expect(n, r).toBeGreaterThan(p);
      expect(p, r).toBeLessThan(0.6);
    }
  }, 120_000);
});

describe('phòng giữ vật', () => {
  it('không phòng nào thành không qua nổi khi lên mức', () => {
    for (const r of ['room.a.phong_doc', 'room.b.bo_noi', 'room.a2.buong_say']) for (const d of ['normal', 'hard'] as const) expect(trial(db, r, d, 'good', 8).win, `${r} ${d}`).toBeGreaterThanOrEqual(0.75);
  }, 120_000);
});

describe('nâng cấp', () => {
  it('không món nguyền rủa nào làm người chơi trung bình thua hẳn', () => {
    const rate = (up: string[]): number => {
      let win = 0;
      for (let seed = 1; seed <= 16; seed++) {
        const s = createSim({ mode: 'story', seed, roomId: 'room.b1.xs_cuoi', teams: [{ control: 'p1', members: ['an', 'quang'], upgrades: up }], difficulty: 'normal' }, db);
        const bot = makeStoryBot(); const q: SimSnapshot[] = [];
        while (!s.result() && s.tick < 18_000) { const v = s.snapshot(); q.push(v); const o = q.length > 16 ? q.shift()! : q[0]!; s.step([bot({ ...v, entities: [...v.entities.filter((e) => e.team === 0), ...o.entities.filter((e) => e.team !== 0)], telegraphs: o.telegraphs }) & ~Btn.Guard]); s.drainEvents(); }
        if (s.result() && s.result()!.outcome !== 'lose') win++;
      }
      return win / 16;
    };
    const bare = rate([]);
    for (const id of ['up.muc_chua_kho', 'up.ca_phe_2359']) expect(rate([id]), id).toBeGreaterThanOrEqual(bare - 0.3);
  }, 120_000);
});

describe('khu rộng', () => {
  const zones = Object.values(D.zones) as ZoneSpec[];
  const roomOf = (z: string): string => Object.values(D.rooms).find((r) => r.zone === z && (!r.testOnly || z.startsWith('zone.tut.')))!.id;
  it('khu nào cũng có ghế nghỉ trên đường chính', () => {
    for (const z of zones.filter((v) => v.theme !== 'hamic')) for (let seed = 1; seed <= 40; seed++) {
      expect(assemble(z, D.chunks, seed, {}).cells.filter((c) => c.main && c.chunk.slots.some((s) => s.tag === 'rest')).length, `${z.id} ${seed}`).toBeGreaterThan(0);
    }
  });
  it('không con nào hiện ra trong lòng khối đặc, kể cả nhóm canh cửa ở nghịch lý', () => {
    for (const z of zones) for (let seed = 1; seed <= 6; seed++) {
      const s = createSim({ mode: 'story', seed, roomId: roomOf(z.id), teams: [{ control: 'p1', members: ['an', 'quang'] }], zone: { layoutSeed: seed * 7 + 1 }, difficulty: 'paradox' }, db);
      const bot = makeStoryBot({ pacifist: true } as never);
      for (let i = 0; i < 900 && !s.result(); i++) {
        const v = s.snapshot();
        for (const e of v.entities) if (e.kind === 'enemy' && e.state === 'spawn') {
          const mid = { x: e.x + e.w / 2, y: e.y + e.h / 2 };
          expect(v.room.solids.some((r) => mid.x > r.x && mid.x < r.x + r.w && mid.y > r.y && mid.y < r.y + r.h), `${z.id} ${seed} ${e.defId}`).toBe(false);
        }
        s.step([bot(v)]); s.drainEvents();
      }
    }
  }, 180_000);
  /** Hai bố cục từng làm bot kéo qua kéo lại mãi trước kệ quay tay (và làm vòng lặp của chế độ tự chơi không dứt). */
  it.each([['zone.a1.kho_song_song', 29], ['zone.a2.buong_say', 141], ['zone.b2.mang_chuyen', 15]] as const)('bot không tự nhốt mình: %s, bố cục %i', (zone, layoutSeed) => {
    const s = createSim({ mode: 'story', seed: 1, roomId: roomOf(zone), teams: [{ control: 'p1', members: ['an', 'quang'] }], zone: { layoutSeed }, storyFlags: Object.fromEntries((D.zones[zone] as ZoneSpec).nodes.filter((n) => n.needFlag).map((n) => [n.needFlag!, true])), difficulty: 'hard' }, db);
    const bot = makeStoryBot({ prefer: 'exit' });
    let far = 0; let at = -1; let since = 0;
    while (!s.result() && s.tick < 14_000) {
      const v = s.snapshot();
      if (v.zone!.at !== at) { at = v.zone!.at; since = s.tick; }
      far = Math.max(far, s.tick - since);
      s.step([bot(v)]); s.drainEvents();
    }
    expect(s.result(), `đứng ở ô ${at} ${far} tick`).not.toBeNull();
  }, 60_000);
});

describe('đối thủ không mượn đòn nhanh của người chơi', () => {
  it('mọi nhát đánh vào người của ba đối thủ báo trước ít nhất 24 tick', () => {
    for (const [room, id] of [['room.a2.lau_dau', 'lang'], ['room.b2.cai_hop', 'quyen'], ['room.c1.phan_le', 'huan']] as const) for (let seed = 1; seed <= 4; seed++) {
      const s = createSim({ mode: 'story', seed, roomId: room, teams: [{ control: 'p1', members: ['an', 'quang'] }], difficulty: 'normal' }, db);
      const bot = makeStoryBot();
      const start = new Map<string, number>();
      let last = '';
      while (!s.result() && s.tick < 7200) {
        s.step([bot(s.snapshot())]); s.drainEvents();
        const e = s.snapshot().entities.find((v) => v.defId === id && v.team !== 0);
        const st = e?.state ?? '';
        if (st !== last) {
          if (/:startup$/.test(st)) start.set(st.replace(/:startup$/, ''), s.tick);
          if (/^move:.*:active$/.test(st)) { const k = st.replace(/:active$/, ''); if (last === `${k}:startup` && D.moves[k.replace(/^move:/, '')]!.hits.length) expect(s.tick - (start.get(k) ?? 0), `${id} ${k}`).toBeGreaterThanOrEqual(24); }
        }
        last = st;
      }
    }
  }, 120_000);
});
