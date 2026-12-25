import type { App } from '../app/app';
import { button, h } from './dom';
import { holdRing, ringButton } from './interactions/hold';

const RESTART_MS = 1200;
/** Phím bấm dở từ câu thoại trước không được đóng luôn màn này. */
const GUARD_MS = 400;

/**
 * Tỉnh dậy ở HAMIC sau khi bản dựng chiếu lại: vài dòng lời, số vòng, và các việc chỉ làm được ở HAMIC.
 * Trả về khi người chơi đi tiếp.
 */
export function showWake(app: App, o: {
  lines: string[]; /** Số vòng hiện cho người chơi. */ loop: number; /** An đã biết chính mình bật lại: nút thành "Khởi động lại" và phải giữ. */ restart: boolean; kept: number; shop: () => Promise<void>; difficulty: () => Promise<void>;
}): Promise<void> {
  return new Promise((resolve) => {
    const [wake, ...details] = o.lines;
    const shownAt = performance.now();
    const go = () => { if (performance.now() - shownAt < GUARD_MS) return; app.audio.play('ui.confirm'); resolve(); };
    const main = o.restart ? ringButton('ui.loop.restart') : button('ui.loop.go', go);
    main.dataset.id = 'go';
    main.dataset.autofocus = '';
    const ring = o.restart ? holdRing(app, main, RESTART_MS) : null;
    app.layers.show({
      id: 'wake',
      root: h('main', { cls: 'overlay opaque' }, h('section', { cls: 'panel wide wake' },
        h('header', { cls: 'head' }, h('h2', { key: 'ui.loop.clock', params: { n: o.loop } }), h('span', { key: 'meta.ui.currency', params: { count: o.kept } })),
        h('div', { cls: 'scroll lines' }, wake ? h('p', { cls: 'first', key: wake }) : null, ...details.map((key) => h('p', { key })), o.restart ? h('p', { cls: 'hint', key: 'ui.loop.restart_hint' }) : null),
        h('div', { cls: 'pair' },
          main,
          button('ui.pause.shop', () => void o.shop(), { attrs: { 'data-id': 'wake-shop' } }),
          button('ui.pause.difficulty', () => void o.difficulty(), { attrs: { 'data-id': 'wake-diff' } })))),
      onNav: (a) => o.restart && a === 'confirm' && document.activeElement === main,
      frame: (dt) => { app.scene.menu(dt); if (ring?.(dt)) go(); },
    });
  });
}
