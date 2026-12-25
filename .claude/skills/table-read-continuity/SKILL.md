---
name: table-read-continuity
description: Dùng khi đã có trọn lượt thoại của một cảnh hoặc một tuyến HUS PARADOX và cần soát trước khi duyệt, sau khi nhận patch thoại từ người hoặc model khác, hoặc khi nghi có nhân vật biết điều chưa thể biết, thoại lọt nhánh hay câu lặp sau khi chết.
---

# Table read and continuity

> Skill **tự soạn** của dự án HUS: PARADOX.

Đọc như diễn viên ngồi quanh bàn, rồi soát như thư ký trường quay. Skill này **tìm lỗi**; viết lại là việc của hai skill thoại kia.

## Khi nào nạp

- Một cảnh, một scope hoặc một tuyến đã đủ thoại, sắp chuyển sang chờ duyệt.
- Vừa áp patch thoại, kể cả patch chỉ có vài câu.
- Vừa đổi thứ tự nút, điều kiện `cond`, hoặc chỗ trao chứng cứ.

## Khi nào KHÔNG nạp

- Cảnh còn đang viết dở → `subtext-scene-acting`.
- Chỉ cần sửa giọng một câu → `vi-dialogue-editor`.
- Kiểm save, khóa D1/D2, đường đi của đồ thị → `route-qa`.

## Đầu vào cần có

1. Kịch bản **theo tuyến**, không theo tệp: người chơi đi theo tuyến.
2. `docs/STORY_BIBLE.md` §3, §4 (bảng ai biết gì), §8.
3. `content/characters/voices.json`, các mục có mặt.
4. JSON cảnh trong `content/story/<scope>.json` để đọc `cond`, `beat`, `effects`, `stage`.

### Lấy kịch bản và chạy kiểm

```bash
npx tsx tools/export-keys.ts --route A1 --format md            # thêm --upto <nodeId> để cắt spoiler, --out <tệp>
npx tsx tools/check-strings.ts                                 # --all để in hết
npx tsx tools/check-content.ts
npx tsx tools/export-keys.ts --apply-patch <patch.json> --allow <key|tiền tố,...> --dry-run
```

Đã đối chiếu mã công cụ ngày 24/12/2026. Công cụ còn đang được phát triển nên **kiểm lại cờ lệnh thực tế**: thử `--help`,
nếu bị từ chối (hiện `export-keys` báo "Unknown option") thì đọc phần chú thích đầu tệp. Bỏ `--dry-run` là ghi thật vào `locales/`.
Bản xuất chỉ có key, nút, người nói, giới hạn, câu; **không có `cond`, `beat`, `effects`**, nên vẫn phải mở JSON cảnh.
Nó cảnh báo "export is partial" khi scope chưa có nội dung: ghi lại, đừng coi là đã đọc cả tuyến.

## Quy trình

Làm đủ năm lượt, mỗi lượt chỉ tìm một loại lỗi.

### Lượt 1 — Đọc vai liền mạch

Đọc từ đầu tới cuối, không dừng để sửa. Tính cả `beat` và `narrate`. Ghi chỗ:

- phải đọc lại mới hiểu ai đang nói với ai;
- hai lượt liền nhau cùng nói một ý;
- người đáp không hề nghe câu trước;
- vừa ra khỏi trận mà mở miệng nói câu dài. Sau combat: một nhịp thở, một câu ngắn hoặc hành động, rồi mới vào chuyện.

### Lượt 2 — Che tên

1. Xóa cột speakerId, xáo hoặc giữ thứ tự đều được.
2. Đoán người nói từng câu, ghi kết quả trước khi mở đáp án.
3. Câu đoán sai: đánh dấu "giọng chưa riêng". Câu chỉ là "Ừ." hoặc bark chỉ hướng thì bỏ qua.

Người vừa viết cảnh đoán thì kết quả không có giá trị. Nói rõ ai đoán và đã đọc cảnh trước đó chưa.

### Lượt 3 — Ai biết gì

Đi từng câu, hỏi: *lúc này người nói đã có dữ kiện ấy chưa?* Đối chiếu bible §4.

| Dữ kiện | Trước khi đạt, cấm |
|---|---|
| `ev.msg_from_an` (`confirmed`) | Bất kỳ ai nói hoặc ám chỉ tin 00:03 là của An. An cũng coi đó là tin lạ **trong lời nói** |
| `ev.ha_left_by_choice` | Nói Hà tự rời phòng như điều đã chắc |
| `ev.two_clocks` | NPC giải hộ việc đồng hồ tường đứng còn máy pin chạy. Người chơi phải tự so |
| `ev.cut_is_question` | Kết luận phần bị cắt luôn là câu hỏi. Thư chỉ được *suy ra* |
| `ev.blank_line_intent` | Gọi dòng trống là chủ ý, trước cảnh gấp giấy |
| `ev.delete_mismatch` | Người khác biết An xóa tên thay vì xóa bản thu |
| `ev.laugh_before_speech` | Khôi nhắc tới; Kiên chỉ nghi lỗi của mình |

Phân biệt hai mức: `inferred` cho phép "hình như", "có khi"; chỉ `confirmed` mới cho phép nói chắc.
Câu có điều kiện thì đọc `cond` để biết nó hiện ở trạng thái nào.

### Lượt 4 — Luật riêng của truyện

- [ ] **Hai mốc tách nhau.** 23:59: Hà mất tên khỏi danh sách, do An. 00:03: Hà tự rút dây, do Hà. Không câu nào nhập làm một.
- [ ] Hà không chết, không "mất tích", không được "cứu" hay "tìm thấy".
- [ ] Hà có quyền từ chối ở mọi kết, không có lời tha thứ soạn sẵn.
- [ ] Hà là nam (bible §14): không "cô ấy"/"chị"; không tỏ tình, không gọi tên tình cảm, không thành đôi.
- [ ] **Không phát lại tiếng Hà.** Soát kỹ nhánh B: `voiceId`, `cue`, `stage.mode: "tape"` cùng `speakerId: "ha"`. Áp dụng cả năm tuyến còn lại.
- [ ] An là nữ (bible §0c): không ai gọi An là "ông"/"anh"; bạn thân gọi "bà" hoặc gọi tên; lời kể dùng tên, cần đại từ thì "cô ấy"/"bạn ấy".
- [ ] Không câu nào tóm tắt chủ đề. An không phát biểu bài học.
- [ ] Lộc và Miên không ai bị xử thua.
- [ ] Không thoại của tuyến khác: tuyến X chỉ đọc key thuộc `SCOPES_OF_ROUTE[X]`.
- [ ] Đường chính không giả định Quang, Linh hay Sơn đã được rủ.

### Lượt 5 — Chết, quay lại, và màn hình

- Mỗi điểm quay về có thoại đổi theo `$deaths`, `$roomDeaths` hoặc `seen`. Thử đọc với số lần chết 0, 1, 2, 5.
- Hết thoại mới thì im hoặc một câu ngắn trung tính, **không** phát lại lời thú tội.
- Nhánh `else` luôn tồn tại: người chết lần thứ mười không gặp nút trống.
- Xưng hô đã đổi thì sau khi chết không quay về cách cũ.
- Thoại ≤ 90 ký tự một nút, bark ≤ 40, nhãn nút ≤ 24. `check-strings` đo được độ dài, nhưng không biết câu ngắt dòng có xấu không: xem trên khung 480×270 nếu app chạy được.

## Ví dụ CHƯA ĐẠT / ĐẠT

Tự viết để minh họa, không phải thoại chính thức.

**1. Lộ sớm (mở đầu, chưa có `ev.msg_from_an`)**

- CHƯA ĐẠT: **Khôi** — "An nhắn 'Đừng xuống tầng một' làm gì thế?"
- ĐẠT: **Khôi** — "Ai nhắn 'Đừng xuống tầng một' thế? Tớ không có số này."

**2. Lộ sớm khó thấy hơn (Thư, sau lần chết thứ hai, chưa có `ev.two_clocks`)**

- CHƯA ĐẠT: "Kim tường vẫn đứng yên, còn số đếm băng thì mình ghi ở lề."
- ĐẠT: "Trang này mình để mở sẵn rồi. Bạn khỏi giở lại từ đầu."
- Vì sao: câu đầu hay, nhưng giải hộ manh mối bắt buộc người chơi tự so.

**3. Nhập hai mốc (sau `ev.ha_left_by_choice`)**

- CHƯA ĐẠT: "Hà biến mất lúc nửa đêm vì tớ bấm nhầm nút."
- ĐẠT: **An** — "Tên thì tớ gỡ, lúc 23:59. Dây thì Hà tự rút."

**4. Lặp khi chết (Yến, trước cây cầu)**

- CHƯA ĐẠT: lần nào cũng "Em thử giảng lại bước ấy cho chị xem."
- ĐẠT: lần một câu trên; lần hai "Lần này em dừng lâu hơn ở bậc ba. Vì sao?"; từ lần ba Yến chỉ xê ghế sang bên (`narrate`).

**5. Nhịp sau combat (Linh)**

- CHƯA ĐẠT: vừa hạ địch xong, Linh giải thích quy trình hai câu dài.
- ĐẠT: Linh đậy nắp lọ. — "Một. Hai. Ừ, đủ cả." — rồi mới sang nút tiếp theo.

**6. Đại từ cho An (`narrate`)**

- CHƯA ĐẠT: "Anh ấy đặt tay lên cầu dao."
- ĐẠT: "An đặt tay lên cầu dao."

## Checklist trước khi trả

- [ ] Đủ năm lượt, ghi tuyến nào đã đọc và tuyến nào **chưa**.
- [ ] Mỗi lỗi có key hoặc ID nút, tuyến, loại lỗi, bằng chứng.
- [ ] Đã đọc lại cả cảnh sau mọi sửa đổi, không chỉ câu vừa sửa.
- [ ] Kết quả lệnh là kết quả thật; lệnh chưa chạy được thì ghi "chưa chạy" và lý do.
- [ ] Cảnh nhạy cảm nằm trong danh sách chờ người thật đọc.

## Đầu ra

1. **Bảng lỗi**: `key/nút · tuyến · loại (giọng | kiến thức | nhịp | lặp | độ dài | luật truyện) · bằng chứng · mức chặn`.
   Mức chặn: *chặn* (sai kiến thức, tiếng Hà, tha thứ, lọt nhánh), *nên sửa*, *ghi nhận*.
2. **JSON patch** `key → câu mới` cho lỗi sửa được ngay trong allowlist.
3. **Key còn nghi ngờ**: key · điều chưa chắc · ai xác nhận được.
4. **Việc cần sửa ở đồ thị** (`cond`, thứ tự nút): chuyển writer hoặc STORY-ENGINE, không tự sửa trong patch thoại.

## Giới hạn

- Skill không thay người duyệt. Cảnh có Hà, cảnh nhận lỗi, 1993/1995, câu đùa về trượt môn: người Việt thật đọc lại rồi mới duyệt.
- Tự che tên và tự đoán cho biết ít. Kết quả đáng tin nhất đến từ người chưa đọc kịch bản.
- `check-strings`/`check-content` sạch chỉ chứng tỏ cấu trúc đúng, không chứng tỏ câu hay hay kiến thức đúng.
