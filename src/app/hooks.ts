import { missingKeys } from '../i18n';
import type { App } from './app';
import type { MomentCue } from './moments';
import { live } from './battle';
import { profileNow, storyState, storyStep } from './story-flow';

/** Móc cho dev/e2e; chỉ gắn khi có ?debug=1 hoặc ?e2e=1. */
export function installHooks(app: App): void {
  const api = {
    screens: () => app.layers.ids(),
    snapshot: () => live?.snapshot ?? null,
    battle: () => (live ? { tick: live.sim.tick, hash: live.sim.hash(), paused: live.paused, mismatches: live.mismatches, result: live.sim.result() } : null),
    replay: () => live?.replay ?? null,
    step: () => storyStep,
    /** Bản sao trạng thái truyện, để e2e lập đường đi và đối chiếu khóa D1/D2. */
    state: () => (storyState ? structuredClone(storyState()) : null),
    /** Bot chơi thay người ở phòng truyện, tua `speed` lần; null: trả lại tay cho người chơi. */
    autoplay: (o: App['autoplay']) => { app.autoplay = o; },
    /** Lấy rồi xóa số đo thời gian vẽ. */
    drawStats: () => app.drawMs.splice(0),
    settings: () => structuredClone(app.settings),
    missingKeys,
    profile: () => (profileNow ? structuredClone(profileNow()) : null),
    /** Chiếu thử một hoạt cảnh trong trận đang chạy. */
    moment: (cue: MomentCue) => live?.moments?.push(cue) ?? false,
    /** Giữ bitmask Btn cho người chơi 0/1 tới khi gọi lại với 0. */
    inject: (player: 0 | 1, mask: number) => { app.input.injected[player] = mask; },
  };
  (window as unknown as { __paradox: typeof api }).__paradox = api;
}
