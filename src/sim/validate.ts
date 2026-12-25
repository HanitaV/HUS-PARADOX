/** Kiểm tra chéo nội dung combat và phòng. Trả danh sách lỗi (tiếng Anh, cho log dev). */
import type { ContentDb, RoomSpec } from '../contract/content';
import { loadDefs } from './defs';
import { moveSpecials } from './fighters';
import { bosses, enemies, gimmicks, objectives, upgrades } from './ext/registry';
import { hasEffect } from './reactions';
import { validateZones } from './zone/check';
import { checkNhot } from './ext/nhot';
import './ext';

const SLOTS = ['attack', 'attack2', 'attack3', 'air', 'skill1', 'skill2', 'ultimate', 'assist'];
const TEMPLATES = ['hub', 'corridor', 'hall', 'arena', 'vertical', 'twin', 'bridge'];
const POOLS = ['pool.basic', 'pool.gt', 'pool.ds', 'pool.xs', 'pool.boss'];

export function validateCombatContent(db: ContentDb): string[] {
  let loaded: ReturnType<typeof loadDefs>;
  try { loaded = loadDefs(db); } catch (e) { return [String(e)]; }
  const { defs: d, dup } = loaded;
  const err = [...dup];
  const cue = (id: string | undefined, at: string): void => { if (id && !d.cues.includes(id)) err.push(`${at}: cue not in cues.json: ${id}`); };

  for (const m of Object.values(d.moves)) {
    if (![m.startup, m.active, m.recovery].every((n) => Number.isInteger(n) && n >= 0) || m.active < 1) err.push(`${m.id}: bad frame data`);
    if (m.next && !d.moves[m.next]) err.push(`${m.id}: next missing: ${m.next}`);
    if (m.counter && !d.moves[m.counter]) err.push(`${m.id}: counter missing: ${m.counter}`);
    if (m.special && !moveSpecials[m.special]) err.push(`${m.id}: unknown special ${m.special}`);
    for (const s of m.spawn) if (!d.objects[s.object]) err.push(`${m.id}: unknown object ${s.object}`);
    if (m.kind === 'enemy' && !m.signal) err.push(`${m.id}: enemy move needs a signal`);
    if (m.kind === 'enemy' && m.startup < 24) err.push(`${m.id}: enemy startup too short to react (${m.startup})`);
    cue(m.cue, m.id);
  }
  for (const o of Object.values(d.objects)) cue(o.cue, o.id);
  for (const f of Object.values(d.fighters)) {
    if (!f.playable) continue;
    for (const s of SLOTS) if (!d.moves[f.moves[s] ?? '']) err.push(`fighter ${f.id}: slot ${s} has no move`);
  }
  for (const e of Object.values(d.enemies)) {
    if (!enemies.has(e.id) && !bosses.has(e.id)) err.push(`${e.id}: no registered behaviour`);
    for (const m of Object.values(e.moves)) if (!d.moves[m]) err.push(`${e.id}: unknown move ${m}`);
  }
  for (const r of d.reactions) if (!hasEffect(r.effect) || !(r.cooldown > 0)) err.push(`${r.id}: bad effect or cooldown`);
  for (const u of Object.values(d.upgrades)) {
    if (u.cursed && !u.costKey) err.push(`${u.id}: cursed upgrade needs costKey`);
    for (const p of u.pools) if (!POOLS.includes(p)) err.push(`${u.id}: unknown pool ${p}`);
    if (u.status === 'implemented' && !Object.keys(u.mods).length && !upgrades.has(u.id)) err.push(`${u.id}: implemented but has neither mods nor hooks`);
  }
  for (const r of Object.values(d.rooms)) {
    room(r, d.enemies, err);
    if (!r.rival) continue;
    if (!d.fighters[r.rival.fighterId]) err.push(`room ${r.id}: unknown rival ${r.rival.fighterId}`);
    if (!(r.rival.hp > 0)) err.push(`room ${r.id}: rival needs hp > 0`);
    if (r.zone || r.boss || (r.objective.type !== 'defeat' && r.objective.type !== 'protect')) err.push(`room ${r.id}: rival works only with objective defeat or protect, without boss or zone`);
    if (r.waves?.length) err.push(`room ${r.id}: rival room must not have waves`);
  }
  err.push(...checkNhot(d, cue));
  err.push(...validateZones(d));
  return err;
}

function room(r: RoomSpec, known: Record<string, unknown>, err: string[]): void {
  const at = `room ${r.id}`;
  if (!TEMPLATES.includes(r.template)) err.push(`${at}: unknown template ${r.template}`);
  if (!objectives.has(r.objective?.type)) err.push(`${at}: unknown objective ${r.objective?.type}`);
  (r.waves ?? []).forEach((w, i) => {
    for (const e of w.enemies) {
      if (!known[e.defId]) err.push(`${at}: wave ${i}: unknown enemy ${e.defId}`);
      if (!(e.count > 0)) err.push(`${at}: wave ${i}: count must be > 0`);
    }
    if (typeof w.at === 'object' && 'afterWave' in w.at && (w.at.afterWave < 0 || w.at.afterWave >= i)) err.push(`${at}: wave ${i}: afterWave must point to an earlier wave (0-based)`);
  });
  if (r.boss) {
    if (!bosses.has(r.boss.bossId)) err.push(`${at}: unknown boss ${r.boss.bossId}`);
    if (r.boss.gimmick && !gimmicks.has(r.boss.gimmick)) err.push(`${at}: unknown gimmick ${r.boss.gimmick}`);
  }
  if (r.objective?.type === 'boss' && !r.boss) err.push(`${at}: objective boss without boss`);
  const ids = new Set<string>();
  for (const i of r.interacts ?? []) {
    if (ids.has(i.id)) err.push(`${at}: duplicate interact ${i.id}`);
    ids.add(i.id);
    if (!(i.at >= 0 && i.at <= 1)) err.push(`${at}: interact ${i.id}: at must be 0..1`);
    if (i.outcome && i.outcome !== 'win' && i.outcome !== 'lose' && !(r.outcomes ?? []).includes(i.outcome)) err.push(`${at}: outcome ${i.outcome} not declared in outcomes`);
    if (i.requiresCarry && !r.carry) err.push(`${at}: interact ${i.id} requires carry but room has none`);
  }
  if (r.objective?.type === 'carry' && !(r.interacts ?? []).some((i) => i.requiresCarry)) err.push(`${at}: carry objective needs a requiresCarry interact`);
}
