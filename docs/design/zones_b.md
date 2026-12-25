# Khu rộng nhánh Đường truyền (b, b1, b2)

Dữ liệu: `content/zones/chunks.signal.json` (49 mảnh), `b.json`, `b1.json`, `b2.json`. Chữ: `locales/vi/content/zones.json`, key `zone.b.*`, `zone.b1.*`, `zone.b2.*`.

## Ba tiểu cảnh và cơ chế

| Tiền tố | Nơi | Cơ chế | Trạng thái |
|---|---|---|---|
| `may_` | Phòng máy đường truyền | `hazard.luoi_rung`: sàn lưới rung theo nhịp sóng. Đèn trên lưới sáng dần rồi lưới mới rung, nên không cần nghe vẫn đoán được nhịp. Cửa sập quay tay (`gates`) | Lưới rung: mới có vị trí. Cửa sập: chạy được |
| `gian_` | Hậu trường, giàn anten | `hazard.quat_gio_len`, `_trai`, `_phai`: gió nâng hoặc đẩy người. Dải giấy buộc lồng quạt chỉ hướng và nhịp bật | Mới có vị trí |
| `ham_` | Hầm cáp dưới T1 | `prop.ong_cap`: hai miệng ống trong một ô là một cặp, trượt nhanh từ miệng này sang miệng kia; Bốn Bánh chui được. Cửa ngăn quay tay (`ham_van_ngan`) | Ống: mới có vị trí. Cửa ngăn: chạy được |

Mọi mảnh đi qua được khi cơ chế chưa chạy. Khi viết mã, gió và lưới rung chỉ được giúp hoặc làm chậm, không được là cách duy nhất để qua. Mảnh chỉ có một miệng `ong_cap` dùng nó làm cảnh vật. Năm ID trên chưa có hình riêng trong `src/render/props.ts`, hiện vẽ bằng khối mặc định.

Mỗi tiểu cảnh có một mảnh nghỉ không địch (`may_im`, `gian_im`, `ham_im`). Hố trên đường chính rộng tối đa 42 px, bậc bắt buộc cao tối đa 36 px.

## Sơ đồ

`[ ]` cửa truyện, `( )` ô nối cố định, `<a-b>` số ô nối ghép theo seed.

```
zone.b.duong_truyen   (D1 → D2, nhánh b không có trùm)
entry <0-1> [bo_noi] (luoi_rung) [tim_tho] [hai_bang] <0-1> [tach_ma] [hanh_lang] exit
              │                              │                              └ <2-3> lối tắt
              └ <1> shop <0-1> bí mật        └ <1> [phong_may] <0-1> [sau_cua] bí mật

zone.b1.gian_anten    (sau trùm ĐS → trùm GT)
entry (chan_gian) <0-1> [gian] <0-1> [chon] (gio_ngang) [ban_nhap] <0-1> exit
  │                       └ <1> shop <0-1> bí mật           └ <2-3> lối tắt
  └ <1> [hau_truong] <0-1> [soi_duong] bí mật

zone.b1.san_anten     (sau trùm GT → trùm XS cuối)
entry (quat_doi) <0-1> [giu_song] (dam_cheo) <0-1> [mot_goc] <1-2> exit
  └ <2-3> bí mật          └ <1> shop <0-1> bí mật     └ <2-3> lối tắt

zone.b2.ham_cap       (sau trùm XS → trùm GT)
entry (ong_truot) <0-1> [bo_dem] (gieng_cap) <0-1> [khuc_van] <1-2> exit
  │                       └ <1> shop <0-1> bí mật     └ <2-3> lối tắt
  └ <1> [ham_cap] <0-1> [banh_xe] bí mật

zone.b2.mang_chuyen   (sau trùm GT → trùm ĐS cuối)
entry (day_tu) <0-1> [co_lap] <1> [tang_mot] <0-1> [mach] <0-1> exit
  └ <2-3> bí mật        └ <1> shop <0-1> bí mật      └ <2-3> lối tắt
```

Trùm ĐS của B1 và trùm XS của B2 đến ngay sau D2, giữa D2 và chúng không có khu.

## Điểm mốc → truyện

Cờ mở cửa kế tiếp: `<scope>.khu.<id nút>`. Lớp nối truyện phải bật cờ này khi cảnh xong.

| Khu | Outcome | Vào nút | Phòng | Cảnh dừng trước |
|---|---|---|---|---|
| b.duong_truyen | `door.bo_noi` | `b.start` | `room.b.bo_noi` | `b.tho.01` |
| | `door.tim_tho` | `b.tho.01` | `room.b.tim_tho`, rồi cảnh phụ đề | `b.haibang.01` |
| | `door.hai_bang` | `b.haibang.01` | thao tác `ix.b.hai_bang`, `ix.b.so_dong_ho` | `b.may.01` |
| | `door.tach_ma` | `b.cungma.01` | `room.b.tach_ma` | `b.lop.01` |
| | `door.hanh_lang` | `b.lop.01` | `room.b.hanh_lang`, rồi cảnh Khôi | `b.tin.01` |
| | `exit.cuon_day` | `b.tin.01` | cảnh tin của Hà, rồi D2 | |
| | `door.phong_may` (phụ) | `b.may.01` | `room.b.phong_may` | `b.cungma.01` |
| | `door.sau_cua` (phụ, M-B-09) | `b.cua.01` | `room.b.sau_cua`, `room.b.sau_cua_doi` | `b.may.01` |
| b1.gian_anten | `door.gian` | `b1.gian.01` | `room.b1.gian_gio` hoặc `room.b1.gian_tin_hieu` | `b1.chon.01` |
| | `door.chon` | `b1.chon.01` | bốn món, hai khay; lộ `ev.msg_from_an` | `b1.giay.01` |
| | `door.ban_nhap` | `b1.giay.01` | ba lần gạch dòng | `b1.giay.12` |
| | `exit.trum` | `b1.giay.12` | `room.b1.ban_nhap` (GT) | `b1.song.01` |
| | `door.hau_truong` (phụ) | `b1.hau.01` | `room.b1.hau_truong` | `b1.gian.01` |
| | `door.soi_duong` (phụ, M-B1-08) | `b1.soi.01` | `room.b1.soi_duong` | `b1.hau.01` |
| b1.san_anten | `door.giu_song` | `b1.song.01` | `room.b1.giu_song` | `b1.anten.01` |
| | `door.mot_goc` | `b1.anten.01` | `ix.b1.chong_song` | `b1.anten.10` |
| | `exit.trum` | `b1.anten.10` | `room.b1.xs_cuoi` (XS cuối) | |
| b2.ham_cap | `door.bo_dem` | `b2.dem.01` | `room.b2.bo_dem_tat` hoặc `room.b2.bo_dem` | `b2.van.01` |
| | `door.khuc_van` | `b2.van.01` | `ix.b2.so_vach` | `b2.van.10` |
| | `exit.trum` | `b2.van.10` | `room.b2.van_xoay` (GT) | `b2.tach.01` |
| | `door.ham_cap` (phụ) | `b2.ham.01` | `room.b2.ham_cap` | `b2.dem.26` |
| | `door.banh_xe` (phụ, M-B2-08) | `b2.banh.01` | `room.b2.banh_xe` | `b2.ham.01` |
| b2.mang_chuyen | `door.co_lap` | `b2.tach.01` | `room.b2.co_lap` | `b2.tangmot.01` |
| | `door.tang_mot` | `b2.tangmot.01` | `room.b2.tieng_chan` hoặc `room.b2.tieng_chan_den` | `b2.mach.01` |
| | `door.mach` | `b2.mach.01` | bóng ba người trên tường | `b2.mach.09` |
| | `exit.trum` | `b2.mach.09` | `room.b2.mach_chuyen` (ĐS cuối) | |

### Khi nối vào truyện

- "Cảnh dừng trước" là nút không được chạy tiếp thẳng: tới đó thì trả người chơi về khu, bật cờ của cửa.
- Hầm cáp nay là nhánh phụ, nên trong `door.bo_dem` mạch phải đi thẳng vào `b2.dem.26`, không qua `b2.ham.01`.
- Trong phòng máy, hậu trường và hầm cáp, lựa chọn đi làm nhiệm vụ phụ hiện nhảy thẳng sang nhiệm vụ. Có thể giữ, hoặc đổi thành lời chỉ đường tới cửa ngoài khu. Dù cách nào, cửa phải biến mất khi xong (`b.side.tim_duy`, `b1.side.soi_duong`, `b2.side.banh_xe`).
- `door.shop` cần màn đổi đồ chung với các khu khác.
- Cờ khám phá (`hideFlag`) nên bật khi người chơi chọn rời phòng, để cửa không chặn họ xem nốt.

## Lý do để tới

Máy tự đặt biển chỉ hướng ở chỗ rẽ. Dấu hiệu bằng cảnh vật trong mảnh:

| Nhánh | Dấu hiệu trên đường chính | Tới để làm gì |
|---|---|---|
| Phòng máy, sáu cánh cửa | Kim bộ nối âm nhích ba cái, nghỉ, rồi ba cái (bản nhìn thấy của ba tiếng gõ) | Mở cửa cho Duy; sau này đổi phòng Tầng một ở B2 |
| Bí mật sau cái loa | Loa ở hốc bên cạnh, cáp chạy vào tường | Đồ hiếm |
| Quầy linh kiện, cuối băng giấy | Băng giấy máy in kéo dài trên sàn | Đổi đồ; lần theo giấy tới ngăn cuối |
| Hậu trường, bậc thang | Mặt sau biển sân khấu, cánh gà còn sáng | Xem ba cái quạt, hộp dự báo; soi đường cho khán giả |
| Kho biển sơn thử | Biển thử dựng sát lối | Đồ hiếm |
| Xe đẩy, nóc cột (hai khu B1) | Xe hậu cần; luồng gió dưới chân cột | Đổi đồ; leo bốn bậc lấy hai món |
| Đống ghế xếp | Biển thừa xếp dọc lối | Đồ hiếm trước bốn phút phát sóng |
| Dưới sàn T1, lối cụt | Chân cầu thang có bậc lệch | Tìm phiếu bảo hành, mang bánh thứ tư cho Bốn Bánh |
| Bó cáp năm cái tên | Cáp gom về một phía | Đồ hiếm |
| Kệ đồ nghề, hốc xô mực (hai khu B2) | Vệt mực dẫn khỏi dãy tủ | Đổi đồ; món Lam cất lại |
| Bảng đếm đã về 0 | Dãy tủ tắt đèn | Đồ hiếm; thấy việc thu hồi đã có kết quả |
| Lối tắt (cả năm khu) | Chốt cài nhìn thấy từ lối vào | Vòng sau về thẳng gần trùm |

Kim nhích, băng giấy, vệt mực, bậc lệch mới là mô tả; mảnh hiện đặt vật gần nghĩa nhất đã có hình (`prop.bo_noi_am`, `prop.to_nhap`, `prop.dau_day`). Không ô nào phát tiếng của Hà.
