# Ngôn ngữ thị giác khu T5

Nguồn `S1…S11` xem `docs/research/06_tham_chieu_T5.md`. Bản vẽ thử: `spikes/t5_map/index.html`. Tọa độ tính trong ô 480×270, sàn y = 236.

## Ba quy tắc đọc

1. **Mép sáng là chỗ đứng được.** Mọi mặt đứng có vạch 2 px `#F1E2B4`. Nền không dùng vạch này ở tầm chân.
2. **Nền phủ xanh đêm khoảng 45%, đồ chơi được thì không.** Nền còn thấp tương phản; khối và nền mỏng giữ màu gốc và viền mực.
3. **Cửa sáng là vào được.** Ô kính trên cửa màu `#FFE3A0`. Cửa trang trí thì tối.

## Mười hai dấu nhận diện

| # | Dấu | Nguồn | Vẽ bằng hình đơn giản | Dùng trong màn |
|---|---|---|---|---|
| 1 | Nhịp cột – cửa | S2, S3 | Nhịp 120 px. Cột 14 px từ y 62 tới sàn, một vạch sáng trái, 3 px tối phải | Nền; giúp đo quãng nhảy |
| 2 | Cửa chớp gỗ nâu nhiều cánh | S2, S3 | Khung 72×86, 4 cánh, nan 1 px cách 3 px, thanh ngang giữa | Nền hội trường; một cánh mở cho thấy trời |
| 3 | Cửa khung kem, song sắt | S3 (có lẽ là sảnh) | Khung 64×78, cánh chớp, cánh mở là lỗ trong suốt với song 1 px | Nền hành lang |
| 4 | Tường nan gỗ | S2, S3 | Nền `#B3A077`, vạch dọc 1 px cách 4 px | Nền hội trường |
| 5 | Trần giật cấp có tấm đèn | S2, S3 | Ô 80×34 cách 96 px, tấm đèn 36×9, viền sáng 2 px | Hạ trần thị giác xuống y 62 |
| 6 | Quạt trần xanh ngọc | S2, S3, S11 | Cần 18 px, bầu 10×5, ba cánh 27 px xoay bằng cos | Chuyển động nền duy nhất ở phòng |
| 7 | Máy lạnh treo tường | S2, S3 | Hộp 42×13 ở nền; bản chơi được 84–96×20 | Nền mỏng ở bậc 164–198, `ghe_lat_doi` ở 136 |
| 8 | Ghế gỗ lật | S2, S3 (kiểu lật là suy đoán) | Mặt 50×6, tựa 16 px; gập thì thành thanh dựng 4×16 | **Cơ chế của khu**: nền gập theo nhịp, nháy vàng 45 tick trước khi gập |
| 9 | Bục sân khấu, phông đỏ | S2, S3 | Khối cao 28, thành nan gỗ, bậc 14 hai bên; phông 144×118 | Nơi đặt cửa điểm mốc |
| 10 | Phòng đọc xanh nhạt, chớp vàng, giá sắt | S4 | Tường `#A9C4C2`; chớp 52×50 đặt cao; gáy sách rộng 2–4 px | Mặt giá là bậc leo |
| 11 | Thang máy thép | S1, S7 | Cửa 40×70, vệt sáng dọc 3 px, đèn báo 5×4 | Lối tắt về sảnh |
| 12 | Mái tôn xanh | S5 | Sọc 8 px hai sắc `#4A7476`/`#345457`, gờ sáng 2 px | Nóc các phòng tầng trên; sàn ô ra |

## Phần tự đặt, không theo ảnh T5

| Thứ | Vì sao vẫn làm | Căn cứ gần nhất |
|---|---|---|
| Mặt ngoài nhà (tường vàng, 5 cửa một ô, cục nóng) | Lấp ô trống để khu nhìn ra một tòa nhà | Màu tường trong S3; không có ảnh mặt tiền |
| Hành lang có lan can, ban công | Đề bài muốn có, và tạo ô mở thấy trời | S1 chỉ cho thấy sảnh nhô và chỗ chạm dãy T4 |
| Giảng đường bậc | Cần một địa hình bậc | Trái với hội trường sàn phẳng trong S2 |
| Bàn thí nghiệm, tủ mẫu đá | S1 và S10 cho biết công năng | Không có ảnh |
| Bồn nước, cột thu lôi, buồng thang trên mái | Điểm nhìn cho ô ra | S5 chỉ thấy cụm vật trắng |
| Lồng cầu thang so le | Bậc do máy ghép sinh sẵn ở x 192–288 | S1 cho biết có hai thang bộ |
| Phòng máy bàn trắng | Bàn ghế theo S11 | S11 không rõ nhà nào |

## Tỷ lệ

Phòng trong game cao 224 px, bằng bảy người. Vẽ thật thì thành nhà kho. Cách sửa:

- Dải y 12–62 là dầm, ống, máng cáp hoặc trần giật cấp màu tối. Mắt đọc trần ở y 62.
- Cửa cao 70–74 px, khoảng 2,2 người, có ô thoáng phía trên. Cửa sổ ở y 96–204.
- Bàn, bục, quầy cao 20–30 px, đúng cỡ bậc nhảy.
- Mỗi ô ngoài nhà vẽ **hai** tầng cửa sổ, nên năm hàng ô trông như một nhà cao tầng.

## Ba lớp cuộn

| Lớp | Nội dung | Hệ số ngang | Ghi chú |
|---|---|---|---|
| Xa | Trời 6 dải, sao, trăng, cao ốc có cửa sáng | 0,12 | Cao ốc quanh trường là có thật theo OSM; hình khối tự đặt |
| Giữa | Dãy giảng đường thấp có vòm và lan can, tán cây | 0,35 | Theo ảnh dãy nhà không ghi tên ở S8 |
| Gần | Phòng, hành lang, mặt ngoài | 1 | Cánh cửa mở là lỗ trong suốt nhìn ra hai lớp trên |

Thêm một tán cây tối ở tiền cảnh, hệ số 1,25, chỉ ở sân trước và không che đường đi.

## Đêm 23:59

Hai đèn tuýp mỗi phòng, dưới mỗi đèn hai hình thang sáng lồng nhau, không làm mờ. Hành lang tối tắt một đèn. Hội trường dùng ánh ấm. Không chớp nhanh.

## Đề nghị cho hợp đồng (chưa sửa)

1. Thêm `'t5'` vào `RoomTheme`. Hiện mảnh phải mang `theme: "t1"` và id `chunk.t1.t5_*`.
2. Khi có theme: đổi id và theme của mảnh, bỏ `chunkPrefix`, nhân mọi `weight` với 1.000.000. Trọng số đang cỡ 1e-6 để mảnh T5 không lọt vào `zone.pro.t1`. Đã so 2.000 seed: bố cục khu ấy không đổi.
3. Thêm hướng ưa thích cho nút, ví dụ `ZoneNode.prefer: 'u' | 'd' | 'l' | 'r'`. Bây giờ nhà xe hay sân có thể rơi lên tầng ba.
4. Renderer thật cần bảng "vỏ" cho từng khối của mảnh, như `SKIN` trong bản thử. Dữ liệu mảnh chưa nói khối nào là bàn, khối nào là bậc.
