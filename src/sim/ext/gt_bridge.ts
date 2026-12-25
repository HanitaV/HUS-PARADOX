/**
 * g.c1.limit_bridge — dãy bậc hội tụ: bậc sau ngắn hơn và tan nhanh hơn bậc trước.
 * Người ngồi cuối chỉ bước sang bậc kế khi người chơi đã đứng giữ bậc đó đủ lâu. Chạy vượt lên thì bậc sau lưng tan, bạn lùi một bậc.
 * Thắng khi bạn sang tới bờ bên kia; trùm lùi dần, luôn còn cách cửa một nửa quãng.
 */
import type { Data, Ent } from '../types';
import { cxOf, feetOf, overlap, type World } from '../world';
import { clamp } from '../math';
import { registerGimmick } from './registry';
import { BRIDGE, dropHazards, hover, mark, param } from './gt_shared';
import { clearInk } from './gt_ink';
import { interrupt } from './boss_gt';

/** Bậc: on = đang có; n = tick còn lại trước khi tan (hoặc hiện lại); fade = id hình báo tan. */
interface Step { x: number; w: number; on: boolean; n: number; fade: number }
const stepsOf = (d: Data): Step[] => d['steps'] as Step[];
const midOf = (s: Step): number => s.x + s.w / 2;
const NPC = 'last_seat';
/** Nhiệm vụ phụ C1: người chép bài đứng giữ một bậc giữa cầu → bậc đó rộng hơn, không bao giờ tan, đứng đó không mất phần đã giữ. */
const ANCHOR_FLAG = 'c1.side.giang_cham';
const ANCHOR_NPC = 'npc.nguoi_di_theo';

function rebuild(w: World, d: Data): void {
  const R = w.s.room;
  R.solids = stepsOf(d).filter((s) => s.on).map((s) => ({ x: s.x, y: R.floor, w: s.w, h: R.h - R.floor }));
}
/** Bậc mà người chơi đang ở trên (kể cả đang nhảy ngay phía trên), -1 = đang ở trên hố. */
export function stepUnder(d: Data, floor: number, p: Ent): number {
  if (feetOf(p) < floor - 90 || feetOf(p) > floor + 4) return -1;
  return stepsOf(d).findIndex((s) => cxOf(p) >= s.x - 5 && cxOf(p) <= s.x + s.w + 5);
}
const lifeOf = (w: World, i: number): number => {
  let v = param(w, 'stepLife');
  for (let k = 1; k < i; k++) v *= param(w, 'stepLifeShrink');
  return Math.max(param(w, 'stepLifeMin'), Math.round(v));
};

/** Mép bậc níu chân: đi, lăn né hay bị đánh lùi đều dừng ở mép; chỉ nhảy chủ động mới rời bậc. */
function grip(w: World, d: Data, p: Ent): void {
  const s = stepsOf(d)[d['at'] ?? 0];
  if (!s || !s.on || (p.jumping && p.stun === 0) || feetOf(p) > w.s.room.floor + 4) return;
  const pad = param(w, 'bridgeGrip');
  const x = clamp(cxOf(p), s.x + pad, s.x + s.w - pad);
  const over = cxOf(p) - x;
  if (over === 0 || Math.abs(over) > 14) return; // đã bay hẳn ra ngoài thì không kéo về
  p.x = x - p.w / 2;
  p.vx = 0;
}

function unfade(w: World, s: Step): void {
  if (s.fade) dropHazards(w, [s.fade]);
  s.fade = 0;
}

registerGimmick(BRIDGE, {
  init(w, boss, d) {
    const R = w.s.room;
    const n = param(w, 'bridgeSteps');
    const steps: Step[] = [{ x: 0, w: param(w, 'bridgeBank'), on: true, n: 0, fade: 0 }];
    let x = param(w, 'bridgeBank');
    let wd = param(w, 'stepW');
    let gap = param(w, 'gapW');
    const anchor = w.flags[ANCHOR_FLAG] ? Math.ceil(n / 2) : 0; // 0 = không có
    for (let i = 1; i <= n; i++) {
      x += Math.round(gap);
      const sw = Math.round(wd) + (i === anchor ? param(w, 'anchorExtra') : 0);
      steps.push({ x, w: sw, on: i === 1 || i === anchor, n: lifeOf(w, i), fade: 0 });
      x += sw;
      wd *= param(w, 'stepShrink');
      gap *= param(w, 'gapShrink');
    }
    x += Math.round(gap);
    steps.push({ x, w: Math.max(110, R.w - x), on: true, n: 0, fade: 0 });
    R.w = Math.max(R.w, x + 110);
    R.platforms = [];
    const c = w.blank('npc', NPC, -1, 26, R.floor, 14, 29);
    w.s.ents.push(c);
    const z = w.spawn('obj.gt.giu_bac', -1, 0, R.floor);
    Object.assign(d, { steps, k: 0, hold: 0, hop: 0, fromX: 26, lost: 0, anchor, npc: c.id, zone: z.id, done: false, bossX: 0 });
    if (anchor) {
      const s = steps[anchor] as Step;
      const m = w.blank('npc', ANCHOR_NPC, -1, s.x + s.w - 10, R.floor, 14, 28);
      m.facing = -1;
      m.data['signal'] = 'sig.safe';
      w.s.ents.push(m);
    }
    rebuild(w, d);
    boss.x = midOf(steps[2] as Step) - boss.w / 2;
    boss.y = R.floor - 6 - boss.h;
  },
  tick(w, boss, d) {
    const R = w.s.room;
    const S = stepsOf(d);
    const last = S.length - 1;
    const npc = w.ent(d['npc']);
    const p = w.player();
    if (!npc || d['done']) return;
    const alive = !!p && p.on && p.hp > 0;
    const at = alive ? stepUnder(d, R.floor, p) : -1;
    if (at >= 0) d['at'] = at;
    const k = d['k'] as number;
    const goal = S[k + 1] as Step;
    // Khoan dung mép: rời bậc rồi vẫn nhảy được thêm một nhịp
    if (alive && p.ground) p.coyote = param(w, 'bridgeCoyote');
    if (alive) grip(w, d, p);

    // 1. Trùm: choáng hay chưa vào trận cũng không được rơi xuống hố
    if (boss.hp > 0) {
      if (boss.stun > 0 || boss.state === 'spawn') hover(w, boss);
      if (feetOf(boss) > R.floor) boss.y = R.floor - boss.h;
      const door = midOf(S[last] as Step);
      d['bossX'] = midOf(goal) + Math.max(64, (door - midOf(goal)) / 2);
      d['bossX'] = clamp(d['bossX'], 0, R.w - 24);
    }

    // 2. Giữ bậc: đứng (hoặc nhảy tại chỗ) trên bậc kế
    const need = param(w, 'holdTicks');
    const holding = at === k + 1;
    if (d['hop'] === 0) {
      if (holding && p && p.stun === 0) {
        if (d['hold'] === 0) w.cue('cue.sim.gt_step_hold', midOf(goal), R.floor);
        d['hold']++;
      } else if (!holding && !(at > 0 && at === d['anchor'])) d['hold'] = Math.max(0, d['hold'] - param(w, 'holdDecay'));
      if (d['hold'] >= need) { d['hop'] = 1; d['fromX'] = cxOf(npc); }
    }

    // 3. Bạn bước sang
    if (d['hop'] > 0) {
      const T = param(w, 'hopTicks');
      const u = d['hop'] / T;
      const tx = k + 1 === last ? goal.x + 24 : goal.x + goal.w * 0.3;
      npc.x = d['fromX'] + (tx - d['fromX']) * u - npc.w / 2;
      npc.y = R.floor - npc.h - 4 * 30 * u * (1 - u);
      npc.facing = 1;
      w.setState(npc, 'jump');
      if (++d['hop'] > T) {
        d['hop'] = 0;
        d['hold'] = 0;
        d['lost'] = 0;
        d['k'] = k + 1;
        npc.y = R.floor - npc.h;
        w.setState(npc, 'idle');
        w.events.push({ type: 'objective', tick: w.s.tick, objectiveType: BRIDGE, progress: k + 1, goal: last });
        w.cue('cue.sim.gt_step_cross', cxOf(npc), R.floor);
        if (boss.hp > 0) { clearInk(w, boss); interrupt(w, boss, param(w, 'bridgePush')); boss.vx = 2.4; }
        if (d['k'] === last) d['done'] = true;
      }
    } else if (alive && (d['at'] ?? 0) > k + 1) {
      // 4. Bị bỏ lại: báo trước rồi lùi một bậc
      d['lost']++;
      const L = param(w, 'lostTicks');
      if (d['lost'] === L) {
        const s = S[k] as Step;
        mark(w, null, 'sig.zone', { x: s.x, y: R.floor - 8, w: s.w, h: 8 }, param(w, 'lostWarn'), 'pulse');
        w.cue('cue.sim.gt_stuck', cxOf(npc), R.floor);
      }
      if (d['lost'] >= L + param(w, 'lostWarn')) {
        d['lost'] = 0;
        d['hold'] = 0;
        if (k > 0) {
          d['k'] = k - 1;
          const s = S[k - 1] as Step;
          npc.x = (k === 1 ? 26 : s.x + s.w * 0.3) - npc.w / 2;
          w.events.push({ type: 'objective', tick: w.s.tick, objectiveType: BRIDGE, progress: k - 1, goal: last });
        }
      }
    } else d['lost'] = 0;

    stepSpans(w, d, at);
    if (alive) {
      // Rơi hố thì về chỗ bạn đang đứng, không về bậc đã tan
      const s = S[d['k']] as Step;
      if (!p.ground) { p.safeX = clamp(cxOf(p), s.x + 14, s.x + s.w - 14); p.safeY = R.floor; }
    }

    // 5. Dấu mục tiêu: ô phủ bậc cần giữ, dâng lên theo tiến độ
    const z = w.ent(d['zone']);
    const g = S[Math.min(last, d['k'] + 1)] as Step;
    if (z) {
      z.x = g.x;
      z.w = Math.min(g.w, 110);
      z.h = 6 + Math.round((34 * Math.min(need, d['hold'])) / need);
      z.y = R.floor - z.h;
    }
  },
  gate: (_w, _boss, d, outcome) => (outcome === 'win' && !d['done'] ? null : outcome),
  view(_w, _boss, d) {
    const goal = stepsOf(d).length - 1;
    return { progress: d['k'], goal, labelKey: 'obj.sim.gt_bridge', params: { left: goal - d['k'] } };
  },
});

/** Vòng đời từng bậc. Bậc của bạn và bậc đang được giữ không tan; bậc khác tan có báo trước. */
function stepSpans(w: World, d: Data, at: number): void {
  const R = w.s.room;
  const S = stepsOf(d);
  const k = d['k'] as number;
  const fade = param(w, 'stepFade');
  const stand = d['at'] ?? 0;
  let dirty = false;
  for (let i = 1; i < S.length - 1; i++) {
    const s = S[i] as Step;
    const keep = i === d['anchor'] || i === k || (i === k + 1 && (at === i || d['hop'] > 0));
    if (keep) {
      if (!s.on) dirty = s.on = true;
      s.n = lifeOf(w, i);
      unfade(w, s);
      continue;
    }
    if (s.on) {
      // Vượt quá bậc cần giữ: đứng lên là bậc bắt đầu tan
      if (i !== k + 1 && at === i) s.n = Math.min(s.n, param(w, 'stepRush'));
      s.n--;
      if (s.n === fade) {
        s.fade = mark(w, null, 'sig.zone', { x: s.x, y: R.floor, w: s.w, h: 10 }, fade, 'dashed').id;
        w.cue('cue.sim.gt_step_fade', midOf(s), R.floor);
      }
      if (s.n <= 0) { s.on = false; s.fade = 0; s.n = param(w, 'stepGone'); dirty = true; }
      continue;
    }
    if (s.n > 0) s.n--;
    const near = i === k + 1 || (i > k && Math.abs(i - stand) <= 1);
    const body = { x: s.x, y: R.floor, w: s.w, h: R.h };
    if (s.n <= 0 && near && !w.s.ents.some((e) => e.kind === 'fighter' && e.on && overlap(e, body))) {
      s.on = true;
      s.n = lifeOf(w, i);
      dirty = true;
    }
  }
  if (dirty) rebuild(w, d);
}
