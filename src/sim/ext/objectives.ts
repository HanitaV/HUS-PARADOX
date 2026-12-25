/** Mục tiêu protect và hold. escort ở escort.ts, sort ở sort.ts. Số liệu: content/combat/objectives.json. */
import type { Data, Ent } from '../types';
import { cxOf, feetOf, type World } from '../world';
import { placeAt, spawnWave, wavesCleared } from '../room';
import { clamp, unit } from '../math';
import { registerObjective } from './registry';

export const num = (w: World, type: string, k: string): number => {
  const v = w.d.objectives[type]?.[k];
  if (v === undefined) throw new Error(`sim: objectives.json missing ${type}.${k}`);
  return v;
};

/** Vật trung lập tự vẽ: không va chạm, không bị đánh. */
export function marker(w: World, kind: Ent['kind'], defId: string, cx: number, feet: number, wd: number, h: number, signal?: string): Ent {
  const e = w.blank(kind, defId, -1, cx, feet, wd, h);
  if (signal) e.data['signal'] = signal;
  w.s.ents.push(e);
  return e;
}

// ───────── protect ─────────

registerObjective('protect', {
  init(w, spec, d) {
    const q = placeAt(w, 0.5);
    const e = w.blank('prop', spec.propId, 0, q.x, q.y, 24, 30);
    e.hp = e.maxHp = spec.hp;
    w.s.ents.push(e);
    w.s.room.protect = e.id; // lõi phán thua khi vật vỡ
    d['guard'] = [e.id]; // địch nhắm vật này trước, người chơi lấy thân che được
    d['t'] = 0;
    d['calm'] = 0;
  },
  tick(w, spec, d) {
    if ((w.ent(d['guard'][0])?.hp ?? 0) <= 0) return null;
    d['t']++;
    const left = spec.seconds * 60 - d['t'];
    if (left <= 0) return 'win';
    // Dọn sạch sớm thì đợt thường cuối quay lại, để "trụ" không thành ngồi chờ
    d['calm'] = w.s.room.waves.length && wavesCleared(w) ? d['calm'] + 1 : 0;
    if (d['calm'] >= num(w, 'protect', 'calm') && left > num(w, 'protect', 'stopBefore')) {
      const V = w.spec.waves ?? [];
      for (let i = V.length - 1; i >= 0; i--) {
        if (V[i]?.enemies.some((e) => e.defId.startsWith('mini.'))) continue;
        w.s.room.waveLoops++;
        spawnWave(w, i);
        break;
      }
      d['calm'] = 0;
    }
    return null;
  },
  view: (w, spec, d) => ({
    progress: Math.min(spec.seconds, Math.floor(d['t'] / 60)), goal: spec.seconds,
    params: { seconds: Math.max(0, spec.seconds - Math.floor(d['t'] / 60)), hp: w.ent(d['guard'][0])?.hp ?? 0, maxHp: spec.hp },
  }),
});

// ───────── hold ─────────

interface P2 { x: number; y: number }

/** Hố giữa các khối nền đặc (phòng bridge). */
export function gapsOf(w: World): { x: number; w: number }[] {
  const S = w.s.room.solids.slice().sort((a, b) => a.x - b.x);
  const out: { x: number; w: number }[] = [];
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1] as { x: number; w: number };
    const b = S[i] as { x: number };
    if (b.x - a.x - a.w > 1) out.push({ x: a.x + a.w, w: b.x - a.x - a.w });
  }
  return out;
}

/** Quy ước "giữ nền cho bạn qua": phòng hold có noKillWin và template bridge/vertical thì có một người đi theo. */
export const hasWalker = (w: World): boolean => w.spec.noKillWin === true && (w.spec.template === 'bridge' || w.spec.template === 'vertical');

function walkerPath(w: World): P2[] {
  const R = w.s.room;
  if (w.spec.template === 'vertical') return [{ x: 30, y: R.floor }, ...R.platforms.map((p) => ({ x: p.x + p.w / 2, y: p.y }))];
  return [{ x: 30, y: R.floor }, { x: R.w - 40, y: R.floor }];
}
function along(path: P2[], k: number): P2 & { up: boolean } {
  let total = 0;
  for (let i = 1; i < path.length; i++) total += unit(path[i]!.x - path[i - 1]!.x, path[i]!.y - path[i - 1]!.y).len;
  let left = clamp(k, 0, 1) * total;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    const u = unit(b.x - a.x, b.y - a.y);
    if (left <= u.len) return { x: a.x + u.x * left, y: a.y + u.y * left, up: b.y < a.y };
    left -= u.len;
  }
  return { ...path[path.length - 1]!, up: false };
}

/** Bậc tạm bắc qua hố khi có người giữ. Bậc ngay dưới chân người đi theo không bao giờ mất. */
function setBridges(w: World, on: boolean, npcX: number): void {
  const R = w.s.room;
  R.platforms = R.platforms.filter((p) => p.y !== R.floor || (npcX > p.x - 12 && npcX < p.x + p.w + 12));
  if (!on) return;
  for (const g of gapsOf(w)) if (!R.platforms.some((p) => p.y === R.floor && p.x === g.x)) R.platforms.push({ x: g.x, y: R.floor, w: g.w, h: 6 });
}

registerObjective('hold', {
  init(w, spec, d) {
    const Z = Math.max(1, spec.zones);
    const R = w.s.room;
    const zw = num(w, 'hold', 'zoneW');
    d['z'] = Array.from({ length: Z }, (_, i) => {
      const at = (i + 0.5) / Z;
      return w.spec.template === 'vertical' ? placeAt(w, at) : w.standAt(at * R.w, zw / 2 + 2);
    });
    d['ids'] = (d['z'] as P2[]).map((z) => marker(w, 'zone', 'prop.hold_zone', z.x, z.y, zw, num(w, 'hold', 'zoneH'), 'sig.objective').id);
    d['t'] = 0;
    d['at'] = 0;
    d['dir'] = 1;
    d['period'] = Math.round(clamp((spec.seconds * 60) / Z, num(w, 'hold', 'minPeriod'), num(w, 'hold', 'maxPeriod')));
    d['left'] = d['period'];
    d['entered'] = false;
    d['held'] = false;
    d['npc'] = 0;
    d['grace'] = 0;
    if (hasWalker(w)) {
      d['path'] = walkerPath(w);
      const s = d['path'][0] as P2;
      d['npc'] = marker(w, 'npc', 'npc.nguoi_di_theo', s.x, s.y, 14, 28).id;
    }
    light(w, d);
  },
  tick(w, spec, d) {
    const p = w.player();
    const z = (d['z'] as P2[])[d['at']] as P2;
    const need = spec.seconds * 60;
    const zw = num(w, 'hold', 'zoneW');
    const inside = !!p && p.hp > 0 && p.stun === 0 && Math.abs(cxOf(p) - z.x) <= zw / 2 && feetOf(p) <= z.y + 2 && feetOf(p) >= z.y - num(w, 'hold', 'zoneH');
    if (inside !== d['held']) {
      d['held'] = inside;
      if (inside) w.cue('cue.sim.hold_on', z.x, z.y);
    }
    if (inside) { d['t']++; d['entered'] = true; }
    walker(w, d, need);
    if (d['t'] >= need) return 'win';
    // Vùng sáng chỉ bắt đầu đếm lùi sau khi có người bước vào: không ai phải đuổi theo vùng chưa kịp tới
    const n = (d['z'] as P2[]).length;
    if (n > 1 && d['entered']) {
      const warn = num(w, 'hold', 'warn');
      d['left']--;
      const to = nextZone(d, n);
      const q = (d['z'] as P2[])[to.at] as P2;
      if (d['left'] === warn) w.hazard({ shape: 'rect', x: q.x - zw / 2, y: q.y - num(w, 'hold', 'zoneH'), w: zw, h: num(w, 'hold', 'zoneH'), warn, signal: 'sig.objective', style: 'pulse', team: -1, moveId: 'hold.next' });
      if (d['left'] <= 0) {
        d['at'] = to.at;
        d['dir'] = to.dir;
        d['left'] = d['period'];
        d['entered'] = false;
        light(w, d);
        w.cue('cue.sim.zone_shift', q.x, q.y);
      }
    }
    return null;
  },
  view: (_w, spec, d) => ({
    progress: Math.min(spec.seconds, Math.floor(d['t'] / 60)), goal: spec.seconds,
    params: { seconds: Math.max(0, Math.ceil(spec.seconds - d['t'] / 60)), zone: d['at'] + 1, zones: d['z'].length },
  }),
});

const nextZone = (d: Data, n: number): { at: number; dir: number } => {
  const dir = d['at'] + d['dir'] < 0 || d['at'] + d['dir'] >= n ? -d['dir'] : d['dir'];
  return { at: d['at'] + dir, dir };
};
function light(w: World, d: Data): void {
  (d['ids'] as number[]).forEach((id, i) => { const e = w.ent(id); if (e) e.on = i === d['at']; });
}

/** Người đi theo chỉ bước khi có người đang giữ. Quãng đường tỉ lệ với thời gian đã giữ nên tới nơi đúng lúc thắng. */
function walker(w: World, d: Data, need: number): void {
  const e = w.ent(d['npc']);
  if (!e) return;
  const at = along(d['path'] as P2[], d['t'] / need);
  if (at.x !== cxOf(e)) e.facing = at.x < cxOf(e) ? -1 : 1;
  e.x = at.x - e.w / 2;
  e.y = at.y - e.h;
  w.setState(e, d['held'] ? (at.up ? 'jump' : 'run') : 'idle');
  if (w.spec.template !== 'bridge') return;
  const grace = num(w, 'hold', 'grace');
  if (d['held']) {
    if (d['grace'] <= 0) w.cue('cue.sim.platform_on', cxOf(e), feetOf(e));
    d['grace'] = grace;
    setBridges(w, true, cxOf(e));
  } else if (d['grace'] > 0) {
    if (d['grace'] === grace) for (const g of gapsOf(w)) w.hazard({ shape: 'rect', x: g.x, y: w.s.room.floor, w: g.w, h: 6, warn: grace, signal: 'sig.zone', style: 'dashed', team: -1, moveId: 'hold.bridge' });
    if (--d['grace'] === 0) { setBridges(w, false, cxOf(e)); w.cue('cue.sim.platform_off', cxOf(e), feetOf(e)); }
  }
}
