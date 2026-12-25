import { describe, expect, it } from 'vitest';
import { loadContent } from '../content/load';
import { hasMotion, poseOf } from './actors';
import { BEAST_STARTUP, isBeast } from './beasts';

const file = loadContent().files['content/combat/enemies_bestiary.json'] as {
  moves: Record<string, { startup: number }>; enemies: Record<string, unknown>; objects: Record<string, unknown>;
};

describe('hình quái khu rộng', () => {
  it('có dáng cho mọi quái và vật; khe đầy theo đúng độ dài lấy đà trong dữ liệu', () => {
    expect([...Object.keys(file.enemies), ...Object.keys(file.objects)].filter((id) => !isBeast(id))).toEqual([]);
    expect(BEAST_STARTUP).toEqual(Object.fromEntries(Object.entries(file.moves).map(([id, m]) => [id, m.startup])));
  });
  it('lấy đà chạy một lượt, không quay về khe rỗng', () => {
    const state = 'move:move.tiem_can.spring:startup';
    expect(hasMotion('enemy.tiem_can', 'enemy', { ...poseOf(state, 0), state })).toMatchObject({ cycle: 36, once: true });
  });
});
