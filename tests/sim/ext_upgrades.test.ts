import { describe, expect, it } from 'vitest';
import type { Sim, SimEvent } from '../../src/contract/sim';
import type { RoomSpec } from '../../src/contract/content';
import { validateCombatContent } from '../../src/sim';
import { Btn, db, ent, run } from './util';
import { custom, find, wave } from './ext_util';

interface Up { id: string; nameKey: string; descKey: string; costKey: string | null; cursed: boolean; pools: string[]; status: string }
const ups = (db.files['content/combat/upgrades.json'] as { upgrades: Up[] }).upgrades;
const vi = (Object.values(import.meta.glob('../../locales/vi/content/combat.json', { eager: true, import: 'default' })) as Record<string, string>[])[0]!;
const cx = (e: { x: number; w: number }): number => e.x + e.w / 2;

/** Phòng đấm bao: một quái trâu đứng lì, `foe` có thể đổi. */
const lab = (up: string[], members = ['an', 'son'], o: Partial<RoomSpec> = {}): Sim =>
  custom({ template: 'corridor', screens: 1, objective: { type: 'survive', seconds: 900 }, waves: [wave('mini.khu_gauss')], ...o }, members, { upgrades: up });
const foe = (s: Sim) => s.snapshot().entities.find((e) => e.kind === 'enemy');
function reach(s: Sim, gap = 26): void { for (let i = 0; i < 400; i++) { const f = foe(s); if (f && f.state !== 'spawn' && cx(f) - cx(ent(s, 0)) <= gap) return; s.step([Btn.Right]); } }
const hits = (ev: SimEvent[]) => ev.filter((e) => e.type === 'hit' && e.attackerId !== 0) as Extract<SimEvent, { type: 'hit' }>[];
const T = (s: Sim) => s.snapshot().teams[0]!;
/** Bấm một nút rồi chờ n tick, trả đòn mà đội mình đánh trúng quái. */
function tap(s: Sim, b: number, n: number): Extract<SimEvent, { type: 'hit' }>[] {
  s.drainEvents();
  s.step([b]);
  const ids = new Set(s.snapshot().entities.filter((e) => e.kind === 'enemy').map((e) => e.id));
  const first = s.drainEvents();
  return hits([...first, ...run(s, n)]).filter((e) => ids.has(e.targetId));
}
const swing = (s: Sim): number => { const h = tap(s, Btn.Attack | Btn.Right, 40); return h[0]?.damage ?? 0; };
/** Đánh cho tới khi trúng `n` đòn, trả số đòn đã trúng. */
function pound(s: Sim, n: number, each: (h: Extract<SimEvent, { type: 'hit' }>) => void = () => {}): number {
  let c = 0;
  for (let i = 0; i < 6000 && c < n && !s.result(); i++) {
    const f = foe(s);
    const dx = f ? cx(f) - cx(ent(s, 0)) : 0;
    s.step([(Math.abs(dx) > 26 ? 0 : i % 2 ? Btn.Attack : 0) | (dx < 0 ? Btn.Left : Btn.Right)]);
    for (const e of hits(s.drainEvents())) if (e.targetId === f?.id) { c++; each(e); }
  }
  return c;
}
/** Chờ tới khi quái ra đòn trúng, input theo tick còn lại của telegraph cận chiến. */
function meet(s: Sim, act: (left: number) => number, max = 1500): SimEvent[] {
  const out: SimEvent[] = [];
  for (let i = 0; i < max; i++) {
    const f = foe(s);
    const m = f && /swipe:startup/.test(f.state) ? 42 - f.stateTick : 99;
    s.step([act(m)]);
    const ev = s.drainEvents();
    out.push(...ev);
    if (ev.some((e) => e.type === 'parry' || (e.type === 'dodge' && e.perfect) || (e.type === 'hit' && f && e.attackerId === f.id))) return out;
  }
  return out;
}

describe('danh mục', () => {
  it('16–20 món dùng được, ID không trùng, validator sạch', () => {
    const ok = ups.filter((u) => u.status === 'implemented');
    expect(ok.length).toBeGreaterThanOrEqual(16);
    expect(ok.length).toBeLessThanOrEqual(20);
    expect(new Set(ups.map((u) => u.id)).size).toBe(ups.length);
    expect(validateCombatContent(db).filter((e) => e.includes('up.'))).toEqual([]);
  });
  it('mỗi nhóm thưởng đủ món, kể cả khi đã cầm 3 món của chính nhóm đó', () => {
    const n = (p: string): number => ups.filter((u) => u.status === 'implemented' && u.pools.includes(p)).length;
    for (const p of ['pool.basic', 'pool.gt', 'pool.ds', 'pool.xs', 'pool.boss']) expect(n(p), p).toBeGreaterThanOrEqual(6);
  });
  it('3–4 món cursed, đều nêu chi phí; chữ đủ, NFC, đúng độ dài', () => {
    expect(ups.filter((u) => u.cursed).length).toBeGreaterThanOrEqual(3);
    expect(ups.filter((u) => u.cursed).length).toBeLessThanOrEqual(4);
    for (const u of ups) {
      expect(u.cursed).toBe(u.costKey !== null);
      for (const [k, max] of [[u.nameKey, 32], [u.descKey, 120], ...(u.costKey ? [[u.costKey, 120]] : [])] as [string, number][]) {
        expect(vi[k], k).toBeTruthy();
        expect(vi[k]!.length, k).toBeLessThanOrEqual(max);
        expect(vi[k]).toBe(vi[k]!.normalize('NFC'));
      }
    }
  });
});

describe('từng món đổi hành vi đo được', () => {
  it('Dây kéo dài: với xa hơn', () => {
    const at = (up: string[]): number => { const s = lab(up, ['an']); reach(s, 52); return tap(s, Btn.Attack, 12).length; };
    expect(at([])).toBe(0);
    expect(at(['up.day_keo_dai'])).toBe(1);
  });
  it('Mực chưa khô: đòn mạnh hơn, máu tối đa thấp hơn', () => {
    const a = lab([]);
    const b = lab(['up.muc_chua_kho']);
    expect(ent(b, 0).maxHp).toBe(950);
    reach(a); reach(b);
    expect(swing(b)).toBeGreaterThan(swing(a) * 1.25);
  });
  it('Thước chia khoảng và Cục tẩy mòn: né sát đòn mới có tác dụng', () => {
    const s = lab(['up.thuoc_chia_khoang'], ['an']);
    reach(s, 40);
    const ev = meet(s, (l) => (l <= 3 ? Btn.Dodge | Btn.Right : 0));
    expect(ev.some((e) => e.type === 'dodge' && e.perfect)).toBe(true);
    run(s, 20);
    const face = cx(foe(s)!) < cx(ent(s, 0)) ? Btn.Left : Btn.Right;
    expect(tap(s, Btn.Attack | face, 20)[0]?.damage).toBe(51); // 34 × 1,5

    const beam = (up: string[]): number => {
      const t = custom({ template: 'arena', objective: { type: 'survive', seconds: 900 }, waves: [wave('enemy.tia_quet')] }, ['an'], { upgrades: up });
      for (let i = 0; i < 1500; i++) {
        const b = find(t, 'obj.beam')[0];
        const p = ent(t, 0);
        const near = b && Math.abs(cx(b) - cx(p)) < 26;
        t.step([near ? Btn.Dodge | (cx(b) < cx(p) ? Btn.Left : Btn.Right) : 0]);
        if (t.drainEvents().some((e) => e.type === 'dodge' && e.perfect)) { run(t, 1); return find(t, 'obj.beam').length; }
      }
      return -1;
    };
    expect(beam([])).toBe(1);
    expect(beam(['up.cuc_tay'])).toBe(0);
  });
  it('Toán cao cấp VNU: mang ít món thì vô dụng, mang thêm đủ 4 món thì cứ 10 đòn trúng có một cú sách', () => {
    const books = (up: string[]): number => { const s = lab(['up.toan_cao_cap_vnu', ...up], ['quang']); let n = 0; pound(s, 21, (h) => { if (h.moveId === 'up.toan_cao_cap_vnu') n++; }); return n; };
    expect(books([])).toBe(0);
    expect(books(['up.tra_da', 'up.ao_mua', 'up.bai_sach'])).toBe(0);
    expect(books(['up.tra_da', 'up.ao_mua', 'up.bai_sach', 'up.chuong_het_tiet'])).toBeGreaterThanOrEqual(1);
  });
  it('Vé xe trang 42: đúng đòn thứ 42 thì Tag và Assist hồi ngay', () => {
    const s = custom({ template: 'corridor', screens: 1, objective: { type: 'survive', seconds: 900 }, waves: [wave('enemy.ban_nhap', 5)] }, ['an', 'son'], { upgrades: ['up.ve_xe_42', 'up.muc_chua_kho'] });
    let n = 0;
    let bell = -1;
    for (let i = 0; i < 12000 && bell < 0 && !s.result(); i++) {
      const f = foe(s);
      const dx = f ? cx(f) - cx(ent(s, 0)) : 1;
      s.step([(i % 2 ? Btn.Attack : 0) | (Math.abs(dx) > 24 || dx * ent(s, 0).facing < 0 ? (dx < 0 ? Btn.Left : Btn.Right) : 0) | (n > 34 && T(s).assistCd === 0 ? Btn.Assist : 0)]);
      const alive = new Set(s.snapshot().entities.filter((e) => e.kind === 'enemy').map((e) => e.id));
      for (const e of s.drainEvents()) { if (e.type === 'hit' && !e.blocked && alive.has(e.targetId)) n++; if (e.type === 'cue' && e.cueId === 'cue.sim.bell') bell = n; }
    }
    expect(bell).toBeGreaterThanOrEqual(42);
    expect(bell).toBeLessThanOrEqual(44); // vài đòn cùng tick
    expect(T(s).assistCd).toBe(0);
    expect(T(s).energy).toBeGreaterThanOrEqual(42);
  });
  it('Phiếu trắng: kỹ năng để yên 10 giây thì lần kế mạnh hơn', () => {
    const go = (up: string[], wait: number): number => { const s = lab(up, ['quang'], { waves: [{ at: { second: wait }, enemies: [{ defId: 'mini.khu_gauss', count: 1, side: 'right' }] }] }); run(s, wait * 60 + 30); reach(s, 60); return tap(s, Btn.Skill1 | Btn.Right, 30)[0]!.damage; };
    expect(go(['up.phieu_trang'], 11)).toBeGreaterThan(go([], 11) * 1.3);
    expect(go(['up.phieu_trang'], 1)).toBe(go([], 1));
  });
  it('Hộp phiếu: 5 chiêu khác nhau thì địch ở gần choáng', () => {
    const s = custom({ template: 'corridor', screens: 1, objective: { type: 'survive', seconds: 900 }, waves: [wave('mini.khu_gauss')] }, ['quang'], { upgrades: ['up.hop_phieu'] });
    reach(s);
    const kinds = new Set<string>();
    let bell = false;
    for (let i = 0; i < 3000 && !bell; i++) {
      const f = foe(s)!;
      const dx = cx(f) - cx(ent(s, 0));
      const b = [Btn.Attack, 0, Btn.Attack, 0, Btn.Attack, Btn.Skill1, 0, Btn.Skill2][i % 8]!;
      s.step([b | (dx < 0 ? Btn.Left : Btn.Right) | (i % 90 > 60 ? Btn.Jump : 0)]);
      for (const e of s.drainEvents()) { if (e.type === 'hit' && e.targetId === f.id) kinds.add(e.moveId); if (e.type === 'cue' && e.cueId === 'cue.sim.bell') bell = true; }
    }
    expect(bell).toBe(true);
    expect(kinds.size).toBeGreaterThanOrEqual(5);
    expect(foe(s)!.state).toBe('hitstun'); // quái heavy bình thường không bao giờ choáng vì đòn thường
  });
  it('Kính đổi cơ sở: ngay sau Tag, đòn đẩy ngang thành hất lên', () => {
    const lift = (up: string[]): number => {
      const s = custom({ template: 'corridor', screens: 1, objective: { type: 'survive', seconds: 900 }, waves: [wave('enemy.ban_nhap')] }, ['son', 'an'], { upgrades: up });
      reach(s, 40);
      s.step([Btn.Tag]);
      run(s, 2);
      reach(s, 24);
      s.step([Btn.Attack]);
      let top = 999;
      for (let i = 0; i < 40; i++) { s.step([0]); top = Math.min(top, foe(s)!.y); }
      return 208 - top;
    };
    expect(lift([])).toBeLessThan(4);
    expect(lift(['up.kinh_doi_co_so'])).toBeGreaterThan(12);
  });
  it('Tờ giấy than: sau Assist, đòn trúng kế tiếp in thêm một lần', () => {
    const s = lab(['up.giay_than'], ['an', 'linh']);
    reach(s);
    s.step([Btn.Assist]);
    const h = [...tap(s, Btn.Attack | Btn.Right, 40), ...tap(s, Btn.Attack | Btn.Right, 40)];
    expect(h.filter((e) => e.moveId === 'up.giay_than')).toHaveLength(1);
  });
  it('Bút chì gọt hai đầu: đòn thứ ba trúng cả địch sau lưng', () => {
    const behind = (up: string[]): boolean => {
      const s = lab(up, ['quang']);
      for (let round = 0; round < 12; round++) {
        reach(s, 22);
        run(s, 3, Btn.Left); // quay lưng lại địch rồi đánh trọn chuỗi vào khoảng không
        for (let i = 0; i < 90; i++) {
          s.step([i % 2 ? Btn.Attack : 0]);
          const f = foe(s)!;
          const p = ent(s, 0);
          for (const e of hits(s.drainEvents())) if (e.targetId === f.id && e.moveId === 'move.quang.attack3' && (cx(f) - cx(p)) * p.facing < 0) return true;
        }
      }
      return false;
    };
    expect(behind(['up.but_chi_hai_dau'])).toBe(true);
    expect(behind([])).toBe(false);
  });
  it('Cốc trà đá: đầy năng lượng thì đòn trúng hồi máu xám cho dự bị', () => {
    const heal = (up: string[]): number => {
      const s = lab(up, ['an', 'son']);
      reach(s, 40);
      meet(s, () => 0); // An ăn một đòn để có máu xám
      run(s, 60);
      s.step([Btn.Tag]);
      let got = 0;
      let was = T(s).members[0]!.hp;
      let e = T(s).energy;
      pound(s, 40, () => { const m = T(s).members[0]!; if (e >= 100 && m.hp - was >= 5) got++; was = m.hp; e = T(s).energy; });
      return got;
    };
    expect(heal(['up.tra_da', 'up.muc_chua_kho'])).toBeGreaterThan(0); // mực tắt hồi thường nên chỉ còn trà
    expect(heal(['up.muc_chua_kho'])).toBe(0);
  });
  it('Áo mưa dùng chung: sau Tag, đòn đầu tiên bị chặn hẳn', () => {
    const hurt = (up: string[]): number => {
      const s = lab(up, ['an', 'son']);
      reach(s, 40);
      let done = false;
      for (let i = 0; i < 1500 && !done; i++) { const f = foe(s)!; const go = /swipe:startup/.test(f.state) && f.stateTick === 20; s.step([go ? Btn.Tag : 0]); done = go; }
      s.drainEvents();
      return run(s, 40).filter((e) => e.type === 'hit' && e.damage > 0).length;
    };
    expect(hurt([])).toBe(1);
    expect(hurt(['up.ao_mua'])).toBe(0);
  });
  it('Chuông hết tiết: đánh trúng lúc chuông ngân thì kỹ năng hồi ngay', () => {
    const casts = (up: string[]): number => {
      const s = lab(up, ['quang'], { waves: [{ at: { second: 18 }, enemies: [{ defId: 'mini.khu_gauss', count: 1, side: 'right' }] }] });
      let bell = -1;
      for (let i = 0; i < 1192; i++) { const f = foe(s); s.step([f && cx(f) - cx(ent(s, 0)) > 34 ? Btn.Right : 0]); }
      let n = 0;
      for (let i = 0; i < 100; i++) {
        s.step([i % 4 === 0 ? Btn.Skill1 : i % 4 === 2 ? Btn.Attack : 0]);
        for (const e of s.drainEvents()) { if (e.type === 'cue' && e.cueId === 'cue.sim.bell') bell = i; if (e.type === 'cue' && e.cueId === 'cue.sim.pull') n++; }
      }
      if (up.length) expect(bell).toBeGreaterThanOrEqual(0);
      return n;
    };
    expect(casts(['up.chuong_het_tiet'])).toBeGreaterThan(casts([]));
  });
  it('Thời khóa biểu: Tag kéo ngắn hồi Assist và ngược lại', () => {
    const cd = (up: string[], a: number, b: number): [number, number] => { const s = lab(up); run(s, 5); s.step([a]); run(s, 70); s.step([b]); run(s, 4); return [T(s).tagCd, T(s).assistCd]; };
    expect(cd([], Btn.Assist, Btn.Tag)[1] - cd(['up.thoi_khoa_bieu'], Btn.Assist, Btn.Tag)[1]).toBe(120);
    expect(cd([], Btn.Tag, Btn.Assist)[0] - cd(['up.thoi_khoa_bieu'], Btn.Tag, Btn.Assist)[0]).toBe(120);
  });
  it('Nhịp gõ hụt: hụt đủ 3 lần thì đòn trúng kế tiếp gấp đôi', () => {
    const go = (up: string[], miss: number): number => {
      const s = lab(up, ['an'], { waves: [{ at: { second: 3 }, enemies: [{ defId: 'mini.khu_gauss', count: 1, side: 'right' }] }] });
      for (let i = 0; i < miss; i++) { s.step([Btn.Attack]); run(s, 25); }
      run(s, 190 - miss * 26);
      reach(s);
      return swing(s);
    };
    const base = go([], 3);
    expect(go(['up.nhip_go_hut'], 3)).toBe(base * 2);
    expect(go(['up.nhip_go_hut'], 2)).toBe(base);
  });
  it('Hai bè lệch nhịp: người kia đánh nối vào cùng địch thì mạnh hơn', () => {
    const go = (up: string[]): number => { const s = lab(up, ['an', 'quang']); reach(s); swing(s); s.step([Btn.Tag]); run(s, 1); reach(s); return swing(s); };
    expect(go(['up.hai_be_lech_nhip'])).toBeGreaterThan(go([]) * 1.5);
  });
  it('Bài trình bày sạch: đỡ đúng lúc rồi kỹ năng kế tiếp không mất hồi', () => {
    const go = (up: string[]): number => {
      const s = lab(up, ['quang']);
      reach(s, 40);
      const ev = meet(s, (l) => (l <= 3 ? Btn.Guard | Btn.Right : 0));
      expect(ev.some((e) => e.type === 'parry')).toBe(true);
      run(s, 40);
      let n = 0;
      for (let i = 0; i < 110; i++) { s.step([i % 2 ? Btn.Skill1 : 0]); for (const e of s.drainEvents()) if (e.type === 'cue' && e.cueId === 'cue.sim.pull') n++; }
      return n;
    };
    expect(go([])).toBe(1);
    expect(go(['up.bai_sach'])).toBe(2);
  });
  it('Cà phê lúc 23:59: chạy nhanh hơn; ở lâu thì chịu đòn nặng hơn', () => {
    const dist = (up: string[]): number => { const s = lab(up, ['an'], { waves: undefined, screens: 2 }); run(s, 120, Btn.Right); return ent(s, 0).x; };
    expect(dist(['up.ca_phe_2359'])).toBeGreaterThan(dist([]) + 20);
    const hurt = (sec: number): number => { const s = lab(['up.ca_phe_2359'], ['an'], { waves: [{ at: { second: sec }, enemies: [{ defId: 'enemy.ban_nhap', count: 1, side: 'right' }] }] }); for (let i = 0; i < sec * 60 + 900; i++) { s.step([0]); const h = s.drainEvents().find((e) => e.type === 'hit'); if (h?.type === 'hit') return h.damage; } return 0; };
    expect(hurt(1)).toBe(22); // 60 × 0,37 (đi một mình)
    expect(hurt(110)).toBe(25); // thêm × 1,12
  });
  it('Nhận làm hết phần nhóm: mạnh hơn, Tag hồi gấp đôi, trừ phòng buộc đổi người', () => {
    const a = lab([]);
    const b = lab(['up.lam_het']);
    reach(a); reach(b);
    expect(swing(b)).toBeGreaterThan(swing(a) * 1.25);
    expect(T(b).tagCdMax).toBe(720);
    const K = 'obj.sim.escort';
    const forced: Partial<RoomSpec>[] = [
      { template: 'hall', objective: { type: 'escort', lanes: 2, labelKey: K } },
      { template: 'twin', objective: { type: 'sort', pairs: 2, labelKey: K } },
      { template: 'arena', objective: { type: 'boss' }, boss: { bossId: 'boss.ds', tier: 'final' } },
    ];
    for (const o of forced) expect(T(custom({ waves: undefined, ...o }, ['an', 'son'], { upgrades: ['up.lam_het'] })).tagCdMax).toBe(360);
  });
});
