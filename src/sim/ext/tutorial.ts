/**
 * Phòng tập của màn hướng dẫn: objective 'drill'. Không bao giờ tự kết thúc (vỏ app đếm bước rồi rời phòng);
 * nhờ vậy không thêm nhánh nào vào lõi, các phòng khác không đổi. Mọi số nằm ở content/rooms/tut.json.
 */
import type { Ent } from '../types';
import type { World } from '../world';
import { objectives } from './registry';

export interface DrillSpec {
  type: 'drill';
  /** Phần máu thấp nhất của mỗi người trong đội. Trống: thua được như thường. */
  floor?: number;
  /** Năng lượng không tụt dưới mức này. */
  energy?: number;
  /** Người ra sân đầu tiên vào phòng với [phần máu còn, phần máu xám]. */
  wound?: [number, number];
  /** Trúng đòn thì khựng ít nhất ngần này tick, để kịp tập đổi khẩn cấp. */
  stun?: number;
  /** Quái đứng yên, không ra đòn. */
  still?: boolean;
  /** Quái không gục: còn 40% máu thì đầy lại. */
  keep?: boolean;
  foeHp?: number;
}
const REFILL = 0.4;

function drillFoe(w: World, e: Ent, spec: DrillSpec): void {
  if (!e.data['drill']) {
    e.data['drill'] = 1;
    if (spec.foeHp) e.hp = e.maxHp = spec.foeHp;
  }
  if (spec.keep && e.hp < e.maxHp * REFILL) e.hp = e.maxHp;
  if (!spec.still) return;
  e.status['root'] = 2;
  for (const slot of Object.keys(w.d.enemies[e.defId]?.moves ?? {})) e.cds[slot] = Math.max(e.cds[slot] ?? 0, 30);
}

// Hợp đồng chốt danh sách Objective nên đăng ký thẳng vào sổ theo chuỗi thay vì qua registerObjective.
objectives.set('drill', {
  init(w, raw) {
    const spec = raw as unknown as DrillSpec;
    const e = w.active(0);
    if (!e || !spec.wound) return;
    e.hp = Math.max(1, Math.round(e.maxHp * spec.wound[0]));
    e.grey = Math.min(e.maxHp - e.hp, Math.round(e.maxHp * spec.wound[1]));
  },
  tick(w, raw) {
    const spec = raw as unknown as DrillSpec;
    const t = w.team(0);
    if (spec.energy) t.energy = Math.max(t.energy, spec.energy);
    for (const id of t.members) {
      const e = w.ent(id);
      if (e && spec.floor && e.hp > 0) e.hp = Math.max(e.hp, Math.ceil(e.maxHp * spec.floor));
    }
    const me = w.active(0);
    if (spec.stun && me && me.stun > 0 && me.st === 0) me.stun = Math.max(me.stun, spec.stun);
    for (const e of w.s.ents) if (e.kind === 'enemy' && e.hp > 0) drillFoe(w, e, spec);
    return null;
  },
  view: () => ({ progress: 0, goal: 1, labelKey: '' }),
});
