/** Nâng cấp cần code. Món chỉ đổi chỉ số (mods) thì chỉ khai trong content/combat/upgrades.json. Trạng thái nằm ở w.team(i).data[id]. */
import type { Ent, HitDef } from '../types';
import { boxOf, cxOf, cyOf, feetOf, type Pending, type World } from '../world';
import { partnerOf } from '../team';
import { registerUpgrade, type UpgradeHooks } from './registry';

const P = (w: World, id: string, k: string): number => {
  const v = w.d.upgrades[id]?.params[k];
  if (v === undefined) throw new Error(`sim: upgrade ${id} missing param ${k}`);
  return v;
};
/** Ngăn dữ liệu riêng của món `id` trong đội. */
const bag = (w: World, team: number, id: string): Record<string, any> => (w.team(team).data[id] ??= {});
const slotsOf = (w: World, e: Ent): Record<string, string> => w.d.fighters[e.defId]?.moves ?? {};
const kindOf = (w: World, moveId: string): string => w.d.moves[moveId]?.kind ?? 'object';
/** Đòn do người chơi tự ra (không phải vọng, không phải đòn sinh từ nâng cấp). */
const real = (p: Pending): boolean => !p.echo && !p.moveId.startsWith('up.');
const hitOf = (o: Partial<HitDef>): HitDef => ({ box: [0, 0, 0, 0], damage: 0, hitstun: 0, blockstun: 4, kb: [0, 0], hitstop: 4, chip: 0.1, poise: 0, energy: 0, tags: [], unblockable: false, pull: 0, ...o });
/** Tick mà lượt hồi vừa được đặt lại = vừa dùng Tag/Assist/kỹ năng. */
function justRaised(d: Record<string, any>, key: string, now: number): boolean {
  const was = d[key] ?? 0;
  d[key] = now;
  return now > was;
}
const up = (id: string, h: UpgradeHooks): void => registerUpgrade(id, h);

/** Thước chia khoảng: né đúng lúc xong, đòn trúng kế tiếp mạnh hơn. */
const RULER = 'up.thuoc_chia_khoang';
up(RULER, {
  onPerfectDodge(w, team) { w.team(team).data[RULER] = w.s.tick + P(w, RULER, 'ticks'); },
  modDamage(w, team, _p, damage) {
    const d = w.team(team).data;
    if (!((d[RULER] ?? 0) >= w.s.tick)) return damage;
    d[RULER] = 0;
    return damage * P(w, RULER, 'bonus');
  },
});

/** Toán cao cấp VNU: vô dụng tới khi mang thêm đủ món khác; khi đó cứ N đòn trúng thì sách giáng xuống. */
const VNU = 'up.toan_cao_cap_vnu';
up(VNU, {
  onHit(w, team, p) {
    if (!real(p) || w.team(team).upgrades.length - 1 < P(w, VNU, 'need')) return;
    const d = bag(w, team, VNU);
    d['n'] = (d['n'] ?? 0) + 1;
    if (d['n'] % P(w, VNU, 'every') !== 0) return;
    const r = P(w, VNU, 'radius');
    const x = cxOf(p.target);
    const y = feetOf(p.target);
    w.hitArea({ x: x - r, y: y - 70, w: r * 2, h: 76 }, team as 0 | 1, hitOf({ damage: P(w, VNU, 'damage'), hitstun: 26, kb: [2, 4], hitstop: 8 }), { owner: p.owner, moveId: VNU });
    w.shake(4);
    w.cue('cue.sim.rumble', x, y);
  },
});

/** Vé xe trang 42: đòn trúng thứ 42 trong phòng (và mỗi 42 đòn sau đó) mở lại Tag, Assist và nạp năng lượng. */
const TICKET = 'up.ve_xe_42';
up(TICKET, {
  onHit(w, team, p) {
    if (p.moveId.startsWith('up.')) return;
    const d = bag(w, team, TICKET);
    d['n'] = (d['n'] ?? 0) + 1;
    if (d['n'] % P(w, TICKET, 'count') !== 0) return;
    const t = w.team(team);
    t.tagCd = t.assistCd = 0;
    w.addEnergy(team, P(w, TICKET, 'energy'));
    w.cue('cue.sim.bell', cxOf(p.target), cyOf(p.target));
  },
});

/** Phiếu trắng: để yên một kỹ năng đủ lâu thì lần dùng kế tiếp mạnh hơn. */
const BLANK = 'up.phieu_trang';
up(BLANK, {
  tick(w, team) {
    const d = bag(w, team, BLANK);
    const e = w.active(team);
    if (!e) return;
    for (const s of ['skill1', 'skill2']) {
      const k = `${e.defId}.${s}`;
      if (!justRaised(d, `cd.${k}`, e.cds[s] ?? 0)) continue;
      if (w.s.tick - (d[k] ?? 0) >= P(w, BLANK, 'idle')) d['until'] = w.s.tick + P(w, BLANK, 'window');
      d[k] = w.s.tick;
    }
  },
  modDamage: (w, team, p, damage) => {
    const k = kindOf(w, p.moveId);
    return (bag(w, team, BLANK)['until'] ?? -1) >= w.s.tick && k !== 'normal' && k !== 'air' && k !== 'ultimate' ? damage * P(w, BLANK, 'bonus') : damage;
  },
});

/** Hộp phiếu: trúng bằng đủ số chiêu khác nhau thì mở hộp, choáng mọi địch gần. */
const BOX = 'up.hop_phieu';
up(BOX, {
  onHit(w, team, p) {
    if (!real(p)) return;
    const d = bag(w, team, BOX);
    const seen = (d['seen'] ?? []) as string[];
    if (seen.includes(p.moveId)) return;
    d['seen'] = [...seen, p.moveId];
    if (d['seen'].length < P(w, BOX, 'kinds')) return;
    d['seen'] = [];
    for (const f of w.foes(team)) {
      if (Math.abs(cxOf(f) - cxOf(p.target)) > P(w, BOX, 'radius') || f.layer !== p.target.layer) continue;
      const n = P(w, BOX, w.d.enemies[f.defId]?.heavy ? 'stunHeavy' : 'stun');
      f.move = null;
      f.stun = Math.max(f.stun, n);
      f.vx = 0;
      f.state = 'hitstun';
      f.st = 0;
    }
    w.cue('cue.sim.bell', cxOf(p.target), cyOf(p.target));
    w.shake(3);
  },
});

/** Kính đổi cơ sở: ngay sau khi đổi người, lực đẩy ngang xoay thành hất lên. */
const LENS = 'up.kinh_doi_co_so';
up(LENS, {
  onTag(w, team) { bag(w, team, LENS)['until'] = w.s.tick + P(w, LENS, 'ticks'); },
  onHit(w, team, p) {
    const t = p.target;
    if (!((bag(w, team, LENS)['until'] ?? 0) >= w.s.tick) || t.state !== 'hitstun' || p.hit.pull > 0) return;
    t.vy = -(Math.abs(p.hit.kb[0]) * P(w, LENS, 'turn') + P(w, LENS, 'lift'));
    t.vx *= 0.25;
    t.ground = false;
  },
});

/** Tờ giấy than: gọi Assist xong, đòn trúng kế tiếp in thêm một lần. */
const CARBON = 'up.giay_than';
up(CARBON, {
  tick(w, team) {
    const d = bag(w, team, CARBON);
    if (justRaised(d, 'cd', w.team(team).assistCd)) d['until'] = w.s.tick + P(w, CARBON, 'ticks');
    if (!d['at'] || w.s.tick < d['at']) return;
    d['at'] = 0;
    const t = w.ent(d['target']);
    const o = w.ent(d['owner']);
    if (!t || !o || !w.hittable(t, team)) return;
    w.pending.push({ src: null, owner: o, team: team as 0 | 1, target: t, hit: d['hit'] as HitDef, moveId: CARBON, scale: P(w, CARBON, 'scale'), dir: d['dir'], cx: cxOf(o), cy: cyOf(o), depth: 1, echo: true, melee: false, tags: ['echo'] });
    w.cue('cue.sim.echo', cxOf(t), cyOf(t));
  },
  onHit(w, team, p) {
    const d = bag(w, team, CARBON);
    if (!real(p) || p.owner?.role !== 'active' || !((d['until'] ?? 0) >= w.s.tick)) return;
    d['until'] = 0;
    d['at'] = w.s.tick + P(w, CARBON, 'delay');
    d['target'] = p.target.id;
    d['owner'] = p.owner.id;
    d['dir'] = p.dir;
    d['hit'] = { ...p.hit, damage: p.hit.damage * p.scale };
  },
});

/** Cục tẩy mòn: né sát đòn thì xóa đạn và vùng nguy hiểm quanh mình. */
const RUBBER = 'up.cuc_tay';
up(RUBBER, {
  onPerfectDodge(w, team, e) {
    const r = P(w, RUBBER, 'radius');
    const far = (x: number, y: number): boolean => Math.abs(x - cxOf(e)) > r || Math.abs(y - cyOf(e)) > r;
    let n = 0;
    for (const o of w.s.ents) if (o.kind === 'projectile' && o.team !== e.team && !o.dead && Math.abs(cxOf(o) - cxOf(e)) <= r) { o.dead = true; n++; }
    w.s.hazards = w.s.hazards.filter((h) => {
      const keep = h.team === team || !h.hit || (h.shape === 'rect' ? far(h.x + h.w / 2, h.y + h.h / 2) : h.shape === 'line' ? far((h.x + h.x2) / 2, (h.y + h.y2) / 2) : far(h.x, h.y));
      if (!keep) n++;
      return keep;
    });
    if (n) w.cue('cue.sim.blocked_shot', cxOf(e), cyOf(e));
  },
});

/** Bút chì gọt hai đầu: đòn thứ ba của chuỗi đánh cả sau lưng. */
const PENCIL = 'up.but_chi_hai_dau';
up(PENCIL, {
  tick(w, team) {
    const e = w.active(team);
    const m = e && w.move(e);
    if (!e || !m || !e.move || m.id !== slotsOf(w, e)['attack3'] || e.move.t !== m.startup || e.move.echo) return;
    for (const h of m.hits) w.hitArea(boxOf({ ...e, facing: e.facing > 0 ? -1 : 1 }, h.box, w.team(team).mods.reach), team as 0 | 1, h, { owner: e, moveId: m.id });
    for (const s of m.spawn) w.spawn(s.object, e.team, cxOf(e) - s.dx * e.facing, feetOf(e) - s.dy, { owner: e.id, vx: -(s.vx ?? 0) * e.facing, vy: s.vy ?? 0, facing: e.facing > 0 ? -1 : 1, data: { moveId: m.id } });
  },
});

/** Cốc trà đá đầy tràn: năng lượng đang đầy thì mỗi đòn trúng hồi máu xám cho người dự bị (đi một mình thì hồi cho mình). */
const TEA = 'up.tra_da';
up(TEA, {
  onHit(w, team, p) {
    if (!real(p) || w.team(team).energy < w.d.rules.energy.max) return;
    const mate = partnerOf(w, team);
    const e = mate && mate.hp > 0 ? mate : w.active(team);
    if (!e || e.hp <= 0) return;
    const n = Math.min(e.grey, P(w, TEA, 'heal'));
    e.grey -= n;
    e.hp = Math.min(e.maxHp, e.hp + n);
  },
});

/** Áo mưa dùng chung: đổi người xong, đòn địch đầu tiên bị chặn hẳn. */
const COAT = 'up.ao_mua';
up(COAT, {
  onTag(w, team) { bag(w, team, COAT)['until'] = w.s.tick + P(w, COAT, 'ticks'); },
  absorb(w, team) {
    const d = bag(w, team, COAT);
    if (!((d['until'] ?? 0) >= w.s.tick)) return false;
    d['until'] = 0;
    const e = w.active(team);
    if (e) e.inv = Math.max(e.inv, P(w, COAT, 'inv')); // cùng một loạt đòn không trúng lại ngay
    return true;
  },
});

/** Chuông hết tiết: chuông reo đều; đòn trúng trong lúc chuông còn ngân thì hồi xong mọi kỹ năng, một lần mỗi hồi chuông. */
const BELL = 'up.chuong_het_tiet';
up(BELL, {
  tick(w, team) {
    const d = bag(w, team, BELL);
    d['t'] = (d['t'] ?? 0) + 1;
    if (d['t'] < P(w, BELL, 'every')) return;
    d['t'] = 0;
    d['until'] = w.s.tick + P(w, BELL, 'window');
    w.cue('cue.sim.bell');
  },
  onHit(w, team, p) {
    const d = bag(w, team, BELL);
    if (!((d['until'] ?? 0) >= w.s.tick) || !p.owner) return;
    d['until'] = 0;
    p.owner.cds['skill1'] = p.owner.cds['skill2'] = 0;
  },
});

/** Thời khóa biểu chép chung: dùng Tag thì Assist hồi nhanh thêm, và ngược lại. */
const TABLE = 'up.thoi_khoa_bieu';
up(TABLE, {
  onTag(w, team) { const t = w.team(team); t.assistCd = Math.max(0, t.assistCd - P(w, TABLE, 'cut')); bag(w, team, TABLE)['cd'] = t.assistCd; },
  tick(w, team) { const t = w.team(team); if (justRaised(bag(w, team, TABLE), 'cd', t.assistCd)) t.tagCd = Math.max(0, t.tagCd - P(w, TABLE, 'cut')); },
});

/** Nhịp gõ hụt: ghi lại đòn thường đánh hụt; đủ số thì đòn trúng kế tiếp rất nặng. */
const MISS = 'up.nhip_go_hut';
up(MISS, {
  tick(w, team) {
    const d = bag(w, team, MISS);
    const e = w.active(team);
    const r = e?.move;
    const k = r && w.d.moves[r.id]?.hits.length && (kindOf(w, r.id) === 'normal' || kindOf(w, r.id) === 'air') ? r.id : ''; // đòn ném không tính
    // Chiêu trước vừa kết thúc (hết khung hoặc sang chiêu khác): xem nó có chạm gì không
    if (d['id'] && (k !== d['id'] || (r && r.t < d['t']))) { if (!d['hit'] && d['t'] >= (w.d.moves[d['id']]?.startup ?? 0)) d['n'] = Math.min(P(w, MISS, 'count'), (d['n'] ?? 0) + 1); d['hit'] = 0; }
    d['id'] = k;
    d['t'] = k ? r!.t : 0;
    if (k && r!.contact > 0) d['hit'] = 1;
  },
  modDamage(w, team, p, damage) {
    const d = bag(w, team, MISS);
    d['hit'] = 1; // chiêu đang ra đã chạm: không tính hụt
    if (!real(p) || (d['n'] ?? 0) < P(w, MISS, 'count')) return damage;
    d['n'] = 0;
    return damage * P(w, MISS, 'bonus');
  },
});

/** Hai bè lệch nhịp: địch vừa bị người này đánh mà người kia đánh tiếp thì đòn đó mạnh hơn. */
const VOICES = 'up.hai_be_lech_nhip';
up(VOICES, {
  modDamage(w, team, p, damage) {
    if (!p.owner || p.owner.kind !== 'fighter') return damage;
    const s = p.target.data;
    const swap = s['be'] !== undefined && s['be'] !== p.owner.id && w.s.tick - s['beT'] <= P(w, VOICES, 'ticks');
    s['be'] = p.owner.id;
    s['beT'] = w.s.tick;
    return swap && team === p.team ? damage * P(w, VOICES, 'bonus') : damage;
  },
});

/** Bài trình bày sạch: đỡ đúng lúc thì kỹ năng kế tiếp không mất hồi chiêu. */
const CLEAN = 'up.bai_sach';
up(CLEAN, {
  onParry(w, team) { bag(w, team, CLEAN)['free'] = 1; },
  tick(w, team) {
    const e = w.active(team);
    const d = bag(w, team, CLEAN);
    if (!e) return;
    for (const s of ['skill1', 'skill2']) {
      if (justRaised(d, `cd.${e.defId}.${s}`, e.cds[s] ?? 0) && d['free']) { e.cds[s] = 0; d[`cd.${e.defId}.${s}`] = 0; d['free'] = 0; }
    }
  },
});

/** Cà phê lúc 23:59: nhanh lúc đầu, ở lâu trong một phòng thì càng lúc càng dễ gục. */
const COFFEE = 'up.ca_phe_2359';
up(COFFEE, {
  tick(w, team) {
    const d = bag(w, team, COFFEE);
    const M = w.team(team).mods;
    d['base'] ??= M.taken;
    const over = w.s.tick - P(w, COFFEE, 'after');
    if (over >= 0) M.taken = d['base'] * (1 + Math.min(P(w, COFFEE, 'max'), P(w, COFFEE, 'step') * (1 + Math.floor(over / P(w, COFFEE, 'every')))));
  },
});

/** Phòng buộc phải đổi người: hộ tống hai làn, phòng hai lớp, trùm Đại số tuyến tính (pha 2 cần Tag). */
export const needsTag = (w: World): boolean =>
  w.spec.template === 'twin' || w.spec.boss?.bossId === 'boss.ds' || (w.spec.objective.type === 'escort' && w.spec.objective.lanes === 2);

/** Nhận làm hết phần nhóm: mạnh hơn, đổi lại Tag hồi lâu gấp đôi. Chi phí tắt ở phòng buộc đổi người. */
const ALL = 'up.lam_het';
up(ALL, { init(w, team) { if (!needsTag(w)) w.team(team).mods.tagCd *= P(w, ALL, 'tagCd'); } });
