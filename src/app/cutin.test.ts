import { describe, expect, it } from 'vitest';
import type { SimEvent } from '../contract/sim';
import { CUT_TICKS, CutDirector, type UltCut } from './cutin';
import { tintOf } from './cutin-audio';
import { sweepOf } from '../render/cutin';

const ult = (team: 0 | 1, defId: string): SimEvent => ({ type: 'ultimate', tick: 1, team, defId });
const drain = (d: CutDirector): string[] => { const out: string[] = []; for (let i = 0; i < 500 && d.job; i++) { const j = d.job; d.step(); if (d.job !== j) out.push(`${j.team}:${j.defId}:${j.kind}`); } return out; };

describe('cắt cảnh tuyệt kỹ', () => {
  it('đầy đủ không quá 0,9 giây, ngắn 18 tới 24 tick, và chiếu đúng ngần ấy tick', () => {
    expect(CUT_TICKS.full).toBeGreaterThanOrEqual(40);
    expect(CUT_TICKS.full).toBeLessThanOrEqual(54);
    expect(CUT_TICKS.short).toBeGreaterThanOrEqual(18);
    expect(CUT_TICKS.short).toBeLessThanOrEqual(24);
    const d = new CutDirector(() => 'full');
    d.push([ult(0, 'an')]);
    let n = 1;
    while (!d.step()) n++;
    expect(n).toBe(CUT_TICKS.full);
    expect(d.job).toBeNull();
  });
  it('mỗi người mỗi đội: lần đầu đầy đủ, sau đó ngắn', () => {
    const d = new CutDirector(() => 'full');
    for (const e of [ult(0, 'an'), ult(0, 'an'), ult(1, 'an'), ult(0, 'quang')]) d.push([e]);
    expect(drain(d)).toEqual(['0:an:full', '0:an:short', '1:an:full', '0:quang:full']);
  });
  it('hai tuyệt kỹ cùng tick chiếu lần lượt theo thứ tự sự kiện', () => {
    const d = new CutDirector(() => 'full');
    d.push([ult(0, 'an'), ult(1, 'son')]);
    expect(drain(d)).toEqual(['0:an:full', '1:son:full']);
  });
  it('ngắn, tắt; bật lại giữa trận vẫn nhớ ai đã ra chiêu', () => {
    let mode: UltCut = 'off';
    const d = new CutDirector(() => mode);
    d.push([ult(0, 'an')]);
    expect(d.job).toBeNull();
    mode = 'full';
    d.push([ult(0, 'an')]);
    mode = 'short';
    d.push([ult(0, 'quang')]);
    expect(drain(d)).toEqual(['0:an:short', '0:quang:short']);
  });
  it('sự kiện khác không mở cảnh', () => {
    const d = new CutDirector(() => 'full');
    d.push([{ type: 'assist', tick: 1, team: 0, defId: 'an' }]);
    expect(d.job).toBeNull();
  });
  it('giảm chớp: không quét, thẻ đứng yên từ đầu tới cuối', () => {
    for (let t = 0; t < CUT_TICKS.full; t++) expect(sweepOf(t, CUT_TICKS.full, true)).toEqual({ in: 1, out: 0 });
    expect(sweepOf(0, CUT_TICKS.full, false).in).toBeLessThan(1);
    expect(sweepOf(CUT_TICKS.full - 1, CUT_TICKS.full, false).out).toBe(1);
  });
});

describe('tiếng vận chiêu', () => {
  it('mỗi đơn vị có đấu sĩ một sắc riêng', () => {
    const units = ['hamic', 'vat_ly', 'hoa_hoc', 'dia_chat', 'toan_co_tin', 'sinh_hoc', 'dia_ly', 'moi_truong', 'kttv_hdh', 'hsgs', 'ussh', 'uet', 'ulis', 'hust', 'nha_khep'];
    expect(new Set(units.map((u) => JSON.stringify(tintOf(u)))).size).toBe(units.length);
  });
});
