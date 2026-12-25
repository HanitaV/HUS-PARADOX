import type { App } from '../../app/app';
import type { InteractionKind, InteractionSpec } from '../../contract/story';
import { button, h } from '../dom';
import type { Layer } from '../layers';
import { hold, pairHold } from './hold';
import type { ManipFactory } from './kit';
import { align, fold, stamp } from './paper';
import { placeItem } from './place';
import { press } from './press';

const FACTORIES: Readonly<Record<InteractionKind, ManipFactory>> = {
  press, hold, fold, align, pair_hold: pairHold, place: placeItem, stamp,
};
const SETTLE_MS = 650;

/** Chạy một thao tác tay trên nền cảnh hiện tại. */
export function runInteraction(app: App, spec: InteractionSpec, o: { drawScene: (dt: number) => void; pause: () => Promise<void>; extra?: { id: string; key: string; open: () => Promise<void> }[] }): Promise<string> {
  return new Promise((resolve) => {
    let over = false;
    let paused = false;
    const done = (outcome: string) => {
      if (over) return;
      over = true;
      if (spec.cue && outcome !== 'cancel') app.storyCue(spec.cue);
      else app.audio.play(outcome === 'cancel' ? 'ui.back' : 'ui.confirm');
      panel.classList.add('finished');
      setTimeout(() => resolve(outcome), SETTLE_MS);
    };
    const m = FACTORIES[spec.kind]({ app, spec, done });
    const panel = h('section', { cls: `panel manip-panel kind-${spec.kind}` },
      h('h2', { key: spec.titleKey }), h('p', { cls: 'hint', key: spec.hintKey }), m.el,
      ...(o.extra ?? []).map((x) => button(x.key, () => { if (!over) void x.open(); }, { cls: 'quiet', attrs: { 'data-id': x.id } })),
      spec.cancellable ? button('ui.ix.cancel', () => done('cancel'), { cls: 'quiet' }) : null);
    const layer: Layer = {
      id: `interact-${spec.kind}`,
      root: h('main', { cls: 'stage center' }, panel),
      onNav: (a, repeat) => {
        if (a === 'back' || a === 'pause') {
          if (!paused && !repeat) {
            paused = true;
            void o.pause().then(() => { paused = false; });
          }
          return true;
        }
        // Nút "thôi" vẫn bấm được bằng phím dù thao tác giữ phần còn lại.
        if (a === 'confirm' && document.activeElement?.classList.contains('quiet')) return false;
        return over || (m.onNav?.(a, repeat) ?? false);
      },
      frame: (dt) => {
        o.drawScene(dt);
        if (!paused && !over) m.frame?.(dt);
      },
    };
    app.layers.show(layer);
  });
}
