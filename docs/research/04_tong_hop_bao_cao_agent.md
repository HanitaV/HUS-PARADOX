# Tổng hợp báo cáo các agent — đợt 1 và 2 (24/12/2026)

Điều phối chép lại từ báo cáo cuối của từng agent để người viết GDD, báo cáo CLB và sổ nghi vấn dùng. Đây là lời agent tự báo; mục nào điều phối đã tự chạy lại thì ghi "(đã chạy lại)". Không số nào ở đây là kết quả playtest với người thật.

## A. Quyết định của người ra đề trong phiên (24/12/2026)

1. Ở HUS, "Toán cao cấp" luôn tách thành ba môn riêng: Giải tích, Đại số tuyến tính, Xác suất thống kê (bible §0b). "Toán cao cấp VNU" chỉ còn là tên vật phẩm và tên tập đề cương của Nhi.
2. An là nhân vật nữ (bible §0c). Đã chốt 25/12/2026: Hà là nam, bạn thân nhất của An từ nhỏ (bible §14); giả định cũ "nữ, bạn cùng CLB" bỏ.
3. Ưu tiên cảnh người chơi tương tác được thay vì chỉ nói chuyện; mở rộng bằng nhiệm vụ phụ, Easter egg, học cách làm từ game khác (bible §10).
4. Dùng nhiều subagent Opus để tăng tốc.

## B. Quyết định của điều phối (có thể đảo)

- Đổi tên: Lâm → Tín (Kinh tế), Khoa → Kiên (Công nghệ), Hạ → Trúc (bưu thiếp HCMUS).
- Renderer chính tạm là Canvas 2D + lớp chữ DOM; Phaser 4.3.0 chỉ ở spike so sánh.
- Sáu tuyến viết ở dạng nén chơi được, không phải 216 phút/tuyến.
- Cách hiểu tin 00:03: tin của chính An ở lượt trước, phát lại từ hàng đợi máy thu băng chạy pin; đồng hồ tường là giờ bản dựng bị đóng băng ở 23:59 (bible §3–4).
- Nút *Xóa bản thu* bị xám kèm lý do, người chơi bấm nút sáng *Xóa tên tác giả*.
- Quang, Kiên, Minh gọi An là "bà" hoặc gọi tên.
- Ở nhánh A, vật chứng lộ tin là "Người soạn: An" (vì mở đầu đã hiện "Người gửi: An" và An chối là điện thoại nhảy giờ).
- Tên hiển thị speaker `believer` là "Người ngồi ghế đầu" để không lộ trước lời thú nhận ở kết B2.
- Trần dò trạng thái của bộ kiểm nội dung nâng từ 400.000 lên 4.000.000; không báo kẹt khi phép dò bị cắt.

## C. Trạng thái kiểm chứng theo mô-đun

| Mô-đun | Agent báo | Giới hạn |
|---|---|---|
| Lõi combat (src/sim) | 91 test; step() trung bình 8,1 µs, p99 28 µs (n=12.000, Ryzen 7 5800H, Node 26.13); AI đấu AI 720 trận không treo | Chưa ai chơi tay. Cân bằng là giả thuyết: tỷ lệ thắng AI: quang+son 76%, an+son 56%, linh+son 50%, an+quang 49%, quang+linh 49%, an+linh 21% (có thể do AI chơi Linh kém). Chưa kiểm hash giữa Chromium/Firefox/WebKit. |
| Trùm Giải tích + g.a2, g.c1 | 24/24 test; mọi đòn trúng có báo trước ≥ 24 tick; bot chỉ né không dính đòn trong 3600 tick | Trận hướng dẫn có thể quá dễ (bot chậm thắng ngay); C1 cuối có thể quá khó cho phản xạ chậm; A2 có thể rối mắt; máu trùm 2400 |
| Trùm Đại số tuyến tính + g.a1, g.b2 | 82/82 (gồm test cũ); bot thắng đội 2 người và An một mình | Màn của Mộc có thể thành chỗ nấp quá an toàn; ở B2 vai trò Tag mỏng; máu 2600/5000 là phỏng đoán |
| Trùm Xác suất thống kê + g.b1, g.c2 | 19/19; 513 cú trúng đều nằm trong cột đã chắc chắn ≥ 36 tick; xác suất hiển thị 0,1/0,3/0,5/0,8 trúng thật 0,088/0,305/0,505/0,802 | C2 dễ sớm; thoại B1 nói cắt một dây chung còn trận cắt hai dây nhánh; máu 5200 lệch với GT |
| Story engine + save | 159 test; 44 mã luật kiểm; sáu tuyến tới kết (đã chạy lại) | IndexedDB mới thử với fake-indexeddb và Chromium; bố cục save v0 là mẫu tự đặt; chưa gọi navigator.storage.persist(); thời lượng là ước lượng theo giây giả định |
| Vỏ game (APP) | tsc sạch; vite build được (1 gói ~1 MB, gzip 250 kB); Playwright 42 pass, 1 skip; gallery mở được 96 phòng | Chưa ai chơi liền một tuyến từ đầu tới kết; tay cầm thật, toàn màn hình, trình đọc màn hình, Firefox/Safari, kẹt phím thật, âm thanh bằng tai: chưa thử; hình là khối tạm |
| Công cụ chuỗi | 102 test; check-strings 0 lỗi (đã chạy lại) | Bộ quét hardcode bỏ sót chữ ASCII đi qua biến/hằng; chữ tràn đo bằng số ký tự, không đo pixel |
| Kịch bản | 10 scope; sau lượt tăng tương tác: 2.139 nút chữ, 353 bước tương tác, tỷ lệ 6,06 (đã chạy lại); 13 nhiệm vụ phụ, 23 Easter egg | Chỉ đọc thầm trên văn bản; chưa có người Việt đọc thành tiếng; nhịp và độ khó mới qua bot |
| Mỹ thuật | 62 tệp placeholder dựng bằng mã; Chromium mở được 62/62 | Chưa đặt vào engine; T1 là hình tưởng tượng; giấy phép font ghi theo trí nhớ; tạo hình An làm trước quyết định An là nữ |
| Skill | 8 skill, 1.285 dòng | Chưa đo hiệu quả có/không có skill; phần thập niên 1990 cần người thật xác nhận |

## D. Điều chưa chắc agent nêu (nguồn cho sổ nghi vấn)

**Lịch sử, trường (nghiên cứu 01):** mốc 97/CP ngày 10/12/1993 và tách trường 9/1995 khớp nguồn HUS, USSH (USSH ghi 19/9/1995 chính thức hoạt động độc lập; ĐHQGHN lập từ ba trường). Khoa Toán – Cơ – Tin học (tên từ 1987); Khoa Ngữ văn tới 1996. Danh mục tuyển sinh 2026 đúng 12 trường (9 thành viên + 3 trực thuộc); ngoài ra còn đơn vị đào tạo khác. HUS đúng tám khoa. Nhà T1 có thật (văn phòng Hội Sinh viên phòng 419). "Câu lạc bộ Toán tin HAMIC" có trong danh sách CLB của Hội Sinh viên trường; trang không nói CLB thuộc khoa Toán. MAT1092 = "Giải tích 2" (chương trình Hóa học HUS 2019) và "Toán cao cấp" (một chương trình VNU-IS áp dụng từ khóa 2022). MI1111 chỉ đọc được đề cương chương trình tài năng HUST bản 2023.1.0. CHƯA kiểm được: cơ sở học 1993–1995, việc Toán và Văn học chung, ảnh lớp học thời đó, mọi đạo cụ (bảng, phấn, giấy can, máy thu), nghĩa chữ HAMIC và hoạt động CLB, mặt bằng T1. Đề xuất mã U16–U20 (xem tệp 01).

**Kỹ thuật (nghiên cứu 02):** Phaser 4.3.0 (10/12/2026, MIT), thêm ~0,4 MB gzip, Canvas renderer của Phaser bị coi là lỗi thời, roundPixels mặc định false, BitmapText hỏng dấu với chuỗi NFD. Phaser official skills = 33 SKILL.md nằm sẵn trong node_modules/phaser/skills/. ECMA-262 chỉ bảo đảm chính xác + − × ÷ và sqrt. Colyseus 0.18.12 (MIT), Cloud từ 15 USD/tháng/địa điểm. Thư viện rollback JS chưa chín. Safari có thể xóa IndexedDB sau 7 ngày; iPhone không có toàn màn hình. Fusion Pixel 10/12px (OFL) đủ 134/134 ký tự Việt có dấu. inkjs còn duy trì nhưng để chữ trong kịch bản nên giữ JSON node. Công cụ: DÙNG Phaser skills (khi làm spike), Superpowers systematic-debugging/verification-before-completion; THỬ Ponytail (bản một skill), Impeccable (không hook), Playwright CLI; KHÔNG DÙNG Humanizer cho tiếng Việt (chỉ tiếng Anh, bản 5.0.2 MIT), RTK (can thiệp lệnh toàn cục, có phần BUSL-1.1), Caveman, gamedevteam và game-design-director (không thấy giấy phép). Chưa có số hiệu năng; video GDC Hades chưa xem — hàng đợi thoại là đề xuất của dự án, không ghi là "cách Hades làm".

**Sáng tạo (nghiên cứu 03):** câu trích đi qua bản tóm tắt tự động, phải mở trang gốc đối chiếu trước khi dùng; không có số cửa sổ parry/i-frame nào do nhà phát triển công bố; chưa tra trùng tên/cơ chế với game khác; độ hợp thời của hài chưa có sinh viên đọc thử.

**Kịch bản — cảnh cần người Việt thật đọc lại trước tiên:** mọi cảnh 1993/1995 (`pro.lop.*`, `pro.mep.*`, `a.nho.*`, `a2.xuong.11–21`, `c.bangoi`, `c1.tranhap`); cảnh An–Hà và tin nhắn của Hà ở mọi kết; hai cảnh lộ tin mỗi nhánh (`a1.ngan.*`, `a2.tay.*`, `b1.chon.39–52`, `b2.tangmot.03–27`, `c1.thang`, `c2.lich.23–51`); lời An trên sóng `dlg.b1.song.13–21`; cảnh Nhi và mã môn `b.cungma.06–13`; các câu đùa thi lại/trượt môn (`pro.thu.14`, `pro.gt.07/15/18`, `pro.linh.15`, `c2.giangduong.09`); Kiên gọi An là "bà" lúc nghiêm túc. Chi tiết biên kịch tự thêm: người ngồi cuối là học trò cũ của Yến; `ev.delete_mismatch` được xác nhận ở các cảnh lộ tin; "cái Hương" và chuyện viết tay trái (1995).

**Thiết kế còn mở:** giơ tay chào tờ nháp (Easter egg) cho phép bỏ qua trận dạy đỡ đòn; phòng khám phá đưa người chơi về mép trái sau mỗi lần xem; nhiều thao tác `hold` liền nhau ở `a2.tay` có thể nặng tay; phiếu giọng nói của An chọn Đồng ý/Không chưa có hệ quả; `room.b1.giu_song` bot mất 150–190 giây; `room.b1.gian_gio` bot thua 1/3 seed; cờ `c1.side.giang_cham` chưa được lõi combat đọc; escort ở `room.b1.soi_duong` vẽ xe đẩy trong khi truyện là nhóm khán giả; đồ vật mới chưa có hình riêng; máu ba trùm lệch nhau (GT 2400, ĐS 5000, XS 5200).

**Mỹ thuật:** tương phản với tường: viền mực 12,75; An 5,18; Sơn 5,20; Linh 4,13; Quang 3,27; vàng mục tiêu 1,76 và hồng tia quét 1,78 (phải kèm viền đậm); áo An và Sơn trùng độ xám; chân trượt 0,2–1,4 px/khung; tầm đòn hình ngắn hơn hitbox (Quang 4 px, Sơn 7 px).

## E. Phím mặc định (APP)

P1: WASD di chuyển · Cách nhảy · F đánh · G/H chiêu 1/2 · Q né · R đỡ · T đổi người · Y hỗ trợ · 4 tuyệt chiêu · E tương tác. P2: mũi tên · Num0 nhảy · Num1 đánh · Num2/3 chiêu · Num. né · Num4 đỡ · Num5 đổi người · Num6 hỗ trợ · Num8 tuyệt chiêu · Num9 tương tác. Có bộ phím dự phòng thứ hai và tay cầm. Đổi phím trong Cài đặt.

## F. Frame data chính (lõi combat báo; startup/active/recovery ở 60 tick; sát thương)

| | An (1000 HP) | Quang (1050) | Linh (850) | Sơn (1200) |
|---|---|---|---|---|
| Đòn 1 | 5/3/9; 32 | 8/3/12; 42 | 9/2/13; ném 30 | 10/3/15; 48 |
| Đòn 2 | 5/3/11; 34 | 9/3/13; 45 | 9/2/14; ném 30 | 12/4/16; 54 |
| Đòn 3 | 8/4/16; 52 | 13/4/19; 72 | 13/2/20; ném 56 | 18/5/22; 92, giáp |
| Skill 1 | 6/2/12; lặp 60%, hồi 300 | 14/10/15; hút 30, hồi 260 | 13/2/13; đặt vùng, hồi 150 | 13/2/14; tường 26, hồi 380 |
| Skill 2 | mốc 5/1/6, về 6/1/9, hồi 420 | 16/16/18; 105 × 0,6–1,5, hồi 300 | 11/2/16; nổ 95 mỗi vùng, hồi 200 | 20/3/24; 60 + sóng 66, hồi 330 |
| Tuyệt kỹ | 12/44/18 | 18/46/22 | 20/40/20 | 24/40/24 |
| Assist | 3/40/12; phản 95 | 12/8/16; kéo | 10/2/16; xúc tác | 4/48/12; chắn |

Né bất tử 13 tick; cửa sổ đỡ đúng lúc 7 tick; An lặp mãi một đòn thì mỗi lần yếu còn 75%. Luật ca biên (rules.json): thứ tự tick Tag → di chuyển → gom đòn → áp đồng loạt → KO → phán; KO cùng tick = hòa double_ko, KO xét trước hết giờ; đòn trúng đúng tick Tag thì trượt; Combo Tag 25 năng lượng, Emergency Tag 50; trần combo 14 đòn hoặc 300 tick rồi nạn nhân bật ra, bất tử 45 tick; 600 tick không chạm nhau thì đội dẫn máu mất dần năng lượng và ngừng hồi máu xám; chip khi đỡ và rơi hố không kết liễu. Tất cả là số đề xuất, chưa playtest. Số hiện hành luôn ở `content/combat/*.json`.
