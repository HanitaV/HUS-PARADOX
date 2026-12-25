# Môi trường và UI

Mọi SVG ở đây là wireframe hoặc sơ đồ khối. Con số trong hình là số vùng, nằm ở lớp `so_vung`; tắt lớp đó khi dùng lại. Bảng vùng do `gen/build.mjs` chèn từ chính dữ liệu vẽ.

**Giới hạn lịch sử.** Không gian 1993 và 1995 là hư cấu. Hành lang hiện tại (năm 2067) cũng là tưởng tượng. Không lấy hình hiện đại, kể cả các tệp này, làm chứng cứ về trường thời đó. Không số phòng, không tên giảng viên. Khi bản dựng của PARADOX cố ý chèn vật hiện đại vào cảnh cũ, vật ấy không đổ bóng, không cầm được và bị tia quét bỏ qua.

## Cùng một hành lang, hai thời điểm

Ba mốc giữ nguyên tọa độ, chỉ đổi vật quanh chúng. Người chơi nhận ra nơi cũ qua ba **hình**: nửa tròn, tròn, vòm.

### Hiện tại (2067)

Tên tệp mockup còn chữ `2026` từ trước khi chốt năm; chưa đổi vì script vẽ đang gọi tên ấy.

Nền thật: `assets/bg/t1_hanh_lang.png`, lặp ngang 480 px.

<!-- ZONES:hanh_lang_2026 -->
Tệp: `assets/mockups/hanh_lang_2026.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Mốc 1: cửa đôi, ô thoáng bán nguyệt |
| 2 | điểm |  | Mốc 2: đồng hồ tròn dưới gờ tường |
| 3 | điểm |  | Mốc 3: vòm cầu thang xuống tầng một |
| 4 | điểm |  | Thay đổi: bảng tin, hộp điện, đèn tuýp |
<!-- /ZONES -->

### Bản dựng 9/1995

Nền thật: `assets/bg/t1_hanh_lang_1995.png`. Đường kiến trúc là chì đứt vì do bản dựng suy ra. Đồng hồ vẫn 23:59: đó là giờ của bản dựng, không phải giờ năm 1995.

<!-- ZONES:hanh_lang_1995 -->
Tệp: `assets/mockups/hanh_lang_1995.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Mốc 1: cửa đôi, ô thoáng bán nguyệt |
| 2 | điểm |  | Mốc 2: đồng hồ tròn dưới gờ tường |
| 3 | điểm |  | Mốc 3: vòm cầu thang xuống tầng một |
| 4 | điểm |  | Thay đổi: khung gỗ trống, ghế băng, xe đạp, một bóng đèn |
<!-- /ZONES -->

## Các nơi chốn

### Cổng và khối nhà nhìn từ đường

Tên cũ của mục là một địa chỉ thật; không đưa địa chỉ hay biển tên thật vào hình (bible §15.5). Lạnh, đêm, chỉ vài cửa sáng. Dùng cho màn tiêu đề và chuyển cảnh, không chiến đấu.

<!-- ZONES:khoi_334 -->
Tệp: `assets/mockups/khoi_334.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Cổng: biển để trống |
| 2 | điểm |  | T1: khối ngang ba tầng, lưới cửa đều |
| 3 | điểm |  | Lối vào tầng một |
| 4 | điểm |  | Hàng cây, lớp cuộn gần |
<!-- /ZONES -->

### Nhà T1

Dùng bộ hành lang ở trên. Phòng dài thì lặp nền, mỗi màn đổi đúng một mốc phụ (bảng tin, hộp điện) để không lạc. Lòng vòm cầu thang tối ở trên, sáng dần xuống dải người chơi đứng để viền mực không chìm.

### Phòng HAMIC

Nền thật: `assets/bg/hamic.png`. Từ trái sang: cửa; bảng trắng để trống, có đúng một dòng chì đứt; bàn dài với máy, máy thu chạy pin, sổ can, cuốn sách kẹp bưu thiếp; ghế trống của Hà với dây mic đã rút; kệ hồ sơ thiếu một bìa. Không logo.

### Giảng đường

<!-- ZONES:khoi_giang_duong -->
Tệp: `assets/mockups/khoi_giang_duong.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Bảng và bục: tầng thấp |
| 2 | điểm |  | Bậc 1, cao 28 px, nhảy thường |
| 3 | điểm |  | Bậc 2 |
| 4 | điểm |  | Bậc 3: hàng cuối, điểm nhìn toàn sân |
<!-- /ZONES -->

### Lớp tháng 12/1993

Ánh vàng từ một bóng. Không máy tính, không điện thoại.

<!-- ZONES:khoi_lop_1993 -->
Tệp: `assets/mockups/khoi_lop_1993.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Bảng đen trống: vùng chữ do UI, cũng là vật quyết định D2-C |
| 2 | điểm |  | Máy thu chạy pin |
| 3 | điểm |  | Phích nước |
| 4 | điểm |  | Người ngồi cuối, nét nhạt dần khi bản dựng bỏ qua |
| 5 | điểm |  | Phần suy diễn: cửa sổ chì đứt |
<!-- /ZONES -->

### Buổi chia tay 9/1995

Nắng chiều cắt chéo qua bàn. Không biển tên, không cảnh "trường bị chia đôi": việc tách trường chỉ là bối cảnh.

<!-- ZONES:khoi_chia_tay_1995 -->
Tệp: `assets/mockups/khoi_chia_tay_1995.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Tờ can và một dòng trống: điểm nhìn duy nhất có tương phản cao nhất |
| 2 | điểm |  | Nắng chiều muộn |
| 3 | điểm |  | Hai chồng đồ đã đóng, quay về hai phía |
| 4 | điểm |  | Miên |
| 5 | điểm |  | Lộc |
<!-- /ZONES -->

## Dấu 2067

Luật: bible §15. Giả tưởng nhẹ, mỗi màn hình nhiều nhất **hai** dấu. Không robot mới, không xe bay, không màn hình nổi, không ánh neon. Chữ trên biển và tem do UI dựng, hình để trống.

| Dấu | Lớp hoặc vật | Khu |
|---|---|---|
| Tem bảo trì nhỏ, bong một góc | Vật: đồng hồ, máy thu, quạt, cầu dao | `t1`, `hamic`, `archive`, `signal` |
| Tấm biển kỷ niệm tòa nhà trăm tuổi, mặt trống | Lớp giữa, cạnh cầu thang | `t1` |
| Cột điểm danh ở cửa lớp: trụ thấp, một chấm sáng | Lớp gần hoặc vật xem được | `t1` |
| Mái ngói vá vài hàng ngói thu nắng, phẳng và sẫm hơn | Lớp xa | `t1`, sân ngoài |
| Vạch nước ngập cũ sơn trên tường | Lớp giữa, thấp hơn tầm ngực | hầm cáp của `signal` |
| Tủ kính bày đồ học cũ | Lớp giữa | `archive`, `hamic` |
| Một xe đạp cũ treo trên tường như đồ trưng bày | Lớp giữa | lối ra cổng của `signal` |

**Hai thời phải khác nhau ngay từ ánh sáng.** Đêm 2067: lạnh, nguồn sáng nhỏ, phần lớn màn tối. 1993 và 1995 là quá khứ xa: nắng xiên, ấm, bóng dài, bụi trong nắng. Buổi 12/1993 có đèn tuýp và đèn dầu thì vẫn giữ tông ấm. Không dấu 2067 nào lọt vào cảnh cũ, trừ vật lạc năm do PARADOX chèn (không có bóng).

## Ba thế giới môn học

### Giải tích

<!-- ZONES:khoi_gt -->
Tệp: `assets/mockups/khoi_gt.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Dải thứ nhất: nửa màn |
| 2 | điểm |  | Mỗi dải bằng nửa dải trước, nền hẹp dần → buộc rời chỗ |
| 3 | điểm |  | Chấm giới hạn không bao giờ chạm |
| 4 | điểm |  | Tiếp tuyến báo trước: đỏ đứt |
<!-- /ZONES -->

### Đại số tuyến tính

Mỗi trục có đầu mút riêng để đọc được khi mất màu.

<!-- ZONES:khoi_ds -->
Tệp: `assets/mockups/khoi_ds.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Trục 1: đầu tam giác |
| 2 | điểm |  | Trục 2: đầu tròn |
| 3 | điểm |  | Trục 3 (độc lập): đầu vuông, đứt đoạn khi chưa mở |
| 4 | điểm |  | Bóng chiếu: mất bóng = đang bị ép chiều |
<!-- /ZONES -->

### Xác suất thống kê

<!-- ZONES:khoi_xs -->
Tệp: `assets/mockups/khoi_xs.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Vùng xác suất: viền đứt |
| 2 | điểm |  | Vùng chắc chắn: viền liền, đổi trước khi trúng |
| 3 | điểm |  | Ghế trống: chì đứt, tăng sau mỗi lượt |
| 4 | điểm |  | Người còn ở lại |
<!-- /ZONES -->

## Sáu đấu trường cuối

### `twin_basis`

<!-- ZONES:dau_truong_twin_basis -->
Tệp: `assets/mockups/dau_truong_twin_basis.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Lớp 1: viền liền, ổ tam giác |
| 2 | điểm |  | Lớp 2: viền đứt, ổ vuông |
| 3 | điểm |  | Mảnh cần đưa về đúng cơ sở; đổi người = đổi lớp |
<!-- /ZONES -->

### `roller_partition`

<!-- ZONES:dau_truong_roller_partition -->
Tệp: `assets/mockups/dau_truong_roller_partition.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Con lăn = trùm, chạy dọc băng giấy |
| 2 | điểm |  | Chốt chia khoảng do người chơi đặt; mỗi chốt chia đôi quãng còn lại |
| 3 | điểm |  | Bản in cần giữ |
<!-- /ZONES -->

### `dependent_sources`

<!-- ZONES:dau_truong_dependent_sources -->
Tệp: `assets/mockups/dau_truong_dependent_sources.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Mẫu A |
| 2 | điểm |  | Mẫu B: cùng vân với A → cùng nguồn, phải cắt dây |
| 3 | điểm |  | Mẫu độc lập: dây liền |
| 4 | điểm |  | Anten: giữ sóng |
<!-- /ZONES -->

### `false_projection`

<!-- ZONES:dau_truong_false_projection -->
Tệp: `assets/mockups/dau_truong_false_projection.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Nút nguồn |
| 2 | điểm |  | Phép chiếu sai: nối hai nút khác hình → ngắt |
| 3 | điểm |  | Đường đúng: cùng hình |
| 4 | điểm |  | Bộ nhớ đệm |
<!-- /ZONES -->

### `limit_bridge`

<!-- ZONES:dau_truong_limit_bridge -->
Tệp: `assets/mockups/dau_truong_limit_bridge.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Người bạn: bước chậm, không được nhảy thay |
| 2 | điểm |  | Bậc người chơi đang giữ: còn đứng thì còn bậc |
| 3 | điểm |  | Bậc hẹp dần, tan nếu không ai giữ |
| 4 | điểm |  | Đầu bên kia; trùm ở chấm giới hạn |
<!-- /ZONES -->

### `absent_sample`

<!-- ZONES:dau_truong_absent_sample -->
Tệp: `assets/mockups/dau_truong_absent_sample.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Hộp phiếu: nhận cả phiếu trắng |
| 2 | điểm |  | Phiếu trắng đặt lên ghế trống → ghế được tính vào mẫu |
| 3 | điểm |  | Ghế vắng chưa khôi phục: chì đứt |
<!-- /ZONES -->

## Wireframe UI

Quy tắc chung: mục đang chọn khác bằng viền dày, góc gấp và mũi tên, không chỉ bằng màu. Vùng chữ là hộp trống, chữ DOM đặt đè lên. Cỡ chữ nhỏ nhất đề xuất tương đương 9 px nội bộ ở mức phóng 2×. **Chưa thử chữ thật trong các hộp này.**

### Tiêu đề

<!-- ZONES:ui_tieu_de -->
Tệp: `assets/mockups/ui_tieu_de.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 40, 44, 220, 56 | Tên game. Để trống; chữ DOM, một hoặc hai dòng |
| 2 | chữ DOM | 40, 106, 180, 16 | Tên phụ |
| 3 | chữ DOM | 40, 176, 150, 16 | Lời nhắc bấm phím |
| 4 | chữ DOM | 8, 250, 220, 14 | Phiên bản và dòng "truyện hư cấu, CLB Toán Tin HAMIC bảo trợ" |
| 5 | điểm |  | Nếp gấp giấy: hình chính, không nhấp nháy |
<!-- /ZONES -->

### Menu ba mục

<!-- ZONES:ui_menu -->
Tệp: `assets/mockups/ui_menu.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 40, 34, 170, 28 | Tên game thu nhỏ |
| 2 | nút đang chọn | 40, 84, 180, 32 | Cốt truyện (đang chọn: góc gấp + mũi tên + viền dày, không chỉ đổi màu) |
| 3 | nút | 40, 124, 180, 32 | Đối kháng |
| 4 | nút | 40, 164, 180, 32 | Cài đặt |
| 5 | khung | 262, 84, 178, 112 | Khung mô tả mục đang chọn |
| 6 | chữ DOM | 270, 104, 162, 34 | Mô tả ngắn, tối đa ba dòng |
| 7 | chữ DOM | 270, 146, 162, 40 | Ô lưu gần nhất: tuyến, thời gian chơi. Ẩn nếu chưa có |
| 8 | chữ DOM | 40, 246, 400, 14 | Gợi ý phím theo thiết bị đang dùng |
<!-- /ZONES -->

### Chọn đội

<!-- ZONES:ui_chon_doi -->
Tệp: `assets/mockups/ui_chon_doi.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 150, 6, 180, 16 | Tiêu đề / lượt chọn của bên nào |
| 2 | nút đang chọn | 104, 30, 62, 78 | An: sprite 1× trên giấy; tên ở chân ô |
| 3 | nút | 174, 30, 62, 78 | Quang: sprite 1× trên giấy; tên ở chân ô |
| 4 | nút | 244, 30, 62, 78 | Linh: sprite 1× trên giấy; tên ở chân ô |
| 5 | nút | 314, 30, 62, 78 | Sơn: sprite 1× trên giấy; tên ở chân ô |
| 6 | khung | 8, 118, 150, 118 | Đội 0 (tai vuông): hai ô, trước/dự bị |
| 7 | khung | 322, 118, 150, 118 | Đội 1 (tai vát): hai ô, trước/dự bị |
| 8 | chữ DOM | 168, 118, 144, 52 | Lối chơi của người đang chọn: vai, hai kỹ năng |
| 9 | chữ DOM | 168, 176, 144, 28 | Assist và phản ứng của cặp |
| 10 | nút | 188, 212, 104, 22 | Xác nhận; khóa khi đội chưa đủ hai người khác nhau |
| 11 | chữ DOM | 8, 248, 464, 14 | Gợi ý phím hai người chơi |
<!-- /ZONES -->

### HUD bốn thanh máu

Khung dùng chung `assets/ui/hud_frame.png`; tọa độ từng ô nằm ở `slots` trong manifest. Story chỉ vẽ nửa trái.

<!-- ZONES:ui_hud -->
Tệp: `assets/mockups/ui_hud.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Máu người trên sân, đội 0 (thanh cao 9 px). Máu xám = gạch chéo |
| 2 | điểm |  | Máu người dự bị, đội 0 (cao 6 px) |
| 3 | điểm |  | Năng lượng chung của đội |
| 4 | điểm |  | Tag: ô vuông, lấp dần khi hồi (6 giây) |
| 5 | điểm |  | Assist: hình thoi, lấp dần khi hồi (12 giây) |
| 6 | điểm |  | Chân dung người trên sân |
| 7 | chữ DOM | 32, 38, 144, 9 | Tên hai thành viên đội 0 |
| 8 | chữ DOM | 214, 6, 52, 20 | Đồng hồ trận; ở Story là số đợt |
| 9 | điểm |  | Máu người trên sân, đội 1, chạy ngược chiều |
| 10 | điểm |  | Máu người dự bị, đội 1 |
| 11 | chữ DOM | 304, 38, 144, 9 | Tên hai thành viên đội 1 |
| 12 | chữ DOM | 150, 54, 180, 14 | Mục tiêu phòng; thêm biểu tượng sig.objective |
| 13 | chữ DOM | 110, 246, 260, 16 | Phụ đề âm thanh / bark |
| 14 | chữ DOM | 8, 60, 60, 20 | Số đòn nối |
<!-- /ZONES -->

### Bản đồ

<!-- ZONES:ui_map -->
Tệp: `assets/mockups/ui_map.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 20, 8, 200, 16 | Tên tuyến và nhiệm vụ hiện tại |
| 2 | khung | 14, 30, 326, 208 | Sơ đồ T1 vẽ như giấy can: phòng đã qua mực liền, phòng suy đoán chì đứt |
| 3 | điểm |  | Vị trí hiện tại: chấm có vòng |
| 4 | điểm |  | Mục tiêu: cờ |
| 5 | điểm |  | Hành lang chưa chọn: chì đứt; sau D1 thêm một vạch gạch ngang |
| 6 | khung | 350, 30, 118, 208 | Chi tiết phòng đang trỏ |
| 7 | chữ DOM | 356, 50, 106, 28 | Tên phòng |
| 8 | chữ DOM | 356, 84, 106, 92 | Ai đang ở đó, thiết bị nào còn điện |
| 9 | chữ DOM | 356, 182, 106, 48 | Hệ quả đã khóa |
| 10 | chữ DOM | 14, 246, 454, 14 | Gợi ý phím |
<!-- /ZONES -->

### Kho đồ

<!-- ZONES:ui_kho_do -->
Tệp: `assets/mockups/ui_kho_do.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | nút đang chọn | 24, 8, 110, 20 | Thẻ Vật phẩm |
| 2 | nút | 142, 8, 110, 20 | Thẻ Chứng cứ |
| 3 | nút | 260, 8, 110, 20 | Thẻ Nhật ký |
| 4 | khung | 14, 36, 260, 202 | Lưới 6×4, ô 36×36, biểu tượng 24×24 |
| 5 | điểm |  | Dấu vật nguyền rủa: góc đỏ + vết xé, kèm chữ ở khung chi tiết |
| 6 | hình | 296, 44, 60, 60 | Hình lớn của vật |
| 7 | chữ DOM | 364, 44, 104, 28 | Tên |
| 8 | chữ DOM | 364, 78, 104, 26 | Nguồn / nơi tìm thấy |
| 9 | chữ DOM | 296, 112, 172, 56 | Mô tả ≤ 120 ký tự |
| 10 | chữ DOM | 296, 174, 172, 30 | Lợi ích |
| 11 | chữ DOM | 296, 208, 172, 30 | Chi phí; ẩn khi không có |
| 12 | chữ DOM | 14, 246, 454, 14 | Gợi ý phím |
<!-- /ZONES -->

### Nâng cấp

<!-- ZONES:ui_nang_cap -->
Tệp: `assets/mockups/ui_nang_cap.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 120, 10, 240, 18 | Tiêu đề |
| 2 | nút | 24, 40, 136, 182 | Món thường |
| 3 | nút đang chọn | 172, 40, 136, 182 | Món đang chọn |
| 4 | nút | 320, 40, 136, 182 | Món nguyền rủa: mép xé răng cưa |
| 5 | điểm |  | Biểu tượng 48×48 |
| 6 | điểm |  | Tên |
| 7 | điểm |  | Lợi ích |
| 8 | điểm |  | Chi phí, luôn hiện trước khi nhận |
| 9 | chữ DOM | 24, 240, 432, 16 | Gợi ý phím |
<!-- /ZONES -->

### Thoại · speech

<!-- ZONES:ui_thoai_speech -->
Tệp: `assets/mockups/ui_thoai_speech.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | khung | 20, 204, 440, 58 | Giấy trắng, viền mực, đuôi chỉ vào người nói |
| 2 | hình | 26, 210, 44, 46 | Chân dung 44×46 |
| 3 | chữ DOM | 78, 208, 120, 13 | Tên người nói |
| 4 | chữ DOM | 78, 224, 354, 32 | Hai dòng, ≤ 90 ký tự |
| 5 | điểm |  | Dấu còn tiếp: tam giác nhỏ |
<!-- /ZONES -->

### Thoại · message

<!-- ZONES:ui_thoai_message -->
Tệp: `assets/mockups/ui_thoai_message.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | khung | 262, 58, 198, 150 | Khung điện thoại, bo góc, chỉ dùng ở hiện tại |
| 2 | chữ DOM | 270, 64, 130, 13 | Tên người gửi |
| 3 | chữ DOM | 408, 64, 44, 13 | Dấu giờ (23:59 / 00:03) do UI dựng |
| 4 | chữ DOM | 270, 86, 160, 40 | Tin đến: lề trái |
| 5 | chữ DOM | 294, 132, 160, 30 | Tin đi: lề phải |
| 6 | chữ DOM | 270, 168, 60, 14 | Trạng thái đang nhập |
| 7 | chữ DOM | 270, 188, 182, 14 | Ô soạn / lựa chọn |
<!-- /ZONES -->

### Thoại · tape

<!-- ZONES:ui_thoai_tape -->
Tệp: `assets/mockups/ui_thoai_tape.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | khung | 20, 204, 440, 58 | Vỏ máy thu, hai cuộn |
| 2 | chữ DOM | 30, 246, 60, 13 | Số đếm băng = đồng hồ pin |
| 3 | chữ DOM | 100, 208, 150, 13 | Người nói hoặc nguồn chưa rõ |
| 4 | chữ DOM | 100, 224, 270, 32 | Lời trong băng; khoảng lặng hiện thành chỗ trống |
| 5 | điểm |  | Dạng sóng, chỗ phẳng là khoảng lặng |
<!-- /ZONES -->

### Thoại · pencil

<!-- ZONES:ui_thoai_pencil -->
Tệp: `assets/mockups/ui_thoai_pencil.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 20, 204, 440, 58 | Viền chì đứt hai lần, nền giấy lớp dưới, không đuôi |
| 2 | chữ DOM | 34, 212, 130, 13 | Nguồn suy diễn |
| 3 | chữ DOM | 34, 228, 400, 28 | Lời được dựng lại, kiểu chữ nghiêng do CSS |
<!-- /ZONES -->

### Thoại · ink

<!-- ZONES:ui_thoai_ink -->
Tệp: `assets/mockups/ui_thoai_ink.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | khung | 20, 204, 440, 58 | Viền mực liền dày, góc gấp, chấm mực đầu dòng |
| 2 | chữ DOM | 40, 210, 160, 13 | Nguồn chứng cứ: vật, nơi |
| 3 | chữ DOM | 40, 226, 392, 32 | Nguyên văn |
<!-- /ZONES -->

### Giới thiệu trùm

<!-- ZONES:ui_gioi_thieu_boss -->
Tệp: `assets/mockups/ui_gioi_thieu_boss.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 24, 92, 170, 34 | Tên trùm |
| 2 | chữ DOM | 24, 132, 150, 18 | Môn / biệt danh |
| 3 | điểm |  | Trùm phóng 2×, bóng cắt qua dải |
| 4 | điểm |  | Dải nền chia đôi liên tiếp (GT); ĐS dùng trục; XS dùng hàng ghế |
| 5 | chữ DOM | 340, 246, 130, 14 | Bỏ qua (hiện ngay từ lần gặp thứ hai) |
<!-- /ZONES -->

### Thắng

<!-- ZONES:ui_thang -->
Tệp: `assets/mockups/ui_thang.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 130, 26, 220, 30 | Kết quả |
| 2 | khung | 60, 70, 360, 130 | Bảng tổng kết |
| 3 | chữ DOM | 210, 82, 198, 16 | Thời gian |
| 4 | chữ DOM | 210, 102, 198, 16 | Đỡ đúng lúc, đòn nối |
| 5 | chữ DOM | 210, 122, 198, 16 | Chứng cứ vừa có |
| 6 | chữ DOM | 210, 146, 198, 42 | Tỷ lệ máu bốn thành viên (Đối kháng) |
| 7 | nút đang chọn | 110, 216, 120, 24 | Tiếp tục |
| 8 | nút | 250, 216, 120, 24 | Đấu lại / về phòng CLB |
<!-- /ZONES -->

### Thua

<!-- ZONES:ui_thua -->
Tệp: `assets/mockups/ui_thua.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Đồng hồ tường vẫn 23:59 |
| 2 | chữ DOM | 60, 60, 200, 28 | Dòng ngắn, không trách người chơi |
| 3 | chữ DOM | 60, 96, 200, 30 | Còn giữ: nhật ký, chứng cứ, đồng đội, D1/D2 |
| 4 | chữ DOM | 60, 132, 200, 16 | Mất: nâng cấp của lượt |
| 5 | nút đang chọn | 110, 220, 120, 24 | Khởi động lại |
| 6 | nút | 250, 220, 120, 24 | Về phòng CLB |
<!-- /ZONES -->

### Cài đặt

<!-- ZONES:ui_cai_dat -->
Tệp: `assets/mockups/ui_cai_dat.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 24, 8, 160, 18 | Tiêu đề |
| 2 | nút | 24, 36, 104, 24 | Thẻ Hình |
| 3 | nút | 24, 66, 104, 24 | Thẻ Âm thanh |
| 4 | nút | 24, 96, 104, 24 | Thẻ Điều khiển |
| 5 | nút đang chọn | 24, 126, 104, 24 | Thẻ Trợ năng |
| 6 | khung | 142, 34, 326, 204 | Danh sách tùy chọn, mỗi hàng cao 24 px |
| 7 | chữ DOM | 156, 46, 180, 18 | Tắt rung màn hình |
| 8 | chữ DOM | 156, 72, 180, 18 | Giảm chớp |
| 9 | chữ DOM | 156, 98, 180, 18 | Cỡ chữ |
| 10 | chữ DOM | 156, 124, 180, 18 | Phụ đề âm thanh |
| 11 | chữ DOM | 156, 150, 180, 18 | Tín hiệu tương phản cao |
| 12 | chữ DOM | 156, 176, 180, 18 | Tốc độ chữ |
| 13 | chữ DOM | 156, 202, 180, 18 | Đổi phím |
| 14 | chữ DOM | 24, 246, 444, 14 | Gợi ý phím; mô tả của hàng đang trỏ |
<!-- /ZONES -->

## Sáu cảnh kết

Mỗi cảnh dừng ở một thao tác do người chơi làm. Hà không có mặt trong hình ở bất kỳ kết nào.

### A1

<!-- ZONES:ui_ket_a1 -->
Tệp: `assets/mockups/ui_ket_a1.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Ghế thứ ba: bóng chì đứt tới khi người chơi đặt xuống thì thành mực liền |
| 2 | điểm |  | Thư ngồi giải lại bài |
| 3 | điểm |  | Độc giả tới đúng ngày |
| 4 | điểm |  | Tủ hai khóa, một ổ còn trống |
| 5 | chữ DOM | 90, 232, 300, 16 | Lời nhắc hành động cuối (giữ/bấm) |
| 6 | chữ DOM | 90, 252, 300, 12 | Phụ đề nếu cần; không có câu tóm tắt chủ đề |
<!-- /ZONES -->

### A2

<!-- ZONES:ui_ket_a2 -->
Tệp: `assets/mockups/ui_ket_a2.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 124, 164, 110, 18 | Tên An, chữ DOM |
| 2 | điểm |  | Khung dấu: chữ đính chính do UI đặt vào lòng khung |
| 3 | điểm |  | Con dấu người chơi giữ và ấn |
| 4 | điểm |  | Dòng trống thật, không nét mờ |
| 5 | chữ DOM | 90, 232, 300, 16 | Lời nhắc hành động cuối (giữ/bấm) |
| 6 | chữ DOM | 90, 252, 300, 12 | Phụ đề nếu cần; không có câu tóm tắt chủ đề |
<!-- /ZONES -->

### B1

<!-- ZONES:ui_ket_b1 -->
Tệp: `assets/mockups/ui_ket_b1.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Biển đã gỡ: khung chì đứt |
| 2 | điểm |  | Biển còn lại, mặt trống |
| 3 | điểm |  | Biển đang hạ, phải hai người |
| 4 | điểm |  | Khôi |
| 5 | chữ DOM | 344, 6, 128, 22 | Hóa đơn dây mic mới của Hà (tin/vật, không lời tha thứ, không vẽ Hà) |
| 6 | chữ DOM | 90, 232, 300, 16 | Lời nhắc hành động cuối (giữ/bấm) |
| 7 | chữ DOM | 90, 252, 300, 12 | Phụ đề nếu cần; không có câu tóm tắt chủ đề |
<!-- /ZONES -->

### B2

<!-- ZONES:ui_ket_b2 -->
Tệp: `assets/mockups/ui_ket_b2.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Tờ lịch đã dán; ô chữ trống |
| 2 | điểm |  | Chỗ dán kế tiếp |
| 3 | điểm |  | Ghế đầu tiên đã có người ngồi |
| 4 | điểm |  | Các ghế còn chờ |
| 5 | chữ DOM | 90, 232, 300, 16 | Lời nhắc hành động cuối (giữ/bấm) |
| 6 | chữ DOM | 90, 252, 300, 12 | Phụ đề nếu cần; không có câu tóm tắt chủ đề |
<!-- /ZONES -->

### C1

<!-- ZONES:ui_ket_c1 -->
Tệp: `assets/mockups/ui_ket_c1.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | chữ DOM | 250, 48, 108, 40 | Vùng bảng trống cho lời giải |
| 2 | điểm |  | Viên phấn đổi tay: người chơi nhả nút thì người kia cầm |
| 3 | điểm |  | Người ngồi cuối |
| 4 | điểm |  | Chiếc ghế đầu được trả lại |
| 5 | chữ DOM | 90, 232, 300, 16 | Lời nhắc hành động cuối (giữ/bấm) |
| 6 | chữ DOM | 90, 252, 300, 12 | Phụ đề nếu cần; không có câu tóm tắt chủ đề |
<!-- /ZONES -->

### C2

Khi tắt, cả màn về `ink` và không có cảnh khởi động lại.

<!-- ZONES:ui_ket_c2 -->
Tệp: `assets/mockups/ui_ket_c2.svg`

| Số | Loại | x, y, rộng, cao | Chú thích |
|---|---|---|---|
| 1 | điểm |  | Công tắc: hành động cuối |
| 2 | điểm |  | Lịch trực; một dòng do chính Hà gạch từ xa (thấy dòng gạch hiện ra, không thấy người) |
| 3 | điểm |  | Dãy đèn cuối còn sáng |
| 4 | điểm |  | Ca mới chưa vào: ghế trống bình thường |
| 5 | chữ DOM | 90, 232, 300, 16 | Lời nhắc hành động cuối (giữ/bấm) |
| 6 | chữ DOM | 90, 252, 300, 12 | Phụ đề nếu cần; không có câu tóm tắt chủ đề |
<!-- /ZONES -->

## Tám tín hiệu

| Tín hiệu | Tệp `assets/signals/` | Hình |
|---|---|---|
| `sig.strike` | `sig_strike.png` | Tam giác đặc chúc xuống |
| `sig.unblockable` | `sig_unblockable.png` | Dấu chéo dày |
| `sig.parryable` | `sig_parryable.png` | Hai ngoặc ôm một chấm |
| `sig.zone` | `sig_zone.png` | Hộp gạch chéo, ba vạch phía trên |
| `sig.certain` | `sig_certain.png` | Đĩa đặc có bốn vạch ngắm |
| `sig.probable` | `sig_probable.png` | Thoi viền đứt, rỗng |
| `sig.safe` | `sig_safe.png` | Mái gấp trên một vạch nền |
| `sig.objective` | `sig_objective.png` | Cờ trên cán |

`sig.probable` dùng nét đứt **đậm 2 px màu ink**; chì suy diễn là nét đứt **mảnh 1 px màu mist**. Không đặt hai loại chồng lên nhau trong cùng một vùng.
