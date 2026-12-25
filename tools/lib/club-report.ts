/**
 * Dựng phần dữ liệu của HUS_PARADOX_Bao_cao_CLB_v4.md từ content/ và locales/.
 * Mọi bảng cùng một khuôn: ô đầu là ID, hai ô cuối là trạng thái và ý kiến CLB.
 * Công cụ không bao giờ tự ghi trạng thái nào ngoài "Pending Review"; ý kiến người đã ghi thì giữ lại khi chạy lại.
 */
import { createHash } from 'node:crypto';
import type { InteractionSpec, MissionSpec, Cond, Effect, StoryNode } from '../../src/contract/story';
import type { Objective, RoomSpec, Scope } from '../../src/contract/content';
import { collectContentRefs, cueToSubtitleKey } from './content-refs';
import { checkStrings } from './check';
import { isObject, localeMap, type Repo } from './read-content';
import { loadGraph, scopeOrder } from './story-graph';

export const BEGIN = '<!-- BEGIN GENERATED -->';
export const END = '<!-- END GENERATED -->';
export const PENDING = 'Pending Review';
/** Trạng thái CLB được ghi; "Revision Requested" là tên trong đề bài của "Changes Requested". */
export const STATUSES: readonly string[] = [PENDING, 'Approved', 'Changes Requested', 'Revision Requested', 'Rejected', 'Deferred'];
export const REPORT_FILE = 'HUS_PARADOX_Bao_cao_CLB_v4.md';

export const REPORT_SCOPES: readonly Scope[] = ['pro', 'a', 'a1', 'a2', 'b', 'b1', 'b2', 'c', 'c1', 'c2'];
const SCOPE_TITLE: Record<Scope, string> = {
  pro: 'Mở đầu (chung cho mọi tuyến)', a: 'Ngả A · Phòng lưu trữ', a1: 'Tuyến A1 · Hai chìa khóa', a2: 'Tuyến A2 · Bản in khuyết',
  b: 'Ngả B · Đường truyền', b1: 'Tuyến B1 · Bốn phút trực tiếp', b2: 'Tuyến B2 · Tần số im lặng',
  c: 'Ngả C · Lớp học', c1: 'Tuyến C1 · Người ngồi cuối', c2: 'Tuyến C2 · Ca trực cuối cùng',
};

/* ---------- ô bảng và ý kiến đã ghi ---------- */

export const cell = (s: string): string => s.replace(/\r?\n/g, '<br>').replace(/\|/g, '\\|');
const code = (s: string): string => `\`${s}\``;

interface Opinion { body: string; status: string; note: string }
const splitRow = (line: string): string[] => line.replace(/^\|/, '').replace(/\|\s*$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
/** Phần dùng để biết nội dung có đổi sau khi CLB ghi ý kiến: ba ô ngay sau ID. */
const bodyOf = (cells: string[]): string => cells.slice(1, Math.min(4, cells.length - 2)).join(' | ');

/** Đọc lại các hàng đã có chữ của CLB trong báo cáo cũ. */
export function readOpinions(report: string): Map<string, Opinion> {
  const out = new Map<string, Opinion>();
  const start = report.indexOf(BEGIN);
  const stop = report.indexOf(END);
  if (start < 0 || stop < start) return out;
  for (const line of report.slice(start, stop).split('\n')) {
    const id = /^\| `([^`]+)` \|/.exec(line)?.[1];
    if (!id) continue;
    const cells = splitRow(line);
    const status = cells[cells.length - 2] ?? '';
    const note = cells[cells.length - 1] ?? '';
    // Hàng lạ (thường do gõ dấu | chưa thoát) thì dừng, để không ghi đè mất lời CLB.
    if (!STATUSES.includes(status)) throw new Error(`row ${id}: unknown status "${status}". Escape | as \\| inside a cell, or fix the status`);
    if (status !== PENDING || note !== '') out.set(id, { body: bodyOf(cells), status, note });
  }
  return out;
}

/* ---------- từ điển đọc điều kiện ---------- */

const FLAG: Record<string, string> = {
  'pro.egg.cong_c': 'đã tìm ra +C trên bảng', 'pro.ve_42': 'đã lấy vé xe ở trang 42', 'pro.egg.coc_tra': 'đã rót đủ ba cốc trà',
  'pro.egg.bac_13': 'đã tìm ra bậc thang thứ mười ba (mở đầu)', 'pro.side.tra_cho': 'đã trả bốn tờ nháp về đúng bàn', 'pro.side.cua_sau': 'đã thử cửa sau sân khấu và trả lời người hỏi',
  'a.egg.giu_cho': 'đã để yên quyển vở giữ chỗ', 'a.side.ba_to': 'đã giúp ba người cùng xin một tờ',
  'a1.side.ban_do': 'đã gấp bản vẽ của Dương', 'a2.side.phong_bi': 'đã nhặt vụn giấy cùng Lam', 'a2.side.ban_doc': 'đã kẹp mẩu giấy cho người đọc sau',
  'b.may.so': 'đã xem sổ sự cố', 'b.may.giay': 'đã xem băng giấy', 'b.egg.ngoi_yen': 'đã ngồi yên nghe máy thu', 'b.egg.hai_phich': 'đã sửa nhãn hai phích nước (phòng máy)',
  'b.side.tim_duy': 'đã tìm Duy sau sáu cánh cửa', 'b.khoi_knows_early': 'đã nói thật với Khôi sớm', 'b.d2_nghe_phat': 'đã nghe lý do về đường phát',
  'b.d2_nghe_thu': 'đã nghe lý do về đường thu hồi', 'b.d2_hoi': 'đã hỏi mọi người lần nữa',
  'b1.hau.bien': 'đã xem tấm biển', 'b1.hau.goi': 'đã xem điện thoại của Khôi', 'b1.egg.ba_quat': 'đã bật ba cái quạt đúng thứ tự', 'b1.egg.hop_du_bao': 'đã mở hộp dự báo sai',
  'b1.side.soi_duong': 'đã soi đường cho khán giả', 'b1.suyt_phat': 'An từng đưa đoạn thu có tiếng Hà vào khay lên sóng (máy chặn, không phát)',
  'b1.tu_nhan': 'An tự nhận tin 00:03 trước khi bị lộ', 'b1.duy_bo_ra': 'An chọn phát tiếng thở của Duy nên Duy bỏ ra ngoài', 'b1.ve_3': 'đã xem cảnh quay về thứ ba',
  'b2.egg.bac_thua': 'đã tìm ra bậc thừa dưới hầm', 'b2.ham.tu': 'đã xem tủ số 3', 'b2.side.banh_xe': 'đã lấy bánh xe thứ tư cho robot', 'b2.egg.the_cap': 'đã xem thẻ buộc cáp',
  'b2.xoa_nguoi_gui': 'An từng xóa ô người gửi rồi gõ lại', 'b2.ve_3': 'đã xem cảnh quay về thứ ba',
  'c.den_dau_treo': 'đèn dầu đang treo trên móc', 'c.xong_cham': 'đã nối bốn chấm phấn', 'c.xem_tuong': 'đã xem đồng hồ tường', 'c.xem_may': 'đã xem số đếm máy thu',
  'c.side.re_cay': 'đã che tia quét cho rễ cây của Vy', 'c1.xem_ghe': 'đã nói chuyện với người ngồi cuối ở cầu thang', 'c1.xem_dau': 'đã xem hàng dấu giày', 'c1.xong_bac': 'đã tìm ra bậc thừa',
  'c1.side.giang_cham': 'đã đọc chậm cho bạn chép xong', 'c1.egg.ban_doc': 'đã viết một câu hỏi ở phần dành cho bạn đọc',
  'c2.xong_nghi': 'An vừa nghỉ một ca', 'c2.xem_man': 'đã xem màn chiếu', 'c2.egg.ca_ro': 'đã đi tiếp ván ca-rô', 'c2.side.giu_cho': 'đã canh ghế cho chủ quyển vở',
};
const flagText = (f: string): string => FLAG[f] ?? (/\.look\./.test(f) ? `đã xem mục này (${code(f)})` : `cờ ${code(f)} đang bật`);
const EVIDENCE: Record<string, string> = {
  'ev.delete_mismatch': 'Hà xin xóa bản thu, An lại xóa tên', 'ev.laugh_before_speech': 'cả lớp cười trước khi người kể mở miệng',
  'ev.cut_is_question': 'phần bị cắt là câu hỏi của người khác', 'ev.two_clocks': 'hai đồng hồ chạy khác nhau', 'ev.msg_from_an': 'tin 00:03 do chính An gửi ở lượt trước',
  'ev.ha_left_by_choice': 'Hà tự rời phòng', 'ev.blank_line_intent': 'dòng trống là do Lộc dặn',
};
const LEVEL: Record<string, string> = { unknown: 'chưa biết', inferred: 'mới suy diễn', confirmed: 'đã xác nhận' };
const RECORDING: Record<string, string> = { 'rec.ha': 'bản ghi của Hà', 'rec.loc': 'bản ghi của Lộc', 'rec.group': 'bản ghi của cả nhóm' };
const PERMISSION: Record<string, string> = { unasked: 'chưa hỏi', room_only: 'chỉ trong phòng', granted: 'được dùng', revoked: 'đã rút' };
const KIND: Record<string, string> = {
  press: 'bấm một nút', hold: 'giữ nút', fold: 'gấp giấy', align: 'chỉnh cho khớp', pair_hold: 'hai người cùng giữ', place: 'đặt vật vào chỗ', stamp: 'đóng dấu',
};
const TEMPLATE: Record<string, string> = { hub: 'phòng nghỉ', corridor: 'hành lang', hall: 'giảng đường', arena: 'sân đấu', vertical: 'leo cao', twin: 'hai lớp phòng chồng nhau', bridge: 'nền rời, có hố' };
const THEME: Record<string, string> = {
  hamic: 'phòng HAMIC', t1: 'nhà T1', archive: 'kho lưu trữ', print1995: 'xưởng in 1995', signal: 'sân khấu và đường truyền', cache: 'bộ nhớ đệm dưới hầm',
  class1993: 'lớp 1993', farewell1995: 'buổi chia tay 1995', gt: 'thế giới Giải tích', ds: 'thế giới Đại số tuyến tính', xs: 'thế giới Xác suất thống kê',
};
const CHANGE: Record<string, string> = { relation: 'quan hệ', knowledge: 'tri thức', action: 'thao tác' };
const GIMMICK: Record<string, string> = {
  'g.a1.twin_basis': 'hai căn phòng chiếu lên nhau, đổi người để đưa từng phần về đúng chỗ', 'g.a2.roller_partition': 'chia khoảng chạy của con lăn',
  'g.b1.dependent_sources': 'cắt nguồn của các mẫu phụ thuộc', 'g.b2.false_projection': 'tắt phép chiếu sai trong mạng chuyển mạch',
  'g.c1.limit_bridge': 'giữ bậc để bạn qua cầu giới hạn', 'g.c2.absent_sample': 'đưa chỗ của người vắng vào mẫu',
};

/* ---------- mã nghi vấn, suy từ chính nội dung hàng ---------- */

function doubts(text: string, extra: { speaker?: string; school?: string; fight?: boolean; lock?: boolean } = {}): string {
  const u = new Set<string>();
  if (/HAMIC/.test(text)) u.add('U03');
  if (/\bT1\b/.test(text)) u.add('U17');
  if (/1993|1995|Lộc|Miên/.test(text) || extra.speaker === 'loc' || extra.speaker === 'mien') for (const c of ['U02', 'U14', 'U18']) u.add(c);
  if (/MAT1092|Toán cao cấp/.test(text)) for (const c of ['U04', 'U19']) u.add(c);
  if (/\bHà\b/.test(text) || extra.speaker === 'ha') u.add('U05');
  if (/thi lại|trượt|qua môn/i.test(text) || (extra.school && !['HUS', 'ĐHTH', ''].includes(extra.school))) u.add('U05');
  if (/00:03|Đừng xuống tầng một/i.test(text)) u.add('U06');
  if (extra.fight) u.add('U09');
  if (extra.lock) for (const c of ['U08', 'U13']) u.add(c);
  return [...u].sort().join(', ') || '–';
}

/* ---------- dựng báo cáo ---------- */

export interface ScopeStats { scope: Scope; nodes: number; lines: number; narrates: number; choices: number; interacts: number; rooms: number; missions: number; keys: number; unreachable: number }
export interface ReportStats {
  scopes: ScopeStats[]; nodes: number; spoken: number; keys: number; rows: number;
  orphans: string[]; missing: string[]; contentHash: string; keptOpinions: number; lostOpinions: number;
}
export interface Generated { markdown: string; stats: ReportStats }

interface Fighter { id: string; nameKey: string; titleKey: string; roleKey: string; playable: boolean; hp?: number; moves?: Record<string, string> }
interface Upgrade { id: string; nameKey: string; descKey: string; costKey: string | null; cursed: boolean; pools: string[]; status: string }
interface Speaker { id: string; nameKey: string; school: string; unit: string; era: string; self: string; other: string; voice: string; wants: string; hides: string }
interface Asset { id: string; file: string | null; status: string; author: string | null; license: string; note?: string }

export function generate(repo: Repo, old = '', assets: Asset[] = []): Generated {
  const vi = localeMap(repo, 'vi');
  const files = repo.db.files;
  const graph = loadGraph(repo.db, REPORT_SCOPES);
  const missing = new Set<string>();
  const shown = new Set<string>();
  const out: string[] = [];
  const opinions = readOpinions(old);
  const keptIds = new Set<string>();
  const rowIds = new Set<string>();

  /** Nguyên văn của một key; key này coi như đã vào hồ sơ. */
  const T = (key: string | null | undefined): string => {
    if (!key) return '';
    const v = vi.get(key)?.value;
    if (typeof v !== 'string') { missing.add(key); return `[THIẾU ${key}]`; }
    shown.add(key);
    return v;
  };
  const list = <V,>(path: string, field: string): V[] => {
    const f = files[path];
    return isObject(f) && Array.isArray(f[field]) ? (f[field] as V[]) : [];
  };
  const table = (...head: string[]): void => {
    out.push('', `| ID | ${[...head, 'Trạng thái', 'Ý kiến CLB'].join(' | ')} |`, `|${'---|'.repeat(head.length + 3)}`);
  };
  const row = (id: string, ...cells: string[]): void => {
    if (rowIds.has(id)) throw new Error(`duplicate row id in club report: ${id}`);
    rowIds.add(id);
    const body = cells.map(cell);
    const mine = bodyOf([id, ...body.map((c) => c.trim()), '', '']);
    const op = opinions.get(id);
    let status = PENDING;
    let note = '';
    if (op) {
      keptIds.add(id);
      ({ status, note } = op);
      if (op.body !== mine && status !== PENDING) { note = `${note} [nội dung đã đổi sau khi CLB ghi "${status}"; cần xem lại]`.trim(); status = PENDING; }
    }
    out.push(`| ${code(id)} | ${[...body, status, note].join(' | ')} |`);
  };
  const keyList = (keys: (string | null | undefined)[]): string => keys.filter((k): k is string => !!k).map(code).join(' ');

  const speakers = new Map(list<Speaker>('content/characters/voices.json', 'speakers').map((s) => [s.id, s]));
  const nameOf = (id: string): string => T(speakers.get(id)?.nameKey ?? `name.${id}`);

  const condText = (c: Cond | undefined): string => {
    if (!c) return '';
    if ('flag' in c) return flagText(c.flag);
    if ('eq' in c) {
      const [name, v] = c.eq;
      if (name === '$companion') return v === '' ? 'An đi một mình' : `đang đi cùng ${nameOf(String(v))}`;
      return `${name} = ${v}`;
    }
    if ('gte' in c) return c.gte[0] === '$roomDeaths' ? `đã gục từ ${c.gte[1]} lần ở phòng này` : c.gte[0] === '$deaths' ? `đã gục từ ${c.gte[1]} lần` : `${c.gte[0]} ≥ ${c.gte[1]}`;
    if ('lt' in c) return `${c.lt[0]} < ${c.lt[1]}`;
    if ('evidence' in c) return `chứng cứ “${EVIDENCE[c.evidence[0]] ?? c.evidence[0]}” ${LEVEL[c.evidence[1]]}`;
    if ('permission' in c) return `quyền dùng ${RECORDING[c.permission[0]] ?? c.permission[0]}: ${PERMISSION[c.permission[1]]}`;
    if ('recruited' in c) return `đã rủ được ${nameOf(c.recruited)}`;
    if ('seen' in c) return `đã qua nút ${code(c.seen)}`;
    if ('not' in c) return `KHÔNG phải: ${condText(c.not)}`;
    if ('all' in c) return c.all.map(condText).map((s) => `(${s})`).join(' VÀ ');
    return c.any.map(condText).map((s) => `(${s})`).join(' HOẶC ');
  };
  const effectText = (e: Effect): string => {
    if ('set' in e) {
      const [f, v] = e.set;
      return v === false ? `xóa dấu: ${flagText(f)}` : `ghi nhớ: ${FLAG[f] ? `${flagText(f)} (${code(f)})` : code(f)}${v === true ? '' : ` = ${v}`}`;
    }
    if ('inc' in e) return `${code(e.inc[0])} +${e.inc[1]}`;
    if ('evidence' in e) return `chứng cứ “${EVIDENCE[e.evidence[0]] ?? e.evidence[0]}”: ${LEVEL[e.evidence[1]]} (${code(e.evidence[0])})`;
    if ('permission' in e) return `quyền dùng ${RECORDING[e.permission[0]] ?? e.permission[0]}: ${PERMISSION[e.permission[1]]}`;
    if ('recruit' in e) return `${nameOf(e.recruit)} nhập nhóm`;
    if ('companion' in e) return e.companion ? `${nameOf(e.companion)} đi cùng` : 'An đi một mình';
    if ('journal' in e) return `nhật ký: “${T(`journal.${e.journal}`)}” (${code(`journal.${e.journal}`)})`;
    if ('clear' in e) return 'bỏ hết nâng cấp của lượt';
    if ('rewind' in e) return `An tua băng về 23:59, sang vòng mới (tới vòng ${e.rewind + 1} thì thôi)`;
    return `nhận vật phẩm ${code(e.upgrade)}`;
  };

  const interactions = new Map<string, InteractionSpec>();
  const rooms = new Map<string, RoomSpec>();
  const missions = new Map<Scope, MissionSpec[]>();
  for (const s of REPORT_SCOPES) {
    for (const i of list<InteractionSpec>(`content/story/interactions.${s}.json`, 'interactions')) interactions.set(i.id, i);
    for (const r of list<RoomSpec>(`content/rooms/${s}.json`, 'rooms')) rooms.set(r.id, r);
    missions.set(s, list<MissionSpec>(`content/story/missions.${s}.json`, 'missions'));
  }
  const sceneOf = (nodeId: string): string => nodeId.split('.').slice(0, 2).join('.');
  const missionOfScene = new Map<string, MissionSpec>();
  for (const ms of missions.values()) for (const m of ms) for (const sc of m.scenes) missionOfScene.set(sc.replace(/^scene\./, ''), m);
  const roomNodes = new Map<string, string[]>();
  /** Cờ hoặc nhật ký -> nút đặt; cờ -> nút đọc. */
  const setBy = new Map<string, string[]>();
  const readBy = new Map<string, string[]>();
  const pushTo = (m: Map<string, string[]>, k: string, v: string): void => { const a = m.get(k) ?? []; if (!a.includes(v)) a.push(v); m.set(k, a); };
  const flagsIn = (c: Cond | undefined): string[] => {
    if (!c) return [];
    if ('flag' in c) return [c.flag];
    if ('eq' in c) return c.eq[0].startsWith('$') ? [] : [c.eq[0]];
    if ('not' in c) return flagsIn(c.not);
    if ('all' in c) return c.all.flatMap(flagsIn);
    if ('any' in c) return c.any.flatMap(flagsIn);
    return [];
  };
  for (const [id, { node: n }] of graph.nodes) {
    if (n.type === 'room') pushTo(roomNodes, n.roomId, id);
    const effects = n.type === 'set' ? n.effects : n.type === 'choice' ? n.options.flatMap((o) => o.effects ?? []) : [];
    for (const e of effects) {
      if ('set' in e && e.set[1] !== false) pushTo(setBy, e.set[0], id);
      if ('journal' in e) pushTo(setBy, `journal.${e.journal}`, id);
    }
    const conds = [n.cond, ...(n.type === 'branch' ? n.cases.map((c) => c.cond) : []), ...(n.type === 'choice' ? n.options.map((o) => o.cond) : [])];
    for (const f of conds.flatMap(flagsIn)) pushTo(readBy, f, id);
  }

  /* --- một nút thành một hoặc nhiều hàng --- */
  const outcomeLabel = (room: RoomSpec | undefined, outcome: string): string => {
    const i = room?.interacts?.find((x) => x.outcome === outcome);
    if (i) return `“${T(i.promptKey)}”`;
    return outcome === 'win' ? 'xong phòng' : code(outcome);
  };
  const nodeRows = (n: StoryNode, follow: string | undefined): void => {
    const to = (id: string): string => (id === follow ? '↓' : `→ ${code(id)}`);
    const when = condText(n.cond);
    const cue = 'stage' in n && n.stage?.cue ? cueToSubtitleKey(n.stage.cue) : null;
    const heard = cue ? `<br>Âm: ${T(cue)}` : '';
    const mode = 'stage' in n ? { message: ' · tin nhắn', tape: ' · trong băng', pencil: ' · nét chì (suy diễn)', ink: ' · nét mực (chứng cứ)', speech: '' }[n.stage?.mode ?? 'speech'] : '';
    switch (n.type) {
      case 'line': {
        const text = T(n.textKey);
        row(n.id, `**${nameOf(n.speakerId)}**${mode}`, text + heard, when, to(n.next), keyList([n.textKey, cue]), doubts(text, { speaker: n.speakerId, school: speakers.get(n.speakerId)?.school }));
        return;
      }
      case 'narrate': {
        const text = T(n.textKey);
        row(n.id, `lời kể${mode}`, text + heard, when, to(n.next), keyList([n.textKey, cue]), doubts(text));
        return;
      }
      case 'beat': row(n.id, 'khoảng lặng', `${n.ms / 1000} giây${heard}`, when, to(n.next), keyList([cue]), '–'); return;
      case 'choice': {
        const prompt = T(n.promptKey);
        row(n.id, 'lựa chọn', prompt + heard, '', '', keyList([n.promptKey, cue]), doubts(prompt));
        for (const o of n.options) {
          const text = T(o.textKey);
          const seen = (o.previewKeys ?? []).map((k) => T(k));
          const does = (o.effects ?? []).map(effectText);
          row(`${n.id}/${o.id}`, 'phương án', [text, ...(seen.length ? [`Báo trước: ${seen.join(' ')}`] : []), ...(does.length ? [`Hệ quả ghi lại: ${does.join('; ')}`] : [])].join('<br>'),
            condText(o.cond), to(o.next), keyList([o.textKey, ...(o.previewKeys ?? [])]), doubts([text, ...seen].join(' ')));
        }
        return;
      }
      case 'interact': {
        const i = interactions.get(n.interactionId);
        if (!i) { missing.add(n.interactionId); row(n.id, 'thao tác', `[THIẾU ${n.interactionId}]`, when, '', '', '–'); return; }
        const ixCue = i.cue ? cueToSubtitleKey(i.cue) : null;
        const text = `${T(i.titleKey)}<br>${T(i.hintKey)}`;
        const targets = i.targets ?? [];
        const own = new Set(targets.map((t) => t.outcome).filter((o): o is string => !!o));
        const rest = Object.entries(n.outcomes).filter(([o]) => !own.has(o));
        row(n.id, `thao tác tay: ${KIND[i.kind] ?? i.kind}`, text + (ixCue ? `<br>Âm: ${T(ixCue)}` : ''), when,
          rest.map(([o, id]) => `${o === 'cancel' ? 'bỏ dở' : o === 'done' || rest.length === 1 ? 'xong' : code(o)} ${to(id)}`).join('<br>'),
          `${code(i.id)} ${keyList([i.titleKey, i.hintKey, ixCue])}`, doubts(text));
        for (const t of targets) {
          const label = T(t.labelKey);
          const why = t.disabledReasonKey ? T(t.disabledReasonKey) : '';
          const go = t.outcome ? n.outcomes[t.outcome] : i.outcome ? n.outcomes[i.outcome] : undefined;
          row(`${n.id}/${t.id}`, why ? 'nút xám, không bấm được' : 'nút hoặc vị trí', why ? `${label}<br>Lý do hiện ra: ${why}` : label, '',
            why ? '' : go ? to(go) : '', keyList([t.labelKey, t.disabledReasonKey]), doubts(`${label} ${why}`));
        }
        return;
      }
      case 'room': {
        const r = rooms.get(n.roomId);
        row(n.id, r?.boss ? 'phòng: đấu trùm' : r?.objective.type === 'none' ? 'phòng khám phá' : 'phòng chơi', `${T(r?.titleKey)} (${code(n.roomId)})`, when,
          [...Object.entries(n.outcomes).map(([o, id]) => `${outcomeLabel(r, o)} ${to(id)}`), ...(n.onLose ? [`gục ${to(n.onLose)}`] : [])].join('<br>'), keyList([r?.titleKey]), doubts(T(r?.titleKey), { fight: !!r?.waves?.length || !!r?.boss }));
        return;
      }
      case 'branch':
        row(n.id, 'rẽ tự động', 'Không hiện chữ. Xét từ trên xuống, đúng dòng nào thì theo dòng đó.', '', [...n.cases.map((c) => `nếu ${condText(c.cond)} ${to(c.next)}`), `còn lại ${to(n.else)}`].join('<br>'), '', '–');
        return;
      case 'set': row(n.id, 'ghi nhớ', n.effects.map(effectText).join('<br>'), when, to(n.next), '', doubts(n.effects.map(effectText).join(' '))); return;
      case 'checkpoint': row(n.id, 'điểm lưu', 'Máy lưu tại đây.', when, to(n.next), '', '–'); return;
      case 'lock': row(n.id, 'khóa quyết định', `${n.decision} = ${n.value}. Từ đây không đổi được trong cùng bản lưu.`, when, to(n.next), '', doubts('', { lock: true })); return;
      case 'reward': row(n.id, 'phần thưởng', `Chọn 1 trong 3 vật phẩm (nhóm ${code(n.pool)}).`, when, to(n.next), '', doubts('', { fight: true })); return;
      case 'resume': row(n.id, 'quay lại', 'Trở về điểm lưu gần nhất.', when, '', '', '–'); return;
      case 'ending': row(n.id, 'kết', T(`${n.endingId}.title`), when, 'hết tuyến', keyList([`${n.endingId}.title`]), '–'); return;
    }
  };

  const objectiveText = (o: Objective): string => {
    const label = 'labelKey' in o ? ` Dòng nhắc trên màn hình: “${T(o.labelKey)}” ${code(o.labelKey)}.` : '';
    switch (o.type) {
      case 'none': return 'Đi quanh, xem đồ vật, không đánh.';
      case 'defeat': return 'Dọn hết kẻ địch.';
      case 'survive': return `Trụ ${o.seconds} giây.`;
      case 'protect': return `Bảo vệ vật trong ${o.seconds} giây.${label}`;
      case 'escort': return `Hộ tống, ${o.lanes} làn.${label}`;
      case 'hold': return `Giữ ${o.zones} vị trí, ${o.seconds} giây.${label}`;
      case 'carry': return 'Mang vật tới đúng chỗ.';
      case 'sort': return `Xếp ${o.pairs} vật về đúng chỗ.${label}`;
      case 'reach': return 'Đi tới lối ra.';
      case 'boss': return 'Đấu trùm.';
    }
  };
  const enemyName = (id: string): string => T(`${id.replace(/^mini\./, 'enemy.')}.name`);
  const roomRow = (r: RoomSpec): void => {
    const parts: string[] = [`**${T(r.titleKey)}**`, objectiveText(r.objective)];
    const keys: (string | undefined)[] = [r.titleKey];
    const foes = (r.waves ?? []).flatMap((w) => {
      const at = w.at === 'start' ? 'ngay từ đầu' : 'second' in w.at ? `giây ${w.at.second}` : `sau đợt ${w.at.afterWave + 1}`;
      return `${at}: ${w.enemies.map((e) => `${e.count} ${enemyName(e.defId)}`).join(', ')}`;
    });
    if (foes.length) parts.push(`Địch: ${foes.join('; ')}.`);
    if (r.boss) {
      parts.push(`Trùm: ${T(`${r.boss.bossId}.name`)}, ${r.boss.tier === 'final' ? 'trận cuối, đủ hai pha' : 'chạm trán ngắn, trùm rút khi còn khoảng nửa máu'}${r.boss.gimmick ? `; cơ chế riêng: ${GIMMICK[r.boss.gimmick]}` : ''}.`);
      if (r.boss.protect) { parts.push(`Vật cần giữ: “${T(r.boss.protect.labelKey)}”.`); keys.push(r.boss.protect.labelKey); }
    }
    if (r.carry) { parts.push(`Vật mang theo: “${T(r.carry.labelKey)}”.`); keys.push(r.carry.labelKey); }
    if (r.companions === 'none') parts.push('An đi một mình.');
    if (r.noKillWin) parts.push('Xong được mà không cần đánh ai.');
    if (r.timeLimitSeconds) parts.push(`Giới hạn ${r.timeLimitSeconds} giây.`);
    if (r.testOnly) parts.push('Phòng thử kỹ thuật, không thuộc truyện.');
    for (const i of r.interacts ?? []) {
      parts.push(`• “${T(i.promptKey)}”${i.holdSeconds ? ` (giữ ${i.holdSeconds} giây)` : ''}${i.outcome ? ` ⇒ ${code(i.outcome)}` : ''}${i.previewKeys?.length ? `. Báo trước: ${i.previewKeys.map((k) => T(k)).join(' ')}` : ''}`);
      keys.push(i.promptKey, ...(i.previewKeys ?? []));
    }
    row(r.id, `${TEMPLATE[r.template] ?? r.template}, ${THEME[r.theme] ?? r.theme}`, parts.join('<br>'), (roomNodes.get(r.id) ?? []).map(code).join(' ') || '–', keyList([...new Set(keys)]), doubts(parts.join(' '), { fight: !!r.waves?.length || !!r.boss }));
  };

  /* --- 1. từng phạm vi --- */
  const stats: ScopeStats[] = [];
  const speakerLines = new Map<string, Map<Scope, number>>();
  out.push('## Phần II. Toàn bộ nội dung, theo thứ tự chơi', '',
    'Phần này do công cụ chép ra từ dữ liệu game. Bảng nào cũng bắt đầu bằng ID và kết thúc bằng hai ô **Trạng thái** và **Ý kiến CLB**.', '',
    '- Cột **Đi tiếp**: `↓` là sang hàng ngay dưới; `→` là nhảy tới nút khác. Hàng có dấu `/` trong ID là một phương án hoặc một nút bấm của nút ngay trên nó.',
    '- Cột **Khi nào hiện** để trống là luôn hiện. Nếu điều kiện không đúng thì nút bị bỏ qua, truyện đi tiếp.',
    '- Cột **Nghi vấn** ghi mã ở mục 11, do công cụ dò theo chữ trong hàng nên có thể sót; dấu `–` không có nghĩa là không cần xem.',
    '- Các cảnh sau khi An gục nằm ở cuối mỗi phạm vi, thường có chữ `hub`, `gap_lai`, `ve`, `nga`, `roi` trong ID.');
  REPORT_SCOPES.forEach((scope, si) => {
    const order = scopeOrder(graph, scope);
    out.push('', `### II.${si + 1}. ${SCOPE_TITLE[scope]} (${code(scope)})`);
    const st: ScopeStats = { scope, nodes: order.length, lines: 0, narrates: 0, choices: 0, interacts: 0, rooms: 0, missions: 0, keys: 0, unreachable: order.filter((o) => !o.reachable).length };
    out.push('', `#### ${scope.toUpperCase()} · Lời thoại và diễn biến`);
    let scene = '';
    const seenScenes = new Set<string>();
    order.forEach(({ id }, i) => {
      const n = (graph.nodes.get(id) as { node: StoryNode }).node;
      if (sceneOf(id) !== scene) {
        scene = sceneOf(id);
        const m = missionOfScene.get(scene);
        out.push('', `**Cảnh ${code(scene)}**${seenScenes.has(scene) ? ' (tiếp)' : ''}${m ? ` · nhiệm vụ ${m.id} “${T(m.titleKey)}”` : ''}`);
        seenScenes.add(scene);
        table('Ai nói / loại', 'Nguyên văn', 'Khi nào hiện', 'Đi tiếp', 'Key', 'Nghi vấn');
      }
      nodeRows(n, order[i + 1]?.id);
      if (n.type === 'line') {
        st.lines++;
        const by = speakerLines.get(n.speakerId) ?? new Map<Scope, number>();
        by.set(scope, (by.get(scope) ?? 0) + 1);
        speakerLines.set(n.speakerId, by);
      } else if (n.type === 'narrate') st.narrates++;
      else if (n.type === 'choice') st.choices++;
      else if (n.type === 'interact') st.interacts++;
    });

    out.push('', `#### ${scope.toUpperCase()} · Phòng`);
    table('Kiểu phòng, bối cảnh', 'Mục tiêu, địch và mọi nhãn trong phòng', 'Nút dùng phòng', 'Key', 'Nghi vấn');
    for (const r of list<RoomSpec>(`content/rooms/${scope}.json`, 'rooms')) { roomRow(r); st.rooms++; }

    out.push('', `#### ${scope.toUpperCase()} · Nhiệm vụ`, '', 'Phút ghi ở đây là dự toán của người viết, chưa đo với người chơi.');
    table('Loại', 'Tên và mô tả', 'Vào, ra, khi gục', 'Manh mối, cờ và hệ quả', 'Key', 'Phút (đầy đủ / bản này)');
    for (const m of missions.get(scope) ?? []) {
      st.missions++;
      const scenes = new Set(m.scenes.map((s) => s.replace(/^scene\./, '')));
      const inside = order.map((o) => (graph.nodes.get(o.id) as { node: StoryNode }).node).filter((n) => scenes.has(sceneOf(n.id)));
      const effects = inside.flatMap((n) => (n.type === 'set' ? n.effects : n.type === 'choice' ? n.options.flatMap((o) => o.effects ?? []) : []));
      const notes: string[] = [];
      for (const e of effects) {
        if ('evidence' in e || 'permission' in e || 'recruit' in e) notes.push(effectText(e));
        else if ('journal' in e) notes.push(`nhật ký ${code(`journal.${e.journal}`)}`);
        else if ('set' in e && e.set[1] !== false && !/\.look\./.test(e.set[0])) {
          const later = (readBy.get(e.set[0]) ?? []).filter((id) => !scenes.has(sceneOf(id)));
          notes.push(`cờ ${code(e.set[0])}${later.length ? `, về sau đổi ở ${later.map(code).join(' ')}` : ', về sau không cảnh nào nhắc lại'}`);
        }
      }
      row(m.id, m.optional ? 'phụ, bỏ qua được' : 'chính', `**${T(m.titleKey)}**<br>${T(m.summaryKey)}`,
        [`vào ${code(m.entryNode)}${m.enterCond ? ` khi ${condText(m.enterCond)}` : ''}`, `ra ${m.exitNodes.map(code).join(' ')}`, m.failNode ? `gục thì tới ${code(m.failNode)}` : 'gục thì về điểm lưu', `phòng: ${m.rooms.map(code).join(' ') || 'không'}`].join('<br>'),
        [`đổi: ${m.changes.map((c) => CHANGE[c]).join(', ')}`, ...new Set(notes)].join('<br>'), keyList([m.titleKey, m.summaryKey]), `${m.targetMinutesFull} / ${m.targetMinutesBuild}`);
    }

    const journals = [...vi.keys()].filter((k) => k.startsWith(`journal.${scope}.`));
    out.push('', `#### ${scope.toUpperCase()} · Nhật ký và Easter egg`);
    table('Loại', 'Nguyên văn', 'Mở ở nút', 'Về sau nhắc lại ở');
    for (const k of journals) {
      const at = setBy.get(k) ?? [];
      const flags = at.flatMap((id) => {
        const n = graph.nodes.get(id)?.node;
        return n?.type === 'set' ? n.effects.flatMap((e) => ('set' in e && /\.(egg|side)\./.test(e.set[0]) ? [e.set[0]] : [])) : [];
      });
      const later = flags.flatMap((f) => readBy.get(f) ?? []).filter((id) => !at.includes(id));
      const isEgg = /\.egg_|\.ve_42$/.test(k);
      row(k, isEgg ? 'Easter egg' : flags.length ? 'nhiệm vụ phụ' : 'nhật ký chính', T(k), at.map(code).join(' ') || 'chưa nút nào mở', [...new Set(later)].map(code).join(' ') || '–');
    }
    st.keys = [...vi].filter(([k, v]) => v.file.rel === `dialogue/${scope}.json` || v.file.rel === `content/story.${scope}.json` || v.file.rel === `subtitles/${scope}.json` ? !!k : false).length;
    stats.push(st);
  });

  /* --- 2. sáu màn kết, đọc liền --- */
  out.push('', '## Phần III. Sáu màn kết, đọc liền một mạch', '',
    'Chép lại đoạn từ lúc xong trận cuối tới hết tuyến, để đọc cho xuôi. Dòng nào chỉ hiện khi có điều kiện thì ghi trong ngoặc vuông. Ý kiến cho từng câu ghi ở Phần II theo ID; bảng dưới mỗi kết dành cho ý kiến về cả màn.');
  for (const scope of REPORT_SCOPES.filter((s) => s.length === 2)) {
    const order = scopeOrder(graph, scope).map((o) => (graph.nodes.get(o.id) as { node: StoryNode }).node);
    const last = order.findIndex((n) => n.type === 'room' && rooms.get(n.roomId)?.boss?.tier === 'final');
    const final = order[last];
    const end = order.find((n) => n.type === 'ending');
    if (!final || final.type !== 'room' || !end || end.type !== 'ending') continue;
    const reach = new Set<string>();
    const todo = [final.outcomes.win ?? ''];
    for (let id = todo.pop(); id !== undefined; id = todo.pop()) {
      const n = graph.nodes.get(id)?.node;
      if (!n || reach.has(id)) continue;
      reach.add(id);
      if ('next' in n) todo.push(n.next);
      if (n.type === 'choice') todo.push(...n.options.map((o) => o.next));
      if (n.type === 'branch') todo.push(...n.cases.map((c) => c.next), n.else);
      if (n.type === 'room' || n.type === 'interact') todo.push(...Object.values(n.outcomes));
    }
    out.push('', `### ${scope.toUpperCase()} · ${T(`${end.endingId}.title`)}`, '');
    for (const n of order) {
      if (!reach.has(n.id)) continue;
      const when = n.cond ? `*[${condText(n.cond)}]* ` : '';
      if (n.type === 'line') out.push(`- ${when}**${nameOf(n.speakerId)}**${n.stage?.mode === 'message' ? ' (nhắn)' : ''}: ${T(n.textKey)} ${code(n.id)}`);
      else if (n.type === 'narrate') out.push(`- ${when}${T(n.textKey)} ${code(n.id)}`);
      else if (n.type === 'interact') { const i = interactions.get(n.interactionId); out.push(`- *Người chơi làm: ${T(i?.titleKey)}. ${T(i?.hintKey)}* ${code(n.id)}`); }
      else if (n.type === 'room') out.push(`- *Người chơi vào phòng “${T(rooms.get(n.roomId)?.titleKey)}”* ${code(n.id)}`);
    }
    table('Loại', 'Nguyên văn tên kết', 'Nút');
    row(end.endingId, 'cả màn kết', T(`${end.endingId}.title`), code(end.id));
  }

  /* --- 3. nhân vật, trường, chỗ chạm tới thật --- */
  const total = (id: string): number => [...(speakerLines.get(id)?.values() ?? [])].reduce((a, b) => a + b, 0);
  const where = (id: string): string => [...(speakerLines.get(id) ?? [])].map(([s, n]) => `${s}: ${n}`).join(', ') || '–';
  out.push('', '## Phần IV. Nhân vật và 12 trường', '', '### IV.1. Hồ sơ giọng từng người', '', 'Lấy từ hồ sơ nội bộ cho người viết; người chơi không thấy bảng này, chỉ thấy tên hiển thị.');
  table('Tên hiển thị, đơn vị', 'Giọng', 'Muốn gì / giấu gì', 'Xưng hô', 'Số dòng thoại theo phạm vi');
  for (const s of speakers.values()) {
    row(`char.${s.id}`, `**${T(s.nameKey)}** ${code(s.nameKey)}${s.unit ? `<br>${s.unit}` : ''}`, s.voice, [s.wants && `Muốn: ${s.wants}`, s.hides && `Giấu: ${s.hides}`].filter(Boolean).join('<br>'), [s.self, s.other].filter(Boolean).join(' – '), `${total(s.id)} (${where(s.id)})`);
  }

  const SCHOOLS: [string, string, RegExp][] = [
    ['HUS', 'Trường ĐH Khoa học Tự nhiên', /\bHUS\b|Khoa học Tự nhiên/], ['USSH', 'Trường ĐH Khoa học Xã hội và Nhân văn', /Nhân văn|KHXH/],
    ['UET', 'Trường ĐH Công nghệ', /(ĐH|Đại học) Công nghệ|bên Công nghệ/], ['ULIS', 'Trường ĐH Ngoại ngữ', /Ngoại ngữ/], ['UEB', 'Trường ĐH Kinh tế', /Kinh tế/],
    ['UEd', 'Trường ĐH Giáo dục', /Giáo dục/], ['UMP', 'Trường ĐH Y Dược', /Y Dược/], ['VJU', 'Trường ĐH Việt Nhật', /Việt Nhật/], ['UL', 'Trường ĐH Luật', /(ĐH|Đại học|bên) Luật/],
    ['VNU-IS', 'Trường Quốc tế', /Trường Quốc tế/], ['HSB', 'Trường Quản trị và Kinh doanh', /Quản trị và Kinh doanh|\bHSB\b/], ['SIS', 'Trường Khoa học liên ngành và Nghệ thuật', /liên ngành|\bSIS\b/],
  ];
  const places = new Map<string, string[]>();
  for (const [id, { node: n }] of graph.nodes) {
    if (n.type === 'line' || n.type === 'narrate') pushTo(places, n.textKey, id);
    if (n.type === 'choice') for (const o of n.options) for (const k of [o.textKey, ...(o.previewKeys ?? [])]) pushTo(places, k, `${id}/${o.id}`);
  }
  const hits = (re: RegExp): string => {
    const ids = [...vi].filter(([, v]) => typeof v.value === 'string' && re.test(v.value)).flatMap(([k]) => places.get(k) ?? [k]);
    return ids.length ? `${ids.length} chỗ: ${ids.map(code).join(' ')}` : 'không chỗ nào';
  };
  out.push('', '### IV.2. Mười hai trường: đếm', '',
    '“12 trường” là 12 trường trong danh mục tuyển sinh đại học chính quy năm 2026 của ĐHQGHN. Số dòng thoại chỉ đếm câu hiện đúng tên người nói; câu đang ghi “???” hoặc “Nhóm học” không tính vào trường nào.');
  table('Trường', 'Nhân vật và số dòng thoại', 'Tên trường hiện thành chữ trên màn hình');
  for (const [id, name, re] of SCHOOLS) {
    const who = [...speakers.values()].filter((s) => s.school === id);
    row(`school.${id}`, name, `${who.reduce((a, s) => a + total(s.id), 0)} dòng.<br>${who.map((s) => `${T(s.nameKey)} ${total(s.id)} (${where(s.id)})`).join('<br>')}`, hits(re));
  }

  out.push('', '### IV.3. Dò chữ chạm tới người, nơi, việc có thật', '', 'Công cụ dò theo chữ trong toàn bộ chuỗi, kể cả giao diện. Dùng cùng danh sách viết tay ở mục 5.');
  table('Từ hoặc nhóm từ', 'Các chỗ xuất hiện');
  const TERMS: [string, string, RegExp][] = [
    ['hamic', 'HAMIC', /HAMIC/], ['kho_de', 'kho đề, bản demo của CLB', /kho đề|[Dd]emo/], ['truc', 'lịch trực, ca trực, sổ mượn phòng', /[Ll]ịch trực|[Cc]a trực|[Tt]rực nhật|[Ss]ổ mượn phòng/],
    ['t1', 'T1', /\bT1\b/], ['y1993', '1993', /1993/], ['y1995', '1995', /1995/], ['mat1092', 'MAT1092', /MAT1092/], ['tcc', 'Toán cao cấp', /[Tt]oán cao cấp/],
    ['gt', 'Giải tích (kể cả Giải tích 2, Giải tích I)', /Giải [Tt]ích/], ['ds', 'Đại số tuyến tính', /Đại [Ss]ố/], ['xs', 'Xác suất thống kê', /Xác [Ss]uất/],
    ['thi', 'thi lại, trượt môn, qua môn, ra trường, điểm số', /thi lại|thi nó|trượt ra|môn trượt|[Qq]ua môn|ra trường|điểm mười|Điểm cao|Điểm nào/], ['hoc_vet', 'học thuộc, chép mà không hiểu', /học thuộc|Chẳng hiểu gì/],
    ['ten_that', 'đường phố, trường ngoài ĐHQGHN', /Nguyễn Trãi|Bách khoa|HUST|HCMUS/],
  ];
  for (const [id, label, re] of TERMS) row(`term.${id}`, label, hits(re));

  /* --- 4. chiến đấu và vật phẩm --- */
  const other = (id: string, kind: string, text: string, key: string, extra = ''): void => row(id, kind, text, extra, key);
  out.push('', '## Phần V. Kỹ năng, địch, trùm, vật phẩm', '', 'Mọi con số trong mô tả là số đề xuất, chưa thử với người chơi.', '', '### V.1. Đấu sĩ và chiêu');
  table('Tên', 'Danh xưng, lối chơi hoặc mô tả chiêu', 'Ghi chú', 'Key');
  const fighters = list<Fighter>('content/combat/fighters.json', 'fighters');
  for (const f of fighters) {
    row(`fighter.${f.id}`, `**${T(f.nameKey)}**`, `${T(f.titleKey)}. ${T(f.roleKey)}.`, f.playable ? `chơi được, ${f.hp ?? '?'} máu` : 'chưa chơi được ở bản này', keyList([f.titleKey, f.roleKey]));
    for (const m of new Set(Object.values(f.moves ?? {}))) row(m, T(m), T(`${m}.desc`), `chiêu của ${T(f.nameKey)}`, keyList([m, `${m}.desc`]));
  }
  out.push('', '### V.2. Vật phẩm và nâng cấp');
  table('Tên', 'Mô tả và cái giá', 'Nhóm, tình trạng', 'Key');
  for (const u of list<Upgrade>('content/combat/upgrades.json', 'upgrades')) {
    row(u.id, T(u.nameKey), T(u.descKey) + (u.costKey ? `<br>Cái giá, hiện trước khi nhận: ${T(u.costKey)}` : ''), `${u.pools.map(code).join(' ')}; ${u.status === 'implemented' ? 'đã có trong bản này' : 'mới là ý tưởng'}${u.cursed ? '; món nguyền rủa' : ''}`, keyList([u.nameKey, u.descKey, u.costKey]));
  }
  out.push('', '### V.3. Địch, trùm, phối hợp, sân đấu và dòng nhắc mục tiêu');
  table('Loại', 'Nguyên văn', 'Ghi chú', 'Key');
  const kinds: [RegExp, string][] = [[/^enemy\./, 'tên địch'], [/^boss\./, 'tên trùm'], [/^reaction\./, 'tên phản ứng phối hợp'], [/^arena\./, 'tên sân Đối kháng'], [/^obj\.sim\./, 'dòng nhắc mục tiêu'], [/^room\.test\./, 'phòng thử kỹ thuật, không thuộc truyện']];
  for (const [k, v] of vi) {
    if (v.file.rel !== 'content/combat.json' || shown.has(k) && /^(up|move|fighter)\./.test(k) || rowIds.has(k)) continue;
    other(k, kinds.find(([re]) => re.test(k))?.[1] ?? 'chuỗi khác', T(k), code(k));
  }

  /* --- 5. phụ đề, tên, giao diện --- */
  const cueAt = new Map<string, string[]>();
  for (const [id, { node: n }] of graph.nodes) if ('stage' in n && n.stage?.cue) { const k = cueToSubtitleKey(n.stage.cue); if (k) pushTo(cueAt, k, id); }
  for (const i of interactions.values()) if (i.cue) { const k = cueToSubtitleKey(i.cue); if (k) pushTo(cueAt, k, i.id); }
  out.push('', '## Phần VI. Âm thanh và phụ đề âm thanh', '', 'Âm thanh do máy tổng hợp lúc chơi. Chưa thu giọng ai, và danh sách lồng tiếng đang rỗng.');
  table('Dùng ở', 'Phụ đề hiện trên màn hình');
  for (const [k, v] of vi) if (v.file.rel.startsWith('subtitles/')) row(k, (cueAt.get(k) ?? []).map(code).join(' ') || (v.file.rel === 'subtitles/sfx.json' ? 'trong trận hoặc giao diện' : 'chưa nơi nào dùng'), T(k));
  out.push('', '## Phần VII. Chuỗi giao diện, trợ năng và credit', '', 'Chữ trong ngoặc nhọn như `{name}` là chỗ máy điền vào lúc chơi.');
  table('Nhóm', 'Nguyên văn');
  for (const [k, v] of vi) if (v.file.rel === 'ui.json') row(k, k.split('.')[0] ?? '', T(k));
  for (const [k, v] of vi) if (v.file.rel === 'content/names.json') T(k);

  out.push('', '## Phần VIII. Danh mục hình ảnh', '', 'Hình trong game đều dựng bằng mã. Logo thật duy nhất là logo CLB Toán Tin HAMIC, ở màn Giới thiệu và cắt cảnh tuyệt kỹ; huy hiệu các đơn vị khác là hình tự vẽ. “chờ vẽ” là mới có mô tả.');
  table('Tình trạng', 'Tệp', 'Người làm', 'Giấy phép', 'Ghi chú');
  const ASSET: Record<string, string> = { usable_placeholder: 'hình tạm, dùng được', concept: 'phác thảo', prompt_pending: 'chờ vẽ' };
  for (const a of assets) row(`asset.${a.id}`, ASSET[a.status] ?? a.status, a.file ? code(a.file) : 'chưa có', a.author ?? '–', a.license, a.note ?? '');

  /* --- 6. chuỗi chưa ai dùng, ý kiến mồ côi, bảng đếm --- */
  const refs = new Set(collectContentRefs(repo.db).refs.map((r) => r.key));
  const storyKey = (rel: string): boolean => rel.startsWith('dialogue/') || rel.startsWith('content/story.');
  const orphans = new Set([...vi].filter(([k, v]) => storyKey(v.file.rel) && !refs.has(k)).map(([k]) => k));
  for (const i of checkStrings(repo.root).issues) if (i.key && /orphan/.test(i.rule)) orphans.add(i.key);
  const left = [...vi.keys()].filter((k) => !shown.has(k));
  out.push('', '## Phần IX. Bảng đếm và đối chiếu', '', '### IX.1. Chuỗi có trong gói ngôn ngữ nhưng không nội dung nào dùng', '');
  if (orphans.size === 0 && left.length === 0) out.push('Không có chuỗi nào.');
  else {
    table('Tệp', 'Nguyên văn');
    for (const k of [...new Set([...orphans, ...left])]) row(`orphan:${k}`, vi.get(k)?.file.path ?? '', T(k));
  }
  const lost = [...opinions].filter(([id]) => !keptIds.has(id));
  if (lost.length) {
    out.push('', '### Ý kiến CLB đã ghi cho mục nay không còn', '', 'Nội dung bị bỏ hoặc đổi ID. Giữ lại đây để không mất lời CLB.');
    out.push('', '| ID | Nội dung khi CLB xem | Trạng thái | Ý kiến CLB |', '|---|---|---|---|');
    // Ghép nội dung cũ vào một ô để lần chạy sau vẫn đọc lại được.
    for (const [id, o] of lost) out.push(`| ${code(id)} | ${o.body.replace(/(?<!\\)\|/g, '·').trim()} | ${o.status} | ${o.note} |`);
  }

  const hash = createHash('sha256');
  for (const [p, d] of Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1))) hash.update(p).update(JSON.stringify(d));
  for (const f of repo.locales) hash.update(f.path).update(f.raw.replace(/\r\n/g, '\n'));
  const contentHash = hash.digest('hex').slice(0, 12);
  const sum = (f: (s: ScopeStats) => number): number => stats.reduce((a, s) => a + f(s), 0);
  const badNodes = [...graph.nodes.values()].filter(({ node: n }) => 'textKey' in n && !vi.has(n.textKey)).length;
  out.push('', '### IX.2. Đếm', '', `Dấu phiên bản nội dung: ${code(contentHash)}. Khi ghi ý kiến, CLB chép kèm dấu này để biết đã xem bản nào.`, '',
    '| Phạm vi | Nút | Dòng thoại | Lời kể | Lựa chọn | Thao tác tay | Phòng | Nhiệm vụ | Key của phạm vi | Nút không tới được |', '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const s of stats) out.push(`| ${s.scope} | ${s.nodes} | ${s.lines} | ${s.narrates} | ${s.choices} | ${s.interacts} | ${s.rooms} | ${s.missions} | ${s.keys} | ${s.unreachable} |`);
  out.push(`| **Cộng** | ${sum((s) => s.nodes)} | ${sum((s) => s.lines)} | ${sum((s) => s.narrates)} | ${sum((s) => s.choices)} | ${sum((s) => s.interacts)} | ${sum((s) => s.rooms)} | ${sum((s) => s.missions)} | ${sum((s) => s.keys)} | ${sum((s) => s.unreachable)} |`, '',
    `- Tổng key tiếng Việt trong gói ngôn ngữ: ${vi.size}; đã chép vào hồ sơ này: ${shown.size}.`,
    `- Key không nơi nào dùng: ${orphans.size}.`, `- Nút trỏ tới key thiếu: ${badNodes}. Tham chiếu thiếu ở mọi loại nội dung: ${missing.size}${missing.size ? ` (${[...missing].map(code).join(' ')})` : ''}.`,
    `- Số hàng chờ duyệt trong Phần II tới Phần IX: ${rowIds.size}.`);

  return {
    markdown: out.join('\n'),
    stats: { scopes: stats, nodes: graph.nodes.size, spoken: sum((s) => s.lines), keys: vi.size, rows: rowIds.size, orphans: [...orphans], missing: [...missing], contentHash, keptOpinions: keptIds.size, lostOpinions: lost.length },
  };
}

/** Thay phần giữa hai mốc; phần viết tay ngoài mốc giữ nguyên từng ký tự. */
export function splice(report: string, generated: string): string {
  const start = report.indexOf(BEGIN);
  const stop = report.indexOf(END);
  if (start < 0 || stop < start) throw new Error(`report must contain ${BEGIN} followed by ${END}`);
  return `${report.slice(0, start + BEGIN.length)}\n\n${generated}\n\n${report.slice(stop)}`;
}
