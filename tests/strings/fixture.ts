import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkStrings, type Report } from '../../tools/lib/check';

export type Files = Record<string, unknown>;

/** Repo nhỏ nhưng sạch: mọi test bắt đầu từ đây rồi làm hỏng đúng một thứ. */
export const CLEAN: Files = {
  'content/story/pro.json': {
    scope: 'pro', start: 'pro.start',
    nodes: [
      { id: 'pro.start', type: 'line', speakerId: 'an', textKey: 'dlg.pro.mic.01', stage: { cue: 'cue.pro.mic_on' }, next: 'a1.end' },
    ],
  },
  'content/story/a1.json': { scope: 'a1', start: 'a1.end', nodes: [{ id: 'a1.end', type: 'ending', endingId: 'end.a1' }] },
  'locales/vi/dialogue/pro.json': { 'dlg.pro.mic.01': 'Tớ bảo xóa đoạn thu.' },
  'locales/vi/subtitles/pro.json': { 'sub.pro.mic_on': 'Tiếng mic bật' },
  'locales/vi/content/story.a1.json': { 'end.a1.title': 'Trang giấy trả lại' },
  'locales/vi/ui.json': { 'ui.hp': 'Máu còn {hp}/{maxHp}', 'ui.btn.start': 'Bắt đầu' },
  'src/ui/hud.ts': "import { t } from '../i18n';\nexport const a = (hp: number, maxHp: number) => t('ui.hp', { hp, maxHp });\nexport const b = () => t('ui.btn.start');\n",
  'index.html': '<!doctype html><html lang="vi"><head><title></title></head><body><div id="app"></div></body></html>',
};

const roots: string[] = [];
export function makeRepo(over: Files = {}, base: Files = CLEAN): string {
  const root = mkdtempSync(join(tmpdir(), 'hus-strings-'));
  roots.push(root);
  for (const [path, data] of Object.entries({ ...base, ...over })) {
    if (data === undefined) continue;
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof data === 'string' ? data : `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  }
  return root;
}
export function cleanup(): void {
  for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true });
}

export const check = (over: Files = {}): Report => checkStrings(makeRepo(over));
/** 'error key-missing dlg.pro.x' — dạng gọn để so. */
export const brief = (r: Report): string[] => r.issues.map((i) => [i.level, i.rule, i.key].filter(Boolean).join(' '));
export const withUi = (extra: Record<string, unknown>): Files => ({ 'locales/vi/ui.json': { ...(CLEAN['locales/vi/ui.json'] as object), ...extra } });
