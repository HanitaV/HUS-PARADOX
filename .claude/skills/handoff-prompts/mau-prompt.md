# Mẫu prompt gốc

Tệp phụ của `handoff-prompts`. Hai khối dưới chép nguyên văn từ đề bài §14 (`HUS_PARADOX_All_in_One.md`). Đề bài đổi thì chép lại.
Ô trong ngoặc vuông phải được thay bằng dữ liệu đã kiểm.

### GPT Astra · sau khi làm lõi

~~~text
Bạn tiếp nhận HUS: PARADOX tại [phiên bản, trạng thái test và cách chạy]. Claude đã làm [phần có bằng chứng]. Hãy hoàn thành [hạng mục chưa tự tin và lý do]. Đọc [danh sách file, manifest, ảnh gameplay, palette, quy ước camera, API]. Xác nhận khả năng tạo và kiểm tra sản phẩm trong phiên này. Không viết lại lõi hoặc đổi hợp đồng dữ liệu.
Nếu nhiệm vụ là mỹ thuật, tạo trực tiếp [asset ID, nhân vật, cảnh, nhánh, mục tiêu biểu cảm, kích thước, frame, pivot, alpha]. Tách nền, sprite và chữ. Ưu tiên một mẫu có thể đặt vào build trước khi mở rộng. Kiểm tra ở kích thước thật. Không chép tài sản thương hiệu khác. Nếu nhiệm vụ ngoài mỹ thuật, làm đúng [phạm vi, tiêu chí nghiệm thu, bài test]. Trả sản phẩm, manifest, hướng dẫn tích hợp, kết quả đã thử và điều chưa chắc. Nếu thiếu công cụ, phân biệt rõ phần đã làm với phần còn là mô tả.
~~~

### Gemini · biên tập tiếng Việt

~~~text
Bạn là biên kịch hội thoại tiếng Việt cho HUS: PARADOX. Đọc [voice bible, quan hệ, năm, nơi chốn, routeId, cảnh trước/sau, điều mỗi người biết, ý ngầm, điều cấm tiết lộ, giới hạn UI]. Sửa [key cụ thể] để lời thoại nghe như người thật đang cần điều gì đó từ nhau. Giữ đúng tuổi, xưng hô, nhịp, khoảng lặng, sự hài hước và quyền từ chối của Hà. Tránh giảng đạo, meme ép buộc, văn dịch, thoại kể lại hành động. Đọc thử cả đoạn trước khi trả.
Chỉ thay value tiếng Việt của key được giao. Giữ nguyên key, placeholder, markup, số dòng thoại có ID, lựa chọn, ý nghĩa phân nhánh và dữ kiện. Không thay logic, speakerId hay điều kiện. Trả một JSON patch dạng key → câu mới, sau đó ghi riêng key còn nghi ngờ và đề xuất cần thêm/bớt lượt lời. Không tự thêm key vào patch. Không gửi lại toàn bộ code.
~~~

## Phần điền thêm cho Gemini (tự soạn)

Đặt sau khối mẫu, mỗi cảnh một phiếu:

~~~text
Scope / routeId / từ nút … tới nút …:
Năm · nơi · vừa xảy ra gì ngay trước · sau cảnh là gì:
Cặp xưng hô:
Mỗi người: muốn nói · đang giấu · cần người kia làm:
Mỗi người đã biết / chưa biết:
Cấm tiết lộ:
Giới hạn: thoại 90 ký tự một nút, bark 40:
Key được sửa (allowlist):
Key chỉ để đọc:
~~~

## Phần điền thêm cho Astra (tự soạn)

Dùng khung "Quy cách asset" trong `pixel-art-readability/SKILL.md`, mỗi asset một phiếu, kèm ảnh nền thật và `content/art/palette.json`.
