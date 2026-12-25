/**
 * Lớp hình từ tệp đặt trước hình vẽ bằng mã. Ưu tiên: rig/shape → PNG → hình mã cũ của renderer.
 * Thiếu tệp, tệp hỏng hay đang nạp thì renderer vẽ như cũ.
 *   ?gfx=rig     bật rig và shape (cùng PNG)
 *   ?gfx=off     tắt hẳn
 *   ?gfx=sample  chỉ dùng PNG mẫu kỹ thuật trong assets/gfx/_sample
 */
import type { Rect, RoomView, SimEvent, SimSnapshot } from '../contract/sim';
import type { Backgrounds, BgView } from '../render/backgrounds';
import type { Sprite, SpriteCache } from '../render/sprites';
import { artPhase, baseKey, candidates, entityKeys, phaseKeys } from './keys';
import { GFX_ROOT, type GfxEntry, type GfxManifest } from './manifest';
import type { Bitmap } from './raster';
import { entriesOf, strip, validateArt, type PaletteJson, type RigFile, type ShapeFile } from './rig';
import { GfxStore, type GfxFrame, type GfxIo, type MoveTiming } from './store';
import { bgKey, farCuts, floorRows, ninePieces, threePieces, variantAt } from './tiles';

type Ctx = CanvasRenderingContext2D;
/** png: chỉ PNG đã giao. rig: thêm rig và shape. */
export type GfxMode = 'png' | 'rig' | 'off' | 'sample';
/** Chế độ khi URL không ghi gì. Người ra đề duyệt hình rig rồi thì đổi thành 'rig'. */
export const DEFAULT_MODE: GfxMode = 'rig';
export type Store = GfxStore<ImageBitmap | HTMLCanvasElement, HTMLCanvasElement>;
export type Frame = GfxFrame<HTMLCanvasElement>;
/** Backgrounds.draw nhận camX đã nhân hệ số này (world.ts); chia lại để ra camera thật. */
const CODE_PARALLAX = 0.4;

const manifests = import.meta.glob<GfxManifest>('/assets/gfx/manifest.json', { eager: true, import: 'default' });
const urls = import.meta.glob<string>('/assets/gfx/**/*.png', { eager: true, import: 'default', query: '?url&no-inline' });
const combat = import.meta.glob<{ moves?: Record<string, MoveTiming> }>('/content/combat/*.json', { eager: true, import: 'default' });
export const moveTimings = Object.assign({}, ...Object.values(combat).map((f) => f.moves ?? {})) as Record<string, MoveTiming>;

export function gfxMode(): GfxMode {
  const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('gfx');
  return q === 'off' || q === 'sample' || q === 'rig' || q === 'png' ? q : DEFAULT_MODE;
}

function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  const c = el.getContext('2d') as Ctx;
  c.imageSmoothingEnabled = false;
  return [el, c];
}
export function toCanvas(b: Bitmap): HTMLCanvasElement {
  const [el, c] = canvas(b.w, b.h);
  c.putImageData(new ImageData(b.data, b.w, b.h), 0, 0);
  return el;
}

const io: Omit<GfxIo<ImageBitmap | HTMLCanvasElement, HTMLCanvasElement>, 'load'> = {
  size: (i) => [i.width, i.height],
  cut(image, sx, w, h, mirror) {
    const [el, c] = canvas(w, h);
    if (mirror) { c.translate(w, 0); c.scale(-1, 1); }
    c.drawImage(image, sx, 0, w, h, 0, 0, w, h);
    return el;
  },
  free: (i) => { if ('close' in i) i.close(); },
  warn: (message) => console.warn(message),
};
function pngStore(entries: Readonly<Record<string, GfxEntry>>): Store {
  return new GfxStore(entries, {
    ...io,
    async load(file) {
      const url = urls[`/${GFX_ROOT}/${file}`];
      if (!url) throw new Error('file missing');
      const res = await fetch(url);
      if (!res.ok) throw new Error(`http ${res.status}`);
      return createImageBitmap(await res.blob());
    },
  }, moveTimings);
}
/** Rig/shape đi chung đường với PNG: lần đầu cần tới khóa nào thì nướng dải khung của khóa đó. */
export function artStore(files: Readonly<Record<string, RigFile | ShapeFile>>, pal: PaletteJson): Store {
  const owner = new Map<string, RigFile | ShapeFile>();
  const entries: Record<string, GfxEntry> = {};
  for (const [path, f] of Object.entries(files)) {
    const bad = validateArt(f, f?.key ?? path, pal);
    if (bad.length) { console.warn(`gfx: ${path} ignored: ${bad[0]}`); continue; }
    for (const [k, e] of Object.entries(entriesOf(f))) { entries[k] = e; owner.set(k, f); }
  }
  return new GfxStore(entries, { ...io, load: async (key) => toCanvas(strip(owner.get(key) as RigFile, key, pal)) }, moveTimings);
}

/** Danh sách kho theo thứ tự ưu tiên; kho rig tới sau vài mili giây vì tải lười. */
export type Stores = Store[];
const made = new Map<GfxMode, Stores | null>();
/** Tăng mỗi lần thay kho rig, để gạch đã nướng sẵn được nướng lại. */
let version = 0;
/** Thay kho rig/shape của chế độ 'rig' (nạp lần đầu, và tải lại nóng ở trang xem thử). */
export function setArt(files: Readonly<Record<string, RigFile | ShapeFile>>, pal: PaletteJson): void {
  const list = gfxStores('rig') as Stores;
  if (rigStore) list.splice(list.indexOf(rigStore), 1);
  list.unshift((rigStore = artStore(files, pal)));
  // Vật cầm tay (rig mang viền sẵn) chỉ vẽ một lần mỗi nấc, không có khung sau để thay hình: nướng trước.
  const store = rigStore;
  void Promise.all(Object.values(files).filter((f) => f?.outline && f.key.startsWith('prop/')).map((f) => store.preload(f.key))).then(heldLoaded);
  version++;
}
let rigStore: Store | null = null;
let heldLoaded: () => void = () => undefined;
/** Xong khi hình vật cầm tay đã nướng; không bao giờ xong nếu lớp hình tắt. */
export const heldReady = new Promise<void>((done) => { heldLoaded = done; });
export function gfxStores(mode: GfxMode = gfxMode()): Stores | null {
  const hit = made.get(mode);
  if (hit !== undefined) return hit;
  const m = Object.values(manifests)[0];
  const png = mode === 'off' || !m ? {} : mode === 'sample' ? m.samples : m.entries;
  const list: Stores = Object.keys(png).length ? [pngStore(png)] : [];
  if (mode === 'rig') {
    void import('./rig-files').then((f) => { setArt(f.artFiles, f.paletteJson); })
      .catch((e: unknown) => console.warn('gfx: rigs unavailable', e));
  }
  // null khi tắt hoặc chưa có tệp nào: renderer giữ nguyên từng lệnh vẽ cũ.
  const out = list.length || mode === 'rig' ? list : null;
  made.set(mode, out);
  return out;
}

function firstOf<T>(stores: Stores, f: (s: Store) => T | null): T | null {
  for (const s of stores) { const r = f(s); if (r !== null) return r; }
  return null;
}
/** Tra một khóa qua mọi nguồn. state = EntityView.state nguyên bản. null = hãy vẽ bằng mã. */
export function lookup(key: string, state?: string, tick = 0, facing = 1, stores: Stores | null = gfxStores()): Frame | null {
  return stores && firstOf(stores, (s) => s.lookup(key, state, tick, facing));
}
/** Vẽ một khóa (biểu tượng, vật tĩnh…) với điểm neo đặt tại (x, y). false = chưa có hình, hãy vẽ bằng mã. */
export function drawGfx(c: Ctx, key: string, x: number, y: number, tick = 0, stores: Stores | null = gfxStores()): boolean {
  const f = lookup(key, undefined, tick, 1, stores);
  if (!f) return false;
  c.imageSmoothingEnabled = false;
  c.drawImage(f.image, Math.round(x) - f.ax, Math.round(y) - f.ay);
  return true;
}

/** Khóa lớp nền theo trạng thái ánh sáng của phòng, tra trong mọi kho. */
export const bgKeyOf = (stores: Stores | null, theme: string, layer: string, mood?: string): string => bgKey(theme, layer, mood, (k) => !!stores && stores.some((s) => k in s.entries));

/** Có hình riêng cho đúng dáng này không (không tính dáng thay thế). */
export const hasState = (stores: Stores | null, defId: string, kind: string, state: string): boolean => !!stores && stores.some((s) => s.has(`${baseKey(defId, kind)}/${state}`));

/** Khung cho một thực thể. Bản nhỏ của địch (phân thân) dùng khóa `<id>.small`, thiếu thì vẽ bằng mã. */
export function entityFrame(stores: Stores, defId: string, kind: string, state: string, h: number, tick: number, facing: number, phase = 1): Frame | null {
  const keys = phaseKeys(entityKeys(defId, kind, state), kind === 'boss' ? phase : 1);
  return firstOf(stores, (s) => {
    const full = kind === 'enemy' ? keys.map((k) => s.entries[k]?.hitbox?.[1]).find((v) => v !== undefined) : undefined;
    const small = full !== undefined && h < full * 0.8;
    return s.first(small ? candidates(baseKey(`${defId}.small`, kind), state) : keys, state, tick, facing);
  });
}

interface Baked { image: HTMLCanvasElement; x: number; y: number }
const sig = (rects: readonly Rect[]): string => rects.map((r) => `${r.x},${r.y},${r.w},${r.h}`).join(';');

/** Gạch của phòng, nướng lại khi hình học đổi. */
class RoomTiles {
  private readonly baked = new Map<string, { sig: string; list: Baked[] }>();
  constructor(private readonly stores: Stores) {}
  /** Trả các rect CHƯA có gạch để vẽ bằng mã. */
  draw(ctx: Ctx, room: RoomView): Pick<RoomView, 'solids' | 'platforms'> {
    /** near: những khối được coi là che mép. */
    const part = <T extends Rect>(role: 'solid' | 'platform' | 'shelf' | 'shutter', rects: T[], near: readonly Rect[] = rects): T[] => {
      if (!rects.length) return rects;
      const key = `tile/${room.theme}/${role}`;
      const got = firstOf(this.stores, (s) => { const f = s.lookup(key); return f && { s, e: f.entry }; });
      if (!got) return rects;
      const { s: store, e } = got;
      const s = e.slice ?? 16;
      const mark = `${version}.${this.stores.indexOf(store)}|${room.theme}|${sig(rects)}|${near === rects ? '' : sig(near)}`;
      let hit = this.baked.get(role);
      if (hit?.sig !== mark) {
        hit = { sig: mark, list: rects.filter((r) => r.w >= 1 && r.h >= 1).map((raw) => {
          const r = { x: Math.round(raw.x), y: Math.round(raw.y), w: Math.max(1, Math.round(raw.w)), h: Math.max(1, Math.round(raw.h)) };
          const [image, c] = canvas(r.w, role === 'platform' ? e.h : r.h);
          for (const p of role === 'platform' ? threePieces(r.w, s, e.h) : ninePieces(r, near, s, room)) {
            const f = store.at(key, variantAt(Math.floor((r.x + p.gx) / s), Math.floor((r.y + p.gy) / s), e.frames, e.weights));
            if (f) c.drawImage(f.image, p.sx, p.sy, p.sw, p.sh, p.dx, p.dy, p.sw, p.sh);
          }
          return { x: r.x, y: r.y, image };
        }) };
        this.baked.set(role, hit);
      }
      for (const b of hit.list) ctx.drawImage(b.image, b.x, b.y);
      return [];
    };
    // Khối cuốn được không tính là che mép tường và sàn: cuốn lên thì chỉ nướng lại chính nó, sàn dưới chân vẫn đủ mặt.
    const walls = room.solids.filter((r) => !r.role);
    const gates = (role: 'shelf' | 'shutter'): RoomView['solids'] => part(role, room.solids.filter((r) => r.role === role), room.solids);
    return { solids: [...part('solid', walls), ...gates('shelf'), ...gates('shutter')], platforms: part('platform', room.platforms) };
  }
}

function withoutFx(src: HTMLCanvasElement): HTMLCanvasElement {
  const px = (src.getContext('2d') as Ctx).getImageData(0, 0, src.width, src.height);
  let fx = false;
  for (let i = 3; i < px.data.length; i += 4) if (px.data[i] !== 0 && px.data[i] !== 255) { px.data[i] = 0; fx = true; }
  if (!fx) return src;
  const [el, c] = canvas(src.width, src.height);
  c.putImageData(px, 0, 0);
  return el;
}

/**
 * Nền: far thay hẳn nền mã; mid, near chồng lên.
 * Dọc: far trôi chậm (hệ số nhỏ hơn trục x), đáy khớp sàn khi camera ở đáy phòng, phần hở phía trên kéo dài hàng trên cùng (farCuts).
 * mid, near có chân đứng trên sàn nên đi cùng thế giới theo chiều dọc; khu rộng vẽ lại ở mỗi tầng.
 */
function drawLayers(stores: Stores, c: Ctx, theme: string, camX: number, view: BgView, code: () => void): void {
  const layers = ['far', 'mid', 'near'].map((l) => lookup(bgKeyOf(stores, theme, l, view.mood), undefined, 0, 1, stores));
  if (!layers[0]) code();
  for (const [i, f] of layers.entries()) {
    if (!f) continue;
    const w = f.entry.w;
    const off = Math.round((((camX * (f.entry.parallax ?? CODE_PARALLAX)) % w) + w) % w);
    for (let x = -off; x < c.canvas.width; x += w) {
      if (i > 0) { for (const y of floorRows(view)) c.drawImage(f.image, x, y); continue; }
      for (const r of farCuts(view)) c.drawImage(f.image, 0, r.sy, w, r.sh, x, r.dy, w, r.dh);
    }
  }
}

/**
 * ĐIỂM MÓC DUY NHẤT của renderer (constructor của CanvasWorldRenderer): bọc nền, bộ nhớ sprite, hàm vẽ phòng
 * và hàm nhận sự kiện của `host` (để biết trùm đã sang pha 2). Trả hàm vẽ phòng để renderer dùng thay hàm cũ.
 */
export function attachGfx(host: { events(list: readonly SimEvent[]): void }, ctx: Ctx, bg: Backgrounds, sprites: SpriteCache, drawRoom: (s: SimSnapshot) => void, stores: Stores | null = gfxStores()): (s: SimSnapshot) => void {
  if (!stores) return drawRoom;
  const phases = new Map<string, number>();
  let lastTick = -1;
  const codeEvents = host.events.bind(host);
  host.events = (list) => {
    for (const e of list) if (e.type === 'phase') phases.set(e.bossId, artPhase(e.bossId, e.phase));
    codeEvents(list);
  };
  const wrapped = new WeakMap<HTMLCanvasElement, Sprite>();
  const codeSprite = sprites.get.bind(sprites);
  sprites.get = (defId, kind, pose, w, h, tone, facing) => {
    const f = entityFrame(stores, defId, kind, pose.state ?? 'idle', h, pose.tick, facing, phases.get(defId));
    if (!f) return codeSprite(defId, kind, pose, w, h, tone, facing);
    let s = wrapped.get(f.image);
    if (!s) wrapped.set(f.image, (s = { body: f.image, tints: new Map(), outlines: new Map(), dx: -f.ax, dy: -f.ay }));
    return s;
  };
  // Viền mực chỉ ôm thân hình: bỏ điểm ảnh hiệu ứng (alpha < 255) trước khi sinh viền.
  const codeOutline = sprites.outline.bind(sprites);
  const bodies = new WeakMap<Sprite, Sprite>();
  sprites.outline = (s, color) => {
    if (wrapped.get(s.body) !== s) return codeOutline(s, color);
    let b = bodies.get(s);
    if (!b) bodies.set(s, (b = { ...s, body: withoutFx(s.body), tints: new Map(), outlines: new Map() }));
    return codeOutline(b, color);
  };
  const codeBg = bg.draw.bind(bg);
  let theme = '';
  bg.draw = (c, id, camX, y, view = { camY: 0, h: 270, zone: false }) => {
    if (id !== theme) {
      theme = id;
      for (const s of stores) {
        s.release((k) => /^(tile|bg)\//.test(k) && k.split('/')[1] !== id);
        void s.preload(`tile/${id}`);
        void s.preload(`bg/${id}`);
      }
    }
    drawLayers(stores, c, id, camX / CODE_PARALLAX, view, () => codeBg(c, id, camX, y));
  };
  const tiles = new RoomTiles(stores);
  return (s) => {
    if (s.tick < lastTick) phases.clear(); // trận mới hoặc tua lại
    lastTick = s.tick;
    const rest = tiles.draw(ctx, s.room);
    if (rest.solids.length || rest.platforms.length) drawRoom({ ...s, room: { ...s.room, ...rest } });
  };
}

// Lúc phát triển (npx vite): sửa tệp rig/shape là game đang mở với ?gfx=rig đổi hình ngay.
import.meta.hot?.accept('./rig-files.ts', (m) => {
  const f = m as unknown as typeof import('./rig-files') | undefined;
  if (f && rigStore) setArt(f.artFiles, f.paletteJson);
});
