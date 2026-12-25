import type { RoomSpec } from '../contract/content';
import { TICK_HZ, type MemberView, type EntityView, type SimEvent, type SimSnapshot, type TeamView } from '../contract/sim';
import type { EntityViewX } from '../sim/snapshot';
import { hasKey, t, type Params } from '../i18n';
import type { Catalog } from '../app/catalog';
import type { Settings } from '../app/settings';
import type { BtnName } from '../input/bindings';
import { ActionBar } from './action-bar';
import { h, place, setKey, svg } from './dom';
import { iconCanvas } from './icon-canvas';
import { GLYPH } from '../render/nav-marks';
import { drawMap } from './minimap';
import { allyAhead, pointerOf, routeOf, tasksLeft, type Pointer } from './nav';
import { NhotBoard } from './nhot-board';
import { unitTag } from './unit-tag';

/** Khoảng cách (px) bắt đầu hiện tên vật. */
const NAME_RADIUS = 64;
export const HINT_MS = 9000;
const BARK_MS = 2800;
/** Nhãn tinh nhuệ cách đỉnh đầu chừng này, trên dấu báo đòn (render/world.ts vẽ dấu ở 17 trên đầu, cao 16). */
const ELITE_GAP = 27;
/** Tên cửa kế tiếp đứng trên biển và mũi tên của nó (render/nav-marks.ts: tâm biển cao 56, biển 11, mũi tên 12). */
const NAV_LIFT = 82;
/** Đáy của mọi tấm ở mép trên. */
const TOP_BAND = 88;

/** Chỉ chạm DOM khi giá trị đổi. */
function memo<T extends string | number | boolean>(apply: (v: T) => void): (v: T) => void {
  let last: T | undefined;
  return (v) => {
    if (v !== last) { last = v; apply(v); }
  };
}

class MemberBar {
  readonly root = h('div', { cls: 'member' });
  private readonly name = h('span', { cls: 'who' });
  private readonly hp = h('i', { cls: 'hp' });
  private readonly grey = h('i', { cls: 'grey' });
  private readonly bar = h('div', { cls: 'bar', attrs: { role: 'meter', 'aria-valuemin': '0' } }, this.grey, this.hp);
  private readonly mug = h('span', { cls: 'mug', attrs: { 'aria-hidden': 'true' } });
  private face = '';
  constructor(private readonly names: Catalog) {
    this.root.append(this.mug, this.name, this.bar);
  }
  /** Mặt nạp lười như mọi hình: chưa có thì khung sau hỏi lại. */
  private paint(id: string): void {
    if (this.face === id) return;
    const c = iconCanvas(`icon/face.${id}`);
    if (c) this.face = id;
    this.mug.replaceChildren(...(c ? [c] : []));
  }
  private readonly who = memo<string>((id) => {
    setKey(this.name, this.names.nameKey(id));
    const tag = unitTag(this.names, id);
    if (tag) this.name.append(tag);
    this.bar.setAttribute('aria-label', t('a11y.hp', { name: t(this.names.nameKey(id)) }));
  });
  private readonly hpSet = memo<number>((v) => { this.hp.style.width = `${v}%`; });
  private readonly greySet = memo<number>((v) => { this.grey.style.width = `${v}%`; });
  private readonly aria = memo<number>((v) => this.bar.setAttribute('aria-valuenow', String(v)));
  private readonly max = memo<number>((v) => this.bar.setAttribute('aria-valuemax', String(v)));
  private readonly state = memo<string>((c) => { this.root.className = c; });
  update(m: MemberView, active: boolean, yielded = false): void {
    this.who(m.defId);
    this.paint(m.defId);
    const k = 100 / Math.max(1, m.maxHp);
    this.hpSet(Math.round(m.hp * k * 10) / 10);
    this.greySet(Math.min(100, Math.round((m.hp + m.grey) * k * 10) / 10));
    this.max(m.maxHp);
    this.aria(Math.round(m.hp));
    this.state(`member${active ? ' active' : ''}${yielded ? ' yielded' : m.ko ? ' ko' : ''}${m.hp * k < 25 ? ' low' : ''}`);
  }
}

class Cooldown {
  readonly root: HTMLElement;
  private readonly fill = h('i');
  constructor(key: string) {
    this.root = h('div', { cls: 'cd' }, this.fill, h('span', { key }));
  }
  private readonly set = memo<number>((v) => {
    this.fill.style.transform = `scaleX(${v})`;
    this.root.classList.toggle('ready', v === 1);
  });
  update(left: number, max: number): void {
    this.set(max > 0 ? Math.round((1 - left / max) * 40) / 40 : 1);
  }
}

/** Một đội: `root` (máu, năng lượng) nằm trong dải dưới, `extras` (đà, tập nháp, băng…) nằm ở góc trên cùng bên. */
class TeamHud {
  readonly root: HTMLElement;
  readonly extras: HTMLElement;
  private readonly bars: MemberBar[] = [];
  private readonly list = h('div', { cls: 'members' });
  private readonly energy = h('i');
  private readonly tag = new Cooldown('ui.hud.tag');
  private readonly assist = new Cooldown('ui.hud.assist');
  readonly combo = h('div', { cls: 'combo' });
  private readonly form = h('div', { cls: 'form', attrs: { hidden: '' } });
  private readonly gauge = h('i');
  private readonly sheets = h('div', { cls: 'sheets', attrs: { role: 'img', hidden: '' } });
  private readonly traits = h('div', { cls: 'traits', attrs: { hidden: '' } });
  readonly meter = h('div', { cls: 'energy', aria: 'a11y.energy', attrs: { role: 'meter', 'aria-valuemin': '0' } }, this.energy);
  constructor(side: 0 | 1, private readonly names: Catalog) {
    this.root = h('div', { cls: `team t${side}` }, this.list, h('div', { cls: 'res' }, this.meter, this.tag.root, this.assist.root));
    this.extras = h('div', { cls: `extras t${side}` }, this.form, this.sheets, this.traits);
  }
  private readonly energySet = memo<number>((v) => {
    this.energy.style.width = `${v}%`;
    this.meter.setAttribute('aria-valuenow', String(v));
    this.meter.classList.toggle('full', v >= 100);
  });
  private readonly comboSet = memo<number>((n) => {
    this.combo.classList.toggle('show', n >= 2);
    if (n >= 2) setKey(this.combo, 'ui.hud.combo', { hits: n });
  });
  /** `meter` của sim mang nghĩa khác nhau theo người: Quang là đà (0..1), Vy là dạng đang mang, Phong là còn cú nhảy trên không. */
  private readonly formSet = memo<string>((sig) => {
    const [who = '', on = ''] = sig.split(':');
    this.form.hidden = !who;
    this.form.classList.toggle('on', on === '1');
    if (who === 'quang') this.form.replaceChildren(h('span', { key: 'ui.hud.momentum' }), h('span', { cls: 'gauge' }, this.gauge));
    else if (who) this.form.replaceChildren(h('span', { key: `ui.hud.${who}_${on === '1' ? 'on' : 'off'}` }));
  });
  private readonly gaugeSet = memo<number>((v) => { this.gauge.style.width = `${v}%`; });
  /** Tập nháp của Đạt, đối thủ cũng thấy: môn kế có khung và mũi tên, tờ gạch có vạch chéo, tờ trúng có dấu tích. */
  private readonly sheetSet = memo<string>((sig) => {
    this.sheets.hidden = !sig;
    if (!sig) return;
    const { next, marks, flow, chain } = JSON.parse(sig) as { next: number; marks: number[]; flow: boolean; chain: number };
    this.sheets.classList.toggle('flow', flow);
    this.sheets.setAttribute('aria-label', t('a11y.sheets', { name: t(`ui.sheet.${next}`), hits: marks.filter((m) => m === 2).length }));
    this.sheets.replaceChildren(...marks.map((m, i) => h('span', { cls: `sheet${i === next ? ' next' : ''}${m === 1 ? ' struck' : m === 2 ? ' hit' : ''}` },
      h('b', { key: `ui.sheet.${i}` }),
      m === 1 ? svg('svg', { viewBox: '0 0 10 10', preserveAspectRatio: 'none' }, svg('path', { d: 'M1 9 L9 1' }))
        : m === 2 ? svg('svg', { viewBox: '0 0 10 10' }, svg('path', { d: 'M1 5 L4 9 L9 1' })) : null)),
      h('span', { cls: 'chain' }, ...[0, 1, 2].map((i) => h('i', { cls: i < chain ? 'full' : '' }))));
  });
  updateSheets(s: EntityViewX['sheets']): void {
    this.sheetSet(s ? JSON.stringify({ next: s.next, marks: s.marks, flow: s.flow > 0, chain: s.chain }) : '');
  }
  /** Vạch còn / vạch hết, để số đọc được bằng hình chứ không chỉ bằng màu. */
  private trait(id: string, params: Params, pips: [number, number] | null, warn = false): HTMLElement {
    return h('div', { cls: `trait${warn ? ' warn' : ''}`, attrs: { 'data-trait': id, 'data-n': String(pips?.[0] ?? params['n'] ?? '') } },
      h('span', { key: `ui.trait.${id}`, params }),
      pips ? h('span', { cls: 'pips', attrs: { 'aria-hidden': 'true' } }, ...Array.from({ length: pips[1] }, (_, i) => h('i', { cls: i < pips[0] ? 'full' : '' }))) : null);
  }
  /** Thanh riêng của ba người Nhà Khép, Thư, Giang và trạng thái ai cũng có thể mang (tem, thẻ, bọc giấy); cả hai bên đều thấy. */
  private readonly traitSet = memo<string>((sig) => {
    const v = JSON.parse(sig) as { tape?: [number, number]; known: number; faint: number; odd?: [number, number]; slips?: [number, number]; torque?: [number, number]; carded: number; wrapped: boolean; sealed: number };
    const rows = [
      v.tape ? this.trait('tape', { n: v.tape[0], max: v.tape[1] }, v.tape) : null,
      v.known ? this.trait('known', { n: v.known }, null, true) : null,
      v.faint ? this.trait('faint', { n: v.faint }, null) : null,
      v.odd ? this.trait('odd', { n: v.odd[0], max: v.odd[1] }, v.odd) : null,
      v.slips ? this.trait('slips', { n: v.slips[0], max: v.slips[1] }, v.slips) : null,
      v.torque ? this.trait('torque', { n: v.torque[0], max: v.torque[1] }, v.torque) : null,
      v.wrapped ? this.trait('wrapped', {}, null) : null,
      v.carded ? this.trait('carded', { n: v.carded }, null, true) : null,
      v.sealed ? this.trait('sealed', { n: v.sealed }, null, true) : null,
    ].filter((x) => x !== null);
    this.traits.hidden = !rows.length;
    this.traits.replaceChildren(...rows);
  });
  private updateTraits(e: EntityViewX | undefined): void {
    this.traitSet(JSON.stringify({
      tape: e?.tape && [e.tape.left, e.tape.max], known: e?.tape?.known.length ?? 0, faint: Math.round((e?.faint ?? 0) * 10) * 10,
      odd: e?.odd && [e.odd.n, e.odd.max], slips: e?.slips && [e.slips.n, e.slips.max], torque: e?.torque && [e.torque.n, e.torque.max],
      carded: Math.ceil((e?.carded ?? 0) / TICK_HZ), wrapped: !!e?.wrapped, sealed: Math.ceil((e?.sealed ?? 0) / TICK_HZ),
    }));
  }
  /** Chỗ trống của người thứ hai, kèm nơi tìm: hình người ở đây cũng là hình trên cửa và trên bản đồ. */
  private readonly vacant = h('div', { cls: 'member vacant', attrs: { hidden: '' } },
    h('span', { cls: 'mug' }, svg('svg', { viewBox: '-2 -2 16 16', 'aria-hidden': 'true' }, svg('path', { d: GLYPH.ally, 'fill-rule': 'evenodd' }))),
    h('span', { cls: 'who', key: 'ui.hud.no_mate' }), h('span', { cls: 'where', key: 'ui.hud.no_mate_where' }));
  readonly setVacant = memo<boolean>((v) => {
    this.vacant.hidden = !v;
    if (v) this.list.append(this.vacant); else this.vacant.remove();
  });
  updateForm(e: EntityView | undefined): void {
    this.updateSheets((e as EntityViewX | undefined)?.sheets);
    this.updateTraits(e as EntityViewX | undefined);
    const meter = e?.meter;
    if (!e || meter === undefined || !['quang', 'vy', 'phong'].includes(e.defId)) return this.formSet('');
    this.formSet(`${e.defId}:${meter >= 1 ? 1 : 0}`);
    this.gaugeSet(Math.round(meter * 100));
  }
  update(v: TeamView, yielded = false): void {
    while (this.bars.length < v.members.length) {
      const b = new MemberBar(this.names);
      this.bars.push(b);
      this.list.append(b.root);
    }
    v.members.forEach((m, i) => this.bars[i]?.update(m, i === v.active, yielded && i === v.active));
    this.energySet(Math.round((v.energy / Math.max(1, v.maxEnergy)) * 100));
    this.tag.update(v.tagCd, v.tagCdMax);
    this.assist.update(v.assistCd, v.assistCdMax);
    this.tag.root.hidden = this.assist.root.hidden = v.members.length < 2;
    this.comboSet(v.comboHits);
  }
  denied(action: string): void {
    if (action === 'skill') return; // chiêu và dụng cụ không tốn năng lượng: ô của chúng tự rung
    const el = action === 'tag' ? this.tag.root : action === 'assist' ? this.assist.root : this.meter;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
  }
}

export class Hud {
  readonly root = h('div', { cls: 'hud' });
  /** Ba cột mép trên: các phần xếp chồng theo thứ tự nên không đè nhau khi có phần dài ra. */
  private readonly left = h('div', { cls: 'hud-col l' });
  private readonly mid = h('div', { cls: 'hud-col c' });
  private readonly right = h('div', { cls: 'hud-col r' });
  private readonly corner = h('div', { cls: 'corner' });
  /** Dải tấm nền của từng đội: người, máu, năng lượng và thanh hành động. */
  private readonly decks: HTMLElement[] = [];
  private readonly teams: TeamHud[] = [];
  private readonly bars: ActionBar[] = [];
  private readonly timer = h('div', { cls: 'timer', attrs: { role: 'timer' } });
  private readonly goal = h('div', { cls: 'goal' });
  private readonly goalText = h('span');
  private readonly goalFill = h('i');
  private readonly goalBar = h('div', { cls: 'goalbar' }, this.goalFill);
  private readonly prompt = h('div', { cls: 'prompt', attrs: { 'aria-live': 'polite' } });
  private readonly preview = h('div', { cls: 'panel preview', attrs: { 'aria-live': 'polite' } });
  private readonly boss = h('div', { cls: 'bossbar' });
  private readonly bossName = h('span');
  private readonly bossFill = h('i');
  private readonly chances: HTMLElement[] = [];
  private readonly page = new NhotBoard();

  constructor(private readonly names: Catalog, kind: 'story' | 'duel', private readonly room: RoomSpec | null, private readonly seen: ReadonlySet<string> = new Set(), clock?: number, private readonly bar?: { mode: () => Settings['actionBar']; label: (btn: BtnName, player: 0 | 1) => { short: string; full: string }; upgrades: readonly string[]; drafts?: () => number; /** Cài đặt Chỉ đường. */ guide?: () => boolean; /** Nhãn phím mở màn tạm dừng, nơi có bản đồ lớn. */ pauseKey?: () => string }) {
    this.root.classList.add(kind);
    this.goal.append(this.goalText, this.goalBar);
    this.boss.append(this.bossName, h('div', { cls: 'bar' }, this.bossFill), this.page.armor);
    this.corner.append(this.goal, this.minimap);
    this.mid.append(this.timer, this.boss);
    this.left.append(this.barkBox);
    this.right.append(this.corner);
    this.root.append(this.page.root, this.left, this.mid, this.right, this.nav, this.navLabel, this.prompt, this.preview, this.hintBox);
    // Phụ đề âm thanh nằm ngoài lớp trận, dưới cột trái: báo cho CSS biết cột ấy đang cao bao nhiêu.
    new ResizeObserver(([e]) => document.documentElement.style.setProperty('--hud-left', `${Math.ceil(e?.contentRect.height ?? 0)}px`)).observe(this.left);
    if (clock !== undefined && room?.theme === 'hamic') this.mid.append(h('div', { cls: 'clock', key: 'ui.loop.clock', params: { n: clock } }));
    this.minimap.hidden = true;
    this.minimap.append(this.mapBox, this.mapKey);
    this.relabelMap();
    this.nav.append(svg('svg', { viewBox: '-1 -1 18 18', 'aria-hidden': 'true' }, svg('path', { d: 'M8 1L15 9H11V15H5V9H1Z' })));
    this.nav.hidden = this.navLabel.hidden = true;
    this.prompt.hidden = this.preview.hidden = this.boss.hidden = this.goal.hidden = true;
  }

  private readonly setTimer = memo<number>((sec) => {
    this.timer.hidden = sec < 0;
    if (sec >= 0) setKey(this.timer, 'ui.hud.timer', { seconds: sec });
    this.timer.classList.toggle('late', sec >= 0 && sec <= 10);
  });
  private readonly setPreview = memo<string>((id) => {
    const keys = this.room?.interacts?.find((i) => i.id === id)?.previewKeys ?? [];
    this.preview.hidden = keys.length === 0;
    this.preview.replaceChildren(...keys.map((key) => h('p', { key })));
  });
  private promptKey = '';
  private readonly setPrompt = memo<string>((key) => {
    this.promptKey = key;
    this.prompt.hidden = !key;
    if (key) this.writePrompt(key);
  });
  private writePrompt(key: string): void {
    const label = h('span', { key });
    // Nhãn không tự nhắc phím thì thêm nắp phím; đứng xa chỉ còn tên vật.
    const cap = label.querySelector('kbd') ? null : h('span', { cls: 'cap', key: 'ui.hud.interact_key' });
    this.prompt.replaceChildren(h('span', { cls: 'ring' }), ...(cap ? [cap] : []), label);
  }
  private readonly setLocked = memo<boolean>((v) => { this.prompt.classList.toggle('locked', v); });
  private readonly setTouch = memo<boolean>((v) => { this.prompt.classList.toggle('far', !v); });
  /** Điểm tương tác gần nhất khi chưa chạm tới: hiện trước tên vật. */
  private nearest(s: SimSnapshot): SimSnapshot['interacts'][number] | null {
    const id = s.teams[0]?.members[s.teams[0].active]?.entityId;
    const me = s.entities.find((e) => e.id === id);
    if (!me) return null;
    let best: SimSnapshot['interacts'][number] | null = null;
    let bd = NAME_RADIUS;
    for (const i of s.interacts) {
      const d = Math.hypot(i.x - me.x - me.w / 2, i.y - me.y - me.h);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  private readonly setBoss = memo<string>((defId) => {
    this.boss.hidden = !defId;
    if (defId) setKey(this.bossName, this.names.nameKey(defId));
  });
  private readonly setBossHp = memo<number>((v) => { this.bossFill.style.width = `${v}%`; });
  /** Đối thủ trong truyện: dải của họ lên góc trên phải như một thanh trùm, dòng mục tiêu sang góc trên trái. */
  private readonly setRival = memo<boolean>((v) => {
    this.root.classList.toggle('rival', v);
    (v ? this.left : this.corner).prepend(this.goal);
    const foe = this.decks[1];
    if (foe && v) this.right.prepend(foe); else if (foe) this.root.append(foe);
  });
  /** Đối thủ đã dừng tay và đang lùi ra (không gục): defId, hoặc ''. */
  private yielded = '';
  private goalSig = '';

  /** Bản đồ khu rộng từ snapshot.zone (minimap.ts), dưới là phím mở bản đồ lớn có chú giải. */
  private readonly minimap = h('div', { cls: 'minimap', aria: 'a11y.minimap', attrs: { role: 'img' } });
  private readonly mapBox = h('div', { cls: 'map-box' });
  private readonly mapKey = h('div', { cls: 'map-key' });
  private relabelMap(): void {
    const cap = h('kbd');
    cap.textContent = this.bar?.pauseKey?.() ?? '';
    this.mapKey.replaceChildren(cap, h('span', { key: 'ui.hud.map_key' }));
  }
  private mapSig = '';
  private updateMap(s: SimSnapshot): void {
    const z = s.zone;
    const sig = z ? JSON.stringify([z.at, this.route, z.cells.map((c) => [c.seen, c.done, c.locked])]) : '';
    if (sig === this.mapSig) return;
    this.mapSig = sig;
    this.minimap.hidden = !z;
    this.mapBox.replaceChildren(...(z ? [drawMap(z, this.route)] : []));
  }

  /** Đường theo ô tới cửa kế tiếp; trống khi tắt Chỉ đường. */
  private route: number[] = [];
  private routeSig = '';
  private updateRoute(s: SimSnapshot): void {
    const z = s.zone;
    const on = z?.goal !== undefined && (this.bar?.guide?.() ?? true);
    const sig = on ? `${z.at}>${z.goal}` : '';
    if (sig === this.routeSig) return;
    this.routeSig = sig;
    this.route = on ? routeOf(z, z.at, z.goal as number) : [];
  }
  /** Mũi tên và tên nơi. Tên là phần tử riêng để đứng gọn trong màn dù mũi tên ở sát mép. */
  private readonly nav = h('div', { cls: 'nav-arrow', attrs: { hidden: '', 'aria-hidden': 'true' } });
  private readonly navLabel = h('div', { cls: 'nav-label', attrs: { hidden: '' } });
  private readonly navText = memo<string>((key) => { if (key) setKey(this.navLabel, key); });
  private readonly navDir = memo<string>((d) => { this.nav.dataset['dir'] = d; this.navLabel.dataset['dir'] = d; });
  private navSize = { key: '', w: 0 };
  private updateNav(s: SimSnapshot, prompting: boolean): void {
    const p: Pointer | null = pointerOf(s, this.route);
    const name = s.zone?.cells.find((c) => c.i === s.zone?.goal)?.labelKey ?? '';
    // Cửa trong màn thì biển trên canvas đã có mũi tên trỏ xuống, ở đây chỉ thêm tên.
    this.nav.hidden = !p || p.dir === 'here';
    // Đứng gần một vật thì nhãn của vật ấy đã ở đúng chỗ này.
    this.navLabel.hidden = !p || !name || (prompting && p.dir !== 'l' && p.dir !== 'r');
    if (!p) return;
    this.navDir(p.dir);
    this.navText(name);
    if (!this.navLabel.hidden) {
      const key = `${name}|${document.documentElement.dataset['text'] ?? ''}|${innerWidth}|${innerHeight}`;
      if (this.navSize.key !== key || !this.navSize.w) this.navSize = { key, w: this.navLabel.offsetWidth / (this.root.clientWidth / 480 || 1) };
    }
    place(this.nav, p.x, p.y);
    if (p.dir === 'l') place(this.navLabel, p.x + 11, p.y);
    else if (p.dir === 'r') place(this.navLabel, p.x - 11, p.y);
    else {
      const half = this.navSize.w / 2 + 4;
      place(this.navLabel, Math.max(half, Math.min(480 - half, p.x)), Math.max(TOP_BAND, p.dir === 'here' ? p.y - NAV_LIFT : p.y - 11));
    }
  }

  update(s: SimSnapshot): void {
    s.teams.forEach((team, i) => {
      let hud = this.teams[i];
      if (!hud) {
        hud = new TeamHud(i as 0 | 1, this.names);
        this.teams[i] = hud;
        const deck = h('div', { cls: `deck t${i}` }, hud.root);
        this.decks[i] = deck;
        this.root.append(deck);
        const col = i ? this.right : this.left;
        if (i) col.append(hud.extras); else col.prepend(hud.extras);
        col.append(hud.combo);
        // Đội do máy điều khiển cũng có thanh để thấy hồi chiêu của đối thủ, chỉ là không có nắp phím.
        if (this.bar) {
          const { label } = this.bar;
          const player = team.control === 'p1' ? 0 : team.control === 'p2' ? 1 : null;
          const bar = new ActionBar(this.names, i as 0 | 1, player === null ? null : (btn) => label(btn, player));
          this.bars[i] = bar;
          deck.append(bar.root);
        }
      }
      // Dụng cụ, bình trà, nâng cấp trong snapshot là của đội 0.
      const mode = this.bar?.mode() ?? 'off';
      this.bars[i]?.update(s, team, i === 0 ? this.bar?.upgrades ?? [] : null, mode, i === 0 ? this.bar?.drafts?.() ?? null : null);
      // Ẩn thanh thì hai ô hồi nhỏ cạnh thanh năng lượng hiện lại.
      hud.root.classList.toggle('barred', mode !== 'off');
      this.decks[i]?.classList.toggle('bare', mode === 'off');
      const active = team.members[team.active]?.entityId;
      const e = s.entities.find((x) => x.id === active);
      hud.update(team, e?.state === 'yield');
      hud.updateForm(e);
      hud.setVacant(i === 0 && team.members.length === 1 && allyAhead(s.zone));
    });
    // Phòng truyện có đấu sĩ đối thủ: góc trên phải là máu của người ấy, dòng mục tiêu dời sang trái.
    const rival = this.root.classList.contains('story') ? s.teams[1] : undefined;
    this.setRival(!!rival);
    const foe = rival?.members[rival.active];
    this.yielded = foe && s.entities.some((x) => x.id === foe.entityId && x.state === 'yield') ? foe.defId : '';
    this.setTimer(s.timerTicks === null ? -1 : Math.ceil(s.timerTicks / TICK_HZ));
    this.updateGoal(s);
    this.updateRoute(s);
    this.updateMap(s);

    const touch = s.interacts.find((i) => i.inRange) ?? null;
    const near = touch ?? this.nearest(s);
    this.setPrompt(near?.promptKey ?? '');
    this.setPreview(touch?.id ?? '');
    this.updateNav(s, near !== null);
    this.setTouch(touch !== null);
    this.setLocked(near?.locked === true);
    if (near) {
      // Kẹp trong màn: nhãn rộng tối đa 220.
      place(this.prompt, Math.max(112, Math.min(368, near.x - s.camera.x)), Math.max(96, near.y - s.camera.y - 58));
      this.prompt.style.setProperty('--p', String(near.holdProgress));
      this.prompt.classList.toggle('holding', near.holdProgress > 0);
    }
    const boss = s.entities.find((e) => e.kind === 'boss' && (e.hp ?? 0) > 0);
    this.setBoss(boss?.defId ?? '');
    if (boss) this.setBossHp(Math.round(((boss.hp ?? 0) / Math.max(1, boss.maxHp ?? 1)) * 200) / 2);
    this.updateChances(s);
    this.updateElites(s);
    this.setPage(this.page.update(s));
  }
  /** Trong Trang Riêng: dòng mục tiêu, bản đồ, gợi ý phím nhường chỗ cho bảng đề. */
  private readonly setPage = memo<boolean>((v) => { this.root.classList.toggle('in-page', v); });

  private updateGoal(s: SimSnapshot): void {
    const o = s.objective;
    // Giữ vật trước một đối thủ: nói rõ còn bao lâu, vì chờ hết giờ là thắng mà không cần đánh.
    const spec = this.room?.rival ? this.room.objective : null;
    const left = o && spec?.type === 'protect' ? Math.ceil(spec.seconds * Math.max(0, 1 - o.progress / Math.max(1, o.goal))) : null;
    const sig = o ? JSON.stringify([o.labelKey, o.params, o.failed, o.goal, this.yielded, left, s.zone?.goal, s.zone && tasksLeft(s.zone)]) : '';
    if (sig !== this.goalSig) {
      this.goalSig = sig;
      this.goal.hidden = !o || !o.labelKey;
      if (this.yielded) setKey(this.goalText, 'ui.hud.yield', { name: t(this.names.nameKey(this.yielded)) });
      else if (o?.type === 'none') this.exploreGoal(s);
      else if (o?.labelKey && left !== null) setKey(this.goalText, 'ui.hud.hold_left', { goal: t(o.labelKey, o.params), seconds: left });
      else if (o?.labelKey) setKey(this.goalText, o.labelKey, o.params);
      this.goal.classList.toggle('failed', o?.failed ?? false);
      this.goalBar.hidden = !o || o.goal <= 1 || (o.type === 'none' && this.things.length > 0);
    }
    if (o && o.goal > 0) this.goalFill.style.width = `${Math.min(100, (o.progress / o.goal) * 100)}%`;
  }

  private get things(): string[] {
    return (this.room?.interacts ?? []).filter((i) => /^look\./.test(i.outcome ?? '')).map((i) => i.id);
  }
  /** Phòng không có mục tiêu: chữ riêng của phòng nếu có, không thì đếm vật đã xem, không thì câu trung tính. */
  private exploreGoal(s: SimSnapshot): void {
    const place = s.zone?.cells.find((c) => c.i === s.zone?.goal)?.labelKey;
    if (s.zone && place) {
      const n = tasksLeft(s.zone);
      return setKey(this.goalText, n > 1 ? 'ui.hud.nav_goal_left' : 'ui.hud.nav_goal', { place: t(place), n });
    }
    const own = `obj.${this.room?.id.replace(/^room\./, '') ?? ''}`;
    const list = this.things;
    if (hasKey(own)) setKey(this.goalText, own);
    else if (list.length) setKey(this.goalText, 'ui.hud.explore', { seen: list.filter((id) => this.seen.has(id)).length, total: list.length });
    else setKey(this.goalText, 'ui.hud.task');
  }

  /** XS: xác suất của vùng hiện thành số, đi kèm họa tiết chấm trên canvas. */
  private updateChances(s: SimSnapshot): void {
    const list = s.telegraphs.filter((x) => x.probability !== undefined && x.signal === 'sig.probable').slice(0, 24);
    while (this.chances.length < list.length) {
      const el = h('div', { cls: 'chance', attrs: { 'aria-hidden': 'true' } });
      this.chances.push(el);
      this.root.append(el);
    }
    this.chances.forEach((el, i) => {
      const x = list[i];
      el.hidden = !x;
      if (!x) return;
      const text = t('ui.hud.chance', { value: Math.round((x.probability ?? 0) * 100) });
      if (el.textContent !== text) el.textContent = text;
      const circle = x.shape === 'circle';
      place(el, (circle ? x.x : x.x + (x.w ?? 0) / 2) - s.camera.x, Math.max(24, (circle ? x.y - (x.r ?? 0) : x.y) - s.camera.y - 26));
    });
  }

  /** Tinh nhuệ: chữ trên đầu, để không chỉ dựa vào màu viền. */
  private readonly elites: HTMLElement[] = [];
  /** Cỡ nhãn theo đơn vị khung, đo lại khi đổi cỡ chữ hoặc cỡ cửa sổ. */
  private eliteSize = { key: '', w: 0, h: 0 };
  private updateElites(s: SimSnapshot): void {
    const list = s.entities.filter((e) => e.elite && e.x + e.w > s.camera.x && e.x < s.camera.x + 480 && e.y + e.h > s.camera.y && e.y < s.camera.y + 270);
    while (this.elites.length < list.length) {
      const el = h('div', { cls: 'elite', key: 'ui.hud.elite' });
      this.elites.push(el);
      this.root.append(el);
    }
    this.elites.forEach((el, i) => { el.hidden = !list[i]; });
    const first = this.elites[0];
    if (!list.length || !first) return;
    const key = `${document.documentElement.dataset['text'] ?? ''}|${innerWidth}|${innerHeight}`;
    if (this.eliteSize.key !== key || !this.eliteSize.w) {
      const u = this.root.clientWidth / 480 || 1;
      this.eliteSize = { key, w: first.offsetWidth / u + 3, h: first.offsetHeight / u + 3 };
    }
    const { w, h: tall } = this.eliteSize;
    // Dấu phản đòn đứng trên đầu người chơi (fx-marks.ts): nhãn tránh cả nó. Rộng gấp đôi nhãn, cao gấp rưỡi.
    const taken: [l: number, t: number, r: number, b: number][] = [];
    const me = s.counter?.ready ? s.entities.find((e) => e.id === s.teams[0]?.members[s.teams[0].active]?.entityId) : undefined;
    if (me) {
      const [x, b] = [Math.min(430, Math.max(50, me.x + me.w / 2 - s.camera.x)), Math.max(24, me.y - s.camera.y - 12)];
      taken.push([x - w, b - tall * 1.6, x + w, b + 1]);
    }
    list.forEach((e, i) => {
      const x = Math.max(24, Math.min(456, e.x + e.w / 2 - s.camera.x));
      // Dấu báo đòn nằm ở 9–25 trên đầu: nhãn luôn đứng trên chỗ ấy, nên không che và không nhảy khi dấu hiện. Hai nhãn đè nhau thì cái sau lên một nấc.
      const base = Math.max(40, e.y - s.camera.y - ELITE_GAP);
      let b = base;
      for (let hit; (hit = taken.find(([l, t0, r, b0]) => x - w / 2 < r && x + w / 2 > l && b - tall < b0 && b > t0));) b = hit[1];
      if (b - tall < 0) b = base;
      taken.push([x - w / 2, b - tall, x + w / 2, b]);
      place(this.elites[i] as HTMLElement, x, b);
    });
  }

  private readonly hintBox = h('div', { cls: 'hud-hint', attrs: { role: 'status', hidden: '' } });
  private hintLeft = 0;
  /** Nhắc cách làm một lần, tự ẩn. */
  /** Vừa đổi giữa bàn phím và tay cầm: viết lại các câu có nắp phím. */
  relabel(): void {
    if (this.hintKey) setKey(this.hintBox, this.hintKey);
    if (this.promptKey) this.writePrompt(this.promptKey);
    this.relabelMap();
    this.page.relabel();
  }
  private hintKey = '';
  hint(key: string): void {
    this.hintKey = key;
    setKey(this.hintBox, key);
    this.hintBox.hidden = false;
    this.hintLeft = HINT_MS;
  }
  /** Dòng ngắn về món vừa nhặt; nhường chỗ nếu đang nhắc phím. */
  note(key: string, ms: number): void {
    if (this.hintLeft > 0) return;
    this.hint(key);
    this.hintLeft = ms;
  }
  private readonly barkBox = h('div', { cls: 'bark', attrs: { role: 'log', 'aria-live': 'off', hidden: '' } });
  private barkLeft = 0;
  /** Một câu ngắn của đấu sĩ, có tên người nói, ở bên của đội họ. Không chen vào lúc đang nhắc phím. */
  say(b: { team: 0 | 1; fighterId: string; key: string }): void {
    if (this.hintLeft > 0) return;
    this.barkBox.className = `bark t${b.team}`;
    // Đứng ngay dưới các chỉ số của đội người nói, trên chuỗi đòn.
    const combo = this.teams[b.team]?.combo;
    if (combo) combo.before(this.barkBox);
    this.barkBox.dataset['key'] = b.key;
    this.barkBox.replaceChildren(h('strong', { key: this.names.nameKey(b.fighterId) }, unitTag(this.names, b.fighterId)), h('span', { key: b.key }));
    this.barkBox.hidden = false;
    this.barkLeft = BARK_MS;
  }
  frame(dt: number): void {
    if (this.barkLeft > 0 && (this.barkLeft -= dt) <= 0) this.barkBox.hidden = true;
    if (this.hintLeft > 0 && (this.hintLeft -= dt) <= 0) this.hintBox.hidden = true;
  }

  /** Nút từng đội đang giữ ở tick này, để ô tương ứng sáng lên. */
  press(inputs: readonly number[]): void {
    inputs.forEach((mask, i) => this.bars[i]?.press(mask));
  }

  events(list: readonly SimEvent[]): void {
    for (const e of list) if (e.type === 'denied') { this.teams[e.team]?.denied(e.action); this.bars[e.team]?.denied(e); }
  }
}
