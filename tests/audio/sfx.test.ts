import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { filesUnder, loadContent } from '../../src/content/load';
import { MAX_SECONDS, checkPatch, secondsOf, voicesOf } from '../../src/audio/patch';
import { SFX, isSignal, patchFor } from '../../src/audio/sounds';
import { listen, loudness, peakOf, render, type Ear } from './measure';

const db = loadContent();
const cues = (db.files['content/combat/cues.json'] as { cues: string[] }).cues;
const subs = (file: string) => Object.keys(JSON.parse(readFileSync(`locales/vi/subtitles/${file}`, 'utf8')) as object);
const SIGNALS = ['sig.strike', 'sig.unblockable', 'sig.parryable', 'sig.zone', 'sig.certain', 'sig.probable', 'sig.safe', 'sig.objective'];
const all = [...Object.entries(SFX.patches), ...Object.entries(SFX.materials)];

describe('phủ cue', () => {
  it('mọi cue của sim có bản vá riêng', () => {
    expect(cues.length).toBeGreaterThan(80);
    expect(cues.filter((c) => !SFX.patches[c.replace('cue.sim.', '')])).toEqual([]);
  });
  it('mọi phụ đề sim có tiếng', () => {
    const names = subs('sfx.json').map((k) => k.replace('sub.sim.', '').replace(/^sig_/, 'sig.'));
    expect(names.filter((n) => !SFX.patches[n])).toEqual([]);
  });
  it('mọi cue truyện và phụ đề truyện trỏ tới một chất liệu có thật', () => {
    const used = new Set(filesUnder(db, 'content/').flatMap(([, f]) => JSON.stringify(f).match(/(?<=")cue\.(?!sim\.)[a-z0-9_]+\.[a-z0-9_]+(?=")/g) ?? []));
    for (const f of readdirSync('locales/vi/subtitles')) if (f !== 'sfx.json') for (const k of subs(f)) used.add(k.replace(/^sub/, 'cue'));
    expect(used.size).toBeGreaterThan(130);
    expect([...used].filter((c) => !SFX.materials[SFX.story[c] ?? ''])).toEqual([]);
  });
  it('mọi tên âm mà vỏ game gọi thẳng đều có bản vá', () => {
    const src = ['app', 'ui', 'render'].flatMap((d) => readdirSync(`src/${d}`, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(`src/${d}/${f}`, 'utf8'))).join('\n');
    const ids = [...src.matchAll(/audio\.play\(([^)]*)\)/g)].flatMap((m) => [...(m[1] as string).matchAll(/'([a-z_]+(?:\.[a-z_]+)?)'/g)].map((x) => x[1] as string)).filter((x) => x.startsWith('ui.') || !['cancel'].includes(x));
    expect(ids.length).toBeGreaterThan(10);
    expect(ids.filter((x) => !SFX.patches[x])).toEqual([]);
  });
  it('ID lạ không làm hỏng trận', () => expect(patchFor('cue.khong.co').patch.layers.length).toBeGreaterThan(0));
});

describe('bản vá', () => {
  it('hợp lệ', () => expect(all.flatMap(([id, p]) => checkPatch(p).map((e) => `${id}: ${e}`))).toEqual([]));
  it('không quá dài, không quá nhiều giọng', () => {
    const long = (id: string) => (isSignal(id) ? MAX_SECONDS.signal : MAX_SECONDS.sfx);
    expect(Object.entries(SFX.patches).filter(([id, p]) => secondsOf(p) > long(id)).map(([id, p]) => `${id} ${secondsOf(p)}`)).toEqual([]);
    expect(Object.entries(SFX.materials).filter(([, p]) => secondsOf(p) > MAX_SECONDS.story).map(([id]) => id)).toEqual([]);
    expect(all.filter(([, p]) => voicesOf(p) > 32).map(([id]) => id)).toEqual([]);
  });
  it('nghe thấy được và không vượt đỉnh', () => {
    const bad = all.flatMap(([id, p]) => {
      if (p.layers.length === 0) return p.duck ? [] : [`${id}: rỗng`];
      const x = render(p);
      const peak = peakOf(x);
      const loud = loudness(x);
      return peak <= 0.85 && loud >= 0.012 ? [] : [`${id}: peak ${peak.toFixed(2)} loud ${loud.toFixed(3)}`];
    });
    expect(bad).toEqual([]);
  });
});

describe('tám tín hiệu nguy hiểm, nghe không nhìn', () => {
  const ears = new Map(SIGNALS.map((id) => [id, listen(render(SFX.patches[id]!))]));
  const ear = (id: string) => ears.get(id) as Ear;
  const differ = (a: Ear, b: Ear) => {
    const far = (x: number, y: number, k: number) => Math.max(x, y) / Math.min(x, y) >= k;
    return { pitch: far(a.pitch, b.pitch, 1.25), length: far(a.seconds, b.seconds, 1.3), envelope: a.pulses !== b.pulses || a.shape !== b.shape };
  };

  it('mỗi cặp khác nhau ít nhất hai trong ba: tần số, độ dài, đường bao', () => {
    const close: string[] = [];
    SIGNALS.forEach((a, i) => SIGNALS.slice(i + 1).forEach((b) => {
      const d = differ(ear(a), ear(b));
      if (Object.values(d).filter(Boolean).length < 2) close.push(`${a} ~ ${b} ${JSON.stringify([ear(a), ear(b)])}`);
    }));
    expect(close).toEqual([]);
  });
  it('đất nứt, đất nâng, bệ hạ (Trang Riêng) không giống tín hiệu đòn nào', () => {
    for (const id of ['nhot_dat_nut', 'nhot_dat_len', 'nhot_dat_ha']) for (const sig of SIGNALS) {
      const a = listen(render(SFX.patches[id]!));
      expect(Object.values(differ(a, ear(sig))).filter(Boolean).length, `${id} ~ ${sig} ${JSON.stringify([a, ear(sig)])}`).toBeGreaterThanOrEqual(2);
    }
  });
  it('không đỡ được và đỡ được: cách nhau hơn hai quãng tám, khác số nhát và khác dạng', () => {
    const no = ear('sig.unblockable');
    const yes = ear('sig.parryable');
    expect(yes.pitch / no.pitch).toBeGreaterThan(4);
    expect([no.pulses, yes.pulses]).toEqual([2, 1]);
    expect(yes.shape).toBe('pluck');
    expect(no.shape).toBe('hold');
  });
  it('số nhát khớp phụ đề: hai tiếng rè, ba tiếng gắt, hai nốt êm, hai tiếng gọi', () => {
    expect(['sig.unblockable', 'sig.certain', 'sig.safe', 'sig.objective', 'sig.strike', 'sig.zone'].map((id) => ear(id).pulses)).toEqual([2, 3, 2, 2, 1, 1]);
    expect(ear('sig.zone').shape).toBe('swell');
    expect(ear('sig.probable').pulses).toBeGreaterThanOrEqual(4);
  });
  it('kêu ngay khi telegraph hiện và nói xong trước khi đòn ngắn nhất kịp ra', () => {
    const levels = Object.values((db.files['content/combat/difficulty.json'] as { levels: Record<string, { warn: number }> }).levels);
    const tight = Math.min(...levels.map((l) => l.warn));
    const startups = filesUnder(db, 'content/combat/').flatMap(([, f]) => Object.values((f as { moves?: Record<string, { signal?: string; startup: number }> }).moves ?? {}))
      .flatMap((m) => (m?.signal ? [m.startup] : []));
    expect(startups.length).toBeGreaterThan(3);
    // 30: certainAt mặc định trong src/sim/world.ts. 24: sàn báo trước mà sim giữ ở mọi mức khó.
    const shortest = Math.min(24, Math.min(30, ...startups) * tight) / 60;
    for (const id of SIGNALS) {
      expect(Math.min(...SFX.patches[id]!.layers.map((l) => l.at ?? 0)), id).toBe(0);
      expect(ear(id).lastOnset + 0.05, id).toBeLessThan(shortest);
    }
  });
  it('to hơn tiếng vung, né và va chạm nhẹ', () => {
    const quiet = Math.min(...SIGNALS.map((id) => loudness(render(SFX.patches[id]!))));
    for (const id of ['swing_light', 'swing_heavy', 'hit_light', 'dodge', 'dash', 'throw', 'land']) expect(loudness(render(SFX.patches[id]!)), id).toBeLessThan(quiet);
  });
});

describe('trọng lượng đòn', () => {
  const m = (id: string) => { const x = render(SFX.patches[id]!); return { loud: loudness(x), ...listen(x) }; };
  it('nặng to và dài hơn nhẹ; đỡ đúng lúc ngân lâu và cao hơn đỡ thường; đổi thoát hiểm to hơn đổi thường', () => {
    expect(m('hit_heavy').loud).toBeGreaterThan(m('hit_light').loud * 1.5);
    expect(m('hit_heavy').seconds).toBeGreaterThan(m('hit_light').seconds * 1.5);
    expect(m('parry').seconds).toBeGreaterThan(m('block').seconds * 2.5);
    expect(m('parry').pitch).toBeGreaterThan(m('block').pitch * 2.5);
    expect(m('tag_emergency').loud).toBeGreaterThan(m('tag').loud);
    expect(m('dodge').shape).not.toBe(m('hit_light').shape);
  });
});
