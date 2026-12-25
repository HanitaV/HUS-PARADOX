/** Bot Story chỉ dùng SimSnapshot (không đọc nội bộ): đủ để đi hết mọi phòng trong test tự động. Có bộ nhớ, mỗi phòng tạo một bot. */
import { Btn, EntityFlag, type EntityView, type Rect, type SimSnapshot } from '../contract/sim';
import { thinkDs } from './bot_ds';
import { thinkGt } from './bot_gt';
import { thinkTcc } from './bot_tcc';
import { nhotMem, thinkNhot, type NhotBotOptions } from './bot_nhot';
import { xsHint } from './ext/xs_bot';
import type { EntityViewX } from './snapshot';
import { thinkZone, zoneMem } from './bot_zone';

export interface BotOptions { /** ID tương tác muốn chọn khi có nhiều (ví dụ ổ cắm D1). */ prefer?: string; /** Không bao giờ bấm nút đánh: để thử phòng noKillWin. */ pacifist?: boolean; /** Trang Riêng: thời gian tính một đề và tỷ lệ tính sai. */ /** Đỡ mọi đòn cận chiến đỡ được rồi bấm phản khi cửa mở: để đo phản đòn. Mặc định bot chỉ né. */ guard?: boolean; calc?: NhotBotOptions['calc']; slip?: NhotBotOptions['slip'] }

/** Địch của phòng: quái, trùm, hoặc đấu sĩ đối thủ. */
const hostile = (e: EntityView): boolean => e.team === 1 && (e.kind === 'enemy' || e.kind === 'boss' || e.kind === 'fighter');

interface Mem { prev: number; plat: Rect | null; cart: number; tok: number }

export function makeStoryBot(o: BotOptions = {}): (s: SimSnapshot) => number {
  const mem: Mem = { prev: 0, plat: null, cart: 0, tok: 0 };
  const zm = zoneMem();
  const nm = nhotMem();
  return (s) => (mem.prev = (o.guard ? thinkGuard(s, mem.prev) : null) ?? (s.zone ? thinkZone(s, mem.prev, zm, o.prefer, o.pacifist) : thinkNhot(s, mem.prev, nm, o) ?? thinkDs(s, mem.prev) ?? thinkGt(s, mem.prev) ?? thinkTcc(s, mem.prev) ?? think(s, mem, o)));
}

/** Đỡ khi đòn đỡ được sắp chạm; cửa phản mở thì bấm Đánh. null: không có gì để đỡ. */
function thinkGuard(s: SimSnapshot, prev: number): number | null {
  const T = s.teams[0];
  const me = s.entities.find((e) => e.id === T?.members[T.active]?.entityId);
  if (!me || !s.counter || (s.nhot && s.nhot.t > 0)) return null;
  if (s.counter.ready > 0) return prev & Btn.Attack ? 0 : Btn.Attack;
  const cx = me.x + me.w / 2;
  if (!me.threat || me.threat.ticks > 9 || me.flags & EntityFlag.Airborne) return null;
  const mine = s.telegraphs.filter((t) => t.ticksLeft > 0 && t.ticksLeft <= 14 && inside(t, cx, me.y + me.h / 2, 14));
  if (mine.some((t) => t.signal === 'sig.unblockable')) return null;
  const from = s.entities.filter((e) => hostile(e) && !(e.flags & EntityFlag.Ko)).sort((a, b) => Number(/:startup$/.test(b.state)) - Number(/:startup$/.test(a.state)) || Math.abs(a.x - me.x) - Math.abs(b.x - me.x) || a.id - b.id)[0];
  return Btn.Guard | (from && from.x + from.w / 2 < cx ? Btn.Left : Btn.Right);
}

function think(s: SimSnapshot, mem: Mem, o: BotOptions): number {
  const prev = mem.prev;
  const T = s.teams[0];
  const me = s.entities.find((e) => e.id === T?.members[T.active]?.entityId);
  if (!T || !me || me.state === 'ko') return 0;
  const cx = me.x + me.w / 2;
  const feet = me.y + me.h;
  let m = 0;
  const air = (me.flags & EntityFlag.Airborne) !== 0;
  if (!air) mem.plat = null;
  const tap = (b: number): void => { if (!(prev & b)) m |= b; };
  const holdJump = (): void => { if (me.flags & EntityFlag.Airborne) m |= prev & Btn.Jump; else tap(Btn.Jump); };

  // Giữ vật: địch gần vật đang lấy đà thì lấy thân che ở phía nó và đỡ
  const ward = s.objective?.type === 'protect' ? s.entities.find((e) => e.kind === 'prop' && e.team === 0 && e.signal === 'sig.objective') : undefined;
  if (ward) {
    const wx = ward.x + ward.w / 2;
    const hit = s.entities.find((e) => hostile(e) && e.kind !== 'boss' && /:startup$/.test(e.state) && e.stateTick >= 22 && Math.abs(e.x + e.w / 2 - wx) < 180);
    if (hit) {
      const side = hit.x + hit.w / 2 < wx ? -1 : 1;
      const to = wx + side * 15;
      const face = side < 0 ? Btn.Left : Btn.Right;
      if (Math.abs(to - cx) > 9 && Math.abs(to - cx) < 56) return to < cx ? Btn.Left : Btn.Right;
      if (Math.abs(to - cx) <= 9) return me.facing === side ? Btn.Guard : Btn.Guard | face;
    }
  }

  // Đang mang vật thì không né được: lùi khỏi vùng sắp trúng; hoặc đặt xuống để đánh con đang áp sát
  if (!o.pacifist && me.flags & EntityFlag.Carrying) {
    const hot = s.telegraphs.find((t) => t.ticksLeft > 0 && t.ticksLeft <= 26 && t.signal !== 'sig.safe' && t.signal !== 'sig.objective' && t.signal !== 'sig.probable' && inside(t, cx, me.y + me.h / 2, 24));
    const by = s.entities.filter((e) => e.kind === 'enemy' && e.state !== 'spawn' && !(e.flags & EntityFlag.Ko) && Math.abs(e.y + e.h - feet) < 50 && Math.abs(e.x + e.w / 2 - cx) < 80).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x) || a.id - b.id)[0];
    if (hot) {
      const from = by ? by.x + by.w / 2 : hot.x + (hot.w ?? 0) / 2;
      const away = from < cx ? 1 : -1;
      const wall = away > 0 ? cx > s.room.w - 40 : cx < 40;
      if (wall) holdJump(); // sát tường thì nhảy qua
      return m | ((wall ? -away : away) > 0 ? Btn.Right : Btn.Left);
    }
    if (by) { tap(Btn.Interact); return m; }
  }

  // Không đánh mà đang mang vật: đỡ đòn cận chiến rồi đi tiếp
  if (o.pacifist && me.flags & EntityFlag.Carrying) {
    const hot = s.telegraphs.find((t) => t.ticksLeft <= 7 && t.signal === 'sig.parryable' && inside(t, cx, me.y + me.h / 2, 16));
    if (hot) return hot.x + (hot.w ?? 0) / 2 < cx ? Btn.Guard | Btn.Left : Btn.Guard | Btn.Right;
  }

  // Nguy hiểm sắp nổ chồm lên mình → né; nằm ngoài thì kệ
  const danger = s.telegraphs.find((t) => t.ticksLeft > 0 && t.ticksLeft <= 5 && t.signal !== 'sig.safe' && t.signal !== 'sig.objective' && inside(t, cx, me.y + me.h / 2, 14));
  const beam = s.entities.find((e) => e.defId === 'obj.beam' && Math.abs(e.x + e.w / 2 - cx) < 26);
  if (danger || beam) { tap(Btn.Dodge); return m | (beam && beam.x > cx ? Btn.Right : beam ? Btn.Left : me.facing > 0 ? Btn.Left : Btn.Right); }

  const layer = (e: EntityView): number => e.flags & EntityFlag.Layer2;
  const foes = o.pacifist ? [] : s.entities.filter((e) => layer(e) === layer(me) && hostile(e) && !(e.flags & EntityFlag.Ko) && e.state !== 'spawn');
  let foe: EntityView | undefined = foes.sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x) || a.id - b.id)[0];
  const carrying = (me.flags & EntityFlag.Carrying) !== 0;
  const item = s.entities.find((e) => e.kind === 'payload' && !carrying);
  const type = s.objective?.type;
  const exit = s.entities.find((e) => e.defId === 'prop.exit');
  const ix = s.interacts.find((i) => i.id === o.prefer) ?? s.interacts[0];

  let goal: { x: number; y: number } | null = null;
  if (type === 'carry' && !carrying && item && !(foe && Math.abs(foe.x + foe.w / 2 - cx) < 130 && Math.abs(foe.y + foe.h - feet) < 70)) {
    goal = { x: item.x + item.w / 2, y: item.y + item.h };
    if (Math.abs(goal.x - cx) < 16 && item.y + item.h - feet > 40) { m |= Btn.Down; tap(Btn.Jump); return m; } // đang đứng trên nền cao, vật ở dưới
    if (Math.abs(goal.x - cx) < 16) { tap(Btn.Interact); return m; }
  } else if (ix && (carrying || type === 'none')) {
    goal = ix;
    if (ix.inRange && Math.abs(ix.x - cx) < 20) return Btn.Interact;
  } else if (exit && (type === 'reach' || type === 'none') && !(exit.state === 'door:locked' && foe)) goal = { x: exit.x + exit.w / 2, y: exit.y + exit.h };

  // Trận Xác suất thống kê: ghế cần đứng, nguồn cần cắt, hoặc xuống khỏi bậc
  const xs = goal ? null : xsHint(s, cx, feet);
  if (xs) {
    const dx = xs.x - cx;
    if (xs.y > feet + 10 && Math.abs(dx) < 40 && !(me.flags & EntityFlag.Airborne)) { tap(Btn.Jump); return m | Btn.Down; }
    if (Math.abs(xs.y - feet) < 6 && Math.abs(dx) < 9) {
      if (xs.act === 'stand') return Btn.Interact;
      if (xs.face * me.facing < 0) return xs.face < 0 ? Btn.Left : Btn.Right;
      if (xs.act === 'hit') tap(Btn.Attack);
      return m;
    }
    goal = xs;
  }

  const mid = (e: EntityView): number => e.x + e.w / 2;
  let stay = 0; // > 0: đánh tại chỗ trong bán kính này, không rời mục tiêu
  if (type === 'protect') {
    const prop = s.entities.find((e) => e.kind === 'prop' && e.team === 0 && e.signal === 'sig.objective');
    if (prop) {
      foe = foes.sort((a, b) => Math.abs(mid(a) - mid(prop)) - Math.abs(mid(b) - mid(prop)) || a.id - b.id)[0];
      if (!foe) goal = { x: mid(prop), y: prop.y + prop.h };
    }
  } else if (type === 'hold') {
    const z = s.entities.find((e) => e.defId === 'prop.hold_zone');
    if (z) {
      const near = foe && Math.abs(mid(foe) - mid(z)) < 150 && Math.abs(foe.y + foe.h - feet) < 70;
      if (!near) goal = { x: mid(z), y: z.y + z.h };
      stay = 26;
    }
  } else if (type === 'escort') {
    const carts = s.entities.filter((e) => e.kind === 'payload' && e.team === 0);
    const helped = (c: EntityView): boolean => s.entities.some((n) => n.kind === 'npc' && Math.abs(n.x - c.x) < 30 && Math.abs(n.y + n.h - c.y - c.h) < 4);
    const want = carts.slice().sort((a, b) => Number(b.state === 'blocked') - Number(a.state === 'blocked') || Number(helped(a)) - Number(helped(b)) || a.x - b.x)[0];
    let c = carts.find((x) => x.id === mem.cart);
    if (!c || (want && want !== c && (want.state === 'blocked' && c.state !== 'blocked' || helped(c) || want.x < c.x - 200))) c = want;
    if (c) {
      mem.cart = c.id;
      const lvl = Math.abs(feet - c.y - c.h) < 8;
      const at = c;
      foe = foes.filter((e) => Math.abs(mid(e) - mid(at)) < 120 && Math.abs(e.y + e.h - at.y - at.h) < 50).sort((a, b) => Math.abs(mid(a) - mid(at)) - Math.abs(mid(b) - mid(at)) || a.id - b.id)[0];
      if (lvl && carts.length > 1 && T.tagCd === 0 && !helped(c) && Math.abs(mid(c) - cx) < 50 && T.members.some((x, i) => i !== T.active && !x.ko)) { tap(Btn.Tag); return m; }
      if (!foe || !lvl) { goal = { x: mid(c), y: c.y + c.h }; stay = 40; }
    }
  } else if (type === 'sort') {
    const toks = s.entities.filter((e) => e.defId.startsWith('prop.sort.') && e.state !== 'locked');
    const mine = toks.filter((e) => layer(e) === layer(me));
    const tok = mine.find((e) => e.id === mem.tok) ?? mine.sort((a, b) => Math.abs(mid(a) - cx) - Math.abs(mid(b) - cx) || a.id - b.id)[0];
    if (foe && Math.abs(mid(foe) - cx) < 60) { /* dọn địch sát người trước */ }
    else if (!tok && toks.length) {
      if (T.members.some((x, i) => i !== T.active && !x.ko)) { if (T.tagCd === 0) tap(Btn.Tag); if (!foe) return m; }
      else { const door = s.entities.find((e) => e.defId === 'prop.layer_door'); if (door) { goal = { x: mid(door), y: door.y + door.h }; if (Math.abs(goal.x - cx) < 8) return 0; } }
    } else if (tok) {
      mem.tok = tok.id;
      const mark = tok.defId.slice('prop.sort.'.length);
      const z = s.entities.filter((e) => e.defId === `prop.sort_zone.${mark}` && e.state !== 'locked' && layer(e) === layer(me)).sort((a, b) => Math.abs(mid(a) - mid(tok)) - Math.abs(mid(b) - mid(tok)) || a.id - b.id)[0];
      if (z) {
        const ty = tok.y + tok.h;
        // Vật trên nền cao: đẩy qua mép gần nhất cho rơi xuống trước, rồi mới nhắm vùng
        const on = z.y + z.h > ty + 8 ? s.room.platforms.find((r) => Math.abs(r.y - ty) < 2 && mid(tok) >= r.x - 9 && mid(tok) <= r.x + r.w + 9) : undefined;
        const dir = (on ? mid(tok) < on.x + on.w / 2 : mid(z) < mid(tok)) ? -1 : 1;
        const gap = (mid(tok) - cx) * dir; // > 0: mình đang ở đúng phía sau
        if (!air && Math.abs(ty - feet) < 20 && gap > 6) return dir < 0 ? Btn.Left : Btn.Right;
        goal = { x: mid(tok) - dir * 26, y: ty };
        if (Math.abs(ty - feet) < 20) { // vòng ra sau: nhảy qua vật
          const w = goal.x < cx ? Btn.Left : Btn.Right;
          if (air) m |= prev & Btn.Jump;
          else if (Math.abs(mid(tok) - cx) < 34) holdJump();
          return m | w;
        }
      }
    }
  }
  if (goal && foe && (type === 'hold' || type === 'escort') && Math.abs(goal.x - cx) < stay && Math.abs(goal.y - feet) < 24 && Math.abs(mid(foe) - cx) < (me.defId === 'linh' ? 110 : 34)) goal = null;

  if (foe && !goal) {
    const dx = foe.x + foe.w / 2 - cx;
    const range = me.defId === 'linh' ? 110 : 30;
    if (Math.abs(dx) > range) m |= dx < 0 ? Btn.Left : Btn.Right;
    else {
      if (dx * me.facing < 0) m |= dx < 0 ? Btn.Left : Btn.Right;
      const high = feet - (foe.y + foe.h) > 24;
      if (high) holdJump();
      if (!high || (me.flags & EntityFlag.Airborne && me.state !== 'jump') || feet - (foe.y + foe.h) < 14) tap(Btn.Attack);
      if (s.tick % 97 < 2 || ((me as EntityViewX).sheets?.flow ?? 0) > 0) tap(Btn.Skill1); // Đạt: còn mạch thì rút tiếp
      if (s.tick % 131 < 2) tap(Btn.Skill2);
      if (T.energy >= 75) tap(Btn.Ultimate);
    }
    return m | gapJump(s, cx, feet, m, prev, me.flags);
  }
  if (!goal) return 0;
  if (goal.y > feet + 20 && Math.abs(goal.x - cx) < 150 && !(me.flags & EntityFlag.Airborne) && !(prev & Btn.Jump) && s.room.platforms.some((r) => Math.abs(r.y - feet) < 1 && me.x + me.w > r.x && me.x < r.x + r.w)) m |= Btn.Down | Btn.Jump;
  if (goal.y < feet - 20 || (air && mem.plat && feet > mem.plat.y - 4)) {
    // Leo: tìm nền thấp nhất ở trên mà với tới được, đứng dưới nó rồi nhảy
    const gx = goal.x;
    if (!air || !mem.plat) {
      mem.plat = s.room.platforms.filter((r) => r.y < feet - 6 && r.y >= feet - 46).sort((a, b) => dist(a, cx) + dist(a, gx) - dist(b, cx) - dist(b, gx) || a.y - b.y)[0] ?? null;
    }
    const p = mem.plat;
    if (p) {
      const tx = Math.max(p.x + 14, Math.min(p.x + p.w - 14, cx));
      if (Math.abs(tx - cx) > 3) m |= tx < cx ? Btn.Left : Btn.Right;
      if (Math.abs(tx - cx) < 46) holdJump();
      return m;
    }
  }
  if (Math.abs(goal.x - cx) > (stay ? 8 : 4)) m |= goal.x < cx ? Btn.Left : Btn.Right;
  return m | gapJump(s, cx, feet, m, prev, me.flags);
}

const dist = (r: { x: number; w: number }, x: number): number => (x < r.x ? r.x - x : x > r.x + r.w ? x - r.x - r.w : 0);

function gapJump(s: SimSnapshot, cx: number, feet: number, m: number, prev: number, flags: number): number {
  const dir = m & Btn.Left ? -1 : m & Btn.Right ? 1 : 0;
  if (!dir) return 0;
  if (flags & EntityFlag.Airborne) return prev & Btn.Jump;
  const ahead = cx + dir * 3;
  const ok = [...s.room.solids, ...s.room.platforms].some((r) => ahead >= r.x && ahead <= r.x + r.w && r.y >= feet - 2);
  return ok || prev & Btn.Jump ? 0 : Btn.Jump;
}

function inside(t: SimSnapshot['telegraphs'][number], x: number, y: number, pad: number): boolean {
  if (t.shape === 'circle') return Math.abs(x - t.x) <= (t.r ?? 0) + pad && Math.abs(y - t.y) <= (t.r ?? 0) + pad;
  if (t.shape === 'line') {
    const x2 = t.x2 ?? t.x;
    const y2 = t.y2 ?? t.y;
    return x >= Math.min(t.x, x2) - pad && x <= Math.max(t.x, x2) + pad && y >= Math.min(t.y, y2) - pad && y <= Math.max(t.y, y2) + pad;
  }
  return x >= t.x - pad && x <= t.x + (t.w ?? 0) + pad && y >= t.y - pad && y <= t.y + (t.h ?? 0) + pad;
}
