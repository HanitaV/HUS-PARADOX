# Cắt cảnh tuyệt kỹ, né chậm, phản đòn

Mọi con số là giả thuyết để chơi thử, mới đo bằng bot. Đơn vị: tick (60 tick = 1 giây).

## 1. Cắt cảnh vận tuyệt kỹ

Chỉ đấu sĩ (kể cả đấu sĩ đối thủ trong truyện), không có ở trùm và quái.

- **Dừng ở app, không dừng trong sim.** Khi có sự kiện `ultimate`, vòng lặp trận ngừng gọi `sim.step` cho tới khi cảnh hết. Vì sao chọn cách này: hash, bản ghi, frame data và test tất định không đổi một bit nào; hai bên Đối kháng dừng như nhau; cả pha khởi của chiêu (12–24 tick) vẫn diễn ra SAU cảnh nên người đối diện không mất cửa phản ứng. Cách kia (đếm tick dừng trong `State`) phải sửa mọi bản ghi cũ mà không được gì thêm.
- Trong cảnh không ghi phím. Phím bấm chớp nhoáng bị bỏ, phím đang giữ được tính khi trận chạy lại. Tạm dừng vẫn mở được.
- Đầy đủ: 50 tick. Lần sau của cùng người, cùng đội, trong cùng phòng hoặc trận: ngắn, 21 tick, chỉ dải màu, biểu trưng, tên chiêu.
- Hai tuyệt kỹ cùng tick: chiếu lần lượt, đội 0 trước.
- Cài đặt "Cắt cảnh, hoạt cảnh" (dùng chung với `hoat_canh_khoanh_khac.md`): Đầy đủ (mặc định), Ngắn, Tắt. Giảm chớp: thẻ đứng yên, không quét.
- Hình người lấy từ rig đang dùng, phóng 4 lần, tư thế khởi của tuyệt kỹ. Vẽ lại rig thì cảnh tự đổi.
- Biểu trưng (`src/ui/unit-emblem.ts`) tự vẽ, không chữ, không phỏng theo logo thật. HAMIC là ngoại lệ, dùng logo CLB cung cấp.
- Tiếng: `ult_cast` chung và một trong ba sắc `ult_tint_dien | giay | gio`, mỗi đơn vị một bậc cao độ. Tiếng của chính chiêu kêu khi cảnh trả lại trận.

## 2. Né đúng lúc làm chậm thời gian

- Kích hoạt khi một đòn **đáng lẽ trúng** bị chính cú né làm trượt, trong `window` tick đầu của cú né. Né chỗ trống, bất tử nhờ thứ khác: không tính.
- Địch, đạn, vùng của địch chạy ở `rate` %; trùm và đấu sĩ đối thủ ở `rateBoss` %. Người chơi, đồng đội, hồi chiêu của ta, địa hình, đợt địch, mục tiêu và đồng hồ phòng chạy bình thường.
- Hồi tính từ lúc bắt đầu chậm, **theo đội**, đổi người không xóa. Trang Riêng: không kích hoạt được, đang chậm thì hết ngay, hồi đứng im.
- **Đối kháng: tắt** (`duel: 0`). Lý do: làm chậm người thật là cướp điều khiển của họ, thưởng thêm cho một cú né vốn đã đủ lợi, và phá phản xạ của người ngồi cạnh. Đổi `duel` thành 1 thì chạy được (đối thủ dùng `rateBoss`), đã có test.
- Hiển thị: lớp lạnh dưới tín hiệu nguy hiểm, viền 60 vạch vơi dần, vòng kim và dư ảnh quanh người. Giảm chớp: không dư ảnh, còn viền và vòng kim. Ô Né: số giây còn chậm, rồi số giây hồi trên nền xanh nhạt; né thường vẫn dùng được trong lúc hồi.
- Tiếng: `slow_in`, `slow_out`, `slow_ready`, đều có phụ đề.

### Báo sắp trúng đòn

Snapshot `threat.ticks`. Ô Né mọc hai ngoặc vuông dày bên ngoài và viền đậm lên, thở khoảng một nhịp mỗi giây; giảm chớp thì đứng yên. Không thay dấu nguy hiểm trên sân. Cài đặt "Báo né khi sắp trúng", mặc định bật. Thanh hành động ẩn: hai ngoặc vuông ngay cạnh nhân vật. Đang chậm thì không báo, ô đang hiện số đếm.

## 3. Phản đòn

Chỉ Cốt truyện (`counter.duel: 0`).

| | Đỡ đúng lúc (đã có) | Phản đòn (mới) |
|---|---|---|
| Điều kiện | Một lần bấm Đỡ trong 5–10 tick trước đòn | Chuỗi 3 hoặc 5 lần đỡ, đỡ thường cũng tính |
| Kết quả | Địch gần choáng ngay | Mở cửa 45 tick; phải bấm Đánh |
| Thưởng | Năng lượng, choáng ngắn | Một nhát mạnh, bất khả xâm phạm lúc ra đòn |

- Mỗi đòn đỡ được cộng một. Các nhịp của cùng một chiêu, cùng kẻ đánh, cách nhau không quá 30 tick chỉ tính một. Đòn không đỡ được không tính.
- Chuỗi rã khi trúng đòn, vỡ thế đỡ, quá `chainWindow` tick, vào Trang Riêng, hoặc **đổi người**: chuỗi là nhịp tay của một người, và để không gom bằng máu người này rồi phản bằng người kia.
- Trong cửa bấm Đánh: ra được cả lúc đang khựng vì đỡ, khởi tối đa 6 tick, lao tới kẻ vừa bị đỡ trong tầm 130 px, không lao xuống hố, bất khả xâm phạm tới hết pha chạm. Sát thương = đòn thường mạnh nhất × `mult`. Quái thường choáng 40 tick và bị đẩy lùi. Trùm chỉ mất máu và khựng theo hitstop 10 tick, không choáng, không đổi pha.
- Hoạt ảnh là đòn thường mạnh nhất của từng người, thêm một vệt cong và rung nhẹ (theo cài đặt rung).
- Hiển thị: nấc trên ô Đỡ (vòng rỗng thành thoi đặc); cửa mở thì ô Đánh và ô Đỡ thành góc vuông có mũi chỉ, và nhãn "Phản đòn!" cạnh nhân vật có vạch vơi. Thanh ẩn: chỉ còn nhãn.
- Tiếng: `riposte_step` cao dần theo nấc, `riposte_ready`, `riposte_hit`, đều có phụ đề.

## 4. Số liệu theo mức

| | Nhẹ nhàng | Vừa sức | Thử thách | Nghịch lý |
|---|---|---|---|---|
| Cửa né chậm (`window`) | 13 | 9 | 7 | 5 |
| Chậm (`ticks`) | 210 | 150 | 100 | 45 |
| Hồi (`cooldown`) | 720 | 900 | 1200 | 1500 |
| Tốc độ địch / trùm (%) | 25 / 50 | 30 / 55 | 35 / 68 | 55 / 80 |
| Báo trước (`threat`) | 30 | 24 | 20 | 16 |
| Số lần đỡ (`need`) | 3 | 3 | 3 | 5 |
| Cửa phản đòn | 45 | 45 | 45 | 45 |
| Hệ số sát thương (`mult`) | 2,2 | 2 | 1,8 | 2 |

Thử thách và Nghịch lý đã siết hai lần sau khi đo. Trong phòng `room.a1.xs_xe_sach` (vừa đánh trùm vừa giữ xe) mức Nghịch lý, bot giỏi vẫn thắng nhiều hơn trước rõ rệt: 53% lên khoảng 65–75%. Cần người chơi thật kết luận.

Bot chưa gom được chuỗi đỡ thường xuyên (0–2,5 lần phản mỗi trận), nên phép đo này **chưa nói được** phản đòn mạnh hay yếu.
