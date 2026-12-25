# Nhân vật theo đơn vị

> **Cập nhật 25/12/2026 (người ra đề):** nhân vật phải có cá tính riêng; hình không bó buộc vào đơn vị. Đơn vị chỉ để lại MÀU và một chút đặc điểm. Cột bóng dáng và đạo cụ trong các bảng dưới đây là gợi ý, được đổi theo tính cách từng người. Luật đầy đủ: `.claude/skills/character-design-by-code/SKILL.md`.


Nguyên tắc do người ra đề chốt ngày 24/12/2026: mỗi nhân vật được thiết kế theo đơn vị mình đại diện. Nguồn màu: `docs/research/07_nhan_dien_don_vi.md`. Màu đề xuất cho máy đọc: `docs/art/08_palette_de_xuat.json`. Màu đang chạy nằm trong rig và `rigColors` của `content/art/palette.json`.

Khi tệp này được duyệt, nó thay cột màu, trang phục và vật cầm trong `02_character_sheets.md`. Phần biểu cảm và tỉ lệ của tệp 02 vẫn dùng.

## 1. Nguyên tắc

1. **Màu chủ đạo của nhân vật là màu nhận diện của đơn vị**, đặt ở thân áo, chiếm 30–40% diện tích hình.
2. **Chỉ mượn màu và tinh thần.** Không vẽ logo, huy hiệu, chữ viết tắt lên người. Tránh cả hình dễ đọc thành logo: nút nguồn và vành số nhị phân (HAMIC), sách mở có trục đứng, cán cân, gậy rắn quấn, khiên có chữ, hoa sen cạnh hoa anh đào.
3. **Được chỉnh độ sáng, không đổi tông.** Nhiều màu gốc quá tối trên nền đêm: tím UEd chỉ đạt 1,31:1, navy VNU-IS đạt 1,17:1. Màu gốc khi đó thành màu tối, màu chính là bản sáng hơn cùng tông.
4. **Cùng màu thì khác bóng dáng.** Dàn nhân vật có năm người đỏ và chín người xanh dương. Màu chỉ báo đơn vị; tóc, dáng áo và vật cầm mới báo đó là ai.
5. **Không phân biệt hai người chỉ bằng đỏ với xanh lá.** Mỗi cặp phải tách được bằng bóng đen.
6. **Kiểm trên cả hai nền.** Màu chính cần từ 3:1 với nền tối `#151b3a`. Trên nền giấy `#f3ead7`, màu dưới 3:1 phải dựa vào viền mực; trên nền tối, mảng tối phải có viền sáng 1 px.
7. **Đỏ của người khác đỏ của nguy hiểm.** Tín hiệu luôn có hình và âm riêng. Đỏ của An ngả hồng thẫm để lùi khỏi đỏ cam của PARADOX.

## 2. Đấu sĩ

`content/combat/fighters.json` hiện đánh dấu **cả chín** người là chơi được, nên năm đại diện khoa cũng phải đạt chuẩn đấu sĩ. Vũ khí dưới đây theo tên chiêu đang có.

### Bốn đấu sĩ chính

| | **An** · HAMIC | **Quang** · Vật lý | **Linh** · Hóa học | **Sơn** · Địa chất |
|---|---|---|---|---|
| Chủ đạo | đỏ thẫm `#c9304d` | xanh trời `#36aee8` | vàng `#f5df45` | lục `#22a062` |
| Màu tối | `#861a34` | `#14649a` | `#a8891c` | `#0f5c3a` |
| Màu phụ | navy `#34407e` (váy) | vàng `#ffe14a` (băng trán, khăn vai) | trắng `#f4f6f2` (áo choàng) | nâu `#8a6242` (đồ da) |
| Màu nhấn | cam `#f7a03a` | đỏ `#c93a3f`, chỉ một chấm | tím xám `#6a6ea6` | đỏ gạch `#e8564f` |
| Bóng dáng | Nữ. Tóc bob cắt ngang, áo khoác ngắn, váy xếp ly, dải giấy bay sau lưng | Tóc dựng, vai rộng hông hẹp, băng trán có đuôi | Búi tóc cao, kính đẩy lên trán, áo choàng xòe hình chuông | Mũ vành tròn, thân vuông, ngang gấp khoảng 1,5 An |
| Đạo cụ | Bút chì cài tai, tai nghe quanh cổ, dải giấy can | Đồng hồ bấm giờ ở thắt lưng, băng quấn tay | Kính bảo hộ, dây đeo ống nghiệm | Địa bàn, túi mẫu đá |
| Khi đánh | Thước thép | Quả nặng nối lò xo | Ống nghiệm, bình tam giác | Búa địa chất, khiên tinh thể |
| Thứ trễ nhịp | Dải giấy can gấp khúc | Quả nặng đu sau một nhịp | Vạt áo choàng; chất lỏng trong bình nghiêng ngược | Túi mẫu nảy chậm khi dừng |
| Phải tránh | Nút nguồn, dãy nhị phân; đỏ cam; bút chì đỏ trên áo đỏ | Khăn vai kiểu siêu anh hùng; vòng quỹ đạo trên ngực | Để áo trắng nuốt hết màu vàng; vệt vàng trùng `sig.strike` | Xếp các lớp đất thành huy hiệu; đỏ và lục chia đều |

**An.** Giữ dải giấy can, bút chì, tai nghe, thước thép, tóc bob. Áo và biểu tượng chiêu trong game dùng `#c9304d` (bản thử đầu là `#d8392b`), vì hai lý do:
- Gần màu áo polo HAMIC hơn. Áo thật là đỏ thẫm, còn bản thử là đỏ cam.
- Xa đỏ của PARADOX hơn: ΔE00 tăng từ 7 lên 14; so với `sig.unblockable` tăng từ 11 lên 18.

Đổi lại, tương phản trên nền tối giảm từ 3,63 xuống 3,21, vẫn trên 3. Váy navy và bút chì cam của bản thử khớp hai màu còn lại trong logo HAMIC nên giữ.

**Linh.** Vàng phải là mảng lớn nhất nhìn từ phía trước: áo trong và tạp dề vàng, áo choàng trắng mở rộng. Vàng chỉ đạt 1,13:1 trên nền giấy, nên Linh **bắt buộc** có viền mực liền và mảng tím xám ở quần, dây kính.

### Năm đại diện khoa

| | **Minh** · Toán – Cơ – Tin | **Vy** · Sinh học | **Dương** · Địa lý | **Lam** · Môi trường | **Phong** · KTTV và Hải dương |
|---|---|---|---|---|---|
| Chủ đạo | xanh lam `#3a7fd6` | lục ngọc `#2fb98a` | xanh thép `#3f76a8` | xanh tím `#6a6cd4` | cam `#ee8420` |
| Màu tối | `#1f4a86` | `#12544e` | `#234a70` | `#3a3f96` | `#9a4c0a` |
| Màu phụ | trắng `#f7f4ea` | lục đậm `#12544e` | vàng đất `#c9a566` | lục `#1f7a4a` | xanh trời `#8fd0f4` |
| Màu nhấn | xanh nhạt `#cfe6f7` | hồng `#f3b6c4` | xanh nhạt `#8fd0f4` | lục sáng `#58c08a`, một chấm đỏ `#d8505a` | trắng `#ffffff` |
| Bóng dáng | Hẹp nhất dàn, tóc rẽ phẳng, gi-lê ôm | Tóc xoăn thành khối tròn to hơn vai, váy xòe | Mũ vành rộng, ống bản đồ chéo lưng nhô hai đầu | Mũ trùm, túi gom to sau lưng, găng tới khuỷu | Mảnh, khăn dài, tóc thổi lệch một bên |
| Đạo cụ | Phấn cài túi ngực, dây rọi | Sổ ép lá, bình tưới nhỏ | Ống bản đồ, máy định vị | Găng dài, cuộn dây, kẹp gắp | Chong chóng gió, sổ dự báo |
| Khi đánh | Hai lưỡi thước tách từ com-pa | Cành rễ, bào tử | Cọc mốc có cờ | Dây leo, lưới | Ô gập |
| Thứ trễ nhịp | Quả rọi ở hông | Lọn tóc và mầm trên đầu | Cờ nhỏ ở đầu cọc | Cuộn dây ở hông | Khăn, luôn bay ngược gió |
| Phải tránh | Nét nút thắt liền của logo khoa; giống robot | Hai lá uốn thành chuỗi xoắn | Quả cầu kinh vĩ trên áo | Chia đều ba màu như logo khoa; hình tượng "người dọn rác" | Quả cầu nửa cam nửa xanh; cam đặc ngang `sig.zone` |

**Lam.** Logo khoa Môi trường không có màu trội. Chọn xanh tím là **quyết định thiết kế**: nó chiếm nhiều điểm ảnh nhất, dù chênh rất ít, và tránh cho Lam trùng màu lục với Sơn, Vy, Duy.

**Phong.** Cam và navy gần ngang nhau trong logo. Chọn cam vì dàn đấu sĩ đã có bốn người xanh.

## 3. NPC theo trường

NPC không đánh. Hàng "Khi hành động" là vật trong tay lúc giúp người chơi.

### Nhóm A: bảo vệ quyền lựa chọn

| | **Thư** · Nhân văn | **Chi** · Luật | **Tín** · Kinh tế | **Mộc** · Liên ngành |
|---|---|---|---|---|
| Chủ đạo | đỏ đun `#cc5f5c` | đỏ gạch thẫm `#b5433a` | đỏ mận `#b8405a` | xanh `#5570c4` |
| Màu tối | `#8a2a2e` | `#6e1512` | `#7a1226` | `#264186` |
| Màu phụ | kem `#f3e3c2` | than `#2e2a33` | vàng `#e9bd4a` | cam `#e28f27` |
| Màu nhấn | kem; nâu tối `#4a3a3c` cho dây kính | ngà `#efe6da` | trắng `#f7f4ea` | cam nhạt `#f0c070` |
| Bóng dáng | Tạp dề dài tới gối thành khối dọc, tóc kẹp bút chì, kính dây | Áo khoác dài thẳng, cổ cao, tóc dài buông | Gi-lê ngắn, tay áo trắng xắn, tóc phẳng, bảng kẹp trước ngực | Yếm rộng, mũ, cuộn giấy cao hơn đầu |
| Đạo cụ | Găng trắng, phiếu lưu trữ, hộp tài liệu | Bìa hồ sơ, bút ký | Bảng kẹp, máy tính bỏ túi | Cuộn giấy màu, dao cùn, vết sơn |
| Khi hành động | Hai tay nâng tờ can | Chìa bút cho người khác tự ký | Gạch một hàng trên bảng | Bóc từng lớp màu |
| Thứ trễ nhịp | Dây kính | Dải đánh dấu trong bìa hồ sơ | Tờ giấy trên bảng kẹp lật | Mép cuộn giấy |
| Phải tránh | Khuê Văn Các, mái ngói | Cán cân, búa tòa | Ký hiệu tiền tệ, đồ thị đi lên | Vòng tròn hở của logo; mũ nồi họa sĩ |

### Nhóm B: phục dựng bản thu

| | **Kiên** · Công nghệ | **Ngữ** · Ngoại ngữ | **Duy** · Y Dược | **Nhi** · Trường Quốc tế | **Khôi** · Quản trị |
|---|---|---|---|---|---|
| Chủ đạo | xanh lam tươi `#3f78ea` | navy sáng `#5570b4` | lục `#1f9a63` | navy xám `#5673a3` | xanh `#4c7fc0` |
| Màu tối | `#1c439c` | `#213c77` | `#0d5a3a` | `#22406b` | `#2d5d9d` |
| Màu phụ | xám đêm `#39405e` | navy `#213c77` | trắng `#f4f7f4` (blouse) | vàng `#f0c437` (balô) | trắng `#f4f6fa` |
| Màu nhấn | xanh rất nhạt `#dce8ff` | trắng `#ffffff` (khăn) | trắng; navy `#2b3a7a` ở quần | vàng; xám `#b9bec7` | trắng; đêm `#2a3350` ở quần |
| Bóng dáng | Áo trùm, lưng gù, tai nghe to trên đầu | Tóc xoăn, khăn rộng, váy ống hẹp | Blouse mở rộng hơn thân, vai chùng | Thấp, balô vuông to, váy chữ A | Cao, vest rộng hơn vai, tóc chải dựng |
| Đạo cụ | Cuộn cáp, bộ nối âm ba núm | Xâu thẻ từ, tai nghe một bên | Ống nghe, đồng hồ đeo tay | Đề cương có thẻ chia, từ điển nhỏ | Micro, thẻ dẫn chương trình |
| Khi hành động | Vặn từng núm, gỡ từng lớp âm | Kẹp một thẻ giữa hai ngón | Hai ngón đặt lên cổ tay đếm nhịp | Giơ hai trang có cùng một ô mã | Hạ micro xuống |
| Thứ trễ nhịp | Đuôi cáp kéo lê | Xâu thẻ đung đưa | Gấu blouse, ống nghe | Thẻ chia trang | Vạt vest |
| Phải tránh | Mũ trùm kiểu tin tặc | Chim Lạc; trang phục dân tộc của một nước | Gậy rắn quấn, chữ thập đỏ | Cờ các nước | Cổng vòm; ghim cài áo như huy hiệu |

### Khách ở Đối kháng: Giang · Bách khoa (ĐỀ XUẤT, chưa có nguồn)

Nữ, sinh viên cơ khí, chỉ có ở Đối kháng. Đỏ `#b83c44`, tối `#74222b`, thép `#8e9bb3`, quần `#3c4152`, găng `#d9a441`. Bóng dáng vuông, mặt nạ hàn lật lên trán, cờ lê to. Không tìm thấy mã đỏ chính thức của Đại học Bách khoa Hà Nội (tìm ngày 25/12/2026), nên đây là màu tạm, chờ xác nhận (sổ U86). Tránh: bánh răng, compa, cổng trường, chữ trên áo. Thiết kế: `docs/design/doi_khang_truong_ban.md`.

### Nhóm C: lớp học

| | **Yến** · Giáo dục | **Mai** · Việt Nhật |
|---|---|---|
| Chủ đạo | tím `#8a5cc8` | đỏ son `#d24a45` |
| Màu tối | `#441975` (mã chính thức) | `#8c1a1c` |
| Màu phụ | lục `#10975d` (mã chính thức, ở túi) | lục đậm `#2b7048` |
| Màu nhấn | tím nhạt `#e8def4` | trắng hồng `#fff1ee`, ngăn giữa đỏ và lục |
| Bóng dáng | Váy dài, búi thấp, túi vải chạm gối | Thấp nhất, áo ngắn, tóc đuôi ngựa, hai ống bản vẽ lệch độ dài |
| Đạo cụ | Túi giáo án, hộp phấn, thẻ giơ tay | Ống bản vẽ, thước tỉ lệ, đèn pin |
| Khi hành động | Lùi nửa bước, mở tay chờ | Chồng hai bản vẽ lên ánh đèn |
| Thứ trễ nhịp | Quai túi | Nắp ống bản vẽ |
| Phải tránh | Thước dùng để phạt; dáng bà mẹ | Kimono, quạt, hoa anh đào |

### Không theo quy tắc màu đơn vị

- **Hà:** không vẽ người. Chỉ đổi màu nhãn tên và tin nhắn sang cam HAMIC `#f0a04a`, để cùng CLB với An mà không lẫn với An. Chỉ dùng trên nền tối; trên nền giấy màu này chỉ đạt 1,79:1.
- **Lộc, Miên:** thuộc thời Đại học Tổng hợp Hà Nội và chưa tra nhận diện đơn vị ấy. Giữ `c.loc`, `c.mien` hiện có; tách nhau bằng dáng (Lộc chúi về trước, Miên thẳng lưng).
- **Trúc:** chỉ là bưu thiếp. **Người ngồi cuối, Độc giả, Nhóm học, Cả lớp, ???** không đại diện đơn vị nào. Giữ nguyên màu.

## 4. Tương phản

Tỉ số WCAG, tính bằng script. Mỗi ô ghi *nền tối / nền giấy*.

| Nhân vật | Chính | Tối | Phụ | Nhấn |
|---|---|---|---|---|
| An | `#c9304d` 3,21 / 4,38 | `#861a34` 1,77 / 7,94 | `#34407e` 1,74 / 8,05 | `#f7a03a` 8,04 / 1,75 |
| Quang | `#36aee8` 6,70 / 2,10 | `#14649a` 2,66 / 5,29 | `#ffe14a` 12,90 / 1,09 | `#ffe14a` 12,90 / 1,09 |
| Linh | `#f5df45` 12,42 / 1,13 | `#a8891c` 5,01 / 2,81 | `#f4f6f2` 15,45 / 1,10 | `#6a6ea6` 3,52 / 4,00 |
| Sơn | `#22a062` 5,02 / 2,80 | `#0f5c3a` 2,09 / 6,72 | `#8a6242` 3,13 / 4,50 | `#e8564f` 4,70 / 2,99 |
| Minh | `#3a7fd6` 4,15 / 3,39 | `#1f4a86` 1,91 / 7,37 | `#f7f4ea` 15,27 / 1,09 | `#cfe6f7` 13,05 / 1,08 |
| Vy | `#2fb98a` 6,74 / 2,08 | `#12544e` 1,92 / 7,31 | `#12544e` 1,92 / 7,31 | `#f3b6c4` 9,84 / 1,43 |
| Dương | `#3f76a8` 3,50 / 4,02 | `#234a70` 1,83 / 7,69 | `#c9a566` 7,25 / 1,94 | `#8fd0f4` 10,00 / 1,41 |
| Lam | `#6a6cd4` 3,77 / 3,73 | `#3a3f96` 1,87 / 7,53 | `#1f7a4a` 3,15 / 4,46 | `#58c08a` 7,46 / 1,88 |
| Phong | `#ee8420` 6,37 / 2,21 | `#9a4c0a` 2,73 / 5,15 | `#8fd0f4` 10,00 / 1,41 | `#ffffff` 16,80 / 1,20 |
| Thư | `#cc5f5c` 4,29 / 3,28 | `#8a2a2e` 1,96 / 7,16 | `#f3e3c2` 13,26 / 1,06 | `#f3e3c2` 13,26 / 1,06 |
| Kiên | `#3f78ea` 4,07 / 3,45 | `#1c439c` 1,87 / 7,53 | `#39405e` 1,66 / 8,49 | `#dce8ff` 13,63 / 1,03 |
| Ngữ | `#5570b4` 3,49 / 4,03 | `#213c77` 1,58 / 8,88 | `#213c77` 1,58 / 8,88 | `#ffffff` 16,80 / 1,20 |
| Giang | `#b83c44` 3,01 / 4,66 | `#74222b` 1,61 / 8,75 | `#8e9bb3` 5,99 / 2,34 | `#d9a441` 7,47 / 1,88 |
| Tín | `#b8405a` 3,14 / 4,48 | `#7a1226` 1,55 / 9,04 | `#e9bd4a` 9,48 / 1,48 | `#f7f4ea` 15,27 / 1,09 |
| Yến | `#8a5cc8` 3,56 / 3,95 | `#441975` 1,31 / 10,70 | `#10975d` 4,49 / 3,13 | `#e8def4` 12,95 / 1,08 |
| Duy | `#1f9a63` 4,69 / 3,00 | `#0d5a3a` 2,03 / 6,91 | `#f4f7f4` 15,57 / 1,11 | `#f4f7f4` 15,57 / 1,11 |
| Mai | `#d24a45` 3,85 / 3,65 | `#8c1a1c` 1,82 / 7,70 | `#2b7048` 2,81 / 5,00 | `#fff1ee` 15,26 / 1,09 |
| Chi | `#b5433a` 3,06 / 4,59 | `#6e1512` 1,42 / 9,87 | `#2e2a33` 1,20 / 11,75 | `#efe6da` 13,60 / 1,03 |
| Nhi | `#5673a3` 3,50 / 4,01 | `#22406b` 1,61 / 8,72 | `#f0c437` 10,13 / 1,39 | `#f0c437` 10,13 / 1,39 |
| Khôi | `#4c7fc0` 4,08 / 3,44 | `#2d5d9d` 2,53 / 5,55 | `#f4f6fa` 15,53 / 1,11 | `#f4f6fa` 15,53 / 1,11 |
| Mộc | `#5570c4` 3,60 / 3,90 | `#264186` 1,75 / 8,05 | `#e28f27` 6,55 / 2,14 | `#f0c070` 9,99 / 1,41 |
| Hà (nhãn tên) | `#f0a04a` 7,87 / 1,79 | `#8a5316` 2,66 / 5,27 | `#34407e` 1,74 / 8,05 | `#f3ead7` 14,05 / 1,00 |

- **Nền tối:** mọi màu chính đạt 3:1. Thấp nhất là Chi 3,06, Tín 3,14, An 3,21.
- **Nền giấy, dưới 3:1:** Linh 1,13; Vy 2,08; Quang 2,10; Phong 2,21; Sơn 2,80. Duy nằm sát ngưỡng (2,996). Sáu người này cần viền mực liền trong cảnh 1993/1995 và trên giấy can.
- **Mảng tối và màu phụ dưới 3:1 trên nền tối:** phần lớn dàn nhân vật, gồm cả váy navy của An. Viền sáng 1 px ở mép trên là bắt buộc.
- 3:1 là ngưỡng mượn từ chuẩn cho thành phần đồ họa, không phải chứng nhận game dễ tiếp cận.

## 5. Cặp dễ lẫn

ΔE00 là khoảng cách màu, số nhỏ là giống nhau. Tôi tính cho mắt thường và mô phỏng hai dạng mù màu đỏ–lục (deutan, protan, mức nặng nhất). Tôi so màu chính với màu chính, màu phụ với màu phụ. Một cặp vào bảng khi **không màu nào** giữ được ΔE từ 20 trở lên ở cả ba kiểu nhìn. Ngưỡng 20 là **do tôi chọn** để lọc.

| Cặp | Gặp ở | ΔE00 màu chính: thường / deutan / protan | Cách tách |
|---|---|---|---|
| An – Vy | đội 2, đối kháng, nhánh C | 73 / 17 / 33 | Đầu tròn to của Vy; dải giấy của An. Độ sáng cách 2,1 lần |
| Quang – Dương | đội 2, đối kháng | 19 / 17 / 18 | Vai rộng, tóc dựng / mũ vành, ống chéo lưng |
| Linh – Phong | đội 2, đối kháng | 31 / 14 / 20 | Áo choàng hình chuông / thân mảnh, khăn dài |
| Sơn – Vy | đội 2, đối kháng | 9 / 10 / 9 | Khối vuông có mũ / khối tóc tròn và váy |
| Dương – Lam | đội 2, đối kháng, nhánh A | 12 / 7 / 8 | Mũ vành và cọc dài / mũ trùm và túi to |
| An – Chi | nhánh A | 9 / 4 / 9 | Áo ngắn, váy / áo khoác dài, tóc buông |
| Thư – Tín | nhánh A | 12 / 10 / 13 | Tạp dề dài / gi-lê ngắn, tay trắng |
| Mộc – Dương | nhánh A | 7 / 5 / 6 | Cuộn giấy đứng cao hơn đầu / ống chéo lưng |
| Mộc – Lam | nhánh A | 5 / 2 / 2 | Mũ, cuộn giấy / mũ trùm, túi tròn |
| Thư – Duy | nhánh B, nhánh C | 61 / 6 / 12 | Khối dọc khép / blouse mở, vai chùng |
| Kiên – Ngữ | nhánh B | 7 / 7 / 9 | Lưng gù, áo trùm / khăn trắng rộng, váy ống |
| Duy – Phong | nhánh B | 50 / 21 / 12 | Blouse trắng / khăn bay, ô |
| Lam – Yến | nhánh B | 9 / 2 / 4 | Túi sau lưng / túi vải ngang gối, váy dài |
| Mai – Vy | nhánh C | 66 / 16 / 25 | Hai ống bản vẽ / khối tóc tròn |

**Cặp có đỏ và lục.** An–Sơn là cặp phải để ý nhất: mắt thường ΔE 72, deutan chỉ còn 7. Cặp này không nằm trong bảng vì váy navy và đồ da nâu còn khác xa nhau. An hẹp và có dải giấy, Sơn vuông và có mũ. An–Duy và Mai–Duy cũng tụt mạnh; blouse trắng của Duy là thứ giữ khác biệt.

**Trùng mà bảng không bắt được**
- **An và Thư** đi cùng nhau suốt ba nhánh, đều đỏ (ΔE 10). An là khối ngắn có váy navy; Thư là khối dọc có tay áo kem. Khi đứng cạnh, để dải giấy của An bay về phía không có Thư.
- **Bốn người đỏ ở nhánh A** (An, Thư, Chi, Tín): không xếp cả bốn sát nhau. Chen Mộc vào giữa, hoặc cho Chi ngồi.
- **Kiên và Khôi**: màu chính gần như một (ΔE 5). Kiên có phần dưới tối và lưng gù; Khôi có ngực trắng và đứng thẳng.
- **Quang, Minh, Dương, Lam trên nền `gt`**: nền và trùm Giải tích cũng xanh. Viền sáng của bốn người nên dùng màu kem, không dùng xanh.

**Đối kháng 2v2.** Khi có hai người cùng họ màu trên sân, tách theo thứ tự: bóng dáng, màu phụ, rồi dấu đội dưới chân bằng **hình** khác nhau (gạch liền và gạch đứt). Không tô lại áo theo đội, vì sẽ mất màu đơn vị. Nếu luật cho hai đội chọn cùng một nhân vật thì chỉ dấu dưới chân tách được họ.

**Đụng màu tín hiệu.** Áo Phong gần `sig.zone`, áo Linh gần `sig.strike`, áo An, Thư, Mai gần PARADOX. Vệt đòn của họ nên dùng màu nhấn, không dùng màu chính.

## 6. Còn thiếu

- **Chưa vẽ thử** ai ngoài An. Bóng dáng ở đây là mô tả, chưa qua bốn phép thử của `pixel-art-readability`.
- Tông `[chính, tối, nhấn]` hiện chỉ có ba chỗ. Màu phụ cần trường mới hoặc bảng màu riêng cho từng nhân vật.
- `src/render/actors.ts` dùng màu nhấn cho cả khăn vai và vũ khí, nên thước của An sẽ thành cam nếu chỉ thay ba màu. Cần màu thép riêng.
- Trang tính sprite cũ vẫn dùng An xanh, Quang cam, Linh lục, Sơn tím. `assets/palette_huong_1.json` cũng vậy. Đổi palette mà không đổi sprite thì hai nơi lệch nhau.
- Mô phỏng mù màu không thay được người chơi mù màu thật.
- Cần người đọc lại về định kiến giới và ngành, nhất là Lam, Yến, Mai.
