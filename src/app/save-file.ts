import type { StoryState } from '../contract/story';
import { errorCode, migrateSave } from './deps';

/** Vỏ tệp xuất. `state` bên trong có saveVersion riêng và đi qua migrateSave như bản lưu trong máy. */
const FORMAT = 'hus-paradox-save';
const FORMAT_VERSION = 1;
const MAX_BYTES = 4_000_000;

/** `profile` (hồ sơ vòng lặp) đi kèm; tệp cũ không có thì bản nhập bắt đầu hồ sơ mới. */
export function exportText(state: StoryState, profile?: unknown): string {
  return `${JSON.stringify({ format: FORMAT, formatVersion: FORMAT_VERSION, state: migrateSave(state), profile }, null, 1)}\n`;
}

export type ImportResult = { ok: true; state: StoryState; profile?: unknown } | { ok: false; errorKey: string };

/** Kiểm vỏ, phiên bản và nội dung; `accept` thử dựng bộ chạy truyện để bắt nút không còn tồn tại. */
export function importText(text: string, accept: (s: StoryState) => void): ImportResult {
  const fail = (errorKey: string): ImportResult => ({ ok: false, errorKey });
  if (text.length > MAX_BYTES) return fail('err.save_import_format');
  let raw: unknown;
  try {
    raw = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    return fail('err.save_import_format');
  }
  const file = raw as { format?: unknown; formatVersion?: unknown; state?: unknown; profile?: unknown } | null;
  if (!file || typeof file !== 'object' || file.format !== FORMAT || typeof file.formatVersion !== 'number') return fail('err.save_import_format');
  if (file.formatVersion > FORMAT_VERSION) return fail('err.save_import_future');
  try {
    const state = migrateSave(file.state);
    accept(state);
    return { ok: true, state, profile: file.profile };
  } catch (e) {
    console.warn('save: import refused', errorCode(e) ?? e);
    return fail(errorCode(e) === 'E_SAVE_FUTURE' ? 'err.save_import_future' : errorCode(e) === 'E_SAVE_VERSION' ? 'err.save_import_old' : 'err.save_import_corrupt');
  }
}

/** Đưa chuỗi ra thành tệp tải về. */
export function downloadText(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Mở hộp chọn tệp của trình duyệt; null khi người chơi thôi. */
export function pickTextFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.addEventListener('cancel', () => resolve(null));
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) resolve(null);
      else if (file.size > MAX_BYTES) resolve('');
      else file.text().then(resolve, () => resolve(''));
    });
    input.click();
  });
}
