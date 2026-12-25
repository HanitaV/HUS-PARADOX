/** Tiến độ hướng dẫn: chung cho cả máy, tách hẳn khỏi bản lưu truyện. Không lưu được thì vẫn chơi, chỉ là sẽ bị hỏi lại. */
const KEY = 'paradox.tutorial.v1';
export interface Progress { /** Đã trả lời câu hỏi lần đầu, hoặc đã tự mở mục Hướng dẫn. */ asked: boolean; done: string[] }

export function loadProgress(): Progress {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Progress> | null;
    return { asked: raw?.asked === true, done: Array.isArray(raw?.done) ? raw.done.filter((x): x is string => typeof x === 'string') : [] };
  } catch (e) {
    console.warn('tutorial: cannot read progress', e);
    return { asked: false, done: [] };
  }
}
function store(p: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch (e) {
    console.warn('tutorial: cannot save progress', e);
  }
}
export function markAsked(): void { store({ ...loadProgress(), asked: true }); }
export function markDone(stage: string): void {
  const p = loadProgress();
  store({ asked: true, done: [...new Set([...p.done, stage])] });
}
