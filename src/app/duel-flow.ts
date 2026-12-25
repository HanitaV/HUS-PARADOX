import type { SimConfig } from '../contract/sim';
import { duelResult, teamSelect, type DuelSetup } from '../ui/duel-screens';
import { openPause } from '../ui/pause';
import type { App } from './app';
import { runBattle } from './battle';
import { listLog } from './moments';

let remembered: DuelSetup | null = null;
/** Cặp đấu đã giới thiệu trong phiên này: đấu lại thì chỉ hiện thẻ ngắn. */
const met = listLog([]);

/** `replayLast`: phát lại trận gần nhất rồi quay về màn chọn đội (nút chỉ có khi ?debug=1). */
export async function duelFlow(app: App, replayLast: () => Promise<void>): Promise<void> {
  const ids = app.catalog.playable.map((f) => f.id);
  const setup = remembered ?? {
    teams: [ids.slice(0, 2), ids.slice(2, 4).length === 2 ? ids.slice(2, 4) : ids.slice(0, 2)],
    rival: 'ai', ai: 'normal', arenaId: app.catalog.arenas[0]?.id ?? '',
  } satisfies DuelSetup;
  remembered = setup;
  for (;;) {
    const picked = await teamSelect(app, setup);
    if (!picked) return;
    if (picked === 'replay') {
      try {
        await replayLast();
      } catch (e) {
        console.error('replay failed', e);
        app.toasts.show('err.replay');
      }
      continue;
    }
    let again = true;
    while (again) {
      const config: SimConfig = {
        mode: 'duel', difficulty: setup.ai, seed: crypto.getRandomValues(new Uint32Array(1))[0] as number, roomId: setup.arenaId,
        teams: [{ control: 'p1', members: [...setup.teams[0]] }, { control: setup.rival, members: [...setup.teams[1]] }],
      };
      const room = app.catalog.room(setup.arenaId);
      const end = await runBattle(app, { config, room, titleKey: room?.titleKey ?? null, moments: met, pause: (why, load) => openPause(app, { why, load, restart: true }) });
      if (end.kind === 'quit') return;
      if (end.kind !== 'result') continue;
      const next = await duelResult(app, end.result, setup.rival);
      if (next === 'menu') return;
      again = next === 'again';
    }
  }
}
