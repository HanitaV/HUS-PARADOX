/** Nét vẽ cơ bản trên canvas, dùng chung cho mọi hình tạm. */
type Ctx = CanvasRenderingContext2D;

export function poly(c: Ctx, color: string, ...pts: number[]): void {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(pts[0] as number, pts[1] as number);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i] as number, pts[i + 1] as number);
  c.fill();
}
export function box(c: Ctx, color: string, x: number, y: number, w: number, h: number): void {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
export function disc(c: Ctx, color: string, x: number, y: number, r: number): void {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
}
export function ring(c: Ctx, color: string, x: number, y: number, r: number, t: number, a = 0, b = 7): void {
  c.strokeStyle = color;
  c.lineWidth = t;
  c.beginPath();
  c.arc(x, y, r, a, b);
  c.stroke();
}
/** Đoạn thẳng dày, dùng cho tay và dây. */
export function limb(c: Ctx, color: string, t: number, ...p: number[]): void {
  c.strokeStyle = color;
  c.lineWidth = t;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(p[0] as number, p[1] as number);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] as number, p[i + 1] as number);
  c.stroke();
}
export const SKIN = '#e9c39b';
