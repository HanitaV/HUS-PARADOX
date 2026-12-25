# Hợp đồng triển khai HUS: PARADOX — v1.0.0 (24/12/2026)

Mọi người/agent làm việc trong repo này đọc tệp này trước. Kiểu dữ liệu nguồn nằm ở `src/contract/*.ts` (sim, content, story). **Không sửa `src/contract/**`, `src/i18n/**`, `src/content/load.ts`, `docs/CONTRACT.md`, `docs/STORY_BIBLE.md`, `HUS_PARADOX_All_in_One.md`.** Nếu hợp đồng thiếu hoặc sai, ghi vào báo cáo cuối của bạn dưới mục "ĐỀ NGHỊ SỬA HỢP ĐỒNG" và tự xoay trong phạm vi của mình.

## 1. Stack

Node 26 · TypeScript 7 strict · Vite 8 · Vitest 5 · Playwright 1.66 (chromium đã cài) · tsx để chạy tools. Phaser 4.3.0 đã cài nhưng **chỉ dùng trong `spikes/`** cho tới khi có số đo so sánh. Renderer chính hiện tại là Canvas 2D ở 480×270 nội bộ, phóng nguyên lần, chữ dựng bằng lớp DOM phía trên (đủ dấu tiếng Việt, đọc được bằng trình đọc màn hình). Không thêm dependency runtime nếu chưa hỏi.

Lệnh: `npm run dev` · `npm run typecheck` · `npm run test` · `npm run check:strings` · `npm run check:content` · `npm run test:e2e` · `npm run build`.

## 2. Chủ sở hữu tệp (chỉ ghi trong vùng của mình)

| Vùng | Chủ |
|---|---|
| `src/contract/**`, `src/i18n/**`, `src/content/load.ts`, `docs/CONTRACT.md`, `docs/STORY_BIBLE.md`, `content/characters/voices.json`, `locales/vi/content/names.json`, cấu hình gốc | Điều phối |
| `src/sim/**`, `tests/sim/**`, `content/combat/**`, `content/rooms/duel.json`, `content/rooms/test.json`, `locales/vi/content/combat.json` | SIM |
| `src/story/**`, `src/save/**`, `tests/story/**`, `tools/check-content.ts`, `tools/trace-routes.ts` | STORY-ENGINE |
| `index.html`, `src/main.ts`, `src/app/**`, `src/render/**`, `src/ui/**`, `src/input/**`, `src/audio/**`, `src/styles/**`, `content/art/**`, `locales/vi/ui.json`, `locales/vi/subtitles/sfx.json`, `audio/vi/manifest.json`, `e2e/**`, `playwright.config.ts` | APP |
| `tools/check-strings.ts`, `tools/export-keys.ts`, `tools/lib/**`, `tests/strings/**` | QA-TOOLS |
| `content/story/<scope>.json`, `content/story/interactions.<scope>.json`, `content/story/missions.<scope>.json`, `content/rooms/<scope>.json`, `locales/vi/dialogue/<scope>.json`, `locales/vi/content/story.<scope>.json`, `locales/vi/subtitles/<scope>.json` | WRITER của scope (`pro`; `a,a1,a2`; `b,b1,b2`; `c,c1,c2`) |
| `docs/research/**` | RESEARCH |
| `.claude/skills/**` | SKILLS |
| `docs/art/**`, `assets/**` | ART |

Không ai `git commit`, `git push`, cài công cụ toàn cục, gửi dữ liệu ra ngoài hay công bố gì.

## 3. Chuỗi hướng tới người chơi — tuyệt đối không hardcode

- Mọi chữ người chơi đọc/nghe được (menu, phím, lỗi, tên, mô tả, lựa chọn, thoại, bark, phụ đề, tin nhắn, biển hiệu, tutorial, loading, credit, nhãn trợ năng `aria-*`, `title`, `alt`, `<title>` của trang) nằm trong `locales/vi/**.json`, dạng JSON phẳng `key → câu`, UTF-8 **NFC**.
- Code chỉ gọi `t(key, params)` từ `src/i18n`. Không chữ dự phòng viết tay, không ghép mảnh câu (`t('a') + ' ' + t('b')` bị cấm; dùng một key có placeholder `{ten}`).
- Được phép trong code: ID kỹ thuật, enum, đường dẫn, log nội bộ `console.*` tiếng Anh ASCII.
- Key ổn định, ASCII, dạng `nhom.phan.ten`. Không dùng câu tiếng Việt làm key. Một key chỉ nằm trong **một** tệp. Tiền tố theo chủ:

| Tiền tố | Tệp | Chủ |
|---|---|---|
| `ui.*`, `a11y.*`, `err.*`, `key.*`, `settings.*`, `credits.*` | `locales/vi/ui.json` | APP |
| `sub.sim.*`, `sub.ui.*` | `locales/vi/subtitles/sfx.json` | APP |
| `name.*` | `locales/vi/content/names.json` | Điều phối (cần tên mới: báo cáo, tạm dùng `name.unknown`) |
| `fighter.*`, `move.*`, `enemy.*`, `boss.*`, `arena.*`, `up.*`, `reaction.*`, `obj.sim.*`, `room.duel.*`, `room.test.*` | `locales/vi/content/combat.json` | SIM |
| `clue.*` / `tool.*` / `unlock.*`, `meta.*` / `loop.*` / `zone.*` / `cat.*` | `locales/vi/content/clues.json` / `tools.json` / `meta.json` / `loop.json` / `zones.json` / `catalog.json` | KHU RỘNG (bible §11) |
| `dlg.<scope>.*` | `locales/vi/dialogue/<scope>.json` | WRITER |
| `mission.<scope>.*`, `room.<scope>.*`, `obj.<scope>.*`, `ix.<scope>.*`, `journal.<scope>.*`, `preview.<scope>.*`, `choice.<scope>.*`, `end.<scope>.*` | `locales/vi/content/story.<scope>.json` | WRITER |
| `sub.<scope>.*` (phụ đề cho `Stage.cue = "cue.<scope>.<ten>"` → key `sub.<scope>.<ten>`) | `locales/vi/subtitles/<scope>.json` | WRITER |

- Markup cho phép trong chuỗi: `[i]…[/i]`, `[b]…[/b]`, `[key:TenNut]` (TenNut ∈ BtnName). Không HTML. UI không bao giờ `innerHTML` chuỗi dịch chưa qua bộ diễn giải markup an toàn.
- Giới hạn độ dài: thoại ≤ 90 ký tự/nút; bark ≤ 40; nhãn nút ≤ 24; mô tả vật phẩm ≤ 120.
- Save chỉ lưu ID, biến, trạng thái. Không lưu văn bản.

## 4. Giao diện giữa các mô-đun (tên export cố định)

```ts
// src/sim/index.ts  (SIM)
export const createSim: CreateSim;                       // src/contract/sim.ts
export function validateCombatContent(db: ContentDb): string[]; // lỗi nội dung combat, [] nếu sạch

// src/story/index.ts  (STORY-ENGINE)
export function newStoryState(seed: number): StoryState;
export function createStoryRunner(db: ContentDb, state?: StoryState): StoryRunner;
export function migrateSave(raw: unknown): StoryState;    // ném lỗi có mã nếu không cứu được
export function createIndexedDbStore(dbName?: string): SaveStore;
export function createMemoryStore(): SaveStore;
export function validateStoryContent(db: ContentDb): { errors: string[]; warnings: string[] };
```

Nội dung JSON mà nhiều bên cùng đọc (schema tối thiểu, chủ được thêm trường riêng):

```jsonc
// content/combat/fighters.json  (SIM) — UI chọn đội đọc tệp này
{ "fighters": [ { "id": "an", "nameKey": "name.an", "titleKey": "fighter.an.title", "roleKey": "fighter.an.role",
                  "colorKey": "c.an", "playable": true, "moves": { "attack": "move.an.attack", "...": "..." } } ] }
// content/combat/upgrades.json  (SIM) — StoryRunner đọc để ra phần thưởng
{ "upgrades": [ { "id": "up.thuoc_chia_khoang", "nameKey": "up.thuoc_chia_khoang.name", "descKey": "up.thuoc_chia_khoang.desc",
                  "costKey": null, "cursed": false, "pools": ["pool.basic"], "status": "implemented" } ] }
// content/combat/cues.json  (SIM) — ID cue mà sim phát trong SimEvent 'cue'; APP ánh xạ sang âm + phụ đề sub.sim.<ten>
{ "cues": ["cue.sim.hit_light", "..."] }
// content/rooms/*.json → RoomFile ; content/story/<scope>.json → StoryFile ;
// content/story/interactions.<scope>.json → InteractionFile ; content/story/missions.<scope>.json → MissionFile
```

- Đấu sĩ chơi được ở bản này: cả 17 mục trong `fighters.json`, đều `"playable": true`: `an`, `quang`, `linh`, `son`, `minh`, `vy`, `duong`, `lam`, `phong`, `dat`, ba người Nhà Khép `quyen`, `lang`, `huan`, và bốn đấu sĩ trường bạn `kien`, `ngu`, `thu`, `giang` (chỉ ở Đối kháng, không rủ được trong Cốt truyện).
- Câu nói trong trận: `content/catalog/barks.json` (`fighterId`, `when`, `key`), app đọc bằng `src/app/barks.ts` từ snapshot và sự kiện, sim không biết. `when` chỉ nhận giá trị khai trong tệp mã đó hoặc `move:<moveId>`. Hai câu cách nhau ít nhất 6 giây.
- Nhóm phần thưởng: `pool.basic`, `pool.gt`, `pool.ds`, `pool.xs`, `pool.boss`. Nút `reward` đưa 3 lựa chọn tất định theo seed, loại món đã có, chỉ lấy `status: implemented`. Món `cursed` phải có `costKey` và UI hiện cả lợi ích lẫn chi phí trước khi nhận.
- `colorKey` = `c.<defId>` (vd `c.an`, `c.enemy.vi_phan`, `c.boss.gt`). Renderer tra `content/art/palette.json`, thiếu thì dùng màu trung tính + log.
- Outcome phòng: `win`, `lose`, hoặc outcome riêng khai trong `RoomSpec.outcomes` (D1: `plug.A`, `plug.B`, `plug.C`).
- ID kẻ địch, trùm, gimmick, template, theme, objective: đúng các union trong `src/contract/content.ts`. Writer không tự đặt ID ngoài danh sách.

### 4.1. Trang Riêng (thiết kế: `docs/design/tuyet_ky_nhot.md`)

- `SimConfig.mathHelp?: 'off' | 'time' | 'fight'`, thiếu = `off`. App truyền từ cài đặt "Hỗ trợ phép tính". `time`: bỏ giờ, luôn nhắc công thức, làm mờ một mảnh sai sau 10 giây. `fight`: thêm cách phá giáp bằng sát thương.
- `Snapshot.nhot?: NhotView`: chỉ có khi trùm đang dùng tuyệt kỹ, kể cả lúc báo trước và lúc trùm hở. Sim chỉ đưa loại đề, tham số và giá trị mảnh, không đưa chữ. **Không có cờ "mảnh nào đúng"**: bot và test tự tính bằng `solve` (`src/sim/ext/nhot_solve.ts`). `reveal` chỉ có sau khi nộp sai.
- `NhotView.cap: { left, total } | null`: trần thời gian của cả trang, tính bằng tick, đếm từ đề đầu tiên. `null` = mức này không có trần (Thử thách, Nghịch lý) hoặc đang bật `mathHelp: 'time'`. Hết trần thì sang bước `khep`: trang khép, trùm phản kích mất `nhotTimeoutDmg` máu tối đa của người đang ra sân (sự kiện `hit`, `moveId: 'nhot.khep'`), chừa ít nhất 1 máu, toàn bộ thành máu xám, rồi sang `ra`. Cue: `cue.sim.nhot_quat` mỗi giây trong 5 giây cuối, `cue.sim.nhot_khep` lúc trúng.
- Trong cõi, `Snapshot.room` là sân riêng. Phòng cũ trả về nguyên vẹn khi ra. Vật do đấu sĩ dựng (mốc, cầu, ghế nhựa) tan khi vào và khi ra.
- Lúc ra đề, không mảnh nào nằm trong tầm chạm của người chơi; vào bước `danh` còn khóa nhặt `rules.grace` tick (`lock`). Bị hất vào mảnh thì phải bấm Tương tác hoặc bước ra rồi vào lại mới cầm.
- `SimConfig.calm?: boolean`, thiếu = `false`: mọi bệ đất đứng yên. App truyền từ cài đặt "Giảm chớp", đọc lúc vào phòng.
- `NhotView.slabs`: các bệ đất của đề hiện tại (`x, y, w, kind, on, left, rail`). Bệ đang nổi cũng nằm trong `room.platforms`, nên va chạm không cần đọc `slabs`. Mảnh `san` treo cách mặt đứng 43 px. `dim` có thể do tùy chọn hỗ trợ hoặc do mức khó (`nhotDim`).
- Dữ liệu: `content/combat/nhot.json` (trùm nào, phòng nào, loại đề, khoảng số, bố cục đất `fields`); số theo mức khó là `params.nhot*` trong `boss_*.json` và `difficulty.json`.
- Khóa chữ: `ui.nhot.*`, `a11y.nhot.*`, phụ đề `sub.sim.nhot_*`. Chữ cho người chơi không dùng từ "nhốt" (bible §14.1).

### 4.2. Cắt cảnh tuyệt kỹ, né chậm, báo né, phản đòn (thiết kế: `docs/design/cat_canh_tuyet_ky_va_ne_cham.md`)

- `SimSnapshot.slow?: { team, left, total, cd[], cdMax }`: khoảng chậm khi né đúng lúc. Vắng = chế độ đang tắt (Đối kháng). `left`, `cd` tính bằng tick thật, kể cả hitstop.
- `EntityView.threat?: { ticks }`: chỉ ở đấu sĩ đang ra sân; còn bao nhiêu tick thì một đòn chạm vào mình nếu đứng yên. Chỉ suy từ thứ đang thấy trên sân, không lộ kết quả của dấu xác suất.
- `SimSnapshot.counter?: { n, need, left, leftMax, ready, readyMax }`: chuỗi đỡ và cửa phản đòn của đội 0. Vắng ở Đối kháng.
- `SimEvent` thêm `{ type: 'slow', phase: 'start' | 'end' | 'ready' }` và `{ type: 'counter', phase: 'step' | 'ready' | 'hit' | 'lost', n, need }`. `hit`: `n` là số mục tiêu trúng.
- Số liệu: `content/combat/rules.json` → `slow`, `threat`, `counter` (mức Vừa sức), `difficulty.json` ghi đè từng mức. Cờ `duel: 0 | 1` trong ba khối quyết định Đối kháng có hay không; không có cài đặt nào của người chơi bật được.
- Cờ `EntityFlag.Reserve` = người ở sân tạm thời (hỗ trợ, hoặc vừa đổi ra còn đánh nốt), renderer PHẢI vẽ. Người dự bị ngoài sân không có trong `entities`.
- Cắt cảnh tuyệt kỹ là việc của app (`src/app/cutin.ts`): trong lúc chiếu, vòng lặp trận không gọi `sim.step`. Sim, hash, bản ghi không biết có cảnh này.
- Cài đặt `ultCut: 'full' | 'short' | 'off'` (mặc định `full`), `dodgeHint: boolean` (mặc định bật). Bản cài đặt cũ thiếu trường thì lấy mặc định.
- Biểu trưng đơn vị: `src/ui/unit-emblem.ts`, tự vẽ, không chữ, không phỏng theo logo thật. Chỉ HAMIC dùng logo CLB cung cấp.
- Hoạt cảnh khoảnh khắc (gặp trùm, hạ trùm, đồ mới, khu mới, D1/D2, gục…; thiết kế: `docs/design/hoat_canh_khoanh_khac.md`): cũng là việc của app (`src/app/moments.ts`), số liệu ở `content/art/moments.json`. Trong lúc chiếu không gọi `sim.step`; bật, tắt hay rút ngắn đều cho cùng hash. Dùng chung cài đặt `ultCut` (nhãn "Cắt cảnh, hoạt cảnh"). `Profile.moments` ghi khoảnh khắc đã thấy để lần sau chiếu bản ngắn hoặc thôi; hồ sơ cũ thiếu trường thì coi như chưa thấy gì.

### 4.3. Chỉ đường trong khu rộng

- `ZoneMapView.goal?`: ô có cửa chính cần tới tiếp (cửa chính đầu tiên còn mở theo thứ tự nút; nếu mọi cửa chính còn lại đều khóa: tới cửa khóa cho biết lý do, rồi tới cửa mở khóa nó). Vắng = hết cửa chính. Tính bằng `goalNode` lúc dựng snapshot, không đổi trạng thái, không vào hash.
- `ZoneMapView.cells[]` thêm trường tùy chọn: `optional`, `mark`, `door` và `rest` (chân cửa, chân ghế, tọa độ thế giới). Bản đồ có đủ mọi ô; ô `seen: false` chỉ được vẽ thành dấu hỏi khi kề một ô đã thấy qua `open`.
- `ZoneNode.mark?: 'ally'`: cảnh sau cửa có effect `recruit`. `check:zones` báo lỗi khi dấu và truyện lệch nhau, cả hai chiều: đổi chỗ tuyển người trong truyện thì sửa dấu ở `content/zones`.
- `ZoneNode.opens?`: cờ mà cảnh sau cửa bật để mở một cửa khác, khi cờ ấy không phải `hideFlag` của cửa này.
- Hình dấu dùng chung cho bản đồ và biển trên cửa: `GLYPH` trong `src/render/nav-marks.ts`. Mỗi loại một hình bao; khóa và đã xong là dấu nhỏ ở góc.
- Cài đặt `guide: boolean` (mặc định bật): mũi tên, tên nơi, đường tô trên bản đồ. Tắt thì vẫn còn bản đồ, biển và dòng mục tiêu.

## 5. Tính tất định của sim

- Fixed timestep 60 Hz. Sim là hàm thuần của `(config, chuỗi input)`. Cấm `Math.random`, `Date`, `performance`, thứ tự duyệt phụ thuộc môi trường, hàm siêu việt (`Math.sin/cos/atan2/pow/sqrt` không qua bảng tra hoặc cài đặt riêng). RNG riêng có seed.
- Cùng config + cùng input ⇒ cùng chuỗi `hash()`. Có test replay.
- Không dùng RNG để buộc người chơi chịu sát thương: mọi đòn sẽ trúng đều có tín hiệu chắc chắn (`sig.certain` hoặc telegraph) đủ sớm để phản ứng.
- Duel không nhận `upgrades`. Sim ném lỗi nếu config duel có upgrades.

## 6. Quy tắc truyện bắt buộc kiểm bằng test

- D1 ∈ {A,B,C}; D2 ∈ {A1,A2 | B1,B2 | C1,C2} đúng nhánh D1. Sáu cặp hợp lệ. `lock` lần hai với giá trị khác ⇒ lỗi.
- Tử trận giữ D1/D2, chứng cứ, quyền, nhật ký, đồng đội, `shortcuts`; mất `runUpgrades`, `runTools`, `zones`; đổi seed phòng. Không tự mở lại D1.
- Nút ngay sau `lock` phải là `checkpoint` không có `cond` (`E_LOCK_NO_CHECKPOINT`): nếu không, thoát ra ở đó là gỡ được khóa.
- Rẽ lại chỉ bằng `SaveStore.copy` sang ô khác từ bản lưu **trước** ngã rẽ, hoặc lượt mới.
- Ở tuyến X chỉ đọc được key thuộc `SCOPES_OF_ROUTE[X]`. Nút của scope này không được `next` sang scope ngoài chuỗi của nó (trừ `pro → a|b|c` qua `lock D1` và `a → a1|a2`… qua `lock D2`).
- Mọi tuyến tới `ending` mà không cần đồng đội tùy chọn nào và không cần nút `optional`.
- Trước `lock D2` phải đạt `ev.two_clocks`. Trước trận `final` phải đạt `ev.msg_from_an` và `ev.ha_left_by_choice` (mức `confirmed`). Không có menu chọn kết.
- Mỗi tuyến gặp đủ ba trùm đúng thứ tự `BOSS_ORDER`, trận thứ ba `tier: final` với đúng `FINAL_GIMMICK`; rồi hai phòng `boss.tcc` (`FINAL_BOSS`) `tier: summit`, `phases` là nửa đầu và nửa sau của `SUMMIT_PHASES[tuyến]`. `tier: summit` chỉ dành cho `boss.tcc`.

### 6.1. Trạng thái, bản lưu, điều kiện

- **Vòng lặp = `deaths`.** Mỗi lần thua là một vòng mới, nên không có trường `loop` riêng; điều kiện đọc `$loop` hoặc `$deaths` như nhau. `roomDeaths` đếm số lần thua liên tiếp ở nút `roomDeathsAt`; đi qua phòng khác trên đường quay lại không làm mất số này.
- `Cond.eq` với `null` đúng khi và chỉ khi biến **chưa đặt**. `eq` với `false`/`0`/`''` cũng đúng khi chưa đặt. `gte`/`lt` coi biến chưa đặt là 0, và sai với chuỗi. Không ép kiểu (`E_COND_TYPE` bắt so sánh lệch kiểu).
- `inc` nằm giữa checkpoint và một phòng có thể thua sẽ cộng lại sau mỗi lần thua (`W_INC_REPLAY`): đặt checkpoint ngay sau nó, hoặc dùng `set`.
- Giá trị chuỗi trong effect phải là ID (`E_EFFECT_TEXT`), vì bản lưu từ chối chữ hiển thị.
- Trường mới của `StoryState` có mặc định thì không tăng `SAVE_VERSION`; đổi nghĩa hoặc bỏ trường thì tăng và thêm bước trong `src/save/migrate.ts`.
- Nút trong bản lưu không còn: về checkpoint đã lưu; checkpoint cũng mất thì về checkpoint gần nhất còn tồn tại trong đúng phạm vi đã khóa (dò ngược từ nút, rồi từ `seen`), cuối cùng là `<scope>.start`. Không bao giờ lùi qua `lock`. ID không thuộc phạm vi nào của game ⇒ `E_SAVE_NODE_MISSING`. Bản lưu đứng ở nhánh không khớp D1/D2 ⇒ `E_SAVE_ROUTE`.
- `SaveStore.save`/`copy` ném `E_SAVE_CONFLICT` nếu tab khác đã ghi ô đích kể từ lần `load`/`save`/`list` gần nhất của kho.
- `StoryRunner.addPlayTicks(n)`: cộng thời gian chơi, gọi trước `advance`.

### 6.2. Sân khấu và thao tác

- `Stage.bg`, `Stage.cast` **kế thừa** từ nút trước khi không khai (`cast: []` = không còn ai). `Stage.mode`, `Stage.cue` không kế thừa; `cue` phát một lần khi vào nút.
- Dấu giờ của tin nhắn: key `<textKey>.time` cạnh câu thoại. Có key thì hiện, không khai gì trong nút.
- `InteractionSpec.holdMs` (chỉ `hold`, `pair_hold`): mili giây phải giữ, mặc định 1500; `pair_hold` tính cho mỗi người.

### 6.3. Khu rộng trong đồ thị truyện

- Nút `room` trỏ tới `RoomSpec.zone` là một khu. Outcome lấy từ `content/zones/<scope>.json`, dạng `door.*`/`exit.*`; outcome nào khai ở khu cũng phải có nút đi tiếp. Phòng khu nằm ở `content/rooms/zones.json`, ID `room.<scope>.…`, khu `zone.<scope>.…`. Khu chưa nút nào dùng thì bộ kiểm bỏ qua; nối vào truyện thì phải bỏ `testOnly`.
- Mọi lối vào nút khu phải là `checkpoint` không `cond` (`E_ZONE_NO_CHECKPOINT`). Mẫu: cửa → cảnh → `set hideFlag` → checkpoint → nút khu.
- `needFlag`/`hideFlag` của cửa phải được một nút trên tuyến ghi. Cảnh sau cửa quay về khu mà chưa bật `hideFlag` ⇒ `W_ZONE_DOOR_REPEATS`.
- Bước `room` mang sẵn `zone` (→ `SimConfig.zone`) và `tools` (→ `SimConfig.tools`). Khi trả `roomResult`, gửi kèm `SimResult.zone`, `SimResult.tools` và ID nâng cấp nhặt được (`upgrades`).

## 7. Khi xong việc

Chạy được gì thì chạy thật và dán kết quả thật vào báo cáo cuối. Không ghi "đã xong" cho thứ chưa chạy. Báo cáo cuối gồm: tệp đã tạo, lệnh đã chạy + kết quả, điều chưa chắc (đưa vào sổ nghi vấn), đề nghị sửa hợp đồng, việc còn lại.
