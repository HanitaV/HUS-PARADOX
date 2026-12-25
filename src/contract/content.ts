/**
 * HỢP ĐỒNG NỘI DUNG. Mọi nội dung là JSON có ID ổn định dưới /content và /locales.
 * Không tệp nội dung nào chứa câu hiển thị cho người chơi: chỉ ID và locale key.
 */

/** Toàn bộ JSON dưới /content, khóa là đường dẫn tương đối kiểu 'content/story/pro.json'. */
export interface ContentDb {
  files: Readonly<Record<string, unknown>>;
}

export type RouteBranch = 'A' | 'B' | 'C';
export type RouteId = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export const ROUTES: readonly RouteId[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const BRANCH_OF: Readonly<Record<RouteId, RouteBranch>> = {
  A1: 'A', A2: 'A', B1: 'B', B2: 'B', C1: 'C', C2: 'C',
};
/** Phạm vi viết: mỗi phạm vi sở hữu tệp riêng, key riêng. */
export type Scope = 'pro' | 'a' | 'a1' | 'a2' | 'b' | 'b1' | 'b2' | 'c' | 'c1' | 'c2';
/** Phạm vi nào được đọc ở tuyến nào (kiểm tra thoại lọt nhánh). */
export const SCOPES_OF_ROUTE: Readonly<Record<RouteId, readonly Scope[]>> = {
  A1: ['pro', 'a', 'a1'], A2: ['pro', 'a', 'a2'],
  B1: ['pro', 'b', 'b1'], B2: ['pro', 'b', 'b2'],
  C1: ['pro', 'c', 'c1'], C2: ['pro', 'c', 'c2'],
};

export type BossId = 'boss.gt' | 'boss.ds' | 'boss.xs' | 'boss.tcc';
/** Thứ tự ba trùm môn học sau D2 theo đề bài §3. Trận thứ ba đánh đủ hai pha (tier 'final'); sau nó là trùm cuối FINAL_BOSS. */
export const BOSS_ORDER: Readonly<Record<RouteId, readonly [BossId, BossId, BossId]>> = {
  A1: ['boss.gt', 'boss.xs', 'boss.ds'],
  A2: ['boss.ds', 'boss.xs', 'boss.gt'],
  B1: ['boss.ds', 'boss.gt', 'boss.xs'],
  B2: ['boss.xs', 'boss.gt', 'boss.ds'],
  C1: ['boss.xs', 'boss.ds', 'boss.gt'],
  C2: ['boss.gt', 'boss.ds', 'boss.xs'],
};
/** Trùm cuối của cả sáu tuyến: ba môn gộp lại (docs/design/trum_cuoi_toan_cao_cap.md). Hai phòng liền nhau, tier 'summit', có checkpoint ở giữa. */
export const FINAL_BOSS: BossId = 'boss.tcc';
/** Pha của trùm cuối: gd = GT×ĐS Lưới Giãn · dx = ĐS×XS Trục Dài · xg = XS×GT Diện Tích Đầy · hoi = Hội Tụ (cả ba). */
export type SummitPhase = 'gd' | 'dx' | 'xg' | 'hoi';
/** Ba pha cầu nối đi theo đúng thứ tự trùm của tuyến: cặp hai trùm đầu, cặp hai trùm sau, cặp nối vòng. Phòng I hai pha đầu, phòng II hai pha sau. */
export const SUMMIT_PHASES: Readonly<Record<RouteId, readonly [SummitPhase, SummitPhase, SummitPhase, SummitPhase]>> = {
  A1: ['xg', 'dx', 'gd', 'hoi'],
  A2: ['dx', 'xg', 'gd', 'hoi'],
  B1: ['gd', 'xg', 'dx', 'hoi'],
  B2: ['xg', 'gd', 'dx', 'hoi'],
  C1: ['dx', 'gd', 'xg', 'hoi'],
  C2: ['gd', 'dx', 'xg', 'hoi'],
};
/** Cơ chế độc quyền của trận trùm thứ ba mỗi tuyến. */
export type GimmickId =
  | 'g.a1.twin_basis' // ĐS: hai phòng chiếu lên nhau, Tag để đưa từng phần về đúng cơ sở
  | 'g.a2.roller_partition' // GT: chia khoảng chạy của con lăn
  | 'g.b1.dependent_sources' // XS: cắt nguồn các mẫu phụ thuộc
  | 'g.b2.false_projection' // ĐS: vô hiệu hóa phép chiếu sai trong mạng chuyển mạch
  | 'g.c1.limit_bridge' // GT: giữ bậc để bạn qua cầu giới hạn
  | 'g.c2.absent_sample'; // XS: đưa các vị trí vắng mặt vào mẫu
export const FINAL_GIMMICK: Readonly<Record<RouteId, GimmickId>> = {
  A1: 'g.a1.twin_basis', A2: 'g.a2.roller_partition',
  B1: 'g.b1.dependent_sources', B2: 'g.b2.false_projection',
  C1: 'g.c1.limit_bridge', C2: 'g.c2.absent_sample',
};

export type EnemyId =
  | 'enemy.ban_nhap' // Bản nháp: quái hướng dẫn
  | 'enemy.tia_quet' // Tia quét của PARADOX
  | 'enemy.vi_phan' // GT
  | 'enemy.hang_phu' // ĐS
  | 'enemy.mau_lap' // XS
  | 'mini.tiep_tuyen' // GT mini boss
  | 'mini.khu_gauss' // ĐS mini boss
  | 'mini.thien_lech' // XS mini boss
  // Quái của khu rộng (docs/design/bestiary.md)
  | 'enemy.tiem_can' | 'enemy.cuon_chieu' | 'enemy.hoi_tu' | 'enemy.gian_doan' | 'mini.rua_tong' // GT
  | 'enemy.chuyen_vi' | 'enemy.oc_vach' | 'enemy.nam_san' // ĐS
  | 'enemy.te_te' | 'enemy.ngoai_lai' | 'enemy.sua_chuong' | 'mini.xich_ba' // XS
  | 'enemy.phan_bao' | 'enemy.day_chuyen'; // Sinh, Hóa

export type RoomTemplate =
  | 'hub' // phòng HAMIC, không chiến đấu
  | 'corridor' // hành lang ngang dài (cuộn camera)
  | 'hall' // giảng đường rộng nhiều tầng nền
  | 'arena' // một màn hình, dùng cho trùm và duel
  | 'vertical' // leo cao (giàn tín hiệu)
  | 'twin' // hai lớp phòng chiếu lên nhau
  | 'bridge'; // nền rời, hố

export type RoomTheme =
  | 'hamic' | 't1' | 't5' | 'archive' | 'print1995' | 'signal' | 'cache'
  | 'class1993' | 'farewell1995' | 'gt' | 'ds' | 'xs';

export type Objective =
  | { type: 'none' } // phòng đi lại/thoại, kết thúc bằng interact
  | { type: 'defeat' } // hạ hết các đợt
  | { type: 'survive'; seconds: number }
  | { type: 'protect'; propId: string; hp: number; seconds: number; labelKey: string }
  | { type: 'escort'; lanes: 1 | 2; labelKey: string } // hộ tống xe/vật di chuyển; 2 làn = phải đổi người
  | { type: 'hold'; zones: number; seconds: number; labelKey: string } // đứng giữ vùng đủ lâu
  | { type: 'carry' } // mang vật tới ổ cắm; ổ cắm là interact có requiresCarry
  | { type: 'sort'; pairs: number; labelKey: string } // đưa/đánh bật vật về đúng vùng cùng dấu hình
  | { type: 'reach' } // tới lối ra
  | { type: 'boss' };

export interface WaveSpec {
  /** Đợt xuất hiện khi nào. */
  at: 'start' | { afterWave: number } | { second: number };
  enemies: { defId: EnemyId; count: number; side: 'left' | 'right' | 'both' | 'air' }[];
}

export interface InteractSpec {
  id: string;
  /** Vị trí theo tỉ lệ chiều rộng phòng 0..1. */
  at: number;
  promptKey: string;
  /** Nếu có: tương tác xong thì phòng kết thúc với outcome này. */
  outcome?: string;
  /** Chỉ dùng được khi đang mang vật (objective carry). */
  requiresCarry?: boolean;
  /** Số giây phải giữ nút (0 = bấm). Được nhả ra để quay đầu trước khi đủ. */
  holdSeconds?: number;
  /** Locale key mô tả hệ quả, hiện TRƯỚC khi xác nhận (D1: thiết bị nào tắt, ai đợi, dữ liệu nào mất). */
  previewKeys?: string[];
}

/** Một đấu sĩ làm đối thủ trong phòng truyện (đội 1, máy cầm). Đòn của người ấy tự được kéo dài báo trước như địch truyện. */
export interface RivalSpec {
  fighterId: string;
  /** Máu trong phòng này, thay cho máu ở chế độ Đối kháng. */
  hp: number;
  /** Kết không cần sát thương: số lần làm đối thủ hết cớ (Quyên: đoạn băng hao; Huân: tem bị bóc). Vắng = chỉ theo máu và mục tiêu. */
  concede?: number;
}

export interface RoomSpec {
  /** 'room.<scope>.<ten>' hoặc 'arena.<ten>' cho duel. */
  id: string;
  titleKey: string;
  template: RoomTemplate;
  theme: RoomTheme;
  /** Bề rộng theo số màn hình 480 px (mặc định theo template). */
  screens?: number;
  objective: Objective;
  waves?: WaveSpec[];
  /** Trận người đấu người. Dùng với objective 'defeat' hoặc 'protect'. */
  rival?: RivalSpec;
  boss?: {
    bossId: BossId;
    /** skirmish: chỉ pha 1, trùm rút khi còn ~50% máu. final: đủ hai pha + gimmick. */
    /** summit: chỉ trùm cuối; máu và đòn theo `phases`. */
    tier: 'skirmish' | 'final' | 'summit';
    gimmick?: GimmickId;
    /** Chỉ tier 'summit': hai pha của phòng này, đúng nửa đầu hoặc nửa sau của SUMMIT_PHASES. */
    phases?: SummitPhase[];
    /** Chỉ phòng có pha 'hoi': cặp của pha 1 tuyến ấy, đòn lớn của nó quay lại khi pha Hội Tụ còn nửa máu. */
    echo?: SummitPhase;
    /** Trận sớm: vật đang được bảo vệ làm đổi mục tiêu arena. */
    protect?: { propId: string; labelKey: string; hp: number };
  };
  /** Đồng đội cho phép. 'any' mặc định. 'none' = An đi một mình. */
  companions?: 'any' | 'none';
  interacts?: InteractSpec[];
  carry?: { propId: string; labelKey: string; at: number };
  /** Thắng được mà không cần gây sát thương. */
  noKillWin?: boolean;
  timeLimitSeconds?: number;
  /** Outcome riêng ngoài 'win'/'lose' mà phòng có thể trả. */
  outcomes?: string[];
  /** Phòng thử nghiệm, không thuộc nội dung game hoàn chỉnh. */
  testOnly?: boolean;
  /** Nếu có: phòng này là một KHU RỘNG, hình học lấy từ ZoneSpec cùng ID (src/contract/zone.ts). */
  zone?: string;
}

/** Tệp content/rooms/<scope>.json */
export interface RoomFile {
  rooms: RoomSpec[];
}
