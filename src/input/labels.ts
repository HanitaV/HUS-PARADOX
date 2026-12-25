import { hasKey, t } from '../i18n';
import type { Input } from './input';
import { BTN_NAMES, type Bindings, type BtnName, type PlayerIndex } from './bindings';

export function codeLabel(code: string): string {
  if (!code) return t('key.none');
  const key = `key.${code}`;
  return hasKey(key) ? t(key) : t('key.other', { code });
}

/** Nhãn của nút theo thiết bị vừa dùng: phím đang gán hoặc nút tay cầm. */
export function btnLabel(input: Input, name: string, player: PlayerIndex = 0, device = input.lastDevice): string {
  const btn = BTN_NAMES.find((b) => b === name) as BtnName | undefined;
  if (!btn) return t('key.none');
  return bindLabel(input.bindings[player], btn, device);
}

/** Như trên nhưng nơi gọi tự đưa bộ phím và thiết bị. */
export function bindLabel(bind: Bindings, btn: BtnName, device: 'keyboard' | 'pad'): string {
  if (device === 'pad') return t(`key.pad.${btn}`);
  const [a, b] = bind[btn];
  return codeLabel(a || b);
}
