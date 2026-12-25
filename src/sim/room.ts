/** Dựng hình học từ RoomSpec, chạy đợt địch, tương tác, vật mang, và phán kết quả phòng. */
import { initNhot } from './ext/nhot';
import { Btn, type Rect } from '../contract/sim';
import type { InteractSpec, RoomSpec } from '../contract/content';
import type { Ent, RoomState } from './types';
import { cxOf, feetOf, type World } from './world';
import { clamp } from './math';
import { makeElite } from './enemies';
import { bosses, enemies, gimmicks, objectives, type ObjectiveImpl } from './ext/registry';
import { placeFlagProps } from './ext/room_props';
import { initZone } from './zone/runtime';

const DEFAULT_SCREENS: Record<RoomSpec['template'], number> = { hub: 1, corridor: 3, hall: 2, arena: 1, vertical: 2, twin: 1, bridge: 2 };
const W = 480;
const H = 270;
const FLOOR = 236;
const STEP = 42; // Sơn (nhảy thấp nhất) vẫn lên được

/** `pick(n)`: số nguyên tất định theo seed, để mỗi lượt chơi phòng hơi khác. */
export function buildGeometry(spec: RoomSpec, pick: (n: number) => number): Pick<RoomState, 'w' | 'h' | 'floor' | 'solids' | 'platforms'> {
  const n = Math.max(1, Math.floor(spec.screens ?? DEFAULT_SCREENS[spec.template]));
  const solids: Rect[] = [];
  const platforms: Rect[] = [];
  const plat = (x: number, y: number, w: number): void => { platforms.push({ x, y, w, h: 6 }); };
  if (spec.template === 'vertical') {
    const h = H * Math.max(2, n);
    const floor = h - (H - FLOOR);
    solids.push({ x: 0, y: floor, w: W, h: h - floor });
    const cols = [50, 180, 310];
    let c = pick(3);
    let dir = pick(2) ? 1 : -1;
    for (let y = floor - 40; y > 110; y -= 40) {
      plat(cols[c] as number, y, 120);
      if (c + dir < 0 || c + dir > 2) dir = -dir;
      c += dir;
    }
    const top = (platforms[platforms.length - 1] as Rect).y - 40;
    plat(20, top, W - 40);
    return { w: W, h, floor, solids, platforms };
  }
  const w = W * n;
  if (spec.template === 'bridge') {
    let x = 0;
    let first = true;
    while (x < w) {
      const len = first ? 150 : 96 + pick(5) * 16;
      const last = x + len + 60 >= w - 100;
      solids.push({ x, y: FLOOR, w: last ? w - x : len, h: H - FLOOR });
      if (last) break;
      x += len + 46 + pick(3) * 4; // hố 46–54 px, mọi đấu sĩ nhảy qua được
      first = false;
    }
  } else {
    solids.push({ x: 0, y: FLOOR, w, h: H - FLOOR });
  }
  for (let i = 0; i < n; i++) {
    const o = i * W;
    if (spec.template === 'arena' || spec.template === 'twin') { plat(o + 72, FLOOR - 46, 88); plat(o + 320, FLOOR - 46, 88); }
    else if (spec.template === 'corridor') { if (i > 0 || n === 1) plat(o + 60 + pick(4) * 24, FLOOR - STEP, 96); plat(o + 270 + pick(4) * 24, FLOOR - STEP, 96); }
    else if (spec.template === 'hall') { plat(o + 40, FLOOR - STEP, 110); plat(o + 330, FLOOR - STEP, 110); plat(o + 170, FLOOR - STEP * 2, 140); }
  }
  return { w, h: H, floor: FLOOR, solids, platforms };
}

/** `at` 0..1 → điểm đứng. Phòng vertical: `at` là độ cao leo được, không phải bề ngang. */
export function placeAt(w: World, at: number): { x: number; y: number } {
  const R = w.s.room;
  if (w.spec.template === 'vertical') {
    const y = R.floor - at * (R.floor - (R.platforms[R.platforms.length - 1]?.y ?? R.floor));
    let best = { x: W / 2, y: R.floor };
    let bd = Math.abs(y - R.floor);
    for (const p of R.platforms) if (Math.abs(p.y - y) < bd) { bd = Math.abs(p.y - y); best = { x: p.x + p.w / 2, y: p.y }; }
    return best;
  }
  return w.standAt(at * R.w, 18);
}

export function initRoom(w: World): void {
  const R = w.s.room;
  const S = w.spec;
  if (w.mode === 'duel') return;
  if (w.zone) return initZone(w);
  R.waves = (S.waves ?? []).map(() => ({ state: 0, ids: [] }));
  R.interacts = (S.interacts ?? []).map((i) => ({ ...placeAt(w, i.at), hold: 0, done: false, inRange: false }));
  if (S.carry || S.objective.type === 'carry') {
    const p = placeAt(w, S.carry?.at ?? 0.15);
    const e = w.blank('payload', S.carry?.propId ?? 'prop.carry', -1, p.x, p.y, 16, 16);
    w.s.ents.push(e);
    R.carry = { state: 'ground', ent: e.id, homeX: p.x, homeY: p.y };
  }
  placeFlagProps(w);
  if (needsExit(S)) {
    const p = placeAt(w, 0.97);
    R.exit = w.spawn('prop.exit', -1, p.x, p.y).id;
  }
  if (S.boss) {
    const p = placeAt(w, 0.75);
    const b = w.spawnEnemy(S.boss.bossId, p.x, p.y);
    R.boss = b.id;
    bosses.get(S.boss.bossId)?.init?.(w, b);
    if (S.boss.protect) {
      const q = placeAt(w, 0.5);
      const e = w.blank('prop', S.boss.protect.propId, 0, q.x, q.y, 24, 30);
      e.hp = e.maxHp = S.boss.protect.hp;
      w.s.ents.push(e);
      R.protect = e.id;
    }
    if (S.boss.gimmick) gimmicks.get(S.boss.gimmick)?.init?.(w, b, R.gimmick);
    initNhot(w);
  }
  objective(w).init?.(w, S.objective, R.obj);
}

const needsExit = (S: RoomSpec): boolean => S.objective.type === 'reach' || (S.objective.type === 'none' && !(S.interacts ?? []).length);
/** Objective đang chạy. Phòng có `boss` mà objective khác 'boss' vẫn phải hạ trùm nhờ objective 'boss'. */
export function objective(w: World): ObjectiveImpl {
  const impl = objectives.get(w.spec.objective.type);
  if (!impl) throw new Error(`sim: no objective impl for ${w.spec.objective.type}`);
  return impl;
}

// ───────── Đợt địch ─────────

export function spawnWave(w: World, i: number): void {
  const R = w.s.room;
  const wave = w.spec.waves?.[i];
  const st = R.waves[i];
  if (!wave || !st) return;
  st.state = 1;
  st.ids = [];
  const p = w.player();
  const left = clamp(p ? cxOf(p) - W / 2 : 0, 0, Math.max(0, R.w - W));
  let k = 0;
  // Phòng giữ vật: vật không né được, thêm người và tinh nhuệ chỉ làm phòng thành không qua nổi
  const press = R.obj['guard'] ? undefined : w.d.rules.press;
  let elites = press?.elite ?? 0;
  let extra = w.spec.noKillWin || w.spec.objective.type === 'hold' ? 0 : (press?.extra ?? 0); // phòng qua được mà không đánh, hoặc phải đứng một chỗ, thì không thêm người
  for (const g of wave.enemies) {
    const light = !w.d.enemies[g.defId]?.heavy;
    const count = g.count + (light ? extra : 0);
    if (light) extra = 0;
    for (let j = 0; j < count; j++, k++) {
      const right = press?.flank ? k % 2 === 0 : g.side === 'right' || ((g.side === 'both' || g.side === 'air') && j % 2 === 0);
      let x = right ? left + W - 36 - k * 26 : left + 36 + k * 26;
      if (p && Math.abs(x - cxOf(p)) < 70) x = cxOf(p) + (cxOf(p) < R.w / 2 ? 1 : -1) * (90 + k * 18); // không hiện ra trên đầu người chơi
      const fly = g.side === 'air' || w.d.enemies[g.defId]?.fly;
      const at = w.standAt(clamp(x, 20, R.w - 20));
      const ground = w.spec.template === 'vertical' && p ? feetOf(p) : at.y;
      const e = w.spawnEnemy(g.defId, at.x, fly ? ground - 80 : ground);
      e.cds['attack'] = Math.round((50 + k * 28) * (press?.tempo ?? 1));
      enemies.get(g.defId)?.init?.(w, e);
      if (light && elites > 0) { elites--; makeElite(e); }
      st.ids.push(e.id);
    }
  }
  w.cue('cue.sim.wave');
}

export const wavesCleared = (w: World): boolean => w.s.room.waves.every((v) => v.state === 2);

export function stepWaves(w: World): void {
  const R = w.s.room;
  (w.spec.waves ?? []).forEach((spec, i) => {
    const st = R.waves[i];
    if (!st) return;
    if (st.state === 0) {
      let go = spec.at === 'start';
      if (typeof spec.at === 'object') {
        if ('second' in spec.at) go = w.s.tick >= spec.at.second * 60;
        // afterWave tính từ 0; giá trị >= chính nó được kéo về đợt ngay trước để không bao giờ kẹt
        else go = i === 0 || R.waves[clamp(spec.at.afterWave, 0, i - 1)]?.state === 2;
      }
      if (go && w.enemiesAlive().length < w.d.rules.enemy.maxAlive) spawnWave(w, i);
    } else if (st.state === 1 && st.ids.every((id) => (w.ent(id)?.hp ?? 0) <= 0)) st.state = 2;
  });
}

// ───────── Mang vật + tương tác ─────────

export function dropCarry(w: World): void {
  const C = w.s.room.carry;
  if (!C || C.state !== 'carried') return;
  C.state = 'ground';
  const e = w.ent(C.ent);
  const p = w.player();
  if (!e || !p) return;
  const g = w.groundBelow(cxOf(p), feetOf(p) - 2);
  const at = g === null ? { x: p.safeX, y: p.safeY } : { x: cxOf(p), y: g };
  e.x = at.x - e.w / 2;
  e.y = at.y - e.h;
  w.cue('cue.sim.drop', at.x, at.y);
}

const near = (p: Ent, x: number, y: number, r = 26): boolean => Math.abs(cxOf(p) - x) <= r && Math.abs(feetOf(p) - y) <= 34;

/** Trả outcome nếu một tương tác kết thúc phòng. */
export function stepInteracts(w: World): string | null {
  const R = w.s.room;
  const T = w.team(0);
  const p = w.player();
  const C = R.carry;
  const can = !!p && p.hp > 0 && p.stun === 0 && !p.move && p.state !== 'dodge';
  if (C?.state === 'carried' && p) {
    if (p.stun > 0 || p.hp <= 0) dropCarry(w);
    else { const e = w.ent(C.ent) as Ent; e.x = cxOf(p) - e.w / 2; e.y = p.y - e.h + 4; }
  }
  const specs = w.spec.interacts ?? [];
  let best = -1;
  let bd = Infinity;
  specs.forEach((s, i) => {
    const it = R.interacts[i];
    if (!it) return;
    it.inRange = false;
    if (it.done || !can || (s.requiresCarry && C?.state !== 'carried') || !near(p, it.x, it.y)) return;
    const d = Math.abs(cxOf(p) - it.x);
    if (d < bd) { bd = d; best = i; }
  });
  R.interacts.forEach((it, i) => { if (i !== best) it.hold = 0; });
  const it = R.interacts[best];
  const s = specs[best];
  if (it && s) {
    it.inRange = true;
    const need = Math.round((s.holdSeconds ?? 0) * 60);
    if (need > 0 ? (T.held & Btn.Interact) !== 0 : T.buf.interact > 0) {
      if (++it.hold >= need) { T.buf.interact = 0; return finishInteract(w, best, s); }
    } else it.hold = 0; // nhả nút là quay đầu
    T.buf.interact = 0;
    return null;
  }
  if (C && p && can && T.buf.interact > 0) {
    if (C.state === 'carried') { T.buf.interact = 0; dropCarry(w); }
    else if (C.state === 'ground') {
      const e = w.ent(C.ent) as Ent;
      if (near(p, cxOf(e), feetOf(e))) {
        T.buf.interact = 0;
        C.state = 'carried';
        w.events.push({ type: 'pickup', tick: w.s.tick, itemId: e.defId });
        w.cue('cue.sim.pickup', cxOf(e), feetOf(e));
      }
    }
  }
  return null;
}

function finishInteract(w: World, i: number, s: InteractSpec): string | null {
  const R = w.s.room;
  const it = R.interacts[i];
  if (!it) return null;
  it.done = true;
  it.hold = 0;
  w.events.push({ type: 'interact', tick: w.s.tick, interactId: s.id });
  w.cue('cue.sim.interact', it.x, it.y);
  if (s.requiresCarry && R.carry) {
    R.carry.state = 'placed';
    const e = w.ent(R.carry.ent);
    if (e) { e.x = it.x - e.w / 2; e.y = it.y - e.h; }
  }
  return s.outcome ?? null;
}
