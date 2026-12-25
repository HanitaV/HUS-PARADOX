/** Bình trà, ghế nghỉ và tình trạng đội mang qua các cửa của khu. */
import type { SimConfig } from '../../contract/sim';
import type { ZoneEntry } from '../../contract/zone';
import type { Ent, ZoneState } from '../types';
import { cxOf, feetOf, type World } from '../world';
import { registerMoveSpecial } from '../fighters';
import { restoreToolCd, toolCds } from '../ext/tools';

interface Flask { left: number; max: number }
const flaskOf = (w: World): Flask | undefined => w.s.teams[0]?.data['flask'] as Flask | undefined;
export const flaskView = (w: World): Flask | undefined => { const f = flaskOf(w); return f && { ...f }; };
export function refillFlask(w: World): void { const f = flaskOf(w); if (f) f.left = f.max; }

/** Nâng người đã gục dậy với một phần máu. */
function revive(e: Ent, part: number): void {
  e.hp = Math.max(1, Math.round(e.maxHp * part));
  e.grey = 0;
  e.state = 'idle';
  e.stun = 0;
}

/** Sau khi dựng đội: áp máu, năng lượng, hồi chiêu dụng cụ và số lượt trà đã lưu. */
export function restoreParty(w: World, c: SimConfig): void {
  const z = w.zone ? c.zone : undefined;
  const t = w.team(0);
  if (c.flask !== undefined) {
    const max = Math.max(0, Math.floor(c.flask));
    t.data['flask'] = { max, left: Math.min(max, Math.max(0, z?.flask ?? max)) } satisfies Flask;
  }
  if (!z) return;
  for (const id of t.members) {
    const e = w.ent(id);
    const was = e && z.party?.find((m) => m.id === e.defId);
    if (!e || !was) continue;
    if (was.hp <= 0) { revive(e, 0.2); continue; }
    e.hp = Math.min(e.maxHp, Math.max(1, Math.round(was.hp)));
    e.grey = Math.min(e.maxHp - e.hp, Math.max(0, Math.round(was.grey)));
  }
  if (z.energy !== undefined) t.energy = Math.min(w.d.rules.energy.max, Math.max(0, z.energy));
  if (z.toolCd) restoreToolCd(w, z.toolCd);
}
export function partyEntry(w: World): Pick<ZoneEntry, 'party' | 'energy' | 'toolCd' | 'flask'> {
  const t = w.team(0);
  const f = flaskOf(w);
  return {
    party: t.members.map((id) => { const e = w.ent(id) as Ent; return { id: e.defId, hp: Math.ceil(e.hp), grey: Math.floor(e.grey) }; }),
    energy: Math.floor(t.energy), toolCd: toolCds(w), ...(f ? { flask: f.left } : {}),
  };
}

/** Giữ Down + bấm Tool khi có bình: uống. null = không phải lệnh uống (để nút Tool làm việc thường). */
export function flaskMove(w: World, e: Ent): 'move.flask' | 'denied' | 'wait' | null {
  const f = flaskOf(w);
  if (!f || f.max <= 0) return null;
  if (f.left <= 0 || e.hp >= e.maxHp) return 'denied';
  return e.ground && !e.move && e.state !== 'dodge' ? 'move.flask' : 'wait'; // đang ra đòn hoặc trên không: nút vẫn được nhớ
}
/** Lượt trà chỉ mất khi uống xong: bị đánh giữa chừng thì còn nguyên. */
registerMoveSpecial('flask.drink', (w, e, r, m) => {
  const f = flaskOf(w);
  if (r.t !== m.startup || !f || f.left <= 0) return;
  f.left--;
  e.hp = Math.min(e.maxHp, e.hp + Math.round(e.maxHp * (m.params['heal'] ?? 0)));
  e.grey = Math.min(e.grey, e.maxHp - e.hp);
  w.cue('cue.sim.hold_on', cxOf(e), feetOf(e));
});

/** Ghế nghỉ: nhớ chỗ, rót đầy bình và đỡ bạn đồng hành dậy (một lần mỗi vòng mỗi ghế). */
export function sitDown(w: World, seat: Ent): void {
  const st = w.s.room.zone as ZoneState;
  const cell = seat.data['fix'] as number;
  st.rest = { cell, x: cxOf(seat), y: feetOf(seat) };
  const key = `rest.${cell}`;
  if (!st.taken.includes(key)) {
    st.taken.push(key);
    refillFlask(w);
    for (const id of w.team(0).members) { const e = w.ent(id); if (e && e.hp <= 0) { revive(e, 0.35); w.team(0).koWait = 0; } }
  }
  w.setState(seat, 'rest:used');
}
