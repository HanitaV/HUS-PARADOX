---
name: difficulty-tuning
description: Dùng khi một mức khó của HUS PARADOX quá dễ, quá khó hoặc chỉ là máu dày hơn, khi hai mức chơi như nhau, khi người chơi chậm kẹt phòng hay chết vì đòn không kịp thấy, khi sửa content/combat/difficulty.json, hoặc trước khi nói một phòng "đã cân bằng".
---

# Chỉnh bốn mức độ khó

> Skill **tự soạn** của dự án HUS: PARADOX.

Mức khó đổi **độ gắt của trận**, không đổi **câu chuyện được kể**. Người chọn Nhẹ nhàng và người chọn Nghịch lý phải kể lại cùng một truyện.

## Khi nào nạp / không nạp

- **Nạp:** `content/combat/difficulty.json`, `src/sim/difficulty.ts`, số máu/báo trước của phòng Story, mức AI trong đấu máy.
- **Không nạp:** một đòn thấy nặng, trễ → `game-feel-frame-data`. Tag, Assist, năng lượng, cặp đấu → `tag-balance`.
  Khu dài, nhảy khó, thiếu chỗ nghỉ → `zone-level-design`. Tín hiệu không thấy, không nghe → `pixel-art-readability`, `procedural-audio`.

`content/combat/**` và `src/sim/**` thuộc chủ SIM (`docs/CONTRACT.md` §2). Không phải chủ thì trả đề xuất, không ghi tệp.

## Đầu vào cần có

1. Bible §12.
2. `difficulty.json` và `src/sim/difficulty.ts` (nơi **duy nhất** áp hệ số).
3. Phòng cụ thể, mức cụ thể, ai chơi. "Game khó quá" chưa đủ để chỉnh.

## Bốn mức

| Mức | Dành cho | Được đổi bằng |
|---|---|---|
| `easy` Nhẹ nhàng | người muốn đọc truyện | ăn đòn nhẹ, báo trước dài, một địch ra đòn mỗi lúc |
| `normal` Vừa sức | mặc định; là **số gốc**, mọi hệ số bằng 1 | chỉnh ở dữ liệu gốc, không chỉnh ở đây |
| `hard` Thử thách | người đã quen | bài mới của trùm sớm hơn, ít nghỉ hơn |
| `paradox` Nghịch lý | mở sau khi xem một kết | như trên, gắt hơn, không bình trà |

Đấu với máy có ba mức AI riêng (`easy`, `normal`, `hard`): chỉ đổi **cách máy chơi**, không đổi máu, không đổi luật.

## Được đổi và không được đổi

| Được đổi | Không được đổi |
|---|---|
| sát thương nhận vào `taken` | thoại, chứng cứ, lựa chọn, sáu kết |
| máu địch/trùm `enemyHp`, `bossHp` | nhiệm vụ phụ, Easter egg |
| báo trước `warn`, cửa sổ đỡ `parryWindow` | bộ chiêu của người chơi, hình học phòng, bố cục khu |
| số địch ra đòn cùng lúc `attackTokens` | điều kiện mở cảnh hoặc kết |
| mật độ địch trong khu `zoneDensity` | lời lẽ: không chế giễu người chọn mức nhẹ |
| bình trà, tỷ lệ trang nháp giữ lại | |
| tham số bài đánh của trùm `params` | |

Đổi mức ở HAMIC đầu mỗi vòng lặp, không giữa khu.

## Ngưỡng công bằng

- **Mọi đòn của địch báo trước ≥ 24 tick (400 ms)** ở mọi mức. `MIN_WARN` trong `difficulty.ts` chặn cứng và có test. Muốn khó hơn thì đổi thứ khác, không hạ số này.
- Đòn chắc chắn trúng phải có `sig.certain` hoặc báo trước. Không dùng RNG ép ăn đòn (CONTRACT §5).
- Không một đòn nào hạ người đầy máu ở `normal`.
- Thua phải kể lại được: "vì mình đỡ đòn không đỡ được". Kể là "tự nhiên chết" thì lỗi ở tín hiệu, không ở hệ số.
- 24 tick là ngưỡng trên giấy. Bàn phím, màn hình và trình duyệt cộng thêm trễ mà sim không thấy.

## Khó bằng cách chơi, không nhân máu

Thứ tự ưu tiên khi muốn mức cao gắt hơn:

1. **Bài mới**: `params.<trùm>.extra: 1` cho thấy bài pha 2 sớm; thêm bản sao, thêm loạt.
2. **Ít chỗ nghỉ**: `rest`, `rest2`, `attackTokens`.
3. **Ít thời gian đọc**: `warn`, vẫn trên ngưỡng.
4. **Sai thì đắt**: `taken`, bình trà, trang nháp giữ lại.
5. **Máu**: cuối cùng, và ít. Hiện `paradox` chỉ thêm 20% máu địch, 10% máu trùm. Trận dài thêm mà không có câu hỏi mới là phạt thời gian.

Với `easy` thì ngược lại: giảm `taken` và nới `warn` trước. Đừng cắt mất cơ chế của trùm: người chơi mức nhẹ vẫn phải gặp đúng câu hỏi ấy.

## Đo bằng bot

```bash
npx vitest run tests/sim/difficulty.test.ts --disable-console-intercept
```

Test in bảng 4 mức × 3 phòng × 8 seed cho hai bot, và kiểm An một mình qua được mọi phòng truyện ở `easy`, `normal`. Mất khoảng một phút.

| Bot | Là ai | Dùng để hỏi |
|---|---|---|
| giỏi (`good`) | thấy ngay, biết đỡ | phòng có **thắng được** không? Bot giỏi kẹt là lỗi, không phải khó |
| chậm (`slow`) | thấy địch muộn 16 tick, không đỡ | người mới có **sống nổi** không? |

Kết quả thật lần chạy 24/12/2026 (tỷ lệ thắng, thời gian trung bình):

| Phòng · bot | easy | normal | hard | paradox |
|---|---|---|---|---|
| `room.a.kho_diem` · giỏi | 100% 13s | 100% 14s | 100% 17s | 100% 17s |
| `room.a1.xs_xe_sach` · giỏi | 100% 38s | 100% 47s | 100% 51s | 75% 52s |
| `room.a1.xs_xe_sach` · chậm | 100% 38s | 100% 47s | 100% 51s | 50% 50s |
| `room.b1.xs_cuoi` · giỏi | 100% 88s | 100% 123s | 100% 133s | 63% 142s |
| `room.b1.xs_cuoi` · chậm | 100% 94s | 75% 128s | 38% 127s | 0% 109s |

Đọc bảng:

- Đường chậm phải dốc dần: 100 → 75 → 38 → 0 là hình dạng muốn có ở trùm cuối. Test chặn: bot chậm ≥ 90% ở `easy` (cả ba phòng); riêng trùm cuối ≥ 50% ở `normal`, ≤ 50% ở `hard`, < 25% ở `paradox`.
- Phòng thường gần như phẳng (`kho_diem` 100% cả bốn mức): mức khó chưa đổi được cách chơi ở đó. Đây là điều cần xem, chưa hẳn là lỗi.
- 8 seed thì mỗi seed là 12,5%. Chênh 75% với 63% là **một** trận. Muốn so hai phương án thì tăng seed.
- Bot không hoảng, không mỏi tay, không học. Bot thắng không có nghĩa người thắng.

## Quy trình

1. **Ghi triệu chứng**: phòng, mức, ai chơi, chết vì đòn nào.
2. **Tách nguyên nhân**: không thấy (tín hiệu), không kịp (báo trước), không biết làm gì (dạy luật), hay biết mà không đủ sức (số).
   Chỉ hai cái giữa và cuối mới có thể là việc của skill này.
3. **Chọn chỗ sửa hẹp nhất**: một trùm (`params`) → một mức (`levels`) → số gốc. Sửa số gốc là đổi cả bốn mức.
4. **Đổi một nhóm số**, chép bảng trước/sau.
5. **Đo lại** cả bốn mức, hai bot. Sửa `hard` mà `normal` đổi kết quả là sửa nhầm chỗ.
6. **Ghi nhãn chứng cứ** như dưới.

## Ghi "giả thuyết chờ playtest"

Mọi số trong `difficulty.json` là giả thuyết cho tới khi người thật chơi. Mẫu ghi (số trong mẫu là minh họa):

```text
GIẢ THUYẾT CHỜ PLAYTEST
Trường: levels.hard.params.boss.ds.rest   72 → 64
Vì sao: bot chậm thắng 6/8 ở hard, gần bằng normal 7/8
Mong thấy: người đã qua normal thua 1–3 lần rồi thắng, kể được vì sao thua
Đo trong sim: <lệnh, seed, ngày, trước → sau>
Đo với người: chưa có
Bỏ giả thuyết khi: người chơi nói "đợi mãi không có lúc đánh"
```

| Có gì trong tay | Được viết | Không được viết |
|---|---|---|
| Số trên giấy | "đề xuất" | "đã cân bằng" |
| Bảng bot | "đo trong sim, 8 seed" | "người mới qua được" |
| Vài người chơi | "3 người, bàn phím, …" | "người chơi thấy vừa" |

## Ví dụ

- **CHƯA ĐẠT** (tự đặt): "Paradox dễ quá, tăng `bossHp` lên 2,0." Trận dài gấp đôi, câu hỏi vẫn thế.
- **ĐẠT** — dữ liệu hiện có: `paradox` cho `boss.xs` `copies: 4`, `maxVolleys: 4`, `rest2: 50`, trong khi máu trùm chỉ ×1,1. Người chơi phải tìm bản gốc giữa nhiều bản hơn.
- **CHƯA ĐẠT** (tự đặt): hạ `warn` của `paradox` xuống 0,5 rồi thấy "không khác mấy". Đòn vốn 30 tick đã bị chặn ở 24; phần còn lại của hệ số không có tác dụng.
- **CHƯA ĐẠT** (tự đặt): mô tả mức `easy` là "dành cho người chơi kém". Dùng mục đích: muốn đọc truyện.

## Lỗi thường gặp

- Đặt hệ số khác 1 cho `normal`: test hỏng, và mất mốc so sánh.
- Rải `if (difficulty === …)` trong sim, truyện hoặc UI. Hệ số chỉ áp ở `withDifficulty`.
- Giấu cảnh, nhật ký hay kết sau mức khó.
- Tăng `parryWindow` để chữa tín hiệu kém.
- Kết luận từ một phòng, một seed, hoặc từ chính người viết.
- Quên khu rộng: `zoneDensity` và `loopScale` nhân chồng lên nhau khi người chơi đã qua nhiều vòng.

## Checklist

- [ ] Một giả thuyết, một nhóm số, có bảng trước/sau.
- [ ] `normal` vẫn toàn hệ số 1; `MIN_WARN` không bị đụng.
- [ ] Bot giỏi thắng được cả bốn mức; bot chậm ≥ 90% ở `easy`.
- [ ] An một mình qua được mọi phòng ở `easy` và `normal`.
- [ ] Mức cao có câu hỏi mới, không chỉ nhiều máu hơn.
- [ ] Không chữ nào chê người chọn mức nhẹ; không nội dung nào bị khóa.
- [ ] Đã gắn nhãn "giả thuyết chờ playtest" và điều kiện bỏ giả thuyết.

## Đầu ra

Bảng `trường · cũ → mới · giả thuyết · mức chứng cứ`, bảng bot trước/sau, câu hỏi cho buổi playtest kế.

## Giới hạn

Sim đo được thắng/thua và thời gian, không đo được bực hay hứng. Độ trễ tay và màn hình thật nằm ngoài sim.
