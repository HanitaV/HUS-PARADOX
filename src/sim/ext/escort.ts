/**
 * escort: xe tự lăn dọc phòng. Có người kèm thì chạy đủ tốc, bỏ trống thì chậm, có địch đứng chắn đầu xe thì dừng và mòn dần.
 * Hai làn: xe 0 ở sàn, xe 1 trên ray cao. Tag cạnh xe: người vừa rời sân ở lại đẩy xe đó một lúc. Assist cạnh xe: tương tự, ngắn hơn.
 */
import type { Data, Ent } from '../types';
import { cxOf, feetOf, overlap, type World } from '../world';
import { partnerOf } from '../team';
import { clamp } from '../math';
import { registerObjective } from './registry';
import { gapsOf, marker, num } from './objectives';

interface Lane { cart: number; y: number; done: boolean; blocked: number }
/** Nhiệm vụ phụ B2: lắp lại bánh cho Bốn Bánh thì xe ở các phòng B2 lăn nhanh hơn. */
const WHEEL_FLAG = 'b2.side.banh_xe';
const START = 90;
const goalX = (w: World): number => w.s.room.w - 70;

registerObjective('escort', {
  init(w, spec, d) {
    const R = w.s.room;
    const K = (k: string): number => num(w, 'escort', k);
    const n = spec.lanes === 2 ? 2 : 1;
    const rail = R.floor - K('rail');
    if (n === 2) {
      // Tầng trên là một ray liền; các nền thấp giữ nguyên làm bậc lên
      R.platforms = R.platforms.filter((p) => Math.abs(p.y - rail) > 24);
      R.platforms.push({ x: 0, y: rail, w: R.w, h: 6 });
    }
    for (const g of gapsOf(w)) R.platforms.push({ x: g.x, y: R.floor, w: g.w, h: 6 });
    d['lanes'] = [];
    d['guard'] = [];
    for (let i = 0; i < n; i++) {
      const y = i === 0 ? R.floor : rail;
      const c = w.blank('payload', 'prop.xe_ho_tong', 0, START, y, 38, 26);
      c.hp = c.maxHp = K('hp');
      w.s.ents.push(c);
      marker(w, 'prop', 'prop.escort_goal', goalX(w), y, 20, 40, 'sig.objective');
      (d['lanes'] as Lane[]).push({ cart: c.id, y, done: false, blocked: 0 });
      (d['guard'] as number[]).push(c.id);
    }
    d['n'] = 0;
    d['act'] = w.team(0).active;
    d['assist'] = false;
    d['help'] = { lane: -1, left: 0, npc: 0 };
  },
  tick(w, _spec, d) {
    if (w.s.hitstop > 0) return null;
    const L = d['lanes'] as Lane[];
    assignLanes(w, d, L);
    helper(w, d, L);
    const K = (k: string): number => num(w, 'escort', k);
    const wheels = w.flags[WHEEL_FLAG] && w.spec.id.startsWith('room.b2.') ? K('wheelMul') : 1;
    for (let i = 0; i < L.length; i++) {
      const l = L[i] as Lane;
      const c = w.ent(l.cart);
      if (!c || c.hp <= 0) return 'lose';
      if (l.done) continue;
      const by = beside(w, c);
      let v = K('speed') * wheels * (by || d['help'].lane === i ? 1 : K('idleMul'));
      const nose = { x: c.x + c.w - 4, y: c.y, w: 18, h: c.h };
      const block = w.enemiesAlive().filter((e) => e.state !== 'spawn' && !w.d.enemies[e.defId]?.fly && e.layer === c.layer && overlap(nose, e));
      if (block.length && by && w.spec.noKillWin) {
        // Phòng thắng không cần đánh: đẩy cùng xe thì lách qua được, chỉ chậm hơn
        v *= K('pushMul');
        for (const e of block) e.x = clamp(e.x + v * 1.2, 0, w.s.room.w - e.w);
      } else if (block.length) {
        if (l.blocked === 0) w.cue('cue.sim.cart_block', cxOf(c), c.y);
        if (++l.blocked % K('drainEvery') === 0) {
          c.hp = Math.max(0, c.hp - K('drain'));
          w.cue('cue.sim.hit_object', cxOf(c), c.y);
          if (c.hp <= 0) { c.dead = true; return 'lose'; }
        }
        w.setState(c, 'blocked');
        continue;
      }
      l.blocked = 0;
      c.x += v;
      w.setState(c, by || d['help'].lane === i ? 'run' : 'walk');
      if (cxOf(c) >= goalX(w)) {
        l.done = true;
        w.setState(c, 'done');
        d['guard'] = (d['guard'] as number[]).map((id, k) => (k === i ? 0 : id)); // xe đã tới: địch chuyển sang xe khác
        c.team = -1; // không còn là mục tiêu
        w.cue('cue.sim.lock', cxOf(c), c.y);
      }
    }
    return L.every((l) => l.done) ? 'win' : null;
  },
  view(w, _spec, d) {
    const pct = (d['lanes'] as Lane[]).map((l) => (l.done ? 100 : Math.floor((100 * (cxOf(w.ent(l.cart) ?? { x: START, y: 0, w: 0, h: 0 }) - START)) / (goalX(w) - START))));
    const params: Record<string, number> = {};
    pct.forEach((v, i) => { params[`lane${i + 1}`] = v; });
    return { progress: Math.floor(pct.reduce((a, b) => a + b, 0) / pct.length), goal: 100, params };
  },
});

function beside(w: World, c: Ent): boolean {
  const p = w.player();
  return !!p && p.hp > 0 && p.stun === 0 && Math.abs(cxOf(p) - cxOf(c)) <= num(w, 'escort', 'near') && Math.abs(feetOf(p) - feetOf(c)) <= 34;
}

/** Địch chia đều cho các làn; địch đi bộ của làn trên hiện ra ngay trên ray. */
function assignLanes(w: World, d: Data, L: Lane[]): void {
  for (const e of w.enemiesAlive()) {
    if (e.data['lane'] !== undefined) continue;
    let i = d['n']++ % L.length;
    if (L[i]?.done) i = Math.max(0, L.findIndex((l) => !l.done));
    e.data['lane'] = i;
    if (i > 0 && e.state === 'spawn' && !w.d.enemies[e.defId]?.fly) e.y = (L[i] as Lane).y - e.h;
  }
}

/** Đồng đội ở lại đẩy xe sau Tag hoặc Assist. Mỗi lúc chỉ một người, vì đội chỉ có hai. */
function helper(w: World, d: Data, L: Lane[]): void {
  const T = w.team(0);
  const H = d['help'] as { lane: number; left: number; npc: number };
  const stop = (): void => { const n = w.ent(H.npc); if (n) n.dead = true; H.lane = -1; H.left = 0; H.npc = 0; };
  const at = (): number => L.findIndex((l) => { const c = w.ent(l.cart); return !l.done && !!c && beside(w, c); });
  const start = (lane: number, who: Ent, ticks: number): void => {
    stop();
    const c = w.ent(L[lane]!.cart) as Ent;
    H.lane = lane;
    H.left = ticks;
    H.npc = marker(w, 'npc', who.defId, c.x - 6, feetOf(c), who.w, who.h).id;
    w.cue('cue.sim.pickup', c.x, feetOf(c));
  };
  const mate = partnerOf(w, 0);
  if (d['act'] !== T.active) {
    d['act'] = T.active;
    const lane = at();
    if (mate && mate.hp > 0 && lane >= 0) start(lane, mate, num(w, 'escort', 'tagHelp'));
    else stop(); // người đang đẩy vừa vào sân
  }
  const assist = mate?.role === 'assist';
  if (assist && !d['assist'] && H.lane < 0) {
    const lane = at();
    if (lane >= 0) start(lane, mate as Ent, num(w, 'escort', 'assistHelp'));
  }
  d['assist'] = assist;
  if (H.lane < 0) return;
  const l = L[H.lane] as Lane;
  const n = w.ent(H.npc);
  const c = w.ent(l.cart);
  if (--H.left <= 0 || l.done || !n || !c || !mate || mate.hp <= 0) { stop(); return; }
  n.x = c.x - n.w + 2;
  n.y = feetOf(c) - n.h;
  w.setState(n, 'run');
}
