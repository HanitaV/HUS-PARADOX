import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bitmap, hexRgb, put, type Bitmap } from '../../src/gfx/raster';
import { entriesOf, rigFrame, validateArt, type RigFile } from '../../src/gfx/rig';
import { candidates, entityKeys } from '../../src/gfx/keys';
import { checkAssets } from '../../tools/check-assets';
import { buildManifest, manifestText } from '../../tools/gfx/build-manifest';
import { buildInventory, readInventory, sweep } from '../../tools/gfx/inventory';
import { decodePng, encodePng, pngInfo } from '../../tools/gfx/png';
import { readPalette, ROOT } from '../../tools/gfx/scan';
import { readContentDb } from '../../tools/lib/read-content';

const pal = readPalette(ROOT);
const inv = readInventory();
let root = '';
beforeEach(() => { root = mkdtempSync(join(tmpdir(), 'gfx-')); mkdirSync(join(root, 'assets/gfx'), { recursive: true }); mkdirSync(join(root, 'content/art'), { recursive: true }); cpSync(join(ROOT, 'content/art/palette.json'), join(root, 'content/art/palette.json')); });
afterEach(() => { rmSync(root, { recursive: true, force: true }); });
const save = (path: string, data: string | Uint8Array): void => { const p = join(root, 'assets/gfx', path); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, data); };
function block(w: number, h: number, x0: number, y0: number, x1: number, y1: number, color = '#d8cba6'): Bitmap {
  const b = bitmap(w, h);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) put(b, x, y, hexRgb(color));
  return b;
}
const manifest = (): void => { save('manifest.json', manifestText(buildManifest(root, inv).manifest)); };
const errors = (): string[] => checkAssets(root, inv, pal).problems.filter((p) => p.level === 'error').map((p) => `${p.where}: ${p.text}`);
/** Bản chụp đóng băng của rig An: hình thật trong assets/gfx đổi thoải mái mà không làm đỏ test. */
const fixture = JSON.parse(readFileSync(new URL('./fixtures/an.rig.json', import.meta.url), 'utf8')) as RigFile;
const rig = (_path: string): RigFile => structuredClone(fixture);
const AN = 'rigs/actor/an.rig.json';

describe('manifest và PNG', () => {
  it('PNG ghi rồi đọc lại y nguyên', () => {
    const b = block(9, 7, 2, 1, 8, 6);
    expect(decodePng(encodePng(b)).data).toEqual(b.data);
    expect(pngInfo(encodePng(b))).toMatchObject({ w: 9, h: 7 });
  });
  it('dựng từ cây tệp: số khung suy từ bề rộng, meta ghi đè, mẫu để riêng', () => {
    const it = inv.items.find((i) => i.key === 'actor/an/run')!;
    save('actor/an/run.png', encodePng(bitmap(it.w * 6, it.h)));
    save('actor/an/run.meta.json', '{"fps":20}');
    save('_sample/actor/an/idle.png', encodePng(bitmap(it.w * 2, it.h)));
    save('actor/an/bay_len_troi.png', encodePng(bitmap(8, 8)));
    const r = buildManifest(root, inv);
    expect(r.manifest.entries['actor/an/run']).toMatchObject({ file: 'actor/an/run.png', frames: 6, fps: 20, w: it.w });
    expect(Object.keys(r.manifest.samples)).toEqual(['actor/an/idle']);
    expect(r.errors).toEqual(['actor/an/bay_len_troi.png: key is not in INVENTORY.md']);
  });
});

describe('check:assets', () => {
  it('thư mục trống: không lỗi', () => { expect(checkAssets(root, inv, pal).problems).toEqual([]); });
  it('bắt sai cỡ, sai tên, nền đục, tệp lạ, manifest cũ', () => {
    const it = inv.items.find((i) => i.key === 'prop/prop.a.to_goc')!;
    save('prop/prop.a.to_goc.png', encodePng(block(it.w, it.h, 0, 0, it.w, it.h)));
    save('prop/prop.loa.png', encodePng(bitmap(33, 17)));
    save('prop/Sai Ten.png', encodePng(bitmap(8, 8)));
    save('ghi_chu.txt', 'x');
    const all = errors().join('\n');
    expect(all).toMatch(/to_goc.png: background is opaque/);
    expect(all).toMatch(/prop.loa.png: 33x17 is not N frames/);
    expect(all).toMatch(/Sai Ten.png: bad file name/);
    expect(all).toMatch(/ghi_chu.txt: stray file/);
    expect(all).toMatch(/manifest.json: out of date/);
  });
  it('bắt hai tín hiệu chỉ khác màu', () => {
    save('signal/sig.strike.png', encodePng(block(17, 17, 5, 3, 12, 14, '#ffe08a')));
    save('signal/sig.zone.png', encodePng(block(17, 17, 5, 3, 12, 14, '#ff9a3c')));
    manifest();
    expect(errors()).toEqual([expect.stringMatching(/same shape as signal\/sig\./)]);
  });
  it('bắt rig: thiếu state, sai độ dài, chân trượt, state lạ', () => {
    const a = structuredClone(rig(AN));
    delete a.anims['run'];
    (a.anims['dodge'] as { ticks: number }).ticks = 40;
    a.anims['bay'] = a.anims['jump']!;
    a.anims['idle']!.keys[1]!.parts['hip'] = { x: 4, y: 0 };
    save(AN, JSON.stringify(a));
    const all = errors().join('\n');
    expect(all).toMatch(/required states missing: run/);
    expect(all).toMatch(/actor\/an\/dodge: 40 ticks, the game uses 22/);
    expect(all).toMatch(/foot[FB] slides \d+ px/);
    expect(all).toMatch(/actor\/an\/bay: state is not in INVENTORY/);
  });
  it('bắt hai nhân vật trùng bóng dáng', () => {
    save(AN, JSON.stringify(rig(AN)));
    save('rigs/actor/linh.rig.json', JSON.stringify({ ...rig(AN), key: 'actor/linh' }));
    expect(errors().join('\n')).toMatch(/silhouette is 100% the same/);
  });
  it('cảnh báo áo đỏ của An gần màu tín hiệu', () => {
    save(AN, JSON.stringify(rig(AN)));
    expect(checkAssets(root, inv, pal).problems).toEqual([expect.objectContaining({ level: 'warn', text: expect.stringMatching(/close to sig\.unblockable/) })]);
  });
});

describe('rig', () => {
  it('nướng hai lần ra cùng điểm ảnh', () => {
    const r = rig(AN);
    expect(rigFrame(r, 'attack.active', 1, pal).data).toEqual(rigFrame(rig(AN), 'attack.active', 1, pal).data);
  });
  it('báo lỗi cấu trúc rõ ràng', () => {
    const r = structuredClone(rig(AN));
    r.parts[1]!.parent = 'khong_co';
    r.palette['jacket'] = 'c.khong_co:0';
    expect(validateArt(r, 'actor/an', pal).join('\n')).toMatch(/unknown colour[\s\S]*unknown parent/);
  });
  it('khung riêng của một dáng: đổi cỡ và điểm neo mà hình không lệch', () => {
    const r = structuredClone(rig(AN));
    const a = r.anims['idle']!;
    const before = rigFrame(r, 'idle', 0, pal);
    a.size = [r.size[0] + 20, r.size[1] + 6]; a.anchor = [r.anchor[0] + 10, r.anchor[1] + 6];
    expect(validateArt(r, 'actor/an', pal)).toEqual([]);
    const e = entriesOf(r);
    expect(e['actor/an/idle']).toMatchObject({ w: r.size[0] + 20, anchor: a.anchor });
    expect(e['actor/an/run']).toMatchObject({ w: r.size[0], anchor: r.anchor });
    const after = rigFrame(r, 'idle', 0, pal);
    for (let y = 0; y < before.h; y++) for (let x = 0; x < before.w; x++) expect(after.data[((y + 6) * after.w + x + 10) * 4 + 3]).toBe(before.data[(y * before.w + x) * 4 + 3]);
    delete a.anchor;
    expect(validateArt(r, 'actor/an', pal).join()).toMatch(/needs its own "anchor"/);
  });
  it('vệt slash dẹt thấp hơn hẳn vệt tròn, cùng tầm ngang', () => {
    const box = (flat?: number): [number, number] => {
      const r = { v: 1, key: 'actor/x', size: [96, 96], anchor: [48, 48], palette: { c: 'paper' }, parts: [{ id: 'p', pivot: [0, 0], z: 0, shapes: [] }],
        anims: { a: { ticks: 10, keys: [{ t: 0, parts: {} }], events: [{ t: 0, life: 10, kind: 'slash', c: 'c', x: 0, y: 0, r: 40, a0: -80, a1: 80, w: 8, ...(flat ? { flat } : {}) }] } } } as unknown as RigFile;
      const b = rigFrame(r, 'a', 0, pal); let [x1, y0, y1] = [0, 96, 0];
      for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) if (b.data[(y * 96 + x) * 4 + 3]) { x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      return [x1, y1 - y0 + 1];
    };
    const [wide, tall] = box(); const [flatWide, flatTall] = box(0.25);
    expect(Math.abs(flatWide - wide)).toBeLessThanOrEqual(1);
    expect(flatTall).toBeLessThan(tall * 0.35);
  });
  it('An là mẫu đủ mọi state', () => {
    const keys = inv.items.filter((i) => i.key.startsWith('actor/an/') && !/\/(getup|tag_in|tag_out|parry)$/.test(i.key)).map((i) => i.key.slice(9));
    expect(keys.filter((k) => !(k in rig(AN).anims))).toEqual([]);
  });
});

describe('bảng kê', () => {
  it('phủ mọi thực thể sim sinh ra', () => {
    const db = readContentDb(ROOT);
    const fresh = buildInventory(db, 120);
    const keys = new Set(fresh.items.map((i) => i.key));
    const lost: string[] = [];
    for (const [id, s] of sweep(db, 120, () => undefined)) {
      const def = id.split('|')[1] as string;
      if (s.kind === 'zone' || def === 'obj.beam') continue;
      for (const st of s.states) if (!entityKeys(def, s.kind, st).some((k) => keys.has(k))) lost.push(`${id} ${st}`);
    }
    expect(lost).toEqual([]);
    expect(candidates('actor/an', 'idle')).toEqual(['actor/an/idle']);
  }, 90_000);
});
