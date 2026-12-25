/** AI đấu cho TeamControl 'ai': sinh PlayerInput như người, có độ trễ phản xạ, chỉ đọc điều nhìn thấy được. */
import { Btn } from '../contract/sim';
import type { Ent, FighterDef } from './types';
import { cxOf, feetOf, overlap, type World } from './world';
import { nextRand } from './math';
import { partnerOf } from './team';
import { hooksOf } from './fighters';
import { hazardHits } from './objects';
import { rivalCalm, rivalWard } from './rival';

export function aiInput(w: World, ti: number): number {
  const T = w.team(ti);
  const A = T.ai;
  const L = w.ai; // trễ phản xạ, tỉ lệ đỡ/né, nhịp nghỉ: content/combat/difficulty.json
  const me = w.active(ti);
  if (!me || me.hp <= 0) return 0;
  const roll = (): number => nextRand(w.s, 'aiRng');
  if (rivalCalm(w)) return 0;
  const foe = rivalWard(w, me) ?? w.nearestFoe(me);
  let m = 0;
  /** Bấm = phải nhả ở tick trước để có cạnh lên. */
  const tap = (b: number): void => { if (!(T.held & b)) m |= b; };
  if (!foe) return w.mode === 'story' && ti === 0 ? Btn.Right : 0;

  const def = w.d.fighters[me.defId] as FighterDef;
  const R = w.d.rules;
  const mate = partnerOf(w, ti);
  const ranged = def.aiRange > 80;
  const dx = cxOf(foe) - cxOf(me);
  const dist = Math.abs(dx);
  const dy = feetOf(me) - feetOf(foe);
  // Địch ở tầng khác thì tầm đánh vô nghĩa: phải lại gần mới lên/xuống được
  const want = Math.abs(dy) > 34 ? Math.min(def.aiRange, 40) : def.aiRange;
  const toward = dx < 0 ? Btn.Left : Btn.Right;
  const away = dx < 0 ? Btn.Right : Btn.Left;
  const kit = hooksOf(me); // kit.ai: bộ chiêu tự chọn nút (năm đại diện khoa); bốn người đầu theo luật chung bên dưới

  // Đang bị đánh: cân nhắc Emergency Tag
  if (me.stun > 0) {
    if (me.cHits >= 4 && T.energy >= R.tag.emergencyCost && mate && mate.hp > 0 && me.hp < me.maxHp * 0.6 && roll() < 0.12) tap(Btn.Tag);
    return m;
  }

  // Phản ứng với chiêu đang chạy, đạn, telegraph: tung xúc xắc đúng một lần cho mỗi mối đe doạ
  const threat = threatTo(w, me, foe, dist);
  if (threat && A['seen'] !== threat.key) {
    A['seen'] = threat.key;
    const r = roll();
    A['plan'] = threat.unblockable ? (r < L.dodgeUnblockable ? 'dodge' : '') : r < L.parry ? 'parry' : r < L.guard ? 'guard' : r < L.dodge ? 'dodge' : '';
    // Có chiêu xuyên đòn đáng hơn thế thủ (params.aiReadFirst, xác suất) thì để dành cho nó
    if (A['plan'] === 'guard' && def.params['aiReadFirst'] && kit.aiRead?.(w, me) && roll() < def.params['aiReadFirst']) A['plan'] = 'dodge';
    A['planT'] = w.s.tick + (A['plan'] === 'guard' ? threat.eta + 12 : threat.eta + 4);
    A['hitT'] = w.s.tick + threat.eta;
    const answer = threat.key.startsWith('p') && !me.move ? (kit.aiShot?.(w, me) ?? 0) : 0;
    if (answer && roll() < Math.max(L.guard, L.dodge)) { A['plan'] = ''; tap(answer); return m; }
  }
  if (A['plan'] && w.s.tick <= A['planT']) {
    if (A['plan'] === 'guard') return Btn.Guard | toward;
    if (A['plan'] === 'parry') { if (w.s.tick >= A['hitT'] - 4) return Btn.Guard | toward; return 0; }
    if (A['plan'] === 'dodge') {
      if (w.s.tick < A['hitT'] - 5) return 0;
      const read = kit.aiRead?.(w, me) ?? 0;
      A['plan'] = '';
      if (read) { tap(read); return m; }
      tap(Btn.Dodge);
      return m | (roll() < 0.6 ? toward : away);
    }
  }
  A['plan'] = '';

  // Đổi người: máu thấp hơn hẳn đồng đội, hoặc cần hồi máu xám
  if (mate && mate.hp > 0 && mate.role === 'reserve' && T.tagCd === 0 && !me.move && dist > 60) {
    const mine = me.hp / me.maxHp;
    const his = mate.hp / mate.maxHp;
    if ((mine < his - 0.2 || (me.grey > me.maxHp * 0.12 && his > 0.35)) && roll() < 0.05) tap(Btn.Tag);
  }
  const rush = kit.aiRush?.(w, me, foe, dist, dy) ?? 0;
  if (rush && roll() < (kit.aiRate?.(w, me) ?? 1)) { tap(rush); return m | toward; }
  // Nối đòn
  if (me.move) {
    A['strung'] = 1;
    // Người ném: đòn không "chạm" qua thân mình, nên đọc trạng thái địch thay cho contact
    if (ranged) return m | throwerFollowUp(w, ti, me, foe, dist, roll);
    if (me.move.contact === 2) {
      if (T.energy >= R.energy.ultimate && (kit.aiUlt?.(w, me) ?? true) && roll() < 0.25) tap(Btn.Ultimate);
      else if (T.assistCd === 0 && roll() < 0.2) tap(Btn.Assist);
      else if (T.energy >= R.tag.comboCost + 30 && roll() < 0.03) tap(Btn.Tag);
      else if (roll() < 0.12) tap(kit.ai ? kit.ai(w, me, foe, dist, dy) : roll() < 0.5 ? Btn.Skill1 : Btn.Skill2);
    }
    // Chỉ nối khi đã chạm hoặc địch còn trong tầm: vung vào không khí mãi thì đứng chôn chân
    if ((me.move.contact > 0 || (dist <= want + 14 && Math.abs(dy) < 34)) && roll() < L.string) tap(Btn.Attack);
    return m | toward;
  }

  // Xong một chuỗi đòn: thường lùi ra nghỉ một nhịp đọc được, để người chơi có chỗ phản công
  if (A['strung']) {
    A['strung'] = 0;
    if (roll() < L.restChance) {
      A['mood'] = 'rest';
      A['next'] = w.s.tick + L.restMin + Math.floor(roll() * L.restVar);
    }
  }
  // Nhịp quyết định khi rảnh
  if (w.s.tick >= (A['next'] ?? 0)) {
    A['next'] = w.s.tick + 8 + Math.floor(roll() * 14);
    const r = roll();
    A['mood'] = r < 0.62 ? 'press' : r < 0.8 ? 'space' : r < 0.9 ? 'jump' : 'wait';
  }
  // Gặp người ném thì giữ khoảng chỉ có thiệt: áp sát
  if (kit.ai && (A['mood'] === 'space' || A['mood'] === 'wait') && (w.d.fighters[foe.defId]?.aiRange ?? 0) > 80) A['mood'] = 'press';
  if (A['mood'] === 'rest') {
    if (dist < want + 24) m |= away;
    if (me.jumping) m |= Btn.Jump;
    return m;
  }
  if (T.assistCd === 0 && dist < 150 && roll() < 0.012) tap(Btn.Assist);
  if (me.defId === 'linh') {
    // Bày vùng ngay chỗ địch đang đứng (hoặc sắp bước vào), rồi kích nổ khi địch ở trong
    const s = zonePlay(w, ti, me, foe, dist);
    if (s && roll() < 0.16) tap(s);
  } else if (kit.ai) {
    // Đứng trong vùng nguy hiểm của địch: lăn ra, không thì bước ra ở lần đổi ý kế
    const z = w.s.ents.find((o) => o.kind === 'zone' && !o.dead && o.team !== ti && o.team !== -1 && w.obj(o)?.signal === 'sig.zone' && overlap(o, me));
    if (z && me.dodgeCd === 0 && roll() < 0.1) { tap(Btn.Dodge); return m | ((cxOf(me) < cxOf(z) ? cxOf(z) > 40 : cxOf(z) > w.s.room.w - 40) ? Btn.Left : Btn.Right); }
    const s = kit.ai(w, me, foe, dist, dy);
    if (s && roll() < 0.12) tap(s);
  } else if (dist < 190 && roll() < 0.03) {
    // Quang hút từ xa, Sơn dựng tường khi bị ép
    const s1 = (me.cds['skill1'] ?? 0) === 0;
    const s2 = (me.cds['skill2'] ?? 0) === 0;
    if (s1) tap(Btn.Skill1);
    else if (s2) tap(Btn.Skill2);
  }
  // Người ném bị áp sát: lúc 'press' thì quay mặt lại ném thẳng, còn lại lùi hoặc lăn ra lấy khoảng
  const cornered = ranged && dist < 58;
  if (cornered && A['mood'] === 'press') m |= dx * me.facing < 0 ? toward : 0;
  else if (cornered) {
    if (roll() < 0.08 && me.dodgeCd === 0) tap(Btn.Dodge);
    m |= cxOf(me) < 40 || cxOf(me) > w.s.room.w - 40 ? toward : away;
    if (roll() < 0.05) tap(Btn.Jump);
  } else if (dist > want) {
    if (A['mood'] !== 'wait') m |= toward;
    if (A['mood'] === 'jump' && me.ground) tap(Btn.Jump);
  } else if (A['mood'] === 'space' || (A['mood'] !== 'press' && !foe.status['root'] && dist < (def.params['aiKeep'] ?? 0))) m |= away; // aiKeep: đánh tầm xa thì giữ khoảng
  else m |= dx * me.facing < 0 ? toward : 0;
  if (dy > 34 && dist < 110 && me.ground && roll() < 0.2) tap(Btn.Jump);
  else if (dy < -34 && me.ground && roll() < 0.12) { m |= Btn.Down; tap(Btn.Jump); }
  if (me.jumping && !(def.params['airJumps'] && me.vy > 0)) m |= Btn.Jump; // giữ để nhảy hết độ cao; còn nhảy lần hai thì phải nhả ra
  if (dist <= want + 8 && Math.abs(dy) < (ranged ? 26 : 34) && A['mood'] !== 'wait' && dx * me.facing >= 0 && roll() < L.attack) tap(Btn.Attack);
  return m;
}

/** Chiêu vùng của Linh đang có ích: kích nổ khi địch đứng trong tầm nổ, đặt vùng khi địch ở quãng vùng sẽ rơi xuống. 0 = chưa. */
function zonePlay(w: World, ti: number, me: Ent, foe: Ent, dist: number): number {
  const zones = w.objects(ti, 'obj.chem_zone');
  const on = zones.some((z) => Math.abs(cxOf(z) - cxOf(foe)) < 50 && Math.abs(feetOf(z) - feetOf(foe)) < 40);
  if (on && (me.cds['skill2'] ?? 0) === 0) return Btn.Skill2;
  const facing = (cxOf(foe) - cxOf(me)) * me.facing > 0;
  if (!on && facing && dist > 30 && dist < 124 && (me.cds['skill1'] ?? 0) === 0) return Btn.Skill1;
  return 0;
}
/** Nối đòn cho người ném: địch đang choáng thì dồn tuyệt kỹ/hỗ trợ/vùng; địch ra khỏi tầm thì thôi ném để tiến lại. */
function throwerFollowUp(w: World, ti: number, me: Ent, foe: Ent, dist: number, roll: () => number): number {
  const T = w.team(ti);
  const R = w.d.rules;
  const def = w.d.fighters[me.defId] as FighterDef;
  let m = 0;
  const press = (b: number): void => { if (!(T.held & b)) m |= b; };
  const zone = zonePlay(w, ti, me, foe, dist);
  if (foe.stun > 0 && dist < 170) {
    if (T.energy >= R.energy.ultimate && roll() < 0.2) press(Btn.Ultimate);
    else if (T.assistCd === 0 && roll() < 0.08) press(Btn.Assist);
  }
  if (!m && zone && roll() < 0.2) press(zone);

  if (!m && dist <= def.aiRange + 20 && Math.abs(feetOf(me) - feetOf(foe)) < 34 && roll() < w.ai.string) press(Btn.Attack);
  return m | (cxOf(foe) < cxOf(me) ? Btn.Left : Btn.Right);
}

interface Threat { key: string; eta: number; unblockable: boolean }
function threatTo(w: World, me: Ent, foe: Ent, dist: number): Threat | null {
  for (const f of w.foes(me.team)) {
    const mv = w.move(f);
    if (!mv || !f.move || f.move.t < w.ai.react + (f.data['faint'] > 0 ? 8 : 0) || f.move.t >= mv.startup) continue;
    const reach = mv.hits.reduce((a, h) => Math.max(a, h.box[0] + h.box[2]), mv.signal ? 90 : 0);
    if (Math.abs(cxOf(f) - cxOf(me)) > reach + 16) continue;
    return { key: `m${f.id}@${w.s.tick - f.move.t}`, eta: mv.startup - f.move.t, unblockable: mv.hits.some((h) => h.unblockable) };
  }
  if (foe.move === null && dist < 0) return null;
  for (const e of w.s.ents) {
    if (e.kind !== 'projectile' || e.dead || e.team === me.team || e.move || e.st < 4) continue;
    const d = w.obj(e);
    if (!d?.hit || e.vx === 0) continue;
    const eta = (cxOf(me) - cxOf(e)) / e.vx;
    if (eta > 0 && eta < 16) return { key: `p${e.id}`, eta: Math.floor(eta), unblockable: d.hit.unblockable };
  }
  for (const h of w.s.hazards) {
    if (!h.hit || h.warn > 14 || h.team === me.team || !hazardHits(h, me)) continue;
    return { key: `h${h.id}`, eta: h.warn, unblockable: h.hit.unblockable };
  }
  return null;
}
