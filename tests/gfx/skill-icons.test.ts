/** Thanh hành động lấy hình theo khóa icon/skill.<moveId>: thiếu tệp thì lặng lẽ rơi về hình chung, nên phải có bài kiểm đứng canh. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { shapeFrame, validateArt, type ShapeFile } from '../../src/gfx/rig';
import { readPalette, ROOT } from '../../tools/gfx/scan';
import { createSim } from '../../src/sim';
import { db } from '../sim/util';
import type { EntityViewX } from '../../src/sim/snapshot';

const pal = readPalette(ROOT);
const fighters = (db.files['content/combat/fighters.json'] as { fighters: { id: string; playable?: boolean; moves: Record<string, string> }[] }).fighters.filter((f) => f.playable);
const path = (key: string): string => join(ROOT, 'assets/gfx/shapes', `${key}.shape.json`);
/** Ô trên thanh hành động, cộng các chiêu mà hook `resolve` tráo vào ô Chiêu 1. */
const SLOTS = ['attack', 'skill1', 'skill2', 'ultimate', 'assist', 'recall', 'swap', 'ly', 'hoa', 'sinh'];

describe('biểu tượng chiêu theo từng người', () => {
  it('đủ 17 đấu sĩ', () => { expect(fighters).toHaveLength(17); });
  it.each(fighters.map((f) => [f.id, f] as const))('%s: mỗi ô một hình riêng, hợp lệ, không trống', (_id, f) => {
    const seen = new Map<string, string>();
    for (const key of [`icon/face.${f.id}`, ...SLOTS.flatMap((s) => (f.moves[s] ? [`icon/skill.${f.moves[s]}`] : []))]) {
      expect(existsSync(path(key)), key).toBe(true);
      const file = JSON.parse(readFileSync(path(key), 'utf8')) as ShapeFile;
      expect(validateArt(file, key, pal), key).toEqual([]);
      const b = shapeFrame(file, 0, pal);
      let ink = 0;
      for (let i = 3; i < b.data.length; i += 4) if (b.data[i]) ink++;
      expect(ink / (b.w * b.h), key).toBeGreaterThan(0.12);
      const same = Buffer.from(b.data).toString('base64');
      expect(seen.get(same), key).toBeUndefined();
      seen.set(same, key);
    }
  });
  it('moveId mà snapshot đưa cho thanh hành động lúc vào trận đều có hình', () => {
    for (const f of fighters) {
      const mate = f.id === 'an' ? 'quang' : 'an';
      const s = createSim({ mode: 'duel', seed: 1, roomId: 'arena.t1_san_thuong', teams: [{ control: 'p1', members: [f.id, mate] }, { control: 'p2', members: ['linh', 'son'] }] }, db);
      const me = s.snapshot().entities.find((e) => e.defId === f.id && e.team === 0) as EntityViewX;
      for (const k of ['skill1', 'skill2'] as const) { const id = me.skills?.[k].moveId; expect(existsSync(path(`icon/skill.${id}`)), `${f.id} ${id}`).toBe(true); }
    }
  });
});
