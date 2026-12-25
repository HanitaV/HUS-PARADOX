/**
 * HỢP ĐỒNG MÔ PHỎNG (sim) — phiên bản CONTRACT_VERSION.
 * Renderer, UI, audio và story CHỈ được phụ thuộc vào tệp này, không import nội bộ src/sim.
 * Sim không được import DOM, renderer, i18n. Sim không chứa chuỗi hướng tới người chơi:
 * chỉ có ID và locale key.
 */
import type { ContentDb } from './content';

export const CONTRACT_VERSION = '1.0.0';
export const TICK_HZ = 60;
export const VIEW_W = 480;
export const VIEW_H = 270;

/** Bitmask nút bấm theo tick. Input là dữ liệu duy nhất đi vào sim ngoài config. */
export const Btn = {
  Left: 1 << 0,
  Right: 1 << 1,
  Up: 1 << 2,
  Down: 1 << 3,
  Jump: 1 << 4,
  Attack: 1 << 5,
  Skill1: 1 << 6,
  Skill2: 1 << 7,
  Dodge: 1 << 8,
  Guard: 1 << 9, // giữ = đỡ; bấm đúng lúc = đỡ đúng lúc (parry)
  Tag: 1 << 10, // đổi người
  Assist: 1 << 11, // gọi dự bị hỗ trợ ngắn
  Ultimate: 1 << 12,
  Interact: 1 << 13,
} as const;
export type BtnName = keyof typeof Btn;
/**
 * Hai nút dụng cụ, chỉ có nghĩa trong Story. Để riêng khỏi `Btn` vì `Btn` là danh sách phím gán bắt buộc của app;
 * khi app gán phím thì chuyển hai bit này vào `Btn` (giữ nguyên giá trị).
 */
export const ToolBtn = {
  Tool: 1 << 14, // dùng dụng cụ ở ô đang chọn
  ToolSwap: 1 << 15, // đổi ô đang chọn
} as const;
/** Bitmask Btn của một người chơi ở một tick. */
export type PlayerInput = number;

export type TeamControl = 'p1' | 'p2' | 'ai' | 'none';

export interface TeamSetup {
  control: TeamControl;
  /** ID đấu sĩ (1 hoặc 2). Duel: đúng 2, khác nhau trong cùng đội. */
  members: string[];
  /** Chỉ Story. ID nâng cấp của lượt chơi. Duel phải bỏ trống (không mang chỉ số Story sang PvP). */
  upgrades?: string[];
}

export interface SimConfig {
  mode: 'story' | 'duel';
  seed: number;
  /** ID RoomSpec (story) hoặc arena (duel). */
  roomId: string;
  /** Story: [đội người chơi]. Duel: [đội 0, đội 1]. */
  teams: TeamSetup[];
  /** Cờ truyện chỉ đọc mà phòng có thể dùng để đổi biến thể (không phải chuỗi hiển thị). */
  storyFlags?: Readonly<Record<string, boolean | number | string>>;
  /** Khu rộng: bố cục của vòng lặp hiện tại và chỗ xuất hiện (src/contract/zone.ts). */
  zone?: import('./zone').ZoneEntry;
  /**
   * Số lượt bình trà mang vào (Story). Trống = không có bình. Uống: đứng đất, GIỮ Down rồi bấm Tool.
   * Vào lại khu thì ZoneEntry.flask quyết số lượt còn lại, trường này là sức chứa.
   */
  flask?: number;
  /** Dụng cụ đang mang (tối đa 2) và mở khóa vĩnh viễn đang có hiệu lực. */
  tools?: string[];
  unlocks?: string[];
  /** Mức độ khó (bible §12). Bỏ trống = 'normal'. Chỉ đổi số liệu combat, không đổi truyện. */
  difficulty?: Difficulty;
  /** Cài đặt "Hỗ trợ phép tính" (chỉ Story, đọc lúc vào phòng). Bỏ trống = 'off'. Tác dụng: CONTRACT §5, mục Trang Riêng. */
  mathHelp?: MathHelp;
  /** Cài đặt "Giảm chớp" lúc vào phòng (chỉ Story). true: bệ của Trang Riêng đứng yên, không nhấp nháy. Bỏ trống = false. */
  calm?: boolean;
}

/** off: theo mức khó. time: không đồng hồ, luôn có dòng nhắc, sau 10 giây mờ một mảnh sai. fight: gây đủ sát thương cũng vỡ một nấc giáp. */
export type MathHelp = 'off' | 'time' | 'fight';

/** Bốn mức: Nhẹ nhàng / Vừa sức / Thử thách / Nghịch lý. Hệ số nằm ở content/combat/difficulty.json. */
export type Difficulty = 'easy' | 'normal' | 'hard' | 'paradox';

/** Tín hiệu nguy hiểm. Mỗi tín hiệu có hình + âm riêng, không chỉ khác màu. */
export type SignalId =
  | 'sig.strike' // đòn thường sắp ra
  | 'sig.unblockable' // không đỡ được, phải né
  | 'sig.parryable' // đỡ đúng lúc được
  | 'sig.zone' // vùng nguy hiểm kéo dài
  | 'sig.certain' // XS: vùng chắc chắn trúng (tín hiệu chắc chắn trước lúc trúng)
  | 'sig.probable' // XS: vùng có xác suất hiển thị
  | 'sig.safe' // vùng an toàn / nếp gấp chắn tia
  | 'sig.objective'; // mục tiêu cần giữ/bảo vệ

export type EntityKind =
  | 'fighter'
  | 'enemy'
  | 'boss'
  | 'projectile'
  | 'zone'
  | 'payload'
  | 'prop'
  | 'npc'
  | 'pickup';

export const EntityFlag = {
  Invulnerable: 1 << 0,
  Armored: 1 << 1,
  ParryWindow: 1 << 2,
  Airborne: 1 << 3,
  Guarding: 1 << 4,
  Carrying: 1 << 5,
  Ko: 1 << 6,
  Reserve: 1 << 7,
  /** Phòng "twin": thực thể thuộc lớp chiếu thứ hai. */
  Layer2: 1 << 8,
} as const;

export interface EntityView {
  id: number;
  kind: EntityKind;
  /** ID định nghĩa nội dung, ví dụ 'an', 'enemy.vi_phan', 'boss.gt'. */
  defId: string;
  /** -1 trung lập, 0/1 đội. */
  team: -1 | 0 | 1;
  /** Góc trên-trái AABB, pixel thế giới (trục y hướng xuống). */
  x: number;
  y: number;
  w: number;
  h: number;
  facing: 1 | -1;
  /** Trạng thái hoạt cảnh: 'idle'|'run'|'jump'|'fall'|'dodge'|'guard'|'hitstun'|'ko'|'move:<moveId>:<startup|active|recovery>'|... */
  state: string;
  stateTick: number;
  hp?: number;
  maxHp?: number;
  /** Máu xám (hồi được một phần khi dự bị). */
  grey?: number;
  flags: number;
  /** Khóa bảng màu do renderer tra, KHÔNG phải mã màu. */
  colorKey: string;
  signal?: SignalId;
  /** Thanh riêng của đấu sĩ 0..1 (động lượng của Quang...). */
  meter?: number;
  /** Thế đỡ còn lại 0..1; về 0 là vỡ đỡ. */
  guard?: number;
  /** Địch tinh nhuệ của khu hoặc đợt: to đòn hơn, không khựng khi đang ra đòn, rơi đồ. Luôn kèm cờ Armored. */
  elite?: true;
  /** Đấu sĩ đang ra sân: số tick nữa thì một đòn chạm vào mình nếu đứng yên. Vắng = không có đòn nào trong ngưỡng báo của mức khó. Suy hoàn toàn từ thứ đang thấy trên sân. */
  threat?: { ticks: number };
}

/** Telegraph có ticksLeft = 0 và style solid nghĩa là vùng đang gây hại. */
export interface TelegraphView {
  id: number;
  shape: 'line' | 'rect' | 'circle';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  w?: number;
  h?: number;
  r?: number;
  style: 'dashed' | 'solid' | 'hatch' | 'pulse';
  signal: SignalId;
  ticksLeft: number;
  ticksTotal: number;
  /** XS: xác suất hiển thị 0..1; mọi vùng sẽ trúng đều chuyển sang sig.certain trước khi gây sát thương. */
  probability?: number;
}

export interface MemberView {
  defId: string;
  hp: number;
  maxHp: number;
  grey: number;
  ko: boolean;
  entityId: number | null;
}

export interface TeamView {
  control: TeamControl;
  energy: number;
  maxEnergy: number;
  tagCd: number;
  tagCdMax: number;
  assistCd: number;
  assistCdMax: number;
  /** Chỉ số thành viên đang trên sân. */
  active: number;
  members: MemberView[];
  comboHits: number;
}

export interface ObjectiveView {
  type: string;
  labelKey: string;
  params: Record<string, number | string>;
  progress: number;
  goal: number;
  failed: boolean;
}

export interface InteractView {
  id: string;
  x: number;
  y: number;
  promptKey: string;
  inRange: boolean;
  /** Khu rộng: cửa đang khóa, promptKey là lý do; bấm không có tác dụng. */
  locked?: boolean;
  /** 0..1 khi đang giữ nút. */
  holdProgress: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoomView {
  id: string;
  w: number;
  h: number;
  theme: string;
  /** `role`: khối cuốn được bằng tay quay (kệ cuốn, cửa cuốn), chỉ để vẽ khác tường. Vắng = khối đặc thường. */
  solids: (Rect & { role?: 'shelf' | 'shutter' })[];
  /** Nền một chiều (nhảy xuyên từ dưới). */
  platforms: Rect[];
}

export interface SimSnapshot {
  tick: number;
  room: RoomView;
  entities: EntityView[];
  telegraphs: TelegraphView[];
  teams: TeamView[];
  /** Tick còn lại của đồng hồ trận (duel 120 s) hoặc null. */
  timerTicks: number | null;
  objective: ObjectiveView | null;
  interacts: InteractView[];
  camera: { x: number; y: number };
  hitstop: number;
  shake: number;
  /** Khoảng chậm khi né đúng lúc. Vắng = chế độ này tắt (Đối kháng). left = 0: không chậm. `cd[i]`: hồi của đội i, đếm từ lúc bắt đầu chậm. */
  slow?: { team: 0 | 1; left: number; total: number; cd: number[]; cdMax: number };
  /** Chuỗi đỡ và cửa phản đòn của đội 0. Vắng = chế độ này không có (Đối kháng). n/need: số lần đã đỡ; ready > 0: còn chừng ấy tick để bấm Đánh. */
  counter?: { n: number; need: number; left: number; leftMax: number; ready: number; readyMax: number };
  /** Chỉ có khi phòng là khu rộng. room.solids/platforms khi đó chỉ gồm 3×3 ô quanh người chơi. */
  zone?: import('./zone').ZoneMapView;
  /** Trạng thái khu để app lưu khi thoát giữa chừng: làm mới mỗi giây và mỗi lần đổi ô (đổi tham chiếu khi có bản mới). */
  zoneSave?: import('./zone').ZoneEntry;
  /** Bình trà hồi máu (có khi SimConfig.flask được truyền). */
  flask?: { left: number; max: number };
  /** Trùm đang dùng Trang Riêng. Vắng = không có. */
  nhot?: NhotView;
  /** Hai ô dụng cụ (id null = trống). */
  tools?: { slots: { id: string | null; cd: number; cdMax: number; /** Đang cộng hưởng với nâng cấp cùng nhóm. */ resonant?: boolean; /** Băng cát-xét đã thu được đòn, bấm lần nữa là phát. */ loaded?: boolean }[]; selected: number };
}

/**
 * "Trang Riêng" của trùm (docs/design/tuyet_ky_nhot.md). Không có cờ nào nói mảnh nào đúng: giao diện và bot chỉ biết thứ người chơi thấy.
 * Phân số luôn tối giản: [tử, mẫu], mẫu ≥ 1.
 */
export interface NhotView {
  /** bao: báo trước · vao: đang gấp vào · de: ra đề, mảnh còn khóa · danh: giao tranh · dung/sai: vừa nộp · khep: hết trần thời gian, trang khép và trùm phản kích · ra: đang mở ra · thuong: trùm hở, đã ở phòng cũ. */
  step: 'bao' | 'vao' | 'de' | 'danh' | 'dung' | 'sai' | 'khep' | 'ra' | 'thuong';
  /** Tick đã qua của bước, và độ dài của bước (0 = không có hạn). */
  t: number;
  total: number;
  subject: 'gt' | 'ds' | 'xs' | 'tcc';
  armor: number;
  armorMax: number;
  /** true: phải đánh trúng bằng cận chiến, không ném được. */
  melee: boolean;
  q: { type: string; params: number[] } | null;
  /** Mảng đất đang bay (theo thứ tự của bố cục). Mặt đứng ở y; on = false: bệ nhấp nháy đang vắng, không đứng được. */
  slabs: NhotSlab[];
  /** Theo thứ tự từ trái sang. (x, y) là tâm mảnh, tọa độ thế giới. Mảnh 'san' lơ lửng 43 px trên mặt đứng của nó (sàn hoặc bệ). */
  pieces: { ix: number; value: [number, number]; x: number; y: number; at: 'san' | 'tay' | 'bay' }[];
  held: number | null;
  /** Tick còn lại của đề; null = không tính giờ. */
  clock: number | null;
  /** Trần thời gian của cả trang, chạy từ lúc đề đầu tiên hiện; hết trần thì trang khép và trùm phản kích. null = mức này không có trần, hoặc đồng hồ chưa chạy. */
  cap: { left: number; total: number } | null;
  /** Tick còn khóa nhặt mảnh (0 = nhặt được). */
  lock: number;
  /** 0 không nhắc, 1 nhắc theo mức khó, 2 nhắc vì đang bật hỗ trợ. */
  hint: 0 | 1 | 2;
  /** Mảnh chắc chắn sai đang làm mờ (khi bật hỗ trợ, hoặc theo mức khó). */
  dim: number | null;
  /** Kết quả đúng của đề VỪA RỒI; chỉ có ở bước 'sai'. */
  reveal: [number, number] | null;
}

export interface NhotSlab {
  x: number; y: number; w: number;
  /** dung: đứng yên · truot: trượt ngang · nang: nâng hạ · nhay: vắng theo chu kỳ. */
  kind: 'dung' | 'truot' | 'nang' | 'nhay';
  on: boolean;
  /** Bệ nhấp nháy: số tick nữa thì đổi; 0 = không đổi. */
  left: number;
  /** Quãng đi của bệ động (theo x với truot, theo y với nang): [nhỏ nhất, lớn nhất]. Bệ khác: null. */
  rail: [number, number] | null;
}

export type SimEvent =
  | { type: 'hit'; tick: number; attackerId: number; targetId: number; moveId: string; damage: number; x: number; y: number; blocked: boolean }
  | { type: 'parry'; tick: number; byId: number; againstId: number; x: number; y: number }
  | { type: 'dodge'; tick: number; byId: number; perfect: boolean }
  /** Khoảng chậm bắt đầu, hết, hồi xong. */
  | { type: 'slow'; tick: number; team: 0 | 1; byId: number; phase: 'start' | 'end' | 'ready' }
  /** Chuỗi đỡ: thêm một nấc, mở cửa phản đòn, đòn phản chạm khung active (n = số mục tiêu trúng), chuỗi rã. */
  | { type: 'counter'; tick: number; team: 0 | 1; byId: number; phase: 'step' | 'ready' | 'hit' | 'lost'; n: number; need: number }
  | { type: 'ko'; tick: number; entityId: number; team: -1 | 0 | 1; defId: string }
  | { type: 'tag'; tick: number; team: 0 | 1; from: string; to: string; variant: 'normal' | 'combo' | 'emergency' | 'forced' }
  | { type: 'assist'; tick: number; team: 0 | 1; defId: string }
  | { type: 'ultimate'; tick: number; team: 0 | 1; defId: string }
  | { type: 'reaction'; tick: number; reactionId: string; x: number; y: number }
  | { type: 'telegraph'; tick: number; signal: SignalId; sourceDefId: string }
  | { type: 'phase'; tick: number; bossId: string; phase: number }
  | { type: 'objective'; tick: number; objectiveType: string; progress: number; goal: number }
  | { type: 'interact'; tick: number; interactId: string }
  | { type: 'pickup'; tick: number; itemId: string; /** Số trang nháp khi itemId = 'currency'. */ amount?: number; /** Slot trong khu (đã vào ZoneEntry.taken). */ slotId?: string; /** Dụng cụ vừa bị đổi ra, rơi xuống đất. */ dropped?: string }
  | { type: 'denied'; tick: number; team: 0 | 1; action: 'tag' | 'assist' | 'ultimate' | 'skill'; reason: 'cooldown' | 'energy' | 'ko' | 'state' }
  | { type: 'cue'; tick: number; cueId: string; x?: number; y?: number };

export interface SimResult {
  /** 'win' | 'lose' | 'draw' hoặc outcome riêng của phòng (ví dụ 'plug.A'). */
  outcome: string;
  winnerTeam: 0 | 1 | null;
  reason: 'ko' | 'timeout' | 'objective' | 'interact' | 'forfeit' | 'double_ko';
  ticks: number;
  /** Tỷ lệ máu còn lại mỗi đội (tổng hai thành viên, KO = 0), dùng xử hết giờ. */
  teamHpRatio: number[];
  /** Story: người chơi có gây sát thương lên ai không (cho nhiệm vụ thắng không đánh). */
  dealtDamage: boolean;
  /** Khu rộng: trạng thái để app lưu và truyền lại vào SimConfig.zone (spawnAt = cửa vừa vào). */
  zone?: import('./zone').ZoneEntry;
  /** Dụng cụ đang mang khi phòng kết thúc, truyền lại vào SimConfig.tools. */
  tools?: string[];
}

export interface Sim {
  readonly tick: number;
  /** Tiến đúng một tick. inputs[i] là PlayerInput của đội i (đội 'ai'/'none' bị bỏ qua). */
  step(inputs: readonly PlayerInput[]): void;
  snapshot(): SimSnapshot;
  drainEvents(): SimEvent[];
  /** Băm trạng thái mô phỏng để đối chiếu replay. */
  hash(): number;
  result(): SimResult | null;
}

export type CreateSim = (config: SimConfig, db: ContentDb) => Sim;

/** Bản ghi replay: cùng config + cùng inputs phải cho cùng chuỗi hash. */
export interface Replay {
  contract: string;
  config: SimConfig;
  /** inputs[tick][team] */
  inputs: PlayerInput[][];
  /** hash mỗi 60 tick */
  checkpoints: number[];
}
