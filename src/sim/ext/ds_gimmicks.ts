/** Cơ chế trận cuối A1 (hai phòng, đưa phần về đúng cơ sở) và B2 (tắt nút chiếu sai). Quy ước hiển thị: README mục "Đại số tuyến tính". */
import { registerGimmick } from './registry';
import type { Data, Ent } from '../types';
import { cxOf, type World } from '../world';
import { approach, clamp } from '../math';
import { AXES, ensureLens, paint, par, prop, stepField, type Axis } from './ds_field';

/** Vật bị đánh: hp là đồng hồ đo, so mỗi tick rồi đầy lại. maxHp = 0 để không ai vẽ thanh máu. */
const FULL = 9999;
function target(w: World, id: string, x: number): Ent {
  const e = w.spawn(id, 1, x, w.s.room.floor, { hp: FULL });
  e.maxHp = 0;
  return e;
}
function wasHit(e: Ent): boolean {
  const y = e.hp < FULL;
  e.hp = FULL;
  return y;
}

/** Gimmick đã xong phần việc riêng chưa (không có gimmick thì luôn xong). */
export function gimmickReady(w: World): boolean {
  const g = w.s.room.gimmick;
  return !w.spec.boss?.gimmick || g['goal'] === undefined || g['done'] >= g['goal'];
}
const view = (key: string) => (w: World, boss: Ent, d: Data) => {
  if (boss.data['phase'] !== 2 && key === 'obj.sim.ds.twin') return null;
  if (d['done'] >= d['goal'] && boss.data['sq'] !== 2) return null;
  return { progress: d['done'], goal: d['goal'], labelKey: boss.data['sq'] === 2 ? 'obj.sim.ds.locked' : key, params: { done: d['done'], goal: d['goal'] } };
};
const gate = (_w: World, _b: Ent, d: Data, outcome: string): string | null => (d['done'] >= d['goal'] ? outcome : null);

// ───────── A1 ─────────

const BASE_X = 40;

registerGimmick('g.a1.twin_basis', {
  init(w, _b, d) { d['done'] = 0; d['goal'] = par(w, 'partPairs') * 2; d['parts'] = []; d['on'] = 0; },
  tick(w, boss, d) {
    stepField(w, boss);
    if (boss.data['phase'] !== 2) return;
    const R = w.s.room;
    if (!d['on']) {
      d['on'] = 1;
      paint(prop(w, 'prop.ds.base', BASE_X), 'h');
      paint(prop(w, 'prop.ds.base', R.w - BASE_X), 'v');
      prop(w, 'prop.ds.screen', 130); // tấm màn của Mộc: đứng cố định, che được cả hai phòng
      ensureLens(w, boss);
    }
    if (d['parts'].length === 0 && d['done'] < d['goal']) {
      // Mỗi lượt hai phần, mỗi phòng một phần: muốn xong lượt thì phải sang phòng kia
      const swap = w.randInt(2);
      d['parts'] = [0, 1].map((layer) => {
        const x = R.w / 2 + (layer ? 44 : -44);
        const e = target(w, 'prop.ds.part', x);
        e.layer = layer;
        e.data['home'] = x;
        paint(e, layer === swap ? 'h' : 'v');
        return e.id;
      });
      w.cue('cue.sim.ds_axis', R.w / 2, R.floor);
    }
    const p = w.player();
    for (const id of d['parts'] as number[]) {
      const e = w.ent(id);
      if (!e) continue;
      if (wasHit(e) && p) e.vx = (cxOf(p) <= cxOf(e) ? 1 : -1) * par(w, 'partPush');
      e.x = clamp(e.x + e.vx, 0, R.w - e.w);
      e.vx = approach(e.vx, 0, par(w, 'partFriction'));
      const side: Axis | null = cxOf(e) <= BASE_X + 28 ? 'h' : cxOf(e) >= R.w - BASE_X - 28 ? 'v' : null;
      if (!side) continue;
      e.vx = 0;
      if (side === e.data['axis']) {
        d['done']++;
        e.dead = true;
        // Để lại dấu ở đúng cơ sở cho người chơi thấy đã xong
        const mark = prop(w, 'prop.ds.part', (side === 'h' ? BASE_X : R.w - BASE_X) + (e.layer ? 10 : -10));
        mark.layer = e.layer;
        paint(mark, side, 'home:');
        d['parts'] = (d['parts'] as number[]).filter((x) => x !== id);
        w.cue('cue.sim.ds_right', cxOf(e), R.floor);
      } else {
        e.x = e.data['home'] - e.w / 2; // sai bên thì làm lại
        w.cue('cue.sim.ds_wrong', cxOf(e), R.floor);
      }
    }
  },
  gate,
  view: view('obj.sim.ds.twin'),
});

// ───────── B2 ─────────

const NODE_X = [0.1, 0.36, 0.64, 0.9];
type NodeState = 'lit' | 'off' | 'cut' | 'lock';
const setNode = (n: Ent, s: NodeState, axis = n.data['axis'] as Axis): void => { paint(n, axis, `${s}:`); n.data['s'] = s; };
function killPhantom(w: World, n: Ent): void {
  const f = w.ent(n.data['phantom'] ?? 0);
  if (f) f.dead = true;
  n.data['phantom'] = 0;
  w.s.hazards = w.s.hazards.filter((h) => h.moveId !== `boss.ds.fake.${n.id}`);
}

registerGimmick('g.b2.false_projection', {
  init(w, _b, d) {
    d['done'] = 0;
    d['goal'] = par(w, 'nodeNeed');
    d['no'] = 0;
    d['lit'] = 0;
    d['lock'] = 0;
    d['fake'] = 0;
    d['nodes'] = NODE_X.map((k, i) => {
      const n = target(w, 'prop.ds.node', w.s.room.w * k);
      setNode(n, 'off', AXES[i % 3]);
      return n.id;
    });
  },
  tick(w, boss, d) {
    stepField(w, boss);
    const D = boss.data;
    const nodes = (d['nodes'] as number[]).map((id) => w.ent(id)).filter((n): n is Ent => !!n);
    for (const n of nodes) n.layer = boss.layer;
    const hit = nodes.filter(wasHit);
    if (d['done'] >= d['goal']) return;
    if (d['no'] !== D['axisNo']) {
      // Trục mới: tắt hết, chờ trục sáng báo xong mới bật tổ hợp mới
      d['no'] = D['axisNo'];
      d['lit'] = 0;
      for (const n of nodes) { killPhantom(w, n); setNode(n, 'off'); }
    }
    if (!d['lit']) {
      if (D['axisNo'] === 0 || D['axisT'] > 0) return;
      d['lit'] = 1;
      d['lock'] = 0;
      const pool = nodes.slice();
      const take = (): Ent => pool.splice(w.randInt(pool.length), 1)[0] as Ent;
      setNode(take(), 'lit', D['axis']); // nút đúng: cùng trục với trùm
      const wrong = AXES.filter((a) => a !== D['axis']);
      for (const axis of wrong) {
        const n = take();
        setNode(n, 'lit', axis);
        const f = prop(w, 'prop.ds.phantom', clamp(cxOf(n) + (cxOf(n) < w.s.room.w / 2 ? 34 : -34), 20, w.s.room.w - 20));
        f.state = 'phantom';
        f.layer = boss.layer;
        n.data['phantom'] = f.id;
      }
      return;
    }
    if (d['lock'] > 0) {
      if (--d['lock'] === 0) for (const n of nodes) if (n.data['s'] === 'lock') setNode(n, 'lit');
      return;
    }
    const lit = nodes.filter((n) => n.data['s'] === 'lit');
    const wrong = lit.filter((n) => n.data['axis'] !== D['axis']);
    const good = hit.filter((n) => wrong.includes(n));
    for (const n of good) {
      d['done'] = Math.min(d['goal'], d['done'] + 1);
      killPhantom(w, n);
      setNode(n, 'cut');
      w.cue('cue.sim.ds_right', cxOf(n), n.y);
    }
    if (good.length) {
      if (good.length === wrong.length && D['sq'] === 0 && !boss.move) {
        // Hết bóng giả trong lượt: trùm mất chỗ nấp, đứng hở
        D['open'] = 1;
        D['wait'] = Math.max(D['wait'], par(w, 'nodeOpen'));
      }
      if (d['done'] >= d['goal']) for (const n of nodes) { killPhantom(w, n); if (n.data['s'] !== 'cut') setNode(n, 'off'); }
      return;
    }
    if (hit.some((n) => lit.includes(n))) {
      d['lock'] = par(w, 'nodeLock'); // nhầm nút đúng: cả bảng khóa một nhịp, không mất máu, không mất tiến độ
      for (const n of lit) setNode(n, 'lock');
      w.cue('cue.sim.ds_wrong', cxOf(hit[0] as Ent), w.s.room.floor);
      return;
    }
    // Đòn giả: vẽ y như đòn thật nhưng theo trục CỦA NÚT, nên lệch với trục trùm đã báo, và không gây hại
    if (wrong.length && ++d['fake'] >= par(w, 'fakeEvery')) {
      d['fake'] = 0;
      const n = wrong[w.randInt(wrong.length)] as Ent;
      const x = cxOf(n);
      const F = w.s.room.floor;
      const base = { warn: par(w, 'fakeWarn'), signal: 'sig.strike' as const, src: boss, moveId: `boss.ds.fake.${n.id}` };
      if (n.data['axis'] === 'h') w.hazard({ ...base, x: x - 90, y: F - 28, w: 180, h: 28 });
      else if (n.data['axis'] === 'v') w.hazard({ ...base, x: x - 25, y: 0, w: 50, h: F });
      else w.hazard({ ...base, shape: 'line', x: x - 90, y: F - 90, x2: x, y2: F, thick: 26 });
    }
  },
  gate,
  view: view('obj.sim.ds.nodes'),
});
