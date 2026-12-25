/**
 * HỢP ĐỒNG CỐT TRUYỆN. Đồ thị nút dữ liệu, chạy bởi StoryRunner (src/story).
 * Không dùng văn bản dịch để quyết định nhánh: điều kiện chỉ đọc StoryState.
 */
import type { RouteBranch, RouteId, Scope } from './content';
import type { ZoneEntry } from './zone';

/**
 * Chỉ tăng khi một trường ĐỔI NGHĨA hoặc bị bỏ (kèm bước chuyển trong src/save/migrate.ts).
 * Trường mới có giá trị mặc định thì không tăng: migrateSave điền mặc định cho bản lưu cũ.
 */
export const SAVE_VERSION = 1;

export type EvidenceState = 'unknown' | 'inferred' | 'confirmed'; // inferred = nét chì đứt, confirmed = mực liền
export type PermissionState = 'unasked' | 'room_only' | 'granted' | 'revoked';
export type Scalar = boolean | number | string;

export interface StoryState {
  saveVersion: number;
  seed: number;
  /** Lựa chọn D1/D2. Một khi khác null thì không đổi được trong cùng bản lưu. */
  d1: RouteBranch | null;
  d2: RouteId | null;
  routeId: RouteId | null;
  flags: Record<string, Scalar>;
  evidence: Record<string, EvidenceState>;
  /** Quyền dùng bản ghi theo recordingId. */
  permissions: Record<string, PermissionState>;
  recruited: string[];
  /** Đồng đội đang đi cùng An (ID đấu sĩ) hoặc null. */
  companion: string | null;
  nodeId: string;
  checkpointNodeId: string;
  /**
   * Số lần thua của cả bản lưu, ĐỒNG THỜI là số vòng lặp đã qua (bible §11: gục = bản dựng chiếu lại, An tỉnh ở HAMIC).
   * Không có trường `loop` riêng: hai số luôn bằng nhau. Điều kiện `$loop` đọc chính trường này.
   */
  deaths: number;
  /** Số lần thua liên tiếp ở phòng roomDeathsAt. Đi qua phòng khác trên đường quay lại không làm mất số này. */
  roomDeaths: number;
  /** Nút phòng mà roomDeaths đang đếm. Thiếu ở bản lưu cũ = chưa biết. */
  roomDeathsAt?: string | null;
  /** Nút thoại/cảnh đã đi qua (để ưu tiên thoại sau mỗi lần chết, không lặp lời). */
  seen: string[];
  /** Nâng cấp của lượt hiện tại; mất khi tử trận. */
  runUpgrades: string[];
  /** Dụng cụ đang mang trong lượt; mất khi tử trận. Runner luôn điền (mặc định []). */
  runTools?: string[];
  /** Trạng thái khu của VÒNG hiện tại, theo ZoneSpec.id. Tử trận thì xóa hết (bố cục ghép lại). Mặc định {}. */
  zones?: Record<string, ZoneEntry>;
  /** Đường tắt đã mở, dạng '<ZoneSpec.id>:<ZoneNode.id>'. Giữ qua vòng lặp. Mặc định []. */
  shortcuts?: string[];
  journal: string[];
  endingId: string | null;
  playTicks: number;
}

/**
 * Biểu thức điều kiện JSON. Biến dựng sẵn: $deaths, $loop (= $deaths), $roomDeaths, $d1, $d2, $route, $companion.
 * Biến chưa đặt (cờ chưa ai ghi; $d1/$d2/$route/$companion đang null):
 *  - `eq` với null: đúng KHI VÀ CHỈ KHI biến chưa đặt. Cờ đã ghi false/0/'' thì không phải null.
 *  - `eq` với false, 0 hoặc '': cũng đúng khi chưa đặt.
 *  - `gte`/`lt`: coi như 0. Biến là chuỗi thì cả hai đều sai.
 * `eq` không ép kiểu: 1 khác true, '1' khác 1.
 */
export type Cond =
  | { flag: string } // flag truthy
  | { eq: [string, Scalar | null] } // flag hoặc biến $ bằng giá trị; null = chưa đặt
  | { gte: [string, number] }
  | { lt: [string, number] }
  | { evidence: [string, EvidenceState] } // đạt ít nhất mức này
  | { permission: [string, PermissionState] }
  | { recruited: string }
  | { seen: string }
  | { not: Cond }
  | { all: Cond[] }
  | { any: Cond[] };

export type Effect =
  | { set: [string, Scalar] }
  | { inc: [string, number] }
  | { evidence: [string, EvidenceState] } // chỉ nâng mức, không hạ
  | { permission: [string, PermissionState] }
  | { recruit: string }
  | { companion: string | null }
  | { journal: string } // ID mục nhật ký (locale key 'journal.<id>')
  | { upgrade: string }
  /** Bỏ hết nâng cấp của lượt này (dụng cụ, khu và đường tắt giữ nguyên). */
  | { clear: 'runUpgrades' }
  /**
   * An tự tua băng về 23:59: sang vòng mới như khi gục (deaths/$loop +1, mất nâng cấp, dụng cụ, trạng thái khu) mà không tính thua ở phòng nào.
   * Số là TRẦN: vòng đã tới mức đó thì không làm gì. Ẩn lựa chọn bằng cond { lt: ['$loop', trần] }. Vỏ mở màn tỉnh dậy ngay sau bước vừa trả lời, rồi truyện đi tiếp ở `next`: trỏ `next` về cảnh HAMIC.
   */
  | { rewind: number };

/** Chỉ dẫn sân khấu cho cảnh thoại; toàn ID, không có chữ hiển thị. */
export interface Stage {
  /** Theme hoặc ID nền. KẾ THỪA: nút không khai thì giữ nền của nút trước. */
  bg?: string;
  /** speakerId đang có mặt, trái → phải. KẾ THỪA như bg; [] = không còn ai. */
  cast?: string[];
  /** 'cue.<scope>.<ten>': âm/diễn hoạt phát một lần khi vào nút, KHÔNG kế thừa. Phụ đề: key 'sub.<scope>.<ten>' ở locales/vi/subtitles/<scope>.json. */
  cue?: string;
  /**
   * Kiểu vẽ khung thoại: tin nhắn, băng ghi âm, nét chì (suy diễn), mực (chứng cứ). KHÔNG kế thừa, mặc định 'speech'.
   * Dấu giờ của tin nhắn là key '<textKey>.time' cạnh câu thoại; có key thì hiện, không khai trong nút.
   */
  mode?: 'speech' | 'message' | 'tape' | 'pencil' | 'ink';
}

interface NodeBase {
  id: string;
  /** Nếu có và sai thì nút bị bỏ qua (đi thẳng tới next). Không áp dụng cho choice/branch. */
  cond?: Cond;
}

export type StoryNode =
  | (NodeBase & { type: 'line'; speakerId: string; textKey: string; voiceId?: string; stage?: Stage; next: string })
  | (NodeBase & { type: 'narrate'; textKey: string; stage?: Stage; next: string })
  /** Khoảng lặng có chủ đích. */
  | (NodeBase & { type: 'beat'; ms: number; stage?: Stage; next: string })
  | (NodeBase & {
      type: 'choice';
      promptKey?: string;
      stage?: Stage;
      options: {
        id: string;
        textKey: string;
        cond?: Cond;
        /** Locale key mô tả hệ quả, hiện trước khi xác nhận. */
        previewKeys?: string[];
        effects?: Effect[];
        next: string;
      }[];
    })
  | (NodeBase & { type: 'branch'; cases: { cond: Cond; next: string }[]; else: string })
  | (NodeBase & { type: 'set'; effects: Effect[]; next: string })
  | (NodeBase & { type: 'checkpoint'; next: string })
  /** Khóa lựa chọn không đảo được. D1 nhận 'A'|'B'|'C'; D2 nhận RouteId cùng nhánh D1. */
  | (NodeBase & { type: 'lock'; decision: 'D1' | 'D2'; value: RouteBranch | RouteId; next: string })
  /** Chạy một phòng trong sim. outcomes: outcome → nút kế. Thua: onLose (cảnh ngắn kết bằng 'resume') hoặc quay về checkpoint. */
  | (NodeBase & { type: 'room'; roomId: string; outcomes: Record<string, string>; onLose?: string })
  /** Thao tác tay ngoài chiến đấu (gấp giấy, đóng dấu, đặt ghế...). outcomes: outcome → nút kế. */
  | (NodeBase & { type: 'interact'; interactionId: string; outcomes: Record<string, string> })
  /** Chọn 1 trong các nâng cấp (roguelite). pool: ID nhóm nâng cấp. */
  | (NodeBase & { type: 'reward'; pool: string; next: string })
  /** Quay lại checkpoint gần nhất sau cảnh thua. */
  | (NodeBase & { type: 'resume' })
  | (NodeBase & { type: 'ending'; endingId: string });

/** Tệp content/story/<scope>.json */
export interface StoryFile {
  scope: Scope;
  /** Nút vào của phạm vi: '<scope>.start'. */
  start: string;
  nodes: StoryNode[];
}

export type InteractionKind =
  | 'press' // bấm một nút được chỉ (màn dọn kho mở đầu)
  | 'hold' // giữ nút đủ lâu, nhả để hủy
  | 'fold' // kéo mép giấy tới nếp gấp
  | 'align' // chỉnh lệch hai băng âm cho khớp
  | 'pair_hold' // hai người cùng giữ (đổi người rồi giữ tiếp)
  | 'place' // đặt một vật vào vị trí
  | 'stamp'; // đóng dấu

/** Tệp content/story/interactions.<scope>.json */
export interface InteractionSpec {
  id: string;
  kind: InteractionKind;
  titleKey: string;
  /** Chỉ dẫn ngắn dạng hành động. */
  hintKey: string;
  /** Nhãn các lựa chọn/đích (press: các nút; place: các vị trí). disabledReasonKey: nút xám kèm lý do. */
  targets?: { id: string; labelKey: string; outcome?: string; disabledReasonKey?: string }[];
  /** Outcome mặc định khi hoàn tất. */
  outcome?: string;
  /** Cho phép bỏ dở (outcome 'cancel'). */
  cancellable?: boolean;
  /** Chỉ cho hold và pair_hold: số mili giây phải giữ (pair_hold: mỗi người). Mặc định 1500. */
  holdMs?: number;
  cue?: string;
}
export interface InteractionFile {
  interactions: InteractionSpec[];
}

/** Tệp content/story/missions.<scope>.json — bảng nhiệm vụ để QA và báo cáo CLB đối chiếu. */
export interface MissionSpec {
  /** 'M-<SCOPE>-<nn>' */
  id: string;
  titleKey: string;
  summaryKey: string;
  /** Nút vào và các nút ra. */
  entryNode: string;
  exitNodes: string[];
  enterCond?: Cond;
  /** ID cảnh ('scene.<scope>.<ten>') thuộc nhiệm vụ. */
  scenes: string[];
  rooms: string[];
  /** Mô tả thất bại và checkpoint bằng ID nút. */
  failNode?: string;
  checkpointNodes: string[];
  /** Phút mục tiêu ở bản đầy đủ (dự toán chưa đo) và ở bản nén hiện tại. */
  targetMinutesFull: number;
  targetMinutesBuild: number;
  /** Nhiệm vụ làm đổi gì: quan hệ / tri thức / thao tác. */
  changes: ('relation' | 'knowledge' | 'action')[];
  optional?: boolean;
}
export interface MissionFile {
  missions: MissionSpec[];
}

/** Điều app cần trình bày ngay lúc này. */
export type StoryStep =
  | { kind: 'line'; nodeId: string; speakerId: string; textKey: string; voiceId?: string; stage?: Stage }
  | { kind: 'narrate'; nodeId: string; textKey: string; stage?: Stage }
  | { kind: 'beat'; nodeId: string; ms: number; stage?: Stage }
  | { kind: 'choice'; nodeId: string; promptKey?: string; stage?: Stage; options: { id: string; textKey: string; previewKeys?: string[] }[] }
  | { kind: 'room'; nodeId: string; roomId: string; companion: string | null; upgrades: string[]; seed: number; outcomes: string[];
      /** Truyền thẳng vào SimConfig.tools. */
      tools?: string[];
      /** Chỉ có khi phòng là khu rộng: truyền thẳng vào SimConfig.zone. */
      zone?: ZoneEntry }
  | { kind: 'interact'; nodeId: string; interactionId: string }
  | { kind: 'reward'; nodeId: string; options: string[] }
  | { kind: 'ending'; nodeId: string; endingId: string; routeId: RouteId };

export type StepInput =
  | { kind: 'next' }
  | { kind: 'choose'; optionId: string }
  | { kind: 'roomResult'; outcome: string;
      /** SimResult.zone / SimResult.tools. Bỏ trống = không đổi. Khi thua chỉ giữ lại đường tắt vừa mở. */
      zone?: ZoneEntry; tools?: string[];
      /** ID nâng cấp nhặt được trong phòng (sự kiện 'pickup'). */
      upgrades?: string[] }
  | { kind: 'interactResult'; outcome: string }
  | { kind: 'pickReward'; upgradeId: string };

export interface StoryRunner {
  readonly state: Readonly<StoryState>;
  current(): StoryStep;
  /** Ném lỗi nếu input không hợp với bước hiện tại. Tự xử lý các nút set/branch/checkpoint/lock/resume. */
  advance(input: StepInput): void;
  /** Gọi mỗi khi tới checkpoint (để app lưu). */
  onCheckpoint(cb: (state: Readonly<StoryState>) => void): void;
  /** Cộng thời gian chơi (tick 60 Hz, nhận số lẻ và dồn phần dư). Gọi trước advance để checkpoint kế mang số mới. */
  addPlayTicks(ticks: number): void;
}

export interface SaveSlotInfo {
  slot: string;
  saveVersion: number;
  routeId: RouteId | null;
  d1: RouteBranch | null;
  nodeId: string;
  playTicks: number;
  updatedAt: number;
}

/** Lưu trữ bất đồng bộ (IndexedDB, có bản bộ nhớ cho test). Save chỉ chứa ID, biến, trạng thái. */
export interface SaveStore {
  list(): Promise<SaveSlotInfo[]>;
  load(slot: string): Promise<StoryState | null>;
  /** Từ chối bằng E_SAVE_CONFLICT nếu tab khác đã ghi ô này kể từ lần load/save/list gần nhất của kho này. */
  save(slot: string, state: StoryState): Promise<void>;
  /** Sao sang ô khác để rẽ lại bằng bản lưu riêng. */
  copy(from: string, to: string): Promise<void>;
  remove(slot: string): Promise<void>;
}
