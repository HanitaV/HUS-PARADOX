/**
 * Hợp đồng KHU RỘNG (bible §11). Một khu = một thế giới nhiều màn hình giữa hai trùm,
 * ghép theo seed từ mảnh dựng tay theo một đồ thị cố định (khung dựng tay + mảnh ghép).
 * Khu vẫn là một RoomSpec (có trường `zone`) nên đồ thị truyện, save và bộ kiểm giữ nguyên:
 * cửa điểm mốc trả outcome `door.<id>`, lối sang khu kế trả `exit.<id>`.
 */
import type { Rect } from './sim';
import type { EnemyId, RoomTheme } from './content';

/** Ô lưới của khu. Mỗi mảnh chiếm đúng một ô 480×270. */
export const CELL_W = 480;
export const CELL_H = 270;

export type Side = 'l' | 'r' | 'u' | 'd';

/** Vai của một ô trong khu. */
export type ChunkRole =
  | 'entry' // nơi vào khu (và nơi tỉnh lại sau vòng lặp nếu chưa mở đường tắt)
  | 'path' // đoạn nối có địch
  | 'landmark' // có cửa điểm mốc dẫn vào cảnh/phòng truyện
  | 'secret' // ngõ cụt có thưởng, Easter egg, nhiệm vụ phụ
  | 'shop' // quầy đổi đồ trong lượt
  | 'shortcut' // đường tắt mở vĩnh viễn (giữ qua vòng lặp)
  | 'exit'; // cửa sang trùm / khu kế

export type SlotKind = 'enemy' | 'pickup' | 'door' | 'prop' | 'hazard' | 'spawn';

export interface ChunkSlot {
  kind: SlotKind;
  /** Toạ độ trong ô (0..480, 0..270); chân vật đứng tại y. */
  x: number;
  y: number;
  /** enemy: nhóm địch cho phép; pickup: bảng rơi; prop/hazard: defId; door: bỏ trống (khu gán). prop 'rest' = ghế nghỉ. */
  tag?: string;
  /** hazard/prop: vùng tác dụng (mặc định theo content/combat/terrain.json). */
  w?: number;
  h?: number;
  /** hazard điều khiển nền: chỉ số trong `platforms` của mảnh. Vắng = nền nằm đúng tại (x, y). */
  link?: number;
  /** Ghi đè tham số cơ chế (on, off, warn, phase, force...) và `pair` cho miệng ống. */
  params?: Record<string, number | string>;
}

/** Mảnh dựng tay. Tệp content/zones/chunks.<theme>.json */
export interface ChunkSpec {
  /** 'chunk.<theme>.<ten>' */
  id: string;
  theme: RoomTheme;
  roles: ChunkRole[];
  /** Các cạnh có lối đi. Lối ngang nằm trên sàn; lối dọc là ống leo ở giữa ô. */
  open: Side[];
  /** Hình học trong ô. Không khai sàn thì ô không có sàn (hố). */
  solids: Rect[];
  platforms: Rect[];
  slots: ChunkSlot[];
  /**
   * Kệ cuốn chắn lối: khối đặc, quay tay quay (slot prop có tag 'crank:<chỉ số>') thì đáy cuốn lên tới khi còn cao `openH`.
   * Mở rồi thì mở luôn trong vòng này (ZoneEntry.gates). Phải có tay quay ở cả hai phía để không kẹt.
   */
  gates?: { rect: Rect; openH: number }[];
  /** Trọng số chọn (mặc định 1). */
  weight?: number;
  /** Chỉ xuất hiện khi cờ truyện này bật (vd. khu đổi sau một vòng lặp). */
  needFlag?: string;
}

export interface ChunkFile {
  chunks: ChunkSpec[];
}

/** Một nút của đồ thị khu. Thứ tự và nhánh do người dựng đặt; máy chỉ chọn mảnh và độ dài đoạn nối. */
export interface ZoneNode {
  id: string;
  role: ChunkRole;
  /** Số ô 'path' chèn TRƯỚC nút này trên đường từ nút cha: [ít nhất, nhiều nhất]. */
  gap?: [number, number];
  /** Nút cha (bỏ trống = nối tiếp nút liền trước trên đường chính). Có cha = nhánh rẽ. */
  from?: string;
  /** landmark/exit/secret: outcome trả về truyện khi vào cửa ('door.<id>' | 'exit.<id>' | 'leave.<id>' = rời khu về truyện). */
  outcome?: string;
  /** Nhãn cửa và nhãn trên bản đồ. */
  labelKey?: string;
  /** Cửa chỉ mở khi cờ truyện này bật (khóa mềm: người chơi thấy cửa và lý do). */
  needFlag?: string;
  lockedKey?: string;
  /** Cửa biến mất khi cờ này bật (cảnh một lần). */
  hideFlag?: string;
  /** Nhánh tùy chọn: không nằm trên đường tới 'exit'. */
  optional?: boolean;
  /** Ép dùng đúng mảnh này (điểm mốc dựng tay). */
  chunkId?: string;
  /** Dấu riêng trên bản đồ và trên cửa. 'ally': cảnh sau cửa này có người nhập đội (effect `recruit`); tools/check-zones.ts đối chiếu với truyện. */
  mark?: 'ally';
  /** Cờ truyện mà cảnh sau cửa này bật, khi nó không phải `hideFlag` của chính cửa: để chỉ đường tới nơi mở một cửa đang khóa. */
  opens?: string;
  /** Các ô `gap` trước nút này không sinh địch. */
  calm?: boolean;
}

export interface ZoneSpec {
  /** 'zone.<scope>.<ten>' — trùng với RoomSpec.zone. */
  id: string;
  theme: RoomTheme;
  /** Đường chính theo thứ tự + các nhánh (nút có `from`). Phải có đúng một 'entry' và ít nhất một 'exit'. */
  nodes: ZoneNode[];
  /** Nhóm địch theo độ sâu (0 = gần lối vào): các mục CÙNG tag (= tag của slot địch) xếp từ nông tới sâu. */
  enemies: { tag: string; pool: { defId: EnemyId; weight: number }[]; perSlot: [number, number] }[];
  /** Bảng rơi theo tag của slot pickup: ID nâng cấp / dụng cụ / 'currency'. */
  loot: { tag: string; pool: { id: string; weight: number; /** 'currency': số trang nháp [ít nhất, nhiều nhất]. */ amount?: [number, number] }[] }[];
  /** Chữ nhắc cho thao tác chung của khu. */
  prompts?: { restKey?: string; tubeKey?: string; crankKey?: string; shortcutOpenKey?: string; shortcutGoKey?: string; shortcutLockedKey?: string };
  /** Chỉ chọn mảnh có phần tên (sau 'chunk.<theme>.') hoặc cả id bắt đầu bằng một trong các tiền tố này. `chunkId` không bị lọc. */
  chunkPrefix?: string[];
  /** Thiên hướng dọc của đường chính. */
  bias?: 'up' | 'down' | 'flat';
  /** Ống leo bậc dày (≤ 28 px) ở mọi mức khó. Mức 'easy' luôn như vậy. */
  gentle?: boolean;
  /** Mật độ địch nhân theo số vòng lặp (giả thuyết cân bằng). */
  loopScale?: number;
}

export interface ZoneFile {
  zones: ZoneSpec[];
}

/** Trạng thái khu mà app truyền vào sim qua SimConfig.zone (để vào lại đúng chỗ sau một cảnh, sau khi tải save). */
export interface ZoneEntry {
  /** Seed bố cục của VÒNG LẶP hiện tại: cùng vòng thì cùng bố cục, sang vòng mới thì đổi. */
  layoutSeed: number;
  /** Xuất hiện ở cửa nào (id ZoneNode); bỏ trống = 'entry'. */
  spawnAt?: string;
  /** Ô đã dọn sạch địch trong vòng này (chỉ số ô) — không hồi sinh khi vào lại. */
  cleared?: number[];
  /** Vật đã nhặt trong vòng này (id slot). */
  taken?: string[];
  /** Ô đã thấy (cho bản đồ thu nhỏ). */
  seenCells?: number[];
  /** Kệ cuốn đã mở trong vòng này ('<ô>:<chỉ số>'). Sang vòng mới thì bỏ. */
  gates?: string[];
  /** Dụng cụ bị đổi ra, còn nằm dưới đất (toạ độ thế giới). Sang vòng mới thì bỏ. */
  ground?: { id: string; x: number; y: number }[];
  /** Đường tắt đã mở (id ZoneNode). GIỮ qua vòng lặp. */
  shortcuts?: string[];
  /** Số vòng đã qua (0 = vòng đầu), chỉ dùng với ZoneSpec.loopScale. */
  loop?: number;
  /** Tình trạng đội lúc rời khu, khớp theo ID đấu sĩ. Người đã gục vào lại với 1/5 máu. */
  party?: { id: string; hp: number; grey: number }[];
  energy?: number;
  /** Hồi còn lại theo ID dụng cụ. */
  toolCd?: Record<string, number>;
  /** Lượt trà còn lại. */
  flask?: number;
  /** Ô có ghế nghỉ dùng gần nhất. */
  rest?: number;
  /** Chỉ có trong SimSnapshot.zoneSave: chỗ đứng để vào lại sau khi thoát giữa chừng. */
  at?: { x: number; y: number };
}

/** Bản đồ thu nhỏ: sim xuất trong snapshot.zone để renderer vẽ, không phải chuỗi hiển thị. */
export interface ZoneMapView {
  cols: number;
  rows: number;
  cells: { i: number; cx: number; cy: number; role: ChunkRole; open: Side[]; seen: boolean; cleared: boolean; nodeId?: string; labelKey?: string; locked?: boolean; /** Cửa đã xong, hoặc đường tắt đã mở. */ done?: boolean;
    /** Nút tùy chọn (ZoneNode.optional). */
    optional?: boolean;
    /** ZoneNode.mark. */
    mark?: 'ally';
    /** Chân cửa hoặc đường tắt của ô, toạ độ thế giới. Vắng = ô không có cửa. */
    door?: { x: number; y: number };
    /** Chân ghế nghỉ còn dùng được, toạ độ thế giới. */
    rest?: { x: number; y: number };
  }[];
  /** Ô có cửa cần tới để truyện đi tiếp (chỉ số trong `cells`). Vắng = khu không còn cửa chính nào. */
  goal?: number;
  /** Ô người chơi đang đứng. */
  at: number;
}

/** Dụng cụ nhặt và đổi được trong lượt (hai ô). Tệp content/combat/tools.json */
export interface ToolSpec {
  /** 'tool.<ten>' */
  id: string;
  nameKey: string;
  descKey: string;
  /** Chiêu dùng khi bấm nút dụng cụ (ID trong content/combat/moves.json). */
  moveId: string;
  cooldownTicks: number;
  /** Môn gắn với dụng cụ, để cộng hưởng với nâng cấp cùng nhóm. */
  group: 'basic' | 'gt' | 'ds' | 'xs';
  /** Cần mở khóa vĩnh viễn ở HAMIC trước khi xuất hiện trong bảng rơi. */
  unlock?: string;
  /**
   * Cộng hưởng nhóm môn: mang từ `need` nâng cấp cùng nhóm (pool.<group>) thì `params` ghi đè tham số của chiêu.
   * Khóa chung: `cooldown` nhân hồi chiêu; các khóa còn lại đọc theo từng dụng cụ.
   */
  resonance?: { need: number; descKey?: string; params: Record<string, number> };
  /** Chưa có chiêu trong sim: không rơi ra, không mang vào được. UI nên ẩn (cả mở khóa trỏ tới nó). */
  disabled?: boolean;
}

/** Mở khóa vĩnh viễn ở HAMIC, giữ qua vòng lặp. Tệp content/meta/unlocks.json */
export interface UnlockSpec {
  /** 'unlock.<ten>' */
  id: string;
  nameKey: string;
  descKey: string;
  /** Giá bằng "trang nháp" (tiền giữ qua vòng lặp). */
  cost: number;
  requires?: string[];
  effect:
    | { type: 'tool'; toolId: string }
    | { type: 'upgrade_pool'; upgradeId: string }
    | { type: 'start_tool'; toolId: string }
    | { type: 'flask'; charges: number } // bình trà hồi máu mang theo
    | { type: 'keep_currency'; percent: number }
    | { type: 'shortcut'; zoneId: string; nodeId: string }
    | { type: 'map_reveal'; role: ChunkRole };
}

/** Sổ manh mối: sơ đồ nút–dây vẽ từ chứng cứ/cờ. Tệp content/meta/clues.json */
export interface ClueNode {
  /** 'clue.<ten>' */
  id: string;
  titleKey: string;
  /** Ba mức chữ: chưa biết (gợi ý nơi tìm), đang ngờ, đã rõ. */
  hintKey: string;
  inferredKey?: string;
  confirmedKey: string;
  /** Chứng cứ hoặc cờ truyện quyết định mức hiển thị. */
  evidence?: string;
  flag?: string;
  /** Vật chứng không còn xem được nữa khi cờ bật. An vẫn nhớ: mức hiểu và tiến độ hồ sơ giữ nguyên. Lấy mục đầu tiên có cờ bật. */
  lost?: { lostFlag: string; lostKey: string; how: 'locked' | 'burnt' | 'faded' | 'erased' }[];
  /** Khu nơi còn điều chưa tìm (để sổ chỉ đường mà không nói đáp án). */
  zoneId?: string;
  /** Nối tới manh mối khác; dây chỉ hiện khi cả hai đầu ít nhất 'đang ngờ'. */
  links?: string[];
  /** Chỉ hiện trên tuyến/nhánh này. */
  scope?: string;
  /** Vị trí trên sơ đồ, lưới 12×8. */
  gx: number;
  gy: number;
}

export interface ClueFile {
  clues: ClueNode[];
}
