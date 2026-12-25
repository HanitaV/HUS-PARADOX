/** Vòng lặp mô phỏng: thứ tự các pha trong một tick là một phần của luật (xem rules.json → edgeCases.order). */
import { VIEW_H, VIEW_W, type CreateSim, type PlayerInput, type Sim, type SimConfig, type SimEvent, type SimResult } from '../contract/sim';
import type { ContentDb, RoomSpec } from '../contract/content';
import type { BufAction, Defs, State, Team } from './types';
import { cxOf, feetOf, World } from './world';
import { loadDefs, NO_MODS } from './defs';
import { aiLevel, withDifficulty } from './difficulty';
import { clamp, hashValue, nextRand } from './math';
import { advanceUnit, applyPending, gatherMelee, runFrame } from './combat';
import { control, readInput } from './fighter';
import { hpRatio, stepKo, stepReserves, stepStall, wiped } from './team';
import { gatherShots, stepHazards, stepObject } from './objects';
import { separate, stepUnit } from './physics';
import { tickEnemy } from './enemies';
import { makeZone, stepZone, zoneEntry, zoneInteract, zoneRoom, zoneStart } from './zone/runtime';
import { restoreParty } from './zone/rest';
import { stepTerrain } from './zone/terrain';
import { initTools, stepExtra, tickTools, toolIds } from './ext/tools';
import { buildGeometry, initRoom, objective, stepInteracts, stepWaves } from './room';
import { bossOutcome } from './objectives';
import { eachUpgrade, gimmicks, upgrades } from './ext/registry';
import { inPage, pageLocked, stepNhot } from './ext/nhot';
import { hooksOf } from './fighters';
import { aiInput } from './ai';
import { rivalOutcome, stepRival, withRival } from './rival';
import { snapshot } from './snapshot';
import { stepChain } from './riposte';
import { openGates, runs, slowing, stepSlow } from './slow';
import './ext';

const BUF: BufAction[] = ['attack', 'skill1', 'skill2', 'dodge', 'guard', 'tag', 'assist', 'ultimate', 'jump', 'interact', 'tool', 'swap'];

function checkConfig(c: SimConfig, d: Defs, spec: RoomSpec): void {
  const want = c.mode === 'duel' ? 2 : 1;
  if (c.teams.length !== want) throw new Error(`sim: ${c.mode} needs ${want} team(s)`);
  for (const t of c.teams) {
    if (c.mode === 'duel' && t.upgrades !== undefined && t.upgrades.length > 0) throw new Error('sim: duel does not accept upgrades');
    if (c.mode === 'duel' ? t.members.length !== 2 : t.members.length < 1 || t.members.length > 2) throw new Error('sim: bad team size');
    if (new Set(t.members).size !== t.members.length) throw new Error('sim: team members must differ');
    for (const m of t.members) if (!d.fighters[m]?.playable) throw new Error(`sim: fighter not playable: ${m}`);
    for (const u of t.upgrades ?? []) if (!d.upgrades[u]) throw new Error(`sim: unknown upgrade ${u}`);
  }
  if (c.mode === 'duel' && c.tools?.length) throw new Error('sim: duel does not accept tools');
  if ((c.tools?.length ?? 0) > 2) throw new Error('sim: at most two tools');
  for (const t of c.tools ?? []) if (!d.tools[t] || d.tools[t].disabled) throw new Error(`sim: tool not usable: ${t}`);
  if (c.mode === 'duel' && !spec.id.startsWith('arena.')) throw new Error(`sim: not a duel arena: ${spec.id}`);
}

export const createSim: CreateSim = (config: SimConfig, db: ContentDb): Sim => {
  const base = loadDefs(db).defs;
  const defs = config.mode === 'story' ? withRival(withDifficulty(base, db, config.difficulty), db, base.rooms[config.roomId], config.difficulty) : base;
  const spec = defs.rooms[config.roomId];
  if (!spec) throw new Error(`sim: unknown room ${config.roomId}`);
  checkConfig(config, defs, spec);
  const seed = config.seed | 0;
  const s: State = {
    tick: 0, rng: seed ^ 0x5bd1e995, aiRng: Math.imul(seed ^ 0x3c6ef372, 0x01000193), nextId: 1, hitstop: 0, shake: 0, timer: null,
    ents: [], hazards: [], teams: [], cam: { x: 0, y: 0 },
    room: { w: 0, h: 0, floor: 0, solids: [], platforms: [], waves: [], waveLoops: 0, interacts: [], carry: null, protect: 0, boss: 0, exit: 0, progress: 0, obj: {}, gimmick: {} },
    dealt: false, result: null,
  };
  const zone = spec.zone ? makeZone(defs, spec.zone, config) : null;
  Object.assign(s.room, zone ? zoneRoom(zone, config) : buildGeometry(spec, (n) => Math.floor(nextRand(s, 'rng') * n)));
  const w = new World(s, defs, spec, config.mode, config.storyFlags ?? {});
  w.ai = aiLevel(db, config.difficulty);
  w.zone = zone;
  if (config.mode === 'story') { w.mathHelp = config.mathHelp ?? 'off'; w.calm = config.calm === true; }

  const rival = config.mode === 'story' ? spec.rival : undefined;
  const setups = rival ? [...config.teams, { control: 'ai' as const, members: [rival.fighterId] }] : config.teams;
  setups.forEach((t: SimConfig['teams'][number], i) => {
    const members = config.mode === 'story' && i === 0 && spec.companions === 'none' ? [t.members.includes('an') ? 'an' : (t.members[0] as string)] : t.members;
    const mods = { ...NO_MODS };
    const ups = config.mode === 'story' ? [...(t.upgrades ?? [])] : [];
    for (const u of ups) for (const [k, v] of Object.entries(defs.upgrades[u]?.mods ?? {})) mods[k as keyof typeof mods] *= v;
    if (config.mode === 'story' && i === 0) mods.taken *= defs.rules.story.taken ?? 1;
    const team: Team = {
      control: t.control, members: [], active: 0, energy: defs.rules.energy.start, tagCd: 0, assistCd: 0, held: 0, prev: 0,
      buf: Object.fromEntries(BUF.map((b) => [b, 0])) as Record<BufAction, number>, koWait: 0, stall: 0, upgrades: ups, mods, reactCd: {}, reactLog: [], ai: {}, data: {},
    };
    s.teams.push(team);
    const x = config.mode === 'duel' ? s.room.w / 2 + (i === 0 ? -100 : 100) : i === 0 ? 44 : s.room.w - 90;
    members.forEach((id, k) => {
      const f = defs.fighters[id]!;
      const at = zone ? zoneStart(w, config.zone?.at) : w.standAt(x);
      const e = w.blank('fighter', id, i as 0 | 1, at.x, at.y, f.w, f.h);
      e.maxHp = e.hp = Math.round(f.hp * mods.maxHp);
      e.facing = i === 0 ? 1 : -1;
      e.ground = true;
      e.on = k === 0;
      e.role = k === 0 ? 'active' : 'reserve';
      s.ents.push(e);
      team.members.push(e.id);
    });
  });
  if (rival) s.room.rival = { ent: s.teams[1]?.members[0] ?? 0, out: 0 };
  if (config.mode === 'duel') s.timer = defs.rules.duel.seconds * 60;
  else if (spec.timeLimitSeconds) s.timer = spec.timeLimitSeconds * 60;
  if (config.mode === 'story' && (config.tools?.length || zone)) initTools(w, config.tools ?? []);
  if (config.mode === 'story') restoreParty(w, config);
  initRoom(w);
  s.teams.forEach((t, i) => t.upgrades.forEach((u) => upgrades.get(u)?.init?.(w, i)));
  camera(w, true);

  return {
    get tick() { return s.tick; },
    step: (inputs) => step(w, inputs),
    snapshot: () => snapshot(w),
    drainEvents(): SimEvent[] { const e = w.events; w.events = []; return e; },
    hash: () => hashValue(s) >>> 0,
    result: (): SimResult | null => (s.result ? structuredClone(s.result) : null),
  };
};

function step(w: World, inputs: readonly PlayerInput[]): void {
  const s = w.s;
  s.tick++;
  const frozen = s.hitstop > 0;
  const slowed = !!slowing(w);
  const cds = s.slow?.cd.slice() ?? [];
  if (!frozen) openGates(w);
  s.teams.forEach((t, i) => {
    // Đấu sĩ đang bị chậm, tới tick đóng cổng: như hitstop của riêng đội đó
    const e = w.active(i);
    const still = frozen || (!!e && !runs(w, e));
    const mask = s.result ? 0 : t.control === 'ai' ? (still ? t.held : aiInput(w, i)) : t.control === 'none' ? 0 : (inputs[i] ?? 0) & 0xffff;
    readInput(w, t, mask, still);
    if (inPage(w)) return; // trong Trang Riêng, thời gian của đồng đội và của phòng đứng im
    if (t.tagCd > 0) t.tagCd--;
    if (t.assistCd > 0) t.assistCd--;
  });
  if (s.timer !== null && s.timer > 0 && !s.result && !inPage(w)) s.timer--;
  if (s.shake > 0) s.shake--;
  if (frozen) s.hitstop--;
  else simulate(w);
  stepSlow(w, slowed, cds);
  if (!s.result) judge(w);
  camera(w, false);
}

function simulate(w: World): void {
  const s = w.s;
  const list = s.ents.slice();
  // 1. Tiến khung chiêu, choáng, trạng thái
  for (const e of list) if (e.on && (w.isUnit(e) || e.move) && runs(w, e)) { const had = !!e.move; advanceUnit(w, e); if (e.defId === 'obj.echo' && had && !e.move) e.dead = true; }
  // 2. Hành động: Tag trước, rồi đấu sĩ, rồi địch
  s.teams.forEach((_, i) => { const me = w.active(i); if (!pageLocked(w) && (!me || runs(w, me))) control(w, i); stepChain(w, i); eachUpgrade(w, i, (h) => h.tick?.(w, i)); });
  tickTools(w);
  if (w.zone) stepTerrain(w);
  stepExtra(w);
  const still = stepNhot(w); // trùm đang gấp trang hoặc đang ở trong trang: lõi Trang Riêng điều khiển thay
  for (const e of list) {
    if (!runs(w, e)) continue;
    if (e.kind === 'fighter' && e.hp > 0) hooksOf(e).tick?.(w, e);
    if ((e.kind === 'enemy' || e.kind === 'boss') && !e.dead && !(still && (e.kind === 'boss' || inPage(w)))) tickEnemy(w, e);
  }
  const g = w.spec.boss?.gimmick;
  const boss = w.ent(s.room.boss);
  if (g && boss && !still && runs(w, boss)) gimmicks.get(g)?.tick?.(w, boss, s.room.gimmick);
  // 3. Khung chiêu và di chuyển
  for (const e of s.ents.slice()) if (e.on && !e.dead && runs(w, e)) runFrame(w, e);
  for (const e of s.ents.slice()) {
    if (!e.on || e.dead || !runs(w, e)) continue;
    if (w.isUnit(e)) stepUnit(w, e);
    else stepObject(w, e);
  }
  separate(w);
  stepHazards(w);
  // 4. Gom rồi áp dụng đồng loạt
  if (!s.result) { gatherMelee(w); gatherShots(w); applyPending(w); }
  else w.pending = [];
  // 5. KO, dự bị, phòng
  s.teams.forEach((_, i) => { stepKo(w, i); stepReserves(w, i); });
  stepStall(w);
  for (const e of s.ents) if ((e.kind === 'enemy' || e.kind === 'boss') && e.hp <= 0 && --e.life <= 0) e.dead = true;
  s.ents = s.ents.filter((e) => !e.dead || e.kind === 'fighter' || e.kind === 'boss');
  if (w.zone) stepZone(w);
}

function finish(w: World, outcome: string, winnerTeam: 0 | 1 | null, reason: SimResult['reason']): void {
  w.s.result = { outcome, winnerTeam, reason, ticks: w.s.tick, teamHpRatio: w.s.teams.map((_, i) => hpRatio(w, i)), dealtDamage: w.s.dealt };
  if (w.zone) w.s.result.zone = zoneEntry(w);
  const tools = toolIds(w);
  if (tools) w.s.result.tools = tools;
}

function judge(w: World): void {
  const s = w.s;
  if (w.mode === 'duel') {
    const a = wiped(w, 0);
    const b = wiped(w, 1);
    if (a && b) return finish(w, 'draw', null, 'double_ko');
    if (a || b) return finish(w, a ? 'lose' : 'win', a ? 1 : 0, 'ko');
    if (s.timer === 0) {
      const d = hpRatio(w, 0) - hpRatio(w, 1);
      finish(w, d > 0 ? 'win' : d < 0 ? 'lose' : 'draw', d > 0 ? 0 : d < 0 ? 1 : null, 'timeout');
    }
    return;
  }
  const spec = w.spec;
  if (w.zone) {
    const door = s.hitstop === 0 ? zoneInteract(w) : null;
    if (door) finish(w, door, 0, 'interact');
    else if (wiped(w, 0)) finish(w, 'lose', 1, 'ko');
    return;
  }
  if (inPage(w)) { if (wiped(w, 0)) finish(w, 'lose', 1, 'ko'); return; }
  if (s.hitstop === 0) stepWaves(w);
  const by = s.hitstop === 0 ? stepInteracts(w) : null;
  if (by) return finish(w, by, by === 'lose' ? 1 : 0, 'interact');
  if (spec.rival) {
    if (stepRival(w)) return finish(w, rivalOutcome(w, 'rival'), 0, 'objective');
    if (s.room.rival?.out) return;
  }
  let out = objective(w).tick(w, spec.objective, s.room.obj);
  if (spec.objective.type !== 'boss' && spec.objective.type !== 'reach') {
    const v = objective(w).view(w, spec.objective, s.room.obj);
    if (v.progress !== s.room.progress) {
      s.room.progress = v.progress;
      w.events.push({ type: 'objective', tick: s.tick, objectiveType: spec.objective.type, progress: v.progress, goal: v.goal });
    }
  }
  // Phòng có trùm nhưng mục tiêu loại khác: vẫn phải xong trùm
  if (out === 'win' && spec.boss && spec.objective.type !== 'boss' && bossOutcome(w, spec.boss) === null) out = null;
  if (out === 'win' && spec.rival) out = rivalOutcome(w, 'objective');
  if (out) return finish(w, out, out === 'lose' ? 1 : 0, 'objective');
  if (wiped(w, 0)) return finish(w, 'lose', 1, 'ko');
  if (s.room.protect && (w.ent(s.room.protect)?.hp ?? 0) <= 0) return finish(w, 'lose', 1, 'objective');
  if (s.timer === 0) finish(w, spec.objective.type === 'survive' ? 'win' : 'lose', spec.objective.type === 'survive' ? 0 : 1, 'timeout');
}

function camera(w: World, snap: boolean): void {
  const s = w.s;
  const a = w.active(0);
  if (!a) return;
  const b = w.mode === 'duel' ? w.active(1) : undefined;
  const tx = clamp((b ? (cxOf(a) + cxOf(b)) / 2 : cxOf(a) + a.facing * 26) - VIEW_W / 2, 0, Math.max(0, s.room.w - VIEW_W));
  const ty = clamp(feetOf(a) - VIEW_H * 0.66, 0, Math.max(0, s.room.h - VIEW_H));
  if (s.room.zone?.snap) { s.room.zone.snap = 0; snap = true; }
  if (snap) { s.cam.x = tx; s.cam.y = ty; return; }
  s.cam.x += (tx - s.cam.x) * 0.1;
  s.cam.y += (ty - s.cam.y) * 0.12;
}
