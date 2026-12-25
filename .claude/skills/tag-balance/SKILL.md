---
name: tag-balance
description: Dùng khi chỉnh hoặc đánh giá đổi người, Assist, Combo Tag, Emergency Tag, năng lượng, máu xám, trần combo, hết giờ, KO cùng tick trong HUS PARADOX, hoặc khi chuẩn bị playtest các cặp đấu.
---

# Cân bằng Tag

> Skill **tự soạn** của dự án HUS: PARADOX.

Câu hỏi gốc: đổi người có phải một **quyết định** không? Nếu luôn nên đổi, hoặc không bao giờ nên đổi, luật đang hỏng.

## Khi nào nạp / không nạp

- **Nạp:** luật chung của đội, chênh lệch giữa các cặp, ca biên, chống kéo giờ, soạn phiếu playtest.
- **Không nạp:** cảm giác của một đòn lẻ → `game-feel-frame-data`. Độ khó phòng Story không liên quan đổi người.

## Đầu vào cần có

1. `content/combat/rules.json`: `energy`, `tag`, `assist`, `grey`, `combo`, `stall`, `duel`, `edgeCases`.
2. Bốn đấu sĩ chơi được: `an`, `quang`, `linh`, `son` trong `fighters.json`.
3. Đề bài §6: Tag hồi 6 giây, Assist 12 giây, trận 120 giây, hạ cả hai là thắng. Mọi số là giả thuyết để playtest.

`content/combat/**` thuộc chủ SIM. Không phải chủ thì chỉ trả đề xuất.

## Bảng luật (ảnh chụp 24/12/2026, đọc lại JSON trước khi dùng)

| Luật | Giá trị | Câu hỏi cân bằng |
|---|---|---|
| Tag thường | hồi 360 tick, vào sân có 12 tick bất tử | Đổi để né có lợi hơn né thường không? |
| Combo Tag | 25 năng lượng, đòn thường phải trúng, kỹ năng chỉ cần chạm | Có cặp nào nối được mà không ai thoát nổi? |
| Emergency Tag | 50 năng lượng, đẩy lùi đối thủ | Có phải lúc nào cũng nên giữ sẵn 50? |
| Ultimate | 75 năng lượng | Có ai bỏ Ultimate để giữ quyền thoát? |
| Năng lượng | đầu trận 25, tối đa 100, dùng chung | Đầu trận đủ Combo Tag, chưa đủ Emergency |
| Assist | hồi 720 tick; người hỗ trợ **bị đánh được** | Gọi sai lúc có bị phạt không? |
| Máu xám | 40% sát thương thành xám, trần 25% máu tối đa | Giấu người dự bị có thành chiến thuật duy nhất? |
| Trần combo | 14 đòn hoặc 300 tick, rồi bật ra và bất tử 45 tick | Có cách lách bộ đếm không? |
| Kéo giờ | 600 tick không chạm nhau: đội dẫn máu mất dần năng lượng, ngừng hồi xám | Đội dẫn có vẫn thắng nhờ chạy? |
| Hết giờ | 120 giây, so tổng tỷ lệ máu, KO tính 0 | Hòa có hiện rõ là hòa? |

Tính nhanh trần sát thương: tổng `combo.scale` mười đòn đầu là 7,27; bốn đòn sau mỗi đòn 0,35 → 14 đòn ≈ **8,67** lần sát thương một đòn
cùng loại, chưa tính nâng cấp hay hiệu ứng ăn mòn. Đấu sĩ 850–1050 máu: đem so để thấy combo có xóa một người từ đầy máu không.

## Ca biên phải thử

Mỗi ca ghi: cấu hình, seed, chuỗi input, kết quả mong đợi theo `rules.json → edgeCases`.

- [ ] Hai người KO cùng tick: đòn của cả hai đều được tính. Cả hai đội hết người → `draw` / `double_ko`.
- [ ] KO đúng tick đồng hồ hết: xét KO trước.
- [ ] Đòn trúng **đúng tick Tag**: Tag xử lý trước, người vào sân có bất tử, đòn trượt.
- [ ] Đòn trúng **trước** một tick: Tag thường bị từ chối, chỉ còn Emergency Tag.
- [ ] Bấm Tag khi dự bị đang Assist trên sân: bị từ chối, có tín hiệu `denied`.
- [ ] Người chính bị hạ khi Assist đang trên sân: người hỗ trợ thành người chính tại chỗ.
- [ ] Combo Tag khi còn đúng 25, đúng 24 năng lượng.
- [ ] Combo chạm 14 đòn qua Tag và phản ứng thuộc tính: bộ đếm có bị đặt lại sai không?
- [ ] Bằng máu tuyệt đối và không ai chạm nhau: cả hai cùng bị luật kéo giờ.
- [ ] Hai đội trùng đội hình; đổi bên trái/phải cho kết quả đối xứng.

## Quy trình

1. Nêu triệu chứng bằng tình huống: "Linh dự bị, Sơn chắn, đối thủ không vào được 20 giây."
2. Xếp loại: luật chung (`rules.json`), một chiêu (`moves.json`), hay một phản ứng (`reactions.json`).
3. Sửa ở phạm vi **hẹp nhất** giải được. Một cặp quá mạnh không phải lý do đổi luật chung.
4. Đổi một nhóm số, chạy `npx vitest run tests/sim`, thêm ca biên vào test nếu chưa có.
5. Cho AI đấu AI chỉ để tìm lỗi thô (kẹt, hòa hàng loạt), không để kết luận cân bằng.
6. Playtest sáu cặp bằng phiếu dưới.

## Phiếu playtest sáu cặp

Sáu cặp từ bốn đấu sĩ: An+Quang · An+Linh · An+Sơn · Quang+Linh · Quang+Sơn · Linh+Sơn.
Mỗi cặp gặp năm cặp kia và chính nó: 21 loại trận. Không đủ người thì ưu tiên trận cùng cặp, rồi các cặp có Sơn (nguy cơ kéo giờ).

```text
Ngày · bản/commit · người ghi:
Người chơi 1 / 2 (kinh nghiệm đối kháng: chưa / ít / quen) · thiết bị nhập:
Đội 1:            Đội 2:            Bên trái là đội:
Kết quả: thắng / hòa · lý do: KO / hết giờ / KO kép · thời gian còn:
Tag thường __ · Combo Tag __ · Emergency __ · Assist __ · Ultimate __
Combo dài nhất: __ đòn, __ % máu · Số lần luật kéo giờ kích hoạt: __
Khoảnh khắc người chơi tự kể lại:
Lúc nào muốn đổi người mà không đổi được, vì sao:
Lúc nào thấy "không làm gì được":
Người quan sát thấy khác với điều người chơi nói:
```

## Ví dụ

- **CHƯA ĐẠT:** "Cặp Linh+Sơn thắng 3/4 trận nên giảm máu Sơn 10%."
- **ĐẠT:** "Linh+Sơn thắng 3/4 trận, quá ít để kết luận. Cả ba lần đối thủ đều không vào được vùng của Linh khi Sơn Assist chắn.
  Thử trước: thời gian chắn của Assist Sơn. Giữ nguyên máu. Cần thêm trận với người khác."

## Checklist

- [ ] Phân biệt số đề xuất, số đo trong sim, số đo với người.
- [ ] Mọi ca biên bị ảnh hưởng đã có test hoặc được ghi là chưa thử.
- [ ] Duel không nhận nâng cấp Story.
- [ ] Không kết luận từ một người chơi hoặc một chiều trái/phải.

## Đầu ra

Bảng thay đổi `trường · cũ → mới · giả thuyết · chứng cứ`, danh sách ca biên đạt/hỏng/chưa thử, phiếu đã điền.

## Giới hạn

Chín đấu sĩ sẽ thành 36 cặp; kết quả của sáu cặp không suy ra được cho phần còn lại. Mất tay cầm và giới hạn đồng phím thuộc lớp app, thử trên máy thật.
