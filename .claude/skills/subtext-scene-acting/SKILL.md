---
name: subtext-scene-acting
description: Dùng khi viết mới hoặc viết lại một cảnh thoại của HUS PARADOX mà nhân vật nói thẳng cảm xúc, giảng đạo, kể lại điều cả hai đã biết, hoặc khi cảnh chỉ truyền thông tin mà không ai cần gì ở ai.
---

# Subtext and scene acting

> Skill **tự soạn** của dự án HUS: PARADOX.

Một cảnh có ý ngầm khi người chơi hiểu nhiều hơn điều được nói ra. Cách làm: để nhân vật **đòi, tránh, hoặc làm**
một việc cụ thể, thay vì báo cáo cảm xúc.

## Khi nào nạp

- Dựng cảnh mới có từ hai người trở lên, hoặc cảnh nhắn tin giữa An và Hà.
- Có câu kiểu "tớ cảm thấy…", "cậu phải hiểu rằng…", "như cậu đã biết…".
- Người đọc thử nói "đúng ý nhưng nhạt" hoặc "như đang nghe giảng".

## Khi nào KHÔNG nạp

- Chỉ sửa xưng hô, từ lệch thời, văn dịch → `vi-dialogue-editor`.
- Rà kiến thức nhánh, thoại lặp → `table-read-continuity`.
- Tutorial, mô tả hệ quả `preview.*`, thông báo lỗi: phải nói thẳng, không có ý ngầm.
- Cảnh mẫu "Một dòng ở mép giấy": đã khóa, không viết lại.

## Đầu vào cần có

1. Vị trí cảnh: scope, nút trước, nút sau, năm, nơi.
2. `wants` và `hides` của từng người trong `content/characters/voices.json`.
3. Chứng cứ đã đạt ở thời điểm ấy (`docs/STORY_BIBLE.md` §4).
4. Việc cảnh phải đổi được: quan hệ, tri thức, hoặc thao tác. Không đổi gì thì đề nghị cắt cảnh.
5. Allowlist key nếu cảnh đã tồn tại.

## Quy trình

1. **Ghi phiếu ý ngầm** cho mỗi người (không đưa vào JSON):

   | | Muốn nói | Đang giấu | Cần người kia làm |
   |---|---|---|---|
   | Người A | | | |
   | Người B | | | |

   Cột thứ ba phải là một **việc nhìn thấy được**: đưa tờ giấy, rút tay, trả lời có/không.
   "Cần người kia hiểu mình" chưa đủ.
2. **Tìm chỗ hai cột ba va nhau.** Không va thì cảnh chưa có kịch.
3. **Chọn một vật trong cảnh** để hai người cùng tác động: dây mic, tờ can, ghế, phấn, sơ đồ.
4. **Viết nháp thẳng ý**, cho phép dở. Rồi gạch mọi câu mà người kia đã biết.
5. **Thay từng câu báo cáo cảm xúc** bằng một kỹ thuật ở bảng dưới.
6. **Kiểm lượng thông tin.** Người chơi có đủ dữ kiện để thao tác tiếp không? Thiếu thì trả lại câu giải thích.
7. **Đọc liền cả cảnh.** Ba lượt cụt liên tiếp mà không có lý do thì nối lại một câu cho trọn.

## Kỹ thuật

| Kỹ thuật | Khi nào hợp | Trong dữ liệu |
|---|---|---|
| Lảng | Bị hỏi trúng chỗ giấu. An lảng bằng chi tiết kỹ thuật | `line` |
| Sửa lời | Lỡ nói thật rồi thu lại: "Tớ xóa… tớ gỡ rồi." | `line` |
| Bỏ dở | Sắp kết luận về người khác. Thói của Thư | `line` kết bằng "…" |
| Cắt ngang | Người kia đã hiểu, hoặc không muốn nghe | `line` trước kết bằng "–", rồi `line` kế |
| Im lặng | Câu hỏi đã trúng, đáp gì cũng hở | nút `beat` có `ms` |
| Hành động thay lời | Vật nói được rõ hơn câu | nút `narrate`, thì hiện tại, ngắn |
| Đáp lệch câu hỏi | Người hỏi muốn A, người đáp trả B | hai `line` |
| Hỏi lại | Trả quyền quyết định cho người kia. Miên, Yến | `line` |

Quy ước:

- `beat` khoảng 500–1200 ms là gợi ý khởi đầu, **chưa đo** với người chơi. Tối đa hai `beat` trong một cảnh ngắn.
- `narrate` ghi việc nhìn thấy được. "Hà rút dây." đạt. "Hà rút dây trong nỗi thất vọng." chưa đạt.
- Không vừa `narrate` vừa cho người ta nói lại đúng hành động ấy.

## Khi nào phải giữ câu giải thích

Không biến mọi cảnh thành câu cụt. Giữ lời nói rõ khi:

- Người chơi sắp chọn D1/D2 và cần biết cái gì tắt, ai đang đợi, dữ liệu nào mất.
- Có luật chơi mới, hoặc quyền sử dụng bản ghi cần phân biệt chính xác (giọng của Chi).
- Người nghe trong truyện thật sự chưa biết.
- Nhân vật chọn nói thẳng, và việc nói thẳng ấy là hành động khó nhất của họ trong cảnh.

**CHƯA ĐẠT, cụt quá mức (trước D1, ổ cắm A):**
> **Quang** — Cắm? / **An** — Cắm.

**ĐẠT:**
> **An** — Cắm đây thì giữ được máy quét. Bộ đệm tách tiếng mất, lớp 1993 dừng ở bước ba.
> **Quang** — Thế người bên lớp làm sao?
> **An** — …Chép tay. Tớ chưa hỏi họ.

Câu đầu giải thích thẳng vì người chơi cần. Câu cuối mới là chỗ có ý ngầm.

## Ví dụ gốc (đề bài §13)

Phiếu: **Hà** muốn biết An đã xóa gì · không giấu · cần An nói đúng tên việc đã làm.
**An** muốn chuyện này nhỏ đi · giấu việc xóa sai thứ · cần Hà đừng hỏi tiếp.

**CHƯA ĐẠT**
> **Hà** — Tôi cảm thấy bạn đã không tôn trọng quyết định của tôi.

**ĐẠT**
> Hà chỉ đèn mic.
> **Hà** — Cậu xóa cái gì rồi?
> **An** — Tên cậu.
> Hà rút dây.
> **Hà** — Tớ bảo xóa đoạn thu.

Không ai nói "tôn trọng", nhưng người chơi thấy hai việc khác nhau và thấy Hà tự quyết.
Lưu ý dùng: cảnh này thuộc lượt trước, lúc 00:03. Chỉ đưa vào đúng chỗ `ev.msg_from_an` / `ev.ha_left_by_choice`
cho phép, dựng bằng chữ và hình, **không phát tiếng Hà**.

## Ví dụ mới

Tự viết để minh họa kỹ thuật, **không phải thoại chính thức**.

### 1. Quang ↔ Sơn (tao–mày): hỏi lại mà ngại

Phiếu: **Sơn** muốn Quang nói lại · giấu việc chưa hiểu · cần Quang chậm lại.
**Quang** muốn chạy ngay · giấu việc sợ phải đứng chờ một mình · cần Sơn gật đầu.

**CHƯA ĐẠT**
> **Sơn** — Tao thấy tự ti vì tao chậm hiểu hơn mọi người.
> **Quang** — Tao xin lỗi vì đã không để ý tới cảm xúc của mày.

**ĐẠT**
> **Quang** — Rồi, đếm ba là chạy.
> Sơn nhìn sơ đồ. Nhìn lại lần nữa.
> **Sơn** — Chạy từ đầu nào?
> **Quang** — Tao vừa nói xo–
> Quang xoay tờ sơ đồ về phía Sơn.
> **Quang** — Đây. Mày đứng đây. Tao nói nhanh quá.

Kỹ thuật: hành động thay lời, tự cắt ngang. Quang nhận sai nhanh, đúng hồ sơ.

### 2. Thư ↔ An (mình–bạn, phần mở đầu): nghi mà chưa buộc tội

Phiếu: **Thư** muốn hỏi vì sao tiếng cười đến trước · giấu việc bắt đầu nghi An · cần An thôi trả lời vội.
**An** muốn qua chuyện · giấu việc mình chưa hề nghe lại · cần Thư cất cuộn băng đi.

**CHƯA ĐẠT**
> **Thư** — Như bạn đã biết, trong bản thu có tiếng cười. Mình nghi ngờ bạn đang che giấu điều gì đó.

**ĐẠT**
> **Thư** — Chỗ này bạn nghe lại chưa?
> **An** — Rồi. Lệch một nhịp thôi, để tớ sửa.
> **Thư** — Cả lớp cười trước khi có người nói.
> **An** — Ừ, thì lệch.
> *(beat)*
> **Thư** — Băng này mình vừa mới bóc ra.

Kỹ thuật: lảng, đáp lệch, để vật chứng nói hộ. Chỉ dùng `ev.laugh_before_speech`, không đụng tin 00:03.

### 3. Lộc ↔ Miên (tớ–cậu, 1995): chia tay qua một cuốn sổ

Phiếu: **Lộc** muốn Miên giữ sổ · giấu việc sợ câu hỏi của mình bị in lại · cần Miên cầm lấy.
**Miên** muốn được dặn rõ · giấu việc sợ ghi thay người khác · cần Lộc tự nói ra điều phải dặn.

**CHƯA ĐẠT**
> **Lộc** — Tớ sẽ rất nhớ cậu. Cuốn sổ này là biểu tượng cho tình bạn của bọn mình.

**ĐẠT**
> **Lộc** — Cậu cầm đi. Chữ tớ, tớ giữ cũng chả đọc được.
> **Miên** — Thế ai hỏi trang cuối thì tớ bảo sao?
> Lộc buộc lại dây xe. Buộc xong lại tháo ra.
> **Lộc** — Bảo người ta hỏi tớ.

Kỹ thuật: hành động thay lời, hỏi lại. Không ai thua, không ai tóm tắt chủ đề.
Chi tiết ai giữ sổ chỉ là ví dụ; dữ kiện thật theo bible.

### 4. An ↔ Hà qua tin nhắn (sau sự thật, tuyến B1)

Phiếu: **Hà** muốn biết còn bản nào sót · không giấu · cần An đưa danh sách.
**An** muốn được tha · giấu chính mong muốn ấy · cần Hà nói một câu dễ chịu.

**CHƯA ĐẠT**
> **Hà** — Tớ hiểu mà. Tớ tha thứ cho cậu, bọn mình lại là bạn nhé.

**ĐẠT**
> Hà gửi một ảnh hóa đơn: dây mic, một chiếc.
> **An** — Để tớ trả tiền dây.
> **Hà** — Tớ mua rồi.
> "Đang nhập…" hiện lên bên phía An, rồi tắt.
> **Hà** — Còn bản nào chưa gỡ thì gửi tớ danh sách.

Hà không tha, cũng không mắng. Hà từ chối món tiền và đòi đúng việc.

## Checklist trước khi trả

- [ ] Phiếu ý ngầm có đủ ba cột cho mỗi người, cột ba là việc nhìn thấy được.
- [ ] Không câu nào kể lại điều cả hai đã biết.
- [ ] Không câu nào nói ra chủ đề. Riêng An chỉ làm, không phát biểu bài học.
- [ ] Mỗi `narrate` là hành động, không kèm lời giải thích cảm xúc.
- [ ] Người chơi vẫn đủ thông tin để chọn và thao tác.
- [ ] Không phải mọi lượt lời đều cụt; có ít nhất một câu trọn nếu cảnh dài quá sáu lượt.
- [ ] Hà giữ quyền từ chối, không tha thứ soạn sẵn, không giải thích hộ An.
- [ ] Thoại ≤ 90 ký tự một nút; đã đọc liền cả cảnh.

## Đầu ra

1. Phiếu ý ngầm (cho người viết, không vào `content/` hay `locales/`).
2. JSON patch phẳng `key → câu mới`, chỉ gồm key đã có trong allowlist.
3. **Đề xuất nút**: thêm/bớt `beat`, `narrate`, lượt lời, ghi vị trí. Writer của scope quyết định và tạo key.
4. **Key còn nghi ngờ**: key · điều chưa chắc · ai xác nhận được.

## Giới hạn

- Skill không thay người duyệt. Cảnh nhận lỗi, cảnh có Hà, cảnh chia tay 1995 cần người Việt thật đọc lại.
- Ý ngầm người viết thấy chưa chắc người chơi thấy. Chỉ playtest mới trả lời được; đừng ghi "người chơi sẽ hiểu".
