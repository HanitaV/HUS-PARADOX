/** Luật của vòng lặp và quầy trang nháp: hàm thuần trên Profile, không chạm DOM. */
import type { ContentDb, RoomSpec } from '../contract/content';
import type { ToolSpec, UnlockSpec } from '../contract/zone';
import { difficultyFile } from '../sim/index';
import { hasKey } from '../i18n';
import type { StoryState } from '../contract/story';
import type { Profile } from './profile';

/** Số lần An tự bật lại trước lượt đầu tiên của người chơi (bible §14, cú lật "Điều kiện dừng"). */
export const HIDDEN_LOOPS = 11;
const flagEnds = (s: Readonly<StoryState>, end: string): boolean => Object.entries(s.flags).some(([k, v]) => v === true && k.endsWith(end));

/** An đã đọc "Dừng khi: Hà ở lại" (cờ `<scope>.biet_dung_khi`). */
export const knowsStop = (s: Readonly<StoryState>): boolean => flagEnds(s, '.biet_dung_khi');
/** Số vòng hiện cho người chơi: từ cảnh lộ trở đi thì cộng cả mười một lượt An đã giấu mình. */
export const shownLoop = (s: Readonly<StoryState>): number => s.deaths + 1 + (knowsStop(s) ? HIDDEN_LOOPS : 0);
/** Băng đã hết hoặc máy thu đã cạn pin: không còn gì để tua. Cờ `<scope>.het_bang`/`.het_pin`; B2 chỉ ghi vào nhật ký. */
export const tapeOver = (s: Readonly<StoryState>): boolean =>
  flagEnds(s, '.het_bang') || flagEnds(s, '.het_pin') || s.journal.some((j) => /\.het_(bang|pin)$/.test(j));
/** Tham số cho mọi chuỗi truyện. `ticket`: số in trên cuống phiếu Nhà Khép, khách đầu tiên là 12, không đợi An biết. */
export const storyParams = (s: Readonly<StoryState>): { loop: number; ticket: number } => ({ loop: shownLoop(s), ticket: s.deaths + 1 + HIDDEN_LOOPS });

/**
 * NGUỒN TRANG NHÁP TẠM THỜI: thưởng khi thắng phòng truyện, theo loại phòng. Đây là chỗ DUY NHẤT đặt số.
 * Khu rộng phát sự kiện 'pickup' itemId 'currency' (cộng ở story-flow); khi đủ nguồn đó thì hạ các số này.
 */
export const ROOM_REWARD = { boss: 12, fight: 4, explore: 0 } as const;

export const roomReward = (room: RoomSpec | null): number =>
  !room || room.zone ? 0 : ROOM_REWARD[room.boss ? 'boss' : room.objective.type === 'none' ? 'explore' : 'fight'];

export const unlockList = (db: ContentDb): UnlockSpec[] => (db.files['content/meta/unlocks.json'] as { unlocks?: UnlockSpec[] } | undefined)?.unlocks ?? [];
export const toolList = (db: ContentDb): ToolSpec[] => (db.files['content/combat/tools.json'] as { tools?: ToolSpec[] } | undefined)?.tools ?? [];

/**
 * Ẩn mở khóa không có tác dụng: bán ra thì mất trang nháp mà không được gì. Gồm dụng cụ bị tắt, bình trà ở mức khó không có trà,
 * và phần trang giữ lại không hơn mức đang có (mức khó đã cho sẵn, hoặc đã mua bậc cao hơn).
 * Món bị ẩn thì cũng thôi là điều kiện của món sau, để bậc còn có ích vẫn mua được.
 */
export function shownUnlocks(db: ContentDb, p: Profile): UnlockSpec[] {
  const dry = baseFlask(db, p) === 0;
  const off = new Set(toolList(db).filter((t) => t.disabled).map((t) => t.id));
  const useless = ({ id, effect: e }: UnlockSpec): boolean =>
    e.type === 'flask' ? dry
      : e.type === 'tool' || e.type === 'start_tool' ? off.has(e.toolId)
        : e.type === 'keep_currency' && e.percent / 100 <= (p.unlocks.includes(id) ? baseKeep(db, p) : keepRatio(db, p));
  const shown = unlockList(db).filter((u) => !useless(u));
  const ids = new Set(shown.map((u) => u.id));
  return shown.map((u) => (u.requires?.some((r) => !ids.has(r)) ? { ...u, requires: u.requires.filter((r) => ids.has(r)) } : u));
}

export type UnlockState = 'owned' | 'ready' | 'poor' | 'locked';
export function unlockState(u: UnlockSpec, p: Profile): UnlockState {
  if (p.unlocks.includes(u.id)) return 'owned';
  if ((u.requires ?? []).some((r) => !p.unlocks.includes(r))) return 'locked';
  return p.currency >= u.cost ? 'ready' : 'poor';
}

export function buy(u: UnlockSpec, p: Profile): boolean {
  if (unlockState(u, p) !== 'ready') return false;
  p.currency -= u.cost;
  p.unlocks.push(u.id);
  return true;
}

/** Tỷ lệ trang nháp giữ lại: mức khó đặt nền, mở khóa chỉ nâng lên. */
export function keepRatio(db: ContentDb, p: Profile): number {
  return unlockList(db).reduce((best, u) => (u.effect.type === 'keep_currency' && p.unlocks.includes(u.id) ? Math.max(best, u.effect.percent / 100) : best), baseKeep(db, p));
}

const baseKeep = (db: ContentDb, p: Profile): number => difficultyFile(db).levels[p.difficulty].app.keepCurrency;
const baseFlask = (db: ContentDb, p: Profile): number => difficultyFile(db).levels[p.difficulty].app.flask;

/**
 * Số lượt trà mang vào: phần của mức khó CỘNG bình lớn nhất đã mở khóa, nên mở khóa nào cũng thêm được một lượt.
 * Mức khó đặt 0 (Nghịch lý) là không có bình, dù đã mở khóa gì.
 */
export function flaskCharges(db: ContentDb, p: Profile): number {
  const base = baseFlask(db, p);
  return base === 0 ? 0 : base + unlockList(db).reduce((best, u) => (u.effect.type === 'flask' && p.unlocks.includes(u.id) ? Math.max(best, u.effect.charges) : best), 0);
}

/** Dụng cụ cầm sẵn khi tay đang trống (tối đa hai, ưu tiên món mua sau). */
export function startTools(db: ContentDb, p: Profile): string[] {
  return unlockList(db).flatMap((u) => (u.effect.type === 'start_tool' && p.unlocks.includes(u.id) ? [u.effect.toolId] : [])).slice(-2);
}

/** Tử trận: giữ một phần trang nháp. Trả số còn lại. */
export function nextLoop(db: ContentDb, p: Profile): number {
  p.currency = Math.floor(p.currency * keepRatio(db, p));
  return p.currency;
}

// Nhóm lời của vòng lặp: key = tiền tố + số hai chữ số.
const WAKE = 'loop.wake.';
const HAMIC = 'loop.hamic.';
const TAPE = 'loop.tape.';
const MATE = 'loop.mate.';

function series(prefix: string): string[] {
  const out: string[] = [];
  for (let i = 1; hasKey(prefix + String(i).padStart(2, '0')); i++) out.push(prefix + String(i).padStart(2, '0'));
  return out;
}

const fresh = (keys: string[], p: Profile): string | null => keys.find((k) => !p.lines.includes(k)) ?? null;

/** Bậc của dòng tỉnh dậy: gục lần 1, 2, 3, 4–6, từ 7. Mỗi bậc chỉ nói dòng của mình, nên lời không bao giờ lệch với số vòng trên tiêu đề. */
const WAKE_AT = [1, 2, 3, 4, 7] as const;

/** Dòng tỉnh dậy của đúng bậc (hoặc nhóm 'biet' sau cảnh lộ): dòng chưa hiện trước, hết thì lấy dòng lâu chưa nghe nhất. */
function wakeLine(p: Profile, deaths: number, known: boolean): string | null {
  const pool = series(WAKE + (known ? 'biet.' : `v${WAKE_AT.filter((n) => n <= Math.max(1, deaths)).at(-1)}.`));
  return fresh(pool, p) ?? pool.sort((a, b) => p.lines.lastIndexOf(a) - p.lines.lastIndexOf(b))[0] ?? null;
}

/** Chọn lời cho lần tỉnh sau `deaths` lần gục và ghi vào hồ sơ. Chi tiết HAMIC không bao giờ lặp: hết thì thôi.
 * `known`: An đã biết chính mình bật lại (knowsStop).
 * `brief`: truyện sắp tự kể cảnh tỉnh dậy ở HAMIC, nên chỉ lấy một dòng băng (điều cảnh ấy không nói). */
export function takeLoopLines(p: Profile, deaths: number, companion: string | null, brief = false, known = false): string[] {
  const picked = brief ? [fresh(series(TAPE), p) ?? wakeLine(p, deaths, known)].filter((k): k is string => k !== null) : [
    wakeLine(p, deaths, known),
    fresh(series(HAMIC), p),
    fresh(series(TAPE), p),
    companion ? fresh(series(`${MATE}${companion}.`), p) : null,
  ].filter((k): k is string => k !== null);
  p.lines.push(...picked);
  return picked;
}
