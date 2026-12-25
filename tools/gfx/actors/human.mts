// @ts-nocheck: script sinh hình của đợt thiết kế, chạy bằng tsx, không thuộc game
import { ik, shear, r1, D } from './core.mjs';
type Any = any;
export interface Body { hip: number; th: number; l1: number; l2: number; ankle: number; legF: number; legB: number; shF: [number, number]; shB: [number, number]; variants: Record<string, string[]>; cloth: (p: Any, lag: Any, legs: Any) => Any; warn?: boolean }
export const missing: string[] = [];
export function builder(B: Body) {
  return (p: Any, lag: Any, name: string, t: number): Any => {
    const o: Any = {}; const R = Math.round;
    const hx = R(p.hx), hy = R(p.hy), lean = R(p.lean), rot = r1(p.rot);
    o.hip = { x: hx, y: hy, r: rot };
    const s = shear(-lean / B.th); o.lean = { r: r1(s.a), sx: +s.sx.toFixed(3), sy: +s.sy.toFixed(3) }; o.torso = { r: r1(s.b) };
    const c = Math.cos(-rot * D), n = Math.sin(-rot * D);
    const headY = R(p.hd[1]);
    o.head = { x: lean + R(p.hd[0]), y: headY, r: r1(p.hr) };
    const at = (sh: [number, number]) => { const f = -sh[1] / B.th; return R(lean * f); };
    const abs = p.armAbs ? rot : 0; // góc tay theo thế giới
    o.armF = { x: at(B.shF) + R(p.sf?.[0] ?? 0), y: R(p.sf?.[1] ?? 0), r: r1(-p.af - abs), ...(p.as && p.as !== 1 ? { sy: +p.as.toFixed(2) } : {}) }; o.foreF = { r: r1(-p.ef) };
    o.armB = { x: at(B.shB) + R(p.sb?.[0] ?? 0), y: R(p.sb?.[1] ?? 0), r: r1(-p.ab - abs), ...(p.as && p.as !== 1 ? { sy: +p.as.toFixed(2) } : {}) }; o.foreB = { r: r1(-p.eb) };
    o.prop = { r: r1(-(p.p - p.af - p.ef)), ...(p.ps && p.ps !== 1 ? { sy: +p.ps.toFixed(2) } : {}) };
    const legs: Any = {};
    for (const [k, tgt, lx] of [['F', p.ff, B.legF - (p.sq ?? 0)], ['B', p.fb, B.legB + (p.sq ?? 0)]] as const) {
      let dx: number, dy: number, fr: number;
      if (p.local) { dx = tgt[0] - lx; dy = tgt[1] + (-B.hip + B.ankle); fr = tgt[2]; }
      else { const wx = tgt[0] - hx, wy = tgt[1] + B.ankle - (B.hip + hy); dx = c * wx - n * wy - lx; dy = n * wx + c * wy; fr = tgt[2] - rot; }
      const [a, b, miss] = ik(dx, dy, B.l1, B.l2, 1);
      if (miss > 0.7 && !p.local) missing.push(`${name}@${t} foot${k} ${miss.toFixed(1)}`);
      o[`thigh${k}`] = { x: lx - (k === 'F' ? B.legF : B.legB), r: r1(a) }; o[`shin${k}`] = { r: r1(b) }; o[`foot${k}`] = { r: r1(fr - a - b) }; legs[k] = a;
    }
    Object.assign(o, B.cloth(p, lag, legs));
    for (const [field, list] of Object.entries(B.variants)) for (const id of list) o[id] = { ...(o[id] ?? {}), show: ([] as string[]).concat(p[field] ?? []).includes(id) };
    return o;
  };
}
/** Bàn chân chạy: đoạn chống lùi đúng tốc độ, đoạn đưa chân. u: 0..1, stand: phần chống. */
export function runFoot(u: number, stand: number, x0: number, len: number, lift: number): [number, number, number] {
  u = ((u % 1) + 1) % 1;
  if (u < stand) { const k = u / stand; const h = Math.max(0, (k - 0.62) / 0.38); return [x0 - len * k, -3.6 * h * h, 38 * h * h]; }
  const k = (u - stand) / (1 - stand); const pts = [[0, x0 - len, -3.6, 38], [0.28, x0 - len + 1.5, -lift, 68], [0.6, x0 - len * 0.42, -lift * 0.8, 30], [0.86, x0 + 1.5, -2.2, -14], [1, x0, 0, -4]];
  let i = 0; while (i < pts.length - 2 && k > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; const q = (k - a[0]) / (b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q, a[3] + (b[3] - a[3]) * q];
}
