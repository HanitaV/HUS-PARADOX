/**
 * Khoảng chậm: né đúng lúc một đòn đáng lẽ đã trúng thì phía bên kia chạy chậm một lúc.
 * Cách làm: cổng theo tick. Tốc độ là số phần trăm NGUYÊN, cộng dồn; đủ 100 thì phía bị chậm được chạy trọn một tick.
 * Không có nửa tick nên mọi chiêu, bộ đếm và va chạm vẫn đúng từng khung. Số liệu: rules.json → slow (mức khó ghi đè).
 */
import { cxOf, cyOf, type Pending, type World } from './world';
import type { Ent, Hazard, SlowState } from './types';

const PAGE_FREE = ['cho', 'xong'];
/** Trùm đang gấp trang, ở trong trang hoặc vừa ra: đồng hồ của Trang Riêng không chịu bị kéo giãn. */
export const pageBusy = (w: World): boolean => !!w.s.room.nhot && !PAGE_FREE.includes(w.s.room.nhot.step);
export const slowOn = (w: World): boolean => w.d.rules.slow.ticks > 0 && (w.mode === 'story' || w.d.rules.slow.duel > 0);
export const slowing = (w: World): SlowState | null => (w.s.slow && w.s.slow.left > 0 ? w.s.slow : null);

/** Trùm và đấu sĩ đối thủ chậm ít hơn; đạn, vùng, vật theo người tạo ra nó. */
export type Pace = 'foe' | 'boss';
export function paceOf(w: World, o: Ent | Hazard): Pace | null {
  const s = slowing(w);
  if (!s || o.team === s.team) return null;
  let who: Ent | undefined;
  if ('src' in o) { if (!o.hit && !o.src) return null; who = o.src ? w.ent(o.src) : undefined; }
  else {
    if (o.team === -1 || (w.isUnit(o) && o.hp <= 0)) return null;
    who = w.isUnit(o) ? o : w.ent(o.owner);
  }
  return who?.kind === 'boss' || who?.kind === 'fighter' ? 'boss' : 'foe';
}
/** Tick này thực thể có được chạy không. */
export function runs(w: World, o: Ent | Hazard): boolean {
  const p = paceOf(w, o);
  return p === null || w.gate[p];
}
/** Đầu tick mô phỏng (không tính hitstop): mở hay đóng hai cổng. */
export function openGates(w: World): void {
  const s = slowing(w);
  w.gate.foe = w.gate.boss = true;
  if (!s) return;
  const { rate, rateBoss } = w.d.rules.slow;
  s.foe += rate;
  s.boss += rateBoss;
  w.gate.foe = s.foe >= 100;
  w.gate.boss = s.boss >= 100;
  if (w.gate.foe) s.foe -= 100;
  if (w.gate.boss) s.boss -= 100;
}
/** Số tick thật tới lần chạy thứ `k` của một phía (k ≥ 1), kể cả khi khoảng chậm hết giữa chừng. */
export function realTicks(w: World, pace: Pace | null, k: number): number {
  const s = slowing(w);
  if (!s || !pace) return k;
  const [acc, pct] = pace === 'boss' ? [s.boss, w.d.rules.slow.rateBoss] : [s.foe, w.d.rules.slow.rate];
  const inside = Math.floor((acc + s.left * pct) / 100);
  return k <= inside ? Math.ceil((k * 100 - acc) / pct) : s.left + k - inside;
}

/**
 * Gọi khi đòn `p` chạm `t` đang bất tử. Chỉ tính khi CHÍNH cú né cứu: đang né, còn trong cửa sổ, không có bất tử nào khác.
 * Đang chậm, đang hồi hoặc Trang Riêng đang mở thì né vẫn là né, chỉ không chậm.
 */
export function trySlow(w: World, p: Pending, t: Ent): void {
  const R = w.d.rules;
  if (!slowOn(w) || t.kind !== 'fighter' || t.role !== 'active' || t.team < 0 || p.team === t.team) return;
  if (t.state !== 'dodge' || t.st < R.dodge.invFrom || t.st > R.slow.window || t.inv > 0) return;
  if (pageBusy(w)) return;
  const s = (w.s.slow ??= { team: 0, left: 0, foe: 0, boss: 0, cd: w.s.teams.map(() => 0) });
  if (s.left > 0 || (s.cd[t.team] ?? 0) > 0) return;
  s.team = t.team as 0 | 1;
  s.left = R.slow.ticks;
  s.foe = s.boss = 0;
  s.cd[t.team] = R.slow.cooldown;
  w.events.push({ type: 'slow', tick: w.s.tick, team: s.team, byId: t.id, phase: 'start' });
  w.cue('cue.sim.slow_in', cxOf(t), cyOf(t));
}

/** Cuối tick, kể cả tick hitstop: đếm theo giây thật. `was`: khoảng chậm đã có từ đầu tick chưa. */
export function stepSlow(w: World, was: boolean, cds: readonly number[]): void {
  const s = w.s.slow;
  if (!s) return;
  if (s.left > 0 && was) {
    s.left = pageBusy(w) || w.s.result ? 0 : s.left - 1;
    if (s.left === 0) {
      w.events.push({ type: 'slow', tick: w.s.tick, team: s.team, byId: w.active(s.team)?.id ?? 0, phase: 'end' });
      w.cue('cue.sim.slow_out');
    }
  }
  if (w.s.room.nhot?.on) return; // trong Trang Riêng mọi hồi của đội đứng im
  s.cd.forEach((v, i) => {
    if (v <= 0 || !cds[i]) return;
    s.cd[i] = v - 1;
    if (v > 1 || w.s.result) return;
    w.events.push({ type: 'slow', tick: w.s.tick, team: i as 0 | 1, byId: w.active(i)?.id ?? 0, phase: 'ready' });
    w.cue('cue.sim.slow_ready');
  });
}
