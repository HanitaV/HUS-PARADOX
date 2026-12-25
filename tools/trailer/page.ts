/** Trang chạy trong trình duyệt ẩn cho tools/trailer/run.ts: dựng từng khung và cả đường tiếng bằng chính renderer, sim, máy tổng hợp của game. */
import { schedule, makeNoises, type Patch } from '../../src/audio/patch';
import { Mixer } from '../../src/audio/mixer';
import { MUSIC } from '../../src/audio/music';
import { compile, loopSeconds } from '../../src/audio/score';
import { simAudio } from '../../src/audio/sim-audio';
import { SFX, isSignal } from '../../src/audio/sounds';
import type { AudioEngine } from '../../src/audio/audio';
import type { Captions } from '../../src/ui/captions';
import type { RoomFile, RoomSpec } from '../../src/contract/content';
import { VIEW_H, VIEW_W, type SimEvent, type SimSnapshot } from '../../src/contract/sim';
import { t } from '../../src/i18n';
import { describeInteracts } from '../../src/render/interacts';
import { SceneRenderer } from '../../src/render/scene';
import { CanvasWorldRenderer } from '../../src/render/world';
import { createSim, makeStoryBot } from '../../src/sim/index';
import { canvas, db, nameOf, palette, readyStores, wait, type Ctx } from '../gfx/review/art';
import { FPS, MUSIC_CUES, SHOTS, type Shot, type Text } from './shots';

const W = 1920;
const H = 1080;
const INK = '#11131c';
const PAPER = '#efe6d0';
const GOLD = '#ffe08a';
const SANS = '"Segoe UI", "Noto Sans", sans-serif';
const SERIF = 'Cambria, "Noto Serif", serif';
const framesOf = (s: Shot): number => Math.round(s.seconds * FPS);
const startOf = (id: string): number => { const i = SHOTS.findIndex((s) => s.id === id); if (i < 0) throw new Error(`no shot ${id}`); return SHOTS.slice(0, i).reduce((n, s) => n + framesOf(s), 0) / FPS; };
const endOf = (id: string): number => startOf(id) + framesOf(SHOTS.find((s) => s.id === id) as Shot) / FPS;
const roomOf = (id: string): RoomSpec | null => Object.entries(db.files).filter(([p]) => p.startsWith('content/rooms/')).flatMap(([, f]) => (f as RoomFile).rooms ?? []).find((r) => r.id === id) ?? null;
const cues: ReadonlySet<string> = new Set((db.files['content/combat/cues.json'] as { cues: string[] }).cues);

// ───── sim ─────
interface Step { prev: SimSnapshot; curr: SimSnapshot; events: SimEvent[] }
interface Run { next: () => Step }
const recorded = new Map<string, Step[]>();
/** Chạy lại trận từ tick 0 tới `from`, rồi trả từng tick một. Cùng config thì luôn cùng trận. */
function replay(s: Extract<Shot, { type: 'sim' }>): Run {
  let list = recorded.get(s.id);
  if (!list) { const run = simulate(s); list = Array.from({ length: framesOf(s) + 2 }, () => run.next()); recorded.set(s.id, list); }
  const steps = list;
  let k = 0;
  return { next: () => steps[Math.min(k++, steps.length - 1)] as Step };
}
function simulate(s: Extract<Shot, { type: 'sim' }>): Run {
  const sim = createSim(s.config, db);
  const think = makeStoryBot();
  const inputs = (v: SimSnapshot): number[] => s.config.teams.map((x) => (x.control === 'p1' ? think(v) : 0));
  let curr = sim.snapshot();
  const step = (): Step => {
    const prev = curr;
    sim.step(inputs(prev));
    curr = sim.snapshot();
    return { prev, curr, events: sim.drainEvents() };
  };
  while (sim.tick < s.from) step();
  return { next: step };
}

// ───── chữ ─────
const ease = (x: number): number => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
const font = (c: Ctx, px: number, weight = 400, family = SANS): void => { c.font = `${weight} ${px}px ${family}`; };
function wrap(c: Ctx, text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) { const n = line ? `${line} ${w}` : w; if (c.measureText(n).width > max && line) { out.push(line); line = w; } else line = n; }
  return [...out, line];
}
function drawText(c: Ctx, x: Text, time: number, top: boolean): void {
  const a = time - x.at;
  if (a < 0 || ('until' in x && x.until !== undefined && time > x.until)) return;
  c.save();
  c.textBaseline = 'alphabetic';
  c.globalAlpha = ease(a / 0.15);
  if (x.kind === 'line') {
    if (top) c.translate(0, -770); // cảnh đánh: chữ lên trên, chừa sàn đấu
    const text = t(x.key);
    c.fillStyle = 'rgb(17 19 28 / 0.94)'; c.fillRect(160, 850, 1600, 160);
    c.strokeStyle = '#5b6696'; c.lineWidth = 4; c.strokeRect(160, 850, 1600, 160);
    if (x.who) {
      const who = x.who === 'paradox' ? 'PARADOX' : nameOf(x.who);
      font(c, 38, 700);
      const w = c.measureText(who).width + 56;
      c.fillStyle = PAPER; c.fillRect(200, 816, w, 60);
      c.fillStyle = INK; c.fillText(who, 228, 859);
    }
    font(c, 50); c.fillStyle = PAPER;
    const shown = text.slice(0, Math.ceil(a * 70)); // chữ chạy như trong game
    const lines = wrap(c, text, 1500);
    let left = shown.length;
    lines.forEach((l, i) => { c.fillText(l.slice(0, Math.max(0, left)), 214, (lines.length > 1 ? 922 : 950) + i * 62); left -= l.length + 1; });
  } else if (x.kind === 'phone') {
    const text = t(x.key);
    font(c, 54);
    const lines = wrap(c, text, 620); // hai bên An, không che mặt
    const w = Math.max(...lines.map((l) => c.measureText(l).width + 90), 460);
    const h = 94 + lines.length * 66;
    const px = x.mine ? W - 130 - w : 130;
    const y = 180 + (x.row ?? 0) * 220 + Math.round((1 - ease(a / 0.2)) * 24);
    c.fillStyle = INK; c.fillRect(px - 6, y - 6, w + 12, h + 12);
    c.fillStyle = x.mine ? '#a8321f' : PAPER; c.fillRect(px, y, w, h);
    c.fillStyle = x.mine ? PAPER : INK;
    lines.forEach((l, i) => { c.fillText(l, px + 44, y + 122 + i * 66); });
    font(c, 32, 700);
    if (x.from) c.fillText(x.from, px + 44, y + 48);
    else { c.globalAlpha *= 0.35; c.fillRect(px + 44, y + 42, 150, 4); c.globalAlpha = ease(a / 0.15); } // tên người gửi là một dòng trắng
    if (x.clock) { c.textAlign = 'right'; c.fillText(x.clock, px + w - 40, y + 48); }
  } else if (x.kind === 'big') {
    font(c, 120, 700, SERIF);
    const w = c.measureText(x.text).width + 120;
    const off = Math.round((1 - ease(a / 0.18)) * -80);
    c.fillStyle = INK; c.fillRect(120 + off, 100, w, 180);
    c.fillStyle = GOLD; c.fillRect(120 + off, 100, 14, 180);
    c.fillStyle = PAPER; c.fillText(x.text, 180 + off, 231);
  } else if (x.kind === 'name') {
    font(c, 108, 700, SERIF);
    const w1 = c.measureText(x.text).width;
    font(c, 48, 400, SERIF);
    const w = Math.max(w1, c.measureText(x.sub).width) + 130;
    const off = Math.round((1 - ease(a / 0.2)) * -100);
    c.fillStyle = INK; c.fillRect(120 + off, 90, w, 250);
    c.fillStyle = GOLD; c.fillRect(120 + off, 90, 14, 250);
    font(c, 108, 700, SERIF); c.fillStyle = PAPER; c.fillText(x.text, 184 + off, 206);
    if (a > 0.6) { font(c, 48, 400, SERIF); c.fillStyle = GOLD; c.fillText(x.sub, 188 + off, 292); }
  } else {
    c.textAlign = 'center';
    c.fillStyle = PAPER; font(c, 190, 700, SERIF); c.fillText(t('ui.title'), W / 2, 480);
    if (a > 1.2) { c.globalAlpha = ease((a - 1.2) / 0.5); c.fillStyle = GOLD; font(c, 62, 400, SERIF); c.fillText(t('ui.tagline'), W / 2, 600); }
    if (a > 1.2) { c.fillStyle = PAPER; c.fillRect(W / 2 - 420, 700, Math.round(840 * ease((a - 1.8) / 1.2)), 4); } // một dòng để trống
    if (a > 2) { c.globalAlpha = ease((a - 2) / 0.4); c.fillStyle = PAPER; font(c, 30); c.fillText('Truyện và nhân vật hư cấu. Không được trường, khoa hay câu lạc bộ nào bảo trợ hoặc xác nhận.', W / 2, 985); }
  }
  c.restore();
}

// ───── khung hình ─────
const [small, sc] = canvas(VIEW_W, VIEW_H);
const [big, bc] = canvas(W, H);
type Draw = (i: number) => void;
/** Góc trên trái của khung cận 240×135 bám theo trận; painter của cảnh sim cập nhật mỗi khung. */
let follow: [number, number] = [120, 100];
function aim(s: SimSnapshot, first: boolean): void {
  const mine = s.teams[0]?.members[s.teams[0].active]?.entityId;
  const me = s.entities.find((e) => e.id === mine);
  if (!me) return;
  const mid = (e: { x: number; w: number }): number => e.x + e.w / 2;
  const rivals = s.teams[1] ? s.entities.filter((e) => e.id === s.teams[1]?.members[s.teams[1].active]?.entityId) : s.entities.filter((e) => (e.kind === 'enemy' || e.kind === 'boss') && Math.abs(mid(e) - mid(me)) < 170);
  const foe = rivals.sort((a, b) => Math.abs(mid(a) - mid(me)) - Math.abs(mid(b) - mid(me)))[0];
  const x = Math.min(240, Math.max(0, (foe ? (mid(me) + mid(foe)) / 2 : mid(me)) - s.camera.x - 120));
  const y = Math.min(135, Math.max(0, me.y + me.h - s.camera.y - 112));
  follow = first ? [x, y] : [follow[0] + (x - follow[0]) * 0.08, follow[1] + (y - follow[1]) * 0.05];
}

function painter(s: Shot): Draw {
  if (s.type === 'sim') {
    const run = replay(s);
    const world = new CanvasWorldRenderer(sc, palette, () => ({ shake: true, reduceFlash: false, debug: false }), describeInteracts(roomOf(s.config.roomId), new Set()));
    world.resize();
    let done = 0;
    let now = run.next();
    world.events(now.events);
    aim(now.curr, true);
    return (i) => {
      const at = i * (s.speed ?? 1);
      while (done < Math.floor(at)) { now = run.next(); world.events(now.events); done++; }
      aim(now.curr, i === 0);
      world.draw(now.prev, now.curr, (s.speed ?? 1) < 1 ? at - done : 1);
    };
  }
  const scene = new SceneRenderer(sc, palette);
  const dt = 1000 / FPS;
  if (s.type === 'clock') return () => { scene.menu(dt); };
  // Từng người một ở giữa khung; nền đứng yên nên đổi nhanh cũng không nháy.
  if (s.type === 'parade') return (i) => { const id = s.cast[Math.min(s.cast.length - 1, Math.floor(i / FPS / s.each))] as string; scene.draw({ bg: s.bg, cast: [id], speaker: id, mode: 'speech' }, dt); };
  return () => { scene.draw({ bg: s.bg, cast: s.cast, speaker: s.speaker ?? null, mode: s.mode ?? 'speech' }, dt); };
}

function compose(s: Shot, i: number): void {
  const time = i / FPS;
  bc.imageSmoothingEnabled = false;
  const close = !s.close || time < (s.closeAt ?? 0) ? null : s.close === 'action' ? follow : s.close;
  if (close) bc.drawImage(small, Math.round(close[0]), Math.round(close[1]), VIEW_W / 2, VIEW_H / 2, 0, 0, W, H);
  else bc.drawImage(small, 0, 0, W, H);
  if (s.dark) { bc.globalAlpha = s.dark; bc.fillStyle = INK; bc.fillRect(0, 0, W, H); bc.globalAlpha = 1; }
  for (const x of s.texts ?? []) drawText(bc, x, time, s.type === 'sim');
  const veil = Math.max(s.fadeIn ? 1 - time / s.fadeIn : 0, s.fadeOut ? 1 - (s.seconds - time - 1 / FPS) / s.fadeOut : 0);
  if (veil > 0) { bc.globalAlpha = Math.min(1, veil); bc.fillStyle = '#07080c'; bc.fillRect(0, 0, W, H); bc.globalAlpha = 1; }
}
const base64 = async (blob: Blob): Promise<string> => { const url = await new Promise<string>((r) => { const f = new FileReader(); f.onload = () => { r(f.result as string); }; f.readAsDataURL(blob); }); return url.slice(url.indexOf(',') + 1); };
const shot = async (): Promise<string> => base64(await new Promise<Blob>((r, no) => { big.toBlob((b) => { if (b) r(b); else no(new Error('encode')); }, 'image/png'); }));

let current: { s: Shot; draw: Draw; at: number } | null = null;
/** Vẽ nháp trọn cảnh để mọi rig, gạch, nền kịp nướng, rồi mới quay thật bằng renderer mới. */
async function open(id: string): Promise<number> {
  const stores = await readyStores();
  const s = SHOTS.find((x) => x.id === id);
  if (!s) throw new Error(`no shot ${id}`);
  for (const f of ['prop', 'pickup', 'door', 'signal']) for (const st of stores) for (const k of new Set(Object.keys(st.entries).filter((e) => e.startsWith(`${f}/`)).map((e) => e.split('/').slice(0, 2).join('/')))) await st.preload(k);
  for (let pass = 0; pass < 2; pass++) {
    const draw = painter(s);
    for (let i = 0; i < framesOf(s); i += 2) draw(i);
    await wait(300);
  }
  current = { s, draw: painter(s), at: 0 };
  return framesOf(s);
}
/** Các khung phải lấy lần lượt; `want` trống = lấy khung kế tiếp, có số = chạy tới khung đó. */
async function frame(want?: number): Promise<string> {
  if (!current) throw new Error('open first');
  const { s, draw } = current;
  const to = want ?? current.at;
  while (current.at <= to) { draw(current.at); current.at++; }
  compose(s, to);
  return shot();
}

// ───── tiếng ─────
async function sound(): Promise<string> {
  const total = SHOTS.reduce((n, s) => n + framesOf(s), 0) / FPS;
  const ctx = new OfflineAudioContext(2, Math.ceil(total * 48000), 48000);
  const mixer = new Mixer(ctx);
  // Đặt thẳng giá trị thay vì setVolumes, vì lớp đó trượt dần từ mức mặc định.
  mixer.music.gain.value = 0.95; mixer.sfx.gain.value = 0.62; mixer.signal.gain.value = 0.4;
  const noises = makeNoises(ctx);
  for (const m of MUSIC_CUES) {
    const scene = MUSIC.scenes[m.scene];
    if (!scene) throw new Error(`no music ${m.scene}`);
    const [from, to] = [startOf(m.from), endOf(m.to)];
    const bus = ctx.createGain();
    const g = scene.gain * (m.gain ?? 1);
    bus.gain.setValueAtTime(m.fadeIn ? 0 : g, from);
    if (m.fadeIn) bus.gain.linearRampToValueAtTime(g, from + m.fadeIn);
    bus.gain.setValueAtTime(g, to - (m.fadeOut ?? 0.05));
    bus.gain.linearRampToValueAtTime(0, to);
    bus.connect(mixer.music);
    const parts = scene.parts.map((p) => {
      const on = p.when === 'base' ? 1 : p.when === 'tension' ? m.tension : m.phase2 ? 1 : 0;
      const out = ctx.createGain();
      const pan = ctx.createStereoPanner();
      out.gain.value = on * p.gain; pan.pan.value = p.pan ?? 0;
      out.connect(pan).connect(bus);
      return on ? out : null;
    });
    for (let cycle = 0; from + cycle * loopSeconds(scene) < to; cycle++) for (const n of compile(scene, 0, cycle)) {
      const at = from + cycle * loopSeconds(scene) + n.t;
      const part = scene.parts[n.part];
      const out = parts[n.part];
      const inst = part && MUSIC.instruments[part.inst];
      if (at < to && inst && out) schedule(ctx, out, noises, inst, at, { freq: n.freq, freqTo: n.freqTo, noteDur: n.dur, gain: n.vel });
    }
  }
  const last = new Map<string, number>();
  const missing = new Set<string>();
  const play = (id: string, at: number): void => {
    const name = id.replace(/^cue\.sim\./, '');
    const patch: Patch | undefined = SFX.patches[name] ?? SFX.materials[SFX.story[id] ?? name];
    if (!patch) { missing.add(id); return; }
    if (at >= total || at - (last.get(name) ?? -1) < 0.05) return;
    last.set(name, at);
    if (patch.duck) mixer.duck(at, Math.min(patch.duck, 0.25));
    schedule(ctx, isSignal(name) ? mixer.signal : mixer.sfx, noises, patch, at);
  };
  for (const s of SHOTS) {
    const t0 = startOf(s.id);
    for (const [at, id] of s.sfx ?? []) play(id, t0 + at);
    if (s.type !== 'sim') continue;
    let now = t0;
    const emit = simAudio({ setMusicState() {}, heat() {}, play: (id: string) => { play(id, now); } } as unknown as AudioEngine, { show() {} } as unknown as Captions, cues);
    const run = replay(s);
    const speed = s.speed ?? 1;
    for (let k = 0; k < framesOf(s) * speed; k++) { now = t0 + k / speed / FPS; emit(run.next().events); }
  }
  if (missing.size) throw new Error(`no sound for ${[...missing].join(', ')}`);
  const buf = await ctx.startRendering();
  const [l, r] = [buf.getChannelData(0), buf.getChannelData(1)];
  const pcm = new Float32Array(l.length * 2);
  for (let i = 0; i < l.length; i++) { pcm[i * 2] = l[i] as number; pcm[i * 2 + 1] = r[i] as number; }
  return base64(new Blob([pcm.buffer]));
}

declare global { interface Window { trailer: { open: typeof open; frame: typeof frame; sound: typeof sound; shots: { id: string; frames: number }[] } } }
window.trailer = { open, frame, sound, shots: SHOTS.map((s) => ({ id: s.id, frames: framesOf(s) })) };
