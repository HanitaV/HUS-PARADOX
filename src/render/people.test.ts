import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { drawPerson, faceTo, iconLift, topOf } from './world';

type Args = Parameters<typeof drawPerson>;
const stores = (key: string): Args[2] => [{ has: (k: string) => k === key }] as unknown as Args[2];
const palette = { tone: () => ['#111111', '#222222', '#333333'], ink: '#000000' } as unknown as Args[3];
function run(id: string, s: Args[2]): { ok: boolean; drawn: unknown[][]; asked: unknown[][] } {
  const [drawn, asked]: [unknown[][], unknown[][]] = [[], []];
  const sprites = { get: (...a: unknown[]) => { asked.push(a); return { body: 'body', dx: -20, dy: -50 }; }, outline: () => 'outline' } as unknown as Args[1];
  return { ok: drawPerson({ drawImage: (...a: unknown[]) => drawn.push(a) } as unknown as Args[0], sprites, s, palette, id, 7, -1), drawn, asked };
}

describe('người đứng trong phòng', () => {
  it('có rig: vẽ viền trước, thân sau, đúng hướng', () => {
    const r = run('thu', stores('actor/thu/idle'));
    expect(r.ok).toBe(true);
    expect(r.drawn).toEqual([['outline', -21, -51], ['body', -20, -50]]);
    expect(r.asked[0]?.slice(0, 3)).toEqual(['thu', 'npc', { phase: 'idle', state: 'idle', tick: 7 }]);
    expect(r.asked[0]?.[6]).toBe(-1);
  });
  it('người vừa là đấu sĩ: hình phòng riêng được dùng trước', () => {
    const r = run('thu', stores('actor/npc.thu/idle'));
    expect(r.ok).toBe(true);
    expect(r.asked[0]?.[0]).toBe('npc.thu');
  });
  it('không có rig hoặc tắt bộ hình: không vẽ gì, để hình cũ lo', () => {
    for (const s of [null, stores('actor/chi/idle')]) expect(run('thu', s)).toEqual({ ok: false, drawn: [], asked: [] });
  });
  it('quay mặt về phía đấu sĩ đang chơi', () => {
    const snap = (x: number): Parameters<typeof faceTo>[0] => ({ entities: [{ id: 4, x, w: 14 }], teams: [{ active: 0, members: [{ entityId: 4 }] }] }) as unknown as Parameters<typeof faceTo>[0];
    expect([faceTo(snap(10), 100), faceTo(snap(200), 100), faceTo({ entities: [], teams: [] } as unknown as Parameters<typeof faceTo>[0], 100)]).toEqual([-1, 1, 1]);
  });
  it('biểu tượng nằm trên ngọn tóc, người thấp thì giữ chỗ cũ', () => {
    const px = new Array(4 * 4 * 10).fill(0) as number[];
    px[(3 * 4 + 1) * 4 + 3] = 255; // hàng 3, chân ở hàng 9
    expect(topOf(px, 4, 9)).toBe(6);
    expect([iconLift(0), iconLift(28), iconLift(40)]).toEqual([44, 44, 56]);
  });
  it('đủ rig cho mọi người đứng trong phòng', () => {
    for (const id of ['chi', 'moc', 'npc.thu', 'tin', 'npc.kien', 'man', 'unknown', 'group', 'class', 'reader', 'mai', 'last_seat', 'yen', 'npc.nguoi_di_theo']) expect(existsSync(`assets/gfx/rigs/actor/${id}.rig.json`), id).toBe(true);
  });
});
