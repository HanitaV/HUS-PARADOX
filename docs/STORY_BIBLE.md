# HUS: PARADOX — Story bible (bản làm việc v4-draft)

Tài liệu nội bộ cho người viết. Mọi nhân vật, nhóm học, sổ tay, băng thu và sự cố đều **hư cấu**. Nguồn đề bài: `HUS_PARADOX_All_in_One.md` (giữ nguyên, không sửa). Khi bible khác đề bài §2–3 thì đề bài thắng.

## 0. Một câu chủ đề và ba điều cắt

**Chủ đề.** Một khoảng trống do người khác chủ ý để lại không phải lỗi cần điền. Người hỏi có quyền quyết định câu hỏi của mình đi đâu.

**Cắt.** (1) Vai ác là người của Nhà Khép, một tổ chức giả tưởng. Họ không gây ra lỗi nào của An. PARADOX chỉ làm đúng điều An dạy nó. (2) Không "cứu Hà": Hà không mất tích, Hà bỏ đi và vẫn tự hành động. (3) Không có kết thúc đúng: sáu kết đều có cái được và cái giá thật.

## 0b. Ba môn tách riêng (yêu cầu đã chốt của người ra đề, nhắc lại 24/12/2026)

Trong thế giới game, ở HUS **không có môn nào tên "Toán cao cấp"**. Đấy là ba môn độc lập: **Giải tích**, **Đại số tuyến tính**, **Xác suất thống kê** — ba trùm riêng, ba thế giới riêng, ba bộ quái riêng. Ngoại lệ duy nhất là **trùm cuối `boss.tcc`** (dưới đây). Cụm "Toán cao cấp VNU" chỉ còn là tên một vật phẩm và là tên trên tập đề cương Nhi (Trường Quốc tế) cầm. Nhân vật HUS không gọi chung ba môn là "toán cao cấp"; nếu người trường khác gọi vậy thì người HUS sửa lại thành tên từng môn. Đây là quy ước của truyện, không phải khẳng định về chương trình đào tạo thật của bất kỳ trường nào.

> **Đổi ngày 25/12/2026 (người ra đề): thêm trùm cuối Toán Cao Cấp gộp cả ba môn. Đã dựng cùng ngày** (`boss.tcc`; thiết kế `docs/design/trum_cuoi_toan_cao_cap.md`, luật truyện ở §19). Ba trùm môn học giữ nguyên, chỉ không còn là trận cuối. Trong game phải luôn nói rõ: đây là tên gộp của ba môn, ở HUS không có môn tên thế.

## 0c. An là nhân vật nữ (người ra đề chốt 24/12/2026)

An là **nữ sinh viên**. Tạo hình, chân dung, hoạt cảnh và lời thoại theo đó. Bạn thân có thể gọi An là "bà" (Quang, Kiên, Minh) hoặc gọi tên; không ai gọi An là "ông". Lời kể ưu tiên gọi tên "An"; khi cần đại từ thì "cô ấy" hoặc "bạn ấy". Mọi chỉ dẫn cũ kiểu "không dùng đại từ giới tính cho An" hết hiệu lực. Hà là **nam** (§14). Hà và An là bạn thân nhất, lớn lên cùng nhau từ nhỏ tới đại học, như hình với bóng; không lãng mạn hóa, truyện không gọi tên tình cảm và không tuyến nào kết thành đôi.

## 1. Đổi tên để tránh trùng (so với đề bài)

| Đề bài | Bible | Lý do |
|---|---|---|
| Lâm (ĐH Kinh tế) | **Tín** (`tin`) | Trùng âm với Lam (Môi trường) |
| Khoa (ĐH Công nghệ) | **Kiên** (`kien`) | "Khoa" lẫn với danh từ khoa trong mọi câu thoại |
| Hạ (Tự nhiên SG, bưu thiếp) | **Trúc** (`truc`) | Lẫn với Hà |

Các tên khác giữ nguyên. speakerId đầy đủ ở `content/characters/voices.json`.

## 2. Thế giới vận hành thế nào

- **Hiện tại là năm 2067** (§15), giả tưởng nhẹ. Cảnh 1993 và 1995 cách hiện tại hơn bảy mươi năm; người hiện tại chỉ biết chuyện ấy qua sổ, băng và lời kể.
- **PARADOX** là kho đề của HAMIC do An dựng phần kỹ thuật. Nó số hóa lời giải và bản thu các buổi chữa đề rồi tạo **bản dựng**: một buổi học được tái hiện để người đến sau "ngồi lại" trong đó. An đi vào bản dựng như đi vào ký ức tái dựng: thao tác được trong cảnh, không sửa được chuyện đã xảy ra.
- Trong kho có **cuốn sổ hai lớp giấy can** của Lộc và Miên (1993–1995, tới 2067 đã hơn bảy mươi tuổi), Thư mang từ bên Nhân văn sang để số hóa. Lớp trên được chuyền tay. Lớp dưới chỉ mở khi người viết cho phép. Trang cuối có **một dòng để trống** theo yêu cầu của Lộc.
- PARADOX coi dòng trống là lỗi cần điền. Nó thử mọi câu có thể có, chấm điểm từng bản, bắt lớp học làm lại. Lời giải hoàn hảo nhất là lời giải không còn người đặt câu hỏi. Quái và ba trùm là ba kiểu "điền trống" của nó: Giải tích tiến sát một đáp án hoàn hảo, Đại số tuyến tính quy mọi người về một cách biểu diễn, Xác suất thống kê chỉ nghe những người còn ở lại.
- Nhóm học liên trường (12 trường, truyện mượn danh sách tuyển sinh đại học 2026 của ĐHQGHN cho năm 2067) đang kết nối để tổng duyệt buổi ra mắt lúc nửa đêm. Khi cầu dao bật, họ đang ở rải rác trong bản dựng, mỗi người dở một việc. **Không ai bị máy nhốt** (§14.1): vòng lặp tự hết khi băng qua 00:03, và nó còn lặp vì chính An bật lại. Họ là người thật đang ở trong, có thể từ chối An.
- **Hà không ở trong bản dựng.** Hà đã rút dây mic, bước ra khỏi vùng thu. Hà chỉ xuất hiện qua tin nhắn riêng, đồ vật và việc Hà tự làm bên ngoài. Không ai "tìm thấy" Hà.

## 3. Chuyện An đã làm (thật, trong truyện)

1. **Chiều.** Buổi chữa đề ở phòng HAMIC, có mic thu. An hứa với Hà buổi này dành chỗ cho lời giải dở. Hà lên bảng với một lời giải chưa ra đáp số và hỏi một câu. Hà chỉ đồng ý cho dùng bài của mình **trong phòng hôm ấy**. → `permissions["rec.ha"] = room_only`.
2. **Tối.** Sợ demo chậm, An tải cả thư mục vào PARADOX rồi bật lọc "chỉ giữ lời giải ra đáp số". Lời giải của Hà bị loại khỏi phần hiển thị. Giọng Hà vẫn nằm trong bản thu. Bộ nối âm của Kiên bỏ khoảng lặng, nên tiếng cười của lớp (cười chuyện khác) bị dồn lên trước lời người kể.
3. **Tối muộn.** Hà nhắn: "Xóa hộ tớ bản thu nhé". Trên bảng điều khiển, nút *Xóa bản thu* bị xám kèm lý do "đang được bản demo dùng — phải gỡ khỏi demo trước". Nút *Xóa tên tác giả* sáng. **Người chơi bấm nút sáng** trong lúc học thao tác đầu tiên. Hai việc ấy khác nhau.
4. **23:59.** An chạy bản dựng. Vì "xóa tên tác giả" gỡ mọi tham chiếu tới người đó, **Hà biến mất khỏi danh sách nhóm học**. Đây là hệ quả việc An làm.
5. **00:03 — nhiều lượt trước, người chơi không chơi.** Hà quay lại phòng lấy đồ, thấy lời giải không tên của mình trên màn hình và nghe giọng mình. Hà chỉ đèn mic: "Cậu xóa cái gì rồi?" — "Tên cậu." Hà rút dây. "Tớ bảo xóa đoạn thu." Hà đi xuống tầng một và ra về. Đây là việc **Hà tự chọn**. Bản thu kết thúc ở tiếng rút dây và tiếng chân xuống cầu thang.
6. Xấu hổ, An soạn "**Đừng xuống tầng một**" đẩy vào hàng đợi của máy thu rồi **khởi động lại bản dựng** về 23:59, và còn bật lại nhiều lượt trước lượt đầu của người chơi (§14.1). Tầng một là nơi bản dựng sẽ dựng lại cảnh Hà tự bước ra. An không muốn ai thấy cảnh ấy, kể cả chính mình.

## 4. Quy tắc thời gian (trả lời tin 00:03)

- **Đồng hồ treo tường** là giờ của bản dựng. An đã đóng băng nó ở 23:59, phút cuối trước khi Hà biết.
- **Máy thu băng chạy pin** (đồ cổ còn chạy, đi kèm cuốn sổ, không dùng điện lưới của bản dựng) chạy tiếp. Số đếm băng của nó là "đồng hồ pin". Mỗi lần bản dựng khởi động lại, băng tua về 23:59 rồi chạy tới. Khi băng chạm 00:03 thì **hết dữ liệu**: đó là lúc mic bị rút. Sau điểm ấy bản dựng chỉ còn cách bịa.
- Toàn bộ một lượt chơi nằm trong **bốn phút băng** 23:59 → 00:03, giãn ra bằng thời gian tính toán của bản dựng.
- Tin "Đừng xuống tầng một" mang dấu giờ 00:03 của máy thu, phát lại ở đầu lượt kế tiếp khi đồng hồ tường còn chỉ 23:59. Trông như tin từ tương lai. Thật ra là tin từ **nhiều lượt trước**, của **chính An**.
- **Hai mốc khác nhau, không được nhập làm một.** 23:59: Hà mất tên khỏi danh sách (do An). 00:03: Hà tự rút dây và rời phòng (do Hà). An bám vào mốc đầu vì nó sửa được bằng kỹ thuật. Mốc sau thì chỉ có thể tôn trọng.
- **Tử trận** = bản dựng sập, An khởi động lại. Máy thu pin giữ nhật ký, chứng cứ, quyết định D1/D2 (lý do diegetic cho việc chết không mở lại ngã rẽ).
- Hà không chết, không bị nuốt. Mọi cảnh có ghế trống của Hà phải có một dấu hiệu Hà đang sống và hành động ở ngoài (tin nhắn mới, "đang nhập…", hóa đơn, dây mic mới).

### Bảng ai biết gì (đầu lượt người chơi)

| Dữ kiện (evidence ID) | An | Thư | Kiên | Khôi | Người chơi |
|---|---|---|---|---|---|
| `ev.delete_mismatch` Hà xin xóa bản thu, An xóa tên | biết, tự coi là "gần như nhau" | chưa | chưa | chưa | đã tự tay bấm, chưa hiểu |
| `ev.laugh_before_speech` lớp cười trước khi người kể mở miệng | chưa | phát hiện ở mở đầu | nghi lỗi của mình | chưa | thấy ở mở đầu |
| `ev.cut_is_question` phần bị cắt luôn là câu hỏi của người khác | chưa | suy ra (nét chì) | chưa | chưa | nhánh nào cũng xác nhận trước D2 |
| `ev.two_clocks` đồng hồ tường đứng, máy pin chạy | lờ đi | chưa | chưa | chưa | **bắt buộc** tự so trước D2, mỗi nhánh một manh mối |
| `ev.msg_from_an` tin 00:03 do An gửi từ nhiều lượt trước | **giấu** | chưa | chưa | chưa | **bắt buộc** lộ trên đường chính sau D2, trước trùm cuối |
| `ev.ha_left_by_choice` Hà tự rời phòng | giấu | chưa | chưa | chưa | **bắt buộc**, cùng cảnh hoặc ngay sau `ev.msg_from_an` |
| `ev.blank_line_intent` dòng trống là Lộc yêu cầu | chưa | chưa | chưa | chưa | cảnh gấp giấy ở mở đầu (bắt buộc) |

Ba manh mối so hai đồng hồ (mỗi nhánh một kiểu, không dùng lại): **A** dấu ngày tháng trên tờ can trùng số đếm băng lúc 00:03. **B** tiếng bấm máy thu lệch với tiếng chuông đồng hồ tường khi chỉnh hai băng âm. **C** lớp 1993 chỉ còn điện tới lúc số đếm băng chạm 00:03 trong khi kim tường không nhúc nhích.

Không nhân vật nào nhắc chứng cứ chưa tìm. Trước khi `ev.msg_from_an = confirmed`, mọi người (kể cả An trong lời nói) coi tin 00:03 là tin lạ.

## 5. 1993 và 1995 (hư cấu trên nền mốc thật)

- Mốc thật: Đại học Tổng hợp Hà Nội 1956–1995. 10/12/1993 Nghị định 97/CP thành lập ĐHQGHN. 9/1995 Tổng hợp tách thành ĐH KHTN và ĐH KHXH&NV. Hai mốc khác nhau. Không nói cả 12 trường trong truyện tách ra từ Tổng hợp.
- **Tháng 12/1993.** Lộc học Toán, Miên học Văn, cùng một nhóm học tự lập. Lộc viết lời giải tắt để kịp chép cho cả nhóm. Miên ngồi cuối, ghi những lúc có người ngắt lời. Hôm Lộc hỏi một câu vụng, phòng chỉ có ba người. Hai người thống nhất hai lớp giấy can.
- **Tháng 9/1995.** Hai người sắp đi hai hướng. Buổi cuối chép lại đúng một bài. Miên chừa một dòng theo ý Lộc. Việc tách trường là bối cảnh lời chia tay, **không** là nguyên nhân thảm họa.
- Lộc sợ câu hỏi vụng bị in lại. Miên sợ người đọc sau tưởng thông minh là hiểu ngay. **Cả hai đều có lý.** Không cảnh nào được xử một người thua.
- **Nhìn từ 2067**, đây là chuyện hơn bảy mươi năm trước. Không nhân vật hiện tại nào từng học, dạy hay gặp Lộc và Miên. Ai nhận ra chữ Lộc là nhờ đã đọc cuốn sổ. Nếu cần người có họ hàng: con của người 20 tuổi năm 1995 nay khoảng 70, cháu chắt mới hợp tuổi sinh viên.
- Không gian 1993/1995 là hư cấu: không số phòng, không tên giảng viên, không trích dẫn. Đạo cụ được phép: bảng đen, phấn, giấy can, thước kẻ, bút mực, máy thu băng cát-xét chạy pin, đèn tuýp, xe đạp, phích nước. Cấm: điện thoại di động, máy tính cá nhân trong lớp, từ "HAMIC", tên trường sau 1995, tiếng lóng mạng. Ngoại lệ có dụng ý: lỗi tái dựng của PARADOX chèn vật hiện đại vào cảnh cũ, và người chơi **thấy chỗ sai qua hành động** (vật ấy không cầm được, không đổ bóng, bị tia quét bỏ qua).
- **Bổ sung sau nghiên cứu 24/12/2026** (nguồn ở `docs/research/01_du_kien_lich_su_va_truong.md`): tên khoa đúng thời là "Khoa Toán – Cơ – Tin học" (từ 1987) và "Khoa Ngữ văn" (tới 1996 mới thành Khoa Văn học) — trong cảnh cũ cấm "Khoa Văn học". Cảnh 12/1993 không dùng tên "ĐH Khoa học Tự nhiên", "ĐH KHXH&NV" và tránh nhắc ĐHQGHN. Giấy can hai lớp, máy thu băng, nhóm học Toán – Văn, cơ sở học, mặt bằng T1, không gian "dưới T1", phòng HAMIC và kho đề đều do truyện đặt ra, chưa có nguồn. Cuốn *Giải tích I* dùng bìa tự vẽ, không in mã môn. "12 trường" luôn hiểu là 12 trường trong danh mục tuyển sinh đại học chính quy 2026 của ĐHQGHN. MAT1092 là "Giải tích 2" trong chương trình Hóa học HUS (2019) và "Toán cao cấp" trong một chương trình của Trường Quốc tế (áp dụng từ khóa 2022); lỗi ghép theo mã là lỗi hư cấu của PARADOX.
- Nét **chì đứt** = suy diễn của bản dựng. **Mực liền** = chứng cứ. `Stage.mode: pencil | ink`.

### Cảnh mẫu bắt buộc giữ nguyên (mở đầu, người chơi tự gấp mép giấy)

> Miên đặt thước lên dòng cuối. Lộc kéo tờ giấy ra một chút.
> **Miên** — Tớ ghi “có bạn hỏi” thôi nhé?
> **Lộc** — Cả phòng hôm ấy có ba đứa.
> Miên nhấc thước. Mực đọng một chấm ở đầu dòng.
> **Miên** — Vậy chừa mấy dòng?
> **Lộc** — Một thôi. Tớ còn phải chép bài sau.

Sau cảnh, người chơi tự gấp mép giấy (`interact` kiểu `fold`). Về hiện tại, chính nếp gấp chắn một tia quét (`sig.safe`). **Không có lời thuyết minh giải thích biểu tượng.**

## 6. Khung chiến dịch

```
pro (mở đầu, ~36 phút bản đầy đủ) ── D1: mang bộ lưu điện qua 1 trong 3 hành lang
 ├─ A Phòng lưu trữ ── D2-A: tờ can duy nhất → A1 làm khóa đối chiếu | A2 bản in lược danh
 ├─ B Đường truyền  ── D2-B: cuộn dây duy nhất → B1 đường phát lời An | B2 đường thu hồi bản sao
 └─ C Lớp học       ── D2-C: tấm bảng → C1 tháo làm cầu | C2 giữ phòng cho nhóm ở lại
```

- **Mở đầu (`pro`)**: vào đánh ngay ở hành lang T1 (thắng hay gục đều tỉnh dậy ở HAMIC) → 23:59, danh sách mất tên Hà → gặp Quang, đánh chung trận thứ hai → hồi tưởng hai mươi phút trước: màn dọn kho (bấm *Xóa tên tác giả*) → rủ Quang hay không → khu T1: học đỡ/né, rà ba ô cài đặt, tin 00:03 ở chiếu nghỉ → rủ được Linh, Sơn, Đạt (ai cũng có thể từ chối, đường chính không cần ai) → Thư chỉ ra tiếng cười đến trước, đọc sổ bàn giao máy → Thư chỉ ra tiếng cười đến trước → cảnh mép giấy 1995 + gấp giấy → nếp gấp chắn tia quét → trùm thử (Giải tích, chạm trán ngắn) → **cầu dao bật** → D1.
- **D1**: phòng `carry`. Người chơi tự mang bộ lưu điện. Ba ổ cắm ở cuối ba hành lang. Trước khi cắm, sơ đồ cho xem thiết bị nào sẽ tắt, ai đang đợi, dữ liệu nào mất. Nhả nút để quay đầu. Không bốc thăm, không điểm thiện cảm.
  - Cắm A: giữ được máy quét lớp can thứ hai. Mất bộ đệm tách tiếng của đường truyền. Lớp 1993 dừng ở bước ba.
  - Cắm B: giữ được bộ đệm tách tiếng. Mất ảnh quét lớp can thứ hai chưa kịp lưu. Lớp 1993 dừng ở bước ba.
  - Cắm C: lớp 1993 chạy tiếp. Mất ảnh quét lớp can thứ hai và bộ đệm tách tiếng.
  - Hai nơi không được cấp điện **chuyển sang trạng thái riêng** và được nhắc lại trong nhánh (người ở đó tự xoay bằng tay: nến, băng giấy, chép lại), không biến mất.
- **D2**: một hành động không thể làm cùng lúc với hành động kia, vật dùng chỉ có một. Trước lúc khóa, bạn đồng hành hoặc người trong nhánh **phản đối hoặc đưa lý do cụ thể** cho cả hai phía. Công dụng được giải thích trước. Không nhân bản vật.
- **Sau D2**: chuỗi nhiệm vụ riêng, phòng riêng, trùm cuối riêng. Sáu tuyến không gộp về một phòng, một trùm, một lựa chọn.
- **Thứ tự ba trùm sau D2** (hai trận đầu là chạm trán `skirmish` lồng trong nhiệm vụ, đổi mục tiêu theo vật đang bảo vệ; trận thứ ba `final` dùng cơ chế riêng): A1 GT→XS→ĐS · A2 ĐS→XS→GT · B1 ĐS→GT→XS · B2 XS→GT→ĐS · C1 XS→ĐS→GT · C2 GT→ĐS→XS. Sau trùm thứ ba, cả sáu tuyến gặp **trùm cuối Toán Cao Cấp** (`boss.tcc`, tier `summit`): hai phòng, mỗi phòng hai pha, thứ tự pha riêng từng tuyến (`SUMMIT_PHASES`), rồi mới tới cảnh hết băng. Đây là ngoại lệ đã chốt cho câu "không gộp về một trùm"; phòng, lời thoại, hành động cuối và kết vẫn riêng.

### Chuỗi nhiệm vụ sau D2 (đề bài §3, không đổi)

- **A1 · Hai chìa khóa.** Làm khóa → tìm hai người giữ hai nửa bản mục lục → hộ tống hai đường xe sách qua tầng giá xoay → tách các bản trùng ở kho song song → ĐS cuối trong hai căn phòng chiếu lên nhau, đổi người để đưa từng phần về đúng cơ sở (`g.a1.twin_basis`). *Được:* lưu được phương pháp. *Giá:* không ai, kể cả Thư, mở được bản riêng một mình. *Hậu quả:* học kỳ sau một độc giả đến đúng ngày người giữ chìa thứ hai vắng. Thư kéo ghế ngồi giải lại bài cùng bạn. **Người chơi tự đặt chiếc ghế cuối.**
- **A2 · Bản in khuyết.** In phần được phép → chạy qua xưởng in tái dựng 1995 → ghép lại sơ đồ từ các bản in thử → chặn máy tự điền tên trong buồng sấy → GT cuối bằng cách chia khoảng chạy của con lăn (`g.a2.roller_partition`). *Được:* Lộc vẫn giữ kín câu hỏi. *Giá:* bản gốc không cứu được; một lỗi trong bản in tồn tại nhiều khóa vì thiếu ghi chú nguồn. **Người chơi đóng dấu đính chính cạnh tên An**, lần đầu An tự nhận trách nhiệm bằng tên mình.
- **B1 · Bốn phút trực tiếp.** Nối máy phát → leo giàn tín hiệu → chọn bằng chứng có thể công bố → giữ sóng qua bốn phút đồng hồ pin → XS cuối trên sân anten, cắt nguồn các mẫu phụ thuộc để khán giả biết ba bản ghi đến từ cùng một đoạn (`g.b1.dependent_sources`). *Được:* An thừa nhận lỗi trước buổi demo. *Giá:* nhóm mất suất trình diễn. **Người chơi gỡ từng tấm biển sân khấu cùng Khôi.** Hà gửi hóa đơn mua dây mic mới, không có lời tha thứ soạn sẵn. Không dùng tiếng của Hà.
- **B2 · Tần số im lặng.** Rút máy phát → lần theo từng bộ nhớ đệm dưới T1 → phối hợp robot và tay kéo để cô lập bản sao → ĐS cuối trong mạng chuyển mạch, vô hiệu hóa phép chiếu sai (`g.b2.false_projection`). *Được:* xóa được giọng ghép. *Giá:* lời đồn vẫn lan vì không có buổi đính chính. **Người chơi dán lịch gặp riêng từng nhóm.** Ghế đầu tiên đã có người ngồi: người từng tin bản thu giả. Không dùng tiếng của Hà.
- **C1 · Người ngồi cuối.** Làm cầu → đi ngược đoàn người trong hành lang co ngắn → tìm đoạn lời giải Lộc đã lược → vượt một phòng không được nhảy thay bạn → GT cuối trên cầu giới hạn: thay vì bám nền nhanh nhất, giữ bậc để bạn qua (`g.c1.limit_bridge`). *Được:* lớp tan đúng giờ, ai cũng ra. *Giá:* kho đề không ra mắt. Tuần sau người ngồi cuối tự trả An chiếc ghế đầu rồi xin đứng bảng. **Người chơi chuyển phấn sang tay họ.**
- **C2 · Ca trực cuối cùng.** Giữ bảng → lập lịch đổi ca → đi qua ba phiên bản buổi học còn thiếu người nghỉ sớm → tìm những tờ phiếu trắng bị loại → XS cuối giữa giảng đường, đưa các vị trí vắng mặt vào mẫu (`g.c2.absent_sample`). *Được:* chỉ lưu lời giải được tự nguyện gửi. *Giá:* An rời quyền quản trị. Khi ca mới bắt đầu, **Hà lấy lại bản ghi của mình và gạch tên khỏi lịch trực**. **Người chơi tắt đèn**, lần đầu hệ thống không khởi động lại.

Mỗi kết phải phân biệt được với kết còn lại **bằng màn chơi** dù xóa phim kết. Mỗi kết để người chơi tự tay làm hành động cuối (`interact`).

## 7. Mười hai trường — ai làm gì, ở nhánh nào

Gặp qua hành động trước khi hiện tên. Không điểm danh. Ba nhóm:

| Nhóm | Thành viên | Nhánh chính |
|---|---|---|
| Bảo vệ quyền lựa chọn | **Thư** (Nhân văn), **Chi** (Luật), **Tín** (Kinh tế), **Mộc** (Liên ngành) | A |
| Phục dựng bản thu | **Kiên** (Công nghệ), **Ngữ** (Ngoại ngữ), **Duy** (Y Dược), **Nhi** (Trường Quốc tế), **Khôi** (Quản trị) | B |
| Lớp học | **Yến** (Giáo dục), **Mai** (Việt Nhật) + người ngồi cuối | C |

Hành động và hệ quả từng người giữ theo đề bài §5 (Thư gấp sổ khi nhận ra giọng Lộc, qua nét chữ và cách viết trong sổ · Kiên mở thao tác tháo từng lớp âm · Ngữ đổi phụ đề để lộ câu do cả nhóm nói · Tín bỏ bảng xếp hạng, cho trả bản gốc không mất điểm · Yến: cầu tự dựng chỉ tồn tại khi người thứ hai hiểu cách đi · Duy: nhịp thở làm mốc đồng bộ, chỉ ra chỗ ghép · Mai: cửa thoát 1995 bị kiến trúc hiện tại che · Chi: từng người đánh dấu quyền sử dụng, tách sơ đồ khỏi giọng nói · Nhi: đề cương Toán cao cấp VNU cùng mã MAT1092 với Giải tích 2 trong một chương trình HUS, giúp Kiên thấy lỗi ghép theo mã — **lỗi hư cấu của PARADOX**, không phải lỗi của trường nào · Khôi: nếu biết sự thật sớm thì giữ cửa lúc 00:03 để An quay lại · Mộc: tháo lớp màu thành màn chắn ở trận cuối).

Người thuộc nhóm khác có thể thoáng qua ở nhánh khác bằng một hành động nhỏ, đúng một lần, không thành điểm danh. Thư xuất hiện ở cả ba nhánh (HUS–Nhân văn xuyên suốt): chính ở A, ở B và C qua thư tay/ghi chú và ba lần gặp lại sau khi An tử trận.

Tám đại diện khoa HUS: **Quang, Linh, Sơn** chơi được ở bản này (rủ ở mở đầu). **Minh, Vy, Dương, Lam, Phong** xuất hiện trong nhánh như người giúp bằng tương tác khám phá của mình (Minh đọc cấu trúc ẩn, Vy mở đường hữu cơ, Dương tìm phòng ẩn, Lam đi qua vùng nhiễm, Phong tạo luồng khí đi lên). Đường chính không bao giờ khóa vì thiếu một người.

Ngoài ĐHQGHN chỉ thoáng qua: trên bàn HAMIC có cuốn *Giải tích I* (Bách khoa) kẹp bưu thiếp của Trúc (Tự nhiên SG): “Gửi trả sách. Cái vé xe ở trang 42 là của cậu đấy.” Không tuyến, không nhiệm vụ.

*Riêng Đối kháng:* Giang (Bách khoa) và Kiên, Ngữ, Thư là đấu sĩ khách từ 25/12/2026. Giang không có mặt trong truyện. Đây là chỗ lệch đề có chủ ý.

## 8. Quy tắc viết thoại

- Sinh viên hiện tại (2067): nói như sinh viên người chơi quen, không bịa tiếng lóng tương lai. "tớ–cậu" là mặc định Hà Nội. Mỗi người một cách xưng riêng (xem `voices.json`). Không ai nói như văn bản hành chính. Không ép tiếng lóng, không meme. Mỗi nhân vật có kiểu ví von riêng, không dùng chung.
- 1993/1995: "tớ–cậu", "bọn mình", "ấy". Câu đủ chủ vị hơn, không từ mượn mạng.
- Mỗi cảnh ghi cho mình (không đưa vào JSON): ai muốn nói gì, đang giấu gì, cần người kia làm gì. Nhân vật được lảng, sửa lời, bỏ dở, cắt ngang, im. Không kể lại điều cả hai đã biết. Không giảng đạo. Không câu nào tóm tắt chủ đề.
- Lời một dòng thoại ≤ 90 ký tự (khung thoại 480×270, hai dòng). Dài hơn thì tách nút. Thoại trong trận (bark) ≤ 40 ký tự.
- Khoảng lặng là nút `beat`. Hành động/diễn hoạt là nút `narrate` ngắn, thì hiện tại, không tính từ thừa.
- **Hà**: không bao giờ cho lời tha thứ. Có quyền từ chối ở mọi kết, kể cả kết êm nhất. Không tuyến nào phát lại tiếng của Hà. Hà không giải thích hộ An.
- Hài: đùa về nỗi sợ trượt môn là chuyện đùa chung, người kể tự cười mình. Không cười người học yếu. Không nhận định gì về một trường thật. Không khẳng định mọi chương trình giống nhau.
- Sau mỗi lần tử trận, cảnh quay về có thoại khác (theo `$deaths`, `$roomDeaths`, `seen`), không lặp lời thú tội.
- An không được nói ra chủ đề. An chỉ **làm**: trả lại, gỡ, đóng dấu, tắt.

## 9. Quy ước ID

- Nút: `<scope>.<canh>.<nn>` (vd `pro.mic.03`). Cảnh: `scene.<scope>.<canh>`. Nút vào phạm vi: `<scope>.start`.
- Thoại: `dlg.<scope>.<canh>.<nn>` trong `locales/vi/dialogue/<scope>.json`.
- Nhiệm vụ: `M-<SCOPE>-<nn>`; tên/mô tả: `mission.<scope>.<nn>.title|summary` trong `locales/vi/content/story.<scope>.json` (cùng tệp chứa `room.<scope>.*`, `obj.<scope>.*`, `ix.<scope>.*`, `journal.<scope>.*`, `preview.<scope>.*`).
- Phòng: `room.<scope>.<ten>` trong `content/rooms/<scope>.json`.
- Chứng cứ: `ev.*`. Bản ghi: `rec.ha`, `rec.loc`, `rec.group`. Kết: `end.a1` … `end.c2`.
- Key không bao giờ là câu tiếng Việt. Sửa câu không đổi key.

## 10. Ưu tiên tương tác (người ra đề chốt 24/12/2026)

Mở rộng cốt truyện bằng **cảnh người chơi tự tay làm**, không bằng thêm thoại. Quy tắc:
- Thông tin nào người chơi có thể tự tìm, tự so, tự mở thì làm thành phòng, thao tác (`interact`) hoặc vật khám phá; thoại chỉ còn để phản ứng với việc người chơi vừa làm.
- Không quá ~12 nút chữ liên tiếp (`line` + `narrate`) giữa hai lần người chơi được làm gì đó (phòng, thao tác, lựa chọn, khám phá). Cảnh dài hơn thì chẻ ra bằng một thao tác có nghĩa, không phải bấm cho có.
- Mỗi nhánh có nhiệm vụ phụ (`optional: true`) đổi cách chơi và có hệ quả nhỏ về sau; Easter egg phải có manh mối và tìm bằng hành động. Đường chính không bao giờ cần nhiệm vụ phụ.
- **Phòng khám phá**: phòng `objective: none` có nhiều `interacts`, mỗi cái có `outcome` riêng (`look.<ten>`) dẫn tới một cảnh rất ngắn (1–4 nút) rồi quay lại chính phòng đó; một `interact` có outcome `leave` để đi tiếp. Dùng cờ để vật đã xem không lặp lời.
- Học cách làm từ game khác (nhiệm vụ phụ, bí mật, kể chuyện bằng môi trường), không chép nội dung, nhân vật hay màn chơi của họ. Nguồn ý: `docs/research/03_tham_chieu_sang_tao.md`.

## 11. Khu rộng và vòng lặp thời gian (người ra đề chốt 24/12/2026)

Người ra đề muốn thế giới rộng kiểu khu nối khu, vòng lặp thời gian, hệ đồ nhặt–đổi, mà truyện vẫn liền mạch. Chỉ mượn CẤU TRÚC; không chép khu, quái, đồ hay tên của game nào. Hạn chế sinh hình ảnh: mọi thứ vẽ bằng mã theo bảng màu.

**Vòng lặp (đã có sẵn lý do trong truyện, §4):** bản dựng bị đóng băng ở 23:59. Gục = bản dựng chiếu lại từ 23:59, An tỉnh ở HAMIC. Thứ GIỮ qua vòng: điều An đã biết (chứng cứ, cờ truyện, sổ manh mối), người đã rủ, đường tắt đã mở, "trang nháp" (tiền) theo tỷ lệ, mở khóa ở HAMIC. Thứ MẤT: nâng cấp và dụng cụ của lượt, bố cục khu (ghép lại theo seed mới). Người trong bản dựng không nhớ vòng trước — TRỪ máy thu băng chạy pin (nó nằm ngoài đồng hồ tường) và những ai An đã nói thật. Mỗi vòng HAMIC đổi một chi tiết; thoại không lặp (ưu tiên dòng chưa thấy). Vòng lặp không bao giờ xóa lựa chọn D1/D2. Cảnh truyện đã xem không bắt xem lại: cửa điểm mốc đã xong thì đi qua được ngay.

**Khu:** mỗi chặng giữa hai trùm là một khu nhiều màn hình (lưới ô 480×270, cuộn ngang và dọc). Khung khu (thứ tự điểm mốc, nhánh rẽ) dựng tay và cố định; đoạn nối ghép từ mảnh dựng tay theo seed của vòng. Phòng truyện hiện có = điểm mốc sau cánh cửa trong khu. Nhiệm vụ phụ, phòng khám phá, Easter egg nằm ở nhánh rẽ/ngõ cụt, có dấu hiệu trên đường dẫn tới. Hạ trùm = sang khu mới khác bối cảnh. Chống "rộng mà rỗng": mỗi ô phải có một lý do để tới (địch, vật, lối tắt, chi tiết kể chuyện); mỗi khu có ít nhất một cơ chế địa hình riêng; đường chính 6–10 ô, nhánh 3–6 ô.

**Sổ manh mối:** sơ đồ nút–dây từ chứng cứ. Nút chưa biết chỉ nói NÊN TÌM Ở KHU NÀO, không nói đáp án. Không thay cho việc người chơi tự làm thao tác xác nhận.

**Đồ:** hai ô dụng cụ nhặt và đổi trong lượt (đồ học đường: thước, com-pa, phấn, băng cát-xét…), cộng hưởng với 20 nâng cấp theo nhóm môn. Mở khóa vĩnh viễn ở HAMIC bằng trang nháp (thêm dụng cụ vào bảng rơi, bình trà, giữ tiền, đường tắt, lộ bản đồ). Bộ chiêu gốc của bốn nhân vật giữ nguyên.

**Giữ nguyên:** sáu tuyến, D1/D2, thứ tự trùm, mọi luật §6 và CONTRACT §6; đường chính không cần đồng đội, nhiệm vụ phụ, hay mở khóa nào. Hợp đồng dữ liệu: `src/contract/zone.ts`.

## 12. Nhiều mức độ khó (người ra đề chốt 24/12/2026)

Bốn mức, chọn khi tạo bản lưu, đổi được ở HAMIC đầu mỗi vòng lặp (không đổi giữa khu): **Nhẹ nhàng** (`easy`) cho người muốn đọc truyện, **Vừa sức** (`normal`, mặc định), **Thử thách** (`hard`), **Nghịch lý** (`paradox`, mở sau khi xem một kết). Đối kháng với máy có ba mức AI riêng. Mức khó CHỈ đổi số combat: sát thương nhận vào, máu địch/trùm, thời gian báo trước, cửa sổ đỡ đúng lúc, mật độ địch trong khu, số bình trà, tỷ lệ trang nháp giữ lại, độ trễ phản xạ của AI. KHÔNG đổi: thoại, chứng cứ, lựa chọn, sáu kết, nhiệm vụ phụ, Easter egg; không kết nào bị khóa sau mức khó; không chế giễu người chọn mức nhẹ. Mức cao phải khó bằng CÁCH CHƠI (đòn mới ở pha 2, ít thời gian báo hơn nhưng vẫn ≥ ngưỡng công bằng), không chỉ nhân máu. Hệ số: `content/combat/difficulty.json`.

**Ngoại lệ đã chốt cho §11 — Thư:** Thư là người giữ máy thu băng chạy pin và nghe lại băng mỗi lần An quay về, nên Thư "nhớ" vòng trước QUA BĂNG (nghe thấy tiếng mình ở vòng trước), không phải nhớ như người ngoài bản dựng. Thư chỉ biết điều đã lọt vào băng: tiếng động, nhịp gõ của trùm, câu An nói thành tiếng. Thư không biết điều An chỉ nghĩ hay chỉ đọc. Ba lần gặp lại sau khi gục (§7) vì thế giữ nguyên. Người khác vẫn không nhớ trừ khi An nói thật.

## 13. Lời Hà lúc 00:03 luôn bị che (người ra đề chốt 24/12/2026)

Ở cả sáu tuyến, cảnh lộ tin KHÔNG chép nguyên văn hai câu Hà nói lúc 00:03 ("Cậu xóa cái gì rồi?", "Tớ bảo xóa đoạn thu."). Hai dòng ấy hiện thành "(Có lời. Người nói đã rút quyền.)" và "(Có lời. Vẫn không hiện chữ.)". Câu "Tên cậu." của An vẫn hiện. Việc Hà tự rời đi kể bằng nhật ký máy: "mic ngắt từ phía người nói", "00:03, cửa mở từ bên trong". Không phát tiếng rút dây hay tiếng bước chân ở cảnh này. Lý do: game không được dùng đúng thứ Hà đã xin xóa để kể chuyện về việc ấy. Mục §3.5 vẫn là sự thật trong truyện (người viết cần biết), nhưng người chơi không bao giờ đọc được hai câu đó. Tin Hà CHỦ ĐỘNG nhắn thì hiện bình thường.

## 14. Quyết định của người ra đề ngày 25/12/2026: nâng cấp cốt truyện

Chi tiết từng cảnh ở `docs/design/story_upgrade.md`. Mục này là luật; chỗ nào ở các mục trên trái với nó thì mục này thắng.

1. **Cú lật "Điều kiện dừng" được dùng.** Không ai bị máy nhốt; vòng lặp tự hết khi băng qua 00:03. Chính An đã bật lại băng nhiều lượt trước lượt đầu của người chơi, với điều kiện "dừng khi Hà ở lại". Ba trùm là ba ô cài đặt An đã đánh dấu. Lời Hà bị che vì đó là thứ duy nhất máy không điền thay được. Sau khi lộ, bật lại là việc phải hỏi người đi cùng; thoát vòng lặp là không bấm nữa.
2. **Hà là nam.** Hà và An là bạn thân nhất, lớn lên cùng nhau từ nhỏ tới đại học, đi đâu cũng như hình với bóng.
3. **Trên tình bạn, dưới tình yêu.** Cả hai độc thân; ai xung quanh cũng tưởng họ là một đôi. Truyện không bao giờ gọi tên thứ tình cảm đó, không tỏ tình, không hôn, không kết thành đôi ở bất kỳ tuyến nào. Sức nặng của việc An làm sai nằm ở chỗ An quen quyết thay Hà như quyết cho chính mình.
4. **Không bao giờ cho thấy một Hà do máy dựng.** Hà không có hình, không có giọng; lời Hà lúc 00:03 luôn bị che (§13).
5. **Mất mát của sáu tuyến giữ ở mức đề xuất**, kể cả C1 đánh trận cuối tay không và C2 có thể mất đồng đội; C1 phải thử độ khó trước khi chốt.
6. **Nhân vật ngoài lề.** Thêm vài nhân vật phụ đứng ngoài chuyện chính để gỡ lúc khó xử: nói điều người trong cuộc không nói được, chen ngang đúng lúc, làm nhẹ không khí. Họ không giải thích truyện, không giảng bài học, và mỗi người phải có một việc riêng đang bận.
7. **Thứ tự làm:** phần mở đầu và tuyến B2 làm mẫu trước; người ra đề xem rồi mới nhân ra năm tuyến còn lại.

## 15. Quyết định của người ra đề ngày 25/12/2026: năm 2067 và bản đồ

Mục này là luật; chỗ nào ở các mục trên trái với nó thì mục này thắng.

1. **Hiện tại của truyện là năm 2067.** Mốc này có mặt để người chơi thấy ngay đây là chuyện giả tưởng. Đêm 23:59 là một đêm của năm 2067.
2. **Giả tưởng nhẹ, không phải khoa học viễn tưởng.** Trường vẫn là trường: bảng, phấn, quạt trần, hành lang, sân. Tương lai chỉ lộ ở vài chi tiết đời thường (thiết bị, biển báo, cách điểm danh, đồ cũ được giữ lại như đồ quý). Không robot, không xe bay, không thuật ngữ công nghệ dày đặc. Máy thu băng của HAMIC là đồ cổ còn chạy được; đó là lý do nó đáng giá và khó thay.
3. **Các cảnh 1993 và 1995 giữ nguyên năm.** Từ 2067 nhìn lại, đó là chuyện hơn bảy mươi năm trước: không nhân vật hiện tại nào từng có mặt, và ai "nhớ" được là nhớ qua băng, giấy, lời kể lại. Chỗ nào truyện cũ ngầm coi người 1993/1995 còn đi học hay còn làm ở trường thì phải sửa.
4. **Bản đồ không phải bản sao trường thật.** Bố cục được chỉnh tự do cho hợp lối chơi. Chỉ giữ vài hình ảnh và nét khiến người quen trường nhận ra (dãy nhà quanh sân, tường vàng, cửa chớp, mái ngói), cộng vài dấu của năm 2067. Mô hình 3D trong kho webgame chỉ là tham khảo.
5. Không dùng tên phòng ban, số phòng, biển tên thật.

## 16. Quyết định ngày 25/12/2026: băng, đồ vật và Đại học Tổng hợp

Người ra đề giao Claude quyết; các điểm dưới đây là luật.

1. **Chỉ băng thu mới dựng lại được thành cảnh.** Cảnh 1993 và 1995 không phải ký ức của ai: đó là thứ máy dựng lại từ băng cũ. Không có băng thì không có cảnh chơi được ở quá khứ.
2. **Đồ vật khác chỉ là vật chứng.** Người chơi cầm, đọc, lật, và nhận một mục trong sổ manh mối. Đồ vật cho biết chuyện đã xảy ra, không cho xem lại.
3. **Bản dựng không phải sự thật.** Băng hơn bảy mươi năm thì thiếu đoạn; chỗ thiếu máy tự điền. Mỗi nhánh phải có ít nhất một lần người chơi dùng vật thật để bắt được một chỗ máy điền sai, TRƯỚC khi cú lật lộ. Máy điền được mọi thứ, trừ lời Hà.
4. **Mối nối với Đại học Tổng hợp** đi qua đồ vật và chuỗi người giữ đồ, không qua một nhân vật sống xuyên bảy mươi năm:
   - Máy thu băng mang dấu kiểm kê cũ của trường Tổng hợp, nằm dưới lớp tem bảo trì.
   - Sổ bàn giao máy: mỗi người giữ ký khi nhận và khi trao, từ Lộc và Miên tới dòng cuối là An. An là người đầu tiên dùng máy để giữ một người ở lại thay vì giữ một bản thu.
   - Bác Thịnh gọi chỗ này là "Tổng hợp" theo thói quen của bố; bác không giải thích lịch sử.
   - Lớp nghĩa: trường thôi mang tên Tổng hợp nhưng điều đã xảy ra dưới cái tên ấy vẫn còn; An xóa một cái tên. Không nhân vật nào nói ra phép so sánh này.
5. **Không** nhân vật hiện tại nào là con cháu trực hệ của Lộc hay Miên. **Không** khẳng định gì về lịch sử thật ngoài các mốc trong `docs/research/01_du_kien_lich_su_va_truong.md`. **Không** vẽ con dấu, biểu trưng thật.
6. **Bốn Bánh là "cái xe gom" cũ**, không gọi là robot; hành vi giữ nguyên.
7. Giữ nguyên năm 1993 và 1995; tương lai ở mức nhẹ; máy thu băng là đồ cổ (xác nhận các điểm Claude tự quyết ở §15).

## 17. Quyết định của người ra đề ngày 25/12/2026: Đạt (HSGS)

1. Thêm nhân vật **Đạt**, con trai, lớp 11 Trường THPT Chuyên KHTN (HSGS), biệt danh "Học sinh giỏi sẵn". Biệt danh là cách gọi phổ biến trên mạng xã hội, được hiện công khai trong game.
2. Đạt là **nhân vật cốt truyện chính** (HSGS thuộc HUS), không phải nhân vật ngoài lề: có mặt ở mọi tuyến và là đồng đội chơi được.
3. "Tinh thông mọi môn" là bốn môn **Toán, Lý, Hóa, Sinh**. Không có Địa.
4. Mâu thuẫn của Đạt: ai cũng bảo "giỏi sẵn", nên lần nào sai cậu cũng giấu tờ nháp. Với cậu "làm lại" là chép tờ sạch rồi giấu tờ sai; An nghe thấy chính lý lẽ của mình. Cung của Đạt phải kết bằng một hành động: để người khác thấy một tờ sai.
5. Đạt 16 tuổi, xưng "em". Hình và thoại giữ nhẹ nhàng; thua là ngồi phịch "hết pin". Không đặt Đạt vào chuyện tình cảm nào.
6. Hồ sơ: `docs/design/character_hsgs.md`.
7. **Định vị: Đạt là học sinh tài năng, xuất chúng thật sự.** Cậu giỏi thật, nhanh hơn và thấy xa hơn các anh chị sinh viên ở đúng việc của cậu; người chơi phải được THẤY điều đó qua việc cậu làm (giải thứ người khác bó tay, đọc trước đòn), không qua lời khen. Cậu không phải vai gây cười, không phải đứa trẻ cần che chở. Tờ nháp giấu đi là cái giá của việc xuất chúng, không phải dấu hiệu cậu kém: cậu sai hiếm, và chính vì hiếm nên cậu không biết để ai thấy. Trong trận, Đạt là nhân vật trần kỹ năng cao: người chơi giỏi thấy cậu rất mạnh, người mới thấy khó dùng; cân bằng bằng độ khó điều khiển và máu thấp, không bằng cách làm chiêu yếu.

## 18. Phe phản diện: Nhà Khép (người ra đề yêu cầu 25/12/2026; chi tiết do Claude quyết theo toàn quyền được giao)

Điều cắt (1) ở §0 đã sửa theo mục này. Thiết kế đầy đủ: `docs/design/antagonists.md`.

1. **Nhà Khép** là tổ chức giả tưởng, không thuộc và không ám chỉ đơn vị có thật nào: một nhà làm nghề lấp chỗ thiếu trong bản thu rồi dán tem "đã khép". Tên dự phòng nếu phải đổi: Kho Tròn.
2. Họ **không gây ra vòng lặp và không ép An điều gì**. Họ tới sau lỗi của An (cuống phiếu khách đầu tiên in số 12, sau mười một lượt An tự bật lại) và vắng mặt ở mọi cảnh lỗi, cảnh lộ, cảnh hết băng, hành động cuối của mỗi kết.
3. Họ là cám dỗ: đưa đúng thứ An muốn, giá là An quyết thay người khác (ký thay Lộc ở A, đồng ý thay Hà ở B, điểm danh thay người đã về ở C). Sau cú lật họ chào "một Hà ở lại"; hàng không bao giờ được giao, người chơi không bao giờ thấy.
4. Tám người: Cẩm, Trác, Lựu, Huân, Lãng, Quyên, Tùng, Đoan. Lịch sự, không bạo lực, không ai sụp đổ ở kết nào. Quyên bỏ đi, Tùng nghỉ việc; không ai vào đội của An. Cẩm không bao giờ nhận sai.
5. Người của Nhà Khép quên qua vòng lặp như mọi người; chỉ cuống phiếu giữ số (ngoại lệ của §11).
6. Hà được trả lời đúng một chữ "Không." qua máy cổng, chỉ bằng chữ trên màn hình, không tiếng, không hình. Luật §13 về câu 00:03 giữ nguyên.
7. Ba trùm môn học, D1, D2 giữ nguyên. Trận người đấu người chỉ ở A2, B2 (tránh được), C1. Huân, Lãng, Quyên thành đấu sĩ Đối kháng ở đợt cuối.
8. Phép thử bắt buộc sau khi dựng mẫu ở pro và B2: nếu người đọc thử trả lời "Nhà Khép làm ra vòng lặp" thì dừng và sửa.

## 19. Trùm cuối Toán Cao Cấp

- **Vì sao nó có mặt:** ba trùm là ba ô cài đặt An đã đánh dấu (§18, `pro.caidat`). Thử từng ô không đạt, máy gộp cả ba và lấy nhãn trên bìa một tập đề cương. Tên ấy đúng với đề cương của Nhi, không đúng với ba môn ở HUS.
- **Ai giải thích:** mỗi tuyến một người ngoài HUS hỏi, An hoặc Kiên trả lời: A1 Tín, A2 Thư, B1 Nhi, B2 Ngữ (Kiên đáp), C1 Yến, C2 Mai. Hai câu mô tả hiện ngay trước trận ở cả sáu tuyến.
- **Hàng rào:** trùm không có tiếng nói, không có mặt người, không gợi thầy cô. Nó không nhắc Hà hay 00:03. Nhà Khép vắng mặt từ lúc nó hiện ra tới kết. Hạ xong thì ba sợi rời nhau, không ai "cứu" được gì thêm; sáu kết không đổi.
- **Không khẳng định ngoài truyện:** không viết rằng trường nào khác cũng gộp ba môn. Đề cương thật của các trường không giống nhau.
- **Manh mối:** `clue.tcc` "Cái nhãn chung", chứng cứ `ev.common_label` (suy diễn lúc nó hiện ra, xác nhận lúc hạ).

## 20. Mở đầu vào đánh ngay (sửa 25/12/2026 theo phản hồi người chơi thử)

Người chơi thử nói: vào game không biết chơi kiểu gì, truyện đầu game làm chậm trận đầu, không biết kiếm nhân vật thứ hai ở đâu. Thứ tự mới:

1. **`pro.mo`**: chọn mức khó xong là ở trong trận (`room.pro.t1_danh`, hai bản nháp, lần lượt từng con, bảng phím treo trong phòng). Không có câu thoại nào trước đó.
2. **Thắng hay gục đều tỉnh dậy ở HAMIC.** Thắng: nghe một tiếng "tách" sát tay An rồi tỉnh. Gục: cảnh tua băng và màn tỉnh dậy như mọi lần. An tưởng mình ngủ gật.
3. **`pro.nua` rút gọn**: 23:59, danh sách thiếu tên Hà, An quyết vào bản dựng lấy tên ra. Xem đồ ở HAMIC là tùy ý.
4. **`pro.quang.02` tới `pro.quang.46`**: Quang chạy tới cùng đống giấy, đánh chung trận hai (`room.pro.hai_nguoi`). Quang hỏi An đi đâu, An chối "Lỗi hiển thị thôi".
5. **`pro.mic`, `pro.goddemo`, `pro.chat` thành hồi tưởng** "Hai mươi phút trước", đặt ngay sau câu chối ấy. Người chơi vẫn tự tay bấm *Xóa tên tác giả*.
6. **`pro.quang.49`**: rủ Quang hay không. Quang chỉ luôn chỗ có Linh và Sơn. Từ chối thì rủ lại được ở sảnh.

**Thứ được dời, không cắt:** ba ô cài đặt sang sau phòng né ở T1; tin 00:03 sang chiếu nghỉ, đúng cầu thang mà nó nhắc; sổ bàn giao máy sang phòng đọc của Thư.

**Rào chống lộ:** trận đầu là lượt chạy cuối cùng An không nhớ, trước mười một vạch chì đã có trên vỏ máy. Không câu nào ở mở đầu được nói ra điều này. Tiếng "tách" chỉ được tả là "sát tay An", không nói ai bấm. An gọi nó là mơ. Cú lật "Điều kiện dừng" vẫn chỉ lộ sau D2.

**Luật nhịp:** mười phút đầu không quá 10 câu chữ liền nhau mà người chơi không được làm gì.
