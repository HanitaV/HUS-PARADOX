/**
 * npm run gfx:inventory → assets/gfx/INVENTORY.md + inventory.json: mọi khóa hình game cần, suy từ dữ liệu thật
 * (combat, zones, rooms, story, mã renderer) cộng một lượt chạy mô phỏng ngắn qua mọi phòng để bắt state và kích thước thật.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ContentDb, RoomFile, RoomSpec } from '../../src/contract/content';
import type { StoryFile } from '../../src/contract/story';
import { baseKey, candidates, entityKeys, moveOf, slotOf } from '../../src/gfx/keys';
import { FAMILIES, GFX_ROOT, type GfxSpec } from '../../src/gfx/manifest';
import { MOMENT_TICKS } from '../../src/render/moments';
import { sceneryOf } from '../../src/render/scenery';
import { variantOf } from '../../src/render/props';
import { HELD_ART, STORY_PROPS, storyPropSize } from '../../src/render/story-props';
import { createSim, makeStoryBot } from '../../src/sim/index';
import { readContentDb } from '../lib/read-content';
import { ROOT, scanArt, type ArtSource } from './scan';

export interface InventoryItem extends GfxSpec {
  key: string;
  lot: string;
  /** Không có thì còn dùng hình gần nghĩa (cùng pha) hoặc hình mã; không tính vào % hoàn thành. */
  optional?: boolean;
  minFrames: number;
  frames: number;
  /** Hình phải có vùng trong suốt. */
  alpha: boolean;
  maxColors: number;
  /** Độ dài thật theo frame data, tick. null = tự do. */
  ticks: number | null;
  wired: boolean;
  note?: string;
}
export interface Inventory { version: 1; lots: { id: string; title: string }[]; items: InventoryItem[] }

interface Move { startup: number; active: number; recovery: number; hits?: { box: [number, number, number, number] }[] }
interface Unit { w: number; h: number; moves?: Record<string, string> }
type Obj = { kind: string; w: number; h: number };
const up = (n: number, to: number): number => Math.ceil(n / to) * to;

interface Seen { kind: string; w: number; h: number; states: Set<string> }
/** Chạy mỗi phòng một đoạn ngắn. Phòng lỗi thì bỏ qua và báo, vì sim có thể đang được sửa. */
export function sweep(db: ContentDb, ticks: number, warn: (m: string) => void): Map<string, Seen> {
  const seen = new Map<string, Seen>();
  for (const r of roomsOf(db)) {
    const duel = r.id.startsWith('arena.');
    try {
      const teams = duel ? [['an', 'linh'], ['quang', 'son']] : [['an', 'linh']];
      const sim = createSim({ mode: duel ? 'duel' : 'story', seed: 11, roomId: r.id, teams: teams.map((members) => ({ control: duel ? 'ai' : 'p1', members })) }, db);
      const bot = makeStoryBot();
      for (let i = 0; i < ticks && !sim.result(); i++) {
        const s = sim.snapshot();
        for (const e of s.entities) {
          const id = `${e.kind}|${variantOf(e.defId, r.id)}`;
          const at = seen.get(id);
          if (!at) seen.set(id, { kind: e.kind, w: Math.round(e.w), h: Math.round(e.h), states: new Set([e.state]) });
          else { at.states.add(e.state); if (e.h > at.h) { at.w = Math.round(e.w); at.h = Math.round(e.h); } }
        }
        sim.step(duel ? [0, 0] : [bot(s)]);
      }
    } catch (e) { warn(`sweep: ${r.id} skipped (${e instanceof Error ? e.message : String(e)})`); }
  }
  return seen;
}
const roomsOf = (db: ContentDb): RoomSpec[] => Object.entries(db.files).filter(([p]) => p.startsWith('content/rooms/')).flatMap(([, f]) => (f as Partial<RoomFile>).rooms ?? []);

/** State có nghĩa của vật, theo src/sim/ext/README.md và src/sim/zone/terrain.ts. Lượt chạy sim bổ sung thứ còn thiếu. */
const AXES = ['axis:h', 'axis:v', 'axis:d'];
const PROP_STATES: Readonly<Record<string, readonly string[]>> = {
  'prop.ds.axis_mark': AXES, 'prop.ds.part': [...AXES, ...AXES.map((a) => `home:${a}`)], 'prop.ds.base': AXES,
  'prop.ds.node': ['lit', 'off', 'cut', 'lock'].flatMap((m) => AXES.map((a) => `${m}:${a}`)),
  'prop.dau_day': ['idle', 'crank:off', 'crank:on'], 'prop.bang_lop': ['idle', 'sign:l:x', 'sign:r:x', 'sign:u:x', 'sign:d:x'],
  'prop.xs.ghe_vang': ['absent', 'counted'], 'prop.xs.nguon': ['idle', 'emit', 'receive', 'cut'], 'prop.xs.ghe_trong': ['idle', 'rest:new', 'rest:used'],
  'prop.ong_cap': ['tube:open', 'tube:shut'],
};
for (const m of ['tron', 'vuong', 'tam_giac']) for (const z of ['sort', 'sort_zone']) (PROP_STATES as Record<string, readonly string[]>)[`prop.${z}.${m}`] = ['idle', 'locked'];
const TERRAIN: Readonly<Record<string, readonly string[]>> = {
  fold: ['down', 'up', 'warn'], lamp: ['on', 'off', 'warn'], wind: ['on', 'off', 'warn'], tremor: ['on', 'off', 'warn'], belt: ['on'], dark: ['on'], wait: ['idle', 'filling', 'held'], tube: ['open', 'shut'],
};
const SIGNALS = ['sig.strike', 'sig.unblockable', 'sig.parryable', 'sig.zone', 'sig.certain', 'sig.probable', 'sig.safe', 'sig.objective'];
/** Khu mở đầu và khu rộng đầu tiên sau D1. */
const FIRST_THEMES = ['archive', 't1', 'hamic'];
/** Theme có bản nền xa riêng cho trạng thái ánh sáng của phòng. */
const MOODS: Readonly<Record<string, readonly string[]>> = { hamic: ['dawn'], signal: ['dawn', 'night'], t1: ['night'], t5: ['night'], archive: ['night'], cache: ['night'] };
/** State có thật trong sim nhưng lượt chạy ngắn không chắc gặp (src/sim/ext/enemies.ts, boss_ds.ts, boss_gt.ts). [state, tick, lặp, ghi chú] */
const RARE: Readonly<Record<string, readonly (readonly [string, number | null, boolean, string])[]>> = {
  'mini.tiep_tuyen': [['turn', null, false, 'thương trượt sang góc mới rồi dừng: góc ấy là lời báo'], ['rest', null, true, 'mệt, vòng xẹp: lúc nên đánh']],
  'enemy.hang_phu': [['turn', null, false, 'đứng im đổi trục']],
  'enemy.mau_lap': [['split', null, false, 'đang tách bản sao']],
  'enemy.tiem_can': [['turn', null, false, 'giật mình, rụt lại lùi ra']],
  'enemy.te_te': [['rest', null, true, 'nhảy xong ngửa bụng: lúc nên đánh']],
  'enemy.phan_bao': [['swell', 78, false, 'phồng lên sắp chia đôi; đánh lúc này thì nó chia thật'], ['rest', null, true, 'xẹp xuống nằm thở: lúc nên đánh']],
  'mini.rua_tong': [['rest', null, true, 'lật nghiêng, mệt: lúc nên đánh']],
  'mini.xich_ba': [['rest', null, true, 'nằm bẹp nghỉ: lúc nên đánh']],
  'boss.ds': [['phase', null, false, 'chuyển pha, bất tử'], ['open', null, true, 'hở, nên đánh']],
  'boss.gt': [['phase.startup', null, false, 'chuyển pha']],
  'boss.tcc': [['phase', null, false, 'chuyển pha, bất tử'], ['open', null, true, 'nút lỏng, nên đánh'], ['cast.yen_ngua', null, true, 'chỉ từ mức khó trở lên'], ['cast.hoi_tu', null, true, 'cuộn về một điểm']],
};
/** Trùm đổi hình ở pha 2: khóa `boss/<id>.p2/<dáng>`, thiếu dáng nào thì dùng dáng pha 1. */
const CORE2 = ['idle', 'run', 'hitstun', 'ko', 'stagger', 'attack.startup', 'attack.active', 'attack.recovery'];
const tri = (...slots: string[]): string[] => slots.flatMap((s) => ['startup', 'active', 'recovery'].map((p) => `${s}.${p}`));
/** Dáng thật sự gặp ở pha 2 (src/sim/ext/boss_*.ts). `thrust_bridge` cố ý vắng: không pha nào vẽ riêng nên tự về attack của đúng pha. */
const PHASE2: Readonly<Record<string, readonly string[]>> = {
  'boss.ds': [...CORE2, 'open', 'cast.project', 'cast.sweep', 'cast.aim'],
  'boss.gt': [...CORE2, ...tri('thrust2', 'thrust_easy', 'strike_prop', 'dive', 'sweep', 'halve')],
  'boss.xs': [...CORE2, ...tri('mean'), 'cast'],
  'boss.tcc': ['idle', 'spawn', 'run', 'hitstun', 'ko', 'stagger', 'open', 'phase', ...tri('attack', 'chieu', 'go', 'cham3', 'chieu3', 'go3', 'lao'), ...['o_gian', 'yen_ngua', 'truc_chinh', 'nhay_o', 'nua_dien_tich', 'chia_min', 'hoi_tu'].map((c) => `cast.${c}`)],
};
/** Khóa agent mỹ thuật hay hỏi mà KHÔNG có trong bảng, kèm lý do. In vào cuối INVENTORY.md. */
export const EXCLUDED: readonly (readonly [string, string])[] = [
  ['every object with "kind": "zone" (`obj.chem_zone`, `obj.chem_residue`, `obj.chem_trap`, `obj.spike`, `obj.explosion`, `obj.tag_burst`, `obj.spore`, `obj.spore_bloom`, `obj.mark_gate`, `obj.updraft`, `obj.gt.giu_bac`, `prop.hold_zone`, tools `chalk`, `compass`, `reel`, `trace`)', 'the renderer always draws a zone as its danger-signal pattern, exactly as large as the hitbox; a picture there would hide where the hit is. Do not draw.'],
  ['`prop/obj.beam`', 'its length depends on the room, so it stays code-drawn.'],
  ['`prop/prop.carry`', 'engine fallback only: every carry room names its own `propId`, and those are listed.'],
];
/** Có lời thoại nhưng chưa cảnh nào xếp vào `stage.cast`: vẽ sẵn, truyện thêm tên vào cast là hiện. KHÔNG BAO GIỜ thêm Hà. */
const VOICE_ONLY = ['bich', 'doan', 'nhan'];
/** Kéo dài tùy phòng nên không vẽ bằng ảnh cố định. */
const CODE_ONLY = new Set(['obj.beam']);

export function buildInventory(db: ContentDb, ticks = 900, warn: (m: string) => void = () => undefined): Inventory {
  const combat = Object.entries(db.files).filter(([p]) => p.startsWith('content/combat/')).map(([, f]) => f as Record<string, unknown>);
  const merge = <T>(k: string): Record<string, T> => Object.assign({}, ...combat.map((f) => (f[k] && !Array.isArray(f[k]) ? f[k] : {}))) as Record<string, T>;
  const moves = merge<Move>('moves');
  const objects = merge<Obj>('objects');
  const enemies = merge<Unit>('enemies');
  const terrain = merge<{ kind: string; w?: number; h?: number }>('terrain');
  const file = <T>(p: string): T => (db.files[p] ?? {}) as T;
  const fighters = file<{ fighters: (Unit & { id: string; playable: boolean })[] }>('content/combat/fighters.json').fighters ?? [];
  const rules = file<{ dodge?: { total: number }; guard?: { breakStun: number } }>('content/combat/rules.json');
  const themes = Object.keys(file<{ themes?: object }>('content/art/palette.json').themes ?? {});
  const rooms = roomsOf(db);
  const seen = sweep(db, ticks, warn);

  const items = new Map<string, InventoryItem>();
  const lots: { id: string; title: string }[] = [];
  const lot = (id: string, title: string): string => { if (!lots.some((l) => l.id === id)) lots.push({ id, title }); return id; };
  type Extra = Partial<InventoryItem> & Pick<InventoryItem, 'w' | 'h'>;
  const add = (key: string, lotId: string, o: Extra): void => {
    if (items.has(key)) return;
    items.set(key, {
      key, lot: lotId, render: 'strip', fps: 0, loop: false, anchor: [o.w / 2, o.h], flip: true, minFrames: 1, frames: o.minFrames ?? 1, alpha: true, maxColors: 32, ticks: null,
      wired: FAMILIES[key.split('/')[0] as string]?.wired ?? false, ...o,
    });
  };

  /** Khung đủ chứa thân và hộp đòn; bề ngang đối xứng để lật được. */
  const frameFor = (u: Unit, list: (Move | undefined)[]): { w: number; h: number; anchor: [number, number] } => {
    const boxes = list.flatMap((m) => m?.hits ?? []).map((h) => h.box);
    const reach = Math.max(u.w * 0.9 + 14, ...boxes.map((b) => Math.max(Math.abs(b[0]), Math.abs(b[0] + b[2])) + 6));
    const w = Math.min(192, Math.max(up(u.w * 2 + 24, 16), up(reach * 2, 16)));
    const h = Math.min(144, Math.max(up(u.h + 14, 8), up(Math.max(0, ...boxes.map((b) => b[1] + b[3])) + 6, 8)));
    return { w, h, anchor: [w / 2, h] };
  };
  const CORE: Readonly<Record<string, Partial<InventoryItem>>> = {
    idle: { minFrames: 2, frames: 4, fps: 6, loop: true, note: 'thở nhẹ, chân đứng yên' }, run: { minFrames: 4, frames: 8, fps: 15, loop: true, note: 'chân chạm đất ở hàng cuối' },
    jump: { note: 'đang bay lên' }, fall: { note: 'đang rơi' }, guard: { note: 'vật cầm che trước ngực' },
    dodge: { minFrames: 2, frames: 4, fps: 12, ticks: rules.dodge?.total ?? null, note: 'lướt thấp' }, hitstun: { minFrames: 1, frames: 2, fps: 12, note: 'bật ngửa' },
    ko: { minFrames: 1, frames: 4, fps: 10, note: 'ngã, khung cuối giữ nguyên; không máu' },
    spawn: { frames: 2, fps: 8, optional: true, note: 'hiện ra' }, blockstun: { optional: true, note: 'đỡ trúng đòn, lùi 2 px' },
    guardbreak: { optional: true, frames: 2, fps: 6, ticks: rules.guard?.breakStun ?? null, note: 'thế đỡ vỡ, ngực hở' }, stagger: { optional: true, frames: 2, fps: 6, note: 'choáng vì bị đỡ đúng lúc' },
    getup: { optional: true, frames: 3, fps: 12, ticks: MOMENT_TICKS.getup, note: 'đứng dậy sau khi gục; thiếu thì dùng state thật của sim' }, tag_in: { optional: true, frames: 3, fps: 12, ticks: MOMENT_TICKS.tag_in, note: 'vừa vào sân; thiếu thì dùng state thật của sim' },
    tag_out: { optional: true, frames: 3, fps: 12, ticks: MOMENT_TICKS.tag_out, note: 'rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ' }, parry: { optional: true, frames: 2, fps: 12, note: 'mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard' },
  };
  const phases = (base: string, slot: string, id: string | undefined, lotId: string, f: Extra, optional: boolean): void => {
    const m = id ? moves[id] : undefined;
    for (const [phase, note] of [['startup', 'lấy đà, bóng dáng khác hẳn idle'], ['active', 'vươn tới hộp đòn'], ['recovery', 'thu về, trông hở']] as const) {
      const ticks = m?.[phase] ?? null;
      add(`${base}/${slot}.${phase}`, lotId, { ...f, minFrames: 1, frames: ticks ? Math.max(1, Math.min(6, Math.round(ticks / 5))) : 1, ticks, optional, note: `${note}${m?.hits?.[0] ? `; hộp đòn ${m.hits[0].box.join(',')}` : ''}` });
    }
  };
  const unit = (base: string, u: Unit, lotId: string, core: readonly string[], slots: Record<string, string>, extra: Iterable<string> = []): void => {
    const std = { ...frameFor(u, []), hitbox: [u.w, u.h] as [number, number] };
    for (const s of core) add(`${base}/${s}`, lotId, { ...std, ...CORE[s] });
    const main = slots['attack'] ?? Object.values(slots)[0];
    if (main) phases(base, 'attack', main, lotId, { ...std, ...frameFor(u, [moves[main]]) }, false);
    for (const id of Object.values(slots)) if (id !== main && moves[id]) phases(base, slotOf(id), id, lotId, { ...std, ...frameFor(u, [moves[id]]) }, true);
    for (const s of extra) {
      const mv = moveOf(s);
      if (mv) { if (mv.id !== main && slotOf(mv.id) !== 'attack') phases(base, slotOf(mv.id), moves[mv.id] ? mv.id : undefined, lotId, { ...std, ...frameFor(u, [moves[mv.id]]) }, true); }
      else { const key = candidates(base, s)[0] as string; add(key, lotId, { ...std, ...(CORE[s] ?? { frames: 2, fps: 6, optional: true, note: 'state riêng của sim' }), optional: true }); }
    }
  };
  const statesOf = (kinds: string[], id: string): Set<string> => new Set(kinds.flatMap((k) => [...(seen.get(`${k}|${id}`)?.states ?? [])]));

  // 1. Đấu sĩ
  const FIGHTER = ['idle', 'run', 'jump', 'fall', 'guard', 'dodge', 'hitstun', 'ko', 'blockstun', 'guardbreak', 'getup', 'tag_in', 'tag_out', 'parry'];
  for (const f of fighters) {
    const id = lot(`actor-${f.id}`, `Nhân vật: ${f.id}${f.id === 'an' ? ' (nữ)' : ''}`);
    const own = Object.fromEntries(Object.entries(f.moves ?? {}).filter(([, m]) => moves[m]));
    const more = Object.keys(moves).filter((m) => m.startsWith(`move.${f.id}.`));
    unit(`actor/${f.id}`, f, id, FIGHTER, { ...own, ...Object.fromEntries(more.map((m) => [m, m])) });
    const std = { ...frameFor(f, []), hitbox: [f.w, f.h] as [number, number] };
    phases(`actor/${f.id}`, 'tool', undefined, id, std, true);
    if (moves['move.flask']) phases(`actor/${f.id}`, 'flask', 'move.flask', id, std, true);
  }
  // 2. Gạch và nền
  const tiles = (t: string, l: string): void => {
    add(`tile/${t}/solid`, l, { w: 48, h: 48, anchor: [0, 0], render: 'nine', slice: 16, flip: false, alpha: false, maxColors: 48, frames: 4, note: '3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô' });
    add(`tile/${t}/platform`, l, { w: 48, h: 12, anchor: [0, 0], render: 'three', slice: 16, flip: false, maxColors: 48, frames: 3, note: '3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px' });
    const gate = { w: 48, h: 48, anchor: [0, 0] as [number, number], render: 'nine' as const, slice: 16, flip: false, alpha: false, maxColors: 48, optional: true };
    if (/^(archive|cache)$/.test(t)) add(`tile/${t}/shelf`, l, { ...gate, note: 'kệ cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã' });
    else add(`tile/${t}/shutter`, l, { ...gate, note: 'cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã' });
    const layer = { w: 480, h: 270, anchor: [0, 0] as [number, number], render: 'layer' as const, flip: false, maxColors: 64 };
    add(`bg/${t}/far`, l, { ...layer, alpha: false, parallax: 0.2, note: 'đặc, lặp ngang không lộ đường nối' });
    for (const m of MOODS[t] ?? []) add(`bg/${t}/far_${m}`, l, { ...layer, alpha: false, parallax: 0.2, optional: true, note: `thay far khi phòng ở trạng thái ${m} (content/art/lighting.json)` });
    // Đêm đổi cả màu đồ vật và xà trần, nên có đủ ba lớp.
    if (MOODS[t]?.includes('night')) for (const [k, parallax] of [['mid', 0.4], ['near', 0.6]] as const) add(`bg/${t}/${k}_night`, l, { ...layer, parallax, optional: true, note: `thay ${k} khi phòng ở trạng thái night` });
    add(`bg/${t}/mid`, l, { ...layer, parallax: 0.4, note: 'trong suốt, đồ vật lớn' });
    add(`bg/${t}/near`, l, { ...layer, parallax: 0.6, optional: true, note: 'trong suốt, tối; không che chỗ chơi' });
  };
  const first = lot('tiles-first', 'Gạch và nền: khu đầu (archive, t1, hamic)');
  for (const t of FIRST_THEMES) if (themes.includes(t)) tiles(t, first);
  // 3. Tín hiệu
  const sigs = lot('signals', 'Tín hiệu nguy hiểm');
  for (const s of SIGNALS) add(`signal/${s}`, sigs, { w: 17, h: 17, anchor: [8, 8], flip: false, maxColors: 8, note: 'mỗi tín hiệu một HÌNH riêng, đọc được khi mất màu' });
  // 4–5. Địch, trùm
  const ENEMY = ['idle', 'run', 'hitstun', 'ko', 'spawn', 'stagger'];
  const mob = lot('enemies', 'Địch');
  const mini = lot('minibosses', 'Trùm phụ');
  const boss = lot('bosses', 'Trùm');
  for (const [id, u] of Object.entries(enemies)) {
    const kind = id.startsWith('boss.') ? 'boss' : 'enemy';
    const l = kind === 'boss' ? boss : id.startsWith('mini.') ? mini : mob;
    const std = { ...frameFor(u, []), hitbox: [u.w, u.h] as [number, number] };
    for (const [s, t, loop, note] of RARE[id] ?? []) add(`${baseKey(id, kind)}/${s}`, l, { ...std, frames: 2, fps: 6, loop, ticks: t, optional: true, note });
    unit(baseKey(id, kind), u, l, ENEMY, u.moves ?? {}, statesOf([kind], id));
    for (const s of PHASE2[id] ?? []) {
      const one = items.get(`${baseKey(id, kind)}/${s}`);
      if (!one) { warn(`phase 2: ${id} never reached ${s}`); continue; }
      add(`${baseKey(id, kind)}.p2/${s}`, l, { ...one, key: `${baseKey(id, kind)}.p2/${s}`, optional: true, note: 'dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1' });
    }
    if (id === 'enemy.vi_phan' || id === 'enemy.mau_lap' || id === 'enemy.phan_bao') { // tách đôi khi bị đánh; phân bào chỉ đời thứ hai mới nhỏ tới mức này
      const s = id === 'enemy.phan_bao' ? { ...u, w: Math.round(u.w * 0.55), h: Math.round(u.h * 0.6) } : { ...u, w: Math.round(u.w * 0.7), h: Math.round(u.h * 0.72) };
      const std = { ...frameFor(s, []), hitbox: [s.w, s.h] as [number, number] };
      for (const st of ['idle', 'run', 'hitstun', 'ko']) add(`enemy/${id}.small/${st}`, l, { ...std, ...CORE[st], optional: true, note: 'bản nhỏ sau khi tách' });
      phases(`enemy/${id}.small`, 'attack', Object.values(u.moves ?? {})[0], l, std, true);
    }
  }
  // 6. Vật trong khu
  const doors = lot('props', 'Vật trong khu, cửa, đạn');
  for (const [s, note] of [['open', 'mũi tên/khe sáng'], ['locked', 'có then chắn'], ['done', 'mờ, đã xong']]) add(`door/${s}`, doors, { w: 40, h: 48, hitbox: [26, 44], flip: false, note: note as string });
  for (const [s, note] of [['portal.open', 'đường tắt đã mở'], ['portal.shut', 'đường tắt còn đóng']]) add(`door/${s}`, doors, { w: 40, h: 48, hitbox: [24, 40], flip: false, note: note as string });
  for (const p of ['currency', 'tool', 'upgrade']) add(`pickup/${p}`, doors, { w: 24, h: 24, hitbox: [14, 14], flip: false, minFrames: 1, frames: 4, fps: 6, loop: true, note: p === 'currency' ? 'tờ nháp nhặt được' : 'hình chung khi món chưa có hình riêng' });
  const props = new Map<string, { w: number; h: number; states: Set<string> }>();
  const prop = (id: string, w: number, h: number, states: Iterable<string> = []): void => {
    if (CODE_ONLY.has(id) || id === 'prop.exit' || id === 'prop.layer_door') return;
    const p = props.get(id) ?? { w, h, states: new Set<string>() };
    if (h > p.h) { p.w = w; p.h = h; }
    for (const s of states) if (!s.startsWith('pickup:')) p.states.add(s);
    props.set(id, p);
  };
  for (const [id, s] of seen) if (['prop', 'payload', 'projectile', 'pickup'].includes(s.kind)) prop(id.split('|')[1] as string, s.w, s.h, s.states);
  for (const [id, o] of Object.entries(objects)) if (o.kind !== 'zone') prop(id, o.w, o.h);
  for (const [id, t] of Object.entries(terrain)) if (id.includes('.')) prop(id, t.kind === 'belt' ? (t.w ?? 90) : 24, t.kind === 'belt' ? (t.h ?? 8) : 26, (TERRAIN[t.kind] ?? []).map((s) => `${t.kind}:${s}`));
  for (const id of [...combat.flatMap((f) => (Array.isArray(f['scenery']) ? (f['scenery'] as string[]) : [])), ...rooms.flatMap((r) => [r.carry?.propId, r.boss?.protect?.propId, 'propId' in r.objective ? r.objective.propId : undefined])]) if (id) prop(id, 24, 26);
  for (const r of rooms) if (variantOf('prop.xe_ho_tong', r.id) !== 'prop.xe_ho_tong') prop(variantOf('prop.xe_ho_tong', r.id), 38, 26, ['idle', 'run', 'blocked']);
  for (const [id, p] of [...props].sort(([a], [b]) => (a < b ? -1 : 1))) {
    for (const s of PROP_STATES[id] ?? []) p.states.add(s);
    if (p.states.size === 0) p.states.add('idle');
    const size = { w: up(p.w + 8, 8), h: up(p.h + 6, 8), hitbox: [p.w, p.h] as [number, number] };
    for (const s of p.states) {
      const keys = candidates(`prop/${id}`, s);
      keys.forEach((key, i) => add(key, doors, { ...size, flip: !/sign|axis|wind|belt/.test(key), ...(keys.length > 1 && i === 0 ? { optional: true, minFrames: 2, frames: 4, fps: 10, loop: true } : {}) }));
    }
  }
  const sc = lot('scenery', 'Đồ cạnh điểm tương tác');
  for (const i of rooms.flatMap((r) => r.interacts ?? [])) {
    const s = sceneryOf(i.id);
    if (s && 'shape' in s) add(`scenery/${s.shape}`, sc, { w: 64, h: 104, flip: false, note: 'đồ treo tường nằm cao 58–98 px trên sàn' });
  }
  // Cửa khu rộng cũng có đồ đứng cạnh (zone.door.<nút>), và vài shape đã vẽ nhưng chưa có chỗ gắn.
  for (const n of new Set([...JSON.stringify(readdirSync('content/zones').filter((f) => f.endsWith('.json') && !f.startsWith('chunks.')).map((f) => file<unknown>(`content/zones/${f}`))).matchAll(/"(?:id|node|outcome)":"([a-z0-9_.]+)"/g)].map((m) => m[1]!.split('.').pop()!))) {
    const s = sceneryOf(`zone.door.${n}`);
    if (s && 'shape' in s && !s.shape.startsWith('door:')) add(`scenery/${s.shape}`, sc, { w: 64, h: 104, flip: false, note: 'đồ đứng cạnh cửa khu rộng' });
  }
  // 7. Đồ
  const gear = lot('items', 'Dụng cụ và nâng cấp');
  const list = (p: string, k: string): { id: string }[] => file<Record<string, { id: string }[]>>(p)[k] ?? [];
  for (const t of list('content/combat/tools.json', 'tools')) add(`tool/${t.id}`, gear, { w: 24, h: 24, flip: false, maxColors: 16, note: 'dùng cả ở ô dụng cụ và khi rơi dưới đất' });
  for (const u of list('content/combat/upgrades.json', 'upgrades')) add(`upgrade/${u.id}`, gear, { w: 24, h: 24, flip: false, maxColors: 16 });
  // Vật cầm trong khung thao tác tay: chừa 8 px mỗi phía như src/ui/interactions/held.ts, tự mang viền mực.
  const held = lot('held', 'Vật cầm tay của truyện');
  for (const [id, n] of Object.entries(HELD_ART)) for (let i = 0; i < n; i++) {
    const [w, h] = storyPropSize(id);
    add(`prop/${id}${n > 1 ? `/peel.${i}` : ''}`, held, { w: w + 16, h: h + 16, anchor: [(w + 16) / 2, h + 8], flip: false, maxColors: 16, note: n > 1 ? `bong ${i}/${n - 1}` : 'gốc ở giữa đáy vật' });
  }
  // Vật truyện đã có hình (tools/gfx/props/story.mjs) nhưng ID chưa có trong HELD_ART: game vẫn vẽ bằng mã. Thêm vào HELD_ART thì vòng trên tự nhận.
  for (const id of STORY_PROPS) if (!(id in HELD_ART)) { const [w, h] = storyPropSize(id); add(`prop/${id}`, held, { w: w + 16, h: h + 16, anchor: [(w + 16) / 2, h + 8], flip: false, maxColors: 16, wired: false, note: 'gốc ở giữa đáy vật; chờ thêm ID vào HELD_ART' }); }
  // 8. UI
  const ui = lot('ui', 'Biểu tượng và khung UI');
  const icon = { flip: false, maxColors: 16 };
  for (const k of ['look', 'talk', 'pick', 'place', 'hold', 'leave', 'sign']) add(`icon/interact.${k}`, ui, { w: 21, h: 21, anchor: [10, 10], ...icon, optional: true, wired: false, note: 'dấu tương tác đang vẽ bằng mã (src/render/interacts.ts)' });
  for (const k of ['entry', 'path', 'landmark', 'secret', 'shop', 'shortcut', 'exit']) add(`icon/map.${k}`, ui, { w: 9, h: 9, anchor: [4, 4], ...icon });
  for (const f of fighters) add(`icon/face.${f.id}`, ui, { w: 24, h: 24, anchor: [12, 12], ...icon, note: 'mặt cho HUD và chọn đội' });
  add('ui/panel', ui, { w: 24, h: 24, anchor: [0, 0], render: 'nine', slice: 8, ...icon, optional: true, alpha: false, note: 'khung 9 mảnh' });
  // Biểu tượng chiêu theo từng đấu sĩ: khóa là icon/skill.<moveId>, đúng `data-icon` của src/ui/action-bar.ts. Vẽ bằng tools/gfx/skills/icons.mts.
  const skills = lot('icon-skill', 'Biểu tượng chiêu của từng đấu sĩ');
  for (const f of fighters) for (const slot of ['attack', 'skill1', 'skill2', 'ultimate', 'assist', 'recall', 'swap', 'ly', 'hoa', 'sinh']) {
    const move = f.moves?.[slot];
    if (move) add(`icon/skill.${move}`, skills, { w: 16, h: 16, anchor: [8, 8], ...icon, note: `ô ${slot}` });
  }
  // Hình chung của thanh hành động và dụng cụ cỡ ô. Vẽ bằng tools/gfx/skills/common.mts.
  const act = lot('icon-act', 'Biểu tượng chung và dụng cụ trên thanh hành động');
  const slot16 = { w: 16, h: 16, anchor: [8, 8] as [number, number], ...icon };
  for (const [k, note] of [['skill.dodge', 'ô Né'], ['skill.guard', 'ô Đỡ'], ['skill.jump', 'ô Nhảy'], ['tag', 'ô Đổi người khi không có đồng đội'], ['assist', 'ô Hỗ trợ khi không có đồng đội'], ['flask', 'ô bình trà']] as const) add(`icon/${k}`, act, { ...slot16, note });
  for (const [k, note] of [['draft', 'số trang nháp đang có'], ['lock', 'ô bị khóa'], ['riposte', 'phản đòn sẵn sàng'], ['slow', 'né chậm đang chạy']] as const) add(`icon/act.${k}`, act, { ...slot16, note });
  for (const t of list('content/combat/tools.json', 'tools')) add(`icon/${t.id}`, act, { ...slot16, note: 'ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/*' });
  // Trang Riêng: hình riêng của tuyệt kỹ (docs/design/tuyet_ky_nhot.md §6.5). Vẽ bằng tools/gfx/rieng/gen.mjs; thiếu thì src/render/nhot.ts vẽ bằng mã.
  const page = lot('trang-rieng', 'Trang Riêng: nền, sàn, mảnh, giáp');
  const sheet = { w: 480, h: 270, anchor: [0, 0] as [number, number], render: 'layer' as const, flip: false, maxColors: 64, parallax: 0, optional: true };
  for (const s of ['gt', 'ds', 'xs']) {
    add(`bg/rieng/${s}_far`, page, { ...sheet, alpha: false, note: 'nền trang giấy, đứng yên; chừa góc trên phải cho bảng đề và khúc giữa cho hình của đề' });
    add(`bg/rieng/${s}_mid`, page, { ...sheet, note: 'vật lớn hai bên, tối đa bốn' });
    add(`tile/rieng/${s}_solid`, page, { w: 48, h: 48, anchor: [0, 0], render: 'nine', slice: 16, flip: false, alpha: false, maxColors: 48, optional: true, note: 'sàn giấy, chỉ dùng cột giữa' });
    add(`tile/rieng/${s}_platform`, page, { w: 48, h: 18, anchor: [0, 0], render: 'three', slice: 16, flip: false, maxColors: 48, optional: true, note: 'mảng sàn bay: hàng 0 là mặt đứng, dưới là đất vỡ; bệ nhấp nháy rã theo từng ô 16 px' });
    for (const st of ['', '/held', '/fly', '/right', '/wrong']) add(`prop/prop.nhot.manh_${s}${st}`, page, { w: 64, h: 56, anchor: [32, 28], hitbox: [26, 16], flip: false, optional: true, note: st ? 'cùng mảnh, dáng khác' : 'mảnh đáp số; số do DOM vẽ đè, hình không có chữ' });
  }
  for (const st of ['', '/crack', '/break']) add(`prop/prop.nhot.giap${st}`, page, { w: 48, h: 64, anchor: [24, 32], hitbox: [16, 20], flip: false, optional: true, note: 'một nấc giáp trên thân trùm' });
  // 9. Phần còn lại
  const rest = lot('tiles-rest', 'Gạch và nền: các khu còn lại');
  for (const t of themes) if (!FIRST_THEMES.includes(t)) tiles(t, rest);
  const npc = lot('actor-npc', 'Người đi cùng trong phòng');
  for (const [id, s] of seen) if (s.kind === 'npc') { const d = id.split('|')[1] as string; if (!fighters.some((f) => f.id === d)) unit(`actor/${d}`, s, npc, ['idle', 'run', 'jump'], {}); }
  for (const i of rooms.flatMap((r) => r.interacts ?? [])) {
    const s = sceneryOf(i.id);
    if (s && 'person' in s) add(`actor/${fighters.some((f) => f.id === s.person) ? `npc.${s.person}` : s.person}/idle`, npc, { ...frameFor({ w: 14, h: 30 } as Unit, []), hitbox: [14, 30], ...CORE['idle'], note: 'đứng ở điểm tương tác' });
  }
  const cast = lot('cast', 'Người trong cảnh thoại (cao 118 px)');
  const people = new Set(Object.entries(db.files).filter(([p]) => p.startsWith('content/story/')).flatMap(([, f]) => (f as Partial<StoryFile>).nodes ?? []).flatMap((n) => ('stage' in n ? (n.stage?.cast ?? []) : [])));
  for (const id of VOICE_ONLY) people.add(id);
  for (const id of [...people].sort()) for (const s of ['idle', 'talk']) add(`cast/${id}/${s}`, cast, { w: id.startsWith('boss_') ? 160 : 96, h: 136, minFrames: 1, frames: s === 'talk' ? 4 : 2, fps: 6, loop: true, optional: s === 'talk', maxColors: 48 });

  const order = new Map(lots.map((l, i) => [l.id, i]));
  return { version: 1, lots, items: [...items.values()].sort((a, b) => (order.get(a.lot) as number) - (order.get(b.lot) as number) || Number(a.optional ?? false) - Number(b.optional ?? false)) };
}

export const LABEL: Readonly<Record<ArtSource, string>> = { rig: 'rig', shape: 'shape', png: 'png', none: 'hình cũ' };
export function inventoryMarkdown(inv: Inventory, have: ReadonlyMap<string, ArtSource>): string {
  const src = (k: string): ArtSource => have.get(k) ?? 'none';
  const must = inv.items.filter((i) => !i.optional);
  const done = (l: InventoryItem[]): number => l.filter((i) => src(i.key) !== 'none').length;
  const out = [
    '# INVENTORY: mọi khóa hình game cần', '',
    '> Sinh bằng `npm run gfx:inventory`. Không sửa tay. Quy ước: `AGENTS.md` (English) và `docs/handoff/hinh_anh/06_quy_uoc_tep.md` (tiếng Việt).', '',
    '- **Key** = base key + `/` + state. Rig file: `assets/gfx/rigs/<base key>.rig.json`, one per base key, holding every state. Shape file: `assets/gfx/shapes/<key>.shape.json`.',
    '- **Src**: `rig`, `shape`, `png`, or `hình cũ` (still the old code-drawn shape).',
    '- **Ticks** = real length from frame data at 60 Hz; `·` = free. **Min** = fewest frames accepted. `(opt)` = optional, falls back to `attack.<phase>` or a close state.',
    '- **Hook** `no` = the game does not ask for this key yet; the art shows only in the preview page.', '',
    '| Lot | Nội dung | Bắt buộc | Đã có | Tùy chọn |', '|---|---|---|---|---|',
    ...inv.lots.map((l) => { const a = inv.items.filter((i) => i.lot === l.id); const m = a.filter((i) => !i.optional); return `| \`${l.id}\` | ${l.title} | ${m.length} | ${done(m)} | ${a.length - m.length} |`; }),
    `| **Tổng** | | **${must.length}** | **${done(must)}** | ${inv.items.length - must.length} |`, '',
  ];
  for (const l of inv.lots) {
    out.push(`## \`${l.id}\` — ${l.title}`, '', '| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |', '|---|---|---|---|---|---|---|---|---|');
    for (const i of inv.items.filter((x) => x.lot === l.id)) {
      out.push(`| \`${i.key}\`${i.optional ? ' (opt)' : ''} | ${LABEL[src(i.key)]} | ${i.w}×${i.h}${i.loop ? ' loop' : ''} | ${i.anchor.join(',')} | ${i.hitbox?.join('×') ?? '·'} | ${i.ticks ?? '·'} | ${i.minFrames} | ${i.wired ? 'yes' : 'no'} | ${i.note ?? ''} |`);
    }
    out.push('');
  }
  out.push('## Not in the inventory, and why', '', '| Key | Reason |', '|---|---|', ...EXCLUDED.map(([k, why]) => `| ${k} | ${why} |`), '');
  return out.join('\n');
}

export function readInventory(root = ROOT): Inventory {
  const p = join(root, GFX_ROOT, 'inventory.json');
  return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as Inventory) : buildInventory(readContentDb(root));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const inv = buildInventory(readContentDb(ROOT), 900, (m) => console.warn(m));
  const have = scanArt(ROOT).have;
  mkdirSync(join(ROOT, GFX_ROOT), { recursive: true });
  writeFileSync(join(ROOT, GFX_ROOT, 'inventory.json'), `{"version":1,"lots":${JSON.stringify(inv.lots)},"items":[\n${inv.items.map((i) => JSON.stringify(i)).join(',\n')}\n]}\n`);
  writeFileSync(join(ROOT, GFX_ROOT, 'INVENTORY.md'), inventoryMarkdown(inv, have));
  for (const l of inv.lots) { const a = inv.items.filter((i) => i.lot === l.id); console.log(`${l.id.padEnd(14)} required ${String(a.filter((i) => !i.optional).length).padStart(4)}   optional ${String(a.filter((i) => i.optional).length).padStart(4)}   done ${a.filter((i) => have.has(i.key)).length}`); }
  console.log(`total ${inv.items.length} keys (${inv.items.filter((i) => !i.optional).length} required) -> assets/gfx/INVENTORY.md`);
}
