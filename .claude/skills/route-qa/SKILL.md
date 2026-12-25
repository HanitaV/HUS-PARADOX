---
name: route-qa
description: Dùng khi nội dung, điều kiện, khóa D1/D2, save hoặc bộ chạy truyện của HUS PARADOX vừa đổi, khi một tuyến không tới được kết, thoại lọt nhánh, hoặc trước khi tuyên bố sáu tuyến chạy được.
---

# Kiểm thử sáu tuyến

> Skill **tự soạn** của dự án HUS: PARADOX.

Câu hỏi: người chơi có đi hết được A1, A2, B1, B2, C1, C2 không, và có tuyến nào thấy thứ của tuyến khác không?

## Khi nào nạp / không nạp

- **Nạp:** đổi `content/story/**`, `content/rooms/**`, `src/story/**`, `src/save/**`; trước khi báo "xong".
- **Không nạp:** soát câu chữ → `table-read-continuity`. Cân bằng combat → `tag-balance`.

## Đầu vào cần có

`docs/CONTRACT.md` §6 · `src/contract/content.ts` (`SCOPES_OF_ROUTE`, `BOSS_ORDER`, `FINAL_GIMMICK`) · phạm vi vừa đổi.

## Lệnh

```bash
npx tsx tools/check-content.ts                    # đồ thị, tham chiếu, luật truyện
npx tsx tools/trace-routes.ts                     # đủ sáu tuyến + các phép dò
npx tsx tools/trace-routes.ts --route B2 --json
npx tsx tools/check-strings.ts
npx vitest run tests/story
```

Đã đối chiếu mã ngày 24/12/2026. Công cụ còn đang đổi: đọc chú thích đầu tệp trong `tools/` nếu cờ bị từ chối.

## Quy trình

1. Chạy `check-content` trước. Đồ thị gãy thì trace chỉ báo lại cùng một lỗi.
2. Chạy trace cả sáu tuyến. Với từng tuyến, đối chiếu D1, D2, kết, ba trùm đúng thứ tự, trận cuối đúng gimmick.
3. Đọc các phép dò có sẵn trong trace:

   | Phép dò | Chứng minh |
   |---|---|
   | `lose-each-room-once` | Thua mỗi phòng một lần: D1/D2, chứng cứ, quyền, nhật ký, đồng đội giữ nguyên; `runUpgrades` mất |
   | `save-around-d1-d2` | Lưu/tải trước và sau D1, D2 đều đi tiếp; bản sao trước D2 tới được tuyến anh em; ô gốc không đổi |
   | `illegal-lock` | Khóa khác giá trị hoặc khác nhánh bị từ chối |

4. **Bỏ từng đồng đội.** Trace không tự báo riêng phần này. Mỗi tuyến cần chạy năm cấu hình:
   không rủ ai · thiếu Quang · thiếu Linh · thiếu Sơn · đủ ba. Tổng 30 lượt. Viết test trong `tests/story`
   (vùng của STORY-ENGINE) hoặc chơi tay; chưa làm thì ghi "chưa kiểm".
5. **Thoại lọt nhánh.** Ở tuyến X chỉ có scope trong `SCOPES_OF_ROUTE[X]`. Xuất từng tuyến bằng
   `npx tsx tools/export-keys.ts --route X`, tìm tiền tố scope lạ. Lọt nhánh **về nghĩa** (nhắc chuyện tuyến khác bằng key đúng scope) thì máy không thấy: chuyển `table-read-continuity`.
6. So kết quả với lần chạy trước. Lỗi mới do thay đổi này thì sửa; lỗi có sẵn thì ghi riêng.

## Luật CONTRACT §6 cần có bằng chứng

- [ ] Sáu cặp D1/D2 hợp lệ; khóa lần hai với giá trị khác thì lỗi.
- [ ] Rẽ lại chỉ bằng bản sao **trước** ngã rẽ hoặc lượt mới. Chết không mở lại D1.
- [ ] Không `next` sang scope ngoài chuỗi, trừ qua `lock`.
- [ ] Tới `ending` không cần đồng đội tùy chọn, không cần nút `optional`.
- [ ] `ev.two_clocks` đạt trước `lock D2`; `ev.msg_from_an` và `ev.ha_left_by_choice` ở mức `confirmed` trước trận `final`.
- [ ] Ba trùm đúng `BOSS_ORDER`, trận ba `tier: final` đúng `FINAL_GIMMICK`, rồi hai phòng `boss.tcc` `tier: summit` đúng `SUMMIT_PHASES`. Không có menu chọn kết.
- [ ] Save chỉ có ID, biến, trạng thái; save phiên bản cũ nâng cấp được hoặc báo lỗi có mã.

## Đọc kết quả cho đúng

- `E_ROUTE_NO_ENDING` ở cả sáu tuyến thường có **một** nguyên nhân: scope chưa viết hoặc `next` trỏ nút chưa có. Sửa tham chiếu gãy trước.
- Hàng trăm dòng "no path from here to an ending" là hậu quả. Tìm nút xa nhất còn đi tới được.
- "note: sim not present…" nghĩa là combat **chưa được kiểm**, không phải đã đạt.
- Trace dùng kết quả phòng giả định. Nó không chứng minh phòng thắng được bằng tay.
- Số phút trong trace là ước lượng từ số giây giả định mỗi bước. Không dẫn như thời lượng chơi đo được.
- Test trên fixture đạt không có nghĩa nội dung thật đạt; xem riêng `real-content.test.ts`.

## Mở mục trong sổ nghi vấn

Dùng cho điều chưa kiểm được hoặc cần người quyết. Bản khởi tạo là Phụ lục B của đề bài (U01–U15); tệp sổ đang dùng do Điều phối chỉ định.
Bug tái hiện được thì báo chủ vùng, không cất vào sổ.

```text
ID: U<nn> · mức A (trước công bố) / B (trước khóa thiết kế) / C (trước khi dùng công cụ)
Phạm vi: tuyến, nút, tệp
Điểm chưa chắc và căn cứ (lệnh + dòng kết quả):
Hậu quả nếu sai:
Cách xử lý · người kiểm · phương án tạm:
```

## Ví dụ

- **CHƯA ĐẠT:** "Đã kiểm sáu tuyến, ổn hết." (không lệnh, không nói phần chưa thử)
- **ĐẠT:** "`trace-routes`: A1, A2 tới kết; B1 lỗi E_NO_PATH từ `pro.start`. `b1` chưa có nội dung. B2, C1, C2 như B1.
  Bỏ từng đồng đội: chưa kiểm. Combat: chưa kiểm vì sim chưa có."

## Checklist và đầu ra

- [ ] Có kết quả thật của từng lệnh, kèm ngày/commit.
- [ ] Bảng sáu tuyến × (tới kết · ba phép dò · năm cấu hình đồng đội · lọt nhánh): đạt / hỏng / chưa kiểm.
- [ ] Lỗi mới tách khỏi lỗi có sẵn; mỗi lỗi có nút, tệp, chủ vùng.
- [ ] Danh sách mục cần mở trong sổ nghi vấn.

## Giới hạn

Trace đi đường ngắn và chọn tự động. Người chơi lạc, hiểu nhầm hay bỏ dở chỉ thấy được khi playtest.
