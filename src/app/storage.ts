/** Xin trình duyệt đừng tự dọn bản lưu. Chỉ hỏi sau lần lưu đầu, khi người chơi đã có thứ để mất. */
export type StorageStatus = 'unknown' | 'persisted' | 'best_effort' | 'memory';

let status: StorageStatus = 'unknown';
let asked = false;

export const storageStatus = (): StorageStatus => status;
export function markMemoryOnly(): void { status = 'memory'; }

/** Đọc trạng thái hiện có, không hỏi quyền. */
export async function checkPersisted(): Promise<void> {
  if (status === 'memory') return;
  try {
    if (await navigator.storage?.persisted?.()) status = 'persisted';
  } catch (e) {
    console.warn('storage: cannot read persistence', e);
  }
}

export async function persistAfterSave(): Promise<void> {
  if (asked || status === 'memory' || status === 'persisted') return;
  asked = true;
  try {
    status = (await navigator.storage?.persist?.()) ? 'persisted' : 'best_effort';
  } catch (e) {
    console.warn('storage: persist failed', e);
    status = 'best_effort';
  }
}
