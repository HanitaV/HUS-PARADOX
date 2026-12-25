/** Kịch bản trailer: chỉ dữ liệu. Sửa ở đây rồi chạy `npx tsx tools/trailer/run.ts`. Lời lấy nguyên văn từ locales/vi qua khóa. */
import type { SimConfig } from '../../src/contract/sim';

export const FPS = 60;
/** Khung 240×135 phóng 8 lần thay vì 480×270 phóng 4 lần: cận cảnh mà điểm ảnh vẫn vuông. Tọa độ là góc trên trái; 'action' tự bám theo hai bên đang đánh. */
export type Close = readonly [x: number, y: number] | 'action';
export type Text =
  | { kind: 'line'; key: string; who?: string; at: number; until?: number } // khung thoại
  | { kind: 'phone'; key: string; from: string; clock?: string; at: number; row?: number; mine?: boolean } // bong bóng tin nhắn
  | { kind: 'big'; text: string; sub?: string; at: number; until?: number } // chữ lớn, nền tối
  | { kind: 'name'; text: string; sub: string; at: number } // tên trùm, góc dưới trái
  | { kind: 'title'; at: number };
interface Base { id: string; seconds: number; close?: Close; /** Giây chuyển từ toàn cảnh sang cận. */ closeAt?: number; texts?: Text[]; sfx?: [at: number, id: string][]; dark?: number; fadeIn?: number; fadeOut?: number }
export type Shot = Base & (
  | { type: 'clock' }
  | { type: 'cast'; bg: string; cast: string[]; speaker?: string; mode?: 'speech' | 'tape' | 'pencil' }
  | { type: 'parade'; bg: string; cast: string[]; each: number }
  /** Quay lại một trận tất định từ tick `from`. speed < 1 là quay chậm. */
  | { type: 'sim'; config: SimConfig; from: number; speed?: number }
);

const story = (roomId: string, members: string[], seed = 1): SimConfig => ({ mode: 'story', seed, roomId, teams: [{ control: 'p1', members }] });
const duel = (roomId: string, a: string[], b: string[], seed: number): SimConfig => ({ mode: 'duel', seed, roomId, teams: [{ control: 'ai', members: a }, { control: 'ai', members: b }] });
const B72 = 60 / 72; // một phách của nhạc HAMIC
const ROOF = 'arena.t1_san_thuong';
const HAMIC = 'arena.phong_hamic';

export const SHOTS: readonly Shot[] = [
  // ── 1. Một cái tên bị xóa ──
  { id: '01_dong_ho', type: 'clock', seconds: 4 * B72, close: [240, 25], fadeIn: 0.8, sfx: [[0.9, 'kim_nhich'], [1.9, 'kim_nhich'], [2.9, 'kim_nhich']] },
  { id: '02_tin_nhan', type: 'cast', bg: 'hamic', cast: ['an'], seconds: 6 * B72, dark: 0.25, sfx: [[0.4, 'dien_thoai'], [3.3, 'ui.stamp']],
    texts: [{ kind: 'phone', from: 'Hà', key: 'dlg.pro.mic.05', at: 0.4 }, { kind: 'phone', from: 'An', key: 'dlg.pro.mic.06', at: 1.7, row: 1, mine: true }, { kind: 'line', key: 'dlg.pro.mic.09', at: 3.2 }] },
  { id: '03_tang_mot', type: 'cast', bg: 't1', cast: [], mode: 'tape', seconds: 4 * B72, dark: 0.35, fadeOut: 0.25, sfx: [[0.5, 'dien_thoai'], [2.6, 'bang_vong']],
    texts: [{ kind: 'phone', from: '', clock: '00:03', key: 'dlg.pro.nua.15', at: 0.5 }] },
  // ── 2. Vào bản dựng, gặp bạn ──
  { id: '04_vao', type: 'sim', config: story('room.pro.t1_di', ['an']), from: 10, seconds: 2.5, texts: [{ kind: 'line', key: 'dlg.pro.nua.13', who: 'an', at: 0.2 }] },
  { id: '05_giay_nhap', type: 'sim', config: story('room.pro.t1_danh', ['an']), from: 105, close: 'action', closeAt: 0.8, seconds: 3, texts: [{ kind: 'line', key: 'dlg.pro.t1.07', who: 'paradox', at: 0.3, until: 2.4 }] },
  { id: '06_quang', type: 'cast', bg: 't1', cast: ['an', 'quang'], speaker: 'quang', seconds: 2.4, close: [120, 78], texts: [{ kind: 'line', key: 'dlg.pro.quang.03', who: 'quang', at: 0 }] },
  { id: '07_linh', type: 'cast', bg: 't1', cast: ['linh', 'an'], speaker: 'linh', seconds: 2.2, close: [120, 78], texts: [{ kind: 'line', key: 'dlg.pro.linh.05', who: 'linh', at: 0 }] },
  { id: '08_son', type: 'cast', bg: 't1', cast: ['an', 'son'], speaker: 'son', seconds: 1.9, close: [120, 78], texts: [{ kind: 'line', key: 'dlg.pro.son.09', who: 'son', at: 0 }] },
  // ── 3. Cuốn sổ, 1995 ──
  { id: '09_mep_giay', type: 'cast', bg: 'farewell1995', cast: ['mien', 'loc'], speaker: 'loc', mode: 'pencil', seconds: 2.6, close: [120, 78], fadeIn: 0.3, sfx: [[0.1, 'giay_lat']], texts: [{ kind: 'line', key: 'dlg.pro.mep.16', who: 'loc', at: 0.2 }] },
  { id: '10_mot_dong', type: 'cast', bg: 'farewell1995', cast: ['mien', 'loc'], speaker: 'mien', mode: 'pencil', seconds: 2.4, close: [120, 78], fadeOut: 0.3, sfx: [[1.7, 'cau_dao']], texts: [{ kind: 'line', key: 'dlg.pro.mep.19', who: 'mien', at: 0 }] },
  // ── 4. Ba trùm (nhạc 120 nhịp/phút: mỗi giây hai phách) ──
  { id: '11_gt', type: 'sim', config: story('room.a2.gt_cuoi', ['an', 'quang']), from: 376, close: 'action', closeAt: 1.5, seconds: 3, texts: [{ kind: 'name', text: 'Giải tích', sub: 'Nó sắp tới đâu?', at: 0.15 }] },
  { id: '12_ds', type: 'sim', config: story('room.a1.ds_cuoi', ['an', 'linh']), from: 367, close: 'action', closeAt: 1.5, seconds: 3, texts: [{ kind: 'name', text: 'Đại số tuyến tính', sub: 'Nhìn từ phía nào thì có lối?', at: 0.15 }] },
  { id: '13_xs', type: 'sim', config: story('room.b1.xs_cuoi', ['an', 'son']), from: 330, close: 'action', closeAt: 1.5, seconds: 3, texts: [{ kind: 'name', text: 'Xác suất thống kê', sub: 'Ai chưa được đếm?', at: 0.15 }] },
  // ── 5. Đấu 2v2 và bạn bè ──
  { id: '14_2v2', type: 'sim', config: duel(ROOF, ['dat', 'phong'], ['quyen', 'lang'], 1), from: 39, close: 'action', seconds: 2, texts: [{ kind: 'big', text: '2 đấu 2', at: 0.1 }] },
  { id: '15_duel', type: 'sim', config: duel(HAMIC, ['minh', 'vy'], ['duong', 'lam'], 3), from: 1395, close: 'action', seconds: 1.5 },
  { id: '16_duel', type: 'sim', config: duel(HAMIC, ['huan', 'an'], ['dat', 'vy'], 2), from: 600, close: 'action', seconds: 1.5 },
  { id: '17_muoi_ba', type: 'parade', bg: 'hamic', cast: ['an', 'quang', 'linh', 'son', 'minh', 'vy', 'duong', 'lam', 'phong', 'dat', 'quyen', 'lang', 'huan'], each: 0.25, seconds: 3.5, close: [120, 92], texts: [{ kind: 'big', text: '13 đấu sĩ', at: 0 }] },
  { id: '18_say', type: 'sim', config: story('room.a2.buong_say', ['an', 'linh']), from: 1181, seconds: 1.5, texts: [{ kind: 'big', text: 'Sáu tuyến', at: 0 }] },
  { id: '19_tin_hieu', type: 'sim', config: story('room.b.chong_tu', ['an', 'son']), from: 123, close: 'action', seconds: 1.5, texts: [{ kind: 'big', text: 'Sáu cái kết', at: 0 }] },
  { id: '20_cham', type: 'sim', config: duel(ROOF, ['an', 'quang'], ['linh', 'son'], 1), from: 2070, speed: 0.5, close: 'action', seconds: 1.5, fadeOut: 0.15 },
  // ── 6. Tắt tiếng, tên game ──
  { id: '21_ten', type: 'cast', bg: 'hamic', cast: [], seconds: 6, dark: 0.78, fadeIn: 0.6, fadeOut: 0.8, sfx: [[0.8, 'kim_nhich'], [1.8, 'kim_nhich'], [2.8, 'kim_nhich'], [5, 'tat_den']], texts: [{ kind: 'title', at: 0.8 }] },
];

export interface Music { scene: string; from: string; to: string; tension: number; phase2?: boolean; gain?: number; fadeIn?: number; fadeOut?: number }
/** Nhạc của game, dựng ngoại tuyến. from/to là id cảnh: nhạc bắt đầu ở đầu cảnh `from`, dứt ở cuối cảnh `to`. */
export const MUSIC_CUES: readonly Music[] = [
  { scene: 'hamic', from: '01_dong_ho', to: '03_tang_mot', tension: 0, fadeIn: 0.5, fadeOut: 0.4 },
  { scene: 't1', from: '04_vao', to: '08_son', tension: 1, fadeOut: 0.4 },
  { scene: 'lop_1995', from: '09_mep_giay', to: '10_mot_dong', tension: 0, fadeIn: 0.2, fadeOut: 0.5 },
  { scene: 'trum_gt', from: '11_gt', to: '20_cham', tension: 1, phase2: true, fadeOut: 0.12 },
  { scene: 'ket', from: '21_ten', to: '21_ten', tension: 0, fadeIn: 0.6, fadeOut: 1.5 },
];
