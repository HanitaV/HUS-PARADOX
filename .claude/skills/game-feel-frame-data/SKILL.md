---
name: game-feel-frame-data
description: Dùng khi đòn đánh, né, đỡ hoặc parry trong HUS PARADOX cho cảm giác nặng, trễ, hụt, quá dễ hay quá khó, hoặc khi cần đọc và chỉnh frame data trong content/combat/*.json.
---

# Game feel và frame data

> Skill **tự soạn** của dự án HUS: PARADOX.

Nguyên tắc: mỗi lần đổi **một nhóm số** cho **một giả thuyết**, rồi thử lại. Số trong JSON là đề xuất cho tới khi có số đo.

## Khi nào nạp / không nạp

- **Nạp:** chỉnh startup, active, recovery, hitstop, hitstun, né, parry, cancel, telegraph của một đòn.
- **Không nạp:** cân bằng cặp, năng lượng, Tag → `tag-balance`. Hình khó đọc → `pixel-art-readability`.
  Lỗi hành vi sai so với dữ liệu là bug, không phải chuyện chỉnh số: tìm nguyên nhân trong `src/sim`.

## Đầu vào cần có

1. ID chiêu (`move.<ai>.<chiêu>`) và tình huống cụ thể: ai đánh ai, đứng xa bao nhiêu, dưới đất hay trên không.
2. Một câu mô tả cảm giác hiện tại và một câu mô tả cảm giác muốn có.
3. `content/combat/rules.json`, mục chiêu trong `moves.json` (hoặc `boss_*.json`, `enemies_ext.json`).

Vùng `content/combat/**` thuộc chủ SIM (`docs/CONTRACT.md` §2). Không phải chủ thì trả đề xuất, không ghi tệp.

## Vòng đời đòn đánh, 60 tick/giây

1 tick ≈ 16,7 ms.

| Pha | Trường | Người chơi thấy |
|---|---|---|
| Lấy đà | `startup`: số tick **trước** tick active đầu tiên | Độ trễ của nút; với địch là thời gian để đọc đòn |
| Trúng được | `active`, `hits[].at/len/box` | Đòn "dính" hay "hụt oan" |
| Thu đòn | `recovery` | Cái giá khi đánh hụt |
| Nối đòn | `cancel`, `rules.cancel`, `input.buffer` | Mượt hay khựng |

- **Hitstop** (`hits[].hitstop`): cả sim khựng lại khi trúng, tạo sức nặng. Đồng hồ trận và hồi Tag/Assist vẫn chạy trong hitstop.
- **Hitstun** (`hits[].hitstun`): nạn nhân mất điều khiển. Giảm dần theo số đòn (`combo.stunDecay`), có sàn `combo.minStun`.
- **Parry**: đòn chạm khi `guardAge <= guard.parryWindow` và đòn không `unblockable`. Parry xét trước hướng mặt, nên đỡ quay lưng vẫn parry được.
- **Né**: bất tử trong khoảng `dodge.invFrom`–`invTo`; né hoàn hảo tính theo `dodge.perfect`.
- **Thế đỡ**: `hits[].poise` trừ vào `guard.poise`; cạn thì vỡ đỡ `breakStun` tick.

### Tính nhanh trước khi chỉnh

- Tổng chiêu = `startup + active + recovery`.
- Lợi thế khi trúng ở tick active đầu, không cancel ≈ `hitstun − (active − 1 + recovery)`. Lệch ±1 do thứ tự xử lý trong tick: xác nhận bằng test.
- Ví dụ `move.an.attack` lúc soạn skill: 5/3/9, hitstun 16 → tổng 17 tick (~283 ms), lợi thế ≈ +5.
- Cửa sổ parry 7 tick ≈ 117 ms.

Số ở đây chỉ là ảnh chụp ngày 24/12/2026. Luôn đọc lại JSON.

## Chỉnh theo triệu chứng

| Người chơi nói | Thử trước | Đừng thử trước |
|---|---|---|
| "Bấm mà không ra" | `input.buffer`, `cancel` | tăng sát thương |
| "Đánh như gió" | `hitstop` +1–2, `kb` | rung màn hình (người chơi có thể đã tắt) |
| "Hụt oan" | `box`, `active` | giảm `startup` |
| "Không kịp né địch" | `startup` hoặc telegraph của **địch** | tăng i-frame của người chơi cho mọi đòn |
| "Parry hên xui" | tín hiệu `sig.parryable`, rồi mới tới `parryWindow` | tăng thật rộng cửa sổ |
| "Bị đánh chết đứng" | `hitstun`, `stunDecay`, `enemy.attackTokens` | tăng máu |

## Quy trình

1. Ghi giả thuyết: "Đòn 3 của Quang nhẹ vì hitstop bằng đòn 1; tăng thì nghe nặng hơn mà không khóa combo."
2. Chép số cũ vào bảng trước/sau.
3. Sửa JSON. Không sửa code để đổi một con số; nếu số nằm cứng trong code (như hitstop khi parry), báo chủ SIM.
4. Chạy, đọc kết quả thật:
   ```bash
   npx vitest run tests/sim
   npx tsx tools/check-content.ts
   ```
   Lúc soạn skill, `tests/sim` chưa có tệp test: "No test files found" **không** phải là đạt.
5. Test replay lệch hash sau khi đổi số là điều dự kiến. Chỉ cập nhật bản ghi mẫu khi lệch đúng do số vừa đổi.
6. Chơi thử cùng tình huống ít nhất mười lần. Không chơi được thì ghi "chưa thử tay".

## Số đề xuất và số đo

| Loại | Được gọi là | Cần kèm |
|---|---|---|
| Số trong JSON, tính trên giấy | đề xuất / giả thuyết | lý do |
| Kết quả chạy sim | đo trong sim | lệnh, seed, commit hoặc ngày |
| Phản hồi người chơi | đo với người | số người, thiết bị nhập, cách hỏi |

Không viết "đã cân bằng", "cảm giác tốt" khi mới có loại một.

## Ví dụ

- **CHƯA ĐẠT:** "Tăng parryWindow từ 7 lên 14 cho dễ. Đã cân bằng."
- **ĐẠT:** "Đề xuất `guard.parryWindow` 7 → 9 (117 → 150 ms). Giả thuyết: người mới bấm sớm, không phải bấm muộn.
  Chưa thử tay. Nếu người thử vẫn trượt vì không thấy tín hiệu thì trả về 7 và sửa telegraph."

## Checklist

- [ ] Một giả thuyết, một nhóm số, có bảng trước/sau.
- [ ] Mọi đòn địch sẽ trúng vẫn có tín hiệu đủ sớm; không dùng RNG ép chịu đòn.
- [ ] Không mang nâng cấp Story sang duel.
- [ ] Đã chạy test, dán kết quả thật; phân biệt đề xuất với số đo.

## Đầu ra

Bảng `tệp · đường dẫn trường · cũ → mới · lý do · mức chứng cứ`, kèm kết quả lệnh và câu hỏi cho buổi playtest kế.

## Giới hạn

Sim không cho biết đòn có "đã tay" không. Cảm giác phải do người cầm phím hoặc tay cầm xác nhận, trên thiết bị ghi rõ cấu hình.
