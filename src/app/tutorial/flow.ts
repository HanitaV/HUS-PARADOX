/** Màn hướng dẫn: chọn chặng → chạy từng mục → ghi chặng đã xong. Không đọc cũng không ghi bản lưu truyện. */
import type { SimConfig } from '../../contract/sim';
import type { ZoneEntry } from '../../contract/zone';
import { t } from '../../i18n';
import { codeLabel } from '../../input/labels';
import { setAmbient } from '../../ui/dom';
import { openPause } from '../../ui/pause';
import { openJournal } from '../../ui/journal';
import { openMarket } from '../../ui/market';
import { runInteraction } from '../../ui/interactions/index';
import { StageView } from '../../ui/stage-view';
import { card, pickStage, stageDone } from '../../ui/tutorial';
import type { App } from '../app';
import { runBattle } from '../battle';
import { newStoryState } from '../deps';
import { stockUp } from '../market';
import { newProfile } from '../profile';
import { Coach } from './coach';
import { tutorialOf, type Item, type RoomItem, type Stage, type TutorialFile } from './data';
import { loadProgress, markDone } from './progress';

const SEED = 7;
const MATE = 'quang';
const SHOP = 'door.shop';
/** Cờ mở cửa ra của khu tập, bật khi đã ghé quầy. */
const SHOP_FLAG = 'tut.ghe_quay';
/** Phím xác nhận trong menu và thao tác tay: cố định (NAV ở src/input/input.ts), không đổi theo bộ phím trận đấu. */
const CONFIRM = 'Enter';
type Exit = 'done' | 'quit';

const stepsOf = (i: Item): number => ('room' in i ? i.steps.length : 1);

/** Trạng thái truyện giả, chỉ để mở sổ manh mối mẫu. */
function demoState() {
  const s = newStoryState(SEED);
  return { ...s, flags: { 'tut.ro': true }, evidence: { 'ev.tut': 'inferred' as const } };
}

async function runRoom(app: App, file: TutorialFile, item: RoomItem, coach: Coach): Promise<Exit> {
  const room = app.catalog.room(item.room);
  if (!room) throw new Error(`tutorial: no room ${item.room}`);
  let zone: ZoneEntry | undefined = room.zone ? { layoutSeed: item.layoutSeed ?? 1 } : undefined;
  let tools = item.tools;
  let upgrades: string[] = [];
  let currency = 0;
  const flags: Record<string, boolean> = {};
  for (;;) {
    const config: SimConfig = {
      mode: 'story', seed: SEED, roomId: room.id, difficulty: 'easy', storyFlags: { ...flags },
      teams: [{ control: 'p1', members: item.members ?? ['an'], ...(upgrades.length ? { upgrades } : {}) }],
      ...(tools || room.zone ? { tools: tools ?? [] } : {}), ...(item.flask ? { flask: item.flask } : {}), ...(zone ? { zone } : {}),
    };
    const got: string[] = [];
    const end = await runBattle(app, {
      config, room, titleKey: null, coach,
      pause: (why, load) => openPause(app, { why, load, quitKey: 'tut.end.list' }),
      ...(item.steps.some((s) => s.goal.k === 'journal') ? { journal: async () => {
        await openJournal(app, demoState(), newProfile(), () => {}, file.clues);
        coach.journalClosed();
      } } : {}),
      onEvents: (events) => {
        for (const e of events) {
          if (e.type !== 'pickup') continue;
          if (e.itemId === 'currency') currency += e.amount ?? 0;
          else if (e.itemId.startsWith('up.')) got.push(e.itemId);
        }
      },
    });
    if (end.kind === 'quit' || end.kind === 'restart') return 'quit';
    if (end.kind === 'coach' || !coach.step) return 'done';
    // Chưa đủ bước mà phòng đã hết: vừa ghé quầy, hoặc vừa thua một phòng mẫu. Vào lại, bước đã xong vẫn còn.
    upgrades = [...new Set([...upgrades, ...got])];
    if (end.result.outcome === SHOP && end.result.zone) {
      zone = end.result.zone;
      flags[SHOP_FLAG] = true;
      const bag = { currency, tools: end.result.tools ?? [], upgrades, taken: zone.taken ?? [] };
      bag.taken = stockUp(app.db, room.zone as string, zone, bag, []);
      const after = await openMarket(app, { titleKey: `${room.zone}.shop`, bag, flask: false, drawScene: (dt) => app.scene.menu(dt) });
      ({ currency, tools, upgrades } = after);
      zone = { ...zone, taken: after.taken };
    } else if (end.result.outcome === 'lose') app.toasts.show('tut.again');
    else if (room.zone) return 'done';
  }
}

async function runStage(app: App, file: TutorialFile, stage: Stage): Promise<Exit> {
  const total = stage.items.reduce((n, i) => n + stepsOf(i), 0);
  const stuckMs = file.stuckSeconds * 1000;
  let offset = 0;
  let quit = (): void => {};
  const left = new Promise<Exit>((resolve) => { quit = () => resolve('quit'); });
  const pause = async (): Promise<void> => { if (await openPause(app, { quitKey: 'tut.end.list' }) !== 'resume') quit(); };
  const drawScene = (dt: number): void => app.scene.draw({ bg: 'hamic', cast: ['an', MATE], speaker: null, mode: 'speech' }, dt);
  const orQuit = (p: Promise<unknown>): Promise<Exit> => Promise.race([p.then((): Exit => 'done'), left]);

  for (const item of stage.items) {
    let end: Exit;
    if ('room' in item) end = await runRoom(app, file, item, new Coach(app, item, { nameKey: stage.nameKey, offset, total, stuckMs }));
    else if ('ix' in item) {
      setAmbient({ ok: app.input.lastDevice === 'pad' ? t('key.pad.Jump') : codeLabel(CONFIRM) });
      let skip = (): void => {};
      const skipped = new Promise<void>((resolve) => { skip = resolve; });
      const run = runInteraction(app, item.ix, { drawScene, pause, extra: [{ id: 'tut-skip', key: 'tut.skip.btn', open: async () => skip() }] });
      const btn = app.layers.top?.root.querySelector<HTMLElement>('[data-id="tut-skip"]');
      if (btn) btn.hidden = true;
      const timer = setTimeout(() => { if (btn) btn.hidden = false; }, stuckMs);
      end = await orQuit(Promise.race([run, skipped]));
      clearTimeout(timer);
      setAmbient({});
    } else if ('choice' in item) {
      const view = new StageView(app, pause);
      Object.assign(view.scene, { bg: 'hamic', cast: ['an', MATE] });
      end = await orQuit(view.choose({ kind: 'choice', nodeId: stage.id, ...item.choice }));
    } else end = await orQuit(card(app, item.wake, () => void pause()));
    if (end === 'quit') return 'quit';
    offset += stepsOf(item);
  }
  return 'done';
}

/**
 * `start`: vào thẳng chặng này (lời mời lần đầu). Trả 'story' khi người chơi muốn vào cốt truyện, 'menu' khi quay ra.
 */
export async function tutorialFlow(app: App, start?: string): Promise<'story' | 'menu'> {
  const file = tutorialOf(app.db);
  const invited = start !== undefined;
  let id = start ?? null;
  let last: string | undefined;
  for (;;) {
    app.solo = true;
    app.interrupt = null;
    id ??= await pickStage(app, file.stages, loadProgress().done, last);
    if (!id) return 'menu';
    const at = file.stages.findIndex((s) => s.id === id);
    const stage = file.stages[at];
    if (!stage) throw new Error(`tutorial: no stage ${id}`);
    last = stage.id;
    id = null;
    if (await runStage(app, file, stage) === 'quit') continue;
    markDone(stage.id);
    const next = file.stages[at + 1] ?? null;
    const go = await stageDone(app, stage.nameKey, next?.nameKey ?? null, invited || !next);
    if (go === 'story' || go === 'menu') return go;
    if (go === 'next' && next) id = next.id;
    else last = next?.id ?? stage.id;
  }
}
