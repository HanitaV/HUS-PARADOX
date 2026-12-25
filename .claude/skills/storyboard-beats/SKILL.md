---
name: storyboard-beats
description: Dùng khi dựng hoặc sửa cảnh, cutscene, đoạn giới thiệu trùm của HUS PARADOX mà chưa có hình, khi cảnh đọc ổn nhưng không biết ai đứng đâu và nhìn gì, khi nhịp đều đều hoặc khoảng lặng vô nghĩa, hoặc khi phân vân kiểu khung message, tape, pencil, ink.
---

# Storyboard bằng chữ cho 480×270

> Skill **tự soạn** của dự án HUS: PARADOX.

Dựng cảnh bằng chữ để renderer hiện có diễn được ngay. **Không cần sinh hình.** Mỗi khung trả lời một câu: *người chơi vừa thấy điều gì đổi?*

## Khi nào nạp / không nạp

- **Nạp:** cảnh mới có từ ba nhịp trở lên, đoạn vào trùm, cảnh kết, cảnh 1993/1995, chuyển qua lại giữa hiện tại và băng.
- **Không nạp:** câu thoại chưa có mâu thuẫn → `subtext-scene-acting` trước. Vẽ hoặc duyệt sprite → `pixel-art-readability`.
  Cảnh dài toàn chữ → `interactive-scene-conversion` trước, rồi mới dựng khung.
- Soạn yêu cầu gửi người vẽ: dựng ở đây xong rồi dùng `handoff-prompts`.

## Đầu vào cần có

1. Cảnh theo thứ tự nút, chứng cứ đang ở mức nào.
2. Hợp đồng `Stage` trong `src/contract/story.ts`.
3. Mẫu đã làm: `docs/art/04_storyboard_mep_giay.md`.

## Sân khấu làm được gì

Lấy từ `src/render/scene.ts` và `src/ui/stage-view.ts`. Đừng dựng khung vượt quá bảng này mà không ghi là "cần thêm".

| Trường | Hiệu ứng thật | Hệ quả khi dựng |
|---|---|---|
| `bg` | nền theo theme: `hamic`, `t1`, `archive`, `print1995`, `signal`, `cache`, `class1993`, `farewell1995`, `gt`, `ds`, `xs` | đổi `bg` = cắt cảnh. Bỏ trống thì giữ nền trước |
| `cast` | đứng hàng ngang, trái → phải theo thứ tự mảng, cách nhau tối đa 110 px, chân ở y 226 | **thứ tự là dàn cảnh**. Hai người trao đổi thì đặt cạnh nhau |
| hướng nhìn | nửa trái quay phải, nửa phải quay trái | không quay lưng được. Quay đi thì kể bằng `narrate` |
| người nói | nhô lên 4 px, sáng; người khác tối đi | mắt người chơi tự theo người nói |
| `mode` | đổi kiểu khung thoại; `tape`, `pencil` phủ tối cả cảnh | đổi mode giữa cảnh là một cú cắt |
| `cue` | một âm + phụ đề, kêu lúc nút bắt đầu | âm đi **cùng hoặc trước** hình nó giải thích |
| `beat` | ẩn khung thoại, chỉ còn sân khấu; giữ nút 0,45 s để bỏ qua | khoảng lặng phải có thứ để nhìn hoặc nghe |

Không có: cận cảnh, máy quay lia, biểu cảm mặt theo lệnh, vật cầm tay theo nút. Cần một vật thì viết `narrate` hoặc biến nó thành thao tác tay.

- Tối đa năm người. Từ sáu trở lên họ chen nhau dưới 80 px và khó phân biệt.
- `cast: []` là một lựa chọn mạnh: chỉ còn nơi chốn. Dùng khi mọi người đã đi khỏi.
- Người mới bước vào: thêm vào `cast` ở nút **trước** câu đầu tiên của họ, thường là một `narrate`.
- Hà không đứng trong `cast` của bản dựng: Hà ở ngoài, chỉ có tin nhắn, đồ vật và việc Hà làm.

## Quy trình

1. **Viết câu xoay.** "Trước cảnh An tưởng…, sau cảnh người chơi thấy…". Không viết được thì cảnh chưa sẵn sàng dựng.
2. **Chọn 4–7 khung.** Mỗi khung một thay đổi: ai đứng cạnh ai, vật ở đâu, khung thoại kiểu gì, tiếng gì vừa tắt.
3. **Điền bảng khung** (mẫu dưới). Mỗi dòng ứng với một hoặc vài nút.
4. **Đặt im lặng.** Tìm câu nặng nhất, đặt `beat` **sau** nó. Mỗi cảnh ngắn tối đa hai.
5. **Đánh dấu lúc trả điều khiển.** Ghi rõ khung nào người chơi làm gì.
6. **Thử tắt lời.** Che cột thoại, đọc cột hình và cột âm. Người khác có kể lại được ai vừa đổi ý không?
7. **Chép sang nút**: `narrate`, `line`, `beat`, `stage`. Rồi xem trong app nếu chạy được.

### Mẫu bảng khung

```text
Khung | Nút | bg · cast (trái→phải) · mode | Thấy gì đổi | Lời | Âm (cue) | ms / điều khiển
```

## Nhịp

| Việc | Khởi điểm | Ghi chú |
|---|---|---|
| Ngập ngừng, đổi hướng câu | 700–900 ms | mức hay dùng nhất trong dữ liệu (900) |
| Câu vừa trúng chỗ giấu | 1200–1500 ms | ví dụ sau "Cả phòng hôm ấy có ba đứa." |
| Kết cảnh, tắt đèn, rời đi | 1600–2400 ms | hiếm. 2400 mới dùng ba lần cả game |

Đây là thời lượng **đề xuất, chưa đo** với người chơi. Người chơi bỏ qua được, nên không đặt thông tin bắt buộc vào `beat`.

- Dài – ngắn xen nhau. Bốn khung cùng độ dài thì không khung nào quan trọng.
- `beat` trống cả hình lẫn tiếng chỉ là lag. Phải còn một người chưa đáp, một tiếng vừa tắt, hoặc một vật vừa đổi chỗ.
- Vừa ra khỏi trận: một hình hoặc một câu ngắn trước, chuyện để sau.

## Chọn khung thoại

| `mode` | Nghĩa trong truyện | Dùng cho | Không dùng cho |
|---|---|---|---|
| `speech` (mặc định) | đang diễn ra, nói miệng | hiện tại, trong bản dựng | |
| `message` | chữ trên điện thoại | tin của Hà, nhóm chat, "Đã xem." | người đang đứng cùng phòng |
| `tape` | máy thu đang phát hoặc chép lại; cảnh tối đi | bản thu, dòng máy chép | **phát tiếng Hà**. Lời Hà trên băng chỉ hiện bằng chữ |
| `pencil` | nét chì đứt: suy diễn, dựng lại, chưa chắc | cảnh tái dựng, vết hằn, bậc thừa | điều đã xác nhận |
| `ink` | mực liền: chứng cứ, lời đã chép | dấu, số đếm, dòng ngoài lề, lời Lộc–Miên trong sổ | phỏng đoán của ai đó |

- Đổi từ `pencil` sang `ink` là **sự kiện**: người chơi vừa xác nhận một điều. Đừng đổi vì cho đẹp.
- Khung nói nghĩa rồi thì lời không cần nói lại. Không viết "đây chỉ là suy đoán" trong khung `pencil`.

## Đoạn giới thiệu trùm

Ba tới năm khung, xong là vào trận. Trùm là **một câu hỏi**, không phải một nhân vật phản diện có diễn văn.

1. **Nơi chốn sai đi một chút.** Điều bình thường bị lệch theo kiểu của môn ấy.
2. **Tiếng của trùm, trước khi thấy trùm.**
3. **Người chơi thấy luật bằng mắt.** Một vật nhỏ chịu luật ấy trước.
4. **Một câu ngắn** của đồng đội hoặc PARADOX: việc cần làm, không phải lý thuyết.
5. `checkpoint` ngay trước `room`. Thua thì không xem lại.

| Trùm | Câu hỏi | Hình để gợi | Tiếng để gợi |
|---|---|---|---|
| Giải tích `gt` | nó sắp tới **đâu**? | khoảng cách cứ còn một nửa | tiếng ngân tiến sát mà chưa chạm |
| Đại số tuyến tính `ds` | nhìn từ **phía nào** thì có lối? | một vật hai bóng, bóng dẹt thành vạch | hai bè lệch rồi khớp |
| Xác suất thống kê `xs` | **ai** chưa được đếm? | ghế trống dần, chồng sách nhân bản | nhịp gõ hụt một tiếng |

Ba môn là ba trùm riêng. Không cảnh nào gộp chúng, không gọi chung bằng một tên (bible §0b). Ngoại lệ duy nhất: trùm cuối `boss.tcc` "Toán Cao Cấp" (bible §19), và cảnh ấy phải nói rõ đó là ba môn gộp.
Renderer vẽ được `boss_gt`, `boss_ds`, `boss_xs` trong `cast`, nhưng lúc soạn skill chưa cảnh nào dùng: xem trong app trước khi dựa vào nó.

**ĐẠT** — `a1.xe.11–16`, vào trùm Xác suất thống kê:

| Khung | Nút | Thấy gì đổi | Lời | Âm |
|---|---|---|---|---|
| 1 | `.11` | hai xe sách chạm chốt cùng lúc | | bánh xe dừng |
| 2 | `.12` | xe đen có ba chồng giống hệt nhau | | |
| 3 | `.13` | Tín nhìn lại | "Ơ, lúc nãy mình đếm có một chồng." | |
| 4 | `.14` | ghế quanh phòng trống dần | | tiếng gõ hụt một nhịp |
| 5 | `.15` → `.16` | checkpoint, vào trận | | |

Người chơi đã thấy "bản trùng" và "người bị đếm thiếu" trước khi có thanh máu nào.

**CHƯA ĐẠT** (tự đặt): "Ta là Xác Suất! Ngươi sẽ không bao giờ thoát khỏi phân phối của ta!" Có phản diện, có diễn văn, không có luật chơi.

## Ví dụ: khoảng lặng có việc

**ĐẠT** — `pro.mep.16–18`: **Lộc** — "Cả phòng hôm ấy có ba đứa." → `beat` 1500 → "Miên nhấc thước. Mực đọng một chấm ở đầu dòng."
Trong 1,5 giây người chơi nhìn Miên chưa viết. Cái chấm mực trả lời thay Miên.

**ĐẠT** — `c2.camoi.16–19`: người chơi tự tắt đèn (`hold`) → `beat` 2400 → "Không có tiếng băng tua." Lần đầu tiên sự im không phải là lỗi.

**CHƯA ĐẠT** (tự đặt): `beat` 2000 → "An im lặng một lúc lâu, trong lòng đầy hối hận." Đã im rồi còn kể là im, lại nói hộ cảm xúc.

## Lỗi thường gặp

- `narrate` tả thứ sân khấu đang vẽ sẵn ("An đứng cạnh Thư").
- Quên giữ `cast` nhất quán giữa hai nút: người biến mất một nhịp rồi hiện lại.
- Đổi `bg` giữa một lượt đối đáp.
- `cue` kể trước điều người chơi chưa được biết, qua chữ phụ đề. Phụ đề cũng là lời thoại.
- Vẽ chữ vào hình. Chữ do UI dựng; dòng trống trong sổ phải trống thật.
- Chép khuôn hình của phim hay game khác.

## Checklist

- [ ] Có câu xoay; 4–7 khung, mỗi khung một thay đổi nhìn hoặc nghe được.
- [ ] Mọi khung nằm trong khả năng của `Stage`, hoặc ghi "cần thêm" kèm phương án tạm.
- [ ] `mode` đúng nghĩa chứng cứ; `pencil` → `ink` chỉ khi vừa xác nhận.
- [ ] Tối đa hai `beat` mỗi cảnh ngắn, mỗi cái còn thứ để nhìn hoặc nghe.
- [ ] Mỗi `cue` có phụ đề `sub.<scope>.<ten>`; tắt tiếng vẫn hiểu.
- [ ] Đoạn vào trùm ≤ năm khung, có `checkpoint` ngay trước trận.
- [ ] Phép thử tắt lời: ghi ai xem, họ kể lại gì. Chưa hỏi ai thì ghi "chưa thử".

## Đầu ra

Bảng khung, câu xoay, các nút JSON tương ứng, danh sách "cần thêm" cho renderer, kết quả phép thử tắt lời.

## Giới hạn

Bảng chữ không thay được việc xem ở cỡ thật. Chưa xem trong app thì trạng thái là **đề xuất**. Cảnh 1993/1995 và cảnh có Hà cần người Việt thật duyệt.
