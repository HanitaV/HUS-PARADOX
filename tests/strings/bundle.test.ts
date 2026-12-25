import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { clearBundles, missingKeys, placeholdersOf, registerBundle, setLocale, t } from '../../src/i18n';
import { SAVE_VERSION, type StoryState } from '../../src/contract/story';
import { applyPlan, isAllowed, planPatch } from '../../tools/lib/patch';
import { loadGraph } from '../../tools/lib/story-graph';
import { localeMap, readRepo } from '../../tools/lib/read-content';
import { cleanup, makeRepo, withUi } from './fixture';

afterAll(cleanup);
beforeEach(() => { clearBundles(); setLocale('vi'); });

function load(root: string): Map<string, string> {
  clearBundles();
  const repo = readRepo(root);
  for (const f of repo.locales) registerBundle(f.locale, f.entries as Record<string, string>);
  return new Map([...localeMap(repo, 'vi')].map(([k, v]) => [k, v.value as string]));
}

describe('t()', () => {
  it('rơi về vi khi locale hiện tại thiếu key', () => {
    registerBundle('vi', { 'ui.a': 'Có', 'ui.b': 'Không' });
    registerBundle('en', { 'ui.a': 'Yes' });
    setLocale('en');
    expect([t('ui.a'), t('ui.b')]).toEqual(['Yes', 'Không']);
  });
  it('thiếu cả vi thì hiện key và ghi nhận', () => {
    expect(t('ui.none')).toBe('⟦ui.none⟧');
    expect(missingKeys()).toEqual(['ui.none']);
  });
});

describe('đổi gói thoại không phá save', () => {
  it('thay một câu rồi nạp lại: key, placeholder và bản lưu giữ nguyên', () => {
    const root = makeRepo();
    const before = load(root);
    const save: StoryState = {
      saveVersion: SAVE_VERSION, seed: 7, d1: 'A', d2: null, routeId: null, flags: { 'f.mic': true },
      evidence: { 'ev.two_clocks': 'inferred' }, permissions: { 'rec.ha': 'room_only' }, recruited: ['quang'], companion: 'quang',
      nodeId: 'pro.start', checkpointNodeId: 'pro.start', deaths: 1, roomDeaths: 0, seen: ['pro.start'], runUpgrades: [],
      journal: [], endingId: null, playTicks: 600,
    };
    const stored = JSON.stringify(save);
    // Save chỉ chứa ID: không câu nào trong gói ngôn ngữ nằm trong đó.
    for (const text of before.values()) expect(stored).not.toContain(text);

    const plan = planPatch(readRepo(root), JSON.stringify({ 'dlg.pro.mic.01': 'Tớ chỉ bảo xóa đoạn thu.', 'ui.hp': '{hp}/{maxHp} máu' }), ['dlg.pro', 'ui.hp']);
    applyPlan(root, plan);
    const after = load(root);

    expect([...after.keys()]).toEqual([...before.keys()]);
    for (const [k, v] of after) expect(placeholdersOf(v)).toEqual(placeholdersOf(before.get(k) as string));
    const loaded = JSON.parse(stored) as StoryState;
    const node = loadGraph(readRepo(root).db, ['pro']).nodes.get(loaded.nodeId)?.node;
    expect(node?.type === 'line' && t(node.textKey)).toBe('Tớ chỉ bảo xóa đoạn thu.');
    expect(t('ui.hp', { hp: 3, maxHp: 9 })).toBe('3/9 máu');
  });
});

describe('apply-patch', () => {
  const plan = (patch: unknown, allow = ['dlg.pro', 'ui']) =>
    planPatch(readRepo(makeRepo(withUi({ 'ui.hold': 'Giữ [key:Interact] để [i]gỡ[/i]' }))), typeof patch === 'string' ? patch : JSON.stringify(patch), allow);

  it.each<[string, unknown, RegExp]>([
    ['ngoài allowlist', { 'sub.pro.mic_on': 'Mic bật' }, /allowlist/],
    ['key mới', { 'dlg.pro.mic.02': 'Ừ.' }, /new key/],
    ['mất placeholder', { 'ui.hp': 'Máu còn {hp}' }, /placeholders changed/],
    ['đổi tên placeholder', { 'ui.hp': 'Máu còn {hp}/{max}' }, /placeholders changed/],
    ['mất markup', { 'ui.hold': 'Giữ [key:Interact] để gỡ' }, /markup changed/],
    ['đổi nút trong markup', { 'ui.hold': 'Giữ [key:Attack] để [i]gỡ[/i]' }, /markup changed/],
    ['quá dài', { 'dlg.pro.mic.01': 'ớ'.repeat(91) }, /limit 90/],
    ['nhãn nút quá dài (luật mức cảnh báo vẫn chặn)', { 'ui.btn.start': 'Bắt đầu một lượt chơi mới' }, /limit 24/],
    ['không phải chuỗi', { 'dlg.pro.mic.01': 1 }, /not a string/],
    ['NFD', { 'dlg.pro.mic.01': 'Tớ bảo.'.normalize('NFD') }, /NFC/],
    ['key lặp trong patch', '{"dlg.pro.mic.01":"Một.","dlg.pro.mic.01":"Hai."}', /repeated/],
    ['không phải object', ['x'], /flat object/],
    ['JSON hỏng', '{', /invalid JSON/],
  ])('từ chối %s', (_n, patch, reason) => {
    const p = plan(patch);
    expect(p.rejected.map((r) => r.reason).join('\n')).toMatch(reason);
    expect(p.writes.size).toBe(0);
  });
  it('một key sai thì không ghi key đúng', () => {
    const p = plan({ 'dlg.pro.mic.01': 'Ừ.', 'dlg.pro.zzz': 'Ơ.' });
    expect(p.changes).toHaveLength(1);
    expect(p.writes.size).toBe(0);
    expect(() => applyPlan('.', p)).toThrow();
  });
  it('allowlist theo đoạn, không theo ký tự', () => {
    expect(isAllowed('dlg.b1.mic.01', ['dlg.b1.mic'])).toBe(true);
    expect(isAllowed('dlg.b1.mic2.01', ['dlg.b1.mic'])).toBe(false);
    expect(isAllowed('dlg.b1.mic.01', ['dlg.b1.*'])).toBe(true);
    expect(isAllowed('dlg.b1.mic.01', ['', '*'])).toBe(false);
  });
  it('chỉ đổi đúng value, giữ định dạng tệp', () => {
    const raw = '\uFEFF{\r\n    "dlg.pro.mic.02" : "Ừ \\"thật\\".",\r\n\r\n    "dlg.pro.mic.01":"Cũ."\r\n}';
    const root = makeRepo({ 'locales/vi/dialogue/pro.json': raw });
    applyPlan(root, planPatch(readRepo(root), '{"dlg.pro.mic.01":"Mới \\"nhé\\".","dlg.pro.mic.02":"Ờ."}', ['dlg.pro']));
    expect(readFileSync(join(root, 'locales/vi/dialogue/pro.json'), 'utf8'))
      .toBe(raw.replace('"Cũ."', '"Mới \\"nhé\\"."').replace('"Ừ \\"thật\\"."', '"Ờ."'));
  });
});
