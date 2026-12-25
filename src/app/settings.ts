import { LIGHT_LEVELS, setLightLevel, type LightLevel } from '../render/light-level';
import { ULT_CUTS, type UltCut } from './cutin';
import { BTN_NAMES, PRESETS, defaultBindings, presetKeys, sameBindings, type Bindings, type KeySet, type PlayerIndex, type PresetId } from '../input/bindings';

const STORAGE_KEY = 'paradox.settings.v1';
/** 2: phím tách hồ sơ Cốt truyện và Đối kháng. Bản không ghi số là bản 1 (một bộ phím chung). */
export const SETTINGS_VERSION = 2;
export const TEXT_SPEEDS = ['slow', 'normal', 'fast', 'instant'] as const;
export const TEXT_SCALES = ['normal', 'large', 'huge'] as const;
export const PAD_MODES = ['auto', 'pad0', 'pad1', 'none'] as const;
/** Thanh hành động trong trận: đủ tên ô, chỉ hình và phím, hoặc không hiện. */
export const ACTION_BARS = ['full', 'compact', 'off'] as const;
/** Trang Riêng: theo mức khó; bỏ đồng hồ và luôn nhắc công thức; hoặc đánh đủ sát thương cũng vỡ giáp. */
export const MATH_HELPS = ['off', 'time', 'fight'] as const;
export const LOCALES = ['vi'] as const;

export interface Settings {
  volume: number;
  musicVolume: number;
  sfxVolume: number;
  mono: boolean;
  /** Giảm âm chói. */
  softSound: boolean;
  shake: boolean;
  reduceFlash: boolean;
  /** Lớp ánh sáng của cảnh. */
  light: LightLevel;
  textSpeed: (typeof TEXT_SPEEDS)[number];
  textScale: (typeof TEXT_SCALES)[number];
  captions: boolean;
  /** Hiện đơn vị cạnh tên nhân vật. */
  unitTags: boolean;
  actionBar: (typeof ACTION_BARS)[number];
  /** Cắt cảnh tuyệt kỹ: lần đầu đầy đủ, luôn ngắn, hoặc không có. */
  ultCut: UltCut;
  /** Ô Né sáng lên khi sắp trúng đòn. */
  dodgeHint: boolean;
  /** Khu rộng: mũi tên và đường trên bản đồ tới cửa kế tiếp của truyện. */
  guide: boolean;
  /** Đọc lúc vào phòng (SimConfig.mathHelp). */
  mathHelp: (typeof MATH_HELPS)[number];
  locale: (typeof LOCALES)[number];
  pads: [(typeof PAD_MODES)[number], (typeof PAD_MODES)[number]];
  keys: KeyProfiles;
}

/** 'story': một người dùng bàn phím. 'duel': hai người chung một bàn phím. */
export type KeyMode = 'story' | 'duel';
export interface KeyProfiles {
  story: KeySet & { preset: PresetId; /** false: chưa qua màn chọn bố cục. */ chosen: boolean };
  duel: [Bindings, Bindings];
}

/** Bộ phím đang có hiệu lực. null: người này không dùng bàn phím. Trong game hãy hỏi `app.input.keysOf(player)`, nó biết chế độ. */
export function activeBindings(s: Pick<Settings, 'keys'>, mode: KeyMode, player: PlayerIndex = 0): Bindings | null {
  return mode === 'duel' ? s.keys.duel[player] : player === 0 ? s.keys.story.bindings : null;
}
/** Người chơi đã tự đổi phím so với bố cục đang chọn. */
export function isCustom(story: KeyProfiles['story']): boolean {
  const base = presetKeys(story.preset);
  return story.journalKey !== base.journalKey || !sameBindings(story.bindings, base.bindings);
}

export const CHARS_PER_SECOND: Record<Settings['textSpeed'], number> = {
  slow: 24, normal: 48, fast: 96, instant: Infinity,
};
export const SCALE_VALUE: Record<Settings['textScale'], number> = { normal: 1, large: 1.15, huge: 1.3 };

export function prefersReducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function defaultSettings(): Settings {
  const calm = prefersReducedMotion();
  return {
    volume: 0.7, musicVolume: 0.6, sfxVolume: 1, mono: false, softSound: false, shake: !calm, reduceFlash: calm, light: 'full', textSpeed: 'normal', textScale: 'normal',
    captions: true, unitTags: true, actionBar: 'full', ultCut: 'full', dodgeHint: true, guide: true, mathHelp: 'off', locale: 'vi', pads: ['auto', 'auto'], keys: defaultKeys(),
  };
}

function oneOf<T extends string>(list: readonly T[], v: unknown, fallback: T): T {
  return list.includes(v as T) ? (v as T) : fallback;
}

const level = (v: unknown, fallback: number): number => (typeof v === 'number' ? Math.min(1, Math.max(0, v)) : fallback);

export function defaultKeys(): KeyProfiles {
  return { story: { preset: PRESETS[0], chosen: false, ...presetKeys(PRESETS[0]) }, duel: defaultBindings() };
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const readJournal = (v: unknown, fallback: string): string => (typeof v === 'string' && /^[A-Za-z0-9]+$/.test(v) ? v : fallback);
function readDuel(raw: unknown): [Bindings, Bindings] {
  const d = defaultBindings();
  const list = Array.isArray(raw) ? raw : [];
  return [readBindings(list[0], d[0]), readBindings(list[1], d[1])];
}

/**
 * Phần phím của bản cài đặt đã lưu. Bản 1 chỉ có một bộ chung: bộ ấy thành hồ sơ Đối kháng nguyên vẹn;
 * người đã tự đổi phím thì giữ phím của họ ở Cốt truyện, người chưa đổi gì thì được hỏi chọn bố cục.
 */
export function readKeys(raw: Record<string, unknown>): KeyProfiles {
  if (raw.v !== SETTINGS_VERSION && !isObject(raw.keys)) {
    const duel = readDuel(raw.bindings);
    const base = defaultBindings();
    const journalKey = readJournal(raw.journalKey, 'KeyJ');
    if (journalKey === 'KeyJ' && sameBindings(duel[0], base[0]) && sameBindings(duel[1], base[1])) return { ...defaultKeys(), duel };
    return { duel, story: { preset: 'co_dien', chosen: true, bindings: structuredClone(duel[0]), journalKey } };
  }
  const keys = isObject(raw.keys) ? raw.keys : {};
  const story = isObject(keys.story) ? keys.story : {};
  const preset = oneOf(PRESETS, story.preset, PRESETS[0]);
  const base = presetKeys(preset);
  return {
    duel: readDuel(keys.duel),
    story: { preset, chosen: story.chosen === true, bindings: readBindings(story.bindings, base.bindings), journalKey: readJournal(story.journalKey, base.journalKey) },
  };
}

function readBindings(raw: unknown, fallback: Bindings): Bindings {
  if (typeof raw !== 'object' || raw === null) return fallback;
  const out = { ...fallback };
  for (const name of BTN_NAMES) {
    const pair = (raw as Record<string, unknown>)[name];
    if (Array.isArray(pair) && pair.length === 2 && pair.every((c) => typeof c === 'string' && /^[A-Za-z0-9]*$/.test(c))) {
      out[name] = [pair[0] as string, pair[1] as string];
    }
  }
  return out;
}

export function loadSettings(): Settings {
  const s = readSettings();
  setLightLevel(s.light);
  return s;
}
function readSettings(): Settings {
  const d = defaultSettings();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Record<string, unknown> | null;
    if (!raw) return d;
    const pads = Array.isArray(raw.pads) ? raw.pads : [];
    return {
      volume: level(raw.volume, d.volume),
      musicVolume: level(raw.musicVolume, d.musicVolume),
      sfxVolume: level(raw.sfxVolume, d.sfxVolume),
      mono: typeof raw.mono === 'boolean' ? raw.mono : d.mono,
      softSound: typeof raw.softSound === 'boolean' ? raw.softSound : d.softSound,
      shake: typeof raw.shake === 'boolean' ? raw.shake : d.shake,
      reduceFlash: typeof raw.reduceFlash === 'boolean' ? raw.reduceFlash : d.reduceFlash,
      light: oneOf(LIGHT_LEVELS, raw.light, d.light),
      textSpeed: oneOf(TEXT_SPEEDS, raw.textSpeed, d.textSpeed),
      textScale: oneOf(TEXT_SCALES, raw.textScale, d.textScale),
      captions: typeof raw.captions === 'boolean' ? raw.captions : d.captions,
      unitTags: typeof raw.unitTags === 'boolean' ? raw.unitTags : d.unitTags,
      actionBar: oneOf(ACTION_BARS, raw.actionBar, d.actionBar),
      ultCut: oneOf(ULT_CUTS, raw.ultCut, d.ultCut),
      dodgeHint: typeof raw.dodgeHint === 'boolean' ? raw.dodgeHint : d.dodgeHint,
      guide: typeof raw.guide === 'boolean' ? raw.guide : d.guide,
      mathHelp: oneOf(MATH_HELPS, raw.mathHelp, d.mathHelp),
      locale: oneOf(LOCALES, raw.locale, d.locale),
      pads: [oneOf(PAD_MODES, pads[0], 'auto'), oneOf(PAD_MODES, pads[1], 'auto')],
      keys: readKeys(raw),
    };
  } catch (e) {
    console.warn('settings: cannot read, using defaults', e);
    return d;
  }
}

/** false = trình duyệt không cho lưu. */
export function storeSettings(s: Settings): boolean {
  setLightLevel(s.light);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: SETTINGS_VERSION, ...s }));
    return true;
  } catch (e) {
    console.warn('settings: cannot save', e);
    return false;
  }
}
