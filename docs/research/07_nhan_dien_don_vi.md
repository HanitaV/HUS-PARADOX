# 07 · Nhận diện đơn vị

Ngày xem của **mọi** nguồn dưới đây: **24–25/12/2026**. Chỉ tra công khai, không liên hệ trường, khoa hay CLB nào. Dùng cho `docs/art/08_nhan_vat_theo_don_vi.md`.

**Cách đọc mức chắc chắn**

- **Chính thức:** đơn vị tự công bố mã màu hoặc tự gọi tên màu bằng chữ.
- **Đo từ ảnh:** tôi tải ảnh logo, mở ra nhìn, rồi lấy màu chiếm nhiều điểm ảnh nhất bằng script. Hex là **ước lượng**: ảnh có thể đã nén hoặc đổi hệ màu.
- **Thấp:** chỉ có ảnh chụp dưới đèn, nơi bán áo, hoặc logo không có một màu nào trội.
- "Không tìm được" nghĩa là không thấy trong phiên này.

Cột đạo cụ là **suy luận thiết kế** từ ngành học, trừ chỗ ghi nguồn. Không đọc nó như mô tả sinh viên thật.

## 1. CLB Toán tin HAMIC

**Kết luận: màu đỏ có căn cứ, nhưng căn cứ mạnh nhất là chiếc áo, không phải logo.**

| Nguồn | Nhìn thấy gì | Màu |
|---|---|---|
| Ảnh đại diện [trang Facebook của CLB](https://www.facebook.com/toantinhamic/) (đang là bản mừng sinh nhật) | Vòng tròn, bên trong là hình gợi nút nguồn **xanh navy**; một cụm chữ đỏ bên trái, một ký hiệu cam bên phải; vành ngoài là dãy số nhị phân đổi giữa đỏ và cam | Navy, đỏ, cam |
| Tệp logo trong [kho mã trò chơi "Đêm Toán Tin"](https://github.com/HanitaV/webgame-hamic/tree/HEAD/docs/assets/hamic). README ghi là game của CLB | Cùng bố cục với ảnh Facebook. Đo trên bản nền trong: navy khoảng 55%, cam 16%, đỏ 12% số điểm ảnh có màu | navy `#1a3360`, cam `#f7941e`, đỏ `#ed1c24` |
| Ba ảnh áo polo trong [cùng kho](https://github.com/HanitaV/webgame-hamic/tree/HEAD/docs/assets) (`hamic_polo_1`, `_2`, `_back`) | **Thân áo đỏ thẫm toàn bộ**, viền cổ và tay kẻ trắng, chữ trắng | Vùng sáng khoảng `#972837`, vùng tối khoảng `#671425`. Chụp trong tủ, ánh sáng không đều |

- **Khác với lời người ra đề:** logo tìm được **không** có màu đỏ làm chủ đạo. Đỏ là một trong ba màu, ít hơn navy và cam. Có thể còn phiên bản logo khác mà tôi không thấy.
- **Dùng được:** đỏ thẫm của áo làm màu chủ đạo cho An; navy và cam của logo làm màu phụ, màu nhấn. Ba màu này khớp với bản thử hiện tại (áo đỏ, váy navy, bút chì vàng cam).
- **Mức chắc:** bố cục logo **cao** (hai nơi khớp nhau). Mã màu logo là đo từ ảnh. Màu áo **khá**, hex **thấp**. Kho mã do một tài khoản cá nhân giữ, tôi chưa xác nhận đây là kho chính thức của CLB.
- **Tên:** mô tả trên Facebook ghi "HUS Applied Mathematics Informatics Club". Tệp 01 từng ghi không tìm được nghĩa của tên; nay có một nguồn, nhưng vẫn nên để CLB duyệt trước khi in ra game.
- [Trang Hội Sinh viên HUS](https://hus.vnu.edu.vn/gioi-thieu/co-cau-to-chuc/dang-doan-the/hoi-sinh-vien) có tên CLB, không có mô tả logo.

## 2. HUS và tám khoa

| Đơn vị | Hình khối trong logo (chỉ mô tả) | Màu | Mức chắc | Đặc điểm dùng làm đạo cụ |
|---|---|---|---|---|
| **HUS** | Khối đứng bo góc, dải đỏ như ngọn đuốc ở trên, bánh răng, sách mở, mô hình nguyên tử, bông lúa | xanh dương `#009adc`, đỏ `#f83832`; trên web `#0076ba` | Đo từ ảnh. Trang [logo 65 năm](https://english.hus.vnu.edu.vn/international-relation/news/general/official-logo-for-the-65th-anniversary-of-vnu-hus-79272) nói logo kỷ niệm dùng xanh dương, đỏ, trắng | Áo polo xanh dương (ảnh trong kho mã ở mục 1) |
| **Toán – Cơ – Tin học** | Một nét liền uốn thành nút, giống đồ thị kín | xanh `#007dc5` trên nền trắng | Đo từ ảnh | Bảng, phấn, com-pa. Có bộ môn Đại số – Hình học – Tô pô, Giải tích, Xác suất – Thống kê |
| **Vật lý** | Bầu dục xanh, các vòng quỹ đạo vàng lục, ký hiệu hằng số vật lý màu đỏ ở giữa | xanh `#0393da`, vàng `#fbf508`, chữ đỏ | Đo từ ảnh | Quả nặng, lò xo, đồng hồ bấm giờ |
| **Hóa học** | Tròn vàng, nét mảnh tím xám gợi bình cong và sách | vàng `#fff44d`, nét `#67678a` | Đo từ ảnh | Bình tam giác, ống nghiệm, kính bảo hộ |
| **Sinh học** | Hai lá uốn vào nhau thành chuỗi xoắn, chấm tròn phía trên | lục đậm `#12544e`, lục sáng `#27b481` | Đo từ ảnh | Lá, bào tử, sổ thực địa. Khoa có Bảo tàng Sinh học |
| **Địa lý** | Quả cầu có lưới kinh vĩ, một mặt người nhìn nghiêng | xanh thép `#2c689e`, xanh nhạt `#81c9f1` | Đo từ ảnh | Cọc mốc, bản đồ cuộn, máy định vị. Khoa có trung tâm viễn thám và GIS |
| **Địa chất** | Núi, các lớp đất xếp ngang, búa bắt chéo, hai nhành lá | lục `#04894d`, đỏ `#e73237`, lục vàng `#a9cf45`, navy `#152b52` | Đo từ ảnh | Búa địa chất (có trong logo), mẫu đá, địa bàn |
| **Môi trường** | Ba chữ cái nghiêng, mỗi chữ một màu | xanh tím `#2e3192`, đỏ `#c4161c`, lục `#008c44`, gần bằng nhau (6%, 5%, 4%) | **Thấp** về "màu chủ đạo": logo không có màu trội | Găng dài, túi gom, lưới vớt mẫu |
| **Khí tượng Thủy văn và Hải dương học** | Quả cầu nửa cam nửa xanh, mây trắng, sóng | cam `#fe8a01`, navy `#05386f`, xanh trời `#76c5f1` | Đo từ ảnh. Cam và navy gần ngang nhau | Ô, chong chóng gió, ống gió |

- **Nguồn logo khoa:** khối liên kết các khoa trên [trang chủ HUS](https://hus.vnu.edu.vn/). Tên bộ môn, trung tâm: [trang Khoa trực thuộc](https://hus.vnu.edu.vn/gioi-thieu/co-cau-to-chuc/khoa-truc-thuoc).
- **Không tìm được:** mã màu chính thức của HUS và của bất kỳ khoa nào; ý nghĩa màu logo khoa; áo khoa.

## 3. Mười một trường còn lại và ĐHQGHN

| Đơn vị | Hình khối trong logo (chỉ mô tả) | Màu | Mức chắc | Đặc điểm dùng làm đạo cụ |
|---|---|---|---|---|
| **USSH** | Tròn, gợi Khuê Văn Các, hai mái ngói, đôi tay chắp, sách mở | **"đỏ đun (đỏ trầm)"**, CMYK 18/100/100/15; ô màu mẫu đo được `#b11c22`; bản trên web `#b33336` | **Chính thức**: [trang logo USSH](https://ussh.vnu.edu.vn/vi/gioi-thieu/logo-va-bo-nhan-dien-thuong-hieu/logo-19706.html) | Găng trắng, phiếu lưu trữ, hộp tài liệu |
| **ULIS** | Khiên trong ô vuông, chim Lạc, núi, ba ngôi sao | **`#223C77`**, CMYK 100/88/25/10, "xanh lịch lãm" | **Chính thức**: bản thuyết minh trong gói tải từ [trang logo ULIS](https://ulis.vnu.edu.vn/y-nghia-logo-ulis/) | Thẻ từ vựng, tai nghe phiên dịch, sổ ghi hai cột |
| **UEd** | Khiên, sách mở | **tím `#441975` là màu chủ đạo**, lục `#10975d`, đen `#070302` | **Chính thức**: [trang logo](https://education.vnu.edu.vn/gioi-thieu/tong-quan/logo-hgd/) và bảng màu đi kèm. Bảng ấy tự lệch: phần CMYK ghi thêm RGB 71/51/108 | Túi giáo án, phấn, thẻ giơ tay |
| **UET** | Tròn xanh, các vạch ngang tạo khối chữ | logo cũ `#004780`; logo đầu trang 2026 `#154dae` | Đo từ ảnh, [uet.vnu.edu.vn](https://uet.vnu.edu.vn/). Hai bản lệch nhau rõ | Dây cáp, máy tính, bộ nối âm |
| **UEB** | Khiên, sách mở, nét hoa văn dọc | đỏ mận `#930f1c` | Đo từ ảnh, [ueb.edu.vn](https://ueb.edu.vn/). Tệp hướng dẫn có thông số màu nhưng trang trả lỗi 403 | Bảng kẹp, máy tính bỏ túi, bảng số |
| **UMP** | Vòng nguyệt quế, gậy rắn quấn có cánh | lục `#006d2c`–`#007f48`, navy `#1e2446` | Đo từ ảnh, [ump.vnu.edu.vn](https://ump.vnu.edu.vn/) | Áo blouse, ống nghe, đồng hồ đếm nhịp |
| **VJU** | Tròn đỏ, hoa sen và hoa anh đào trắng | đỏ `#ac2024` (logo màu 2026), chữ lục `#155b31` | Đo từ ảnh, [vju.ac.vn](https://vju.ac.vn/) | Ống bản vẽ, thước tỉ lệ, giấy gấp |
| **UL** | Tròn, cán cân, sách mở | đỏ `#9b1916` | Màu gọi tên **chính thức** cho biểu trưng 50 năm ("sắc Đỏ chủ đạo", [thông báo](https://law.vnu.edu.vn/cong-bo-bieu-trung-ky-niem-50-nam-truyen-thong-truong-dai-hoc-luat-dhqghn-1976-2026/)). Hex đo từ ảnh logo trường | Bìa hồ sơ, bút ký, sổ điều khoản |
| **VNU-IS** | Khiên, sách mở, vạch dọc | navy `#0f2a4e`, vàng `#e7b91f`, xám `#97999c` | [Bài công bố logo](https://en.vnu.edu.vn/vnu-international-school-announces-its-new-logo-post30717.html) gọi tên xanh đậm, vàng, xám, trắng. Hex đo từ ảnh | Tập đề cương có thẻ chia, từ điển |
| **HSB** | Cổng vòm nhiều nhịp, mái cong | xanh `#2d5d9d` | Đo từ biểu tượng trang [hsb.edu.vn](https://www.hsb.edu.vn/) | Micro, thẻ dẫn chương trình, áo vest |
| **SIS** | Vòng tròn hở, chữ lồng nhau | xanh `#264186`, cam `#e28f27` | Đo từ ảnh, [sis.vnu.edu.vn](https://sis.vnu.edu.vn/) | Cuộn giấy màu, dao rọc, cọ bản to |
| **ĐHQGHN** | Tròn, sách mở, gáy sách thành trục đứng | lục `#038141`; bản khác `#01803d` | Mã lấy từ tệp SVG trên [vnu.edu.vn](https://vnu.edu.vn/), khá chắc nhưng không phải bảng màu | Không có nhân vật đại diện |

Hình sách mở lặp lại trong logo của UEd, UEB, VNU-IS, UL và ĐHQGHN. Vì vậy **không** dùng hình sách mở kèm trục đứng làm họa tiết trên áo: dễ thành vẽ lại logo.

**Đồng phục.** Không tìm được quy định đồng phục hay nguồn chính thức nào cho mười một trường này. [Một trang bán áo](https://dongphucgau.vn/dong-phuc-dai-hoc-quoc-gia-ha-noi/) mô tả: UEd tím, UET xanh đậm, ULIS xanh dương hoặc navy, UEB đỏ và vàng, HUS xanh nhạt. Mức **thấp**; chỉ dùng làm gợi ý cho màu phụ vàng của Tín.

## 4. Ngoài phạm vi hoặc không tìm được

- **Đại học Tổng hợp Hà Nội** (Lộc, Miên): không tra nhận diện riêng trong phiên này. Đừng lấy màu HUS hay USSH hiện nay gán cho cảnh 1993/1995 như tư liệu.
- **HCMUS** (Trúc): chỉ có một bưu thiếp, không có hình, không tra.
- Mã màu chính thức của HAMIC, HUS, các khoa HUS, UET, UEB, UMP, VJU, UL, VNU-IS, HSB, SIS, ĐHQGHN: không tìm được bản đọc được.
- Ảnh logo và ảnh áo chỉ tải về thư mục tạm để đo màu. Không tệp nào được chép vào dự án.

## 5. Mục đề xuất cho sổ nghi vấn

> Sổ nghi vấn chưa bị sửa. Người giữ sổ gán mã và chép vào.

**Tên mục:** Màu nhận diện của đơn vị thật có làm người chơi tưởng game được đơn vị bảo trợ?

- **Mức đề xuất:** A, cần xong trước khi phát hành công khai.
- **Vì sao đáng lo:** game nêu tên thật của trường, khoa và HAMIC, rồi cho nhân vật mặc đúng màu ấy. Riêng màu thì ít gây hiểu lầm. Tên, màu và hình biểu tượng đi cùng nhau thì dễ bị đọc là sản phẩm chính thức. Rủi ro tăng khi nhân vật mắc lỗi trong truyện: An xóa tên Hà, Tín đẩy cả nhóm làm ẩu.
- **Quy định đọc được:**
  - **USSH** ([hướng dẫn](https://ussh.vnu.edu.vn/eng/gioi-thieu/logo-va-bo-nhan-dien-thuong-hieu/huong-dan-su-dung-logo-truong-dai-hoc-khoa-hoc-xa-hoi-va-nhan-van-19707.html)) chặt nhất. Cá nhân không được dùng logo và **các yếu tố của bộ nhận diện** cho mục đích riêng; dùng cho ấn phẩm thương mại mà không được duyệt là vi phạm. Sinh viên và tổ chức sinh viên được dùng cho một số hoạt động. Trang không nói rõ một màu đứng riêng có tính là "yếu tố" hay không.
  - **UEB** ([danh sách dùng sai](https://english.ueb.edu.vn/INTRODUCTION/UEB/misusing-the-logo-of-the-university-of-economics-and-business-–-vnu-hanoi/1840/31058)) cấm đổi màu, vẽ lại, xoay, tách nền logo.
  - **UEd** (trang logo ở mục 3) yêu cầu giữ nguyên bố cục và màu của logo.
  - **ULIS** (trang logo ở mục 3) có giấy chứng nhận đăng ký quyền tác giả cho logo, cấp ngày 27/10/2025.
  - Đơn vị khác: không tìm được quy định, **không** có nghĩa là không có.
- **Tạm xử lý:** chỉ mượn tông màu và đã chỉnh sáng tối cho game; không logo, huy hiệu, chữ viết tắt trên người; có dòng "tác phẩm hư cấu, không do đơn vị nào bảo trợ" ở màn mở đầu và credit; không dùng ảnh logo trong quảng bá.
- **Cần người làm:** xin ý kiến Ban chủ nhiệm HAMIC về logo, áo và cách An được khắc họa; hỏi USSH xem riêng màu đỏ đun có thuộc phạm vi quy định không. Đây không phải ý kiến pháp lý.
- **Đóng khi:** HAMIC trả lời bằng văn bản, và dòng miễn trừ có trong bản phát hành.
