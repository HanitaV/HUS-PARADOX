import { TICK_HZ, type SimConfig, type SimEvent, type SimSnapshot } from '../contract/sim';
import type { RoomSpec } from '../contract/content';
import type { ClueNode } from '../contract/zone';
import { hasKey } from '../i18n';
import type { SaveStore, StepInput, StoryState, StoryStep } from '../contract/story';
import { openPause } from '../ui/pause';
import { copySlot, slotScreen } from '../ui/slots';
import { StageView } from '../ui/stage-view';
import { pickReward, showCollapse, showEnding } from '../ui/story-screens';
import { runInteraction } from '../ui/interactions/index';
import type { App } from './app';
import { runBattle } from './battle';
import { checkPersisted, markMemoryOnly, persistAfterSave } from './storage';
import { SeenIndex, type Visit } from './revisit';
import { flaskCharges, knowsStop, nextLoop, roomReward, shownLoop, startTools, storyParams, takeLoopLines, tapeOver } from './loop';
import { setAmbient } from '../ui/dom';
import { stockUp } from './market';
import { listLog, lootCue, storyCues, told, type MomentCue } from './moments';
import { newProfile, profiles, type Profile } from './profile';
import { chooseDifficulty } from '../ui/difficulty';
import type { Loadout } from '../ui/loadout';
import { openJournal } from '../ui/journal';
import { openMarket } from '../ui/market';
import { openShop } from '../ui/shop';
import { showMoment } from '../ui/moment';
import { showWake } from '../ui/wake';
import { createIndexedDbStore, createMemoryStore, createStoryRunner, errorCode, migrateSave, newStoryState } from './deps';

/** Bàn HAMIC trong truyện, nơi An tỉnh lại sau khi gục: vỏ gắn thêm quầy trang nháp vào các thao tác này. */
const HAMIC_DESKS = new Set(['ix.pro.nhin_quanh', 'ix.pro.nhin_quanh_2']);
const FLASK_HINT = 'ui.help.flask';

let store: SaveStore | null = null;

async function openStore(app: App): Promise<SaveStore> {
  if (store) return store;
  try {
    const db = createIndexedDbStore();
    await db.list();
    store = db;
  } catch (e) {
    console.warn('save: IndexedDB unavailable, using memory', e);
    app.toasts.show('err.save_memory');
    markMemoryOnly();
    store = createMemoryStore();
  }
  return store;
}

export const hasSaves = async (app: App): Promise<boolean> => (await (await openStore(app)).list()).length > 0;

/** Bước truyện hiện tại, cho móc e2e. */
export let storyStep: StoryStep | null = null;
export let storyState: (() => Readonly<StoryState>) | null = null;
export let profileNow: (() => Readonly<Profile>) | null = null;

/** 'paradox' mở khi một ô lưu nào đó đã xem một kết. */
async function paradoxOpen(saves: SaveStore): Promise<boolean> {
  for (const { slot } of await saves.list()) {
    try {
      if ((await profiles.load(slot)).ended || (await saves.load(slot))?.endingId) return true;
    } catch (e) {
      console.warn('save: cannot check ending', slot, e);
    }
  }
  return false;
}

/** Trả về khi người chơi quay ra menu chính. */
export async function storyFlow(app: App): Promise<void> {
  const saves = await openStore(app);
  await checkPersisted();
  for (;;) {
    const pick = await slotScreen(app, saves);
    if (pick.kind === 'back') return;
    let state: StoryState;
    let profile: Profile;
    // Hỏi trước khi vào chơi: đọc ô lưu giữa chừng làm src/save quên mất dấu chống ghi đè từ tab khác.
    const paradox = await paradoxOpen(saves);
    if (pick.kind === 'new') {
      const difficulty = await chooseDifficulty(app, 'normal', paradox);
      if (!difficulty) continue;
      state = newStoryState(crypto.getRandomValues(new Uint32Array(1))[0] as number);
      profile = newProfile(difficulty);
      await profiles.save(pick.slot, profile);
    } else {
      try {
        const raw = await saves.load(pick.slot);
        if (!raw) throw new Error('empty slot');
        state = migrateSave(raw);
        profile = await profiles.load(pick.slot);
      } catch (e) {
        console.error('save: load failed', e);
        app.toasts.show('err.save_load');
        continue;
      }
    }
    try {
      await play(app, saves, pick.slot, state, profile, paradox);
    } finally {
      app.journal = null;
      app.slips.clear();
      storyStep = null;
    }
    return;
  }
}

async function play(app: App, saves: SaveStore, slot: string, initial: StoryState, profile: Profile, paradox: boolean): Promise<void> {
  const runner = createStoryRunner(app.db, initial);
  storyState = () => runner.state;
  let last = performance.now();
  /** Cộng thời gian chơi vào trạng thái trước mỗi bước, để checkpoint kế mang số mới. */
  const advance = (input: StepInput) => {
    const now = performance.now();
    runner.addPlayTicks(((now - last) / 1000) * TICK_HZ);
    last = now;
    const before = told(runner.state);
    runner.advance(input);
    // Chốt ngã rẽ thì chặn màn một nhịp trước bước sau; manh mối và chuyện bên lề chỉ là mẩu giấy ở góc
    for (const m of storyCues(before, told(runner.state), clues, hasKey)) {
      if (m.id === 'lock') due.push(m);
      else app.slips.push(m, log);
    }
  };
  const clues = (app.db.files['content/meta/clues.json'] as { clues?: ClueNode[] } | undefined)?.clues ?? [];
  const log = listLog(profile.moments);
  const due: MomentCue[] = [];
  /** Ô đã bị tab khác ghi: ngừng ghi cả hồ sơ, để không đè lên lượt chơi bên đó. */
  let conflict = false;
  const failed = (what: string) => (e: unknown) => {
    console.error(`${what}: write failed`, e);
    conflict ||= errorCode(e) === 'E_SAVE_CONFLICT';
    app.toasts.show(errorCode(e) === 'E_SAVE_CONFLICT' ? 'err.save_conflict' : 'err.save_write');
  };
  /** Ghi nối tiếp nhau để bản cũ không đè bản mới. */
  let queue: Promise<void> = Promise.resolve();
  let waiting: { state: StoryState; profile: Profile } | null = null;
  const save = (s: Readonly<StoryState>) => {
    const copy = structuredClone(s) as StoryState;
    waiting = null;
    queue = queue.then(() => saves.save(slot, copy)).then(persistAfterSave).catch(failed('save'));
  };
  /** Lưu giữa khu: truyện và hồ sơ của cùng một tick, để đồ đã nhặt không mất cũng không nhân đôi. Ghi không kịp thì chỉ giữ bản mới nhất. */
  const saveMid = (state: StoryState) => {
    const next = { state, profile: structuredClone(profile) };
    if (waiting) { Object.assign(waiting, next); return; }
    const box = waiting = next;
    queue = queue.then(async () => {
      if (waiting === box) waiting = null;
      if (conflict) return;
      await saves.save(slot, box.state);
      await profiles.save(slot, box.profile);
    }).then(persistAfterSave).catch(failed('save'));
  };
  runner.onCheckpoint(save);
  if (initial.seen.length === 0) save(runner.state);

  let quit!: () => void;
  const left = new Promise<'quit'>((resolve) => { quit = () => resolve('quit'); });
  profileNow = () => profile;
  const keep = () => {
    queue = queue.then(() => (conflict ? undefined : profiles.save(slot, profile))).catch(failed('profile'));
  };
  const journal = () => openJournal(app, runner.state, profile, keep);
  app.journal = journal;
  const shop = () => openShop(app, profile, keep);
  const difficulty = async () => {
    const picked = await chooseDifficulty(app, profile.difficulty, paradox);
    if (picked) { profile.difficulty = picked; keep(); }
  };
  /** Đang ở HAMIC: phòng theme 'hamic', hoặc cảnh thoại dựng nền HAMIC. */
  let here: RoomSpec | null = null;
  const atHamic = () => (here ? here.theme === 'hamic' : /hamic/.test(stage.scene.bg ?? ''));
  const pause = async (why: 'user' | 'blur' | 'pad' = 'user', load?: Loadout): Promise<'resume' | 'quit' | 'restart'> => {
    const act = await openPause(app, {
      why,
      load: load ?? { members: ['an', ...(runner.state.companion ? [runner.state.companion] : [])], tools: runner.state.runTools ?? [], upgrades: runner.state.runUpgrades },
      copy: async () => { await queue; await copySlot(app, saves, slot); },
      extra: [
        { id: 'journal', key: 'ui.pause.journal', open: journal },
        ...(atHamic() ? [{ id: 'shop', key: 'ui.pause.shop', open: shop }, { id: 'difficulty', key: 'ui.pause.difficulty', open: difficulty }] : []),
      ],
    });
    if (act === 'quit') quit();
    return act;
  };
  /** Chỉ sống trong phiên: chỗ đứng khi rời từng phòng và các điểm đã dùng ở đó. */
  const visits = new Map<string, Visit>();
  const used = new Map<string, Set<string>>();
  const seenIndex = new SeenIndex(app.db.files);
  const stage = new StageView(app, async () => { await pause(); });
  Object.assign(stage.scene, app.catalog.stageBefore(runner.state.nodeId));
  const drawScene = (dt: number) => app.scene.draw({ ...stage.scene, speaker: null, mode: 'speech' }, dt);

  /** Vừa sang vòng mới, vì gục hoặc vì An tự tua băng (effect `rewind`). */
  const wakeUp = async (): Promise<void> => {
    here = null;
    visits.clear();
    const s = runner.state;
    setAmbient(storyParams(s));
    const kept = nextLoop(app.db, profile);
    // Hết băng hay hết pin thì không còn gì chiếu lại từ HAMIC: đi thẳng về chỗ truyện chỉ.
    const over = tapeOver(s);
    // Truyện tự kể cảnh tỉnh dậy ở HAMIC ngay sau đây thì màn này rút còn đồng hồ, trang giữ lại và một dòng.
    const next = runner.current();
    const brief = /hamic/.test(('stage' in next ? next.stage?.bg : undefined) ?? '');
    const lines = over ? [] : takeLoopLines(profile, s.deaths, s.companion, brief, knowsStop(s));
    save(s); // bản lưu giữa khu là lúc còn sống: không ghi đè thì thoát ở đây là thoát chết
    keep();
    if (over) return;
    app.audio.setTheme('hamic', s.deaths);
    await showWake(app, { lines, loop: shownLoop(s), restart: knowsStop(s), kept, shop, difficulty });
  };

  /** Trình bày một bước rồi trả lời runner. 'end' = hết truyện. */
  const present = async (step: StoryStep): Promise<'next' | 'end'> => {
    here = step.kind === 'room' ? app.catalog.room(step.roomId) : null;
    if (step.kind === 'line' || step.kind === 'narrate' || step.kind === 'beat' || step.kind === 'choice') {
      const bg = step.stage?.bg ?? stage.scene.bg;
      if (bg) app.audio.setTheme(bg, runner.state.deaths);
    }
    switch (step.kind) {
      case 'line':
      case 'narrate':
        await stage.line(step);
        advance({ kind: 'next' });
        return 'next';
      case 'beat':
        await stage.beatFor(step.ms, step.stage);
        advance({ kind: 'next' });
        return 'next';
      case 'choice':
        advance({ kind: 'choose', optionId: await stage.choose(step) });
        return 'next';
      case 'room': {
        const room = app.catalog.room(step.roomId);
        const alone = room?.companions === 'none' || !step.companion;
        const { flags, d1, d2, deaths } = runner.state;
        const flask = flaskCharges(app.db, profile);
        const config: SimConfig = {
          mode: 'story', seed: step.seed, roomId: step.roomId,
          teams: [{ control: 'p1', members: alone ? ['an'] : ['an', step.companion as string], upgrades: step.upgrades }],
          storyFlags: { ...flags, $d1: d1 ?? '', $d2: d2 ?? '', $deaths: deaths },
          difficulty: profile.difficulty, unlocks: [...profile.unlocks],
          tools: step.tools?.length ? [...step.tools] : startTools(app.db, profile),
          ...(step.zone ? { zone: step.zone } : {}),
          ...(flask > 0 ? { flask } : {}),
          mathHelp: app.settings.mathHelp,
          calm: app.settings.reduceFlash,
        };
        const fights = !!room && (!!room.zone || room.objective.type !== 'none');
        const flaskHint = flask > 0 && fights && !profile.lines.includes(FLASK_HINT);
        if (flaskHint) profile.lines.push(FLASK_HINT);
        /** Đồ nhặt trong khu: trang nháp cộng vào hồ sơ, nâng cấp trả về cho truyện. */
        const found: string[] = [];
        const onEvents = (events: readonly SimEvent[]) => {
          for (const e of events) {
            if (e.type !== 'pickup') continue;
            if (e.itemId === 'currency') profile.currency += e.amount ?? 0;
            else if (e.itemId.startsWith('up.')) found.push(e.itemId);
          }
        };
        const zoneId = room?.zone;
        const onZoneSave = (s: SimSnapshot) => {
          if (!zoneId || !s.zoneSave) return;
          const { shortcuts, loop: _loop, ...entry } = s.zoneSave;
          const now = structuredClone(runner.state) as StoryState;
          now.zones = { ...now.zones, [zoneId]: structuredClone(entry) };
          now.shortcuts = [...new Set([...(now.shortcuts ?? []), ...(shortcuts ?? []).map((n) => `${zoneId}:${n}`)])];
          now.runUpgrades = [...new Set([...now.runUpgrades, ...found])];
          now.runTools = (s.tools?.slots ?? []).flatMap((x) => (x.id ? [x.id] : []));
          saveMid(now);
        };
        // Khu tự nhớ chỗ đứng trong ZoneEntry nên không cần (và không được) chạy lại nút bấm cũ.
        const back = !!step.zone?.seenCells?.length;
        const end = await runBattle(app, {
          config, room, titleKey: back ? null : room?.titleKey ?? null, pause, journal, onEvents, onZoneSave, flaskHint, drafts: () => profile.currency, clock: shownLoop(runner.state),
          visit: zoneId ? null : visits.get(step.roomId) ?? null,
          seen: seenIndex.of(room, step.nodeId, runner.state.seen, used.get(step.roomId) ?? new Set()),
          moments: log,
        });
        if (end.kind !== 'result') return 'next';
        if (end.visit && !zoneId) visits.set(step.roomId, end.visit);
        else visits.delete(step.roomId);
        if (end.usedId) used.set(step.roomId, new Set([...(used.get(step.roomId) ?? []), end.usedId]));
        if (['win', 'danh_lui', 'che_du', 'concede'].includes(end.result.outcome)) profile.currency += roomReward(room);
        if (end.result.outcome === 'lose') {
          visits.clear();
          await showCollapse(app, { log, over: tapeOver(runner.state) });
        }
        const died = runner.state.deaths;
        let { zone, tools } = end.result;
        if (end.result.outcome === 'door.shop' && zoneId && zone) {
          const have = [...new Set([...step.upgrades, ...found])];
          const bag = { currency: profile.currency, tools: tools ?? [], upgrades: have, taken: zone.taken ?? [] };
          bag.taken = stockUp(app.db, zoneId, zone, bag, profile.unlocks);
          const after = await openMarket(app, { titleKey: `${zoneId}.shop`, bag, flask: flask > 0, drawScene });
          profile.currency = after.currency;
          zone = { ...zone, taken: after.taken };
          tools = after.tools;
          found.push(...after.upgrades.filter((u) => !have.includes(u)));
        }
        advance({ kind: 'roomResult', outcome: end.result.outcome, ...(zone ? { zone } : {}), ...(tools ? { tools } : {}), ...(found.length ? { upgrades: found } : {}) });
        if (runner.state.deaths === died) {
          if (zoneId) save(runner.state);
          keep();
        }
        return 'next';
      }
      case 'interact': {
        const spec = app.catalog.interaction(step.interactionId);
        if (!spec) throw new Error(`interaction_missing:${step.interactionId}`);
        advance({ kind: 'interactResult', outcome: await runInteraction(app, spec, { drawScene, pause: async () => { await pause(); },
          ...(HAMIC_DESKS.has(step.interactionId) ? { extra: [{ id: 'desk-shop', key: 'ui.pause.shop', open: shop }] } : {}),
        }) });
        return 'next';
      }
      case 'reward': {
        const upgradeId = await pickReward(app, step.options, drawScene);
        const got = lootCue(upgradeId, app.catalog);
        if (got) await showMoment(app, got, log, drawScene);
        advance({ kind: 'pickReward', upgradeId });
        return 'next';
      }
      case 'ending':
        save(runner.state);
        profile.ended = true;
        keep();
        app.audio.setTheme('ending');
        await showEnding(app, step.routeId, drawScene);
        return 'end';
    }
  };

  for (;;) {
    const step = runner.current();
    storyStep = step;
    // Thoát giữa chừng bỏ rơi bước đang chờ; tiến độ là bản lưu ở checkpoint gần nhất.
    setAmbient(storyParams(runner.state));
    const loops = runner.state.deaths;
    const r = await Promise.race([present(step).then(async (x) => { for (const m of due.splice(0)) await showMoment(app, m, log, drawScene); if (runner.state.deaths > loops) await wakeUp(); return x; }), left]);
    if (r === 'quit' || r === 'end') break;
  }
  setAmbient({});
  await queue;
}
