import type { SimEvent, SimSnapshot, TeamView } from '../contract/sim';
import { TICK_HZ } from '../contract/sim';
import type { Catalog } from '../app/catalog';
import type { Settings } from '../app/settings';
import { APP_BTN, type Bindings, type BtnName } from '../input/bindings';
import type { Input } from '../input/input';
import { bindLabel } from '../input/labels';
import type { EntityViewX } from '../sim/snapshot';
import type { DeniedX } from '../sim/team';
import { hasKey, t } from '../i18n';
import { ActFx } from './act-fx';
import { h, setKey } from './dom';
import { LazyIcon } from './icon-canvas';

export const SUBJECTS = ['gt', 'ds', 'xs'] as const;
export type Subject = (typeof SUBJECTS)[number] | 'any';

/** Đếm theo nhóm môn đúng cách sim tính cộng hưởng (một nâng cấp có thể thuộc nhiều môn); không môn nào thì vào 'any'. */
export function bySubject(cat: Catalog, upgrades: readonly string[]): { id: Subject; ids: string[] }[] {
  const pools = (id: string) => cat.upgrade(id)?.pools ?? [];
  const out: { id: Subject; ids: string[] }[] = SUBJECTS.map((s) => ({ id: s, ids: upgrades.filter((u) => pools(u).includes(`pool.${s}`)) }));
  out.push({ id: 'any', ids: upgrades.filter((u) => !SUBJECTS.some((s) => pools(u).includes(`pool.${s}`))) });
  return out.filter((g) => g.ids.length);
}

export interface KeyLabel { short: string; full: string }
type Labeler = (btn: BtnName) => KeyLabel;

/** Bấm xong ô còn sáng ngần này tick; lý do từ chối hiện ngần này tick. */
const PRESS_TICKS = 9;
const WHY_TICKS = 75;
/** Bấm sớm hơn bấy nhiêu tick thì sim vẫn nhớ nút (rules.input.buffer), nên không coi là bấm hụt. */
const BUFFER = 6;

interface SlotState {
  /** Tên hình trong action-icons.ts. */
  icon: string;
  /** Khóa tài sản hình: `icon/skill.<moveId>`, `icon/face.<id>`, `icon/tool.<id>`, `icon/act.<việc>`. Khóa chưa có tệp thì dùng hình chung `icon`. */
  asset: string;
  /** Tên ngắn dưới ô. */
  name: string;
  /** Tên đầy đủ cho trình đọc màn hình; vắng thì dùng tên ngắn. */
  fullName?: string;
  btn: BtnName;
  /** Phải giữ thêm nút này (bình trà: Xuống). */
  hold?: BtnName;
  /** Hồi theo tick. */
  cd?: { left: number; max: number };
  /** 'ready' dùng được, 'poor' thiếu năng lượng, 'wait' đang hồi hoặc chưa tới lượt, 'use' đang ra, 'blocked' bị khóa (có gạch). */
  state: 'ready' | 'poor' | 'wait' | 'use' | 'blocked';
  /** Có / cần, hiện thành chữ số ở đáy ô: năng lượng, lượt trà. */
  tally?: { have: number; need: number };
  /** Lý do nói ra khi bấm lúc ô đang khóa. */
  why?: string;
  cls?: string;
  /** Tình trạng nói thêm cho trình đọc màn hình (chữ đã dịch). */
  note?: string;
}

/** Đếm ngược: dưới 10 giây có một số lẻ, từ 10 giây chỉ số chẵn. Luôn làm tròn lên để không hiện 0 khi chưa xong. */
export function secondsLeft(ticks: number): string {
  const tenths = Math.ceil((ticks * 10) / TICK_HZ);
  return tenths > 99 ? t('ui.hud.timer', { seconds: Math.ceil(ticks / TICK_HZ) }) : t('ui.act.secs', { s: Math.floor(tenths / 10), d: tenths % 10 });
}

class Slot {
  readonly root = h('div', { cls: 'act', attrs: { role: 'img' } });
  private readonly face = h('div', { cls: 'face' });
  private readonly glyph = new LazyIcon(h('span', { cls: 'glyph' }));
  /** Ổ khóa đè lên hình mờ khi ô bị khóa. */
  private readonly lock = new LazyIcon(h('span', { cls: 'lock', attrs: { hidden: '' } }));
  private readonly time = h('span', { cls: 'time' });
  private readonly tally = h('span', { cls: 'tally' });
  private readonly key = h('kbd');
  private readonly name = h('span', { cls: 'name' });
  private sig = '';
  private last: SlotState | null = null;
  private pressedAt = -PRESS_TICKS;
  held = false;
  constructor(readonly id: string, private readonly label: Labeler | null) {
    this.root.dataset.slot = id;
    this.face.append(this.glyph.root, h('i', { cls: 'sweep' }), this.lock.root, this.time, this.tally);
    this.root.append(this.face, this.key, this.name);
  }
  get why(): string | undefined { return this.last?.why; }
  get cdLeft(): number { return this.last?.cd?.left ?? 0; }

  update(s: SlotState | null, tick: number): void {
    this.root.hidden = !s;
    if (!s) { this.last = null; this.sig = ''; return; }
    const left = s.cd?.left ?? 0;
    const part = s.cd && s.cd.max > 0 ? Math.min(1, Math.ceil((left / s.cd.max) * 60) / 60) : 0;
    const secs = left > 0 ? secondsLeft(left) : '';
    const key = this.keyOf(s);
    const pressed = this.held || tick - this.pressedAt < PRESS_TICKS;
    const fill = s.tally ? Math.min(1, s.tally.have / Math.max(1, s.tally.need)) : 1;
    // Nháy đúng một lần khi vừa hồi xong hoặc vừa đủ năng lượng; lớp .calm (giảm chớp) tắt hoạt ảnh.
    const was = this.last;
    const back = !!was && was.asset === s.asset && s.state === 'ready' && ((was.cd?.left ?? 0) > 0 && left === 0 || (s.icon === 'ultimate' && was.state === 'poor'));
    this.last = s;
    this.glyph.show(s.asset, s.icon);
    this.lock.root.hidden = s.state !== 'blocked';
    if (s.state === 'blocked') this.lock.show('icon/act.lock', 'lock');
    if (back) this.replay('pop');
    const sig = [s.icon, s.asset, s.name, s.state, part, secs, key.full, s.cls, pressed, s.tally?.have, s.tally?.need, s.note].join('|');
    if (sig === this.sig) return;
    this.sig = sig;
    const keep = ['pop', 'nope'].filter((c) => this.root.classList.contains(c));
    this.root.className = ['act', s.state, left > 0 ? 'cooling' : '', pressed ? 'pressed' : '', s.cls ?? '', ...keep].filter(Boolean).join(' ');
    this.root.dataset.icon = s.asset;
    this.root.dataset.cd = String(part);
    this.root.style.setProperty('--cd', String(part));
    this.root.style.setProperty('--fill', String(fill));
    this.time.textContent = secs;
    this.tally.textContent = s.tally ? t('ui.act.tally', s.tally) : '';
    this.face.dataset.have = s.tally ? String(s.tally.have) : '';
    this.key.textContent = key.short;
    this.key.hidden = !key.short;
    this.name.textContent = t(s.name);
    // Đọc tên và tình trạng, không đọc từng phần mười giây.
    const state = t(`ui.act.${s.state}`);
    const aria = { name: t(s.fullName ?? s.name), key: key.full, state: s.note ? t('a11y.slot_note', { state, note: s.note }) : state };
    this.root.setAttribute('aria-label', key.full ? t('a11y.slot_action', aria) : t('a11y.slot_action_rival', { name: aria.name, state: aria.state }));
  }
  private keyOf(s: SlotState): KeyLabel {
    if (!this.label) return { short: '', full: '' };
    const key = this.label(s.btn);
    if (!s.hold) return key;
    const hold = this.label(s.hold);
    return { short: t('ui.act.keys', { hold: hold.short, key: key.short }), full: t('ui.act.keys', { hold: hold.full, key: key.full }) };
  }
  press(tick: number): void { this.pressedAt = tick; }
  /** Rung nhẹ: bấm mà chưa dùng được. */
  nope(): void { this.replay('nope'); }
  private replay(cls: 'pop' | 'nope'): void {
    this.root.classList.remove('pop', 'nope');
    void this.root.offsetWidth;
    this.root.classList.add(cls);
  }
}

const IDS = ['attack', 'skill1', 'skill2', 'ultimate', 'dodge', 'guard', 'jump', 'tag', 'assist', 'tool0', 'tool1', 'flask'] as const;
type SlotId = (typeof IDS)[number];
/** Ô sáng lên theo nút; hai ô dụng cụ và bình trà tính riêng vì tùy ô đang chọn. */
const PRESS: readonly (readonly [BtnName, SlotId])[] = [
  ['Attack', 'attack'], ['Skill1', 'skill1'], ['Skill2', 'skill2'], ['Ultimate', 'ultimate'], ['Dodge', 'dodge'], ['Guard', 'guard'], ['Jump', 'jump'], ['Tag', 'tag'], ['Assist', 'assist'],
];

/**
 * Thanh hành động của một người chơi. Mỗi ô: hình, phím, tên ngắn, đếm ngược. Chỉ hiện số liệu có trong snapshot.
 * `label` null: đội do máy điều khiển, chỉ hiện các ô có hồi để người chơi đọc đối thủ.
 */
export class ActionBar {
  readonly root: HTMLElement;
  private readonly slots: Record<SlotId, Slot>;
  private readonly groups: Record<'mates' | 'toolbar', HTMLElement>;
  private readonly chips = h('div', { cls: 'chips', attrs: { hidden: '' } });
  private readonly drafts = h('div', { cls: 'drafts', attrs: { role: 'img', hidden: '' } });
  private readonly draftIcon = new LazyIcon(h('span', { cls: 'sheet-icon' }));
  private readonly draftCount = h('span');
  private draftsShown: number | null = null;
  private readonly bubble = h('div', { cls: 'act-why', attrs: { hidden: '' } });
  private chipSig = '';
  private tick = 0;
  private mask = 0;
  private selected = 0;
  private hasFlask = false;
  private whyUntil = 0;
  private readonly fx: ActFx;

  constructor(private readonly names: Catalog, private readonly side: 0 | 1, private readonly label: Labeler | null) {
    this.slots = Object.fromEntries(IDS.map((id) => [id, new Slot(id, label)])) as Record<SlotId, Slot>;
    this.fx = new ActFx(this.slots.dodge.root, this.slots.guard.root, this.slots.attack.root, side);
    this.drafts.append(this.draftIcon.root, this.draftCount);
    const group = (cls: string, aria: string, ...ids: SlotId[]) => h('div', { cls: `acts ${cls}`, aria, attrs: { role: 'group' } }, ...ids.map((id) => this.slots[id].root));
    this.groups = { mates: group('mates', 'ui.load.mate', 'tag', 'assist'), toolbar: group('toolbar', 'ui.load.tools', 'tool0', 'tool1', 'flask') };
    this.root = h('div', { cls: `actionbar t${side}` },
      group('skills', 'ui.load.skills', 'attack', 'skill1', 'skill2', 'ultimate'), group('moves', 'ui.load.moves', 'dodge', 'guard', 'jump'),
      this.groups.mates, this.groups.toolbar, this.chips, this.drafts, this.bubble);
  }

  /** `upgrades` null: đội này không phải người mang đồ (đối thủ), nên không vẽ dụng cụ, bình trà, nâng cấp. */
  update(s: SimSnapshot, team: TeamView, upgrades: readonly string[] | null, mode: Settings['actionBar'] = 'full', drafts: number | null = null): void {
    this.root.hidden = mode === 'off';
    this.root.classList.toggle('compact', mode === 'compact');
    this.tick = s.tick;
    if (mode === 'off') return;
    this.updateSelf(s, team);
    this.updateMate(s, team);
    this.updateTools(upgrades ? s : null);
    this.updateChips(upgrades ?? []);
    this.updateDrafts(drafts);
    if (this.tick >= this.whyUntil) this.bubble.hidden = true;
  }

  private set(id: SlotId, s: SlotState | null): void { this.slots[id].update(s, this.tick); }

  private updateSelf(s: SimSnapshot, team: TeamView): void {
    const me = team.members[team.active];
    const info = me && this.names.fighter(me.defId);
    const e = s.entities.find((x) => x.id === me?.entityId) as EntityViewX | undefined;
    const state = e?.state ?? '';
    const moving = (id: string | undefined): boolean => !!id && state.startsWith(`move:${id}:`);
    const human = this.label !== null;
    const { skills } = e ?? {};
    const notes = this.fx.notes(s, e);

    const other = ['skill1', 'skill2', 'ultimate', 'assist'].some((k) => moving(k === 'skill1' || k === 'skill2' ? skills?.[k].moveId : info?.moves[k]));
    this.set('attack', human ? { icon: 'attack', asset: info?.moves['attack'] ? `icon/skill.${info.moves['attack']}` : 'icon/attack', name: 'ui.act.name.attack', btn: 'Attack', note: notes.attack, state: state.startsWith('move:') && !other && !state.startsWith('move:move.tool.') && !moving('move.flask') ? 'use' : 'ready' } : null);
    for (const id of ['skill1', 'skill2'] as const) {
      const live = skills?.[id];
      // Chiêu sẽ ra nếu bấm lúc này do sim cho biết (Đạt đổi môn, An bật về mốc).
      const move = live?.moveId ?? info?.moves[id];
      const sealed = e?.sealed ?? 0;
      this.set(id, move ? {
        icon: id, asset: `icon/skill.${move}`, name: `ui.act.name.${id}`, fullName: move, btn: id === 'skill1' ? 'Skill1' : 'Skill2', cls: live?.free ? 'free' : '',
        // Bị tem khóa lâu hơn hồi chiêu thì đếm theo tem; lượt miễn hồi thì không đếm.
        cd: !live || live.free && !live.blocked ? undefined : sealed > live.cd ? { left: sealed, max: sealed } : { left: live.cd, max: live.cdMax },
        state: moving(move) ? 'use' : live?.blocked ? 'blocked' : live && (live.cd === 0 || live.free) ? 'ready' : 'wait',
        why: live?.blocked ? (sealed ? 'ui.act.why.sealed' : e?.tape && e.tape.left <= 0 ? 'ui.act.why.tape' : e?.tape ? 'ui.act.why.rolling' : 'ui.act.why.state') : undefined,
      } : null);
    }
    const need = this.names.rules.ultimate;
    this.set('ultimate', info?.moves['ultimate'] ? {
      icon: 'ultimate', asset: `icon/skill.${info.moves['ultimate']}`, name: 'ui.act.name.ultimate', fullName: info.moves['ultimate'], btn: 'Ultimate',
      tally: { have: team.energy, need }, state: moving(info.moves['ultimate']) ? 'use' : team.energy >= need ? 'ready' : 'poor',
    } : null);
    const dodge = skills?.dodge;
    const slow = s.slow?.team === this.side && s.slow.left > 0;
    this.set('dodge', { icon: 'dodge', asset: slow ? 'icon/act.slow' : 'icon/skill.dodge', name: 'ui.act.name.dodge', btn: 'Dodge', note: notes.dodge, cd: dodge && { left: dodge.cd, max: dodge.cdMax }, state: state === 'dodge' ? 'use' : dodge?.cd ? 'wait' : 'ready' });
    const guard = skills?.guard;
    // Đỡ thường lúc nào cũng được; số đếm là lúc phản đòn dùng lại được, nên ô vẫn sáng viền.
    // Chuỗi đỡ chỉ có ở đội người chơi (đội 0), như act-fx.ts.
    const riposte = this.side === 0 && (s.counter?.ready ?? 0) > 0;
    this.set('guard', human ? { icon: 'guard', asset: riposte ? 'icon/act.riposte' : 'icon/skill.guard', name: 'ui.act.name.guard', btn: 'Guard', note: notes.guard, cd: guard && { left: guard.cd, max: guard.cdMax }, state: state === 'guard' ? 'use' : 'ready' } : null);
    this.set('jump', human ? { icon: 'jump', asset: 'icon/skill.jump', name: 'ui.act.name.jump', btn: 'Jump', state: state === 'jump' ? 'use' : 'ready' } : null);
    this.fx.update(s, e);
  }

  private updateMate(s: SimSnapshot, team: TeamView): void {
    const mate = team.members[1 - team.active];
    this.groups.mates.hidden = !mate && !this.label;
    if (this.groups.mates.hidden) return;
    const face = mate && this.names.fighter(mate.defId);
    const state = s.entities.find((x) => x.id === team.members[team.active]?.entityId)?.state ?? '';
    const { comboCost, emergencyCost } = this.names.rules;
    const gone = !mate ? 'ui.act.why.alone' : mate.ko ? 'ui.act.why.mate_ko' : null;
    const home = !gone && mate?.entityId === null; // đang dự bị thì mới gọi hay đổi được
    // Combo Tag và Emergency Tag tốn năng lượng nhưng bỏ qua hồi đổi người.
    const kind = state === 'hitstun' ? 'emergency' : state.startsWith('move:') ? 'combo' : 'normal';
    const cost = kind === 'emergency' ? emergencyCost : kind === 'combo' ? comboCost : 0;
    const quick = home && kind !== 'normal' && team.energy >= cost;
    const why = gone ?? (home ? undefined : 'ui.act.why.mate_out');
    this.set('tag', {
      icon: 'tag', asset: face ? `icon/face.${face.id}` : 'icon/tag', name: quick ? `ui.act.${kind}` : 'ui.act.name.tag', fullName: 'settings.btn.Tag', btn: 'Tag', cls: `tag${quick ? ` can-${kind}` : ''}`, why,
      cd: gone ? undefined : { left: team.tagCd, max: team.tagCdMax }, state: gone ? 'blocked' : quick || (home && team.tagCd === 0) ? 'ready' : 'wait',
    });
    this.set('assist', {
      icon: 'assist', asset: face?.moves['assist'] ? `icon/skill.${face.moves['assist']}` : 'icon/assist', name: 'ui.act.name.assist', fullName: face?.moves['assist'] ?? 'settings.btn.Assist', btn: 'Assist', cls: 'assist', why,
      cd: gone ? undefined : { left: team.assistCd, max: team.assistCdMax }, state: gone ? 'blocked' : home && team.assistCd === 0 ? 'ready' : 'wait',
    });
  }

  private updateTools(s: SimSnapshot | null): void {
    const list = s?.tools?.slots ?? [];
    const flask = s?.flask && s.flask.max > 0 ? s.flask : null;
    const any = list.some((x) => x.id);
    this.selected = any ? s?.tools?.selected ?? 0 : -1;
    this.hasFlask = !!flask;
    this.groups.toolbar.hidden = !any && !flask;
    ([0, 1] as const).forEach((i) => {
      const x = any ? list[i] : undefined;
      const tool = x?.id ? this.names.tool(x.id) : null;
      const chosen = i === this.selected;
      this.slots[`tool${i}`].root.dataset.tool = x?.id ?? '';
      this.set(`tool${i}`, x ? {
        icon: tool?.id ?? 'empty', asset: tool ? `icon/${tool.id}` : '', name: x.loaded ? 'ui.hud.loaded' : chosen ? 'ui.act.name.tool' : 'ui.act.name.swap', fullName: tool?.nameKey ?? 'ui.act.empty', btn: chosen ? 'Tool' : 'ToolSwap',
        cd: { left: x.cd, max: x.cdMax }, state: tool && x.cd === 0 ? 'ready' : 'wait',
        cls: `tool${chosen ? ' selected' : ''}${x.resonant ? ' resonant' : ''}${x.loaded ? ' loaded' : ''}${tool ? '' : ' empty'}`,
      } : null);
    });
    const root = this.slots.flask.root;
    if (flask) root.dataset.left = String(flask.left);
    this.set('flask', flask ? {
      icon: 'flask', asset: 'icon/flask', name: 'ui.act.name.flask', btn: 'Tool', hold: 'Down', cls: 'flask', tally: { have: flask.left, need: flask.max },
      state: flask.left > 0 ? 'ready' : 'blocked', why: flask.left > 0 ? 'ui.act.why.full_hp' : 'ui.act.why.flask',
    } : null);
    if (flask) root.setAttribute('aria-label', t('a11y.flask', { left: flask.left, max: flask.max }));
  }

  private updateChips(upgrades: readonly string[]): void {
    const sig = upgrades.join();
    if (sig === this.chipSig) return;
    this.chipSig = sig;
    this.chips.hidden = !upgrades.length;
    this.chips.replaceChildren(...bySubject(this.names, upgrades).map((g) =>
      h('span', { cls: `chip ${g.id}`, key: `ui.subject.${g.id}.short`, params: { count: g.ids.length }, aria: `ui.subject.${g.id}`, attrs: { 'data-group': g.id, 'data-count': String(g.ids.length), role: 'img' } })));
  }

  /** Trang nháp đang có, để biết đủ tiền ở quầy hay chưa. null: trận này không dùng. */
  private updateDrafts(count: number | null): void {
    if (count !== null) this.draftIcon.show('icon/act.draft', 'draft');
    if (count === this.draftsShown) return;
    this.draftsShown = count;
    this.drafts.hidden = count === null;
    if (count === null) return;
    setKey(this.draftCount, 'ui.hud.drafts', { count });
    this.drafts.setAttribute('aria-label', t('meta.ui.currency', { count }));
  }

  /** Nút người chơi đang giữ ở tick này: ô tương ứng sáng ngay, kể cả khi chiêu chưa ra được. */
  press(mask: number): void {
    if (!this.label) return;
    const edge = mask & ~this.mask;
    this.mask = mask;
    const mark = (id: SlotId, bit: number, on = true): void => {
      this.slots[id].held = on && (mask & bit) !== 0;
      if (on && edge & bit) this.slots[id].press(this.tick);
    };
    for (const [btn, id] of PRESS) mark(id, APP_BTN[btn]);
    const tea = this.hasFlask && (mask & APP_BTN.Down) !== 0;
    mark('flask', APP_BTN.Tool, tea);
    for (const i of [0, 1] as const) mark(`tool${i}`, i === this.selected ? APP_BTN.Tool : APP_BTN.ToolSwap, this.selected >= 0 && !(tea && i === this.selected));
    // Sim không báo từ chối cho né (nút chỉ hết hạn), nên tự nhận ra ở đây.
    if (edge & APP_BTN.Dodge && this.slots.dodge.cdLeft > BUFFER) this.refuse('dodge', 'ui.act.why.cooldown');
  }

  denied(e: Extract<SimEvent, { type: 'denied' }>): void {
    if (!this.label) return;
    const from = (e as DeniedX).slot;
    const id = from === 'tool' ? (this.selected < 0 ? null : `tool${this.selected as 0 | 1}` as const) : IDS.find((x) => x === from) ?? null;
    if (!id) return;
    this.refuse(id, e.reason === 'cooldown' || e.reason === 'energy' ? `ui.act.why.${e.reason}` : this.slots[id].why ?? 'ui.act.why.state');
  }

  private refuse(id: SlotId, why: string): void {
    const slot = this.slots[id];
    slot.nope();
    this.bubble.textContent = t(why);
    this.bubble.hidden = false;
    this.whyUntil = this.tick + WHY_TICKS;
    // Bong bóng nằm ngay trên ô, nhưng không lòi ra ngoài thanh.
    const [bar, at, own] = [this.root.getBoundingClientRect(), slot.root.getBoundingClientRect(), this.bubble.getBoundingClientRect()];
    if (bar.width) this.bubble.style.left = `${(Math.max(0, Math.min(bar.width - own.width, at.left + at.width / 2 - bar.left - own.width / 2)) / bar.width) * 100}%`;
  }
}

/** Nhãn phím cho ô nhỏ. `bindings` là bộ phím ĐANG DÙNG của trận này, nơi gọi (app/battle.ts) truyền vào. Có bản rút gọn trong gói ngôn ngữ thì dùng, không thì nguyên nhãn. */
export function barLabel(bindings: readonly [Bindings, Bindings], input: Input, btn: BtnName, player: 0 | 1, solo = true): KeyLabel {
  const device = input.deviceOf(player, solo);
  const full = bindLabel(bindings[player], btn, device);
  const [a, b] = bindings[player][btn];
  const key = device === 'pad' ? `key.short.pad.${btn}` : `key.short.${a || b}`;
  return { short: hasKey(key) ? t(key) : full, full };
}
