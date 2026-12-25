# Khu rộng nhánh Lớp học (`c`, `c1`, `c2`)

Dữ liệu: `content/zones/{c,c1,c2}.json`, `chunks.class1993.json` (25 mảnh), `chunks.farewell1995.json` (23 mảnh). Chuỗi: `locales/vi/content/zones.json`, key `zone.c.*`, `zone.c1.*`, `zone.c2.*`.
Ký hiệu: `[ ]` điểm mốc, `( )` ô không có cửa truyện, `··` ô nối ghép theo seed, `?` nhánh tùy chọn.

## Quy tắc bố cục: không ai bị bỏ lại

- Mỗi mảnh có hai lối. **Lối dưới** đi hết từ trái sang phải và tới mọi cửa bằng bước cao nhất 24 px. Mọi hố đều có cầu bậc thấp bắc qua, dài hơn nhảy thẳng. **Lối trên** cần nhảy tới 42 px và là nơi để đồ.
- Lối dọc do máy đặt bậc leo cách nhau khoảng 39 px. Hai mảnh cầu thang và các mảnh đường về có thêm bậc phụ ở giữa, mỗi bước còn khoảng 20 px, trừ bước cuối lên ô trên (39 px). Các mảnh có lối lên khác vẫn dùng bậc leo mặc định của máy.
- **Đường về** (`c1`, `c2`): ngay từ điểm mốc đầu tiên của mỗi khu sau D2 có nhánh `hien_day → ghe_cho → shortcut`. Ba ô ép đúng mảnh, không có địch, không cần cờ truyện. Mở chốt một lần thì giữ qua vòng lặp.

## Cơ chế địa hình (chờ mã)

| Theme | Slot | Ý định |
|---|---|---|
| `class1993` | hazard `hazard.class1993.hang_den.1`, `.2`, `.3` (x 90, 240, 390) | Ba hàng đèn tắt lần lượt theo nhịp. Hàng nào tắt thì phần ô dưới nó tối. Mảnh thiếu một hàng nghĩa là hàng ấy hỏng, tối hẳn. |
| `class1993` | hazard `hazard.class1993.vung_toi` | Chỗ chỉ thấy khi đứng gần (đề xuất 70 px): địch, đồ, mép hố. Tín hiệu báo đòn vẫn phải thấy trong tối. |
| `farewell1995` | hazard `hazard.farewell1995.ghe_gap` (x giữa, y mặt nền) | Nền nằm đúng vị trí này là hàng ghế gập. Ghế chỉ hạ khi người đi sau đã tới chỗ đợi. Đi một mình thì đứng yên ở chỗ đợi một lúc, ghế cũng hạ. |
| `farewell1995` | prop `prop.c.cho_doi` | Chỗ đợi người đi sau. |

Khi chưa có mã, ghế gập là nền thường và đèn chỉ là vật đứng yên. Khu vẫn đi hết được. Không ghế gập nào nằm trên lối dưới.

ID vật mới cần dáng vẽ và màu: `hazard.class1993.hang_den.1|2|3`, `hazard.class1993.vung_toi`, `hazard.farewell1995.ghe_gap`, `prop.c.cho_doi`, `prop.c.xe_dap`, `prop.c.phich_nuoc`, `prop.c.may_thu_pin`, `prop.c.day_bam`, `prop.c.re_cay`. Các vật khác dùng dáng đã có.

Mảnh gắn cờ: `chunk.class1993.re_moc` hiện sau `c.side.re_cay`, `chunk.farewell1995.dong_chep_du` hiện sau `c1.side.giang_cham`. Đó là hệ quả nhỏ của hai nhiệm vụ phụ.

## `zone.c.lop_hoc`: Lớp học tháng 12/1993 (class1993, từ D1 tới D2)

Đường chính 8–10 ô.

```
(vào) ·· [nen_dau] [giu_nen] ·· [lop_1993] ·· [hanh_lang_thu] [ba_hang_den] [exit.d2]
                      |                              |               |
                      ··                             ··              ·· ··
                   (hiên xe đạp)                  [che_re]?       (cửa ngách)
                      ··                             ··
                    [shop]                       (sau chậu cây)
```

| Điểm mốc | Phòng | Nút truyện vào | Mở khi |
|---|---|---|---|
| `nen_dau` | `room.c.nen_dau` | `c.start` | luôn mở |
| `giu_nen` | `room.c.giu_nen` | `c.vao.46` | xong `nen_dau` |
| `lop_1993` | `room.c.lop_1993` | `c.bangoi.01` | xong `giu_nen` |
| `hanh_lang_thu` | `room.c.hanh_lang_thu` | `c.banve.01` | xong `lop_1993` |
| `ba_hang_den` | `room.c.ba_hang_den` | `c.den.01` | xong `hanh_lang_thu` |
| `exit` (`exit.d2`) | cảnh D2, không có phòng | `c.d2.01` | xong `ba_hang_den` |
| `che_re` ? | `room.c.che_re` (M-C-06) | `c.vach.05` | xong `hanh_lang_thu` |

Cảnh giữa hai phòng (`c.vao.16`–`45`, tức chỗ nhảy cóc) chạy liền sau phòng đứng trước, rồi mới trả người chơi về khu.

`c.vach.04` hiện là lựa chọn "đợi" hoặc "nạy". Khi có khu, vào cửa `che_re` là "đợi". Nếu đi thẳng tới `ba_hang_den` mà chưa có `c.side.re_cay` thì phát `c.vach.09` tới `c.vach.17` trước ("nạy").

**Lý do để tới**
- Hiên xe đạp: đồ, và ba chiếc xe An thấy qua cửa sổ trong `lop_1993`. Dẫn tới hàng nước.
- `che_re`: M-C-06. Dấu hiệu là biển rẽ trên đường chính và rễ non ở mảnh `san_la`. Sau đó rễ mọc thành lối ở các ô khác.
- Sau chậu cây: đồ hiếm.
- Cửa ngách: chết ở cuối khu không phải đi lại cả dãy.

## `zone.c1.bac_cau`: Bắc bảng làm cầu (class1993, từ D2 tới XS)

Đường chính 6–8 ô.

```
(vào) ·· [thao_bang] ·· ·· [exit → XS]
  |        |      |
  ·· ··    ··     (hiên có dây) (chỗ ngồi nghỉ) (lối về)
(gầm bàn) [giu_dong]? ·· [shop]
```

| Điểm mốc | Phòng | Nút truyện vào | Mở khi |
|---|---|---|---|
| `thao_bang` | `room.c1.thao_bang` | `c1.start` | luôn mở |
| `giu_dong` ? | `room.c1.giu_dong` (M-C1-07) | `c1.cham.01` | xong `thao_bang` |
| `exit` | `room.c1.xs_dem_nguoi` | `c1.cau.14` | xong `thao_bang` |

Cửa `giu_dong` thay cho lựa chọn `c1.cau.28`. Đi thẳng tới cửa ra là "đi luôn".

**Lý do để tới**
- Gầm bàn cuối: đồ hiếm, rẽ ngay ở cửa vào.
- `giu_dong`: M-C1-07. Sau đó ở khu sau có mảnh "dòng chép đủ".
- Lối về: ai trong lớp muốn về thì về được, trước khi làm bất cứ việc gì.

## `zone.c1.nguoc_dong`: Ngược đoàn người (farewell1995, từ XS tới ĐS)

Đường chính 7–9 ô. Bối cảnh là hành lang 1995 sau cánh cửa cũ.

```
(vào) ·· [hanh_lang_co] ·· [cau_thang] ·· [giay_nhap] ·· [exit → ĐS]
              |                |              |
        (hiên có dây)         ·· ··           ··
        (chỗ ngồi nghỉ)    (góc khuất)    (ghế cuối hàng) ·· [shop]
           (lối về)
```

| Điểm mốc | Phòng | Nút truyện vào | Mở khi |
|---|---|---|---|
| `hanh_lang_co` | `room.c1.hanh_lang_co` | `c1.thieumot.01` | luôn mở |
| `cau_thang` | `room.c1.cau_thang` | `c1.thang.01` | xong `hanh_lang_co` |
| `giay_nhap` | `room.c1.giay_nhap` | `c1.nhap.01` | xong `cau_thang` |
| `exit` | `room.c1.ds_mot_cach` | `c1.nhap.17` | xong `giay_nhap` |

**Lý do để tới**
- Góc khuất cầu thang: đồ hiếm, nhắc tới bậc thừa trong `cau_thang`.
- Ghế cuối hàng: đồ hiếm ở chỗ của người ngồi cuối, chỗ nhìn được cả giảng đường. Dẫn tới bàn nước.

Sau ĐS chỉ còn một phòng (`khong_nhay_thay`) trước GT cuối nên đoạn ấy giữ là chuỗi phòng, không dựng khu.

## `zone.c2.ba_lop`: Ba lớp thiếu người (class1993, từ GT tới ĐS)

Đường chính 7–10 ô. Từ D2 tới GT không có phòng nào ngoài trùm nên không dựng khu.

```
(vào) ·· [lich_truc] ·· [vang_giu_cua] ·· [vang_chep_bang] ·· [vang_nguoi_hoi] [exit → ĐS]
              |               |                                     |
        (hiên có dây)         ··                                   ·· ··
        (chỗ ngồi nghỉ)  (miếng bìa chèn cửa)                  (hình phấn)
           (lối về)           ·· [shop]
```

| Điểm mốc | Phòng | Nút truyện vào | Mở khi |
|---|---|---|---|
| `lich_truc` | chỉ có cảnh (M-C2-02) | `c2.lich.01` | luôn mở |
| `vang_giu_cua` | `room.c2.vang_giu_cua` | `c2.baban.01` | xong `lich_truc` |
| `vang_chep_bang` | `room.c2.vang_chep_bang` | `c2.baban.16` | xong `vang_giu_cua` |
| `vang_nguoi_hoi` | `room.c2.vang_nguoi_hoi` | `c2.baban.20` | xong `vang_chep_bang` |
| `exit` | `room.c2.ds_ba_ban` | `c2.quyve.01` | xong `vang_nguoi_hoi` |

`lich_truc` là điểm mốc duy nhất không có phòng. Nó đứng ở đây vì hai chứng cứ bắt buộc (`ev.msg_from_an`, `ev.ha_left_by_choice`) nằm trong cảnh ấy.

**Lý do để tới**
- Miếng bìa chèn cửa và hình phấn: đồ hiếm, nhắc tới hai người đã về sớm.
- Lối về: người hết ca có đường ra không địch.

## `zone.c2.phieu_trang`: Những tờ phiếu trắng (farewell1995, từ ĐS tới XS cuối)

Đường chính 7–9 ô.

```
(vào) ·· [hom_phieu] ·· [nhat_phieu] ·· [giang_duong] ·· [exit → XS cuối]
              |              |                |
        (hiên có dây)        ··               ··
        (chỗ ngồi nghỉ)  (ô thông gió)    [giu_cho]? ·· (cuối hàng ba)
           (lối về)          ·· [shop]
```

| Điểm mốc | Phòng | Nút truyện vào | Mở khi |
|---|---|---|---|
| `hom_phieu` | `room.c2.hom_phieu` | `c2.phieu.01` | luôn mở |
| `nhat_phieu` | `room.c2.nhat_phieu` | `c2.phieu.26` | xong `hom_phieu` |
| `giang_duong` | `room.c2.giang_duong` | `c2.giangduong.01` | xong `nhat_phieu` |
| `giu_cho` ? | `room.c2.giu_cho` (M-C2-07) | `c2.vo.07` | xong `nhat_phieu` |
| `exit` | `room.c2.xs_cuoi` | `c2.giangduong.13` | xong `giang_duong` |

`c2.vo.10` hiện quay về `c2.giangduong.18`. Khi vào từ cửa khu thì phải trả về khu.

**Lý do để tới**
- Ô thông gió: nơi dải băng giấy của nhóm Đường truyền thòng xuống. Có đồ hiếm, dẫn tới bàn nước.
- `giu_cho`: M-C2-07. Dấu hiệu là biển rẽ và quyển vở trên ghế trong `giang_duong`.
- Cuối hàng ba: đồ hiếm sau khi canh ghế.

## Phòng khám phá nằm trên đường chính

`lop_1993`, `ba_hang_den`, `cau_thang`, `nhat_phieu`, `giang_duong` là phòng khám phá nhưng chứa chứng cứ hoặc việc bắt buộc, nên không để ở nhánh tùy chọn. `room.c1.tuan_sau` là phần kết sau trùm cuối, không thuộc khu nào.

## Việc còn lại để chơi được

1. Khai năm RoomSpec trong `content/rooms/zones.json`, mỗi phòng có `zone`, `titleKey` = `zone.<…>.title` và đủ `outcomes`:

| zone | outcomes |
|---|---|
| `zone.c.lop_hoc` | `door.nen_dau` `door.giu_nen` `door.lop_1993` `door.hanh_lang_thu` `door.ba_hang_den` `exit.d2` `door.shop` `door.che_re` |
| `zone.c1.bac_cau` | `door.thao_bang` `exit.trum` `door.giu_dong` `door.shop` |
| `zone.c1.nguoc_dong` | `door.hanh_lang_co` `door.cau_thang` `door.giay_nhap` `exit.trum` `door.shop` |
| `zone.c2.ba_lop` | `door.lich_truc` `door.vang_giu_cua` `door.vang_chep_bang` `door.vang_nguoi_hoi` `exit.trum` `door.shop` |
| `zone.c2.phieu_trang` | `door.hom_phieu` `door.nhat_phieu` `door.giang_duong` `exit.trum` `door.shop` `door.giu_cho` |

2. Nối cửa vào đồ thị truyện. Khi xong một cửa thì đặt cờ `<scope>.khu.<id nút>`, chưa có nút truyện nào đặt các cờ này.
3. Viết mã cho hai cơ chế và vẽ các vật `prop.c.*`.
