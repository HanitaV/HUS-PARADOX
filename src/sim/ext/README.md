# Mở rộng sim mà không sửa lõi

Mỗi tệp trong thư mục này tự đăng ký khi được `index.ts` import. Muốn làm thật một phần đang là stub: thay nội dung tệp đó và tệp dữ liệu tương ứng. Thêm tệp mới thì thêm một dòng import vào `index.ts`.

| Việc | Code | Dữ liệu |
|---|---|---|
| protect, hold / escort / sort | `objectives.ts` / `escort.ts` / `sort.ts` | `RoomSpec.objective` + `content/combat/objectives.json` |
| Vật đặt theo cờ truyện | `room_props.ts` | bảng trong tệp |
| hang_phu, mau_lap, mini.* | `enemies.ts` | `content/combat/enemies_ext.json` |
| Quái của khu rộng, theo môn | `beasts_*.ts` (đồ chung: `beasts_common.ts`) | `content/combat/enemies_bestiary.json`, `docs/design/bestiary.md` |
| Trùm + gimmick | `boss_gt.ts`, `boss_ds.ts`, `boss_xs.ts` | `content/combat/boss_<mon>.json` |
| Trùm cuối (tier `summit`, phase 1–4 đếm qua hai phòng) | `boss_tcc.ts`, `tcc_math.ts`; bot `../bot_tcc.ts` | `content/combat/boss_tcc.json` |
| Nâng cấp | `upgrades.ts` | `content/combat/upgrades.json` |

Mọi tệp `content/combat/*.json` có khóa `moves`, `objects`, `enemies` đều được gộp (trùng ID là lỗi). Kiểu đầy đủ: `../types.ts`, chữ ký hook: `registry.ts`.

## Luật bắt buộc

1. **Tất định.** Cấm `Math.random/sin/cos/sqrt/pow/atan2`, `Date`, `performance`, `**`. Dùng `w.rand()`, `w.randInt(n)`, và `dsqrt`, `unit`, `turnSin`, `approach`, `clamp` trong `../math.ts`. Có test quét mã nguồn.
2. **Trạng thái nằm trong state**, không ở biến module hay closure: `e.data`, `d` (objective/gimmick), `w.team(i).data`. Chỉ số, chuỗi, bool, null, mảng, object thuần; tham chiếu thực thể bằng **id** rồi `w.ent(id)`. Sai luật này thì replay lệch hash.
3. **Đòn sẽ trúng phải báo trước.** Chiêu địch có `signal` và `startup >= 24` (validator chặn). Vùng nguy hiểm dùng `w.hazard`. Không dùng RNG để ép trúng.
4. Số liệu ở JSON (`params`), đọc qua `w.d.enemies[e.defId].params`. Không chuỗi hiển thị trong code. Cue mới phải thêm vào `cues.json`.

## Thứ tự một tick

khung chiêu/choáng → Tag, đấu sĩ, `tick` nâng cấp → `tick` địch/trùm → `tick` gimmick → di chuyển → hazard → gom đòn → áp dụng đồng loạt → KO → đợt địch → tương tác → `objective.tick` → kết quả. Trong hitstop, chỉ input, đồng hồ, hồi Tag/Assist và objective chạy.

## `World` (`w`) hay dùng

- Tìm: `w.player()`, `w.nearestFoe(e)`, `w.foes(team)`, `w.ent(id)`, `w.objects(team, defId)`, `w.groundBelow(x, y)`, `w.standAt(x)`, `w.s.room` (`w,h,floor,solids,platforms,obj,gimmick`), `w.flags` (cờ truyện), `w.spec` (RoomSpec).
- Tạo: `w.spawn(objectId, team, cx, feet, opts)`, `w.spawnEnemy(defId, cx, feet)`, `w.blank(...)` rồi `w.s.ents.push(e)` cho prop tự chế. Prop đội 0 có `hp > 0` thì địch đánh được, mất `rules.protect.perHit` mỗi đòn.
- Đánh: `w.startMove(e, moveId)`; `startAttack(w, e, slot)` (tính cả hồi); `w.hazard({...})`; `w.hitArea(rect, team, hit, {moveId})`.
- Khác: `w.cue`, `w.shake`, `w.setStatus(e, 'root' | 'float' | 'corrode' | ..., ticks)`, `w.events.push({type:'phase', ...})`.
- Địa hình đổi được lúc chạy: sửa `w.s.room.solids/platforms` (nằm trong state, vào hash, snapshot trả bản sao).
- `e.layer` 0/1 cho phòng twin: chỉ đánh trúng và đẩy nhau khi cùng lớp; snapshot tự gắn `Layer2`.

## Ví dụ

```ts
// Địch: não có sẵn + một đòn vùng
registerEnemy('enemy.mau_lap', {
  tick(w, e) {
    meleeBrain(w, e);                       // từ '../enemies'; hoverBrain cho địch bay
    if ((e.cds['zone'] ?? 0) > 0) return;
    e.cds['zone'] = 200;                    // e.cds tự giảm mỗi tick
    const t = w.nearestFoe(e);
    if (t) w.hazard({ shape: 'circle', x: cxOf(t), y: feetOf(t), r: 30, warn: 50, live: 6, signal: 'sig.zone', src: e,
      hit: { damage: 50, hitstun: 18, kb: [2, 3] } });
  },
});

// XS: xác suất hiển thị, quyết định NGAY lúc tạo; vùng trúng đổi sang sig.certain khi còn certainAt tick, vùng hụt tự tắt
w.hazard({ x, y, w: 60, h: 40, warn: 80, live: 5, signal: 'sig.probable', probability: 0.4, willHit: w.rand() < 0.4, certainAt: 30, src: e, hit });

// Trùm hai pha. Mặc định: skirmish xong ở params.retreatAt máu, final xong khi hết máu.
registerBoss('boss.gt', {
  init(w, e) { e.data['phase'] = 1; },
  tick(w, e) {
    if (w.spec.boss?.tier === 'final' && e.data['phase'] === 1 && e.hp <= e.maxHp / 2) {
      e.data['phase'] = 2;
      w.events.push({ type: 'phase', tick: w.s.tick, bossId: e.defId, phase: 2 });
    }
  },
});

// Gimmick: giữ chiến thắng lại tới khi làm xong việc riêng của tuyến
registerGimmick('g.a2.roller_partition', {
  init(_w, _boss, d) { d['cut'] = 0; },
  tick(w, boss, d) { /* đọc người chơi, tăng d['cut'] */ },
  gate: (_w, _b, d, outcome) => (d['cut'] >= 3 ? outcome : null),
  view: (_w, _b, d) => ({ progress: d['cut'], goal: 3 }),
});

// Mục tiêu: trả outcome để kết thúc phòng
registerObjective('hold', {
  init(_w, _spec, d) { d['t'] = 0; },
  tick(w, spec, d) { if (inZone(w)) d['t']++; return d['t'] >= spec.seconds * 60 ? 'win' : null; },
  view: (_w, spec, d) => ({ progress: Math.floor(d['t'] / 60), goal: spec.seconds, labelKey: spec.labelKey }),
});

// Nâng cấp: chỉ đổi chỉ số thì khai "mods" trong JSON, khỏi code. Có hành vi thì thêm hook:
registerUpgrade('up.x', { onParry(w, team) { w.addEnergy(team, 10); } });
```

Lưu ý: `tick` của địch không chạy khi đang choáng hoặc đang ra chiêu; cần chạy cả lúc ra chiêu thì đặt `alwaysTick: true` (xem `enemy.vi_phan`). Hazard có `src` tự tắt khi kẻ tạo bị hạ. Trùm `heavy: true` không bị hitstun nhưng vẫn choáng khi bị đỡ đúng lúc, trừ khi `parryImmune`. Chiêu đấu sĩ mới: `registerMoveSpecial` (`../fighters`), phản ứng mới: thêm vào `reactions.json` và `registerReactionEffect` (`../reactions`).

Test: `npx vitest run tests/sim`. `tests/sim/rooms.test.ts` cho bot chơi mọi RoomSpec tới khi kết thúc; bot ở `../bot.ts`. Mục tiêu hoặc gimmick mới cần thao tác riêng thì dạy bot thêm ở đó.

## Đại số tuyến tính: quy ước snapshot cho renderer

Trục luôn có dấu hình VÀ màu. Dấu nằm ở đuôi `state`: `axis:h` (ngang), `axis:v` (dọc), `axis:d` (chéo); màu ở `colorKey`: `c.axis.h|v|d`.

| defId | state | Nghĩa |
|---|---|---|
| `prop.ds.axis_mark` | `axis:none`, `axis:<t>` | dấu trục trùm đang dùng, lơ lửng trên đầu trùm |
| `prop.ds.part` | `axis:<t>`, `home:axis:<t>` | A1: phần còn phải đẩy / đã về đúng cơ sở. Cờ `Layer2` = phòng thứ hai |
| `prop.ds.base` | `axis:<t>` | A1: cơ sở đích, dùng chung cho cả hai phòng |
| `prop.ds.node` | `lit:`, `off:`, `cut:`, `lock:` + `axis:<t>` | B2: đang chiếu / tắt / đã vô hiệu / khóa vì đánh nhầm. Nút sai = `lit` có trục khác `axis_mark` |
| `prop.ds.phantom` | `phantom` | B2: bản sao giả. Vẽ hình trùm bằng `c.boss.ds.phantom` và KHÔNG vẽ bóng dưới chân |
| `prop.ds.screen` | `idle` | A1: màn của Mộc, chặn đòn vùng cho người đứng trong khung |
| `prop.ds.lens` | `idle` | kính đổi trục, có mục trong `interacts` (`ix.sim.ds.lens`) |
| `prop.ds.entry` | `idle` | chỗ người dự bị sẽ vào khi Tag lúc bị ép |

Trạng thái riêng của trùm: `cast:sweep`, `cast:project`, `cast:aim`, `open` (đứng hở), `phase`. Trục sáng là telegraph `line`, style `pulse`; chỗ nền sẽ trượt tới là `rect`, `sig.safe`, `pulse`; khối sắp bị ép là `rect`, `sig.zone`, `hatch`.

## Mục tiêu, vật theo cờ, nâng cấp: quy ước

- **protect**: vật ở giữa phòng. Địch nhắm vật; đánh trúng địch thì nó quay sang người chơi một lúc. Đứng che và đỡ thì vật không mất máu. Vật trúng xong có `mercy` tick không mất máu tiếp.
- **hold**: `seconds` là **TỔNG** thời gian đứng trong vùng sáng, cộng cho mọi vùng, không phải mỗi vùng. Rời vùng thì ngừng tích, không tụt. Vùng kế báo trước 90 tick.
- **hold có người đi theo**: `hold` + `noKillWin` + template `bridge` hoặc `vertical` thì có `npc.nguoi_di_theo`, chỉ bước khi có người giữ vùng. Contract chưa có trường riêng nên suy từ ba điều kiện này.
- **escort**: xe tự lăn, có người kèm thì đủ tốc. `lanes: 2` có hai xe hai tầng; Tag hoặc Assist cạnh xe để bạn đồng hành ở lại đẩy. Đi một mình vẫn thắng được.
- **sort**: đẩy hoặc đánh vật vào vùng cùng dấu. Đánh vật không tính là gây sát thương. `twin`: vật ở hai lớp, Tag đổi lớp; chỉ khi không còn bạn đồng hành mới có `prop.layer_door`.
- **defeat + noKillWin**: chưa đánh ai thì địch tự bỏ đi sau 900 tick.
- **Vật theo cờ**: thêm dòng `{ enemy, flag, object }` vào `room_props.ts`. Hiện có `pro.folded` + phòng có `enemy.tia_quet` thì đặt `prop.fold`.
- Dấu nhận biết từng thực thể: `e.data.signal` (snapshot ưu tiên hơn signal của object).
- **Nâng cấp**: dữ liệu riêng ở `w.team(i).data[id]`. Sát thương tự sinh dùng `moveId` bắt đầu bằng `up.` để không tự kích lại. Hook `absorb` chạy sau khi đã xét né và đỡ, trả `true` là nuốt đòn. Món phạt Tag phải kiểm `needsTag(w)`.

## Khu rộng (`RoomSpec.zone`)

Code ở `../zone/`: `assemble.ts` (ghép), `runtime.ts` (chạy), `nav.ts` + `check.ts` (kiểm tra đi tới được), bot ở `../bot_zone.ts`. Dữ liệu: `content/zones/chunks.*.json` (mảnh), `content/zones/<tuyến>.json` (khu). Mọi khu phải qua `npm run check:zones`.

- Bố cục chỉ phụ thuộc `ZoneEntry.layoutSeed` (và cờ của mảnh có `needFlag`, vốn chỉ thay mảnh tại chỗ). Hình học trong `s.room` là cửa sổ 3×3 ô quanh người chơi; địch ngoài ô hoạt động ngủ trong `s.room.zone.asleep`.
- Mảnh chỉ khai phần ruột. Máy tự thêm tường, trần, ống leo, đáy hố và bịt lối thừa.
- Nút: `needFlag` thiếu = khóa, `hideFlag` có = đã xong. Bấm cửa mở thì phòng kết thúc với `outcome` của nút, `reason: 'interact'`.

Snapshot (mọi vật là kind `prop`, team -1; nghĩa nằm ở `state`, không ở `defId`):

| defId | state | Tương tác |
|---|---|---|
| `prop.exit` | `door:open`, `door:locked`, `door:done` | `zone.door.<nút>`; khóa thì `InteractView.locked` và `promptKey` là lý do; xong thì không có nút bấm |
| `prop.layer_door` | `portal:open`, `portal:shut` | `zone.shortcut.<nút>.cut` hoặc `.entry` |
| `prop.dau_day` | `crank:off`, `crank:on` | `zone.crank.<ô>:<i>.<slot>`; kệ cuốn chỉ là `solid` co lại |
| `prop.bo_noi_am` / `prop.ba_tam_the` / `prop.to_nhap` | `pickup:<itemId>` | dụng cụ / nâng cấp / trang nháp. `zone.pickup.<slot>`, riêng trang nháp tự nhặt khi chạm |
| `prop.bang_lop` | `sign:<l\|r\|u\|d>:<vai>` | không |
| `prop.xs.ghe_trong` (slot `prop`, tag `rest`) | `rest:new`, `rest:used`, `rest:broken` | `zone.rest.<ô>` |
| `prop.ong_cap` | `tube:open`, `tube:shut` | `zone.tube.<ô>.<slot>`; một miệng lẻ là cảnh vật |
| `prop.c.cho_doi` | `wait:idle`, `wait:filling`, `wait:held` | đứng yên trong chỗ đợi |

### Địa hình có cơ chế (`../zone/terrain.ts`, `content/combat/terrain.json`)

`terrain.json` nối tag của slot `hazard`/`prop` với một cơ chế và tham số; `ChunkSlot.params`, `w`, `h`, `link` ghi đè. Tag chỉ để nhìn thì thêm vào `scenery`. Tag hazard không có ở cả hai chỗ là lỗi của `check-zones`.

| Cơ chế | state | Nghĩa |
|---|---|---|
| ngăn kéo, ghế gập | `fold:down`, `fold:warn`, `fold:up` | `up` là nền đã mất khỏi `room.platforms` |
| lưới rung | `tremor:off`, `tremor:warn`, `tremor:on` | `on` hất người đứng trên |
| quạt gió | `wind:off`, `wind:warn`, `wind:on` | đẩy theo hướng trong tag |
| băng chuyền | `belt:on` | kéo liên tục, vẫn đi ngược được |
| đèn | `lamp:on`, `lamp:warn`, `lamp:off`, `lamp:broken` | hàng đèn 1/2/3 thiếu cái nào thì cái đó `broken`, tối hẳn |
| vùng tối | `dark:on` | địch ở xa không thấy người đứng trong tối |

`meter` 0..1 là tiến độ nhịp hiện tại. Lúc `warn` thực thể có `signal: 'sig.zone'` và telegraph style `pulse`: đó là nhịp địa hình, không phải đòn đánh.

### Tinh nhuệ, ghế nghỉ, bình trà, bản lưu

- **Tinh nhuệ**: `EntityView.elite: true` và cờ `Armored`. `state` giữ nguyên quy ước địch thường vì renderer chọn dáng theo `state`. Mỗi khu 1–2 con, cộng `zoneElites` của mức khó. Gục thì rơi đồ xuống đất; `taken` có `elite.<ô>` nên không rơi lần hai. Ở mức có `press.elite` thì phòng thường cũng có tinh nhuệ, không rơi đồ.
- **Ghế nghỉ**: ngồi một lần mỗi ghế mỗi vòng (`taken: rest.<ô>`): đầy bình, đỡ bạn đã gục dậy. Rơi hố trong cùng ô thì về ghế.
- **Bình trà**: `SimConfig.flask` là số lượt tối đa. Mười sáu bit nút đã dùng hết nên uống là **giữ Down + `ToolBtn.Tool`** (chiêu `move.flask`). Bị đánh dở thì không mất lượt. Không có bình thì Down + Tool là dụng cụ như thường. `SimSnapshot.flask = { left, max }`. Vào quầy hoặc ghế nghỉ thì đầy lại.
- **ZoneEntry** mang thêm `party` (máu, máu xám), `energy`, `toolCd`, `flask`, `rest`, `at`. Người đã gục vào lại với 20% máu.
- **`SimSnapshot.zoneSave`**: `ZoneEntry` để lưu giữa chừng. Làm mới mỗi 60 tick và khi đổi ô; tham chiếu chỉ đổi khi có bản mới, nên so `!==` là biết lúc nào cần ghi. Truyền lại nguyên vẹn thì đứng đúng chỗ cũ.

### Trường tùy chọn của khu

`ZoneSpec.chunkPrefix` (chỉ dùng mảnh có tiền tố này), `bias` (`up`, `down`, `flat`), `gentle` (bậc ống leo ≤ 28 px; mức `easy` luôn vậy), `ZoneNode.calm` (không sinh địch), outcome `leave.<id>` đi như `door.*`/`exit.*`. `prompts.restKey`, `tubeKey` đổi lời nhắc.

`check-zones` còn liệt kê **nhịp**: quá 3 ô `path` liền cùng một mảnh, hoặc quá 6 ô đường chính không có chỗ nghỉ/phần thưởng. Mặc định chỉ nhắc; `--strict-rhythm` thì thành lỗi.

`SimSnapshot.zone` (`ZoneMapView`) cho bản đồ: chỉ hiện tên ô khi `seen`; ô có `locked`, `cleared`, `done`. `SimSnapshot.tools` là hai ô dụng cụ (`cd`, `cdMax`, `selected`).
Sự kiện `pickup`: `itemId` (`tool.*`, `up.*`, `currency`), `amount`, `slotId`, `dropped` (dụng cụ bị đổi ra đất).
`SimResult.zone` và `.tools` có cả khi thua. Lần sau truyền lại nguyên `ZoneEntry`; vòng lặp mới thì đổi `layoutSeed`, chỉ giữ `shortcuts` và tăng `loop`.
Nút bấm mới: `ToolBtn.Tool` (1<<14), `ToolBtn.ToolSwap` (1<<15), tách khỏi `Btn`.

## Dụng cụ (`tools.ts`)

Chiêu ở `content/combat/tool_moves.json`, `special: 'tool.*'` đăng ký trong `tools.ts`. Duel không nhận dụng cụ. Cả 16 dụng cụ đều dùng được; cờ `disabled` vẫn còn nghĩa (không rơi, `createSim` từ chối) cho dụng cụ thêm sau.

- **Cộng hưởng**: `ToolSpec.resonance = { need, descKey, params }` trong `tools.json`. Đủ `need` nâng cấp cùng nhóm môn thì `params` ghi đè số gốc. Code đọc số qua `toolPar(w, toolId, key)` (`../ext/tool_data.ts`), đừng đọc thẳng `params`. HUD: `tools.slots[].resonant`.
- **Băng trắng**: `tools.slots[].loaded` là đang giữ một đòn, bấm lại thì phát.
- Dụng cụ cần bám vào mọi cú trúng thì đăng ký `hitHooks`; cần bắt đòn đang tới thì `catchHooks` (`registry.ts`).
- Vật do dụng cụ sinh ra: `obj.tool.steam`, `compass`, `chair`, `lead`, `tape`, `reel`. Nền tạm của ghế nằm ở `s.room.extra`.

## Mức độ khó (`../difficulty.ts`)

`SimConfig.difficulty` → `withDifficulty` suy ra một `Defs` riêng từ `content/combat/difficulty.json`. Đó là chỗ duy nhất áp hệ số: đừng đọc mức khó ở nơi khác. `normal` trả đúng `Defs` gốc nên phải giữ mọi hệ số của nó bằng 1.

- Tham số tên kết thúc bằng `Warn` và ≥ 24 được coi là tick báo trước và bị nhân `warn`, sàn 24. Trùm mới nên theo cách đặt tên này. Đừng đặt thời gian báo trước ở tên khác.
- `params.<trùm>.extra = 1` bật biến thể sớm: GT dùng bài pha 2 ngay lần chạm trán (dưới 80% máu), DS thêm một đường chéo, XS thêm một loạt mẫu.
- Duel: chỉ khối `ai` có tác dụng (`w.ai`), `paradox` tính như `hard`.
- `press` (chỉ `hard`, `paradox`): `elite` tinh nhuệ mỗi đợt, `extra` địch thường thêm vào mỗi đợt (không thêm ở phòng `noKillWin`), `tempo` nhân thời gian nghỉ giữa hai đòn, `chain` ra hai đòn liền, `flank` hiện ra hai phía, `guardExit` khóa cửa phòng `reach` tới khi sạch địch (`prop.exit` có state `door:locked`/`door:open`; bỏ qua phòng `noKillWin`).
- `zoneElites`, `restKeep`: tinh nhuệ thêm và phần ghế nghỉ còn dùng được trong khu.
- `doorGuards`: số địch canh mỗi cửa truyện còn mở (nút `landmark`, `exit`; trừ quầy, ô `calm` và `leave.*`). Còn kẻ canh trong ô thì `prop.exit` là `door:locked`, nút có `locked` và `promptKey: 'obj.sim.guarded'`. Hạ hết thì `taken` có `guard.<ô>`, không canh lại trong vòng đó.
- `app.flask`, `app.keepCurrency`: `withDifficulty` không dùng. App đọc qua `difficultyFile(db)` rồi truyền `SimConfig.flask`.

## Năm đại diện khoa: quy ước snapshot

| Thực thể | state / meter | Nghĩa |
|---|---|---|
| `obj.spore` | `move:move.vy.spore:startup` → `:active`; `meter` 0..1 | đang lớn → đã chín |
| `obj.mark_deck` | `move:move.duong.deck:*` | nền giữa hai mốc `obj.mark`, cũng nằm trong `room.platforms` |
| `obj.updraft` | `move:move.phong.updraft:*` | cột gió |
| `vy` | `meter` 0 = rễ, 1 = cánh | không phải động lượng |
| `phong` | `meter` 1 = còn nhảy lần hai | không phải động lượng |

Vật khác: `obj.minh_line`, `obj.spore_bloom`, `obj.mark_gate`, `obj.mark_pull`, `obj.mark_slam`. Tuyệt kỹ của Minh là telegraph hai `line` và một `circle`, `sig.zone`. Nhảy nhiều lần: `params.airJumps`, `airJumpMul`; hook `jumpMul`, `ai`, `aiShot`, `aiKeep` khai ở `../fighters/index.ts`.

## Đạt (HSGS): quy ước snapshot

Code ở `../fighters/dat.ts`, số ở `content/combat/fighter_dat.json` và `params` của `dat` trong `fighters.json`.

- `EntityViewX.sheets = { next, marks, flow, chain }`, có ở mọi thực thể `dat`, kể cả của địch: `next` 0..3 = môn sẽ rút (Toán, Lý, Hóa, Sinh); `marks[k]` 0 chưa rút, 1 gạch, 2 tích; `flow` là số tick còn được rút tiếp mà không chờ hồi; `chain` 0..3 là số tờ đã nối. Hai bên đều phải thấy `next`: đó là chỗ để đối thủ đọc.
- `meter` 0..1 là độ dày tập nháp (tổng `marks` / 8), không phải động lượng.
- `EntityViewX.skills` (mọi đấu sĩ, không riêng Đạt) = `{ skill1, skill2: { moveId, cd, cdMax, free }, dodge: { cd, cdMax } }`, đơn vị tick. Với Đạt, `skills.skill1.moveId` là tờ kế; dùng nó thay cho `fighters.json → moves.skill1` (luôn là tờ Toán).
- Chiêu 1 không có moveId riêng: `move.dat.toan|ly|hoa|sinh`, chọn bằng hook `resolve`. Tên cả cơ chế là `move.dat.passive`.
- `obj.dat_drop` (`move:move.dat.drop:startup`) là giọt sắp nổ; `obj.dat_seed` (`move:move.dat.seed:startup` → `:active`, `meter` 0..1) là mầm đang lớn → đã chín. Cả hai là `sig.zone`.
- Bark: `content/catalog/barks.json`, app đọc bằng `src/app/barks.ts` từ snapshot và sự kiện; sim không biết gì về bark.

Hook thêm cho đợt này: `onEvade` (đòn đi xuyên lúc bất tử nhờ chiêu), `sheets`, `aiRush` + `aiRate`, `aiUlt`, `aiRead`. Đấu sĩ không khai thì AI giữ nguyên số lần tung xúc xắc.

## Nhà Khép (Quyên, Lãng, Huân): quy ước snapshot

Code ở `../fighters/{quyen,lang,huan}.ts`, số ở `content/combat/fighter_{quyen,lang,huan}.json` và `params` trong `fighters.json`. Kiểu: `EntityExtra` ở `../snapshot.ts`.

- `quyen`: `tape = { left, max, known, spot }`. `left/max` là đoạn băng còn lại; `known` là các moveId đối thủ đã lặp đủ (Thuộc lời bắt được); `spot = { x, y, facing, moves }` là chỗ và chuỗi mà bóng sẽ diễn lại (x là tâm, y là chân). Hai bên đều nên thấy `spot`.
- `obj.quyen_image`: bóng, `kind: 'projectile'`, `state` là đúng `move:<moveId>:<pha>` của đòn đang diễn, có thể là đòn của đấu sĩ khác. Vẽ bằng rig của Quyên, một màu.
- `lang`: `faint` 0..1, renderer được làm mờ người. **Luật cứng:** sim ép `faint = 0` khi đang ra đòn có tín hiệu, đòn báo trước ≥ 24 tick, hoặc tuyệt kỹ. Không được làm mờ telegraph.
- `obj.lang_clean`: vệt sạch hai giây (`sig.zone`); đối thủ đứng vào có status `slick`.
- `huan`: `odd = { n, max }` là phần lẻ đang giữ. `obj.huan_stamp`: `hp` 2 → 0 là số nấc còn dính, `meter` 0..1 là mức sắp khóa người đứng trong.
- `sealed` (mọi đấu sĩ): số tick còn bị khóa Chiêu 1 và 2. `skills.*.blocked`: ô đang khóa vì tem hoặc vì hết băng.
- `slips` (Thư) và `torque` (Giang): `{ n, max }`, số phiếu và nấc lực đang giữ.
- `carded`, `wrapped` (mọi đấu sĩ): tick còn mang thẻ của Ngữ, tick còn được bọc giấy của Thư.
- Hazard có `group`: các đường cùng nhóm chỉ trúng mỗi người một lần (tuyệt kỹ của Kiên). `HitDef.fresh`: đòn trượt qua người đang choáng (Kẹp chặt của Giang).

Hook thêm: `blocked`, `counters`, `spent`, `extra`.

## Đấu sĩ làm đối thủ trong phòng truyện (`../rival.ts`)

`RoomSpec.rival = { fighterId, hp, concede? }`, chỉ đi với objective `defeat` hoặc `protect`, không `waves`/`boss`/`zone`.

- Sim tự thêm đội 1 một người, máy cầm bằng `ai.ts` theo mức khó. `SimConfig` vẫn chỉ khai một đội. `snapshot.teams` có hai phần tử.
- `withRival` suy ra `Defs` riêng: mọi đòn có `hits` của người ấy báo trước ≥ 24 tick, có `signal`, hở lâu hơn, và đang lấy đà thì chịu được vài đòn. Telegraph hiện như địch truyện. Đối kháng không đổi.
- Objective `protect`: đối thủ nhắm vật, bị đánh thì quay sang người chơi 150 tick.
- `concede`: hook `spent` đạt số này thì đối thủ dừng dù còn máu (Quyên: đoạn băng hao; Huân: tem bị bóc). HUD: `objective.labelKey = obj.sim.rival.<id>`.
- Thua thì `state: 'yield'`, cờ `Ko`, không có sự kiện `ko`; đồ của người ấy tắt hết, lùi 80 tick rồi phòng trả `win`.

## Trang Riêng (`nhot.ts`, `nhot_math.ts`, `nhot_solve.ts`)

Bước: `cho → bao → vao → de → danh → dung | sai → … → [khep →] ra → thuong → xong`. Mỗi trùm một lần mỗi trận. Trong cõi, `w.room` bị thay bằng sân riêng; phòng cũ trả lại ở bước `ra`.

- `nhot_solve.ts` là hàm giải duy nhất; bot (`../bot_nhot.ts`) và test đều gọi nó. Thêm loại đề: `KINDS` trong `nhot_math.ts`, `solve`, khoảng số ở `nhot.json`, khóa `ui.nhot.de.<loại>` và `ui.nhot.nhac.<loại>`, câu trong `src/ui/nhot-text.ts`, cách tính thứ hai trong `tests/sim/nhot_math.test.ts`.
- RNG: dòng riêng của Trang Riêng, không đụng `w.rand`.
- Rải mảnh (`ask`): không mảnh nào nằm trong tầm chạm của người chơi (cộng quãng trượt của bệ); bố cục nào không còn đủ chỗ thì chọn bố cục khác. Vào `danh` còn `grace` tick khóa nhặt.
- Vật do đấu sĩ dựng tan khi vào và khi ra. Vật nào để dấu vết ngoài thực thể của nó (nền trong `room.platforms`, ID nhớ riêng, việc hẹn giờ theo tọa độ) thì đăng ký `pageHooks` trong `registry.ts` để gỡ (mẫu: `fighters/duong.ts`, `tools.ts`).
- Trừ máu trùm ngoài `applyHit` thì phải qua `soak`, không thì vượt mốc kẹp máu.
- `nhotTier: 23` = trộn bậc 2 và 3.
- Trần của cả trang: `nhotCap` (tick, 0 = không có) và `nhotTimeoutDmg` (phần máu tối đa, không quá `grey.cap`). Đồng hồ ở `ranOut`, đòn ở `counter`. Mảnh đang bay và nhịp "khớp" được chạy xong rồi mới khép. Trùm hở sau khi khép theo phần giáp đã vỡ, ít nhất `safe` tick (`prize`). Mức có trần để `nhotClock: 0` cho khỏi hai đồng hồ.
- Đất bay: bố cục ở `fields` trong `nhot.json`; `slabs` là bệ (`move`: `truot`, `nang`, `nhay`), `spots` là chỗ đặt mảnh `[số bệ, x tính từ mép trái bệ]`, số bệ `-1` = trên sàn. `fieldAt(d, id, level)` lọc theo `nhotField`: 1 chỉ bệ thấp, 2 bệ đứng yên, 3 có bệ chuyển động; `calm` ép tối đa 2.
- `nhotHold`: trùm nhịn đòn bao nhiêu tick khi người chơi ở trên bệ. `nhotDim`: sau bao nhiêu tick thì mờ một mảnh sai, 0 = không.
- `checkField` chặn bố cục hỏng: bậc cao quá 40 px, bệ kê chân là bệ nháy, bệ nhanh quá 0,6 px/tick, biển đáp án bị che, chồng nhau hoặc nằm dưới bảng đề, thiếu chỗ đặt mảnh.
- Bot leo bằng `climb` trong `../bot_nhot.ts`: chỉ đọc snapshot, không biết mảnh nào đúng.

### Bật cho một trùm khác

1. `registerSolo(<id>, { ready, attack, leave })` trong tệp của trùm (mẫu: cuối `boss_ds.ts`). `attack` chỉ ra đòn cũ, tín hiệu cũ, luôn chừa quá nửa sân.
2. `nhot.json`: điền `attacks`, `rooms`, đặt `enabled: true`. `fields` của `boss.gt` và `boss.xs` đã khai sẵn, trùm mới cần ít nhất bốn bố cục.
   Móc thêm, tùy trùm (mẫu: cuối `boss_gt.ts`, `boss_xs.ts`): `scene` (vùng là cảnh của phòng, có nó vẫn bắt đầu được), `begin` (dọn vật lúc báo), `aloft` + `hover` (trùm lơ lửng), `due` (trận không đo bằng máu trùm, như cầu hội tụ), `step` (đòn nhiều nhịp, chạy mỗi tick đang bận; choáng thì `left` nhảy cóc nên đòn phải tự bỏ).
   Trong trang, lõi chặn `vx` của trùm ở biên sân: đòn lao bị ngắt sát mép còn đà lớn, không chặn thì trùm trượt khỏi mặt sàn rồi rơi.
3. Phòng trong `rooms` tự được chạy trong `tests/sim/nhot.test.ts` (vào, đòn có báo, ra, xong trận), kể cả cầu, hall, twin.
4. Hình của đề trên tường: `figureOf` trong `src/render/nhot-figure.ts` (hàm thuần; test kiểm mọi nét nằm trong khung). Kiểu chuyển cõi ở `src/render/nhot.ts`: `ds` nghiêng lưới, `gt` cột ô lượn sóng, `xs` ô rơi thành hạt; môn khác lật ô thường. Hình nền, sàn, bệ (`tile/rieng/<môn>_platform`), mảnh: khóa `*/rieng/<môn>_*`, `prop.nhot.manh_<môn>`, sinh bằng `tools/gfx/rieng/gen.mjs`.
5. Đo lại thời lượng trận và tỉ lệ thắng ở cả bốn mức.

## Né chậm, báo né, phản đòn (`../slow.ts`, `../threat.ts`, `../riposte.ts`)

- Khoảng chậm là **cổng theo tick**, không phải nửa tick: `openGates` cộng dồn phần trăm nguyên, `runs(w, thực thể | vùng)` cho biết tick này nó có được chạy. Code mới duyệt địch, đạn hay vùng ngoài các vòng lặp sẵn có của `sim.ts` phải tự hỏi `runs`. Đồng đội, người chơi, vật trung lập, địa hình, đợt địch, mục tiêu và đồng hồ phòng luôn chạy đủ.
- Não địch lấy mẫu theo chu kỳ thì đếm bằng bộ đếm riêng trong `e.data`, đừng dùng `w.s.tick % n`: lúc chậm, cổng có thể đóng đúng mọi mốc.
- Đạn và vùng theo nhịp của người tạo ra nó (`owner`, `src`). Trùm và đấu sĩ đối thủ dùng `rateBoss`.
- `pageBusy`: trùm đang ở bước Trang Riêng thì không chậm, không giữ chuỗi đỡ. Hồi của né chậm đứng im trong Trang Riêng.
- `threatOf` đọc đòn cận chiến đang lấy đà, đạn đang bay, đạn sắp nhả và vùng. Kiểu đòn mới không đi qua `MoveDef.hits`, `spawn`, `Hazard` thì phải thêm vào đây, nếu không ô Né im lặng.
- Chuỗi đỡ ở `team.data.chain`. Đòn phản mượn `MoveRun` của đòn thường mạnh nhất, đánh dấu `riposte`; `gatherMelee` bỏ qua, `runRiposte` tự đánh một nhát. Chiêu có `special` hay `spawn` không chạy phần riêng khi bị mượn.
