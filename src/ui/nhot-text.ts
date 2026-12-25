/** Từ một đề (mã mẫu + tham số trong snapshot) ra khóa chữ và tham số để hiện, để đọc. Không tính đáp án ở đây. */
import { t, type Params } from '../i18n';
import { fracMarkup, num, poly, type Frac } from './math';

export interface Asked { type: string; params: readonly number[] }

/** Số cho trình đọc màn hình: "âm 3", "3 phần 5". */
export function sayNum(n: number): string {
  return n < 0 ? t('a11y.nhot.so_am', { n: -n }) : String(n);
}
export function sayFrac([n, d]: Frac): string {
  if (d === 1) return sayNum(n);
  const text = t('a11y.nhot.phan_so', { tu: Math.abs(n), mau: d });
  return n < 0 ? t('a11y.nhot.so_am', { n: text }) : text;
}

const AT = ['a', 'b', 'c', 'd', 'e', 'f'];
const quarter = (w: number): Frac => (w % 4 === 0 ? [w / 4, 1] : w % 2 === 0 ? [w / 2, 2] : [w, 4]);

/** Mẫu có nhiều kiểu hỏi (tham số đầu là kiểu) thì khóa có thêm đuôi _1, _2, _3. */
export function promptOf({ type, params: p }: Asked): { id: string; see: Params; say: Params } {
  const [a = 0, b = 0, c = 0] = p;
  const abc = p.slice(0, AT.length);
  const see: Record<string, string> = Object.fromEntries(abc.map((x, i) => [AT[i], num(x)]));
  const say: Record<string, string> = Object.fromEntries(abc.map((x, i) => [AT[i], sayNum(x)]));
  let id = type;
  switch (type) {
    case 'gt.doc': see.f = poly([[a, 2], [b, 1]]); break;
    case 'gt.dien_tich': see.f = b === 0 ? poly([[a, 1]]) : `(${poly([[a, 1], [b, 0]])})`; break;
    case 'gt.tich_phan': see.f = poly([[2 * a, 1]]); say.k = sayNum(2 * a); break;
    case 'gt.gioi_han': see.f = poly([[1, 2], [-(a + b), 1], [a * b, 0]]); see.g = poly([[1, 1], [-a, 0]]); say.p = sayNum(-(a + b)); say.q = sayNum(a * b); say.r = sayNum(-a); break;
    case 'gt.cuc_tri': see.f = poly([[a, 2], [-2 * a * b, 1], [c, 0]]); say.p = sayNum(-2 * a * b); break;
    case 'gt.day_chuyen': see.f = poly([[a, 1], [b, 0]]); break;
    case 'ds.he': see.f = `${a === 1 ? '' : num(a)}x + y`; break;
    case 'ds.tri_rieng': see.k = num(a + b); say.k = sayNum(a + b); break;
    case 'xs.rut_hai': case 'xs.to_hop': id = `${type}_${a}`; break;
    case 'xs.ky_vong': {
      const rows = Array.from({ length: p.length / 2 }, (_, i): [number, Frac] => [p[2 * i] as number, quarter(p[2 * i + 1] as number)]);
      see.f = rows.map(([x, w]) => `${num(x)} (${fracMarkup(w)})`).join(', ');
      say.f = rows.map(([x, w]) => t('a11y.nhot.gia_tri', { x: sayNum(x), p: sayFrac(w) })).join(', ');
      break;
    }
    case 'xs.ghe_trong': see.f = p.slice(1).map(num).join(', '); say.f = p.slice(1).map(sayNum).join(', '); break;
    default: break;
  }
  return { id, see, say };
}
