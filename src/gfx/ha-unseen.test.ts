import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkAssets } from '../../tools/check-assets';
import { listFiles } from '../../tools/lib/read-content';
import { readPalette, ROOT } from '../../tools/gfx/scan';
import { loadContent } from '../content/load';
import { drawActor } from '../render/actors';
import { drawCast } from '../render/scene';
import { neverDrawn } from './manifest';

const db = loadContent();
/** Mọi chuỗi nằm dưới một trong các khóa `names`, kèm đường dẫn. */
function under(v: unknown, names: ReadonlySet<string>, at = '', on = false): [string, string][] {
  if (typeof v === 'string') return on ? [[at, v]] : [];
  if (Array.isArray(v)) return v.flatMap((x, i) => under(x, names, `${at}[${i}]`, on));
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => under(x, names, `${at}.${k}`, names.has(k)));
  return [];
}

describe('không vẽ Hà dưới bất kỳ hình thức nào', () => {
  it('nhận đúng ID và khóa hình của Hà, không bắt nhầm người khác', () => {
    for (const k of ['ha', 'npc.ha', 'cast/ha/idle', 'actor/ha', 'icon/face.ha']) expect(neverDrawn(k), k).toBe(true);
    for (const k of ['han', 'cast/han/idle', 'hamic', 'prop/hazard.quat_gio_len', 'an']) expect(neverDrawn(k), k).toBe(false);
  });
  it('không có tệp hình nào của Hà, kể cả ngoài assets/gfx', () => {
    const files = listFiles(ROOT, 'assets', () => true).filter((f) => !f.startsWith('assets/ref/'));
    expect(files.length).toBeGreaterThan(100);
    expect(files.filter((f) => neverDrawn(f.slice('assets/'.length)))).toEqual([]);
  });
  it('bảng màu không có dải màu vẽ người cho Hà', () => {
    expect(Object.keys(readPalette(ROOT).colors).filter((k) => neverDrawn(k))).toEqual([]);
  });
  it('truyện và phòng không đặt Hà lên cảnh', () => {
    const placed = Object.entries(db.files).flatMap(([f, v]) => under(v, new Set(['cast', 'defId', 'person']), f));
    expect(placed.length).toBeGreaterThan(100);
    expect(placed.filter(([, id]) => neverDrawn(id))).toEqual([]);
  });
  it('lớp vẽ dự phòng và lớp cảnh thoại để trống chỗ của Hà', () => {
    const touched: PropertyKey[] = [];
    const c = new Proxy({}, { get: (_, k) => { touched.push(k); return () => undefined; }, set: (_, k) => { touched.push(k); return true; } }) as CanvasRenderingContext2D;
    for (const kind of ['npc', 'fighter', 'pickup']) drawActor(c, 'ha', kind, { phase: 'idle', tick: 0 }, 40, 118, ['#111111', '#222222', '#333333']);
    const stores = [{ has: () => true, preload: () => Promise.resolve() }] as unknown as Parameters<typeof drawCast>[1];
    expect(drawCast(c, stores, 'ha', true, 0)).toBe('none');
    expect(touched).toEqual([]);
  });
  it('check:assets báo lỗi khi có người thêm hình Hà', () => {
    const root = mkdtempSync(join(tmpdir(), 'ha-'));
    try {
      mkdirSync(join(root, 'assets/gfx/rigs/cast'), { recursive: true });
      writeFileSync(join(root, 'assets/gfx/rigs/cast/ha.rig.json'), '{}');
      mkdirSync(join(root, 'content/art'), { recursive: true });
      copyFileSync(join(ROOT, 'content/art/palette.json'), join(root, 'content/art/palette.json'));
      const { problems } = checkAssets(root, { version: 1, lots: [], items: [] }, readPalette(ROOT));
      expect(problems.some((p) => p.level === 'error' && p.text.includes('never drawn'))).toBe(true);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});
