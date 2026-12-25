/** Toán tất định: chỉ dùng + - * / và phép bit. Không Math.random / sqrt / sin. */

/** mulberry32: bước state `o[k]` rồi trả số trong [0,1). */
export function nextRand(o: { rng: number; aiRng: number }, k: 'rng' | 'aiRng'): number {
  o[k] = (o[k] + 0x6d2b79f5) | 0;
  let t = Math.imul(o[k] ^ (o[k] >>> 15), 1 | o[k]);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
export const sign = (v: number): 1 | -1 => (v < 0 ? -1 : 1);
export const approach = (v: number, to: number, by: number): number =>
  v < to ? Math.min(to, v + by) : Math.max(to, v - by);

/** Căn bậc hai bằng Newton: đủ chính xác cho toạ độ game và giống nhau trên mọi engine. */
export function dsqrt(x: number): number {
  if (!(x > 0)) return 0;
  let g = x > 1 ? x / 2 : 1;
  for (let i = 0; i < 40; i++) {
    const n = (g + x / g) / 2;
    if (n === g) break;
    g = n;
  }
  return g;
}

/** Vector đơn vị (0,0 → 1,0). */
export function unit(dx: number, dy: number): { x: number; y: number; len: number } {
  const len = dsqrt(dx * dx + dy * dy);
  return len < 1e-9 ? { x: 1, y: 0, len: 0 } : { x: dx / len, y: dy / len, len };
}

/** sin theo VÒNG (0..1 = một vòng), xấp xỉ Bhaskara, sai số < 0.002. cos(t) = turnSin(t + 0.25). */
export function turnSin(turn: number): number {
  let t = turn - Math.floor(turn);
  let s = 1;
  if (t >= 0.5) {
    t -= 0.5;
    s = -1;
  }
  const d = t * 360;
  const p = d * (180 - d);
  return (s * 4 * p) / (40500 - p);
}

const f64 = new Float64Array(1);
const u32 = new Uint32Array(f64.buffer);

function mix(h: number, v: number): number {
  h = Math.imul(h ^ v, 0x01000193);
  return (h ^ (h >>> 15)) | 0;
}

/** Khoá và chuỗi lặp lại rất nhiều: nhớ băm của chúng (thuần, không ảnh hưởng kết quả). */
const strCache = new Map<string, number>();
function hashStr(s: string): number {
  let h = strCache.get(s);
  if (h === undefined) {
    h = 0x811c9dc5 | 0;
    for (let i = 0; i < s.length; i++) h = mix(h, s.charCodeAt(i));
    if (strCache.size > 4096) strCache.clear();
    strCache.set(s, h);
  }
  return h;
}

/** Băm đệ quy dữ liệu thuần. Thứ tự khoá là thứ tự chèn, vốn tất định trong sim. */
export function hashValue(v: unknown, h = 0x811c9dc5 | 0): number {
  switch (typeof v) {
    case 'number':
      f64[0] = v === 0 ? 0 : v; // gộp -0 và 0
      return mix(mix(h, u32[0] as number), u32[1] as number);
    case 'string':
      return mix(mix(h, hashStr(v)), v.length + 0x5e);
    case 'boolean':
      return mix(h, v ? 0x71 : 0x72);
    case 'object': {
      if (v === null) return mix(h, 0x73);
      if (Array.isArray(v)) {
        for (let i = 0; i < v.length; i++) h = hashValue(v[i], h);
        return mix(h, v.length + 0x74);
      }
      const o = v as Record<string, unknown>;
      for (const k in o) h = hashValue(o[k], mix(h, hashStr(k)));
      return mix(h, 0x75);
    }
    default:
      return mix(h, 0x76);
  }
}
