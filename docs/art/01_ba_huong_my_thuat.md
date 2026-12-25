# Ba hướng mỹ thuật

## Tự đánh giá năng lực (phiên này)

| Mức | Việc | Căn cứ |
|---|---|---|
| Làm chắc | Palette, bố cục, quy cách asset, wireframe, placeholder dựng bằng mã, đo tương phản và lưới khung | Script chạy lại được: `gen/build.mjs`, `gen/check.mjs`; kết quả ở `06_tu_kiem.md` |
| Làm ở mức vừa | Sprite pixel đơn giản, nền một lớp, tạo hình trùm trừu tượng, storyboard khối | Có tệp thật, đã xem ảnh render. Chuyển động mới có 1–4 khung mỗi động tác |
| Không làm được | Minh họa và hoạt họa chất lượng phát hành, chân dung biểu cảm, mặt trước/sau vẽ thật, đánh giá bằng mắt người chơi | Không có công cụ sinh ảnh. Mọi hình là hình học và bản đồ điểm ảnh viết trong mã. Phần này chuyển GPT Astra hoặc họa sĩ (`05`) |

Kiến trúc trong mọi hình là tưởng tượng. Không đo hay vẽ lại từ ảnh nhà T1. Cần người HUS xem trước khi coi là "giống trường".

## Phần dùng chung cho cả ba hướng

- Khung nội bộ 480×270, phóng nguyên lần, không làm mượt. Sàn đề xuất ở y = 224.
- Silhouette: mỗi người một vật cầm và một nét ở đầu, còn thấy khi chạy. Nét ấy không nằm ở màu.
- Không vẽ chữ vào texture. Biển, bảng, giấy để trống.
- Chữ hiện dùng font hệ thống qua DOM. Các font nêu dưới đây là đề xuất, **thông tin giấy phép và bộ dấu Việt ghi theo trí nhớ, chưa tra lại**. Phải kiểm giấy phép tại nguồn, và thử đủ "ẵ ệ ở ữ ỵ Đ" trước khi đưa vào.

---

## Hướng 1 · Giấy can dưới đèn tuýp

Mockup: `assets/mockups/huong_1.svg`. Bản xám: `assets/mockups/huong_chon_gray.svg`.

Nền là giấy can sáng, hơi lạnh. Nhân vật là mực liền đặt lên trên. Mỗi đấu sĩ một màu bút; màu đỏ là bút chấm bài và thuộc về PARADOX.

<!-- PAL:P1 -->
| Tên | Hex | Vai trò |
|---|---|---|
| `ink` | `#17202E` | Mực liền: viền nhân vật, chứng cứ, nét chính |
| `ink2` | `#2F3E55` | Vải tối, chi sau, tóc sáng |
| `slate` | `#55677F` | Kim loại, bóng vật |
| `mist` | `#8597A8` | Nét chì đứt (suy diễn), nét nền |
| `haze` | `#AFBEC6` | Bóng giấy, khe gạch |
| `paper3` | `#C9D5D6` | Giấy can lớp dưới, chân tường |
| `paper2` | `#DCE5E2` | Giấy can lớp trên, mặt tường |
| `paper1` | `#F3F6EF` | Vệt đèn tuýp, giấy trắng, điểm sáng |
| `night` | `#243B5A` | Trời đêm ngoài cửa sổ, lòng cầu thang |
| `skin` | `#E3A77C` | Da |
| `skin2` | `#A9674A` | Da phần tối, dây da |
| `an` | `#1F55C4` | An (xanh bút bi) |
| `anL` | `#86AAEE` | An, phần sáng |
| `quang` | `#CF5614` | Quang (cam đồng) |
| `quangL` | `#F5B26B` | Quang, phần sáng |
| `linh` | `#0B7A5E` | Linh (lục ống nghiệm) |
| `linhL` | `#7FD1B0` | Linh, phần sáng |
| `son` | `#7443AC` | Sơn (tím thạch anh) |
| `sonL` | `#C3A6E6` | Sơn, phần sáng |
| `red` | `#C4183A` | Bút đỏ chấm bài: CHỈ dùng cho nguy hiểm và PARADOX |
| `redL` | `#F0909A` | Tia quét, vùng cảnh báo |
| `amber` | `#E3A008` | Mục tiêu cần giữ |
| `cyan` | `#0A6F96` | Vùng an toàn, nếp gấp |
| `wood` | `#8A6A3F` | Gỗ, vật thật của thập niên 90 |
<!-- /PAL -->

- **Giấy.** Hai lớp thật: lớp dưới `paper3`, lớp trên `paper2`. Chỗ hai lớp lệch nhau lộ một mép chì. Nếp gấp có lằn `cyan`.
- **Font.** Be Vietnam Pro cho UI và thoại; Patrick Hand cho ghi chú tay. Cả hai cần kiểm giấy phép (dự kiến SIL OFL).
- **Silhouette.** Viền `ink` 1 px bao kín, nền gần như không dùng `ink`.
- **Ánh sáng.** Quầng đèn tuýp là mảng `paper1`, mép rắc điểm. Không đổ bóng mềm. Bóng chân là vài điểm dưới sàn.
- **Thời.** Chỉ thay năm ô `haze, paper3, paper2, paper1, night`. 2067 (hiện tại) lạnh; 1993 vàng bóng đèn dây tóc; 1995 hồng chiều muộn. Màu nhân vật và tín hiệu giữ nguyên, nên cùng lúc vẫn không quá 24 màu.
- **Chì và mực.** Chì là `mist`, 1 px, vẽ 2 bỏ 2. Mực là `ink`, liền. Ở cảnh cũ, đường kiến trúc chuyển sang chì đứt, còn vật có chứng cứ giữ nét liền.

## Hướng 2 · Bảng đen 23:59

Mockup: `assets/mockups/huong_2.svg`. Nền bảng xanh tối, mọi thứ viền phấn.

<!-- PAL:P2 -->
| Tên | Hex | Vai trò |
|---|---|---|
| `void` | `#0B1614` | Viền trong, khoảng tối |
| `board0` | `#12231F` | Trần, sàn |
| `board1` | `#1A332D` | Tường (mặt bảng) |
| `board2` | `#25453C` | Chân tường, cửa |
| `dust` | `#3D6156` | Bụi phấn, vệt lau |
| `chalk3` | `#6F9183` | Phấn mờ: nét đứt suy diễn |
| `chalk2` | `#B5C9BC` | Phấn vừa: nét nền |
| `chalk1` | `#F2F4E6` | Phấn đậm: viền nhân vật, chứng cứ |
| `skin` | `#E8B088` | Da |
| `skin2` | `#A96B4C` | Da tối |
| `an` | `#5C9DFF` | An |
| `quang` | `#FF9A3D` | Quang |
| `cloth` | `#2B4A66` | Vải tối |
| `warn` | `#FF5A6A` | Nguy hiểm |
| `warn2` | `#7A2A3C` | Lòng tia quét |
| `safe` | `#6FE3E8` | An toàn, nếp gấp |
| `gold` | `#FFD152` | Mục tiêu |
| `wood` | `#8B6239` | Khung bảng, gỗ |
<!-- /PAL -->

- **Giấy.** Giấy là vật sáng hiếm trong không gian tối, nên nếp gấp rất nổi. Đổi lại, cả thế giới không còn là giấy.
- **Font.** Be Vietnam Pro đậm vừa cho UI; Space Mono cho băng thu. Cần kiểm giấy phép.
- **Silhouette.** Viền kép: `void` bên trong, `chalk1` bên ngoài.
- **Ánh sáng.** Tối là mặc định; vệt lau bảng làm quầng sáng.
- **Thời.** 2067 (hiện tại) bảng xanh; 1993 bảng đen ấm; 1995 bảng đã lau, nền xám. Ba nền đều tối nên khó phân biệt hơn hướng 1.
- **Chì và mực.** Suy diễn là phấn mờ đứt; chứng cứ là phấn đậm liền. Mất ẩn dụ mực, phải giải thích lại với cuốn sổ giấy can.

## Hướng 3 · In lệch bản

Mockup: `assets/mockups/huong_3.svg`. Ba mực in chồng, bản màu lệch bản nét 2 px ngang, 1 px dọc.

<!-- PAL:P3 -->
| Tên | Hex | Vai trò |
|---|---|---|
| `stock` | `#F4EFE3` | Giấy in |
| `stock2` | `#E2DACB` | Giấy ố |
| `blue3` | `#B9C3EC` | Xanh phủ nhẹ |
| `blue2` | `#6F83DC` | Xanh phủ vừa |
| `blue` | `#2C42B8` | Mực xanh đặc: An |
| `black` | `#161433` | Bản nét |
| `pink2` | `#FFB3C4` | Hồng phủ nhẹ: tia quét |
| `pink` | `#F0436F` | Mực hồng đặc: nguy hiểm, da/áo Quang |
| `over` | `#6A1C74` | Chỗ hai mực chồng |
| `yellow` | `#FFC933` | Mực vàng: mục tiêu, nếp gấp |
<!-- /PAL -->

- **Giấy.** Giấy in rẻ, hạt lưới thấy được. Hợp nhất với xưởng in ở A2.
- **Font.** Be Vietnam Pro đậm; Bungee cho tiêu đề lớn. Cần kiểm giấy phép và dấu Việt của Bungee.
- **Silhouette.** Bản nét đen quyết định hết; màu chỉ là mảng lệch.
- **Ánh sáng.** Không có nguồn sáng, chỉ có mật độ hạt.
- **Thời.** Đổi cặp mực: 2067 (hiện tại) xanh–hồng; 1993 nâu–lục; 1995 đỏ–xanh. Rất rõ, nhưng màu nhân vật cũng đổi theo.
- **Chì và mực.** Suy diễn chỉ in một bản, lệch; chứng cứ in đủ bản, khớp.

---

## So sánh

Tương phản lấy từ `gen/check.mjs`. Số frame là **ước lượng, chưa sản xuất thử**.

| | 1 · Giấy can | 2 · Bảng đen | 3 · In lệch |
|---|---|---|---|
| Đọc đòn ở 480×270 | Tốt. Viền trên tường 12,75:1. An 5,18; Quang 3,27 | Tốt. Viền phấn 12,12:1. An 4,96; Quang 6,39. Tia quét nổi nhất trong ba | Kém hơn. Hạt lưới của nền và của tia tranh nhau; màu lệch làm tay và vũ khí khó tách |
| Điểm yếu đo được | `amber` 1,76 và `redL` 1,78 trên tường: không được đứng một mình, phải có viền `ink` | Vật tối nhỏ dính vào nền nếu thiếu viền phấn | `yellow` 1,34 và `pink2` 1,46 trên giấy |
| Frame cho An | 65 | 65 khung, thêm khoảng 33 khung viền phấn rung = 98 | 52 khung × 2 bản màu = 104 bản |
| Hiệu năng (chưa đo) | Một sprite một lần vẽ | Viền ngoài nướng sẵn hoặc vẽ thêm một lượt | Hai lượt vẽ mỗi nhân vật; hạt lưới phải khóa theo màn hình nếu không sẽ nhấp nháy khi cuộn |
| Rủi ro | Nền sáng chói khi chơi lâu; dễ nhạt nếu nền dùng `ink` | Giống nhiều game "bảng phấn"; mất chất giấy | Chóng mỏi mắt; khó cho người nhạy tương phản |

Cách chia 65 khung của An: idle 4, run 8, jump 3, fall 2, ba đòn 5 + 5 + 7, hai kỹ năng 8 + 8, né 4, đỡ 2 + đỡ đúng lúc 2, trúng 2, ko 5. Bộ placeholder hiện có 15 khung.

## Chọn hướng 1

1. Cơ chế chính của truyện là giấy: gấp, chừa dòng, hai lớp, chì so với mực. Hướng 1 dùng đúng các vật ấy làm luật nhìn, không cần giải thích.
2. Đổi thời chỉ tốn năm màu. Hành lang 1995 trong bộ mẫu được sinh từ cùng một bản vẽ.
3. Số frame thấp nhất trong hai hướng đọc được.

**Cái phải trả.** Hướng 2 cho tia quét và màu Quang nổi hơn. Hướng 1 bù bằng viền mực bắt buộc và bằng luật giữ `ink` khỏi nền ở dải người chơi đứng (y 190–223). Hai chỗ đỏ có chủ ý không thuộc PARADOX: con dấu đính chính ở kết A2, khi bút đỏ về tay An, và dấu chi phí trên vật nguyền rủa.
