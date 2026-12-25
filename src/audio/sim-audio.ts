import type { SimEvent } from '../contract/sim';
import type { AudioEngine } from './audio';
import type { Captions } from '../ui/captions';

/** Âm quá dày trong trận: phát tiếng + hiệu ứng hình, không ghi phụ đề. */
const NO_CAPTION = new Set(['hit_light', 'hit_heavy', 'swing_light', 'swing_heavy', 'block', 'land', 'dash', 'dodge', 'hit_object', 'throw', 'jump', 'guard_up', 'denied', 'nhot_nem']);

/** Sự kiện sim → tên âm (= đuôi của key sub.sim.*). null: không có âm riêng. */
function nameOf(e: SimEvent): string | null {
  switch (e.type) {
    case 'hit': return e.blocked ? 'block' : 'hit_light';
    case 'parry': case 'ko': case 'tag': case 'assist': case 'ultimate':
    case 'reaction': case 'phase': case 'objective': case 'interact': case 'pickup':
      return e.type;
    case 'dodge': return e.perfect ? 'perfect_dodge' : 'dodge';
    case 'telegraph': return e.signal;
    case 'cue': return e.cueId.replace(/^cue\.sim\./, '');
    case 'denied': case 'slow': case 'counter': return null;
  }
}

/** cues: danh sách cue sim tự phát; sự kiện trùng tên với cue thì để cue lo, tránh kêu hai lần. */
export function simAudio(audio: AudioEngine, captions: Captions, cues: ReadonlySet<string>): (list: readonly SimEvent[]) => void {
  // Trận mới: nhạc quay về pha đầu.
  audio.setMusicState({ phase: 1, tension: 0, hp: 1, page: false });
  /** Tấm giáp thứ mấy của Trang Riêng: mỗi tấm cài cao thêm một bậc. */
  let plate = 0;
  return (list) => {
    for (const e of list) {
      if (e.type === 'phase') audio.setMusicState({ phase: e.phase });
      if (e.type === 'telegraph' || e.type === 'hit') audio.heat();
      if (e.type === 'denied') {
        if (e.team === 0) audio.play('denied');
        continue;
      }
      // Mỗi lần đỡ trong chuỗi cao thêm một bậc: nghe là biết còn mấy nấc
      if (e.type === 'counter') {
        if (e.team === 0 && e.phase === 'step' && e.n < e.need) { audio.play('riposte_step', e.n); captions.show('sub.sim.riposte_step'); }
        continue;
      }
      const name = nameOf(e);
      if (!name || name === 'denied' || (e.type !== 'cue' && cues.has(`cue.sim.${name}`))) continue;
      if (name.startsWith('nhot_vao')) { plate = 0; audio.setMusicState({ page: true }); }
      if (name === 'nhot_ra') audio.setMusicState({ page: false });
      audio.play(name, name === 'nhot_giap' ? ++plate : 0);
      if (!NO_CAPTION.has(name)) captions.show(`sub.sim.${name.replace('sig.', 'sig_')}`);
    }
  };
}
