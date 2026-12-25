# INVENTORY: mọi khóa hình game cần

> Sinh bằng `npm run gfx:inventory`. Không sửa tay. Quy ước: `AGENTS.md` (English) và `docs/handoff/hinh_anh/06_quy_uoc_tep.md` (tiếng Việt).

- **Key** = base key + `/` + state. Rig file: `assets/gfx/rigs/<base key>.rig.json`, one per base key, holding every state. Shape file: `assets/gfx/shapes/<key>.shape.json`.
- **Src**: `rig`, `shape`, `png`, or `hình cũ` (still the old code-drawn shape).
- **Ticks** = real length from frame data at 60 Hz; `·` = free. **Min** = fewest frames accepted. `(opt)` = optional, falls back to `attack.<phase>` or a close state.
- **Hook** `no` = the game does not ask for this key yet; the art shows only in the preview page.

| Lot | Nội dung | Bắt buộc | Đã có | Tùy chọn |
|---|---|---|---|---|
| `actor-an` | Nhân vật: an (nữ) | 11 | 11 | 42 |
| `actor-quang` | Nhân vật: quang | 11 | 11 | 33 |
| `actor-linh` | Nhân vật: linh | 11 | 11 | 33 |
| `actor-son` | Nhân vật: son | 11 | 11 | 33 |
| `actor-minh` | Nhân vật: minh | 11 | 11 | 36 |
| `actor-vy` | Nhân vật: vy | 11 | 11 | 48 |
| `actor-duong` | Nhân vật: duong | 11 | 11 | 36 |
| `actor-lam` | Nhân vật: lam | 11 | 11 | 33 |
| `actor-phong` | Nhân vật: phong | 11 | 11 | 36 |
| `actor-dat` | Nhân vật: dat | 11 | 11 | 48 |
| `actor-quyen` | Nhân vật: quyen | 11 | 11 | 36 |
| `actor-lang` | Nhân vật: lang | 11 | 11 | 36 |
| `actor-huan` | Nhân vật: huan | 11 | 11 | 36 |
| `actor-kien` | Nhân vật: kien | 11 | 11 | 33 |
| `actor-ngu` | Nhân vật: ngu | 11 | 11 | 39 |
| `actor-thu` | Nhân vật: thu | 11 | 11 | 36 |
| `actor-giang` | Nhân vật: giang | 11 | 11 | 33 |
| `tiles-first` | Gạch và nền: khu đầu (archive, t1, hamic) | 12 | 12 | 13 |
| `signals` | Tín hiệu nguy hiểm | 8 | 8 | 0 |
| `enemies` | Địch | 119 | 119 | 73 |
| `minibosses` | Trùm phụ | 35 | 35 | 29 |
| `bosses` | Trùm | 28 | 28 | 152 |
| `props` | Vật trong khu, cửa, đạn | 173 | 173 | 13 |
| `scenery` | Đồ cạnh điểm tương tác | 59 | 59 | 0 |
| `items` | Dụng cụ và nâng cấp | 36 | 36 | 0 |
| `held` | Vật cầm tay của truyện | 74 | 74 | 0 |
| `ui` | Biểu tượng và khung UI | 24 | 24 | 8 |
| `icon-skill` | Biểu tượng chiêu của từng đấu sĩ | 90 | 90 | 0 |
| `icon-act` | Biểu tượng chung và dụng cụ trên thanh hành động | 26 | 26 | 0 |
| `trang-rieng` | Trang Riêng: nền, sàn, mảnh, giáp | 0 | 0 | 30 |
| `tiles-rest` | Gạch và nền: các khu còn lại | 36 | 36 | 28 |
| `actor-npc` | Người đi cùng trong phòng | 19 | 19 | 0 |
| `cast` | Người trong cảnh thoại (cao 118 px) | 40 | 40 | 40 |
| **Tổng** | | **966** | **966** | 1013 |

## `actor-an` — Nhân vật: an (nữ)

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/an/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/an/run` | rig | 64×48 loop | 32,48 | 14×30 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/an/jump` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đang bay lên |
| `actor/an/fall` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đang rơi |
| `actor/an/guard` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | vật cầm che trước ngực |
| `actor/an/dodge` | rig | 64×48 | 32,48 | 14×30 | 22 | 2 | yes | lướt thấp |
| `actor/an/hitstun` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | bật ngửa |
| `actor/an/ko` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/an/attack.startup` | rig | 80×48 | 40,48 | 14×30 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,9,32,15 |
| `actor/an/attack.active` | rig | 80×48 | 40,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,9,32,15 |
| `actor/an/attack.recovery` | rig | 80×48 | 40,48 | 14×30 | 9 | 1 | yes | thu về, trông hở; hộp đòn 2,9,32,15 |
| `actor/an/blockstun` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/an/guardbreak` (opt) | rig | 64×48 | 32,48 | 14×30 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/an/getup` (opt) | rig | 64×48 | 32,48 | 14×30 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/an/tag_in` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/an/tag_out` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/an/parry` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/an/attack2.startup` (opt) | rig | 96×48 | 48,48 | 14×30 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,7,35,17 |
| `actor/an/attack2.active` (opt) | rig | 96×48 | 48,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,7,35,17 |
| `actor/an/attack2.recovery` (opt) | rig | 96×48 | 48,48 | 14×30 | 11 | 1 | yes | thu về, trông hở; hộp đòn 2,7,35,17 |
| `actor/an/attack3.startup` (opt) | rig | 96×48 | 48,48 | 14×30 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,5,38,25 |
| `actor/an/attack3.active` (opt) | rig | 96×48 | 48,48 | 14×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,5,38,25 |
| `actor/an/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 14×30 | 16 | 1 | yes | thu về, trông hở; hộp đòn 2,5,38,25 |
| `actor/an/air.startup` (opt) | rig | 80×48 | 40,48 | 14×30 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-5,32,24 |
| `actor/an/air.active` (opt) | rig | 80×48 | 40,48 | 14×30 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-5,32,24 |
| `actor/an/air.recovery` (opt) | rig | 80×48 | 40,48 | 14×30 | 8 | 1 | yes | thu về, trông hở; hộp đòn -4,-5,32,24 |
| `actor/an/skill1.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/an/skill1.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/an/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 12 | 1 | yes | thu về, trông hở |
| `actor/an/skill2.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/an/skill2.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 1 | 1 | yes | vươn tới hộp đòn |
| `actor/an/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 6 | 1 | yes | thu về, trông hở |
| `actor/an/recall.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/an/recall.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 1 | 1 | yes | vươn tới hộp đòn |
| `actor/an/recall.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 9 | 1 | yes | thu về, trông hở |
| `actor/an/ultimate.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/an/ultimate.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 44 | 1 | yes | vươn tới hộp đòn |
| `actor/an/ultimate.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 18 | 1 | yes | thu về, trông hở |
| `actor/an/assist.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 3 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/an/assist.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 40 | 1 | yes | vươn tới hộp đòn |
| `actor/an/assist.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 12 | 1 | yes | thu về, trông hở |
| `actor/an/small.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 3 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,8,26,14 |
| `actor/an/small.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,8,26,14 |
| `actor/an/small.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 6 | 1 | yes | thu về, trông hở; hộp đòn 0,8,26,14 |
| `actor/an/counter.startup` (opt) | rig | 96×48 | 48,48 | 14×30 | 4 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -10,0,52,32 |
| `actor/an/counter.active` (opt) | rig | 96×48 | 48,48 | 14×30 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn -10,0,52,32 |
| `actor/an/counter.recovery` (opt) | rig | 96×48 | 48,48 | 14×30 | 18 | 1 | yes | thu về, trông hở; hộp đòn -10,0,52,32 |
| `actor/an/tool.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/an/tool.active` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | vươn tới hộp đòn |
| `actor/an/tool.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | thu về, trông hở |
| `actor/an/flask.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/an/flask.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/an/flask.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | thu về, trông hở |

## `actor-quang` — Nhân vật: quang

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/quang/idle` | rig | 64×48 loop | 32,48 | 15×31 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/quang/run` | rig | 64×48 loop | 32,48 | 15×31 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/quang/jump` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | đang bay lên |
| `actor/quang/fall` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | đang rơi |
| `actor/quang/guard` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | vật cầm che trước ngực |
| `actor/quang/dodge` | rig | 64×48 | 32,48 | 15×31 | 22 | 2 | yes | lướt thấp |
| `actor/quang/hitstun` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | bật ngửa |
| `actor/quang/ko` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/quang/attack.startup` | rig | 96×48 | 48,48 | 15×31 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,9,33,15 |
| `actor/quang/attack.active` | rig | 96×48 | 48,48 | 15×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,9,33,15 |
| `actor/quang/attack.recovery` | rig | 96×48 | 48,48 | 15×31 | 12 | 1 | yes | thu về, trông hở; hộp đòn 2,9,33,15 |
| `actor/quang/blockstun` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/quang/guardbreak` (opt) | rig | 64×48 | 32,48 | 15×31 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/quang/getup` (opt) | rig | 64×48 | 32,48 | 15×31 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/quang/tag_in` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/quang/tag_out` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/quang/parry` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/quang/attack2.startup` (opt) | rig | 96×48 | 48,48 | 15×31 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,7,35,18 |
| `actor/quang/attack2.active` (opt) | rig | 96×48 | 48,48 | 15×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,7,35,18 |
| `actor/quang/attack2.recovery` (opt) | rig | 96×48 | 48,48 | 15×31 | 13 | 1 | yes | thu về, trông hở; hộp đòn 2,7,35,18 |
| `actor/quang/attack3.startup` (opt) | rig | 96×48 | 48,48 | 15×31 | 13 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,40,27 |
| `actor/quang/attack3.active` (opt) | rig | 96×48 | 48,48 | 15×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,40,27 |
| `actor/quang/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 15×31 | 19 | 1 | yes | thu về, trông hở; hộp đòn 0,4,40,27 |
| `actor/quang/air.startup` (opt) | rig | 80×48 | 40,48 | 15×31 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -6,-8,34,26 |
| `actor/quang/air.active` (opt) | rig | 80×48 | 40,48 | 15×31 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn -6,-8,34,26 |
| `actor/quang/air.recovery` (opt) | rig | 80×48 | 40,48 | 15×31 | 10 | 1 | yes | thu về, trông hở; hộp đòn -6,-8,34,26 |
| `actor/quang/skill1.startup` (opt) | rig | 192×48 | 96,48 | 15×31 | 14 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 6,0,128,40 |
| `actor/quang/skill1.active` (opt) | rig | 192×48 | 96,48 | 15×31 | 10 | 1 | yes | vươn tới hộp đòn; hộp đòn 6,0,128,40 |
| `actor/quang/skill1.recovery` (opt) | rig | 192×48 | 96,48 | 15×31 | 15 | 1 | yes | thu về, trông hở; hộp đòn 6,0,128,40 |
| `actor/quang/skill2.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 16 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,2,26,28 |
| `actor/quang/skill2.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 16 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,2,26,28 |
| `actor/quang/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 18 | 1 | yes | thu về, trông hở; hộp đòn -4,2,26,28 |
| `actor/quang/ultimate.startup` (opt) | rig | 192×96 | 96,96 | 15×31 | 18 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -150,0,300,90 |
| `actor/quang/ultimate.active` (opt) | rig | 192×96 | 96,96 | 15×31 | 46 | 1 | yes | vươn tới hộp đòn; hộp đòn -150,0,300,90 |
| `actor/quang/ultimate.recovery` (opt) | rig | 192×96 | 96,96 | 15×31 | 22 | 1 | yes | thu về, trông hở; hộp đòn -150,0,300,90 |
| `actor/quang/assist.startup` (opt) | rig | 192×72 | 96,72 | 15×31 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -90,0,210,60 |
| `actor/quang/assist.active` (opt) | rig | 192×72 | 96,72 | 15×31 | 8 | 1 | yes | vươn tới hộp đòn; hộp đòn -90,0,210,60 |
| `actor/quang/assist.recovery` (opt) | rig | 192×72 | 96,72 | 15×31 | 16 | 1 | yes | thu về, trông hở; hộp đòn -90,0,210,60 |
| `actor/quang/tool.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/quang/tool.active` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | vươn tới hộp đòn |
| `actor/quang/tool.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | thu về, trông hở |
| `actor/quang/flask.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/quang/flask.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/quang/flask.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | thu về, trông hở |

## `actor-linh` — Nhân vật: linh

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/linh/idle` | rig | 64×48 loop | 32,48 | 14×29 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/linh/run` | rig | 64×48 loop | 32,48 | 14×29 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/linh/jump` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đang bay lên |
| `actor/linh/fall` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đang rơi |
| `actor/linh/guard` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | vật cầm che trước ngực |
| `actor/linh/dodge` | rig | 64×48 | 32,48 | 14×29 | 22 | 2 | yes | lướt thấp |
| `actor/linh/hitstun` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | bật ngửa |
| `actor/linh/ko` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/linh/attack.startup` | rig | 64×48 | 32,48 | 14×29 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/linh/attack.active` | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/linh/attack.recovery` | rig | 64×48 | 32,48 | 14×29 | 13 | 1 | yes | thu về, trông hở |
| `actor/linh/blockstun` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/linh/guardbreak` (opt) | rig | 64×48 | 32,48 | 14×29 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/linh/getup` (opt) | rig | 64×48 | 32,48 | 14×29 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/linh/tag_in` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/linh/tag_out` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/linh/parry` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/linh/attack2.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/linh/attack2.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/linh/attack2.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | thu về, trông hở |
| `actor/linh/attack3.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 13 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/linh/attack3.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/linh/attack3.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 20 | 1 | yes | thu về, trông hở |
| `actor/linh/air.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/linh/air.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/linh/air.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 13 | 1 | yes | thu về, trông hở |
| `actor/linh/skill1.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 13 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/linh/skill1.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/linh/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 13 | 1 | yes | thu về, trông hở |
| `actor/linh/skill2.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 11 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,6,26,18 |
| `actor/linh/skill2.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,6,26,18 |
| `actor/linh/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 16 | 1 | yes | thu về, trông hở; hộp đòn 0,6,26,18 |
| `actor/linh/ultimate.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 20 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/linh/ultimate.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 40 | 1 | yes | vươn tới hộp đòn |
| `actor/linh/ultimate.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 20 | 1 | yes | thu về, trông hở |
| `actor/linh/assist.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/linh/assist.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/linh/assist.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 16 | 1 | yes | thu về, trông hở |
| `actor/linh/tool.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/linh/tool.active` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | vươn tới hộp đòn |
| `actor/linh/tool.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | thu về, trông hở |
| `actor/linh/flask.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/linh/flask.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/linh/flask.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | thu về, trông hở |

## `actor-son` — Nhân vật: son

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/son/idle` | rig | 64×48 loop | 32,48 | 18×32 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/son/run` | rig | 64×48 loop | 32,48 | 18×32 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/son/jump` | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | đang bay lên |
| `actor/son/fall` | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | đang rơi |
| `actor/son/guard` | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | vật cầm che trước ngực |
| `actor/son/dodge` | rig | 64×48 | 32,48 | 18×32 | 22 | 2 | yes | lướt thấp |
| `actor/son/hitstun` | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | bật ngửa |
| `actor/son/ko` | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/son/attack.startup` | rig | 96×48 | 48,48 | 18×32 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,7,35,18 |
| `actor/son/attack.active` | rig | 96×48 | 48,48 | 18×32 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,7,35,18 |
| `actor/son/attack.recovery` | rig | 96×48 | 48,48 | 18×32 | 15 | 1 | yes | thu về, trông hở; hộp đòn 2,7,35,18 |
| `actor/son/blockstun` (opt) | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/son/guardbreak` (opt) | rig | 64×48 | 32,48 | 18×32 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/son/getup` (opt) | rig | 64×48 | 32,48 | 18×32 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/son/tag_in` (opt) | rig | 64×48 | 32,48 | 18×32 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/son/tag_out` (opt) | rig | 64×48 | 32,48 | 18×32 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/son/parry` (opt) | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/son/attack2.startup` (opt) | rig | 96×48 | 48,48 | 18×32 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,3,38,26 |
| `actor/son/attack2.active` (opt) | rig | 96×48 | 48,48 | 18×32 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,3,38,26 |
| `actor/son/attack2.recovery` (opt) | rig | 96×48 | 48,48 | 18×32 | 16 | 1 | yes | thu về, trông hở; hộp đòn 0,3,38,26 |
| `actor/son/attack3.startup` (opt) | rig | 96×48 | 48,48 | 18×32 | 18 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,0,46,36 |
| `actor/son/attack3.active` (opt) | rig | 96×48 | 48,48 | 18×32 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,0,46,36 |
| `actor/son/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 18×32 | 22 | 1 | yes | thu về, trông hở; hộp đòn -4,0,46,36 |
| `actor/son/air.startup` (opt) | rig | 64×48 | 32,48 | 18×32 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-6,28,22 |
| `actor/son/air.active` (opt) | rig | 64×48 | 32,48 | 18×32 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-6,28,22 |
| `actor/son/air.recovery` (opt) | rig | 64×48 | 32,48 | 18×32 | 18 | 1 | yes | thu về, trông hở; hộp đòn -4,-6,28,22 |
| `actor/son/skill1.startup` (opt) | rig | 112×48 | 56,48 | 18×32 | 13 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 16,0,28,38 |
| `actor/son/skill1.active` (opt) | rig | 112×48 | 56,48 | 18×32 | 2 | 1 | yes | vươn tới hộp đòn; hộp đòn 16,0,28,38 |
| `actor/son/skill1.recovery` (opt) | rig | 112×48 | 56,48 | 18×32 | 14 | 1 | yes | thu về, trông hở; hộp đòn 16,0,28,38 |
| `actor/son/skill2.startup` (opt) | rig | 96×48 | 48,48 | 18×32 | 20 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,36,24 |
| `actor/son/skill2.active` (opt) | rig | 96×48 | 48,48 | 18×32 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,36,24 |
| `actor/son/skill2.recovery` (opt) | rig | 96×48 | 48,48 | 18×32 | 24 | 1 | yes | thu về, trông hở; hộp đòn 0,0,36,24 |
| `actor/son/ultimate.startup` (opt) | rig | 64×48 | 32,48 | 18×32 | 24 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/son/ultimate.active` (opt) | rig | 64×48 | 32,48 | 18×32 | 40 | 1 | yes | vươn tới hộp đòn |
| `actor/son/ultimate.recovery` (opt) | rig | 64×48 | 32,48 | 18×32 | 24 | 1 | yes | thu về, trông hở |
| `actor/son/assist.startup` (opt) | rig | 64×48 | 32,48 | 18×32 | 4 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/son/assist.active` (opt) | rig | 64×48 | 32,48 | 18×32 | 48 | 1 | yes | vươn tới hộp đòn |
| `actor/son/assist.recovery` (opt) | rig | 64×48 | 32,48 | 18×32 | 12 | 1 | yes | thu về, trông hở |
| `actor/son/tool.startup` (opt) | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/son/tool.active` (opt) | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | vươn tới hộp đòn |
| `actor/son/tool.recovery` (opt) | rig | 64×48 | 32,48 | 18×32 | · | 1 | yes | thu về, trông hở |
| `actor/son/flask.startup` (opt) | rig | 64×48 | 32,48 | 18×32 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/son/flask.active` (opt) | rig | 64×48 | 32,48 | 18×32 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/son/flask.recovery` (opt) | rig | 64×48 | 32,48 | 18×32 | 14 | 1 | yes | thu về, trông hở |

## `actor-minh` — Nhân vật: minh

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/minh/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/minh/run` | rig | 64×48 loop | 32,48 | 14×30 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/minh/jump` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đang bay lên |
| `actor/minh/fall` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đang rơi |
| `actor/minh/guard` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | vật cầm che trước ngực |
| `actor/minh/dodge` | rig | 64×48 | 32,48 | 14×30 | 22 | 2 | yes | lướt thấp |
| `actor/minh/hitstun` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | bật ngửa |
| `actor/minh/ko` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/minh/attack.startup` | rig | 80×48 | 40,48 | 14×30 | 4 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,9,28,15 |
| `actor/minh/attack.active` | rig | 80×48 | 40,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,9,28,15 |
| `actor/minh/attack.recovery` | rig | 80×48 | 40,48 | 14×30 | 8 | 1 | yes | thu về, trông hở; hộp đòn 2,9,28,15 |
| `actor/minh/blockstun` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/minh/guardbreak` (opt) | rig | 64×48 | 32,48 | 14×30 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/minh/getup` (opt) | rig | 64×48 | 32,48 | 14×30 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/minh/tag_in` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/minh/tag_out` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/minh/parry` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/minh/attack2.startup` (opt) | rig | 80×48 | 40,48 | 14×30 | 4 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,7,30,17 |
| `actor/minh/attack2.active` (opt) | rig | 80×48 | 40,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,7,30,17 |
| `actor/minh/attack2.recovery` (opt) | rig | 80×48 | 40,48 | 14×30 | 10 | 1 | yes | thu về, trông hở; hộp đòn 2,7,30,17 |
| `actor/minh/attack3.startup` (opt) | rig | 96×48 | 48,48 | 14×30 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,36,26 |
| `actor/minh/attack3.active` (opt) | rig | 96×48 | 48,48 | 14×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,36,26 |
| `actor/minh/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 14×30 | 15 | 1 | yes | thu về, trông hở; hộp đòn 0,4,36,26 |
| `actor/minh/air.startup` (opt) | rig | 80×48 | 40,48 | 14×30 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -6,-6,34,25 |
| `actor/minh/air.active` (opt) | rig | 80×48 | 40,48 | 14×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -6,-6,34,25 |
| `actor/minh/air.recovery` (opt) | rig | 80×48 | 40,48 | 14×30 | 9 | 1 | yes | thu về, trông hở; hộp đòn -6,-6,34,25 |
| `actor/minh/skill1.startup` (opt) | rig | 80×48 | 40,48 | 14×30 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,30,30 |
| `actor/minh/skill1.active` (opt) | rig | 80×48 | 40,48 | 14×30 | 10 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,30,30 |
| `actor/minh/skill1.recovery` (opt) | rig | 80×48 | 40,48 | 14×30 | 16 | 1 | yes | thu về, trông hở; hộp đòn 0,4,30,30 |
| `actor/minh/skill2.startup` (opt) | rig | 80×48 | 40,48 | 14×30 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -14,-4,46,36 |
| `actor/minh/skill2.active` (opt) | rig | 80×48 | 40,48 | 14×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -14,-4,46,36 |
| `actor/minh/skill2.recovery` (opt) | rig | 80×48 | 40,48 | 14×30 | 18 | 1 | yes | thu về, trông hở; hộp đòn -14,-4,46,36 |
| `actor/minh/ultimate.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 16 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/minh/ultimate.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 40 | 1 | yes | vươn tới hộp đòn |
| `actor/minh/ultimate.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 20 | 1 | yes | thu về, trông hở |
| `actor/minh/assist.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/minh/assist.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 6 | 1 | yes | vươn tới hộp đòn |
| `actor/minh/assist.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | thu về, trông hở |
| `actor/minh/redirect.startup` (opt) | rig | 80×48 | 40,48 | 14×30 | 4 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -14,-4,46,36 |
| `actor/minh/redirect.active` (opt) | rig | 80×48 | 40,48 | 14×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -14,-4,46,36 |
| `actor/minh/redirect.recovery` (opt) | rig | 80×48 | 40,48 | 14×30 | 14 | 1 | yes | thu về, trông hở; hộp đòn -14,-4,46,36 |
| `actor/minh/tool.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/minh/tool.active` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | vươn tới hộp đòn |
| `actor/minh/tool.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | thu về, trông hở |
| `actor/minh/flask.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/minh/flask.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/minh/flask.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | thu về, trông hở |

## `actor-vy` — Nhân vật: vy

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/vy/idle` | rig | 64×48 loop | 32,48 | 14×29 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/vy/run` | rig | 64×48 loop | 32,48 | 14×29 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/vy/jump` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đang bay lên |
| `actor/vy/fall` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đang rơi |
| `actor/vy/guard` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | vật cầm che trước ngực |
| `actor/vy/dodge` | rig | 64×48 | 32,48 | 14×29 | 22 | 2 | yes | lướt thấp |
| `actor/vy/hitstun` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | bật ngửa |
| `actor/vy/ko` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/vy/attack.startup` | rig | 112×48 | 56,48 | 14×29 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,8,42,16 |
| `actor/vy/attack.active` | rig | 112×48 | 56,48 | 14×29 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,8,42,16 |
| `actor/vy/attack.recovery` | rig | 112×48 | 56,48 | 14×29 | 11 | 1 | yes | thu về, trông hở; hộp đòn 2,8,42,16 |
| `actor/vy/blockstun` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/vy/guardbreak` (opt) | rig | 64×48 | 32,48 | 14×29 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/vy/getup` (opt) | rig | 64×48 | 32,48 | 14×29 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/vy/tag_in` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/vy/tag_out` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/vy/parry` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/vy/attack2.startup` (opt) | rig | 112×48 | 56,48 | 14×29 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,6,44,18 |
| `actor/vy/attack2.active` (opt) | rig | 112×48 | 56,48 | 14×29 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,6,44,18 |
| `actor/vy/attack2.recovery` (opt) | rig | 112×48 | 56,48 | 14×29 | 12 | 1 | yes | thu về, trông hở; hộp đòn 2,6,44,18 |
| `actor/vy/attack3.startup` (opt) | rig | 112×48 | 56,48 | 14×29 | 11 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,2,50,28 |
| `actor/vy/attack3.active` (opt) | rig | 112×48 | 56,48 | 14×29 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,2,50,28 |
| `actor/vy/attack3.recovery` (opt) | rig | 112×48 | 56,48 | 14×29 | 18 | 1 | yes | thu về, trông hở; hộp đòn 0,2,50,28 |
| `actor/vy/air.startup` (opt) | rig | 80×48 | 40,48 | 14×29 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-8,38,24 |
| `actor/vy/air.active` (opt) | rig | 80×48 | 40,48 | 14×29 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-8,38,24 |
| `actor/vy/air.recovery` (opt) | rig | 80×48 | 40,48 | 14×29 | 12 | 1 | yes | thu về, trông hở; hộp đòn -4,-8,38,24 |
| `actor/vy/skill1.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/vy/skill1.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/vy/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | thu về, trông hở |
| `actor/vy/skill2.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -26,0,52,34 |
| `actor/vy/skill2.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn; hộp đòn -26,0,52,34 |
| `actor/vy/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 12 | 1 | yes | thu về, trông hở; hộp đòn -26,0,52,34 |
| `actor/vy/ultimate.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 20 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/vy/ultimate.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 44 | 1 | yes | vươn tới hộp đòn |
| `actor/vy/ultimate.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 20 | 1 | yes | thu về, trông hở |
| `actor/vy/assist.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/vy/assist.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/vy/assist.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | thu về, trông hở |
| `actor/vy/wing_attack.startup` (opt) | rig | 80×48 | 40,48 | 14×29 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,9,28,16 |
| `actor/vy/wing_attack.active` (opt) | rig | 80×48 | 40,48 | 14×29 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,9,28,16 |
| `actor/vy/wing_attack.recovery` (opt) | rig | 80×48 | 40,48 | 14×29 | 9 | 1 | yes | thu về, trông hở; hộp đòn 2,9,28,16 |
| `actor/vy/wing_attack2.startup` (opt) | rig | 80×48 | 40,48 | 14×29 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,7,30,18 |
| `actor/vy/wing_attack2.active` (opt) | rig | 80×48 | 40,48 | 14×29 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,7,30,18 |
| `actor/vy/wing_attack2.recovery` (opt) | rig | 80×48 | 40,48 | 14×29 | 10 | 1 | yes | thu về, trông hở; hộp đòn 2,7,30,18 |
| `actor/vy/wing_attack3.startup` (opt) | rig | 80×48 | 40,48 | 14×29 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,5,34,28 |
| `actor/vy/wing_attack3.active` (opt) | rig | 80×48 | 40,48 | 14×29 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,5,34,28 |
| `actor/vy/wing_attack3.recovery` (opt) | rig | 80×48 | 40,48 | 14×29 | 15 | 1 | yes | thu về, trông hở; hộp đòn 0,5,34,28 |
| `actor/vy/wing_air.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -8,-8,34,28 |
| `actor/vy/wing_air.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn -8,-8,34,28 |
| `actor/vy/wing_air.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 9 | 1 | yes | thu về, trông hở; hộp đòn -8,-8,34,28 |
| `actor/vy/spore.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 60 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/vy/spore.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 180 | 1 | yes | vươn tới hộp đòn |
| `actor/vy/spore.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 0 | 1 | yes | thu về, trông hở |
| `actor/vy/tool.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/vy/tool.active` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | vươn tới hộp đòn |
| `actor/vy/tool.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | thu về, trông hở |
| `actor/vy/flask.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/vy/flask.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/vy/flask.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | thu về, trông hở |

## `actor-duong` — Nhân vật: duong

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/duong/idle` | rig | 64×48 loop | 32,48 | 15×31 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/duong/run` | rig | 64×48 loop | 32,48 | 15×31 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/duong/jump` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | đang bay lên |
| `actor/duong/fall` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | đang rơi |
| `actor/duong/guard` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | vật cầm che trước ngực |
| `actor/duong/dodge` | rig | 64×48 | 32,48 | 15×31 | 22 | 2 | yes | lướt thấp |
| `actor/duong/hitstun` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | bật ngửa |
| `actor/duong/ko` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/duong/attack.startup` | rig | 96×48 | 48,48 | 15×31 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,8,36,16 |
| `actor/duong/attack.active` | rig | 96×48 | 48,48 | 15×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,8,36,16 |
| `actor/duong/attack.recovery` | rig | 96×48 | 48,48 | 15×31 | 12 | 1 | yes | thu về, trông hở; hộp đòn 2,8,36,16 |
| `actor/duong/blockstun` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/duong/guardbreak` (opt) | rig | 64×48 | 32,48 | 15×31 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/duong/getup` (opt) | rig | 64×48 | 32,48 | 15×31 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/duong/tag_in` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/duong/tag_out` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/duong/parry` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/duong/attack2.startup` (opt) | rig | 96×48 | 48,48 | 15×31 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,6,38,18 |
| `actor/duong/attack2.active` (opt) | rig | 96×48 | 48,48 | 15×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,6,38,18 |
| `actor/duong/attack2.recovery` (opt) | rig | 96×48 | 48,48 | 15×31 | 13 | 1 | yes | thu về, trông hở; hộp đòn 2,6,38,18 |
| `actor/duong/attack3.startup` (opt) | rig | 96×48 | 48,48 | 15×31 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,3,42,28 |
| `actor/duong/attack3.active` (opt) | rig | 96×48 | 48,48 | 15×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,3,42,28 |
| `actor/duong/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 15×31 | 18 | 1 | yes | thu về, trông hở; hộp đòn 0,3,42,28 |
| `actor/duong/air.startup` (opt) | rig | 80×48 | 40,48 | 15×31 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-8,34,26 |
| `actor/duong/air.active` (opt) | rig | 80×48 | 40,48 | 15×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-8,34,26 |
| `actor/duong/air.recovery` (opt) | rig | 80×48 | 40,48 | 15×31 | 11 | 1 | yes | thu về, trông hở; hộp đòn -4,-8,34,26 |
| `actor/duong/skill1.startup` (opt) | rig | 96×48 | 48,48 | 15×31 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 8,0,34,30 |
| `actor/duong/skill1.active` (opt) | rig | 96×48 | 48,48 | 15×31 | 2 | 1 | yes | vươn tới hộp đòn; hộp đòn 8,0,34,30 |
| `actor/duong/skill1.recovery` (opt) | rig | 96×48 | 48,48 | 15×31 | 12 | 1 | yes | thu về, trông hở; hộp đòn 8,0,34,30 |
| `actor/duong/skill2.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/duong/skill2.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/duong/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | thu về, trông hở |
| `actor/duong/ultimate.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 18 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/duong/ultimate.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 40 | 1 | yes | vươn tới hộp đòn |
| `actor/duong/ultimate.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 20 | 1 | yes | thu về, trông hở |
| `actor/duong/assist.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/duong/assist.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/duong/assist.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | thu về, trông hở |
| `actor/duong/deck.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 1 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/duong/deck.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 239 | 1 | yes | vươn tới hộp đòn |
| `actor/duong/deck.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 0 | 1 | yes | thu về, trông hở |
| `actor/duong/tool.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/duong/tool.active` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | vươn tới hộp đòn |
| `actor/duong/tool.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | thu về, trông hở |
| `actor/duong/flask.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/duong/flask.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/duong/flask.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | thu về, trông hở |

## `actor-lam` — Nhân vật: lam

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/lam/idle` | rig | 64×48 loop | 32,48 | 15×30 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/lam/run` | rig | 64×48 loop | 32,48 | 15×30 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/lam/jump` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | đang bay lên |
| `actor/lam/fall` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | đang rơi |
| `actor/lam/guard` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | vật cầm che trước ngực |
| `actor/lam/dodge` | rig | 64×48 | 32,48 | 15×30 | 22 | 2 | yes | lướt thấp |
| `actor/lam/hitstun` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | bật ngửa |
| `actor/lam/ko` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/lam/attack.startup` | rig | 128×48 | 64,48 | 15×30 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,8,50,14 |
| `actor/lam/attack.active` | rig | 128×48 | 64,48 | 15×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,8,50,14 |
| `actor/lam/attack.recovery` | rig | 128×48 | 64,48 | 15×30 | 13 | 1 | yes | thu về, trông hở; hộp đòn 4,8,50,14 |
| `actor/lam/blockstun` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/lam/guardbreak` (opt) | rig | 64×48 | 32,48 | 15×30 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/lam/getup` (opt) | rig | 64×48 | 32,48 | 15×30 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/lam/tag_in` (opt) | rig | 64×48 | 32,48 | 15×30 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/lam/tag_out` (opt) | rig | 64×48 | 32,48 | 15×30 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/lam/parry` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/lam/attack2.startup` (opt) | rig | 128×48 | 64,48 | 15×30 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,6,52,18 |
| `actor/lam/attack2.active` (opt) | rig | 128×48 | 64,48 | 15×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,6,52,18 |
| `actor/lam/attack2.recovery` (opt) | rig | 128×48 | 64,48 | 15×30 | 14 | 1 | yes | thu về, trông hở; hộp đòn 4,6,52,18 |
| `actor/lam/attack3.startup` (opt) | rig | 128×48 | 64,48 | 15×30 | 13 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,2,58,28 |
| `actor/lam/attack3.active` (opt) | rig | 128×48 | 64,48 | 15×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,2,58,28 |
| `actor/lam/attack3.recovery` (opt) | rig | 128×48 | 64,48 | 15×30 | 20 | 1 | yes | thu về, trông hở; hộp đòn 0,2,58,28 |
| `actor/lam/air.startup` (opt) | rig | 96×48 | 48,48 | 15×30 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -2,-8,44,22 |
| `actor/lam/air.active` (opt) | rig | 96×48 | 48,48 | 15×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -2,-8,44,22 |
| `actor/lam/air.recovery` (opt) | rig | 96×48 | 48,48 | 15×30 | 12 | 1 | yes | thu về, trông hở; hộp đòn -2,-8,44,22 |
| `actor/lam/skill1.startup` (opt) | rig | 192×48 | 96,48 | 15×30 | 14 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 8,4,112,22 |
| `actor/lam/skill1.active` (opt) | rig | 192×48 | 96,48 | 15×30 | 6 | 1 | yes | vươn tới hộp đòn; hộp đòn 8,4,112,22 |
| `actor/lam/skill1.recovery` (opt) | rig | 192×48 | 96,48 | 15×30 | 16 | 1 | yes | thu về, trông hở; hộp đòn 8,4,112,22 |
| `actor/lam/skill2.startup` (opt) | rig | 112×56 | 56,56 | 15×30 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -44,0,88,44 |
| `actor/lam/skill2.active` (opt) | rig | 112×56 | 56,56 | 15×30 | 8 | 1 | yes | vươn tới hộp đòn; hộp đòn -44,0,88,44 |
| `actor/lam/skill2.recovery` (opt) | rig | 112×56 | 56,56 | 15×30 | 16 | 1 | yes | thu về, trông hở; hộp đòn -44,0,88,44 |
| `actor/lam/ultimate.startup` (opt) | rig | 192×72 | 96,72 | 15×30 | 20 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -190,0,380,60 |
| `actor/lam/ultimate.active` (opt) | rig | 192×72 | 96,72 | 15×30 | 46 | 1 | yes | vươn tới hộp đòn; hộp đòn -190,0,380,60 |
| `actor/lam/ultimate.recovery` (opt) | rig | 192×72 | 96,72 | 15×30 | 22 | 1 | yes | thu về, trông hở; hộp đòn -190,0,380,60 |
| `actor/lam/assist.startup` (opt) | rig | 144×48 | 72,48 | 15×30 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -46,0,112,40 |
| `actor/lam/assist.active` (opt) | rig | 144×48 | 72,48 | 15×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -46,0,112,40 |
| `actor/lam/assist.recovery` (opt) | rig | 144×48 | 72,48 | 15×30 | 14 | 1 | yes | thu về, trông hở; hộp đòn -46,0,112,40 |
| `actor/lam/tool.startup` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/lam/tool.active` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | vươn tới hộp đòn |
| `actor/lam/tool.recovery` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | thu về, trông hở |
| `actor/lam/flask.startup` (opt) | rig | 64×48 | 32,48 | 15×30 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/lam/flask.active` (opt) | rig | 64×48 | 32,48 | 15×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/lam/flask.recovery` (opt) | rig | 64×48 | 32,48 | 15×30 | 14 | 1 | yes | thu về, trông hở |

## `actor-phong` — Nhân vật: phong

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/phong/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/phong/run` | rig | 64×48 loop | 32,48 | 14×30 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/phong/jump` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đang bay lên |
| `actor/phong/fall` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đang rơi |
| `actor/phong/guard` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | vật cầm che trước ngực |
| `actor/phong/dodge` | rig | 64×48 | 32,48 | 14×30 | 22 | 2 | yes | lướt thấp |
| `actor/phong/hitstun` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | bật ngửa |
| `actor/phong/ko` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/phong/attack.startup` | rig | 80×48 | 40,48 | 14×30 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,9,30,15 |
| `actor/phong/attack.active` | rig | 80×48 | 40,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,9,30,15 |
| `actor/phong/attack.recovery` | rig | 80×48 | 40,48 | 14×30 | 10 | 1 | yes | thu về, trông hở; hộp đòn 2,9,30,15 |
| `actor/phong/blockstun` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/phong/guardbreak` (opt) | rig | 64×48 | 32,48 | 14×30 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/phong/getup` (opt) | rig | 64×48 | 32,48 | 14×30 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/phong/tag_in` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/phong/tag_out` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/phong/parry` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/phong/attack2.startup` (opt) | rig | 80×48 | 40,48 | 14×30 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,7,32,17 |
| `actor/phong/attack2.active` (opt) | rig | 80×48 | 40,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,7,32,17 |
| `actor/phong/attack2.recovery` (opt) | rig | 80×48 | 40,48 | 14×30 | 11 | 1 | yes | thu về, trông hở; hộp đòn 2,7,32,17 |
| `actor/phong/attack3.startup` (opt) | rig | 96×48 | 48,48 | 14×30 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,5,36,32 |
| `actor/phong/attack3.active` (opt) | rig | 96×48 | 48,48 | 14×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,5,36,32 |
| `actor/phong/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 14×30 | 17 | 1 | yes | thu về, trông hở; hộp đòn 0,5,36,32 |
| `actor/phong/air.startup` (opt) | rig | 80×48 | 40,48 | 14×30 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -10,-10,38,32 |
| `actor/phong/air.active` (opt) | rig | 80×48 | 40,48 | 14×30 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn -10,-10,38,32 |
| `actor/phong/air.recovery` (opt) | rig | 80×48 | 40,48 | 14×30 | 8 | 1 | yes | thu về, trông hở; hộp đòn -10,-10,38,32 |
| `actor/phong/skill1.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/phong/skill1.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/phong/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 12 | 1 | yes | thu về, trông hở |
| `actor/phong/skill2.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -8,-8,34,34 |
| `actor/phong/skill2.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 10 | 1 | yes | vươn tới hộp đòn; hộp đòn -8,-8,34,34 |
| `actor/phong/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 20 | 1 | yes | thu về, trông hở; hộp đòn -8,-8,34,34 |
| `actor/phong/ultimate.startup` (opt) | rig | 192×112 | 96,112 | 14×30 | 20 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -160,0,320,100 |
| `actor/phong/ultimate.active` (opt) | rig | 192×112 | 96,112 | 14×30 | 48 | 1 | yes | vươn tới hộp đòn; hộp đòn -160,0,320,100 |
| `actor/phong/ultimate.recovery` (opt) | rig | 192×112 | 96,112 | 14×30 | 22 | 1 | yes | thu về, trông hở; hộp đòn -160,0,320,100 |
| `actor/phong/assist.startup` (opt) | rig | 112×72 | 56,72 | 14×30 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -46,0,96,60 |
| `actor/phong/assist.active` (opt) | rig | 112×72 | 56,72 | 14×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -46,0,96,60 |
| `actor/phong/assist.recovery` (opt) | rig | 112×72 | 56,72 | 14×30 | 14 | 1 | yes | thu về, trông hở; hộp đòn -46,0,96,60 |
| `actor/phong/updraft.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 1 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/phong/updraft.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 149 | 1 | yes | vươn tới hộp đòn |
| `actor/phong/updraft.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 0 | 1 | yes | thu về, trông hở |
| `actor/phong/tool.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/phong/tool.active` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | vươn tới hộp đòn |
| `actor/phong/tool.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | thu về, trông hở |
| `actor/phong/flask.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/phong/flask.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/phong/flask.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | thu về, trông hở |

## `actor-dat` — Nhân vật: dat

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/dat/idle` | rig | 64×48 loop | 32,48 | 13×27 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/dat/run` | rig | 64×48 loop | 32,48 | 13×27 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/dat/jump` | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | đang bay lên |
| `actor/dat/fall` | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | đang rơi |
| `actor/dat/guard` | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | vật cầm che trước ngực |
| `actor/dat/dodge` | rig | 64×48 | 32,48 | 13×27 | 22 | 2 | yes | lướt thấp |
| `actor/dat/hitstun` | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | bật ngửa |
| `actor/dat/ko` | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/dat/attack.startup` | rig | 80×48 | 40,48 | 13×27 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,8,27,15 |
| `actor/dat/attack.active` | rig | 80×48 | 40,48 | 13×27 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,8,27,15 |
| `actor/dat/attack.recovery` | rig | 80×48 | 40,48 | 13×27 | 11 | 1 | yes | thu về, trông hở; hộp đòn 2,8,27,15 |
| `actor/dat/blockstun` (opt) | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/dat/guardbreak` (opt) | rig | 64×48 | 32,48 | 13×27 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/dat/getup` (opt) | rig | 64×48 | 32,48 | 13×27 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/dat/tag_in` (opt) | rig | 64×48 | 32,48 | 13×27 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/dat/tag_out` (opt) | rig | 64×48 | 32,48 | 13×27 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/dat/parry` (opt) | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/dat/attack2.startup` (opt) | rig | 80×48 | 40,48 | 13×27 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,6,29,17 |
| `actor/dat/attack2.active` (opt) | rig | 80×48 | 40,48 | 13×27 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,6,29,17 |
| `actor/dat/attack2.recovery` (opt) | rig | 80×48 | 40,48 | 13×27 | 12 | 1 | yes | thu về, trông hở; hộp đòn 2,6,29,17 |
| `actor/dat/attack3.startup` (opt) | rig | 96×48 | 48,48 | 13×27 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,35,28 |
| `actor/dat/attack3.active` (opt) | rig | 96×48 | 48,48 | 13×27 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,35,28 |
| `actor/dat/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 13×27 | 19 | 1 | yes | thu về, trông hở; hộp đòn 0,4,35,28 |
| `actor/dat/air.startup` (opt) | rig | 80×48 | 40,48 | 13×27 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-7,32,25 |
| `actor/dat/air.active` (opt) | rig | 80×48 | 40,48 | 13×27 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-7,32,25 |
| `actor/dat/air.recovery` (opt) | rig | 80×48 | 40,48 | 13×27 | 10 | 1 | yes | thu về, trông hở; hộp đòn -4,-7,32,25 |
| `actor/dat/toan.startup` (opt) | rig | 96×48 | 48,48 | 13×27 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,0,46,34 |
| `actor/dat/toan.active` (opt) | rig | 96×48 | 48,48 | 13×27 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,0,46,34 |
| `actor/dat/toan.recovery` (opt) | rig | 96×48 | 48,48 | 13×27 | 15 | 1 | yes | thu về, trông hở; hộp đòn -4,0,46,34 |
| `actor/dat/ly.startup` (opt) | rig | 192×48 | 96,48 | 13×27 | 11 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -6,0,104,40 |
| `actor/dat/ly.active` (opt) | rig | 192×48 | 96,48 | 13×27 | 6 | 1 | yes | vươn tới hộp đòn; hộp đòn -6,0,104,40 |
| `actor/dat/ly.recovery` (opt) | rig | 192×48 | 96,48 | 13×27 | 16 | 1 | yes | thu về, trông hở; hộp đòn -6,0,104,40 |
| `actor/dat/hoa.startup` (opt) | rig | 64×48 | 32,48 | 13×27 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/dat/hoa.active` (opt) | rig | 64×48 | 32,48 | 13×27 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/dat/hoa.recovery` (opt) | rig | 64×48 | 32,48 | 13×27 | 14 | 1 | yes | thu về, trông hở |
| `actor/dat/sinh.startup` (opt) | rig | 64×48 | 32,48 | 13×27 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/dat/sinh.active` (opt) | rig | 64×48 | 32,48 | 13×27 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/dat/sinh.recovery` (opt) | rig | 64×48 | 32,48 | 13×27 | 13 | 1 | yes | thu về, trông hở |
| `actor/dat/skill2.startup` (opt) | rig | 64×48 | 32,48 | 13×27 | 3 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/dat/skill2.active` (opt) | rig | 64×48 | 32,48 | 13×27 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/dat/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 13×27 | 9 | 1 | yes | thu về, trông hở |
| `actor/dat/ultimate.startup` (opt) | rig | 192×96 | 96,96 | 13×27 | 18 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -90,0,180,80 |
| `actor/dat/ultimate.active` (opt) | rig | 192×96 | 96,96 | 13×27 | 44 | 1 | yes | vươn tới hộp đòn; hộp đòn -90,0,180,80 |
| `actor/dat/ultimate.recovery` (opt) | rig | 192×96 | 96,96 | 13×27 | 22 | 1 | yes | thu về, trông hở; hộp đòn -90,0,180,80 |
| `actor/dat/assist.startup` (opt) | rig | 64×48 | 32,48 | 13×27 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/dat/assist.active` (opt) | rig | 64×48 | 32,48 | 13×27 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/dat/assist.recovery` (opt) | rig | 64×48 | 32,48 | 13×27 | 14 | 1 | yes | thu về, trông hở |
| `actor/dat/drop.startup` (opt) | rig | 64×48 | 32,48 | 13×27 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/dat/drop.active` (opt) | rig | 64×48 | 32,48 | 13×27 | 1 | 1 | yes | vươn tới hộp đòn |
| `actor/dat/drop.recovery` (opt) | rig | 64×48 | 32,48 | 13×27 | 0 | 1 | yes | thu về, trông hở |
| `actor/dat/seed.startup` (opt) | rig | 64×48 | 32,48 | 13×27 | 24 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/dat/seed.active` (opt) | rig | 64×48 | 32,48 | 13×27 | 130 | 1 | yes | vươn tới hộp đòn |
| `actor/dat/seed.recovery` (opt) | rig | 64×48 | 32,48 | 13×27 | 0 | 1 | yes | thu về, trông hở |
| `actor/dat/tool.startup` (opt) | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/dat/tool.active` (opt) | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | vươn tới hộp đòn |
| `actor/dat/tool.recovery` (opt) | rig | 64×48 | 32,48 | 13×27 | · | 1 | yes | thu về, trông hở |
| `actor/dat/flask.startup` (opt) | rig | 64×48 | 32,48 | 13×27 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/dat/flask.active` (opt) | rig | 64×48 | 32,48 | 13×27 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/dat/flask.recovery` (opt) | rig | 64×48 | 32,48 | 13×27 | 14 | 1 | yes | thu về, trông hở |

## `actor-quyen` — Nhân vật: quyen

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/quyen/idle` | rig | 64×48 loop | 32,48 | 14×29 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/quyen/run` | rig | 64×48 loop | 32,48 | 14×29 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/quyen/jump` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đang bay lên |
| `actor/quyen/fall` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đang rơi |
| `actor/quyen/guard` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | vật cầm che trước ngực |
| `actor/quyen/dodge` | rig | 64×48 | 32,48 | 14×29 | 22 | 2 | yes | lướt thấp |
| `actor/quyen/hitstun` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | bật ngửa |
| `actor/quyen/ko` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/quyen/attack.startup` | rig | 80×48 | 40,48 | 14×29 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,8,29,16 |
| `actor/quyen/attack.active` | rig | 80×48 | 40,48 | 14×29 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,8,29,16 |
| `actor/quyen/attack.recovery` | rig | 80×48 | 40,48 | 14×29 | 10 | 1 | yes | thu về, trông hở; hộp đòn 2,8,29,16 |
| `actor/quyen/blockstun` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/quyen/guardbreak` (opt) | rig | 64×48 | 32,48 | 14×29 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/quyen/getup` (opt) | rig | 64×48 | 32,48 | 14×29 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/quyen/tag_in` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/quyen/tag_out` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/quyen/parry` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/quyen/attack2.startup` (opt) | rig | 80×48 | 40,48 | 14×29 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,6,32,18 |
| `actor/quyen/attack2.active` (opt) | rig | 80×48 | 40,48 | 14×29 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,6,32,18 |
| `actor/quyen/attack2.recovery` (opt) | rig | 80×48 | 40,48 | 14×29 | 12 | 1 | yes | thu về, trông hở; hộp đòn 2,6,32,18 |
| `actor/quyen/attack3.startup` (opt) | rig | 96×48 | 48,48 | 14×29 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,37,28 |
| `actor/quyen/attack3.active` (opt) | rig | 96×48 | 48,48 | 14×29 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,37,28 |
| `actor/quyen/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 14×29 | 17 | 1 | yes | thu về, trông hở; hộp đòn 0,4,37,28 |
| `actor/quyen/air.startup` (opt) | rig | 80×48 | 40,48 | 14×29 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-6,32,25 |
| `actor/quyen/air.active` (opt) | rig | 80×48 | 40,48 | 14×29 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-6,32,25 |
| `actor/quyen/air.recovery` (opt) | rig | 80×48 | 40,48 | 14×29 | 9 | 1 | yes | thu về, trông hở; hộp đòn -4,-6,32,25 |
| `actor/quyen/skill1.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/quyen/skill1.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/quyen/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 10 | 1 | yes | thu về, trông hở |
| `actor/quyen/skill2.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 3 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/quyen/skill2.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 20 | 1 | yes | vươn tới hộp đòn |
| `actor/quyen/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 16 | 1 | yes | thu về, trông hở |
| `actor/quyen/ultimate.startup` (opt) | rig | 160×80 | 80,80 | 14×29 | 18 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -70,0,140,60 |
| `actor/quyen/ultimate.active` (opt) | rig | 160×80 | 80,80 | 14×29 | 40 | 1 | yes | vươn tới hộp đòn; hộp đòn -70,0,140,60 |
| `actor/quyen/ultimate.recovery` (opt) | rig | 160×80 | 80,80 | 14×29 | 22 | 1 | yes | thu về, trông hở; hộp đòn -70,0,140,60 |
| `actor/quyen/assist.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/quyen/assist.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/quyen/assist.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 16 | 1 | yes | thu về, trông hở |
| `actor/quyen/recite.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 3 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/quyen/recite.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/quyen/recite.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | thu về, trông hở |
| `actor/quyen/tool.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/quyen/tool.active` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | vươn tới hộp đòn |
| `actor/quyen/tool.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | thu về, trông hở |
| `actor/quyen/flask.startup` (opt) | rig | 64×48 | 32,48 | 14×29 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/quyen/flask.active` (opt) | rig | 64×48 | 32,48 | 14×29 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/quyen/flask.recovery` (opt) | rig | 64×48 | 32,48 | 14×29 | 14 | 1 | yes | thu về, trông hở |

## `actor-lang` — Nhân vật: lang

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/lang/idle` | rig | 64×48 loop | 32,48 | 14×32 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/lang/run` | rig | 64×48 loop | 32,48 | 14×32 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/lang/jump` | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | đang bay lên |
| `actor/lang/fall` | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | đang rơi |
| `actor/lang/guard` | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | vật cầm che trước ngực |
| `actor/lang/dodge` | rig | 64×48 | 32,48 | 14×32 | 22 | 2 | yes | lướt thấp |
| `actor/lang/hitstun` | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | bật ngửa |
| `actor/lang/ko` | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/lang/attack.startup` | rig | 96×48 | 48,48 | 14×32 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,9,34,15 |
| `actor/lang/attack.active` | rig | 96×48 | 48,48 | 14×32 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,9,34,15 |
| `actor/lang/attack.recovery` | rig | 96×48 | 48,48 | 14×32 | 10 | 1 | yes | thu về, trông hở; hộp đòn 2,9,34,15 |
| `actor/lang/blockstun` (opt) | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/lang/guardbreak` (opt) | rig | 64×48 | 32,48 | 14×32 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/lang/getup` (opt) | rig | 64×48 | 32,48 | 14×32 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/lang/tag_in` (opt) | rig | 64×48 | 32,48 | 14×32 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/lang/tag_out` (opt) | rig | 64×48 | 32,48 | 14×32 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/lang/parry` (opt) | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/lang/attack2.startup` (opt) | rig | 96×48 | 48,48 | 14×32 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,6,36,18 |
| `actor/lang/attack2.active` (opt) | rig | 96×48 | 48,48 | 14×32 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,6,36,18 |
| `actor/lang/attack2.recovery` (opt) | rig | 96×48 | 48,48 | 14×32 | 12 | 1 | yes | thu về, trông hở; hộp đòn 2,6,36,18 |
| `actor/lang/attack3.startup` (opt) | rig | 96×48 | 48,48 | 14×32 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,2,42,24 |
| `actor/lang/attack3.active` (opt) | rig | 96×48 | 48,48 | 14×32 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,2,42,24 |
| `actor/lang/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 14×32 | 20 | 1 | yes | thu về, trông hở; hộp đòn 0,2,42,24 |
| `actor/lang/air.startup` (opt) | rig | 80×48 | 40,48 | 14×32 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-7,34,26 |
| `actor/lang/air.active` (opt) | rig | 80×48 | 40,48 | 14×32 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-7,34,26 |
| `actor/lang/air.recovery` (opt) | rig | 80×48 | 40,48 | 14×32 | 9 | 1 | yes | thu về, trông hở; hộp đòn -4,-7,34,26 |
| `actor/lang/skill1.startup` (opt) | rig | 64×48 | 32,48 | 14×32 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -8,0,34,26 |
| `actor/lang/skill1.active` (opt) | rig | 64×48 | 32,48 | 14×32 | 10 | 1 | yes | vươn tới hộp đòn; hộp đòn -8,0,34,26 |
| `actor/lang/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 14×32 | 15 | 1 | yes | thu về, trông hở; hộp đòn -8,0,34,26 |
| `actor/lang/skill2.startup` (opt) | rig | 64×48 | 32,48 | 14×32 | 3 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/lang/skill2.active` (opt) | rig | 64×48 | 32,48 | 14×32 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/lang/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 14×32 | 6 | 1 | yes | thu về, trông hở |
| `actor/lang/ultimate.startup` (opt) | rig | 192×64 | 96,64 | 14×32 | 20 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -100,0,200,46 |
| `actor/lang/ultimate.active` (opt) | rig | 192×64 | 96,64 | 14×32 | 26 | 1 | yes | vươn tới hộp đòn; hộp đòn -100,0,200,46 |
| `actor/lang/ultimate.recovery` (opt) | rig | 192×64 | 96,64 | 14×32 | 24 | 1 | yes | thu về, trông hở; hộp đòn -100,0,200,46 |
| `actor/lang/assist.startup` (opt) | rig | 64×48 | 32,48 | 14×32 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -8,0,34,28 |
| `actor/lang/assist.active` (opt) | rig | 64×48 | 32,48 | 14×32 | 9 | 1 | yes | vươn tới hộp đòn; hộp đòn -8,0,34,28 |
| `actor/lang/assist.recovery` (opt) | rig | 64×48 | 32,48 | 14×32 | 14 | 1 | yes | thu về, trông hở; hộp đòn -8,0,34,28 |
| `actor/lang/clean.startup` (opt) | rig | 64×48 | 32,48 | 14×32 | 1 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/lang/clean.active` (opt) | rig | 64×48 | 32,48 | 14×32 | 119 | 1 | yes | vươn tới hộp đòn |
| `actor/lang/clean.recovery` (opt) | rig | 64×48 | 32,48 | 14×32 | 1 | 1 | yes | thu về, trông hở |
| `actor/lang/tool.startup` (opt) | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/lang/tool.active` (opt) | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | vươn tới hộp đòn |
| `actor/lang/tool.recovery` (opt) | rig | 64×48 | 32,48 | 14×32 | · | 1 | yes | thu về, trông hở |
| `actor/lang/flask.startup` (opt) | rig | 64×48 | 32,48 | 14×32 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/lang/flask.active` (opt) | rig | 64×48 | 32,48 | 14×32 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/lang/flask.recovery` (opt) | rig | 64×48 | 32,48 | 14×32 | 14 | 1 | yes | thu về, trông hở |

## `actor-huan` — Nhân vật: huan

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/huan/idle` | rig | 64×48 loop | 32,48 | 14×31 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/huan/run` | rig | 64×48 loop | 32,48 | 14×31 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/huan/jump` | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | đang bay lên |
| `actor/huan/fall` | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | đang rơi |
| `actor/huan/guard` | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | vật cầm che trước ngực |
| `actor/huan/dodge` | rig | 64×48 | 32,48 | 14×31 | 22 | 2 | yes | lướt thấp |
| `actor/huan/hitstun` | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | bật ngửa |
| `actor/huan/ko` | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/huan/attack.startup` | rig | 80×48 | 40,48 | 14×31 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,9,29,15 |
| `actor/huan/attack.active` | rig | 80×48 | 40,48 | 14×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,9,29,15 |
| `actor/huan/attack.recovery` | rig | 80×48 | 40,48 | 14×31 | 11 | 1 | yes | thu về, trông hở; hộp đòn 2,9,29,15 |
| `actor/huan/blockstun` (opt) | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/huan/guardbreak` (opt) | rig | 64×48 | 32,48 | 14×31 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/huan/getup` (opt) | rig | 64×48 | 32,48 | 14×31 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/huan/tag_in` (opt) | rig | 64×48 | 32,48 | 14×31 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/huan/tag_out` (opt) | rig | 64×48 | 32,48 | 14×31 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/huan/parry` (opt) | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/huan/attack2.startup` (opt) | rig | 80×48 | 40,48 | 14×31 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,7,31,17 |
| `actor/huan/attack2.active` (opt) | rig | 80×48 | 40,48 | 14×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,7,31,17 |
| `actor/huan/attack2.recovery` (opt) | rig | 80×48 | 40,48 | 14×31 | 12 | 1 | yes | thu về, trông hở; hộp đòn 2,7,31,17 |
| `actor/huan/attack3.startup` (opt) | rig | 96×48 | 48,48 | 14×31 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,36,27 |
| `actor/huan/attack3.active` (opt) | rig | 96×48 | 48,48 | 14×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,36,27 |
| `actor/huan/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 14×31 | 18 | 1 | yes | thu về, trông hở; hộp đòn 0,4,36,27 |
| `actor/huan/air.startup` (opt) | rig | 64×48 | 32,48 | 14×31 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-7,30,24 |
| `actor/huan/air.active` (opt) | rig | 64×48 | 32,48 | 14×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-7,30,24 |
| `actor/huan/air.recovery` (opt) | rig | 64×48 | 32,48 | 14×31 | 10 | 1 | yes | thu về, trông hở; hộp đòn -4,-7,30,24 |
| `actor/huan/skill1.startup` (opt) | rig | 64×48 | 32,48 | 14×31 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/huan/skill1.active` (opt) | rig | 64×48 | 32,48 | 14×31 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/huan/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 14×31 | 14 | 1 | yes | thu về, trông hở |
| `actor/huan/skill2.startup` (opt) | rig | 112×48 | 56,48 | 14×31 | 14 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -2,0,48,36 |
| `actor/huan/skill2.active` (opt) | rig | 112×48 | 56,48 | 14×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -2,0,48,36 |
| `actor/huan/skill2.recovery` (opt) | rig | 112×48 | 56,48 | 14×31 | 24 | 1 | yes | thu về, trông hở; hộp đòn -2,0,48,36 |
| `actor/huan/ultimate.startup` (opt) | rig | 192×80 | 96,80 | 14×31 | 20 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -10,0,60,60 |
| `actor/huan/ultimate.active` (opt) | rig | 192×80 | 96,80 | 14×31 | 34 | 1 | yes | vươn tới hộp đòn; hộp đòn -10,0,60,60 |
| `actor/huan/ultimate.recovery` (opt) | rig | 192×80 | 96,80 | 14×31 | 24 | 1 | yes | thu về, trông hở; hộp đòn -10,0,60,60 |
| `actor/huan/assist.startup` (opt) | rig | 96×48 | 48,48 | 14×31 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,40,34 |
| `actor/huan/assist.active` (opt) | rig | 96×48 | 48,48 | 14×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,40,34 |
| `actor/huan/assist.recovery` (opt) | rig | 96×48 | 48,48 | 14×31 | 16 | 1 | yes | thu về, trông hở; hộp đòn 0,0,40,34 |
| `actor/huan/column.startup` (opt) | rig | 64×48 | 32,48 | 14×31 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/huan/column.active` (opt) | rig | 64×48 | 32,48 | 14×31 | 300 | 1 | yes | vươn tới hộp đòn |
| `actor/huan/column.recovery` (opt) | rig | 64×48 | 32,48 | 14×31 | 1 | 1 | yes | thu về, trông hở |
| `actor/huan/tool.startup` (opt) | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/huan/tool.active` (opt) | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | vươn tới hộp đòn |
| `actor/huan/tool.recovery` (opt) | rig | 64×48 | 32,48 | 14×31 | · | 1 | yes | thu về, trông hở |
| `actor/huan/flask.startup` (opt) | rig | 64×48 | 32,48 | 14×31 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/huan/flask.active` (opt) | rig | 64×48 | 32,48 | 14×31 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/huan/flask.recovery` (opt) | rig | 64×48 | 32,48 | 14×31 | 14 | 1 | yes | thu về, trông hở |

## `actor-kien` — Nhân vật: kien

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/kien/idle` | rig | 64×48 loop | 32,48 | 15×30 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/kien/run` | rig | 64×48 loop | 32,48 | 15×30 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/kien/jump` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | đang bay lên |
| `actor/kien/fall` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | đang rơi |
| `actor/kien/guard` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | vật cầm che trước ngực |
| `actor/kien/dodge` | rig | 64×48 | 32,48 | 15×30 | 22 | 2 | yes | lướt thấp |
| `actor/kien/hitstun` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | bật ngửa |
| `actor/kien/ko` | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/kien/attack.startup` | rig | 96×48 | 48,48 | 15×30 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,8,38,16 |
| `actor/kien/attack.active` | rig | 96×48 | 48,48 | 15×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,8,38,16 |
| `actor/kien/attack.recovery` | rig | 96×48 | 48,48 | 15×30 | 12 | 1 | yes | thu về, trông hở; hộp đòn 4,8,38,16 |
| `actor/kien/blockstun` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/kien/guardbreak` (opt) | rig | 64×48 | 32,48 | 15×30 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/kien/getup` (opt) | rig | 64×48 | 32,48 | 15×30 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/kien/tag_in` (opt) | rig | 64×48 | 32,48 | 15×30 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/kien/tag_out` (opt) | rig | 64×48 | 32,48 | 15×30 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/kien/parry` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/kien/attack2.startup` (opt) | rig | 112×48 | 56,48 | 15×30 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,6,40,18 |
| `actor/kien/attack2.active` (opt) | rig | 112×48 | 56,48 | 15×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,6,40,18 |
| `actor/kien/attack2.recovery` (opt) | rig | 112×48 | 56,48 | 15×30 | 13 | 1 | yes | thu về, trông hở; hộp đòn 4,6,40,18 |
| `actor/kien/attack3.startup` (opt) | rig | 112×48 | 56,48 | 15×30 | 13 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,3,48,28 |
| `actor/kien/attack3.active` (opt) | rig | 112×48 | 56,48 | 15×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,3,48,28 |
| `actor/kien/attack3.recovery` (opt) | rig | 112×48 | 56,48 | 15×30 | 19 | 1 | yes | thu về, trông hở; hộp đòn 0,3,48,28 |
| `actor/kien/air.startup` (opt) | rig | 80×48 | 40,48 | 15×30 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -2,-8,36,24 |
| `actor/kien/air.active` (opt) | rig | 80×48 | 40,48 | 15×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -2,-8,36,24 |
| `actor/kien/air.recovery` (opt) | rig | 80×48 | 40,48 | 15×30 | 12 | 1 | yes | thu về, trông hở; hộp đòn -2,-8,36,24 |
| `actor/kien/skill1.startup` (opt) | rig | 64×48 | 32,48 | 15×30 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/kien/skill1.active` (opt) | rig | 64×48 | 32,48 | 15×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/kien/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 15×30 | 14 | 1 | yes | thu về, trông hở |
| `actor/kien/skill2.startup` (opt) | rig | 64×48 | 32,48 | 15×30 | 12 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/kien/skill2.active` (opt) | rig | 64×48 | 32,48 | 15×30 | 6 | 1 | yes | vươn tới hộp đòn |
| `actor/kien/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 15×30 | 18 | 1 | yes | thu về, trông hở |
| `actor/kien/ultimate.startup` (opt) | rig | 64×48 | 32,48 | 15×30 | 20 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/kien/ultimate.active` (opt) | rig | 64×48 | 32,48 | 15×30 | 44 | 1 | yes | vươn tới hộp đòn |
| `actor/kien/ultimate.recovery` (opt) | rig | 64×48 | 32,48 | 15×30 | 22 | 1 | yes | thu về, trông hở |
| `actor/kien/assist.startup` (opt) | rig | 64×48 | 32,48 | 15×30 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/kien/assist.active` (opt) | rig | 64×48 | 32,48 | 15×30 | 4 | 1 | yes | vươn tới hộp đòn |
| `actor/kien/assist.recovery` (opt) | rig | 64×48 | 32,48 | 15×30 | 16 | 1 | yes | thu về, trông hở |
| `actor/kien/tool.startup` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/kien/tool.active` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | vươn tới hộp đòn |
| `actor/kien/tool.recovery` (opt) | rig | 64×48 | 32,48 | 15×30 | · | 1 | yes | thu về, trông hở |
| `actor/kien/flask.startup` (opt) | rig | 64×48 | 32,48 | 15×30 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/kien/flask.active` (opt) | rig | 64×48 | 32,48 | 15×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/kien/flask.recovery` (opt) | rig | 64×48 | 32,48 | 15×30 | 14 | 1 | yes | thu về, trông hở |

## `actor-ngu` — Nhân vật: ngu

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/ngu/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/ngu/run` | rig | 64×48 loop | 32,48 | 14×30 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/ngu/jump` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đang bay lên |
| `actor/ngu/fall` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đang rơi |
| `actor/ngu/guard` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | vật cầm che trước ngực |
| `actor/ngu/dodge` | rig | 64×48 | 32,48 | 14×30 | 22 | 2 | yes | lướt thấp |
| `actor/ngu/hitstun` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | bật ngửa |
| `actor/ngu/ko` | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/ngu/attack.startup` | rig | 80×48 | 40,48 | 14×30 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,9,32,15 |
| `actor/ngu/attack.active` | rig | 80×48 | 40,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,9,32,15 |
| `actor/ngu/attack.recovery` | rig | 80×48 | 40,48 | 14×30 | 9 | 1 | yes | thu về, trông hở; hộp đòn 2,9,32,15 |
| `actor/ngu/blockstun` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/ngu/guardbreak` (opt) | rig | 64×48 | 32,48 | 14×30 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/ngu/getup` (opt) | rig | 64×48 | 32,48 | 14×30 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/ngu/tag_in` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/ngu/tag_out` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/ngu/parry` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/ngu/attack2.startup` (opt) | rig | 96×48 | 48,48 | 14×30 | 5 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,7,34,17 |
| `actor/ngu/attack2.active` (opt) | rig | 96×48 | 48,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,7,34,17 |
| `actor/ngu/attack2.recovery` (opt) | rig | 96×48 | 48,48 | 14×30 | 11 | 1 | yes | thu về, trông hở; hộp đòn 2,7,34,17 |
| `actor/ngu/attack3.startup` (opt) | rig | 96×48 | 48,48 | 14×30 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,36,27 |
| `actor/ngu/attack3.active` (opt) | rig | 96×48 | 48,48 | 14×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,36,27 |
| `actor/ngu/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 14×30 | 16 | 1 | yes | thu về, trông hở; hộp đòn 0,4,36,27 |
| `actor/ngu/air.startup` (opt) | rig | 80×48 | 40,48 | 14×30 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-6,32,25 |
| `actor/ngu/air.active` (opt) | rig | 80×48 | 40,48 | 14×30 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-6,32,25 |
| `actor/ngu/air.recovery` (opt) | rig | 80×48 | 40,48 | 14×30 | 9 | 1 | yes | thu về, trông hở; hộp đòn -4,-6,32,25 |
| `actor/ngu/skill1.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/ngu/skill1.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/ngu/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 13 | 1 | yes | thu về, trông hở |
| `actor/ngu/swap.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/ngu/swap.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/ngu/swap.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 10 | 1 | yes | thu về, trông hở |
| `actor/ngu/skill2.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/ngu/skill2.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/ngu/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 12 | 1 | yes | thu về, trông hở |
| `actor/ngu/ultimate.startup` (opt) | rig | 192×72 | 96,72 | 14×30 | 18 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -10,0,90,50 |
| `actor/ngu/ultimate.active` (opt) | rig | 192×72 | 96,72 | 14×30 | 42 | 1 | yes | vươn tới hộp đòn; hộp đòn -10,0,90,50 |
| `actor/ngu/ultimate.recovery` (opt) | rig | 192×72 | 96,72 | 14×30 | 22 | 1 | yes | thu về, trông hở; hộp đòn -10,0,90,50 |
| `actor/ngu/assist.startup` (opt) | rig | 144×48 | 72,48 | 14×30 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,4,60,26 |
| `actor/ngu/assist.active` (opt) | rig | 144×48 | 72,48 | 14×30 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,4,60,26 |
| `actor/ngu/assist.recovery` (opt) | rig | 144×48 | 72,48 | 14×30 | 14 | 1 | yes | thu về, trông hở; hộp đòn 4,4,60,26 |
| `actor/ngu/clause.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 34 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/ngu/clause.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 8 | 1 | yes | vươn tới hộp đòn |
| `actor/ngu/clause.recovery` (opt) | hình cũ | 64×48 | 32,48 | 14×30 | 0 | 1 | yes | thu về, trông hở |
| `actor/ngu/tool.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/ngu/tool.active` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | vươn tới hộp đòn |
| `actor/ngu/tool.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | · | 1 | yes | thu về, trông hở |
| `actor/ngu/flask.startup` (opt) | rig | 64×48 | 32,48 | 14×30 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/ngu/flask.active` (opt) | rig | 64×48 | 32,48 | 14×30 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/ngu/flask.recovery` (opt) | rig | 64×48 | 32,48 | 14×30 | 14 | 1 | yes | thu về, trông hở |

## `actor-thu` — Nhân vật: thu

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/thu/idle` | rig | 64×48 loop | 32,48 | 15×31 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/thu/run` | rig | 64×48 loop | 32,48 | 15×31 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/thu/jump` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | đang bay lên |
| `actor/thu/fall` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | đang rơi |
| `actor/thu/guard` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | vật cầm che trước ngực |
| `actor/thu/dodge` | rig | 64×48 | 32,48 | 15×31 | 22 | 2 | yes | lướt thấp |
| `actor/thu/hitstun` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | bật ngửa |
| `actor/thu/ko` | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/thu/attack.startup` | rig | 80×48 | 40,48 | 15×31 | 6 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,8,32,18 |
| `actor/thu/attack.active` | rig | 80×48 | 40,48 | 15×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,8,32,18 |
| `actor/thu/attack.recovery` | rig | 80×48 | 40,48 | 15×31 | 10 | 1 | yes | thu về, trông hở; hộp đòn 0,8,32,18 |
| `actor/thu/blockstun` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/thu/guardbreak` (opt) | rig | 64×48 | 32,48 | 15×31 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/thu/getup` (opt) | rig | 64×48 | 32,48 | 15×31 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/thu/tag_in` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/thu/tag_out` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/thu/parry` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/thu/attack2.startup` (opt) | rig | 80×48 | 40,48 | 15×31 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,5,34,20 |
| `actor/thu/attack2.active` (opt) | rig | 80×48 | 40,48 | 15×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,5,34,20 |
| `actor/thu/attack2.recovery` (opt) | rig | 80×48 | 40,48 | 15×31 | 12 | 1 | yes | thu về, trông hở; hộp đòn 0,5,34,20 |
| `actor/thu/attack3.startup` (opt) | rig | 96×48 | 48,48 | 15×31 | 11 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -2,2,38,30 |
| `actor/thu/attack3.active` (opt) | rig | 96×48 | 48,48 | 15×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -2,2,38,30 |
| `actor/thu/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 15×31 | 17 | 1 | yes | thu về, trông hở; hộp đòn -2,2,38,30 |
| `actor/thu/air.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,-9,30,24 |
| `actor/thu/air.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,-9,30,24 |
| `actor/thu/air.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 12 | 1 | yes | thu về, trông hở; hộp đòn -4,-9,30,24 |
| `actor/thu/skill1.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 4 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/thu/skill1.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 20 | 1 | yes | vươn tới hộp đòn |
| `actor/thu/skill1.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 10 | 1 | yes | thu về, trông hở |
| `actor/thu/skill2.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 16 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/thu/skill2.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 4 | 1 | yes | vươn tới hộp đòn |
| `actor/thu/skill2.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | thu về, trông hở |
| `actor/thu/ultimate.startup` (opt) | rig | 192×64 | 96,64 | 15×31 | 20 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,70,44 |
| `actor/thu/ultimate.active` (opt) | rig | 192×64 | 96,64 | 15×31 | 40 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,70,44 |
| `actor/thu/ultimate.recovery` (opt) | rig | 192×64 | 96,64 | 15×31 | 22 | 1 | yes | thu về, trông hở; hộp đòn 0,0,70,44 |
| `actor/thu/assist.startup` (opt) | rig | 96×48 | 48,48 | 15×31 | 8 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,38,28 |
| `actor/thu/assist.active` (opt) | rig | 96×48 | 48,48 | 15×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,38,28 |
| `actor/thu/assist.recovery` (opt) | rig | 96×48 | 48,48 | 15×31 | 14 | 1 | yes | thu về, trông hở; hộp đòn 0,4,38,28 |
| `actor/thu/receive.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 2 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/thu/receive.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/thu/receive.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 10 | 1 | yes | thu về, trông hở |
| `actor/thu/tool.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/thu/tool.active` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | vươn tới hộp đòn |
| `actor/thu/tool.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | · | 1 | yes | thu về, trông hở |
| `actor/thu/flask.startup` (opt) | rig | 64×48 | 32,48 | 15×31 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/thu/flask.active` (opt) | rig | 64×48 | 32,48 | 15×31 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/thu/flask.recovery` (opt) | rig | 64×48 | 32,48 | 15×31 | 14 | 1 | yes | thu về, trông hở |

## `actor-giang` — Nhân vật: giang

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/giang/idle` | rig | 64×48 loop | 32,48 | 17×31 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/giang/run` | rig | 64×48 loop | 32,48 | 17×31 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/giang/jump` | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | đang bay lên |
| `actor/giang/fall` | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | đang rơi |
| `actor/giang/guard` | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | vật cầm che trước ngực |
| `actor/giang/dodge` | rig | 64×48 | 32,48 | 17×31 | 22 | 2 | yes | lướt thấp |
| `actor/giang/hitstun` | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | bật ngửa |
| `actor/giang/ko` | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `actor/giang/attack.startup` | rig | 96×48 | 48,48 | 17×31 | 7 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 2,6,34,18 |
| `actor/giang/attack.active` | rig | 96×48 | 48,48 | 17×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 2,6,34,18 |
| `actor/giang/attack.recovery` | rig | 96×48 | 48,48 | 17×31 | 12 | 1 | yes | thu về, trông hở; hộp đòn 2,6,34,18 |
| `actor/giang/blockstun` (opt) | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | đỡ trúng đòn, lùi 2 px |
| `actor/giang/guardbreak` (opt) | rig | 64×48 | 32,48 | 17×31 | 48 | 1 | yes | thế đỡ vỡ, ngực hở |
| `actor/giang/getup` (opt) | rig | 64×48 | 32,48 | 17×31 | 24 | 1 | yes | đứng dậy sau khi gục; thiếu thì dùng state thật của sim |
| `actor/giang/tag_in` (opt) | rig | 64×48 | 32,48 | 17×31 | 14 | 1 | yes | vừa vào sân; thiếu thì dùng state thật của sim |
| `actor/giang/tag_out` (opt) | rig | 64×48 | 32,48 | 17×31 | 14 | 1 | yes | rời sân, vẽ ở chỗ vừa đứng; thiếu thì không vẽ |
| `actor/giang/parry` (opt) | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | mấy tick đầu của thế đỡ, lúc đỡ đúng được; thiếu thì dùng guard |
| `actor/giang/attack2.startup` (opt) | rig | 96×48 | 48,48 | 17×31 | 9 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,36,22 |
| `actor/giang/attack2.active` (opt) | rig | 96×48 | 48,48 | 17×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,36,22 |
| `actor/giang/attack2.recovery` (opt) | rig | 96×48 | 48,48 | 17×31 | 14 | 1 | yes | thu về, trông hở; hộp đòn 0,4,36,22 |
| `actor/giang/attack3.startup` (opt) | rig | 96×48 | 48,48 | 17×31 | 14 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -2,0,42,34 |
| `actor/giang/attack3.active` (opt) | rig | 96×48 | 48,48 | 17×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -2,0,42,34 |
| `actor/giang/attack3.recovery` (opt) | rig | 96×48 | 48,48 | 17×31 | 21 | 1 | yes | thu về, trông hở; hộp đòn -2,0,42,34 |
| `actor/giang/air.startup` (opt) | rig | 80×48 | 40,48 | 17×31 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -2,-9,30,26 |
| `actor/giang/air.active` (opt) | rig | 80×48 | 40,48 | 17×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -2,-9,30,26 |
| `actor/giang/air.recovery` (opt) | rig | 80×48 | 40,48 | 17×31 | 15 | 1 | yes | thu về, trông hở; hộp đòn -2,-9,30,26 |
| `actor/giang/skill1.startup` (opt) | rig | 80×48 | 40,48 | 17×31 | 24 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,2,30,30 |
| `actor/giang/skill1.active` (opt) | rig | 80×48 | 40,48 | 17×31 | 3 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,2,30,30 |
| `actor/giang/skill1.recovery` (opt) | rig | 80×48 | 40,48 | 17×31 | 28 | 1 | yes | thu về, trông hở; hộp đòn 4,2,30,30 |
| `actor/giang/skill2.startup` (opt) | rig | 80×48 | 40,48 | 17×31 | 10 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,0,32,22 |
| `actor/giang/skill2.active` (opt) | rig | 80×48 | 40,48 | 17×31 | 12 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,0,32,22 |
| `actor/giang/skill2.recovery` (opt) | rig | 80×48 | 40,48 | 17×31 | 18 | 1 | yes | thu về, trông hở; hộp đòn -4,0,32,22 |
| `actor/giang/ultimate.startup` (opt) | rig | 192×72 | 96,72 | 17×31 | 22 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -4,0,74,50 |
| `actor/giang/ultimate.active` (opt) | rig | 192×72 | 96,72 | 17×31 | 40 | 1 | yes | vươn tới hộp đòn; hộp đòn -4,0,74,50 |
| `actor/giang/ultimate.recovery` (opt) | rig | 192×72 | 96,72 | 17×31 | 24 | 1 | yes | thu về, trông hở; hộp đòn -4,0,74,50 |
| `actor/giang/assist.startup` (opt) | rig | 112×48 | 56,48 | 17×31 | 15 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,44,34 |
| `actor/giang/assist.active` (opt) | rig | 112×48 | 56,48 | 17×31 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,44,34 |
| `actor/giang/assist.recovery` (opt) | rig | 112×48 | 56,48 | 17×31 | 18 | 1 | yes | thu về, trông hở; hộp đòn 0,0,44,34 |
| `actor/giang/tool.startup` (opt) | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/giang/tool.active` (opt) | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | vươn tới hộp đòn |
| `actor/giang/tool.recovery` (opt) | rig | 64×48 | 32,48 | 17×31 | · | 1 | yes | thu về, trông hở |
| `actor/giang/flask.startup` (opt) | rig | 64×48 | 32,48 | 17×31 | 26 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `actor/giang/flask.active` (opt) | rig | 64×48 | 32,48 | 17×31 | 2 | 1 | yes | vươn tới hộp đòn |
| `actor/giang/flask.recovery` (opt) | rig | 64×48 | 32,48 | 17×31 | 14 | 1 | yes | thu về, trông hở |

## `tiles-first` — Gạch và nền: khu đầu (archive, t1, hamic)

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `tile/archive/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/archive/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/archive/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/archive/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/t1/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/t1/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/t1/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/t1/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/hamic/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/hamic/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/hamic/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/hamic/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/archive/shelf` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | kệ cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/archive/far_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay far khi phòng ở trạng thái night (content/art/lighting.json) |
| `bg/archive/mid_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay mid khi phòng ở trạng thái night |
| `bg/archive/near_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay near khi phòng ở trạng thái night |
| `bg/archive/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/t1/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/t1/far_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay far khi phòng ở trạng thái night (content/art/lighting.json) |
| `bg/t1/mid_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay mid khi phòng ở trạng thái night |
| `bg/t1/near_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay near khi phòng ở trạng thái night |
| `bg/t1/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/hamic/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/hamic/far_dawn` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay far khi phòng ở trạng thái dawn (content/art/lighting.json) |
| `bg/hamic/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |

## `signals` — Tín hiệu nguy hiểm

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `signal/sig.strike` | rig | 17×17 | 8,8 | · | · | 1 | yes | mỗi tín hiệu một HÌNH riêng, đọc được khi mất màu |
| `signal/sig.unblockable` | rig | 17×17 | 8,8 | · | · | 1 | yes | mỗi tín hiệu một HÌNH riêng, đọc được khi mất màu |
| `signal/sig.parryable` | rig | 17×17 | 8,8 | · | · | 1 | yes | mỗi tín hiệu một HÌNH riêng, đọc được khi mất màu |
| `signal/sig.zone` | rig | 17×17 | 8,8 | · | · | 1 | yes | mỗi tín hiệu một HÌNH riêng, đọc được khi mất màu |
| `signal/sig.certain` | rig | 17×17 | 8,8 | · | · | 1 | yes | mỗi tín hiệu một HÌNH riêng, đọc được khi mất màu |
| `signal/sig.probable` | rig | 17×17 | 8,8 | · | · | 1 | yes | mỗi tín hiệu một HÌNH riêng, đọc được khi mất màu |
| `signal/sig.safe` | rig | 17×17 | 8,8 | · | · | 1 | yes | mỗi tín hiệu một HÌNH riêng, đọc được khi mất màu |
| `signal/sig.objective` | rig | 17×17 | 8,8 | · | · | 1 | yes | mỗi tín hiệu một HÌNH riêng, đọc được khi mất màu |

## `enemies` — Địch

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `enemy/enemy.ban_nhap/idle` | rig | 64×48 loop | 32,48 | 16×28 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.ban_nhap/run` | rig | 64×48 loop | 32,48 | 16×28 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.ban_nhap/hitstun` | rig | 64×48 | 32,48 | 16×28 | · | 1 | yes | bật ngửa |
| `enemy/enemy.ban_nhap/ko` | rig | 64×48 | 32,48 | 16×28 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.ban_nhap/attack.startup` | rig | 96×48 | 48,48 | 16×28 | 34 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,2,36,26 |
| `enemy/enemy.ban_nhap/attack.active` | rig | 96×48 | 48,48 | 16×28 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,2,36,26 |
| `enemy/enemy.ban_nhap/attack.recovery` | rig | 96×48 | 48,48 | 16×28 | 28 | 1 | yes | thu về, trông hở; hộp đòn 0,2,36,26 |
| `enemy/enemy.vi_phan/idle` | rig | 64×32 loop | 32,32 | 16×16 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.vi_phan/run` | rig | 64×32 loop | 32,32 | 16×16 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.vi_phan/hitstun` | rig | 64×32 | 32,32 | 16×16 | · | 1 | yes | bật ngửa |
| `enemy/enemy.vi_phan/ko` | rig | 64×32 | 32,32 | 16×16 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.vi_phan/attack.startup` | rig | 64×32 | 32,32 | 16×16 | 40 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -10,-2,20,20 |
| `enemy/enemy.vi_phan/attack.active` | rig | 64×32 | 32,32 | 16×16 | 18 | 1 | yes | vươn tới hộp đòn; hộp đòn -10,-2,20,20 |
| `enemy/enemy.vi_phan/attack.recovery` | rig | 64×32 | 32,32 | 16×16 | 28 | 1 | yes | thu về, trông hở; hộp đòn -10,-2,20,20 |
| `enemy/enemy.tia_quet/idle` | rig | 64×32 loop | 32,32 | 20×18 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.tia_quet/run` | rig | 64×32 loop | 32,32 | 20×18 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.tia_quet/hitstun` | rig | 64×32 | 32,32 | 20×18 | · | 1 | yes | bật ngửa |
| `enemy/enemy.tia_quet/ko` | rig | 64×32 | 32,32 | 20×18 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.tia_quet/attack.startup` | rig | 64×32 | 32,32 | 20×18 | 56 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.tia_quet/attack.active` | rig | 64×32 | 32,32 | 20×18 | 60 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.tia_quet/attack.recovery` | rig | 64×32 | 32,32 | 20×18 | 40 | 1 | yes | thu về, trông hở |
| `enemy/enemy.tiem_can/idle` | rig | 80×32 loop | 40,32 | 24×14 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.tiem_can/run` | rig | 80×32 loop | 40,32 | 24×14 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.tiem_can/hitstun` | rig | 80×32 | 40,32 | 24×14 | · | 1 | yes | bật ngửa |
| `enemy/enemy.tiem_can/ko` | rig | 80×32 | 40,32 | 24×14 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.tiem_can/attack.startup` | rig | 80×32 | 40,32 | 24×14 | 36 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -12,0,26,20 |
| `enemy/enemy.tiem_can/attack.active` | rig | 80×32 | 40,32 | 24×14 | 14 | 1 | yes | vươn tới hộp đòn; hộp đòn -12,0,26,20 |
| `enemy/enemy.tiem_can/attack.recovery` | rig | 80×32 | 40,32 | 24×14 | 42 | 1 | yes | thu về, trông hở; hộp đòn -12,0,26,20 |
| `enemy/enemy.cuon_chieu/idle` | rig | 96×32 loop | 48,32 | 32×14 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.cuon_chieu/run` | rig | 96×32 loop | 48,32 | 32×14 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.cuon_chieu/hitstun` | rig | 96×32 | 48,32 | 32×14 | · | 1 | yes | bật ngửa |
| `enemy/enemy.cuon_chieu/ko` | rig | 96×32 | 48,32 | 32×14 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.cuon_chieu/attack.startup` | rig | 96×32 | 48,32 | 32×14 | 46 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.cuon_chieu/attack.active` | rig | 96×32 | 48,32 | 32×14 | 44 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.cuon_chieu/attack.recovery` | rig | 96×32 | 48,32 | 32×14 | 40 | 1 | yes | thu về, trông hở |
| `enemy/enemy.hoi_tu/idle` | rig | 64×32 loop | 32,32 | 14×14 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.hoi_tu/run` | rig | 64×32 loop | 32,32 | 14×14 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.hoi_tu/hitstun` | rig | 64×32 | 32,32 | 14×14 | · | 1 | yes | bật ngửa |
| `enemy/enemy.hoi_tu/ko` | rig | 64×32 | 32,32 | 14×14 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.hoi_tu/attack.startup` | rig | 64×32 | 32,32 | 14×14 | 64 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.hoi_tu/attack.active` | rig | 64×32 | 32,32 | 14×14 | 6 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.hoi_tu/attack.recovery` | rig | 64×32 | 32,32 | 14×14 | 10 | 1 | yes | thu về, trông hở |
| `enemy/enemy.gian_doan/idle` | rig | 80×32 loop | 40,32 | 22×16 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.gian_doan/run` | rig | 80×32 loop | 40,32 | 22×16 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.gian_doan/hitstun` | rig | 80×32 | 40,32 | 22×16 | · | 1 | yes | bật ngửa |
| `enemy/enemy.gian_doan/ko` | rig | 80×32 | 40,32 | 22×16 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.gian_doan/attack.startup` | rig | 96×32 | 48,32 | 22×16 | 34 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,38,20 |
| `enemy/enemy.gian_doan/attack.active` | rig | 96×32 | 48,32 | 22×16 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,38,20 |
| `enemy/enemy.gian_doan/attack.recovery` | rig | 96×32 | 48,32 | 22×16 | 34 | 1 | yes | thu về, trông hở; hộp đòn 0,0,38,20 |
| `enemy/enemy.chuyen_vi/idle` | rig | 96×32 loop | 48,32 | 30×18 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.chuyen_vi/run` | rig | 96×32 loop | 48,32 | 30×18 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.chuyen_vi/hitstun` | rig | 96×32 | 48,32 | 30×18 | · | 1 | yes | bật ngửa |
| `enemy/enemy.chuyen_vi/ko` | rig | 96×32 | 48,32 | 30×18 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.chuyen_vi/attack.startup` | rig | 96×32 | 48,32 | 30×18 | 72 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.chuyen_vi/attack.active` | rig | 96×32 | 48,32 | 30×18 | 38 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.chuyen_vi/attack.recovery` | rig | 96×32 | 48,32 | 30×18 | 40 | 1 | yes | thu về, trông hở |
| `enemy/enemy.oc_vach/idle` | rig | 80×40 loop | 40,40 | 26×22 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.oc_vach/run` | rig | 80×40 loop | 40,40 | 26×22 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.oc_vach/hitstun` | rig | 80×40 | 40,40 | 26×22 | · | 1 | yes | bật ngửa |
| `enemy/enemy.oc_vach/ko` | rig | 80×40 | 40,40 | 26×22 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.oc_vach/attack.startup` | rig | 96×40 | 48,40 | 26×22 | 40 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,38,22 |
| `enemy/enemy.oc_vach/attack.active` | rig | 96×40 | 48,40 | 26×22 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,38,22 |
| `enemy/enemy.oc_vach/attack.recovery` | rig | 96×40 | 48,40 | 26×22 | 38 | 1 | yes | thu về, trông hở; hộp đòn 0,0,38,22 |
| `enemy/enemy.nam_san/idle` | rig | 80×40 loop | 40,40 | 22×26 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.nam_san/run` | rig | 80×40 loop | 40,40 | 22×26 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.nam_san/hitstun` | rig | 80×40 | 40,40 | 22×26 | · | 1 | yes | bật ngửa |
| `enemy/enemy.nam_san/ko` | rig | 80×40 | 40,40 | 22×26 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.nam_san/attack.startup` | rig | 80×40 | 40,40 | 22×26 | 42 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.nam_san/attack.active` | rig | 80×40 | 40,40 | 22×26 | 6 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.nam_san/attack.recovery` | rig | 80×40 | 40,40 | 22×26 | 40 | 1 | yes | thu về, trông hở |
| `enemy/enemy.te_te/idle` | rig | 80×40 loop | 40,40 | 22×20 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.te_te/run` | rig | 80×40 loop | 40,40 | 22×20 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.te_te/hitstun` | rig | 80×40 | 40,40 | 22×20 | · | 1 | yes | bật ngửa |
| `enemy/enemy.te_te/ko` | rig | 80×40 | 40,40 | 22×20 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.te_te/attack.startup` | rig | 80×40 | 40,40 | 22×20 | 34 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.te_te/attack.active` | rig | 80×40 | 40,40 | 22×20 | 22 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.te_te/attack.recovery` | rig | 80×40 | 40,40 | 22×20 | 10 | 1 | yes | thu về, trông hở |
| `enemy/enemy.ngoai_lai/idle` | rig | 64×56 loop | 32,56 | 16×38 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.ngoai_lai/run` | rig | 64×56 loop | 32,56 | 16×38 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.ngoai_lai/hitstun` | rig | 64×56 | 32,56 | 16×38 | · | 1 | yes | bật ngửa |
| `enemy/enemy.ngoai_lai/ko` | rig | 64×56 | 32,56 | 16×38 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.ngoai_lai/attack.startup` | rig | 64×56 | 32,56 | 16×38 | 54 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.ngoai_lai/attack.active` | rig | 64×56 | 32,56 | 16×38 | 4 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.ngoai_lai/attack.recovery` | rig | 64×56 | 32,56 | 16×38 | 46 | 1 | yes | thu về, trông hở |
| `enemy/enemy.sua_chuong/idle` | rig | 80×40 loop | 40,40 | 26×22 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.sua_chuong/run` | rig | 80×40 loop | 40,40 | 26×22 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.sua_chuong/hitstun` | rig | 80×40 | 40,40 | 26×22 | · | 1 | yes | bật ngửa |
| `enemy/enemy.sua_chuong/ko` | rig | 80×40 | 40,40 | 26×22 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.sua_chuong/attack.startup` | rig | 80×40 | 40,40 | 26×22 | 88 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.sua_chuong/attack.active` | rig | 80×40 | 40,40 | 26×22 | 6 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.sua_chuong/attack.recovery` | rig | 80×40 | 40,40 | 26×22 | 90 | 1 | yes | thu về, trông hở |
| `enemy/enemy.phan_bao/idle` | rig | 80×40 loop | 40,40 | 26×20 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.phan_bao/run` | rig | 80×40 loop | 40,40 | 26×20 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.phan_bao/hitstun` | rig | 80×40 | 40,40 | 26×20 | · | 1 | yes | bật ngửa |
| `enemy/enemy.phan_bao/ko` | rig | 80×40 | 40,40 | 26×20 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.phan_bao/attack.startup` | rig | 80×40 | 40,40 | 26×20 | 36 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -2,0,36,20 |
| `enemy/enemy.phan_bao/attack.active` | rig | 80×40 | 40,40 | 26×20 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn -2,0,36,20 |
| `enemy/enemy.phan_bao/attack.recovery` | rig | 80×40 | 40,40 | 26×20 | 34 | 1 | yes | thu về, trông hở; hộp đòn -2,0,36,20 |
| `enemy/enemy.day_chuyen/idle` | rig | 64×32 loop | 32,32 | 16×14 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.day_chuyen/run` | rig | 64×32 loop | 32,32 | 16×14 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.day_chuyen/hitstun` | rig | 64×32 | 32,32 | 16×14 | · | 1 | yes | bật ngửa |
| `enemy/enemy.day_chuyen/ko` | rig | 64×32 | 32,32 | 16×14 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.day_chuyen/attack.startup` | rig | 80×32 | 40,32 | 16×14 | 30 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,30,14 |
| `enemy/enemy.day_chuyen/attack.active` | rig | 80×32 | 40,32 | 16×14 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,30,14 |
| `enemy/enemy.day_chuyen/attack.recovery` | rig | 80×32 | 40,32 | 16×14 | 30 | 1 | yes | thu về, trông hở; hộp đòn 0,0,30,14 |
| `enemy/enemy.hang_phu/idle` | rig | 64×48 loop | 32,48 | 18×30 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.hang_phu/run` | rig | 64×48 loop | 32,48 | 18×30 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.hang_phu/hitstun` | rig | 64×48 | 32,48 | 18×30 | · | 1 | yes | bật ngửa |
| `enemy/enemy.hang_phu/ko` | rig | 64×48 | 32,48 | 18×30 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.hang_phu/attack.startup` | rig | 64×48 | 32,48 | 18×30 | 40 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -10,2,24,26 |
| `enemy/enemy.hang_phu/attack.active` | rig | 64×48 | 32,48 | 18×30 | 24 | 1 | yes | vươn tới hộp đòn; hộp đòn -10,2,24,26 |
| `enemy/enemy.hang_phu/attack.recovery` | rig | 64×48 | 32,48 | 18×30 | 34 | 1 | yes | thu về, trông hở; hộp đòn -10,2,24,26 |
| `enemy/enemy.mau_lap/idle` | rig | 64×40 loop | 32,40 | 16×26 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/enemy.mau_lap/run` | rig | 64×40 loop | 32,40 | 16×26 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/enemy.mau_lap/hitstun` | rig | 64×40 | 32,40 | 16×26 | · | 1 | yes | bật ngửa |
| `enemy/enemy.mau_lap/ko` | rig | 64×40 | 32,40 | 16×26 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/enemy.mau_lap/attack.startup` | rig | 96×40 | 48,40 | 16×26 | 38 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,40,26 |
| `enemy/enemy.mau_lap/attack.active` | rig | 96×40 | 48,40 | 16×26 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,40,26 |
| `enemy/enemy.mau_lap/attack.recovery` | rig | 96×40 | 48,40 | 16×26 | 30 | 1 | yes | thu về, trông hở; hộp đòn 0,0,40,26 |
| `enemy/enemy.ban_nhap/spawn` (opt) | rig | 64×48 | 32,48 | 16×28 | · | 1 | yes | hiện ra |
| `enemy/enemy.ban_nhap/stagger` (opt) | rig | 64×48 | 32,48 | 16×28 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.vi_phan/spawn` (opt) | rig | 64×32 | 32,32 | 16×16 | · | 1 | yes | hiện ra |
| `enemy/enemy.vi_phan/stagger` (opt) | rig | 64×32 | 32,32 | 16×16 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.vi_phan.small/idle` (opt) | rig | 48×32 loop | 24,32 | 11×12 | · | 2 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.vi_phan.small/run` (opt) | rig | 48×32 loop | 24,32 | 11×12 | · | 4 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.vi_phan.small/hitstun` (opt) | rig | 48×32 | 24,32 | 11×12 | · | 1 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.vi_phan.small/ko` (opt) | rig | 48×32 | 24,32 | 11×12 | · | 1 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.vi_phan.small/attack.startup` (opt) | rig | 48×32 | 24,32 | 11×12 | 40 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -10,-2,20,20 |
| `enemy/enemy.vi_phan.small/attack.active` (opt) | rig | 48×32 | 24,32 | 11×12 | 18 | 1 | yes | vươn tới hộp đòn; hộp đòn -10,-2,20,20 |
| `enemy/enemy.vi_phan.small/attack.recovery` (opt) | rig | 48×32 | 24,32 | 11×12 | 28 | 1 | yes | thu về, trông hở; hộp đòn -10,-2,20,20 |
| `enemy/enemy.tia_quet/spawn` (opt) | rig | 64×32 | 32,32 | 20×18 | · | 1 | yes | hiện ra |
| `enemy/enemy.tia_quet/stagger` (opt) | rig | 64×32 | 32,32 | 20×18 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.tiem_can/turn` (opt) | rig | 80×32 | 40,32 | 24×14 | · | 1 | yes | giật mình, rụt lại lùi ra |
| `enemy/enemy.tiem_can/spawn` (opt) | rig | 80×32 | 40,32 | 24×14 | · | 1 | yes | hiện ra |
| `enemy/enemy.tiem_can/stagger` (opt) | rig | 80×32 | 40,32 | 24×14 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.cuon_chieu/spawn` (opt) | rig | 96×32 | 48,32 | 32×14 | · | 1 | yes | hiện ra |
| `enemy/enemy.cuon_chieu/stagger` (opt) | rig | 96×32 | 48,32 | 32×14 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.hoi_tu/spawn` (opt) | rig | 64×32 | 32,32 | 14×14 | · | 1 | yes | hiện ra |
| `enemy/enemy.hoi_tu/stagger` (opt) | rig | 64×32 | 32,32 | 14×14 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.gian_doan/spawn` (opt) | rig | 80×32 | 40,32 | 22×16 | · | 1 | yes | hiện ra |
| `enemy/enemy.gian_doan/stagger` (opt) | rig | 80×32 | 40,32 | 22×16 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.gian_doan/blink.startup` (opt) | rig | 80×32 | 40,32 | 22×16 | 32 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.gian_doan/blink.active` (opt) | rig | 80×32 | 40,32 | 22×16 | 2 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.gian_doan/blink.recovery` (opt) | rig | 80×32 | 40,32 | 22×16 | 12 | 1 | yes | thu về, trông hở |
| `enemy/enemy.chuyen_vi/spawn` (opt) | rig | 96×32 | 48,32 | 30×18 | · | 1 | yes | hiện ra |
| `enemy/enemy.chuyen_vi/stagger` (opt) | rig | 96×32 | 48,32 | 30×18 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.oc_vach/spawn` (opt) | rig | 80×40 | 40,40 | 26×22 | · | 1 | yes | hiện ra |
| `enemy/enemy.oc_vach/stagger` (opt) | rig | 80×40 | 40,40 | 26×22 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.oc_vach/raise.startup` (opt) | rig | 80×40 | 40,40 | 26×22 | 36 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.oc_vach/raise.active` (opt) | rig | 80×40 | 40,40 | 26×22 | 4 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.oc_vach/raise.recovery` (opt) | rig | 80×40 | 40,40 | 26×22 | 34 | 1 | yes | thu về, trông hở |
| `enemy/enemy.nam_san/spawn` (opt) | rig | 80×40 | 40,40 | 22×26 | · | 1 | yes | hiện ra |
| `enemy/enemy.nam_san/stagger` (opt) | rig | 80×40 | 40,40 | 22×26 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.nam_san/share.startup` (opt) | rig | 80×40 | 40,40 | 22×26 | 64 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/enemy.nam_san/share.active` (opt) | rig | 80×40 | 40,40 | 22×26 | 4 | 1 | yes | vươn tới hộp đòn |
| `enemy/enemy.nam_san/share.recovery` (opt) | rig | 80×40 | 40,40 | 22×26 | 44 | 1 | yes | thu về, trông hở |
| `enemy/enemy.te_te/rest` (opt) | rig | 80×40 loop | 40,40 | 22×20 | · | 1 | yes | nhảy xong ngửa bụng: lúc nên đánh |
| `enemy/enemy.te_te/spawn` (opt) | rig | 80×40 | 40,40 | 22×20 | · | 1 | yes | hiện ra |
| `enemy/enemy.te_te/stagger` (opt) | rig | 80×40 | 40,40 | 22×20 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.ngoai_lai/spawn` (opt) | rig | 64×56 | 32,56 | 16×38 | · | 1 | yes | hiện ra |
| `enemy/enemy.ngoai_lai/stagger` (opt) | rig | 64×56 | 32,56 | 16×38 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.sua_chuong/spawn` (opt) | rig | 80×40 | 40,40 | 26×22 | · | 1 | yes | hiện ra |
| `enemy/enemy.sua_chuong/stagger` (opt) | rig | 80×40 | 40,40 | 26×22 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.phan_bao/swell` (opt) | rig | 80×40 | 40,40 | 26×20 | 78 | 1 | yes | phồng lên sắp chia đôi; đánh lúc này thì nó chia thật |
| `enemy/enemy.phan_bao/rest` (opt) | rig | 80×40 loop | 40,40 | 26×20 | · | 1 | yes | xẹp xuống nằm thở: lúc nên đánh |
| `enemy/enemy.phan_bao/spawn` (opt) | rig | 80×40 | 40,40 | 26×20 | · | 1 | yes | hiện ra |
| `enemy/enemy.phan_bao/stagger` (opt) | rig | 80×40 | 40,40 | 26×20 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.phan_bao.small/idle` (opt) | rig | 64×32 loop | 32,32 | 14×12 | · | 2 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.phan_bao.small/run` (opt) | rig | 64×32 loop | 32,32 | 14×12 | · | 4 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.phan_bao.small/hitstun` (opt) | rig | 64×32 | 32,32 | 14×12 | · | 1 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.phan_bao.small/ko` (opt) | rig | 64×32 | 32,32 | 14×12 | · | 1 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.phan_bao.small/attack.startup` (opt) | rig | 64×32 | 32,32 | 14×12 | 36 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -2,0,36,20 |
| `enemy/enemy.phan_bao.small/attack.active` (opt) | rig | 64×32 | 32,32 | 14×12 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn -2,0,36,20 |
| `enemy/enemy.phan_bao.small/attack.recovery` (opt) | rig | 64×32 | 32,32 | 14×12 | 34 | 1 | yes | thu về, trông hở; hộp đòn -2,0,36,20 |
| `enemy/enemy.day_chuyen/spawn` (opt) | rig | 64×32 | 32,32 | 16×14 | · | 1 | yes | hiện ra |
| `enemy/enemy.day_chuyen/stagger` (opt) | rig | 64×32 | 32,32 | 16×14 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.hang_phu/turn` (opt) | rig | 64×48 | 32,48 | 18×30 | · | 1 | yes | đứng im đổi trục |
| `enemy/enemy.hang_phu/spawn` (opt) | rig | 64×48 | 32,48 | 18×30 | · | 1 | yes | hiện ra |
| `enemy/enemy.hang_phu/stagger` (opt) | rig | 64×48 | 32,48 | 18×30 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.hang_phu/column.startup` (opt) | rig | 64×48 | 32,48 | 18×30 | 44 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -13,-4,26,32 |
| `enemy/enemy.hang_phu/column.active` (opt) | rig | 64×48 | 32,48 | 18×30 | 18 | 1 | yes | vươn tới hộp đòn; hộp đòn -13,-4,26,32 |
| `enemy/enemy.hang_phu/column.recovery` (opt) | rig | 64×48 | 32,48 | 18×30 | 52 | 1 | yes | thu về, trông hở; hộp đòn -13,-4,26,32 |
| `enemy/enemy.mau_lap/split` (opt) | rig | 64×40 | 32,40 | 16×26 | · | 1 | yes | đang tách bản sao |
| `enemy/enemy.mau_lap/spawn` (opt) | rig | 64×40 | 32,40 | 16×26 | · | 1 | yes | hiện ra |
| `enemy/enemy.mau_lap/stagger` (opt) | rig | 64×40 | 32,40 | 16×26 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/enemy.mau_lap.small/idle` (opt) | rig | 48×40 loop | 24,40 | 11×19 | · | 2 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.mau_lap.small/run` (opt) | rig | 48×40 loop | 24,40 | 11×19 | · | 4 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.mau_lap.small/hitstun` (opt) | rig | 48×40 | 24,40 | 11×19 | · | 1 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.mau_lap.small/ko` (opt) | rig | 48×40 | 24,40 | 11×19 | · | 1 | yes | bản nhỏ sau khi tách |
| `enemy/enemy.mau_lap.small/attack.startup` (opt) | rig | 48×40 | 24,40 | 11×19 | 38 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,40,26 |
| `enemy/enemy.mau_lap.small/attack.active` (opt) | rig | 48×40 | 24,40 | 11×19 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,40,26 |
| `enemy/enemy.mau_lap.small/attack.recovery` (opt) | rig | 48×40 | 24,40 | 11×19 | 30 | 1 | yes | thu về, trông hở; hộp đòn 0,0,40,26 |

## `minibosses` — Trùm phụ

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `enemy/mini.rua_tong/idle` | rig | 112×48 loop | 56,48 | 44×34 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/mini.rua_tong/run` | rig | 112×48 loop | 56,48 | 44×34 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/mini.rua_tong/hitstun` | rig | 112×48 | 56,48 | 44×34 | · | 1 | yes | bật ngửa |
| `enemy/mini.rua_tong/ko` | rig | 112×48 | 56,48 | 44×34 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/mini.rua_tong/attack.startup` | rig | 128×48 | 64,48 | 44×34 | 44 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,56,30 |
| `enemy/mini.rua_tong/attack.active` | rig | 128×48 | 64,48 | 44×34 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,56,30 |
| `enemy/mini.rua_tong/attack.recovery` | rig | 128×48 | 64,48 | 44×34 | 40 | 1 | yes | thu về, trông hở; hộp đòn 0,0,56,30 |
| `enemy/mini.xich_ba/idle` | rig | 96×56 loop | 48,56 | 36×36 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/mini.xich_ba/run` | rig | 96×56 loop | 48,56 | 36×36 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/mini.xich_ba/hitstun` | rig | 96×56 | 48,56 | 36×36 | · | 1 | yes | bật ngửa |
| `enemy/mini.xich_ba/ko` | rig | 96×56 | 48,56 | 36×36 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/mini.xich_ba/attack.startup` | rig | 128×56 | 64,56 | 36×36 | 38 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,56,34 |
| `enemy/mini.xich_ba/attack.active` | rig | 128×56 | 64,56 | 36×36 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,56,34 |
| `enemy/mini.xich_ba/attack.recovery` | rig | 128×56 | 64,56 | 36×36 | 34 | 1 | yes | thu về, trông hở; hộp đòn 0,0,56,34 |
| `enemy/mini.tiep_tuyen/idle` | rig | 80×56 loop | 40,56 | 26×38 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/mini.tiep_tuyen/run` | rig | 80×56 loop | 40,56 | 26×38 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/mini.tiep_tuyen/hitstun` | rig | 80×56 | 40,56 | 26×38 | · | 1 | yes | bật ngửa |
| `enemy/mini.tiep_tuyen/ko` | rig | 80×56 | 40,56 | 26×38 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/mini.tiep_tuyen/attack.startup` | rig | 80×56 | 40,56 | 26×38 | 46 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -15,0,30,36 |
| `enemy/mini.tiep_tuyen/attack.active` | rig | 80×56 | 40,56 | 26×38 | 34 | 1 | yes | vươn tới hộp đòn; hộp đòn -15,0,30,36 |
| `enemy/mini.tiep_tuyen/attack.recovery` | rig | 80×56 | 40,56 | 26×38 | 6 | 1 | yes | thu về, trông hở; hộp đòn -15,0,30,36 |
| `enemy/mini.khu_gauss/idle` | rig | 96×56 loop | 48,56 | 30×40 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/mini.khu_gauss/run` | rig | 96×56 loop | 48,56 | 30×40 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/mini.khu_gauss/hitstun` | rig | 96×56 | 48,56 | 30×40 | · | 1 | yes | bật ngửa |
| `enemy/mini.khu_gauss/ko` | rig | 96×56 | 48,56 | 30×40 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/mini.khu_gauss/attack.startup` | rig | 128×56 | 64,56 | 30×40 | 42 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,52,40 |
| `enemy/mini.khu_gauss/attack.active` | rig | 128×56 | 64,56 | 30×40 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,52,40 |
| `enemy/mini.khu_gauss/attack.recovery` | rig | 128×56 | 64,56 | 30×40 | 36 | 1 | yes | thu về, trông hở; hộp đòn 0,0,52,40 |
| `enemy/mini.thien_lech/idle` | rig | 80×56 loop | 40,56 | 26×38 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `enemy/mini.thien_lech/run` | rig | 80×56 loop | 40,56 | 26×38 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `enemy/mini.thien_lech/hitstun` | rig | 80×56 | 40,56 | 26×38 | · | 1 | yes | bật ngửa |
| `enemy/mini.thien_lech/ko` | rig | 80×56 | 40,56 | 26×38 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `enemy/mini.thien_lech/attack.startup` | rig | 112×56 | 56,56 | 26×38 | 38 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,46,36 |
| `enemy/mini.thien_lech/attack.active` | rig | 112×56 | 56,56 | 26×38 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,46,36 |
| `enemy/mini.thien_lech/attack.recovery` | rig | 112×56 | 56,56 | 26×38 | 32 | 1 | yes | thu về, trông hở; hộp đòn 0,0,46,36 |
| `enemy/mini.rua_tong/rest` (opt) | rig | 112×48 loop | 56,48 | 44×34 | · | 1 | yes | lật nghiêng, mệt: lúc nên đánh |
| `enemy/mini.rua_tong/spawn` (opt) | rig | 112×48 | 56,48 | 44×34 | · | 1 | yes | hiện ra |
| `enemy/mini.rua_tong/stagger` (opt) | rig | 112×48 | 56,48 | 44×34 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/mini.rua_tong/stomp.startup` (opt) | rig | 112×48 | 56,48 | 44×34 | 50 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/mini.rua_tong/stomp.active` (opt) | rig | 112×48 | 56,48 | 44×34 | 8 | 1 | yes | vươn tới hộp đòn |
| `enemy/mini.rua_tong/stomp.recovery` (opt) | rig | 112×48 | 56,48 | 44×34 | 30 | 1 | yes | thu về, trông hở |
| `enemy/mini.xich_ba/rest` (opt) | rig | 96×56 loop | 48,56 | 36×36 | · | 1 | yes | nằm bẹp nghỉ: lúc nên đánh |
| `enemy/mini.xich_ba/spawn` (opt) | rig | 96×56 | 48,56 | 36×36 | · | 1 | yes | hiện ra |
| `enemy/mini.xich_ba/stagger` (opt) | rig | 96×56 | 48,56 | 36×36 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/mini.xich_ba/row.startup` (opt) | rig | 96×56 | 48,56 | 36×36 | 54 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/mini.xich_ba/row.active` (opt) | rig | 96×56 | 48,56 | 36×36 | 8 | 1 | yes | vươn tới hộp đòn |
| `enemy/mini.xich_ba/row.recovery` (opt) | rig | 96×56 | 48,56 | 36×36 | 32 | 1 | yes | thu về, trông hở |
| `enemy/mini.xich_ba/column.startup` (opt) | rig | 96×56 | 48,56 | 36×36 | 50 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/mini.xich_ba/column.active` (opt) | rig | 96×56 | 48,56 | 36×36 | 8 | 1 | yes | vươn tới hộp đòn |
| `enemy/mini.xich_ba/column.recovery` (opt) | rig | 96×56 | 48,56 | 36×36 | 32 | 1 | yes | thu về, trông hở |
| `enemy/mini.tiep_tuyen/turn` (opt) | rig | 80×56 | 40,56 | 26×38 | · | 1 | yes | thương trượt sang góc mới rồi dừng: góc ấy là lời báo |
| `enemy/mini.tiep_tuyen/rest` (opt) | rig | 80×56 loop | 40,56 | 26×38 | · | 1 | yes | mệt, vòng xẹp: lúc nên đánh |
| `enemy/mini.tiep_tuyen/spawn` (opt) | rig | 80×56 | 40,56 | 26×38 | · | 1 | yes | hiện ra |
| `enemy/mini.tiep_tuyen/stagger` (opt) | rig | 80×56 | 40,56 | 26×38 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/mini.khu_gauss/spawn` (opt) | rig | 96×56 | 48,56 | 30×40 | · | 1 | yes | hiện ra |
| `enemy/mini.khu_gauss/stagger` (opt) | rig | 96×56 | 48,56 | 30×40 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/mini.khu_gauss/row.startup` (opt) | rig | 96×56 | 48,56 | 30×40 | 64 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/mini.khu_gauss/row.active` (opt) | rig | 96×56 | 48,56 | 30×40 | 6 | 1 | yes | vươn tới hộp đòn |
| `enemy/mini.khu_gauss/row.recovery` (opt) | rig | 96×56 | 48,56 | 30×40 | 40 | 1 | yes | thu về, trông hở |
| `enemy/mini.thien_lech/spawn` (opt) | rig | 80×56 | 40,56 | 26×38 | · | 1 | yes | hiện ra |
| `enemy/mini.thien_lech/stagger` (opt) | rig | 80×56 | 40,56 | 26×38 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `enemy/mini.thien_lech/cast.startup` (opt) | rig | 80×56 | 40,56 | 26×38 | 90 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `enemy/mini.thien_lech/cast.active` (opt) | rig | 80×56 | 40,56 | 26×38 | 6 | 1 | yes | vươn tới hộp đòn |
| `enemy/mini.thien_lech/cast.recovery` (opt) | rig | 80×56 | 40,56 | 26×38 | 44 | 1 | yes | thu về, trông hở |

## `bosses` — Trùm

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `boss/boss.ds/idle` | rig | 96×72 loop | 48,72 | 34×52 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `boss/boss.ds/run` | rig | 96×72 loop | 48,72 | 34×52 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `boss/boss.ds/hitstun` | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | bật ngửa |
| `boss/boss.ds/ko` | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `boss/boss.ds/attack.startup` | rig | 144×72 | 72,72 | 34×52 | 38 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,62,46 |
| `boss/boss.ds/attack.active` | rig | 144×72 | 72,72 | 34×52 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,62,46 |
| `boss/boss.ds/attack.recovery` | rig | 144×72 | 72,72 | 34×52 | 46 | 1 | yes | thu về, trông hở; hộp đòn 0,0,62,46 |
| `boss/boss.gt/idle` | rig | 96×72 loop | 48,72 | 34×52 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `boss/boss.gt/run` | rig | 96×72 loop | 48,72 | 34×52 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `boss/boss.gt/hitstun` | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | bật ngửa |
| `boss/boss.gt/ko` | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `boss/boss.gt/attack.startup` | rig | 160×72 | 80,72 | 34×52 | 42 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,4,66,38 |
| `boss/boss.gt/attack.active` | rig | 160×72 | 80,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,4,66,38 |
| `boss/boss.gt/attack.recovery` | rig | 160×72 | 80,72 | 34×52 | 30 | 1 | yes | thu về, trông hở; hộp đòn 4,4,66,38 |
| `boss/boss.tcc/idle` | rig | 96×72 loop | 48,72 | 34×52 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `boss/boss.tcc/run` | rig | 96×72 loop | 48,72 | 34×52 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `boss/boss.tcc/hitstun` | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | bật ngửa |
| `boss/boss.tcc/ko` | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `boss/boss.tcc/attack.startup` | rig | 144×72 | 72,72 | 34×52 | 42 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,64,44 |
| `boss/boss.tcc/attack.active` | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,64,44 |
| `boss/boss.tcc/attack.recovery` | rig | 144×72 | 72,72 | 34×52 | 30 | 1 | yes | thu về, trông hở; hộp đòn 0,0,64,44 |
| `boss/boss.xs/idle` | rig | 96×72 loop | 48,72 | 34×52 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `boss/boss.xs/run` | rig | 96×72 loop | 48,72 | 34×52 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `boss/boss.xs/hitstun` | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | bật ngửa |
| `boss/boss.xs/ko` | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | ngã, khung cuối giữ nguyên; không máu |
| `boss/boss.xs/attack.startup` | rig | 144×72 | 72,72 | 34×52 | 40 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -6,0,70,58 |
| `boss/boss.xs/attack.active` | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -6,0,70,58 |
| `boss/boss.xs/attack.recovery` | rig | 144×72 | 72,72 | 34×52 | 38 | 1 | yes | thu về, trông hở; hộp đòn -6,0,70,58 |
| `boss/boss.ds/phase` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | chuyển pha, bất tử |
| `boss/boss.ds/open` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 1 | yes | hở, nên đánh |
| `boss/boss.ds/spawn` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | hiện ra |
| `boss/boss.ds/stagger` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `boss/boss.ds/cast.project` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | state riêng của sim |
| `boss/boss.ds/cast.sweep` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | state riêng của sim |
| `boss/boss.ds/cast.aim` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | state riêng của sim |
| `boss/boss.ds.p2/idle` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 2 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/run` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 4 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/hitstun` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/ko` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/stagger` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/attack.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 38 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/attack.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 5 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/attack.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 46 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/open` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/cast.project` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/cast.sweep` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.ds.p2/cast.aim` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt/phase.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | chuyển pha |
| `boss/boss.gt/spawn` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | hiện ra |
| `boss/boss.gt/stagger` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `boss/boss.gt/thrust_easy.startup` (opt) | rig | 160×72 | 80,72 | 34×52 | 54 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,4,66,38 |
| `boss/boss.gt/thrust_easy.active` (opt) | rig | 160×72 | 80,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,4,66,38 |
| `boss/boss.gt/thrust_easy.recovery` (opt) | rig | 160×72 | 80,72 | 34×52 | 40 | 1 | yes | thu về, trông hở; hộp đòn 4,4,66,38 |
| `boss/boss.gt/thrust_bridge.startup` (opt) | hình cũ | 160×72 | 80,72 | 34×52 | 44 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,4,66,38 |
| `boss/boss.gt/thrust_bridge.active` (opt) | hình cũ | 160×72 | 80,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,4,66,38 |
| `boss/boss.gt/thrust_bridge.recovery` (opt) | hình cũ | 160×72 | 80,72 | 34×52 | 32 | 1 | yes | thu về, trông hở; hộp đòn 4,4,66,38 |
| `boss/boss.gt/thrust2.startup` (opt) | rig | 160×72 | 80,72 | 34×52 | 40 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,4,70,38 |
| `boss/boss.gt/thrust2.active` (opt) | rig | 160×72 | 80,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,4,70,38 |
| `boss/boss.gt/thrust2.recovery` (opt) | rig | 160×72 | 80,72 | 34×52 | 26 | 1 | yes | thu về, trông hở; hộp đòn 4,4,70,38 |
| `boss/boss.gt/strike_prop.startup` (opt) | rig | 160×72 | 80,72 | 34×52 | 64 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 4,4,66,38 |
| `boss/boss.gt/strike_prop.active` (opt) | rig | 160×72 | 80,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 4,4,66,38 |
| `boss/boss.gt/strike_prop.recovery` (opt) | rig | 160×72 | 80,72 | 34×52 | 34 | 1 | yes | thu về, trông hở; hộp đòn 4,4,66,38 |
| `boss/boss.gt/dive.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `boss/boss.gt/dive.active` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | vươn tới hộp đòn |
| `boss/boss.gt/dive.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | thu về, trông hở |
| `boss/boss.gt/sweep.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `boss/boss.gt/sweep.active` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | vươn tới hộp đòn |
| `boss/boss.gt/sweep.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | thu về, trông hở |
| `boss/boss.gt/halve.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `boss/boss.gt/halve.active` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | vươn tới hộp đòn |
| `boss/boss.gt/halve.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | thu về, trông hở |
| `boss/boss.gt.p2/idle` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 2 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/run` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 4 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/hitstun` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/ko` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/stagger` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/attack.startup` (opt) | rig | 160×72 | 80,72 | 34×52 | 42 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/attack.active` (opt) | rig | 160×72 | 80,72 | 34×52 | 4 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/attack.recovery` (opt) | rig | 160×72 | 80,72 | 34×52 | 30 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/thrust2.startup` (opt) | rig | 160×72 | 80,72 | 34×52 | 40 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/thrust2.active` (opt) | rig | 160×72 | 80,72 | 34×52 | 4 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/thrust2.recovery` (opt) | rig | 160×72 | 80,72 | 34×52 | 26 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/thrust_easy.startup` (opt) | rig | 160×72 | 80,72 | 34×52 | 54 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/thrust_easy.active` (opt) | rig | 160×72 | 80,72 | 34×52 | 4 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/thrust_easy.recovery` (opt) | rig | 160×72 | 80,72 | 34×52 | 40 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/strike_prop.startup` (opt) | rig | 160×72 | 80,72 | 34×52 | 64 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/strike_prop.active` (opt) | rig | 160×72 | 80,72 | 34×52 | 4 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/strike_prop.recovery` (opt) | rig | 160×72 | 80,72 | 34×52 | 34 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/dive.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/dive.active` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/dive.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/sweep.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/sweep.active` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/sweep.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/halve.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/halve.active` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.gt.p2/halve.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc/phase` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | chuyển pha, bất tử |
| `boss/boss.tcc/open` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 1 | yes | nút lỏng, nên đánh |
| `boss/boss.tcc/cast.yen_ngua` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 1 | yes | chỉ từ mức khó trở lên |
| `boss/boss.tcc/cast.hoi_tu` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 1 | yes | cuộn về một điểm |
| `boss/boss.tcc/spawn` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | hiện ra |
| `boss/boss.tcc/stagger` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `boss/boss.tcc/chieu.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 44 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,64,30 |
| `boss/boss.tcc/chieu.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,64,30 |
| `boss/boss.tcc/chieu.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 40 | 1 | yes | thu về, trông hở; hộp đòn 0,4,64,30 |
| `boss/boss.tcc/go.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 40 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -6,0,70,58 |
| `boss/boss.tcc/go.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -6,0,70,58 |
| `boss/boss.tcc/go.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 38 | 1 | yes | thu về, trông hở; hộp đòn -6,0,70,58 |
| `boss/boss.tcc/cham3.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 42 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,0,64,44 |
| `boss/boss.tcc/cham3.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,0,64,44 |
| `boss/boss.tcc/cham3.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 10 | 1 | yes | thu về, trông hở; hộp đòn 0,0,64,44 |
| `boss/boss.tcc/chieu3.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 44 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn 0,4,64,30 |
| `boss/boss.tcc/chieu3.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 5 | 1 | yes | vươn tới hộp đòn; hộp đòn 0,4,64,30 |
| `boss/boss.tcc/chieu3.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 10 | 1 | yes | thu về, trông hở; hộp đòn 0,4,64,30 |
| `boss/boss.tcc/go3.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 40 | 1 | yes | lấy đà, bóng dáng khác hẳn idle; hộp đòn -6,0,70,58 |
| `boss/boss.tcc/go3.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | vươn tới hộp đòn; hộp đòn -6,0,70,58 |
| `boss/boss.tcc/go3.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 34 | 1 | yes | thu về, trông hở; hộp đòn -6,0,70,58 |
| `boss/boss.tcc/cast.nua_dien_tich` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | state riêng của sim |
| `boss/boss.tcc/cast.chia_min` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | state riêng của sim |
| `boss/boss.tcc/cast.o_gian` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | state riêng của sim |
| `boss/boss.tcc/lao.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `boss/boss.tcc/lao.active` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | vươn tới hộp đòn |
| `boss/boss.tcc/lao.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | thu về, trông hở |
| `boss/boss.tcc/cast.truc_chinh` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | state riêng của sim |
| `boss/boss.tcc/cast.nhay_o` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | state riêng của sim |
| `boss/boss.tcc.p2/idle` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 2 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/spawn` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/run` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 4 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/hitstun` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/ko` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/stagger` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/open` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/phase` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/attack.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 42 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/attack.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/attack.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 30 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/chieu.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 44 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/chieu.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 5 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/chieu.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 40 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/go.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 40 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/go.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/go.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 38 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cham3.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 42 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cham3.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cham3.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 10 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/chieu3.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 44 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/chieu3.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 5 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/chieu3.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 10 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/go3.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 40 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/go3.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/go3.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 34 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/lao.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/lao.active` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/lao.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cast.o_gian` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cast.yen_ngua` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cast.truc_chinh` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cast.nhay_o` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cast.nua_dien_tich` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cast.chia_min` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.tcc.p2/cast.hoi_tu` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs/spawn` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | hiện ra |
| `boss/boss.xs/stagger` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | choáng vì bị đỡ đúng lúc |
| `boss/boss.xs/mean.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | 46 | 1 | yes | lấy đà, bóng dáng khác hẳn idle |
| `boss/boss.xs/mean.active` (opt) | rig | 96×72 | 48,72 | 34×52 | 12 | 1 | yes | vươn tới hộp đòn |
| `boss/boss.xs/mean.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | 48 | 1 | yes | thu về, trông hở |
| `boss/boss.xs/cast` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | state riêng của sim |
| `boss/boss.xs.p2/idle` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 2 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/run` (opt) | rig | 96×72 loop | 48,72 | 34×52 | · | 4 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/hitstun` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/ko` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/stagger` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/attack.startup` (opt) | rig | 144×72 | 72,72 | 34×52 | 40 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/attack.active` (opt) | rig | 144×72 | 72,72 | 34×52 | 4 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/attack.recovery` (opt) | rig | 144×72 | 72,72 | 34×52 | 38 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/mean.startup` (opt) | rig | 96×72 | 48,72 | 34×52 | 46 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/mean.active` (opt) | rig | 96×72 | 48,72 | 34×52 | 12 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/mean.recovery` (opt) | rig | 96×72 | 48,72 | 34×52 | 48 | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |
| `boss/boss.xs.p2/cast` (opt) | rig | 96×72 | 48,72 | 34×52 | · | 1 | yes | dáng pha 2; tệp rig riêng `<id>.p2.rig.json`, thiếu thì dùng pha 1 |

## `props` — Vật trong khu, cửa, đạn

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `door/open` | shape | 40×48 | 20,48 | 26×44 | · | 1 | yes | mũi tên/khe sáng |
| `door/locked` | shape | 40×48 | 20,48 | 26×44 | · | 1 | yes | có then chắn |
| `door/done` | shape | 40×48 | 20,48 | 26×44 | · | 1 | yes | mờ, đã xong |
| `door/portal.open` | shape | 40×48 | 20,48 | 24×40 | · | 1 | yes | đường tắt đã mở |
| `door/portal.shut` | shape | 40×48 | 20,48 | 24×40 | · | 1 | yes | đường tắt còn đóng |
| `pickup/currency` | shape | 24×24 loop | 12,24 | 14×14 | · | 1 | yes | tờ nháp nhặt được |
| `pickup/tool` | shape | 24×24 loop | 12,24 | 14×14 | · | 1 | yes | hình chung khi món chưa có hình riêng |
| `pickup/upgrade` | shape | 24×24 loop | 12,24 | 14×14 | · | 1 | yes | hình chung khi món chưa có hình riêng |
| `prop/hazard.cache.ngan_keo/fold.down` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.cache.ngan_keo/fold.up` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.cache.ngan_keo/fold.warn` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.1/lamp.on` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.1/lamp.broken` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.1/lamp.warn` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.1/lamp.off` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.2/lamp.off` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.2/lamp.broken` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.2/lamp.on` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.2/lamp.warn` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.3/lamp.on` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.3/lamp.warn` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.3/lamp.off` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.hang_den.3/lamp.broken` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.class1993.vung_toi/dark.on` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.farewell1995.ghe_gap/fold.down` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.farewell1995.ghe_gap/fold.warn` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.farewell1995.ghe_gap/fold.up` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.luoi_rung/tremor.warn` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.luoi_rung/tremor.off` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.luoi_rung/tremor.on` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.print1995.bang_chuyen_phai/belt.on` | rig | 104×16 | 52,16 | 90×8 | · | 1 | yes |  |
| `prop/hazard.print1995.bang_chuyen_trai/belt.on` | rig | 104×16 | 52,16 | 90×8 | · | 1 | yes |  |
| `prop/hazard.quat_gio_len/wind.on` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.quat_gio_len/wind.off` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.quat_gio_len/wind.warn` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.quat_gio_phai/wind.on` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.quat_gio_phai/wind.off` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.quat_gio_phai/wind.warn` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.quat_gio_trai/wind.off` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.quat_gio_trai/wind.warn` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.quat_gio_trai/wind.on` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.t1.den_chap_chon/lamp.warn` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.t1.den_chap_chon/lamp.off` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/hazard.t1.den_chap_chon/lamp.on` | rig | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/obj.anchor` | shape | 24×40 | 12,40 | 12×28 | · | 1 | yes |  |
| `prop/obj.beast.long_vu` | shape | 24×16 | 12,16 | 14×6 | · | 1 | yes |  |
| `prop/obj.beast.vach` | shape | 24×48 | 12,48 | 10×40 | · | 1 | yes |  |
| `prop/obj.crystal` | shape | 24×48 | 12,48 | 16×42 | · | 1 | yes |  |
| `prop/obj.dat_plane` | rig | 24×24 | 12,24 | 16×12 | · | 1 | yes |  |
| `prop/obj.echo` | shape | 24×40 | 12,40 | 14×30 | · | 1 | yes |  |
| `prop/obj.flask` | shape | 16×16 | 8,16 | 8×8 | · | 1 | yes |  |
| `prop/obj.flask_big` | shape | 24×24 | 12,24 | 11×11 | · | 1 | yes |  |
| `prop/obj.huan_stamp` | rig | 48×56 | 24,56 | 40×44 | · | 1 | yes |  |
| `prop/obj.kien_loa` | shape | 24×32 | 12,32 | 12×24 | · | 1 | yes |  |
| `prop/obj.mark` | shape | 24×32 | 12,32 | 10×26 | · | 1 | yes |  |
| `prop/obj.mark_deck` | shape | 72×16 | 36,16 | 60×6 | · | 1 | yes |  |
| `prop/obj.minh_line` | shape | 40×24 | 20,24 | 30×14 | · | 1 | yes |  |
| `prop/obj.ngu_card` | shape | 24×16 | 12,16 | 10×8 | · | 1 | yes |  |
| `prop/obj.quake` | shape | 32×32 | 16,32 | 22×24 | · | 1 | yes |  |
| `prop/obj.quyen_image` | shape | 24×40 | 12,40 | 14×29 | · | 1 | yes |  |
| `prop/obj.recall_trail` | shape | 24×32 | 12,32 | 16×24 | · | 1 | yes |  |
| `prop/obj.shard` | shape | 16×16 | 8,16 | 7×7 | · | 1 | yes |  |
| `prop/obj.shockwave` | shape | 40×40 | 20,40 | 26×34 | · | 1 | yes |  |
| `prop/obj.tool.chair` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/obj.tool.lead` | shape | 16×16 | 8,16 | 7×3 | · | 1 | yes |  |
| `prop/obj.tool.marble` | rig | 16×16 | 8,16 | 6×6 | · | 1 | yes |  |
| `prop/obj.tool.staple` | shape | 16×16 | 8,16 | 7×3 | · | 1 | yes |  |
| `prop/obj.tool.steam` | rig | 72×56 | 36,56 | 64×44 | · | 1 | yes |  |
| `prop/obj.tool.tape` | rig | 24×24 | 12,24 | 14×14 | · | 1 | yes |  |
| `prop/prop.a.to_can` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.a.to_goc` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.a1.nua_muc_luc` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.a1.xe_sach` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.a2.ban_thu` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.a2.dong_trong` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.a2.mau_giay` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.a2.tam_kem` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.ba_tam_the` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.ban_nhap_an` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.bang_cau` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.bang_lop` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.bang_lop/sign.r` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.bang_lop/sign.d` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.bang_lop/sign.u` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.bang_lop/sign.l` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.banh_xe` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.bo_luu_dien` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.bo_noi_am` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.bon_banh` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.c.cho_doi/wait.idle` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.c.cho_doi/wait.filling` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.c.cho_doi/wait.held` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.c.day_bam` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.c.may_thu_pin` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.c.phich_nuoc` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.c.re_cay` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.c.xe_dap` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.cay_the` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.dau_day` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.dau_day/crank.off` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.dau_day/crank.on` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.ds.axis_mark/axis.none` | shape | 24×24 | 12,24 | 14×14 | · | 1 | yes |  |
| `prop/prop.ds.axis_mark/axis.h` | shape | 24×24 | 12,24 | 14×14 | · | 1 | yes |  |
| `prop/prop.ds.axis_mark/axis.d` | shape | 24×24 | 12,24 | 14×14 | · | 1 | yes |  |
| `prop/prop.ds.axis_mark/axis.v` | shape | 24×24 | 12,24 | 14×14 | · | 1 | yes |  |
| `prop/prop.ds.base/axis.h` | shape | 64×16 | 32,16 | 56×10 | · | 1 | yes |  |
| `prop/prop.ds.base/axis.v` | shape | 64×16 | 32,16 | 56×10 | · | 1 | yes |  |
| `prop/prop.ds.base/axis.d` | shape | 64×16 | 32,16 | 56×10 | · | 1 | yes |  |
| `prop/prop.ds.entry` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.lens` | shape | 32×40 | 16,40 | 20×34 | · | 1 | yes |  |
| `prop/prop.ds.node/off.axis.h` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/off.axis.v` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/off.axis.d` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/lit.axis.v` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/lit.axis.h` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/lit.axis.d` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/cut.axis.v` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/cut.axis.d` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/lock.axis.h` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/cut.axis.h` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/lock.axis.v` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.node/lock.axis.d` | shape | 32×40 | 16,40 | 18×34 | · | 1 | yes |  |
| `prop/prop.ds.part/axis.h` | shape | 32×32 | 16,32 | 24×24 | · | 1 | yes |  |
| `prop/prop.ds.part/axis.v` | shape | 32×32 | 16,32 | 24×24 | · | 1 | yes |  |
| `prop/prop.ds.part/axis.d` | shape | 32×32 | 16,32 | 24×24 | · | 1 | yes |  |
| `prop/prop.ds.part/home.axis.h` | shape | 32×32 | 16,32 | 24×24 | · | 1 | yes |  |
| `prop/prop.ds.part/home.axis.v` | shape | 32×32 | 16,32 | 24×24 | · | 1 | yes |  |
| `prop/prop.ds.part/home.axis.d` | shape | 32×32 | 16,32 | 24×24 | · | 1 | yes |  |
| `prop/prop.ds.phantom` | rig | 48×64 | 24,64 | 34×52 | · | 1 | yes |  |
| `prop/prop.ds.screen` | shape | 56×64 | 28,64 | 48×52 | · | 1 | yes |  |
| `prop/prop.escort_goal` | shape | 32×48 | 16,48 | 20×40 | · | 1 | yes |  |
| `prop/prop.fold` | shape | 40×48 | 20,48 | 26×40 | · | 1 | yes |  |
| `prop/prop.gt.con_lan` | rig | 48×32 | 24,32 | 34×26 | · | 1 | yes |  |
| `prop/prop.gt.thuoc_chan` | shape | 16×56 | 8,56 | 8×44 | · | 1 | yes |  |
| `prop/prop.gt.to_can` | shape | 24×40 | 12,40 | 16×34 | · | 1 | yes |  |
| `prop/prop.gt.vach_chia` | shape | 24×48 | 12,48 | 12×40 | · | 1 | yes |  |
| `prop/prop.hom_phieu` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.loa` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.may_phat` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.ong_cap/tube.shut` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.ong_cap/tube.open` | shape | 32×32 | 16,32 | 24×26 | · | 1 | yes |  |
| `prop/prop.sort.tam_giac` | rig | 32×24 | 16,24 | 18×18 | · | 1 | yes |  |
| `prop/prop.sort.tam_giac/locked` | rig | 32×24 | 16,24 | 18×18 | · | 1 | yes |  |
| `prop/prop.sort.tron` | rig | 32×24 | 16,24 | 18×18 | · | 1 | yes |  |
| `prop/prop.sort.tron/locked` | rig | 32×24 | 16,24 | 18×18 | · | 1 | yes |  |
| `prop/prop.sort.vuong` | rig | 32×24 | 16,24 | 18×18 | · | 1 | yes |  |
| `prop/prop.sort.vuong/locked` | rig | 32×24 | 16,24 | 18×18 | · | 1 | yes |  |
| `prop/prop.sort_zone.tam_giac` | shape | 56×40 | 28,40 | 46×34 | · | 1 | yes |  |
| `prop/prop.sort_zone.tam_giac/locked` | shape | 56×40 | 28,40 | 46×34 | · | 1 | yes |  |
| `prop/prop.sort_zone.tron` | shape | 56×40 | 28,40 | 46×34 | · | 1 | yes |  |
| `prop/prop.sort_zone.tron/locked` | shape | 56×40 | 28,40 | 46×34 | · | 1 | yes |  |
| `prop/prop.sort_zone.vuong` | shape | 56×40 | 28,40 | 46×34 | · | 1 | yes |  |
| `prop/prop.sort_zone.vuong/locked` | shape | 56×40 | 28,40 | 46×34 | · | 1 | yes |  |
| `prop/prop.tcc.diem` | rig | 16×16 | 8,16 | 4×4 | · | 1 | yes |  |
| `prop/prop.tcc.o` | rig | 48×16 | 24,16 | 40×6 | · | 1 | yes |  |
| `prop/prop.tcc.quan` | rig | 24×24 | 12,24 | 14×14 | · | 1 | yes |  |
| `prop/prop.to_nhap` | shape | 32×40 | 16,40 | 24×30 | · | 1 | yes |  |
| `prop/prop.xe_ho_tong` | rig | 48×32 | 24,32 | 38×26 | · | 1 | yes |  |
| `prop/prop.xe_ho_tong.bon_banh` | rig | 48×32 | 24,32 | 38×26 | · | 1 | yes |  |
| `prop/prop.xe_ho_tong.ghe` | rig | 48×32 | 24,32 | 38×26 | · | 1 | yes |  |
| `prop/prop.xe_ho_tong.nhom` | rig | 48×32 | 24,32 | 38×26 | · | 1 | yes |  |
| `prop/prop.xe_ho_tong.sach` | rig | 48×32 | 24,32 | 38×26 | · | 1 | yes |  |
| `prop/prop.xs.ghe_nguoi` | shape | 32×40 | 16,40 | 20×34 | · | 1 | yes |  |
| `prop/prop.xs.ghe_trong` | shape | 32×32 | 16,32 | 20×26 | · | 1 | yes |  |
| `prop/prop.xs.ghe_trong/rest.new` | shape | 32×32 | 16,32 | 20×26 | · | 1 | yes |  |
| `prop/prop.xs.ghe_trong/rest.used` | shape | 32×32 | 16,32 | 20×26 | · | 1 | yes |  |
| `prop/prop.xs.ghe_vang/absent` | shape | 32×32 | 16,32 | 20×26 | · | 1 | yes |  |
| `prop/prop.xs.ghe_vang/counted` | shape | 32×32 | 16,32 | 20×26 | · | 1 | yes |  |
| `prop/prop.xs.mau_trung` | rig | 32×48 | 16,48 | 24×42 | · | 1 | yes |  |
| `prop/prop.xs.nguon` | shape | 32×40 | 16,40 | 20×28 | · | 1 | yes |  |
| `prop/prop.xs.nguon/emit` | shape | 32×40 | 16,40 | 20×28 | · | 1 | yes |  |
| `prop/prop.xs.nguon/receive` | shape | 32×40 | 16,40 | 20×28 | · | 1 | yes |  |
| `prop/prop.xs.nguon/cut` | shape | 32×40 | 16,40 | 20×28 | · | 1 | yes |  |
| `prop/prop.gt.con_lan/run` (opt) | rig | 48×32 loop | 24,32 | 34×26 | · | 2 | yes |  |
| `prop/prop.sort.tam_giac/run` (opt) | rig | 32×24 loop | 16,24 | 18×18 | · | 2 | yes |  |
| `prop/prop.sort.tron/run` (opt) | rig | 32×24 loop | 16,24 | 18×18 | · | 2 | yes |  |
| `prop/prop.sort.vuong/run` (opt) | rig | 32×24 loop | 16,24 | 18×18 | · | 2 | yes |  |
| `prop/prop.xe_ho_tong/run` (opt) | rig | 48×32 loop | 24,32 | 38×26 | · | 2 | yes |  |
| `prop/prop.xe_ho_tong.bon_banh/run` (opt) | rig | 48×32 loop | 24,32 | 38×26 | · | 2 | yes |  |
| `prop/prop.xe_ho_tong.bon_banh/blocked` (opt) | rig | 48×32 loop | 24,32 | 38×26 | · | 2 | yes |  |
| `prop/prop.xe_ho_tong.ghe/run` (opt) | rig | 48×32 loop | 24,32 | 38×26 | · | 2 | yes |  |
| `prop/prop.xe_ho_tong.ghe/blocked` (opt) | rig | 48×32 loop | 24,32 | 38×26 | · | 2 | yes |  |
| `prop/prop.xe_ho_tong.nhom/run` (opt) | rig | 48×32 loop | 24,32 | 38×26 | · | 2 | yes |  |
| `prop/prop.xe_ho_tong.nhom/blocked` (opt) | rig | 48×32 loop | 24,32 | 38×26 | · | 2 | yes |  |
| `prop/prop.xe_ho_tong.sach/run` (opt) | rig | 48×32 loop | 24,32 | 38×26 | · | 2 | yes |  |
| `prop/prop.xe_ho_tong.sach/blocked` (opt) | rig | 48×32 loop | 24,32 | 38×26 | · | 2 | yes |  |

## `scenery` — Đồ cạnh điểm tương tác

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `scenery/thermos` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/lamp` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/notebook` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/door_open` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/clock` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/window` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/desk` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/sleeper` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/cabinet` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/cutter` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/exposure` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/shelf` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/books` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/cart_light` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/cart` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/stairs_up` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/plan` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/tablet` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/calendar` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/type_case` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/misprints` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/cover` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/screen` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/tape` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/radio` | rig | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/headphones` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/door` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/socket` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/bolt` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/board` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/phone` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/fan_floor` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/crate` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/drinks` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/fan_stool` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/dozer` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/seats` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/solar_panel` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/pinboard` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/marks` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/tag` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/handcart` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/tube_spare` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/fan` | rig | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/desk_x` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/chair` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/switch` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/stairs_down` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/mic` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/tray` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/sign` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/paper` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/stage_mark` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/lit_window` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ treo tường nằm cao 58–98 px trên sàn |
| `scenery/tube_light` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ đứng cạnh cửa khu rộng |
| `scenery/relic_case` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ đứng cạnh cửa khu rộng |
| `scenery/centenary_sign` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ đứng cạnh cửa khu rộng |
| `scenery/lab_bench` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ đứng cạnh cửa khu rộng |
| `scenery/lift_door` | shape | 64×104 | 32,104 | · | · | 1 | yes | đồ đứng cạnh cửa khu rộng |

## `items` — Dụng cụ và nâng cấp

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `tool/tool.thuoc_dai` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.gie_lau` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.chuong_tay` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.phich_nuoc` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.hop_phan` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.ghim_bam` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.com_pa` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.thuoc_cuon` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.e_ke` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.giay_can` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.kep_buom` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.ghe_nhua` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.den_pin` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.tui_bi` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.but_bam` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `tool/tool.bang_trong` | shape | 24×24 | 12,24 | · | · | 1 | yes | dùng cả ở ô dụng cụ và khi rơi dưới đất |
| `upgrade/up.thuoc_chia_khoang` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.day_keo_dai` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.toan_cao_cap_vnu` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.ve_xe_42` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.tra_da` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.but_chi_hai_dau` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.ao_mua` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.cuc_tay` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.chuong_het_tiet` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.bai_sach` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.kinh_doi_co_so` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.giay_than` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.thoi_khoa_bieu` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.hai_be_lech_nhip` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.hop_phieu` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.phieu_trang` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.nhip_go_hut` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.muc_chua_kho` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.ca_phe_2359` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |
| `upgrade/up.lam_het` | shape | 24×24 | 12,24 | · | · | 1 | yes |  |

## `held` — Vật cầm tay của truyện

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `prop/prop.tem_khep/peel.0` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 0/6 |
| `prop/prop.tem_khep/peel.1` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 1/6 |
| `prop/prop.tem_khep/peel.2` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 2/6 |
| `prop/prop.tem_khep/peel.3` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 3/6 |
| `prop/prop.tem_khep/peel.4` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 4/6 |
| `prop/prop.tem_khep/peel.5` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 5/6 |
| `prop/prop.tem_khep/peel.6` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 6/6 |
| `prop/prop.tem_du/peel.0` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 0/6 |
| `prop/prop.tem_du/peel.1` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 1/6 |
| `prop/prop.tem_du/peel.2` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 2/6 |
| `prop/prop.tem_du/peel.3` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 3/6 |
| `prop/prop.tem_du/peel.4` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 4/6 |
| `prop/prop.tem_du/peel.5` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 5/6 |
| `prop/prop.tem_du/peel.6` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 6/6 |
| `prop/prop.tem_bao_tri/peel.0` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 0/6 |
| `prop/prop.tem_bao_tri/peel.1` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 1/6 |
| `prop/prop.tem_bao_tri/peel.2` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 2/6 |
| `prop/prop.tem_bao_tri/peel.3` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 3/6 |
| `prop/prop.tem_bao_tri/peel.4` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 4/6 |
| `prop/prop.tem_bao_tri/peel.5` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 5/6 |
| `prop/prop.tem_bao_tri/peel.6` | rig | 40×40 | 20,32 | · | · | 1 | yes | bong 6/6 |
| `prop/prop.tem_niem/peel.0` | rig | 48×38 | 24,30 | · | · | 1 | yes | bong 0/6 |
| `prop/prop.tem_niem/peel.1` | rig | 48×38 | 24,30 | · | · | 1 | yes | bong 1/6 |
| `prop/prop.tem_niem/peel.2` | rig | 48×38 | 24,30 | · | · | 1 | yes | bong 2/6 |
| `prop/prop.tem_niem/peel.3` | rig | 48×38 | 24,30 | · | · | 1 | yes | bong 3/6 |
| `prop/prop.tem_niem/peel.4` | rig | 48×38 | 24,30 | · | · | 1 | yes | bong 4/6 |
| `prop/prop.tem_niem/peel.5` | rig | 48×38 | 24,30 | · | · | 1 | yes | bong 5/6 |
| `prop/prop.tem_niem/peel.6` | rig | 48×38 | 24,30 | · | · | 1 | yes | bong 6/6 |
| `prop/prop.to_don` | shape | 38×44 | 19,36 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.cuong_phieu` | shape | 44×32 | 22,24 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.may_goi_cong` | shape | 36×58 | 18,50 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.danh_thiep` | shape | 38×29 | 19,21 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.hop_go` | shape | 42×36 | 21,28 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.gie_den` | shape | 38×32 | 19,24 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.cay_but` | shape | 42×40 | 21,32 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.khan_am` | shape | 42×38 | 21,30 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.so_ban_giao` | shape | 48×36 | 24,28 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.so_that` | shape | 38×41 | 19,33 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.so_ban_dung` | shape | 38×41 | 19,33 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.phieu` | shape | 36×40 | 18,32 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.the_trang` | shape | 44×33 | 22,25 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.the_ca` | shape | 40×32 | 20,24 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.nhan_dan` | shape | 44×30 | 22,22 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.dai_giay` | shape | 48×36 | 24,28 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.may_bay_giay` | shape | 44×32 | 22,24 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.sach_mo` | shape | 46×34 | 23,26 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.hop_bang` | shape | 46×35 | 23,27 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.may_thu_31` | shape | 50×42 | 25,34 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.cuc_pin` | shape | 40×29 | 20,21 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.dien_thoai` | shape | 40×42 | 20,34 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.cuc_tay` | shape | 42×30 | 21,22 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.vien_phan` | shape | 42×30 | 21,22 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.cai_ghim` | shape | 32×38 | 16,30 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.cau_chi` | shape | 44×28 | 22,20 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.dai_do_gio` | shape | 42×50 | 21,42 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.tua_vit` | shape | 42×42 | 21,34 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.ao_khoac` | shape | 44×44 | 22,36 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.cai_phim` | shape | 38×35 | 19,27 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.thuoc_go` | shape | 52×25 | 26,17 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.loa_tay` | shape | 46×38 | 23,30 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.com_pa` | shape | 36×44 | 18,36 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.chen_nuoc` | shape | 38×34 | 19,26 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.chum_chia` | shape | 38×40 | 19,32 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.xo_muc` | shape | 40×42 | 20,34 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.ban_dai` | shape | 76×40 | 38,32 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.quay` | shape | 64×48 | 32,40 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.ghe` | shape | 36×44 | 18,36 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.cot_diem_danh` | rig | 38×60 | 19,52 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.bien_tram` | shape | 56×42 | 28,34 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.tu_kinh` | shape | 50×60 | 25,52 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.vach_nuoc` | shape | 50×60 | 25,52 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.ngoi_nang` | shape | 60×40 | 30,32 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.xe_treo` | shape | 46×62 | 23,54 | · | · | 1 | yes | gốc ở giữa đáy vật |
| `prop/prop.den_cuoi` | shape | 62×38 | 31,30 | · | · | 1 | yes | gốc ở giữa đáy vật |

## `ui` — Biểu tượng và khung UI

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `icon/map.entry` | shape | 9×9 | 4,4 | · | · | 1 | yes |  |
| `icon/map.path` | shape | 9×9 | 4,4 | · | · | 1 | yes |  |
| `icon/map.landmark` | shape | 9×9 | 4,4 | · | · | 1 | yes |  |
| `icon/map.secret` | shape | 9×9 | 4,4 | · | · | 1 | yes |  |
| `icon/map.shop` | shape | 9×9 | 4,4 | · | · | 1 | yes |  |
| `icon/map.shortcut` | shape | 9×9 | 4,4 | · | · | 1 | yes |  |
| `icon/map.exit` | shape | 9×9 | 4,4 | · | · | 1 | yes |  |
| `icon/face.an` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.quang` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.linh` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.son` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.minh` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.vy` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.duong` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.lam` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.phong` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.dat` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.quyen` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.lang` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.huan` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.kien` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.ngu` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.thu` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/face.giang` | shape | 24×24 | 12,12 | · | · | 1 | yes | mặt cho HUD và chọn đội |
| `icon/interact.look` (opt) | hình cũ | 21×21 | 10,10 | · | · | 1 | no | dấu tương tác đang vẽ bằng mã (src/render/interacts.ts) |
| `icon/interact.talk` (opt) | hình cũ | 21×21 | 10,10 | · | · | 1 | no | dấu tương tác đang vẽ bằng mã (src/render/interacts.ts) |
| `icon/interact.pick` (opt) | hình cũ | 21×21 | 10,10 | · | · | 1 | no | dấu tương tác đang vẽ bằng mã (src/render/interacts.ts) |
| `icon/interact.place` (opt) | hình cũ | 21×21 | 10,10 | · | · | 1 | no | dấu tương tác đang vẽ bằng mã (src/render/interacts.ts) |
| `icon/interact.hold` (opt) | hình cũ | 21×21 | 10,10 | · | · | 1 | no | dấu tương tác đang vẽ bằng mã (src/render/interacts.ts) |
| `icon/interact.leave` (opt) | hình cũ | 21×21 | 10,10 | · | · | 1 | no | dấu tương tác đang vẽ bằng mã (src/render/interacts.ts) |
| `icon/interact.sign` (opt) | hình cũ | 21×21 | 10,10 | · | · | 1 | no | dấu tương tác đang vẽ bằng mã (src/render/interacts.ts) |
| `ui/panel` (opt) | hình cũ | 24×24 | 0,0 | · | · | 1 | no | khung 9 mảnh |

## `icon-skill` — Biểu tượng chiêu của từng đấu sĩ

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `icon/skill.move.an.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.an.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.an.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.an.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.an.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.an.recall` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô recall |
| `icon/skill.move.quang.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.quang.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.quang.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.quang.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.quang.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.linh.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.linh.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.linh.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.linh.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.linh.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.son.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.son.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.son.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.son.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.son.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.minh.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.minh.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.minh.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.minh.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.minh.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.vy.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.vy.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.vy.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.vy.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.vy.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.duong.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.duong.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.duong.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.duong.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.duong.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.lam.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.lam.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.lam.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.lam.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.lam.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.phong.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.phong.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.phong.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.phong.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.phong.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.dat.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.dat.toan` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.dat.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.dat.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.dat.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.dat.ly` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ly |
| `icon/skill.move.dat.hoa` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô hoa |
| `icon/skill.move.dat.sinh` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô sinh |
| `icon/skill.move.quyen.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.quyen.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.quyen.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.quyen.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.quyen.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.lang.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.lang.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.lang.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.lang.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.lang.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.huan.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.huan.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.huan.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.huan.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.huan.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.kien.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.kien.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.kien.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.kien.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.kien.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.ngu.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.ngu.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.ngu.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.ngu.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.ngu.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.ngu.swap` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô swap |
| `icon/skill.move.thu.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.thu.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.thu.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.thu.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.thu.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |
| `icon/skill.move.giang.attack` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô attack |
| `icon/skill.move.giang.skill1` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill1 |
| `icon/skill.move.giang.skill2` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô skill2 |
| `icon/skill.move.giang.ultimate` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô ultimate |
| `icon/skill.move.giang.assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô assist |

## `icon-act` — Biểu tượng chung và dụng cụ trên thanh hành động

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `icon/skill.dodge` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô Né |
| `icon/skill.guard` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô Đỡ |
| `icon/skill.jump` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô Nhảy |
| `icon/tag` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô Đổi người khi không có đồng đội |
| `icon/assist` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô Hỗ trợ khi không có đồng đội |
| `icon/flask` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô bình trà |
| `icon/act.draft` | shape | 16×16 | 8,8 | · | · | 1 | yes | số trang nháp đang có |
| `icon/act.lock` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô bị khóa |
| `icon/act.riposte` | shape | 16×16 | 8,8 | · | · | 1 | yes | phản đòn sẵn sàng |
| `icon/act.slow` | shape | 16×16 | 8,8 | · | · | 1 | yes | né chậm đang chạy |
| `icon/tool.thuoc_dai` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.gie_lau` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.chuong_tay` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.phich_nuoc` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.hop_phan` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.ghim_bam` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.com_pa` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.thuoc_cuon` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.e_ke` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.giay_can` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.kep_buom` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.ghe_nhua` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.den_pin` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.tui_bi` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.but_bam` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |
| `icon/tool.bang_trong` | shape | 16×16 | 8,8 | · | · | 1 | yes | ô dụng cụ; đồ rơi dưới đất vẫn dùng tool/* |

## `trang-rieng` — Trang Riêng: nền, sàn, mảnh, giáp

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `bg/rieng/gt_far` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | nền trang giấy, đứng yên; chừa góc trên phải cho bảng đề và khúc giữa cho hình của đề |
| `bg/rieng/gt_mid` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | vật lớn hai bên, tối đa bốn |
| `tile/rieng/gt_solid` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | sàn giấy, chỉ dùng cột giữa |
| `tile/rieng/gt_platform` (opt) | shape | 48×18 | 0,0 | · | · | 1 | yes | mảng sàn bay: hàng 0 là mặt đứng, dưới là đất vỡ; bệ nhấp nháy rã theo từng ô 16 px |
| `prop/prop.nhot.manh_gt` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | mảnh đáp số; số do DOM vẽ đè, hình không có chữ |
| `prop/prop.nhot.manh_gt/held` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.manh_gt/fly` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.manh_gt/right` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.manh_gt/wrong` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `bg/rieng/ds_far` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | nền trang giấy, đứng yên; chừa góc trên phải cho bảng đề và khúc giữa cho hình của đề |
| `bg/rieng/ds_mid` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | vật lớn hai bên, tối đa bốn |
| `tile/rieng/ds_solid` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | sàn giấy, chỉ dùng cột giữa |
| `tile/rieng/ds_platform` (opt) | shape | 48×18 | 0,0 | · | · | 1 | yes | mảng sàn bay: hàng 0 là mặt đứng, dưới là đất vỡ; bệ nhấp nháy rã theo từng ô 16 px |
| `prop/prop.nhot.manh_ds` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | mảnh đáp số; số do DOM vẽ đè, hình không có chữ |
| `prop/prop.nhot.manh_ds/held` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.manh_ds/fly` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.manh_ds/right` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.manh_ds/wrong` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `bg/rieng/xs_far` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | nền trang giấy, đứng yên; chừa góc trên phải cho bảng đề và khúc giữa cho hình của đề |
| `bg/rieng/xs_mid` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | vật lớn hai bên, tối đa bốn |
| `tile/rieng/xs_solid` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | sàn giấy, chỉ dùng cột giữa |
| `tile/rieng/xs_platform` (opt) | shape | 48×18 | 0,0 | · | · | 1 | yes | mảng sàn bay: hàng 0 là mặt đứng, dưới là đất vỡ; bệ nhấp nháy rã theo từng ô 16 px |
| `prop/prop.nhot.manh_xs` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | mảnh đáp số; số do DOM vẽ đè, hình không có chữ |
| `prop/prop.nhot.manh_xs/held` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.manh_xs/fly` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.manh_xs/right` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.manh_xs/wrong` (opt) | rig | 64×56 | 32,28 | 26×16 | · | 1 | yes | cùng mảnh, dáng khác |
| `prop/prop.nhot.giap` (opt) | rig | 48×64 | 24,32 | 16×20 | · | 1 | yes | một nấc giáp trên thân trùm |
| `prop/prop.nhot.giap/crack` (opt) | rig | 48×64 | 24,32 | 16×20 | · | 1 | yes | một nấc giáp trên thân trùm |
| `prop/prop.nhot.giap/break` (opt) | rig | 48×64 | 24,32 | 16×20 | · | 1 | yes | một nấc giáp trên thân trùm |

## `tiles-rest` — Gạch và nền: các khu còn lại

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `tile/t5/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/t5/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/t5/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/t5/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/print1995/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/print1995/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/print1995/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/print1995/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/signal/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/signal/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/signal/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/signal/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/cache/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/cache/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/cache/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/cache/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/class1993/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/class1993/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/class1993/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/class1993/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/farewell1995/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/farewell1995/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/farewell1995/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/farewell1995/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/gt/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/gt/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/gt/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/gt/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/ds/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/ds/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/ds/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/ds/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/xs/solid` | shape | 48×48 | 0,0 | · | · | 1 | yes | 3×3 ô 16 px; mép trên là mặt đứng; khung thêm = biến thể ô |
| `tile/xs/platform` | shape | 48×12 | 0,0 | · | · | 1 | yes | 3×1 ô 16 px; hàng 0 là mặt đứng, sim dày 6 px |
| `bg/xs/far` | shape | 480×270 | 0,0 | · | · | 1 | yes | đặc, lặp ngang không lộ đường nối |
| `bg/xs/mid` | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, đồ vật lớn |
| `tile/t5/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/t5/far_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay far khi phòng ở trạng thái night (content/art/lighting.json) |
| `bg/t5/mid_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay mid khi phòng ở trạng thái night |
| `bg/t5/near_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay near khi phòng ở trạng thái night |
| `bg/t5/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/print1995/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/print1995/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/signal/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/signal/far_dawn` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay far khi phòng ở trạng thái dawn (content/art/lighting.json) |
| `bg/signal/far_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay far khi phòng ở trạng thái night (content/art/lighting.json) |
| `bg/signal/mid_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay mid khi phòng ở trạng thái night |
| `bg/signal/near_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay near khi phòng ở trạng thái night |
| `bg/signal/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/cache/shelf` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | kệ cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/cache/far_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay far khi phòng ở trạng thái night (content/art/lighting.json) |
| `bg/cache/mid_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay mid khi phòng ở trạng thái night |
| `bg/cache/near_night` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | thay near khi phòng ở trạng thái night |
| `bg/cache/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/class1993/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/class1993/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/farewell1995/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/farewell1995/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/gt/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/gt/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/ds/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/ds/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |
| `tile/xs/shutter` (opt) | shape | 48×48 | 0,0 | · | · | 1 | yes | cửa cuốn, rộng thật 20–24 px: thấy cột trái và mép phải; phải khác tường; thiếu thì hình mã |
| `bg/xs/near` (opt) | shape | 480×270 | 0,0 | · | · | 1 | yes | trong suốt, tối; không che chỗ chơi |

## `actor-npc` — Người đi cùng trong phòng

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `actor/npc.nguoi_di_theo/idle` | rig | 64×48 loop | 32,48 | 14×28 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/npc.nguoi_di_theo/run` | rig | 64×48 loop | 32,48 | 14×28 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/npc.nguoi_di_theo/jump` | rig | 64×48 | 32,48 | 14×28 | · | 1 | yes | đang bay lên |
| `actor/last_seat/idle` | rig | 64×48 loop | 32,48 | 14×29 | · | 2 | yes | thở nhẹ, chân đứng yên |
| `actor/last_seat/run` | rig | 64×48 loop | 32,48 | 14×29 | · | 4 | yes | chân chạm đất ở hàng cuối |
| `actor/last_seat/jump` | rig | 64×48 | 32,48 | 14×29 | · | 1 | yes | đang bay lên |
| `actor/chi/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/npc.thu/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/tin/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/moc/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/npc.minh/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/npc.kien/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/unknown/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/man/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/group/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/class/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/reader/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/mai/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |
| `actor/yen/idle` | rig | 64×48 loop | 32,48 | 14×30 | · | 2 | yes | đứng ở điểm tương tác |

## `cast` — Người trong cảnh thoại (cao 118 px)

| Key | Src | Frame | Anchor | Hitbox | Ticks | Min | Hook | Note |
|---|---|---|---|---|---|---|---|---|
| `cast/an/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/bich/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/cam/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/chi/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/dat/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/doan/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/duong/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/duy/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/han/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/huan/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/khoi/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/kien/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/lam/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/lang/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/last_seat/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/linh/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/loc/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/luu/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/mai/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/man/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/mien/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/minh/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/moc/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/ngu/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/nhan/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/nhi/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/phong/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/phuong/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/quang/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/quyen/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/son/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/thinh/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/thu/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/tiep/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/tin/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/trac/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/tung/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/unknown/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/vy/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/yen/idle` | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/an/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/bich/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/cam/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/chi/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/dat/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/doan/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/duong/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/duy/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/han/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/huan/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/khoi/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/kien/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/lam/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/lang/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/last_seat/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/linh/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/loc/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/luu/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/mai/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/man/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/mien/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/minh/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/moc/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/ngu/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/nhan/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/nhi/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/phong/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/phuong/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/quang/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/quyen/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/son/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/thinh/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/thu/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/tiep/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/tin/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/trac/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/tung/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/unknown/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/vy/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |
| `cast/yen/talk` (opt) | rig | 96×136 loop | 48,136 | · | · | 1 | yes |  |

## Not in the inventory, and why

| Key | Reason |
|---|---|
| every object with "kind": "zone" (`obj.chem_zone`, `obj.chem_residue`, `obj.chem_trap`, `obj.spike`, `obj.explosion`, `obj.tag_burst`, `obj.spore`, `obj.spore_bloom`, `obj.mark_gate`, `obj.updraft`, `obj.gt.giu_bac`, `prop.hold_zone`, tools `chalk`, `compass`, `reel`, `trace`) | the renderer always draws a zone as its danger-signal pattern, exactly as large as the hitbox; a picture there would hide where the hit is. Do not draw. |
| `prop/obj.beam` | its length depends on the room, so it stays code-drawn. |
| `prop/prop.carry` | engine fallback only: every carry room names its own `propId`, and those are listed. |
