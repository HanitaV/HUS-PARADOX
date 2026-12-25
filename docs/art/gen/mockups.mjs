// Cùng một cảnh cho ba hướng: hành lang T1, An + Quang nấp sau nếp gấp, tia quét của PARADOX bị chắn.
import { Canvas } from './lib.mjs';
import { P1, P2, P3 } from './palette.mjs';
import { fighterFrame, enemyFrame, FW, FH } from './sprites.mjs';
import { corridor, fold, signal, hudFrame, HUD, FLOOR } from './scenes.mjs';

const SRC = [402, 86], FX = 250, FT = FLOOR - 74;       // nguồn tia, nếp gấp
const slope = (FT - SRC[1]) / (SRC[0] - FX);            // tia sát đỉnh nếp gấp
const hitX = SRC[0] - (FLOOR - SRC[1]) / slope;         // nơi tia chạm sàn phía sau nếp gấp
export const GEOM = { SRC, FX, FT, slope, hitX, rayAt: (x) => SRC[1] + slope * (SRC[0] - x) };
const beamOver = [SRC, [0, SRC[1] + (SRC[0]) * 0.17], [0, FLOOR], [hitX, FLOOR], [FX + 3, FT]];
const beamHit = [SRC, [FX + 3, FT], [FX + 14, FT + 16], [FX + 13, FLOOR], [330, FLOOR]];
const ANX = 206, QX = 160;
const CAST = [['quang', 'guard', QX], ['an', 'idle', ANX]];
const hudFill = (c, K) => { // máu mẫu
  const f = ([x, y, w, h], r, k) => { c.rect(x, y, w, h, K.empty); c.rect(x, y, Math.round(w * r), h, k); c.rect(x, y, Math.round(w * r), 1, K.hi); };
  const g = ([x, y, w, h], r, k) => { c.rect(480 - x - w, y, w, h, K.empty); c.rect(480 - x - Math.round(w * r), y, Math.round(w * r), h, k); c.rect(480 - x - Math.round(w * r), y, Math.round(w * r), 1, K.hi); };
  f(HUD.active, 0.78, K.a); f(HUD.reserve, 0.55, K.b); f(HUD.energy, 0.4, K.e); return g;
};
const portrait = (c, id, map) => { const f = fighterFrame(id, 'idle', 0); const [x, y, w, h] = HUD.portrait; c.blit(f, x + 2, y + 2, { sx: 23, sy: 16, w: w - 4, h: h - 4, map }); };

export function huong1() {
  const bg = corridor(2026), fx = new Canvas(480, 270, P1), ch = new Canvas(480, 270, P1), hud = new Canvas(480, 270, P1);
  fx.poly(beamOver, 'redL', 25); fx.poly(beamHit, 'redL', 50); fx.line(...SRC, FX + 3, FT, 'red', 2); fx.line(FX + 3, FT, hitX, FLOOR, 'red', 1, 3); fx.line(...SRC, 330, FLOOR, 'red'); fx.rect(268, FLOOR, 63, 2, 'red');
  for (let x = Math.ceil(hitX); x < FX - 14; x++) if (x % 4 < 2) fx.px(x, FLOOR + 2, 'cyan'); // vệt an toàn trên sàn
  for (const [, , x] of CAST) ch.poly([[x - 11, FLOOR], [x + 12, FLOOR], [x + 9, FLOOR + 4], [x - 8, FLOOR + 4]], 'mist', 50);
  fold(ch, FX, FLOOR); for (const [id, a, x] of CAST) ch.blit(fighterFrame(id, a, 0), x - FW / 2, FLOOR - FH);
  ch.blit(enemyFrame('enemy.tia_quet', 'attack', 2), SRC[0] - 16, SRC[1] - 21, { flip: true });
  hud.blit(signal('sig.zone'), SRC[0] - 8, SRC[1] - 40); hud.blit(signal('sig.safe'), 176, 166);
  hud.rect(0, 0, 200, 48, 'paper1'); hud.line(0, 48, 199, 48, 'mist', 1, 2); hud.line(200, 0, 200, 48, 'mist', 1, 2);
  hudFill(hud, { empty: 'haze', a: 'an', b: 'quang', e: 'slate', hi: 'paper1' }); portrait(hud, 'an'); hud.blit(hudFrame(), 0, 0, { w: 200 });
  return { pal: P1, layers: [['nen', bg], ['tia', fx], ['nhan_vat', ch], ['hud', hud]] };
}

export function huong2() {
  const M = { paper2: 'board1', paper3: 'board2', paper1: 'board2', haze: 'board0', mist: 'chalk3', slate: 'dust', night: 'void', ink: 'dust', ink2: 'dust', anL: 'chalk2', wood: 'wood' };
  const src = corridor(2026), bg = new Canvas(480, 270, P2), fx = new Canvas(480, 270, P2), ch = new Canvas(480, 270, P2), hud = new Canvas(480, 270, P2);
  bg.blit(src, 0, 0, { map: (k) => M[k] ?? 'dust' });
  for (let i = 0; i < 26; i++) { const x = (i * 97) % 470, y = 36 + (i * 53) % 130; bg.line(x, y, x + 14 + (i % 5) * 4, y + 5 + (i % 3) * 3, 'board2', 1, 2); } // vệt lau bảng
  bg.line(0, FLOOR, 479, FLOOR, 'chalk2', 1);
  fx.poly(beamOver, 'warn2', 50); fx.poly(beamHit, 'warn2'); fx.line(...SRC, FX + 3, FT, 'warn', 2); fx.line(FX + 3, FT, hitX, FLOOR, 'warn', 1, 3); fx.line(...SRC, 330, FLOOR, 'warn', 2);
  const S = { ink: 'void', ink2: 'cloth', slate: 'dust', haze: 'chalk2', paper1: 'chalk1', paper2: 'chalk2', paper3: 'chalk2', mist: 'chalk3', an: 'an', anL: 'chalk2', quang: 'quang', quangL: 'gold', red: 'warn', redL: 'warn', night: 'cloth', cyan: 'safe', amber: 'gold' };
  const map = (k) => S[k] ?? k; const t = new Canvas(480, 270, P2);
  fold(t, FX, FLOOR, 74, { a: 'chalk3', b: 'dust', line: 'void', crease: 'safe', dash: 'chalk2' }); for (const [id, a, x] of CAST) t.blit(fighterFrame(id, a, 0), x - FW / 2, FLOOR - FH, { map });
  t.blit(enemyFrame('enemy.tia_quet', 'attack', 2), SRC[0] - 16, SRC[1] - 21, { flip: true, map }); t.outline('chalk1'); ch.blit(t, 0, 0); // viền phấn ngoài
  hud.rect(0, 0, 200, 48, 'board0'); hud.line(0, 48, 200, 48, 'chalk3', 1, 2); hudFill(hud, { empty: 'board2', a: 'an', b: 'quang', e: 'chalk2', hi: 'chalk1' }); portrait(hud, 'an', map);
  hud.blit(hudFrame(P1), 0, 0, { w: 200, map: (k) => ({ ink: 'chalk1', paper1: 'dust', mist: 'chalk3' }[k]) });
  hud.blit(signal('sig.zone'), SRC[0] - 8, SRC[1] - 40, { map: (k) => (k === 'ink' ? 'chalk1' : map(k)) }); hud.blit(signal('sig.safe'), 176, 166, { map: (k) => (k === 'ink' ? 'chalk1' : map(k)) });
  return { pal: P2, layers: [['nen', bg], ['tia', fx], ['nhan_vat', ch], ['hud', hud]] };
}

export function huong3() {
  const src = corridor(2026), bg = new Canvas(480, 270, P3), fx = new Canvas(480, 270, P3), ch = new Canvas(480, 270, P3), hud = new Canvas(480, 270, P3);
  bg.rect(0, 0, 480, 270, 'stock');
  bg.blit(src, 0, 0, { map: (k, x, y) => ({ paper3: 'stock2', haze: (x + y) % 2 ? 'blue3' : 'stock2', mist: 'blue2', slate: 'blue2', night: (x % 3 === 0 && y % 3 === 0) ? 'blue2' : 'blue', ink: 'blue', ink2: 'blue', anL: 'stock' }[k] ?? null) });
  const halftone = (pts, k, n, r) => { const m = new Canvas(480, 270, P3); m.poly(pts, 'pink'); for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) if (m.get(x, y) && ((x + (Math.floor(y / n) % 2) * (n / 2)) % n) < r && y % n < r) fx.px(x, y, ['blue', 'blue2'].includes(bg.get(x, y)) ? 'over' : k); };
  halftone(beamOver, 'pink2', 4, 2); halftone(beamHit, 'pink', 4, 3); fx.line(...SRC, FX + 3, FT, 'pink', 2); fx.line(FX + 3, FT, hitX, FLOOR, 'pink', 1, 3); fx.line(...SRC, 330, FLOOR, 'pink');
  // lớp màu lệch (+2,+1) so với bản nét
  const C = { skin: 'pink2', skin2: 'pink', an: 'blue', anL: 'blue3', quang: 'pink', quangL: 'yellow', ink2: 'blue2', slate: 'blue2', haze: 'blue3', paper1: 'stock', paper2: 'stock', paper3: 'blue3', mist: 'blue2', red: 'pink', redL: 'pink2', cyan: 'yellow' };
  const t = new Canvas(480, 270, P1); fold(t, FX, FLOOR); for (const [id, a, x] of CAST) t.blit(fighterFrame(id, a, 0), x - FW / 2, FLOOR - FH); t.blit(enemyFrame('enemy.tia_quet', 'attack', 2), SRC[0] - 16, SRC[1] - 21, { flip: true });
  ch.blit(t, 0, 0, { map: () => 'stock' }); ch.blit(t, 2, 1, { map: (k) => C[k] ?? null }); ch.blit(t, 0, 0, { map: (k) => (k === 'ink' ? 'black' : null) });
  hud.rect(0, 0, 200, 48, 'stock'); hud.line(0, 48, 200, 48, 'blue2', 1, 2); hudFill(hud, { empty: 'blue3', a: 'blue', b: 'pink', e: 'yellow', hi: 'stock' }); portrait(hud, 'an', (k) => (k === 'ink' ? 'black' : C[k])); hud.blit(hudFrame(), 0, 0, { w: 200, map: (k) => ({ ink: 'black', paper1: 'stock', mist: 'blue2' }[k]) });
  const sm = (k) => ({ ink: 'black', cyan: 'yellow', red: 'pink', redL: 'pink2', paper1: 'stock' }[k]); hud.blit(signal('sig.zone'), SRC[0] - 8, SRC[1] - 40, { map: sm }); hud.blit(signal('sig.safe'), 176, 166, { map: sm });
  return { pal: P3, layers: [['nen', bg], ['tia', fx], ['nhan_vat', ch], ['hud', hud]] };
}
export const flat = ({ pal, layers }) => { const c = new Canvas(layers[0][1].w, layers[0][1].h, pal); for (const [, l] of layers) c.blit(l, 0, 0); return c; };
