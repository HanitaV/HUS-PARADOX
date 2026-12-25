/** Trang chạy trong trình duyệt ẩn cho `gfx:atlas` và `gfx:maps` (tools/gfx/review/run.ts gọi window.review). Không thuộc game. */
import { artOf, canvas, inventory, nameOf, playable, readyStores, type Art, type Item, type Source } from './art';
import { sheet, type Cell, type Section } from './sheet';
import { sampleRoom, themes, zoneIds, zoneMap, zoneTitle } from './world';

export interface Shot { file: string; w: number; h: number; data: string }
export interface GroupCount { title: string; shapes: Record<Source, number>; keys: Record<Source, number>; old: string[]; optional: number }
export type Job = { type: 'list' } | { type: 'atlas'; sheet: string } | { type: 'zone'; id: string; seed: number } | { type: 'room'; theme: string } | { type: 'overview'; maps: { url: string; title: string }[]; seed: number };
export interface Reply { shots: Shot[]; info: unknown }

const GROUPS: readonly { id: string; title: string; test: (family: string, id: string) => boolean; scale: number }[] = [
  { id: 'play', title: 'Nhân vật chơi được', test: (f, i) => f === 'actor' && playable.some((p) => p.id === i), scale: 3 },
  { id: 'people', title: 'Người trong truyện (chân dung cast, NPC)', test: (f, i) => f === 'cast' || (f === 'actor' && !playable.some((p) => p.id === i)), scale: 1 },
  { id: 'enemy', title: 'Quái (kể cả bản nhỏ .small)', test: (f, i) => f === 'enemy' && i.startsWith('enemy.'), scale: 3 },
  { id: 'mini', title: 'Trùm phụ', test: (f, i) => f === 'enemy' && i.startsWith('mini.'), scale: 3 },
  { id: 'boss', title: 'Trùm (pha 1 và pha 2)', test: (f) => f === 'boss', scale: 3 },
  { id: 'prop', title: 'Đạn, vật trong khu, cửa', test: (f) => /^(prop|door|pickup)$/.test(f), scale: 3 },
  { id: 'scenery', title: 'Đồ cạnh điểm tương tác', test: (f) => f === 'scenery', scale: 2 },
  { id: 'item', title: 'Dụng cụ và nâng cấp', test: (f) => /^(tool|upgrade)$/.test(f), scale: 3 },
  { id: 'icon', title: 'Biểu tượng và khung giao diện (game chưa gọi)', test: (f) => /^(icon|ui)$/.test(f), scale: 3 },
  { id: 'signal', title: 'Tín hiệu nguy hiểm', test: (f) => f === 'signal', scale: 3 },
  { id: 'tile', title: 'Gạch nền từng theme', test: (f) => f === 'tile', scale: 2 },
  { id: 'bg', title: 'Nền từng theme (thu nhỏ một nửa)', test: (f) => f === 'bg', scale: 0.5 },
];
const part = (it: Item): [string, string, string] => { const [f, i, s = ''] = it.key.split('/'); return [f as string, i as string, s]; };
const groupOf = (it: Item): number => { const [f, i] = part(it); return GROUPS.findIndex((g) => g.test(f, i)); };
const STATE_ORDER = ['solid', 'platform', 'shelf', 'shutter', 'far', 'mid', 'near'];
const of = (id: string): Item[] => {
  const list = inventory.items.filter((it) => GROUPS[groupOf(it)]?.id === id);
  if (id !== 'tile' && id !== 'bg') return list;
  const at = (i: Item): number => themes.indexOf(part(i)[1]) * 10 + STATE_ORDER.indexOf(part(i)[2]);
  return list.sort((a, b) => at(a) - at(b)); // bảng kê chia lô, ở đây xếp theo theme
};
const whole = /^(tile|bg)\//; // mỗi khóa là một hình riêng, không phải dáng của cùng một hình
const baseOf = (it: Item): string => (whole.test(it.key) ? it.key : part(it).slice(0, 2).join('/'));
/** Mỗi hình một khóa đại diện: hình gốc, idle, hoặc khóa đầu tiên. */
function faces(items: readonly Item[]): Item[] {
  const by = new Map<string, Item[]>();
  for (const it of items) by.set(baseOf(it), [...(by.get(baseOf(it)) ?? []), it]);
  return [...by.values()].map((l) => l.find((i) => /\/idle$/.test(i.key)) ?? l.find((i) => !part(i)[2]) ?? (l[0] as Item));
}

async function save(file: string, image: HTMLCanvasElement): Promise<Shot> {
  const blob = await new Promise<Blob | null>((r) => { image.toBlob(r, 'image/png'); });
  if (!blob) throw new Error(`${file}: canvas ${image.width}x${image.height} too large to encode`);
  const url = await new Promise<string>((r) => { const f = new FileReader(); f.onload = () => { r(f.result as string); }; f.readAsDataURL(blob); });
  const shot = { file, w: image.width, h: image.height, data: url.slice(url.indexOf(',') + 1) };
  image.width = image.height = 1; // trả bộ nhớ ngay
  return shot;
}

const ACTOR_POSES: readonly [state: string, name: string][] = [
  ['idle', 'Đứng'], ['run', 'Chạy'], ['jump', 'Nhảy'], ['attack.active', 'Đánh 1'], ['attack2.active', 'Đánh 2'], ['attack3.active', 'Đánh 3'],
  ['skill1.active', 'Chiêu 1'], ['skill2.active', 'Chiêu 2'], ['ultimate.active', 'Tuyệt kỹ'], ['dodge', 'Né'], ['guard', 'Đỡ'], ['hitstun', 'Trúng đòn'], ['ko', 'Gục'],
];

async function atlas(which: string): Promise<Reply> {
  const stores = await readyStores();
  const cells = async (items: readonly Item[], scale: number, name = true): Promise<Cell[]> => {
    const out: Cell[] = [];
    for (const it of items) out.push({ label: it.key, ...(name ? { name: nameOf(part(it)[1]) } : {}), art: await artOf(stores, it), scale });
    return out;
  };
  const stamp = `dựng lúc ${new Date().toLocaleString('vi-VN')}`;
  if (which === 'all') {
    const sections: Section[] = [];
    for (const g of GROUPS) {
      const list = await cells(faces(of(g.id)), g.scale);
      if (g.id === 'people') list.forEach((c) => { if (c.label.startsWith('actor/')) c.scale = 3; });
      sections.push({ title: `${g.title}: ${list.length} hình`, cells: list });
    }
    return { shots: [await save('atlas_all.png', sheet('HUS: PARADOX. Toàn bộ hình trong game', stamp, sections, 2400))], info: null };
  }
  if (which === 'actors') {
    const sections: Section[] = [];
    for (const f of playable) {
      const list: Cell[] = [];
      for (const [state, name] of ACTOR_POSES) {
        const it = inventory.items.find((i) => i.key === `actor/${f.id}/${state}`);
        const none: Art = { image: canvas(1, 1)[0], source: 'none' };
        list.push({ label: `${f.id}/${state}`, name, art: it ? await artOf(stores, it) : none, scale: 3 });
      }
      sections.push({ title: `${nameOf(f.id)} (${f.id})`, cells: list });
    }
    const cellW = Math.max(...sections.flatMap((s) => s.cells.map((c) => c.art.image.width * c.scale * Number(c.art.source !== 'none')))) + 16;
    for (const s of sections) s.cellW = cellW;
    return { shots: [await save('atlas_actors.png', sheet('Nhân vật chơi được: các dáng chính', stamp, sections, (cellW + 6) * ACTOR_POSES.length + 16))], info: null };
  }
  const perBase = async (ids: readonly string[], scale: number): Promise<Section[]> => {
    const out: Section[] = [];
    for (const id of ids) for (const face of faces(of(id))) {
      const list = of(id).filter((i) => baseOf(i) === baseOf(face));
      out.push({ title: `${nameOf(part(face)[1])}  ${baseOf(face)}`.trim(), cells: await cells(list, scale, false) });
    }
    return out;
  };
  if (which === 'enemies') return { shots: [await save('atlas_enemies.png', sheet('Quái, trùm phụ, trùm: mọi dáng', stamp, await perBase(['enemy', 'mini', 'boss'], 3), 2400))], info: null };
  if (which === 'items') {
    const sections: Section[] = [];
    for (const id of ['item', 'prop', 'scenery', 'signal', 'icon']) { const list = of(id); sections.push({ title: `${GROUPS.find((g) => g.id === id)?.title}: ${list.length} khóa`, cells: await cells(list, id === 'scenery' ? 3 : 4) }); }
    return { shots: [await save('atlas_items.png', sheet('Đồ, đạn, vật, biểu tượng: mọi trạng thái', stamp, sections, 2400))], info: null };
  }
  if (which === 'tiles') {
    const sections: Section[] = [];
    for (const theme of [...new Set(of('tile').map((i) => part(i)[1]))]) {
      const mine = (id: string): Item[] => of(id).filter((i) => part(i)[1] === theme);
      sections.push({ title: `${theme}: gạch`, cells: await cells(mine('tile'), 3, false) }, { title: `${theme}: nền`, cells: await cells(mine('bg'), 1, false) });
    }
    return { shots: [await save('atlas_tiles.png', sheet('Gạch và nền từng theme', stamp, sections, 1560))], info: null };
  }
  // count
  const zero = (): Record<Source, number> => ({ new: 0, borrow: 0, old: 0, none: 0 });
  const counts: GroupCount[] = [];
  for (const g of GROUPS) {
    const items = of(g.id);
    const n: GroupCount = { title: g.title, shapes: zero(), keys: zero(), old: [], optional: 0 };
    const src = new Map<string, Source>();
    for (const it of items) { const { source } = await artOf(stores, it); src.set(it.key, source); n.keys[source]++; if (it.optional && source !== 'new') n.optional++; }
    for (const f of faces(items)) {
      n.shapes[src.get(f.key) as Source]++;
      const mine = items.filter((i) => baseOf(i) === baseOf(f));
      const left = mine.filter((i) => src.get(i.key) !== 'new');
      if (left.length) n.old.push(left.length === mine.length ? `\`${baseOf(f)}\`${mine.length > 1 ? ` (cả ${mine.length} dáng)` : ''}` : `\`${baseOf(f)}\` thiếu ${left.length}/${mine.length}: ${left.map((i) => part(i)[2] || 'hình gốc').join(', ')}`);
    }
    counts.push(n);
  }
  return { shots: [], info: { counts, lost: inventory.items.filter((i) => groupOf(i) < 0).map((i) => i.key) } };
}

/** Khu nhỏ thì 2×; khu lớn giữ 1× để ảnh còn mở được. */
const MAX_2X = 36_000_000;
async function run(job: Job): Promise<Reply> {
  switch (job.type) {
    case 'list': return { shots: [], info: { zones: zoneIds.map((id) => ({ id, title: zoneTitle(id) })), themes } };
    case 'atlas': return atlas(job.sheet);
    case 'zone': {
      const m = await zoneMap(await readyStores(), job.id, job.seed);
      const k = m.image.width * m.image.height * 4 <= MAX_2X ? 2 : 1;
      const [el, c] = canvas(m.image.width * k, m.image.height * k + 40);
      c.fillStyle = '#12151d'; c.fillRect(0, 0, el.width, 40);
      c.fillStyle = '#ffe08a'; c.font = '700 22px "Segoe UI", Arial, sans-serif'; c.textBaseline = 'top';
      c.fillText(`${zoneTitle(job.id)}   ${job.id}   ${k}×   ${m.cells} ô, ${m.enemies} quái, seed ${job.seed}`, 10, 6);
      c.drawImage(m.image, 0, 40, m.image.width * k, m.image.height * k);
      m.image.width = 1;
      return { shots: [await save(`map_${job.id.replace(/^zone\./, '').replaceAll('.', '_')}.png`, el)], info: { cols: m.cols, rows: m.rows, cells: m.cells, enemies: m.enemies, scale: k } };
    }
    case 'room': {
      const m = await sampleRoom(await readyStores(), job.theme);
      const [el, c] = canvas(1440, 810);
      c.drawImage(m.image, 0, 0, 1440, 810);
      return { shots: [await save(`rooms_${job.theme}.png`, el)], info: { room: m.room, foes: m.foes, signal: m.signal } };
    }
    case 'overview': {
      const [cw, ch, cols] = [980, 420, 2];
      const [el, c] = canvas(cw * cols, 50 + Math.ceil(job.maps.length / cols) * ch);
      c.fillStyle = '#12151d'; c.fillRect(0, 0, el.width, el.height);
      c.textBaseline = 'top'; c.fillStyle = '#ffffff'; c.font = '700 26px "Segoe UI", Arial, sans-serif'; c.fillText(`Toàn cảnh ${job.maps.length} khu (seed ${job.seed})`, 10, 8);
      for (const [i, m] of job.maps.entries()) {
        const img = new Image(); img.src = m.url; await img.decode();
        const [x, y] = [(i % cols) * cw + 10, 50 + Math.floor(i / cols) * ch];
        c.fillStyle = '#ffe08a'; c.font = '700 17px "Segoe UI", Arial, sans-serif'; c.fillText(m.title, x, y + 2);
        const k = Math.min((cw - 20) / img.width, (ch - 40) / (img.height - 40));
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(img, 0, 40, img.width, img.height - 40, x, y + 28, img.width * k, (img.height - 40) * k);
        img.src = '';
      }
      return { shots: [await save('maps_overview.png', el)], info: null };
    }
  }
}
declare global { interface Window { review?: (job: Job) => Promise<Reply> } }
window.review = run;
