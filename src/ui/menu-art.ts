/** Hình trang trí của màn chính: biểu tượng nét cho từng mục và góc bàn trước cửa sổ. Không có chữ, luôn ẩn với trình đọc màn hình. */
import { svg } from './dom';

const ICONS = {
  story: 'M4 5L12 7 20 5V19L12 21 4 19ZM12 7V21',
  duel: 'M3 3L8 4 18 15 15 18 4 8ZM12 20L20 12M17 17L21 21M14 7L17 4 21 3 20 8 17 11M8 14L3 20M4 12L12 20',
  settings: 'M3 6H9M13 6H21M3 17H14M18 17H21M9 3H13V9H9ZM14 14H18V20H14Z',
  tutorial: 'M4 8L12 4 21 8 12 12ZM7 10V16Q12 20 17 16V10M21 8V16',
  about: 'M4 3H20V21H4ZM8 8H16M8 12H16M8 16H13',
} as const;

export const menuIcon = (id: keyof typeof ICONS): SVGElement =>
  svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: ICONS[id] }));

/** [màu nét hoặc '', màu tô, đường]. Tọa độ theo điểm ảnh của nửa phải khung hình. */
const DESK: readonly (readonly [stroke: string, fill: string, d: string])[] = [
  ['', '#774238', 'M0 214H240V270H0Z'], ['', '#bf7650', 'M0 216H240V249H0Z'], ['#995137', 'none', 'M13 244H144M82 240H221M10 220H105M195 224H240'], ['', '#edaa70', 'M0 247H240V250H0Z'],
  // Chồng sách, cốc bút
  ['#302833', '#275753', 'M155 212H234V229H155Z'], ['#302833', '#ebd4a5', 'M159 215H233V226H159Z'], ['#302833', '#a2422c', 'M145 198H224V213H145Z'], ['#302833', '#fff1cd', 'M150 201H222V210H150Z'],
  ['#302833', '#33525a', 'M160 188H230V198H160Z'], ['#302833', '#f6d293', 'M163 190H228V196H163Z'], ['#302833', '#efb061', 'M190 157L182 119 185 114 189 119 194 159Z'], ['#302833', '#ad4130', 'M201 165L211 126 216 127 207 166Z'],
  ['#302833', '#eee1b4', 'M198 164V111H204V164Z'], ['#302833', '#46726b', 'M180 147H218L214 188H184Z'], ['#83a792', 'none', 'M187 151L190 184'], ['', '#ec9b64', 'M180 173H217V176H180Z'],
  // Cuộn băng và cây bút chì
  ['#302833', '#2c3740', 'M39 169H131V224H39Z'], ['#302833', '#e9d2a1', 'M44 175H126V209H44Z'], ['', '#b74e33', 'M45 181H125V186H45ZM45 188H125V191H45Z'], ['#302833', '#404046', 'M55 195H114V205H55Z'],
  ['#302833', '#525157', 'M53 224L58 214H112L117 224Z'], ['#302833', '#efb65d', 'M26 234H113L123 237 113 240H26Z'], ['#382630', 'none', 'M60 220Q15 228 31 192T9 164M108 220Q149 228 143 201T166 186'],
];

export const menuDesk = (): SVGElement => svg('svg', { class: 'desk', viewBox: '0 0 240 270', 'shape-rendering': 'crispEdges', 'aria-hidden': 'true' },
  ...DESK.map(([stroke, fill, d]) => svg('path', { d, fill, ...(stroke ? { stroke, 'stroke-width': 2 } : {}) })),
  ...[65, 105].flatMap((cx) => ([[10, '#242831'], [6, '#f5dfbe'], [3, '#262336']] as const).map(([r, fill]) => svg('circle', { cx, cy: 199, r, fill }))));
