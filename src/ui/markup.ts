/** Diễn giải markup cho phép ([i] [b] [key:X]) thành nút DOM. Không bao giờ dùng innerHTML. */
let keyLabel: (btn: string) => string = (b) => b;
export function setKeyLabeler(fn: (btn: string) => string): void {
  keyLabel = fn;
}

export function renderMarkup(target: HTMLElement, text: string): void {
  target.replaceChildren();
  const stack: HTMLElement[] = [target];
  const top = () => stack[stack.length - 1] as HTMLElement;
  for (const part of text.split(/(\[\/?[ib]\]|\[key:[A-Za-z0-9]+\])/)) {
    if (!part) continue;
    const open = /^\[([ib])\]$/.exec(part);
    const key = /^\[key:([A-Za-z0-9]+)\]$/.exec(part);
    if (open) {
      const node = document.createElement(open[1] === 'i' ? 'em' : 'strong');
      top().append(node);
      stack.push(node);
    } else if (/^\[\/[ib]\]$/.test(part)) {
      if (stack.length > 1) stack.pop();
    } else if (key) {
      const kbd = document.createElement('kbd');
      kbd.textContent = keyLabel(key[1] as string);
      top().append(kbd);
    } else {
      top().append(document.createTextNode(part));
    }
  }
}

/** Bản chữ trơn cho trình đọc màn hình. */
export function plainText(text: string): string {
  const box = document.createElement('div');
  renderMarkup(box, text);
  return box.textContent ?? '';
}

/** Chữ chạy dần: phần chưa hiện vẫn chiếm chỗ để dòng không nhảy. */
export class Typewriter {
  private readonly parts: { shown: Text; rest: Text; full: string }[] = [];
  readonly length: number;
  constructor(target: HTMLElement, text: string) {
    renderMarkup(target, text);
    const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    let n = 0;
    for (const node of nodes) {
      const ghost = document.createElement('span');
      ghost.className = 'ghost';
      const rest = document.createTextNode(node.data);
      ghost.append(rest);
      node.after(ghost);
      this.parts.push({ shown: node, rest, full: node.data });
      n += node.data.length;
      node.data = '';
    }
    this.length = n;
  }
  show(count: number): void {
    let left = count;
    for (const p of this.parts) {
      const k = Math.max(0, Math.min(p.full.length, Math.floor(left)));
      if (p.shown.data.length !== k) {
        p.shown.data = p.full.slice(0, k);
        p.rest.data = p.full.slice(k);
      }
      left -= p.full.length;
    }
  }
}
