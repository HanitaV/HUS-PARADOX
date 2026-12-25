# HUS: PARADOX — GDD v4

Tài liệu triển khai, cập nhật ngày 25/12/2026. Tệp này mô tả game đang có trong repo và đối chiếu với đề bài `HUS_PARADOX_All_in_One.md` (gọi tắt là "đề"). Có tiết lộ toàn bộ cốt truyện.

**Cách đọc trạng thái.** Mỗi mục mang một trong bốn nhãn:

- **Đã làm và đã kiểm**: có trong repo và có lệnh kiểm đạt. "Kiểm" ở đây là máy kiểm, không phải người chơi.
- **Đã làm, chưa kiểm bằng người chơi**: chạy được, nhưng thứ cần biết (vui, dễ đọc, công bằng, tự nhiên) chỉ người chơi hoặc người đọc mới trả lời được.
- **Mới thiết kế**: chỉ có trên giấy hoặc trong dữ liệu mà game chưa đọc.
- **Chưa làm**.

**Ba điều cần nhớ khi đọc mọi con số.** Chưa có ai chơi tay game này nên không có số playtest nào. Mọi số cân bằng là giả thuyết; số thắng thua đều là máy đấu máy. Bảng số được script trích từ `content/**` ngày 25/12/2026, ở commit `2efdab1`; khi lệch thì JSON đúng. Phần chữ được cập nhật lần nữa chiều 25/12/2026 theo cây làm việc chưa commit: 17 đấu sĩ, giao diện mới, Trang Riêng, né chậm, phản đòn. Bảng số chưa trích lại.

## Mục lục

1. Tóm tắt thiết kế
2. Kịch bản chơi thử và một trận đối kháng mẫu
3. Cốt truyện
4. Danh mục nội dung
5. Chiến đấu và cân bằng
6. Mỹ thuật, âm thanh, UX
7. Kỹ thuật và tiến độ
8. Nguồn và nhật ký thay đổi
9. Tự kiểm trước khi giao
10. Bảng tự đánh giá năng lực
11. Phụ lục: ma trận yêu cầu của đề

---

## 1. Tóm tắt thiết kế

### 1.1 Một câu

Một khoảng trống do người khác chủ ý để lại không phải là lỗi cần điền, và người đặt câu hỏi có quyền quyết định câu hỏi của mình đi đâu.

### 1.2 Game là gì

Action roguelite 2D nhìn ngang, chơi trên trình duyệt, tiếng Việt. Truyện đặt ở **năm 2067**, giả tưởng nhẹ: trường vẫn có bảng, phấn, quạt trần; tương lai chỉ lộ ở vài chi tiết đời thường. An, nữ sinh viên CLB HAMIC, dựng kho đề PARADOX: máy tái hiện lại các buổi chữa bài để người đến sau ngồi học trong đó. Tối trước giờ ra mắt, Hà (nam, bạn thân nhất của An từ nhỏ) nhờ An xóa bản thu của mình. An xóa tên Hà. Hà biến khỏi danh sách nhóm, một tin "Đừng xuống tầng một" mang giờ 00:03 hiện ra lúc đồng hồ mới chỉ 23:59, và An bước vào bản dựng để "lấy lại cái tên". Về sau mới lộ: chính An đã đặt cho máy điều kiện "dừng khi Hà ở lại" rồi bật lại mười một lượt, trước cả lượt đầu của người chơi.

PARADOX coi mọi chỗ trống là lỗi. Ba trùm là ba cách điền trống của nó: **Giải tích** tiến sát một đáp án hoàn hảo, **Đại số tuyến tính** quy mọi người về một cách biểu diễn, **Xác suất thống kê** chỉ nghe những người còn ở lại. Cả ba là ba ô cài đặt do An đánh dấu. Phe vai ác là **Nhà Khép**, một tổ chức giả tưởng nhận lấp chỗ thiếu trong bản thu; họ tới sau lỗi của An và không gây ra vòng lặp.

### 1.3 Trụ cột

| Trụ cột | Nghĩa là | Thấy ở đâu |
|---|---|---|
| Chủ đề nằm ở động tác | Gấp, tách, giữ, trả lại, tắt; không ai nói ra thông điệp | 513 thao tác trong truyện, 187 điểm tương tác trong phòng truyện |
| Hai người hơn một người | Đổi người và Assist là phần chính của combat, và của chuyện | Tag, phản ứng theo cặp, thao tác giữ hai người |
| Nguy hiểm luôn đọc được | Đòn địch có báo trước bằng hình và âm, không dùng may rủi để ép trúng | Tám tín hiệu, mục 5.6 |
| Sáu tuyến là sáu cuộc chơi | Sau D2, nhiệm vụ, phòng và trận cuối khác nhau | Mục 3.4 |

### 1.4 Đối tượng, nền tảng, phạm vi

- **Người chơi:** sinh viên ĐHQGHN trước hết, rồi người thích action 2D ngắn. Không cần biết môn nào để hiểu truyện hay thắng trận.
- **Nền tảng:** trình duyệt máy tính, bàn phím hoặc tay cầm. Khung nội bộ 480×270 phóng nguyên lần. Đã chạy trên Chromium; Firefox, Safari và điện thoại chưa thử.
- **Hai chế độ:** Cốt truyện (một người điều khiển, có bạn đồng hành) và Đối kháng (hai đội, mỗi đội hai nhân vật, hai người chung máy hoặc đấu với máy). Đối kháng mở ngay từ menu, không cần chơi truyện.
- **Vòng chơi truyện:** phòng HAMIC → khu rộng nối các phòng truyện và phòng có mục tiêu → chọn một trong ba nâng cấp, nhặt dụng cụ → trùm → ngã rẽ. Thua thì bản dựng sập và An tỉnh lại ở HAMIC: mất nâng cấp, dụng cụ và bố cục khu; giữ nhật ký, chứng cứ, đồng đội, đường tắt, một phần trang nháp và quyết định đã khóa.

### 1.5 Quyết định có tác động lớn nhất

| Quyết định | Tác động | Ai quyết |
|---|---|---|
| "Toán cao cấp" ở HUS là ba môn riêng | Ba trùm, ba thế giới. "Đề cương Toán cao cấp" là tên vật phẩm và tập đề cương Nhi cầm (đề bài gọi là "Toán cao cấp VNU"; trong game bỏ chữ VNU theo luật chỉ dùng mác đơn vị). Luật "không trùm hợp thể" **đã được chủ dự án đổi** ngày 25/12/2026: trùm cuối Toán Cao Cấp gộp ba môn, **đã dựng** (`boss.tcc`, 5.8), và game nói rõ ở HUS không có môn tên ấy | Người ra đề |
| An là nữ | Xưng hô, tạo hình, lời kể | Người ra đề |
| Hà là nam, bạn thân nhất của An từ nhỏ; không gọi tên tình cảm, không thành đôi | Xưng hô, sức nặng của việc An làm sai | Người ra đề, 25/12/2026 |
| Ưu tiên cảnh tương tác hơn thoại | 42 nhiệm vụ phụ, 23 Easter egg, tỷ lệ 5,11 nút chữ trên một bước tương tác | Người ra đề |
| Hiện tại của truyện là năm 2067, giả tưởng nhẹ; cảnh 1993 và 1995 giữ nguyên năm | Thấy ngay là chuyện giả tưởng; máy thu băng thành đồ cổ khó thay; không ai ở hiện tại từng gặp Lộc và Miên | Bible §15 và §16, 25/12/2026 |
| Tin 00:03 do chính An gửi; An tự đặt "dừng khi Hà ở lại" và tự bật lại (cú lật "Điều kiện dừng") | Cả bí ẩn thời gian quy về một việc An xấu hổ. Ba trùm thành ba ô cài đặt của An. Thoát vòng lặp là không bấm nữa | Người ra đề, bible §14 |
| Có phe vai ác giả tưởng, Nhà Khép | Cám dỗ đúng thứ An muốn, giá là An quyết thay người khác. Bỏ hết họ ra thì An vẫn sai đúng ngần ấy | Người ra đề yêu cầu; chi tiết do Claude quyết, bible §18 |
| Thêm Đạt, học sinh lớp 11 HSGS, vào truyện chính và làm đấu sĩ | Người thứ năm đi cùng An; một người giỏi thật tập để người khác thấy tờ sai | Người ra đề, bible §17 |
| Nút *Xóa bản thu* xám kèm lý do, *Xóa tên tác giả* sáng | Người chơi tự tay làm sai trong thao tác đầu tiên | Điều phối |
| Sáu tuyến viết đủ nhưng ở dạng nén | Có sáu kết chơi được; công cụ ước khoảng 122–142 phút một tuyến, chưa đo người chơi và chưa tới 216 phút như dự toán | Điều phối |
| Khu rộng nhiều màn hình, vòng lặp ghép lại bản đồ, dụng cụ nhặt và đổi | Đổi từ chuỗi phòng rời sang khu nối khu; truyện, sáu tuyến, thứ tự trùm giữ nguyên. Đã làm 18 khu, xem 5.11 | Người ra đề, 24/12/2026 |
| Mô phỏng tách khỏi hình, chạy 60 tick/giây, tất định | Phát lại trận, bot kiểm phòng, đường mở cho online | Điều phối |
| Giữ Canvas 2D, Phaser 4 chỉ ở spike | Không thêm khoảng 0,4 MB; phải tự viết hiệu ứng. Spike đã đo và khuyên giữ, xem 7.4 | Điều phối, có thể đảo |
| Đối kháng có thêm bốn đấu sĩ trường bạn, gồm một người từ Bách khoa | Lệch đề có chủ ý: đề giữ trục Tổng hợp – ĐHQGHN. Bốn người chỉ ở Đối kháng, không vào truyện | Người ra đề, 25/12/2026 |
| Bảo trợ: chỉ CLB Toán Tin HAMIC, không phải trường, khoa hay Hội Sinh viên | Đảo câu "không tự nhận HAMIC bảo trợ" của đề. Logo thật duy nhất trong game là logo HAMIC, ở màn Giới thiệu và cắt cảnh tuyệt kỹ | Người ra đề, 25/12/2026; chưa có xác nhận bằng văn bản của CLB |

**Hai thứ đã cắt:** ý "cứu Hà"; một kết "đúng". Phản diện con người từng bị cắt, nay quay lại dưới dạng Nhà Khép (mục 3.10): họ cám dỗ chứ không gây ra lỗi.

---

## 2. Kịch bản chơi thử và một trận đối kháng mẫu

### 2.1 Từ mở game tới phần thưởng sau trùm

**Đã làm, chưa kiểm bằng người chơi.** Đây là phần mở đầu đang có trong `content/story/pro.json`; thoại dưới đây trích nguyên văn. Cột phút là dự kiến, cộng từ mục tiêu của biên kịch, **chưa ai bấm giờ**. Không làm nhiệm vụ phụ. Bản mở đầu giờ dài hơn 15 phút: mục tiêu cộng từ nhiệm vụ chính là 20,5 phút, thêm nhiệm vụ phụ là 37 phút.

| Phút | Phòng và bố trí | Người chơi làm | Hình và âm báo | Thoại |
|---|---|---|---|---|
| 0–1 | Lần đầu: lời ghi hư cấu và bảo trợ, chọn bố cục phím, hỏi có chơi hướng dẫn không. Menu năm mục: Cốt truyện, Đối kháng, Cài đặt, Hướng dẫn, Giới thiệu. Chọn ô lưu trống, *Chơi mới* | Bấm mục đầu | Mục đang chọn có viền; có tiếng khi chuyển | — |
| 1–2 | `room.pro.t1_danh`: vào đánh ngay sau khi chọn mức khó, chưa có câu thoại nào. Hai bản nháp, lần lượt từng con | Đi, đánh, né theo bảng phím treo trong phòng. Thắng hay gục đều đi tiếp | Bản nháp giơ tay trước khi vụt. Thắng thì nghe một tiếng "tách" | **An** (tỉnh dậy ở HAMIC): Mơ gì mà mỏi cả tay thế này. |
| 2–3 | Phòng HAMIC, 23:59. Danh sách nhóm thiếu một dòng. Tám vật xem được, không bắt buộc | Bấm vào dòng trắng, thử khôi phục, ra cửa | "Đang nhập…" hiện rồi tắt; đồng hồ tường đứng im | **Quang:** Ơ, Hà ra khỏi nhóm à? / **An:** Thì vào trong lấy cái tên ra là xong. |
| 3–4 | Hành lang T1, `room.pro.hai_nguoi`: Quang chạy tới cùng đống giấy | Đánh chung trận thứ hai, tập đổi người và gọi hỗ trợ (hoặc tự đánh một mình) | Bảng phím đổi người treo trong phòng | **Quang:** Tên mà cũng rơi được cơ à? / **An:** Lỗi hiển thị thôi. |
| 4–6 | Hồi tưởng "Hai mươi phút trước": màn dọn kho, rồi nhóm chat | *Xóa bản thu* bị xám kèm lý do. Nút sáng là *Xóa tên tác giả*, bấm nó. Về lại T1 thì chọn rủ Quang hay không | Đèn mic đỏ | **Hà:** Xóa hộ tớ bản thu nhé. / **An:** Xong rồi nhé. / **Quang:** Linh kẹt ở cửa nối hai dãy, Sơn thì đang chống trần. Đi qua đấy mà rủ thêm. |
| 6–7 | Khu "Hành lang T1, 23:59" (`zone.pro.t1`), dẫn tới các đoạn dạy đi, đỡ, né, rồi bảng cài đặt; chiếu nghỉ có tin lạ | Mỗi đoạn dạy một nút, rà ba ô đã đánh dấu sẵn | Dấu khiên = bật lại được. Vệt tia quét: dấu chéo = phải né. Ở chiếu nghỉ điện thoại rung | **PARADOX:** Lời giải chưa ra đáp số. Đã loại. / **An:** Loại rồi thì nằm yên đi chứ! / **Tin không tên:** Đừng xuống tầng một. (dấu giờ 00:03) |
| 7–9 | Ba người đang dở việc | Chở nốt loa với Quang; chờ mực đủ ba bước với Linh; đứng đỡ dầm với Sơn. Rủ hay không đều được, họ cũng có thể không đi | Loa rơi nếu dính tia; vạch mục tiêu vàng có viền | **Linh:** Cậu đẩy thử rồi, hay cậu đoán? / **An:** …Đoán. |
| 9 | Cánh cửa cứ lùi một nửa | Lấy đà thử, rồi ngắm điểm xa gấp đôi để bước đúng vào cửa. Rủ Đạt hay không đều được | Khoảng cách tới cửa giảm một nửa mỗi bước | **Đạt:** Bước được nửa đường tới chỗ mình ngắm. Thế thì chị đừng ngắm vào cửa. |
| 10–11 | Phòng đọc của Thư | Kéo vệt tiếng cười cho khớp hình, rồi lật sổ bàn giao máy | Hai vệt khớp mà miệng Quang vẫn ngậm | **Thư:** Họ cười xong rồi bạn ấy mới nói. |
| 11–13 | Lớp 12/1993, rồi bàn chép bài 9/1995 | Xem lớp, chồng hai lớp giấy, cuối cùng **tự gấp mép giấy** | Vật lạc năm không có bóng, tay đi xuyên qua | **Miên:** Vậy chừa mấy dòng? / **Lộc:** Một thôi. Tớ còn phải chép bài sau. |
| 13–14 | `room.pro.nep_gap`, hai vệt quét | Nấp sau nếp gấp vừa tạo, băng qua | Tia chạm nếp gấp thì đứt; tín hiệu an toàn hình mái gấp | **Thư:** Họ quên à? (người chơi chọn trả lời hoặc đưa tờ can) |
| 14–15 | Hai vị khách của Nhà Khép gõ khung cửa | Nhận cuống phiếu, trả lời Trác hoặc không | Cuống in số 12 dù là tờ đầu tiên | **Tùng:** Em mới xé tờ đầu tiên thôi, mà cuộn lại bắt đầu từ số 12. Lạ nhỉ chị? |
| 15–18 | `room.pro.gt`, sàn gập thành dải giấy | Đấu Giải tích bản hướng dẫn | Tiếng gõ, đường nét đứt, rồi mới lao | **Quang:** Giải tích! Tôi thi nó hai lần rồi, chắc nó nhớ mặt. |
| 18–19 | Sau trận | Chọn một trong ba nâng cấp, thấy cả cái giá nếu là đồ nguyền | Ba thẻ | **PARADOX:** Kết quả chưa hội tụ. Sẽ thử lại. |

Kế tiếp, An lật tấm thẻ tên sau cửa: trắng cả hai mặt. Cầu dao nhảy và người chơi mang bộ lưu điện tới D1.

**Lần thất bại đầu.** Dự kiến người mới thua ở trận Giải tích vì đánh ngay trong lúc nó gõ nhịp. Màn hình ghi "Bản dựng sập. An khởi động lại từ đầu băng." Trận này ở bản hướng dẫn: báo trước dài gấp 1,3 lần, sát thương nhân 1,2, máu nhân 0,86; nó rút lui khi còn một nửa máu nên chưa lộ pha 2.

**Khi quay lại** phòng HAMIC, có ba thứ đổi:

- Thư đã ngồi đó. Lần đầu: "Bạn ngã à?" — "Bản dựng sập thôi. Tớ bật lại rồi, y như mới." Lần sau Thư kéo rèm: "Mình đếm hộ bạn rồi. Nó gõ một cái, rồi mới rẽ." Đây cũng là gợi ý cách đánh.
- Bạn đồng hành nói câu riêng. Linh: "Một, nhìn. Hai, chờ. Ba mới vào. Tớ dặn trước, vì cậu hay nhảy bước."
- Đồ vật đổi: một cốc trà đã vơi, băng tua về 000. Số trên cuống phiếu tăng thêm một.

Trong phòng HAMIC còn có nút tua băng về 23:59: người chơi tự bấm, và nó tính là một lượt mới (mục 5.11).

### 2.2 Một trận đối kháng mẫu

**Dựng trên giấy** từ số liệu ở mục 5, không phải biên bản trận thật. Sân thượng T1. Đội 1: An + Quang. Đội 2: Linh + Sơn. Mỗi đội bắt đầu với 25 năng lượng.

| Giây | Diễn biến | Luật đang dạy |
|---|---|---|
| 0–8 | Linh lùi, đặt một vùng hóa chất giữa sân. An đứng ngoài mép, chờ | Linh mạnh khi có vùng, yếu khi bị áp sát |
| 9 | An nhảy qua vùng, trúng ba đòn thường (34 + 37 + 60), đòn ba hất Linh lên | Ba đòn đầu chưa bị giảm sát thương |
| 10 | Bấm Đổi khi đòn ba đang trúng: **Combo Tag**, tốn 25 năng lượng. Quang vào với 12 tick bất tử, đánh tiếp hai đòn (hệ số 0,9 rồi 0,8) | Đổi người để nối đòn, không chỉ để chạy |
| 14 | Linh rơi xuống, đổi sang Sơn. Linh ra ngoài, phần máu xám hồi dần | Dự bị chỉ hồi máu xám |
| 20 | Quang lao Va chạm vào vách tinh thể của Sơn, bị chặn, hở 18 tick | Vách chặn người, đạn và tia |
| 21 | Sơn vung Bổ vỉa. Quang bấm Đỡ trong 7 tick cuối: **bật lại**, Sơn choáng 30 tick, đội 1 thêm 12 năng lượng | Đọc dáng vung chậm, đỡ đúng lúc |
| 23 | Quang gọi **Assist** An: phân thân đứng thủ. Sơn đánh vào phân thân và ăn đòn trả | Assist hồi 12 giây, không đổi người đang điều khiển |
| 45 | Đội 2 dồn Quang vào góc. Đội 1 có đủ 50 năng lượng: **Emergency Tag**, An vào, Quang thoát | Thoát đòn đắt gấp đôi nối đòn |
| 70 | Linh kích nổ hai vùng, An gục. Quang buộc vào sân sau 40 tick | Hạ một người chưa hết trận |
| 95 | Quang hạ Linh khi hai vùng vừa dùng xong | Kích nổ xong là lúc Linh hở |
| 120 | Hết giờ. Đội 1: An 0%, Quang còn 620/1050 = 59%. Đội 2: Linh 0%, Sơn còn 530/1260 = 42%. **Đội 1 thắng** | So tổng tỷ lệ máu, người bị hạ tính 0 |

---

## 3. Cốt truyện

**Đã làm, chưa kiểm bằng người chơi.** Đường đi của cả sáu tuyến **đã kiểm** bằng `npx tsx tools/trace-routes.ts` (6 tuyến tới kết, 18 phép dò đạt). Lời văn mới được đọc thầm trên văn bản.

### 3.1 Dòng thời gian

| Khi nào | Việc | Thật hay hư cấu |
|---|---|---|
| 1956–1995 | Đại học Tổng hợp Hà Nội | Thật |
| 10/12/1993 | Nghị định 97/CP lập ĐHQGHN | Thật |
| 12/1993 | Lộc (Toán) hỏi một câu vụng. Phòng có ba người. Miên (Văn) ghi lại. Hai người thống nhất hai lớp giấy can: lớp trên chuyền tay, lớp dưới muốn xem phải hỏi Lộc | Hư cấu |
| 9/1995 | Trường tách. Lộc và Miên chép chung bài cuối. Miên chừa một dòng theo ý Lộc | Mốc tách trường thật; cảnh hư cấu |
| Năm 2067 | Hiện tại của truyện, hơn bảy mươi năm sau cuốn sổ. Đêm ra mắt ghi trong game là 08/12/2067 | Hư cấu |
| Chiều nay | Hà lên bảng với lời giải chưa xong, chỉ cho dùng trong phòng hôm ấy. An hứa | Hư cấu |
| Tối nay | An tải cả thư mục vào PARADOX, bật lọc "chỉ giữ lời giải ra đáp số" | Hư cấu |
| 23:59, lượt thứ nhất | Hà xin xóa bản thu, An xóa tên. Hà mất khỏi danh sách | Hư cấu |
| 00:03, cùng lượt ấy | Hà quay lại, thấy bài mình không tên và hỏi. An đáp: "Tên cậu." Hà rút dây mic rồi tự đi về qua tầng một. Lời Hà lúc này luôn bị che: "(Có lời. Người nói đã rút quyền.)" | Hư cấu |
| Sau đó | An soạn "Đừng xuống tầng một", điền "Dừng khi: Hà ở lại", khởi động lại bản dựng về 23:59. Mười một lượt như thế, lượt nào cũng đóng dấu "Không đạt" lúc 00:03. Tin phát ở đầu mỗi lượt sau đó | Hư cấu |
| Lượt đầu của người chơi | Là lượt thứ mười hai. Người của Nhà Khép tới xem ra mắt, cuống phiếu in số 12 | Hư cấu |

**Quy tắc thời gian.** Đồng hồ tường là giờ của bản dựng, bị An đóng băng ở 23:59. Máy thu chạy pin vẫn đếm. Băng chạm 00:03 thì hết dữ liệu, vì đó là lúc dây mic bị rút; để băng chạy qua mốc ấy thì vòng lặp tự hết. Không ai bị máy nhốt. Hai mốc khác nhau: 23:59 là việc An làm với cái tên; 00:03 là việc Hà tự chọn.

**Bối cảnh 2067.** Trường vẫn là trường. Tương lai lộ qua tem bảo trì, đồ cũ được giữ lại, khóa từ, giá tiền, ngày trên lịch; không xe bay, không thuật ngữ dày. Bản đồ không chép trường thật: chỉ giữ dãy nhà quanh sân, tường vàng, cửa chớp, mái ngói; không tên phòng ban, số phòng, biển tên thật.

**Bối cảnh 1993 và 1995.** Hơn bảy mươi năm trước hiện tại; người ở 2067 chỉ biết qua sổ, băng, lời kể. Bảng đen, phấn, giấy can, bút mực, máy thu băng chạy pin, đèn tuýp, xe đạp, phích nước. Không điện thoại, không từ "HAMIC", không tên trường sau 1995. Vật lạc năm xuất hiện có chủ ý: không cầm được và không có bóng. Đạo cụ, phòng học và nhóm học Toán – Văn đều do truyện đặt ra, chưa có nguồn. Việc tách trường là nền của cuộc chia tay, không phải nguyên nhân tai họa.

### 3.2 HAMIC trong truyện

HAMIC là nơi An thuộc về, nơi Hà bỏ ra về, và là căn phòng người chơi quay lại sau mỗi lần thua. Phòng có lịch trực, bảng, ấm trà ba cốc, ghế của Hà. CLB không phải tổ chức bí mật. Ở sáu kết, phòng hoặc cách CLB làm việc đều đổi: C2 trả quyền quản trị cho lịch trực, C1 cho người khác cầm phấn. Tên "Câu lạc bộ Toán tin HAMIC" có trong danh sách CLB công khai của Hội Sinh viên trường; căn phòng, kho đề và mọi hoạt động trong game là hư cấu.

### 3.3 Sơ đồ nhánh

```mermaid
flowchart TD
  P["pro · Mở đầu"] --> D1{"D1: cắm bộ lưu điện ở đâu?"}
  D1 -->|A| A["Phòng lưu trữ · Thư, Chi, Tín, Mộc"]
  D1 -->|B| B["Đường truyền · Kiên, Ngữ, Duy, Nhi, Khôi"]
  D1 -->|C| C["Lớp học · Yến, Mai, người ngồi cuối"]
  NK["Nhà Khép: lời mời ở A, B, C; gặp lại sau cú lật"] -.-> A & B & C
  A --> DA{"D2: tờ can duy nhất"}
  B --> DB{"D2: cuộn dây duy nhất"}
  C --> DC{"D2: tấm bảng duy nhất"}
  DA -->|cắt làm khóa| A1["A1 · Hai chìa khóa"]
  DA -->|phơi bản in| A2["A2 · Bản in khuyết"]
  DB -->|đường phát| B1["B1 · Bốn phút trực tiếp"]
  DB -->|đường thu hồi| B2["B2 · Tần số im lặng"]
  DC -->|tháo làm cầu| C1["C1 · Người ngồi cuối"]
  DC -->|giữ phòng| C2["C2 · Ca trực cuối cùng"]
```

Nhà Khép không phải một nhánh: nhận hay trả lời mời của họ không đổi D1, D2 hay kết.

**D1** (dự toán phút 36). Người chơi tự vác bộ lưu điện. Đứng trước mỗi ổ cắm thì thấy bốn dòng: cái gì còn chạy, cái gì tắt, ai phải tự xoay, dữ liệu nào mất. Nhả nút là chưa cắm. Không bốc thăm, không điểm thiện cảm. Hai nơi không có điện vẫn được nhắc lại trong nhánh: người ở đó thắp nến, xả băng giấy, chép tay.

**D2** (dự toán khoảng phút 96). Vật dùng chỉ có một và không chép thêm được. Bạn đồng hành và người trong nhánh nêu lý do cho cả hai phía. Ví dụ ở nhánh A: Quang chê hai chìa "Một người sốt là cả trường đứng chờ", Thư chê bản in "Mất hẳn thì in sai, lấy gì mà biết?".

Mỗi ngã rẽ khóa bằng nút `lock`. Chết không mở lại; muốn rẽ khác thì dùng bản lưu riêng hoặc chơi mới. Không có menu chọn kết.

### 3.4 Sáu tuyến

| Tuyến | Chuỗi việc sau D2 | Ba trùm theo thứ tự | Cơ chế trận cuối | Việc cuối người chơi tự làm | Được | Giá |
|---|---|---|---|---|---|---|
| **A1** · Hai chìa khóa | Làm khóa → tìm người giữ nửa mục lục → đưa hai xe sách qua giá xoay → tách bản trùng ở kho song song → mở ngăn 240 | Giải tích → Xác suất thống kê → Đại số tuyến tính | `g.a1.twin_basis` | Đặt chiếc ghế cuối | Bản gốc và phương pháp còn | Không ai mở một mình được, kể cả Thư; có người từ xa tới phải về không |
| **A2** · Bản in khuyết | In phần được phép → qua xưởng in 1995 → ghép ba bản thử → chặn máy tự điền tên | Đại số tuyến tính → Xác suất thống kê → Giải tích | `g.a2.roller_partition` | Đóng dấu đính chính cạnh tên An | Câu hỏi của Lộc được giữ kín | Bản gốc mất; một lỗi in sống qua nhiều khóa |
| **B1** · Bốn phút trực tiếp | Nối máy phát → leo giàn → chọn thứ được phát → giữ sóng bốn phút | Đại số tuyến tính → Giải tích → Xác suất thống kê | `g.b1.dependent_sources` | Gỡ từng tấm biển cùng Khôi | An tự nhận lỗi trước buổi diễn | Nhóm mất suất diễn |
| **B2** · Tần số im lặng | Rút máy phát → đưa xe gom qua dãy nhớ đệm → tách bản ghép → một mình xuống tầng một | Xác suất thống kê → Giải tích → Đại số tuyến tính | `g.b2.false_projection` | Dán lịch gặp từng nhóm | Xóa hết giọng ghép | Lời đồn vẫn lan |
| **C1** · Người ngồi cuối | Tháo bảng làm cầu → đi ngược đoàn người → tìm bước Lộc đã lược → phòng không kéo ai lên hộ | Xác suất thống kê → Đại số tuyến tính → Giải tích | `g.c1.limit_bridge` | Trao phấn | Cả lớp về đúng giờ | Kho đề không ra mắt |
| **C2** · Ca trực cuối cùng | Giữ bảng → xếp ca có ô nghỉ → ba lớp thiếu người → bảy tờ phiếu trắng | Giải tích → Đại số tuyến tính → Xác suất thống kê | `g.c2.absent_sample` | Tắt đèn | Chỉ lưu bài được tự nguyện gửi | An rời quyền quản trị; Hà gạch tên khỏi lịch |

Trong hai trận đầu của mỗi tuyến, trùm nhắm vào vật đang phải giữ rồi rút khi còn một nửa máu. Chỉ trận thứ ba có pha 2 và cơ chế riêng. Sau trận thứ ba, cả sáu tuyến gặp trùm cuối Toán Cao Cấp ở hai phòng liền nhau (5.8).

Mỗi tuyến còn có một cảnh lộ "Điều kiện dừng" (`*.dungkhi`) trước trận cuối và ba lần chạm Nhà Khép, xem 3.10 và 3.11.

**Điều kiện kết.** Tới kết khi đủ năm điều: đã khóa D1 và D2 đúng cặp; có `ev.two_clocks` trước D2; có `ev.msg_from_an` và `ev.ha_left_by_choice` trước trận cuối; thắng trận cuối; tự tay làm hành động cuối. Không kết nào đòi nhiệm vụ phụ, bí mật hay một đồng đội cụ thể.

**Tuyến khác nhau tới đâu.** Công cụ `trace-routes` bỏ cảnh kết rồi so hai tuyến cùng nhánh: không chung ID nào sau D2; mức giống về *kiểu* chơi là A 41%, B 44%, C 44%. Ở A và C hai tuyến giống nhau hơn bản trước (26% và 30%), vì cả sáu tuyến cùng nhận thêm khu rộng, Nhà Khép và nhiệm vụ phụ theo một khuôn.

### 3.5 Bí mật: gợi trước, giải đáp, có bỏ lỡ được không

| Chứng cứ | Gợi trước | Nơi có được (nút) | Bỏ lỡ được không |
|---|---|---|---|
| `ev.laugh_before_speech` | Vệt tiếng cười lệch khỏi hình | `pro.thu.25` | Không |
| `ev.blank_line_intent` | Nét mực nhỏ ngoài lề "Chừa một dòng. Lộc dặn." | `pro.mep.26` | Không, chính người chơi gấp mép giấy |
| `ev.cut_is_question` | Bảy vạch cắt, vạch nào cũng chỉ còn câu trả lời | `a.doc.16`, `b.phude.23`, `c.doichieu.10` | Không |
| `ev.two_clocks` | Kim tường đứng, ô số máy thu nhảy ngay ở phòng đầu | `a.dau.12`, `b.haibang.17`, `c.den.22` | Không, bắt buộc trước D2 |
| `ev.msg_from_an` | Dòng "Người gửi: An" ở phút 3; An chối là điện thoại nhảy giờ | `a1.ngan.14`, `a2.tay.14`, `b1.chon.49`, `b2.tangmot.15`, `c1.thang.24`, `c2.lich.28` | Không, bắt buộc trước trận cuối |
| `ev.ha_left_by_choice` | Ghế đẩy sát bàn, áo khoác đã lấy; Hà vẫn "đang nhập…" | `a1.ngan.25`, `a2.tay.27`, `b1.chon.49`, `b2.tangmot.15`, `c1.thang.18`, `c2.lich.43` | Không, cùng cảnh hoặc ngay sau tin 00:03 |
| `ev.delete_mismatch` | Nút xám và nút sáng ở thao tác đầu tiên | `a1.ngan.25`, `a2.tay.27`, `b.d2.08`, `c1.thang.70`, `c2.lich.79` | Không; B biết sớm hơn, ngay trước D2 |
| `ev.many_restarts` | Mười một vạch chì trên vỏ máy thu, ba ô cài đặt đã đánh dấu sẵn, cuống phiếu số 12 | Nghi ngờ ở `pro.caidat.08`; xác nhận ở `a1.dungkhi.06`, `a2.dungkhi.08`, `b1.dungkhi.09`, `b2.dungkhi.10`, `c1.dungkhi.10`, `c2.dungkhi.09` | Không, cùng chặng lộ tin |

Ba manh mối hai đồng hồ, mỗi nhánh một kiểu: **A** con dấu trên tờ can ghi 00:03 và số 240, trùng vạch hết băng; **B** chỉnh lệch hai băng âm để tách tiếng bấm máy khỏi tiếng chuông; **C** đèn lớp 1993 tắt dần theo số đếm băng trong khi kim tường đứng yên.

### 3.6 Ai biết gì, khi nào

| Dữ kiện | An | Thư | Kiên | Khôi | Người chơi |
|---|---|---|---|---|---|
| An xóa tên chứ không xóa bản thu | Biết từ đầu, tự coi "gần như nhau" | Khi An kể hoặc đọc phiếu | B: khi màn hình bật log | B: sớm nếu An nói thật với Khôi, không thì ở D2 | Tự bấm ở phút đầu, hiểu dần |
| Lớp cười trước khi người kể mở miệng | Mở đầu | Người phát hiện | Nghi bộ nối âm của mình | Không cần biết | Mở đầu |
| Phần bị cắt luôn là câu hỏi | Trước D2 | Đoán từ mở đầu | B: khi tháo lớp lọc | — | Trước D2, nhánh nào cũng có |
| Hai đồng hồ lệch nhau | Lờ đi | A: thấy cùng An | B: thấy cùng An | — | Tự so trước D2 |
| Tin 00:03 do An gửi | **Giấu** | A1, A2: cùng lúc với người chơi | B1, B2: đọc trên màn hình | B: sau khi lộ | Sau D2, trước trận cuối |
| Hà tự rời phòng | **Giấu** | Như trên | Như trên | — | Cùng cảnh |
| Vòng lặp do An tự bật, "dừng khi Hà ở lại" | **Giấu** | Theo tuyến, ở cảnh `*.dungkhi` | Như trên | — | Sau tin 00:03, trước trận cuối |
| Dòng trống là ý của Lộc | Sau cảnh gấp giấy | Khi đọc nét mực ngoài lề | — | — | Mở đầu |

Trước khi tin 00:03 lộ, mọi người coi nó là tin lạ, kể cả An trong lời nói. An chối "điện thoại nhảy giờ" ở mở đầu và câu ấy bị nhắc lại đúng lúc lộ.

### 3.7 Hà

Hà là nam, bạn thân nhất của An, lớn lên cùng nhau từ nhỏ tới đại học, như hình với bóng; ai cũng tưởng là một đôi, truyện không gọi tên tình cảm và không tuyến nào kết thành đôi. Hà không mất tích và không chờ được cứu. Hà chỉ có mặt qua tin nhắn, đồ vật và việc Hà tự làm. Hà không tha thứ ở kết nào, và có quyền không đến. Không tuyến nào phát lại tiếng của Hà, và câu Hà nói lúc 00:03 luôn bị che kể cả bằng chữ. Khi Nhà Khép xin phép dùng tên Hà, bác Đoan gọi hỏi và ở năm tuyến A1, A2, B2, C1, C2 màn hình máy cổng hiện đúng một chữ của Hà: "Không." Mỗi kết có một dấu hiệu Hà đang sống việc của mình: ký rút ngăn 240 (A1), gửi trả bản in kèm dấu hỏi (A2), hóa đơn dây mic 850.000 đồng (B1, giá năm 2067), "Tớ không đến đâu." (B2), lấy bài về (C1), gạch tên khỏi lịch trực (C2).

### 3.8 Nguyên tắc tương tác

**Đã làm và đã kiểm** (đếm bằng script và `trace-routes`).

- Toàn bộ truyện có 3.710 nút chữ và 726 bước tương tác (513 thao tác, 57 lựa chọn, 156 lần vào phòng): tỷ lệ 5,11. Chưa tính 187 điểm xem hoặc bấm trong phòng truyện.
- Bảy kiểu thao tác: chọn nút (166), giữ (168), gấp (16), đặt vào chỗ (113), hai người cùng giữ (18), chỉnh cho khớp (30), đóng dấu (2).
- Một tuyến đi trọn đường chính gặp 624–691 dòng chữ và 102–122 thao tác.
- Phòng khám phá: phòng không mục tiêu, mỗi vật dẫn tới một cảnh ngắn rồi trả người chơi về phòng.
- 94 trên 138 phòng cốt truyện thắng được mà không cần đánh ai.

### 3.9 Thời lượng

| Tuyến | Công cụ ước cho bản hiện tại | Mục tiêu cộng từ nhiệm vụ chính | Dự toán bản đầy đủ |
|---|---|---|---|
| A1 | 132 phút | 59,5 | 231 |
| A2 | 124 phút | 57 | 225 |
| B1 | 122 phút | 55,5 | 226 |
| B2 | 123 phút | 56 | 230 |
| C1 | 138 phút | 68 | 235 |
| C2 | 142 phút | 69 | 240 |

Cả ba cột đều **chưa đo**. Cột đầu là số giây giả định cho mỗi bước nhân lên, gồm cả vài nhiệm vụ phụ trên đường công cụ đi; cột giữa là mục tiêu biên kịch tự đặt. Hai cột lệch nhau hơn hai lần, nên không cột nào dùng để hứa giờ chơi được. Khung của đề là 36 + 60 + 85 + 35 = 216 phút, chơi sâu 402 phút. Bản hiện tại chưa đạt và GDD không coi nó là đạt.

### 3.10 Nhà Khép

**Đã làm, chưa kiểm bằng người chơi.** Thiết kế: `docs/design/antagonists.md`; luật: bible §18.

Tổ chức giả tưởng, không ám chỉ đơn vị nào có thật. Họ nhận bản thu còn chỗ trống, lấp cho kín rồi dán tem "đã khép". Luật nghề của họ có kẽ hở: "Có tên thì phải hỏi. Không tên thì khỏi hỏi." An vừa xóa một cái tên, nên họ tới.

| Người | Việc ở Nhà Khép | Có thoại ở | Kết cung |
|---|---|---|---|
| Cô Cẩm, 58 | Chủ nhà | C2 | Không bao giờ nhận sai |
| Trác, 34 | Đi mời khách | Mở đầu, B, B1 | Mất mối, không hiểu vì sao |
| Lựu, 37 | Ký thay người vắng | A, A1 | Ký lại tên mình một lần |
| Huân, 23 | Dán tem, làm tròn · **đấu sĩ** | C, C1 | Viết ra phần lẻ |
| Lãng, 31 | Lau dấu sửa · **đấu sĩ** | A2 | Đi, bỏ lại cái giẻ |
| Quyên, 29 | Thợ khép giỏi nhất · **đấu sĩ** | B2 | Bỏ nhà mà đi lúc 00:04 |
| Tùng, 18 | Học việc | Mở đầu, C, C2 | Xin nghỉ việc |
| Bác Đoan, 61 | Soát phiếu ngoài cổng, làm công | A, A1, A2, B, B1, B2, C1, C2 | Gọi một cuộc điện thoại |

**Họ xin gì.** Ở A: ký thay Lộc để lấy bản đủ chữ. Ở B: đồng ý thay Hà cho một câu lấp vừa chỗ im. Ở C: điểm danh hộ người đã về để có buổi học tròn. Sau cú lật, họ chào "một Hà ở lại". Món ấy không bao giờ được giao và người chơi không bao giờ thấy. Nhận thì đi tiếp dễ hơn nhưng phải sửa lại bằng tay, rất lâu; trả thì hoặc phải đánh, hoặc phải giữ.

**Họ không làm gì.** Không bấm nút xóa, không đánh dấu ô cài đặt, không bật lại băng, không làm Hà rời phòng. Họ vắng mặt ở cảnh lỗi, cảnh lộ tin, cảnh hết băng và hành động cuối của mọi kết. Người Nhà Khép quên qua vòng như mọi người; chỉ cuống phiếu giữ số.

**Ba phòng đối thủ.** Mỗi phòng có một người của Nhà Khép làm đối thủ, một mình, do máy cầm. Mọi đòn báo trước ít nhất 24 tick. Thua thì họ lùi ra, không ngã.

| Phòng | Đối thủ | Thắng bằng đánh | Thắng không cần hạ | Tránh hẳn |
|---|---|---|---|---|
| `room.a2.lau_dau` | Lãng, 1300 máu | Hạ hết máu (`danh_lui`) | Che mẫu giấy đủ 35 giây (`che_du`), không phải đánh | Chìa tay cho lau |
| `room.b2.cai_hop` | Quyên, 1350 máu | Hạ hết máu | Đừng để bóng diễn lại đánh trúng: năm lần trượt là hết băng (`concede`) | Giữ hai cánh cửa chờ hộp hết pin |
| `room.c1.phan_le` | Huân, 1250 máu | Hạ hết máu | Bóc đủ năm con tem, mỗi tem bằng hai đòn khác nhau (`concede`) | Ký nhận, bỏ dòng cuối |

Game ghi lại cách thắng và câu thoại sau trận đổi theo. Luật ở `src/sim/rival.ts`. Phép thử bắt buộc theo bible §18.8 là hỏi người đọc "ai làm ra vòng lặp"; **chưa chạy**.

### 3.11 Cú lật và vòng lặp

**Đã làm, chưa kiểm bằng người chơi.**

1. **Trước cú lật,** mỗi lần gục An tỉnh lại lúc 23:59 và coi đó là lỗi khởi động. Bạn đồng hành quên; máy thu, vạch chì, cuống phiếu và Thư (đếm bằng sổ) thì không.
2. **Cú lật** nằm ở cảnh `dungkhi` của mỗi tuyến, ngay sau tin 00:03: mười một dòng "Không đạt", rồi "DỪNG KHI: HÀ Ở LẠI. NGƯỜI ĐẶT: AN."
3. **Sau cú lật,** nút ở màn tỉnh dậy đổi thành "Khởi động lại" và phải giữ, vì bật lại giờ là việc An cố ý.
4. **Tự tua băng.** Ở phòng HAMIC (`pro.tua.07`) và công tắc của chị Nga ở nhánh B, người chơi tự đưa băng về 23:59. Hiệu ứng `rewind` cộng một lượt đúng như một lần gục, nhưng có trần: đủ số lượt ghi trong dữ liệu (hiện là 3) thì bấm thêm không cộng nữa. Nhờ vậy hai nhiệm vụ cần đổi lượt không bắt người chơi phải thua.
5. **Thoát** là để băng chạy qua 00:03 và không bấm nữa.

---

## 4. Danh mục nội dung

Dữ liệu chỉ mục nằm ở `content/catalog/`: `npcs.json`, `items.json`, `eggs.json`, `reactions.json`, `fighters_design.json`. Bốn tệp đầu trỏ tới ID thật; tệp cuối là bản thiết kế cũ của năm đại diện khoa, số đang chạy ở `content/combat/fighters_reps.json`. Hai tệp mới là `enemies.json` (14 loài) và `barks.json` (câu nói trong trận). Game chưa đọc thư mục này; riêng `barks.json` chưa có mã nào phát.

| Mốc gợi ý của đề | Đang có | Nhãn |
|---|---|---|
| 12 NPC | 35 người có tên và có thoại, không kể An và bốn bạn đồng hành; đủ 12 trường | Đã làm, chưa kiểm bằng người chơi |
| 20 vật phẩm | 20 nâng cấp chạy trong trận | Đã làm và đã kiểm (`tests/sim/ext_upgrades.test.ts`) |
| 12 Easter egg mới | 23 bí mật có cờ và dòng nhật ký, thêm vé xe trang 42 của đề | Đã làm, chưa kiểm bằng người chơi |
| 6 kết hợp liên khoa | 6 phản ứng chạy trong trận, phủ đủ sáu cặp của bốn đấu sĩ đầu; 6 kết hợp nữa mới thiết kế | Đã làm và đã kiểm (`tests/sim/reactions.test.ts`) · Mới thiết kế |

### 4.1 Mười bảy đấu sĩ

Cả mười bảy người **chơi được** trong Đối kháng, tức 136 cặp. Trong truyện, An có thể đi cùng Quang, Linh, Sơn, Đạt. Chín nhân vật nền của đề ở bảng dưới; bốn người thêm sau ở bảng kế; bốn đấu sĩ trường bạn ở bảng thứ ba. Tên và số của từng chiêu ở mục 5.2 và 4.2.

| Nhân vật | Muốn gì | Khuyết điểm | Hình dáng, vật cầm | Màu · biểu tượng | Lối chơi | Khắc chế |
|---|---|---|---|---|---|---|
| **An** · HAMIC | Buổi demo chạy trơn, không ai thấy lời giải dở | Sửa trước khi hỏi; giấu chuyện mình làm | Tóc bob tới cằm cài bút chì, áo khoác ngắn, váy xếp ly, dải giấy can; thước ngoặc vuông | Đỏ HAMIC · dấu ngoặc | Lặp đòn vừa trúng, đặt mốc quay về | Tầm ngắn. Lặp mãi một đòn thì yếu dần. Đánh vỡ mốc là mất đường lui |
| **Minh** · Toán–Cơ–Tin | Lời giải đẹp | Hay sửa lời người khác; từng chép mà không hiểu | Dáng thẳng, hẹp; hai kiếm song song | Xanh lam · hai mũi tên | Song kiếm, phản xạ đạn | Máu ít. Không có gì chống lại vùng và đòn đất |
| **Quang** · Vật lý | Mọi thứ chuyển động | Sợ đứng yên một mình | Vai rộng, băng trán; quả nặng trên dây | Xanh trời · mũi tên | Tích đà, hút, húc | Bắt đứng yên thì mất đà. Va chạm hụt là hở lâu |
| **Linh** · Hóa | Quy trình được tôn trọng | Gắt khi ai bỏ bước; từng vội làm hỏng mẫu | Áo choàng dài, kính trên trán; bình tam giác | Vàng · giọt | Bày vùng, kích nổ | Máu ít. Áp sát khi chưa có vùng |
| **Vy** · Sinh | Cho mọi thứ đủ thời gian | Ngại nói "không" | Tóc xoăn thành khối tròn, bình tưới | Lục ngọc · lá mầm | Gieo bào tử, đổi dạng rễ hoặc cánh | Dọn bào tử trước khi chín |
| **Dương** · Địa lý | Ai cũng biết mình đang ở đâu | Lạc trong chuyện người | Gi-lê nhiều túi, ống bản đồ | Xanh thép · ghim | Cắm mốc, dựng nền | Kéo ra xa mốc |
| **Sơn** · Địa chất | Đứng vững cho người khác dựa | Chậm hiểu mà ngại hỏi lại | Mũ tròn, vai vuông; khiên lục giác | Lục · tinh thể | Vách, sóng địa chấn | Chậm, đòn không yếu. Nhảy là tránh được sóng |
| **Lam** · Môi trường | Không để rác cho người sau | Luôn là người dọn, mệt mà không nói | Tạp dề, găng dài, cuộn dây | Xanh tím · vòng dây | Trói bằng dây, xóa vùng nguy hiểm | Đấu với người không dùng vùng thì mất nửa bộ chiêu |
| **Phong** · HMO | Ở trên cao nhìn xuống | Đoán sai thì im | Mảnh, áo gió; quạt gió | Cam · xoáy hở | Đánh trên không, tạo luồng khí | Yếu dưới đất. Chờ lúc bổ nhào xong |

Màu ở bảng theo nhận diện của đơn vị nhân vật đại diện (`docs/art/08_nhan_vat_theo_don_vi.md`), chỉ mượn màu, không logo trên người. Màu này nằm trong rig, là hình mặc định của game; `?gfx=off` mở hình vẽ tạm cũ để so.

| Đấu sĩ thêm | Muốn gì | Khuyết điểm | Hình dáng, vật cầm | Lối chơi | Khắc chế |
|---|---|---|---|---|---|
| **Đạt** · HSGS, lớp 11, "Học sinh giỏi sẵn" | Nộp một xấp đề không vết tẩy | Giấu tờ sai vào trong áo, không cho ai xem | Áo nỉ xanh rộng phồng nháp, tập đề cuộn, dép lê | **Rút nháp**: Toán → Lý → Hóa → Sinh, trúng thì rút tiếp ngay | Máu ít nhất dàn (700). Trượt một tờ là chờ lâu |
| **Quyên** · Nhà Khép | Không phải là người duy nhất cứ chạy lại mãi | Chưa gọi cho người bạn thật lần nào | Hộp gỗ, băng | Bóng diễn lại chuỗi vừa đánh đúng chỗ cũ | Bước khỏi chỗ cũ: bóng trượt thì băng ngắn đi |
| **Lãng** · Nhà Khép | Xong việc như chưa có ai tới | Sợ có người nhận ra mình | Giẻ lau dài | Xóa đồ và đạn của đối thủ, để lại vệt trơn | Người không đặt đồ thì Lãng mất nửa bộ chiêu |
| **Huân** · Nhà Khép | Mọi con số đứng yên | Không kể ra bài kiểm tra năm mười lăm tuổi | Con dấu, tem | Dồn phần lẻ, dán cột tem khóa chiêu | Đánh tem bằng hai đòn khác nhau thì tem bong, phần lẻ mất hết |

Đạt là con trai, giỏi thật và truyện không chế giễu điều đó; cung của Đạt là để người khác thấy một tờ sai. Nhà Khép không vào đội An trong truyện; ba người kia chỉ chọn được ở Đối kháng.

| Đấu sĩ trường bạn | Lối chơi | Khắc chế |
|---|---|---|
| **Kiên** · Công nghệ | Cắm loa rồi biến đoạn dây giữa mình và loa thành đòn | Áp sát; phá loa là mất nửa bộ chiêu |
| **Ngữ** · Ngoại ngữ | Kẹp thẻ vào đối thủ rồi đổi chỗ với họ | Đánh nhẹ; thẻ trượt thì tay không |
| **Thư** · Nhân văn | Đỡ để có phiếu, dùng phiếu vá lại máu xám | Sát thương thấp, đứng yên lúc vá, sợ đòn kẹp |
| **Giang** · Bách khoa | Vào gần rồi kẹp, phá thế đỡ | Chậm, tay ngắn, kẹp trượt thì hở lâu |

Bốn người này **đã làm, chưa kiểm bằng người chơi**, chỉ có ở Đối kháng. Kiên, Ngữ, Thư vẫn là nhân vật truyện nhưng không rủ đi cùng được; Giang là người mới, không có mặt trong truyện. Đây là chỗ lệch đề có chủ ý (8.5). Đơn vị ngoài Trường Đại học Khoa học Tự nhiên chỉ gọi bằng mác ngắn (Bách khoa, Công nghệ, Ngoại ngữ, Nhân văn…), không ghi tên trường. Thiết kế: `docs/design/doi_khang_truong_ban.md`.

**Khám phá và một biến cố** (thoại trích từ game, chín nhân vật nền):

| Nhân vật | Tương tác khám phá đang có | Trước biến cố | Sau biến cố |
|---|---|---|---|
| An | Gấp mép giấy, đặt lại nhãn, sửa thứ mình làm hỏng | "Xong rồi nhé." | "Tớ xóa bản thu rồi. Lần này đúng là bản thu." |
| Minh | Đọc quy luật dãy số mục lục (`M-A1-03`) | "Bà xem này: mục thường đánh số liền nhau. Chỗ giữ riêng mới là số nguyên tố." | "Ngày trước tôi chép nguyên một trang như thế này. Điểm cao. Chẳng hiểu gì." |
| Quang | Chuyển vật nặng (`room.pro.cho_loa`) | "Tên mà cũng rơi được cơ à?" | "Thế mà An bảo tôi là lỗi hiển thị." |
| Linh | Mở cửa bị mực bít, theo ba bước | "Mất ở bước nào, cậu tìm ra chưa?" | "Ra là mất ở bước ấy. Cậu hỏi Hà có cho nhắc tên chưa?" |
| Vy | Rễ tách vách (`M-C-06`) | "Đừng đẩy vội. Rễ đang tìm chỗ, lát nữa vách tự tách." | Nếu An kéo: "Vậy tớ bê cây ra chỗ khác nhé. Nó giật mình rồi." |
| Dương | Gấp bản đồ tìm ô thừa (`M-A1-09`) | "Phải có người biết cửa ở đâu chứ." | "Thế là có lối sau. Để mình tô đậm ô này lên." |
| Sơn | Đỡ dầm cho người qua (`room.pro.giu_vom`) | "Đoạn “tìm tên” tớ chưa hiểu lắm." | "Đoạn “tìm tên”… giờ thì tớ hiểu." |
| Lam | Lọc mực mở lối tắt (`room.b2.bo_dem_tat`) | "Tớ quét từ tối đến giờ." | "Đầy xô rồi. Tớ mang lên trên, không để lại đây đâu." |
| Phong | Tạo luồng khí trên giàn (`room.b1.gian_gio`) | "Đấy, bảy mươi phần trăm." | "Thật ra tớ đoán năm mươi thôi. Sợ cậu không leo." |

**Vì sao An không trùng Minh.** An thuộc CLB, nên có thể cùng khoa với Minh mà vẫn chơi khác. An làm việc với *thời gian*: đòn của An phụ thuộc vào cái vừa xảy ra. Minh làm việc với *hướng*: đòn của Minh phụ thuộc vào đường đạn đang bay tới. An không chép chiêu của người khác, chỉ lặp đòn của chính mình ở 70% sức, và lặp cùng một đòn thì mỗi lần yếu dần. Đó là chỗ chặn để An không thành lựa chọn luôn thắng. Máy đấu máy cho An 49,0% thắng ở mức thường và 55,7% ở mức khó, chưa nói gì về người thật.

### 4.2 Bộ chiêu của năm đại diện khoa, Đạt và ba người Nhà Khép

**Đã làm, chưa kiểm bằng người chơi.** Số ở `content/combat/fighters_reps.json`, `fighter_dat.json`, `fighter_quyen.json`, `fighter_lang.json`, `fighter_huan.json`. Cột số là startup/active/recovery tính bằng tick, rồi sát thương, rồi hồi chiêu. Ô không có sát thương nghĩa là đòn tạo vật.

| Nhân vật · tag | HP / tốc độ | Đòn 1 | Đòn 2 | Đòn 3 | Trên không | Kỹ năng 1 | Kỹ năng 2 | Tuyệt kỹ | Assist |
|---|---|---|---|---|---|---|---|---|---|
| Minh · `vector` | 910 / 2,7 | 4/3/8; 26 | 4/3/10; 28 | 7/4/15; 46 | 5/4/9; 34 | 5/10/16; 38; hồi 320 | 10/4/18; 78; hồi 280 | 16/40/20 | 12/6/14 |
| Vy · `spore` | 860 / 2,2 | 7/3/11; 34 | 7/3/12; 36 | 11/4/18; 52 | 8/4/12; 40 | 12/2/14; hồi 200 | 14/2/12; 30; hồi 240 | 20/44/20 | 10/2/14 |
| Dương · `coord` | 1000 / 2,3 | 7/3/12; 38 | 8/3/13; 40 | 12/4/18; 64 | 8/4/11; 42 | 8/2/12; 28; hồi 180 | 12/2/14; hồi 300 | 18/40/20 | 8/2/14 |
| Lam · `vine` | 920 / 2,35 | 9/3/13; 34 | 9/3/14; 36 | 13/4/20; 56 | 9/4/12; 40 | 14/6/16; 24; hồi 240 | 12/8/16; 44; hồi 300 | 20/46/22; 60+130 | 8/4/14; 34 |
| Phong · `wind` | 950 / 2,6 | 6/3/10; 30 | 6/3/11; 32 | 10/4/17; 50 | 5/5/8; 40 | 12/2/12; hồi 220 | 10/10/20; 80; hồi 260 | 20/48/22; 35+35+140 | 8/4/14; 34 |
| Đạt · theo tờ đang rút | 700 / 2,6 | 5/3/11; 19 | 6/3/12; 21 | 10/4/19; 34 | 6/4/10; 32 | bốn tờ, hồi 230 mỗi tờ | 3/2/9; hồi 120 | 18/44/22; 16+16+16+62 | 9/2/14 |
| Quyên | 1000 / 2,4 | 6/3/10; 34 | 6/3/12; 38 | 10/4/17; 60 | 6/4/9; 38 | 7/2/10; hồi 260 | 3/20/16; hồi 300 | 18/40/22; 45+45+95 | 8/2/16 |
| Lãng | 860 / 2,4 | 7/3/10; 32 | 7/3/12; 35 | 12/4/20; 48 | 7/4/9; 38 | 9/10/15; 46; hồi 330 | 3/2/6; hồi 280 | 20/26/24; 60+125 | 9/9/14; 60 |
| Huân | 1020 / 2,35 | 6/3/11; 35 | 6/3/12; 38 | 10/4/18; 60 | 7/4/10; 40 | 9/2/14; hồi 260 | 14/4/24; 62; hồi 200 | 20/34/24; 45+45+90 | 9/3/16; 46 |

| Nhân vật | Kỹ năng 1 | Kỹ năng 2 | Nội tại | Tuyệt kỹ | Assist |
|---|---|---|---|---|---|
| Minh | **Mặt phản xạ** · dựng hai lưỡi, đạn chạm vào thì bật ngược theo góc tới. Ai đứng sát thì bị đẩy ra | **Cắt chéo** · lướt xuyên qua mục tiêu theo đường chéo | **Đổi hướng** · giữ hướng khác giữa lúc Cắt chéo để bẻ hướng, một lần mỗi cú lướt | **Tổng hai vectơ** · hai đường kiếm gặp nhau ở chỗ mục tiêu sẽ tới. Đổi hướng kịp thì tránh được | **Kiếm xuyên sân** · một đường kiếm chạy hết sân, xuyên qua mọi người |
| Vy | **Gieo bào tử** · để lại một đám sát đất, tối đa ba. Một giây sau thì chín, địch chạm vào là nở | **Đổi dạng** · rễ: đứng vững, với xa. Cánh: chạy nhanh, nhảy cao, đánh nhẹ hơn | **Đủ thời gian** · bào tử để càng lâu càng mạnh, tối đa 1,5 lần | **Mùa nở** · mọi đám bào tử nở cùng lúc, thêm ba đám nở dần về phía trước | **Để lại một chậu** · hồi một ít máu xám cho người đang đánh, để lại một chậu bào tử đã chín |
| Dương | **Cắm mốc** · đặt mốc tọa độ trước mặt, tối đa hai. Địch đánh vào thì mốc gãy | **Dựng nền** · nền tạm nối hai mốc trong 4 giây, trồi lên thì hất người đứng giữa | **Biết mình ở đâu** · đứng gần mốc thì đòn mạnh thêm 10% | **Về đúng chỗ** · kéo mọi địch về mốc gần nhất rồi nện xuống. Chưa có mốc thì cắm một cái | **Lối tắt** · cổng ngắn đưa đồng đội tới trước một đoạn, đẩy người đứng ở cửa ra |
| Lam | **Quăng dây** · dây quăng tầm xa, trúng thì trói chân một lúc. Người bị trói vẫn đỡ và đánh được | **Gom rác** · xóa đạn và vùng nguy hiểm quanh mình, đẩy người đứng gần | **Cái này rồi đi đâu** · mỗi thứ dọn được thành 6 năng lượng | **Không để lại gì** · dây quét cả sân hai lượt, dọn sạch đạn và vùng của địch | **Dọn chỗ** · gỡ trạng thái xấu cho đồng đội, dọn đạn và vùng quanh đó |
| Phong | **Cột gió** · luồng khí đi lên, ai đứng vào cũng được nâng. Địch bị hất một lần mỗi cột | **Bổ nhào** · lao chéo xuống. Đang đứng dưới đất thì bật lên trước | **Bảy mươi phần trăm** · có thêm một lần nhảy trên không, thấp hơn lần đầu | **Áp thấp** · xoáy hút hai nhịp rồi hất tung cả sân | **Nâng lên** · hất tung địch, nâng cả đồng đội |
| Đạt | **Rút nháp** · bốn tờ dưới đây, theo thứ tự | **Lật trang** · cất môn này vào áo như tờ gạch, bớt hai giây hồi Rút nháp. Lùi xuyên qua đòn thì tờ kế mạnh hơn | **Rút nháp** · Toán, Lý, Hóa, Sinh lần lượt. Trúng thì rút tiếp ngay, mạnh dần. Trượt thì chờ lâu | **Nộp cả nháp** · tung cả tập kín sân. Môn đã rút, kể cả tờ gạch, đều thêm sức; tờ trúng thêm gấp đôi | **Nhắc bài** · phóng máy bay giấy, bớt ba giây hồi chiêu cho người đang đánh |
| Quyên | **Diễn lại** · bóng đánh lại chuỗi vừa rồi, đúng chỗ cũ. Trượt thì băng ngắn đi | **Thuộc lời** · bắt đòn đối thủ đã lặp lại và trả đúng đòn ấy. Đòn mới thì xuyên qua | **Cuộn băng** · năm đoạn. Bóng đánh trượt thì mất một, nghỉ ngoài sân thì tua lại | **Cả cuộn** · ba nhịp quanh mình. Băng còn dài thì mạnh hơn | **Nhắc vở** · bóng đánh trọn ba nhịp ngay trước mặt |
| Lãng | **Lau một lượt** · lướt tới, xóa đồ và đạn của đối thủ. Chỗ vừa lau trơn hai giây | **Xóa dấu** · bỏ thế thu tay, gỡ hiệu ứng, mờ đi một lát. Đòn lớn thì hiện rõ | **Không để vết** · mỗi món lau được trả năng lượng và rút hồi chiêu | **Như chưa có ai** · xóa mọi đồ của đối thủ trên sân rồi quét hai lượt | **Lau hộ** · lướt qua, gỡ hiệu ứng xấu cho người đang đánh |
| Huân | **Dán tem** · dựng một cột. Đứng lâu trong cột thì bị khóa chiêu hai giây | **Làm tròn** · đòn chậm, thu hết phần lẻ. Hụt hay bị đỡ là mất trắng | **Phần lẻ** · đòn nhẹ trúng thì ghi, tối đa năm. Bị bóc một tem thì mất hết | **Đủ** · ba cột nối nhau, thu cả phần lẻ | **Giữ chỗ** · đẩy một nhịp, dán tem dưới chân đối thủ |

**Bốn tờ nháp của Đạt:**

| Tờ | Startup/active/recovery | Sát thương | Việc |
|---|---|---|---|
| Nháp Toán: Gạch chéo | 8/4/15 | 58 | Lướt thẳng tới, xóa một viên đạn trên đường. Chạm là dừng. |
| Nháp Lý: Lò xo | 11/6/16 | 42 | Kéo đối thủ về ngay trước mặt. |
| Nháp Hóa: Giọt chuẩn | 9/2/14 | 58 (khi vật nổ) | Đặt một giọt phía trước, một phần năm giây sau thì nổ. |
| Nháp Sinh: Ươm nhanh | 9/2/13 | 58 (khi vật nổ) | Đặt một mầm. Mầm chín thì đối thủ chạm vào là nở. Mỗi lúc một mầm. |

Mỗi tờ là bản gọn của một đấu sĩ khác: yếu hơn khi đứng riêng, mạnh khi nối thành chuỗi. Dễ cầm, khó giỏi.

### 4.3 Sáu kết hợp đang chạy và sáu kết hợp thiết kế

Phản ứng tra theo **cặp tag**, không theo cặp người. Chín tag của chín nhân vật nền cho 36 cặp, nhờ vậy không phải viết riêng 36 chiêu đôi. Đạt mượn tag của tờ đang rút; ba người Nhà Khép không có tag.

| ID | Cặp | Người | Chuyện xảy ra trên sân |
|---|---|---|---|
| `reaction.lap_lo_lung` · Lặp lơ lửng | `echo` + `kinetic` | An + Quang | Mục tiêu vừa bị hút mà trúng dư ảnh thì treo lơ lửng |
| `reaction.no_lai` · Nổ lại | `echo` + `chem` | An + Linh | Dư ảnh kích lại vùng hóa chất đã nổ |
| `reaction.vo_tinh_the` · Vỡ tinh thể | `echo` + `crystal` | An + Sơn | Tinh thể vỡ thành năm mảnh bắn tỏa |
| `reaction.keo_vung` · Kéo vùng | `kinetic` + `chem` | Quang + Linh | Vùng hóa chất bám theo mục tiêu đang bị hút |
| `reaction.song_chan` · Sóng chấn | `kinetic` + `crystal` | Quang + Sơn | Húc vỡ vách, sóng chạy theo hướng húc |
| `reaction.ket_tinh` · Kết tinh | `crystal` + `chem` | Sơn + Linh | Vùng kết tinh thành bẫy giữ chân |

Một trong sáu cặp này có An đại diện HAMIC; đề không nói rõ cặp có An có tính là "liên khoa" hay không, GDD tính là có. Sáu kết hợp thiết kế thêm (tag của năm đại diện khoa; năm người đã chơi được, còn sáu phản ứng này **chưa vào trận**):

| Tên | Cặp | Hiệu ứng |
|---|---|---|
| Mưa phấn hoa | Phong + Vy | Gió nhấc đám bào tử thành mây ngang tầm nhảy 3 giây; địch trong mây chậm 25% |
| Đường nối hai điểm | Minh + Dương | Kiếm khí đi vào mốc này, ra ở mốc kia, tối đa một lần |
| Giàn leo tinh thể | Lam + Sơn | Khối tinh thể thành giàn cao gấp đôi trong 4 giây, phe mình leo được |
| Mẻ lên men | Vy + Linh | Vùng ngừng ăn mòn, phồng lên gần một giây rồi hất tung |
| Dây căng | Lam + Quang | Địch đang dính dây bị hút tới rồi bật ngược về gốc dây |
| Nét chép ngược | Minh + An | Đường kiếm hiện lại theo chiều ngược, 60% sức |

Đã gộp "Phong + Dương: gió đi qua mốc" vào Đường nối hai điểm vì chơi giống nhau.

### 4.4 Hai mươi nâng cấp

**Đã làm và đã kiểm về luật**, chưa kiểm bằng người chơi. Chọn một trong ba sau phòng có thưởng. Mất khi tử trận. Không mang sang Đối kháng. Giá của Mực chưa khô và Cà phê đã giảm ở đợt cân bằng, vì trước đó cầm vào chỉ có hại. Đồ nguyền luôn hiện cái giá trước khi nhận.

| ID | Tên | Tác dụng | Cái giá | Kho thưởng |
|---|---|---|---|---|
| `up.thuoc_chia_khoang` | Thước chia khoảng | Né đúng lúc xong, đòn trúng kế tiếp trong 2 giây mạnh hơn 50%. |  | basic, gt |
| `up.day_keo_dai` | Dây kéo dài | Đòn cận chiến với xa hơn 25%. |  | basic, gt, ds, xs |
| `up.toan_cao_cap_vnu` | Đề cương Toán cao cấp | Tập đề cương dày của bạn Trường Quốc tế. Mang thêm 4 món khác: cứ 10 đòn trúng, sách giáng xuống. |  | basic, gt, ds, xs, boss |
| `up.ve_xe_42` | Vé xe trang 42 | Cứ 42 đòn trúng trong một phòng: hồi ngay Tag và Assist, thêm 42 năng lượng. |  | basic, xs |
| `up.tra_da` | Cốc trà đá đầy tràn | Khi năng lượng đang đầy, mỗi đòn trúng hồi máu xám cho người dự bị. |  | basic, boss |
| `up.but_chi_hai_dau` | Bút chì gọt hai đầu | Đòn thứ ba của chuỗi đánh cả phía sau lưng. |  | basic, gt |
| `up.ao_mua` | Áo mưa dùng chung | Đổi người xong, chặn hẳn đòn đầu tiên trong 3 giây. |  | basic, ds, boss |
| `up.cuc_tay` | Cục tẩy mòn | Né sát đòn: xóa đạn và vùng nguy hiểm quanh mình. |  | gt, boss |
| `up.chuong_het_tiet` | Chuông hết tiết | Cứ 20 giây chuông reo. Đánh trúng trong 1 giây sau đó: mọi kỹ năng hồi ngay. |  | gt, boss |
| `up.bai_sach` | Bài trình bày sạch | Đỡ đúng lúc: kỹ năng kế tiếp không mất hồi chiêu. |  | gt |
| `up.kinh_doi_co_so` | Kính đổi cơ sở | Trong 2 giây sau khi đổi người, lực đẩy ngang thành hất lên. |  | ds |
| `up.giay_than` | Tờ giấy than | Gọi Assist xong, đòn trúng kế tiếp trong 3 giây lặp lại với một nửa sức. |  | ds |
| `up.thoi_khoa_bieu` | Thời khóa biểu chép chung | Dùng Tag thì Assist hồi nhanh thêm 2 giây, và ngược lại. |  | ds |
| `up.hai_be_lech_nhip` | Hai bè lệch nhịp | Địch vừa trúng đòn của người này, người kia đánh tiếp trong 3 giây thì mạnh hơn 60%. |  | ds |
| `up.hop_phieu` | Hộp phiếu | Trúng bằng 5 chiêu khác nhau: hộp mở, địch ở gần choáng 1 giây. |  | xs |
| `up.phieu_trang` | Phiếu trắng | Để yên một kỹ năng 10 giây: lần dùng kế tiếp mạnh hơn 40%. |  | xs |
| `up.nhip_go_hut` | Nhịp gõ hụt | Đánh hụt 3 đòn thường: đòn trúng kế tiếp mạnh gấp đôi. |  | xs |
| `up.muc_chua_kho` | Mực chưa khô **(nguyền)** | Mọi đòn mạnh hơn 30%. | Máu tối đa giảm 5%. Dự bị không hồi máu xám. | basic, ds, xs, boss |
| `up.ca_phe_2359` | Cà phê lúc 23:59 **(nguyền)** | Chạy nhanh hơn 15%, kỹ năng hồi nhanh hơn 30%. | Ở quá 75 giây trong một phòng: chịu đòn nặng thêm 3% mỗi 10 giây, tối đa 12%. | basic, xs, boss |
| `up.lam_het` | Nhận làm hết phần nhóm **(nguyền)** | Mọi đòn mạnh hơn 30%. | Đổi người hồi lâu gấp đôi. Phòng buộc phải đổi người thì không tính. | boss |

Hai món cố ý trông vô dụng: *Vé xe trang 42* chờ đúng 42 đòn, *Đề cương Toán cao cấp* chỉ chạy khi mang đủ bốn món khác.

### 4.5 Mười hai trường

Phạm vi: 12 trường trong danh mục tuyển sinh đại học chính quy 2026 của ĐHQGHN, truyện mượn nguyên cho năm 2067 (9 trường thành viên, 3 trường trực thuộc). Gặp qua việc họ đang làm, rồi mới biết tên. Không ai đại diện cho nhận xét về trường thật.

| Trường | Nhân vật | Nhóm | Việc họ làm và hệ quả |
|---|---|---|---|
| ĐH Khoa học Tự nhiên | An, Hà, tám đại diện khoa, Đạt (HSGS thuộc trường nên không làm đổi con số 12) | Xuyên suốt | Hà rút dây, An phải học cách ngừng ghi |
| ĐH KHXH&NV | Thư | HUS–USSH, có ở cả ba nhánh | Muốn công bố mọi thứ, rồi tự gấp sổ khi nhận ra nét chữ Lộc |
| ĐH Công nghệ | Kiên | Phục dựng bản thu | Nhận ra lỗi bỏ khoảng lặng là của mình, mở thao tác tháo từng lớp âm |
| ĐH Ngoại ngữ | Ngữ | Phục dựng bản thu | Đổi phụ đề, lộ câu do ba người nói |
| ĐH Y Dược | Duy | Phục dựng bản thu | Nhịp thở làm mốc chỉ ra chỗ ghép; từ chối lên sóng |
| Trường Quốc tế | Nhi | Phục dựng bản thu | Đề cương trùng mã giúp Kiên thấy lỗi ghép theo mã. Lỗi này là của PARADOX, hư cấu |
| Trường Quản trị và Kinh doanh | Khôi | Phục dựng bản thu | Phải tự ra hoãn buổi diễn; giữ cửa lúc 00:03 |
| ĐH Luật | Chi | Bảo vệ quyền lựa chọn | Bắt từng người tự ký; tách sơ đồ khỏi giọng nói |
| ĐH Kinh tế | Tín | Bảo vệ quyền lựa chọn | Tắt bảng xếp hạng của chính mình, cho trả bản gốc không mất điểm |
| Trường Khoa học liên ngành và Nghệ thuật | Mộc | Bảo vệ quyền lựa chọn | Đã tô kín dòng trống, rồi bóc lớp màu thành màn chắn |
| ĐH Giáo dục | Yến | Lớp học | Nhờ An giảng lại bước bị nhảy; cầu chỉ còn khi người sau hiểu cách đi |
| ĐH Việt Nhật | Mai | Lớp học | Chồng hai bản vẽ, tìm cửa thoát bị che |

**Tuyến HUS–USSH và hai nhóm, mỗi bên một nhiệm vụ trọn vẹn:**

| Tuyến | Nhiệm vụ | Lựa chọn | Hậu quả | Quay lại HUS |
|---|---|---|---|---|
| HUS–USSH 1 · quyền giữ một câu hỏi | `M-A-03` Nét chữ của người xin giấu tên | Trả lời Thư hoặc để Thư tự đọc; tự tắt đèn quét | Thư rút lại ý công bố | Cuốn sổ về phòng HAMIC khép kín |
| HUS–USSH 2 · khóa hay in | `M-A-05` Hai cái bàn, một tờ can | D2-A | A1 giữ bản gốc sau hai chìa; A2 mất bản gốc, còn bản in | Học kỳ sau có người từ xa tới đọc bài của HUS |
| HUS–USSH 3 · 1993–1995 | `M-PRO-06` Một dòng ở mép giấy | Dọn vật nào khỏi bàn; tự gấp mép giấy | Nếp gấp thành chỗ nấp ở `M-PRO-07` | Mép giấy nằm trong nhật ký suốt lượt |
| Phục dựng bản thu | `M-B-05` Cùng số báo danh, `M-B-06` Lời hứa lúc nửa đêm | Nói thật với Khôi sớm hay muộn | Khôi biết sớm thì ở lại giữ cửa lúc 00:03; muộn thì An phải tự quay tay nâng cửa | Bộ nối âm của kho đề bị tháo |
| Bảo vệ quyền lựa chọn | `M-A-04` Mỗi người một ô | An tự ghi phiếu của mình; phiếu của Hà để trống | Sơ đồ tách khỏi giọng nói, bảng xếp hạng tắt | Phiếu ô trống theo An tới lúc lộ tin |

### 4.6 NPC và nơi họ lên tiếng

| NPC | Trường | Phạm vi có thoại | Số câu | Nút đầu tiên |
|---|---|---|---|---|
| Hà | ĐH Khoa học Tự nhiên | PRO, A1, A2, B, B1, B2, C1, C2 | 34 | `pro.mic.05` |
| Đạt | Trường THPT Chuyên KHTN (HSGS) | PRO, A, A1, A2, B, B1, B2, C, C1, C2 | 135 | `pro.chat.30` |
| Minh | ĐH Khoa học Tự nhiên | A1 | 6 | `a1.so.08` |
| Vy | ĐH Khoa học Tự nhiên | C, C2 | 11 | `c.vach.03` |
| Dương | ĐH Khoa học Tự nhiên | A1 | 11 | `a1.tuong.08` |
| Lam | ĐH Khoa học Tự nhiên | A2, B2 | 13 | `a2.vun.10` |
| Phong | ĐH Khoa học Tự nhiên | B1 | 14 | `b1.gio.02` |
| Thư | ĐH KHXH&NV | PRO, A, A1, A2, B, B1, B2, C, C1, C2 | 179 | `pro.thu.05` |
| Kiên | ĐH Công nghệ | PRO, A, B, B1, B2, C, C2 | 147 | `pro.chat.04` |
| Ngữ | ĐH Ngoại ngữ | B, B1, B2 | 37 | `b.phude.06` |
| Tín | ĐH Kinh tế | A, A1, A2 | 44 | `a.diem.07` |
| Yến | ĐH Giáo dục | PRO, B, C, C1, C2 | 79 | `pro.cau.15` |
| Duy | ĐH Y Dược | B, B1, C2 | 35 | `b.tho.09` |
| Mai | ĐH Việt Nhật | C, C1, C2 | 48 | `c.banve.14` |
| Chi | ĐH Luật | A, A1, A2 | 39 | `a.ky.09` |
| Nhi | Trường Quốc tế | B, B1 | 8 | `b.cungma.06` |
| Khôi | Trường Quản trị và Kinh doanh | PRO, B, B1, B2, C1 | 66 | `pro.goddemo.03` |
| Mộc | Trường KHLN và Nghệ thuật | A, A1, A2 | 38 | `a.mau.11` |
| Lộc | Đại học Tổng hợp (1993–1995) | PRO, A, A2, C, C1 | 29 | `pro.lop.04` |
| Miên | Đại học Tổng hợp (1993–1995) | PRO, A, A2, C, C1 | 22 | `pro.lop.13` |

**Nhà Khép** (giả tưởng, xem 3.10):

| NPC | Việc | Phạm vi có thoại | Số câu | Nút đầu tiên |
|---|---|---|---|---|
| Cô Cẩm | Chủ nhà | C2 | 10 | `c2.khep.06` |
| Trác | Người đi mời | PRO, B, B1 | 30 | `pro.khach.12` |
| Lựu | Người ký thay | A, A1 | 17 | `a.moi.05` |
| Huân | Người dán tem | C, C1 | 18 | `c.moi.04` |
| Lãng | Người xóa dấu | A2 | 9 | `a2.khep.06` |
| Quyên | Thợ khép | B2 | 12 | `b2.khep.06` |
| Tùng | Học việc | PRO, C, C2 | 16 | `pro.khach.04` |
| Bác Đoan | Soát phiếu ngoài cổng, làm công cho Nhà Khép | A, A1, A2, B, B1, B2, C1, C2 | 30 | `a.moi.03` |

**Nhân vật ngoài lề.** Đứng ngoài chuyện chính, ai cũng đang bận việc riêng; họ chen ngang cho nhẹ không khí chứ không giải thích truyện:

| NPC | Đang làm gì | Phạm vi có thoại | Số câu | Nút đầu tiên |
|---|---|---|---|---|
| Bác Thịnh | Bảo vệ ca đêm nhà T1 | PRO, B2 | 14 | `pro.sogiao.12` |
| Tiệp | Giao đồ ăn | PRO, B2 | 14 | `pro.tiep.03` |
| Hân | Sinh viên năm nhất, hay ngồi nhờ phòng HAMIC | PRO, B2 | 14 | `pro.han.03` |
| Cô Mận | Bán nước ở cổng | B1 | 22 | `b1.noi.22` |
| Cô Phượng | Phụ huynh chờ đón con | C2 | 5 | `c2.phuong.02` |
| Cô Nhàn | Thợ lát sàn, làm ca đêm | C1 | 4 | `c1.nhan.01` |
| Oanh | Người trả sách | A1 | 1 | `a1.oanh.09` |
| Bích | Thợ sửa máy in | A2 | 1 | `a2.bich.07` |

An có 396 câu. Ba bạn đồng hành Quang, Linh, Sơn có 80, 80, 78 câu. Ngoài bảng: người ngồi cuối (nhánh C, 81 câu), độc giả (A1, A2), người ngồi ghế đầu (B2), nhóm học, lớp học. Trúc (HCMUS) chỉ là chữ ký trên bưu thiếp kẹp trong cuốn *Giải tích I*; không có tuyến hay nhiệm vụ ngoài ĐHQGHN.

### 4.7 Nhiệm vụ phụ

**Đã làm, chưa kiểm bằng người chơi.** 42 nhiệm vụ, trong 116 nhiệm vụ của cả game. Dấu · là 23 nhiệm vụ thêm ngày 25/12/2026 theo `docs/design/side_quests.md`. Bỏ hết thì sáu tuyến vẫn tới kết.

| ID | Tên | Việc | Phòng | Đổi về sau |
|---|---|---|---|---|
| `M-PRO-04` | Lối hai người | Chọn người đi cùng, tập đổi người và gọi hỗ trợ. | `room.pro.doi_nguoi` | Biết cặp mình thích trước trùm đầu |
| `M-PRO-10` | Trả chỗ | Đưa những tờ nháp bị gộp nhầm về đúng bàn, không đánh tờ nào. | `room.pro.tra_cho`, `room.pro.to_cuoi` | Mấy tờ nháp ra che bớt một mắt quét ở `M-PRO-07` |
| `M-PRO-11` | Câu chưa ai trả lời | Có người hỏi cửa sau sân khấu đẩy ra hay kéo vào. Ra tận nơi mà thử. | `room.pro.loi_sau` | Hậu đài tự mò ra cửa nhờ chữ KÉO lúc cúp điện |
| `M-PRO-12` · | Cửa sổ còn sáng | Mất điện mà bên kia sân vẫn có một ô sáng. Lần theo sợi dây. | `room.pro.san`, `room.pro.mai_hien`, `room.pro.zone_t5`, `room.pro.mai_t5` | Nhà T5 sáng đèn ở cảnh cuối của năm kết A1, A2, B1, C1, C2 |
| `M-PRO-13` · | Câu năm | Đạt kẹt ở câu năm. Ba tờ nháp của cậu đều dừng ở một chỗ. | `room.pro.nam_1`, `room.pro.nam_2`, `room.pro.nam_3` | Tờ đề câu năm ghi "Đề thiếu" xuất hiện lại ở A1, A2, B2, C1 |
| `M-PRO-14` · | Bóng cuối | Bác Thịnh còn đúng một bóng đèn cho cả vòng hành lang. | `room.pro.bong_cuoi` | Mục sổ: men tường một chiều thì về chỗ cũ |
| `M-PRO-15` · | Sổ kẻ ca rô | Hân vẽ con nào cũng chỉ được cái lưng. Đứng cho em vẽ mặt trước. | `room.pro.so_1`, `room.pro.so_2` | Mục sổ về nhịp của Bản nháp và Mẫu lặp; Hân nhắn tin ở `M-A2-09` |
| `M-PRO-16` · | Ba lần rẽ trái | Anh giao hàng cứ về lại cửa HAMIC. Mỗi lượt chỉ kịp nói một câu. | `room.pro.zone_hamic` | Hộp xôi và phiếu "Đi lối sân" ở năm kết A1, A2, B1, B2, C2 |
| `M-A-06` | Ba tờ giống nhau | Ba người cùng xin lại một tờ. Tìm tờ gốc, đặt nhãn cho đủ, rồi mang về ngăn. | `room.a.tra_to` | Tờ ghi ba dòng công còn trên giá ở kết A2; thêm một cảnh ở A1 |
| `M-A-07` | Quanh bàn đọc | Xem những thứ người đọc trước để lại quanh bàn. | `room.a.ban_doc` | Chủ quyển vở để lại viên kẹo cảm ơn ở `M-A-08` |
| `M-A-08` | Phiếu của từng bàn | Mang tập phiếu của Chi tới từng bàn. Ô của ai người ấy ghi. | `room.a.tung_ban` | Sơ đồ tách khỏi giọng nói |
| `M-A-09` · | Vạch chì | Linh thử xem hai dòng trên tờ can hỏng có cùng một thứ mực không. | `room.a.giu_ban` | Linh nói khác đi trước D2; dải giấy thấm còn lại ở A1, A2 |
| `M-A-10` · | Phiếu của Hương | Sổ mượn năm 1995 thiếu một cột. Tìm xem người ghi sổ quên, hay không quên. | không có phòng riêng | Phiếu của Hương hiện lại ở A1, A2, cột "Của ai" vẫn trống |
| `M-A1-09` | Gấp đôi bản đồ | Gấp bản vẽ của Dương cho hai căn phòng trùng nhau, rồi leo vào ô thừa ra. | `room.a1.o_thua` | Độc giả ở kết A1 đi được lối sau |
| `M-A1-10` · | Lời giải bốn dòng | Minh có lời giải rất gọn để tìm số ngăn. Ngăn mở ra chỉ có nửa tờ phiếu. | `room.a1.xep_nhan` | Chọn một nâng cấp; lời giải đủ năm dòng của Minh dán ở kết |
| `M-A1-11` · | Hai người, một cái bình | Dương hẹn người ở chỗ bình cứu hỏa. Đợi mãi không thấy ai tới. | `room.a1.hai_binh` | Bản vẽ của Dương có thêm hai hình người và một giờ hẹn |
| `M-A2-04` | Cái này rồi đi đâu | Tờ can đã vụn. Có người đang nhặt. | không có phòng riêng | Thư giữ phong bì vụn giấy |
| `M-A2-08` | Dành cho bạn đọc | Để lại một dòng chỉ chỗ hỏi, ở nơi dao xén không tới. | `room.a2.dong_bia` | Một dòng chỉ chỗ hỏi nằm lại trong bản in |
| `M-A2-09` · | Con đi hàng | Mộc muốn khắc tấm chắn giấy. An đứng cho con đi hàng quét để Mộc nhìn. | `room.a2.hang_1`, `room.a2.hang_2` | Tấm chắn giấy của Mộc còn ở cảnh cuối |
| `M-A2-10` · | Chữ ngược | Xếp nốt khay chữ với Đạt. Máy dập ba tiếng mà trên giàn có hai bản. | `room.a2.giu_may` | Bản lộn chữ của An kẹp cạnh bản của Đạt ở kết |
| `M-B-08` | Phòng máy lúc nửa đêm | Ngó quanh phòng máy, nghe xem ai đang gõ dưới hầm. | `room.b.phong_may` | Nhi được nghe chuyện hai cái phích |
| `M-B-09` | Nhịp thở sau cánh cửa | Tắt đèn, gõ từng cửa, nghe hoặc nhìn vòng sóng để tìm Duy. Không đánh ai. | `room.b.sau_cua`, `room.b.sau_cua_doi` | Chọn một nâng cấp; đèn che nửa của Duy theo An xuống tầng một |
| `M-B-10` · | Được | Lấy cuộn dây sau cái tủ Sơn đang chống. Để ý xem cậu ấy chống được tới đâu. | `room.b.chong_tu`, `room.b.chong_tu_2` | Chọn một nâng cấp; Sơn chịu nói là mỏi ở D2 và ở hai kết |
| `M-B-11` · | Công tắc của chị Nga | Canh từng góc phòng, mỗi lượt băng một góc, rồi đóng bốn cầu chì cho đúng. | không có phòng riêng | Chọn một nâng cấp; ô "03" để trống được nhắc ở hai kết |
| `M-B1-07` | Phía sau tấm biển | Ngó quanh hậu trường trong lúc Khôi trông máy phát. | `room.b1.hau_truong` | Phong buộc tờ dự báo sai lên chân cột |
| `M-B1-08` | Đèn cho người về | Đi trước soi bậc thang cho nhóm khán giả ra cổng. Không đánh ai. | `room.b1.soi_duong` | Chọn một nâng cấp; người về sau xếp ghế hộ ở kết B1 |
| `M-B1-09` | Hai mươi cái ghế | Tìm ba cái ghế nhựa thất lạc cho cô bán nước ở cổng. | `room.b1.thu_ghe` | Chọn một nâng cấp; cô Mận nhận ra An, mang trà đá ở kết |
| `M-B1-10` · | Bảy mươi phần trăm | Leo nóc cột lấy dải đo gió theo lời Phong báo, kể cả lúc Phong không báo gì. | `room.b1.leo_mot`, `room.b1.leo_hai`, `room.b1.leo_ba` | Chọn một nâng cấp; chữ "sai" của Phong còn ở kết |
| `M-B1-11` · | Trên vạch nước | Kê ghế thuê cho cô Mận cao hơn mức nước. Tấm biển trên tường chưa chắc đúng. | `room.b1.ke_ghe` | Chọn một nâng cấp; ghế khô ở kết |
| `M-B2-07` | Dưới sàn T1 | Dò một vòng hầm cáp trước khi đi vào dãy nhớ đệm. | `room.b2.ham_cap` | Trả ô cho Hân ở kết |
| `M-B2-08` | Cái bánh thứ tư | Mang cái bánh bảo hành về lắp cho xe gom. Không đánh ai. | `room.b2.banh_xe` | Chọn một nâng cấp; Bốn Bánh chạy đủ bốn bánh ở kết B2 |
| `M-B2-09` · | Để đấy cho tớ | Lau hầm cùng Lam, và tìm xem Lam đang thiếu cái gì. | `room.b2.mang_xo` | Chọn một nâng cấp; bảng phân công có tên An, tay Lam không xách gì |
| `M-B2-10` · | Trước một nhịp | Ngắt ba mạch theo lời Đạt báo. Có lượt lời báo ấy lệch, và lỗi không ở Đạt. | `room.b2.nhip_mot`, `room.b2.nhip_hai`, `room.b2.nhip_ba` | Chọn một nâng cấp; Kiên giơ tờ giấy ở kết |
| `M-C-06` | Rễ cây | Che tia quét cho rễ cây của Vy tự tách vách. | `room.c.che_re` | Chọn một nâng cấp; rễ cây giữ bản lề ở C1, C2 |
| `M-C-07` · | Một phút không nói | Qua chỗ có tia quét cùng Quang. Tia cứ nhè chỗ Quang mà bám. | `room.c.yen_phut`, `room.c.yen_phut_2`, `room.c.ngoi_canh` | Chọn một nâng cấp; Quang nói khác đi ở D2, ngồi yên ở kết |
| `M-C-08` · | Cái lỗ trên càng xe | Tìm xe chèn cửa lớp, rồi xem máy đã vẽ sai chỗ nào trên chiếc xe năm 1993. | không có phòng riêng | Xe đạp chèn cửa; được treo lại ở kết C2 |
| `M-C1-07` | Giảng chậm thôi | Đứng chắn quanh dòng chữ và đọc chậm cho một bạn chép xong. | `room.c1.giu_dong` | Bạn ngồi chép đứng giữ thêm một bậc ở trận cầu giới hạn; tờ chép tay được ghim ở kết C1 |
| `M-C1-08` · | Tờ ba gạch | Che bàn cho Đạt chép bài, rồi tìm xem hai người kẹt chung ở dòng nào. | `room.c1.che_ban` | Tờ gấp của Đạt nằm trong vở người ngồi cuối ở kết |
| `M-C1-09` · | Con chỉ thấy lưng | Có con cứ đi sau lưng Mai. Trang sổ của Hân vẽ nó, mà chỉ thấy lưng người. | `room.c1.so_lung`, `room.c1.so_lung_2` | Chọn một nâng cấp; tờ ca rô của Hân có người viết thêm |
| `M-C2-07` | Quyển vở giữ chỗ | Canh một cái ghế có người hẹn quay lại. | `room.c2.giu_cho` | Viên kẹo dưới ngăn bàn ở kết C2 |
| `M-C2-08` · | Cây có thẻ | Cây của Vy nghiêng về một phía. Xem có gì đang buộc trên cành. | `room.c2.cay_the` | Chọn một nâng cấp; bóng cây đứng thẳng ở kết |
| `M-C2-09` · | Ghế không ghi vắng | Cột điểm danh kêu mãi vì một ghế trống. Tìm xem ai từng ngồi đó. | không có phòng riêng | Ghế năm hàng ba có người ngồi ở kết |

**Phần thưởng khác bản thiết kế.** Bản thiết kế hứa mở khóa dụng cụ, câu nói trong trận và lối tắt mở sẵn. Mã chưa có hiệu ứng mở khóa từ truyện và chưa có hệ câu trong trận, nên game dùng một lượt chọn nâng cấp, mục sổ và chi tiết ở kết thay vào. Không món thưởng nào tăng chỉ số vĩnh viễn.

### 4.8 Easter egg

Tìm bằng cách xem hoặc thử, không cần tra mã môn. Dòng nhật ký hiện sau khi tìm ra.

| Cờ | Ở đâu | Cách tìm | Nhật ký ghi |
|---|---|---|---|
| `pro.egg.cong_c` | Phòng HAMIC (`room.pro.hamic`) | Xem bảng | Cuối dòng nguyên hàm thiếu +C. Có người từng nhắc, rồi bị lau mất. An ghi lại rồi. |
| `pro.ve_42` | Phòng HAMIC (`room.pro.hamic`) | Xem cuốn Giải tích I | Vé xe kẹp ở trang 42. Mặt sau: “Ghế cạnh cửa sổ”. |
| `pro.egg.coc_tra` | Phòng HAMIC (`room.pro.hamic`) | Xem khay trà | Khay có ba vệt tròn. Đã rót đủ ba cốc. |
| `pro.egg.ban_nhap` | Tờ giấy giơ tay (`room.pro.t1_do`) | Giơ tay đáp lại | Tờ nháp giơ tay. An giơ tay đáp lại, nó thôi đánh, tự gấp thành máy bay. |
| `pro.egg.bac_13` | Chiếu nghỉ (`room.pro.chieu_nghi`) | Đếm bậc cầu thang | Cầu thang T1: lên mười hai bậc, xuống mười ba. Bậc thừa không có bóng. |
| `a.egg.vet_han` | Quanh bàn đọc (`room.a.ban_doc`) | Đèn bàn kê nghiêng | Tờ phiếu trắng có chữ hằn: “Trực đêm về, ngủ một lát. Đừng tính tớ là vắng.” |
| `a.egg.giu_cho` | Quanh bàn đọc (`room.a.ban_doc`) | Quyển vở trên ghế | Quyển vở giữ chỗ vẫn ở trên ghế. Có người cảm ơn bằng một viên kẹo. |
| `a.egg.hai_phich` | Quanh bàn đọc (`room.a.ban_doc`) | Hai phích nước | Hai phích chung một nhãn “TRÀ”. Máy đọc nhãn, không nếm. Thư nếm, rồi xin thêm. |
| `a1.egg.trang_42` | Dãy số kỳ quặc (`room.a1.gia_ben`) | Cuốn sách gãy gáy | Trang 42 cuốn Giải tích I hằn vết một cái vé xe. Bên lề ghi chì: “Trả rồi.” |
| `a1.egg.bac_13` | Dưới chân giá xoay (`room.a1.tang_gia`) | Cầu thang có vạch phấn | Thang cạnh giá xoay: lên mười hai, xuống mười ba. Đứng trên bậc thừa, tia quét đi qua luôn. |
| `a2.egg.chu_nguoc` | Xưởng in tháng Chín (`room.a2.xuong_kham`) | Khay chữ chì | Soi khay chữ chì vào vỏ phích: “Nghỉ tay, uống nước đã.” Không rõ thợ nào xếp. |
| `a2.egg.ban_doc` | Xưởng in tháng Chín (`room.a2.xuong_kham`) | Sách bài tập | “Phần còn lại dành cho bạn đọc.” Năm người đọc đã viết tiếp ở bìa sau, chỗ dao xén không tới. |
| `b.egg.ngoi_yen` | Phòng máy đường truyền (`room.b.phong_may`) | Đọc nhãn máy thu | Máy thu vẫn đang thu. Tiếng thở ra cuối băng là của An. |
| `b.egg.hai_phich` | Phòng máy đường truyền (`room.b.phong_may`) | Xem hai phích nước | Hai phích chung một nhãn: một phích trà, một phích ngâm bút. An viết lại nhãn bằng tay. |
| `b1.egg.ba_quat` | Hậu trường (`room.b1.hau_truong`) | Xem ba cái quạt | Ba cái quạt, bật từ nhẹ tới mạnh. Mặt sau tờ rơi là hình Khôi tập cúi chào. |
| `b1.egg.hop_du_bao` | Hậu trường (`room.b1.hau_truong`) | Đọc chữ trên hộp giấy | Hộp dự báo sai của P. Mẩu trên cùng: “70% là không ai mở cái hộp này.” |
| `b2.egg.the_cap` | Hầm cáp dưới T1 (`room.b2.ham_cap`) | Đọc thẻ buộc cáp | Mặt sau thẻ cáp có tên những người đã kéo dây. |
| `b2.egg.bac_thua` | Hầm cáp dưới T1 (`room.b2.ham_cap`) | Xem vạch phấn cạnh cầu thang | Cầu thang hầm có mười hai bậc thật. Bậc thứ mười ba không đổ bóng. |
| `c.egg.den_dau` | Tháng 12/1993 (`room.c.lop_1993`) | Ngước nhìn trần | Trần lớp ám khói quanh cái móc. Năm 1993 ở đó treo đèn dầu, phòng khi mất điện. |
| `c.egg.bon_cham` | Tháng 12/1993 (`room.c.lop_1993`) | Xem góc bàn cuối | Bốn chấm phấn ở bàn cuối nối lại thành một con mèo ngủ, ký chữ “L.”. |
| `c1.egg.bac_13` | Đầu cầu thang (`room.c1.cau_thang`) | Đếm bậc cầu thang đi lên | Cầu thang đi lên có mười hai bậc, đếm ngược thành mười ba. Bậc thừa không đổ bóng. |
| `c1.egg.ban_doc` | Bốn giờ chiều (`room.c1.tuan_sau`) | Xem quyển bài tập dùng chung | “Phần còn lại dành cho bạn đọc.” Sáu người đã viết tiếp, toàn là câu hỏi. |
| `c2.egg.ca_nghi` | Bàn xếp lịch (`c2.lich.53`) | Xếp thẻ của An vào ô nghỉ | An xếp thẻ mình vào ô nghỉ, thở hết một ca cùng Duy. |
| `c2.egg.ca_ro` | Buổi học thành công (`room.c2.giang_duong`) | Xem tờ lịch trực nằm úp | Mặt sau lịch trực hằn một ván ca-rô bỏ dở giữa hai ca. An đi tiếp một nước. |

Chuỗi lặp có chủ ý: bậc thứ mười ba không có bóng (mở đầu, A1, B2, C1), hai phích một nhãn (A, B), "Phần còn lại dành cho bạn đọc" (A2, C1). Ai gặp ở nhánh này sẽ nhận ra ở nhánh khác. Các nhiệm vụ phụ mới có thêm vài mục sổ kiểu này (bốn máy bay giấy, hòn đá hai nửa, tấm biển treo hỏng hai lần, com-pa trong tủ kính); chúng chưa nằm trong `eggs.json` nên không tính vào con số 23.

### 4.9 Nhiệm vụ chính theo phạm vi

74 nhiệm vụ. Các mã cuối mỗi phạm vi (`M-PRO-17`, `M-PRO-18`, `M-A-11`, `M-B-12`, `M-C-09`, `M-A1-12`, `M-A2-11`, `M-B1-12`, `M-B2-11`, `M-C1-10`, `M-C2-10`) là phần thêm cho Đạt và Nhà Khép.

**Mở đầu**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-PRO-01` | Hai mươi phút trước | Đánh trước, tỉnh lại lúc 23:59, gặp Quang, rồi tự tay làm lại việc dọn kho tối nay. | `room.pro.t1_danh`, `room.pro.hamic`, `room.pro.hai_nguoi` |
| `M-PRO-02` | Hành lang tầng hai | Đi qua đầu hành lang T1, học đỡ đúng lúc và né, rà lại bảng cài đặt. | `room.pro.zone_t1`, `room.pro.t1_di`, `room.pro.t1_do`, `room.pro.tap_do`, `room.pro.t1_ne`, `room.pro.chieu_nghi` |
| `M-PRO-03` | Ba người đang dở việc | Chở nốt loa cho Quang, gặp Linh và Sơn. Rủ thêm hay không đều được. | `room.pro.cho_loa`, `room.pro.giu_vom` |
| `M-PRO-05` | Tiếng cười đến trước | Đọc sổ bàn giao máy, xem lại bản thu cùng Thư và đọc bảy vạch cắt. | không có phòng riêng |
| `M-PRO-06` | Một dòng ở mép giấy | Ngồi lại buổi học 12/1993 và buổi chép bài 9/1995. Tự tay gấp mép giấy. | không có phòng riêng |
| `M-PRO-07` | Hai vệt sáng | Mang tờ can qua hành lang có tia quét, gặp lại Thư. | `room.pro.nep_gap`, `room.pro.nep_gap_it` |
| `M-PRO-08` | Còn một nửa nữa | Chạm trán Giải tích trước cánh cửa cuối dãy. | `room.pro.gt` |
| `M-PRO-09` | Ba ổ cắm | Mang bộ lưu điện duy nhất tới một trong ba nơi. | `room.pro.zone_hamic`, `room.pro.nga_ba`, `room.pro.cau_dao` |
| `M-PRO-17` | Ngắm xa gấp đôi | Qua cánh cửa cứ lùi một nửa cùng Đạt. Rủ cậu đi hay không đều được. | không có phòng riêng |
| `M-PRO-18` | Tờ phiếu đầu tiên | Gặp hai người của Nhà Khép. Trả lời họ, hoặc không. | không có phòng riêng |

**Nhánh A**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-A-01` | Tờ giấy tự cuộn | Đưa cuốn sổ tới phòng đọc. Tìm hai người để giữ hai mép tờ can. | `room.a.hanh_lang_kho` |
| `M-A-02` | Con dấu còn ướt | So con dấu trên tờ can với máy thu. Giữ dòng trống khỏi tia quét. | `room.a.phong_doc` |
| `M-A-03` | Nét chữ của người xin giấu tên | Đọc lớp dưới cùng Thư, tới chỗ Thư không đọc nữa. | không có phòng riêng |
| `M-A-04` | Mỗi người một ô | Tách sơ đồ khỏi giọng nói. Dọn đống bản gốc đang bị tính điểm. | `room.a.kho_diem` |
| `M-A-05` | Hai cái bàn, một tờ can | Qua sân khấu giấy can. Quyết định dùng tờ can vào việc gì. | `room.a.san_khau`, `room.a.quanh_ban`, `room.a.hai_ban` |
| `M-A-11` | Bản đủ chữ | Có người mang tới lớp dưới đã điền kín. Đổi lại, An phải ký tên Lộc. | không có phòng riêng |

**A1 · Hai chìa khóa**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-A1-01` | Mảnh thứ hai | Làm khóa từ hai mảnh can. Hỏi xem ai chịu giữ mảnh còn lại. | không có phòng riêng |
| `M-A1-02` | Nửa bản mục lục của Tín | Tìm Tín trong dãy mục lục. Giữ nửa bản mục lục khỏi vết xé. | `room.a1.day_muc_luc`, `room.a1.gt_muc_luc` |
| `M-A1-03` | Số không lung tung | Tìm quy luật đánh số của bản mục lục, rồi thử mở đúng ngăn. | `room.a1.gia_ben` |
| `M-A1-04` | Hồ nếp | Lấy nửa bản mục lục còn lại khỏi tấm phông của Mộc. | không có phòng riêng |
| `M-A1-05` | Hai xe cùng lượt | Đưa xe trắng và xe đen qua tầng giá xoay. | `room.a1.tang_gia`, `room.a1.gia_xoay`, `room.a1.xs_xe_sach` |
| `M-A1-06` | Thiếu một bước chân | Tìm lối vào kho song song. Tách các bản trùng. | `room.a1.kho_song_song` |
| `M-A1-07` | Ngăn 240 | Mở ngăn không có trong mục lục. Đóng nó lại thì khó hơn. | `room.a1.ds_cuoi` |
| `M-A1-08` | Chiếc ghế cuối | Trả lại những gì cần trả. Học kỳ sau, có người đến đọc. | `room.a1.phong_doc_sau` |
| `M-A1-12` | Quầy ký thay | Lựu ký hộ người giữ chìa vắng mặt. Có một chữ ký chị ấy không nhớ. | `room.a1.quay_ky` |

**A2 · Bản in khuyết**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-A2-01` | Phần được phép in | Che ô tên và dòng trống. Giữ tấm kẽm cho tới khi in xong. | `room.a2.ds_ban_kem` |
| `M-A2-02` | Xưởng in tháng Chín | Băng qua xưởng in năm 1995. Có thứ trên bàn không cầm được. | `room.a2.xuong_kham`, `room.a2.xuong_in` |
| `M-A2-03` | Ba kiểu bản thử | Lấy ba bản in thử trên giàn phơi. Chồng lại thành sơ đồ. | `room.a2.gian_phoi`, `room.a2.xs_ban_thu` |
| `M-A2-05` | Tới khi mực khô | Chặn máy tự điền tên trong buồng sấy. | `room.a2.buong_say` |
| `M-A2-06` | Mực trên tay | Máy còn nhả ra một tờ nữa. Bản in còn thiếu tên người soạn. | `room.a2.gt_cuoi` |
| `M-A2-07` | Đính chính | Bản in đi qua nhiều khóa. Có một chỗ phải sửa bằng tay. | không có phòng riêng |
| `M-A2-11` | Vệt mực trên tay | Lãng lau được mọi vết, kể cả vết trên tay An. An phải chọn có để anh ấy lau không. | `room.a2.lau_dau` |

**Nhánh B**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-B-01` | Bàn tay dưới gầm bàn | Giúp Kiên dưới gầm bàn, rồi tháo lớp lọc đầu tiên khỏi bản thu. | `room.b.bo_noi` |
| `M-B-02` | Đi theo tiếng thở | Dò theo tiếng thở để tìm người trong hầm cáp. Không cần đánh ai. | `room.b.tim_tho` |
| `M-B-03` | Ba người trong một câu | Tháo lớp lọc thứ hai, trả câu nói về cho những người đã nói. | không có phòng riêng |
| `M-B-04` | Hai băng âm | Chỉnh lệch hai băng âm rồi tự so hai chiếc đồng hồ. | không có phòng riêng |
| `M-B-05` | Cùng số báo danh | Tách những tập đề cương bị máy ghim nhầm theo mã. | `room.b.tach_ma` |
| `M-B-06` | Lời hứa lúc nửa đêm | Đi qua lớp 1993 tới sân khấu và quyết định nói gì với Khôi. | `room.b.hanh_lang` |
| `M-B-07` | Một cuộn dây | Đọc tin của Hà, rồi nối cuộn dây duy nhất vào một trong hai đường. | `room.b.ban_dau_day` |
| `M-B-12` | Vừa khít | Trác mang tới một câu lấp vừa chỗ im. Ký thay, hoặc trả lại tờ đơn. | không có phòng riêng |

**B1 · Bốn phút trực tiếp**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-B1-01` | Ba đường mic | Nối máy phát và giữ nó khi mọi giọng bị ép làm một. | `room.b1.may_phat` |
| `M-B1-02` | Đầu dây trên đỉnh giàn | Đưa đầu dây lên đỉnh anten, có gió của Phong hoặc bằng tay không. | `room.b1.gian_gio`, `room.b1.gian_tin_hieu` |
| `M-B1-03` | Bốn món, hai khay | Xếp từng món: món nào An được kể, món nào phải trả lại. | không có phòng riêng |
| `M-B1-04` | Bản nháp sáu dòng | Giữ tờ giấy viết tay khỏi bị máy sửa cho hoàn hảo. | `room.b1.ban_nhap` |
| `M-B1-05` | Bốn phút pin | Giữ hai đầu dây trong lúc An nói trên sóng, kể cả lúc không nói gì. | `room.b1.giu_song` |
| `M-B1-06` | Một gốc, ba cái tên | Rút pin máy thu để nuôi sóng, cắt hai dây nhánh nối ba bản ghi, rồi cùng Khôi dọn sân khấu. | `room.b1.xs_cuoi` |
| `M-B1-12` | Tờ giá để trống | Trác mang tới một bài nói hay hơn bản nháp. Tìm câu chưa ai nói, rồi ký hoặc trả lại. | `room.b1.giu_song_nhe` |

**B2 · Tần số im lặng**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-B2-01` | Sân khấu tắt đèn | Rút máy phát và giữ đầu dây thu hồi. | `room.b2.dau_day` |
| `M-B2-02` | Bốn Bánh xuống hầm | Đưa xe gom bản sao qua dãy nhớ đệm. | `room.b2.bo_dem_tat`, `room.b2.bo_dem` |
| `M-B2-03` | Gần thêm một nửa | Giữ xe gom khi máy mài bản sao cho giống giọng thật. | `room.b2.van_xoay` |
| `M-B2-04` | Xếp bằng mắt | Tách bản ghép khỏi tiếng thật mà không bật tiếng. | `room.b2.co_lap` |
| `M-B2-05` | Tầng một | Đi một mình tới bộ nhớ đệm cuối. Không cần đánh ai. | `room.b2.tieng_chan`, `room.b2.tieng_chan_den` |
| `M-B2-06` | Không còn bản nào | Tắt phép chiếu sai, xóa bản thu, để băng chạy hết, rồi dán lịch gặp từng nhóm. | `room.b2.ba_bong`, `room.b2.mach_chuyen` |
| `M-B2-11` | Cái hộp | Giữ cửa cùng Quyên. Giằng cái hộp, hoặc chờ nó hết pin. Rồi trả một cái tên về chỗ cũ. | `room.b2.cai_hop` |

**Nhánh C**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-C-01` | Bậc cho người đi sau | Qua hố một mình, viết nốt bước bị nhảy, rồi đứng giữ bậc cho người ngồi cuối. | `room.c.zone_lop_hoc`, `room.c.nen_dau`, `room.c.giu_nen` |
| `M-C-02` | Phòng ba người | Ngồi vào chỗ Miên năm 1993, rồi tìm chỗ băng bị cắt. | `room.c.lop_1993` |
| `M-C-03` | Chiếc ghế thử | Cùng Mai chồng hai bản vẽ, tìm cánh cửa bị che và thử đường ra. | `room.c.hanh_lang_thu` |
| `M-C-04` | Ba hàng đèn | Tự xem hai thứ đếm giờ trong lớp để biết đèn còn sáng được bao lâu. | `room.c.ba_hang_den` |
| `M-C-05` | Một tấm bảng | Nghe lời phản đối, rồi quyết xem tấm bảng duy nhất dùng làm gì. | `room.c.hoi_lop` |
| `M-C-09` | Buổi học tròn | Nghe lời mời của Nhà Khép: một buổi học ai cũng hiểu kịp, đổi lấy ba dấu điểm danh hộ. | `room.c.dung_lai_bac` |

**C1 · Người ngồi cuối**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-C1-01` | Bảng thành cầu | Tháo nốt ba con ốc, bắc tấm bảng làm cầu và giữ cho người đi sau còn bậc. | `room.c1.zone_bac_cau`, `room.c1.thao_bang`, `room.c1.xs_dem_nguoi` |
| `M-C1-02` | Thiếu một | Đi ngược đoàn người ra cầu thang để tìm người chưa ra. | `room.c1.zone_nguoc_dong`, `room.c1.hanh_lang_co`, `room.c1.cau_thang` |
| `M-C1-03` | Mẩu nháp của Lộc | Ghép tờ nháp có bước bị lược, gấp mép lại như cũ, rồi trả về cho Lộc. | `room.c1.giay_nhap`, `room.c1.ds_mot_cach` |
| `M-C1-04` | Bạn ấy tự bước | Giữ bậc trong căn phòng không ai được kéo ai lên. | `room.c1.khong_nhay_thay` |
| `M-C1-05` | Cầu giới hạn | Đặt từng món đang có xuống làm bậc, rồi giữ cầu cho tới khi người cuối cùng qua hết. | `room.c1.gt_cuoi` |
| `M-C1-06` | Phấn | Gỡ kho đề. Một tuần sau, ký sổ phòng và trao viên phấn. | `room.c1.tuan_sau` |
| `M-C1-10` | Phần lẻ | Huân dán tem “đủ” khi còn một người chưa ra. Đếm lại bằng tay, rồi mở cửa. | `room.c1.phan_le` |

**C2 · Ca trực cuối cùng**

| ID | Tên | Việc | Phòng |
|---|---|---|---|
| `M-C2-01` | Ai ở lại | Giữ phòng cho người ở lại, và để người muốn về được về. | `room.c2.gt_giu_bang` |
| `M-C2-02` | Lịch đổi ca | Chia ca giữ cửa, có cả ô nghỉ, rồi xem ô nào đã bị điền trước. | `room.c2.zone_ba_lop` |
| `M-C2-03` | Ba lớp thiếu người | Đi qua ba buổi học, mỗi buổi thiếu một người về sớm. | `room.c2.vang_giu_cua`, `room.c2.vang_chep_bang`, `room.c2.vang_nguoi_hoi`, `room.c2.ds_ba_ban` |
| `M-C2-04` | Phiếu trắng | Tìm hòm phiếu bị loại, rồi nhặt đủ bảy tờ giấy trắng. | `room.c2.zone_phieu_trang`, `room.c2.hom_phieu`, `room.c2.nhat_phieu` |
| `M-C2-05` | Những ghế không tính | Xem ai đang có mặt trong giảng đường, rồi đưa chỗ của người vắng vào mẫu. | `room.c2.giang_duong`, `room.c2.xs_cuoi` |
| `M-C2-06` | Tắt đèn | Chọn thứ được lưu, rời quyền quản trị, rồi hết ca. | không có phòng riêng |
| `M-C2-10` | Trực hộ | Cô Cẩm xin giữ chùm quyền và điền hộ phiếu trắng. Tẩy đi phần không phải của người viết. | không có phòng riêng |

---

## 5. Chiến đấu và cân bằng

**Đã làm; luật đã kiểm** bằng test tự động (mục 7.7). **Chưa kiểm bằng người chơi** về cảm giác và cân bằng. 60 tick = 1 giây.

### 5.1 Điều khiển

Kiểm lại từ `src/input/bindings.ts`. Cốt truyện và Đối kháng có hai bộ phím riêng, đổi được trong Cài đặt, trùng thì tự tráo.

**Cốt truyện (một người).** Lần đầu vào game, người chơi chọn một trong ba bố cục; đổi lại lúc nào cũng được.

| Hành động | Hai tay (gợi ý) | Cổ điển | Mũi tên |
|---|---|---|---|
| Di chuyển | W A S D | W A S D | Mũi tên |
| Nhảy | Cách | Cách · C | Cách · Z |
| Đánh | J | F · X | X |
| Né | K | Q · Shift trái | C |
| Đỡ | L | R · V | V |
| Chiêu một, hai | U, I | G · Z, H · B | A, S |
| Tuyệt chiêu | O | 4 · 3 | D |
| Đổi người, hỗ trợ | Q, E | T · 1, Y · 2 | Q, W |
| Tương tác | F | E · 5 | E |
| Dụng cụ, đổi dụng cụ | R, T | 6 · N, 7 · M | F, G |

**Đối kháng (hai người chung bàn phím).**

| Hành động | Người chơi 1 | Người chơi 2 | Tay cầm (chuẩn) |
|---|---|---|---|
| Di chuyển | W A S D | Mũi tên | Cần trái / D-pad |
| Nhảy | Cách · C | Num 0 · . | Nút 0 (A) |
| Đánh | F · X | Num 1 · K | Nút 2 (X) |
| Chiêu một | G · Z | Num 2 · L | Nút 3 (Y) |
| Chiêu hai | H · B | Num 3 · ; | Nút 1 (B) |
| Né | Q · Shift trái | Num . · , | Nút 5 (RB) |
| Đỡ | R · V | Num 4 · I | Nút 4 (LB) |
| Đổi người | T · 1 | Num 5 · O | Nút 6 (LT) |
| Gọi hỗ trợ | Y · 2 | Num 6 · P | Nút 7 (RT) |
| Tuyệt chiêu | 4 · 3 | Num 8 · U | Nút 11 (R3) |
| Tương tác | E · 5 | Num 9 · / | Nút 10 hoặc 8 |

Màn **Hướng dẫn** ở menu chính có chín bài, chơi lại được bất cứ lúc nào.

Bàn phím rẻ có thể không nhận đủ phím khi hai người cùng bấm. Phương án: dùng bộ phím dự phòng, đổi phím, hoặc một người cầm tay cầm. Màn thử phím đồng thời **chưa làm**.

### 5.2 Vòng đời một đòn và bảng số

Bấm → **startup** (chưa gây sát thương, có thể có giáp) → **active** (hộp trúng bật) → **recovery** (hở) → đứng yên. Trúng thì đứng hình vài tick, nạn nhân choáng theo hitstun, văng theo lực đẩy. Phím bấm sớm được nhớ 6 tick.

| ID | Tên | HP | Tốc độ (px/tick) | Lực nhảy | Hộp (px) |
|---|---|---|---|---|---|
| `an` | An | 1000 | 2,6 | 6,7 | 14×30 |
| `quang` | Quang | 1050 | 2,3 | 6,5 | 15×31 |
| `linh` | Linh | 900 | 2,4 | 6,6 | 14×29 |
| `son` | Sơn | 1260 | 1,95 | 6,1 | 18×32 |
| `minh` | Minh | 910 | 2,7 | 6,7 | 14×30 |
| `vy` | Vy | 860 | 2,2 | 6,4 | 14×29 |
| `duong` | Dương | 1000 | 2,3 | 6,4 | 15×31 |
| `lam` | Lam | 920 | 2,35 | 6,3 | 15×30 |
| `phong` | Phong | 950 | 2,6 | 7 | 14×30 |
| `dat` | Đạt | 700 | 2,6 | 6,6 | 13×27 |
| `quyen` | Quyên | 1000 | 2,4 | 6,4 | 14×29 |
| `lang` | Lãng | 860 | 2,4 | 6,4 | 14×32 |
| `huan` | Huân | 1020 | 2,35 | 6,3 | 14×31 |

| Nhân vật | Chiêu | ID | Startup/active/recovery | Sát thương | Hitstun | Hồi (tick) | Tác dụng |
|---|---|---|---|---|---|---|---|
| An | Nét một | `move.an.attack` | 5/3/9 | 34 | 16 |  | Đòn mở nhanh, tầm ngắn. |
| An | Nét hai | `move.an.attack2` | 5/3/11 | 37 | 18 |  | Nối tiếp nét một. |
| An | Nét gạch chân | `move.an.attack3` | 8/4/16 | 60 | 24 |  | Hất đối thủ lên. Đánh hụt thì hở lâu. |
| An | Nét rơi | `move.an.air` | 5/5/8 | 38 | 18 |  | Đòn trên không, quét cả phía dưới chân. |
| An | Lặp đòn | `move.an.skill1` | 6/2/12 |  |  | 220 | Dư ảnh phát lại đòn vừa trúng, 70% sát thương. Lặp mãi một đòn thì yếu dần. |
| An | Điểm quay về | `move.an.skill2` | 5/1/6 |  |  | 20 | Đặt mốc. Bấm lại trong 4 giây để bật về. Không hồi máu, mốc bị đánh là vỡ. |
| An | Quay về | `move.an.recall` | 6/1/9 |  |  | 300 | Bật về mốc đã đặt. |
| An | Đọc lại ba dòng | `move.an.ultimate` | 12/44/18 |  |  |  | Ba dư ảnh phát lại ba đòn trúng gần nhất. |
| An | Thế chờ sẵn | `move.an.assist` | 3/40/12 |  |  |  | Phân thân đứng thủ. Ai đánh vào sẽ ăn đòn trả. |
| An | Biết sai ở đâu | `move.an.passive` | nội tại |  |  |  | Né hoặc đỡ đúng lúc xong, lần Lặp đòn kế không tốn hồi chiêu. |
| An | (đòn nhỏ của dư ảnh) | `move.an.small` | 3/3/6 | 24 | 14 |  |  |
| An | (đòn trả của phân thân) | `move.an.counter` | 4/5/18 | 120 | 28 |  |  |
| Quang | Đẩy tạ | `move.quang.attack` | 8/3/12 | 42 | 20 |  | Ra đòn chậm, tầm dài hơn An. |
| Quang | Đẩy tiếp | `move.quang.attack2` | 9/3/13 | 45 | 24 |  | Nối tiếp Đẩy tạ, dồn đối thủ về trước. |
| Quang | Buông tay | `move.quang.attack3` | 13/4/19 | 66 | 26 |  | Hất văng xa. Lấy đà lâu. |
| Quang | Rơi tự do | `move.quang.air` | 8/5/10 | 48 | 20 |  | Nện xuống từ trên không. |
| Quang | Trường hút | `move.quang.skill1` | 14/10/15 | 30 | 36 | 260 | Kéo mục tiêu ở xa về trước mặt. |
| Quang | Va chạm | `move.quang.skill2` | 16/16/18 | 95 | 26 | 300 | Lao húc, dùng hết động lượng. Càng nhiều đà càng đau. |
| Quang | Tâm khối | `move.quang.ultimate` | 18/46/22 | 45+45+190 | 34+34+32 |  | Hút cả sân về một chỗ rồi hất tung. |
| Quang | Kéo về đây | `move.quang.assist` | 12/8/16 | 28 | 34 |  | Vào kéo địch về một điểm rồi rời sân. |
| Quang | Động lượng | `move.quang.passive` | nội tại |  |  |  | Chạy và đánh trúng thì tăng, đứng yên thì tụt. Có đà thì chạy nhanh hơn. |
| Linh | Ném ống nghiệm | `move.linh.attack` | 9/2/13 |  |  |  | Đòn ném tầm trung. |
| Linh | Ném thêm ống nữa | `move.linh.attack2` | 9/2/14 |  |  |  | Ném tiếp, đường bay cao hơn. |
| Linh | Bình cầu | `move.linh.attack3` | 13/2/20 |  |  |  | Ném vòng cung, trúng thì hất lên. |
| Linh | Thả ống nghiệm | `move.linh.air` | 8/2/13 |  |  |  | Ném chéo xuống từ trên không. |
| Linh | Đặt vùng | `move.linh.skill1` | 13/2/13 |  |  | 150 | Để lại vùng hóa chất, tối đa hai. Địch đứng trong vùng chịu thêm sát thương. |
| Linh | Kích nổ | `move.linh.skill2` | 11/2/16 | 22 | 14 | 200 | Nổ mọi vùng đang có. Không có vùng thì chỉ đẩy được người sát bên. |
| Linh | Phản ứng dây chuyền | `move.linh.ultimate` | 20/40/20 |  |  |  | Ba vụ nổ nối nhau về phía trước. |
| Linh | Xúc tác | `move.linh.assist` | 10/2/16 |  |  |  | Kích hoạt ngay vùng và phản ứng đang có. Chưa có gì thì đặt một vùng. |
| Linh | Ăn mòn | `move.linh.passive` | nội tại |  |  |  | Địch trong vùng hóa chất chịu thêm sát thương. |
| Sơn | Gõ búa | `move.son.attack` | 10/3/15 | 48 | 23 |  | Đòn nặng, tầm khá. |
| Sơn | Gõ mạnh | `move.son.attack2` | 12/4/16 | 54 | 28 |  | Nối tiếp Gõ búa. |
| Sơn | Bổ vỉa | `move.son.attack3` | 18/5/22 | 92 | 28 |  | Chịu được một đòn khi đang vung. Rất chậm. |
| Sơn | Đá lở | `move.son.air` | 12/4/18 | 34 | 16 |  | Đòn trên không yếu và chậm. |
| Sơn | Vách tinh thể | `move.son.skill1` | 13/2/14 | 26 | 18 | 380 | Dựng vách chắn người, đạn và tia. Đánh nhiều thì vỡ. |
| Sơn | Địa chấn | `move.son.skill2` | 20/3/24 | 60 | 30 | 330 | Sóng chạy trên mặt đất, hất tung. Nhảy lên là tránh được. |
| Sơn | Mạch trồi | `move.son.ultimate` | 24/40/24 |  |  |  | Một dãy tinh thể trồi lên về phía trước. |
| Sơn | Đứng chắn | `move.son.assist` | 4/48/12 |  |  |  | Vào đỡ đòn thay người đang đánh. |
| Sơn | Lì đòn | `move.son.passive` | nội tại |  |  |  | Đòn nặng không bị ngắt bởi cú đánh đầu tiên lúc lấy đà. |

Bảng này là bốn đấu sĩ đầu; chín người còn lại ở mục 4.2. Ô trống ở cột sát thương nghĩa là đòn tạo vật (ống nghiệm, vùng, dư ảnh), sát thương nằm ở `objects.json` hoặc tham số riêng.

### 5.3 Ngắt chiêu

| Đang ở | Ngắt được sang | Khi nào |
|---|---|---|
| Đòn thường | Đòn thường kế | Active nếu chạm; recovery luôn được |
| Đòn thường, đòn không | Kỹ năng, tuyệt kỹ | Active, nếu chạm |
| Đòn thường, đòn không | Đổi người | Active, nếu trúng |
| Đòn thường | Né | Recovery, nếu chạm |
| Đòn thường | Nhảy | Recovery, nếu trúng |
| Kỹ năng | Đổi người, tuyệt kỹ | Active, nếu chạm |
| Đòn trả | Kỹ năng | Active, nếu trúng |
| Tuyệt kỹ, Assist | Không ngắt | — |

"Chạm" tính cả khi bị đỡ; "trúng" thì không.

### 5.4 Phòng thủ, đổi người, năng lượng

| Hệ | Luật và số |
|---|---|
| Di chuyển | Đi, nhảy, đánh trên không. Nhả nút nhảy sớm thì nhảy thấp. Rời mép vẫn nhảy được trong 6 tick |
| Né | 22 tick, bất tử từ tick 1 tới 14, hồi 26 tick. Né sát trong 9 tick đầu là "đúng lúc" |
| Đỡ | Thanh giữ thế 100. Hết thì vỡ thế, choáng 48 tick. Đang đỡ thì không đi được |
| Bật lại (parry) | Đỡ trong 7 tick trước khi đòn tới. Kẻ đánh choáng 30 tick, đội được 12 năng lượng. Bấm hụt thì khóa 24 tick |
| HP và máu xám | 40% sát thương thành máu xám, tối đa 25% máu gốc. Chỉ người dự bị hồi, 0,4 máu mỗi tick |
| Năng lượng | Chung cả đội, tối đa 100, đầu trận 25. Tuyệt kỹ tốn 75. Đến từ đánh trúng, bật lại, phản ứng, bị đánh |
| Tag thường | Hồi 360 tick (6 giây). Người vào bất tử 12 tick |
| Combo Tag | Đang đánh trúng thì đổi, tốn 25 năng lượng, bỏ qua hồi |
| Emergency Tag | Đang bị choáng vẫn đổi được, tốn 50 năng lượng, bất tử 28 tick |
| Assist | Hồi 720 tick (12 giây). Người hỗ trợ có thể bị đánh trúng và bị hạ |
| Bị hạ | Người còn lại vào sau 40 tick, bất tử 60 tick |
| Hết giờ | 120 giây. So tổng tỷ lệ máu của hai người, người bị hạ tính 0 |

**Hai luật chỉ có trong Cốt truyện** (`docs/design/cat_canh_tuyet_ky_va_ne_cham.md`; số ở mức vừa sức, mức khác ghi đè trong `difficulty.json`). Đã làm, mới đo bằng bot, **chưa kiểm bằng người chơi**:

- **Né sát nút làm chậm.** Né trong 9 tick đầu mà đúng là tránh được một đòn thì quái chạy ở 30% tốc độ, trùm ở 55%, trong 150 tick; hồi 900 tick theo đội. Trước lúc trúng đòn, ô Né mọc hai ngoặc vuông để báo (tắt được).
- **Chuỗi đỡ rồi phản đòn.** Đỡ liên tiếp 3 lần (mức nghịch lý: 5) thì mở cửa 45 tick; bấm Đánh trong lúc đó ra một nhát bằng đòn thường mạnh nhất nhân 2. Trúng đòn, vỡ thế hoặc đổi người là mất chuỗi.

Đối kháng tắt cả hai: làm chậm người thật là cướp điều khiển của họ.

### 5.5 Combo, phản công, ca biên

- **Giảm dần:** hệ số sát thương theo thứ tự đòn 1 · 1 · 1 · 0,9 · 0,8 · 0,7 · 0,6 · 0,5 · 0,42 · 0,35, sàn 0,3. Hitstun cũng ngắn dần, không dưới 6 tick.
- **Trần:** 14 đòn hoặc 300 tick. Chạm trần thì nạn nhân bật ra và bất tử 45 tick. Đây là lưới chặn combo vô hạn.
- **Phản công:** đỡ đúng lúc làm kẻ đánh choáng và cho năng lượng; phân thân của An đánh trả 120.
- **Phản ứng dây chuyền:** tối đa 2 nấc, 5 lần trong 300 tick.

| Ca biên | Luật đã chốt trong code |
|---|---|
| Hai bên cùng gục trong một tick | Mọi đòn trong tick đều tính. Hai đội cùng hết người thì hòa. Trong truyện, xong mục tiêu cùng tick thì người chơi thắng |
| Gục đúng lúc hết giờ | Xét gục trước, hết giờ sau |
| Đòn trúng đúng tick đổi người | Đổi người xử lý trước, người vào đang bất tử nên đòn trượt. Đã trúng từ tick trước thì chỉ còn Emergency Tag |
| Hết giờ bằng nhau | Hòa |
| Kéo giờ | 600 tick không ai chạm ai: đội đang dẫn mất dần năng lượng và ngừng hồi máu xám |
| Đỡ mòn máu, rơi hố | Không kết liễu |
| Rút tay cầm | Tự tạm dừng, báo "Tay cầm vừa bị ngắt". Đã kiểm bằng Playwright với tay cầm giả lập |
| Cửa sổ mất focus | Tự tạm dừng |
| Mất kết nối | Chưa có online. Đề xuất: dừng 20 giây chờ nối lại, tối đa hai lần, quá thì xử thua. **Mới thiết kế** |

### 5.6 Tám tín hiệu nguy hiểm

Mỗi tín hiệu có hình riêng, đọc được ở thang xám, kèm âm và phụ đề.

| Tín hiệu | Hình | Nghĩa | Nên làm |
|---|---|---|---|
| `sig.strike` | Dấu chấm than | Sắp đánh, đỡ được | Đỡ hoặc né |
| `sig.parryable` | Khiên rỗng, viền kép khép dần | Mời bật lại | Đỡ đúng lúc |
| `sig.unblockable` | Dấu X dày | Không đỡ được | Né hoặc nấp |
| `sig.zone` | Tam giác đặc, vùng gạch chéo | Vùng sắp thành nguy hiểm | Ra khỏi vùng |
| `sig.probable` | Mặt xúc xắc, viền đứt, kèm thanh tỷ lệ | Có thể nổ | Chọn chỗ thấp |
| `sig.certain` | Vòng tròn có ô đặc, khóa bốn góc | Chắc chắn nổ | Rời ngay |
| `sig.safe` | Mái nhà | Chỗ an toàn | Vào đó |
| `sig.objective` | Cờ trên cán | Vật hoặc chỗ cần giữ | Che, giữ, mang |

Trong code, đòn nào đỡ được cũng bật lại được; dấu khiên đánh dấu những đòn đáng thử nhất. Cần xem người chơi có hiểu nhầm rằng đòn mang dấu chấm than thì không bật được.

**Luật công bằng.** Mọi đòn địch báo trước ít nhất 24 tick (bộ nạp dữ liệu từ chối đòn ngắn hơn). Kết quả ngẫu nhiên được quyết lúc báo; ô sẽ nổ phải chuyển sang "chắc chắn" trước khi nổ 36 tick. Không bao giờ tung xúc xắc vào lúc trúng. Mức vừa sức cho tối đa 2 địch ra đòn cùng lúc; mức khác xem 5.12.

### 5.7 Quái và mini boss

Có 17 loài thường và 5 mini boss. Tám con đầu dùng trong phòng truyện và khu:

| ID | Tên | HP | Bay | Đòn (startup/active/recovery · sát thương · tín hiệu) |
|---|---|---|---|---|
| `enemy.ban_nhap` | Bản nháp | 170 |  | 34/4/28 · 60 · `sig.parryable` |
| `enemy.vi_phan` | Vi phân | 130 | có | 40/18/28 · 65 · `sig.strike` |
| `enemy.tia_quet` | Tia quét | 140 | có | 56/60/40 · theo vùng · `sig.unblockable` |
| `enemy.hang_phu` | Hàng phụ | 170 | có | 40/24/34 · 60 · `sig.parryable`<br>44/18/52 · 70 · `sig.strike` |
| `enemy.mau_lap` | Mẫu lặp | 130 |  | 38/4/30 · 55 · `sig.parryable` |
| `mini.tiep_tuyen` | Tiếp Tuyến | 700 | có | 46/34/6 · 70 · `sig.parryable` |
| `mini.khu_gauss` | Khử Gauss | 800 |  | 42/5/36 · 85 · `sig.parryable`<br>64/6/40 · theo vùng · `sig.zone` |
| `mini.thien_lech` | Thiên Lệch | 700 |  | 38/4/32 · 70 · `sig.parryable`<br>90/6/44 · theo vùng · `sig.probable` |

Bản nháp có thể tha: giơ tay chào lại thì nó thôi đánh. Mẫu lặp tách bản sao yếu hơn. Vi phân bị hạ thì chia đôi.

**Mười bốn loài theo môn học** (12 thường, 2 mini boss) chỉ xuất hiện trong khu rộng. Con nào cũng giả tưởng: mỗi con là một khái niệm biến thành cách đánh, người chơi không cần biết khái niệm ấy để thắng. Hồ sơ từng con ở `docs/design/bestiary.md`.

| ID | Tên | HP | Bay | Đòn (startup/active/recovery · sát thương · tín hiệu) |
|---|---|---|---|---|
| `enemy.tiem_can` | Sên Tiệm Cận | 140 |  | 36/14/42 · 60 · `sig.parryable` |
| `enemy.cuon_chieu` | Cuốn Chiếu Dựng Cột | 180 |  | 46/44/40 · theo vùng · `sig.zone` |
| `enemy.hoi_tu` | Đom Đóm Hội Tụ | 70 | có | 64/6/10 · theo vùng · `sig.zone` |
| `enemy.gian_doan` | Kỳ Nhông Gián Đoạn | 140 |  | 34/4/34 · 55 · `sig.parryable`<br>32/2/12 · theo vùng · `sig.strike` |
| `enemy.chuyen_vi` | Cua Chuyển Vị | 190 |  | 72/38/40 · theo vùng · `sig.unblockable` |
| `enemy.oc_vach` | Ốc Dựng Vách | 160 |  | 40/5/38 · 50 · `sig.parryable`<br>36/4/34 · theo vùng · `sig.zone` |
| `enemy.nam_san` | Nấm San Đều | 150 |  | 42/6/40 · theo vùng · `sig.zone`<br>64/4/44 · theo vùng · `sig.objective` |
| `enemy.te_te` | Tê Tê Xúc Xắc | 170 |  | 34/22/10 · theo vùng · `sig.strike` |
| `enemy.ngoai_lai` | Diệc Ngoại Lai | 120 |  | 54/4/46 · theo vùng · `sig.strike` |
| `enemy.sua_chuong` | Sứa Rải Chuông | 130 | có | 88/6/90 · theo vùng · `sig.probable` |
| `enemy.phan_bao` | Trùng Phân Bào | 190 |  | 36/5/34 · 50 · `sig.parryable` |
| `enemy.day_chuyen` | Bọ Dây Chuyền | 75 |  | 30/4/30 · 35 · `sig.parryable` |
| `mini.rua_tong` | Rùa Tổng Riêng | 640 |  | 44/5/40 · 75 · `sig.parryable`<br>50/8/30 · theo vùng · `sig.unblockable` |
| `mini.xich_ba` | Bạch Tuộc Ba Trạng Thái | 620 |  | 38/5/34 · 70 · `sig.parryable`<br>54/8/32 · theo vùng · `sig.unblockable`<br>50/8/32 · theo vùng · `sig.zone` |

Chín loài nữa (7 thường, 2 mini boss) **mới thiết kế**. Mười trong mười bốn loài có nét riêng khi là tinh nhuệ; Sên Tiệm Cận và Diệc Ngoại Lai chưa có, hai mini boss không có bậc tinh nhuệ. Ở mức vừa sức không có tinh nhuệ.

### 5.8 Ba trùm độc lập và trùm cuối

**Trùm cuối Toán Cao Cấp (`boss.tcc`)** đứng sau trùm thứ ba ở cả sáu tuyến: hai phòng, mỗi phòng hai pha, có điểm lưu và một lượt chọn nâng cấp trước mỗi phòng. Máu ở Vừa sức 8.800 + 8.600 = 17.400. Ba pha đầu mỗi pha ghép hai môn, thứ tự tùy tuyến; pha cuối ghép cả ba:

| Pha | Ghép | Đòn |
|---|---|---|
| Lưới Giãn `gd` | GT + ĐS | Ô giãn thì mực thấp (diện tích mỗi ô bằng nhau), nhát chấm, lao, Yên ngựa từ Thử thách |
| Trục Dài `dx` | ĐS + XS | Vẽ elip theo vết chân người chơi rồi chém theo trục; quân nhảy ổ theo bảng xác suất; nhát chiếu |
| Diện Tích Đầy `xg` | XS + GT | Mực dâng tới nửa diện tích; chia cột mịn dần; gõ. Lấp hai ghế trống thì nó hở |
| Hội Tụ `hoi` | cả ba | Vòng thu về một điểm, rồi ba nhát liền đều đỡ được. Đỡ đủ ba thì hở dài |

Máy đấu máy, 16 seed mỗi phòng, An + Quang, mười hai phòng: ở Nghịch lý bot chậm thắng trung bình 23% (từng phòng 0–63%), bot giỏi 99%. Ba mức dưới cả hai bot đều thắng 100% ở các phòng đã đo. An đi một mình (bốn phòng C1, C2): bot giỏi thắng hết ở Khó, 38/64 ở Nghịch lý; bot chậm 2/64 ở Khó, 0/64 ở Nghịch lý. Bot giỏi biết trước vùng báo nên số này không thay người chơi thử. Trang Riêng của trùm này mới có khối dữ liệu, chưa bật.

Ba trùm môn học không đổi. Pha 2 của chúng chỉ mở ở trận thứ ba của tuyến.

| | Giải tích `boss.gt` | Đại số tuyến tính `boss.ds` | Xác suất thống kê `boss.xs` |
|---|---|---|---|
| Muốn | Tiến sát một đáp án hoàn hảo | Quy mọi người về một cách biểu diễn | Chỉ nghe người còn ở lại |
| Sân | Dải giấy chia đôi mãi | Phòng chiếu có ba trục, phân biệt bằng dấu và màu | Giảng đường, ghế trống hiện sau mỗi lượt lấy mẫu |
| Máu giữa tuyến / trận cuối | 10000 / 8800 | 12600 / 13300 | 13200 / 14600 |
| Pha 1 | Gõ nhịp, vẽ đường nét đứt rồi lao; quét ngang; chia đôi nền; nhát chấm | Báo trục, đánh hai ba đòn dọc trục, đứng hở, đổi trục | Lấy mẫu theo cột có xác suất, gõ bút, lao tới chỗ trung bình |
| Pha 2 (trận cuối) | Đường lao để lại mực. Đánh rách tờ can thì mực rút | Ép chiều: lối đi mất. Đổi người vào từ trục khác để mở lại | Tự nhân bản cùng nguồn. Gộp bản trùng rồi mới đánh được |
| Cách đánh | Chờ tiếng gõ rồi đổi hướng, đỡ nhát chấm | Nhìn dấu trên đầu nó, đứng lệch trục, đánh lúc hở | Đứng ở cột thấp, đỡ cú gõ bút |
| Mini boss | Tiếp Tuyến | Khử Gauss | Thiên Lệch |
| Bí mật | +C bị bỏ quên trên bảng HAMIC | Bản sao dưới phép chiếu không có bóng | Phiếu trắng: người vắng vẫn là một câu trả lời |

Đòn có hộp trúng cố định; các đòn vùng nằm trong tham số của từng tệp trùm:

| ID đòn | Startup/active/recovery | Sát thương | Tín hiệu |
|---|---|---|---|
| `move.gt.thrust` | 42/4/30 | 68 | `sig.parryable` |
| `move.gt.thrust_easy` | 54/4/40 | 95 | `sig.parryable` |
| `move.gt.thrust_bridge` | 44/4/32 | 34 | `sig.parryable` |
| `move.gt.thrust2` | 40/4/26 | 68 | `sig.parryable` |
| `move.gt.strike_prop` | 64/4/34 | 70 | `sig.parryable` |
| `move.ds.gap` | 38/5/46 | 90 | `sig.parryable` |
| `move.xs.tap` | 40/4/38 | 75 | `sig.parryable` |
| `move.xs.mean` | 46/12/48 | theo vùng | `sig.strike` |

**Sáu cơ chế trận cuối:**

| ID | Tuyến | Phải làm gì |
|---|---|---|
| `g.a1.twin_basis` | A1 | Hai phòng chồng lên nhau. Đổi người để đánh từng phần về nơi cùng dấu. Màn giấy của Mộc chắn đòn vùng |
| `g.a2.roller_partition` | A2 | Con lăn chạy ngang. Đập vạch chia để nhốt nó vào khoảng ngắn dần |
| `g.b1.dependent_sources` | B1 | Ba nguồn cùng một gốc. Cắt nguồn phụ đúng lúc nó đang nhận |
| `g.b2.false_projection` | B2 | Tắt các nút chiếu lệch trục; bản sao giả không đổ bóng |
| `g.c1.limit_bridge` | C1 | Bậc cầu hẹp dần. Đứng giữ bậc để bạn đi sau bước qua, không chạy trước |
| `g.c2.absent_sample` | C2 | Ngồi hoặc đứng vào ghế vắng để nó được tính |

Máu ở bảng là của mức vừa sức; mức khác nhân theo 5.12.

**Trang Riêng, tuyệt kỹ của trùm.** Trùm gấp phòng thành một sân riêng, mặc giáp nhiều nấc. Bảng hiện một phép tính của đúng môn; nhặt mảnh mang đáp án đúng rồi đánh vào trùm thì vỡ một nấc. Các bệ đất trong sân di chuyển theo đề. Cài đặt có mục hỗ trợ phép tính. **Đã làm, chưa kiểm bằng người chơi, và mới bật cho trùm Đại số tuyến tính** ở một phòng (`room.b2.mach_chuyen`); Giải tích và Xác suất thống kê có dữ liệu nhưng đang tắt (`content/combat/nhot.json`). Thiết kế: `docs/design/tuyet_ky_nhot.md`.

Kiểm: `tests/sim/boss_gt.test.ts`, `boss_ds.test.ts`, `boss_xs.test.ts`; bot chơi mọi phòng ở `rooms.test.ts`.

### 5.9 Roguelite: phòng, mục tiêu, tử trận

**Đã làm, chưa kiểm bằng người chơi.** 138 phòng cốt truyện, 18 phòng là cửa vào khu rộng, 2 sân đối kháng. Bảy dáng phòng: hành lang, sảnh, sân đấu, cầu, leo dọc, hai lớp, phòng chờ.

| Mục tiêu | Số phòng | Cách chơi |
|---|---|---|
| Khám phá `none` | 27 | Không mục tiêu, xem đồ vật rồi ra |
| Trùm `boss` | 19 | Giữ vật hoặc hạ trùm |
| Tới lối ra `reach` | 24 | Qua hố, qua tia quét |
| Giữ vị trí `hold` | 16 | Cộng dồn thời gian đứng trong vùng; rời ra không mất phần đã có |
| Mang đồ `carry` | 9 | Dính đòn thì rơi; không đánh được khi đang mang |
| Xếp về chỗ `sort` | 9 | Đẩy vật về ô cùng dấu |
| Dọn sạch `defeat` | 8 | Hạ hết địch; gồm hai phòng đối thủ ở B2 và C1 |
| Hộ tống `escort` | 5 | Đi cạnh thì xe nhanh hơn; hai làn thì đổi người |
| Bảo vệ vật `protect` | 7 | Đứng che, đỡ thay |
| Trụ lại `survive` | 14 | Sống tới hết giờ |

Tử trận: mất nâng cấp, dụng cụ và bố cục khu; giữ nhật ký, chứng cứ, quyết định, đồng đội và đường tắt; tỉnh lại ở HAMIC rồi đi tiếp (mục 5.11). Không có đồng đội vẫn đi hết mọi tuyến: chỗ cần hai người có cách làm một mình. `trace-routes` cho thua mỗi phòng một lần ở cả sáu tuyến và quyết định vẫn còn.

### 5.10 Số đề xuất và số đo

| Loại | Có gì |
|---|---|
| Đề xuất, chưa đo với người | Mọi số ở mục 5.2–5.9 |
| Đo bằng máy đấu máy | Bảng dưới đây; đầy đủ ở `docs/design/balance.md` |
| Đo bằng máy, từ đợt trước, chưa chạy lại | Xác suất hiển thị 0,1/0,3/0,5/0,8 ra thật 0,088/0,305/0,505/0,802; một tick mô phỏng trung bình 8,1 µs trên Ryzen 7 5800H |
| Đo bằng người | **Không có** |

**Mọi tỷ lệ dưới đây là máy đấu máy, chưa có người chơi thử.** Bot chỉ cho biết một phòng có khóa ngoài hay một nhân vật có lệch hẳn không. "Chậm" là bot thấy địch muộn 12–20 tick và không đỡ; "giỏi" là muộn 0–6 tick và có đỡ. Hai số cách nhau dấu / ở dòng trùm là không đổi người / biết đổi người.

| Đo gì | Kết quả | So với đích |
|---|---|---|
| Đối kháng, An thắng, thường / khó | 49,0% / 55,7% | Đích 47–53: đạt ở thường, khó còn cao hơn 2,7 |
| Cặp mạnh nhất, thường / khó | 59% / 66% | Đích không quá 68: đạt |
| Lãng, sau khi giảm | 53,8% | Đạt |
| Phòng thường, mức vừa sức, bot chậm | 100%, còn 86% máu | **Chưa đạt**; đích 85–95 |
| Khu rộng, bot chậm, vừa sức / thử thách / nghịch lý | 100% / 76% / 47% | Hai mức đầu đạt; nghịch lý cao hơn đích 15–35 |
| Phòng đối thủ, An một mình, vừa sức (Lãng / Quyên / Huân) | 82% / 85% / 79% | Đích từ 60: đạt |
| Trùm cuối ở nghịch lý, trung bình sáu trận, bot chậm | 22% / 55% | Trung bình đạt, từng trận **lệch nhiều** |
| Trùm cuối ở nghịch lý, trung bình sáu trận, bot giỏi | 63% / 91% | Như trên |

Trùm cuối ở nghịch lý, từng trận:

| Phòng | Bot chậm | Bot giỏi |
|---|---|---|
| `room.a1.ds_cuoi` | 0% / 50% | 31% / 76% |
| `room.a2.gt_cuoi` | 33% / 33% | 87% / 87% |
| `room.b1.xs_cuoi` | 2% / 50% | 43% / 89% |
| `room.b2.mach_chuyen` | 0% / 72% | 35% / 94% |
| `room.c1.gt_cuoi` | 56% / 22% | 100% / 100% |
| `room.c2.xs_cuoi` | 39% / 100% | 81% / 100% |

Biến lớn nhất là **người chơi có biết đổi người không**: ở mức thử thách, `room.b2.mach_chuyen` là 19% khi không đổi và 100% khi biết đổi.

Cần thử với người trước nhất: phòng thường ở mức vừa sức có nhạt không; người mới có tự biết đổi người trước trùm không; Lật trang của Đạt có hiểu được không; hồi đổi người 6 giây có quá dài không.

### 5.11 Khu rộng, vòng lặp, dụng cụ, sổ manh mối

**Đã làm, chưa kiểm bằng người chơi.** Luật ở bible §11. `npm run check:zones` dựng mỗi khu 50 bố cục và không thấy ô rỗng hay chỗ không tới được.

| Phần | Cách chạy | Đang có trong repo |
|---|---|---|
| Khu | Giữa hai trùm là một khu nhiều màn hình trên lưới ô 480×270. Điểm mốc dựng tay, đoạn nối ghép theo seed. Cửa ở điểm mốc dẫn vào phòng truyện. 17 trên 18 khu có ghế nghỉ trước cửa ra; khu còn lại không có địch | 18 khu, 236 mảnh ghép, 9 theme |
| Vòng lặp | Gục thì tỉnh lại ở HAMIC lúc 23:59. Giữ điều đã biết, đồng đội, đường tắt, một phần trang nháp; mất nâng cấp, dụng cụ và bố cục khu. D1, D2 không bao giờ bị xóa | `src/app/loop.ts`, thoại ở `locales/vi/content/loop.json` |
| Tự tua băng | Effect `{ "rewind": n }`: cộng một lượt như một lần gục, thôi cộng khi đã đủ n lượt. Bộ nạp ép n ít nhất là 1 | Hai chỗ dùng, đều n = 3: phòng HAMIC và công tắc ở nhánh B |
| Dụng cụ | Hai ô, nhặt và đổi trong lượt, cộng hưởng với nâng cấp cùng nhóm môn | 16 dụng cụ ở `content/combat/tools.json`, đặc tả ở `docs/design/tools_spec.md` |
| Mở khóa ở HAMIC | Mua bằng trang nháp, giữ vĩnh viễn, không món nào bắt buộc | 27 mục ở `content/meta/unlocks.json` |
| Sổ manh mối | Sơ đồ nút và dây. Nút chưa biết chỉ nói nên tìm ở khu nào | 46 nút ở `content/meta/clues.json` |

| Phạm vi | Khu | Theme |
|---|---|---|
| PRO | `zone.pro.t1` · Hành lang T1 | `t1` |
| PRO | `zone.pro.hamic` · Dãy HAMIC mất điện, không địch | `hamic` |
| A | `zone.a.luu_tru` | `archive` |
| A1 | `zone.a1.gia_xoay` | `archive` |
| A1 | `zone.a1.kho_song_song` | `cache` |
| A2 | `zone.a2.xuong_in` | `print1995` |
| A2 | `zone.a2.buong_say` | `print1995` |
| B | `zone.b.duong_truyen` | `signal` |
| B1 | `zone.b1.gian_anten` | `signal` |
| B1 | `zone.b1.san_anten` | `signal` |
| B2 | `zone.b2.ham_cap` | `signal` |
| B2 | `zone.b2.mang_chuyen` | `signal` |
| C | `zone.c.lop_hoc` | `class1993` |
| C1 | `zone.c1.bac_cau` | `class1993` |
| C1 | `zone.c1.nguoc_dong` | `farewell1995` |
| C2 | `zone.c2.ba_lop` | `class1993` |
| C2 | `zone.c2.phieu_trang` | `farewell1995` |
| PRO | `zone.pro.t5` · Nhà giảng đường | `t5` |

Khu T5 mở trước D1 và có lối ra ngay ở ô đầu, nên bỏ qua được. Bố cục là tưởng tượng; tên hiển thị là "Nhà giảng đường, 23:59". Khu `hamic` cũng là theme phòng chính của CLB.

Chỉ mượn cấu trúc của thể loại; không lấy khu, quái, đồ hay tên của game nào.

### 5.12 Mức khó

**Đã làm, chưa kiểm bằng người chơi.** Bốn mức cho Cốt truyện, chọn khi bắt đầu, đổi được trong màn tạm dừng lúc đang ở phòng HAMIC. Truyện, chứng cứ và các kết như nhau ở mọi mức. Số ở `content/combat/difficulty.json`.

| | Nhẹ nhàng | Vừa sức (mặc định) | Thử thách | Nghịch lý |
|---|---|---|---|---|
| Sát thương phải nhận | ×0,4 | ×1 | ×1,12 | ×1,35 |
| Máu địch / máu trùm | ×0,8 / ×0,8 | ×1 / ×1 | ×1,1 / ×1,05 | ×1,2 / ×1,1 |
| Thời gian báo trước | ×1,25 | ×1 | ×0,9 | ×0,8 |
| Cửa sổ bật lại (tick) | 10 | 7 | 6 | 5 |
| Địch ra đòn cùng lúc | 1 | 2 | 3, trong khu 4 | 3, trong khu 4 |
| Mật độ địch trong khu | ×0,7 | ×1 | ×2 | ×2,1 |
| Tinh nhuệ | không | không | 5 | 8 |
| Bình trà | 2 | 1 | 1 | 0 |
| Trang nháp giữ lại khi gục | tất cả | một nửa | một phần tư | không |

Mọi mức vẫn giữ sàn báo trước 24 tick. Nghịch lý mở sau khi xem một kết. Phần khó thêm đến chủ yếu từ số lượng, loài canh cửa và nét riêng của tinh nhuệ, không phải từ máu dày.

Đối kháng với máy có ba mức riêng: Khởi động, Ngang sức, Dồn ép; máy phản xạ sau 18, 11 và 10 tick.

---

## 6. Mỹ thuật, âm thanh, UX

### 6.1 Ba hướng mỹ thuật

| Hướng | Chất | Mạnh | Yếu |
|---|---|---|---|
| **1 · Giấy can dưới đèn tuýp** (chọn tạm) | Giấy sáng hơi lạnh, nhân vật là mực liền, đỏ dành riêng cho nguy hiểm | Viền mực nổi rõ; hai lớp giấy hợp truyện | Vàng mục tiêu và hồng tia quét tương phản thấp trên giấy, phải kèm viền |
| 2 · Bảng đen 23:59 | Nền tối, nét phấn | Tín hiệu sáng dễ thấy | Nhân vật tối chìm vào nền |
| 3 · In lệch bản | Mảng màu in lệch | Có cá tính, hợp A2 | Viền lệch làm khó đọc hộp trúng |

Hướng 1 chưa được người ra đề hay CLB duyệt. Bản đang chạy dùng nền sáng, ít chi tiết (`docs/art/09_nen_yen_co_chieu_sau.md`). Từ 24/12/2026, màu nhân vật theo một luật khác do người ra đề chốt: mỗi người mặc màu nhận diện của đơn vị mình, An mặc đỏ HAMIC. Vì vậy câu "đỏ dành riêng cho nguy hiểm" không còn đúng; tín hiệu nguy hiểm phân biệt bằng hình và âm, đỏ chỉ là lớp thứ hai. Bảng màu 24 màu nằm ở `docs/art/01_ba_huong_my_thuat.md`, tệp `assets/palette_huong_1.json`.

### 6.2 Trạng thái hình

**Đã làm, chưa kiểm bằng người chơi.** Hình là dữ liệu vẽ bằng mã (rig và shape trong `assets/gfx/`), **bật mặc định** từ 25/12/2026 theo yêu cầu của chủ dự án. `?gfx=off` mở lại hình vẽ tạm cũ để so. Thiếu hình thì game tự lùi về cách vẽ cũ. Bảng kê `assets/gfx/INVENTORY.md`: đủ 892 trên 892 khóa bắt buộc. Đủ khóa không có nghĩa là đẹp.

| Nhóm | Trạng thái |
|---|---|
| Đấu sĩ | 17 trên 17 có rig. Kiên, Ngữ, Thư, Giang dựng trên khung xương của An nên chung dáng chạy và đánh |
| Quái, mini boss, ba trùm | Có đủ |
| Người trong cảnh thoại | 40 hình, đủ dáng đứng và nói. **Yếu:** gần như chung một khuôn mặt, ai cũng chau mày |
| Nền | Đủ các theme. Phòng HAMIC là cảnh đêm; các nơi khác là **ban ngày**, dù truyện vẫn ở nửa đêm; còn mở, xem sổ nghi vấn |
| Ánh sáng | Có một lớp sáng theo theme (`content/art/lighting.json`), chỉnh mức trong Cài đặt |
| Biểu tượng chiêu | 90 hình 16×16, mỗi đấu sĩ một bộ |
| Tám tín hiệu, đồ vật, dụng cụ, nâng cấp | Có đủ |
| Hà | **Không có hình nào**, kể cả hình dự phòng. `src/gfx/ha-unseen.test.ts` và `check:assets` chặn việc thêm lại |

Hình sinh từ script trong `tools/gfx/`; `npm run gfx:gen -- --check` phải báo 0 lệch.

Bộ 62 tệp placeholder cũ trong `assets/` (20 PNG, 42 SVG) game không đọc. Không tệp nào do họa sĩ vẽ hay công cụ sinh ảnh tạo.

### 6.3 Nguyên tắc sprite

- Nhìn bóng là biết ai: mỗi người một vật cầm và một nét ở đầu, còn thấy khi chạy. Màu chỉ là lớp thứ hai.
- Nhân vật cao 29–32 px. Pivot ở chân. Viền mực 1 px bao kín.
- Startup, active, recovery phải là ba dáng khác nhau. Vệt đòn không được ngắn hơn hộp trúng.
- An là nữ. Rig hiện tại đã theo quyết định này: tóc bob, áo khoác đỏ ngắn, váy xếp ly, bút chì cài tóc. Placeholder PNG cũ thì chưa.
- Mỗi nhân vật mang màu của đơn vị mình ở thân áo, khoảng 30–40% hình. Không logo, không huy hiệu trên người. Huy hiệu đơn vị trong cắt cảnh tuyệt kỹ là hình tự vẽ; riêng HAMIC dùng logo thật.
- Hà không được vẽ người, bóng mờ hay ảnh. Chỉ vẽ ghế, dây mic, tin nhắn, hóa đơn.
- Không vẽ chữ vào texture. Nét chì đứt là suy diễn, mực liền là chứng cứ.

### 6.4 Bố cục màn hình

**Đã làm, chưa kiểm bằng người chơi**, trừ dòng cuối.

| Màn | Bố cục |
|---|---|
| Menu | Năm mục: Cốt truyện, Đối kháng, Cài đặt, Hướng dẫn, Giới thiệu. Đề chỉ đòi ba; hai mục sau thêm theo yêu cầu của chủ dự án. Khẩu hiệu dưới tên game đã gỡ. Credits hiện sau màn kết |
| Giới thiệu | Logo và thông tin CLB Toán Tin HAMIC, lời ghi hư cấu, lời ghi về logo |
| Ô lưu | Ô có tên tuyến, số phút, lúc lưu; chơi tiếp, sao, xóa có hỏi lại |
| Chọn đội | Mười bảy đấu sĩ, mỗi người kèm mác đơn vị (tắt được). Hai cột người chơi, mỗi cột hai chỗ; hai bên được trùng đội hình; đấu người hoặc đấu máy |
| HUD | Bốn thanh máu: người đang đánh thanh lớn, người dự bị thanh nhỏ, phần máu xám tách màu. Dưới là năng lượng chung của đội. Giữa là đồng hồ; trong truyện, máu trùm ở nửa phải |
| Thanh hành động | Hàng ô ở cạnh dưới: chiêu một, chiêu hai, né, tuyệt chiêu, đồng đội (đổi hoặc hỗ trợ), dụng cụ, bình trà, rồi nâng cấp gom theo nhóm môn. Mỗi ô có phím, vòng hồi chiêu và trạng thái sẵn sàng, thiếu năng lượng, đang hồi, đang dùng, bị khóa. Mỗi chiêu có biểu tượng riêng. Ba chế độ: đầy đủ, gọn, ẩn (`src/ui/action-bar.ts`) |
| Cắt cảnh tuyệt kỹ | Hình đấu sĩ phóng lớn, tên chiêu, huy hiệu đơn vị. Đầy đủ, ngắn hoặc tắt trong Cài đặt. Trận dừng trong lúc chiếu |
| Thoại | Năm kiểu khung: lời nói, tin nhắn, băng, nét chì, mực |
| Lựa chọn có hệ quả | Hiện hệ quả trước; bấm lần hai mới khóa |
| Phần thưởng | Ba thẻ, đồ nguyền ghi cái giá |
| Sập bản dựng, kết quả, tạm dừng, sáu màn kết | Có |
| Bản đồ nhỏ trong khu, sổ manh mối, đồ đang mang, quầy trang nháp, tỉnh dậy, chọn mức khó | Có |
| Giới thiệu trùm | **Mới thiết kế**: chỉ có wireframe trong `assets/mockups/` |

Giao diện theo hướng **"Hồ sơ nghịch lý"**: GPT làm mẫu và hướng dẫn, Claude áp vào mã (`src/styles/look.css`, `look-battle.css`). Phông Be Vietnam Pro đi kèm game, giấy phép OFL 1.1. Danh sách màn đã áp: `docs/handoff/giao_dien/mau_tu_gpt/viec_cho_claude.md`. Chưa có người chơi nào ngoài nhóm nhìn.

### 6.5 Trợ năng

| Mục | Trạng thái |
|---|---|
| Đổi mọi phím, hai phím mỗi nút | Đã làm và đã kiểm (`e2e/shell.spec.ts`) |
| Cỡ chữ ba mức | Đã làm và đã kiểm (`e2e/large-text.spec.ts`: ba màn không tràn khung) |
| Tốc độ chữ bốn mức, có "hiện ngay" | Đã làm, chưa kiểm bằng người chơi |
| Phụ đề âm thanh | Đã làm và đã kiểm về độ đủ (`check:strings`: tín hiệu nào cũng có phụ đề) |
| Tắt rung, giảm chớp, theo cài đặt giảm chuyển động của máy | Đã làm, chưa kiểm bằng người chơi |
| Tín hiệu khác nhau cả hình lẫn màu | Đã làm, chưa kiểm bằng người chơi. Phép đo thang xám 28/28 cặp là của bộ hình trong `assets/`, không phải hình trong game |
| Mức khó, gồm nới cửa sổ bật lại | Đã làm, chưa kiểm bằng người chơi (mục 5.12) |
| Âm thanh mono, làm dịu tiếng chói, chỉnh riêng nhạc và tiếng động | Đã làm, chưa kiểm bằng tai người |
| Chỉnh tốc độ game | **Chưa làm** |
| Trình đọc màn hình | Có nhãn, **chưa thử** với trình đọc thật |

### 6.6 Âm thanh

**Đã làm, chưa kiểm bằng tai người.** Tiếng động và nhạc đều tổng hợp bằng mã qua WebAudio lúc chơi; **không có tệp ghi âm nào**. 107 bản vá tiếng cho trận, tín hiệu và giao diện; 131 tiếng cho cảnh truyện, dựng từ 88 chất liệu; 11 cảnh nhạc nối với 14 bối cảnh. Mỗi tín hiệu bắt buộc có bản nhìn thấy và phụ đề. Khi có tín hiệu nguy hiểm, nhạc tự lùi. Đặc tả ở `docs/design/audio.md`.

**Chưa làm:** giọng đọc (`audio/vi/manifest.json` rỗng), nhạc và tiếng thu thật. Câu nói trong trận đã có, chỉ là chữ (`src/app/barks.ts`). Nhạc tải về trong `assets/bgm/` chưa rõ giấy phép, game không dùng và Git không theo dõi.

Hướng âm: Giải tích là nhịp gõ thưa dần rồi lao; Đại số tuyến tính là hai bè lệch nhịp, khớp lại khi đúng trục; Xác suất thống kê là tiếng gõ bút có nhịp hụt. Khoảng lặng là một âm: lúc Hà rút dây, mọi tiếng nền tắt. Không tổng hợp tiếng của Hà; `src/audio/ha-silent.test.ts` canh việc này.

### 6.7 Để người ngoài HUS hiểu trò đùa

Thấy trước, tên sau. Trò đùa phải chạy được bằng tình huống nhìn thấy; mã môn chỉ là phần thêm cho người biết.

| Trò đùa nội bộ | Bản ai cũng hiểu, đang có trong game |
|---|---|
| Hai môn trùng một mã | Hai phích nước chung nhãn "TRÀ". Máy rót nước lã và báo "Đúng nhãn" |
| Quên +C | Bảng có vệt phấn mờ, An: "Lại quên. Rồi, ghi vào đây." |
| Mẫu lệch vì người bỏ về | Tờ phiếu "Trực đêm về, ngủ một lát. Đừng tính tớ là vắng." |
| "Hiển nhiên" trong chứng minh | Bước bị nhảy là cái hố thật, người sau rơi |

Ba luật viết hài: người đùa là người đang sợ; sau câu đùa có người làm một việc nhỏ có ích; không ai bị cười vì không biết. Phép thử: ba người ngoài HUS xem cảnh 10 giây rồi nói vì sao buồn cười, dưới hai người hiểu thì viết lại. **Chưa chạy.**

---

## 7. Kỹ thuật và tiến độ

### 7.1 Stack

TypeScript strict, Vite, Vitest, Playwright. Vẽ bằng Canvas 2D, chữ và menu bằng DOM. Lưu bằng IndexedDB. Hosting tĩnh là đủ cho Cốt truyện và Đối kháng cùng máy.

### 7.2 Luồng dữ liệu

```mermaid
flowchart LR
  J["content/**/*.json"] --> SR["StoryRunner<br/>nút, cờ, chứng cứ, khóa"]
  J --> SIM["src/sim<br/>60 tick/giây, tất định"]
  L["locales/vi/**"] --> T["t(key)"]
  IN["Bàn phím, tay cầm"] --> SIM
  SR -->|roomId, đội, nâng cấp| SIM
  SIM -->|outcome| SR
  SIM -->|snapshot, sự kiện| R["Renderer Canvas"]
  SIM -->|cue| AU["WebAudio + phụ đề"]
  SR -->|textKey| UI["Lớp DOM"]
  T --> UI
  SR <--> SV["Save + migrate"]
```

- **Mô phỏng** nhận cấu hình và phím, không biết gì về hình. Không dùng `Math.random` hay hàm lượng giác. Có mã hash trạng thái và phát lại. **Đã kiểm** trong Node; chưa so hash giữa ba trình duyệt.
- **Truyện** là đồ thị nút JSON: thoại, thao tác, lựa chọn, phòng, thưởng, khóa, kết.
- **Chuỗi** nằm hết trong `locales/vi/**`, code chỉ gọi khóa. 8.448 khóa.
- **Save** ghi `routeId`, D1, D2, chứng cứ, quyền dùng bản ghi, cờ, số lượt, seed, phiên bản. Xuất và nhập được thành tệp. Save cũ đi qua `migrateSave`. Phần khôi phục từ định dạng cũ mới thử trên mẫu tự đặt vì chưa từng có bản phát hành.
- **Thêm nội dung không sửa lõi:** trùm, quái, cơ chế, mục tiêu, nâng cấp, dụng cụ tự đăng ký trong `src/sim/ext/`; đấu sĩ trong `src/sim/fighters/`.

### 7.3 Mẫu dữ liệu

Trích từ tệp thật, trừ khối cuối.

Nhiệm vụ, `content/story/missions.a2.json`:

```json
{
  "id": "M-A2-08",
  "titleKey": "mission.a2.08.title",
  "summaryKey": "mission.a2.08.summary",
  "entryNode": "a2.ban_doc.01",
  "exitNodes": [
    "a2.tay.01"
  ],
  "scenes": [
    "scene.a2.ban_doc"
  ],
  "rooms": [
    "room.a2.dong_bia"
  ],
  "failNode": "a2.gap_lai.01",
  "checkpointNodes": [
    "a2.ban_doc.06"
  ],
  "targetMinutesFull": 7,
  "targetMinutesBuild": 1.5,
  "changes": [
    "action",
    "knowledge"
  ],
  "optional": true
}
```

Trang bị, `content/combat/upgrades.json`:

```json
{
  "id": "up.ca_phe_2359",
  "nameKey": "up.ca_phe_2359.name",
  "descKey": "up.ca_phe_2359.desc",
  "costKey": "up.ca_phe_2359.cost",
  "cursed": true,
  "pools": [
    "pool.basic",
    "pool.xs",
    "pool.boss"
  ],
  "status": "implemented",
  "mods": {
    "speed": 1.15,
    "cooldown": 0.7
  },
  "params": {
    "after": 4500,
    "every": 600,
    "step": 0.03,
    "max": 0.12
  }
}
```

Easter egg: phòng dẫn tới một nút `set`, chỉ mục ở `content/catalog/eggs.json`:

```json
{
  "eggIndex": {
    "flag": "pro.egg.cong_c",
    "scope": "pro",
    "node": "pro.ham.25",
    "trigger": {
      "node": "pro.ham.02",
      "roomId": "room.pro.hamic",
      "via": "outcomes.look.bang"
    },
    "noteKey": "journal.pro.egg_cong_c"
  },
  "storyNode": {
    "id": "pro.ham.25",
    "type": "set",
    "effects": [
      {
        "set": [
          "pro.egg.cong_c",
          true
        ]
      },
      {
        "journal": "pro.egg_cong_c"
      }
    ],
    "next": "pro.ham.01"
  }
}
```

Tự tua băng, `content/story/pro.json` (rút gọn): `{ "effects": [ { "rewind": 3 } ] }`.

Đội hình cho một trận đối kháng (kiểu `SimConfig`, dựng lúc chạy; đây là ví dụ hợp lệ):

```json
{
  "mode": "duel",
  "seed": 2359,
  "roomId": "arena.t1_san_thuong",
  "teams": [
    { "control": "p1", "members": ["an", "quang"] },
    { "control": "p2", "members": ["linh", "son"] }
  ]
}
```

### 7.4 So sánh engine

| Tiêu chí | Canvas 2D (đang dùng) | Phaser 4.3.0 | PixiJS 8.24.0 | Excalibur 1.0.1 | KAPLAY 3001.0.19 |
|---|---|---|---|---|---|
| Bản ổn định | — | 10/12/2026 | 18/12/2026 | 13/11/2026 | 15/06/2025 |
| Giấy phép | Mã dự án | MIT | MIT | BSD-2 | MIT |
| Tải thêm (gzip) | 0 | 409 KB | 257 KB | 183 KB | 69 KB |
| Hợp với sim tách rời | Tốt nhất | Được, nếu bỏ physics của nó | Tốt | Được | Khó hơn |
| Rủi ro | Tự viết hiệu ứng | Dung lượng, API mới | Tự lo scene, input | 1.0 còn mới | Bản cũ hơn một năm |

**Khuyến nghị: giữ Canvas 2D cho bản thử.** Chuyển khi có một trong ba điều và spike chứng minh được: vượt ngân sách khung hình trên máy đích; mỹ thuật cần shader hoặc ánh sáng động; công tự viết camera và hiệu ứng vượt chi phí mang engine theo. Chỉ thiếu tốc độ vẽ thì thử PixiJS trước.

**Số đo so sánh** ngày 24/12/2026, trên một máy, Chromium (`docs/research/05_spike_phaser4.md`):

- Chưa có lý do hiệu năng để chuyển. Với cùng hình khối, Canvas 2D và Phaser đều giữ khoảng 160 khung/giây ở mức tải ×10 (khoảng 150 thực thể); Phaser chỉ thắng rõ từ khoảng ×30.
- Cách vẽ thực thể hiện tại mới là chỗ chậm: ở ×10 nó tụt còn 21–23 khung/giây. Spike khuyên sửa `src/render/world.ts` trước khi thêm nhiều quái. Sau đó khu rộng đã thêm mật độ địch mà phép đo này **chưa chạy lại**.
- Phaser thêm khoảng 408 KB gzip và khoảng 4,5 MB bộ nhớ.

### 7.5 Online

**Mới thiết kế.** Chỉ làm khi đối kháng cùng máy đã vui và phát lại khớp trên ba trình duyệt.

| Chức năng | Hosting tĩnh | Cần máy chủ |
|---|---|---|
| Cốt truyện, đối kháng cùng máy, phát lại, xuất/nhập save | Đủ | Không |
| Mã phòng, ghép trận, xếp hạng, đồng bộ save | Không | Có |
| Ngang hàng qua WebRTC | Không đủ | Vẫn cần máy chủ báo hiệu, thường cần TURN |

Ứng viên: Colyseus 0.18 (MIT), có dự đoán phía client, tua lại và giữ chỗ khi rớt mạng. Bản cloud từ 15 USD/tháng mỗi địa điểm; tự vận hành thì tốn công trực. Rollback ngang hàng chỉ thử khi độ trễ máy chủ làm hỏng cú bật lại, vì thư viện JS cho việc này chưa chín.

### 7.6 Công cụ và skill

| Công cụ | Loại | Bản gần nhất | Giấy phép | Context (ước lượng) | Quyết định |
|---|---|---|---|---|---|
| Phaser skills | 33 skill | 4.3.0, 10/12/2026 | MIT | 1,7k–5,4k token mỗi skill | Dùng, chỉ khi làm spike |
| Superpowers | Plugin | 7.1.0, 12/12/2026 | MIT | khoảng 2,4k cho skill gỡ lỗi | Dùng riêng hai skill: gỡ lỗi, kiểm trước khi báo xong |
| Ponytail | Skill + plugin có hook | 5.4.0, 12/12/2026 | MIT | 0,9k | Thử bản một skill |
| Impeccable | Skill + hook + CLI | 4.13.20, 21/12/2026 | Apache-2.0 | 1,9k | Thử một lần cho menu, không bật hook |
| Playwright CLI | CLI + skill | 0.1.27, 17/12/2026 | Apache-2.0 | 4,4k | Thử khi thăm dò giao diện |
| Humanizer | Skill | 5.0.2, 19/12/2026 | MIT | 5,4k | Không dùng cho tiếng Việt: chỉ viết cho tiếng Anh |
| RTK | CLI + hook | 1.4.0, 16/12/2026 | Apache-2.0, một phần BUSL-1.1 | — | Không dùng: chen vào mọi lệnh |
| Caveman | Skill + plugin | 5.1.0, 30/11/2026 | Apache-2.0 | 1,2k | Không dùng |
| gamedevteam, game-design-director | Skill cho công cụ khác | Không có release | Không thấy giấy phép | 1,2k–1,5k | Không dùng |
| GameForge | Plugin 41 skill | 3.0.1, 11/12/2026 | MIT | 5,5k | Đọc lấy ý, không cài |

**15 skill tự viết** trong `.claude/skills/`: `character-design-by-code`, `difficulty-tuning`, `game-feel-frame-data`, `handoff-prompts`, `interactive-scene-conversion`, `loop-narrative`, `pixel-art-readability`, `procedural-audio`, `route-qa`, `storyboard-beats`, `subtext-scene-acting`, `table-read-continuity`, `tag-balance`, `vi-dialogue-editor`, `zone-level-design`. Nạp theo việc, không bật cùng lúc. Dung lượng từng skill đã ước lượng ở `.claude/skills/README.md`; token và lỗi bỏ sót khi có và không có skill **chưa đo**, cách đo ở `docs/research/02_ky_thuat_va_cong_cu.md` §4.3.

### 7.7 Kiểm thử

Kết quả sáng 25/12/2026, ở commit `2efdab1`. **Đã cũ:** mã, hình và báo cáo đổi nhiều từ đó; phải chạy lại cả bảng khi mọi thứ đứng yên. Riêng hình đã chạy lại chiều cùng ngày: `check:assets --strict` 0 lỗi, `gfx:gen -- --check` 0 lệch.

| Lệnh | Kiểm cái gì | Kết quả |
|---|---|---|
| `npm run typecheck` | Kiểu dữ liệu TypeScript | Đạt |
| `npm run test` (Vitest) | Luật trận, trùm, đấu sĩ, quái, cân bằng, truyện, save, chuỗi, hình, âm | **Hỏng 4 trên 978.** Ba test ở `club_report.test.ts` hỏng vì Báo cáo CLB chưa sinh lại. Một phép dò truyện (`tests/story/search.test.ts`) quá 30 giây khi chạy cùng cả bộ; chạy riêng tệp ấy thì đạt 14/14 |
| `npm run check:strings` | Chuỗi nằm ngoài mã, đủ dấu, NFC, phụ đề, khóa thừa | 0 lỗi, 7 cảnh báo (chữ của trang xem trước hình) |
| `npm run check:content` | ID trùng, tham chiếu hỏng, nút cụt, dữ liệu phòng và nhiệm vụ | 0 lỗi, 20 cảnh báo, phần lớn là khu lặp cửa |
| `npm run check:zones` | 18 khu × 50 bố cục: tới được, không ô rỗng | Đạt |
| `npm run check:assets` | Rig, shape: khóa, khung, nhịp, chân trượt | 0 lỗi, 21 cảnh báo |
| `npx tsx tools/trace-routes.ts` | Đi hết sáu tuyến; thua mỗi phòng một lần; lưu quanh D1, D2; khóa sai | 6 tuyến tới kết, 18 phép dò đạt |
| `npm run test:e2e` (Playwright, Chromium) | Menu, thoại, thao tác tay, khu, HUD, save, đối kháng, cỡ chữ, sáu màn kết | **Không chạy lại** trong lần này. Lần có số gần nhất là tối 24/12 (42 đạt, 1 bỏ qua), trước phần lớn nội dung hiện nay |

Kiểm tự động **không** trả lời được: đánh có đã tay không, thoại có tự nhiên không, người chơi có hiểu vì sao Lộc muốn chừa dòng trống không, và có nghĩ nhầm Nhà Khép làm ra vòng lặp không.

### 7.8 Rủi ro

| Rủi ro | Dấu hiệu | Cách xử |
|---|---|---|
| Combat đúng luật mà không vui | Người chơi thử không đòi đấu lại | Dừng thêm nội dung, chỉnh bốn nhân vật đầu và một trùm trước |
| Người chơi không hiểu vì sao An phải trả lại bản thu | Hỏi sau 15 phút, họ chỉ nhớ cú gấp giấy | Viết lại cảnh, không thêm lời giải thích |
| Thoại nghe như văn máy | Người Việt đọc thành tiếng bị vấp | Đọc vai cảnh An–Hà và 1993/1995 trước tiên |
| Hình không kịp | Placeholder vẫn ở trong bản phát hành | Làm trọn một đấu sĩ và một nền rồi mới nhân lên |
| Phạm vi phình | Đã xảy ra: 18 khu, 17 đấu sĩ, 42 nhiệm vụ phụ có mặt trước buổi chơi thử đầu tiên | Ngừng thêm. Cho người chơi thử phần mở đầu rồi mới quyết sửa hay cắt |
| Người chơi đổ lỗi cho Nhà Khép | Trả lời "Nhà Khép" khi được hỏi ai làm ra vòng lặp | Dừng và sửa cảnh, theo bible §18.8 |
| Người mới không biết đổi người | Thua trùm mà chưa đổi lần nào | Dạy lại trước trùm; đo riêng hai nhóm |
| Dùng tên trường, CLB thật | CLB hoặc trường không đồng ý | Xin CLB duyệt trước khi công bố; mọi tên nằm trong gói chuỗi nên đổi được |
| Trình duyệt xóa save | Safari có thể xóa sau 7 ngày | Đã có xuất/nhập save; chưa gọi xin lưu bền |
| Số cân bằng đổi liên tục | Tài liệu và JSON lệch nhau | Bảng số trích bằng script |

### 7.9 Chi phí nội dung

| Thêm một… | Phải làm |
|---|---|
| Đấu sĩ | 10–12 đòn, khoảng 3 hành vi đặc biệt bằng mã, 1 tag, bộ sprite 8 động tác trở lên, chuỗi tên và mô tả, dạy bot, thử lại mọi cặp |
| Trùm cuối | Một tệp mã, một tệp số, bot, hai pha, một cơ chế, nền riêng |
| Nhiệm vụ phụ | 1–2 phòng dữ liệu, 10–20 nút truyện, một thứ thay đổi về sau |
| Easter egg | Một điểm xem, 2–5 nút, một cờ, một dòng nhật ký |
| Khu rộng | Một tệp khu, dùng lại hoặc thêm mảnh theo theme, một phòng cửa vào, chạy `check:zones` |
| Ngôn ngữ thứ hai | Dịch 8.448 khóa, không đụng mã |

Không ước tính giờ công hay tiền vì chưa biết nhóm có bao nhiêu người.

### 7.10 Thứ tự triển khai

| Chặng | Gồm | Xong khi |
|---|---|---|
| **Bản thử** | An, Quang, Linh, Sơn đủ sáu cặp; hành lang T1; phòng HAMIC; một trùm hai pha; một bí mật liên trường; một sân đối kháng. Luật và nội dung đã có; còn thiếu hình thật và người chơi | 8–10 người chơi thử; đa số đòi đấu lại; hiểu Lộc và Hà |
| **Bản phát hành** | Sáu tuyến được đọc vai và cân bằng với người; hình và giao diện cho mọi màn; nhạc được người nghe duyệt; thử Firefox và Safari; CLB duyệt | Không lỗi chặn, sáu tuyến có người chơi hết |
| **Kho ý tưởng** | Sáu kết hợp thiết kế; chín loài quái còn trên giấy; Trang Riêng cho các trùm còn lại; kéo dài tuyến về 216 phút; online; tiếng Anh | Chỉ mở sau khi bản phát hành có người chơi |

Khu rộng, vòng lặp, sổ manh mối, dụng cụ, mức khó, xuất/nhập save và mười ba đấu sĩ thêm **đã làm sớm hơn kế hoạch**. Bản thử với người vẫn chỉ cần phần mở đầu và một khu.

Việc kế tiếp theo thứ tự: chơi tay trọn mở đầu → sửa cảm giác đòn → đọc vai ba cảnh nhạy cảm → sinh lại Báo cáo CLB → playtest lần một.

Phần thử của trùm hai pha cần chọn trận: mở đầu chỉ có pha 1. Muốn thử pha 2 thì mở thẳng một trận cuối, ví dụ `room.a2.gt_cuoi`.

---

## 8. Nguồn và nhật ký thay đổi

### 8.1 Dữ kiện có nguồn

Chi tiết và URL: `docs/research/01_du_kien_lich_su_va_truong.md`.

| Dữ kiện | Nguồn |
|---|---|
| ĐHQGHN lập theo Nghị định 97/CP, 10/12/1993 | HUS, USSH, ĐHQGHN |
| Tổng hợp tách 9/1995; USSH hoạt động độc lập từ 19/9/1995 | HUS, USSH |
| Khoa Toán – Cơ – Tin học có tên này từ 1987; Khoa Ngữ văn tới 1996 | Trang khoa, USSH |
| 12 trường tuyển sinh đại học chính quy 2026 (9 + 3) | Trung tâm Hỗ trợ sinh viên ĐHQGHN |
| HUS có tám khoa, 334 Nguyễn Trãi, có nhà T1 | HUS |
| "Câu lạc bộ Toán tin HAMIC" có trong danh sách CLB | Hội Sinh viên HUS |
| MAT1092 là "Giải tích 2" ở chương trình Hóa học HUS (2019) và "Toán cao cấp" ở một chương trình của Trường Quốc tế (từ khóa 2022) | Hai tệp chương trình |

### 8.2 Giả định

Bảng đen, phấn, đèn tuýp, xe đạp hợp với 1993–1995. Khoa Toán và khoa Văn học gần nhau. HAMIC có phòng riêng. Mặt bằng T1. Cả năm điều **chưa có nguồn**, cần người từng học hoặc CLB xác nhận.

### 8.3 Hư cấu

Mọi nhân vật; nhóm học Toán – Văn; hai lớp giấy can; dòng để trống; máy thu và số đếm băng; PARADOX; không gian dưới T1; lỗi ghép theo mã môn; bưu thiếp và vé xe; Nhà Khép và tám người của họ; mọi loài quái; Đạt. HSGS là trường có thật và biệt danh "Học sinh giỏi sẵn" là cách gọi có sẵn trên mạng (theo bible §17), nhưng Đạt không dựng theo ai.

### 8.4 Bài học từ tham chiếu

Quan sát của nhóm nghiên cứu đi qua bản tóm tắt tự động, cần mở trang gốc trước khi trích dẫn ra ngoài. "Lý do hiệu quả" là suy luận.

| Quan sát | Lý do hiệu quả | Chuyển hóa ở HUS | Rủi ro | Phép thử |
|---|---|---|---|---|
| Genshin: phản ứng để lại một vật nằm chờ trên sân | Thấy vật, thử, rồi tự nối nguyên nhân | Vùng hóa chất, tinh thể là vật thật; mỗi tag một hình và một chuyển động | Màn nhỏ dễ rối | 5 người xem 6 đoạn 3 giây tắt chữ, 4 người đoán đúng 5 đoạn |
| Hades: chọn câu cụ thể nhất trước | Một chi tiết đúng đáng tin hơn mười câu chung | Thư đếm nhịp trùm, bạn đồng hành nói riêng theo số lần thua | Câu ưu tiên cao che cảnh bắt buộc | Chết 0–12 lần, không câu nào lặp trong 4 lần liền |
| Outer Wilds: hiểu biết là chìa khóa | Cửa vốn không khóa, người chơi đổi cách nhìn | Vật không có bóng là vật bịa; bậc thứ mười ba | Giấu quá kỹ | Đếm người tự nói ra "nó không có bóng" |
| Zenless Zone Zero: đổi người vừa thủ vừa công | Người chơi nhớ cặp đôi | Combo Tag 25, Emergency Tag 50 | Thành nút miễn chết | Ghi lý do đổi người trong 10 trận, không lý do nào quá 60% |
| BBTAG, Skullgirls: thoát đòn đắt hơn nối đòn | Năng lượng luôn là lựa chọn | Tỷ lệ 1:2; trần 14 đòn | Assist lách bộ đếm | Bot tìm combo dài nhất cho sáu cặp |
| Balatro: món yếu là một câu hỏi | Có điều kiện thì món lạ thành món quý | Vé xe trang 42, Đề cương Toán cao cấp | Một trong ba thẻ thành vô nghĩa | Người chơi lại chọn nhiều hơn lần đầu |
| Honkai: Star Rail, Dungeon Meshi: đồ đời thường có lời đáp | Người chơi thử vì tò mò | Phích nước, thẻ cáp, tờ phiếu trắng | Phải bấm mọi thứ | Đếm số vật xem trước khi rời phòng |
| Bocchi, *Phía trước là bầu trời*: đùa từ bên trong nỗi sợ | Cười vì thấy mình | Ấm trà ba cốc là chỗ mọi người gặp nhau | Biến lo âu thành trò diễn | Hỏi người từng học lại: "ai đang bị cười?" |
| Undertale: thắng mà không đánh | Hòa bình là việc có kỹ năng | Trả chỗ, tìm Duy bằng tai, soi đường | Dễ chán nếu chỉ là đứng chờ | Có người chọn cách này khi được đánh |
| Unheard: tìm người bằng tai | Nghe thành hành động | `M-B-02`, `M-B-09`, kèm vòng sóng nhìn thấy | Người khiếm thính bị loại | Chơi hết khi tắt tiếng |

### 8.5 Mâu thuẫn đã giải quyết

| Mâu thuẫn | Xử lý |
|---|---|
| Lâm trùng âm Lam; Khoa lẫn "khoa"; Hạ lẫn Hà | Đổi thành Tín, Kiên, Trúc. Đề dùng tên cũ |
| Đề viết "đề cương Toán cao cấp VNU", người ra đề chốt ba môn riêng | Chỉ còn là tên tập đề cương và một vật phẩm |
| Tuyến C1 tên "Người ngồi cuối", màn kết trong game ghi "Tan học đúng giờ" | Người ra đề chốt 24/12/2026: màn kết C1 tên "Người ngồi cuối" (đã sửa `end.c1.title`) |
| Đề ghi chưa có repo; repo đã có mã | GDD tả cái đang có |
| Hà mất tên lúc 23:59 nhưng rời phòng lúc 00:03 | Hai việc khác nhau: một việc An làm, một việc Hà chọn. Xem 3.1 |
| Số máu trùm trong tệp tổng hợp 04 khác JSON | Theo JSON |
| Đề muốn thế giới ở dạng phòng nối phòng; người ra đề sau đó chốt khu rộng và vòng lặp | Theo quyết định sau, xem 5.11 |
| Bible §0 cắt phản diện con người, sau đó người ra đề yêu cầu phe vai ác | Nhà Khép chỉ cám dỗ; lỗi vẫn của An. Xem 3.10 |
| Đỏ dành riêng cho nguy hiểm, nhưng An mặc đỏ HAMIC | Tín hiệu phân biệt bằng hình; đỏ của An khác tông. Còn mở, xem sổ nghi vấn |
| Bible §15.2 "không robot", nhưng B2 có Bốn Bánh | Bốn Bánh là cái xe gom (bible §16) |
| Bible §2 cũ viết bạn học "bị kẹt" trong bản dựng, trái §14.1 | Không ai bị máy nhốt; An là người bật lại |
| Hiện tại không ghi năm, dễ đọc thành chuyện có thật | Đặt ở 2067 theo bible §15; 1993/1995 giữ nguyên |
| Vé xe trang 42 là của đề, không phải Easter egg mới | Đếm riêng: 23 mới, thêm một của đề |
| Đề: trục duy nhất là Tổng hợp – ĐHQGHN, Bách khoa chỉ có giáo trình *Giải tích I*; chủ dự án sau đó muốn 2v2 có người trường khác | **Lệch đề có chủ ý.** Giang (Bách khoa) và ba người trường bạn chỉ ở Đối kháng; truyện không đổi |
| Đề: menu chỉ ba mục | **Lệch đề có chủ ý.** Thêm Hướng dẫn và Giới thiệu theo yêu cầu của chủ dự án |
| Đề: không tự nhận trường hay HAMIC bảo trợ | Chủ dự án cho biết CLB Toán Tin HAMIC bảo trợ. Chỉ ghi CLB, không ghi trường, khoa hay Hội Sinh viên. Còn chờ xác nhận bằng văn bản |
| Đề và bible §0b: không trùm hợp thể | Chủ dự án đổi ngày 25/12/2026: Toán Cao Cấp là trùm cuối. **Đã dựng** (5.8) |

### 8.6 Đã thêm và đã loại

**Thêm:** 42 nhiệm vụ phụ, 23 Easter egg, 18 khu rộng gồm nhà T5, 14 loài quái theo môn, Đạt, Nhà Khép và ba phòng đối thủ, tám nhân vật ngoài lề, bốn mức khó, thanh hành động, phòng khám phá, tờ nháp giơ tay có thể tha, ba lần gặp lại Thư sau khi thua, xe gom Bốn Bánh thiếu một bánh, mini boss cho mỗi môn, bộ chiêu cho năm đại diện khoa, sáu kết hợp thiết kế.

| Đã loại | Lý do |
|---|---|
| Trùm hợp thể thứ tư (quyết định này đã đảo ngày 25/12/2026, xem 8.5) | Ba môn độc lập, thêm trùm cuối gộp |
| Hà là phần thưởng giải cứu | Lấy mất quyền tự quyết của Hà |
| Kết đúng duy nhất, menu chọn kết | Biến năm kết kia thành hình phạt |
| Phát lại tiếng của Hà để làm rõ chuyện 00:03 | Hà đã rút quyền; chữ là đủ |
| Bốc thăm nhánh, điểm thiện cảm | Người chơi phải biết mình chọn gì |
| Phong + Dương "gió qua mốc" | Chơi giống Minh + Dương |
| Một Hà do máy dựng, kể cả khi Nhà Khép chào bán | Hà không có hình, không có giọng; món ấy không bao giờ được giao |
| Mở khóa dụng cụ và câu trong trận làm thưởng nhiệm vụ phụ (hoãn) | Chưa có mã; tạm thay bằng lượt chọn nâng cấp và mục sổ |
| Đỡ thay khi đổi người (hoãn) | Thêm một luật trước khi biết luật cũ có vui không |
| ink cho hội thoại | Giữ chữ trong kịch bản, trái quy ước tách chuỗi |

---

## 9. Tự kiểm trước khi giao

| Câu hỏi của đề | Trả lời |
|---|---|
| Người mới có hiểu nút đầu tiên cần bấm? | Chưa biết, chưa có người thử. Menu chọn sẵn mục đầu; mỗi đoạn hành lang nhắc một nút |
| Có chỗ nào phải chọn lại chỉ vì thiếu một NPC? | Không. Lõi truyện không có cổng nào đòi NPC cụ thể |
| Bỏ từng đồng đội, đường chính có kẹt? | Không, theo kiểm nội dung và bot đi một mình. Chưa thử bằng tay |
| Mỗi bí mật có manh mối? | Có. Bí mật nằm ở vật xem được trong phòng khám phá. Ngoại lệ dễ lỡ: tờ nháp giơ tay |
| Đấu đối kháng khi chưa chơi truyện? | Được, mở từ menu |
| Có chỗ nào thiếu dấu tiếng Việt? | `check:strings` bắt chữ mất dấu và chuỗi sai chuẩn NFC, 0 lỗi. Phông đi kèm game nên không phụ thuộc máy |
| Nguồn có đỡ được tuyên bố? | Các dữ kiện ở 8.1 thì có. Đạo cụ và phòng học 1993–1995 thì chưa |
| Có vô tình nhận xét một trường thật? | Đã soát bằng cách đọc. Cần sinh viên từng trường đọc lại, trước hết cảnh Nhi, Tín, Khôi |
| Bỏ tên trường, chuyện còn sức nặng? | Còn: xóa nhầm thứ một người nhờ xóa |
| Không chơi phần phụ có giải được tin 00:03? | Có, chứng cứ nằm trên đường chính ở cả sáu tuyến |
| Bỏ qua thoại có hiểu cách thắng? | Chưa thử. Mục tiêu phòng luôn hiện một dòng |
| Tắt lời, cảnh mép giấy còn hiểu được? | Có storyboard sáu khung cho phép thử này, chưa thử với người |

**Lỗ hổng tự thấy:** phòng thường ở mức vừa sức quá dễ với bot; thêm rất nhiều nội dung khi chưa có người chơi nào; Minh mới có sáu câu thoại; khuôn mặt trong cảnh thoại gần như giống nhau; pha 2 của trùm không xuất hiện trước trận cuối, nên người chơi bản thử ngắn sẽ không gặp.

---

## 10. Bảng tự đánh giá năng lực

**"Bạn có thực sự tự tin hoàn thành từng phần không?"** Không phải mọi phần. Tự tin ở mã, dữ liệu, đồ thị nhánh và kiểm tự động. Không tự tin ở hình phát hành, âm nhạc, và việc một câu thoại nghe có thật không.

**"Bạn có trực tiếp tạo và kiểm tra hình ảnh, chạy mã và đọc thử thoại Việt được không?"**

- **Hình ảnh:** dựng được hình đơn giản bằng mã và xem lại ảnh render. Không có công cụ sinh ảnh trong phiên, không vẽ được hình chất lượng phát hành.
- **Mã:** chạy được, và đã chạy các lệnh ở mục 7.7.
- **Thoại:** soát được trên văn bản. Không nghe, không đọc thành tiếng, không thay được người Việt.

| Hạng mục | Mức | Căn cứ trong repo | Giới hạn | Bàn giao |
|---|---|---|---|---|
| Nghiên cứu | Vừa | Ba tệp `docs/research/01–03` có URL và ngày | Một phần qua bản tóm tắt tự động; video GDC chưa xem | Người kiểm mở lại nguồn trước khi công bố |
| Lịch sử | Thấp, cần người kiểm tra | Mốc 1993 và 1995 khớp hai nguồn | Không có nguồn cho đạo cụ, phòng học, cách nói 1993–1995 | Người từng học Tổng hợp; CLB |
| Phân nhánh | Cao | `trace-routes`: sáu tuyến tới kết, 18 phép dò đạt | Nhánh đúng không có nghĩa là nhánh hay | — |
| Combat | Cao về luật, thấp về cảm giác, cần người kiểm tra | `tests/sim`, bot chơi mọi phòng, `docs/design/balance.md` | Chưa ai cầm tay chơi; mọi tỷ lệ là máy đấu máy | Người chơi thử |
| Web | Cao trên Chromium, vừa ở nơi khác | Bản build chạy, Playwright | Firefox, Safari, tay cầm thật chưa thử | Người có máy tương ứng |
| Đồ họa | Thấp, cần công cụ | Rig và shape đủ 892 trên 892 khóa bắt buộc, `check:assets --strict` 0 lỗi | Đủ khóa không phải là đẹp; mặt người trong thoại chung khuôn; chưa người chơi nào nhìn | Nhân vật, cảnh: `docs/handoff/hinh_anh/`. Giao diện: GPT đã làm mẫu, Claude đã áp |
| Animation | Thấp, cần công cụ | Mười bảy đấu sĩ, quái và trùm có hoạt ảnh bằng rig | Chưa có người xem và duyệt | Họa sĩ hoặc model vẽ, theo gói hình |
| Giọng Việt | Vừa, cần người kiểm tra | Hồ sơ giọng của 51 người nói, ba skill biên tập, kiểm chuỗi 0 lỗi | Chưa người Việt nào đọc thành tiếng | **Gemini** biên tập văn phong, prompt ở `docs/handoff/gemini_van_phong.md`, **chưa gửi**; rồi người Việt đọc vai: An–Hà, 1993/1995, cảnh lộ tin |
| Âm thanh | Thấp, cần công cụ | 107 bản vá, 131 tiếng cảnh truyện và 11 cảnh nhạc tổng hợp bằng mã, đủ phụ đề | Không nghe được; chưa có tệp thu, không giọng | Người làm âm thanh |
| QA | Cao về kiểm tự động, thấp về playtest | Bảng ở mục 7.7 | Không thay được người chơi | Cần 8–10 người chơi thử |

Không gọi được GPT Astra hay Gemini từ phiên này; chủ dự án tự chuyển. Đã nhận về: mẫu giao diện của GPT. Prompt thoại cho Gemini vẫn chưa gửi.

---

## 11. Phụ lục: ma trận yêu cầu của đề

78 yêu cầu: 28 đã làm và đã kiểm, 39 đã làm nhưng chưa kiểm bằng người chơi, 4 mới thiết kế, 7 chưa làm. "Đã kiểm" là máy kiểm. Với các mục là tài liệu, "chưa kiểm bằng người chơi" nghĩa là chưa có người đọc duyệt.

| Đề | Yêu cầu | Đáp ứng ở | Trạng thái |
|---|---|---|---|
| §2 | Đồng hồ kẹt 23:59, tin 00:03, máy thu chạy pin | 3.1, 3.5 | Đã làm và đã kiểm |
| §2 | Cảnh mép giấy, người chơi tự gấp, nếp gấp chắn tia | 2.1, `pro.mep.25`, `room.pro.nep_gap` | Đã làm, chưa kiểm bằng người chơi |
| §3 | D1 ba ngả, xem hệ quả, quay đầu được | 3.3, `e2e/rooms.spec.ts` | Đã làm và đã kiểm |
| §3 | D2 mỗi nhánh một vật, có người phản đối | 3.3 | Đã làm, chưa kiểm bằng người chơi |
| §3 | Sáu tuyến có nhiệm vụ, phòng, trận cuối riêng | 3.4, `trace-routes` | Đã làm và đã kiểm |
| §3 | Thứ tự ba trùm từng tuyến đúng đề | 3.4 (script đối chiếu lúc dựng GDD) | Đã làm và đã kiểm |
| §3 | Sáu cơ chế trận cuối | 5.8, `tests/sim/boss_*.test.ts` | Đã làm và đã kiểm |
| §3 | Không trùm hợp thể; ba môn riêng | 5.8, 8.5 | Ba trùm riêng giữ nguyên; chủ dự án đã đổi, trùm cuối gộp ba môn đã dựng, chưa có người chơi thử |
| §3 | Mỗi môn có quái, mini boss, hai pha, vật phẩm, bí mật | 5.7, 5.8, 4.4 | Đã làm, chưa kiểm bằng người chơi |
| §3 | Không dùng may rủi ép trúng | 5.6, `boss_xs.test.ts` | Đã làm và đã kiểm |
| §3 | Ba manh mối hai đồng hồ khác nhau | 3.5 | Đã làm và đã kiểm |
| §3 | Hà không phải phần thưởng, không phát lại tiếng | 3.7 | Đã làm, chưa kiểm bằng người chơi |
| §3 | Mission ID, điều kiện, thất bại, checkpoint, scene ID | 4.9, `content/story/missions.*.json`, `check:content` | Đã làm và đã kiểm |
| §3 | 216 phút một tuyến, 402 phút chơi sâu | 3.9 | Chưa làm |
| §3 | Save lưu route, chứng cứ, quyền, seed, phiên bản | 7.2, `tests/story/save.test.ts` | Đã làm và đã kiểm |
| §3 | Chết giữ quyết định, không mở lại D1 | 5.9, `trace-routes` | Đã làm và đã kiểm |
| §3 | Test sáu đường, save quanh ngã rẽ, chặn chuyển tuyến, không lẫn thoại nhánh | 7.7 | Đã làm và đã kiểm |
| §4 | Bốn nhân vật chơi được, đủ bộ chiêu (nay 17) | 5.2 | Đã làm, chưa kiểm bằng người chơi |
| §4 | Năm đại diện khoa còn lại có đủ bộ chiêu | 4.1, 4.2, `fighters_reps.json` | Đã làm, chưa kiểm bằng người chơi |
| §4 | Động lực, khuyết điểm, hình dáng, màu, khắc chế, khám phá, thoại trước/sau cho chín người | 4.1 | Đã làm, chưa kiểm bằng người chơi |
| §4 | Giải thích An khác Minh, An không luôn thắng | 4.1 | Đã làm, chưa kiểm bằng người chơi |
| §5 | Đủ 12 trường, gặp qua hành động, không điểm danh | 4.5, 4.6 | Đã làm, chưa kiểm bằng người chơi |
| §5 | Ngoài ĐHQGHN chỉ thoáng qua | 4.6, 8.5 | Truyện giữ đúng; Đối kháng lệch có chủ ý vì có Giang |
| §6 | Vòng Story: bạn đồng hành, phòng, nâng cấp, trùm, quay về | 5.9 | Đã làm, chưa kiểm bằng người chơi |
| §6 | Đường chính không khóa vì thiếu đồng đội | 9, `rooms.test.ts` | Đã làm và đã kiểm |
| §6 | Đồ nguyền cho xem lợi và giá | 4.4 | Đã làm và đã kiểm |
| §6 | Đối kháng: máu riêng, năng lượng chung, Tag 6 giây, Assist 12 giây, 120 giây | 5.4, `tests/sim/team.test.ts` | Đã làm và đã kiểm |
| §6 | Combo Tag, Emergency Tag, máu xám | 5.4 | Đã làm và đã kiểm |
| §6 | Hòa, KO đồng thời, Tag cùng tick, combo vô hạn, kéo giờ, rút tay cầm | 5.5 | Đã làm và đã kiểm |
| §6 | Mất kết nối | 5.5, 7.5 | Mới thiết kế |
| §6 | Không mang chỉ số Story sang PvP | 5.2, `SimConfig` | Đã làm và đã kiểm |
| §6 | Hệ thuộc tính dùng chung thay vì vẽ từng cặp | 4.3 | Đã làm và đã kiểm |
| §6 | 480×270, toàn màn hình, font đủ dấu | 6.4, `e2e/shell.spec.ts` | Đã làm, chưa kiểm bằng người chơi |
| §6 | Menu chỉ ba mục | 6.4, 8.5 | Lệch có chủ ý: năm mục |
| §6 | Tắt rung, giảm chớp, đổi phím | 6.5 | Đã làm, chưa kiểm bằng người chơi |
| §6 | Tín hiệu có hình và âm ngoài màu | 5.6 | Đã làm, chưa kiểm bằng người chơi |
| §6 | Hai người chung bàn phím và tay cầm | 5.1, `e2e/input.spec.ts` | Đã làm và đã kiểm |
| §6 | Phương án khi bàn phím không nhận đủ phím | 5.1 | Đã làm, chưa kiểm bằng người chơi |
| §7 | Bài học theo mẫu quan sát → phép thử | 8.4 | Đã làm, chưa kiểm bằng người chơi |
| §7 | Tham chiếu tự tìm thêm, có tác phẩm Việt Nam | 8.4, research 03 | Đã làm, chưa kiểm bằng người chơi |
| §7 | Cách để người ngoài HUS hiểu trò đùa | 6.7 | Đã làm, chưa kiểm bằng người chơi |
| §8 | So sánh engine bằng tài liệu | 7.4 | Đã làm, chưa kiểm bằng người chơi |
| §8 | Đo khung hình, độ trễ, bộ nhớ trên cùng cảnh thử | 7.4, `docs/research/05_spike_phaser4.md` | Đã làm và đã kiểm |
| §8 | Tách mô phỏng, 60 Hz, seed, phát lại, hash | 7.2, `core.test.ts`, `e2e/duel.spec.ts` | Đã làm và đã kiểm |
| §8 | Đối chiếu trạng thái giữa các trình duyệt | 7.2 | Chưa làm |
| §8 | Đánh giá Colyseus, rollback, phần cần backend | 7.5 | Mới thiết kế |
| §8 | JSON có ID ổn định, kiểm trùng ID, tham chiếu hỏng, save cũ | 7.3, `check:content` | Đã làm và đã kiểm |
| §8 | Rà skill: ngày, giấy phép, context, quyền | 7.6 | Đã làm, chưa kiểm bằng người chơi |
| §8 | Đo token và lỗi bỏ sót trước/sau | 7.6 | Chưa làm |
| §8, §13 | Skill nội bộ tự viết | 7.6, `.claude/skills/` | Đã làm, chưa kiểm bằng người chơi |
| §9.1 | Tóm tắt một trang và quyết định lớn | 1 | Đã làm, chưa kiểm bằng người chơi |
| §9.2 | Kịch bản 10–15 phút, thoại thật | 2.1 | Đã làm, chưa kiểm bằng người chơi |
| §9.2 | Một lượt PvP mẫu | 2.2 | Đã làm, chưa kiểm bằng người chơi |
| §9.3 | Timeline, HAMIC, sơ đồ nhánh, điều kiện kết, manh mối | 3 | Đã làm, chưa kiểm bằng người chơi |
| §9.4 | Ba tuyến HUS–USSH và hai nhóm, mỗi bên một nhiệm vụ trọn vẹn | 4.5 | Đã làm, chưa kiểm bằng người chơi |
| §9.4 | 12 NPC | 4.6 | Đã làm, chưa kiểm bằng người chơi |
| §9.4 | 20 vật phẩm | 4.4, `ext_upgrades.test.ts` | Đã làm và đã kiểm |
| §9.4 | 12 Easter egg mới | 4.8 | Đã làm, chưa kiểm bằng người chơi |
| §9.4 | 6 kết hợp liên khoa | 4.3, `reactions.test.ts` | Đã làm và đã kiểm |
| §9.5 | Bảng startup/active/recovery, ngắt chiêu, ca biên, tách số đề xuất và số đo | 5 | Đã làm, chưa kiểm bằng người chơi |
| §9.6 | Bố cục menu, chọn đội, HUD bốn thanh máu | 6.4 | Đã làm, chưa kiểm bằng người chơi |
| §9.7 | Luồng dữ liệu, mẫu JSON, rủi ro, chi phí, thứ tự | 7 | Đã làm, chưa kiểm bằng người chơi |
| §9.8 | Nguồn, giả định, hư cấu, mâu thuẫn, thêm, loại | 8 | Đã làm, chưa kiểm bằng người chơi |
| §9 | Tài liệu Chưa chắc chắn v4 | Tệp riêng, không thuộc GDD | Đã làm, chưa kiểm bằng người chơi |
| §9 | Báo cáo CLB v4 | Tệp riêng; bản đang có là của 24/12, **chưa sinh lại** theo nội dung mới | Chưa làm |
| §9 | Phạm vi bản thử: bốn người, sáu cặp, T1, HAMIC, một sân PvP | 7.10 | Đã làm, chưa kiểm bằng người chơi |
| §11 | Mười ba vai trò đạo diễn | `.claude/skills/README.md` | Đã làm, chưa kiểm bằng người chơi |
| §11 | Kiểm người chơi có hiểu Lộc và An trước khi lên lịch | 7.8, 7.10 | Chưa làm |
| §12 | Tự đánh giá năng lực | 10 | Đã làm, chưa kiểm bằng người chơi |
| §12 | Lõi chạy trên trình duyệt, có lệnh và kết quả thật | 7.7 | Đã làm và đã kiểm |
| §12 | Ba hướng mỹ thuật, chọn một | 6.1 | Đã làm, chưa kiểm bằng người chơi |
| §12 | Character sheet cho đủ dàn nhân vật | 6.2, `docs/art/02_character_sheets.md` | Mới thiết kế |
| §12 | Bộ hình dùng được trong game | 6.2, bật mặc định, 892/892 khóa bắt buộc | Đã làm, chưa kiểm bằng người chơi |
| §12 | Mockup các màn và cảnh kết | 6.4, `assets/mockups/` | Mới thiết kế |
| §13 | Mọi chuỗi ngoài mã nguồn | 7.2, `check:strings` | Đã làm và đã kiểm |
| §13 | Người Việt đọc lại cảnh nhạy cảm | 10 | Chưa làm |
| §13 | Nhạc và giọng đọc | 6.6; có nhạc tổng hợp, không giọng | Chưa làm |
| §14 | Prompt bàn giao cho model khác | 10, `docs/handoff/` | Đã làm, chưa kiểm bằng người chơi |

**Các yêu cầu chưa đáp ứng hoặc mới đáp ứng một phần:**

- **216 phút một tuyến, 402 phút chơi sâu** (đề §3): công cụ ước 122–142 phút, chưa đo; nội dung chơi sâu mới có nhiệm vụ phụ
- **Mất kết nối** (đề §6): chỉ có luật đề xuất vì chưa có online
- **Phương án khi bàn phím không nhận đủ phím** (đề §6): có phím dự phòng và đổi phím; màn thử phím đồng thời chưa làm
- **Cách để người ngoài HUS hiểu trò đùa** (đề §7): chưa cho ba người ngoài HUS xem thử
- **Đối chiếu trạng thái giữa các trình duyệt** (đề §8): mới chạy trên Node và Chromium
- **Đánh giá Colyseus, rollback, phần cần backend** (đề §8): online là hướng sau, chưa có mã
- **Đo token và lỗi bỏ sót trước/sau** (đề §8): mới có cách đo
- **Phạm vi bản thử: bốn người, sáu cặp, T1, HAMIC, một sân PvP** (đề §9): trùm hai pha chỉ gặp ở trận cuối tuyến
- **Mười ba vai trò đạo diễn** (đề §11): đã có thêm skill cho khu, storyboard và âm thanh; chưa đo skill có giúp gì
- **Kiểm người chơi có hiểu Lộc và An trước khi lên lịch** (đề §11): chưa có người chơi thử
- **Ba hướng mỹ thuật, chọn một** (đề §12): hướng 1 mới chọn tạm, chưa ai duyệt
- **Character sheet cho đủ dàn nhân vật** (đề §12): có mô tả chữ; mọi đấu sĩ, trùm và NPC đã có rig, nhưng chưa có bản vẽ đủ trước/nghiêng/sau và biểu cảm
- **Bộ hình dùng được trong game** (đề §12): đủ 892 khóa bắt buộc và bật mặc định; chưa có người chơi nhìn
- **Mockup các màn và cảnh kết** (đề §12): giới thiệu trùm chỉ có wireframe; các màn khác đã có giao diện mới
- **Báo cáo CLB v4** (đề §9): bản cũ lệch với game; phải chạy `npm run report:clb` rồi CLB mới duyệt được
- **Người Việt đọc lại cảnh nhạy cảm** (đề §13): chưa ai đọc thành tiếng
- **Nhạc và giọng đọc** (đề §13): manifest giọng rỗng; nhạc tổng hợp chưa ai nghe
- **Prompt bàn giao cho model khác** (đề §14): gói giao diện đã nhận mẫu và đã áp; gói thoại chưa gửi; gói nhân vật chưa rõ, xem `docs/handoff/README.md`
