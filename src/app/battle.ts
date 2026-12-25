import type { RoomSpec } from '../contract/content';
import { CONTRACT_VERSION, TICK_HZ, type PlayerInput, type Replay, type Sim, type SimEvent, type SimConfig, type SimResult, type SimSnapshot } from '../contract/sim';
import { t } from '../i18n';
import { simAudio } from '../audio/sim-audio';
import { CanvasWorldRenderer } from '../render/world';
import { describeInteracts } from '../render/interacts';
import { codeLabel } from '../input/labels';
import { h } from '../ui/dom';
import { barLabel } from '../ui/action-bar';
import { CutIn } from '../ui/cutin';
import { MomentView } from '../ui/moment';
import { FxMarks } from '../ui/fx-marks';
import { HINT_MS, Hud } from '../ui/hud';
import type { Loadout } from '../ui/loadout';
import type { Layer } from '../ui/layers';
import type { App } from './app';
import { makeAutoplayer } from './autoplay';
import { BarkDirector, barkList } from './barks';
import { CutDirector } from './cutin';
import { playUltCue } from './cutin-audio';
import { createSim } from './deps';
import { MomentDirector, MomentWatch, listLog, momentDefs, type MomentLog } from './moments';
import { storeReplay } from './replay';
import { visitOf, warmStart, type Visit } from './revisit';
import type { Coach } from './tutorial/coach';

const STEP = 1000 / TICK_HZ;
/** Trễ hơn ngần này tick trong một khung thì bỏ phần dư thay vì đuổi theo. */
const MAX_STEPS = 6;
const HASH_EVERY = 60;
const OUTRO_MS = 900;
/** Xem một vật thì vào cảnh ngay, không cần khoảng lặng như khi thắng trận. */
const OUTRO_LOOK_MS = 280;
/** Dòng mô tả món đồ còn ở lại trên HUD sau khi cảnh mở hộp đã xong. */
const NOTE_MS = 3200;

export interface BattleOptions {
  config: SimConfig;
  room: RoomSpec | null;
  titleKey: string | null;
  /** Mở menu tạm dừng; trả 'resume' để chơi tiếp, giá trị khác thì kết thúc trận. */
  pause: (why: 'user' | 'blur' | 'pad', load: Loadout) => Promise<'resume' | 'quit' | 'restart'>;
  replay?: Replay;
  /** Lần trước ở phòng này: đứng lại đúng chỗ cũ, không hiện lại tên phòng. */
  visit?: Visit | null;
  /** ID tương tác đã xem rồi. */
  seen?: ReadonlySet<string>;
  /** Số vòng (từ 1) để hiện đồng hồ 23:59 ở HAMIC. */
  clock?: number;
  /** Mở sổ manh mối giữa trận (trận tạm dừng trong lúc đó). */
  journal?: () => Promise<void>;
  /** Khu rộng có bản lưu giữa chừng mới (mỗi giây, mỗi lần đổi ô). */
  onZoneSave?: (s: SimSnapshot) => void;
  /** Số trang nháp đang có, hiện cạnh dụng cụ và trà. */
  drafts?: () => number;
  /** Lần đầu người chơi mang bình trà: hiện cách uống. */
  flaskHint?: boolean;
  /** Sự kiện sim của từng tick (nhặt trang nháp…). */
  onEvents?: (events: readonly SimEvent[]) => void;
  /** Màn hướng dẫn: nhắc từng bước, tự kết thúc phòng khi hết bước. Có thì thôi câu nói trong trận. */
  coach?: Coach;
  /** Khoảnh khắc đã chiếu, sống qua nhiều trận. Không có thì chỉ nhớ trong trận này. */
  moments?: MomentLog;
}
export type BattleEnd = { kind: 'result'; result: SimResult; visit: Visit | null; usedId: string | null } | { kind: 'quit' } | { kind: 'restart' } | { kind: 'coach' };

/** Trạng thái trận đang chạy, cho bảng debug và móc e2e. */
export interface LiveBattle {
  sim: Sim;
  snapshot: SimSnapshot;
  replay: Replay;
  mismatches: number;
  paused: boolean;
  /** Hàng đợi hoạt cảnh, để e2e chiếu thử loại hiếm gặp. */
  moments?: MomentDirector;
}
export let live: LiveBattle | null = null;

export function runBattle(app: App, o: BattleOptions): Promise<BattleEnd> {
  return new Promise((resolve, reject) => {
    const solo = o.config.teams.filter((x) => x.control === 'p1' || x.control === 'p2').length < 2;
    const warm = o.visit ? warmStart(() => createSim(o.config, app.db), o.config, o.visit, HASH_EVERY) : null;
    const sim = warm?.sim ?? createSim(o.config, app.db);
    let usedId: string | null = null;
    let prev = sim.snapshot();
    let curr = prev;
    const state: LiveBattle = {
      sim, snapshot: curr, mismatches: 0, paused: false,
      replay: { contract: CONTRACT_VERSION, config: o.config, inputs: warm?.inputs ?? [], checkpoints: warm?.checkpoints ?? [] },
    };
    live = state;
    app.solo = solo;
    app.input.setPlayers(!solo);
    if (o.config.mode === 'duel') app.audio.setMusic('duel');
    else if (o.room) app.audio.setTheme(o.room.boss?.tier === 'summit' ? 'tcc' : o.room.theme, (o.clock ?? 1) - 1);
    /** Nhạc: còn địch thì căng, người trên sân yếu máu thì tối lại. */
    const feedMusic = (s: SimSnapshot) => {
      const me = s.teams[0]?.members[s.teams[0].active];
      app.audio.setMusicState({
        tension: s.entities.some((e) => (e.kind === 'enemy' || e.kind === 'boss' || (e.kind === 'fighter' && e.team === 1)) && (e.hp ?? 1) > 0) ? 1 : 0,
        hp: me ? me.hp / Math.max(1, me.maxHp) : 1,
      });
    };
    app.input.clear();
    app.captions.clear();

    const seen = o.seen ?? new Set<string>();
    const renderer = new CanvasWorldRenderer(app.view.ctx, app.palette, () => ({
      shake: app.settings.shake, reduceFlash: app.settings.reduceFlash, debug: app.debug, guide: app.settings.guide,
    }), describeInteracts(o.room, seen));
    /** Nâng cấp của lượt: đầu phòng lấy từ config, nhặt thêm thì nối vào (snapshot không có danh sách này). */
    const upgrades = [...(o.config.teams[0]?.upgrades ?? [])];
    const hud = new Hud(app.catalog, o.config.mode, o.room, seen, o.clock, {
      upgrades, mode: () => app.settings.actionBar, guide: () => app.settings.guide, pauseKey: () => (app.input.lastDevice === 'pad' ? t('ui.pad.start') : codeLabel('Escape')), ...(o.drafts ? { drafts: o.drafts } : {}),
      label: (btn, player) => barLabel(app.input.bindings, app.input, btn, solo ? 0 : player, solo),
    });
    let device = app.input.lastDevice;
    if (o.flaskHint) hud.hint('ui.help.flask');
    const sound = simAudio(app.audio, app.captions, app.catalog.simCues);
    // Cắt cảnh tuyệt kỹ: trong lúc chiếu, vòng lặp không gọi sim.step (lý do: src/app/cutin.ts)
    const cuts = new CutDirector(() => app.settings.ultCut);
    const cutin = new CutIn(app.catalog, app.palette, () => app.settings.reduceFlash, (job, k) => {
      const move = app.catalog.fighter(job.defId)?.moves['ultimate'];
      return move ? renderer.figure(job.defId, move, k, job.team ? -1 : 1) : null;
    });
    const marks = new FxMarks(() => app.settings);
    /** Tiếng của chính chiêu, để dành tới lúc cảnh trả lại trận. */
    let held: SimEvent[] = [];
    let cued: unknown = null;
    const stepCut = () => {
      if (cuts.job !== cued) { cued = cuts.job; if (cuts.job) playUltCue(app.audio, app.captions, app.catalog.unit(cuts.job.defId)?.id); }
      if (!cuts.step()) return;
      cued = null;
      sound(held);
      held = [];
    };
    const barks = new BarkDirector(barkList(app.db), o.config.seed, o.flaskHint ? Math.ceil((HINT_MS / 1000) * TICK_HZ) + 1 : 0);
    // Hoạt cảnh khoảnh khắc: cùng cách, sim đứng yên trong lúc chiếu (src/app/moments.ts). Màn hướng dẫn có nhịp riêng nên không chiếu.
    const moments = new MomentDirector(o.coach ? [] : momentDefs(app.db), () => app.settings.ultCut, o.moments ?? listLog([]));
    const watch = new MomentWatch(app.catalog, o.room, o.config.mode);
    const scene = new MomentView(app, { still: (e, asIs) => renderer.still(e, curr.room.id, asIs), person: (id, f) => renderer.person(id, f), at: (e) => renderer.feetOf(e), hud: hud.root });
    state.moments = moments;
    if (!warm) { const first = watch.start(curr, o.titleKey); if (first) moments.push(first); }
    let presses = app.input.presses;
    /** Khoảnh khắc vừa xong hoặc vừa bị bỏ qua. */
    const closed = (job: typeof moments.job) => {
      app.input.dropTaps();
      if (job?.id === 'loot' && job.noteKey) hud.note(job.noteKey, NOTE_MS);
    };
    const stepMoment = () => { const { job } = moments; moments.step(); if (moments.job !== job) closed(job); };
    const skipMoment = () => {
      const { job } = moments;
      if (cuts.job || !moments.skip()) return;
      closed(job);
      app.input.swallow();
      if (sim.result()) outro = Infinity; // bỏ cảnh hạ trùm là muốn đi tiếp luôn
    };
    // Tên phòng đã nằm trong thẻ của hoạt cảnh thì không hiện thêm một lần nữa
    const title = !moments.job && o.titleKey && !warm ? h('div', { cls: 'room-title', key: o.titleKey }) : null;
    const debugBox = app.debug ? h('pre', { cls: 'debug' }) : null;
    let acc = 0;
    let outro = 0;
    let finished = false;
    /** Người nhắc bước báo hết bước. */
    let coached = false;
    let titleLeft = 2200;
    let frameMs = STEP;
    let workMs = 0;

    const finish = (end: BattleEnd) => {
      if (finished) return;
      finished = true;
      app.interrupt = null;
      renderer.destroy();
      app.audio.setMusicState({ tension: 0, hp: 1, phase: 1, page: false });
      if (app.hooks && !o.replay) storeReplay(state.replay);
      resolve(end);
    };
    const pause = async (why: 'user' | 'blur' | 'pad') => {
      if (state.paused || finished || sim.result()) return;
      state.paused = true;
      const act = await o.pause(why, {
        members: curr.teams.flatMap((x) => (x.control === 'p1' || (x.control === 'p2' && !solo) ? x.members.map((m) => m.defId) : [])).filter((id, i, all) => all.indexOf(id) === i),
        tools: (curr.tools?.slots ?? []).flatMap((x) => (x.id ? [x.id] : [])), upgrades, ...(curr.zone ? { zone: curr.zone } : {}),
      });
      state.paused = false;
      acc = 0;
      app.input.clear();
      // Có thể vừa đổi phím trong Cài đặt, hoặc vừa cắm hay rút tay cầm.
      app.input.setPlayers(!solo);
      hud.relabel();
      marks.relabel();
      o.coach?.relabel();
      if (act !== 'resume') finish({ kind: act });
    };

    let bot: { prefer?: string; think: (s: SimSnapshot) => number } | null = null;
    const auto = (prefer?: string): number => {
      if (!bot || bot.prefer !== prefer) bot = { prefer, think: makeAutoplayer(prefer) };
      return bot.think(curr);
    };

    const tick = () => {
      let inputs: PlayerInput[];
      if (o.replay) inputs = o.replay.inputs[sim.tick] ?? o.config.teams.map(() => 0);
      else if (app.autoplay && solo) inputs = o.config.teams.map((x) => (x.control === 'p1' && !app.autoplay?.idle ? auto(app.autoplay?.prefer) : 0));
      else {
        const [p1, p2] = app.input.sample(solo);
        inputs = o.config.teams.map((x) => (x.control === 'p1' ? p1 : x.control === 'p2' ? (solo ? p1 : p2) : 0));
      }
      state.replay.inputs.push(inputs);
      hud.press(inputs);
      sim.step(inputs);
      prev = curr;
      curr = sim.snapshot();
      state.snapshot = curr;
      if (sim.tick % HASH_EVERY === 0) {
        const hash = sim.hash();
        const want = o.replay?.checkpoints[state.replay.checkpoints.length];
        if (want !== undefined && want !== hash) {
          state.mismatches++;
          console.warn(`replay: hash mismatch at tick ${sim.tick}`);
        }
        state.replay.checkpoints.push(hash);
      }
      const events = sim.drainEvents();
      for (const e of events) {
        if (e.type === 'interact') usedId = e.interactId;
        if (e.type === 'pickup' && e.itemId.startsWith('up.') && !upgrades.includes(e.itemId)) upgrades.push(e.itemId);
      }
      o.onEvents?.(events);
      if (curr.zoneSave && curr.zoneSave !== prev.zoneSave) o.onZoneSave?.(curr);
      renderer.events(events);
      hud.events(events);
      if (o.coach) {
        if (o.coach.tick({ prev, snap: curr, events, input: inputs[0] ?? 0, result: sim.result() })) coached = true;
        layer.root.dataset.focus = o.coach.slot;
      }
      const bark = o.coach ? null : barks.next(events, curr, sim.result());
      if (bark) hud.say(bark);
      if (!sim.result()) {
        cuts.push(events);
        for (const m of watch.step(prev, curr, events)) moments.push(m);
      } else {
        const down = watch.end(curr, sim.result() as SimResult);
        if (down && moments.push(down)) renderer.hidden = down.entity?.id ?? null;
      }
      if (cuts.job) held = events.filter((e) => e.type === 'ultimate');
      sound(cuts.job ? events.filter((e) => e.type !== 'ultimate') : events);
    };

    const layer: Layer = {
      id: 'battle',
      root: h('div', { cls: 'battle', aria: 'a11y.battle', attrs: { role: 'application', tabindex: '-1' } }, hud.root, marks.root, title, o.coach?.root ?? null, cutin.root, scene.root, scene.live, debugBox),
      onNav: (a, repeat) => {
        // Bấm gì cũng là bỏ qua hoạt cảnh (đếm ở input.presses), kể cả Escape: không mở menu đè lên cảnh
        if (moments.job && !cuts.job && !state.paused && (a === 'back' || a === 'pause' || a === 'journal')) { if (a !== 'back') skipMoment(); return true; }
        if ((a === 'back' || a === 'pause') && !repeat) void pause('user');
        else if (a === 'journal' && !repeat && !state.paused && !finished && o.coach?.skipByKey()) return true;
        else if (a === 'journal' && !repeat && o.journal && !state.paused && !finished) {
          state.paused = true;
          void o.journal().then(() => { state.paused = false; acc = 0; });
        }
        return true;
      },
      frame: (dt) => {
        if (finished) return;
        const begin = performance.now();
        try {
          if (!state.paused) {
            const speed = app.autoplay?.speed ?? 1;
            acc = Math.min(acc + dt * speed, STEP * MAX_STEPS * speed);
            const until = app.autoplay?.until ?? Infinity;
            while (acc >= STEP && !sim.result() && !coached && (sim.tick < until || (moments.job && !cuts.job))) {
              acc -= STEP;
              if (cuts.job) stepCut();
              else if (moments.job) stepMoment();
              else tick();
            }
            // Trận đã xong: sim không bước nữa, chỉ còn cảnh hạ trùm chạy nốt
            for (; sim.result() && moments.job && acc >= STEP; acc -= STEP) stepMoment();
            if (app.input.presses !== presses) { presses = app.input.presses; if (moments.job) skipMoment(); }
            if (device !== app.input.lastDevice) {
              device = app.input.lastDevice;
              hud.relabel();
              marks.relabel();
              o.coach?.relabel();
            }
            o.coach?.frame(dt);
            hud.frame(dt);
            if (title && (titleLeft -= dt) <= 0) title.remove();
          }
          const d0 = performance.now();
          renderer.draw(prev, curr, state.paused || cuts.job || moments.job || sim.result() || sim.tick >= (app.autoplay?.until ?? Infinity) ? 1 : Math.min(1, acc / STEP));
          if (app.hooks && app.drawMs.length < 20_000 && sim.tick < (app.autoplay?.until ?? Infinity)) app.drawMs.push(performance.now() - d0);
          hud.update(curr);
          marks.update(curr, cuts.job !== null || moments.job !== null || sim.result() !== null);
          cutin.update(cuts.job, cuts.t);
          scene.update(cuts.job ? null : moments.job, moments.t);
          layer.root.classList.toggle('no-dodge-hint', !app.settings.dodgeHint);
          feedMusic(curr);
        } catch (e) {
          finished = true;
          app.interrupt = null;
          reject(e);
          return;
        }
        frameMs += (dt - frameMs) * 0.05;
        workMs += (performance.now() - begin - workMs) * 0.05;
        if (debugBox) {
          debugBox.textContent = t('ui.debug.stats', {
            tick: sim.tick, hash: (sim.hash() >>> 0).toString(16), fps: Math.round(1000 / frameMs),
            ms: Math.round(workMs * 100) / 100, bad: state.mismatches,
          });
        }
        const result = sim.result();
        if (coached && !result) return finish({ kind: 'coach' });
        if (result && (outro += dt * (app.autoplay?.speed ?? 1)) > (result.reason === 'interact' ? OUTRO_LOOK_MS : OUTRO_MS) && !moments.job) finish({ kind: 'result', result, visit: visitOf(o.config, state.replay.inputs, curr, result.outcome), usedId });
      },
    };
    app.interrupt = (why) => void pause(why);
    app.layers.show(layer);
    layer.root.focus();
  });
}

export function clearLive(): void {
  live = null;
}
