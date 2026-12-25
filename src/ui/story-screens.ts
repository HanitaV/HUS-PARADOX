import type { RouteId } from '../contract/content';
import type { App } from '../app/app';
import { MomentDirector, momentDefs, type MomentLog } from '../app/moments';
import { TICK_HZ } from '../contract/sim';
import { drawRewind } from '../render/moment-cut';
import { button, h } from './dom';
import { iconCanvas } from './icon-canvas';
import { momentColors } from './moment';

export function pickReward(app: App, options: string[], drawScene: (dt: number) => void): Promise<string> {
  return new Promise((resolve) => {
    const cards = options.map((id) => {
      iconCanvas(`upgrade/${id}`); // nạp trước, để kịp bay lên khi chọn xong
      const u = app.catalog.upgrade(id);
      const parts = h('button', { cls: `btn card${u?.cursed ? ' cursed' : ''}`, attrs: { type: 'button' }, click: () => { app.audio.play('ui.confirm'); resolve(id); } },
        h('strong', { key: u?.nameKey ?? `${id}.name` }),
        h('span', { cls: 'gain', key: u?.descKey ?? `${id}.desc` }));
      if (u?.cursed && u.costKey) parts.append(h('span', { cls: 'cost-tag', key: 'ui.reward.cost' }), h('span', { cls: 'cost', key: u.costKey }));
      return parts;
    });
    app.layers.show({
      id: 'reward',
      root: h('main', { cls: 'stage center' }, h('section', { cls: 'panel wide clear' }, h('h2', { key: 'ui.reward.title' }), h('div', { cls: 'cards' }, ...cards))),
      frame: drawScene,
    });
  });
}

/** Hiện một màn rồi chờ bấm tiếp. */
function page(app: App, id: string, root: HTMLElement, drawScene: (dt: number) => void): Promise<void> {
  return new Promise((resolve) => {
    root.append(button('ui.continue', () => { app.audio.play('ui.confirm'); resolve(); }));
    app.layers.show({ id, root: h('main', { cls: 'stage center' }, root), frame: drawScene });
  });
}

const CREDITS = ['credits.fiction', 'credits.sponsor', 'credits.people', 'credits.sound', 'credits.music', 'credits.font', 'credits.thanks'];

export async function showEnding(app: App, route: RouteId, drawScene: (dt: number) => void): Promise<void> {
  const scope = route.toLowerCase();
  await page(app, 'ending', h('section', { cls: 'panel ending' }, h('h1', { key: `end.${scope}.title` })), drawScene);
  await page(app, 'credits', h('section', { cls: 'panel credits' }, h('h2', { key: 'credits.title' }), ...CREDITS.map((key) => h('p', { key }))), drawScene);
}

/** Đọc hết một dòng chữ cần chừng này, dù cuộn băng đã quay xong. */
const COLLAPSE_MS = { full: 1800, short: 900 } as const;
/** Tử trận: cuộn băng quay ngược về đầu, tự trôi, bấm để qua ngay. Tắt hoạt cảnh thì chỉ còn dòng chữ trên nền tối. */
export function showCollapse(app: App, o: { log: MomentLog; over: boolean }): Promise<void> {
  return new Promise((resolve) => {
    const dir = new MomentDirector(momentDefs(app.db), () => app.settings.ultCut, o.log);
    dir.push({ id: 'rewind', key: 'rewind' });
    const { job } = dir;
    let left: number = COLLAPSE_MS[job?.kind ?? 'full'];
    let gone = 0;
    let presses = app.input.presses;
    let over = false;
    const end = () => { if (!over) { over = true; resolve(); } };
    const root = h('main', { cls: `stage center collapse${job ? ' rewind' : ''}`, attrs: { 'data-moment': job ? job.kind : 'off' } }, h('p', { key: 'ui.story.collapse', attrs: { role: 'status' } }));
    app.audio.play('power_down');
    if (job?.def.sound && !o.over) { app.audio.play(job.def.sound); app.captions.show(`sub.sim.${job.def.sound}`); }
    app.layers.show({
      id: 'collapse', root,
      onNav: () => true,
      frame: (dt) => {
        gone += dt;
        // Phím đang bấm dồn lúc gục không được cướp mất màn này
        if (app.input.presses !== presses) { presses = app.input.presses; if (gone * TICK_HZ > (job?.def.grace ?? 0) * 1000) end(); }
        if (job) drawRewind(app.view.ctx, Math.min(job.total, Math.floor((gone * TICK_HZ) / 1000)), job.total, app.settings.reduceFlash, o.over, momentColors(app.palette));
        else {
          app.view.ctx.fillStyle = app.palette.ink;
          app.view.ctx.fillRect(0, 0, 480, 270);
        }
        if ((left -= dt) <= 0) end();
      },
    });
  });
}
