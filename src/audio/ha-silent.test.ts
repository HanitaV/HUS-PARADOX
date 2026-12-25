import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { StoryFile } from '../contract/story';
import { filesUnder, loadContent } from '../content/load';

/** Hà không bao giờ có giọng: bản thu của Hà là thứ cả truyện tranh cãi, game không được tự phát nó. */
describe('giọng Hà', () => {
  const db = loadContent();
  const nodes = filesUnder(db, 'content/story/').flatMap(([, f]) => (f as Partial<StoryFile>).nodes ?? []);
  const ha = nodes.flatMap((n) => (n.type === 'line' && n.speakerId === 'ha' ? [n] : []));
  const cues = filesUnder(db, 'content/story/').length;

  it('có dòng của Hà để kiểm, và không dòng nào mang voiceId', () => {
    expect(cues).toBeGreaterThan(0);
    expect(ha.length).toBeGreaterThan(0);
    expect(ha.filter((n) => n.voiceId !== undefined).map((n) => n.id)).toEqual([]);
  });
  it('bảng kê tệp giọng không có mục nào trỏ tới dòng của Hà', () => {
    const manifest = JSON.parse(readFileSync('audio/vi/manifest.json', 'utf8')) as { voices: { voiceId?: string; key?: string }[] };
    const keys = new Set(ha.map((n) => n.textKey));
    expect(manifest.voices.filter((v) => keys.has(v.key ?? '') || /(^|\.)ha(\.|$)/.test(v.voiceId ?? ''))).toEqual([]);
  });
  it('dòng của Hà chỉ kèm âm của máy (tin nhắn, băng), không kèm cue tiếng người', () => {
    const subs = Object.assign({}, ...readdirSync('locales/vi/subtitles').map((f) => JSON.parse(readFileSync(`locales/vi/subtitles/${f}`, 'utf8')) as object)) as Record<string, string>;
    const voiced = ha.flatMap((n) => (n.stage?.cue ? [[n.id, subs[n.stage.cue.replace(/^cue/, 'sub')] ?? '']] : [])).filter(([, s]) => /giọng|nói|hát|cười|thở/i.test(s as string));
    expect(voiced).toEqual([]);
  });
  it('chỉ bộ phát nhạc nền được giải mã tệp, không đọc voiceId hay phát giọng', () => {
    const files = ['app', 'audio', 'ui', 'render', 'input'].flatMap((d) => readdirSync(`src/${d}`, { recursive: true, encoding: 'utf8' }).map((f) => `src/${d}/${f}`))
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    expect(files.length).toBeGreaterThan(20);
    const bad = files.filter((f) => {
      const code = readFileSync(f, 'utf8');
      const checked = f === 'src/audio/music.ts'
        ? code.replace('this.ctx.decodeAudioData(await response.arrayBuffer())', '') : code;
      return /voiceId|new Audio\(|<audio|decodeAudioData|speechSynthesis|createMediaElementSource/.test(checked);
    });
    expect(bad).toEqual([]);
  });
});
