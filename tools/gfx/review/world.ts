/** Toàn cảnh khu rộng và phòng mẫu, vẽ bằng CanvasWorldRenderer của game. */
import type { RoomFile, RoomSpec } from '../../../src/contract/content';
import type { EntityView, SignalId, SimSnapshot, TelegraphView } from '../../../src/contract/sim';
import type { Stores } from '../../../src/gfx/index';
import { t } from '../../../src/i18n';
import { describeInteracts } from '../../../src/render/interacts';
import { CanvasWorldRenderer } from '../../../src/render/world';
import { assemble, createSim, loadDefs } from '../../../src/sim/index';
import { canvas, db, palette, preload, wait, type Ctx } from './art';

const W = 480;
const H = 270;
const { defs } = loadDefs(db);
const rooms = Object.entries(db.files).filter(([p]) => p.startsWith('content/rooms/')).flatMap(([, f]) => (f as RoomFile).rooms ?? []);
export const zoneIds = Object.keys(defs.zones).filter((id) => rooms.some((r) => r.zone === id));
export const themes = Object.keys((db.files['content/art/palette.json'] as { themes: Record<string, unknown> }).themes);
const roomOf = (zone: string): RoomSpec => rooms.find((r) => r.zone === zone) as RoomSpec;
export const zoneTitle = (id: string): string => t(roomOf(id).titleKey ?? id);

/** Vẽ một ảnh chụp ở (camX, camY) lên canvas w×270; vẽ lại vài lần để mọi hình tải lười kịp vào. */
async function shoot(stores: Stores, s: SimSnapshot, room: RoomSpec, w: number, cams: readonly number[], onto: Ctx): Promise<void> {
  const [el, c] = canvas(w, H);
  const r = new CanvasWorldRenderer(c, palette, () => ({ shake: false, reduceFlash: false, debug: false }), describeInteracts(room, new Set()));
  r.resize();
  await preload(stores, `tile/${s.room.theme}`);
  await preload(stores, `bg/${s.room.theme}`);
  const at = (camY: number): void => { const f = { ...s, camera: { x: 0, y: camY } }; c.clearRect(0, 0, w, H); r.draw(f, f, 1); };
  for (let i = 0; i < 4; i++) { for (const y of cams) at(y); await wait(250); }
  cams.forEach((y, k) => { at(y); onto.drawImage(el, 0, k * H); });
  r.destroy();
}

/** Cả khu ở 1×. Mỗi ô lấy từ một lượt sim đứng đúng ô đó, vì sim chỉ dựng 3×3 ô quanh người chơi. */
export async function zoneMap(stores: Stores, id: string, seed: number): Promise<{ image: HTMLCanvasElement; cols: number; rows: number; cells: number; enemies: number }> {
  const room = roomOf(id);
  const L = assemble(defs.zones[id] as Parameters<typeof assemble>[0], defs.chunks, seed, {});
  let all: SimSnapshot | null = null;
  L.grid.forEach((i, n) => {
    const [cx, cy] = [n % L.cols, Math.floor(n / L.cols)];
    const [ox, oy] = [cx * W, cy * H];
    if (i < 0) return;
    const cell = L.cells[i];
    const entry = cell?.role === 'entry';
    const sim = createSim({ mode: 'story', seed, roomId: room.id, teams: [{ control: 'p1', members: ['an'] }], zone: { layoutSeed: seed, ...(entry ? {} : { at: { x: ox + W / 2, y: oy + 236 } }) } }, db);
    const s = sim.snapshot();
    const inside = (x: number, y: number): boolean => x >= ox && x < ox + W && y >= oy && y < oy + H;
    const keep: SimSnapshot = {
      ...s,
      room: { ...s.room, solids: s.room.solids.filter((r) => inside(r.x, r.y)), platforms: s.room.platforms.filter((r) => inside(r.x, r.y)) },
      entities: s.entities.filter((e) => (e.kind === 'fighter' ? entry : inside(e.x + e.w / 2, e.y + e.h - 2))).map((e) => ({ ...e, id: (i + 1) * 100_000 + e.id })),
      interacts: s.interacts.filter((v) => inside(v.x, v.y - 2)).map((v) => ({ ...v, inRange: entry && v.inRange })),
      telegraphs: [],
    };
    if (!all) { all = keep; return; }
    all.room.solids.push(...keep.room.solids); all.room.platforms.push(...keep.room.platforms);
    all.entities.push(...keep.entities); all.interacts.push(...keep.interacts);
  });
  const s = all as SimSnapshot | null;
  if (!s) throw new Error(`${id}: empty layout`);
  // Ô lưới trống là đá đặc, đúng như game.
  L.grid.forEach((i, n) => { if (i < 0) s.room.solids.push({ x: (n % L.cols) * W, y: Math.floor(n / L.cols) * H, w: W, h: H }); });
  s.room.w = L.cols * W; s.room.h = L.rows * H;
  const [image, c] = canvas(s.room.w, s.room.h);
  await shoot(stores, s, room, s.room.w, Array.from({ length: L.rows }, (_, k) => k * H), c);
  return { image, cols: L.cols, rows: L.rows, cells: L.cells.length, enemies: s.entities.filter((e) => e.kind === 'enemy').length };
}

const SIGNALS: readonly SignalId[] = ['sig.strike', 'sig.unblockable', 'sig.parryable', 'sig.zone', 'sig.certain', 'sig.probable'];
const SPARE = ['enemy.ban_nhap', 'enemy.vi_phan', 'enemy.mau_lap'];
/** Phòng 480×270 của một theme: An, hai quái của khu cùng theme, một vùng báo đòn. */
export async function sampleRoom(stores: Stores, theme: string): Promise<{ image: HTMLCanvasElement; room: string; foes: string[]; signal: SignalId }> {
  const order = ['hall', 'arena', 'hub', 'corridor', 'twin', 'bridge', 'vertical'];
  const list = rooms.filter((r) => r.theme === theme && !r.zone && !/^(room\.(test|tut)|arena)\./.test(r.id));
  const room = [...list].sort((a, b) => order.indexOf(a.template) - order.indexOf(b.template))[0] ?? rooms.find((r) => r.theme === theme && !r.zone);
  if (!room) throw new Error(`${theme}: no plain room`);
  const s = createSim({ mode: 'story', seed: 11, roomId: room.id, teams: [{ control: 'p1', members: ['an'] }] }, db).snapshot();
  const an = s.entities.find((e) => e.kind === 'fighter') as EntityView;
  const floor = an.y + an.h;
  an.x = 150 - an.w / 2; an.facing = 1;
  const pool = Object.values(defs.zones).filter((z) => z.theme === theme).flatMap((z) => z.enemies.flatMap((b) => b.pool.map((p) => p.defId)));
  const foes = [...new Set([...pool, ...SPARE])].filter((id) => defs.enemies[id]).slice(0, 2);
  const enemies = foes.map((id, k): EntityView => {
    const d = defs.enemies[id] as (typeof defs.enemies)[string];
    const attack = Object.values(d.moves)[0];
    return { id: 9000 + k, kind: 'enemy', defId: id, team: 1, x: (k ? 410 : 300) - d.w / 2, y: floor - d.h - (d.fly ? 40 : 0), w: d.w, h: d.h, facing: -1, state: k || !attack ? 'idle' : `move:${attack}:startup`, stateTick: k ? 0 : 12, flags: 0, colorKey: d.colorKey, hp: d.hp, maxHp: d.hp };
  });
  const signal = SIGNALS[themes.indexOf(theme) % SIGNALS.length] as SignalId;
  const sign: TelegraphView = { id: 1, shape: 'rect', x: 200, y: floor - 44, w: 90, h: 44, style: signal === 'sig.unblockable' ? 'hatch' : 'dashed', signal, ticksLeft: 24, ticksTotal: 40, ...(signal === 'sig.probable' ? { probability: 0.6 } : {}) };
  const view: SimSnapshot = { ...s, entities: [an, ...enemies], telegraphs: [sign] };
  const [image, c] = canvas(W, H);
  await shoot(stores, view, room, W, [Math.max(0, s.room.h - H)], c);
  return { image, room: room.id, foes, signal };
}
