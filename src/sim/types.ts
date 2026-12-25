/** Kiểu nội bộ của sim: định nghĩa dữ liệu (Def) và trạng thái (State, dữ liệu thuần → băm được). */
import type { EntityKind, NhotView, Rect, SignalId, SimResult, TeamControl } from '../contract/sim';
import type { Frac, Question, TypeSpec } from './ext/nhot_math';
import type { InteractSpec, RoomSpec } from '../contract/content';
import type { ChunkSpec, ToolSpec, UnlockSpec, ZoneSpec } from '../contract/zone';

// ───────── Định nghĩa đọc từ JSON ─────────

export type CancelInto = 'normal' | 'skill' | 'ultimate' | 'tag' | 'dodge' | 'jump';
export interface CancelRule {
  into: CancelInto;
  /** Mốc sớm nhất: đầu pha active / recovery, hoặc tick tuyệt đối trong chiêu. */
  from: 'active' | 'recovery' | number;
  on: 'hit' | 'contact' | 'always';
}

export interface HitDef {
  /** Lệch so với đầu pha active và độ dài (mặc định cả pha active). */
  at?: number;
  len?: number;
  /** [cách tâm theo hướng mặt, cách chân lên trên, rộng, cao]. Với object/hazard: bỏ qua, dùng AABB của nó. */
  box: [number, number, number, number];
  damage: number;
  hitstun: number;
  blockstun: number;
  /** [ra xa kẻ đánh, lên trên] px/tick. */
  kb: [number, number];
  hitstop: number;
  /** Tỷ lệ sát thương lọt qua đỡ. */
  chip: number;
  /** Trừ thế đỡ. */
  poise: number;
  energy: number;
  tags: string[];
  unblockable: boolean;
  /** Đòn kẹp: trượt qua người đang choáng, nên không nối được từ chuỗi đòn. */
  fresh?: boolean;
  /** > 0: hút về phía nguồn thay cho đẩy. */
  pull: number;
  /** light: chỉ áp lên địch không 'heavy'. */
  status?: { id: string; ticks: number; light?: boolean };
  /** Sát thương lên vật cần bảo vệ (mặc định rules.protect.perHit). */
  propDamage?: number;
}

export interface SpawnDef { at: number; object: string; dx: number; dy: number; vx?: number; vy?: number }
export type MoveKind = 'normal' | 'air' | 'skill' | 'ultimate' | 'assist' | 'counter' | 'enemy';

export interface MoveDef {
  id: string;
  kind: MoveKind;
  startup: number;
  active: number;
  recovery: number;
  total: number;
  cooldown: number;
  hits: HitDef[];
  motion: { at: number; vx?: number; vy?: number }[];
  spawn: SpawnDef[];
  cancel: CancelRule[];
  next?: string;
  special?: string;
  params: Record<string, number>;
  /** [từ tick, đến trước tick, số đòn chịu được]. */
  armor?: [number, number, number];
  /** [từ tick, đến trước tick) bất tử. */
  inv?: [number, number];
  counter?: string;
  cover?: number;
  signal?: SignalId;
  groundOnly: boolean;
  cue?: string;
  /** Mỗi mục tiêu chỉ ăn một hit của chiêu: hit khai trước được ưu tiên. */
  once?: boolean;
  /** false: kẻ địch tự vẽ telegraph riêng. */
  telegraph: boolean;
}

export interface FighterDef {
  id: string;
  nameKey: string;
  titleKey: string;
  roleKey: string;
  colorKey: string;
  playable: boolean;
  moves: Record<string, string>;
  hp: number; speed: number; airSpeed: number; jump: number; w: number; h: number;
  /** Tầm đứng ưa thích của AI đấu. */
  aiRange: number;
  params: Record<string, number>;
}

export interface EnemyDef {
  id: string; nameKey: string; colorKey: string;
  w: number; h: number; hp: number; speed: number;
  fly: boolean;
  /** Không bị hitstun bởi đòn thường (trùm). */
  heavy: boolean;
  parryImmune: boolean;
  /** Không bị đẩy bởi thân người. */
  range: number;
  cooldown: number;
  moves: Record<string, string>;
  params: Record<string, number>;
}

export type Blocks = 'shot' | 'body' | 'beam';
export interface ObjectDef {
  id: string;
  kind: EntityKind;
  colorKey: string;
  w: number; h: number;
  life: number;
  gravity: number;
  hp: number;
  hit?: HitDef;
  pierce: boolean;
  /** Không va solids. */
  ghost: boolean;
  /** Bám mặt đất, tắt khi hết đất. */
  ground: boolean;
  /** Bị chặn bởi vật có blocks 'beam' (kể cả vật trung lập). */
  beam: boolean;
  blocks: Blocks[];
  tags: string[];
  signal?: SignalId;
  maxPerTeam: number;
  /** Trạng thái áp lên địch đứng trong vùng. */
  status?: { id: string; ticks: number };
  params: Record<string, number>;
  cue?: string;
}

export interface ReactionDef {
  id: string;
  nameKey: string;
  a: string; b: string;
  trigger: 'aura' | 'object';
  objects?: string[];
  moves?: string[];
  effect: string;
  cooldown: number;
  params: Record<string, number>;
}

export interface UpgradeDef {
  id: string; nameKey: string; descKey: string; costKey: string | null; cursed: boolean;
  pools: string[]; status: string;
  mods: Partial<Mods>;
  params: Record<string, number>;
}

/** Hệ số nhân theo đội (nâng cấp Story). 1 = không đổi. */
export interface Mods { damage: number; taken: number; maxHp: number; speed: number; reach: number; energyGain: number; greyRegen: number; tagCd: number; assistCd: number; cooldown: number }

export interface Press {
  /** Số tinh nhuệ mỗi đợt; số địch thêm vào nhóm thường đầu tiên của đợt. */
  elite: number; extra: number;
  /** Nhân thời gian nghỉ giữa hai đòn của địch thường. */
  tempo: number;
  /** 1: địch thường cũng ra hai đòn liền. */
  chain: number;
  /** 1: đợt hiện ra từ cả hai phía. */
  flank: number;
  /** 1: phòng 'reach' (trừ phòng không được đánh) chỉ mở cửa khi sạch địch. */
  guardExit: number;
}

export interface Rules {
  physics: { gravity: number; fallMul: number; maxFall: number; accel: number; friction: number; airAccel: number; stunFriction: number; coyote: number; jumpBuffer: number; jumpCut: number; pitDamage: number };
  input: { buffer: number };
  dodge: { total: number; invFrom: number; invTo: number; speed: number; cooldown: number; perfect: number };
  /** Khoảng chậm khi né đúng lúc (slow.ts). window: né chậm nhất ngần này tick trước lúc trúng; rate/rateBoss: phần trăm nguyên; duel: 1 = bật cả ở Đối kháng. */
  slow: { window: number; ticks: number; cooldown: number; rate: number; rateBoss: number; duel: number };
  /** Báo sắp trúng đòn trước bao nhiêu tick (0 = tắt); duel: 1 = bật cả ở Đối kháng. */
  threat: { ticks: number; duel: number };
  /**
   * Phản đòn sau chuỗi đỡ (riposte.ts). need: số lần đỡ (0 = tắt); chainWindow: tick tối đa giữa hai lần; window: cửa bấm Đánh; mult: nhân đòn thường mạnh nhất;
   * startup/speed/reach/reachY: cú lao; boxW/boxH: hộp đòn; stun: choáng; same: hai nhịp cùng chiêu cách nhau trong chừng này chỉ tính một lần đỡ; duel: 1 = bật cả ở Đối kháng.
   */
  counter: { need: number; chainWindow: number; window: number; mult: number; startup: number; speed: number; reach: number; reachY: number; boxW: number; boxH: number; stun: number; same: number; energy: number; duel: number };
  guard: { poise: number; regen: number; regenDelay: number; minTicks: number; breakStun: number; moveSpeed: number; parryWindow: number; parryLockout: number; parryStun: number; parryEnergy: number; parryRange: number; parryInv: number };
  energy: { max: number; start: number; ultimate: number; onHurt: number; onReaction: number; echoMul: number };
  tag: { cooldown: number; inv: number; comboCost: number; emergencyCost: number; emergencyInv: number; exitMax: number; koDelay: number; forcedInv: number };
  assist: { cooldown: number };
  grey: { share: number; cap: number; regenPerTick: number };
  combo: { scale: number[]; minScale: number; stunDecay: number; minStun: number; maxHits: number; maxTicks: number; resetTicks: number; breakInv: number };
  stall: { ticks: number; drainPerTick: number };
  duel: { seconds: number };
  reaction: { maxChain: number; window: number; maxInWindow: number; auraTicks: number };
  enemy: { attackTokens: number; spawnTicks: number; maxAlive: number };
  carry: { speed: number };
  /** soloTaken: hệ số sát thương nhận khi đội Story chỉ có một người (không có máu dự bị để đổi). */
  /** taken: hệ số thêm của mức khó (difficulty.ts đặt; trống = 1). */
  story: { soloTaken: number; taken?: number };
  /** Hệ số số địch mỗi chỗ trong khu rộng (difficulty.ts đặt; trống = 1). */
  zoneDensity?: number;
  /** Số tinh nhuệ thêm trong khu, và tỷ lệ ghế nghỉ còn dùng được (trống = 0 và 1). */
  zoneElites?: number;
  /** Số địch canh mỗi cửa truyện trong khu; hạ hết mới mở được cửa. Vắng = không có. */
  doorGuards?: number;
  /** Tinh nhuệ trong nhóm canh (vắng = press.elite); địch cùng ra đòn trong khu (vắng = enemy.attackTokens). */
  doorElites?: number;
  zoneTokens?: number;
  restKeep?: number;
  /** Cách địch gây sức ép ở mức khó cao (difficulty.json → press). Vắng = như 'normal'. */
  press?: Press;
  protect: { perHit: number };
  corrode: { taken: number };
  /** Đang được bọc giấy (Assist của Thư): cú trúng kế tiếp nhân `taken` rồi hết. */
  wrapped: { taken: number };
  cancel: Record<string, CancelRule[]>;
}

export interface Defs {
  fighters: Record<string, FighterDef>;
  moves: Record<string, MoveDef>;
  objects: Record<string, ObjectDef>;
  enemies: Record<string, EnemyDef>;
  reactions: ReactionDef[];
  upgrades: Record<string, UpgradeDef>;
  rooms: Record<string, RoomSpec>;
  rules: Rules;
  /** Số liệu mục tiêu (khóa `objectives` trong content/combat/*.json). */
  objectives: Record<string, Record<string, number>>;
  cues: string[];
  tools: Record<string, ToolSpec>;
  unlocks: Record<string, UnlockSpec>;
  zones: Record<string, ZoneSpec>;
  chunks: Record<string, ChunkSpec>;
  /** Cơ chế địa hình theo tag của slot hazard/prop (content/combat/terrain.json). */
  terrain: Record<string, TerrainDef>;
  /** Tag prop chỉ là cảnh vật. */
  scenery: string[];
  /** Trang Riêng (content/combat/nhot.json). */
  nhot: NhotDef;
}
export interface NhotBossDef { enabled: boolean; rooms: string[]; subject: NhotView['subject']; at: { skirmish: number; final: number; /** Chỉ trùm cuối dùng. */ summit: number }; attacks: string[]; types: string[]; /** Các bố cục bệ của trùm này (khóa trong NhotDef.fields). */ fields: string[] }
/** truot/nang: đi qua lại quanh chỗ khai, tối đa `amp` px, hết một vòng trong `period` tick. nhay: có `on` tick, vắng `off` tick, lệch pha `at`. */
export type NhotMove = { kind: 'truot' | 'nang'; amp: number; period: number } | { kind: 'nhay'; on: number; off: number; at?: number };
export interface NhotSlabDef { x: number; y: number; w: number; move?: NhotMove }
/** Một bố cục: các bệ, và những chỗ mảnh có thể hiện. spots: [bệ, dx tính từ mép trái bệ], hoặc [-1, x] là trên sàn. */
export interface NhotField { slabs: NhotSlabDef[]; spots: [number, number][] }
export interface NhotRules {
  in: number; out: number; deal: number; fly: number; right: number; wrong: number; reward: number; safe: number;
  /** Phần máu tối đa phải gây trong lúc báo để giáp nứt sẵn. */
  crackAt: number;
  meleeRange: number; touch: number;
  /** Vào đề còn khóa nhặt chừng này tick: lỡ đứng trên mảnh lúc đất đang bay thì chưa vào tay ngay. */
  grace: number;
  /** Đất nứt, nâng, hạ (tick). lowY: mức nhotField 1 chỉ giữ bệ có mặt từ đây trở xuống. */
  crack: number; rise: number; sink: number; lowY: number;
  /** Đòn phạt và đòn hết giờ. */
  heavyWarn: number; heavyDamage: number; heavyW: number;
  /** Hết trần của cả trang: bước khép dài bao nhiêu, và trùm phản kích ở tick thứ mấy của bước ấy. */
  close: number; counterAt: number;
  /** mathHelp 'time': tick trước khi mờ một mảnh sai. 'fight': sát thương cho một nấc giáp. */
  dimAt: number; fightDamage: number;
  /** Bắt đầu gõ nhịp khi còn chừng này tick. */
  tickFrom: number;
}
export interface NhotDef { rules: NhotRules; bosses: Record<string, NhotBossDef>; fields: Record<string, NhotField>; types: Record<string, TypeSpec> }
export type TerrainKind = 'lamp' | 'dark' | 'wind' | 'belt' | 'tremor' | 'fold' | 'tube' | 'wait' | 'rest';
export interface TerrainDef { kind: TerrainKind; w: number; h: number; dir?: 'l' | 'r' | 'u'; params: Record<string, number> }

// ───────── Trạng thái ─────────

/** Dữ liệu riêng của phần mở rộng: CHỈ số/chuỗi/bool/null/mảng/object thuần. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Data = Record<string, any>;

export interface MoveRun {
  id: string;
  t: number;
  /** Mã hoá hitIdx * 1e6 + targetId của những mục tiêu đã trúng. */
  hit: number[];
  contact: 0 | 1 | 2; // 0 chưa chạm, 1 bị đỡ, 2 trúng
  scale: number;
  echo: boolean;
  depth: number;
  armorUsed: number;
  /** Đòn phản (riposte.ts): id kẻ bị nhắm, -1 = không còn ai trong tầm. */
  riposte?: number;
}
/** Chuỗi đỡ của một đội, ở Team.data['chain']. who: người đang giữ chuỗi; foe: kẻ vừa bị đỡ; key: đòn vừa tính; keyAge: từ lúc ấy KẺ ĐÁNH đã chạy bao nhiêu tick (đang chậm thì đếm chậm theo, đứng hình thì không đếm). */
export interface Chain { who: number; n: number; left: number; ready: number; foe: number; key: string; keyAge: number }

export type Role = 'active' | 'reserve' | 'assist' | 'exit' | 'none';

export interface Ent {
  id: number;
  kind: EntityKind;
  defId: string;
  team: -1 | 0 | 1;
  /** Chủ sở hữu (đấu sĩ/địch) của đạn, vùng, vật. 0 = không. */
  owner: number;
  role: Role;
  /** false: không ở trên sân (dự bị). */
  on: boolean;
  dead: boolean;
  x: number; y: number; w: number; h: number;
  vx: number; vy: number;
  facing: 1 | -1;
  ground: boolean;
  /** Tick bỏ qua nền một chiều. */
  drop: number;
  layer: number;
  state: string;
  st: number;
  move: MoveRun | null;
  hp: number; maxHp: number; grey: number;
  /** Tick bất tử còn lại. */
  inv: number;
  stun: number;
  blockstun: number;
  coyote: number;
  jumping: boolean;
  airDodge: boolean;
  dodgeCd: number;
  guardAge: number;
  parryLock: number;
  poise: number;
  poiseWait: number;
  cds: Record<string, number>;
  /** Combo đang phải chịu. */
  cHits: number; cTicks: number; cFree: number;
  /** Trạng thái & hào quang thuộc tính ('aura.<tag>.<team>') → tick còn lại. */
  status: Record<string, number>;
  life: number;
  depth: number;
  scale: number;
  hitIds: number[];
  safeX: number; safeY: number;
  data: Data;
}

export interface Hazard {
  id: number;
  shape: 'line' | 'rect' | 'circle';
  x: number; y: number; w: number; h: number; r: number; x2: number; y2: number; thick: number;
  vx: number; vy: number;
  warn: number; warnTotal: number; live: number;
  signal: SignalId;
  style: 'dashed' | 'solid' | 'hatch' | 'pulse';
  src: number; team: -1 | 0 | 1; layer: number;
  hit: HitDef | null;
  moveId: string;
  hitIds: number[];
  /** Các hazard cùng nhóm chỉ trúng mỗi người một lần. */
  group?: string;
  probability: number | null;
  willHit: boolean;
  certainAt: number;
}

export type BufAction = 'attack' | 'skill1' | 'skill2' | 'dodge' | 'guard' | 'tag' | 'assist' | 'ultimate' | 'jump' | 'interact' | 'tool' | 'swap';

export interface Team {
  control: TeamControl;
  members: number[];
  active: number;
  energy: number;
  tagCd: number;
  assistCd: number;
  held: number;
  prev: number;
  buf: Record<BufAction, number>;
  koWait: number;
  stall: number;
  upgrades: string[];
  mods: Mods;
  reactCd: Record<string, number>;
  reactLog: number[];
  ai: Data;
  data: Data;
}

/** Trạng thái chơi của khu. Bố cục tĩnh suy từ cấu hình, nằm ở World.zone. */
export interface ZoneState {
  /** Ô người chơi đang đứng. */
  cur: number;
  spawnAt: string;
  spawned: number[];
  cleared: number[];
  taken: string[];
  seen: number[];
  /** Kệ cuốn đang/đã mở: '<ô>:<chỉ số>' → chiều cao còn lại. */
  gates: Record<string, number>;
  shortcuts: string[];
  ground: { id: string; x: number; y: number }[];
  /** Địch của ô xa đang ngủ, không mô phỏng. */
  asleep: Ent[];
  /** 1 = camera nhảy thẳng tới người chơi ở cuối tick (vừa qua đường tắt). */
  snap: number;
  /** Ghế nghỉ dùng gần nhất: ô và chỗ đứng. */
  rest?: { cell: number; x: number; y: number };
}

/** Trang Riêng của trùm (ext/nhot.ts). Vắng ở mọi phòng không bật, nên trận cũ giữ nguyên hash. */
export interface NhotState {
  /** 'cho': chưa tới mốc máu. 'xong': đã dùng trong trận này. */
  step: 'cho' | 'xong' | NhotView['step'];
  t: number;
  total: number;
  /** true: đang ở trong cõi riêng, căn phòng bên ngoài đứng im. */
  on: boolean;
  /** Dòng ngẫu nhiên riêng, không bao giờ rút từ State.rng (aiRng không dùng, có để khớp nextRand). */
  rng: number;
  aiRng: number;
  /** Máu trùm bị kẹp ở mốc này tới khi xong. */
  mark: number;
  /** Sát thương trùm nhận lúc báo trước (để nứt giáp), hoặc trong cõi (mathHelp 'fight'). */
  dealt: number;
  crack: 0 | 1;
  armor: number;
  armorMax: number;
  q: Question | null;
  /** Bố cục đang dùng (chỉ số trong NhotBossDef.fields, -1 = chưa có). */
  field: number;
  /** Các bệ đang có: def là chỉ số trong bố cục. */
  slabs: { def: number; x: number; y: number; on: boolean }[];
  /** 0..rise: đã nâng tới đâu. phase: đồng hồ của bệ động, chỉ chạy lúc giao tranh. */
  lift: number;
  phase: number;
  /** Tick người chơi đã ở trên cao mà trùm còn nhịn. */
  up: number;
  /** Chỗ của từng mảnh: s = bệ (chỉ số trong slabs, -1 = sàn), x tính từ mép trái bệ hoặc của sân. */
  spots: { s: number; x: number }[];
  /** Mảnh đang cầm, -1 = không. */
  held: number;
  fly: { ix: number; t: number; x: number; y: number } | null;
  /** Hoành độ vừa thả mảnh, rơi mảnh, đứng lúc rải đề, lúc vào thay hoặc lúc bị hất (-1 = không): phải bước khỏi chỗ ấy rồi mới tự nhặt lại. */
  shun: number;
  dim: number;
  lock: number;
  quiet: number;
  clock: number;
  gap: number;
  /** Tick còn lại của đòn trùm đang ra trong cõi. */
  busy: number;
  chase: number;
  streak: number;
  wrongs: number;
  /** Tick còn lại của cả trang (params nhotCap); -1 = không có trần hoặc chưa chạy. */
  cap: number;
  /** Bước 'sai' này là do hết giờ. */
  late: boolean;
  met: string[];
  hint: 0 | 1 | 2;
  bag: string[];
  seen: string[];
  reveal: Frac | null;
  act: number;
  save: { w: number; h: number; floor: number; solids: Rect[]; platforms: Rect[]; extra?: Rect[]; pits?: Rect[]; cam: { x: number; y: number }; hid: number[]; /** [người chơi, trùm] lúc vào. h: đồng đội vào thay có thể cao thấp khác, trả chỗ thì so theo chân. */ at: { x: number; y: number; h: number; facing: 1 | -1 }[] } | null;
}

export interface RoomState {
  zone?: ZoneState;
  nhot?: NhotState;
  /** Hố (chỉ trong khu): chạm vào là rơi. */
  pits?: Rect[];
  w: number; h: number; floor: number;
  solids: Rect[];
  platforms: Rect[];
  /** Nền một chiều tạm (ghế dựng, ngăn kéo thò ra): bên sở hữu dựng lại mỗi tick. Vắng = không có. */
  extra?: Rect[];
  waves: { state: 0 | 1 | 2; ids: number[] }[];
  waveLoops: number;
  interacts: { x: number; y: number; hold: number; done: boolean; inRange: boolean }[];
  carry: { state: 'ground' | 'carried' | 'placed'; ent: number; homeX: number; homeY: number } | null;
  protect: number;
  boss: number;
  exit: number;
  /** Đấu sĩ đối thủ của phòng (RoomSpec.rival); out = tick chịu thua, 0 = còn đấu. Vắng = phòng không có. */
  /** `how`: vì sao đối thủ dừng (hết máu, hay hết cớ), đặt lúc chịu thua. */
  rival?: { ent: number; out: number; how?: 'hp' | 'spent' };
  /** Tiến độ đã báo gần nhất (để phát sự kiện 'objective' khi đổi). */
  progress: number;
  /** Dữ liệu riêng của objective / gimmick. */
  obj: Data;
  gimmick: Data;
}

/** Khoảng chậm. `team`: đội được lợi. `foe`/`boss`: phần trăm đang dồn (0..99). `cd`: hồi theo đội, đếm từ lúc bắt đầu chậm. */
export interface SlowState { team: 0 | 1; left: number; foe: number; boss: number; cd: number[] }

export interface State {
  tick: number;
  rng: number;
  aiRng: number;
  nextId: number;
  hitstop: number;
  shake: number;
  timer: number | null;
  ents: Ent[];
  hazards: Hazard[];
  teams: Team[];
  cam: { x: number; y: number };
  room: RoomState;
  dealt: boolean;
  result: SimResult | null;
  /** Vắng tới lần né đúng lúc đầu tiên, nên trận không dùng tới giữ nguyên hash. */
  slow?: SlowState;
}

export type { InteractSpec, RoomSpec, Rect };
