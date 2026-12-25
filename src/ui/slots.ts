import type { SaveSlotInfo, SaveStore } from '../contract/story';
import { TICK_HZ } from '../contract/sim';
import type { App } from '../app/app';
import { createStoryRunner, errorCode } from '../app/deps';
import { downloadText, exportText, importText, pickTextFile } from '../app/save-file';
import { storageStatus } from '../app/storage';
import { profiles, readProfile } from '../app/profile';
import { getLocale, t } from '../i18n';
import { ask } from './dialogs';
import { button, h } from './dom';

export const SLOTS = ['slot1', 'slot2', 'slot3', 'slot4'] as const;
export type SlotAction = { kind: 'new' | 'continue'; slot: string } | { kind: 'back' };
type RowAction = SlotAction | { kind: 'copy'; slot: string; n: number } | { kind: 'delete'; slot: string; n: number } | { kind: 'export'; slot: string; n: number } | { kind: 'import' };

function describe(info: SaveSlotInfo): HTMLElement {
  const params = {
    minutes: Math.floor(info.playTicks / TICK_HZ / 60),
    when: new Intl.DateTimeFormat(getLocale(), { dateStyle: 'short', timeStyle: 'short' }).format(info.updatedAt),
    route: info.routeId ?? info.d1 ?? '',
  };
  return h('span', { cls: 'info', key: info.routeId ? 'ui.slot.on_route' : info.d1 ? 'ui.slot.on_branch' : 'ui.slot.at_start', params });
}

/** Hỏi ô đích; ô có dữ liệu phải xác nhận ghi đè. null: người chơi thôi. */
async function pickTarget(app: App, store: SaveStore, o: { id: string; titleKey: string; from?: string }): Promise<string | null> {
  const used = new Set((await store.list()).map((s) => s.slot));
  const to = await ask<string>(app, {
    id: o.id, titleKey: o.titleKey, cancel: '',
    options: [
      ...SLOTS.flatMap((slot, i) => (slot === o.from ? [] : [{ id: slot as string, key: used.has(slot) ? 'ui.slot.used' : 'ui.slot.free', params: { n: i + 1 } }])),
      { id: '', key: 'ui.cancel' },
    ],
  });
  if (!to) return null;
  if (used.has(to)) {
    const sure = await ask(app, {
      id: 'confirm-overwrite', titleKey: 'ui.slot.overwrite', params: { n: numberOf(to) }, cancel: 'no',
      options: [{ id: 'no', key: 'ui.cancel' }, { id: 'yes', key: 'ui.slot.overwrite_yes', danger: true }],
    });
    if (sure !== 'yes') return null;
  }
  return to;
}

const numberOf = (slot: string): number => SLOTS.findIndex((s) => s === slot) + 1;

export async function copySlot(app: App, store: SaveStore, from: string): Promise<void> {
  try {
    const to = await pickTarget(app, store, { id: 'copy-slot', titleKey: 'ui.slot.copy_to', from });
    if (!to) return;
    await store.copy(from, to);
    await profiles.copy(from, to);
    app.toasts.show('ui.slot.copied', { n: numberOf(to) });
  } catch (e) {
    console.error('save: copy failed', e);
    app.toasts.show(errorCode(e) === 'E_SAVE_CONFLICT' ? 'err.save_conflict' : 'err.save_copy');
  }
}

async function exportSlot(app: App, store: SaveStore, slot: string): Promise<void> {
  try {
    const state = await store.load(slot);
    if (!state) throw new Error('empty slot');
    downloadText(t('ui.slot.file_name', { n: numberOf(slot) }), exportText(state, await profiles.load(slot)));
    app.toasts.show('ui.slot.exported', { n: numberOf(slot) });
  } catch (e) {
    console.error('save: export failed', e);
    app.toasts.show('err.save_export');
  }
}

/** Trả ô vừa nhận bản lưu, hoặc null. Tệp hỏng không bao giờ chạm tới ô nào. */
async function importSlot(app: App, store: SaveStore): Promise<string | null> {
  try {
    const text = await pickTextFile();
    if (text === null) return null;
    const got = importText(text, (s) => void createStoryRunner(app.db, s));
    if (!got.ok) {
      app.audio.play('ui.denied');
      app.toasts.show(got.errorKey);
      return null;
    }
    const to = await pickTarget(app, store, { id: 'import-slot', titleKey: 'ui.slot.import_to' });
    if (!to) return null;
    await store.save(to, got.state);
    await profiles.save(to, readProfile(got.profile));
    app.toasts.show('ui.slot.imported', { n: numberOf(to) });
    return to;
  } catch (e) {
    console.error('save: import failed', e);
    app.toasts.show(errorCode(e) === 'E_SAVE_CONFLICT' ? 'err.save_conflict' : 'err.save_write');
    return null;
  }
}

export async function slotScreen(app: App, store: SaveStore): Promise<SlotAction> {
  let focus = '';
  for (;;) {
    let list: SaveSlotInfo[] = [];
    try {
      list = await store.list();
    } catch (e) {
      console.error('save: list failed', e);
      app.toasts.show('err.save_list');
    }
    const act = await new Promise<RowAction>((resolve) => {
      const rows = SLOTS.map((slot, i) => {
        const info = list.find((s) => s.slot === slot);
        const n = i + 1;
        const act_ = (kind: 'new' | 'continue' | 'copy' | 'export' | 'delete', key: string, cls = '') =>
          button(key, () => { app.audio.play('ui.confirm'); resolve(kind === 'new' || kind === 'continue' ? { kind, slot } : { kind, slot, n }); },
            { cls, aria: `a11y.slot.${kind}`, ariaParams: { n }, attrs: { 'data-id': `${kind}-${slot}` } });
        return h('li', { cls: 'slotrow' }, h('strong', { key: 'ui.slot.name', params: { n } }),
          info ? describe(info) : h('span', { cls: 'info', key: 'ui.slot.empty' }),
          h('div', { cls: 'pair' }, ...(info
            ? [act_('continue', 'ui.slot.continue'), act_('copy', 'ui.slot.copy'), act_('export', 'ui.slot.export'), act_('delete', 'ui.slot.delete', 'danger')]
            : [act_('new', 'ui.slot.new')])));
      });
      const back = () => { app.audio.play('ui.back'); resolve({ kind: 'back' }); };
      const root = h('main', { cls: 'overlay' }, h('section', { cls: 'panel wide' },
        h('header', { cls: 'head' }, h('h2', { key: 'ui.slot.title' }),
          h('div', { cls: 'pair' }, button('ui.slot.import', () => { app.audio.play('ui.confirm'); resolve({ kind: 'import' }); }, { attrs: { 'data-id': 'import' } }), button('ui.back', back))),
        h('ul', { cls: 'slots-list' }, ...rows),
        h('p', { cls: 'storage', key: `ui.storage.${storageStatus()}`, attrs: { 'data-storage': storageStatus() } })));
      const target = root.querySelector<HTMLElement>(`[data-id="${focus}"]`) ?? root.querySelector<HTMLElement>('ul button');
      target?.setAttribute('data-autofocus', '');
      app.layers.show({
        id: 'slots', root, frame: (dt) => app.scene.menu(dt),
        onNav: (a) => { if (a !== 'back') return false; back(); return true; },
      });
    });
    if (act.kind === 'copy') {
      await copySlot(app, store, act.slot);
      focus = `copy-${act.slot}`;
    } else if (act.kind === 'export') {
      await exportSlot(app, store, act.slot);
      focus = `export-${act.slot}`;
    } else if (act.kind === 'import') {
      const to = await importSlot(app, store);
      focus = to ? `continue-${to}` : 'import';
    } else if (act.kind === 'delete') {
      const sure = await ask(app, {
        id: 'confirm-delete', titleKey: 'ui.slot.delete_confirm', params: { n: act.n }, cancel: 'no',
        options: [{ id: 'no', key: 'ui.cancel' }, { id: 'yes', key: 'ui.slot.delete', danger: true }],
      });
      if (sure === 'yes') {
        try {
          await store.remove(act.slot);
          await profiles.remove(act.slot);
        } catch (e) {
          console.error('save: remove failed', e);
          app.toasts.show('err.save_delete');
        }
      }
      focus = `${sure === 'yes' ? 'new' : 'delete'}-${act.slot}`;
    } else return act;
  }
}
