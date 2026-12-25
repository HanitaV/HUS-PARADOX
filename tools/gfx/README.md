# tools/gfx

| Lệnh | Việc |
|---|---|
| `npm run gfx:inventory` | Dựng lại bảng kê từ dữ liệu game |
| `npm run gfx:manifest` | Sau khi đổi PNG |
| `npm run gfx:export -- <khóa> --sheet` | Xuất PNG để xem, vào `node_modules/.gfx-export` |
| `npm run check:assets` | Soát rig, shape, PNG |
| `npm run gfx:gen` | Sinh lại **mọi** rig và shape từ script bên dưới, **ghi đè** `assets/gfx` |
| `npm run gfx:gen -- linh tiles` | Chỉ sinh vài nhóm |
| `npm run gfx:gen -- --check` | Sinh ra thư mục tạm rồi so với `assets/gfx`, không ghi gì |

Sửa tay một tệp trong `assets/gfx` mà không sửa script thì lần `gfx:gen` sau sẽ mất. Chạy `--check` trước để biết.

## Tờ xét duyệt (`review/`)

`npm run gfx:atlas` ra `docs/art/atlas`: mọi hình trong một ảnh, có dấu mới/cũ, bảng đếm và `index.html`. `npm run gfx:maps` ra `docs/art/maps`: toàn cảnh từng khu và phòng mẫu mỗi theme, vẽ bằng renderer thật.
Thêm `-- --only <chữ>` để dựng vài ảnh, `-- --seed <số>` để đổi bố cục khu. Không có bộ nhớ đệm hình: đổi rig rồi chạy lại là đủ.

## Nhóm sinh hình (`gen.ts`)

| Tên | Script | Ra |
|---|---|---|
| `an`, `quang` | `actors/an_quang/an.ts`, `quang.ts` (chung `lib.ts`) | `rigs/actor/` |
| `linh`, `son` | `actors/linh.mts`, `son.mts` (chung `core.mts`, `human.mts`) | `rigs/actor/` |
| `dat` | `actors/dat/dat.ts` | `rigs/actor/` |
| `quyen`, `lang`, `huan` | `actors/khep/*.mts` | `rigs/actor/` |
| `minh`, `vy`, `duong`, `lam`, `phong` | `actors/khoa/*.mts` (đo tầm đòn: `tam.mts`) | `rigs/actor/` |
| `npc` | `people/npc.mts` | người đứng trong phòng, `rigs/actor/` |
| `cast` | `people/cast.mts` | người trong cảnh thoại, `rigs/cast/`; `CAST=doan,nhan` để sinh vài người |
| `enemies` | `enemies/beasts/all.mjs` (bộ vẽ `kit.mjs`, bốn lô `lot1`–`lot4`) | `rigs/enemy/`, cả quái lẫn trùm phụ |
| `signals` | `enemies/signals.mjs` | `rigs/signal/` |
| `tiles` | `tiles/calm.mjs` | gạch, nền, kệ cuốn và cửa cuốn của các theme |
| `t5` | `tiles/t5.mjs` | phần riêng của theme `t5`, chạy sau `tiles` |
| `scenery` | `tiles/scenery.mjs` | đồ tĩnh cạnh điểm tương tác |
| `motion` | `tiles/motion.mjs` | máy thu thanh và quạt trần, có chuyển động |
| `items` | `things/items.mjs` | dụng cụ và nâng cấp |
| `props-common`, `props-story`, `props-boss`, `props-objects` | `things/*.mjs` (chung `lib.mjs`) | cửa, món rơi, vật trong khu |
| `held` | `things/held.mjs` | vật cầm trong khung thao tác tay; tự mang viền, khai ở `HELD_ART` trong `src/render/story-props.ts` |
| `held-story` | `props/story.mjs` | 38 vật truyện còn lại, cùng khung với `held`; game chỉ dùng khi ID có trong `HELD_ART` |
| `boss-gt`, `boss-ds`, `boss-xs` | `bosses/*.ts` | `rigs/boss/`, cả pha 2 |
| `icons` | `icons.mts` | mặt cắt từ rig đấu sĩ và bảy dấu bản đồ; đổi rig đấu sĩ thì chạy lại |
| `rieng` | `rieng/gen.mjs` | nền và gạch của Trang Riêng |
| `skills` | `skills/icons.mts` | biểu tượng chiêu `icon/skill.*` |
| `alive-d` | `alive-d.mjs` | sau `guests-d`: 17 đấu sĩ chớp mắt một khung (4–8 tick, tùy bề ngang khung, vì dải khung tối đa 4096 px), cử chỉ riêng lúc đứng yên (`GESTURE`), nhịp chớp (`BLINK`), vật trễ nhịp (`TRAIL`). Khung 0 của `idle` phải giữ nguyên tư thế nghỉ |
| `an-d`, `sync-d`, `guests-d`, `dialogue-d` | tệp `.mjs` cùng tên | lớp vẽ lại kiểu D, chồng lên rig ở trên. **Phải chạy đúng thứ tự này rồi tới `icons`**; `gen.ts` tự lo khi sinh bất kỳ người nào |

Hình thoại (`dialogue-d`) chia bốn tệp: `cast-acting.mjs` là bảng nét mặt và tư thế tay của 40 người kèm lý do, `cast-face.mjs` vẽ mặt từ bảng đó, `cast-pose.mts` vẽ tay và đồ cầm (thân, tóc, áo vẫn lấy từ `people/cast_*.ts`), `dialogue-d.mjs` phóng và ghép. Đổi biểu cảm thì sửa bảng; sinh riêng nhóm này bằng `node --import tsx tools/gfx/dialogue-d.mjs`.

`an-b.mjs` là bản nháp không dùng, chỉ ghi vào `node_modules/.gfx-export/an-b`. Không script nào được sinh hình Hà: `check:assets` và `src/gfx/ha-unseen.test.ts` sẽ báo lỗi.

Quái chỉ ghi ra dáng có trong bảng kê: thêm dáng mới thì khai ở `inventory.ts` (`RARE`), chạy `gfx:inventory`, rồi mới `gfx:gen -- enemies`. Màu quái là dải `c.beast.*` trong `content/art/palette.json`; đổi thì sửa luôn `rigColors`. Nền phòng sáng nên thân quái giữ L* trung bình khoảng 55 trở xuống.

## Công cụ xem của đợt thiết kế

- `npx tsx tools/gfx/actors/view.mts <rig> <ra.png> <phóng> <số cột> <dark|paper|sil> <dáng>...`
- `npx tsx tools/gfx/actors/reach.mts`: tầm vươn của đòn so với hộp đòn.
- `npx tsx tools/gfx/enemies/beasts/view.mjs <ra.png> <phóng> <dark|paper|sil|both> <khóa[:dáng,…]>...`: khung quái có viền mực như trong game.
- `npx tsx tools/gfx/enemies/render.mts <kiểu> ...`: tờ so sánh địch; các kiểu nằm ở cuối tệp.
- `node tools/gfx/enemies/shot.mjs <cổng>`, `play.mjs <cổng>`: chụp qua trình duyệt, cần `npx vite --port <cổng>` đang chạy.
