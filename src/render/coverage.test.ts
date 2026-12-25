import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { RoomFile } from '../contract/content';
import type { StoryFile } from '../contract/story';
import { filesUnder, loadContent } from '../content/load';
import { createSim, makeStoryBot } from '../sim/index';
import { hasActorShape } from './actors';
import { kindOf } from './interacts';
import { hasPropShape, variantOf } from './props';
import { hasSceneryShape, sceneryOf } from './scenery';

const db = loadContent();
const palette = db.files['content/art/palette.json'] as { colors: Record<string, string[]>; signals: Record<string, string>; themes: Record<string, unknown> };
const rooms = filesUnder(db, 'content/rooms/').flatMap(([, f]) => (f as RoomFile).rooms);
/** Zone vẽ bằng họa tiết tín hiệu, không cần dáng riêng. */
const drawable = (kind: string) => kind !== 'zone';

describe('độ phủ hình và màu', () => {
  it('mọi thực thể sim phát ra khi chạy hết các phòng đều có dáng riêng và màu trong palette', () => {
    const seen = new Map<string, Set<string>>();
    const noShape = new Set<string>();
    const noColor = new Set<string>();
    const noSignal = new Set<string>();
    for (const r of rooms) {
      const duel = r.id.startsWith('arena.');
      const pairs = duel ? [[['an', 'linh'], ['quang', 'son']]] : [[['an', 'linh']], [['an', 'son']]];
      for (const [n, teams] of pairs.entries()) {
        const sim = createSim({
          mode: duel ? 'duel' : 'story', seed: 11 + n, roomId: r.id,
          teams: teams.map((members) => ({ control: duel ? 'ai' : 'p1', members })),
        }, db);
        const bot = makeStoryBot();
        for (let i = 0; i < 60 * 120 && !sim.result(); i++) {
          const s = sim.snapshot();
          if (!palette.themes[s.room.theme]) noColor.add(`theme:${s.room.theme}`);
          for (const e of s.entities) {
            const id = variantOf(e.defId, r.id);
            const key = `${id}|${e.kind}|${e.colorKey}|${e.signal ?? ''}`;
            if (seen.has(key)) { seen.get(key)?.add(r.id); continue; }
            seen.set(key, new Set([r.id]));
            if (drawable(e.kind) && !hasActorShape(id, e.kind)) noShape.add(`${id} (${e.kind}) @ ${r.id}`);
            if (!palette.colors[e.colorKey]) noColor.add(`${e.colorKey} <- ${id} @ ${r.id}`);
            if (e.signal && !palette.signals[e.signal]) noSignal.add(e.signal);
          }
          sim.step(duel ? [0, 0] : [bot(s)]);
        }
      }
    }
    expect(rooms.length).toBeGreaterThanOrEqual(96);
    console.log(`coverage: ${rooms.length} rooms, ${new Set([...seen.keys()].map((k) => k.split('|')[0])).size} defIds, ${noShape.size} default shapes, ${noColor.size} missing colors`);
    expect({ noShape: [...noShape], noColor: [...noColor], noSignal: [...noSignal] }).toEqual({ noShape: [], noColor: [], noSignal: [] });
  }, 180_000);

  it('mọi ID prop/màu viết trong mã sim và dữ liệu đều có dáng và màu, kể cả thứ bot không gặp', () => {
    const src = readdirSync('src/sim', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(`src/sim/${f}`, 'utf8')).join('\n');
    const props = new Set([...src.matchAll(/['"`](prop\.(?:ds|gt|xs)\.[a-z_]+)['"`]/g)].map((m) => m[1] as string));
    for (const r of rooms) for (const id of [r.carry?.propId, r.boss?.protect?.propId, 'propId' in r.objective ? r.objective.propId : undefined]) if (id) props.add(id);
    const bad = [...props].filter((id) => !hasPropShape(id) && id !== 'prop.ds.phantom');
    const colors = new Set([...src.matchAll(/['"`](c\.[a-z][a-z0-9_.]+[a-z0-9_])['"`]/g)].map((m) => m[1] as string));
    for (const [path, f] of filesUnder(db, 'content/combat/')) {
      for (const m of JSON.stringify(f).matchAll(/"(c\.[a-z][a-z0-9_.]+)"/g)) colors.add(m[1] as string);
      if (path.endsWith('objects.json')) for (const id of Object.keys((f as { objects?: Record<string, { kind: string }> }).objects ?? {})) if (!hasActorShape(id, 'prop') && (f as { objects: Record<string, { kind: string }> }).objects[id]?.kind !== 'zone') bad.push(id);
    }
    expect(props.size).toBeGreaterThan(20);
    expect({ bad, missing: [...colors].filter((c) => !palette.colors[c]) }).toEqual({ bad: [], missing: [] });
  });

  it('mọi người có mặt trong cảnh truyện đều có dáng và màu riêng', () => {
    const cast = new Set(filesUnder(db, 'content/story/').flatMap(([, f]) => (f as Partial<StoryFile>).nodes ?? []).flatMap((n) => ('stage' in n ? n.stage?.cast ?? [] : [])));
    expect([...cast].filter((id) => !id.startsWith('boss_') && (!palette.colors[`c.${id}`] || !hasActorShape(id, 'npc')))).toEqual([]);
  });

  it('mọi điểm tương tác có vật đi kèm, và dùng đủ các loại biểu tượng', () => {
    const kinds = new Set<string>();
    const missing: string[] = [];
    for (const r of rooms) for (const i of r.interacts ?? []) {
      kinds.add(kindOf(i, r));
      const s = sceneryOf(i.id);
      if (!s || ('shape' in s && !hasSceneryShape(s.shape))) missing.push(`${r.id} ${i.id}`);
    }
    expect(missing).toEqual([]);
    expect([...kinds].sort()).toEqual(['hold', 'leave', 'look', 'pick', 'place', 'sign', 'talk']);
  });
});
