import { t, type Params } from '../i18n';
import { renderMarkup } from './markup';

/** Tham số luôn có sẵn cho chuỗi của lượt chơi (`{loop}`, `{ticket}`); tham số truyền tay thì ưu tiên hơn. */
let ambient: Params = {};
export function setAmbient(p: Params): void { ambient = p; }
export const ambientParams = (): Params => ambient;

export interface Props {
  cls?: string;
  /** Locale key của nội dung chữ. */
  key?: string;
  params?: Params;
  /** Locale key của aria-label. */
  aria?: string;
  ariaParams?: Params;
  attrs?: Record<string, string>;
  click?: (e: MouseEvent) => void;
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K, props: Props = {}, ...children: (Node | null)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props.cls) el.className = props.cls;
  if (props.key) renderMarkup(el, t(props.key, { ...ambient, ...props.params }));
  if (props.aria) el.setAttribute('aria-label', t(props.aria, props.ariaParams));
  for (const [k, v] of Object.entries(props.attrs ?? {})) el.setAttribute(k, v);
  if (props.click) el.addEventListener('click', props.click as EventListener);
  for (const c of children) if (c) el.append(c);
  return el;
}

export function setKey(el: HTMLElement, key: string, params?: Params): void {
  renderMarkup(el, t(key, { ...ambient, ...params }));
}

export function button(key: string, click: () => void, extra: Props = {}): HTMLButtonElement {
  return h('button', { ...extra, key, cls: `btn ${extra.cls ?? ''}`.trim(), click, attrs: { type: 'button', ...extra.attrs } });
}

const SVG_NS = 'http://www.w3.org/2000/svg';
export function svg<K extends keyof SVGElementTagNameMap>(
  tag: K, attrs: Record<string, string | number> = {}, ...children: Node[]
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  el.append(...children);
  return el;
}

/** Đặt vị trí theo tọa độ khung 480×270. */
export function place(el: HTMLElement, x: number, y: number): void {
  el.style.left = `calc(var(--u) * ${x.toFixed(1)})`;
  el.style.top = `calc(var(--u) * ${y.toFixed(1)})`;
}
