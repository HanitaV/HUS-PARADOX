import { afterAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { brief, check, CLEAN, cleanup, makeRepo, withUi, type Files } from './fixture';

afterAll(cleanup);

const proNode = (patch: object): Files => ({
  'content/story/pro.json': {
    scope: 'pro', start: 'pro.start',
    nodes: [{ id: 'pro.start', type: 'line', speakerId: 'an', textKey: 'dlg.pro.mic.01', stage: { cue: 'cue.pro.mic_on' }, next: 'a1.end', ...patch }],
  },
});
const dialogue = (text: unknown): Files => ({ 'locales/vi/dialogue/pro.json': { 'dlg.pro.mic.01': text } });

describe('tham chiếu key', () => {
  it('repo sạch không có lỗi hay cảnh báo', () => {
    const r = check();
    expect(r.issues).toEqual([]);
    expect(r.keyCounts).toContainEqual({ path: 'locales/vi/ui.json', keys: 2 });
  });
  it.each<[string, Files, string]>([
    ['trường *Key', proNode({ textKey: 'dlg.pro.mic.99' }), 'error key-missing dlg.pro.mic.99'],
    ['Stage.cue', proNode({ stage: { cue: 'cue.pro.rain' } }), 'error cue-subtitle sub.pro.rain'],
    ['endingId', { 'locales/vi/content/story.a1.json': {} }, 'error key-missing end.a1.title'],
    ['mảng previewKeys', proNode({ previewKeys: ['preview.pro.x'] }), 'error key-missing preview.pro.x'],
    ['effect journal', proNode({ effects: [{ journal: 'pro.note' }] }), 'error key-missing journal.pro.note'],
    ['cue của combat', { 'content/combat/cues.json': { cues: ['cue.sim.hit'] } }, 'warning cue-subtitle sub.sim.hit'],
    ['t() trong code', { 'src/ui/x.ts': "t('ui.nope');" }, 'error key-missing ui.nope'],
    ['cả hai nhánh của điều kiện', { 'src/ui/x.ts': "t(on ? 'ui.btn.start' : 'ui.nope');" }, 'error key-missing ui.nope'],
    ['helper h({ key })', { 'src/ui/x.ts': "h('div', { key: 'ui.nope' });" }, 'error key-missing ui.nope'],
    ['hàm bọc t()', { 'src/ui/x.ts': "function put(el: Node, k: string) { use(t(k)); }\nput(root, 'ui.nope');" }, 'error key-missing ui.nope'],
    ['key mồ côi', withUi({ 'ui.unused': 'Không ai dùng' }), 'warning key-orphan ui.unused'],
  ])('thiếu/mồ côi: %s', (_n, files, want) => {
    expect(brief(check(files))).toContain(want);
  });
  it('colorKey và colorKey null không phải locale key', () => {
    expect(brief(check({ 'content/combat/f.json': { id: 'x', colorKey: 'c.an', costKey: null } }))).toEqual([]);
  });
  it('tra động có tiền tố thì các key khớp không mồ côi', () => {
    const r = check({ ...withUi({ 'ui.tab.audio': 'Âm thanh' }), 'src/ui/x.ts': 't(`ui.tab.${id}`);' });
    expect(brief(r)).toEqual([]);
    expect(r.dynamic).toHaveLength(1);
  });
  it('tra động không khớp key nào thì cảnh báo', () => {
    expect(brief(check({ 'src/ui/x.ts': 't(`ui.tab.${id}`);' }))).toEqual(['warning key-dynamic']);
  });
  it('trùng giữa các tệp và trong cùng một tệp', () => {
    expect(brief(check({ 'locales/vi/subtitles/sfx.json': { 'ui.hp': 'Máu còn {hp}/{maxHp}' } }))).toContain('error key-duplicate ui.hp');
    const raw = '{ "dlg.pro.mic.01": "Một.", "dlg.pro.mic.01": "Hai." }';
    expect(brief(check({ 'locales/vi/dialogue/pro.json': raw }))).toEqual(['error key-duplicate dlg.pro.mic.01']);
  });
  it('JSON hỏng được báo, không làm sập công cụ', () => {
    expect(brief(check({ 'locales/vi/ui.json': '{ "ui.hp": ' }))).toContain('error json-parse');
  });
});

describe('dạng key và vị trí tệp', () => {
  it.each([['Bắt đầu chơi'], ['ui.bắt_đầu'], ['ui.a b'], ['start']])('từ chối key %s', (key) => {
    expect(brief(check(withUi({ [key]: 'Bắt đầu' })))).toContain(`error key-format ${key}`);
  });
  it('sai tệp và tiền tố lạ', () => {
    const got = brief(check(withUi({ 'dlg.pro.mic.02': 'Ừ.', 'foo.bar': 'Lạ' })));
    expect(got).toContain('error key-file dlg.pro.mic.02');
    expect(got).toContain('error key-file foo.bar');
  });
});

describe('giá trị', () => {
  it.each<[string, unknown, string]>([
    ['số', 3, 'error value-type'],
    ['rỗng', '  ', 'error value-empty'],
    ['NFD', 'Tớ bảo xóa.'.normalize('NFD'), 'error value-nfc'],
    ['ký tự điều khiển', 'Ừ.\u0007', 'error value-control'],
    ['ký tự vô hình', 'Ừ.\u200b', 'error value-control'],
    ['HTML', 'Đừng <b>xóa</b>.', 'error value-markup'],
    ['markup lạ', 'Đừng [u]xóa[/u].', 'error value-markup'],
    ['không đóng', 'Đừng [i]xóa.', 'error value-markup'],
    ['đóng chéo', '[i]Đừng [b]xóa[/i][/b].', 'error value-markup'],
    ['tên nút lạ', 'Bấm [key:Fire].', 'error value-markup'],
    ['ngoặc lẻ', 'Đừng [i xóa.', 'error value-markup'],
    ['placeholder hỏng', 'Máu {hp', 'error placeholder-syntax'],
    ['thoại quá 90', 'ớ'.repeat(91), 'error length'],
    ['mất dấu cả câu', 'To bao xoa doan thu roi ma', 'warning diacritics'],
    ['mất dấu lẫn trong câu', 'Tớ khong biết.', 'warning diacritics'],
  ])('%s', (_n, value, want) => {
    expect(brief(check(dialogue(value)))).toContain(`${want} dlg.pro.mic.01`);
  });
  it.each([['ớ'.repeat(90)], ['Giữ [key:Interact] để [i]gỡ[/i] dây.'], ['PARADOX'], ['Ừ. Demo.'], ['[Tiếng mưa] Cậu nghe không?']])('chấp nhận %s', (value) => {
    expect(brief(check(dialogue(value)))).toEqual([]);
  });
  it('quá dài ngoài thoại chỉ là cảnh báo', () => {
    expect(brief(check(withUi({ 'ui.btn.start': 'Bắt đầu một lượt chơi hoàn toàn mới' })))).toEqual(['warning length ui.btn.start']);
  });
});

describe('placeholder', () => {
  it.each<[string, string, boolean]>([
    ['đổi tên', "t('ui.hp', { hp: 1, max: 2 });", true],
    ['thiếu tham số', "t('ui.hp');", true],
    ['đúng', "t('ui.hp', { maxHp: 2, hp: 1 });", false],
    ['không suy được tĩnh', "t('ui.hp', params);", false],
    ['helper có params', "h('p', { key: 'ui.hp', params: { hp: 1 } });", true],
  ])('code %s', (_n, code, bad) => {
    expect(brief(check({ 'src/ui/x.ts': code }))).toEqual(bad ? ['error placeholder-code ui.hp'] : []);
  });
  it('locale en phải khớp vi', () => {
    const got = brief(check({ 'locales/en/ui.json': { 'ui.hp': 'HP {hp}/{max}', 'ui.extra': 'Extra' } }));
    expect(got).toContain('error placeholder-locale ui.hp');
    expect(got).toContain('error locale-extra ui.extra');
    expect(got).toContain('warning locale-missing');
  });
});

describe('hardcode', () => {
  const lines = (code: string): string[] => brief(check({ 'src/ui/x.ts': code }));
  it.each([
    ["const s = 'Bắt đầu';"],
    ['const s = `Còn ${n} mạng`;'],
    ["el.textContent = 'Press any key';"],
    ["el.title = on ? 'Turn off' : x;"],
    ["document.title = 'Paradox';"],
    ["ctx.fillText('Game over', 0, 0);"],
    ["confirm('Delete this save?');"],
    ["el.setAttribute('aria-label', 'Close menu');"],
    ["el.innerHTML = '<b class=\"x\">Loading</b>';"],
    ["h('button', { label: 'Bắt đầu' });"],
  ])('bắt %s', (code) => {
    expect(lines(code)).toContain('error hardcode');
  });
  it.each([
    ["console.warn('Missing palette entry for boss');"],
    ["throw new Error('Unknown slot name given');"],
    ["el.className = 'btn primary large';"],
    ["ctx.font = 'bold 12px sans-serif';"],
    ["el.setAttribute('aria-live', 'polite');"],
    ["el.innerHTML = '';"],
    ['// Chú thích tiếng Việt\nconst id = "pro.start";'],
    ["import x from './Đường dẫn';"],
  ])('bỏ qua %s', (code) => {
    expect(lines(code)).toEqual([]);
  });
  it('bỏ qua tệp test', () => {
    expect(brief(check({ 'src/ui/x.test.ts': "const s = 'Bắt đầu';" }))).toEqual([]);
  });
  it('chữ ngoài ASCII trong lỗi ném ra vẫn bị bắt', () => {
    expect(lines("throw new Error('Không có ô lưu');")).toEqual(['error hardcode']);
  });
  it('ghép mảnh câu', () => {
    const two = "'ui.btn.start'";
    expect(lines(`x = t(${two}) + ' ' + t(${two});`)).toEqual(['error fragments']);
    expect(lines(`x = \`\${t(${two})} \${t(${two})}\`;`)).toEqual(['error fragments']);
    expect(lines(`x = [t(${two}), t(${two})].join(' ');`)).toEqual(['error fragments']);
    expect(lines(`x = t(${two}) + ': ' + n;`)).toEqual(['warning fragments']);
  });
  it('innerHTML nhận t()', () => {
    expect(lines("el.innerHTML = t('ui.btn.start');")).toEqual(['error unsafe-html']);
  });
  it('i18n-ignore cần lý do và được liệt kê', () => {
    const ok = check({ 'src/ui/x.ts': "// i18n-ignore: tên thương mại\nconst a = 'Đ';\nconst b = 'Ơ'; // i18n-ignore: ký hiệu\n" });
    expect(brief(ok)).toEqual([]);
    expect(ok.ignored.map((h) => [h.line, h.reason])).toEqual([[2, 'tên thương mại'], [3, 'ký hiệu']]);
    expect(lines("const a = 'Đ'; // i18n-ignore\n")).toEqual(['error ignore-reason', 'error hardcode']);
  });
  it('HTML và CSS', () => {
    const html = '<!doctype html>\n<title>Paradox</title>\n<!-- Chú thích -->\n<img alt="Logo trường">\n<script>const s = "Đang tải";</script>';
    const r = check({ 'index.html': html, 'src/styles/a.css': '/* content: "Đ" */\n.a::before { content: "Mới"; }\n.b::before { content: "\\201C"; }' });
    expect(r.issues.map((i) => `${i.rule} ${i.where}`)).toEqual([
      'hardcode index.html:2', 'hardcode index.html:4', 'hardcode src/styles/a.css:2', 'hardcode index.html:5',
    ]);
  });
});

describe('lọt nhánh và giọng', () => {
  it('thoại scope khác, kể cả scope cha, là lỗi', () => {
    const b1 = { scope: 'b1', start: 'b1.start', nodes: [{ id: 'b1.start', type: 'narrate', textKey: 'dlg.pro.mic.01', next: 'x' }] };
    expect(brief(check({ 'content/story/b1.json': b1 }))).toEqual(['error route-leak dlg.pro.mic.01']);
  });
  it('key không phải thoại được dùng xuôi tuyến, cấm khác tuyến', () => {
    const room = (scope: string) => ({ [`content/rooms/${scope}.json`]: { rooms: [{ id: `room.${scope}.x`, titleKey: 'room.b.x.title' }] } });
    const text = { 'locales/vi/content/story.b.json': { 'room.b.x.title': 'Kho băng' } };
    expect(brief(check({ ...text, ...room('b1') }))).toEqual([]);
    expect(brief(check({ ...text, ...room('a1') }))).toEqual(['error route-leak room.b.x.title']);
  });
  it('voiceId và manifest', () => {
    const story = proNode({ voiceId: 'an_mic_01' });
    expect(brief(check(story))).toEqual(['warning voice']);
    const manifest = (voices: unknown): Files => ({ ...story, 'audio/vi/manifest.json': { voices } });
    expect(brief(check(manifest([{ voiceId: 'an_mic_01', key: 'dlg.pro.mic.01' }])))).toEqual([]);
    expect(brief(check(manifest([{ voiceId: 'an_mic_01', key: 'dlg.pro.mic.02' }])))).toEqual(['error voice']);
    expect(brief(check(manifest([{ voiceId: 'other' }])))).toEqual(['error voice', 'warning voice']);
  });
});

describe('dòng lệnh', () => {
  const run = (root: string, ...args: string[]) => spawnSync(process.execPath, ['--import', 'tsx', resolve('tools/check-strings.ts'), '--root', root, ...args], { encoding: 'utf8' });
  it('thoát 0 khi sạch, 1 khi có lỗi, --json đọc được', () => {
    expect(run(makeRepo()).status).toBe(0);
    const bad = run(makeRepo({ ...CLEAN, ...dialogue('') }), '--json');
    expect(bad.status).toBe(1);
    expect((JSON.parse(bad.stdout) as { totals: { errors: number } }).totals.errors).toBe(1);
  });
});
