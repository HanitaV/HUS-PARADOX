/**
 * sort: đẩy hoặc đánh bật vật về vùng cùng dấu HÌNH (tron, vuong, tam_giac). Vùng ở sàn, một số vật nằm trên nền cao.
 * Template twin: vật và vùng của mỗi cặp ở cùng một lớp, các cặp chia hai lớp. Tag là sang lớp kia; đi một mình thì dùng cửa giữa phòng.
 */
import type { Data, Ent } from '../types';
import { boxOf, cxOf, feetOf, overlap, type World } from '../world';
import { moveEnt } from '../physics';
import { partnerOf } from '../team';
import { approach, clamp } from '../math';
import { registerObjective } from './registry';
import { gapsOf, marker, num } from './objectives';

export const MARKS = ['tron', 'vuong', 'tam_giac'] as const;
interface Tok { id: number; mark: number; x: number; y: number; rest: number; done: boolean }
interface Zone { id: number; mark: number; done: boolean }

registerObjective('sort', {
  init(w, spec, d) {
    const R = w.s.room;
    const n = Math.max(1, spec.pairs);
    const twin = w.spec.template === 'twin';
    const K = (k: string): number => num(w, 'sort', k);
    for (const g of gapsOf(w)) R.platforms.push({ x: g.x, y: R.floor, w: g.w, h: 6 });
    d['toks'] = [];
    d['zones'] = [];
    const slot = (k: number): number => ((k + 0.5) * R.w) / n;
    // Vật k bắt đầu cách vùng của nó ít nhất một ô; độ lệch đổi theo seed
    const shift = n > 1 ? 1 + w.randInt(n - 1) : 0;
    for (let k = 0; k < n; k++) {
      const mark = k % MARKS.length;
      const layer = twin ? k % 2 : 0;
      const zx = clamp(slot(k), 50, R.w - 50);
      const z = marker(w, 'prop', `prop.sort_zone.${MARKS[mark]}`, zx, R.floor, K('zoneW'), K('zoneH'), 'sig.objective');
      z.layer = layer;
      (d['zones'] as Zone[]).push({ id: z.id, mark, done: false });
      let tx = clamp(slot((k + shift) % n) + R.w / n / 2.6, 60, R.w - 60);
      if (Math.abs(tx - zx) < K('zoneW')) tx = clamp(zx + (zx < R.w / 2 ? 90 : -90), 60, R.w - 60);
      let ty = R.floor;
      if (w.spec.template === 'vertical' || (k % 2 === 1 && !twin && w.spec.template !== 'arena')) { // bậc của arena/twin cao 46 px, Sơn không nhảy tới
        // Trên nền: đẩy qua mép là rơi xuống dần, không bao giờ phải đưa ngược lên
        const P = R.platforms.filter((p) => p.y < R.floor && p.w < R.w - 60);
        const p = w.spec.template === 'vertical' ? P[Math.floor(((k + 0.5) * P.length) / n)] : P.slice().sort((a, b) => Math.abs(a.x + a.w / 2 - tx) - Math.abs(b.x + b.w / 2 - tx) || b.y - a.y)[0];
        if (p) { tx = p.x + p.w / 2; ty = p.y; }
      }
      const t = marker(w, 'prop', `prop.sort.${MARKS[mark]}`, tx, ty, K('size'), K('size'));
      t.layer = layer;
      (d['toks'] as Tok[]).push({ id: t.id, mark, x: tx, y: ty, rest: 0, done: false });
    }
    d['act'] = w.team(0).active;
    d['door'] = 0;
    d['stand'] = 0;
    if (twin) { d['door'] = marker(w, 'prop', 'prop.layer_door', R.w / 2, R.floor, 24, 44, 'sig.safe').id; door(w, d); }
  },
  tick(w, _spec, d) {
    if (w.s.hitstop > 0) return null;
    if (d['door']) layers(w, d);
    const Z = d['zones'] as Zone[];
    const T = d['toks'] as Tok[];
    for (const t of T) if (!t.done) stepTok(w, t, Z);
    return T.every((t) => t.done) ? 'win' : null;
  },
  view: (_w, _spec, d) => { const T = d['toks'] as Tok[]; return { progress: T.filter((t) => t.done).length, goal: T.length, params: { left: T.filter((t) => !t.done).length } }; },
});

// ───────── hai lớp ─────────

function flip(w: World, p: Ent): void {
  p.layer = 1 - p.layer;
  w.cue('cue.sim.layer', cxOf(p), feetOf(p));
}
/** Cửa đổi lớp chỉ mở khi không còn ai để Tag, để An đi một mình không bao giờ kẹt. */
function door(w: World, d: Data): Ent | undefined {
  const e = w.ent(d['door']);
  if (e) { e.on = (partnerOf(w, 0)?.hp ?? 0) <= 0; e.layer = w.player()?.layer ?? 0; }
  return e;
}
function layers(w: World, d: Data): void {
  const p = w.player();
  const T = w.team(0);
  if (!p) return;
  if (d['act'] !== T.active) { d['act'] = T.active; flip(w, p); }
  const e = door(w, d);
  if (e?.on && Math.abs(cxOf(p) - cxOf(e)) < 14 && p.ground && !p.move && Math.abs(p.vx) < 0.4) {
    if (++d['stand'] === num(w, 'sort', 'doorTicks')) flip(w, p);
  } else d['stand'] = 0;
  for (const f of w.enemiesAlive()) {
    if (f.data['side'] === undefined) { f.data['side'] = d['n'] = 1 - (d['n'] ?? 1); f.layer = f.data['side']; f.data['away'] = 0; }
    if (!f.defId.startsWith('mini.')) continue;
    // Quái đầu đàn không bị bỏ rơi: khác lớp đủ lâu thì tự sang
    f.data['away'] = f.layer === p.layer ? 0 : f.data['away'] + 1;
    if (f.data['away'] >= num(w, 'sort', 'miniFollow') && !f.move) { f.layer = p.layer; w.setState(f, 'spawn'); w.cue('cue.sim.layer', cxOf(f), feetOf(f)); }
  }
}

// ───────── vật ─────────

function stepTok(w: World, t: Tok, Z: Zone[]): void {
  const e = w.ent(t.id);
  if (!e) return;
  const R = w.s.room;
  const K = (k: string): number => num(w, 'sort', k);
  if (e.cds['hit'] && e.cds['hit'] > 0) e.cds['hit']--;
  let pushed = false;
  for (const u of w.s.ents) {
    if (u.team !== 0 || !u.on || u.dead || u.layer !== e.layer) continue;
    if (u.kind === 'fighter' && u.role === 'active' && u.hp > 0 && u.stun === 0 && u.state !== 'dodge' && overlap(u, e)) {
      const dir = cxOf(e) < cxOf(u) ? -1 : 1;
      if (u.vx * dir > 0.3) { e.vx = u.vx; e.x = dir > 0 ? u.x + u.w - 1 : u.x - e.w + 1; pushed = true; }
    }
    if (e.cds['hit']) continue;
    const m = w.move(u);
    if (m && u.move) {
      const mt = u.move.t;
      const reach = w.team(0).mods.reach;
      const h = m.hits.find((x) => { const a = m.startup + (x.at ?? 0); return mt >= a && mt < a + (x.len ?? m.active) && overlap(boxOf(u, x.box, reach), e); });
      if (h) knock(w, e, u.facing, h.kb[0], h.kb[1], h.damage);
    } else if (u.kind === 'projectile') {
      const o = w.obj(u);
      if (o?.hit && overlap(u, e)) { knock(w, e, u.vx < 0 ? -1 : 1, o.hit.kb[0], o.hit.kb[1], o.hit.damage); if (!o.pierce) u.dead = true; }
    }
  }
  e.vy = Math.min(7, e.vy + w.d.rules.physics.gravity);
  const hx = e.vx;
  moveEnt(w, e, false);
  if (hx !== 0 && e.vx === 0 && !pushed) e.vx = -hx * 0.4;
  if (e.ground && !pushed) e.vx = approach(e.vx, 0, 0.16);
  // Chừa chỗ ở hai rìa để người chơi luôn đứng được phía sau vật
  const edge = K('edge');
  if (e.x < edge) { e.x = edge; e.vx = Math.abs(e.vx) * 0.4; } else if (e.x + e.w > R.w - edge) { e.x = R.w - edge - e.w; e.vx = -Math.abs(e.vx) * 0.4; }
  if (e.y > R.h) { e.x = t.x - e.w / 2; e.y = t.y - e.h; e.vx = e.vy = 0; }
  w.setState(e, e.ground ? (Math.abs(e.vx) > 0.2 ? 'run' : 'idle') : 'fall');
  if (!e.ground) { t.rest = 0; return; }

  for (const z of Z) {
    const q = w.ent(z.id);
    if (!q || z.done || q.layer !== e.layer || Math.abs(feetOf(e) - feetOf(q)) > 3) continue;
    const off = Math.abs(cxOf(e) - cxOf(q));
    if (off > q.w / 2) continue;
    if (z.mark === t.mark) {
      if (off > 10 && Math.abs(e.vx) > 0.5) continue;
      z.done = t.done = true;
      e.x = cxOf(q) - e.w / 2;
      e.vx = e.vy = 0;
      w.setState(e, 'locked');
      w.setState(q, 'locked');
      delete q.data['signal'];
      w.cue('cue.sim.lock', cxOf(q), feetOf(q));
      return;
    }
    // Sai dấu: nằm yên một lúc thì bị hất ra
    if (Math.abs(e.vx) < 0.3 && !pushed) {
      if (++t.rest >= K('wrongTicks')) { t.rest = 0; e.vx = (cxOf(e) < R.w / 2 ? 1 : -1) * 2.6; e.vy = -3; e.ground = false; w.cue('cue.sim.denied', cxOf(e), feetOf(e)); }
      return;
    }
  }
  if (Math.abs(e.vx) > 0.3) t.rest = 0;
}

function knock(w: World, e: Ent, dir: 1 | -1, kx: number, ky: number, dmg: number): void {
  e.cds['hit'] = 16;
  e.vx = dir * Math.min(6, 2.4 + kx * 0.7);
  e.vy = -Math.min(5, 1.6 + ky * 0.35);
  e.ground = false;
  w.cue(dmg >= 60 ? 'cue.sim.hit_heavy' : 'cue.sim.hit_object', cxOf(e), feetOf(e));
}
