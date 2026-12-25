# Hoạt cảnh khoảnh khắc

Gặp trùm, hạ trùm, mở hộp đồ, chốt ngã rẽ… mỗi thứ có một cảnh ngắn. Dữ liệu: `content/art/moments.json` (đơn vị tick, 60 tick = 1 giây). Cắt cảnh tuyệt kỹ là hệ riêng, xem `cat_canh_tuyet_ky_va_ne_cham.md`; hai hệ dùng chung một cài đặt và không bao giờ chồng nhau (tuyệt kỹ chiếu trước).

## Luật chung

- **Thuần hiển thị.** Trong lúc chiếu, vòng lặp trận không gọi `sim.step`. Khoảnh khắc suy từ hai snapshot liên tiếp và sự kiện sim đã phát sẵn; không thêm trường nào vào sim. Hash, bản ghi và frame data y hệt khi tắt.
- **Bỏ qua bằng bất cứ phím nào** (cả Escape, chuột, tay cầm) sau vài tick đầu (`grace`). Phím vừa bấm để bỏ qua không thành đòn: phải nhả rồi bấm lại. Hướng đi và đỡ thì giữ nguyên.
- **Cài đặt "Cắt cảnh, hoạt cảnh"**: Đầy đủ / Ngắn / Tắt. Đầy đủ: lần đầu bản đủ, sau đó bản ngắn hoặc thôi. Tắt: không chiếu, nhưng vẫn nhớ là đã gặp để bật lại không chiếu bù.
- **Nhớ theo ô lưu** (`Profile.moments`), sống qua vòng lặp. Đối kháng chỉ nhớ trong phiên.
- **Giảm chớp**: không rung, không tia, không mảnh bay; chỉ trượt và gạt. Cả hai chế độ không có chớp toàn màn.
- Cùng một tick có nhiều thứ xảy ra thì xếp hàng tối đa hai cảnh.
- Không chiếu trong màn hướng dẫn và trong Trang Riêng (có cảnh chuyển cõi riêng). Đối kháng chỉ có cảnh mở trận.
- Trình đọc màn hình: vùng `role="status"` nằm cạnh lớp phủ đọc nhãn, tên và mô tả.

## Bảng

| Khoảnh khắc | Điều kiện | Đủ | Ngắn | Lần sau | Hình |
|---|---|---|---|---|---|
| `boss` gặp trùm | vào phòng trùm | 88 | 26 | ngắn (nhớ theo phòng) | hai dải giấy, vệt mực, bóng trùm trượt vào rồi hiện màu; nét môn: đường cong / lưới ô / đám hạt / cả ba |
| `rival` đối thủ | vào phòng đấu tay đôi trong truyện | 78 | 24 | ngắn | như trên, không có nét môn |
| `boss_down` hạ trùm | sim báo thắng ở phòng trùm | 72 | 30 | ngắn | trùm tan tại chỗ theo nét môn; thẻ "Đã qua", hoặc "Tạm lui" khi trùm còn máu |
| `phase` đổi thế | sự kiện `phase` từ tick 30 trở đi | 44 | 20 | ngắn | dải giấy, nét môn |
| `mini` quái lớn | `mini.*` còn sống lần đầu vào khung hình | 48 | 20 | thôi | dải giấy, hình quái |
| `elite` tinh nhuệ | quái tinh nhuệ đầu tiên của ô lưu vào khung hình | 40 | 18 | thôi | như trên |
| `loot` món đồ | nhặt dụng cụ, nâng cấp trong khu; chọn nâng cấp sau trận | 48 | 20 | ngắn (theo món) | hộp bật nắp, tia giấy, món đồ bay lên rồi về ô HUD; mô tả ở lại trên HUD 3,2 giây |
| `area` khu mới | vào khu rộng lần đầu trong lượt | 64 | 22 | ngắn | hai dải giấy, tên khu, nét gạch |
| `secret` góc khuất | bước vào ô vai trò `secret` | 46 | 20 | thôi | góc giấy lật |
| `gate` cửa cuốn | quay tay xong | 38 | 16 | thôi (theo khu) | cửa cuốn kéo lên |
| `door` cửa có quái canh | điểm cửa chuyển từ khóa sang mở | 36 | 16 | thôi (theo khu) | hai cánh mở |
| `shortcut` lối tắt | ô lối tắt chuyển sang đã mở | 46 | 20 | thôi | sơ đồ đường vòng và vạch thẳng |
| `rest` chỗ nghỉ, điểm lưu | ngồi ghế nghỉ | 40 | 16 | thôi (theo khu) | cốc nước bốc hơi |
| `tag`, `parry`, `riposte` | lần đầu đổi người, đỡ đúng nhịp, trả đòn trúng | 28, 26, 28 | 16, 14, 16 | thôi | dải giấy |
| `lock` chốt D1, D2 | truyện vừa ghi D1 hoặc D2 | 84 | 34 | ngắn | các đường rẽ, một đường tô đậm và đóng ghim |
| `clue` manh mối | mức manh mối tăng | 110 | 60 | thôi | mẩu giấy ở góc, không chặn |
| `egg` chuyện bên lề | ghi mục `.egg_*` hoặc `ve_42` vào sổ | 130 | 60 | thôi | mẩu giấy ở góc, không chặn |
| `rewind` màn sập | gục | 88 | 34 | ngắn | cuộn băng quay ngược; cả màn 1,8 giây (ngắn 0,9) để kịp đọc dòng chữ |
| `versus` mở trận | bắt đầu trận Đối kháng | 72 | 24 | ngắn (theo cặp đấu) | hai tấm bìa màu đơn vị chạm nhau |

Thẻ `boss`, `rival`, `area`, `versus` đã có tên phòng nên dòng tên phòng cũ không hiện cùng lúc.

## Không làm

- Mua ở quầy: có màn riêng, người chơi tự bấm chọn.
- Nhặt trang nháp: quá thường xuyên.
- Né chậm, tuyệt kỹ, Trang Riêng: đã có hiệu ứng riêng.

## Mã

`src/app/moments.ts` (dữ liệu, hàng đợi, nhận ra khoảnh khắc), `src/render/moment-cut.ts` (hình), `src/ui/moment.ts` (lớp phủ, cảnh giữa truyện, mẩu giấy), nối vào `battle.ts`, `story-flow.ts`, `duel-flow.ts`, `story-screens.ts`. Kiểm: `src/app/moments.test.ts`, `e2e/moments.spec.ts`.

Thêm một loại: thêm dòng vào `moments.json`, thêm ID vào `WHEN`, phát cue ở `MomentWatch` hoặc `storyCues`, và nếu là dải giấy thì thêm một nhánh hình trong `drawBand`.
