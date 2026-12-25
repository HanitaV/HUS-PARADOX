# Dụng cụ học đường — đặc tả chiêu cho lập trình viên

Dữ liệu: `content/combat/tools.json`. Chuỗi: `locales/vi/content/tools.json`. Chiêu `move.tool.*` **chưa có** trong `moves.json`.

**MỌI SỐ DƯỚI ĐÂY LÀ GIẢ THUYẾT CHỜ PLAYTEST.** Tick 60 Hz. `S/A/R` = startup / active / recovery. Hộp `[cách tâm theo hướng mặt, cách chân lên, rộng, cao]` như `moves.json`. ST = sát thương.

## Quy ước chung

- Hai ô. Hồi chiêu (`cooldownTicks`) tính riêng theo ô, đổi người không xóa.
- Dụng cụ dùng được bởi cả bốn nhân vật, không thay bộ chiêu gốc.
- Không dụng cụ nào tạo bất tử, không cho né tín hiệu `sig.*` miễn phí trừ chỗ ghi rõ.
- Đòn không nạp quá 6 năng lượng mỗi lần dùng.
- "Cộng hưởng" đề xuất: nâng cấp cùng `group` áp được lên đòn dụng cụ. Đây là đề xuất, cần hook trong `src/sim/ext/upgrades.ts`.

## Basic

| Chiêu | S/A/R | ST | Tầm / hình | Hiệu ứng | Cộng hưởng |
|---|---|---|---|---|---|
| `move.tool.thuoc_dai` | 10/4/16 | 40; đầu thước 70 | `[10,10,72,8]`, đầu = 16 px ngoài cùng | chọc xa, không hất | `up.day_keo_dai` (tầm ×1.25) |
| `move.tool.gie_lau` | 6/8/14 | 15 | `[-4,0,48,40]` | xóa đạn địch trong hộp; đẩy lùi nhẹ (kb 2,0) | `up.ao_mua`; `up.but_chi_hai_dau` (quét hai phía) |
| `move.tool.chuong_tay` | 14/2/18 | 0 | bán kính 110 | địch thường khựng 30 tick và quay về phía chuông; địch nặng khựng 12; trùm không | `up.tra_da` |
| `move.tool.phich_nuoc` | 18/2/16 | 8 mỗi 20 tick | màn hơi 64×44, đặt trước 24, tồn tại 180 | đứng trong màn: chắn tia quét, địch mất mục tiêu; địch trong màn chịu ST | `up.ao_mua` (thêm 60 tick) |

## Giải tích (`gt`)

| Chiêu | S/A/R | ST | Tầm / hình | Hiệu ứng | Cộng hưởng |
|---|---|---|---|---|---|
| `move.tool.hop_phan` | 12/2/10 | 10 mỗi 20 tick, +4 mỗi nhịp liên tiếp, trần 30 | vạch 80×6 trên sàn, 240 tick, tối đa 1 vạch | bẫy tích lũy: ở càng lâu càng đau; rời vạch thì reset | `up.thuoc_chia_khoang`, `up.chuong_het_tiet` |
| `move.tool.ghim_bam` | 8/9/10 | 3 × 16 | đạn thẳng 6 px/tick, bay 140 | địch nhẹ bị đóng sàn 45 tick (không chồng) | `up.but_chi_hai_dau`, `up.bai_sach` |
| `move.tool.com_pa` | 16/30/16 | 24 × 3 nhịp | cắm kim trước 30, bán kính 44, quét trọn vòng | kéo nhẹ về tâm; An/người dùng được tự do di chuyển sau S | `up.cuc_tay` |
| `move.tool.thuoc_cuon` | 14/10/14 | 30 | `[8,8,110,14]`, chỉ trúng địch đầu tiên | kéo địch về trước mặt 28 px, hitstun 30; địch nặng: người dùng bị kéo tới | `up.thuoc_chia_khoang`, `up.day_keo_dai` |

## Đại số tuyến tính (`ds`)

| Chiêu | S/A/R | ST | Tầm / hình | Hiệu ứng | Cộng hưởng |
|---|---|---|---|---|---|
| `move.tool.e_ke` | 3/12/18 | đạn dội giữ ST gốc ×1.2 | `[0,4,20,34]` | phản đạn lệch 90° (đang đứng: bay lên; trên không: bay ngang); đòn cận chiến không phản, không chặn | `up.kinh_doi_co_so` |
| `move.tool.giay_can` | 8/2/10 | 50% đòn gốc | tại chỗ đứng | lưu đòn thường gần nhất, bóng mờ đánh lại sau 45 tick; không có đòn thì không hồi chiêu | `up.giay_than`, `up.hai_be_lech_nhip` |
| `move.tool.kep_buom` | 12/6/14 | 20; 40% ST truyền sang | `[4,4,60,28]` rồi tìm địch thứ hai trong 90 px | nối hai địch 240 tick; một địch thì chỉ đánh dấu | `up.hai_be_lech_nhip` |
| `move.tool.ghe_nhua` | 14/2/12 | 25 khi dựng trúng | khối 24×26 trước 26 | nền một chiều và chắn đạn; 3 đòn hoặc 300 tick thì sập; tối đa 1 | `up.thoi_khoa_bieu` |

## Xác suất thống kê (`xs`)

| Chiêu | S/A/R | ST | Tầm / hình | Hiệu ứng | Cộng hưởng |
|---|---|---|---|---|---|
| `move.tool.den_pin` | 6/20/10 | 6 | nón `[6,6,100,24]` | đánh dấu 180 tick: đòn kế trúng +35% rồi mất dấu; lộ vật tái dựng sai | `up.phieu_trang` |
| `move.tool.tui_bi` | 10/2/12 | 12 mỗi viên | 6 viên lăn rải trong 100 px, 180 tick | giẫm phải thì trượt, khựng 24; vị trí lấy từ RNG theo seed của sim | `up.nhip_go_hut`, `up.hop_phieu` |
| `move.tool.but_bam` | 5/3/8 | 14; nổ 80 | đạn 8 px/tick, bay 120 | ba dấu trên cùng địch (trong 240 tick) thì nổ, xóa dấu | `up.nhip_go_hut`, `up.ve_xe_42` |
| `move.tool.bang_trong` | 4/24/16 (thu); phát 8/6/14 | ST đòn thu ×1.0 | cửa thu `[0,0,30,36]` | bấm lần 1: nuốt đạn/đòn trúng cửa thu; lần 2: phát trả dạng đạn thẳng. Hồi chiêu tính sau khi phát; thu hụt hồi 120 | `up.hop_phieu`, `up.phieu_trang` |

## Cần cơ chế mới trong sim

Bẫy trên sàn (phấn, bi), nền tạm có máu (ghế), xóa/phản đạn (giẻ, ê-ke), phát lại đòn (giấy can, băng), liên kết hai địch (kẹp), đánh dấu (đèn pin, bút bấm), mất mục tiêu (phích). `bang_trong` dùng `cooldownTicks` cho lần thu.
