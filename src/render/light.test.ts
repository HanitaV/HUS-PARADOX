import { describe, expect, it } from 'vitest';
import lighting from '../../content/art/lighting.json';
import palette from '../../content/art/palette.json';
import { LIGHT_LEVELS, lightLevel, setLightLevel } from './light-level';
import { MAX_SHIFT, lightOf, lit, type LightFile } from './light-math';

const file = lighting as unknown as LightFile;

describe('lighting.json', () => {
  it('mọi theme và trạng thái: màu hợp lệ, độ sáng nền đổi không quá trần', () => {
    const hex = /^#[0-9a-f]{6}$/;
    const all = [...Object.keys(palette.themes), 'theme_chua_co'].map((t) => lightOf(file, t, 'room.x').light);
    for (const id of Object.keys(file.moods)) {
      const room = Object.keys(file.rooms).find((r) => file.rooms[r] === id.split('.')[1]) as string;
      all.push(lightOf(file, id.split('.')[0] as string, room).light);
    }
    for (const l of all) {
      for (const c of [l.tint, l.air]) expect(c).toMatch(hex);
      // Nền của agent cảnh nằm trong khoảng 0,75..0,9.
      for (const mean of [0.75, 0.82, 0.9]) expect(Math.abs(lit(l, mean) - mean)).toBeLessThanOrEqual(MAX_SHIFT);
      expect(l.recede).toBeLessThanOrEqual(0.2);
    }
    expect(Object.keys(palette.themes)).toEqual(expect.arrayContaining(Object.keys(file.themes)));
  });
  it('theme chưa cấu hình dùng mặc định; phòng kết của hamic sang bình minh, phòng khác thì không', () => {
    expect(lightOf(file, 'theme_chua_co', 'room.x')).toEqual({ id: 'theme_chua_co', light: file.default });
    expect(lightOf(file, 'hamic', 'room.pro.hamic').id).toBe('hamic');
    expect(lightOf(file, 'hamic', 'room.c1.tuan_sau')).toEqual({ id: 'hamic.dawn', light: { ...file.default, ...file.themes.hamic, ...file.moods['hamic.dawn'] } });
  });
});

it('mức ánh sáng mặc định là đầy đủ và đổi được', () => {
  expect(lightLevel()).toBe('full');
  for (const l of LIGHT_LEVELS) { setLightLevel(l); expect(lightLevel()).toBe(l); }
  setLightLevel('full');
});
