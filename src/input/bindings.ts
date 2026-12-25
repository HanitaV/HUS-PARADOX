import { Btn, ToolBtn } from '../contract/sim';

/** Btn của sim cộng hai nút dụng cụ (contract để riêng cho tới khi app gán được phím). */
export const APP_BTN = { ...Btn, ...ToolBtn } as const;
export type BtnName = keyof typeof APP_BTN;
export const BTN_NAMES = Object.keys(APP_BTN) as BtnName[];
/** Mỗi nút có hai mã phím (KeyboardEvent.code), cả hai cùng có hiệu lực. '' = chưa gán. */
export type Bindings = Record<BtnName, [string, string]>;
export type PlayerIndex = 0 | 1;

export function defaultBindings(): [Bindings, Bindings] {
  return [
    {
      Left: ['KeyA', ''], Right: ['KeyD', ''], Up: ['KeyW', ''], Down: ['KeyS', ''],
      Jump: ['Space', 'KeyC'],
      Attack: ['KeyF', 'KeyX'],
      Skill1: ['KeyG', 'KeyZ'],
      Skill2: ['KeyH', 'KeyB'],
      Dodge: ['KeyQ', 'ShiftLeft'],
      Guard: ['KeyR', 'KeyV'],
      Tag: ['KeyT', 'Digit1'],
      Assist: ['KeyY', 'Digit2'],
      Ultimate: ['Digit4', 'Digit3'],
      Interact: ['KeyE', 'Digit5'],
      Tool: ['Digit6', 'KeyN'],
      ToolSwap: ['Digit7', 'KeyM'],
    },
    {
      Left: ['ArrowLeft', ''], Right: ['ArrowRight', ''], Up: ['ArrowUp', ''], Down: ['ArrowDown', ''],
      Jump: ['Numpad0', 'Period'],
      Attack: ['Numpad1', 'KeyK'],
      Skill1: ['Numpad2', 'KeyL'],
      Skill2: ['Numpad3', 'Semicolon'],
      Dodge: ['NumpadDecimal', 'Comma'],
      Guard: ['Numpad4', 'KeyI'],
      Tag: ['Numpad5', 'KeyO'],
      Assist: ['Numpad6', 'KeyP'],
      Ultimate: ['Numpad8', 'KeyU'],
      Interact: ['Numpad9', 'Slash'],
      Tool: ['Numpad7', ''],
      ToolSwap: ['NumpadAdd', ''],
    },
  ];
}

/** Bố cục có sẵn cho một người chơi. Thứ tự này cũng là thứ tự thẻ trên màn chọn; cái đầu là mặc định. */
export const PRESETS = ['hai_tay', 'co_dien', 'mui_ten'] as const;
export type PresetId = (typeof PRESETS)[number];
/** Bộ phím một người: nút trận đấu cộng phím mở sổ manh mối. */
export interface KeySet { bindings: Bindings; journalKey: string }

export function presetKeys(id: PresetId): KeySet {
  if (id === 'co_dien') return { bindings: defaultBindings()[0], journalKey: 'KeyJ' };
  if (id === 'mui_ten') {
    return {
      journalKey: 'Tab',
      bindings: {
        Left: ['ArrowLeft', ''], Right: ['ArrowRight', ''], Up: ['ArrowUp', ''], Down: ['ArrowDown', ''],
        Jump: ['Space', 'KeyZ'], Attack: ['KeyX', ''], Dodge: ['KeyC', ''], Guard: ['KeyV', ''],
        Skill1: ['KeyA', ''], Skill2: ['KeyS', ''], Ultimate: ['KeyD', ''],
        Tag: ['KeyQ', ''], Assist: ['KeyW', ''], Interact: ['KeyE', ''], Tool: ['KeyF', ''], ToolSwap: ['KeyG', ''],
      },
    };
  }
  return {
    journalKey: 'Tab',
    bindings: {
      Left: ['KeyA', ''], Right: ['KeyD', ''], Up: ['KeyW', ''], Down: ['KeyS', ''], Jump: ['Space', ''],
      Attack: ['KeyJ', ''], Dodge: ['KeyK', ''], Guard: ['KeyL', ''],
      Skill1: ['KeyU', ''], Skill2: ['KeyI', ''], Ultimate: ['KeyO', ''],
      Tag: ['KeyQ', ''], Assist: ['KeyE', ''], Interact: ['KeyF', ''], Tool: ['KeyR', ''], ToolSwap: ['KeyT', ''],
    },
  };
}

export const sameBindings = (a: Bindings, b: Bindings): boolean => BTN_NAMES.every((n) => a[n][0] === b[n][0] && a[n][1] === b[n][1]);

/**
 * Gán phím; phím đang dùng ở chỗ khác được tráo sang phím cũ để không nút nào mất phím âm thầm.
 * Ô cũ còn trống mà phím mới là phím duy nhất của một nút khác thì không gán, trả về nút đó.
 */
export function rebind(all: readonly Bindings[], player: PlayerIndex, btn: BtnName, slot: 0 | 1, code: string): BtnName | null {
  const own = (all[player] as Bindings)[btn];
  const old = own[slot];
  if (!old) for (const b of all) for (const name of BTN_NAMES) if (b[name] !== own && b[name].includes(code) && b[name].includes('')) return name;
  for (const b of all) {
    for (const name of BTN_NAMES) {
      const pair = b[name];
      if (pair[0] === code) pair[0] = old;
      if (pair[1] === code) pair[1] = old;
    }
  }
  own[slot] = code;
  return null;
}

/** Tay cầm chuẩn (mapping "standard"): chỉ số nút → Btn. */
export const PAD_BUTTONS: readonly (readonly [number, BtnName])[] = [
  [0, 'Jump'], [2, 'Attack'], [3, 'Skill1'], [1, 'Skill2'],
  [4, 'Guard'], [5, 'Dodge'], [6, 'Tag'], [7, 'Assist'],
  [11, 'Ultimate'], [10, 'Interact'],
  [12, 'Up'], [13, 'Down'], [14, 'Left'], [15, 'Right'],
];
