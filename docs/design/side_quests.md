# Nhiệm vụ phụ mới (bản thiết kế, 25/12/2026)

23 nhiệm vụ phụ mới, gắn với nội dung vừa thêm: Đạt, địch mới, sổ bàn giao, năm 2067, vòng sân, lỗi bản dựng. **Đã làm:** cả 23 nhiệm vụ đã có trong `content/story/missions.*.json`, nối vào truyện và khu rộng (đối chiếu 25/12/2026). Khi bản này lệch với `content/` thì `content/` đúng. Chỗ nào lệch với `docs/STORY_BIBLE.md` thì STORY_BIBLE đúng.

Mục lục: 1. Luật chung · 2. Bảng tổng · 3. Phân bố theo tuyến · 4. Tuyến mở đầu · 5. Nhánh A · 6. Nhánh B · 7. Nhánh C và các tuyến lá · 8. Khe cho địch mới · 9. Easter egg · 10. Cờ mới · 11. Việc cần mã · 12. Khối lượng và thứ tự làm · 13. Điểm người ra đề quyết · 14. Chưa kiểm

## 1. Luật chung

Mục nào ở phần 4–7 không nói khác thì theo các luật này.

**Cửa và đường về.** Trừ bốn nhiệm vụ mở đầu có ghi riêng, mỗi nhiệm vụ gắn vào một ô `secret` **đã có** trong khu: thêm `outcome` và `needFlag` cho ô ấy, như `secret_san_sau` đang làm. Không thêm ô mới, vì nhiều nhánh rẽ đã sát trần 6 ô của `check-zones`. Vật nhặt trong ô vẫn giữ. Đường đi luôn là: cửa → cảnh → `set` cờ ẩn cửa → `checkpoint` không điều kiện → nút khu.

**Từ chối được.** Nút đầu của mỗi cảnh có lựa chọn "Để sau". Chọn thế thì về khu, cửa vẫn mở, không ai trách.

**Làm sai.** Mỗi kết quả sai có phản ứng riêng, cho thêm một mẩu tin, rồi quay lại thao tác. Không trừ gì.

**Thua phòng.** Về checkpoint ngay trước phòng. Phần đã làm trong cảnh giữ bằng cờ.

**Đường chính không đọc** cờ `.side.` và `.egg.`. Cảnh sau chỉ thêm hoặc đổi một câu theo cờ; không có cờ thì câu cũ vẫn chạy.

**Sau vòng lặp.** Cờ, mục sổ, manh mối và lối tắt còn. Người ngoài cuộc, Quang, Linh, Sơn, Đạt không nhớ. "Giữ: có" nghĩa là việc đã xong thì không phải làm lại.

**Bạn đồng đội.** Quang, Linh, Sơn, Đạt có mặt **bằng người thật ở chỗ đó**, không phụ thuộc `$companion`. Nếu bạn ấy đang là đồng đội thì nút đầu dùng câu "đi cùng", nếu không thì dùng câu "gặp ở đây". Cần `recruited`; cửa chỉ nhận một cờ nên cảnh mở nhánh đặt cờ dẫn xuất (xem phần 10).

**Thưởng.** Không tăng sát thương, không tăng máu vĩnh viễn. Thưởng là mục sổ, lối tắt, mở khóa một dụng cụ có sẵn, câu nói mới, hoặc một dòng ở kết.

**Khối lượng** ghi theo dạng `chuỗi / nút / thao tác`. "Chuỗi" gồm cả tên, tóm tắt, nhãn nút, mục sổ. Thao tác tính cả phòng.

**Câu mẫu** viết theo dạng `người nói: câu`, mỗi câu tối đa 90 ký tự. Dòng `—` là lời kể.

## 2. Bảng tổng

| Mã | Tên | Phạm vi | Nội dung mới | Phút | Thưởng | Chuỗi | Nút | Thao tác |
|---|---|---|---|---|---|---|---|---|
| M-PRO-12 | Cửa sổ còn sáng | pro | Khu T5, ngói thu nắng | 10 | Lối tắt thang máy | 40 | 34 | 9 |
| M-PRO-13 | Câu năm | pro | Đạt, máy điền sai | 5 | Manh mối, dòng ở kết | 44 | 38 | 9 |
| M-PRO-14 | Bóng cuối | pro | Bác Thịnh, vòng sân, bóng đèn cuối | 4 | Góc sáng giữ qua vòng | 32 | 26 | 7 |
| M-PRO-15 | Sổ kẻ ca rô | pro | Hân, địch, sổ tay | 5 | Sổ tay sinh vật | 38 | 30 | 8 |
| M-PRO-16 | Ba lần rẽ trái | pro | Tiệp, vòng sân, nhiều vòng lặp | 4 | Lối qua sân, dòng ở kết | 36 | 32 | 7 |
| M-A-09 | Vạch chì | a | Linh | 4 | Câu trong trận của Linh | 33 | 28 | 7 |
| M-A-10 | Phiếu của Hương | a | Sổ bàn giao 1995 | 4 | Manh mối | 32 | 27 | 7 |
| M-B-10 | Được | b | Sơn | 4 | Câu trong trận của Sơn | 31 | 27 | 7 |
| M-B-11 | Công tắc của chị Nga | b | Sổ bàn giao 2053, nhiều vòng lặp | 5 | Lối tắt mở sẵn | 38 | 34 | 8 |
| M-C-07 | Một phút không nói | c | Quang | 4 | Câu trong trận của Quang | 31 | 26 | 6 |
| M-C-08 | Cái lỗ trên càng xe | c | Máy điền sai, xe đạp treo tường | 4 | Manh mối | 33 | 28 | 7 |
| M-A1-10 | Lời giải bốn dòng | a1 | Minh | 4 | Ngăn số 0, com-pa | 33 | 28 | 7 |
| M-A1-11 | Hai người, một cái bình | a1 | Dương, biển trăm năm | 4 | Ghi chú trên bản đồ | 32 | 27 | 7 |
| M-A2-09 | Sổ tay: con đi hàng | a2 | Địch, sổ tay | 4 | Trang sổ, ê ke | 28 | 22 | 6 |
| M-A2-10 | Chữ ngược | a2 | Đạt | 4 | Dòng ở kết | 33 | 28 | 7 |
| M-B1-10 | Bảy mươi phần trăm | b1 | Phong | 4 | Dải gió có ghi chú | 32 | 27 | 7 |
| M-B1-11 | Trên vạch nước | b1 | Cô Nhàn, vạch nước ngập | 4 | Ghế nhựa | 33 | 27 | 7 |
| M-B2-09 | Để đấy cho tớ | b2 | Lam | 4 | Câu mới, cái ghế | 31 | 26 | 6 |
| M-B2-10 | Trước một nhịp | b2 | Đạt | 5 | Câu trong trận của Đạt | 34 | 29 | 7 |
| M-C1-08 | Tờ ba gạch | c1 | Đạt, kết cung | 5 | Dòng ở kết | 38 | 33 | 8 |
| M-C1-09 | Sổ tay: con chỉ thấy lưng | c1 | Địch mới, sổ tay | 4 | Trang sổ, đèn pin | 28 | 22 | 6 |
| M-C2-08 | Cây có thẻ | c2 | Vy, cây có thẻ năm trồng | 4 | Cây ở kết | 33 | 28 | 7 |
| M-C2-09 | Ghế không ghi vắng | c2 | Sổ bàn giao 2019, cột điểm danh | 4 | Manh mối | 33 | 28 | 7 |

Đối chiếu chỉ tiêu:

| Nội dung | Cần | Có | Nhiệm vụ |
|---|---|---|---|
| Đạt | 3–4 | 4 | PRO-13, A2-10, B2-10, C1-08 (kết cung) |
| Quang, Linh, Sơn | mỗi người 1–2 | 1 mỗi người | C-07, A-09, B-10 |
| Năm đại diện khoa | mỗi người 1 | đủ | Minh A1-10, Vy C2-08, Dương A1-11, Lam B2-09, Phong B1-10 |
| Người ngoài cuộc | 3–4 | 4 | Thịnh PRO-14, Hân PRO-15, Tiệp PRO-16, cô Nhàn B1-11 |
| Địch mới, sổ tay | 3–4 | 3 | PRO-15, A2-09, C1-09 |
| Sổ bàn giao | 2–3 | 3 | Hương A-10, Nga B-11, dòng gạch 2019 C2-09 |
| Năm 2067 | 2–3 | 7 | Ngói PRO-12, bóng cuối PRO-14, xe C-08, biển A1-11, vạch nước B1-11, thẻ cây C2-08, cột điểm danh C2-09. Tủ kính nằm ở Easter egg |
| Máy điền sai | 2 | 2 | PRO-13, C-08; đều trước cú lật lộ |
| Khuôn viên | 2 + T5 | 2 + T5 | PRO-14, PRO-16; PRO-12 mở T5 |
| Nhiều vòng lặp | 2 | 2 | PRO-16, B-11 |

## 3. Phân bố theo tuyến

| Tuyến | Mở đầu | Nhánh | Tuyến lá | Tổng |
|---|---|---|---|---|
| A1 | 5 | 2 | 2 | 9 |
| A2 | 5 | 2 | 2 | 9 |
| B1 | 5 | 2 | 2 | 9 |
| B2 | 5 | 2 | 2 | 9 |
| C1 | 5 | 2 | 2 | 9 |
| C2 | 5 | 2 | 2 | 9 |

Cộng nhiệm vụ phụ đang có, một tuyến có nhiều việc tùy chọn. Vì thế ba nhiệm vụ mở đầu (13, 15 và phần lớn 12) nằm trong khu T5: ai không rẽ vào thì chỉ thấy một cửa sổ sáng, không bị cả danh sách việc níu lại trước lần chọn đầu tiên.

## 4. Tuyến mở đầu

### M-PRO-12 · Cửa sổ còn sáng

- **Ở đâu:** phòng `room.pro.nga_ba`, thêm điểm `look.cua_so`. Vào khu mới `zone.pro.t5` (đổi từ `zone.test.t5`).
- **Mở khi:** đã vào ngã ba; trước khi cắm điện ở `room.pro.cau_dao`. Cắm rồi thì không quay lại được: Kiên nói trước điều này một lần.
- **Ai cần gì:** Đạt đang ngồi ở giảng đường T5, cần thêm ánh sáng để viết nốt. Cậu không gọi ai giúp.
- **Người chơi làm:**
  1. Ở ngã ba, bấm kéo rèm. Cả T5 tối, chỉ một cửa sổ sáng. Cầu dao vừa sập.
  2. Chọn "Chạy tắt qua sân" (phòng `reach`, 2 màn, có vệt quét) hoặc "Đi vòng dưới mái" (phòng `reach`, 4 màn, có địch, không vệt quét).
  3. Trong T5, cửa `phong_may`: bấm công tắc tường, không lên. Căn đèn pin dọc sợi dây của cái bóng còn sáng: dây đi **lên**, không vào tường.
  4. Tới `exit.mai`: ba ô ngói thu nắng bị lá phủ. Giữ 1,8 giây để quét một ô. Mỗi ô nối chéo sang một chỗ khác: ô trái sáng cầu thang, ô giữa sáng thang máy, ô phải sáng giảng đường.
  5. Chỉ còn đủ điện cho hai chỗ. Đặt hai phích cắm vào hai trong ba ổ. Thang máy và giảng đường là đáp án; chỗ sai thì thấy ngay chỗ nào tắt.
- **Tự nhận ra:** điện ở đây không đi từ cầu dao. Rồi: ô ngói nằm ngay trên một phòng không phải là ô nuôi phòng ấy.
- **Thưởng:** thang máy thành lối tắt giữ qua vòng; cửa sổ T5 sáng trong cảnh sân ở mọi kết. Không cần mã mới.
- **Giữ:** có (`pro.side.t5_sang`).
- **Câu mẫu:**
  - an: Cầu dao sập rồi mà. Ai còn thắp đèn bên ấy?
  - kien: Cắm điện xong là đi luôn đấy. Muốn ngó thì ngó bây giờ.
  - — Sợi dây không chui vào tường. Nó leo lên trần, rồi ra ngoài mái.
  - dat: Ơ, sáng hơn rồi. Chị vừa làm gì trên ấy thế ạ?
- **Rủi ro và cách chặn:** T5 kéo dài mười phút ngay sau lúc mất điện, dễ mất đà. Chặn bằng hai điều: sảnh T5 có lối ra ngay từ ô đầu, và `exit` về ngã ba qua một checkpoint riêng rồi vào lại `pro.cau.32`, như `pro.thinh.13` đang làm. Khu không có cửa nào bắt buộc nên không kẹt. Lối ra T5 không được dẫn sang `pro.cau.90`.

### M-PRO-13 · Câu năm

- **Ở đâu:** `zone.pro.t5`, cửa `giang_duong`.
- **Mở khi:** vào T5. Nếu tuyến chính chưa cho gặp Đạt thì đây là lần gặp đầu (nhánh theo `recruited: dat`).
- **Ai cần gì:** Đạt làm xong bốn câu, kẹt câu năm. Cậu muốn An xem bản sạch và đừng hỏi về mấy tờ dưới tay áo.
- **Người chơi làm:**
  1. Ba phòng ngắn `survive` 12 giây. Trước mỗi phòng Đạt nói trước chuỗi đòn sắp tới; đúng cả ba lần. Người chơi nghe theo thì gần như không trúng đòn.
  2. Ba tờ nháp rơi ra. Xếp thứ tự trước sau bằng vết: bút xóa còn ướt, nét gạch hằn sang tờ dưới, vệt đáy cốc (3 lần `place`).
  3. Căn đề gốc chồng lên bản Đạt chép (`align`). Bản chép dư đúng một con số.
  4. Giữ 1,8 giây để xóa con số ấy. PARADOX: "Đã bổ sung dữ kiện."
  5. Bấm chọn trả ba tờ nháp: "Úp xuống" hoặc "Để ngửa". Cả hai đều được; Đạt tự lật úp nếu để ngửa.
- **Tự nhận ra:** đề thiếu dữ kiện, ba tờ nháp "sai" đều đúng tới chỗ ấy. Con số là máy điền vào, không phải Đạt sai. Không ai nói câu này.
- **Thưởng:** manh mối "Con số không ai cho"; ở mọi kết, Đạt bỏ tờ đã gạch vào phong bì gửi An.
- **Giữ:** có (`pro.side.cau_nam`, `pro.bat_so_nam`).
- **Câu mẫu:**
  - dat: Nó quét ngang hai lần, rồi bổ xuống. Chị lùi ở lần ba nhé.
  - dat: Bốn câu trên xong rồi ạ. Câu năm em làm lại suốt mà.
  - an: Số này ở đâu ra? Đề có cho đâu.
  - dat: …Tờ này sai. Nhưng trúng!
  - paradox: Đã bổ sung dữ kiện.
- **Rủi ro và cách chặn:** không trùng `pro.bat_cho_dien` (hai chữ ký so với một). Lần kia là máy thêm chữ ký, lần này máy thêm số liệu. Đề chỉ hiện dạng hình, không ghi lời giải thật để tránh sai toán. Đạt không bao giờ được khen thành lời.

### M-PRO-14 · Bóng cuối

- **Ở đâu:** `room.pro.nga_ba`, điểm `look.thinh` đang có. Thêm lựa chọn sau câu cuối của bác.
- **Mở khi:** đã nói chuyện với bác Thịnh ở ngã ba.
- **Ai cần gì:** bác còn đúng một bóng tuýp, hãng thôi làm. Bác muốn đi hết vòng mà không phải bật đèn pin.
- **Người chơi làm:**
  1. Nhận bóng: phòng `carry`, 5 màn, đi theo vòng T1, góc T1–T5, T5, T4, T3. Trúng đòn thì rơi bóng vào giỏ mây, không vỡ.
  2. Năm cái máng đèn trống, mỗi cái một điểm `interact` cần đang cầm bóng. Lắp vào đâu thì chỗ đó sáng, và thấy ngay phần nào còn tối.
  3. Lắp sai thì tháo ra được (giữ 1,5 giây), đi tiếp.
  4. Lắp ở góc T1–T5: hai hành lang cùng sáng.
  5. Đi nốt vòng cùng bác, về đúng cánh cửa lúc đầu nhưng từ phía bên kia.
- **Tự nhận ra:** một bóng ở góc soi được hai nhà. Và hành lang là một vòng kín: đi mãi một chiều thì về chỗ cũ. Điều này là chìa khóa của M-PRO-16.
- **Thưởng:** góc ấy sáng suốt các vòng sau; bản đồ hiện vòng sân.
- **Giữ:** có (`pro.side.bong_cuoi`). Vòng sau bác không nhớ, chỉ thấy lạ là góc ấy có bóng.
- **Câu mẫu:**
  - thinh: Hộp cuối cùng, còn đúng một bóng. Hãng nó thôi làm từ lâu rồi.
  - thinh: Chỗ này sáng thì đầu kia bác vẫn phải mò cháu ạ.
  - — Bóng nháy hai cái rồi sáng. Hai vệt đèn chạy về hai phía.
  - thinh: Ai lắp cho cái bóng ở góc thế nhỉ? Lắp khéo.
- **Rủi ro và cách chặn:** mỗi lúc chỉ có một bóng, nên lưu một giá trị `pro.bong_o` (0–5), không lưu năm cờ. Không cho rời phòng khi đang cầm bóng: điểm rời phòng trả bóng về hộp.

### M-PRO-15 · Sổ kẻ ca rô

- **Ở đâu:** `zone.pro.t5`, cửa `thu_vien`.
- **Mở khi:** vào T5. Đã gặp Hân (`pro.side.tim_o`) thì đổi câu chào.
- **Ai cần gì:** Hân tìm cái ô kẻ ca rô, lại vớ được một quyển sổ kẻ ca rô. Em vẽ "mấy con ấy" vào đó nhưng toàn vẽ lúc trốn, nên con nào cũng chỉ có lưng.
- **Người chơi làm:**
  1. Lật sổ: ba khung mỗi trang, khung giữa để trống.
  2. Phòng quan sát 1, bản nháp: né đúng lúc hai lần. Sổ tự có nét vẽ mỗi lần né đúng.
  3. Phòng quan sát 2, ba con mẫu lặp: đỡ đúng nhịp một lần **khi cả ba cùng ra đòn**. Đánh bừa vẫn qua được phòng, nhưng khung vẫn trống và được thử lại.
  4. Xếp ba khung mỗi trang theo thứ tự "trước, trong, sau" (`place`).
- **Tự nhận ra:** ba con mẫu lặp ra đòn cùng một nhịp. Đỡ được một con là đỡ được cả ba.
- **Thưởng:** mở Sổ tay sinh vật (mục trong sổ, mỗi trang có hình đòn và chỗ hở). Trang sau đầy dần ở M-A2-09, M-C1-09 và các lần quan sát tự do.
- **Giữ:** có (`pro.side.so_ca_ro`). Vòng sau Hân tưởng quyển sổ là của An.
- **Câu mẫu:**
  - han: Em vẽ được mỗi cái lưng. Tại em toàn trốn… à, ngồi sau cái tủ.
  - han: Ơ, ba con mà em vẽ có một nét. Hay là… thôi, chị xem đi.
  - — Khung giữa có thêm một nét. Cả ba con cùng giơ tay.
  - han: Sổ của chị à? Kẻ ca rô, giống cái ô em đang tìm thế.
- **Rủi ro và cách chặn:** cần mục tiêu phòng mới (phần 11, việc 1). Chưa có thì tạm dùng phòng `survive` rồi hỏi bằng `place`; phần tự nhận ra yếu hơn. Lối `leave` luôn mở.

### M-PRO-16 · Ba lần rẽ trái

- **Ở đâu:** cảnh `pro.tiep` đang có, cảnh tỉnh dậy của `pro` (`onLose`), và lối tắt cuối `zone.pro.t1`.
- **Mở khi:** `pro.side.xoi`, và đã sang vòng khác: `$loop ≥ 1` **hoặc** `pro.tua ≥ 1`.
- **Ai cần gì:** Tiệp cần ra khỏi vòng hành lang khi xôi còn nóng. Anh ấy đổ cho bản đồ.
- **Người chơi làm:**
  1. Vòng đầu: gặp như hiện nay. Anh ấy rẽ trái ba lần, về đúng bậc cũ.
  2. Mỗi lần sang vòng, ở HAMIC nghe tiếng dép ngoài cửa. Anh ấy đang vội nên chỉ kịp cho An **một** câu: "Hỏi vừa đi đường nào", "Bảo rẽ phải", "Bảo đi thẳng".
  3. Hỏi đường: anh ấy kể ba mốc, đúng thứ tự T5, T4, T3. Mốc được chấm lên bản đồ.
  4. Bảo rẽ phải: vòng sau hộp xôi nằm trên bậu cửa căng tin đóng. Anh ấy đi ngược vòng, vẫn chưa ra được.
  5. Bảo đi thẳng qua sân: An giữ cánh cửa ra sân (2 giây) cho anh ấy đi. Tiếng dép xa dần, không quay lại.
- **Tự nhận ra:** rẽ trái hay phải đều đi trên cùng một vòng. Đường ra nằm ở giữa. Ai làm M-PRO-14 rồi có thể đoán ngay.
- **Thưởng:** cửa ra sân mở sẵn (lối tắt); ở kết có hộp xôi, phiếu ghi "Đã giao".
- **Giữ:** có. Tiệp không nhớ; An và bản đồ nhớ.
- **Câu mẫu:**
  - tiep: Nó bảo rẽ trái. Anh rẽ rồi. Lại cái bậc này.
  - an: Anh đừng rẽ nữa. Anh đi thẳng, qua sân.
  - tiep: Bản đồ làm gì có sân. …Có thật này.
  - tiep: Em ở đây lâu chưa mà rành thế?
  - — An giữ cửa. Lần này tiếng dép không vòng lại.
- **Rủi ro và cách chặn:** không được bắt người chơi thua mới làm được. Ô lối tắt cuối `zone.pro.t1` hiện chưa có `outcome`; thêm một cái cho nút "Tua băng về 23:59": tăng `pro.tua` (trần 3), qua cảnh tỉnh dậy, về checkpoint, không tính là chết. Không để ai khác An nhắc tới vòng trước. Trần 3 còn để bộ dò trạng thái không phình.

## 5. Nhánh A

### M-A-09 · Vạch chì

- **Ở đâu:** `zone.a.luu_tru`, ô `secret_ngan_tra`.
- **Mở khi:** `a.co.linh` (dẫn xuất từ `recruited: linh`).
- **Ai cần gì:** Linh muốn biết hai dòng trên một tờ can có cùng một thứ mực không. Còn đúng hai dải giấy thấm.
- **Người chơi làm:**
  1. Chấm mực lên chân dải giấy, kẻ một vạch chì gần đầu trên (`align`).
  2. Dải thứ nhất: nước leo lên. Ba lần bấm "Nhấc lên" hoặc "Đợi thêm". Linh lần nào cũng bảo đợi. Đợi tới cuối thì hai vệt màu trôi tuột khỏi mép giấy.
  3. Giữ yên bàn khỏi rung: phòng `protect` 30 giây.
  4. Dải thứ hai: nhấc đúng lúc nước chạm vạch chì, dù Linh chưa gật.
  5. Đọc kết quả (`place`): hai vệt tách nhau, tức hai thứ mực.
- **Tự nhận ra:** Linh kẻ vạch chì để biết lúc dừng, rồi lại không dám dừng. Đợi quá cũng hỏng như vội.
- **Thưởng:** câu trong trận của Linh có thêm "Vạch chì. Nhấc!" khi địch hở. Chưa có hệ câu trong trận thì đổi một câu của Linh ở cảnh `a.d2`.
- **Giữ:** có (`a.side.vach_chi`).
- **Câu mẫu:**
  - linh: Đợi thêm. Lần trước tớ nhấc sớm, cả nhóm làm lại từ đầu.
  - an: Nó chạm vạch rồi kìa.
  - linh: Đợi… cho chắc.
  - linh: Cậu nhấc rồi à. …Ừ. Hai vệt.
- **Rủi ro và cách chặn:** nhấc sớm ở dải một cũng hỏng (vệt chưa tách), dẫn về cùng một nút. Dải hai nhấc sai lúc thì Linh cắt đôi phần giấy còn lại: luôn còn giấy, không kẹt. `a` có tỷ lệ chữ sát trần, không thêm câu thoại.

### M-A-10 · Phiếu của Hương

- **Ở đâu:** `zone.a.luu_tru`, ô `secret_so_muon`.
- **Mở khi:** `a.bat_may_sai` (đã xem băng 1995 và biết nét móc của Lộc).
- **Ai cần gì:** Thư muốn điền cho đủ cột còn trống trong sổ mượn.
- **Người chơi làm:**
  1. Tìm trong sổ mượn dòng ký "Hương", đúng nét ở sổ bàn giao máy số 31 (`place`, ba chữ ký).
  2. Đọc dòng ấy: mượn một tờ can trắng, trả "1 tờ, có chữ". Cột "Của ai" bỏ trống.
  3. Lấy tờ can ở ngăn theo số phiếu, gấp lại theo nếp cũ (`fold`).
  4. So nét cuối dòng với nét đã học ở băng (`align`): có cái móc.
  5. Trước cột trống: "Ghi tên Lộc" hoặc "Để trống". Ghi thì PARADOX nhận ngay và báo đủ; Thư không nói gì, đưa cục tẩy. Để trống thì xong.
- **Tự nhận ra:** Hương nhận ra chữ của Lộc từ năm ấy, mà vẫn không ghi. Ô trống là do cố ý.
- **Thưởng:** manh mối "Cột bỏ trống", nối với sổ bàn giao.
- **Giữ:** có (`a.side.phieu_huong`).
- **Câu mẫu:**
  - thu: Thiếu mỗi cột này. Mình ngứa tay quá.
  - — Trả 1 tờ, có chữ. Cột “Của ai”: không ghi.
  - an: Nét này tớ biết của ai.
  - thu: Người ghi sổ chắc cũng biết.
- **Rủi ro và cách chặn:** không dựng cảnh 1995 mới: chỉ có đồ vật. Không nói Hương là ai của ai. Câu cuối của Thư là chỗ dễ lộ bài; nếu người thử đã hiểu trước câu ấy thì cắt.

## 6. Nhánh B

### M-B-10 · Được

- **Ở đâu:** `zone.b.duong_truyen`, ô `secret_sau_loa`.
- **Mở khi:** `b.co.son`.
- **Ai cần gì:** Sơn đang chống một tủ máy nghiêng để An lấy cuộn dây phía sau. Hỏi gì cậu ấy cũng đáp "Được."
- **Người chơi làm:**
  1. Phòng một: `survive` 25 giây, có điểm `do_cung` giữ 2 giây, mở từ đầu.
  2. Giữa hai phòng, An hỏi "Được không?". Sơn đáp "Được.", quãng lặng dài hơn lần trước. Chân cậu ấy trượt nửa viên gạch.
  3. Phòng hai, giống phòng một, dài 20 giây. Quãng lặng dài hơn nữa.
  4. Dùng `do_cung` lúc nào cũng được: chuyển sang `pair_hold`, hai người cùng hạ tủ xuống.
  5. Không dùng: hết phòng ba, tủ tụt một nấc, Sơn vẫn đáp "Được.". Rồi `pair_hold` hiện ra.
- **Tự nhận ra:** "Được" của Sơn không trả lời câu hỏi. Phải nhìn chân, không nghe lời.
- **Thưởng:** câu trong trận "Đổi." khi Sơn yếu máu (Sơn tự gọi, thay cho im lặng). Dự phòng: một câu ở cảnh `b.d2`.
- **Giữ:** có (`b.side.duoc`).
- **Câu mẫu:**
  - an: Được không?
  - son: Được.
  - — Viên gạch dưới gót cậu ấy xê đi nửa phân.
  - son: …Bên kia. Cậu đỡ bên kia với.
- **Rủi ro và cách chặn:** cả hai đường cùng tới một nút, không có đường thua. Không để An nói "sao cậu không bảo".

### M-B-11 · Công tắc của chị Nga

- **Ở đâu:** `zone.b.duong_truyen`, ô `secret_bang_giay`.
- **Mở khi:** `pro.xem_so_giao` để nhận ra tên Nga; chưa xem thì tờ giấy chỉ ký "N., 2053", vẫn làm được.
- **Ai cần gì:** Kiên cần dãy cầu chì đóng đúng thứ tự để mở cửa ngách. Chị Nga ghi lại cách làm, bỏ lửng phần đáp án.
- **Người chơi làm:**
  1. Đọc tờ giấy: "Mỗi đêm chỉ đứng xem được một cái. Tôi mất bốn đêm."
  2. Bốn đèn báo ở bốn góc, mỗi đèn nháy đúng một phút: 23:59, 00:00, 00:01, 00:02. Đứng một góc thì khuất ba góc kia. Mỗi vòng chọn một góc để đứng (giữ 3 giây).
  3. Ghi được một cặp "đèn – phút" vào sổ. Sang vòng khác thì xem góc khác.
  4. Biết ba cái là suy ra cái thứ tư. Đóng bốn cầu chì theo thứ tự (`place` bốn lần).
  5. Có chỗ thứ năm, ghi 00:03, không có cầu chì. Bấm vào: chỉ là tấm nhựa trơn.
- **Tự nhận ra:** nhãn số trên cầu chì là thứ tự phút, không phải thứ tự từ trái sang. Và không cần xem đủ bốn đêm như chị Nga.
- **Thưởng:** lối tắt của `zone.b.duong_truyen` mở sẵn từ đầu khu ở mọi vòng sau.
- **Giữ:** có; thứ mang theo là điều đã biết (`b.cong_tac.biet`), không phải đồ vật.
- **Câu mẫu:**
  - — “Mỗi đêm chỉ đứng xem được một cái. Tôi mất bốn đêm. Nga.”
  - kien: Bốn đêm? Tôi thì đấu tắt cho xong.
  - an: Còn chỗ thứ năm này thì sao?
  - kien: Có gì đâu. Chị ấy chừa ra thế thôi.
- **Rủi ro và cách chặn:** có nút "Tua băng về 23:59" ngay tại ô này, tăng `b.tua` (trần 3), để không ai phải thua cho đủ vòng. Lưu một số `b.cong_tac.biet` cùng ba cờ góc; đóng sai thì cầu chì bật ra, không khóa. Kiên không nhớ vòng trước, trừ khi An đã nói thật với cậu ấy ở tuyến chính.

## 7. Nhánh C và các tuyến lá

### M-C-07 · Một phút không nói

- **Ở đâu:** `zone.c.lop_hoc`, ô `secret_chau_cay`.
- **Mở khi:** `c.co.quang`.
- **Ai cần gì:** Quang muốn qua đoạn có tia quét. Tia bám vào thứ đang động đậy, mà Quang thì không ngồi yên nổi.
- **Người chơi làm:**
  1. Phòng một `survive` 20 giây: An đứng yên nấp được. Quang đi tới đi lui, tia bám Quang.
  2. Chọn: "Bảo Quang im", "Ra ngồi cạnh Quang", "Đi một mình". Bảo im: Quang im bốn giây rồi gõ chân; phòng lặp lại, lần này có nhịp gõ báo trước tia.
  3. Ngồi cạnh: phòng hai `hold`, hai người trong một vùng, 20 giây. Quang yên.
  4. Trước khi đi, An đứng dậy trước (`press`). Quang ngồi thêm một nhịp nữa.
- **Tự nhận ra:** Quang chỉ động đậy khi An ở xa. Cậu ấy không cần được nhắc, cậu ấy cần có người bên cạnh.
- **Thưởng:** câu trong trận "Đứng đây. Tôi trông bên này." khi hai người ở gần. Dự phòng: một câu ở `c.d2`.
- **Giữ:** có (`c.side.ngoi_yen`).
- **Câu mẫu:**
  - quang: Yên á? Một phút là sáu mươi giây đấy bà ạ.
  - quang: Tôi đang yên mà. Cái chân nó tự gõ.
  - — Hết một phút. Quang chưa đứng dậy.
  - quang: Ơ. Xong rồi à?
- **Rủi ro và cách chặn:** `b.egg.ngoi_yen` đã là một trò ngồi yên ở nhánh khác; tên cờ và cách chơi không trùng. "Đi một mình" về khu, cửa còn mở.

### M-C-08 · Cái lỗ trên càng xe

- **Ở đâu:** `zone.c.lop_hoc`, ô `secret_hien_xe` (hiên có ba chiếc xe trong băng).
- **Mở khi:** vào được ô ấy. Nằm trước lần chọn thứ hai nên chắc chắn trước cú lật lộ.
- **Ai cần gì:** Mai muốn mượn hiên để kê cửa, cần biết chiếc xe nào chạm vào được, chiếc nào chỉ là băng.
- **Người chơi làm:**
  1. Bấm rút giắc máy thu. Ba chiếc xe trong băng tắt. Trên tường, đúng chỗ ấy, là chiếc xe thật năm 2067 treo bằng móc.
  2. Cắm lại, rút ra, bao nhiêu lần tùy ý. Tìm ba điểm giống nhau (`place` ba lần): lỗ khoan ở càng, chuông mất nắp, vết sơn bong hình cái móc.
  3. Căn cái móc 2067 vào lỗ khoan của chiếc xe trong băng (`align`). Khít.
  4. Bấm chọn chiếc xe máy dựng sai. PARADOX gỡ các vết, giữ chiếc xe.
- **Tự nhận ra:** chiếc xe trong băng năm ấy đã có lỗ khoan để treo tường. Máy nhìn chiếc xe bây giờ rồi vẽ ngược về trước.
- **Thưởng:** manh mối "Xe chưa treo đã có lỗ". Câu PARADOX ở cảnh lật lộ có thêm một dòng nếu có cờ.
- **Giữ:** có (`c.side.cang_xe`, `c.bat_may_sai`).
- **Câu mẫu:**
  - mai: Tớ… ừm, dựa cửa vào chiếc này được không?
  - — Rút giắc. Hiên trống. Trên tường treo một chiếc xe đạp cũ.
  - an: Chưa ai treo, sao đã có lỗ?
  - paradox: Không khớp vật gốc. Đã gỡ 3 vết.
- **Rủi ro và cách chặn:** luật mỗi nhánh phải có một chỗ máy sai **bắt buộc** vẫn do tuyến chính lo; nhiệm vụ này chỉ là lần thứ hai. Giữ đủ ba chiếc xe để không lệch với `c.lop.25`. Không ghi năm lên chiếc xe thật.

### M-A1-10 · Lời giải bốn dòng

- **Ở đâu:** `zone.a1.gia_xoay`, ô `secret_nhan_sach`.
- **Mở khi:** xong `gia_ben`.
- **Ai cần gì:** Minh có lời giải bốn dòng để tìm số ngăn, rất gọn. Minh không muốn bị hỏi về dòng ba.
- **Người chơi làm:**
  1. Nhãn ngăn ghi: "x nhân x bằng ba lần x". Lời giải của Minh ra 3.
  2. Mở ngăn 3: chỉ có nửa tờ phiếu, xé đôi.
  3. Phòng `sort` ngắn: xếp nhãn sai về đúng giá. Trên giá có số 0, lời giải không nhắc tới.
  4. Đặt ngón tay vào dòng bị hụt (`place`, bốn dòng). Dòng ba chia cả hai vế cho x.
  5. Mở ngăn 0, ghép hai nửa phiếu (`align`).
- **Tự nhận ra:** chia cho x là đánh rơi trường hợp x bằng 0. Ngăn 0 nằm trước mắt từ đầu.
- **Thưởng:** mở khóa com-pa (hoặc giảm giá nếu đã có); ngăn 0 có một ô đồ.
- **Giữ:** có (`a1.side.ngan_khong`).
- **Câu mẫu:**
  - minh: Bốn dòng. Bà cứ thế mà mở, khỏi hỏi.
  - an: Dòng ba, ông chia cho x à?
  - minh: …Dòng ấy tôi chép. Chép từ năm ngoái.
  - — Minh viết thêm dòng thứ năm, nét bút chậm hẳn.
- **Rủi ro và cách chặn:** đúng về toán: x² = 3x có hai nghiệm 0 và 3. Đây là đại số phổ thông, không gán cho môn nào trong ba môn. Người yếu toán vẫn làm được vì số 0 hiện trên giá.

### M-A1-11 · Hai người, một cái bình

- **Ở đâu:** `zone.a1.kho_song_song`, ô `secret_ban_trung`.
- **Mở khi:** xong `kho_song_song` (`a1.khu.kho_song_song`).
- **Ai cần gì:** Dương hẹn một người "ở chỗ bình cứu hỏa", đợi mãi không thấy. Dương nghĩ người ta không tới.
- **Người chơi làm:**
  1. Dương đưa bản đồ và ba mốc: tấm biển trăm năm, bình cứu hỏa, cửa sổ.
  2. Đi theo mốc trong kho đôi (phòng khám phá `twin`). Ở kho bên kia, mọi thứ nằm ngược bên.
  3. Tới bình cứu hỏa thứ hai: có tờ giấy nhắn "Tới rồi. Không thấy ai." Gõ tường: ba tiếng.
  4. Quay lại chỗ Dương, bảo Dương gõ (`pair_hold`). Có tiếng gõ lại.
  5. Đánh dấu lên bản đồ (`place`): một dấu đặt **trên bức tường**, không phải bên nào.
- **Tự nhận ra:** có hai cái bình, cùng một chỗ, cách nhau một bức tường. Hai người đều đúng hẹn.
- **Thưởng:** bản đồ kho hiện cả hai bên; Dương thêm ghi chú tên người, lần đầu bản đồ có người.
- **Giữ:** có (`a1.side.hai_binh`). Tờ giấy nhắn còn đó.
- **Câu mẫu:**
  - duong: Mình ghi rõ rồi. Bình cứu hỏa, ngang vai, bên trái cửa sổ.
  - — “Tới rồi. Không thấy ai.” Giấy còn mới.
  - unknown: Tôi đứng đúng chỗ mà. Bên phải cửa sổ.
  - duong: Bên… phải?
- **Rủi ro và cách chặn:** biển trăm năm để trống chữ trong hình, chữ do giao diện viết, không ghi tên phòng thật. Người bên kia không có tên, không xuất hiện.

### M-A2-09 · Sổ tay: con đi hàng

- **Ở đâu:** `zone.a2.xuong_in`, ô `secret_gac_giay`.
- **Mở khi:** xong `xuong_in`. Có `pro.side.so_ca_ro` thì vẽ vào sổ của Hân; không có thì Mộc đưa tờ giấy thừa.
- **Ai cần gì:** Mộc cần hình con hạng phụ để khắc tấm chặn giấy, nhưng nó quét một phát là mất cả hàng chữ.
- **Người chơi làm:**
  1. Trên sàn có lưới gạch. Phòng quan sát: né bốn đòn liền mà không trúng.
  2. Sau mỗi đòn, vệt mực còn trên lưới: một hàng, rồi một cột.
  3. Xem lại lưới, đặt chân An vào ô an toàn (`place`, chín ô gộp ba lựa chọn).
  4. Phòng quan sát lần hai: ghim được nó một lần bằng ghim bấm hoặc đỡ đúng nhịp.
- **Tự nhận ra:** nó chỉ đánh theo hàng rồi theo cột. Bước chéo một ô là thoát cả hai.
- **Thưởng:** trang sổ; mở sẵn ê ke ở quầy a2 (đòn chéo).
- **Giữ:** có (`a2.side.so_hang`).
- **Câu mẫu:**
  - moc: Cậu đừng đánh vội. Để nó in ra cho tớ xem đã.
  - — Trên sàn, một vệt ngang. Rồi một vệt dọc.
  - moc: Góc kia chưa dính giọt nào nhỉ.
- **Rủi ro và cách chặn:** cần mục tiêu quan sát. Đổi sang địch mới có đòn theo ô nếu sổ địch có con phù hợp (phần 8, khe R2).

### M-A2-10 · Chữ ngược

- **Ở đâu:** `zone.a2.xuong_in`, ô `secret_khay_chu`.
- **Mở khi:** xong `xuong_kham`.
- **Ai cần gì:** Đạt nhận xếp nốt khay chữ dở. Cậu đọc chữ ngược như đọc xuôi. Cậu muốn mọi bản treo lên giàn đều sạch.
- **Người chơi làm:**
  1. Người chơi xếp một dòng (`place`, chữ ngược). Cùng lúc ấy Đạt xếp xong ba dòng.
  2. Phòng `protect` 30 giây giữ máy in chạy. Đếm được ba tiếng dập.
  3. Lên giàn phơi: chỉ có hai bản. Một kẹp trống còn đung đưa.
  4. Bấm: "Hỏi bản thứ ba", "Lục túi áo Đạt" hoặc "Treo bản hỏng của mình". Hỏi thì Đạt bảo máy dập hụt. Lục thì An tự rụt tay.
  5. Treo bản hỏng của An lên kẹp cuối (giữ 1,5 giây). Đạt nhìn, rồi rút bản thứ ba ra treo cạnh.
- **Tự nhận ra:** ba tiếng dập, hai bản giấy. Đạt giấu một bản.
- **Thưởng:** ở kết A2, giàn phơi có hai bản hỏng cạnh nhau.
- **Giữ:** có (`a2.side.chu_nguoc`).
- **Câu mẫu:**
  - dat: Xong ba dòng rồi ạ. Dòng của chị, chữ thứ tư lộn đầu.
  - dat: Máy nó dập hụt một phát thôi chị.
  - — Trên giàn có hai bản sạch, một cái kẹp trống.
  - dat: …Chữ “n” của em còn lộn hơn chữ của chị.
- **Rủi ro và cách chặn:** Easter egg `a2.egg.chu_nguoc` đã có; đổi tên cờ thành `a2.side.khay_chu` nếu dễ nhầm. Đạt phải nhanh thật: ba dòng hiện đủ trên màn hình, không chỉ kể.

### M-B1-10 · Bảy mươi phần trăm

- **Ở đâu:** `zone.b1.gian_anten`, ô `secret_noc_cot`.
- **Mở khi:** xong `gian`.
- **Ai cần gì:** Phong muốn An lên nóc cột lấy dải đo gió. Phong đọc dự báo từ dưới đất.
- **Người chơi làm:**
  1. Ba đoạn leo (phòng `vertical`, `reach`), mỗi đoạn một cơn gió. Trước mỗi đoạn Phong báo hướng và phần trăm.
  2. Đoạn một, hai: đúng. Đoạn ba: Phong đang nói thì im. Không có câu nào.
  3. Bấm trước đoạn ba: "Bám bên trái như dự báo", "Đứng đợi", "Bám bên phải". Dự báo cũ là trái. Gió đổi sang ngược lại.
  4. Lấy dải đo gió, đọc chỗ gãy (`align`) trùng đúng lúc Phong im.
  5. Xuống, đặt dải giấy lên bàn. Phong tự ghi vào ô "sai".
- **Tự nhận ra:** Phong im là lúc Phong biết mình sai. Sự im lặng ấy là bản dự báo đúng nhất.
- **Thưởng:** từ đó dải gió trong `zone.b1.*` có ghi chú "Sai lúc…"; đọc được hướng gió sớm hơn một chút.
- **Giữ:** có (`b1.side.bay_muoi`).
- **Câu mẫu:**
  - phong: Gió trái, bảy mươi phần trăm. Tớ cược cốc trà.
  - phong: Đoạn cuối thì… 
  - an: Phong? Đoạn cuối thì sao?
  - phong: Sai lúc 00:01. Ghi thế được chưa?
- **Rủi ro và cách chặn:** chọn sai ở đoạn ba chỉ bị thổi về mấu dưới, không mất máu nhiều. `b1.egg.hop_du_bao` cùng người nhưng khác việc. Mỗi đoạn là một phòng riêng nên không cần câu nói giữa phòng.

### M-B1-11 · Trên vạch nước

- **Ở đâu:** `zone.b1.san_anten`, ô `secret_ghe_xep`.
- **Mở khi:** xong `giu_song`. Không cần M-B1-09.
- **Ai cần gì:** cô Nhàn muốn xếp ghế thuê lên cao hơn mức nước. Cô tin tấm biển trên tường.
- **Người chơi làm:**
  1. Trên tường có hai mốc: tấm biển "Mức nước" sơn mới, và một vệt bùn mờ phía trên.
  2. Xem ba chỗ để so (`press`): chân tường mới sơn, nắp ổ điện cũ, chân cột. Trong nắp ổ điện còn bùn khô, ngang vệt mờ.
  3. Chọn kê ghế ngang mốc nào (`place`).
  4. Phòng `sort` chuyển ghế lên kệ trong lúc mưa xuống. Nước dâng tới đúng vệt bùn. Kê theo tấm biển thì hàng dưới ướt, phải chuyển lại một lần.
- **Tự nhận ra:** sơn lại tường thì người ta treo lại biển, treo thấp hơn. Vệt bùn không ai dời được.
- **Thưởng:** mở khóa ghế nhựa (dụng cụ); một chiếc ghế ở lại trên kệ qua các vòng.
- **Giữ:** có (`b1.side.vach_nuoc`). Vòng sau cô đếm thiếu một chiếc, vì nó đã ở trên kệ.
- **Câu mẫu:**
  - nhan: Biển ghi rõ kia. Cô xếp ngang biển là vừa.
  - — Sau nắp ổ điện là một lớp bùn khô, cao hơn tấm biển một gang.
  - nhan: Ơ hay, nước không biết đọc biển à?
  - nhan: Ai để cái ghế tít trên kia thế này? Cô với thế nào được.
- **Rủi ro và cách chặn:** không ghi năm và mức của trận ngập nào có thật. Nước chỉ là hình, không phải địa hình gây hại. Đang có **hai** người nói cùng mã `nhan` trong `c1` và `b1` (xem phần 13); phải tách trước khi viết.

### M-B2-09 · Để đấy cho tớ

- **Ở đâu:** `zone.b2.ham_cap`, ô `secret_xo_muc`.
- **Mở khi:** xong `bo_dem`.
- **Ai cần gì:** Lam đang lau hầm. An muốn giúp. Lam nói không cần.
- **Người chơi làm:**
  1. Lau một vệt mực (giữ 1,5 giây). Lam đi sau, lau lại đúng chỗ ấy.
  2. Lau vệt thứ hai. Lam lại lau lại. Cái xô trên tay Lam chưa đặt xuống lần nào.
  3. Xem bảng phân công trên tường: mười hai ô, mười hai chữ ký giống nhau.
  4. Bấm: "Lau tiếp", "Đỡ cái xô", "Bảo Lam nghỉ". Lau tiếp thì lặp lại. Bảo nghỉ thì Lam cười, vẫn đứng.
  5. Đỡ xô: phòng `carry` mang ra chỗ lọc, 2 màn. Lúc quay về Lam đã ngồi xuống cái ghế. Ký tên An vào ô thứ mười ba (`place`).
- **Tự nhận ra:** Lam không thiếu người lau, Lam thiếu chỗ đặt cái xô xuống. Bảng phân công toàn một nét chữ.
- **Thưởng:** cái ghế ở lại `ham_cap` (đứng lên tránh mực); câu của Lam ở cảnh sau đổi.
- **Giữ:** có (`b2.side.cai_xo`).
- **Câu mẫu:**
  - lam: Để đấy cho tớ. Tớ quen rồi.
  - — Bảng phân công có mười hai ô. Mười hai lần cùng một nét chữ.
  - an: Cái này rồi đi đâu?
  - lam: …Câu ấy của tớ mà.
- **Rủi ro và cách chặn:** M-A2-04 dùng cùng câu hỏi của Lam ở tuyến khác nên không gặp trong một lượt chơi. "Lau tiếp" lặp tối đa hai lần, lần ba Lam đứng chắn trước vệt mực.

### M-B2-10 · Trước một nhịp

- **Ở đâu:** `zone.b2.mang_chuyen`, ô `secret_bang_dem`.
- **Mở khi:** vào khu. Cần `b2.co.dat`.
- **Ai cần gì:** Kiên cần ngắt ba mạch. Đạt nhìn bảng đếm rồi đọc được mạch nào sắp sáng.
- **Người chơi làm:**
  1. Phòng một `hold`, 3 vùng: Đạt đọc trước thứ tự qua bộ đàm. Đúng hết.
  2. Phòng hai: vẫn cách ấy, cả ba lần đều lệch đúng một ô.
  3. Bấm: "Đạt đọc sai", "Bộ đàm hỏng", "Có ai đang nghe". Xem bảng đếm: cứ bộ đàm sáng là bảng nhảy.
  4. Đạt đã lật tờ giấy ra mặt sau, giơ số bằng tay. Người chơi đọc tín hiệu (`place` ba lần): ba tờ giơ lên, có một tờ gạch chéo, nghĩa là bỏ ô ấy.
  5. Phòng ba `hold`, bộ đàm tắt: đúng hết.
- **Tự nhận ra:** Đạt không sai. Máy nghe bộ đàm rồi đổi mạch. Đạt nhận ra trước người chơi, chỉ sau một lượt.
- **Thưởng:** Đạt trong trận có câu báo trước bằng số ngón tay. Dự phòng: một câu ở cảnh `b2.ve`.
- **Giữ:** có (`b2.side.truoc_nhip`).
- **Câu mẫu:**
  - dat: Ba, một, hai. Chị đứng ô ba trước đi ạ.
  - kien: Lệch cả ba lần? Chú em đọc nhầm à?
  - — Đạt không cãi. Cậu tắt bộ đàm, giơ tờ giấy lên.
  - dat: Khoan, em nháp đã!
- **Rủi ro và cách chặn:** Kiên chỉ hỏi, không trêu. Ba phòng ngắn thay cho câu nói giữa phòng. Nếu Đạt đang là nhân vật người chơi điều khiển thì An giơ tín hiệu thay, dùng bộ câu thứ hai.

### M-C1-08 · Tờ ba gạch

- **Ở đâu:** `zone.c1.nguoc_dong`, ô `secret_cuoi_hang`.
- **Mở khi:** xong `giay_nhap`, có `c1.co.dat`. Có hay không có `pro.side.cau_nam` đều làm được, chỉ khác câu mở.
- **Ai cần gì:** người ngồi cuối kẹt một bài, vừa xem lời giải sạch của Đạt thì gập vở lại. Đạt muốn giúp, bằng một bản còn sạch hơn.
- **Người chơi làm:**
  1. Phòng `protect` 30 giây: che bàn cho hai người viết. Đạt chép xong bản sạch thứ hai trong lúc đó.
  2. Đưa bản sạch. Người ngồi cuối đọc, gật, gập vở lần nữa.
  3. Nhặt ba tờ nháp rơi dưới ghế, vuốt nếp gấp ra (`fold`).
  4. Căn dòng dang dở trong vở với các dòng bị gạch (`align`). Trùng khít một dòng: Đạt cũng đã kẹt đúng chỗ ấy, ở tờ thứ hai.
  5. Bấm: "Đưa tờ nháp hộ Đạt" hoặc "Để tờ nháp trên bàn, trước mặt Đạt". Đưa hộ thì Đạt rút lại, nhẹ tay; An quay về lựa chọn.
  6. Đứng yên (giữ 3 giây). Đạt cầm tờ có ba gạch, đẩy sang cho người kia. Không ai nói gì. Vở mở ra.
- **Tự nhận ra:** tờ sạch làm người ta bỏ cuộc. Chỗ kẹt của hai người là một.
- **Thưởng:** kết C1 có tờ ba gạch dán cạnh bảng, chữ người khác viết tiếp bên dưới.
- **Giữ:** có (`c1.side.ba_gach`).
- **Câu mẫu:**
  - last_seat: Cậu ấy viết một mạch thế kia. Tớ xem làm gì nữa.
  - dat: Để em chép lại cho rõ hơn ạ.
  - — Dòng bị gạch trên tờ thứ hai dừng đúng chỗ quyển vở đang dừng.
  - dat: Chỗ này… em gạch ba lần.
  - last_seat: Ba lần cơ à. Đưa tớ xem.
- **Rủi ro và cách chặn:** đây là hành động kết cung của Đạt (STORY_BIBLE §17), nhưng nó là nhiệm vụ phụ và chỉ ở một tuyến. Tuyến chính của cả sáu tuyến vẫn phải có hành động kết cung riêng. Nếu tuyến chính C1 đã dùng đúng cảnh này thì nhiệm vụ đổi thành phần chuẩn bị: dừng sau bước 4. Lựa chọn "Để trên bàn" luôn có, không kẹt.

### M-C1-09 · Sổ tay: con chỉ thấy lưng

- **Ở đâu:** `zone.c1.bac_cau`, ô `hien_day`.
- **Mở khi:** xong `thao_bang`.
- **Ai cần gì:** Mai bảo có con cứ theo sau lưng, quay lại thì không thấy. Trong sổ của Hân, trang này cũng chỉ vẽ mỗi cái lưng, mà là lưng của **người**.
- **Người chơi làm:**
  1. Đi hết hiên. Nó chỉ lại gần khi An quay lưng.
  2. Phòng quan sát: né đúng lúc hai lần **khi đang quay lưng**, dựa vào bóng của nó trên sàn.
  3. Lật trang sổ lại (`fold`): hình "lưng người" chính là thứ con này nhìn thấy.
  4. Phòng quan sát lần hai: quay mặt lại trong khung báo đòn một lần. Nó đứng khựng.
- **Tự nhận ra:** Hân không vẽ sai. Trang ấy vẽ từ mắt nó. Quay lại đúng lúc là chặn được, không cần đánh.
- **Thưởng:** trang sổ; mở khóa bật sẵn đèn pin (soi bóng) khi vào `c1`.
- **Giữ:** có (`c1.side.so_lung`).
- **Câu mẫu:**
  - mai: Có con cứ đi sau tớ… ừm, quay lại thì chẳng thấy đâu.
  - an: Hân vẽ người à? Tóc này giống tóc tớ.
  - — Bóng trên sàn có thêm hai cánh tay.
- **Rủi ro và cách chặn:** phụ thuộc một địch mới có kiểu "đánh sau lưng" (khe R3). Nếu sổ địch không có con như vậy thì dùng tia quét với bài "bóng đi trước đòn" và đổi tên thành "Sổ tay: con đi trước bóng". Giữ nhẹ, không làm cảnh rượt đuổi đáng sợ.

### M-C2-08 · Cây có thẻ

- **Ở đâu:** `zone.c2.ba_lop`, ô `hien_day`.
- **Mở khi:** xong `lich_truc`. Đọc `c.side.re_cay` để đổi câu chào.
- **Ai cần gì:** cái cây có thẻ năm trồng của Vy đang nghiêng. Ai nhờ gì Vy cũng buộc thêm một mảnh giấy lên cành cho nhớ.
- **Người chơi làm:**
  1. Xem thẻ năm trồng và các mảnh giấy: chín việc nhận hộ, đều chữ Vy, đều ghi "ừ".
  2. Chống cành bằng thước: cành vẫn trĩu (giữ 1,5 giây).
  3. Gỡ một mảnh, hỏi "Giữ việc này không?". Vy: "Cũng được." Hỏi mảnh khác: vẫn "Cũng được."
  4. Đặt mảnh giấy vào tay Vy thay vì hỏi (`place`). Vy buộc lại hoặc bỏ xuống ghế. Ba mảnh, ba phản ứng.
  5. Phòng `protect` 25 giây che cây. Sau đó cành bật lên một chút.
- **Tự nhận ra:** "Cũng được" của Vy là "không". Tay Vy trả lời thật hơn. Cây nghiêng về phía có giấy.
- **Thưởng:** kết C2 có cái cây đứng thẳng, còn hai mảnh giấy.
- **Giữ:** có (`c2.side.cay_the`).
- **Câu mẫu:**
  - vy: Ai nhờ thì tớ buộc vào đây cho khỏi quên.
  - an: Việc này cậu còn muốn làm không?
  - vy: Cũng được.
  - — Mảnh giấy nằm trong tay Vy một lúc, rồi nằm trên ghế.
  - vy: Cái này… để người ta tự tưới.
- **Rủi ro và cách chặn:** hỏi mãi thì vẫn "Cũng được"; tới lần hai, Vy chìa tay ra để gợi ý. Thẻ chỉ ghi năm trồng và tên cây, không ghi đơn vị thật.

### M-C2-09 · Ghế không ghi vắng

- **Ở đâu:** `zone.c2.phieu_trang`, ô `secret_hang_ba`.
- **Mở khi:** `c2.khu.giu_cho` (xong việc giữ chỗ). Mở thêm dòng so sổ nếu có `pro.xem_so_giao`.
- **Ai cần gì:** cột điểm danh kêu bíp vì hàng ba có một ghế trống. Yến muốn nó im. Có người vẫn hay ngồi đó mà không muốn bị đếm.
- **Người chơi làm:**
  1. Ngồi thử vào ghế (giữ 2 giây): cột báo "Có mặt". Đứng dậy: "Trống", lại kêu.
  2. Dưới ghế dán mảnh giấy cũ: "Có ngồi. Không điểm danh. 2019."
  3. Mở sổ bàn giao, dòng 2019 bị gạch. Căn nét gạch với nét chữ trên mảnh giấy (`align`): cùng một tay, nét gạch đi từ chữ ký ra.
  4. Trước cột: "Khai có mặt", "Khai vắng", "Bỏ ghế này khỏi danh sách". Hai lựa chọn đầu làm cột im một lúc rồi kêu lại, mỗi lần một lý do.
  5. Tháo miếng cảm biến dưới ghế (`press`), cất vào ngăn. Ghế vẫn ở đó.
- **Tự nhận ra:** dòng 2019 không phải bị ai xóa. Người ấy tự gạch tên mình. Có mặt và được ghi tên là hai việc khác nhau.
- **Thưởng:** manh mối "Dòng tự gạch", nối với sổ bàn giao.
- **Giữ:** có (`c2.side.ghe_ba`).
- **Câu mẫu:**
  - paradox: Hàng ba, ghế năm: trống. Đề nghị bổ sung.
  - — “Có ngồi. Không điểm danh.” Bên dưới ghi 2019.
  - yen: Khai vắng thì oan, mà khai có thì… người ta có nhờ đâu.
  - an: Thế thì em tháo cái này ra ạ.
- **Rủi ro và cách chặn:** cảnh này ở sau cú lật lộ của C2, nên An hành động được như người đã hiểu. Không ai so sánh với Hà bằng lời. Không có cảnh năm 2019.

## 8. Khe cho địch mới

`docs/design/bestiary.md` chưa có lúc viết bản này, nên ba nhiệm vụ săn đặt theo **kiểu đánh**, không theo tên. Khi có sổ địch thì điền cột cuối.

| Khe | Kiểu đánh cần | Dùng ở | Địch đang có thay được | Địch mới |
|---|---|---|---|---|
| R1 | Nhiều con chung một nhịp | M-PRO-15 | enemy.mau_lap | (chờ) |
| R2 | Đánh theo hàng, cột hoặc ô | M-A2-09 | enemy.hang_phu | (chờ) |
| R3 | Chỉ tới gần khi bị quay lưng | M-C1-09 | không; tạm dùng enemy.tia_quet | (chờ) |
| R4 | Tách nhỏ khi trúng đòn | quan sát tự do | enemy.vi_phan | (chờ) |

Địch mới nào không vào khe nào thì thêm một trang sổ "quan sát tự do": né đúng lúc hai lần là đầy trang, không cần cảnh.

## 9. Easter egg mới

> **Mới làm một phần:** `pro.egg.tu_kinh`, `pro.egg.bien_tram`, `pro.egg.may_bay` đã có trong `content/story/pro.json`. Bảy cái còn lại chưa có cờ nào trong `content/story/`.

Mỗi cái một cờ `<phạm vi>.egg.*`, một mục sổ, không có tiếng hay đồ của Hà.

| Cờ | Ở đâu | Làm gì | Nghi vì thấy | Được gì |
|---|---|---|---|---|
| `pro.egg.tu_kinh` | Tủ kính đồ học cũ, HAMIC | Đặt com-pa của mình cạnh cái trong tủ | Nhãn ghi "Dụng cụ cổ", giống hệt cái đang dùng | An lấy tay che nhãn |
| `pro.egg.bien_tram` | Biển trăm năm, sảnh T5 | Soi đèn chéo | Có vệt khoan cũ lệch một phân | Chữ bút chì của thợ: "Treo lại lần 3" |
| `pro.egg.may_bay` | Mái T5 | Ném giấy nháp xuôi gió | Đã có ba chiếc máy bay giấy kẹt trên bồn nước | Chiếc thứ tư kẹt cạnh đó |
| `a.egg.the_so` | Kho a | Xếp phiếu theo màu mực, không theo số | Hộp phiếu có bốn vạch màu | Ngăn phụ có viên phấn còn nguyên giấy bọc |
| `a1.egg.ngan_khong` | Ngăn 0, sau M-A1-10 | Đóng ngăn rồi mở lại | Nhãn lộn ngược vẫn là 0 | Mặt sau nhãn: "Đừng bỏ tôi" |
| `a2.egg.kep_trong` | Giàn phơi a2 | Kẹp chiếc găng len vào kẹp trống | Găng của Hân, cả hai cùng bên trái | Vòng sau có hai chiếc, vẫn cùng bên |
| `b.egg.bo_dam` | Phòng máy b | Để bộ đàm úp lên bàn | Bảng đếm nhảy khi bộ đàm sáng | Bảng đứng yên, có tiếng quạt thật |
| `b1.egg.vach_dau` | Sân ăng-ten | Đứng cạnh vệt bùn, bấm nhìn | Có vạch chiều cao trẻ con dưới vệt bùn | An thấp hơn vạch cao nhất một chút |
| `b2.egg.bon_banh_ngu` | Hầm b2, sau M-B2-09 | Tắt đèn pin cạnh xe gom | Xe tự lùi vào góc mỗi khi tối | Xe thôi kêu một lúc |
| `c2.egg.cot_dem` | Cột điểm danh | Đặt ba lô lên ghế trống | Cột đếm theo sức nặng | Cột chào ba lô: "Có mặt" |

`pro.egg.may_bay` cần người thử kiểm tra: gió ở mái T5 phải nhìn thấy được trước khi ném. `b.egg.bo_dam` gieo trước cho M-B2-10.

## 10. Cờ mới

| Loại | Cờ | Ghi chú |
|---|---|---|
| Xong việc, pro | `pro.side.t5_sang`, `pro.side.cau_nam`, `pro.side.bong_cuoi`, `pro.side.so_ca_ro`, `pro.side.qua_san` | Được đọc ở kết và cảnh sau |
| Xong việc, nhánh | `a.side.vach_chi`, `a.side.phieu_huong`, `b.side.duoc`, `b.side.nga`, `c.side.ngoi_yen`, `c.side.cang_xe` | |
| Xong việc, tuyến lá A | `a1.side.ngan_khong`, `a1.side.hai_binh`, `a2.side.so_hang`, `a2.side.chu_nguoc` | |
| Xong việc, tuyến lá B | `b1.side.bay_muoi`, `b1.side.vach_nuoc`, `b2.side.cai_xo`, `b2.side.truoc_nhip` | |
| Xong việc, tuyến lá C | `c1.side.ba_gach`, `c1.side.so_lung`, `c2.side.cay_the`, `c2.side.ghe_ba` | |
| Máy điền sai | `pro.bat_so_nam`, `c.bat_may_sai` | Tuyến chính không được bắt buộc |
| Có mặt (dẫn xuất) | `a.co.linh`, `b.co.son`, `c.co.quang`, `b2.co.dat`, `c1.co.dat` | Đặt ở cảnh đầu phạm vi từ `recruited` |
| Vòng lặp | `pro.tua`, `b.tua` (số, trần 3), `b.cong_tac.biet` (số), `b.cong_tac.goc_1`…`b.cong_tac.goc_3` | |
| Dở dang | `pro.bong_o` (0–5) | Bóng đang ở máng nào |
| Khu | `pro.khu.t5_*` | Theo tên nút của `zone.pro.t5` |

`pro.side.qua_san` và `b.side.nga` là cờ xong của M-PRO-16 và M-B-11.

## 11. Việc cần mã

> **Trạng thái 25/12/2026.** Mục 1: không thêm mục tiêu mới, ba nhiệm vụ quan sát dùng phòng `survive` có sẵn. Mục 2 và mục 4 (trang Sổ tay sinh vật): **chưa làm**, đang dùng phương án thay thế. Mục 3: hệ câu trong trận **đã có** (`src/app/barks.ts`) nhưng chỉ theo đấu sĩ, chưa theo cờ truyện. Nút "Tua băng" **đã làm** (`pro.tua.*`). Mục 5 và 6 chưa đối chiếu lại.

Xếp theo mức chặn. Phần nào đụng `src/contract/**` là **ĐỀ NGHỊ SỬA HỢP ĐỒNG**.

1. **Mục tiêu phòng "quan sát"** (hợp đồng). Đếm sự kiện đã có trong mô phỏng: `dodge` hoàn hảo, `parry`, `telegraph`, lọc theo mã địch, kèm điều kiện "đang quay lưng" hoặc "N con cùng ra đòn". Phải đăng ký mục tiêu và dạy máy chạy thử cách làm. Chặn: M-PRO-15, M-A2-09, M-C1-09.
2. **Thưởng mở khóa từ truyện** (hợp đồng). Thêm hiệu ứng `{ "unlock": "<mã>" }`, hoặc cho `UnlockSpec` một `needFlag`. Cách thứ hai nhỏ hơn. Dùng: M-A1-10, M-A2-09, M-B1-11, M-C1-09. Chưa có thì thay bằng một ô đồ.
3. **Câu nói trong trận theo đồng đội và cờ** (việc M6 của `story_upgrade.md`). Dùng: M-A-09, M-B-10, M-C-07, M-B2-10. Cả bốn có câu dự phòng, không chặn.
4. **Trang Sổ tay sinh vật** trong màn sổ: danh sách trang, ba khung, trang trống. Dùng: ba nhiệm vụ săn. Bản tạm: ba mục sổ thường.
5. **Lối tắt mở sẵn theo cờ** ở đầu khu. Dùng: M-B-11. Cần kiểm xem `shortcuts` hiện có làm được chưa.
6. **Hình:** ba ô ngói, hai mốc nước, xe treo tường, cột điểm danh, cây có thẻ, máng đèn. Vẽ bằng mã, không sinh ảnh.

Không cần mã, chỉ cần dữ liệu: đổi `zone.test.t5` thành `zone.pro.t5` (bỏ `testOnly`, đổi khóa nhãn, thêm phòng khu và nút truyện), thêm `outcome` cho 18 ô `secret`, nút "Tua băng về 23:59".

## 12. Khối lượng và thứ tự làm

> **Đã làm** đủ ba đợt. Số trong bảng là ước lượng lúc thiết kế, không phải số đo.

| Phạm vi | Nhiệm vụ | Phút | Chuỗi | Nút | Thao tác |
|---|---|---|---|---|---|
| pro | 5 | 28 | 190 | 160 | 40 |
| a | 2 | 8 | 65 | 55 | 14 |
| b | 2 | 9 | 69 | 61 | 15 |
| c | 2 | 8 | 64 | 54 | 13 |
| a1 | 2 | 8 | 65 | 55 | 14 |
| a2 | 2 | 8 | 61 | 50 | 13 |
| b1 | 2 | 8 | 65 | 54 | 14 |
| b2 | 2 | 9 | 65 | 55 | 13 |
| c1 | 2 | 9 | 66 | 55 | 14 |
| c2 | 2 | 8 | 66 | 56 | 14 |
| **Tổng** | **23** | **103** | **776** | **655** | **164** |

Chưa tính 10 Easter egg, khoảng 60 chuỗi và 50 nút nữa.

**Đợt 1, không cần mã, giá trị cao nhất:** M-PRO-12, M-PRO-13, M-PRO-14, M-PRO-16, M-A-10, M-B-11, M-C-08, M-C1-08. Có T5, Đạt, lỗi bản dựng, vòng sân, sổ bàn giao.

**Đợt 2, con người; dùng câu dự phòng nếu chưa có hệ câu trong trận:** M-A-09, M-B-10, M-C-07, M-A1-10, M-A1-11, M-A2-10, M-B1-10, M-B1-11, M-B2-09, M-B2-10, M-C2-08, M-C2-09.

**Đợt 3, sau khi có sổ địch và mục tiêu quan sát:** M-PRO-15, M-A2-09, M-C1-09.

Sau mỗi đợt chạy `check-zones`, bộ dò sáu tuyến và phép đo tỷ lệ chữ trên thao tác. Bộ dò là chỗ dễ vỡ nhất: 23 cờ xong việc độc lập làm số trạng thái tăng nhanh, nên thêm theo đợt chứ không thêm một lần.

## 13. Điểm người ra đề quyết

1. **T5 mở trước lần chọn đầu.** Lợi: cả sáu tuyến đều gặp. Hại: chen mười phút vào lúc mất điện. Đề xuất: mở, kèm lối ra ngay từ ô đầu.
2. **Kết cung của Đạt.** Có giữ cảnh "Tờ ba gạch" làm nhiệm vụ phụ ở C1 không, hay đưa vào tuyến chính? Đề xuất: giữ ở nhiệm vụ phụ, tuyến chính có hành động nhỏ hơn cho cả sáu tuyến.
3. **Nút "Tua băng về 23:59".** Cho người chơi tự sang vòng. Có hợp với luật vòng lặp không? Bỏ nút này thì M-PRO-16 và M-B-11 thành phần thưởng cho việc thua.
4. **Hai người cùng mã `nhan`.** Cô bán nước ở B1 và cô thợ lát sàn ở C1 từng chung một mã. Cuối lượt này `voices.json` đã tách ra `man`, nhưng bốn câu ở `c1.nhan` còn ghi `nhan`. Cần tách xong trước khi làm M-B1-11.
5. **Số lượng.** Mỗi tuyến 9 nhiệm vụ mới, đúng trần. Muốn bớt thì bỏ trước M-A2-09 và M-C1-09.
6. **Đạt ở T5.** Phải khớp với chỗ tuyến chính cho Đạt xuất hiện; lượt viết lại sáu tuyến chưa xong lúc viết bản này.
7. **Nhà Khép (STORY_BIBLE §18)** được thêm đúng lúc bản này gần xong, nên chưa nhiệm vụ nào dùng tới họ. Hai chỗ trùng ý cần chọn: M-A-10 (có ghi tên Lộc vào cột trống không) với việc ký thay Lộc ở A; M-C2-09 (khai có mặt hay vắng) với việc điểm danh thay người đã về ở C. Đề xuất: giữ cả hai làm bước nhỏ báo trước, đặt trước lời mời của Nhà Khép ở A và sau lời mời ấy ở C2.

## 14. Chưa kiểm

- Chưa có người thật chơi nhiệm vụ nào; mọi số phút, chuỗi, nút là ước lượng.
- Chưa mở từng ô `secret` xem bên trong có gì chặn việc thêm `outcome` không.
- Bốn lượt viết lại tuyến đang chạy song song. Trước khi hiện thực phải dò lại mã nhiệm vụ, cờ và tên cảnh. Các cảnh nêu làm chỗ dự phòng (`a.d2`, `b.d2`, `c.d2`, `b2.ve`) lấy theo bản lúc 01:31 ngày 25/12/2026.
- Số việc đang có, đếm trong `content/`: 19 nhiệm vụ phụ và 24 Easter egg.

## Quyết định (Claude, theo toàn quyền người ra đề giao 25/12/2026)

1. Khu T5 mở trước D1, có lối ra ngay ô đầu.
2. "Tờ ba gạch" giữ là nhiệm vụ phụ của C1. Cung của Đạt có cái kết riêng trong truyện chính ở cả sáu tuyến (bible §17.4).
3. Có nút "Tua băng về 23:59" ở phòng HAMIC. Bấm là tính một lượt; đây chính là hành động An tự bật lại vòng lặp, nên phải khớp cú lật (bible §14) và số trên cuống phiếu Nhà Khép (§18.2).
4. M-A-10 và M-C2-09 viết lại để lời chào "ký thay" của Nhà Khép xuất hiện trong chính hai nhiệm vụ này, không trùng cảnh đối đầu ở truyện chính.
5. Giữ 23 nhiệm vụ, làm theo ba đợt. Nếu phải cắt thì cắt M-A2-09 và M-C1-09 trước.
6. (Đã rút lại) Cô thợ lát sàn ở C1 là `nhan` (cô Nhàn); cô bán nước ở B1 là `man` (cô Mận). Hai mã đã đúng, không đổi.
