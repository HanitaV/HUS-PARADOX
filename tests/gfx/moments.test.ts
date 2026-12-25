/** Ai được vẽ trên sân: từ snapshot thật tới danh sách renderer vẽ (drawList) cộng cảnh rời sân (Moments.gone). */
import { describe, expect, it } from 'vitest';
import { drawList } from '../../src/render/world';
import { Moments } from '../../src/render/moments';
import { Btn, EntityFlag, type Sim, type SimEvent, type SimSnapshot } from '../../src/contract/sim';
import { close, duel, story } from '../sim/util';

interface Seen { tick: number; drawn: string[]; gone: string[]; live: Record<string, string | undefined>; snap: SimSnapshot; events: SimEvent[] }
/** Chạy như app: mỗi khung vẽ gộp `per` tick, prev là snapshot ngay trước tick cuối. */
function watch(s: Sim, frames: number, input: (v: SimSnapshot, i: number) => number, per = 1): Seen[] {
  const M = new Moments();
  const out: Seen[] = [];
  let curr = s.snapshot();
  let prev = curr;
  for (let i = 0; i < frames; i++) {
    const events: SimEvent[] = [];
    for (let k = 0; k < per; k++) { prev = curr; s.step([input(curr, i * per + k), 0]); curr = s.snapshot(); events.push(...s.drainEvents()); }
    M.events(events);
    M.update(prev, curr);
    const mine = drawList(curr).filter((e) => e.kind === 'fighter' && e.team === 0);
    out.push({ tick: curr.tick, drawn: mine.map((e) => e.defId), gone: M.gone(curr.tick).map((g) => g.view.defId), live: Object.fromEntries(mine.map((e) => [e.defId, M.of(e, curr.tick)?.state])), snap: curr, events });
  }
  return out;
}
/** Mọi khung: người chính luôn có, không ai xuất hiện hai lần, người dự bị ngoài sân không có. */
function sane(log: Seen[]): void {
  for (const l of log) {
    const all = [...l.drawn, ...l.gone];
    expect(new Set(all).size, `tick ${l.tick}: ${all}`).toBe(all.length);
    const t = l.snap.teams[0]!;
    expect(l.drawn).toContain(t.members[t.active]!.defId);
    for (const m of t.members) if (m.entityId === null) expect(l.drawn, `tick ${l.tick}`).not.toContain(m.defId);
  }
}
const tag = (l: Seen): string | undefined => l.events.flatMap((e) => (e.type === 'tag' ? [e.variant] : []))[0];

describe('người trên sân được vẽ đúng một lần', () => {
  it('đứng yên: chỉ người chính, người dự bị không vẽ', () => {
    const log = watch(duel(['an', 'quang'], ['linh', 'son'], { control: ['p1', 'none'] }), 30, () => 0);
    sane(log);
    for (const l of log) expect([l.drawn, l.gone]).toEqual([['an'], []]);
  });
  it.each([1, 3])('đổi thường (%i tick mỗi khung): người cũ thành cảnh rời sân, người mới có cảnh vào', (per) => {
    const log = watch(duel(['an', 'quang'], ['linh', 'son'], { control: ['p1', 'none'] }), 40, (_v, i) => (i === 5 * per + per - 1 ? Btn.Tag : 0), per);
    sane(log);
    const at = log.findIndex((l) => tag(l) === 'normal');
    expect(at).toBeGreaterThan(0);
    expect(log[at]).toMatchObject({ drawn: ['quang'], gone: ['an'], live: { quang: 'tag_in' } });
    expect(log.at(-1)!.gone).toEqual([]);
  });
  it.each([1, 2])('đổi kiểu combo (%i tick mỗi khung): người cũ được vẽ tới hết chiêu, rời thật mới có cảnh rời, một lần', (per) => {
    const s = duel(['an', 'quang'], ['linh', 'son'], { control: ['p1', 'none'] });
    close(s);
    let hit = false;
    const log = watch(s, 120, (v, i) => {
      const me = v.entities.find((e) => e.defId === 'an');
      if (me?.state === 'move:move.an.attack:active' && v.teams[1]!.members[0]!.hp < v.teams[1]!.members[0]!.maxHp) hit = true;
      return hit ? (i % 2 ? Btn.Tag : 0) : i % 20 === 0 ? Btn.Attack : 0;
    }, per);
    sane(log);
    const at = log.findIndex((l) => tag(l) === 'combo');
    expect(at).toBeGreaterThan(0);
    const both = log.slice(at).filter((l) => l.drawn.includes('an') && l.drawn.includes('quang'));
    expect(both.length).toBeGreaterThan(2);
    for (const l of both) { expect(l.gone).toEqual([]); expect(l.snap.entities.find((e) => e.defId === 'an')!.flags & EntityFlag.Reserve).toBeTruthy(); }
    const left = log.slice(at).map((l) => l.gone.includes('an'));
    expect(left.filter((x, i) => x && !left[i - 1])).toHaveLength(1);
    expect(log.at(-1)!.drawn).toEqual(['quang']);
  });
  it('gọi hỗ trợ: đồng đội được vẽ trong lúc giúp, xong thì thôi, không có cảnh rời sân của người đổi', () => {
    const log = watch(story('room.a1.ds_cuoi', ['an', 'son']), 240, (_v, i) => (i === 20 ? Btn.Assist : 0));
    sane(log);
    const help = log.filter((l) => l.drawn.includes('son'));
    expect(help.length).toBeGreaterThan(5);
    for (const l of log) expect(l.gone).toEqual([]);
    expect(log.at(-1)!.drawn).toEqual(['an']);
  });
});
