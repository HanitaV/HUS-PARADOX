/** Hai cơ chế trận cuối của Xác suất thống kê: B1 cắt nguồn phụ thuộc, C2 đưa chỗ vắng vào mẫu. */
import type { Data, Ent } from '../types';
import { cxOf, cyOf, feetOf, type World } from '../world';
import { registerGimmick, type ObjectiveProgress } from './registry';
import { ABSENT, COPY, crack, expose, fillSeat, goalStep, link, mergeCopy, num, SEATED, setSignal, SOURCE, struck, unlink } from './xs_common';

/** Nhãn khi trùm đang núp sau bản trùng; null = để mục tiêu trùm mặc định. */
function copiesView(w: World, b: Ent): ObjectiveProgress | null {
  if (!b.data['sealed'] || b.hp <= 0) return null;
  const left = w.objects(1, COPY).length;
  const total = num(w, 'copiesGimmick');
  return { progress: Math.max(0, total - left), goal: total, labelKey: 'obj.sim.xs_copies', params: { left } };
}
const goalView = (d: Data, labelKey: string): ObjectiveProgress => ({ progress: d['xsHave'], goal: d['xsNeed'], labelKey, params: { have: d['xsHave'], need: d['xsNeed'] } });
const done = (d: Data): boolean => d['xsHave'] >= d['xsNeed'];

// ───────── B1: ba bản ghi, một gốc ─────────

const srcs = (w: World, d: Data): Ent[] => (d['src'] as number[]).map((id) => w.ent(id)).filter((e): e is Ent => !!e);

registerGimmick('g.b1.dependent_sources', {
  init(w, _b, d) {
    const R = w.s.room;
    // Cột anten giữa sân: thêm một bậc cao; hai bên đứng trên bậc có sẵn của arena
    R.platforms.push({ x: R.w / 2 - 52, y: R.floor - 88, w: 104, h: 6 });
    const spots = [0.242, 0.5, 0.758].map((k) => k * R.w);
    d['src'] = spots.map((x, i) => w.spawn(SOURCE, 1, x, i === 1 ? R.floor - 88 : (w.groundBelow(x, R.floor - 60) ?? R.floor)).id);
    d['root'] = w.randInt(3);
    d['cut'] = [false, false, false];
    d['last'] = -1;
    d['t'] = 0;
    d['dark'] = 0;
    d['rootHits'] = 0;
    d['rootT'] = 0;
    d['depHits'] = [0, 0, 0];
    d['links'] = {};
    d['xsNeed'] = 2;
    d['xsHave'] = 0;
    d['xsDeps'] = 2;
  },
  tick(w, b, d) {
    const all = srcs(w, d);
    const root = all[d['root'] as number];
    if (!root) return;
    const cut = d['cut'] as boolean[];
    if (done(d)) { for (const e of all) struck(e); return; }
    if (d['dark'] > 0) d['dark']--;
    else d['t'] = (d['t'] + 1) % num(w, 'beat');
    const emit = num(w, 'emit');
    const emitting = d['dark'] === 0 && d['t'] < emit;
    const receiving = d['dark'] === 0 && d['t'] >= emit && d['t'] < emit + num(w, 'receive');
    if (emitting && d['t'] === 0) w.cue('cue.sim.xs_pulse', cxOf(root), cyOf(root));
    w.setState(root, emitting ? 'emit' : 'idle');

    if (d['rootT'] > 0) d['rootT']--;
    else d['rootHits'] = 0;
    if (struck(root)) {
      d['rootT'] = num(w, 'rootWindow');
      if (++d['rootHits'] >= num(w, 'rootHits')) return regrow(w, d, root);
    }
    all.forEach((e, i) => {
      if (e === root || cut[i]) { if (e !== root) struck(e); return; }
      const hit = struck(e);
      w.setState(e, receiving ? 'receive' : 'idle');
      setSignal(e, receiving ? 'sig.objective' : null);
      const hits = d['depHits'] as number[];
      hits[i] = receiving ? (hits[i] ?? 0) + (hit ? 1 : 0) : 0;
      if ((hits[i] as number) < num(w, 'depHits')) { link(w, d, `s${i}`, { x: cxOf(root), y: cyOf(root) - 8 }, { x: cxOf(e), y: cyOf(e) + 4 }, receiving); return; }
      cut[i] = true;
      d['last'] = i;
      unlink(w, d, `s${i}`);
      w.setState(e, 'cut');
      setSignal(e, null);
      w.cue('cue.sim.xs_cut', cxOf(e), cyOf(e));
      sync(w, d);
      expose(w, b, num(w, 'cutOpen'), num(w, 'cutStagger'));
    });
  },
  gate(w, _b, d, outcome) {
    if (!done(d)) return null;
    for (const e of srcs(w, d)) w.setState(e, 'cut'); // gốc tắt thì cả ba cùng tắt
    return outcome;
  },
  view: (w, b, d) => (done(d) ? copiesView(w, b) : goalView(d, 'obj.sim.xs_sources')),
});

function sync(w: World, d: Data): void {
  const n = (d['cut'] as boolean[]).filter(Boolean).length;
  d['xsDeps'] = 2 - n;
  goalStep(w, d, n);
}
/** Cắt nhầm gốc: cả sân tối một nhịp rồi dây vừa cắt mọc lại. Không gây sát thương. */
function regrow(w: World, d: Data, root: Ent): void {
  const cut = d['cut'] as boolean[];
  d['rootHits'] = 0;
  d['rootT'] = 0;
  d['t'] = 0;
  d['dark'] = num(w, 'dark');
  if (d['last'] >= 0 && cut[d['last']]) cut[d['last']] = false;
  d['last'] = cut.indexOf(true);
  for (const e of srcs(w, d)) { setSignal(e, null); if (!cut[(d['src'] as number[]).indexOf(e.id)]) w.setState(e, 'idle'); }
  w.cue('cue.sim.xs_regrow', cxOf(root), cyOf(root));
  sync(w, d);
}

// ───────── C2: bảy chỗ vắng ─────────

/** Bảy ghế vắng, đối xứng quanh giảng đường: [tỉ lệ ngang, độ cao tìm nền phía trên sàn]. Ghế thứ tư nằm giữa chỗ đông. */
const SEATS: readonly (readonly [number, number])[] = [[0.099, 50], [0.25, 90], [0.401, 50], [0.5, 4], [0.599, 50], [0.75, 90], [0.901, 50]];
const CROWD: readonly number[] = [-66, -36, 36, 66];

registerGimmick('g.c2.absent_sample', {
  init(w, _b, d) {
    const R = w.s.room;
    for (const o of CROWD) w.spawn(SEATED, -1, R.w / 2 + o, R.floor);
    d['seats'] = SEATS.map(([k, up]) => {
      const x = k * R.w;
      const e = w.spawn(ABSENT, -1, x, w.groundBelow(x, R.floor - up) ?? R.floor);
      setSignal(e, 'sig.objective');
      e.state = 'absent';
      return e.id;
    });
    d['xsNeed'] = SEATS.length;
    d['xsHave'] = 0;
    d['xsSpread'] = 0;
  },
  tick(w, b, d) {
    for (const id of d['seats'] as number[]) {
      const e = w.ent(id);
      if (!e || e.data['counted'] || !fillSeat(w, e, num(w, 'absentHold'))) continue;
      e.data['counted'] = true;
      delete e.data['meter'];
      setSignal(e, null);
      w.setState(e, 'counted');
      w.cue('cue.sim.xs_seat', cxOf(e), feetOf(e));
      goalStep(w, d, d['xsHave'] + 1);
      d['xsSpread'] = d['xsHave'] / d['xsNeed'];
      const copy = w.objects(1, COPY)[0];
      if (copy) mergeCopy(w, b, copy); // đang núp sau bản trùng: chỗ vắng thế một bản
      else crack(b, num(w, 'seatOpen'));
    }
  },
  gate: (_w, _b, d, outcome) => (done(d) ? outcome : null),
  view: (w, b, d) => (done(d) ? copiesView(w, b) : goalView(d, 'obj.sim.xs_seats')),
});
