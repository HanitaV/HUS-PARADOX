// node docs/art/gen/build.mjs  → sinh lại toàn bộ assets/ + assets/manifest.json + bảng vùng trong docs/art/03
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { savePng, saveSvg, out, gray, Canvas } from './lib.mjs';
import { P1, P2, P3, ROLES, ROLES2, ROLES3, ERA, eraPal } from './palette.mjs';
import * as S from './sprites.mjs';
import * as B from './scenes.mjs';
import * as M from './mockups.mjs';
import { WIRES, storyboard } from './wire.mjs';

const assets = [];
const add = (id, file, o) => assets.push({ id, file, alpha: 'none', pivot: null, facing: null, grid: null, fps: null, safeArea: null, status: 'concept', author: 'Claude, dựng bằng mã', source: 'docs/art/gen/build.mjs', license: 'nội bộ dự án, chưa quyết giấy phép phát hành', ...o });
const HARD = 'cứng 0/255';

// ── đấu sĩ
const F = JSON.parse(readFileSync(new URL('../../../content/combat/fighters.json', import.meta.url))).fighters;
export const RUN_TICKS = { an: 4, quang: 4, linh: 4, son: 5 };
for (const id of ['an', 'quang', 'linh', 'son']) {
  const { canvas, anims } = S.sheet(S.GRID.rows, S.GRID.cols, S.FW, S.FH, (a, i, p) => S.fighterFrame(id, a, i, p)); const f = F.find((x) => x.id === id), rt = RUN_TICKS[id];
  anims.idle.ticksPerFrame = 24; anims.run.ticksPerFrame = rt; anims.attack.phases = ['startup', 'active', 'recovery']; anims.attack.timing = 'theo EntityView.state, không theo FPS';
  savePng(`assets/sprites/${id}_sheet.png`, canvas);
  add(`spr.${id}`, `assets/sprites/${id}_sheet.png`, { width: canvas.w, height: canvas.h, alpha: HARD, defId: id, colorKey: f.colorKey, pivot: { x: S.PX, y: S.PY, note: 'giữa-đáy khung, trùng (giữa x, đáy y) của AABB' }, facing: 'right', mirrorable: true, grid: { frameW: S.FW, frameH: S.FH, cols: S.GRID.cols, rows: S.GRID.rows.length, spacing: 0, animations: anims }, fps: { idle: 2.5, run: 60 / rt }, safeArea: { x: S.PX - f.w / 2, y: S.PY - f.h, w: f.w, h: f.h, note: 'AABB sim trong khung; vũ khí được vượt ra ngoài' }, status: 'usable_placeholder' });
}
// ── quái, trùm
const E = JSON.parse(readFileSync(new URL('../../../content/combat/enemies.json', import.meta.url))).enemies;
for (const [id, d] of Object.entries(S.ENEMY)) {
  const { canvas, anims } = S.sheet(d.rows, d.cols, d.w, d.h, (a, i, p) => S.enemyFrame(id, a, i, p)), e = E[id], fly = !!e.fly; anims.attack.phases = ['startup', 'active', 'recovery']; if (anims.run) anims.run.ticksPerFrame = 8; anims.idle.ticksPerFrame = 24;
  savePng(`assets/sprites/${d.file}.png`, canvas);
  const px = d.w / 2, py = fly ? 16 : d.h;
  add(`spr.${id}`, `assets/sprites/${d.file}.png`, { width: canvas.w, height: canvas.h, alpha: HARD, defId: id, colorKey: e.colorKey, pivot: { x: px, y: py, note: fly ? 'tâm thân: đặt vào TÂM AABB (quái bay)' : 'giữa-đáy' }, facing: 'right', mirrorable: true, grid: { frameW: d.w, frameH: d.h, cols: d.cols, rows: d.rows.length, spacing: 0, animations: anims }, fps: { idle: 2.5, ...(anims.run ? { run: 7.5 } : {}) }, safeArea: fly ? { x: px - e.w / 2, y: py - e.h / 2, w: e.w, h: e.h } : { x: px - e.w / 2, y: py - e.h, w: e.w, h: e.h }, status: 'usable_placeholder' });
}
{ const d = S.BOSS, { canvas, anims } = S.sheet(d.rows, d.cols, d.w, d.h, S.bossFrame); anims.attack.phases = ['startup', 'active', 'recovery']; anims.idle.ticksPerFrame = 30; anims.phase2.ticksPerFrame = 20; savePng(`assets/sprites/${d.file}.png`, canvas); add('spr.boss.gt', `assets/sprites/${d.file}.png`, { width: canvas.w, height: canvas.h, alpha: HARD, defId: 'boss.gt', colorKey: 'c.boss.gt', pivot: { x: 64, y: 80, note: 'giữa-đáy' }, facing: 'right', mirrorable: true, grid: { frameW: d.w, frameH: d.h, cols: d.cols, rows: d.rows.length, spacing: 0, animations: anims }, fps: { idle: 2, phase2: 3 }, safeArea: { x: 47, y: 28, w: 34, h: 52, note: 'AABB 34×52; đường cong, chấm giới hạn và tiếp tuyến nằm ngoài AABB' }, status: 'usable_placeholder' }); }
// ── nền
for (const [id, c, era, tile] of [['t1_hanh_lang', B.corridor(2026), 2026, true], ['t1_hanh_lang_1995', B.corridor(1995), 1995, true], ['hamic', B.hamic(), 2026, false]]) { savePng(`assets/bg/${id}.png`, c, eraPal(era)); add(`bg.${id}`, `assets/bg/${id}.png`, { width: 480, height: 270, pivot: { x: 0, y: 0 }, tileX: tile, floorY: B.FLOOR, safeArea: { x: 0, y: 48, w: 480, h: 176, note: 'vùng chơi: dưới HUD, trên sàn' }, status: 'usable_placeholder', ...(era !== 2026 ? { note: 'không gian hư cấu, không phải chứng cứ lịch sử' } : {}) }); }
// ── HUD, tín hiệu
savePng('assets/ui/hud_frame.png', B.hudFrame());
const mir = ([x, y, w, h]) => ({ x: 480 - x - w, y, w, h }), rc = ([x, y, w, h]) => ({ x, y, w, h });
add('ui.hud_frame', 'assets/ui/hud_frame.png', { width: 480, height: 48, alpha: HARD, pivot: { x: 0, y: 0 }, status: 'usable_placeholder', safeArea: { x: 0, y: 0, w: 480, h: 48 }, slots: Object.fromEntries(Object.entries(B.HUD).filter(([, v]) => Array.isArray(v)).flatMap(([k, v]) => (k === 'timer' ? [['timer', rc(v)]] : [[`team0.${k}`, rc(v)], [`team1.${k}`, mir(v)]]))), note: 'Lòng ô trong suốt: engine vẽ máu bên dưới khung. slot *.name dành cho chữ DOM. Đội 1 rút máu từ trái sang phải (soi gương). Story chỉ vẽ nửa trái.' });
for (const id of Object.keys(B.SIGNALS)) { const f = `assets/signals/${id.replace('.', '_')}.png`; savePng(f, B.signal(id)); add(id, f, { width: 16, height: 16, alpha: HARD, pivot: { x: 8, y: 8 }, safeArea: { x: 0, y: 0, w: 16, h: 16 }, status: 'usable_placeholder' }); }
// ── ba hướng
const hs = [M.huong1(), M.huong2(), M.huong3()];
hs.forEach((h, i) => { saveSvg(`assets/mockups/huong_${i + 1}.svg`, h.layers, h.pal); add(`mock.huong_${i + 1}`, `assets/mockups/huong_${i + 1}.svg`, { width: 480, height: 270 }); });
saveSvg('assets/mockups/huong_chon_gray.svg', hs[0].layers, Object.fromEntries(Object.entries(P1).map(([k, v]) => [k, gray(v)]))); add('mock.huong_chon_gray', 'assets/mockups/huong_chon_gray.svg', { width: 480, height: 270, note: 'cùng hình học với huong_1.svg, chỉ đổi màu sang xám theo độ chói WCAG' });
// ── wireframe, sơ đồ khối, storyboard
for (const [id, w] of Object.entries(WIRES)) { saveSvg(`assets/mockups/${id}.svg`, w.layers, w.pal); add(`mock.${id}`, `assets/mockups/${id}.svg`, { width: 480, height: 270, note: `${w.title}. Lớp so_vung là số chú thích kỹ thuật, tắt đi khi dùng` }); }
{ const s = storyboard(); saveSvg('assets/mockups/storyboard_mep_giay.svg', s.layers, s.pal); add('mock.storyboard_mep_giay', 'assets/mockups/storyboard_mep_giay.svg', { width: 480, height: 270 }); }
// ── việc chờ vẽ (không có tệp)
const PEND = [...['an', 'quang', 'linh', 'son'].map((x) => [`final.${x}`, 'Sprite phát hành đủ frame, thay placeholder']), ['final.boss.gt', 'Trùm Giải tích đủ hai pha'], ['final.bg.t1', 'Hành lang T1 nhiều lớp cuộn'], ...['minh', 'vy', 'duong', 'lam', 'phong'].map((x) => [`spr.${x}`, 'Xem docs/art/02']), ...['thu', 'kien', 'ngu', 'tin', 'yen', 'duy', 'mai', 'chi', 'nhi', 'khoi', 'moc', 'loc', 'mien'].map((x) => [`spr.npc.${x}`, 'Xem docs/art/02']), ...['enemy.hang_phu', 'enemy.mau_lap', 'mini.tiep_tuyen', 'mini.khu_gauss', 'mini.thien_lech', 'boss.ds', 'boss.xs'].map((x) => [`spr.${x}`, 'Chưa dựng']), ['prop.ha_seat', 'Ghế trống và dây mic của Hà. Không có sprite người']];
for (const [id, note] of PEND) add(id, null, { alpha: HARD, status: 'prompt_pending', author: null, source: null, note });
writeFileSync(out('assets/manifest.json'), JSON.stringify({ version: 1, view: { w: 480, h: 270 }, tickHz: 60, direction: 'huong_1', textInTextures: false, statusValues: ['concept', 'usable_placeholder', 'prompt_pending'], assets }, null, 2) + '\n');
// bảng màu đề xuất cho content/art/palette.json (APP sở hữu tệp đó; đây chỉ là nguồn)
writeFileSync(out('assets/palette_huong_1.json'), JSON.stringify({ colors: P1, roles: ROLES, eraOverrides: ERA, colorKeys: { 'c.an': P1.an, 'c.quang': P1.quang, 'c.linh': P1.linh, 'c.son': P1.son, 'c.enemy.ban_nhap': P1.paper1, 'c.enemy.tia_quet': P1.slate, 'c.enemy.vi_phan': P1.paper1, 'c.boss.gt': P1.paper1 }, signalColors: { 'sig.strike': P1.red, 'sig.unblockable': P1.red, 'sig.parryable': P1.ink, 'sig.zone': P1.redL, 'sig.certain': P1.red, 'sig.probable': P1.ink, 'sig.safe': P1.cyan, 'sig.objective': P1.amber } }, null, 2) + '\n');

// ── chèn bảng vào tài liệu giữa các mốc <!-- X:id --> … <!-- /X -->
const inject = (file, fn) => { const f = out(file); if (!existsSync(f)) return; writeFileSync(f, readFileSync(f, 'utf8').replace(/<!-- (ZONES|PAL):(\w+) -->[\s\S]*?<!-- \/\1 -->/g, (_, k, id) => `<!-- ${k}:${id} -->\n${fn(k, id)}\n<!-- /${k} -->`)); };
const KIND = { text: 'chữ DOM', btn: 'nút', sel: 'nút đang chọn', img: 'hình', panel: 'khung', bar: 'thanh', mark: 'điểm' };
const palT = (p, r) => `| Tên | Hex | Vai trò |\n|---|---|---|\n${Object.entries(p).map(([k, v]) => `| \`${k}\` | \`${v}\` | ${r[k]} |`).join('\n')}`;
inject('docs/art/03_moi_truong_va_ui.md', (k, id) => { const w = WIRES[id]; if (!w) throw new Error('Không có wireframe ' + id); return `Tệp: \`assets/mockups/${id}.svg\`\n\n| Số | Loại | x, y, rộng, cao | Chú thích |\n|---|---|---|---|\n${w.zones.map((z) => `| ${z.n} | ${KIND[z.kind]} | ${z.kind === 'mark' ? '' : `${z.x}, ${z.y}, ${z.w}, ${z.h}`} | ${z.desc} |`).join('\n')}`; });
inject('docs/art/01_ba_huong_my_thuat.md', (k, id) => ({ P1: () => palT(P1, ROLES), P2: () => palT(P2, ROLES2), P3: () => palT(P3, ROLES3) })[id]());
console.log(`assets: ${assets.length} mục, ${assets.filter((a) => a.file).length} tệp`);
