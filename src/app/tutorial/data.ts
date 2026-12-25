/** Nội dung màn hướng dẫn: content/tutorial.json. Ở đây chỉ có kiểu và hàm lấy ra. */
import type { ContentDb } from '../../contract/content';
import type { SignalId } from '../../contract/sim';
import type { InteractionSpec } from '../../contract/story';
import type { ClueNode } from '../../contract/zone';

/** Động tác phải làm. goals.ts nhận ra từ snapshot và sự kiện sim, không bằng hẹn giờ. */
export type Goal =
  | { k: 'walk'; left: number; right: number }
  | { k: 'state'; is: string; n: number }
  | { k: 'height'; px: number }
  | { k: 'platform' }
  | { k: 'drop' }
  | { k: 'hit'; moves: string[]; n: number }
  | { k: 'move'; moves: string[]; n: number }
  | { k: 'block'; n: number }
  | { k: 'parry'; n: number }
  | { k: 'dodge'; n: number; perfect?: boolean }
  /** Qua `n` lần báo `signal` mà không trúng đòn; `grace`: tick chờ đòn tới sau khi dấu tắt. */
  | { k: 'evade'; signal: SignalId; n: number; grace: number; dodge?: boolean; shelter?: boolean }
  | { k: 'energy'; at: number }
  | { k: 'event'; is: 'tag' | 'assist' | 'ultimate'; variant?: string }
  /** Đỡ đủ chuỗi rồi phản trúng. */
  | { k: 'riposte' }
  | { k: 'grey'; hp: number }
  | { k: 'swap' }
  | { k: 'flask' }
  | { k: 'map'; n: number }
  | { k: 'cell'; role: string }
  | { k: 'pickup'; id: string }
  | { k: 'interact'; id: string }
  | { k: 'near'; id: string }
  | { k: 'ko'; n: number }
  | { k: 'journal' }
  | { k: 'result'; outcome?: string };

export interface Step {
  id: string;
  /** Vắng ở bước mở sổ: phím của sổ không phải nút trận đấu nên chữ cần tham số. */
  textKey?: string;
  /** Ô trên thanh hành động cần làm nổi (data-slot). */
  slot?: string;
  goal: Goal;
}
export interface RoomItem {
  room: string;
  steps: Step[];
  members?: string[];
  tools?: string[];
  flask?: number;
  layoutSeed?: number;
  /** Khu rộng: làm bước nào trước cũng được tính. */
  anyOrder?: boolean;
}
export interface ChoiceItem { promptKey: string; options: { id: string; textKey: string; previewKeys: string[] }[] }
export type Item = RoomItem | { ix: InteractionSpec } | { choice: ChoiceItem } | { wake: string[] };
export interface Stage { id: string; nameKey: string; descKey: string; basic?: boolean; items: Item[] }
export interface TutorialFile { stuckSeconds: number; stages: Stage[]; clues: ClueNode[] }

export const tutorialOf = (db: ContentDb): TutorialFile => {
  const f = db.files['content/tutorial.json'] as TutorialFile | undefined;
  if (!f) throw new Error('missing content/tutorial.json');
  return f;
};
