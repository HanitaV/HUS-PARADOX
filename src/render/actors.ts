import type { Tone } from './palette';
import { beastMotion, drawBeast, isBeast } from './beasts';
import { drawProp, hasPropShape } from './props';
import { TERRAIN, terrainMoves } from './terrain';
import { khepCarry, khepHair, khepStrike, khepTorso, seam, type KhepCarry, type KhepHair, type KhepTorso } from './khep';
import { box, disc, limb, poly, ring, SKIN } from './shapes';
import { neverDrawn } from '../gfx/manifest';

type Ctx = CanvasRenderingContext2D;
export type Phase = 'idle' | 'run' | 'air' | 'guard' | 'dodge' | 'hit' | 'ko' | 'startup' | 'active' | 'recovery';
export interface Pose { phase: Phase; tick: number; /** EntityView.state nguyên bản. */ state?: string; /** EntityView.meter 0..1. */ meter?: number }

/** Đổi EntityView.state thành dáng vẽ. Trạng thái lạ → đứng yên. */
export function poseOf(state: string, tick: number): Pose {
  const m = /:(startup|active|recovery)$/.exec(state);
  if (m) return { phase: m[1] as Phase, tick };
  if (state.startsWith('cast:')) return { phase: 'startup', tick };
  if (state.startsWith('nhot:')) return { phase: 'hit', tick };
  if (/^(run|walk|move)$/.test(state)) return { phase: 'run', tick };
  if (/jump|fall|air/.test(state)) return { phase: 'air', tick };
  if (/guard|block/.test(state)) return { phase: 'guard', tick };
  if (/dodge|dash|tag/.test(state)) return { phase: 'dodge', tick };
  if (/hit|stun|stagger|knock|launch/.test(state)) return { phase: 'hit', tick };
  if (/ko|dead|down/.test(state)) return { phase: 'ko', tick };
  return { phase: 'idle', tick };
}

type Hair = 'bob' | 'pencil' | 'curly' | 'cap' | 'headset' | 'spiky' | 'goggles' | 'helmet' | 'tail' | 'brim' | 'hood' | 'scarf' | 'flat' | 'bun' | 'long' | 'cowlick' | 'perm' | 'kerchief' | 'bandana' | 'moto' | KhepHair;
type Torso = 'hoodie' | 'jacket' | 'cape' | 'coat' | 'block' | 'slim' | 'dress' | 'bag' | 'sweater' | 'overall' | 'club' | KhepTorso;
type Tool = 'ruler' | 'spring' | 'flask' | 'hammer' | 'compass' | 'branch' | 'pole' | 'net' | 'umbrella' | 'roll' | 'none';
/** Món nhận ra người ngoài lề: vẽ kèm hai tay, đè lên thân. */
type Carry = 'stools' | 'tiles' | 'knit' | 'book' | 'wrench' | 'keys' | 'meal' | 'search' | 'offer' | 'musicbox' | 'slips' | KhepCarry;
interface Look { hair: Hair; torso: Torso; tool: Tool; bulk: number; carry?: Carry; /** Độ dài chân; thiếu thì suy theo thân. */ legs?: number }

const LOOKS: Readonly<Record<string, Look>> = {
  // An là nữ (bible §0c): theo bản đã duyệt spikes/an_design: bob ngang cằm viền xanh, áo khoác CLB đỏ nẹp trắng, váy xếp ly, tất trắng, dải giấy can.
  an: { hair: 'bob', torso: 'club', tool: 'ruler', bulk: 0.88 },
  quang: { hair: 'spiky', torso: 'cape', tool: 'spring', bulk: 1.05 },
  linh: { hair: 'goggles', torso: 'coat', tool: 'flask', bulk: 0.95 },
  son: { hair: 'helmet', torso: 'block', tool: 'hammer', bulk: 1.45 },
  minh: { hair: 'flat', torso: 'slim', tool: 'compass', bulk: 0.75 },
  vy: { hair: 'tail', torso: 'dress', tool: 'branch', bulk: 0.95 },
  duong: { hair: 'brim', torso: 'jacket', tool: 'pole', bulk: 1 },
  lam: { hair: 'hood', torso: 'bag', tool: 'net', bulk: 1.15 },
  phong: { hair: 'scarf', torso: 'slim', tool: 'umbrella', bulk: 0.9 },
  thu: { hair: 'pencil', torso: 'coat', tool: 'none', bulk: 0.95 },
  kien: { hair: 'headset', torso: 'jacket', tool: 'none', bulk: 1 },
  ngu: { hair: 'curly', torso: 'slim', tool: 'none', bulk: 0.95 },
  giang: { hair: 'goggles', torso: 'jacket', tool: 'hammer', bulk: 1.15 }, // Giang (HUST): mặt nạ hàn lật lên trán, dụng cụ to
  tin: { hair: 'flat', torso: 'slim', tool: 'none', bulk: 0.95 },
  yen: { hair: 'bun', torso: 'dress', tool: 'none', bulk: 1 },
  duy: { hair: 'flat', torso: 'coat', tool: 'none', bulk: 0.9 },
  mai: { hair: 'tail', torso: 'jacket', tool: 'none', bulk: 0.85 },
  chi: { hair: 'long', torso: 'jacket', tool: 'none', bulk: 0.85 },
  nhi: { hair: 'curly', torso: 'dress', tool: 'none', bulk: 0.9 },
  khoi: { hair: 'spiky', torso: 'coat', tool: 'none', bulk: 1.05 },
  moc: { hair: 'cap', torso: 'bag', tool: 'none', bulk: 1 },
  unknown: { hair: 'hood', torso: 'coat', tool: 'none', bulk: 1 },
  last_seat: { hair: 'hood', torso: 'slim', tool: 'none', bulk: 0.95 },
  'npc.nguoi_di_theo': { hair: 'cap', torso: 'bag', tool: 'none', bulk: 0.9 },
  // Đạt: áo nỉ quá cỡ phồng bụng vì nháp, tay áo trùm bàn tay, chỏm tóc vểnh, dép lê; tập đề gác hờ trên vai.
  dat: { hair: 'cowlick', torso: 'sweater', tool: 'roll', bulk: 1 },
  // Người ngoài lề: cá tính trước. Mận đi gom ghế, Nhàn quỳ đếm gạch, Phượng đan không nghỉ, Oanh ôm sách ngượng, Bích lau dầu, Thịnh rơi chìa, Tiệp nhìn đồng hồ, Hân luôn tìm đồ.
  man: { hair: 'perm', torso: 'dress', tool: 'none', bulk: 1.2, carry: 'stools' },
  nhan: { hair: 'kerchief', torso: 'overall', tool: 'none', bulk: 1.05, carry: 'tiles' },
  phuong: { hair: 'bun', torso: 'coat', tool: 'none', bulk: 0.95, carry: 'knit' },
  oanh: { hair: 'long', torso: 'slim', tool: 'none', bulk: 0.9, carry: 'book' },
  bich: { hair: 'bandana', torso: 'overall', tool: 'none', bulk: 1.15, carry: 'wrench' },
  thinh: { hair: 'cap', torso: 'jacket', tool: 'none', bulk: 1.12, carry: 'keys' },
  tiep: { hair: 'moto', torso: 'slim', tool: 'none', bulk: 1, carry: 'meal' },
  han: { hair: 'tail', torso: 'hoodie', tool: 'none', bulk: 0.9, carry: 'search' },
  // Nhà Khép (docs/design/antagonists.md §5.3): Trác nghiêng về người nghe, chìa tờ có ô trống; Quyên ôm hộp có khe sáng; Tùng lọt thỏm sau chồng phiếu.
  trac: { hair: 'flat', torso: 'coat', tool: 'none', bulk: 0.86, carry: 'offer' },
  quyen: { hair: 'long', torso: 'slim', tool: 'none', bulk: 0.98, carry: 'musicbox' },
  tung: { hair: 'cap', torso: 'hoodie', tool: 'none', bulk: 1.12, carry: 'slips' },
  // Lựu dáng cong, tóc cài đầy bút, luôn đang ký; Lãng dài gầy, đeo găng lau; Huân thẳng như thước; Cẩm thấp tròn trong áo choàng, chìa danh thiếp.
  luu: { hair: 'pens', torso: 'apron', tool: 'none', bulk: 0.95, carry: 'sign' },
  lang: { hair: 'crop', torso: 'lean', tool: 'none', bulk: 0.72, carry: 'wipe', legs: 16 },
  huan: { hair: 'part', torso: 'vest', tool: 'none', bulk: 0.9, carry: 'stamps' },
  cam: { hair: 'lowbun', torso: 'cloak', tool: 'none', bulk: 1.1, carry: 'card', legs: 8 },
  loc: { hair: 'flat', torso: 'coat', tool: 'none', bulk: 1.05 },
  mien: { hair: 'long', torso: 'dress', tool: 'none', bulk: 0.9 },
};
/** Màu của An, áo cùng màu với rig (tools/gfx/an-d.mjs). */
const AN = { red: '#c9304d', redDark: '#861a34', redLight: '#f4705a', cream: '#fbf6ea', creamDark: '#cfc7b4', skirt: '#34407e', skirtLight: '#5c6cc0', hair: '#4a2530', hairLight: '#8a4638', skin: '#f6d2ae', skinDark: '#dba380', blush: '#ee8f7c', eye: '#2a1420', pencil: '#f2b63c', paper: '#f3ead7', paperDark: '#d8cbb0', steel: '#e6ecf3', steelDark: '#8e9bb3' } as const;
const HAIRS: Hair[] = ['flat', 'bun', 'long', 'tail', 'hood', 'spiky', 'brim'];
const TORSOS: Torso[] = ['jacket', 'coat', 'slim', 'dress', 'bag'];

function lookOf(id: string): Look {
  const known = LOOKS[id];
  if (known) return known;
  let n = 7;
  for (let i = 0; i < id.length; i++) n = (n * 31 + id.charCodeAt(i)) >>> 0;
  return {
    hair: HAIRS[n % HAIRS.length] as Hair, torso: TORSOS[(n >> 4) % TORSOS.length] as Torso,
    tool: 'none', bulk: 0.85 + ((n >> 8) % 5) * 0.08,
  };
}

/** Vũ khí vẽ từ tay (0,0) hướng +x, đơn vị theo chiều cao người = 40. */
function tool(c: Ctx, kind: Tool, [, dark, acc]: Tone): void {
  switch (kind) {
    case 'ruler': box(c, acc, 0, -1.5, 22, 3); box(c, dark, 17, -8, 3, 16); break;
    case 'spring': for (let i = 0; i < 5; i++) ring(c, i % 2 ? dark : acc, 2 + i * 4, 0, 3.4, 1.6); break;
    case 'flask': poly(c, acc, 2, -3, 8, -3, 14, 7, -2, 7); box(c, dark, 3, -8, 4, 5); break;
    case 'hammer': box(c, dark, 0, -1.5, 18, 3); box(c, acc, 14, -9, 9, 18); break;
    case 'compass': poly(c, acc, 0, -1, 24, -6, 24, -4, 0, 1); poly(c, dark, 0, -1, 22, 7, 21, 9, 0, 1); break;
    case 'branch': box(c, dark, 0, -1, 20, 2); disc(c, acc, 9, -4, 3); disc(c, acc, 16, 3, 3); disc(c, acc, 21, -2, 3.4); break;
    case 'pole': box(c, dark, -12, -1.2, 42, 2.4); poly(c, acc, 22, -1, 22, -11, 32, -6); break;
    case 'net': box(c, dark, 0, -1, 14, 2); ring(c, acc, 21, 0, 7, 2); break;
    case 'umbrella': box(c, dark, 0, -1, 14, 2); poly(c, acc, 13, -13, 22, -6, 24, 0, 22, 6, 13, 13); break;
    case 'roll': box(c, acc, 0, -2.6, 15, 5.2); box(c, dark, 5, -2.6, 1.6, 5.2); disc(c, '#fff6d8', 15, 0, 2.6); disc(c, dark, 15, 0, 1.1); break;
    case 'none': break;
  }
}

/** Ghế nhựa thấp, gốc ở giữa mặt ghế. */
function stool(c: Ctx, color: string, dark: string, x: number, y: number): void {
  poly(c, color, x - 7, y + 9, x - 5, y, x + 5, y, x + 7, y + 9, x + 4.5, y + 9, x + 3, y + 4, x - 3, y + 4, x - 4.5, y + 9);
  box(c, dark, x - 6.5, y - 1.4, 13, 2);
}

/** Hai tay và món đồ của người ngoài lề. Gốc ở hông, floor = khoảng cách từ hông xuống sàn. */
function carry(c: Ctx, kind: Carry, [main, dark, acc]: Tone, floor: number, b: number, sway: number): void {
  switch (kind) {
    case 'stools': // ba ghế nhựa chồng trên tay, chân ghế buộc sợi len đỏ thò xuống
      for (let i = 0; i < 3; i++) stool(c, i % 2 ? '#d8e2e6' : '#8fb4c4', '#55707e', 14, -5 - i * 6);
      limb(c, main, 4, -4 * b, -11, 4, -2, 12, 2); disc(c, SKIN, 13, 2, 2.2);
      limb(c, acc, 1.8, 19, 2, 21, 5, 18 + sway, floor - 1);
      break;
    case 'tiles': // chồng gạch và búa cao su, một ngón trỏ chỉ xuống viên đang đếm
      for (let i = 0; i < 4; i++) box(c, i % 2 ? acc : '#b9b2a4', 13 + (i === 3 ? 2 : 0), floor - 3 - i * 3, 13, 2.4);
      limb(c, main, 3.6, 3 * b, -10, 9, -5, 13, floor - 16); disc(c, SKIN, 13, floor - 15, 2);
      limb(c, main, 3.6, -4 * b, -10, -9, -3); limb(c, '#8a6a3f', 2, -9, -4, -13, 5); box(c, dark, -18, 4, 9, 5);
      break;
    case 'knit': // khăn sọc dài chấm đất, hai kim chéo, cuộn len
      limb(c, main, 3.6, -4 * b, -11, 2, -4, 7, -6); limb(c, main, 3.6, 4 * b, -11, 9, -7);
      for (let i = 0; i < 6; i++) box(c, i % 2 ? '#fff3dc' : acc, 5 + (i > 3 ? sway : 0), -5 + i * 3, 7, 3);
      limb(c, '#f2f5f7', 1.3, 3, -11, 14, -3); limb(c, '#f2f5f7', 1.3, 14, -11, 4, -3);
      disc(c, acc, 15, floor - 3.4, 3.6); limb(c, acc, 1, 11, -3, 15, floor - 5);
      break;
    case 'book': // sách ôm sát ngực bằng cả hai tay
      box(c, acc, -1, -12, 10, 12); box(c, '#fff6e0', 7.6, -11, 1.8, 10); box(c, dark, 1, -9, 4.6, 2);
      limb(c, main, 3.2, -4 * b, -12, -2, -4, 6, -4); limb(c, main, 3.2, 4 * b, -13, 9.5, -8, 3, -7.5); disc(c, SKIN, 6, -4, 1.8); disc(c, SKIN, 3, -7.5, 1.8);
      break;
    case 'wrench': // cờ lê to vác vai, giẻ dầu ở tay kia, túi đồ nghề
      c.save(); c.translate(-3, -13); c.rotate(-2.2); box(c, '#c4ccd8', -3, -1.6, 19, 3.2); ring(c, '#c4ccd8', 19, 0, 4, 3, 0.7, Math.PI * 2 - 0.7); c.restore();
      limb(c, SKIN, 3.4, 2, -12, 6, -6, 1, -8); limb(c, SKIN, 3.4, 5 * b, -11, 11, -4);
      poly(c, acc, 9, -5, 15, -4, 14 + sway, 5, 11, 2, 8 + sway, 5);
      box(c, dark, -9 * b, -1, 6, 6); break;
    case 'keys': // vòng chìa to lủng lẳng, đèn pin
      limb(c, main, 4, 4 * b, -11, 9, -6, 13, -9); disc(c, SKIN, 13, -9, 2);
      ring(c, acc, 14, -4, 4, 1.5);
      for (const [x, y] of [[10, 0], [13.4, 2], [17, 0]] as const) { box(c, acc, x + sway * 0.6, y, 1.6, 6); box(c, acc, x + sway * 0.6, y + 4, 3, 1.6); }
      limb(c, main, 4, -5 * b, -11, -9, -3); box(c, '#dce5e2', -12, -4, 4, 8);
      break;
    case 'meal': // thùng giao đồ vuông sau lưng to hơn người, tay giơ đồng hồ lên xem
      box(c, dark, -23, -23, 18, 19); box(c, acc, -22, -22, 16, 17); box(c, dark, -23, -17, 18, 2); box(c, '#fff6e0', -17, -13, 6, 4);
      limb(c, main, 3.6, 3 * b, -12, 10, -8, 9, -14); disc(c, SKIN, 9, -15, 2); box(c, '#fff6e0', 7.4, -13, 3.6, 2.6);
      break;
    case 'offer': // áo khoác mở, tay luôn chìa tờ giấy có ô trống; dấu hai mảnh khít trên ngực
      poly(c, '#e8e2ea', -0.6, -14, 3, -14, 2.4, 0, 0, 0); box(c, '#4a4350', 0, -0.5, 3, 7);
      seam(c, acc, dark, -5, -9, 4.8);
      limb(c, main, 3.6, 3 * b, -12, 9, -8, 15, -9); disc(c, SKIN, 16, -9, 2);
      poly(c, '#fff6e0', 16, -17, 26, -16, 25, -4, 15, -5); poly(c, dark, 18, -12, 23.4, -11.5, 23, -7.4, 17.6, -7.8); poly(c, '#fff6e0', 19, -11, 22.4, -10.7, 22.1, -8.4, 18.7, -8.7);
      break;
    case 'musicbox': // khăn quàng rộng, hộp gỗ vuông ôm trước bụng, khe hộp hắt sáng
      box(c, '#8a6a3f', 1, -9, 14, 11); box(c, '#5b4130', 1, -9, 14, 2); box(c, '#fff6d8', 4, -5, 8, 1.8);
      limb(c, dark, 3.2, -4 * b, -11, -1, -1, 6, 1); limb(c, dark, 3.2, 4 * b, -12, 12, -10); disc(c, SKIN, 7, 1, 1.8); disc(c, SKIN, 12, -10, 1.8);
      poly(c, main, -9, -13, -6, -17, 7, -17, 9, -12, 3, -9.5, -6, -9.5); poly(c, main, -9, -13, -4, -11, -6, 3 + sway, -11, 2 + sway); poly(c, acc, -10.7, 0 + sway, -5.8, 1 + sway, -6, 3 + sway, -11, 2 + sway); seam(c, acc, dark, -5, -16, 4.8);
      break;
    case 'slips': // chồng phiếu cao tới cằm che nửa mặt, băng tay hồng mận
      for (let i = 0; i < 8; i++) box(c, i % 2 ? '#fff6e0' : '#d8cba6', 5 + (i % 3 === 1 ? 1 : 0) + (i > 5 ? sway * 0.4 : 0), -1 - i * 2.4, 10, 2.4);
      limb(c, main, 3.8, -3 * b, -11, 1, -2, 9, 2); limb(c, main, 3.8, 3 * b, -11, 6, -4, 12, 2); disc(c, SKIN, 12, 2, 2);
      box(c, acc, -4.4, -9, 6.4, 5.6); seam(c, '#f0d3e6', '#6e2f5c', -3.6, -8.6, 4.8);
      break;
    case 'sign': case 'wipe': case 'stamps': case 'card': khepCarry(c, kind, [main, dark, acc], sway); break;
    case 'search': // túi vải mở toang lòi đồ, tay che trán nhìn quanh
      limb(c, dark, 1.6, -3, -14, 8, 0);
      box(c, '#d8cba6', 3, 0, 12, 10); box(c, '#857a5c', 3, 0, 12, 1.8); poly(c, acc, 5, 0, 4, -6, 8, -5, 9, 0); box(c, '#fff6e0', 10, -4, 3, 4);
      limb(c, main, 3.4, 3 * b, -12, 11, -15, 7, -22); limb(c, SKIN, 2.2, 4, -22.5, 9, -22.5);
      break;
  }
}

/** Tay áo của Đạt: rộng, trùm kín bàn tay; ra đòn thì tuột lên lộ bàn tay. Đứng yên thì gác tập đề lên vai. */
function sleeve(c: Ctx, phase: Phase, aim: number, tone: Tone, armed: boolean): void {
  const [main, dark] = tone;
  const out = phase === 'active' || phase === 'startup';
  poly(c, dark, -5, -12, -2.4, -11, -4.6, 1, -8.4, 0.4); // tay sau buông, ống thừa
  poly(c, main, -8.4, 0, -4.8, 0.6, -5, 3.6, -8.8, 3);
  c.save();
  c.translate(4, -10);
  const rest = phase === 'idle' || phase === 'run';
  if (rest) { poly(c, main, -2, -3, 4, -2, 6.4, 4, 1, 6); poly(c, dark, -2, -3, 1, 6, -0.4, 5, -3, -2); poly(c, main, 1, 6, 6.4, 4, 4.6, -4, 0.6, -3.4); poly(c, dark, 4.6, -4, 0.6, -3.4, 0, -6, 4.2, -6.2); c.restore(); return; } // gập khuỷu, tay áo trùm giữ tập đề trên vai
  c.rotate(aim);
  poly(c, dark, -1, -3, 8, -3.4, 8, 3.4, -1, 3);
  poly(c, main, 0, -2.2, 8, -2.8, 8, 2.8, 0, 2.2);
  if (out) { box(c, SKIN, 8, -1.6, 4, 3.2); c.translate(11, 0); } else { poly(c, dark, 8, -2.8, 11, -2, 10.4, 3.6, 8, 2.8); c.translate(8, 0); }
  if (armed && !rest) { c.rotate(phase === 'guard' ? 0.6 : 0); tool(c, 'roll', tone); }
  c.restore();
}

/** Người: gốc tọa độ ở chân, hướng phải, cao h. */
function human(c: Ctx, id: string, pose: Pose, h: number, tone: Tone, armed: boolean): void {
  const look = lookOf(id);
  const [main, dark, acc] = tone;
  c.scale(h / 40, h / 40);
  const { phase, tick } = pose;
  const step = phase === 'run' ? Math.sin(tick * 0.38) : 0;
  const bob = phase === 'idle' ? Math.sin(tick * 0.06) * 0.6 : Math.abs(step) * 1.2;
  const lean = { idle: 0, run: 0.12, air: 0.05, guard: -0.1, dodge: 0.42, hit: -0.4, ko: 0, startup: -0.24, active: 0.24, recovery: 0.12 }[phase];
  const crouch = phase === 'guard' || phase === 'dodge' ? 4 : phase === 'startup' ? 2 : 0;
  const sits = phase === 'ko' && look.torso === 'sweater';
  if (sits) { // Đạt hết pin: ngồi phịch, giấy trải quanh, không ngã sấp
    for (const [x, y] of [[-15, -2], [-8, -1], [12, -2], [19, -1]] as const) poly(c, acc, x - 4, y, x - 2, y - 2, x + 4, y - 1, x + 2, y + 1);
    c.translate(0, 9);
  } else if (phase === 'ko') {
    c.translate(-14, -5);
    c.rotate(Math.PI / 2 - 0.06);
    c.translate(0, 14);
  }
  const b = look.bulk;
  const legs = look.legs ?? (look.torso === 'dress' ? 9 : look.carry === 'tiles' ? 7 : look.torso === 'sweater' ? 11 : 13);
  const hip = -legs + crouch;
  const spread = phase === 'active' ? 6 : phase === 'air' ? 4 : 2.4 * b;
  // Chân
  c.save();
  c.lineWidth = 3.4 * Math.min(b, 1.25);
  c.strokeStyle = dark;
  c.beginPath();
  const lift = phase === 'air' ? -5 : 0;
  if (sits) { c.moveTo(0, hip); c.lineTo(8, hip); c.lineTo(14, hip + 1); }
  else if (look.carry === 'tiles') { c.moveTo(-1, hip); c.lineTo(-9, -1.6); c.lineTo(-2, -1.6); c.moveTo(2, hip); c.lineTo(9, hip + 1); c.lineTo(8, -1); } // quỳ một gối
  else if (look.torso === 'sweater') { // quần nỉ ghi, chân sau tối hơn, dép lê
    c.stroke(); c.lineWidth = 3;
    limb(c, '#6f7787', 3, -1.6, hip, -spread - step * 5, -2 + lift - Math.max(0, step) * 3);
    box(c, '#c9d2d8', -spread - step * 5 - 2, -2 + lift - Math.max(0, step) * 3, 5.6, 2);
    limb(c, '#a3acba', 3, 1.8, hip, spread + 0.8 + step * 5, -2 + lift / 2 - Math.max(0, -step) * 3);
    box(c, '#f2f5f7', spread - 1.2 + step * 5, -2 + lift / 2 - Math.max(0, -step) * 3, 6, 2);
    c.beginPath();
  } else if (look.torso === 'club') { // An: đùi da, tất trắng cao, giày đỏ đế trắng; chân sau tối hơn
    c.stroke();
    for (const [x0, x1, y1, thigh, sock] of [[-1.6, -spread - step * 5, -2 + lift - Math.max(0, step) * 3, AN.skinDark, AN.creamDark], [1.6, spread + step * 5, -2 + lift / 2 - Math.max(0, -step) * 3, AN.skin, AN.cream]] as const) {
      const [kx, ky] = [x0 + (x1 - x0) * 0.45, hip + (y1 - hip) * 0.45];
      limb(c, thigh, 2.8, x0, hip, kx, ky); limb(c, sock, 2.8, kx, ky, x1, y1);
      box(c, AN.red, x1 - 2.2, y1 - 0.8, 5.4, 1.6); box(c, AN.cream, x1 - 2.2, y1 + 0.8, 5.4, 1.2);
    }
    c.beginPath();
  } else {
  c.moveTo(-1.5 * b, hip); c.lineTo(-spread - step * 5, -1 + lift - Math.max(0, step) * 3);
  c.moveTo(1.5 * b, hip); c.lineTo(spread + step * 5, -1 + lift / 2 - Math.max(0, -step) * 3);
  }
  c.stroke();
  c.restore();
  c.translate(0, hip - bob);
  c.rotate(look.carry === 'offer' ? 0.1 : lean);
  // Thân
  switch (look.torso) {
    case 'hoodie': // vai hẹp, thân suông, gấu áo xòe nhẹ, mũ áo sau gáy, balô nhỏ
      box(c, dark, -9 * b, -12, 4.4, 9);
      poly(c, main, -6.4 * b, 3, 6.4 * b, 3, 4.6 * b, -14, -4.6 * b, -14);
      poly(c, dark, -5.4 * b, -11, -6 * b, -15, 0.5, -14.6);
      box(c, dark, -6 * b, 1.6, 12 * b, 1.4);
      box(c, acc, 0.6, -13, 1.2, 6); box(c, acc, 3, -13, 1.2, 4);
      break;
    case 'club': { // dải giấy can bay sau gáy, váy xếp ly, áo khoác đỏ nẹp trắng
      const wave = phase === 'idle' ? Math.sin(tick * 0.06) * 0.8 : step * 2;
      const low = phase === 'idle' || phase === 'guard' ? 9 : 2;
      limb(c, AN.paper, 3, -3, -12.5, -9, -12.5 + low * 0.5 + wave); limb(c, AN.paperDark, 3, -9, -12.5 + low * 0.5 + wave, -15, -12.5 + low - wave);
      poly(c, AN.skirt, -4.6, -4, 4.6, -4, 6.4, 2.4, -6.4, 2.4); box(c, AN.skirtLight, -6.2, 1.2, 12.4, 1.2);
      for (const x of [-3, 0, 3]) box(c, AN.skirtLight, x, -2.4, 1, 3.6);
      box(c, AN.red, -5, -14, 10, 11); box(c, AN.redDark, -5, -14, 2.6, 11); box(c, AN.redLight, 0.8, -13, 1.2, 9); box(c, AN.cream, 2, -14, 1.4, 11); box(c, AN.cream, -5, -4.2, 10, 1.4);
      break;
    }
    case 'jacket': poly(c, main, -5 * b, 1, 5 * b, 1, 6 * b, -14, -6 * b, -14); box(c, dark, -10 * b, -13, 5, 11); box(c, acc, 1, -14, 2, 14); break;
    case 'cape': poly(c, acc, -3, -14, -14 - step * 2, 4, -3, 2); poly(c, main, -5 * b, 1, 5 * b, 1, 7 * b, -14, -7 * b, -14); break;
    case 'coat': poly(c, main, -8 * b, 6, 8 * b, 6, 5 * b, -14, -5 * b, -14); box(c, dark, -0.7, -10, 1.4, 16); break;
    case 'block': box(c, main, -7 * b, -15, 14 * b, 16); box(c, dark, -7 * b, -5, 14 * b, 3); break;
    case 'slim': box(c, main, -4 * b, -15, 8 * b, 16); box(c, acc, -4 * b, -15, 8 * b, 3); break;
    case 'dress': poly(c, main, -9 * b, 3, 9 * b, 3, 4 * b, -14, -4 * b, -14); if (look.carry !== 'stools') box(c, acc, -4 * b, -6, 8 * b, 2); break;
    case 'bag': poly(c, main, -6 * b, 1, 6 * b, 1, 6 * b, -14, -6 * b, -14); disc(c, dark, -8 * b, -5, 7); break;
    case 'sweater': // vai xuôi, bụng nhô về trước vì xấp nháp, mép giấy thò ở gấu và cổ
      poly(c, acc, 3, 1, 12, -1, 10, 4, 6, 2.6, 4, 5);
      poly(c, main, -5, 1.6, -6.4, -6, -5, -13, 4, -14, 7.6, -10.4, 11.4, -5, 10.6, -0.6, 6, 2.4);
      poly(c, dark, -5, 1.6, -6.4, -6, -5, -13, -3.4, -13, -4, -4, -2, 1.8);
      poly(c, dark, -5, 0.6, 9.6, 0.4, 6.4, 2.8, -5, 2.4);
      box(c, acc, 5, -13, 4, 3); box(c, '#f2f5f7', 1.4, -10, 2, 4.4);
      break;
    case 'apron': case 'lean': case 'vest': case 'cloak': khepTorso(c, look.torso, tone); break;
    case 'overall': // yếm lao động, tay áo xắn
      poly(c, '#e8dcc6', -6 * b, 0, 6 * b, 0, 5.4 * b, -14, -5.4 * b, -14);
      box(c, main, -5 * b, -8, 10 * b, 10); box(c, main, -4 * b, -14, 2.4, 7); box(c, main, 2.4 * b, -14, 2.4, 7); box(c, dark, -1, -5, 5, 4);
      break;
  }
  if (armed && look.tool === 'roll' && (phase === 'idle' || phase === 'run')) { // tập đề gác vai, nằm sau đầu
    c.save(); c.translate(6, -14); c.rotate(-2.72); c.scale(1.35, 1); tool(c, 'roll', tone); c.restore();
  }
  // Đầu
  c.save();
  c.translate(look.carry === 'book' ? 2 : 1, look.carry === 'book' ? -18 : -19);
  if (look.carry === 'book') c.rotate(0.18); // cúi mặt vì ngượng
  const skin = '#e9c39b';
  box(c, skin, -4, -4.5, 8, 9);
  box(c, '#1b1b24', 2, -1, 1.6, 2.4);
  const hair = id === 'thinh' ? '#b9bcc4' : '#2a2430'; // bác Thịnh ngoài sáu mươi
  switch (look.hair) {
    case 'bob': // An: mặt sáng, hai chấm mắt, má hồng; bob ngang cằm, viền xanh trên đỉnh, bút chì cài tóc
      box(c, AN.skin, -5, -5, 11, 9.6); box(c, AN.skin, 5.6, -0.4, 1.4, 2.4);
      box(c, AN.eye, 0.6, -1.4, 1.5, 2.8); box(c, AN.eye, 4, -1.4, 1.5, 2.8); box(c, AN.blush, -2, 1.6, 2.4, 1.4);
      box(c, AN.hair, -6, -8, 12.4, 5); box(c, AN.hair, -7.4, -6.4, 5, 10.8); box(c, AN.hair, 5.4, -6.4, 1.6, 4.6); box(c, AN.hair, -8.4, 2, 2, 2.4);
      box(c, AN.hairLight, -2.6, -5.8, 5.4, 1.3); box(c, AN.hairLight, -6, -2, 1.3, 4); box(c, AN.skirtLight, -4, -9, 9, 1.4);
      limb(c, AN.pencil, 1.5, -2.6, -5.4, -7.6, -10.4); box(c, AN.paper, -8.8, -11.6, 1.6, 1.6);
      break;
    case 'pencil': box(c, hair, -5, -7, 10, 4); disc(c, hair, -5.5, -4, 4); c.save(); c.translate(-6, -5); c.rotate(-0.7); box(c, acc, -5, -0.7, 11, 1.4); c.restore(); break;
    case 'curly': for (const [x, y] of [[-5, 0], [-6, -4], [-3, -7], [1, -8], [4, -6]] as const) disc(c, hair, x, y, 3.2); break;
    case 'cap': box(c, hair, -5, -4, 4, 6); poly(c, look.carry === 'slips' ? acc : main, -6, -4, -5, -9, 4, -9, 6, -5, 11, -4, 11, -3, -6, -3); break;
    case 'headset': box(c, hair, -5, -6.5, 10, 4); ring(c, acc, 0, -1, 6, 1.6, Math.PI, Math.PI * 2); box(c, acc, -3, -2, 4, 5); break;
    case 'spiky': poly(c, hair, -6, -1, -9, -7, -5, -6, -5, -13, -1, -7, 3, -13, 4, -6, 8, -7, 5, -2); break;
    case 'goggles': box(c, hair, -6, -7, 12, 5); box(c, hair, -6, -4, 3, 10); box(c, acc, -1, -3, 7, 4); break;
    case 'helmet': poly(c, acc, -7, -2, -5, -8, 3, -9, 6, -5, 10, -2); box(c, dark, -7, -3, 17, 1.6); break;
    case 'tail': box(c, hair, -5, -7, 10, 4); poly(c, hair, -4, -6, -13, -4, -11, 10, -7, 0); break;
    case 'brim': box(c, acc, -10, -5, 20, 2.4); box(c, acc, -5, -9, 10, 4); break;
    case 'hood': poly(c, main, -7, 5, -8, -4, -2, -10, 5, -6, 3, -3, -3, -3, -3, 5); break;
    case 'scarf': box(c, hair, -5, -7, 10, 4); poly(c, acc, 3, 3, -5, 3, -19, -1 + Math.sin(tick * 0.2) * 2, -17, 5, -5, 7, 3, 6); break;
    case 'flat': box(c, hair, -5, -7, 11, 4); box(c, hair, -5, -5, 3, 5); break;
    case 'bun': box(c, hair, -5, -7, 10, 5); disc(c, hair, -5, -8, 3.6); break;
    case 'long': box(c, hair, -5, -7, 10, 4); box(c, hair, -7, -6, 4.4, 16); break;
    case 'cowlick': // mái gọn, một chỏm vểnh bên phía hay chống đầu
      poly(c, '#4a4350', -5.6, 2, -6, -5, -3, -8.6, 3, -8.8, 6, -5.6, 5.4, -3, 1, -4.4, -2.4, -2.4, -3, 2.6);
      poly(c, '#4a4350', -4.6, -6, -8.4, -11.6, -4.6, -10.6, -1.4, -8);
      box(c, '#6d6474', -1, -8, 4, 1.2);
      break;
    case 'pens': case 'crop': case 'part': case 'lowbun': khepHair(c, look.hair, tone); break;
    case 'perm': for (const [x, y] of [[-5, 2], [-7, -2], [-6, -6], [-2, -8.4], [2.4, -8], [5, -5.4]] as const) disc(c, '#54424a', x, y, 3.4); break;
    case 'kerchief': poly(c, acc, -6, 1, -6.6, -5, -2, -9, 4, -8.4, 6, -4, -2, -3.4, -3, 1); poly(c, acc, -5, -1, -12, 1, -10, 5, -5, 3); box(c, main, -4, -6.6, 8, 1.4); break;
    case 'bandana': box(c, '#6a6470', -5, -8, 9, 4); box(c, '#6a6470', -5.4, -5, 3, 7); box(c, acc, -5.6, -5.4, 11, 2.4); poly(c, acc, -5, -5, -11, -8, -9, -3); break;
    case 'moto': disc(c, acc, -0.6, -3.4, 7.4); box(c, SKIN, 0, -3, 5, 6); box(c, dark, -7, -2.6, 7, 1.6); poly(c, '#cfe3e8', 0, -5, 7.4, -4.4, 6.6, -1.6, 1, -2); box(c, '#1b1b24', 2.6, -1, 1.6, 2.2); break;
  }
  c.restore();
  const aim = { idle: 0.9, run: 0.7, air: 0.3, guard: -1.3, dodge: 2.4, hit: 2, ko: 0.4, startup: -2.3, active: -0.05, recovery: 0.6 }[phase];
  if (armed && phase !== 'idle' && phase !== 'run' && (look.carry === 'stamps' || look.carry === 'wipe' || look.carry === 'musicbox')) { khepStrike(c, look.carry, aim, phase === 'active', tone); return; }
  if (look.carry) { carry(c, look.carry, tone, legs, b, phase === 'idle' ? Math.sin(tick * 0.06) * 1.2 : step * 2); return; }
  // Tay + vũ khí
  if (look.torso === 'sweater') { sleeve(c, phase, aim, tone, armed); return; }
  c.save();
  c.translate(3 * b, -11);
  c.rotate(aim);
  if (look.torso === 'club') { const n = phase === 'active' ? 11 : 8; box(c, AN.red, 0, -1.4, n, 2.8); box(c, AN.cream, n - 4, -1.4, 2, 2.8); box(c, AN.skin, n - 2, -1.4, 3, 2.8); } else
  box(c, dark, 0, -1.6, phase === 'active' ? 11 : 8, 3.2);
  c.translate(phase === 'active' ? 11 : 8, 0);
  if (phase === 'guard') c.rotate(0.6);
  if (armed) tool(c, look.tool, look.torso === 'club' ? [AN.steel, AN.steelDark, AN.steel] : tone);
  c.restore();
}

type Shape = (c: Ctx, w: number, h: number, pose: Pose, tone: Tone) => void;

/** Quái và trùm: mỗi loại một dáng riêng, gốc ở chân, rộng w cao h. */
const SHAPES: Readonly<Record<string, Shape>> = {
  // Tờ nháp vò, góc gấp, hai chân que.
  'enemy.ban_nhap'(c, w, h, p, [m, d, a]) {
    const s = Math.sin(p.tick * 0.3) * 2;
    box(c, d, -w * 0.25 + s, -h * 0.2, 2, h * 0.2);
    box(c, d, w * 0.2 - s, -h * 0.2, 2, h * 0.2);
    poly(c, m, -w * 0.45, -h * 0.16, -w * 0.5, -h * 0.9, -w * 0.1, -h, w * 0.24, -h * 0.94, w * 0.5, -h * 0.7, w * 0.42, -h * 0.14);
    poly(c, d, w * 0.24, -h * 0.94, w * 0.5, -h * 0.7, w * 0.22, -h * 0.68);
    for (let i = 0; i < 3; i++) box(c, i === 1 ? a : d, -w * 0.32, -h * (0.72 - i * 0.17), w * (0.5 - i * 0.1), 1.6);
    box(c, d, w * 0.12, -h * 0.55, 3, 4);
  },
  // Mắt quét bay với thanh sáng dọc.
  'enemy.tia_quet'(c, w, h, p, [m, d, a]) {
    const y = -h * 0.55 + Math.sin(p.tick * 0.08) * 2;
    poly(c, m, -w * 0.5, y, 0, y - h * 0.38, w * 0.5, y, 0, y + h * 0.38);
    disc(c, d, w * 0.06, y, h * 0.2);
    box(c, a, w * 0.02, y - h * 0.3, 2, h * 0.6);
    box(c, d, -w * 0.5, y - 1, w * 0.22, 2);
  },
  // Tam giác hệ số góc: dx, dy và cạnh tiếp tuyến.
  'enemy.vi_phan'(c, w, h, _p, [m, d, a]) {
    poly(c, m, -w * 0.5, 0, w * 0.5, 0, w * 0.5, -h);
    poly(c, d, -w * 0.02, -h * 0.12, w * 0.34, -h * 0.12, w * 0.34, -h * 0.5);
    c.strokeStyle = a;
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(-w * 0.62, h * 0.02 - 2); c.lineTo(w * 0.6, -h * 1.05); c.stroke();
  },
  // Ma trận hai ngoặc vuông với ba hàng.
  'enemy.hang_phu'(c, w, h, p, [m, d, a]) {
    box(c, m, -w * 0.5, -h, 3, h); box(c, m, -w * 0.5, -h, w * 0.28, 3); box(c, m, -w * 0.5, -3, w * 0.28, 3);
    box(c, m, w * 0.5 - 3, -h, 3, h); box(c, m, w * 0.22, -h, w * 0.28, 3); box(c, m, w * 0.22, -3, w * 0.28, 3);
    for (let i = 0; i < 3; i++) {
      const shift = p.phase === 'active' && i === 1 ? w * 0.4 : Math.sin(p.tick * 0.06 + i) * 1.5;
      box(c, i === 1 ? a : d, -w * 0.32 + shift, -h * (0.84 - i * 0.28), w * 0.64, h * 0.17);
    }
  },
  // Ba bản sao chồng lệch.
  'enemy.mau_lap'(c, w, h, p, [m, d, a]) {
    const r = Math.min(w, h) * 0.3;
    for (let i = 2; i >= 0; i--) {
      const x = -w * 0.2 + i * w * 0.2;
      const y = -h * 0.36 - i * h * 0.14 + Math.sin(p.tick * 0.1 + i) * 1.4;
      disc(c, i ? d : m, x, y, r);
      ring(c, m, x, y, r, 1.6);
      box(c, a, x + r * 0.2, y - 2, 3, 3);
    }
  },
  // Vòng tròn mang thương tiếp tuyến dài.
  'mini.tiep_tuyen'(c, w, h, p, [m, d, a]) {
    disc(c, d, 0, -h * 0.42, h * 0.38);
    ring(c, m, 0, -h * 0.42, h * 0.38, 4);
    c.save();
    c.translate(0, -h * 0.8);
    c.rotate(p.phase === 'startup' ? -0.5 : p.phase === 'active' ? 0.35 : 0);
    box(c, a, -w * 0.7, -2, w * 1.5, 4);
    poly(c, a, w * 0.8, -7, w * 1.05, 0, w * 0.8, 7);
    c.restore();
    box(c, a, h * 0.1, -h * 0.5, 5, 5);
  },
  // Bậc thang tam giác trên.
  'mini.khu_gauss'(c, w, h, _p, [m, d, a]) {
    for (let i = 0; i < 4; i++) {
      box(c, i % 2 ? d : m, -w * 0.5 + (i * w) / 4, -h + (i * h) / 4, w - (i * w) / 4, h / 4 - 1);
      box(c, a, -w * 0.5 + (i * w) / 4 + 2, -h + (i * h) / 4 + 3, 5, h / 4 - 7);
    }
  },
  // Chuông lệch phải có đuôi dài.
  'mini.thien_lech'(c, w, h, _p, [m, d, a]) {
    poly(c, m, -w * 0.5, 0, -w * 0.44, -h * 0.4, -w * 0.28, -h * 0.94, -w * 0.1, -h, w * 0.06, -h * 0.72, w * 0.2, -h * 0.36, w * 0.44, -h * 0.12, w * 0.7, 0);
    box(c, d, -w * 0.18, -h * 0.94, 3, h * 0.94);
    box(c, a, -w * 0.06, -h * 0.6, 5, 4);
    box(c, a, w * 0.02, -h * 0.4, 3, h * 0.4);
  },
  // Giải tích: dấu tích phân khổng lồ, hai đầu cuộn.
  'boss.gt'(c, w, h, p, [m, d, a]) {
    const sway = Math.sin(p.tick * 0.05) * 2;
    c.lineCap = 'round';
    for (const [color, t] of [[d, w * 0.3], [m, w * 0.18]] as const) {
      c.strokeStyle = color;
      c.lineWidth = t;
      c.beginPath();
      c.moveTo(w * 0.36 + sway, -h * 0.84);
      c.bezierCurveTo(w * 0.2 + sway, -h * 1.02, -w * 0.02, -h * 0.98, 0, -h * 0.6);
      c.bezierCurveTo(w * 0.04, -h * 0.2, -w * 0.02, h * 0.02 - 6, -w * 0.36, -h * 0.12);
      c.stroke();
    }
    c.lineCap = 'butt';
    disc(c, a, w * 0.06, -h * 0.62, w * 0.09);
    box(c, d, w * 0.07, -h * 0.64, 4, 4);
    for (let i = 0; i < 4; i++) box(c, a, -w * 0.4 + i * w * 0.24, -h * (0.12 + i * 0.05), w * 0.18, 2);
  },
  // Đại số tuyến tính: khung ma trận có đường chéo sáng, đi bằng hai cột.
  'boss.ds'(c, w, h, p, [m, d, a]) {
    box(c, d, -w * 0.5, -h, w, h * 0.86);
    box(c, m, -w * 0.5, -h, w * 0.1, h); box(c, m, w * 0.4, -h, w * 0.1, h);
    box(c, m, -w * 0.5, -h, w * 0.3, h * 0.06); box(c, m, w * 0.2, -h, w * 0.3, h * 0.06);
    box(c, m, -w * 0.5, -h * 0.2, w * 0.3, h * 0.06); box(c, m, w * 0.2, -h * 0.2, w * 0.3, h * 0.06);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const lit = p.phase === 'startup' ? (i + j) % 2 === 0 : i === j;
        box(c, lit ? a : m, -w * 0.3 + i * w * 0.23, -h * 0.88 + j * h * 0.22, w * 0.14, h * 0.13);
      }
    }
  },
  // Xác suất thống kê: con xúc xắc trên đường chuông.
  'boss.xs'(c, w, h, p, [m, d, a]) {
    poly(c, d, -w * 0.6, 0, -w * 0.3, -h * 0.1, -w * 0.16, -h * 0.34, w * 0.16, -h * 0.34, w * 0.3, -h * 0.1, w * 0.6, 0);
    const y = -h * 0.66 + Math.sin(p.tick * 0.05) * 2;
    c.save();
    c.translate(0, y);
    c.rotate(p.phase === 'startup' ? 0.4 : p.phase === 'active' ? -0.2 : 0);
    const s = Math.min(w, h) * 0.32;
    box(c, m, -s, -s, s * 2, s * 2);
    box(c, d, -s, s * 0.7, s * 2, s * 0.3);
    for (const [dx, dy] of [[-0.55, -0.55], [0.55, -0.55], [0, 0], [-0.55, 0.42], [0.55, 0.42]] as const) disc(c, dx === 0 ? a : d, dx * s, dy * s, s * 0.17);
    c.restore();
  },
  // Toán Cao Cấp: ba vòng dây khác nhau thắt vào nhau (trơn, khối, hạt), giữa hổng một đốm sáng.
  'boss.tcc'(c, w, h, p, [m, d]) {
    const r = Math.min(w, h) * 0.3;
    const sway = Math.sin(p.tick * 0.05) * 2;
    const lean = p.phase === 'startup' ? -4 : p.phase === 'active' ? 8 : 0;
    ring(c, '#58b6e0', w * 0.26 + lean, -h * 0.32, r, 6, 0, Math.PI * 2);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      box(c, '#b07ee0', -w * 0.26 + Math.cos(a) * r - 4, -h * 0.32 + Math.sin(a) * r - 4, 8, 8);
      disc(c, '#f0ae3c', Math.cos(a) * r, -h * 0.72 + sway + Math.sin(a) * r, 4);
    }
    disc(c, d, 0, -h * 0.46, 6);
    disc(c, m, 0, -h * 0.46, 4);
  },
};

/** Vật do sim sinh ra. */
const OBJECTS: Readonly<Record<string, Shape>> = {
  'obj.anchor'(c, w, h, _p, [m, d, a]) {
    box(c, d, -1.5, -h, 3, h);
    poly(c, m, -w * 0.5, 0, 0, -h * 0.35, w * 0.5, 0);
    poly(c, a, 1, -h, w * 0.8, -h * 0.86, 1, -h * 0.7);
  },
  'obj.crystal'(c, w, h, _p, [m, d, a]) {
    poly(c, m, -w * 0.5, 0, -w * 0.4, -h * 0.7, 0, -h, w * 0.5, -h * 0.6, w * 0.45, 0);
    poly(c, d, 0, -h, w * 0.5, -h * 0.6, w * 0.45, 0, w * 0.08, 0);
    box(c, a, -w * 0.24, -h * 0.66, 2, h * 0.4);
  },
  'obj.echo'(c, w, h, _p, [m]) {
    for (let i = 0; i < 3; i++) ring(c, m, -w * 0.3, -h / 2, h * (0.2 + i * 0.14), 2, -0.9, 0.9);
  },
  'obj.recall_trail'(c, w, h, _p, [m, , a]) {
    for (let i = 0; i < 3; i++) box(c, i === 1 ? a : m, -w * (0.9 - i * 0.2), -h * (0.8 - i * 0.28), w * 1.6, 2);
  },
  'obj.flask'(c, w, h, _p, tone) { c.translate(-w / 2, -h / 2); tool(c, 'flask', tone); },
  'obj.flask_big'(c, w, h, _p, tone) { c.translate(-w * 0.7, -h / 2); c.scale(1.4, 1.4); tool(c, 'flask', tone); },
  'obj.dat_plane'(c, w, h, _p, [m, d, a]) { // máy bay giấy của Đạt
    poly(c, a, w * 0.6, -h * 0.5, -w * 0.5, -h, -w * 0.24, -h * 0.5);
    poly(c, m, w * 0.6, -h * 0.5, -w * 0.24, -h * 0.5, -w * 0.4, -h * 0.1);
    poly(c, d, w * 0.6, -h * 0.5, -w * 0.24, -h * 0.5, -w * 0.12, 0);
  },
  'obj.huan_stamp'(c, w, h, p, tone) { // cột tem: tem nằm giữa, hai vạch biên; mức dâng theo meter = sắp bị niêm
    const [m, d, a] = tone;
    const k = Math.max(0, Math.min(1, p.meter ?? 0));
    for (const x of [-w / 2, w / 2 - 4]) { box(c, d, x, -h, 4, h); box(c, a, x + 1, -1 - (h - 2) * k, 2, (h - 2) * k); }
    box(c, m, -w / 2, -3, w, 3);
    c.save(); c.translate(0, -h / 2 + 12); drawProp(c, 'prop.tem_khep', 24, 24, tone, { phase: 'idle', tick: 0 }); c.restore();
  },
  'obj.quyen_image'(c, _w, h, p, [m, d, a]) { // bóng diễn lại: màu đảo, sọc quét ngang thân
    c.save(); human(c, 'quyen', p, h, [a, m, d], true); c.restore();
    if (p.phase === 'idle') for (let y = 4; y < h - 8; y += 5) box(c, d, -7, -y, 14, 1);
  },
  'obj.tool.staple'(c, w, h, _p, [m, d]) { box(c, m, -w / 2, -h, w, 1.4); box(c, m, -w / 2, -h, 1.4, h + 1); box(c, d, w / 2 - 1.4, -h, 1.4, h + 1); }, // ghim bấm: chữ U úp
  'obj.tool.lead'(c, w, h, _p, [m, d, a]) { box(c, d, -w / 2, -h, w * 0.7, h); poly(c, a, w * 0.2, -h, w * 0.7, -h / 2, w * 0.2, 0); box(c, m, -w / 2, -h, w * 0.7, 1); }, // ruột chì vót nhọn
  'obj.kien_loa'(c, w, h, _p, [m, d, a]) { box(c, d, -1, -h * 0.6, 2, h * 0.6); box(c, d, -w * 0.4, -2, w * 0.8, 2); poly(c, m, -w * 0.4, -h * 0.72, w * 0.6, -h, w * 0.6, -h * 0.4); box(c, a, -w * 0.5, -h * 0.8, 3, 5); }, // loa của Kiên: hình nón trên chân đế
  'obj.ngu_card'(c, w, h, _p, [m, d, a]) { box(c, d, -w / 2, -h, w, h); box(c, a, -w / 2 + 1, -h + 1, w - 2, h - 2); box(c, m, -w / 2 + 2, -h / 2 - 1, w - 4, 1); }, // thẻ của Ngữ
  'obj.minh_line'(c, w, h, _p, [m, d, a]) { box(c, m, -w / 2, -h / 2 - 1, w * 0.8, 2); poly(c, a, w * 0.24, -h * 0.9, w * 0.56, -h / 2, w * 0.24, -h * 0.1); for (let i = 0; i < 3; i++) box(c, d, -w * 0.42 + i * w * 0.2, -h * 0.72, 1.4, h * 0.44); }, // vectơ có vạch chia
  'obj.gt.giu_bac'(c, w, h, _p, [m, , a]) { ring(c, m, 0, -h / 2, Math.min(w, h) * 0.45, 2); box(c, a, -w * 0.3, -h / 2 - 1, w * 0.6, 2); },
  'obj.shard'(c, w, h, _p, [m, d]) { poly(c, m, -w * 0.6, -h * 0.4, w * 0.8, -h * 0.6, 0, 0); poly(c, d, 0, 0, w * 0.8, -h * 0.6, 0, -h * 0.4); },
  'obj.quake'(c, w, h, _p, [m, d]) {
    for (let i = 0; i < 3; i++) poly(c, i === 1 ? m : d, -w * 0.5 + i * w * 0.3, 0, -w * 0.32 + i * w * 0.3, -h * (i === 1 ? 1 : 0.6), -w * 0.1 + i * w * 0.3, 0);
  },
  'obj.shockwave'(c, w, h, _p, [m, d, a]) {
    poly(c, d, -w * 0.6, 0, w * 0.1, -h, w * 0.5, -h * 0.9, w * 0.2, -h * 0.5, w * 0.6, 0);
    poly(c, m, -w * 0.3, 0, w * 0.15, -h * 0.8, w * 0.1, -h * 0.4, w * 0.5, 0);
    box(c, a, -w * 0.5, -3, w, 3);
  },
  'obj.spike'(c, w, h, _p, [m, d]) { poly(c, m, -w * 0.5, 0, 0, -h, w * 0.5, 0); poly(c, d, 0, 0, 0, -h, w * 0.5, 0); },
  'obj.beam'(c, w, h, _p, [m, , a]) { box(c, m, -w / 2, -h, w, h); box(c, a, -1, -h, 2, h); },
  'obj.explosion'(c, w, h, p, [m, , a]) {
    const r = (Math.min(w, h) / 2) * Math.min(1, 0.4 + p.tick * 0.1);
    for (let i = 0; i < 8; i++) { c.save(); c.translate(0, -h / 2); c.rotate((i * Math.PI) / 4); poly(c, i % 2 ? m : a, 0, -4, r, 0, 0, 4); c.restore(); }
  },
  'obj.tag_burst'(c, w, h, _p, [m, , a]) { ring(c, m, 0, -h / 2, Math.min(w, h) * 0.45, 3); ring(c, a, 0, -h / 2, Math.min(w, h) * 0.28, 2); },
};

/** Dáng riêng (không phải hình suy theo loại). Dùng cho kiểm tra độ phủ. */
export function hasActorShape(defId: string, kind: string): boolean {
  if (defId === 'prop.ds.phantom' || defId in SHAPES || isBeast(defId) || defId in OBJECTS || (defId in TERRAIN && kind !== 'pickup')) return true;
  if (kind === 'fighter' || kind === 'npc') return defId in LOOKS;
  return defId.startsWith('prop.') && kind !== 'pickup' && hasPropShape(defId);
}

/** Vật và đạn không có dáng riêng: suy hình theo loại để vẫn đọc được. */
export function drawActor(c: Ctx, defId: string, kind: string, pose: Pose, w: number, h: number, tone: Tone): void {
  if (neverDrawn(defId)) return; // chỗ của Hà để trống
  if (isBeast(defId)) return drawBeast(c, defId, w, h, pose, tone);
  const shape = SHAPES[defId === 'prop.ds.phantom' ? 'boss.ds' : defId];
  const [m, d, a] = tone;
  if (shape) {
    if (pose.phase === 'ko') { c.translate(0, -2); c.scale(1.1, 0.3); }
    else if (pose.phase === 'hit') c.rotate(-0.18);
    else if (pose.phase === 'startup') c.scale(0.92, 1.08);
    else if (pose.phase === 'active') c.scale(1.12, 0.94);
    shape(c, w, h, pose, tone);
    return;
  }
  const object = OBJECTS[defId];
  if (object) return object(c, w, h, pose, tone);
  const terrain = kind === 'pickup' ? undefined : TERRAIN[defId];
  if (terrain) return terrain(c, w, h, tone, pose);
  if (defId.startsWith('prop.') && kind !== 'pickup') return drawProp(c, defId, w, h, tone, pose);
  switch (kind) {
    case 'fighter':
    case 'npc':
      human(c, defId, pose, h, tone, kind === 'fighter');
      return;
    case 'projectile':
      poly(c, m, -w * 0.7, -h * 0.5, 0, -h, w * 0.6, -h * 0.5, 0, 0);
      box(c, a, -1, -h * 0.5 - 1, w * 0.4, 2);
      return;
    case 'pickup':
      ring(c, m, 0, -h / 2 + Math.sin(pose.tick * 0.08) * 2, Math.max(3, w * 0.42), 2);
      disc(c, a, 0, -h / 2 + Math.sin(pose.tick * 0.08) * 2, w * 0.2);
      return;
    case 'payload':
      box(c, m, -w / 2, -h, w, h * 0.72);
      box(c, d, -w / 2, -h * 0.62, w, 3);
      box(c, a, -w * 0.12, -h * 0.94, w * 0.24, h * 0.24);
      disc(c, d, -w * 0.28, -h * 0.14, h * 0.15);
      disc(c, d, w * 0.28, -h * 0.14, h * 0.15);
      return;
    default:
      box(c, m, -w / 2, -h, w, h);
      box(c, d, -w / 2, -h * 0.3, w, h * 0.3);
      box(c, a, -w * 0.3, -h * 0.84, w * 0.6, Math.max(2, h * 0.12));
  }
}

/** Tần số dao động (rad/tick) mà từng dáng đọc từ pose.tick. Không có ở đây = đứng yên trong một trạng thái. */
const SHAPE_FREQ: Readonly<Record<string, number>> = {
  'enemy.ban_nhap': 0.3, 'enemy.tia_quet': 0.08, 'enemy.hang_phu': 0.06, 'enemy.mau_lap': 0.1, 'boss.gt': 0.05, 'boss.xs': 0.05,
};
const loop = (freq: number, frames: number) => ({ cycle: (Math.PI * 2) / freq, frames });
const STILL = { cycle: 1, frames: 1 };

/** Vòng hoạt cảnh của một dáng, để nướng sẵn thành khung (sprites.ts). Thêm dáng dùng pose.tick thì khai ở đây. */
export function hasMotion(defId: string, kind: string, pose: Pose): { cycle: number; frames: number; once?: boolean } {
  if (isBeast(defId)) return beastMotion(defId, pose);
  const freq = SHAPE_FREQ[defId];
  if (freq) return loop(freq, 16);
  if (defId in SHAPES || defId in OBJECTS || defId === 'prop.ds.phantom') return STILL;
  if (defId in TERRAIN && kind !== 'pickup') return terrainMoves(defId, pose.state) ? { cycle: 32, frames: 8 } : STILL;
  if (defId.startsWith('prop.') && kind !== 'pickup') {
    if (defId === 'prop.gt.con_lan') return loop(0.12, 24);
    if (pose.state === 'run' || pose.state === 'walk') return loop(0.1, 32);
    if (pose.state === 'blocked') return { cycle: 40, frames: 2 };
    return defId === 'prop.may_phat' ? { cycle: 24, frames: 2 } : STILL;
  }
  if (kind === 'pickup') return loop(0.08, 8);
  if (kind !== 'fighter' && kind !== 'npc') return STILL;
  const scarf = lookOf(defId).hair === 'scarf';
  if (pose.phase === 'run') return scarf ? loop(0.02, 96) : loop(0.38, 10);
  if (pose.phase === 'idle') return scarf ? loop(0.02, 96) : loop(0.06, 12);
  return scarf ? loop(0.2, 12) : STILL;
}
