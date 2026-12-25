import { px, R, save, anim } from './lib.mjs';
const LG = { c: 'rim', m: 'main', k: 'ink', d: 'main' };
const T = 90; // vòng 90 tick: ba nhịp cách nhau 36, 30, 24 tick (tối đa 2,5 nhịp/giây)
const HOOK = 'Vòng 90 tick, ba nhịp dồn dần (36, 30, 24 tick, luôn dưới 3 lần/giây). Khi nối vào game: tick = 90 - ticksLeft để nhịp cuối rơi đúng lúc đòn nổ.';
const sig = (id, note, parts, keys, step = 6) => save({ v: 1, key: `signal/${id}`, note: `${note} ${HOOK}`, size: [17, 17], anchor: [8, 8], flip: false, outline: true,
  palette: { ink: 'ink', rim: 'paper', main: id }, parts, anims: { base: anim({}, T, keys, { loop: true, step }) } });
const part = (id, z, rows, x = -7, y = -7, extra = {}) => ({ id, pivot: [0, 0], z, ...extra, shapes: px(rows, LG, x, y) });
/** Nhịp: mốc 0, 36, 66 là "đánh" (tư thế hit) giữ 12 tick rồi về nghỉ. */
const beats = (hit, rest) => [0, 36, 66].flatMap((t) => [[t, hit, 'step'], [t + 12, rest, 'step']]);

sig('sig.strike', 'Đòn thường: nêm nhọn đâm xuống một chấm (dấu chấm than). Nêm giật xuống theo nhịp.', [
  part('dot', 1, ['mmmm'.slice(1), 'mmm', 'mmm'], -1, 5),
  part('wedge', 2, [
    'ccccccccccc',
    'cmmmmmmmmmc',
    '.cmmmmmmmc.',
    '.cmmmmmmmc.',
    '..cmmmmmc..',
    '..cmmmmmc..',
    '...cmmmc...',
    '...cmmmc...',
    '....cmc....'], -5, -7)],
  beats({ wedge: { y: 1 } }, { wedge: { y: 0 }, dot: { y: 0 } }));

sig('sig.unblockable', 'Không đỡ được: dấu X dày, bốn mũi nhọn. Bốn nhánh thọc ra theo nhịp.', [
  part('big', 1, [
    'cccc.......cccc',
    'cmmmc.....cmmmc',
    'cmmmmc...cmmmmc',
    'cmmmmmc.cmmmmmc',
    '.cmmmmmcmmmmmc.',
    '..cmmmmmmmmmc..',
    '...cmmmmmmmc...',
    '....cmmmmmc....',
    '...cmmmmmmmc...',
    '..cmmmmmmmmmc..',
    '.cmmmmmcmmmmmc.',
    'cmmmmmc.cmmmmmc',
    'cmmmmc...cmmmmc',
    'cmmmc.....cmmmc',
    'cccc.......cccc']),
  part('small', 1, [
    'ccc.....ccc',
    'cmmc...cmmc',
    'cmmmc.cmmmc',
    '.cmmmcmmmc.',
    '..cmmmmmc..',
    '...cmmmc...',
    '..cmmmmmc..',
    '.cmmmcmmmc.',
    'cmmmc.cmmmc',
    'cmmc...cmmc',
    'ccc.....ccc'], -5, -5, { hidden: true })],
  beats({ big: { show: true }, small: { show: false } }, { big: { show: false }, small: { show: true } }));

const br = ['.cccc', 'ccmmc', 'cmmcc', 'cmmc.', 'cmmc.', 'cmmc.', 'cmmc.', 'cmmc.', 'cmmc.', 'cmmc.', 'cmmcc', 'ccmmc', '.cccc'];
sig('sig.parryable', 'Đỡ đúng lúc được: hai ngoặc khép vào một chấm. Khép hết là lúc đỡ.', [
  part('left', 1, br, -5, -6), part('right', 1, br.map((r) => [...r].reverse().join('')), 1, -6),
  part('dot', 2, ['.c.', 'cmc', '.c.'], -1, -1)],
  [[0, { left: { x: 0 }, right: { x: 0 } }, 'step'], [12, { left: { x: -2 }, right: { x: 2 } }, 'step'], [30, { left: { x: -1 }, right: { x: 1 } }, 'step'], [36, { left: { x: 0 }, right: { x: 0 } }, 'step'], [48, { left: { x: -2 }, right: { x: 2 } }, 'step'], [60, { left: { x: -1 }, right: { x: 1 } }, 'step'], [66, { left: { x: 0 }, right: { x: 0 } }, 'step'], [78, { left: { x: -2 }, right: { x: 2 } }, 'step'], [84, { left: { x: -1 }, right: { x: 1 } }, 'step']]);

sig('sig.zone', 'Vùng nguy hiểm kéo dài: tam giác đặc sọc chéo, ba cọc nhọn chọc lên từ sàn theo nhịp.', [
  part('tri', 2, [
    '.......c.......',
    '......cmc......',
    '.....cmmmc.....',
    '....cmkkmmc....',
    '...cmmmkkmmc...',
    '..cmkkmmkkmmc..',
    '.cmmmkkmmkkmmc.',
    'cmkkmmkkmmkkmmc',
    'ccccccccccccccc'], -7, -7),
  part('long', 1, ['mmm...mmm...mmm', 'mmm...mmm...mmm', 'mmm...mmm...mmm', 'ccc...ccc...ccc'], -7, 4),
  part('short', 1, ['mmm...mmm...mmm', 'ccc...ccc...ccc'], -7, 6, { hidden: true })],
  beats({ long: { show: true }, short: { show: false } }, { long: { show: false }, short: { show: true } }));

sig('sig.certain', 'Chắc chắn trúng: đĩa đặc bị bốn vạch ngắm kẹp chặt. Vạch khóa vào theo nhịp.', [
  part('disc', 3, [
    '..ccccc..',
    '.cmmmmmc.',
    'cmmmmmmmc',
    'cmmkkkmmc',
    'cmmkkkmmc',
    'cmmkkkmmc',
    'cmmmmmmmc',
    '.cmmmmmc.',
    '..ccccc..'], -4, -4),
  part('n', 2, ['mmm', 'mmm', 'mmm'], -1, -6), part('s', 2, ['mmm', 'mmm', 'mmm'], -1, 4), part('w', 2, ['mmm', 'mmm', 'mmm'], -6, -1), part('e', 2, ['mmm', 'mmm', 'mmm'], 4, -1)],
  beats({}, { n: { y: -1 }, s: { y: 1 }, w: { x: -1 }, e: { x: 1 } }));

// Thoi rỗng nét đứt dày 2 px: hai bộ đoạn thay nhau, ruột để trống thật.
const dia = (on) => { const rows = []; for (let y = -7; y <= 7; y++) { let r = ''; for (let x = -7; x <= 7; x++) { const d = Math.abs(x) + Math.abs(y); r += (d >= 5 && d <= 7) && on(Math.abs(x), Math.abs(y)) ? 'm' : '.'; } rows.push(r); } return rows; };
sig('sig.probable', 'Có thể trúng: thoi rỗng viền đứt, một chấm nhảy qua lại trong ruột: chưa chốt chỗ nào.', [
  part('a', 1, dia((x, y) => Math.min(x, y) <= 1 || (Math.abs(x - y) <= 1))), part('b', 1, dia((x, y) => Math.min(x, y) >= 1 && Math.abs(x - y) >= 2 || Math.min(x, y) === 2), -7, -7, { hidden: true }),
  part('pip', 2, ['cc', 'cc'], -2, -1)],
  beats({ a: { show: true }, b: { show: false }, pip: { x: 0 } }, { a: { show: false }, b: { show: true }, pip: { x: 3 } }));

sig('sig.safe', 'An toàn: mái giấy gấp che một chấm người đứng, ruột rỗng, một vạch nền. Chỉ thở rất chậm, không giục.', [
  part('roof', 2, [
    '......ccm......',
    '.....cccmm.....',
    '....ccc.mmm....',
    '...ccc...mmm...',
    '..ccc.....mmm..',
    '.ccc.......mmm.',
    'ccc.........mmm',
    'cc...........mm'], -7, -7),
  part('man', 1, ['mm', 'mm', 'mm'], -1, 0),
  part('base', 1, ['mmmmmmmmmmmmmmm', 'mmmmmmmmmmmmmmm'], -7, 5)],
  [[0, { roof: { y: 0 } }, 'step'], [45, { roof: { y: 1 } }, 'step']], 15);

sig('sig.objective', 'Mục tiêu cần giữ: cờ đuôi nheo trên cọc có đế. Cờ phất.', [
  part('pole', 1, ['cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc'], -5, -7),
  part('foot', 1, ['ccccccc', 'ccccccc'], -7, 6),
  part('f1', 2, ['kmmmmmm....', 'kmmmmmmmmm.', 'kmmmmmmmmm.', 'kmmmmmmmk..', 'kmmmmmmk...', 'kmmmmmmmm..', 'kmmmmmmmmm.', 'k...mmmmmm.'], -3, -6),
  part('f2', 2, ['k...mmmmmm.', 'kmmmmmmmmm.', 'kmmmmmmmm..', 'kmmmmmmk...', 'kmmmmmmmk..', 'kmmmmmmmmm.', 'kmmmmmmmmm.', 'kmmmmmm....'], -3, -6, { hidden: true })],
  [[0, { f1: { show: true }, f2: { show: false } }, 'step'], [30, { f1: { show: false }, f2: { show: true } }, 'step'], [60, { f1: { show: true }, f2: { show: false } }, 'step'], [75, { f1: { show: false }, f2: { show: true } }, 'step']], 15);
