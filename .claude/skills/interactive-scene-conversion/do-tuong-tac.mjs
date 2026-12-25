/**
 * Đo tỷ lệ chữ/tương tác của content/story (bible §10).
 * Dùng: node .claude/skills/interactive-scene-conversion/do-tuong-tac.mjs [scope...] [--chuoi 12]
 * Chạy từ gốc dự án. Chỉ đọc, không ghi. Thoát 1 khi có scope vượt ngưỡng.
 *
 * chữ = line + narrate; tương tác = room + interact + choice.
 * Chuỗi = số nút chữ nhiều nhất trên một đường đi giữa hai lần người chơi được làm gì đó. Tính riêng cho từng
 * đồng đội ($companion = không ai, quang, linh, son, dat) rồi lấy số lớn nhất. Điều kiện khác (cờ, chứng cứ) không
 * giải được từ đồ thị nên coi như có thể đúng: số in ra là cận trên.
 */
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const at = args.indexOf('--chuoi');
const maxRun = at >= 0 ? Number(args.splice(at, 2)[1]) : 12;
const MAX_RATIO = 7;
const scopes = args.length ? args : ['pro', 'a', 'a1', 'a2', 'b', 'b1', 'b2', 'c', 'c1', 'c2'];
const TEXT = new Set(['line', 'narrate']);
const ACT = new Set(['room', 'interact', 'choice']);
const STOP = new Set([...ACT, 'reward', 'resume', 'ending']);
const COMPANIONS = [null, 'quang', 'linh', 'son', 'dat'];

const nextOf = (n) => [n.next, n.else, ...(n.cases ?? []).map((c) => c.next)].filter(Boolean);
/** true / false khi điều kiện chỉ phụ thuộc $companion, undefined khi không biết. */
function holds(c, who) {
  if (!c) return true;
  if (c.eq) return c.eq[0] === '$companion' ? c.eq[1] === who : undefined;
  if (c.not) { const v = holds(c.not, who); return v === undefined ? undefined : !v; }
  const list = (c.all ?? c.any ?? []).map((x) => holds(x, who));
  if (c.all) return list.includes(false) ? false : list.includes(undefined) ? undefined : true;
  if (c.any) return list.includes(true) ? true : list.includes(undefined) ? undefined : false;
  return undefined;
}

let bad = 0;
for (const s of scopes) {
  const { nodes } = JSON.parse(readFileSync(`content/story/${s}.json`, 'utf8'));
  const by = new Map(nodes.map((n) => [n.id, n]));
  const count = (set) => nodes.filter((n) => set.has(n.type)).length;
  const worst = new Map();
  for (const who of COMPANIONS) {
    const memo = new Map();
    const run = (id) => {
      const n = by.get(id);
      if (!n || STOP.has(n.type)) return 0;
      if (!memo.has(id)) {
        memo.set(id, 0); // chặn vòng
        memo.set(id, (TEXT.has(n.type) && holds(n.cond, who) !== false ? 1 : 0) + Math.max(0, ...nextOf(n).map(run)));
      }
      return memo.get(id);
    };
    for (const n of nodes) worst.set(n.id, Math.max(worst.get(n.id) ?? 0, run(n.id)));
  }
  // Chỉ in đầu chuỗi: bỏ nút được một nút không-dừng khác dẫn tới, tránh in một chuỗi nhiều lần
  const inner = new Set(nodes.filter((n) => !STOP.has(n.type)).flatMap(nextOf));
  const long = nodes.filter((n) => !inner.has(n.id) && worst.get(n.id) > maxRun).map((n) => `${n.id} (${worst.get(n.id)})`);
  const ratio = count(TEXT) / count(ACT);
  const fail = ratio > MAX_RATIO || long.length > 0;
  if (fail) bad++;
  console.log(`${s.padEnd(4)} chữ ${count(TEXT)} | tương tác ${count(ACT)} | tỷ lệ ${ratio.toFixed(2)} | chuỗi dài nhất ${Math.max(...worst.values())} | > ${maxRun}: ${long.join(', ') || 'không'}${fail ? '  <-- xem lại' : ''}`);
}
process.exitCode = bad ? 1 : 0;
