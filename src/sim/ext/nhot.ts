/**
 * Trang Riêng (docs/design/tuyet_ky_nhot.md): trùm gấp căn phòng thành một trang giấy, phải tính mới phá được giáp.
 * Lõi dùng chung cho mọi trùm. Trạng thái nằm ở room.nhot; phòng không bật thì không có trường ấy và không gì đổi.
 *
 *   cho → bao → vao → (de → danh → dung | sai)… → ra → thuong → xong
 *   Mức có trần thời gian (nhotCap): hết trần thì … → khep → ra. Ở `khep` trùm phản kích một phần máu, không bao giờ hạ người.
 *
 * Từ `bao` tới hết `ra`: trùm không chạy tick riêng, cơ chế trận cuối đứng im. Trong cõi (`on`): đợt địch, mục tiêu, đồng hồ phòng, đồng đội cũng ngừng.
 * Số theo mức khó: params nhot* của trùm (boss_*.json + difficulty.json). Bật cho trùm mới: README cùng thư mục, mục "Trang Riêng".
 */
import type { NhotView } from '../../contract/sim';
import { Btn } from '../../contract/sim';
import type { Rect } from '../../contract/sim';
import type { Defs, Ent, NhotBossDef, NhotField, NhotSlabDef, NhotState } from '../types';
import { cxOf, cyOf, feetOf, type Pending, type World } from '../world';
import { approach, clamp, hashValue, nextRand } from '../math';
import { hitHooks, pageHooks, solos, type SoloImpl } from './registry';
import { nextQuestion } from './nhot_math';
import { leaveField } from '../team';

const VIEW_W = 480;
const VIEW_H = 270;
const FLOOR = 236;
/** Tâm mảnh cao hơn mặt đứng chừng này: mảnh lơ lửng trên đầu, không che người. */
const HANG = 43;
/** Đòn phạt và đòn hết giờ: không bao giờ hạ người. */
export const HEAVY = 'nhot.heavy';
/** Phản kích khi hết trần của cả trang. Trừ thẳng theo phần trăm máu tối đa, không qua applyHit. */
export const COUNTER = 'nhot.khep';

const defOf = (d: Defs, bossId: string | undefined): NhotBossDef | undefined => (bossId ? d.nhot.bosses[bossId] : undefined);
const rule = (w: World) => w.d.nhot.rules;
function par(w: World, k: string): number {
  const v = w.d.enemies[w.spec.boss?.bossId ?? '']?.params[`nhot${k}`];
  if (v === undefined) throw new Error(`sim: ${w.spec.boss?.bossId} param missing: nhot${k}`);
  return v;
}
const own = (N: NhotState) => (): number => nextRand(N, 'rng');
/** Lên rồi xuống êm quanh 0, trong [-1, 1]: hai cung parabol, thay cho hàm sin. */
const wave = (t: number, period: number): number => { const u = (t % period) / period; return u < 0.5 ? 16 * u * (0.5 - u) : -16 * (u - 0.5) * (1 - u); };

/** Bố cục theo mức khó: 1 = chỉ bệ thấp, 2 = đủ bệ nhưng đứng yên, 3 = có bệ động. */
export function fieldAt(d: Defs, id: string, level: number): NhotField {
  const f = d.nhot.fields[id] as NhotField;
  const keep = f.slabs.map((s, i) => i).filter((i) => level > 1 || (f.slabs[i] as NhotSlabDef).y >= d.nhot.rules.lowY);
  return {
    slabs: keep.map((i) => { const { move, ...s } = f.slabs[i] as NhotSlabDef; return move && level > 2 ? { ...s, move } : s; }),
    spots: f.spots.flatMap(([s, x]): [number, number][] => (s < 0 ? [[-1, x]] : keep.includes(s) ? [[keep.indexOf(s), x]] : [])),
  };
}
const fieldOf = (w: World, N: NhotState): NhotField | null => {
  const id = defOf(w.d, w.spec.boss?.bossId)?.fields[N.field];
  return id === undefined ? null : fieldAt(w.d, id, w.calm ? Math.min(2, par(w, 'Field')) : par(w, 'Field'));
};
const spotX = (N: NhotState, i: number): number => { const s = N.spots[i]; return s ? s.x + (N.slabs[s.s]?.x ?? 0) : 0; };
/** Mặt đứng dưới mảnh. */
const spotY = (N: NhotState, i: number): number => N.slabs[N.spots[i]?.s ?? -1]?.y ?? FLOOR;

/** Đưa các bệ tới chỗ của tick này và chở người đang đứng trên đó. */
function stepField(w: World, N: NhotState, p: Ent): void {
  const F = fieldOf(w, N);
  if (!F || !N.slabs.length) return;
  const R = w.s.room;
  const k = N.lift / rule(w).rise;
  const up = k * k * (3 - 2 * k);
  // Nền do đấu sĩ dựng (Dương) cũng nằm trong platforms: chỉ thay đúng các bệ của mình
  R.platforms = R.platforms.filter((r) => !N.slabs.some((s) => s.x === r.x && s.y === r.y && F.slabs[s.def]?.w === r.w));
  let rode = false;
  for (const s of N.slabs) {
    const d = F.slabs[s.def] as NhotSlabDef;
    const m = d.move;
    const x = d.x + (m?.kind === 'truot' ? m.amp * wave(N.phase, m.period) : 0);
    const top = d.y - (m?.kind === 'nang' ? m.amp * wave(N.phase, m.period) : 0);
    const y = FLOOR - (FLOOR - top) * up;
    const feet = feetOf(p);
    const on = m?.kind !== 'nhay' || (N.phase + (m.at ?? 0)) % (m.on + m.off) < m.on;
    if (!rode && s.on && on && p.hp > 0 && p.drop === 0 && p.vy >= 0 && p.x + p.w > s.x && p.x < s.x + d.w
      && ((p.ground && Math.abs(feet - s.y) < 0.01) || (feet <= s.y && feet >= y))) {
      rode = true;
      p.x = clamp(p.x + x - s.x, 0, VIEW_W - p.w);
      p.y = y - p.h;
      p.vy = 0;
    }
    s.x = x;
    s.y = y;
    s.on = on;
    if (on && N.lift > 0) R.platforms.push({ x, y, w: d.w, h: 6 });
  }
}
/** Bệ hạ dần sau khi nộp; chạm sàn thì hết là bệ. */
function sink(w: World, N: NhotState, p: Ent): void {
  if (!N.slabs.length) return;
  if (N.t === 6) w.cue('cue.sim.nhot_dat_ha', cxOf(p), FLOOR);
  if (N.t >= 6) N.lift = Math.max(0, N.lift - rule(w).rise / rule(w).sink);
  if (N.lift < 1e-6) N.lift = 0;
  stepField(w, N, p);
  if (N.lift === 0) N.slabs = [];
}

const go = (N: NhotState, step: NhotState['step'], total: number): void => { N.step = step; N.t = 0; N.total = total; };

/** Cuối initRoom. Chỉ phòng có trong danh sách của một trùm đang bật mới có Trang Riêng. */
export function initNhot(w: World): void {
  const B = w.spec.boss;
  const def = defOf(w.d, B?.bossId);
  if (!B || !def?.enabled || !def.rooms.includes(w.spec.id) || w.mode !== 'story') return;
  const boss = w.ent(w.s.room.boss);
  if (!boss) return;
  const N: NhotState = {
    step: 'cho', t: 0, total: 0, on: false,
    // Khởi từ hạt giống của phòng (đọc, không rút), mã trùm và lần thứ mấy
    rng: hashValue([w.s.rng, B.bossId, 1]), aiRng: 0,
    mark: Math.ceil(boss.maxHp * def.at[B.tier]), dealt: 0, crack: 0, armor: 0, armorMax: 0,
    q: null, field: -1, slabs: [], lift: 0, phase: 0, up: 0, spots: [], held: -1, fly: null, shun: -1, dim: -1, lock: 0, quiet: 0, clock: 0, cap: -1, gap: 0, busy: 0, chase: 0,
    streak: 0, wrongs: 0, late: false, met: [], hint: 0, bag: [], seen: [], reveal: null, act: 0, save: null,
  };
  w.s.room.nhot = N;
}

export const inPage = (w: World): boolean => w.s.room.nhot?.on === true;
/** Khóa phím: lúc gấp vào và mở ra. */
export const pageLocked = (w: World): boolean => { const s = w.s.room.nhot?.step; return s === 'vao' || (s === 'ra' && inPage(w)); };

/**
 * Đổi sát thương sắp trừ: kẹp máu trùm ở mốc, chặn hết khi trùm đang mặc giáp, giữ người chơi ở 1 máu trước đòn phạt.
 * combat.ts gọi ngay trước khi trừ máu, nên không có lúc nào máu tụt rồi mới trả lại.
 */
export function soak(w: World, t: Ent, moveId: string, dealt: number): number {
  if (moveId === HEAVY) return Math.min(dealt, Math.max(0, Math.ceil(t.hp) - 1));
  const N = w.s.room.nhot;
  if (!N || t.id !== w.s.room.boss) return dealt;
  if (N.on) { if (N.step === 'danh' || N.step === 'de') N.dealt += dealt; return 0; }
  if (N.step === 'bao') N.dealt += dealt;
  return N.step === 'cho' || N.step === 'bao' ? clamp(dealt, 0, Math.max(0, t.hp - N.mark)) : dealt;
}

/** Trước vòng tick địch. true = trùm và cơ chế phòng đứng im tick này. */
export function stepNhot(w: World): boolean {
  const N = w.s.room.nhot;
  const boss = w.ent(w.s.room.boss);
  if (!N || N.step === 'xong' || !boss || boss.hp <= 0) return false;
  const solo = solos.get(boss.defId);
  const p = w.player();
  if (!solo || !p) return false;
  if (N.step === 'cho') {
    const clean = !w.s.hazards.some((h) => h.hit && h.team !== 0 && !solo.scene?.(h)) && !boss.move && boss.stun === 0 && (boss.ground || solo.aloft?.(w) === true);
    if ((boss.hp > N.mark && !solo.due?.(w)) || p.hp <= 0 || p.stun > 0 || !clean || !solo.ready(w, boss)) return false;
    go(N, 'bao', par(w, 'Warn'));
    N.dealt = 0;
    solo.begin?.(w, boss);
    w.s.hazards = w.s.hazards.filter((h) => h.team === 0);
    w.cue('cue.sim.nhot_bao', cxOf(boss), boss.y);
  }
  N.t++;
  if (N.step === 'thuong') { if (N.t >= N.total) go(N, 'xong', 0); return false; }
  if (!ranOut(w, N, boss, p)) STEP[N.step]?.(w, N, boss, p, solo);
  // Đòn lao bị ngắt sát mép còn đà rất lớn: chặn ở biên, nếu không trùm trượt ra ngoài mặt sàn rồi rơi
  if (N.on) boss.vx = clamp(boss.vx, -boss.x, w.s.room.w - boss.w - boss.x);
  return true;
}

type Ctx = [w: World, N: NhotState, boss: Ent, p: Ent, solo: SoloImpl];
const STEP: Partial<Record<NhotState['step'], (...c: Ctx) => void>> = {
  bao(w, N, boss, p, solo) {
    if (solo.aloft?.(w)) solo.hover?.(w, boss);
    boss.vx = approach(boss.vx, 0, 0.3);
    boss.facing = cxOf(p) < cxOf(boss) ? -1 : 1;
    if (boss.stun === 0) w.setState(boss, 'cast:nhot');
    if (!N.crack && (N.dealt >= boss.maxHp * (rule(w).crackAt) || boss.stun > 0)) { N.crack = 1; w.cue('cue.sim.nhot_nut', cxOf(boss), cyOf(boss)); }
    if (N.t >= N.total && p.hp > 0) enter(w, N, boss, p);
  },
  vao(w, N, boss, p) {
    hold(boss, p);
    // Tick 0–11 đứng im; căn phòng bắt đầu gấp ở tick 12 (src/render/nhot.ts vẽ cùng mốc)
    if (N.t === 12) w.cue(`cue.sim.nhot_vao_${defOf(w.d, boss.defId)?.subject}`, cxOf(boss), boss.y);
    if (N.t === 60) w.setState(boss, 'idle');
    // Giáp cài từng tấm trong nhịp cuối
    const k = (N.t - 60) / 5;
    if (Number.isInteger(k) && k >= 0 && k < N.armor) w.cue('cue.sim.nhot_giap', cxOf(boss), boss.y);
    if (N.t >= N.total) ask(w, N, p);
  },
  de(w, N, boss, p) {
    tidy(w, N, p);
    pace(w, boss, p);
    // Nứt và bụi báo trước, rồi cả mảng tách khỏi sàn
    const R = rule(w);
    if (N.t === 6) w.cue('cue.sim.nhot_dat_nut', VIEW_W / 2, FLOOR);
    if (N.t === R.crack) w.cue('cue.sim.nhot_dat_len', VIEW_W / 2, FLOOR);
    if (N.t > R.crack) N.lift = Math.min(R.rise, N.t - R.crack);
    stepField(w, N, p);
    if (N.t >= N.total) { go(N, 'danh', 0); N.lock = Math.max(N.lock, R.grace); N.quiet = par(w, 'Quiet'); N.gap = 0; }
  },
  danh: fight,
  dung(w, N, boss, p) {
    tidy(w, N, p);
    boss.vx = approach(boss.vx, 0, 0.3);
    sink(w, N, p);
    if (N.t < N.total) return;
    if (N.armor <= 0) go(N, 'ra', rule(w).out);
    else if (N.cap === 0) shut(w, N, boss);
    else ask(w, N, p);
  },
  sai(w, N, boss, p) {
    tidy(w, N, p);
    pace(w, boss, p);
    sink(w, N, p);
    if (N.t >= N.total) ask(w, N, p);
  },
  khep(w, N, boss, p) {
    tidy(w, N, p);
    boss.vx = approach(boss.vx, 0, 0.3);
    boss.facing = cxOf(p) < cxOf(boss) ? -1 : 1;
    p.inv = Math.max(p.inv, 2);
    sink(w, N, p);
    if (N.t === rule(w).counterAt) counter(w, boss, p);
    if (N.t >= N.total) go(N, 'ra', rule(w).out);
  },
  ra(w, N, boss, p, solo) {
    hold(boss, p);
    if (N.t === 10) w.cue('cue.sim.nhot_ra', cxOf(boss), cyOf(boss));
    const S = N.save;
    if (S && N.t > 9) {
      // Lướt về chỗ đứng cũ trong lúc trang giấy mở, để lúc trả phòng không ai bị nhảy hình
      const left = Math.max(1, 34 - N.t);
      [p, boss].forEach((e, i) => { const at = S.at[i]; if (at) { e.x += (at.x - S.cam.x - e.x) / left; e.y += (Math.min(at.y + at.h - S.cam.y, FLOOR) - e.h - e.y) / left; } });
    }
    if (N.t === 34) leave(w, N, boss, p, solo);
    if (N.t >= 34 && solo.aloft?.(w)) solo.hover?.(w, boss);
    if (N.t >= N.total) go(N, 'thuong', prize(w, N));
  },
};

/** Đồng hồ trần của cả trang. Hết trần: trang khép và trùm phản kích. Mảnh đang bay và nhịp "khớp" được xong đã, để đáp án vừa nộp vẫn tính. true = bước này vừa bị cắt. */
function ranOut(w: World, N: NhotState, boss: Ent, p: Ent): boolean {
  if (N.cap < 0 || !N.on || p.hp <= 0 || (N.step !== 'de' && N.step !== 'danh' && N.step !== 'dung' && N.step !== 'sai')) return false;
  if (N.cap > 0) {
    N.cap--;
    if (N.cap > 0 && N.cap <= rule(w).tickFrom && N.cap % 60 === 0 && N.armor > 0) w.cue('cue.sim.nhot_quat', cxOf(boss), boss.y);
  }
  if (N.cap > 0 || N.fly || N.step === 'dung') return false;
  shut(w, N, boss);
  return true;
}
function shut(w: World, N: NhotState, boss: Ent): void {
  N.held = -1;
  N.fly = null;
  N.reveal = null;
  N.busy = 0;
  w.s.hazards = [];
  boss.move = null;
  boss.stun = 0;
  boss.vx = 0;
  w.setState(boss, 'cast:nhot');
  go(N, 'khep', rule(w).close);
}
/** Đúng phần trăm máu tối đa, chừa ít nhất 1 máu, dồn hết sang máu xám để hồi lại được khi đổi người. */
function counter(w: World, boss: Ent, p: Ent): void {
  const dealt = Math.min(Math.round(p.maxHp * par(w, 'TimeoutDmg')), Math.max(0, Math.ceil(p.hp) - 1));
  p.hp -= dealt;
  p.grey = Math.min(p.grey + dealt, p.maxHp * w.d.rules.grey.cap, p.maxHp - p.hp);
  p.move = null;
  p.stun = Math.max(p.stun, 20);
  p.vx = 2 * (cxOf(p) < cxOf(boss) ? -1 : 1);
  w.setState(p, 'hitstun');
  w.events.push({ type: 'hit', tick: w.s.tick, attackerId: boss.id, targetId: p.id, moveId: COUNTER, damage: dealt, x: cxOf(p), y: cyOf(p), blocked: false });
  w.cue('cue.sim.nhot_khep', cxOf(p), cyOf(p));
  w.hitstop(6);
  w.shake(4);
}
/** Khoảng trùm hở sau khi ra: phá hết giáp thì trọn, bị khép giữa chừng thì theo phần giáp đã vỡ. */
const prize = (w: World, N: NhotState): number => Math.max(rule(w).safe, Math.round((rule(w).reward * (N.armorMax - N.armor)) / N.armorMax));

function hold(boss: Ent, p: Ent): void {
  for (const e of [boss, p]) { e.vx = 0; e.inv = Math.max(e.inv, 2); }
}

/** Vật do đấu sĩ dựng tan theo sân đang bị thay. */
function melt(w: World): void {
  for (const f of pageHooks) f(w);
  for (const e of w.s.ents) if (e.on && e.kind !== 'fighter' && e.owner && w.ent(e.owner)?.kind === 'fighter') e.dead = true;
}

function enter(w: World, N: NhotState, boss: Ent, p: Ent): void {
  const R = w.s.room;
  const cam = { ...w.s.cam };
  for (const id of w.team(0).members) { const e = w.ent(id); if (e && e !== p && (e.role === 'assist' || e.role === 'exit')) leaveField(e); }
  // Vật của người chơi tan theo trang cũ; vật của phòng chỉ tạm ẩn, giữ nguyên máu và chỗ
  melt(w);
  const extra = w.s.ents.filter((e) => e.on && !e.dead && e.data['plat']).map((e) => ({ ...(e.data['plat'] as Rect) }));
  const hid: number[] = [];
  for (const e of w.s.ents) {
    if (e === boss || e.kind === 'fighter' || !e.on || e.dead) continue;
    e.on = false;
    hid.push(e.id);
  }
  N.save = {
    w: R.w, h: R.h, floor: R.floor, solids: R.solids, platforms: R.platforms, ...(extra.length ? { extra } : {}), ...(R.pits ? { pits: R.pits } : {}),
    cam, hid, at: [p, boss].map((e) => ({ x: e.x, y: e.y, h: e.h, facing: e.facing })),
  };
  R.w = VIEW_W;
  R.h = VIEW_H;
  R.floor = FLOOR;
  R.solids = [{ x: 0, y: FLOOR, w: VIEW_W, h: VIEW_H - FLOOR }];
  R.platforms = [];
  delete R.extra;
  delete R.pits;
  w.s.cam = { x: 0, y: 0 };
  w.s.hazards = [];
  for (const e of [p, boss]) {
    e.move = null;
    e.stun = e.blockstun = 0;
    e.vx = e.vy = 0;
    e.x = clamp(e.x - cam.x, 24, VIEW_W - 24 - e.w);
    e.y = Math.min(e.y - cam.y, FLOOR - e.h);
    e.safeX = cxOf(e);
    e.safeY = FLOOR;
    w.setState(e, e === boss ? 'cast:nhot' : 'idle');
  }
  N.on = true;
  N.act = w.team(0).active;
  N.armorMax = par(w, w.spec.boss?.tier === 'final' ? 'ArmorFinal' : 'ArmorMid');
  N.armor = Math.max(1, N.armorMax - N.crack);
  N.dealt = 0;
  go(N, 'vao', rule(w).in);
}

function leave(w: World, N: NhotState, boss: Ent, p: Ent, solo: SoloImpl): void {
  const R = w.s.room;
  const S = N.save;
  if (!S) return;
  melt(w); // dựng trong trang thì ở lại trong trang
  R.w = S.w;
  R.h = S.h;
  R.floor = S.floor;
  R.solids = S.solids;
  R.platforms = S.platforms;
  if (S.extra) R.extra = S.extra;
  else delete R.extra;
  if (S.pits) R.pits = S.pits;
  w.s.cam = { ...S.cam };
  for (const id of S.hid) { const e = w.ent(id); if (e) e.on = true; }
  [p, boss].forEach((e, i) => {
    const at = S.at[i];
    if (!at) return;
    // Đồng đội vào thay có thể cao thấp khác người đã đứng đó: so theo chân
    e.x = at.x;
    e.y = at.y + at.h - e.h;
    e.facing = at.facing;
    e.vx = e.vy = 0;
    e.safeX = cxOf(e);
    e.safeY = feetOf(e);
  });
  w.s.hazards = [];
  N.on = false;
  N.save = null;
  N.slabs = [];
  N.spots = [];
  N.q = null;
  N.held = -1;
  N.fly = null;
  p.inv = Math.max(p.inv, rule(w).safe);
  boss.inv = 0;
  solo.leave(w, boss, prize(w, N) + N.total - N.t);
  w.shake(3);
}

/** Đề mới. Khoảng lặng luôn tính lại từ đầu. */
function ask(w: World, N: NhotState, p: Ent): void {
  const def = defOf(w.d, w.spec.boss?.bossId) as NhotBossDef;
  const wrongN = par(w, 'WrongN');
  if (!N.q) N.cap = w.mathHelp === 'time' || par(w, 'Cap') <= 0 ? -1 : par(w, 'Cap'); // tính từ đề đầu tiên
  const tiers = String(par(w, 'Tier')).split('').map(Number); // 23 = trộn bậc 2 và bậc 3
  const q = nextQuestion(own(N), w.d.nhot.types, def.types, tiers, wrongN, N.bag, N.seen);
  N.q = q;
  // Bố cục khác bố cục vừa dùng, rồi rải mảnh: mảnh nào cũng có thể rơi vào bất kỳ chỗ nào
  // Chỗ người chơi đang đứng thì không rải (tính cả quãng bệ sẽ trượt tới): mảnh nào vào tay cũng phải do người chơi đi lấy
  const at = cxOf(p);
  const clear = (f: NhotField): NhotField['spots'] => f.spots.filter(([s, x]) => {
    const b = f.slabs[s];
    return Math.abs((b?.x ?? 0) + x - at) > rule(w).touch + 8 + (b?.move?.kind === 'truot' ? b.move.amp : 0);
  });
  const others = def.fields.map((_, i) => i).filter((i) => i !== N.field || def.fields.length === 1);
  const roomy = others.filter((i) => clear(fieldOf(w, { ...N, field: i }) as NhotField).length >= q.pieces.length);
  const pickable = roomy.length ? roomy : others;
  N.field = pickable[Math.floor(own(N)() * pickable.length)] as number;
  const F = fieldOf(w, N) as NhotField;
  N.lift = N.phase = N.up = 0;
  N.slabs = F.slabs.map((s, i) => ({ def: i, x: s.x, y: FLOOR, on: true }));
  const free = roomy.length ? clear(F) : F.spots.slice();
  N.spots = q.pieces.map(() => { const [s, x] = free.splice(Math.floor(own(N)() * free.length), 1)[0] as [number, number]; return { s, x }; });
  N.held = -1;
  N.fly = null;
  N.shun = Math.round(at); // bố cục chật quá, đành rải sát người: phải bước ra hoặc bấm mới cầm
  N.reveal = null;
  N.late = false;
  N.clock = w.mathHelp === 'time' ? 0 : par(w, 'Clock');
  const wrong = q.pieces.map((_, i) => i).filter((i) => i !== q.right);
  N.dim = wrong[Math.floor(own(N)() * wrong.length)] as number;
  const after = par(w, 'HintAfter'); // 0: luôn nhắc; -1: không bao giờ
  const first = par(w, 'HintFirst') > 0 && !N.met.includes(q.type);
  if (!N.met.includes(q.type)) N.met.push(q.type);
  N.hint = w.mathHelp === 'time' ? 2 : after >= 0 && (N.wrongs >= after || first) ? 1 : 0;
  go(N, 'de', rule(w).deal);
  w.cue('cue.sim.nhot_de', VIEW_W / 2, 60);
}

/** Việc phải làm ở mọi bước có người chơi cử động: khóa nhặt, đồng đội vào thay, đòn đang ra. */
function tidy(w: World, N: NhotState, p: Ent): void {
  if (N.lock > 0) N.lock--;
  if (N.busy > 0) N.busy--;
  const act = w.team(0).active;
  if (act !== N.act) {
    // Người thay vào: giáp và đề giữ nguyên, có khoảng lặng mới, đồng hồ mới
    N.act = act;
    N.held = -1;
    N.fly = null;
    N.shun = Math.round(cxOf(p));
    N.quiet = par(w, 'Quiet');
    N.gap = 0;
    if (N.clock > 0) N.clock = par(w, 'Clock');
    w.s.hazards = [];
    p.inv = Math.max(p.inv, rule(w).safe);
  }
  if (p.stun > 0) N.shun = Math.round(cxOf(p)); // bị hất vào mảnh không tính là đi lấy
  if (N.shun >= 0 && Math.abs(cxOf(p) - N.shun) > rule(w).touch + 6) N.shun = -1;
}

function fight(w: World, N: NhotState, boss: Ent, p: Ent, solo: SoloImpl): void {
  tidy(w, N, p);
  N.phase++;
  stepField(w, N, p);
  if (p.hp <= 0) { boss.vx = approach(boss.vx, 0, 0.3); return; }
  if (w.mathHelp === 'fight' && N.dealt >= rule(w).fightDamage) { N.dealt -= rule(w).fightDamage; crackOne(w, N, boss); return; }

  const fly = N.fly;
  if (fly) {
    if (++fly.t >= rule(w).fly) { submit(w, N, boss, p, fly.ix); return; }
  } else {
    pick(w, N, p);
    throwPiece(w, N, p);
    if (!N.fly && N.clock > 0) {
      N.clock--;
      if (N.clock > 0 && N.clock <= rule(w).tickFrom && N.clock % 60 === 0) w.cue('cue.sim.nhot_gio');
      if (N.clock === 0) { miss(w, N, p, true); return; }
    }
  }

  // Trùm: khoảng lặng chỉ đi lại, sau đó mỗi nhịp một đòn cũ của chính nó
  if (N.quiet > 0) { N.quiet--; pace(w, boss, p); return; }
  if (boss.stun > 0) return;
  if (boss.move) return;
  if (N.busy > 0) { if (solo.step) solo.step(w, boss, p, N.busy); else boss.vx = approach(boss.vx, 0, 0.3); return; }
  if (N.gap > 0) { N.gap--; pace(w, boss, p); return; }
  if (w.s.hazards.some((h) => h.hit)) { pace(w, boss, p); return; } // mỗi lúc một đòn
  // Đang leo thì trùm nhịn một lúc (nhotHold tick cho mỗi đòn); mức khó nhất không nhịn, nhưng đòn nào cũng có báo trước
  if (feetOf(p) < FLOOR - 8 && N.up < par(w, 'Hold')) { N.up++; pace(w, boss, p); return; }
  const list = defOf(w.d, boss.defId)?.attacks ?? [];
  const r = solo.attack(w, boss, p, list, own(N), N.chase);
  if (r === null) { N.chase++; return; } // còn đang áp sát
  N.chase = 0;
  N.up = 0;
  N.busy = r;
  N.gap = Math.max(0, par(w, 'Gap') - r);
}

/** Đi lại giữ khoảng cách vừa phải, luôn nhìn người chơi. */
function pace(w: World, boss: Ent, p: Ent): void {
  if (boss.stun > 0 || boss.move) return;
  const dx = cxOf(p) - cxOf(boss);
  const gap = Math.abs(dx);
  const dir = dx < 0 ? -1 : 1;
  boss.facing = dir;
  if (boss.ground && feetOf(boss) < FLOOR - 8) boss.drop = 12; // lao lên bệ xong thì xuống sàn
  const speed = (w.d.enemies[boss.defId]?.speed ?? 1) * 0.8;
  const wall = dir > 0 ? boss.x < 30 : boss.x + boss.w > VIEW_W - 30;
  const v = gap > 170 ? speed * dir : gap < 90 && !wall ? -speed * dir : 0;
  boss.vx = approach(boss.vx, v, 0.2);
  w.setState(boss, Math.abs(boss.vx) > 0.2 ? 'run' : 'idle');
}

function pick(w: World, N: NhotState, p: Ent): void {
  const t = w.team(0);
  if (p.stun > 0) {
    if (N.held >= 0 && par(w, 'Drop')) drop(w, N, p);
    return;
  }
  if (N.lock > 0) return;
  // Tới đúng tầng của mảnh mới chạm được: đứng dưới bệ thì không với lên
  const near = N.spots.findIndex((_, i) => { const dy = feetOf(p) - spotY(N, i); return i !== N.held && Math.abs(cxOf(p) - spotX(N, i)) <= rule(w).touch && dy > -34 && dy < 10; });
  const press = t.buf.interact > 0;
  if (N.held >= 0) {
    if (!press || !p.ground) return;
    t.buf.interact = 0;
    if (t.held & Btn.Down) { drop(w, N, p); return; }
    if (near < 0) return;
    // Đổi: mảnh đang cầm nằm vào chỗ mảnh vừa lấy
    N.spots[N.held] = { ...(N.spots[near] as { s: number; x: number }) };
    w.cue('cue.sim.nhot_nhat', spotX(N, near), spotY(N, near));
    N.held = near;
    return;
  }
  if (near < 0 || (N.shun >= 0 && !press)) return;
  if (press) t.buf.interact = 0;
  N.held = near;
  N.shun = -1;
  w.cue('cue.sim.nhot_nhat', spotX(N, near), spotY(N, near));
}

function drop(w: World, N: NhotState, p: Ent): void {
  // Đặt cạnh chân, tránh đè lên mảnh khác để nhãn không chồng nhau
  const F = fieldOf(w, N);
  const x0 = Math.round(cxOf(p));
  const at = p.ground ? N.slabs.findIndex((s) => s.on && Math.abs(s.y - feetOf(p)) < 1 && x0 >= s.x && x0 <= s.x + (F?.slabs[s.def]?.w ?? 0)) : -1;
  // Trên bệ hết chỗ thì mảnh rơi xuống sàn
  for (const s of at < 0 ? [-1] : [at, -1]) {
    const slab = N.slabs[s];
    const lo = slab ? slab.x + 14 : 24;
    const hi = slab ? slab.x + (F?.slabs[slab.def]?.w ?? 0) - 14 : VIEW_W - 24;
    const y = slab?.y ?? FLOOR;
    const free = (x: number): boolean => x >= lo && x <= hi && N.spots.every((_, i) => i === N.held || Math.abs(spotX(N, i) - x) >= 44 || Math.abs(spotY(N, i) - y) >= 30);
    let put: number | null = null;
    for (let k = 0; k < 120 && put === null; k++) { const x = x0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 8; if (free(x)) put = x; }
    if (put !== null) { N.spots[N.held] = { s, x: put - (slab?.x ?? 0) }; break; }
  }
  N.shun = x0;
  N.held = -1;
  w.cue('cue.sim.nhot_nhat', x0, feetOf(p));
}

/** Đòn thường (đất hoặc không): mảnh rời tay đúng khung ra đòn. */
function throwPiece(w: World, N: NhotState, p: Ent): void {
  const m = w.move(p);
  if (N.held < 0 || par(w, 'Melee') || !m || !p.move || (m.kind !== 'normal' && m.kind !== 'air') || p.move.t !== m.startup) return;
  N.fly = { ix: N.held, t: 0, x: cxOf(p), y: p.y - 6 };
  N.held = -1;
  w.cue('cue.sim.nhot_nem', cxOf(p), cyOf(p));
}

/** Mức phải cận chiến: đòn thường trúng trùm khi hai tâm đủ gần. Đạn, tiếng vang và dụng cụ không tính, mảnh vẫn còn. */
hitHooks.push((w, h: Pending) => {
  const N = w.s.room.nhot;
  if (!N?.on || N.step !== 'danh' || N.held < 0 || h.target.id !== w.s.room.boss || !par(w, 'Melee')) return;
  const p = w.player();
  const kind = w.d.moves[h.moveId]?.kind;
  if (!p || !h.melee || h.echo || h.src !== p || (kind !== 'normal' && kind !== 'air') || Math.abs(cxOf(p) - cxOf(h.target)) > rule(w).meleeRange) return;
  submit(w, N, h.target, p, N.held);
});

function submit(w: World, N: NhotState, boss: Ent, p: Ent, ix: number): void {
  N.held = -1;
  N.fly = null;
  if (ix === N.q?.right) { N.streak = 0; crackOne(w, N, boss); }
  else miss(w, N, p, false);
}

function crackOne(w: World, N: NhotState, boss: Ent): void {
  N.armor--;
  N.held = -1;
  N.fly = null;
  w.s.hazards = [];
  N.busy = 0;
  boss.move = null;
  boss.vx = boss.vy = 0;
  w.setState(boss, 'nhot:stagger');
  w.cue('cue.sim.nhot_dung', cxOf(boss), cyOf(boss));
  w.shake(3);
  go(N, 'dung', rule(w).right); // cả nấc cuối: bệ phải hạ về sàn rồi trang mới mở ra
}

/** Sai hoặc hết giờ. Hết giờ không mọc giáp, không khóa nhặt thêm. */
function miss(w: World, N: NhotState, p: Ent, late: boolean): void {
  N.held = -1;
  N.late = late;
  N.reveal = N.q ? [...N.q.answer] : null;
  const regrow = par(w, 'Regrow');
  if (!late) {
    N.streak++;
    N.wrongs++;
    N.armor = Math.min(Math.max(1, N.armorMax - N.crack), N.armor + regrow);
    N.lock = par(w, 'Lock') + (Math.min(N.streak, 3) - 1) * par(w, 'LockStep');
  }
  go(N, 'sai', rule(w).wrong);
  w.cue('cue.sim.nhot_sai', cxOf(p), cyOf(p));
  if (!late && regrow <= 0) return;
  // Đòn nặng: báo trước, chỉ phủ một khúc sân, dừng ở 1 máu
  const W = rule(w).heavyW;
  w.s.hazards = [];
  w.hazard({
    x: clamp(cxOf(p) - W / 2, 0, VIEW_W - W), y: 0, w: W, h: FLOOR, warn: rule(w).heavyWarn, live: 5, signal: 'sig.unblockable', style: 'hatch',
    src: w.ent(w.s.room.boss) ?? null, moveId: HEAVY, hit: { damage: rule(w).heavyDamage, hitstun: 24, kb: [2, 3], hitstop: 6 },
  });
}

export function nhotView(w: World): NhotView | undefined {
  const N = w.s.room.nhot;
  if (!N || N.step === 'cho' || N.step === 'xong') return undefined;
  const q = N.q;
  const p = w.player();
  const boss = w.ent(w.s.room.boss);
  const show = q && N.step !== 'vao' && N.step !== 'ra' && N.step !== 'dung' && N.step !== 'sai' && N.step !== 'khep' && N.on;
  const melee = par(w, 'Melee') > 0;
  const dimAt = w.mathHelp === 'time' ? rule(w).dimAt : par(w, 'Dim'); // 0: không làm mờ
  return {
    step: N.step, t: N.t, total: N.total, subject: defOf(w.d, w.spec.boss?.bossId)?.subject ?? 'ds',
    armor: N.on ? N.armor : 0, armorMax: N.armorMax, melee,
    q: q && N.on ? { type: q.type, params: [...q.params] } : null,
    slabs: N.slabs.map((s) => {
      const d = fieldOf(w, N)?.slabs[s.def] as NhotSlabDef;
      const m = d.move;
      const at = m?.kind === 'nhay' ? (N.phase + (m.at ?? 0)) % (m.on + m.off) : 0;
      const c = m?.kind === 'truot' ? d.x : d.y;
      return { x: s.x, y: s.y, w: d.w, kind: m?.kind ?? 'dung' as const, on: s.on, left: m?.kind === 'nhay' ? (at < m.on ? m.on : m.on + m.off) - at : 0, rail: m && m.kind !== 'nhay' ? [c - m.amp, c + m.amp] as [number, number] : null };
    }),
    pieces: show ? q.pieces.map((v, ix) => {
      const value: [number, number] = [v[0], v[1]];
      if (N.fly?.ix === ix && boss) {
        const k = N.fly.t / rule(w).fly;
        return { ix, value, x: N.fly.x + (cxOf(boss) - N.fly.x) * k, y: N.fly.y + (cyOf(boss) - N.fly.y) * k - 90 * k * (1 - k), at: 'bay' as const };
      }
      if (N.held === ix && p) return { ix, value, x: cxOf(p), y: p.y - 44, at: 'tay' as const };
      return { ix, value, x: spotX(N, ix), y: spotY(N, ix) - HANG, at: 'san' as const };
    }).sort((a, b) => a.x - b.x || a.ix - b.ix) : [],
    held: N.held >= 0 ? N.held : null,
    clock: N.clock > 0 && show ? N.clock : null,
    cap: N.cap >= 0 && N.on && N.step !== 'ra' ? { left: N.cap, total: par(w, 'Cap') } : null,
    lock: N.step === 'de' ? Math.max(N.lock, N.total - N.t) : N.lock,
    hint: N.hint, dim: N.step === 'danh' && dimAt > 0 && N.t >= dimAt ? N.dim : null,
    reveal: N.step === 'sai' && N.reveal ? [N.reveal[0], N.reveal[1]] : null,
  };
}

/** Cú nhảy thấp nhất trong 17 đấu sĩ (Sơn, Giang: 6,1) lên được khoảng 45 px; bệ kề nhau không cách quá 40. */
const STEP_UP = 40;
/** Một bố cục: trong sân, leo được từ bệ dưới, mảnh không chồng nhau và không bị bệ nào che, kể cả khi bệ đang chạy. */
function checkField(d: Defs, id: string, level: number): string[] {
  const F = fieldAt(d, id, level);
  const err: string[] = [];
  const at = `nhot field ${id} (level ${level})`;
  const box = F.slabs.map((s) => { const h = s.move?.kind === 'truot' ? s.move.amp : 0; const v = s.move?.kind === 'nang' ? s.move.amp : 0; return { x0: s.x - h, x1: s.x + s.w + h, y0: s.y - v, y1: s.y + v, s, h }; });
  box.forEach((b, i) => {
    if (b.x0 < 0 || b.x1 > VIEW_W || b.y0 < 124 || b.y1 > FLOOR - 16) err.push(`${at}: slab ${i} out of bounds`);
    if (b.s.w % 16) err.push(`${at}: slab ${i} width must be a multiple of 16`);
    const m = b.s.move;
    if (m && m.kind !== 'nhay' && (8 * m.amp) / m.period > 0.6) err.push(`${at}: slab ${i} moves faster than 0.6 px per tick`);
    if (m?.kind === 'nhay' && (m.on < 180 || m.off > 90)) err.push(`${at}: slab ${i} blinks too fast or stays away too long`);
    // Bệ kê chân: phải có mặt mọi lúc và luôn gối lên nhau đủ một thân người
    const ok = FLOOR - b.y0 <= STEP_UP || box.some((o, j) => j !== i && o.s.move?.kind !== 'nhay' && o.y0 > b.y1 && o.y1 - b.y0 <= STEP_UP && Math.min(b.s.x + b.s.w, o.s.x + o.s.w) - Math.max(b.s.x, o.s.x) - b.h - o.h >= 8);
    if (!ok) err.push(`${at}: slab ${i} cannot be climbed`);
  });
  const sign = F.spots.map(([s, x]) => { const b = box[s]; const y = b?.y0 ?? FLOOR; const cx = x + (b?.s.x ?? 0); const h = b?.h ?? 0; return { s, cx, x0: cx - h - 22, x1: cx + h + 22, y0: y - HANG - 16, y1: (b?.y1 ?? FLOOR) - HANG + 9 }; });
  sign.forEach((a, i) => {
    const [s, x] = F.spots[i] as [number, number];
    const b = F.slabs[s];
    if (s >= 0 && (!b || x < 8 || x > b.w - 8)) err.push(`${at}: spot ${i} is off its slab`);
    if (a.x0 < 0 || a.x1 > VIEW_W || a.y0 < 66) err.push(`${at}: spot ${i} leaves the page or runs under the board`);
    box.forEach((o, j) => { if (j !== s && a.x0 < o.x1 && a.x1 > o.x0 && a.y0 < o.y1 + 12 && a.y1 > o.y0) err.push(`${at}: spot ${i} is covered by slab ${j}`); });
    sign.forEach((o, j) => { if (j > i && (a.s === o.s ? Math.abs(a.cx - o.cx) < 44 : a.x0 < o.x1 && a.x1 > o.x0) && a.y0 < o.y1 && a.y1 > o.y0) err.push(`${at}: spots ${i} and ${j} overlap`); });
  });
  const most = Math.max(...Object.values(d.enemies).map((e) => e.params['nhotWrongN'] ?? 0)) + 1;
  if (F.spots.length < Math.max(level === 1 ? 3 : 5, most)) err.push(`${at}: too few spots`);
  return err;
}

/** Kiểm dữ liệu (validate.ts gọi). */
export function checkNhot(d: Defs, cue: (id: string, at: string) => void): string[] {
  const err: string[] = [];
  const need = ['Warn', 'Tier', 'WrongN', 'ArmorMid', 'ArmorFinal', 'Clock', 'Quiet', 'Gap', 'Regrow', 'Cap', 'TimeoutDmg', 'Melee', 'Drop', 'Lock', 'LockStep', 'HintAfter', 'HintFirst', 'Field', 'Hold', 'Dim'];
  for (const c of ['bao', 'nut', 'giap', 'de', 'nhat', 'nem', 'dung', 'sai', 'gio', 'ra', 'dat_nut', 'dat_len', 'dat_ha', 'quat', 'khep', 'vao_gt', 'vao_ds', 'vao_xs', 'vao_tcc']) cue(`cue.sim.nhot_${c}`, 'nhot');
  for (const [id, b] of Object.entries(d.nhot.bosses)) {
    const e = d.enemies[id];
    if (!e) { err.push(`nhot ${id}: unknown boss`); continue; }
    for (const k of need) if (e.params[`nhot${k}`] === undefined) err.push(`nhot ${id}: param missing nhot${k}`);
    for (const t of b.types) if (!d.nhot.types[t]) err.push(`nhot ${id}: unknown question type ${t}`);
    for (const r of b.rooms) if (d.rooms[r]?.boss?.bossId !== id) err.push(`nhot ${id}: room ${r} does not have this boss`);
    if (b.fields.length < 4) err.push(`nhot ${id}: needs at least 4 fields`);
    for (const f of b.fields) if (!d.nhot.fields[f]) err.push(`nhot ${id}: unknown field ${f}`); else for (const level of [1, 2, 3]) err.push(...checkField(d, f, level));
    if (b.enabled && (!solos.has(id) || !b.attacks.length)) err.push(`nhot ${id}: enabled but has no solo attacks`);
  }
  for (const [t, s] of Object.entries(d.nhot.types)) for (let tier = s.minTier; tier <= 3; tier++) if (!s.ranges[tier]) err.push(`nhot ${t}: no ranges for tier ${tier}`);
  if (d.nhot.rules.deal < d.nhot.rules.crack + d.nhot.rules.rise || Math.min(d.nhot.rules.right, d.nhot.rules.wrong) < d.nhot.rules.sink + 7) err.push('nhot: deal, right or wrong too short for the slabs to rise and sink');
  if (d.nhot.rules.close < d.nhot.rules.sink + 7 || d.nhot.rules.counterAt < 1 || d.nhot.rules.counterAt >= d.nhot.rules.close) err.push('nhot: close too short, or counterAt outside it');
  for (const id of Object.keys(d.nhot.bosses)) { const v = d.enemies[id]?.params; if (v && ((v['nhotTimeoutDmg'] ?? 0) < 0 || (v['nhotTimeoutDmg'] ?? 0) > d.rules.grey.cap)) err.push(`nhot ${id}: nhotTimeoutDmg must be between 0 and grey.cap`); }
  if (d.nhot.rules.heavyWarn < 24) err.push('nhot: heavyWarn below 24');
  return err;
}
