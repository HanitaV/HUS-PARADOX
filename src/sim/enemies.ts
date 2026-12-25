/** Kẻ địch lõi và "não" cận chiến dùng lại được cho ext. */
import type { EnemyDef, Ent } from './types';
import { cxOf, cyOf, feetOf, overlap, type World } from './world';
import { approach, clamp, unit } from './math';
import { bosses, enemies, registerEnemy } from './ext/registry';
import { phaseOf } from './combat';
import { dormant } from './zone/runtime';
import { unseen } from './zone/terrain';

/** Giới hạn số địch cùng lúc ra đòn để người chơi luôn đọc kịp. */
export function hasToken(w: World): boolean {
  let n = 0;
  for (const e of w.s.ents) {
    const m = e.kind === 'enemy' && !e.dead ? w.move(e) : undefined;
    if (m && e.move && phaseOf(m, e.move.t) !== 'recovery') n++;
  }
  return n < ((w.zone && w.d.rules.zoneTokens) || w.d.rules.enemy.attackTokens);
}
/** Tinh nhuệ dùng đúng bộ đòn của loài nó, chỉ đổi máu, lực và nhịp. */
export const ELITE = { hp: 2.2, damage: 1.25 };
export function makeElite(e: Ent): void {
  e.data['elite'] = 1;
  e.maxHp = e.hp = Math.round(e.maxHp * ELITE.hp);
}
/** Ra chiêu ở ô `slot`; hồi tính từ lúc chiêu KẾT THÚC nên luôn có khoảng thở. */
export function startAttack(w: World, e: Ent, slot = 'attack', jitter = 30): boolean {
  const d = w.d.enemies[e.defId] as EnemyDef;
  const m = w.d.moves[d.moves[slot] ?? ''];
  if (!m) return false;
  const rest = d.cooldown + w.randInt(jitter);
  // Tinh nhuệ ra hai đòn liền rồi mới nghỉ; mỗi đòn vẫn báo trước đủ
  const press = e.kind === 'enemy' && !d.heavy && !w.s.room.obj['guard'] ? w.d.rules.press : undefined;
  if (e.data['elite'] || press?.chain) e.data['chain'] = e.data['chain'] ? 0 : 1;
  e.cds[slot] = m.total + (e.data['chain'] ? 8 : Math.round(rest * (press?.tempo ?? 1)));
  return w.startMove(e, m.id, e.data['elite'] ? { scale: ELITE.damage } : {});
}
/** Mục tiêu của địch: vật đang được giữ (room.obj.guard = id) trước, trừ khi người chơi vừa đánh nó và còn ở gần. Khác lớp thì không thấy nhau. */
export function targetOf(w: World, e: Ent): Ent | undefined {
  const p = w.nearestFoe(e);
  const guard = w.s.room.obj['guard'] as number[] | undefined;
  // Mảnh tách của Vi phân và Tiếp Tuyến luôn bám người, để vật không bị dồn từ mọi phía
  if (guard && !e.data['gen'] && !w.d.enemies[e.defId]?.params['huntsPlayer'] && !((e.cds['aggro'] ?? 0) > 0 && p && Math.abs(cxOf(p) - cxOf(e)) < 90)) {
    const lane = (e.data['lane'] as number | undefined) ?? e.id % guard.length;
    const g = w.ent(guard[lane] ?? 0) ?? guard.map((id) => w.ent(id)).find((x) => x);
    if (g && g.hp > 0) return g;
  }
  if (p && w.zone && unseen(w, p, e)) return undefined;
  if (p && w.s.ents.some((z) => !z.dead && z.team === p.team && w.obj(z)?.params['hide'] && overlap(z, p))) return undefined; // khuất trong màn hơi
  return p && p.layer === e.layer ? p : undefined;
}

/** Tiến lại gần, đứng ngoài tầm khi chờ lượt, vào tầm thì ra `move`. */
export function meleeBrain(w: World, e: Ent, slot = 'attack'): void {
  const d = w.d.enemies[e.defId] as EnemyDef;
  const t = targetOf(w, e);
  if (!t) { e.vx = approach(e.vx, 0, 0.3); w.setState(e, 'idle'); return; }
  const dx = cxOf(t) - cxOf(e);
  const adx = Math.abs(dx);
  e.facing = dx < 0 ? -1 : 1;
  if (e.status['root']) { e.vx = 0; return; }
  const ready = (e.cds[slot] ?? 0) === 0;
  const level = Math.abs(feetOf(t) - feetOf(e)) < 40;
  if (ready && level && adx <= d.range && e.ground && hasToken(w)) {
    e.vx = 0;
    startAttack(w, e, slot);
    return;
  }
  const want = ready ? d.range * 0.7 : d.range + 26 + (e.id % 3) * 14;
  let v = adx > want + 6 ? d.speed : adx < want - 10 ? -d.speed * 0.7 : 0;
  // Không tự rơi hố; nhảy khi mục tiêu ở trên hoặc trước mặt là hố
  const nx = cxOf(e) + e.facing * Math.sign(v) * 14;
  if (e.ground && v !== 0 && w.groundBelow(nx, feetOf(e) - 4) === null) {
    if (v > 0 && w.groundBelow(cxOf(e) + e.facing * 62, 0) !== null) { e.vy = -6; e.data['leap'] = 34; } else v = 0;
  } else if (e.ground && ready && !level && feetOf(t) < feetOf(e) && adx < 90 && w.s.tick % 40 === e.id % 40) e.vy = -6.4;
  if (e.data['leap'] > 0) { e.data['leap']--; v = Math.max(v, 2); }
  e.vx = approach(e.vx, v * e.facing, 0.25);
  w.setState(e, Math.abs(e.vx) > 0.2 ? 'run' : 'idle');
}

/** Bay lượn quanh mục tiêu ở độ cao `hover`, giữ khoảng `dist`. */
export function hoverBrain(w: World, e: Ent, t: Ent, dist: number, hover: number): void {
  const d = w.d.enemies[e.defId] as EnemyDef;
  const side = cxOf(e) < cxOf(t) ? -1 : 1;
  const tx = clamp(cxOf(t) + side * dist, 16, w.s.room.w - 16);
  const ty = Math.max(24, feetOf(t) - hover);
  e.facing = side === 1 ? -1 : 1;
  if (e.status['root']) { e.vx = e.vy = 0; return; }
  e.vx = approach(e.vx, clamp((tx - cxOf(e)) * 0.05, -d.speed, d.speed), 0.12);
  e.vy = approach(e.vy, clamp((ty - cyOf(e)) * 0.06, -d.speed, d.speed), 0.12);
  w.setState(e, 'run');
}

export function tickEnemy(w: World, e: Ent): void {
  if (e.hp <= 0) return;
  if (e.state === 'spawn') { if (e.st >= w.d.rules.enemy.spawnTicks) w.setState(e, 'idle'); return; }
  if (w.zone && dormant(w, e)) return;
  const impl = enemies.get(e.defId) ?? bosses.get(e.defId);
  if (e.stun > 0) return;
  if (e.move && !impl?.alwaysTick) return;
  impl?.tick(w, e);
}

registerEnemy('enemy.ban_nhap', { tick: (w, e) => meleeBrain(w, e) });

/** Vi phân: đoán vận tốc người chơi, vẽ đường nét đứt rồi lao thẳng theo đường đó. Bị hạ thì tách đôi một lần. */
registerEnemy('enemy.vi_phan', {
  alwaysTick: true,
  tick(w, e) {
    const d = w.d.enemies[e.defId] as EnemyDef;
    const m = w.move(e);
    if (m && e.move) {
      if (e.move.t === m.startup) { e.vx = e.data['dx']; e.vy = e.data['dy']; }
      else if (e.move.t < m.startup) { e.vx = approach(e.vx, 0, 0.2); e.vy = approach(e.vy, 0, 0.2); }
      else if (e.move.t >= m.startup + m.active) { e.vx = approach(e.vx, 0, 0.4); e.vy = approach(e.vy, 0, 0.4); }
      return;
    }
    const t = targetOf(w, e);
    if (!t) return;
    hoverBrain(w, e, t, 80 + (e.id % 3) * 18, 46);
    const near = Math.abs(cxOf(t) - cxOf(e)) < d.range;
    if ((e.cds['attack'] ?? 0) > 0 || !near || !hasToken(w)) return;
    const id = d.moves['attack'] as string;
    const mv = w.d.moves[id];
    if (!mv) return;
    const lead = d.params['lead'] ?? 14;
    const px = clamp(cxOf(t) + t.vx * lead, 8, w.s.room.w - 8);
    const u = unit(px - cxOf(e), cyOf(t) - cyOf(e));
    const sp = d.params['dash'] ?? 6;
    e.data['dx'] = u.x * sp;
    e.data['dy'] = u.y * sp;
    e.facing = u.x < 0 ? -1 : 1;
    startAttack(w, e);
    const L = sp * mv.active;
    w.hazard({ shape: 'line', x: cxOf(e), y: cyOf(e), x2: cxOf(e) + u.x * L, y2: cyOf(e) + u.y * L, thick: 14, warn: mv.startup, signal: 'sig.strike', style: 'dashed', src: e, moveId: id });
  },
  onDeath(w, e) {
    if (e.data['gen']) return;
    const hp = w.d.enemies[e.defId]?.params['halfHp'] ?? 40;
    for (const s of [-1, 1] as const) {
      const c = w.spawnEnemy(e.defId, cxOf(e) + s * 10, feetOf(e));
      c.w = c.h = 11;
      c.hp = c.maxHp = hp;
      c.data['gen'] = 1;
      c.cds['attack'] = 70 + (s + 1) * 25;
      w.s.room.waves.find((v) => v.ids.includes(e.id))?.ids.push(c.id);
    }
  },
});

/** Tia quét: vẽ dải sẽ quét, rồi thả cột tia chạy ngang. Không đỡ được: né xuyên hoặc nấp sau vật sig.safe. */
registerEnemy('enemy.tia_quet', {
  alwaysTick: true,
  tick(w, e) {
    const d = w.d.enemies[e.defId] as EnemyDef;
    const m = w.move(e);
    const F = w.s.room.floor;
    const beam = w.d.objects['obj.beam'];
    const v = d.params['beamSpeed'] ?? 3;
    if (m && e.move) {
      e.vx = approach(e.vx, 0, 0.2);
      // Quét xong thì hạ thấp xuống tầm với: đây là lúc đánh nó
      e.vy = approach(e.vy, e.move.t >= m.startup + m.active && feetOf(e) < F - 12 ? 1.4 : 0, 0.2);
      if (e.move.t === m.startup && beam) {
        const y = feetOf(e);
        const b = w.spawn('obj.beam', e.team, cxOf(e) + e.facing * 6, F, { owner: e.id, vx: v * e.facing, facing: e.facing });
        b.h = Math.max(40, F - y);
        b.y = F - b.h;
        b.data['moveId'] = m.id;
      }
      return;
    }
    const t = targetOf(w, e);
    if (!t) return;
    hoverBrain(w, e, t, 110, d.params['hover'] ?? 90);
    if ((e.cds['attack'] ?? 0) > 0 || Math.abs(cxOf(t) - cxOf(e)) > d.range || !hasToken(w) || !beam) return;
    const id = d.moves['attack'] as string;
    startAttack(w, e);
    const L = v * beam.life;
    const x0 = cxOf(e);
    w.hazard({ shape: 'rect', x: e.facing > 0 ? x0 : x0 - L, y: feetOf(e), w: L, h: Math.max(40, F - feetOf(e)), warn: w.d.moves[id]?.startup ?? 50, signal: 'sig.unblockable', style: 'dashed', src: e, moveId: id });
  },
});
