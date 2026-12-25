import { Btn } from '../../contract/sim';
import { svg } from '../dom';
import { clamp, draggable, outcomeOf, type ManipFactory } from './kit';

const VB = '0 0 300 130';
const root = () => svg('svg', { viewBox: VB, class: 'manip', 'aria-hidden': 'true' });

/** Kéo mép phải tờ giấy sang trái cho tới khi nếp gấp nằm đúng đường kẻ. */
export const fold: ManipFactory = ({ app, spec, done }) => {
  const L = 60;
  const R = 240;
  const TOP = 12;
  const H = 106;
  const CREASE = 196;
  const GOAL = 2 * CREASE - R;
  const el = root();
  const sheet = svg('rect', { y: TOP, x: L, height: H, class: 'sheet' });
  const rules = [28, 46, 64, 82].map((y) => svg('line', { x1: L + 10, x2: CREASE - 12, y1: TOP + y, y2: TOP + y, class: 'rule' }));
  const under = svg('rect', { x: CREASE, y: TOP, width: R - CREASE, height: H, class: 'under' });
  const crease = svg('line', { x1: CREASE, x2: CREASE, y1: TOP - 6, y2: TOP + H + 6, class: 'crease' });
  const flap = svg('rect', { y: TOP, height: H, class: 'flap' });
  const grip = svg('circle', { cy: TOP + H / 2, r: 9, class: 'grip' });
  el.append(under, sheet, ...rules, crease, flap, grip);
  let edge = R;
  let base = R;
  let over = false;
  let near = false;
  let touched = false;
  const paint = () => {
    const f = (R + edge) / 2;
    sheet.setAttribute('width', String(f - L));
    flap.setAttribute('x', String(edge));
    flap.setAttribute('width', String(Math.max(0, f - edge)));
    grip.setAttribute('cx', String(edge));
    const hit = Math.abs(edge - GOAL) < 6;
    if (hit && !near) app.audio.play('ui.match');
    near = hit;
    el.classList.toggle('match', hit);
  };
  const move = (x: number) => {
    edge = clamp(x, GOAL - 24, R);
    paint();
  };
  const settle = () => {
    if (over || !near) return;
    over = true;
    move(GOAL);
    app.audio.play('ui.paper');
    done(outcomeOf(spec));
  };
  draggable(el, grip, { start: () => { base = edge; }, move: (dx) => move(base + dx), end: settle });
  paint();
  return {
    el,
    onNav: (a) => { if (a === 'confirm') settle(); return a !== 'back' && a !== 'pause'; },
    frame(dt) {
      if (over) return;
      const m = app.input.heldMask();
      const dir = (m & Btn.Right ? 1 : 0) - (m & Btn.Left ? 1 : 0);
      // Chạm nếp thì khựng lại cho tới khi nhả, để không trôi quá tay.
      if (dir) { if (!near || !touched) move(edge + dir * dt * 0.06); touched = true; }
      else if (touched) { touched = false; settle(); } // nhả phím đúng nếp thì gấp luôn, như nhả chuột
    },
  };
};

/** Trượt băng dưới cho khớp băng trên. Khớp: viền đổi kiểu + dấu nối + tiếng ngân. */
export const align: ManipFactory = ({ app, spec, done }) => {
  const wave = (y: number) => {
    let d = '';
    for (let i = 0; i <= 90; i++) {
      const a = 3 + 15 * Math.abs(Math.sin(i * 0.53) * Math.sin(i * 0.171 + 1)) * (i > 38 && i < 50 ? 0.1 : 1);
      d += `M${i * 3} ${(y - a).toFixed(1)}V${(y + a).toFixed(1)}`;
    }
    return svg('path', { d, class: 'wave' });
  };
  const el = root();
  const upper = svg('g', { transform: 'translate(15 0)' }, svg('rect', { x: -4, y: 12, width: 278, height: 44, class: 'tape' }), wave(34));
  const lower = svg('g', { class: 'lower' }, svg('rect', { x: -4, y: 74, width: 278, height: 44, class: 'tape' }), wave(96));
  const joint = svg('path', { d: 'M129 52V78M165 52V78M142 65l6 6 12-14', class: 'joint' });
  el.append(upper, lower, joint);
  let off = 74;
  let base = off;
  let near = false;
  let over = false;
  const paint = () => {
    lower.setAttribute('transform', `translate(${15 + off} 0)`);
    const hit = Math.abs(off) < 3;
    if (hit && !near) app.audio.play('ui.match');
    near = hit;
    el.classList.toggle('match', hit);
  };
  const move = (x: number) => { off = clamp(x, -90, 90); paint(); };
  const settle = () => {
    if (over || !near) return;
    over = true;
    move(0);
    done(outcomeOf(spec));
  };
  draggable(el, lower, { start: () => { base = off; }, move: (dx) => move(base + dx), end: settle });
  paint();
  let held = 0;
  let stuck = false;
  return {
    el,
    onNav: (a) => { if (a === 'confirm') settle(); return a !== 'back' && a !== 'pause'; },
    frame(dt) {
      if (over) return;
      const m = app.input.heldMask();
      const dir = (m & Btn.Right ? 1 : 0) - (m & Btn.Left ? 1 : 0);
      // Chạm nhẹ thì nhích, giữ thì trượt nhanh dần.
      held = dir ? held + dt : 0;
      if (!dir) stuck = false;
      if (!dir || stuck) return;
      const was = near;
      move(off + dir * dt * (held > 350 ? 0.07 : 0.022));
      stuck = near && !was; // khớp thì khựng lại, nhả ra mới trượt tiếp
    },
  };
};

/** Hạ con dấu xuống giấy: kéo xuống, hoặc giữ nút; nhả giữa chừng thì dấu nhấc lên. */
export const stamp: ManipFactory = ({ app, spec, done }) => {
  const el = root();
  const mark = svg('g', { class: 'mark' }, svg('circle', { cx: 150, cy: 100, r: 15 }), svg('path', { d: 'M141 100h18M150 91v18' }));
  const tool = svg('g', { class: 'stamper' }, svg('rect', { x: 141, y: -8, width: 18, height: 26 }), svg('rect', { x: 132, y: 18, width: 36, height: 12 }));
  el.append(svg('rect', { x: 80, y: 72, width: 140, height: 52, class: 'sheet' }), svg('circle', { cx: 150, cy: 100, r: 18, class: 'crease' }), mark, tool);
  const DOWN = 70;
  let y = 0;
  let base = 0;
  let dragging = false;
  let armed = false;
  let over = false;
  const move = (v: number) => {
    y = clamp(v, 0, DOWN);
    tool.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
    if (y < DOWN || over) return;
    over = true;
    app.audio.play('ui.stamp');
    el.classList.add('match');
    setTimeout(() => { tool.setAttribute('transform', 'translate(0 0)'); }, 220);
    done(outcomeOf(spec));
  };
  draggable(el, tool, { start: () => { dragging = true; base = y; }, move: (_dx, dy) => { if (!over) move(base + dy); }, end: () => { dragging = false; } });
  return {
    el,
    onNav: (a) => a !== 'back' && a !== 'pause',
    frame(dt) {
      if (over || dragging) return;
      const on = app.input.confirmHeld() || (app.input.heldMask() & Btn.Down) !== 0;
      if (!on) armed = true;
      if (on && armed) move(y + dt * 0.11);
      else if (y > 0) move(y - dt * 0.2);
    },
  };
};
