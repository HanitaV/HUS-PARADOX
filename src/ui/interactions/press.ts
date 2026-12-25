import { t } from '../../i18n';
import { h, setKey } from '../dom';
import { heldProp } from './held';
import { outcomeOf, type ManipFactory } from './kit';

/** Bảng điều khiển có các nút; nút khóa vẫn trỏ tới được để đọc lý do. */
export const press: ManipFactory = ({ app, spec, done }) => {
  const reason = h('p', { cls: 'reason', attrs: { role: 'status' } });
  const el = h('div', { cls: 'device' }, heldProp(app, spec.id)?.el ?? null, h('div', { cls: 'device-buttons' }, ...(spec.targets ?? []).map((target) => {
    const why = target.disabledReasonKey;
    const btn = h('button', {
      cls: `btn big${why ? ' locked' : ''}`, key: target.labelKey,
      attrs: { type: 'button', ...(why ? { 'aria-disabled': 'true', 'aria-description': t(why) } : {}) },
      click: () => {
        if (why) {
          setKey(reason, why);
          app.audio.play('ui.denied');
        } else done(outcomeOf(spec, target));
      },
    });
    const explain = () => { if (why) setKey(reason, why); else reason.replaceChildren(); };
    btn.addEventListener('focus', explain);
    btn.addEventListener('pointerenter', explain);
    return btn;
  })), reason);
  return { el };
};
