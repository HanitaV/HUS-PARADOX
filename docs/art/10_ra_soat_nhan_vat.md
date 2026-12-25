# Rà soát nhân vật, 25/12/2026

Yêu cầu của chủ dự án: "tôi thấy có vài nhân vật design hay render lỗi, kiểm tra lại toàn bộ nhân vật".

**Phạm vi đã xem bằng mắt:** 32/32 rig người trong trận và trong phòng, 40/40 hình thoại, 17/17 mặt nhỏ. Rig đấu sĩ: đủ mọi dáng, mỗi dáng lấy mẫu tối đa 4 khung. Hình thoại: dáng đứng và 2 khung dáng nói (miệng khép, miệng mở). Trong game: chọn đấu sĩ (3 cỡ chữ), 3 trận, 12 cảnh thoại từ 1 đến 6 người.

## Lỗi chung, thấy ngay trong game

1. **Màn chọn đấu sĩ vẽ hình cũ cho cả 17 người**: Quang áo cam, Lam áo lục, Phong áo xanh, khác hẳn người ra trận. Nay dùng `icon/face.*`, cùng mặt với thanh máu. `src/ui/portrait.ts`. Ảnh: `ra_soat/chon_dau_si.png` (trên: trước, dưới: sau).
2. **23 hình thoại có lỗi ghép**, phần lớn vì mái tóc dán chung: nặng nhất là Lam, Nhân, Thịnh, Tiệp (mái mang màu mũ) và Khôi, Lãng, Huân. Ảnh: `ra_soat/cast_toc_1.png`, `ra_soat/cast_toc_2.png`.
3. **Kiên, Giang, Ngữ, Thư giật vũ khí về tư thế của An** ở cuối mọi đòn, lúc đứng dậy và đổi người. Ảnh: `ra_soat/dau_si_khach.png`.
4. **Cảnh thoại 5–6 người lộ đáy phẳng** của người đứng mép, cả khi bảng lựa chọn nâng hàng người. Nay cả hàng nằm trong bề ngang khung thoại. `src/render/scene.ts`. Ảnh: `ra_soat/hang_nguoi_mep_khung.png`.
5. **Màu An có hai giá trị.** Thống nhất về `#c9304d`: đó là màu ghi trong `08_nhan_vat_theo_don_vi.md`, có lý do (lùi khỏi đỏ cam của PARADOX và `sig.unblockable`), và cả rig trận lẫn hình thoại đang mặc. Đã sửa `content/art/palette.json` và `src/app/catalog.test.ts`. Còn `#d8392b` ở hình dự phòng (`src/render/actors.ts`), màu biểu tượng chiêu (`tools/gfx/skills/draw.mts`) và vài tệp nguồn cũ trong `tools/gfx`.

Không thấy: hình của Hà, trang phục hay tư thế gợi dục, chữ, logo.

## Từng người

| ID | Trong trận / phòng | Hình thoại | Mặt nhỏ | Để lại |
|---|---|---|---|---|
| `an` | đạt | đạt | đạt | thước và dải giấy cùng xám trắng, khó tách ở 1× |
| `bich` | – | **Đã sửa:** khe da giữa tóc và mái, đã lấp | – |  |
| `cam` | – | đạt | – |  |
| `chi` | đạt | đạt | – |  |
| `class` | đạt | – | – |  |
| `dat` | đạt | đạt | đạt |  |
| `doan` | – | đạt | – |  |
| `duong` | đạt | **Đã sửa:** dáng nói: cánh tay thủng, cây tiêu lộ qua | đạt | né: chân chìm dưới đất 6 px |
| `duy` | – | đạt | – |  |
| `giang` | **Đã sửa:** khung cuối các dáng hồi dùng tư thế nghỉ của An, vũ khí nhảy chỗ và cán cờ lê che mặt; mắt dính miệng | – | **Đã sửa:** mặt nạ bị cắt đỉnh |  |
| `group` | đạt | – | – |  |
| `han` | – | đạt | – |  |
| `huan` | đạt | **Đã sửa:** tóc mái dán chung đè lên tóc chải ngược, hở vệt da; trả lại đường tóc riêng | đạt |  |
| `khoi` | – | **Đã sửa:** tóc mái dán chung đè lên tóc chải ngược, hở vệt da; trả lại đường tóc riêng | – |  |
| `kien` | **Đã sửa:** khung cuối các dáng hồi dùng tư thế nghỉ của An, vũ khí nhảy chỗ và cán loa che mặt; mắt dính miệng thành vệt đen; sóng âm thành vạch sọc giống tín hiệu nguy hiểm; màu tóc lệch cast | **Đã sửa:** lỗ trong suốt dưới quai tai nghe | **Đã sửa:** vẽ lại theo rig |  |
| `lam` | đạt | **Đã sửa:** mảng tóc mái dán chung mang màu mũ/khăn/trùm, trả lại tóc riêng | đạt |  |
| `lang` | đạt | **Đã sửa:** tóc mái dán chung đè lên tóc chải ngược, hở vệt da; trả lại đường tóc riêng | đạt | attack3.recovery 18 tick, chiêu 20 tick |
| `last_seat` | đạt | đạt | – |  |
| `linh` | đạt | đạt | đạt | thiếu 4 dáng tùy chọn |
| `loc` | – | **Đã sửa:** tròng kính xa mất cạnh phải | – |  |
| `luu` | – | **Đã sửa:** khe da giữa tóc và mái, đã lấp | – | vài đốm nhỏ cạnh hàm trái |
| `mai` | đạt | đạt | – |  |
| `man` | đạt | **Đã sửa:** khe da giữa tóc và mái, đã lấp | – |  |
| `mien` | – | đạt | – |  |
| `minh` | đạt | **Đã sửa:** khe da giữa tóc và mái, đã lấp; tròng kính xa mất cạnh phải | đạt |  |
| `moc` | đạt | đạt | – |  |
| `ngu` | **Đã sửa:** khung cuối các dáng hồi dùng tư thế nghỉ của An, vũ khí nhảy chỗ; tóc tím, cast tóc nâu | **Đã sửa:** khe da giữa tóc và mái, đã lấp | **Đã sửa:** điểm ảnh lơ lửng; màu tóc |  |
| `nhan` | – | **Đã sửa:** mảng tóc mái dán chung mang màu mũ/khăn/trùm, trả lại tóc riêng | – |  |
| `nhi` | – | đạt | – |  |
| `npc.kien` | đạt | – | – |  |
| `npc.minh` | đạt | – | – |  |
| `npc.nguoi_di_theo` | đạt | – | – |  |
| `npc.thu` | đạt | – | – |  |
| `phong` | đạt | **Đã sửa:** hở ở lọn tóc phải | **Đã sửa:** góc ô bị cắt trông như mũ cam |  |
| `phuong` | – | **Đã sửa:** khe da giữa tóc và mái, đã lấp | – |  |
| `quang` | đạt | đạt | đạt | thiếu 4 dáng tùy chọn; tay trước sậm hơn mặt |
| `quyen` | đạt | **Đã sửa:** khe da giữa tóc và mái, đã lấp | đạt |  |
| `reader` | đạt | – | – |  |
| `son` | đạt | đạt | đạt | thiếu 4 dáng tùy chọn |
| `thinh` | – | **Đã sửa:** mảng tóc mái dán chung mang màu mũ/khăn/trùm, trả lại tóc riêng | – | chùm chìa ở dáng nói treo dưới cổ tay |
| `thu` | **Đã sửa:** khung cuối các dáng hồi dùng tư thế nghỉ của An, vũ khí nhảy chỗ; tóc tím than, cast tóc nâu | **Đã sửa:** khe da giữa tóc và mái, đã lấp; tròng kính xa mất cạnh phải | **Đã sửa:** màu tóc |  |
| `tiep` | – | **Đã sửa:** mảng tóc mái dán chung mang màu mũ/khăn/trùm, trả lại tóc riêng | – |  |
| `tin` | đạt | **Đã sửa:** khe da giữa tóc và mái, đã lấp | – |  |
| `trac` | – | **Đã sửa:** khe da giữa tóc và mái, đã lấp | – |  |
| `tung` | – | đạt | – |  |
| `unknown` | đạt | đạt | – |  |
| `vy` | đạt | **Đã sửa:** tóc che mắt xa | đạt |  |
| `yen` | đạt | **Đã sửa:** khe da giữa tóc và mái, đã lấp | – |  |

Ảnh: cả 40 hình thoại sau khi sửa `ra_soat/40_hinh_thoai_sau.png`, mặt trước–sau `ra_soat/mat.png`, cả 17 mặt `ra_soat/mat_sau.png`, trận thật `ra_soat/tran_dau.png`, sáu người `ra_soat/thoai_sau_nguoi.png`.

## Cần chủ dự án hoặc GPT quyết

- **Hình thoại quá giống nhau**: cả 40 người gần như chung khuôn mặt, chân mày chau và miệng mím, trông ai cũng cau có. Rõ nhất ở `ra_soat/thoai_sau_nguoi.png`. Muốn sửa phải thêm biểu cảm và khuôn mặt riêng.
- **Trong trận, Kiên, Ngữ, Thư, Giang dựng trên khung xương của An** nên chung dáng chạy, dáng đánh.
- **Sơn, Quang, Linh thiếu** `getup`, `tag_in`, `tag_out`, `parry`; game tự dùng dáng thay thế.
- Chùm chìa của Thịnh; thước và dải giấy của An cùng tông.

## Cách sửa

Sửa ở nguồn: `tools/gfx/dialogue-d.mjs`, `tools/gfx/guests-d.mjs`, `tools/gfx/icons.mts`. Từ chiều 25/12/2026 `gfx:gen` chạy đủ chuỗi này nên chạy cho cả kho được; `--check` báo 0 lệch.
