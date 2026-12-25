# Âm thanh

Trạng thái: **đề xuất**. Máy đã đo, chưa ai nghe bằng tai người.

Mọi tiếng và nhạc đều tổng hợp bằng Web Audio từ dữ liệu. Không có tệp thu, không dùng dịch vụ ngoài, không có giọng người, không có tiếng của Hà.

| Tệp | Việc |
|---|---|
| `content/audio/sfx.json` | bản vá: `patches` (sim, tín hiệu, giao diện), `materials` + `story` (cue cảnh truyện) |
| `content/audio/music.json` | nhạc cụ, 11 cảnh nhạc, bảng `themes` nối bối cảnh với cảnh nhạc |
| `src/audio/patch.ts` | kiểu bản vá, kiểm hợp lệ, dựng nút Web Audio |
| `src/audio/score.ts` | phần tất định của nhạc: dữ liệu → nốt |
| `src/audio/music.ts`, `mixer.ts`, `audio.ts` | lên lịch nhạc, bàn trộn, `AudioEngine` cho vỏ game |
| `src/audio/demo.html` | trang thử nghe, chỉ chạy với `npx vite`: `/src/audio/demo.html` |

## Tám tín hiệu nguy hiểm

Phép thử đo trên âm đã dựng và bắt mỗi cặp khác nhau ít nhất hai trong ba: cao độ (≥ 1,25 lần), độ dài (≥ 1,3 lần), đường bao (số nhát hoặc dạng gõ / giữ / dâng).
Tín hiệu kêu ngay tick mà sim phát `telegraph`; nhát cuối của mọi tín hiệu bắt đầu trước 0,35 giây, vì báo trước ngắn nhất là 24 tick (0,4 giây).

| Cue | Nghe như | Vì sao |
|---|---|---|
| `sig.strike` | một tiếng gõ bút khô, tầm giữa | đòn thường: ngắn nhất, một nhát, không ngân |
| `sig.unblockable` | hai tiếng rè trầm, thô | trầm + rè + hai nhát: trái hẳn tiếng ngân cao của đòn đỡ được |
| `sig.parryable` | một tiếng chuông cao, trong, ngân nửa giây | cao + sạch + một nhát ngân: mời đỡ đúng lúc |
| `sig.zone` | tiếng xì dâng dần | vùng kéo dài: dâng lên chứ không gõ, chỉ có hơi |
| `sig.certain` | ba tiếng gắt đều tăm tắp | đều = không còn may rủi; ba nhát, vuông, chói |
| `sig.probable` | xúc xắc gỗ lách cách, thưa dần | nhịp và cao độ không đều = chưa chắc trúng |
| `sig.safe` | hai nốt êm đi lên, vào mềm | không có cạnh sắc: chỗ nghỉ |
| `sig.objective` | hai hồi chuông điện ngắn | như chuông báo giờ: gọi về chỗ phải giữ |

Khi có tín hiệu: nhạc lùi còn 35%, tín hiệu không bị cướp giọng, không bị lệch cao độ.

## Trận và giao diện

| Cue (`cue.sim.*` hoặc tên gọi thẳng) | Nghe như | Vì sao |
|---|---|---|
| `ui.move` | đầu bút chạm giấy | nhẹ vì nghe rất nhiều |
| `ui.confirm` | bấm bút bi hai nấc | đồ trên bàn học |
| `ui.back` | tờ giấy đặt xuống | đi lùi |
| `ui.denied` | hai tiếng tạch đục | không được |
| `ui.type` | hạt phấn rất nhỏ | chữ chạy, phải gần như không nghe |
| `ui.match` | hai nốt chuông nhỏ khớp quãng năm | ghép đúng |
| `ui.stamp` | dấu gỗ nện xuống giấy | nặng, có giấy bên dưới |
| `ui.paper` | giấy lật | sột soạt |
| `hit_light` | thước gõ vào vở, gọn | nhẹ, tắt ngay |
| `hit_heavy` | bàn gỗ bị nện, có đáy trầm | gấp gần ba lần độ to của đòn nhẹ và dài hơn |
| `hit_object` | gõ vào hộp gỗ rỗng | khác thịt: có tiếng rỗng |
| `block` | bìa cứng chặn lại, đục | đỡ thường: bí, không ngân |
| `blocked_shot` | vật nhỏ bật khỏi bìa | cùng họ với đỡ, nhẹ hơn |
| `parry` | keng! thước thép va thước thép | phần thưởng: sáng, ngân dài nhất trong nhóm va chạm |
| `guard_break` | bìa cứng gãy rồi giấy rơi | vỡ thế: gãy + tụt cao độ |
| `guard_up` | vở giơ lên | rất khẽ |
| `dodge` | vạt áo lướt qua | chỉ có hơi, không va chạm |
| `dash` | hơi lướt dài hơn né | cùng họ với né |
| `perfect_dodge` | hơi lướt rồi một nốt kính cao | né sát nút có thưởng |
| `swing_light` | thước vụt gió | nền, không che tín hiệu |
| `swing_heavy` | vật nặng vụt gió | trầm và dài hơn vung nhẹ |
| `throw` | ném phấn | vụt ngắn, cao |
| `jump` | đế giày bật khỏi gạch | nhẹ |
| `land` | đế giày chạm gạch | đục |
| `ko` | người đổ, băng từ trượt chậm lại | gục = băng mất tốc độ |
| `tag` | hai bước chân đổi chỗ, nốt nhảy lên | đổi người: trao tay, đi lên |
| `tag_emergency` | giật xuống rồi bật mạnh lên | đổi thoát hiểm: gấp và nặng hơn đổi thường |
| `assist` | gõ cửa một tiếng rồi quãng ba | có người bước vào |
| `ultimate` | băng tua dồn lên cao rồi bung | dồn lực |
| `reaction` | hai nốt chồng rồi cùng trượt lên | hai hiệu ứng cộng hưởng |
| `phase` | tiếng trầm rền dưới sàn | trùm đổi thế |
| `objective` | nốt ngắn đi lên | tiến độ mục tiêu |
| `interact` | công tắc tường | gạt một nấc |
| `pickup` | nhấc đồ khỏi bàn, nốt lên | được thêm |
| `drop` | đặt đồ xuống | đục, thấp |
| `denied` | tiếng tạch, không ăn | chưa dùng được |
| `anchor_set` | ghim bấm vào gỗ | cắm mốc |
| `anchor_recall` | băng tua ngược ngắn | giật về mốc cũ |
| `anchor_lost` | ghim rơi, nốt tụt | mốc mất |
| `armor` | lớp vỏ kim loại đanh lại | giáp |
| `axis_shift` | trục gỗ xoay kèn kẹt | trục tọa độ là đồ vật có ma sát |
| `beam` | máy quét rít liền | đều và mảnh |
| `bell` | chuông trường | một tiếng, ngân dài |
| `break` | gỗ và nhựa vỡ | đồ vật hỏng |
| `cart_block` | bánh xe khựng, thùng dồn | xe vướng |
| `catalyst` | dung dịch sôi lên | bọt = nhiều nốt sin vuốt lên |
| `charge` | cuộn dây nạp điện | tích lực |
| `combo_break` | dây chun bật ra | thoát chuỗi |
| `counter` | thước thép rồi cú đáp | phản đòn: kim loại trước, lực sau |
| `detonate_cast` | ngòi cháy xì rồi tách | sắp nổ |
| `echo` | cùng một tiếng gõ, lặp nhỏ dần | tiếng vọng |
| `explode` | nổ trầm, bụi phấn rơi | to nhất |
| `fall_pit` | nốt tụt dài | rơi |
| `glass` | ống nghiệm vỡ, mảnh văng | kính: rất cao, nhiều mảnh |
| `hold_on` | phấn khoanh một vòng | bắt đầu giữ |
| `knock` | hộp gỗ bị đá văng | đồ vật bật đi |
| `layer` | giấy can kéo ngang, không gian đục lại | sang lớp bên kia |
| `lock` | chốt vào ổ | khớp |
| `platform_off` | bậc sụp, mảnh lăn | mất chỗ đứng: đi xuống |
| `platform_on` | bậc trượt vào, chắc lại | có chỗ đứng: đi lên rồi chốt |
| `pull` | hơi bị hút ngược | dâng rồi cắt |
| `quake` | nền nứt, đá lạo xạo | nặng hơn rung nền |
| `rumble` | nền rung | chỉ có trầm |
| `stance` | chân dậm, thước dựng | đổi thế |
| `trap` | lò xo sập | kim loại + chốt |
| `wall_up` | đá trồi lên, nghiến | nặng, đi lên rồi dừng |
| `wave` | hai tiếng trống trường | đợt mới |
| `zone_place` | phấn quệt một vệt tròn | vùng lan ra |
| `zone_shift` | vệt phấn kéo sang bên | vùng dời chỗ |
| `power_down` | mất điện: tiếng ù tụt xuống đáy | bản dựng sập |
| `ds_axis` | trục lớn xoay kèn kẹt | trầm hơn axis_shift |
| `ds_phase` | chồng quãng năm bung ra hai phía | mô-típ đối xứng của môn |
| `ds_restore` | phòng giãn ra | hai nốt tách rồi về chỗ |
| `ds_right` | khớp đúng: chốt và quãng năm | đúng |
| `ds_squeeze` | tường ép, các nốt dồn vào nhau | bẹp lại: hai nốt trượt về giữa |
| `ds_wrong` | chốt trượt, hai nốt lệch nửa cung | sai: phách rung khó chịu |
| `gt_tap` | đầu thước gõ nền | giữ nhịp |
| `gt_split` | một nốt tách đôi | khoảng bị chia |
| `gt_ink` | mực nhỏ giọt rồi loang | giọt + hơi ẩm |
| `gt_tear` | giấy rách toạc | xé: lạo xạo tăng tốc |
| `gt_phase` | đường cong gầm, trượt lên không dứt | glissando của môn |
| `gt_break` | đường cong gãy: trượt lên rồi đứt | hết liên tục |
| `gt_ruler` | thước đặt cạch xuống | gỗ dẹt, nảy một lần |
| `gt_step_hold` | bậc đanh lại | gõ chắc + nốt đứng yên |
| `gt_step_cross` | một bước qua bậc | bước chân |
| `gt_step_fade` | bậc tan thành bụi phấn | mòn dần |
| `gt_stuck` | đế giày dính mực | khựng |
| `xs_chair` | ghế kéo lê trên gạch | ma sát rung |
| `xs_copies` | một nốt nhân thành nhiều, lệch nhau | các bản sao |
| `xs_cut` | dây nguồn đứt, tiếng ù tụt | cắt |
| `xs_mean` | nhiều nốt dồn về một cao độ | trung bình |
| `xs_merge` | các nốt lệch nhập làm một | ngược với xs_copies |
| `xs_missed_beat` | ba tiếng gõ, chỗ thứ tư để trống | dấu hiệu của trùm: hụt nhịp |
| `xs_open` | nắp bật, nốt sáng | lộ sơ hở: mời đánh |
| `xs_pulse` | nguồn đập hai nhịp | như biến áp |
| `xs_recount` | bộ đếm cơ quay về không | lách cách chậm dần |
| `xs_regrow` | dây bò ra, điện lên lại | mọc lại |
| `xs_seat` | ghế gập mở, một nốt | ghế vắng được tính |
| `xs_tap` | đốt tay gõ mặt bàn | khô, thấp hơn gõ bút |

## Cue của cảnh truyện

Nhiều cue dùng chung một chất liệu: cùng giấy can thì cùng một thứ giấy.

| Chất liệu | Nghe như | Cue (`cue.*`) |
|---|---|---|
| `im` | không có tiếng gì, nhạc lùi xuống | `a2.tay_xuyen` |
| `mat_tieng` | tụt điện rồi im hẳn | `c.den_tat`, `pro.mat_tieng` |
| `tat_den` | công tắc, rồi yên | `c2.tat_den` |
| `kim_dung` | hai nhịp kim giây rồi thôi | `pro.kim_dung` |
| `kim_nhich` | kim nhích một nấc | `a1.kim_giay`, `a2.kim_giay`, `c1.kim_nhich` |
| `len_cot` | cót đồng hồ, bánh cóc | `b.len_cot` |
| `cua_khep` | cửa khép nặng | `a2.cua_khep`, `b1.cua_sap`, `b2.cua_sap` |
| `cua_mo` | bản lề khẽ | `pro.cua_mo` |
| `cua_dap` | bản lề rít, cánh cửa đập | `c2.cua_sap`, `pro.cua_bat` |
| `go_cua` | gõ cửa ba tiếng | `a2.go_cua`, `b.go_deu` |
| `go_cua_hai_lan` | ba tiếng gõ, nghỉ, ba tiếng gõ | `b.go_cua` |
| `go_lech` | ba tiếng gõ, tiếng giữa muộn | `b.go_lech` |
| `go_hut` | gõ đều, hụt một nhịp | `a1.go_hut` |
| `go_ban` | hai tiếng gõ bàn | `b.go_moc` |
| `tuong_rong` | gõ tường nghe rỗng | `a1.tuong_rong` |
| `bua` | búa đóng đinh | `c2.dong_dinh` |
| `dau_go` | dấu gỗ nện xuống giấy | `a2.dong_dau` |
| `do_vach` | vách ngăn đổ | `a2.tuong_do` |
| `ngan_keo` | ngăn kéo trượt rồi sập | `a1.ngan_sap` |
| `o_khoa` | ổ khóa nhả | `a1.o_khoa`, `b1.khe_khoa` |
| `ro_le` | rơ-le nhảy lách cách | `b.ro_le`, `b2.chuyen_mach` |
| `tach` | một tiếng tách | `c.bang_nhay` |
| `bat_den` | tách, rồi đèn ù | `b.den_tu`, `b1.len_song` |
| `den_nhay` | đèn tuýp nháy rồi ù đều | `b1.den_dinh`, `c.den_sang`, `pro.den_tuyp` |
| `den_tat_dan` | từng dãy đèn tắt | `b2.san_khau_tat` |
| `cau_dao` | cầu dao đóng, điện dâng | `pro.cau_dao` |
| `khoi_dong` | máy lên lại: quạt và một tiếng bíp | `pro.khoi_dong` |
| `sap_lai` | sập nguồn, rồi máy chạy lại | `a.sap_lai`, `a1.sap_lai`, `a2.sap_lai` |
| `tut_dan` | động cơ chậm dần rồi dừng | `b1.pin_het`, `b2.xoa_xong` |
| `ru_may` | máy phát rú lên rồi đều | `b1.kim_cong_suat` |
| `quat` | quạt ù ù | `a2.quat_say`, `b.quat_tan`, `pro.quat_may` |
| `gio` | gió lùa | `c.gio_lua` |
| `bang_quay` | băng quay, trục lách cách | `a.may_thu_quay`, `b.may_thu_tach`, `b.bang_quay` |
| `bang_tua` | băng tua ngược rồi dừng | `b.bang_tua`, `b1.bang_tua`, `b2.bang_tua`, `c.bang_tua`, `c1.bang_tua`, `c2.bang_tua` |
| `bang_truot` | hai băng trượt lên nhau, rung phách | `b.hai_bang_keo` |
| `nhieu` | nhiễu ngắn | `b1.loa_tu_keu`, `pro.xuyen_qua` |
| `lop_dong` | phòng xôn xao: ghế bàn rung, băng rè dâng (không có tiếng người) | `b.cuoi_truoc`, `pro.cuoi_truoc` |
| `bang_meo` | băng kéo chậm, méo (không có tiếng người) | `pro.cuoi_cham` |
| `hoi_bang` | hơi băng phập phồng (không có tiếng người) | `b.tieng_tho` |
| `bang_vong` | băng rè vọng qua hành lang (không có tiếng người) | `b.doc_bai` |
| `dien_thoai` | điện thoại rung trên bàn | `b.dien_thoai`, `b1.dien_thoai`, `b2.dien_thoai`, `pro.tin_den` |
| `tin_don` | rung dồn dập | `pro.tin_don` |
| `bip` | một tiếng bíp | `pro.go_ten` |
| `tit_lien` | bảng điểm tít liên tục | `a.bang_diem` |
| `tit_ngat` | tít ngắt giữa chừng | `a.bang_tat` |
| `so_lat` | bộ đếm lật số | `b2.bang_dem`, `c.so_dem` |
| `quet` | máy quét rít dài | `a.may_quet_bat`, `pro.tia_quet` |
| `quet_dut` | tiếng rít đứt ngang | `pro.tia_dut` |
| `may_in` | máy in, từng nhịp nặng | `a2.may_in` |
| `in_giay` | máy thu nhả giấy lách cách | `c1.may_in`, `c2.may_in` |
| `photo` | đèn trượt qua mặt kính | `a2.photo` |
| `u_deu` | đèn phơi ù | `a.den_phoi`, `a2.den_phoi` |
| `con_lan` | trục lăn chậm rồi dừng | `a2.con_lan` |
| `lan` | bánh xe lăn trên sàn | `a1.banh_xe`, `b2.robot_ra`, `pro.ghe_lan` |
| `lan_dung` | bánh xe khựng lại | `pro.ghe_dung` |
| `oc_lan` | ốc nhỏ nảy rồi lăn | `c1.oc_roi` |
| `ghe` | ghế kéo trên gạch | `a1.keo_ghe`, `b1.xo_ghe`, `b2.tieng_ghe` |
| `chan_xa` | chân xuống cầu thang, xa dần | `a1.chan_cau_thang`, `a2.chan_cau_thang`, `b2.chan_cau_thang` |
| `chan_vong` | bước chân và tiếng vọng chậm nửa nhịp | `pro.chan_vong` |
| `dem_bac` | mười ba bước trên bậc thang | `b2.dem_bac` |
| `chan_len_xuong` | chân lên rồi chân xuống | `pro.dem_bac` |
| `xe_dap` | chuông xe đạp | `pro.xe_dap` |
| `xe_dap_xa` | líp xe lách cách, xa dần | `pro.dat_xe` |
| `nuoc_giot` | giọt nước | `b.nuoc_giot`, `pro.nho_giot` |
| `rot_nuoc` | rót nước, cốc đầy dần | `pro.rot_tra` |
| `giay` | giấy can sột soạt | `a.giay_can`, `c.giay_truot`, `pro.giay_dung_day`, `pro.giay_can` |
| `giay_lat` | giấy lật nhanh nhiều tờ | `pro.vao_ban_dung` |
| `giay_xe` | giấy tự xé đôi, rồi lại xé | `a1.giay_chia` |
| `giay_gap` | gấp giấy, miết nếp | `pro.gap_giay` |
| `giay_gap_don` | gập liên hồi, mỗi lần một nhanh | `pro.giay_chia_doi` |
| `giay_vut` | gập giấy rồi vút đi | `pro.may_bay_giay` |
| `giay_rut` | giấy rút vào tường | `pro.giay_rut` |
| `giay_vo` | mép giấy giòn vỡ | `a2.giay_vun` |
| `boc_giay` | lớp giấy bong ra | `a1.boc_giay`, `b.lop_bong` |
| `tam_giay` | tấm giấy lớn bung ra | `a1.tam_man`, `a2.xe_giay` |
| `but_chi` | một nét chì | `a.but_chi` |
| `but_do` | bút gạch mạnh từng nhát | `a.but_do` |
| `but_dung` | ngòi bút dừng | `pro.muc_dong` |
| `phan` | phấn viết chậm, đều | `c1.phan_viet` |
| `phan_roi` | bụi phấn rơi | `c.phan_roi` |
| `xoa_bang` | giẻ miết trên bảng | `pro.xoa_bang` |
| `cao` | móng cạo sơn khô | `a.cao_son` |
| `dao` | lưỡi dao chạy hết bàn cắt | `a.dao_cat`, `a1.dao_cat` |
| `choi` | chổi mềm quét kính | `a2.quet_vun` |
| `ran_tran` | dầm gỗ răng rắc | `pro.tran_ken` |
| `keo_day` | dây quét trên sàn | `pro.vac_nguon` |
| `rut_day` | rút dây mic: tách, rồi kênh trống | `a1.rut_day`, `a2.rut_day`, `b1.bang_het`, `b2.rut_day` |
| `tu_do` | cuộn màn rồi tạch | `c2.man_tat` |

Năm cue có phụ đề là tiếng người (lớp cười, cười kéo chậm, thở, đọc bài) **cố ý không giả giọng**: chỉ có bàn ghế, băng rè, hơi băng. Phụ đề mang phần nghĩa.

## Nhạc

| Cảnh | Bối cảnh | Ý |
|---|---|---|
| `hamic` | HAMIC | ấm, chậm, câu 23:59 ở đầu |
| `t1` | T1 đêm | đèn tuýp ù, nốt lẻ |
| `luu_tru` | lưu trữ | giấy quét, nốt gõ thưa |
| `duong_truyen` | đường truyền | tín hiệu hỏi bên trái, đáp bên phải |
| `bo_dem` | bộ nhớ đệm | mảnh vỡ của câu 23:59 trên thang toàn cung |
| `lop_1993` | lớp 1993 | giai điệu trên nền băng chao |
| `lop_1995` | 1995 (phòng in, buổi chia tay) | cùng giai điệu, hòa âm khác, ô nhịp cuối để trống như dòng trống |
| `trum_gt` | trùm Giải tích | trượt liền, mỗi lần đi nửa quãng còn lại, không chạm đích |
| `trum_ds` | trùm Đại số tuyến tính | chồng quãng bằng nhau, đối xứng qua một trục |
| `trum_xs` | trùm Xác suất thống kê | nốt rơi theo phân phối chuẩn có seed, phách thứ tư luôn hụt |
| `ket` | màn kết | câu 23:59 trở về nguyên dạng rồi về chủ âm |

- **Lớp:** `base` luôn chơi; `tension` khi có địch hoặc trong 6 giây sau giao tranh; `phase2` khi trùm đổi pha.
- **Máu dưới 35%:** nhạc tối lại (lọc thông thấp).
- **Câu 23:59:** bậc 2-3-5-9. Mỗi vòng lặp đổi đúng một chi tiết so với vòng trước, không lệch quá hai bậc hoặc nửa phách.

## Trộn

Tiếng động, tín hiệu, nhạc → giảm chói → nén → mono → chặn đỉnh ở 0,97. Tiếng động tối đa 48 nguồn cùng lúc; hết chỗ thì cắt âm kém quan trọng nhất.

## Thêm một cue

1. Cue truyện: tìm chất liệu có sẵn, thêm một dòng trong `story`. Thiếu mới thêm vào `materials`.
2. Cue sim: thêm một mục cùng tên (bỏ `cue.sim.`) vào `patches`.
3. Lớp cho gỗ, kính, kim loại: `noise` dài khoảng 0,01 giây qua `res` (`[Hz, Q, độ lớn]`). Giấy và phấn: `crackle` qua `filter`. Hơi: `noise` với `a` dài.
4. Độ dài tối đa: tín hiệu 0,6 giây, sim và giao diện 1,6 giây, truyện 4 giây.
5. Thêm phụ đề, chạy `npx vitest run tests/audio`, rồi nghe trên trang thử.

ID chưa khai vẫn kêu (tiếng công tắc) và cảnh báo trong console.

## Giới hạn

- Chưa ai nghe. Phép thử chỉ biết các âm khác nhau trên số, không biết chúng hay, dễ chịu hay đúng chất liệu. Trang thử có bài đoán tín hiệu 24 lượt.
- Âm tổng hợp thô hơn âm thu, rõ nhất ở giấy, nước và ghế kéo.
- Độ to được cân bằng một thước đo đơn giản, không phải chuẩn LUFS.
- Bộ dựng âm trong `tests/audio/soft-context.ts` là mô hình gần đúng. `await measure()` trên trang thử đo lại bằng trình duyệt thật.
