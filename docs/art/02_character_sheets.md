# Character sheet

Sprite thật mới có cho An, Quang, Linh, Sơn, Bản nháp, Tia quét, Vi phân và trùm Giải tích. Mọi người khác là **mô tả chờ vẽ**. Mặt trước và mặt sau của cả bốn đấu sĩ cũng chỉ là mô tả.

## Quy ước

- Khung đấu sĩ 64×48, pivot (32, 48) giữa-đáy, nhìn phải. Khung lớn hơn gợi ý 32×32 vì vũ khí vươn tới khoảng 30 px trước pivot.
- An cao 31 px tính cả viền. Đơn vị "đầu" = 11 px. Thân người khoảng 2,8 đầu.
- NPC đứng cùng thang với An. Không thiết kế theo người có thật. Không dùng logo trường, khoa hay CLB. An là nhân vật nữ (người ra đề chốt 24/12/2026, bible §0c); hình An phải vẽ lại cho khớp.
- Khối: `█` tóc/mũ, `▒` áo, `░` vật cầm, `▓` quần/giày.

```text
AN  31px        QUANG 32px       LINH 30px        SƠN 32px
  ▒███           ▒▒████           ██               ▒▒▒▒▒
  ▒████          ▒▒█████          █▒▒▒▒           ▒▒▒▒▒▒▒
   ███            ████            █████        ░   ████
 ▓▒▒▒  ░░░       ▒▒▒▒▒▒           ▒▒▒ ░        ░░▒▒▒▒▒▒░░
 ▓▒▒▒░░ ░         ▒▒▒▒░           ▒▒▒░░░         ▒▒▒▒▒▒░░
  ▓▓▓  ░░          ▓▓ ░░         ▒▒▒▒▒           ▓▓▓▓▓ ░
  ▓ ▓             ▓ ▓ ░░          ▓ ▓            ▓▓ ▓▓
```

## Bốn đấu sĩ đợt 1 (có sprite)

| | An | Quang | Linh | Sơn |
|---|---|---|---|---|
| Biểu tượng | Dấu ngoặc / điểm quay về | Mũi tên động lượng | Bình, giọt | Tinh thể |
| Màu | `an` #1F55C4 | `quang` #CF5614 | `linh` #0B7A5E | `son` #7443AC |
| Trước | Tóc rối ngắn, kẹp tóc xanh hình ngoặc một bên; áo có mũ, hai dây lệch | Băng trán, vai rộng; ngực có mũi tên chữ V | Kính bảo hộ đẩy lên trán, áo choàng dài khép một vạt | Mũ vành tròn, vai vuông, thắt lưng dụng cụ |
| Nghiêng | Balô nhỏ làm lưng nhô ra | Đuôi băng bay ra sau, thân chữ V | Búi tóc cao, vạt áo xòe | Mảnh tinh thể nhô sau vai |
| Sau | Balô có một sọc sáng; kẹp tóc vẫn thấy | Nút băng trán, lưng trơn | Nếp xẻ giữa áo, dây kính | Ba mảnh tinh thể xếp lệch |
| Biểu cảm chính | Cười vội; né mắt khi bị hỏi; mím môi khi tự làm | Cười hở răng; đơ khi bị bỏ lại | Nhíu mày đếm bước; nhẹ nhõm | Bình thản; ngập ngừng khi không hiểu |
| Pose chính | Đưa thước ngoặc ra trước, ôm một đoạn không khí | Quả nặng quay sau lưng, trọng tâm đổ tới | Bình ngang ngực, tay kia che miệng bình | Khiên chắn trước, một chân chôn đất |
| Vũ khí | Thước hình dấu ngoặc vuông | Quả nặng trên dây | Bình tam giác | Khiên lục giác ở cẳng tay |
| Tỉ lệ | 31 px | 32 px | 30 px | 32 px, bề ngang gấp khoảng 1,5 An |

An và Minh khác nhau ở cách dùng khoảng trống: An mở và đóng một đoạn để lặp; Minh chỉ có đường thẳng và hướng.

## Năm đại diện khoa còn lại (chờ vẽ)

| | Minh · Toán–Cơ–Tin | Vy · Sinh | Dương · Địa lý | Lam · Môi trường | Phong · HMO |
|---|---|---|---|---|---|
| Biểu tượng | Hai vectơ | Lá mầm / bào tử | Ghim tọa độ | Vòng dây kín | Xoáy hở |
| Màu đề xuất | `night` + `paper1` | `linhL` + `ink2` | `wood` + `paper1` | `mist` + `linh` | `anL` + `paper1` |
| Trước | Áo sơ mi cài kín, tóc rẽ thẳng | Áo len rộng, tóc xoăn thành khối tròn | Áo gi-lê nhiều túi, ống bản đồ chéo ngực | Tạp dề, găng dài | Áo gió căng, tóc dựng lệch |
| Nghiêng | Dáng thẳng, hai kiếm song song | Khối tóc lớn hơn thân | Ống bản đồ nhô hai đầu | Cuộn dây ở hông | Vạt áo luôn chỉ ngược gió |
| Sau | Hai bao kiếm chéo | Bình tưới nhỏ | Ống bản đồ, mũ treo | Túi rác gấp gọn | Mũ áo phồng |
| Biểu cảm | Nhướng mày sửa lời; ngượng | Kiên nhẫn; khó nói lời từ chối | Tự tin; ngơ khi nói chuyện tình cảm | Dịu; kiệt sức | Hớn hở; im khi đoán sai |
| Pose | Hai kiếm tạo góc vuông | Tay thả bào tử, chân bén rễ | Cắm ghim xuống nền | Kéo dây bằng cả thân | Lơ lửng, mũi chân chúc xuống |
| Vũ khí | Song kiếm vectơ | Bào tử | Cọc tọa độ | Dây leo | Quạt gió |
| Tỉ lệ | 32 px, hẹp | 29 px | 30 px | 30 px | 31 px, mảnh |

Màu của năm người phải thử lại cùng bốn màu đợt 1 ở thang xám trước khi chốt.

## NPC ĐHQGHN (chờ vẽ)

| | Trước | Nghiêng / sau | Biểu cảm | Pose và vật nhận dạng | Tỉ lệ |
|---|---|---|---|---|---|
| **Thư** · Nhân văn | Áo dài tay, tạp dề lưu trữ, kính đeo dây | Tóc kẹp bằng bút chì / nút tạp dề | Tập trung; bỏ lửng câu | Hai tay giữ tờ can, găng vải trắng | 30 px |
| **Kiên** · Công nghệ | Áo thun, tai nghe vòng cổ | Lưng gù về phía màn hình / dây âm thanh cuộn | Tự giễu; tái mặt khi thấy lỗi mình | Cầm bộ nối âm có ba núm | 31 px |
| **Ngữ** · Ngoại ngữ | Khăn mỏng, thẻ ghi chú xâu dây | Dải thẻ đung đưa / nút khăn | Nghiêng tai; giật mình ở chữ "mình" | Kẹp một thẻ giữa hai ngón | 30 px |
| **Tín** · Kinh tế | Sơ mi xắn tay, bảng kẹp | Bảng kẹp che nửa ngực / bút gài túi sau | Tính nhẩm; thật thà khi thua | Gạch một hàng trên bảng | 31 px |
| **Yến** · Giáo dục | Áo khoác nhẹ, túi vải to | Túi vải chạm gối / quai túi | Chờ; không ngắt lời | Đứng lùi nửa bước, tay mở | 31 px |
| **Duy** · Y Dược | Áo blouse mở, mắt trũng | Vai chùng / gấu áo nhăn | Mệt; giận ngắn | Hai ngón đặt cổ tay đếm nhịp | 31 px |
| **Mai** · Việt Nhật | Áo khoác ngắn, ống bản vẽ | Hai cuộn giấy không bằng nhau / quai chéo | Do dự; quyết khi chỉ lối thoát | Chồng hai bản vẽ lên ánh đèn | 29 px |
| **Chi** · Luật | Áo khoác gọn, cổ cao | Dáng thẳng / bìa hồ sơ sau lưng | Nghiêm; mềm khi nhận sai | Đưa bút cho người khác tự ký | 30 px |
| **Nhi** · Trường Quốc tế | Áo cổ tròn, tập đề cương kẹp màu | Mép giấy chia thẻ / balô vuông | Hào hứng; ngại khi lẫn từ | Giơ hai trang cùng một ô mã trống | 29 px |
| **Khôi** · Quản trị | Áo vest rộng hơn vai, micro cầm tay | Vạt vest bay / thẻ sân khấu | Cười sân khấu; tắt hẳn khi thật lòng | Hạ micro xuống | 32 px |
| **Mộc** · Liên ngành | Yếm dính sơn, cuộn giấy can | Cuộn giấy cao hơn đầu / vết sơn | Im nhìn; hối khi thấy dòng trống | Bóc một lớp màu bằng dao cùn | 30 px |
| **Hà** · HAMIC | **Không vẽ người** | Ghế trống quay ra cửa | Không có | Dây mic đã rút, tin nhắn mới, hóa đơn | Ghế 44 px |

**Hà.** Hà rời đi do Hà chọn. Không vẽ bóng mờ, khung ảnh, hình tan biến hay dáng cần cứu. Mỗi lần có ghế trống phải có một dấu hiệu Hà đang làm việc của mình ở ngoài. Mẫu đã đặt trong `assets/bg/hamic.png`, bên phải bàn.

## Lộc và Miên (chờ vẽ; có hình khối trong storyboard)

| | Lộc · Toán, 1993–1995 | Miên · Văn, 1993–1995 |
|---|---|---|
| Trước | Tóc ngắn rối, kính gọng to, sơ mi sờn cổ | Tóc ngang vai cài một bên, áo cổ bẻ nhạt màu |
| Nghiêng / sau | Vai chúi về tờ giấy / vạt áo tuột | Lưng thẳng, ngồi lùi / tóc che gáy |
| Biểu cảm | Vội; ngượng khi bị nhìn; dứt khoát ở "một thôi" | Quan sát; hỏi bằng mắt; dừng tay |
| Pose | Một tay viết, một tay với tờ sau | Tay đặt trên thước, chưa ấn |
| Vật | Bút mực, tập giấy chép | Thước kẻ gỗ, sổ hai lớp |
| Tỉ lệ | 31 px | 30 px |
| Cấm | Điện thoại, chữ in áo, logo, kiểu tóc theo ảnh người có thật | Như bên |

## Ba trùm

| | Giải tích (có sprite) | Đại số tuyến tính (chờ vẽ) | Xác suất thống kê (chờ vẽ) |
|---|---|---|---|
| Ý | Tiến sát một đáp án mà không chạm | Ép mọi người về một cách biểu diễn | Chỉ nghe người còn ở lại |
| Hình | Năm dải giấy, mỗi dải hẹp khoảng nửa dải trước, đứng dưới một đường cong; chấm đỏ ở đầu | Khung chiếu ba chân, ba cánh mang đầu tam giác, tròn, vuông | Hàng ghế gập chồng thành tháp nghiêng, một hộp phiếu ở giữa |
| Trước | Các dải chồng khít, chỉ thấy dải rộng nhất | Hình vuông rỗng | Khe hộp phiếu |
| Nghiêng | Bậc thang vươn tới | Mỏng như một đường | Răng lược của chân ghế |
| Sau | Mép giấy kéo lê | Lưới tọa độ mờ | Các ghế trống |
| "Biểu cảm" | Độ nghiêng; vòng quanh chấm khép lại ở pha 2 | Trục sáng dần | Số ghế rỗng |
| Đòn | Tiếp tuyến: báo đỏ đứt, rồi thành giáo đỏ liền | Xoay nền theo trục đang sáng | Vùng viền đứt đổi sang viền liền |
| Pha 2 | Dải tách ra, mực dâng trong lòng giấy | Dẹt còn một chiều, bóng biến mất | Các bản trùng nối dây với nhau |
| Kích thước | Khung 128×80, AABB 34×52 | Đề xuất khung 128×80, AABB theo `boss_ds.json` | Đề xuất khung 128×80, AABB theo `boss_xs.json` |

Không trùm nào có mặt người, và không trùm nào giống giảng viên.

## Quái có sprite

| ID | Tạo hình | Đọc đòn |
|---|---|---|
| `enemy.ban_nhap` | Tờ nháp vò đứng hai chân, dấu gạch đỏ thay mặt | Tay giấy kéo lên sau lưng rồi chém xuống |
| `enemy.tia_quet` | Thanh máy quét bay | Vạch đỏ đứt dưới thấu kính, sau đó thành cột đỏ liền |
| `enemy.vi_phan` | Mũi tam giác giấy | Ngửa mũi, rồi lao; bị đánh thì tách hai mảnh giống nhau |
