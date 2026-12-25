/** Từ EntityView (defId, kind, state) ra các khóa tài sản, theo thứ tự ưu tiên. Dùng chung cho renderer và bảng kê. */

const clean = (s: string): string => s.toLowerCase().replace(/[^a-z0-9_.]+/g, '.').replace(/^\.+|\.+$/g, '');

/** 'move.an.attack2' → 'attack2'; 'boss.gt.dive' → 'dive'; mọi dụng cụ → 'tool'. */
export function slotOf(moveId: string): string {
  const [head, owner, ...rest] = moveId.split('.');
  if (head === 'move' && owner === 'tool') return 'tool';
  return rest.join('_') || owner || 'attack';
}
/** 'move:<moveId>:<pha>' */
export function moveOf(state: string): { id: string; phase: 'startup' | 'active' | 'recovery' } | null {
  const m = /^move:(.+):(startup|active|recovery)$/.exec(state);
  return m ? { id: m[1] as string, phase: m[2] as 'startup' | 'active' | 'recovery' } : null;
}

const ACTOR_STATES: Readonly<Record<string, readonly string[]>> = {
  idle: ['idle'], spawn: ['spawn', 'idle'], run: ['run'], walk: ['walk', 'run'], jump: ['jump', 'fall'], fall: ['fall', 'jump'],
  guard: ['guard'], blockstun: ['blockstun', 'guard'], guardbreak: ['guardbreak', 'hitstun'], dodge: ['dodge'],
  hitstun: ['hitstun'], stagger: ['stagger', 'hitstun'], ko: ['ko'], yield: ['yield', 'ko', 'idle'],
  // Khoảnh khắc sim không có state riêng; renderer chỉ hỏi khi có hình (src/render/moments.ts).
  getup: ['getup', 'idle'], tag_in: ['tag_in', 'idle'], tag_out: ['tag_out', 'idle'], parry: ['parry', 'guard'],
};
/** Nhân vật, địch, trùm. Đòn thiếu hình riêng thì dùng dáng đòn thường CÙNG PHA, không bao giờ rơi về đứng yên. */
export function actorTokens(state: string): string[] {
  const mv = moveOf(state);
  if (mv) return [...new Set([`${slotOf(mv.id)}.${mv.phase}`, `attack.${mv.phase}`])];
  if (state.startsWith('cast:')) return [clean(state), 'cast', 'attack.startup'];
  if (state.startsWith('nhot:')) return [clean(state), 'stagger', 'hitstun'];
  return [...(ACTOR_STATES[state] ?? [clean(state), 'idle'])];
}

/** Trạng thái không mang nghĩa với vật: thiếu hình riêng thì dùng hình gốc. Trạng thái khác thiếu hình thì vẽ bằng mã, không giấu nghĩa. */
const NEUTRAL = /^(idle|spawn|ground|carried|placed|run|walk|blocked|done|jump|fall|phantom|hitstun|ko|turn:\d+|move:.*)$/;
export function propTokens(state: string): string[] {
  if (!NEUTRAL.test(state)) return [/^sign:[lrud]:/.test(state) ? `sign.${state[5]}` : clean(state)];
  const move = /^(run|walk)$/.test(state) ? ['run'] : state === 'blocked' ? ['blocked'] : [];
  return [...move, ''];
}

/** Khóa gốc của một thực thể, không kèm trạng thái. */
export function baseKey(defId: string, kind: string): string {
  if (kind === 'fighter' || kind === 'npc') return `actor/${defId}`;
  if (kind === 'enemy') return `enemy/${defId}`;
  if (kind === 'boss') return `boss/${defId}`;
  return `prop/${defId}`;
}
/** Khóa ứng viên cho (khóa gốc, trạng thái thô của sim). */
export function candidates(base: string, state: string | undefined): string[] {
  if (state === undefined) return [base];
  const actor = /^(actor|enemy|boss|cast)\//.test(base);
  return (actor ? actorTokens(state) : propTokens(state)).map((t) => (t ? `${base}/${t}` : base));
}
/** Pha 2 của trùm: mỗi dáng hỏi `boss/<id>.p2/<dáng>` trước, thiếu thì dùng chính dáng ấy của pha 1. */
/** Trùm cuối đánh hai phòng, đếm pha 1–4 suốt trận: 1–2 là nút còn thắt, 3–4 là nút đã bung (rig `.p2`). */
export const artPhase = (bossId: string, phase: number): number => (bossId === 'boss.tcc' ? Math.ceil(phase / 2) : phase);
export function phaseKeys(keys: readonly string[], phase: number): string[] {
  return phase < 2 ? [...keys] : keys.flatMap((k) => { const [f, id, ...rest] = k.split('/'); return [[f, `${id}.p${phase}`, ...rest].join('/'), k]; });
}
export function entityKeys(defId: string, kind: string, state: string): string[] {
  if (state.startsWith('pickup:')) {
    const item = state.slice(7);
    if (item.startsWith('tool.')) return [`tool/${item}`, 'pickup/tool'];
    if (item.startsWith('up.')) return [`upgrade/${item}`, 'pickup/upgrade'];
    return [`pickup/${clean(item)}`];
  }
  if (defId === 'prop.exit') return [`door/${state.startsWith('door:') ? clean(state.slice(5)) : 'open'}`];
  if (defId === 'prop.layer_door') return [`door/${state.startsWith('portal:') ? clean(state) : 'portal.open'}`];
  return candidates(baseKey(defId, kind), state);
}
