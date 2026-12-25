/** Bot đi trong khu rộng: tìm đường theo ô (snapshot.zone), rồi theo mặt đứng trong ô; đánh địch chắn lối. Chỉ đọc SimSnapshot. */
import { Btn, EntityFlag, type EntityView, type SimSnapshot } from '../contract/sim';
import { CELL_H, CELL_W, type Side } from '../contract/zone';
import { FLOOR_Y, STEP } from './zone/assemble';
import type { EntityViewX } from './snapshot';
import { route, surfAt, surfaces, type Hop, type Surf } from './zone/nav';

export interface ZoneMem { hop: Hop | null; key: string; S: Surf[]; geo: string; foes: Record<number, number>; stand?: number; foeT: number; still: number; x: number; y: number; shake: number; px: number }
export const zoneMem = (): ZoneMem => ({ hop: null, key: '', S: [], geo: '', foes: {}, foeT: 0, still: 0, x: 0, y: 0, shake: 0, px: 0 });

/** Ô kế tiếp trên đường ngắn nhất theo lối thông. */
export function nextSide(z: NonNullable<SimSnapshot['zone']>, from: number, to: number): Side | null {
  const byPos = new Map(z.cells.map((c) => [`${c.cx},${c.cy}`, c]));
  const first = new Map<number, Side>();
  const seen = new Set([from]);
  let layer = [from];
  while (layer.length) {
    const next: number[] = [];
    for (const i of layer) {
      const c = z.cells[i];
      if (!c) continue;
      for (const s of c.open) {
        const n = byPos.get(`${c.cx + STEP[s][0]},${c.cy + STEP[s][1]}`);
        if (!n || seen.has(n.i)) continue;
        seen.add(n.i);
        first.set(n.i, i === from ? s : (first.get(i) as Side));
        if (n.i === to) return first.get(n.i) as Side;
        next.push(n.i);
      }
    }
    layer = next;
  }
  return null;
}

/** `prefer`: id nút muốn tới, hoặc 'zone.door.<id>'. Trống thì cửa chưa xong đầu tiên không khóa. */
export function thinkZone(s: SimSnapshot, prev: number, mem: ZoneMem, prefer?: string, pacifist = false): number {
  const z = s.zone;
  const T = s.teams[0];
  const me = s.entities.find((e) => e.id === T?.members[T.active]?.entityId);
  if (!z || !T || !me || me.state === 'ko') return 0;
  const cx = me.x + me.w / 2;
  const feet = me.y + me.h;
  const vx = cx - mem.px;
  mem.px = cx;
  const air = (me.flags & EntityFlag.Airborne) !== 0;
  const tap = (b: number): number => (prev & b ? 0 : b);
  const want = prefer?.replace(/^zone\.(door|shortcut)\./, '').replace(/\.(cut|entry)$/, '');
  const node = (want ? z.cells.find((c) => c.nodeId === want) : undefined) ?? z.cells.find((c) => c.role === 'landmark' && !c.done && !c.locked) ?? z.cells.find((c) => c.role === 'exit');
  if (!node) return 0;

  // Né vùng sắp nổ và tia quét
  const inside = (t: SimSnapshot['telegraphs'][number]): boolean => {
    const y = me.y + me.h / 2;
    if (t.shape === 'circle') return Math.abs(cx - t.x) <= (t.r ?? 0) + 14 && Math.abs(y - t.y) <= (t.r ?? 0) + 14;
    const x2 = t.shape === 'line' ? (t.x2 ?? t.x) : t.x + (t.w ?? 0);
    const y2 = t.shape === 'line' ? (t.y2 ?? t.y) : t.y + (t.h ?? 0);
    return cx >= Math.min(t.x, x2) - 14 && cx <= Math.max(t.x, x2) + 14 && y >= Math.min(t.y, y2) - 14 && y <= Math.max(t.y, y2) + 14;
  };
  const pitAt = (x: number): boolean => !air && !s.room.solids.some((r) => x >= r.x && x <= r.x + r.w && r.y >= feet - 2 && r.y < feet + 24) && !s.room.platforms.some((r) => x >= r.x && x <= r.x + r.w && r.y >= feet - 2 && r.y < feet + 60);
  const beam = s.entities.find((e) => e.defId === 'obj.beam' && Math.abs(e.x + e.w / 2 - cx) < 26 && e.y < feet && e.y + e.h > me.y);
  const danger = s.telegraphs.some((t) => t.ticksLeft > 0 && t.ticksLeft <= 5 && t.style !== 'pulse' && t.signal !== 'sig.safe' && t.signal !== 'sig.objective' && inside(t));
  if (beam || danger) {
    const d = beam ? (beam.x > cx ? 1 : -1) : -me.facing;
    const safe = pitAt(cx + d * 70) || pitAt(cx + d * 40) ? -d : d;
    return tap(Btn.Dodge) | (safe > 0 ? Btn.Right : Btn.Left);
  }

  const geo = `${z.at}:${s.room.solids.reduce((a, r) => a + r.h, 0)}:${s.room.platforms.length}`; // nền gập đổi thì tính lại đường
  if (geo !== mem.geo) {
    mem.geo = geo;
    const pits = s.room.solids.filter((r) => r.h === 6);
    mem.S = surfaces(s.room.solids, s.room.platforms, pits);
    mem.key = '';
  }

  // Địch gần, cùng tầng: đánh. Dằng dai quá thì bỏ qua một lúc.
  const wall = (e: EntityView): boolean => s.room.solids.some((r) => r.y < feet - 34 && r.y + r.h > feet - 14 && Math.max(cx, e.x) > r.x && Math.min(cx, e.x + e.w) < r.x + r.w);
  if (!air) mem.stand = feet;
  const stand = mem.stand ?? feet; // chọn mục tiêu theo mặt sàn vừa đứng: theo chân lúc đang nhảy thì mục tiêu bật tắt mãi, nhảy tại chỗ không dứt
  if (mem.foeT < 0) mem.foeT++;
  const foe = pacifist || mem.foeT < 0 ? undefined : s.entities.filter((e) => e.kind === 'enemy' && !(e.flags & EntityFlag.Ko) && e.state !== 'spawn' && Math.abs(e.x + e.w / 2 - cx) < 130 && e.y + e.h - stand > -64 && e.y + e.h - stand < 30 && !wall(e)) // thấp hơn một bậc thì vung tay không tới: đi xuống đã
    .sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x) || a.id - b.id)[0];
  if (foe && (!air || mem.hop === null)) {
    // Đánh mãi không trúng (nó bay cao, nó ở bên kia hố) thì đi tiếp
    // Chỉ con mới gặp hoặc con vừa mất máu mới tính là có tiến triển: đổi qua đổi lại giữa hai con không với tới thì vẫn phải bỏ
    if ((foe.hp ?? 0) < (mem.foes[foe.id] ?? Infinity)) mem.foeT = 0;
    mem.foes[foe.id] = foe.hp ?? 0;
    if (++mem.foeT > 200) mem.foeT = -300;
    mem.key = '';
    mem.hop = null;
    const dx = foe.x + foe.w / 2 - cx;
    const toward = dx < 0 ? Btn.Left : Btn.Right;
    const range = me.defId === 'linh' ? 110 : 30;
    const ahead = cx + Math.sign(dx) * (me.w / 2 + 4);
    const step = s.room.solids.some((r) => ahead > r.x && ahead < r.x + r.w && r.y < feet - 1 && r.y >= feet - 44);
    if (Math.abs(dx) > range && pitAt(cx + Math.sign(dx) * 14)) { mem.foeT = -120; return 0; }
    if (Math.abs(dx) > range) return toward | (air ? prev & Btn.Jump : step ? tap(Btn.Jump) : 0);
    let m = dx * me.facing < 0 ? toward : 0;
    const high = feet - (foe.y + foe.h);
    if (high > 24) m |= air ? prev & Btn.Jump : tap(Btn.Jump);
    if (high <= 24 || (air && me.state !== 'jump')) m |= tap(Btn.Attack);
    if (s.tick % 97 < 2 || ((me as EntityViewX).sheets?.flow ?? 0) > 0) m |= tap(Btn.Skill1);
    if (s.tick % 131 < 2) m |= tap(Btn.Skill2);
    if (T.energy >= 75) m |= tap(Btn.Ultimate);
    return m;
  }

  // Kẹt lâu một chỗ: nhúc nhích ngược lại rồi tính lại đường
  if (Math.abs(cx - mem.x) > 6 || Math.abs(feet - mem.y) > 6) { mem.x = cx; mem.y = feet; mem.still = 0; } else mem.still++;
  if (mem.still > 100) { mem.shake = 24; mem.still = 0; mem.key = ''; }
  if (mem.shake > 0) { mem.shake--; return (s.tick % 200 < 100 ? Btn.Left : Btn.Right) | (air ? prev & Btn.Jump : tap(Btn.Jump)); }

  if (air) {
    const land = mem.hop?.land;
    const top = mem.hop ? mem.S[mem.hop.to]?.y : undefined; // bậc sát nhau: đã qua khỏi mặt cần đáp thì nhả nút, không thì vọt luôn bậc trên
    let m = mem.hop?.kind === 'jump' && !(top !== undefined && mem.hop.from === mem.hop.land && feet < top - 8) ? prev & Btn.Jump : 0;
    const aim = cx + (Math.abs(vx) < 6 ? vx * 3 : 0); // hãm trước khi tới, không thì đáp xuống rồi trượt khỏi mép
    if (land !== undefined && Math.abs(land - aim) > 3) m |= land < aim ? Btn.Left : Btn.Right;
    return m;
  }

  // Đích trong ô này, hoặc cửa sang ô kế
  const here = z.cells[z.at];
  if (!here) return 0;
  let gx: number;
  let gy: number;
  const crank = s.interacts.find((i) => i.id.startsWith('zone.crank.') && Math.abs(i.y - feet) < 30 && Math.abs(i.x - cx) < 24);
  if (crank?.inRange) return tap(Btn.Interact);
  if (node.i === z.at) {
    const ix = s.interacts.find((i) => i.id === `zone.door.${node.nodeId}` || i.id.startsWith(`zone.shortcut.${node.nodeId}.`)) ?? s.interacts.find((i) => i.id.startsWith(`zone.pickup.${z.at}.`));
    if (!ix) return 0;
    // Cửa có người canh: đi tìm con còn lại trong ô
    const guard = pacifist || !ix.locked ? undefined : s.entities.filter((e) => e.kind === 'enemy' && !(e.flags & EntityFlag.Ko) && Math.floor((e.x + e.w / 2) / CELL_W) === here.cx && Math.floor((e.y + e.h - 2) / CELL_H) === here.cy)
      .sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x) || a.id - b.id)[0];
    if (!guard && ix.inRange && Math.abs(ix.x - cx) < 16 && Math.abs(ix.y - feet) < 6) return tap(Btn.Interact);
    gx = guard ? guard.x + guard.w / 2 : ix.x;
    gy = guard ? guard.y + guard.h : ix.y;
    if (guard) mem.foeT = Math.max(mem.foeT, 0);
  } else {
    const side = nextSide(z, z.at, node.i);
    if (!side) return 0;
    const [dx, dy] = STEP[side];
    gx = (here.cx + dx) * CELL_W + (dx > 0 ? 34 : dx < 0 ? CELL_W - 34 : CELL_W / 2);
    gy = (here.cy + dy) * CELL_H + FLOOR_Y;
  }
  const i = surfAt(mem.S, cx, feet);
  let j = surfAt(mem.S, gx, gy);
  if (i >= 0 && j < 0 && node.i !== z.at) {
    // Sát cửa bên kia không có sàn (hố, bậc): lên sàn bên này trước rồi mới bước qua
    const side = gx < here.cx * CELL_W ? 1 : -1;
    const near = surfAt(mem.S, side > 0 ? here.cx * CELL_W + 40 : (here.cx + 1) * CELL_W - 40, here.cy * CELL_H + FLOOR_Y);
    if (near >= 0 && near !== i) j = near;
  }
  if (i < 0 || j < 0) return gx < cx ? Btn.Left : Btn.Right;
  const walk = (x: number): number => (Math.abs(x - cx) <= 3 ? 0 : x < cx ? Btn.Left : Btn.Right);
  if (i === j) { mem.hop = null; return walk(gx); }
  const key = `${i}>${j}`;
  if (key !== mem.key) {
    mem.key = key;
    // Kệ còn đóng ngay trên cùng mặt sàn: quay tay quay ở đây, đừng vòng qua tầng khác (hai ô sẽ kéo qua kéo lại mãi)
    const near = Math.abs((mem.S[i] as Surf).y - (mem.S[j] as Surf).y) < 4 ? s.interacts.filter((v) => v.id.startsWith('zone.crank.') && surfAt(mem.S, v.x, v.y) === i && (v.x - cx) * (gx - v.x) >= 0).sort((p, q) => Math.abs(p.x - cx) - Math.abs(q.x - cx))[0] : undefined;
    mem.hop = near ? { to: i, kind: 'drop', from: near.x, land: near.x } : route(mem.S, s.room.solids, i, j, cx);
    if (!mem.hop) {
      // Bị kệ chắn: tới tay quay gần nhất với tới được
      for (const c of s.interacts.filter((v) => v.id.startsWith('zone.crank.')).sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))) {
        j = surfAt(mem.S, c.x, c.y);
        const h = j === i ? { to: j, kind: 'drop' as const, from: c.x, land: c.x } : route(mem.S, s.room.solids, i, j, cx);
        if (h) { mem.hop = h; break; }
      }
    }
  }
  const h = mem.hop;
  if (!h) return 0;
  if (h.kind === 'drop') return walk(h.land);
  if (Math.abs(h.from - cx) > 3) return walk(h.from);
  if (h.kind === 'through') return tap(Btn.Jump) | Btn.Down;
  if (Math.abs(h.land - cx) > 40 && vx * (h.land - cx) < -20) return 0; // còn trượt ngược hướng nhảy thì đứng lại đã, không thì nhảy hụt
  return tap(Btn.Jump) | walk(h.land);
}
