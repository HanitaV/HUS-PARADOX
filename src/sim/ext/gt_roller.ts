/**
 * g.a2.roller_partition — con lăn mực chạy qua lại trên [a, b].
 * Đánh vào vạch chia ở giữa khoảng để chốt vạch: con lăn kẹt trong nửa nó đang đứng, nửa kia thoát hẳn nó.
 * Đủ rollerCuts vạch thì con lăn dừng. Thắng = đủ vạch VÀ hạ trùm.
 */
import type { Data, Ent } from '../types';
import { cxOf, type World } from '../world';
import { clamp } from '../math';
import { registerGimmick } from './registry';
import { ROLLER, dropHazards, mark, param } from './gt_shared';

const HIT_ID = `${ROLLER}.roll`;
const rollerSize = (w: World): { w: number; h: number } => w.d.objects['prop.gt.con_lan'] as { w: number; h: number };

/** Lên một lượt chạy: báo cả khoảng sẽ quét, nghỉ rollerPause tick rồi mới lăn. */
function roll(w: World, d: Data, r: Ent, extra = 0): void {
  const F = w.s.room.floor;
  const z = rollerSize(w);
  const mid = (d['a'] + d['b']) / 2;
  const dir = cxOf(r) < mid ? 1 : -1;
  const end = dir > 0 ? d['b'] - z.w / 2 : d['a'] + z.w / 2;
  const sp = param(w, 'rollerSpeed') + d['cut'] * param(w, 'rollerSpeedUp');
  const run = Math.max(1, Math.ceil(Math.abs(end - cxOf(r)) / sp));
  const vx = (end - cxOf(r)) / run;
  const pause = param(w, 'rollerPause') + extra;
  const body = w.hazard({
    x: r.x, y: F - z.h, w: z.w, h: z.h, vx, warn: pause, live: run, signal: 'sig.unblockable', style: 'hatch', moveId: HIT_ID,
    hit: { damage: param(w, 'rollerDamage'), hitstun: 24, kb: [3, 5], hitstop: 7 },
  });
  const lane = mark(w, null, 'sig.unblockable', { x: d['a'], y: F - z.h, w: d['b'] - d['a'], h: z.h }, pause + run, 'dashed');
  Object.assign(d, { hz: [body.id, lane.id], vx, pause, run, t: 0 });
  r.facing = dir as 1 | -1;
}

function putMark(w: World, d: Data): void {
  d['mark'] = w.spawn('prop.gt.vach_chia', 1, (d['a'] + d['b']) / 2, w.s.room.floor).id;
}

function cut(w: World, d: Data, r: Ent): void {
  const F = w.s.room.floor;
  const z = rollerSize(w);
  const mid = (d['a'] + d['b']) / 2;
  const left = cxOf(r) < mid;
  dropHazards(w, d['hz']);
  mark(w, null, 'sig.safe', { x: left ? mid : d['a'], y: F - 8, w: (d['b'] - d['a']) / 2, h: 8 }, 150, 'pulse');
  if (left) d['b'] = mid; else d['a'] = mid;
  r.x = clamp(r.x, d['a'], d['b'] - z.w);
  w.spawn('prop.gt.thuoc_chan', -1, mid, F);
  d['cut']++;
  d['mark'] = 0;
  d['wait'] = param(w, 'rulerWait');
  w.events.push({ type: 'objective', tick: w.s.tick, objectiveType: ROLLER, progress: d['cut'], goal: param(w, 'rollerCuts') });
  w.cue('cue.sim.gt_ruler', mid, F);
  w.shake(4);
  if (d['cut'] >= param(w, 'rollerCuts')) { d['stop'] = true; w.setState(r, 'idle'); return; }
  roll(w, d, r, 20);
}

registerGimmick(ROLLER, {
  init(w, _boss, d) {
    const z = rollerSize(w);
    const r = w.spawn('prop.gt.con_lan', -1, w.s.room.w - z.w / 2, w.s.room.floor);
    Object.assign(d, { a: 0, b: w.s.room.w, cut: 0, stop: false, roller: r.id, mark: 0, wait: param(w, 'rulerFirst'), hz: [], vx: 0, pause: 0, run: 0, t: 0 });
  },
  tick(w, _boss, d) {
    const r = w.ent(d['roller']);
    if (!r || d['stop']) return;
    // Lượt chạy đầu chưa có vạch: người chơi thấy cả khoảng chạy trước khi được chia
    if (w.s.tick < param(w, 'rollerFirst') && !d['hz'].length) { d['wait']--; return; }
    if (!d['hz'].length) roll(w, d, r);
    else {
      d['t']++;
      // Vùng gây hại dịch chuyển trong stepHazards, cùng tick với bước này
      if (d['t'] >= d['pause'] && d['t'] < d['pause'] + d['run']) { r.x += d['vx']; w.setState(r, 'run'); }
      else w.setState(r, 'idle');
      if (d['t'] >= d['pause'] + d['run']) roll(w, d, r);
    }
    if (d['mark']) {
      const m = w.ent(d['mark']);
      if (!m || m.dead || m.hp <= 0) cut(w, d, r);
    } else if (--d['wait'] <= 0) putMark(w, d);
  },
  gate: (w, _boss, d, outcome) => (outcome !== 'win' || d['cut'] >= param(w, 'rollerCuts') ? outcome : null),
  view(w, boss, d) {
    const goal = param(w, 'rollerCuts');
    if (d['cut'] < goal) return { progress: d['cut'], goal, labelKey: 'obj.sim.gt_roller', params: { left: goal - d['cut'] } };
    return { progress: boss.maxHp - boss.hp, goal: boss.maxHp, labelKey: 'obj.sim.boss' };
  },
});
