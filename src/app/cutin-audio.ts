import type { AudioEngine } from '../audio/audio';
import type { Captions } from '../ui/captions';

/** Sắc tiếng thêm vào cue vận chiêu theo nhóm ngành. Trong một nhóm, mỗi đơn vị một bậc cao độ. */
const TINTS: Readonly<Record<string, readonly string[]>> = {
  ult_tint_dien: ['vat_ly', 'toan_co_tin', 'uet', 'hust', 'hsgs'],
  ult_tint_giay: ['hamic', 'ussh', 'ulis', 'nha_khep'],
  ult_tint_gio: ['kttv_hdh', 'moi_truong', 'sinh_hoc', 'hoa_hoc', 'dia_chat', 'dia_ly'],
};
export function tintOf(unit: string | undefined): { id: string; step: number } {
  for (const [id, list] of Object.entries(TINTS)) { const i = list.indexOf(unit ?? ''); if (i >= 0) return { id, step: i }; }
  return { id: 'ult_tint_giay', step: 0 };
}
export function playUltCue(audio: Pick<AudioEngine, 'play'>, captions: Pick<Captions, 'show'>, unit: string | undefined): void {
  audio.play('ult_cast');
  const { id, step } = tintOf(unit);
  audio.play(id, step);
  captions.show('sub.sim.ult_cast');
}
