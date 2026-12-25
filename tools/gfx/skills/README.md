# Biểu tượng chiêu theo đấu sĩ

Tệp `skill.move.*.shape.json` sinh bằng `npx tsx tools/gfx/skills/icons.mts` (thêm `--sheet` để xuất tờ xem vào `docs/art/atlas/`). Sửa hình ở `tools/gfx/skills/draw.mts`, đừng sửa tay JSON.

## Khóa

`icon/skill.<moveId>`, tức `icon/skill.move.<đấu sĩ>.<attack|skill1|skill2|ultimate|assist>`: đúng thứ `data-icon` của thanh hành động đang hỏi. Chiêu 1 của Đạt đổi theo môn nên khóa là `dat.toan`, `dat.ly`, `dat.hoa`, `dat.sinh`; không có `dat.skill1`.

## Lưới và sắc

- 16×16, neo (8,8), nền trong suốt, điểm ảnh nguyên. Viền mực 1 px đã vẽ sẵn trong hình, đừng bật `outline`.
- Tối đa bốn sắc: mực `#153B3A` (chung với `common.mts`), màu đơn vị (bắt buộc có), một sắc sáng, một sắc phụ. Mã màu ở `PEOPLE` trong `draw.mts`.
- Mảng màu phải tự đứng được khi viền chìm vào nền HUD tối `#102F32`; viền mực giữ hình trên giấy `#FFF5DC`.
- Không chữ, số, dấu chéo, chữ thập, gạch sọc, `!`; không dùng đúng tám màu `signals` trong `palette.json`.

## Loại chiêu nhìn bằng dáng

| Ô | Dáng |
|---|---|
| Đánh thường | Dụng cụ của người đó đang vung hoặc phóng, thường kèm một vệt ngắn |
| Chiêu 1, 2 | Đúng việc chiêu làm: vật đặt có nền đất ở đáy; ném và lao có vạch gió; kéo có mũi quay về; chắn dựng dọc |
| Tuyệt kỹ | Kín ô, vật chính lặp lại hoặc tỏa ra |
| Hỗ trợ | Dụng cụ kèm mũi nhọn dính mép trái ("vào từ mép"). Cả 17 người dùng chung một mũi nhọn `IN` |

## 17 người × 5 ô

| Người | Đánh thường | Chiêu 1 | Chiêu 2 | Tuyệt kỹ | Hỗ trợ |
|---|---|---|---|---|---|
| An (`an`) | Thước ngoặc vuông vung chéo, một vệt dưới lưỡi | Hai thước chồng lệch: cây sau mảnh, cây trước đặc | Bút chì cắm đất, dải giấy can vòng về chân bút | Ba nhát thước song song trên một trang giấy | Thước ngoặc vuông dựng đứng như thanh chắn |
| Quang (`quang`) | Quả nặng bật ra ở đầu lò xo ngắn | Lò xo căng dài, quả nặng ở xa, hai mũi kéo về tay | Người cúi vai lao tới, vạch gió phía sau | Quả nặng to ở giữa, bốn mảnh vụn bị hút từ bốn góc | Móc lò xo từ mép vào, kéo một khối nhỏ |
| Linh (`linh`) | Ống nghiệm nghiêng đang bay, một giọt văng lại | Bình tam giác úp ngược, vũng loang dưới đất | Vũng bẹt bật thành cột bắn tung | Ba cột bắn đội mũ khói, cao dần sang phải | Ống nhỏ giọt thả một giọt xuống vũng |
| Sơn (`son`) | Búa địa chất đầu vuông, mỏ nhọn, cán ngắn | Trụ tinh thể sáu cạnh, hai trụ con hai bên chân | Mặt đất nứt, mô đá nhọn chạy sang phải | Bốn tinh thể cao dần, ngả dần về trước | Khiên lục giác bằng tinh thể, nhìn nghiêng |
| Minh (`minh`) | Một lưỡi kiếm mảnh, một vệt thẳng song song | Hai lưỡi dựng song song, viên đạn bật ngược | Một vệt chéo cắt đôi khối vuông | Hai mũi tên nối đuôi, gộp thành mũi thứ ba | Mũi tên dài có vạch chia thước |
| Vy (`vy`) | Rễ cây uốn khúc vụt lên từ tay áo, đầu nhọn, ba rễ con | Cụm ba nấm bào tử thấp, một mầm nhú | Nửa trái là rễ, nửa phải là cánh lá | Ba bông hoa nở to trên một thân | Chậu đất có mầm hai lá |
| Dương (`duong`) | Thước vạch sơn hai màu vụt ngang, cờ ở đuôi | Cọc tiêu có cờ nhỏ cắm xuống đất | Tấm ván nối hai cọc, mũi nhọn đẩy lên | Một cọc ở giữa, hai mũi tên từ hai bên dồn vào | Khung cửa, mũi tên từ mép đi xuyên qua |
| Lam (`lam`) | Dây leo quất thẳng, đầu nụ, hai lá so le | Dây leo thắt thòng lọng quanh cổ chân | Chổi dây leo quét, gom ba mẩu giấy vụn | Hai lớp dây leo lượn sát mặt sàn trống | Bao rác buộc miệng, dây leo quấn quanh |
| Phong (`phong`) | Ô gấp đâm ngang như kiếm, mũi nhọn | Ô bung bị ba sợi gió đẩy thẳng lên | Ô gấp bổ chéo xuống, vạch gió phía trên | Cột gió xoáy thu dần xuống, một chiếc lá bị cuốn | Ô bung ngửa đỡ một khối nhỏ bay lên |
| Đạt (`dat`) | Tập đề cuộn tròn gõ xuống, một vệt ngắn | Tờ nháp có một nét gạch dài chéo qua | Một trang đang lật, góc cong | Cả tập nháp nổ tung thành quạt | Máy bay giấy |
| Quyên (`quyen`) | Hộp gỗ nhỏ, một đoạn băng phóng ra | Bóng người nối với hộp bằng dải băng | Hộp gỗ mở nắp nuốt một mũi tên | Hộp ở giữa, băng tuôn cong ra hai bên | Một người bị dải băng quấn hai vòng, đầu băng kéo về mép |
| Lãng (`lang`) | Giẻ vải phẩy ngang, đầu tua | Giẻ gập đẩy trên sàn, vệt bóng phía sau | Dáng người bị lau ngang vai, đầu đã phai màu | Tấm vải lớn cuốn sạch mặt sàn | Giẻ lau vòng dưới một chiếc giày |
| Huân (`huan`) | Con dấu gỗ gạch một vạch ngang | Con tem răng cưa dán trên một cột | Bàn tay ấn con dấu, các mẩu nhỏ dồn vào dưới | Ba con tem răng cưa bước lên cao dần | Con tem nằm bẹt dưới một đôi giày |
| Kiên (`kien`) | Loa nón cầm tay, ba vạch đứng ngắn dần | Loa nón đứng trên chân ba | Hai loa nhỏ nối nhau bằng dây có gợn vuông | Ba loa xếp tam giác, dây nối thành khung | Dây căng từ mép vào, đầu có phích cắm |
| Ngữ (`ngu`) | Hai tấm thẻ xòe, xâu trên một dây hở | Một tấm thẻ có kẹp đang bay, vạch gió phía sau | Tấm thẻ nằm bẹt, lò xo gập bên dưới | Ba hàng thẻ dài dần như một câu | Hai bóng người đổi chỗ, một tấm thẻ ở giữa |
| Thư (`thu`) | Nẹp gỗ kẹp giấy vung chéo, hai dây buộc, một vệt ngắn | Tờ can căng đứng hứng một mũi nhọn, giấy võng vào | Tờ giấy rách được miếng vá che lại | Cuốn sổ trải dài thành dải gập | Một gói giấy vuông, dây buộc thắt nơ |
| Giang (`giang`) | Cờ lê mỏ lết vung chéo, một vệt ngắn | Mỏ cờ lê kẹp chặt một con ốc sáu cạnh | Người nằm trượt dưới một thanh ngang | Con ốc to bị cờ lê vặn, vệt cong hai góc | Khiên nứt đôi dưới mỏ cờ lê |

## Năm hình thêm

| Khóa | Khi nào | Hình |
|---|---|---|
| `icon/skill.move.an.recall` | Chiêu 2, lần bấm hai | Dải giấy quay đầu, mũi nhọn chỉ vào chân bút chì |
| `icon/skill.move.ngu.swap` | Chiêu 1, lần bấm hai | Hai tấm thẻ khác màu đổi chỗ qua hai mũi cong |
| `icon/skill.move.dat.ly` | Chiêu 1, môn Lý | Lò xo xoắn ngang giữa hai mép giấy |
| `icon/skill.move.dat.hoa` | Chiêu 1, môn Hóa | Giọt nước to sắp chạm vạch đất |
| `icon/skill.move.dat.sinh` | Chiêu 1, môn Sinh | Mầm hai lá mọc từ tờ giấy gập |

## Hình chung và dụng cụ

Nằm ở `common.mts`, cùng lệnh sinh; tờ xem là `docs/art/atlas/act_icons_{light,dark}.png`. Sắc: mực `#153B3A`, giấy `#FFF5DC`, gỗ `#D3A368`, điểm nhấn `#FFC58A`, lục mực `#4F948A`; mỗi hình tối đa bốn sắc.

| Khóa | Ô |
|---|---|
| `icon/skill.dodge`, `icon/skill.guard`, `icon/skill.jump`, `icon/flask` | Né, Đỡ, Nhảy, bình trà |
| `icon/tag`, `icon/assist` | Đổi người, Hỗ trợ khi không có đồng đội để lấy mặt hoặc chiêu |
| `icon/act.draft`, `icon/act.lock`, `icon/act.riposte`, `icon/act.slow` | Trang nháp, bị khóa, phản đòn sẵn sàng, né chậm đang chạy |
| `icon/tool.<id>` (16 hình) | Dụng cụ trên thanh. `tool/tool.<id>` 24×24 vẫn dùng cho đồ rơi dưới đất |

Ô trên thanh có nền kem `#FFF4D8`, gần trùng sắc giấy: mảng giấy lớn trông như rỗng, nên thân hình dùng gỗ, điểm nhấn hoặc lục mực. Nhãn phím che góc phải dưới (khoảng 6×6, `Cách` và `S+R` che cả đáy); ô đang chọn và phản đòn có nêm che giữa mép trên; bình trà bị số lượt che thêm góc trái trên. Đừng đặt nét nhận dạng ở các chỗ ấy. Riêng `act.slow` chừa bảy hàng đáy cho số đếm.
