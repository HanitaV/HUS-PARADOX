---
name: vi-dialogue-editor
description: Dùng khi viết hoặc sửa câu thoại, tin nhắn, bark tiếng Việt trong locales/vi của HUS PARADOX, khi xưng hô giữa hai nhân vật bị lệch, khi câu nghe như văn dịch hoặc văn máy, hoặc khi cảnh thuộc năm 1993/1995.
---

# Vietnamese dialogue editor

> Skill **tự soạn** của dự án HUS: PARADOX. Không phải plugin ngoài, không phụ thuộc Humanizer.

Việc của skill: làm cho câu nghe như *người này* nói với *người kia*, vào *lúc ấy*.
Mọi câu hỏi "nghe có tự nhiên không" đều phải trả lời kèm ba dữ kiện: ai nói, nói với ai, năm nào.

## Khi nào nạp

- Viết mới hoặc sửa value của `dlg.*`, tin nhắn, bark, lời kể (`narrate`) trong `locales/vi/**`.
- Hai người đổi cách xưng hô giữa cảnh mà không ai định thế.
- Người đọc thử nói "nghe như dịch", "ai cũng nói giống ai".
- Nhận patch từ Gemini và cần duyệt giọng.

## Khi nào KHÔNG nạp

- Cảnh đúng giọng nhưng nhạt, thiếu mâu thuẫn → `subtext-scene-acting`.
- Cần kiểm ai biết gì, thoại lọt nhánh, câu lặp khi chết → `table-read-continuity`.
- Nhãn nút, thông báo lỗi, tên chiêu: chỉ cần `docs/CONTRACT.md` §3.
- Sửa logic, điều kiện, speakerId: ngoài phạm vi, trả lại cho writer của scope.

## Đầu vào cần có

1. Danh sách key được phép sửa (allowlist). Không có thì hỏi hoặc tự liệt kê rồi ghi rõ.
2. Cả lượt thoại liền nhau, không phải từng câu rời: speakerId, thứ tự nút, `beat`, `narrate`.
3. Hồ sơ người nói trong `content/characters/voices.json` (chỉ đọc đúng các mục có mặt).
4. Năm và nơi: hiện tại / 1993 / 1995; nói miệng / nhắn tin / trong trận.
5. Chứng cứ đã có tại thời điểm ấy (`docs/STORY_BIBLE.md` §4).

Tệp phụ, chỉ mở khi cần:

- `xung-ho.md` — khi cảnh có cặp chưa rõ xưng hô, hoặc có chỗ đổi xưng hô.
- `thap-nien-90.md` — chỉ khi có Lộc, Miên hoặc bối cảnh 1993/1995.

## Quy trình

1. **Chốt cặp.** Ghi một dòng cho mỗi cặp trong cảnh: `A→B: xưng/gọi · mức thân · tình huống`.
   Cặp có hướng: Yến→An là chị–em, An→Yến là em–chị.
2. **Chốt thời.** Hiện tại và thập niên 90 là hai bộ từ khác nhau. Không trộn trong một lượt lời.
3. **Đọc to cả đoạn một lần, chưa sửa.** Đánh dấu chỗ vấp hơi, chỗ không ai nói thế.
4. **Gạch mùi văn dịch/văn máy** theo bảng dưới.
5. **Trả giọng về cho người nói.** Với mỗi câu còn lại, hỏi: đổi tên người nói thì câu có sai không?
   Không sai tức là câu chưa thuộc về ai. Dùng mục `voice`, `wants`, `hides` để sửa.
6. **Kiểm ví von.** Mỗi người một nguồn hình ảnh (bảng dưới). Không quá một ví von trong một cảnh ngắn.
7. **Đo.** Thoại ≤ 90 ký tự một nút, bark ≤ 40. Dài hơn thì rút ý; cần tách nút thì ghi vào phần đề xuất.
8. **Đọc to lần hai**, đọc liền cả đoạn, rồi mới xuất patch.

## Mùi văn dịch / văn máy cần gạch

| Dấu hiệu | Vì sao hỏng | Hướng sửa |
|---|---|---|
| "tôi cảm thấy rằng", "tôi nghĩ rằng" | Người ta nói thẳng việc, không rào bằng mệnh đề | Bỏ phần rào, giữ việc |
| "điều đó thật là…", "đó là một điều…" | Khung `it is…` | Gọi tên vật hoặc việc |
| "một cách + tính từ" | Trạng từ dịch | "nhẹ thôi", "từ từ", hoặc đổi động từ |
| Bị động thừa: "bản thu đã được xóa bởi tớ" | Tiếng Việt nói chủ động | "Tớ xóa bản thu rồi" |
| Lạm "của": "câu hỏi của cậu của hôm qua" | Dịch sở hữu cách | "câu cậu hỏi hôm qua" |
| Lạm "những/các/một": "một sự im lặng" | Dịch mạo từ | "im lặng", "im một lúc" |
| "sự", "việc", "tính" dày đặc | Danh từ hóa | Trả về động từ |
| "Liệu … có…?", "Bạn có thể vui lòng…" | Giọng tổng đài | "… à?", "… được không?" |
| Câu ba vế đều nhau | Nhịp máy | Giữ một vế, bỏ hoặc lệch hai vế kia |
| "Không phải X, mà là Y" lặp lại | Khuôn chốt hạ | Nói thẳng Y |
| Kết đoạn bằng châm ngôn | Tác giả nói hộ nhân vật | Kết bằng việc làm hoặc câu hỏi thật |
| Gọi tên nhau đầu mỗi câu | Lời thoại phim lồng tiếng | Chỉ gọi khi cần người kia quay lại |
| "Ồ", "Ôi trời", "Chà" mở câu | Thán từ dịch | Bỏ, hoặc "ơ", "ừ", "khoan" nếu đúng người |
| Thiếu hẳn tiểu từ, câu nào cũng đủ chủ vị | Văn viết | Thêm "à, nhé, thôi, đấy, mà" đúng chỗ |
| Câu nào cũng có tiểu từ cuối | Sửa quá tay | Bỏ bớt, để câu cụt xen câu trọn |

Lưu ý: PARADOX là ngoại lệ. Thông báo máy được phép ngắn, bị động, không xưng hô.

## Tiếng lóng và nhóm chat hiện tại

- Nhắn tin thì câu ngắn hơn, có thể bỏ chủ ngữ, có thể tách một ý thành hai tin.
- Không meme, không viết tắt kiểu "ko, dc, r". Người chơi vẫn phải đọc được sau vài năm nữa.
- Từ mượn chỉ khi đúng nghề người nói: Kiên có "commit", "log"; Nhi chêm một từ rồi tự dịch.
- Lóng không phải cách làm nhân vật trẻ ra. Trẻ nằm ở nhịp chen, câu bỏ dở, cách đùa về chính mình.

## Nguồn ví von riêng

| Người | Lấy hình ảnh từ | Không dùng |
|---|---|---|
| Quang | bậc độ lớn, chuyển động | triết lý |
| Linh | bước, điều kiện, mẫu thử | "phản ứng hóa học giữa người với người" |
| Vy | thứ đang lớn | "hạt giống tâm hồn" |
| Phong | xác suất dự báo | bão tố cuộc đời |
| Kiên | log, commit, báo cáo sự cố | "lỗi hệ thống của trái tim" |
| Mộc | vật liệu, lớp, độ trong | màu sắc tượng trưng |
| Yến, Thư, Sơn, Hà | gần như không ví von | mọi loại |
| Miên | hỏi lại thay cho ví von | tính từ chồng tính từ |

## Ví dụ CHƯA ĐẠT / ĐẠT

Ví dụ tự viết để minh họa giọng, **không phải thoại chính thức** của cảnh nào.

**1. Kiên nhận lỗi với An (hiện tại)**

- CHƯA ĐẠT: "Tôi cảm thấy rằng tôi đã một cách vô ý loại bỏ những khoảng lặng của mọi người."
- ĐẠT: "Không phải lỗi máy đâu. Dòng cắt khoảng lặng là tôi commit."
- Vì sao: vẫn nhận lỗi, nhưng theo kiểu báo cáo sự cố của Kiên. Có thủ phạm, có việc.

**2. Yến với An (chị–em)**

- CHƯA ĐẠT: "Em hãy tự tin lên, chị tin rằng em sẽ làm được điều đó!"
- ĐẠT: "Em vừa nhảy qua một bước. Bước ấy em làm thế nào?"
- Vì sao: Yến hỏi rồi chờ, không cổ vũ.

**3. Lộc và Miên, 1993**

- CHƯA ĐẠT: **Lộc** — "Ok, để tớ check lại rồi gửi cho cậu nhé."
- ĐẠT: **Lộc** — "Cho tớ mượn lại tờ hôm qua. Tớ chép thiếu một dòng."
  **Miên** — "Thiếu, hay là cậu bỏ?"
- Vì sao: không từ lệch thời; Miên hỏi lại để Lộc tự quyết.

**4. Bốn người cùng sốt ruột trước một cánh cửa**

- CHƯA ĐẠT: cả bốn cùng nói "Cánh cửa này như số phận của chúng ta vậy."
- ĐẠT:
  - **Quang** — "Đẩy mạnh gấp mười là được chứ gì. Mười mũ một thôi."
  - **Linh** — "Khoan. Bước hai đã làm đâu mà sang bước ba?"
  - **Phong** — "Bảy mươi phần trăm là nó mở. À thôi, sáu mươi."
  - **Sơn** — "Lùi ra."
- Vì sao: che tên vẫn nhận ra từng người.

**5. An bị hỏi chuyện mình làm**

- CHƯA ĐẠT: "Tớ xin lỗi, tớ đã sai và tớ rất hối hận về điều đó."
- ĐẠT: "Nút kia xám là do demo còn giữ tham chiếu. Để tớ sửa."
- Vì sao: đúng thói lảng bằng chi tiết kỹ thuật, và người nghe thấy ngay An đang lảng.

## Điều không được đổi

- Key, placeholder `{ten}`, markup `[i] [b] [key:…]`, số lượng key, speakerId.
- Cảnh mẫu "Một dòng ở mép giấy" (bible §5): giữ nguyên từng chữ.
- Nghĩa phân nhánh và dữ kiện. Câu hay hơn mà lộ sớm chứng cứ là câu hỏng.
- Hà là nam (bible §14), bạn thân nhất của An từ nhỏ; không câu nào gọi tên tình cảm. Hà không nói lời tha thứ. An là nữ (bible §0c): lời kể gọi "An", cần đại từ thì "cô ấy"/"bạn ấy"; không ai gọi An là "ông".

## Checklist trước khi trả

- [ ] Mỗi cặp dùng đúng một bộ xưng hô, hoặc chỗ đổi là chủ ý và đã ghi lý do.
- [ ] Không còn dấu hiệu nào trong bảng văn dịch (trừ PARADOX).
- [ ] Che tên người nói, vẫn đoán đúng phần lớn lượt lời.
- [ ] Cảnh 1993/1995 không có từ trong danh sách cấm của `thap-nien-90.md`.
- [ ] Mọi câu trong giới hạn ký tự, UTF-8 NFC.
- [ ] Đã đọc to cả đoạn sau khi sửa, không chỉ đọc câu vừa sửa.
- [ ] Patch chỉ chứa key trong allowlist.

## Đầu ra

Một JSON patch phẳng, chỉ gồm key thật sự đổi:

```json
{ "dlg.<scope>.<canh>.<nn>": "Câu mới" }
```

Sau patch, ghi riêng, không trộn vào JSON:

- **Key còn nghi ngờ**: key · điều chưa chắc · ai xác nhận được.
- **Đề xuất thêm/bớt lượt lời**: vị trí nút và lý do. Không tự thêm key vào patch.

## Giới hạn

- Skill không thay người duyệt. Cảnh có Hà, cảnh nhận lỗi, cảnh 1993/1995 và câu đùa về trượt môn
  phải có người Việt thật đọc lại trước khi duyệt.
- Máy "đọc to" chỉ là đọc thầm có chủ ý. Không ghi "đã đọc thành tiếng với người" nếu chưa có người đọc.
- Đã qua skill này thì trạng thái vẫn là **chờ duyệt**.
