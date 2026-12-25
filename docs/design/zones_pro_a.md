# Khu rộng: `pro`, `a1`, `a2`

Dữ liệu: `content/zones/{pro,a1,a2}.json`, `content/zones/chunks.{t1,hamic,print1995,cache}.json`. Chữ: key `zone.pro|a1|a2.*` trong `locales/vi/content/zones.json` (bộ kiểm chỉ nhận tiền tố `zone.` ở tệp này).
Quy ước: `[n]` = số ô nối trước nút. `→` đường chính. `└` nhánh tùy chọn. Cửa điểm mốc bật `<scope>.khu.<nút>` khi xong; nhiệm vụ phụ ẩn cửa bằng cờ `*.side.*` truyện đang có.

## 1. Chia chặng

| Scope | Chặng | Khu |
|---|---|---|
| pro | mở đầu → GT thử | `zone.pro.t1` |
| pro | sau GT thử → D1 | `zone.pro.hamic` (an toàn, không địch) |
| a1 | D2 → GT | **không có khu**: chỉ có một phòng (`room.a1.day_muc_luc`) nên giữ chuỗi `a1.start … a1.tin.19` như cũ |
| a1 | GT → XS | `zone.a1.gia_xoay` (dùng thư viện `archive`) |
| a1 | XS → ĐS cuối | `zone.a1.kho_song_song` |
| a2 | D2 → ĐS | **không có khu**: chỉ có cảnh phơi bản rồi trùm, giữ `a2.start … a2.phoi.32` |
| a2 | ĐS → XS | `zone.a2.xuong_in` |
| a2 | XS → GT cuối | `zone.a2.buong_say` |

## 2. Sơ đồ

```text
zone.pro.t1                                        chính 9–10 ô, nhánh 3–4
entry → t1_di → [1] chieu_nghi → [0–1] cho_loa → giu_vom → tieng_cuoi → nep_gap → EXIT (GT thử)
                 │                 │              │                      └[2–3] shortcut
                 │                 │              └[1] doi_nguoi ─[0–1] secret_sau_dam
                 │                 └[1] loi_sau ─[0–1] shop
                 └[1] tra_cho ─[0–1] secret_gam_ban

zone.pro.hamic                                     chính 6–7 ô, nhánh 3–4
entry → [2] nga_ba → [1–2] EXIT (ba ổ cắm, D1)
 │            ├[2–3] secret_sau_phong
 │            └[2–3] shortcut
 └[1] shop ─[0–1] secret_goc_ghe

zone.a1.gia_xoay                                   chính 7–9 ô, nhánh 3–4
entry → [1] gia_ben → [0–1] tam_phong → [0–1] tang_gia → gia_xoay → EXIT (XS)
             │               │                            └[2–3] shortcut
             │               └[2–3] secret_cuon_mau
             └[1] shop ─[0–1] secret_nhan_sach

zone.a1.kho_song_song                              chính 7–9 ô, nhánh 3–4
entry → [1] go_tuong → [1] kho_song_song → [0–1] ngan_240 → [0–1] EXIT (ĐS cuối)
             │               │                    └[2–3] shortcut
             │               └[1] shop ─[0–1] secret_ban_trung
             └[1] o_thua ─[0–1] secret_san_sau

zone.a2.xuong_in                                   chính 8–9 ô, nhánh 3–4
entry → [1] xuong_kham → [1] xuong_in → [1] gian_phoi → [0–1] EXIT (XS)
             │                │              └[2–3] shortcut
             │                └[2–3] secret_gac_giay
             └[1] shop ─[0–1] secret_khay_chu

zone.a2.buong_say                                  chính 7–8 ô, nhánh 3–5
entry → [2] buong_say → [1] muc_tren_tay → [0–1] EXIT (GT cuối)
 │            │               └[2–3] shortcut
 │            └[1] dong_bia ─[0–1] shop ─ secret_ban_hong
 └[1] phong_bi ─[0–1] secret_khe_cua
```

## 3. Điểm mốc → truyện

"Vào" = nút chạy khi mở cửa. "Về khu" = chỗ nối lại vào khu và bật cờ xong. Thứ tự đúng với `content/story`.

| Khu · nút | Phòng | Vào | Về khu sau |
|---|---|---|---|
| pro.t1 · `t1_di` | `room.pro.t1_di`, `t1_danh`, `t1_do`, `t1_ne` | `pro.t1.01` | thắng `t1_ne` (trước `pro.nghi.01`) |
| `chieu_nghi` | `room.pro.chieu_nghi` | `pro.nghi.01` | `leave` |
| `cho_loa` | `room.pro.cho_loa` + cảnh Linh (không phòng) | `pro.quang.01` | trước `pro.son.01` |
| `giu_vom` | `room.pro.giu_vom` | `pro.son.01` | trước `pro.doi.01` |
| `tieng_cuoi` | chỉ có cảnh và thao tác | `pro.thu.01` | sau `pro.mep.27` |
| `nep_gap` | `room.pro.nep_gap` / `nep_gap_it` | `pro.nep.01` | trước `pro.gt.01` |
| `exit` | `room.pro.gt` | `pro.gt.01` | sang `zone.pro.hamic` |
| `tra_cho` (phụ) | `room.pro.tra_cho`, `to_cuoi` | `pro.tracho.01` | `pro.tracho.13` hoặc `bo` |
| `loi_sau` (phụ) | `room.pro.loi_sau` | `pro.cuasau.01` | `pro.cuasau.13` hoặc `bo` |
| `doi_nguoi` (phụ) | `room.pro.doi_nguoi` | `pro.doi.02` | trước `pro.thu.01` |
| pro.hamic · `nga_ba` | `room.pro.nga_ba` | `pro.cau.01` | `leave` (trước `pro.cau.27`) |
| `exit` | `room.pro.cau_dao` | `pro.cau.27` | khóa D1 |
| a1.gia_xoay · `gia_ben` | `room.a1.gia_ben` | `a1.so.01` | sau `a1.so.33` (đã mở đúng ngăn) |
| `tam_phong` | chỉ có cảnh và thao tác | `a1.phong.01` | trước `a1.xe.01` |
| `tang_gia` | `room.a1.tang_gia` | `a1.xe.01` | `leave` |
| `gia_xoay` | `room.a1.gia_xoay` | `a1.xe.31y` | thắng (trước `a1.xe.11`) |
| `exit` | `room.a1.xs_xe_sach` | `a1.xe.11` | sang `zone.a1.kho_song_song` |
| a1.kho_song_song · `go_tuong` | chỉ có cảnh và thao tác | `a1.tuong.01` | trước `a1.kho.01` |
| `kho_song_song` | `room.a1.kho_song_song` | `a1.kho.01` | `a1.kho.07` |
| `ngan_240` | chỉ có cảnh và thao tác | `a1.ngan.01` | `a1.ngan.36` |
| `exit` | `room.a1.ds_cuoi` | `a1.chieu.01` | kết A1 |
| `o_thua` (phụ) | `room.a1.o_thua` | `a1.gap.01` nếu `a1.duong_chi`, không thì `a1.tuong.04` | `a1.gap.12` |
| a2.xuong_in · `xuong_kham` | `room.a2.xuong_kham` | `a2.xuong.01` | `leave` → `a2.xuong.08y` … trước `09` |
| `xuong_in` | `room.a2.xuong_in` | `a2.xuong.09` | `a2.xuong.22` |
| `gian_phoi` | `room.a2.gian_phoi` | `a2.ghep.01` | trước `a2.ghep.25` |
| `exit` | `room.a2.xs_ban_thu` | `a2.ghep.25` | bật `a2.khu.xs_ban_thu`, sang `zone.a2.buong_say` |
| a2.buong_say · `buong_say` | `room.a2.buong_say` | `a2.say.01` | `a2.say.13` |
| `muc_tren_tay` | chỉ có cảnh và thao tác | `a2.tay.01` | trước `a2.lan.01` |
| `exit` | `room.a2.gt_cuoi` | `a2.lan.01` | kết A2 |
| `phong_bi` (phụ) | chỉ có cảnh và thao tác | `a2.vun.01` | `a2.vun.14` hoặc chọn `di` |
| `dong_bia` (phụ) | `room.a2.dong_bia` | `a2.ban_doc.01` | `a2.ban_doc.12` |

Chỗ người nối truyện phải để ý:

- `pro.khu.co_ban`: bật khi có ít nhất một người được rủ; mở cửa `doi_nguoi`. Hợp đồng chỉ nhận một cờ nên không viết được "Quang hoặc Linh hoặc Sơn".
- `a2.khu.xs_ban_thu`: bật sau trùm XS; mảnh `say_*` chỉ xuất hiện khi cờ này bật.
- `chieu_nghi` không còn là cửa duy nhất vào `tra_cho` / `loi_sau`: bỏ `look.phong` / `look.cua_sau` trong phòng, hoặc giữ và dùng chung cờ `pro.side.*`.
- Lựa chọn rẽ nhiệm vụ phụ trong thoại (`a1.tuong.31`, `a2.say.32`) trùng việc với cửa `o_thua` / `dong_bia`: nên bỏ ở thoại.
- Bỏ qua `phong_bi` thì không thấy tờ can đã vỡ (`a2.vun.01–06`). Đó là cái giá của D2-A2, nên phát `a2.vun.02–06` khi vừa vào khu, cửa nhánh chỉ giữ phần nhặt vụn.
- Phòng khám phá mà truyện bắt đi qua (`chieu_nghi`, `nga_ba`, `gia_ben`, `tang_gia`, `xuong_kham`) nằm trên đường chính, không ở nhánh: đưa ra nhánh sẽ mất cảnh bắt buộc.

## 4. Lý do để tới từng nhánh

| Nhánh | Lý do | Có thể nghi vì thấy… |
|---|---|---|
| pro.t1 `tra_cho` → `secret_gam_ban` | trả nháp về đúng bàn; xong thì trận tia quét ở `nep_gap` nhẹ đi một vệt | giấy dồn về một phía ở ô nối; tờ nháp cuối cảnh nằm dưới gầm |
| pro.t1 `loi_sau` → `shop` | trả lời người hỏi cửa kéo hay đẩy, Khôi nhắc lại sau cầu dao; có chỗ đổi đồ | loa Quang chở về phía sân khấu |
| pro.t1 `doi_nguoi` → `secret_sau_dam` | tập đổi người trước trùm; thưởng nâng cấp | thanh dầm Sơn đỡ có hốc phía sau |
| pro.hamic `shop` → `secret_goc_ghe` | lần đổi đồ cuối trước D1 | ghế xếp thành bậc cao dần |
| pro.hamic `secret_sau_phong` | thưởng cho người chưa vội cắm điện | phông vải cuốn được trên đường tới |
| a1.gia_xoay `shop` → `secret_nhan_sach` | đổi đồ; chồng nhãn sai Minh bỏ lại | Minh đang chữa nhãn ở giá bên |
| a1.gia_xoay `secret_cuon_mau` | kho đồ dự trữ trước trận hai xe | Mộc cuộn mảng màu mang đi |
| a1.kho `o_thua` → `secret_san_sau` | gấp bản vẽ ra một ô mới, có lối ra sân sau | cửa con trên cùng của ô thừa |
| a1.kho `shop` → `secret_ban_trung` | đổi đồ; đồ nhóm Đại số tuyến tính trước ĐS cuối | hai bản sao giống nhau, một bản lệch |
| a2.xuong_in `shop` → `secret_khay_chu` | đổi đồ; khay chữ thợ xếp bỏ dở | trò soi chữ ngược ở bàn thợ in |
| a2.xuong_in `secret_gac_giay` | hai món ở tầng cao nhất | cuộn giấy chất ở ô nối |
| a2.buong_say `phong_bi` → `secret_khe_cua` | giúp Lam giữ lại vụn can, được nhắc ở kết | tiếng chổi; bàn tay sau khe cửa |
| a2.buong_say `dong_bia` → `shop` → `secret_ban_hong` | để lại dòng chỉ chỗ hỏi cho độc giả khóa sau; đổi đồ trước GT cuối | giấy hỏng rơi dọc đường tới bàn đóng bìa |
| mọi `shortcut` | rút về `entry` ở vòng sau, treo ở điểm mốc cuối khu | chốt cài thấy sẵn ở ô vào |

Dấu hiệu đang có thật trong máy: biển rẽ do `runtime.ts` tự đặt và cảnh ở điểm mốc cha. Dấu hiệu nằm **trong ô nối** chưa bảo đảm được vì `ZoneNode` không ép được mảnh cho ô nối (mục 7).

## 5. Mảnh và cơ chế địa hình

| Theme | Số mảnh | Cơ chế | Dạy → dùng → vặn | Mảnh nghỉ |
|---|---|---|---|---|
| `t1` | 21 | cầu thang bộ 21 px; đèn `hazard.t1.den_chap_chon`; cửa cuốn | `hanh_lang_den` → `cau_thang_doi`, `hanh_lang_toi` → `hai_tang` | `lop_mo_cua` |
| `hamic` | 18 | bàn ghế ghép bậc, phông cuốn bằng tay quay; không địch, không hazard | `ban_ghep` → `phong_cuon` → `gac_dung_cu` | cả thư viện |
| `print1995` | 26 | băng chuyền `hazard.print1995.bang_chuyen_phai/_trai`; rèm giấy cuốn | `bang_chuyen` → `bang_hai_ben` → `bang_nguoc`, `say_ray` | `kho_giay_cuon` |
| `cache` | 21 | kệ trượt (`gates` + tay quay hai phía); ngăn kéo `hazard.cache.ngan_keo` | `ke_truot` → `thap_ngan` → `ke_truot_doi` | `ngan_trong` |

Khi viết mã cho ba cơ chế `hazard.*`:

- Đèn: chu kỳ sáng/tối; lúc tối tia quét không thấy người đứng dưới, địch mặt đất cũng mất dấu. Chỗ sáng cạnh slot là chỗ đứng chờ.
- Băng chuyền: cộng vận tốc ngang cho mọi thứ đứng trên khối, cả địch. Tối đa dưới tốc độ đi bộ để vẫn đi ngược được.
- Ngăn kéo: slot đặt trên nền mỏng; ngăn thụt vào rồi thò ra. Phải báo trước. `vach_ngan_keo` luôn có sàn bên dưới nên hụt chân không mất đường; `khe_ho` thì có hố dưới nền, đi sàn vẫn qua được.

Hiện cả ba **đứng yên**: hình học đi được trọn vẹn khi chưa có mã.

Bối cảnh 1995 chỉ dùng tấm kẽm, bản thử, mẩu giấy, bánh con lăn; bảng rơi bỏ đèn pin, ghế nhựa, vé xe, cà phê 23:59 và tập đề cương VNU.

## 6. Kiểm (24/12/2026)

- `tools/check-zones.ts --seeds 200`: sáu khu đạt, ô rỗng 0%, ghép lại nhiều nhất 4 lần.
- Từng mảnh với mọi tập con lối mở (1026 tổ hợp): mọi cặp lối, cửa, đồ nhặt, tay quay tới được nhau, cả chiều về.
- Bot (mức Nhẹ nhàng, An + Sơn và An một mình, 10 seed): 10/10 tới lối ra ở cả sáu khu. Nhánh (4 seed): 119/120 trong 90 giây; lần còn lại (`secret_cuon_mau`, seed 3) tới nơi sau khoảng 93 giây.
- **Chưa đi tay.** Mật độ địch, nhịp căng–nghỉ và độ dễ lạc là giả thuyết.

## 7. Hợp đồng còn thiếu

- `ZoneNode.needFlag` chỉ nhận một cờ, không có "một trong nhiều".
- Không ép được mảnh hay cấm địch cho ô nối (`gapChunkIds`), nên không bảo đảm dấu hiệu trước ô bí mật, cũng không bảo đảm thứ tự dạy → dùng → vặn cơ chế.
- `ChunkSlot` không có `params` (hướng, chu kỳ, độ rộng). Hướng băng chuyền đang phải nằm trong tên tag.
- Không có danh sách hàng và giá cho `shop`.
- Bảng rơi không theo độ sâu; không gắn được thưởng riêng cho một ô bí mật.
