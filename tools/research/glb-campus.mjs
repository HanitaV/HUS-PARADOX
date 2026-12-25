// Đọc một tệp GLB như DỮ LIỆU (không cần thư viện, không chạy mã nào trong kho nguồn).
//
//   node tools/research/glb-campus.mjs <tệp.glb> summary            → bảng hộp bao theo nhóm
//   node tools/research/glb-campus.mjs <tệp.glb> nodes [regex]      → tên node khớp regex + hộp bao
//   node tools/research/glb-campus.mjs <tệp.glb> render <ra.png> <x,y,z mắt> <x,y,z nhìn> [regex bỏ qua]
//   node tools/research/glb-campus.mjs <tệp.glb> ortho <ra.png> <south|north|west|east|top> <regex lấy> [px/đơn vị] [bong]
//     mặt đứng chiếu thẳng; "south" = đứng phía phố nhìn vào trường, "north" = đứng trong sân nhìn ra phố,
//     "west" = đứng phía USSH nhìn sang T5; "bong" = chỉ tô bóng dáng đen trên nền sáng.
import { readFileSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const [file, mode = "summary", ...rest] = process.argv.slice(2);
if (!file) throw new Error("Thiếu đường dẫn GLB");
const buf = readFileSync(file);
if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error("Không phải GLB");
let json, bin;
for (let o = 12; o < buf.length; ) {
  const len = buf.readUInt32LE(o), type = buf.readUInt32LE(o + 4);
  const body = buf.subarray(o + 8, o + 8 + len);
  if (type === 0x4e4f534a) json = JSON.parse(body.toString("utf8"));
  else if (type === 0x004e4942) bin = body;
  o += 8 + len;
}

const mul = (a, b) => {
  const r = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) r[c * 4 + i] += a[k * 4 + i] * b[c * 4 + k];
  return r;
};
const local = (n) => {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [sx, sy, sz] = n.scale ?? [1, 1, 1], t = n.translation ?? [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    t[0], t[1], t[2], 1];
};
const apply = (m, p) => [0, 1, 2].map((i) => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]);

const items = [];
const walk = (i, parent, path) => {
  const n = json.nodes[i], m = mul(parent, local(n)), p = [...path, n.name ?? `#${i}`];
  if (n.mesh !== undefined) items.push({ name: p.join("/"), extras: n.extras ?? {}, m, mesh: json.meshes[n.mesh] });
  for (const c of n.children ?? []) walk(c, m, p);
};
const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
for (const r of json.scenes[json.scene ?? 0].nodes) walk(r, I, []);

const boxOf = (it) => {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const pr of it.mesh.primitives) {
    const a = json.accessors[pr.attributes.POSITION];
    for (let k = 0; k < 8; k++) {
      const q = apply(it.m, [0, 1, 2].map((d) => ((k >> d) & 1 ? a.max[d] : a.min[d])));
      for (let d = 0; d < 3; d++) { lo[d] = Math.min(lo[d], q[d]); hi[d] = Math.max(hi[d], q[d]); }
    }
  }
  return [lo, hi];
};
const f = (v) => v.toFixed(1).padStart(8);
const print = (name, n, [lo, hi]) =>
  console.log(name.padEnd(34), String(n).padStart(5), "x", f(lo[0]), f(hi[0]), " y", f(lo[1]), f(hi[1]), " z", f(lo[2]), f(hi[2]),
    "  R×C×S", f(hi[0] - lo[0]), f(hi[1] - lo[1]), f(hi[2] - lo[2]));

if (mode === "summary") {
  console.log("generator:", json.asset?.generator, "| copyright:", json.asset?.copyright ?? "(không ghi)", "| extensions:", json.extensionsUsed ?? []);
  console.log("nodes", json.nodes.length, "meshes", json.meshes.length, "materials", json.materials?.length, "textures", json.textures?.length ?? 0);
  const g = new Map();
  for (const it of items) {
    const key = it.extras.building_id ?? it.extras.group ?? it.name.split("/")[0].replace(/[_\d.-]+$/, "");
    const b = boxOf(it), e = g.get(key) ?? { n: 0, b };
    e.n++; e.b = [e.b[0].map((v, d) => Math.min(v, b[0][d])), e.b[1].map((v, d) => Math.max(v, b[1][d]))];
    g.set(key, e);
  }
  for (const [k, e] of [...g].sort()) print(k, e.n, e.b);
} else if (mode === "nodes") {
  const re = new RegExp(rest[0] ?? ".");
  for (const it of items) if (re.test(it.name)) print(it.name, JSON.stringify(it.extras), boxOf(it));
} else if (mode === "render" || mode === "ortho") {
  const ortho = mode === "ortho", out = rest[0];
  let eye, at, skip, take, ppu = 4, shadow = false, W = 1200, H = 700;
  if (ortho) {
    take = new RegExp(rest[2]); ppu = Number(rest[3] ?? 4); shadow = rest[4] === "bong";
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const it of items) if (take.test(it.name)) { const b = boxOf(it); for (let d = 0; d < 3; d++) { lo[d] = Math.min(lo[d], b[0][d]); hi[d] = Math.max(hi[d], b[1][d]); } }
    at = lo.map((v, d) => (v + hi[d]) / 2);
    const dir = { south: [0, 0, 1], north: [0, 0, -1], west: [-1, 0, 0], east: [1, 0, 0], top: [0, 1, 0] }[rest[1]];
    eye = at.map((v, d) => v + dir[d] * 500);
    const wide = dir[0] ? hi[2] - lo[2] : hi[0] - lo[0], tall = dir[1] ? hi[2] - lo[2] : hi[1] - lo[1];
    W = Math.ceil((wide + 8) * ppu); H = Math.ceil((tall + 8) * ppu);
  } else { eye = rest[1].split(",").map(Number); at = rest[2].split(",").map(Number); skip = rest[3]; }
  const img = new Uint8Array(W * H * 3).fill(205), zb = new Float32Array(W * H).fill(1e9);
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  const F = norm(sub(at, eye)), R = norm(cross(F, Math.abs(F[1]) > 0.99 ? [0, 0, -1] : [0, 1, 0])), U = cross(R, F), foc = 900;
  const read = (idx) => {
    const a = json.accessors[idx], v = json.bufferViews[a.bufferView];
    const nc = { SCALAR: 1, VEC3: 3 }[a.type], sz = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 }[a.componentType];
    const base = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), st = v.byteStride ?? nc * sz, res = [];
    for (let i = 0; i < a.count; i++) for (let c = 0; c < nc; c++) {
      const o = base + i * st + c * sz;
      res.push(a.componentType === 5126 ? bin.readFloatLE(o) : a.componentType === 5125 ? bin.readUInt32LE(o) : a.componentType === 5123 ? bin.readUInt16LE(o) : bin[o]);
    }
    return res;
  };
  for (const it of items) {
    if ((skip && new RegExp(skip).test(it.name)) || (take && !take.test(it.name))) continue;
    for (const pr of it.mesh.primitives) {
      const pos = read(pr.attributes.POSITION), ix = pr.indices === undefined ? null : read(pr.indices);
      const col = (json.materials?.[pr.material]?.pbrMetallicRoughness?.baseColorFactor ?? [0.7, 0.7, 0.7]).slice(0, 3).map((c) => 255 * c ** (1 / 2.2));
      const vs = [];
      for (let i = 0; i < pos.length; i += 3) vs.push(apply(it.m, pos.slice(i, i + 3)));
      const cnt = ix ? ix.length : vs.length;
      for (let i = 0; i + 2 < cnt; i += 3) {
        const t = [0, 1, 2].map((k) => vs[ix ? ix[i + k] : i + k]);
        const nrm = norm(cross(sub(t[1], t[0]), sub(t[2], t[0]))), sh = 0.55 + 0.45 * Math.abs(dot(nrm, norm([0.4, 0.8, 0.5])));
        const s = t.map((p) => { const d = sub(p, eye), z = dot(d, F); const k = ortho ? ppu : foc / z; return [W / 2 + k * dot(d, R), H / 2 - k * dot(d, U), z]; });
        if (s.some((p) => p[2] < 1)) continue;
        const area = (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[1][1] - s[0][1]) * (s[2][0] - s[0][0]);
        if (!area) continue;
        const x0 = Math.max(0, Math.floor(Math.min(...s.map((p) => p[0])))), x1 = Math.min(W - 1, Math.ceil(Math.max(...s.map((p) => p[0]))));
        const y0 = Math.max(0, Math.floor(Math.min(...s.map((p) => p[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...s.map((p) => p[1]))));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const b1 = ((x - s[0][0]) * (s[2][1] - s[0][1]) - (y - s[0][1]) * (s[2][0] - s[0][0])) / area;
          const b2 = ((s[1][0] - s[0][0]) * (y - s[0][1]) - (s[1][1] - s[0][1]) * (x - s[0][0])) / area;
          if (b1 < 0 || b2 < 0 || b1 + b2 > 1) continue;
          const z = 1 / ((1 - b1 - b2) / s[0][2] + b1 / s[1][2] + b2 / s[2][2]), o = y * W + x;
          if (z < zb[o]) { zb[o] = z; for (let c = 0; c < 3; c++) img[o * 3 + c] = shadow ? 30 : col[c] * sh; }
        }
      }
    }
  }
  const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const chunk = (type, data) => {
    const b = Buffer.concat([Buffer.from(type), data]), len = Buffer.alloc(4), crc = Buffer.alloc(4);
    let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8);
    len.writeUInt32BE(data.length); crc.writeUInt32BE((c ^ 0xffffffff) >>> 0);
    return Buffer.concat([len, b, crc]);
  };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(W, 0); hd.writeUInt32BE(H, 4); hd[8] = 8; hd[9] = 2;
  const raw = Buffer.alloc(H * (W * 3 + 1));
  for (let y = 0; y < H; y++) Buffer.from(img.buffer, y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1);
  writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", hd), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
