---
name: loop-narrative
description: Dùng khi viết hoặc sửa thứ người chơi gặp lại sau khi gục trong HUS PARADOX (thoại tỉnh dậy, chi tiết HAMIC, đồng đội, sổ manh mối), khi thoại lặp, khi có người nhớ vòng trước mà không nên nhớ, khi cờ hoặc đồ giữ/mất sai qua vòng, hoặc khi chết thấy như bị phạt.
---

# Viết cho vòng lặp thời gian

> Skill **tự soạn** của dự án HUS: PARADOX.

Gục thì bản dựng chiếu lại từ 23:59 và An tỉnh ở HAMIC. Vòng lặp chỉ đáng có khi mỗi lần quay lại, **người chơi biết thêm** hoặc **căn phòng khác đi**.

## Khi nào nạp / không nạp

- **Nạp:** `loop.*`, các cảnh `*.gap_lai`, `onLose`, `content/meta/clues.json`, câu có điều kiện `$deaths`, `$roomDeaths`, `seen`.
- **Không nạp:** giọng và xưng hô của câu → `vi-dialogue-editor`. Soát cả tuyến trước duyệt → `table-read-continuity`.
  Bố cục khu đổi theo seed → `zone-level-design`. Save, khóa D1/D2 → `route-qa`.

## Đầu vào cần có

1. Bible §4 (hai đồng hồ, bảng ai biết gì) và §11 (giữ gì, mất gì).
2. Chuỗi hiện có: `locales/vi/content/loop.json`, `clues.json`, thoại `gap_lai` của scope.
3. Chứng cứ có thể đã đạt ở điểm quay về.

## Giữ và mất qua vòng

| Giữ | Mất | Không bao giờ bị đụng |
|---|---|---|
| Chứng cứ, cờ truyện, sổ manh mối | Nâng cấp của lượt (`runUpgrades`) | Lựa chọn D1/D2 |
| Người đã rủ | Dụng cụ của lượt | Quyền dùng bản ghi (`permissions`) |
| Lối tắt đã mở (`ZoneEntry.shortcuts`) | Bố cục khu, ô đã dọn, kệ đã mở | Kết đã xem |
| Mở khóa ở HAMIC | Đồ nằm dưới đất | |
| Trang nháp, theo tỷ lệ của mức khó | Phần trang nháp còn lại | |

- Cảnh truyện đã xem không bắt xem lại: cửa điểm mốc đã xong thì đi qua ngay.
- Muốn thêm thứ được giữ hoặc bị mất thì sửa bible trước, không lặng lẽ đổi trong một cảnh.

## Ai nhớ, ai không

| Ai | Nhớ vòng trước? | Thể hiện bằng |
|---|---|---|
| An | có | tay làm trước khi nghĩ, bỏ qua bước hỏi đường |
| Máy thu băng chạy pin | có, nó nằm ngoài đồng hồ tường | số đếm, đoạn băng cũ, vạch chì trên vỏ máy |
| Người An **đã nói thật** | có, từ lúc được nói | nhắc đúng điều An kể, không hơn |
| Quang, Linh, Sơn và mọi người khác trong bản dựng | không | thấy An lạ, đoán sai, đùa |
| Thư | không nhớ; **đọc dấu vết** trên sổ và máy thu | chỉ vào vật: mép giấy, nét chì |
| PARADOX | không dùng như một nhân vật "nhớ" | thông báo máy, không châm chọc |
| Hà | ở ngoài bản dựng, thời gian chạy bình thường | tin nhắn mới, việc Hà tự làm |

Phép thử một câu: *người này lấy thông tin ấy từ đâu?* Trả lời được bằng một vật hoặc một lần An kể thì giữ. Không thì sửa.

## Quy trình

1. **Liệt kê điểm quay về** của scope và số lần chết hay gặp: 1, 2, 3, 5, 8, nhiều hơn.
2. **Xếp ứng viên từ cụ thể tới chung**, đúng thứ tự `cases` của nút `branch`:
   1. vừa đạt chứng cứ quan trọng, chưa `seen`;
   2. kẹt một phòng (`$roomDeaths` ≥ 3), chưa `seen`: một mẹo **bằng lời nhân vật**;
   3. đúng đồng đội đang đi (`$companion`), chưa `seen`;
   4. câu theo thứ tự lần chết, chưa `seen`;
   5. `else`: im hoặc một hành động câm. Luôn có.
3. **Mỗi lần một thay đổi.** Một câu, hoặc một vật đổi chỗ. Không cả hai cùng lúc.
4. **Viết ngắn.** Cảnh `gap_lai` viết tay: tối đa ba nút chữ. Vừa thua xong không ai muốn đọc.
5. **Đọc nối tiếp các lần 1 → 8** như một cảnh liền. An phải đi từ ngạc nhiên, tới sửa vặt, tới thuộc đường, tới ngồi yên.
6. **Kiểm rò rỉ** theo bảng "ai biết gì". Trước khi `ev.msg_from_an` đạt `confirmed`, tin 00:03 vẫn là tin lạ trong lời mọi người.

Khuôn `branch` thật đang dùng (`a.gap_lai.01`, rút gọn):

```json
{ "type": "branch", "cases": [
  { "cond": { "not": { "seen": "a.gap_lai.02" } }, "next": "a.gap_lai.02" },
  { "cond": { "all": [ { "gte": ["$roomDeaths", 3] }, { "not": { "seen": "a.gap_lai.18" } } ] }, "next": "a.gap_lai.18" }
], "else": "a.gap_lai.24" }
```

`a.gap_lai.24` là một `beat` 900 ms rồi `resume`: hết lời thì im, không phát lại câu cũ.

## Máy chọn `loop.*` thế nào

`src/app/loop.ts` (`takeLoopLines`) lấy mỗi vòng **tối đa một dòng mỗi nhóm**: tỉnh dậy, HAMIC, máy thu, đồng đội đang đi. Dòng đã hiện thì không chọn lại; riêng tỉnh dậy hết dòng mới thì lấy dòng lâu chưa nghe nhất.

- Hệ quả 1: **mỗi dòng phải đứng một mình được**. Không viết `.02` như câu đáp của `.01`: hai dòng hiện ở hai vòng khác nhau.
- Hệ quả 2: nhóm `wake.v<n>` chỉ được xét từ vòng n tới trước mốc kế (1, 2, 3, 5, 8, 13). Nhóm nhiều dòng hơn số vòng thì dòng thừa không bao giờ hiện:
  theo mã lúc soạn, `v1.02`, `v1.03`, `v2.02`, `v13.02` rơi vào trường hợp này.
- Bốn dòng của một vòng hiện liền nhau: đọc thử cả bốn, đừng để hai dòng cùng nói "lại nữa rồi".

## Chi tiết HAMIC đổi mỗi vòng

- Vật thường ngày lệch đi **một chút**, nhìn thấy được: "Hộp phấn mở nắp. Lần trước nó đóng."
- Không đổi thứ có nghĩa cốt truyện một cách ngẫu nhiên. Đồng hồ tường **luôn** 23:59. Dòng trống luôn trống.
- Ghế trống không được gợi rằng Hà gặp chuyện: Hà đang sống và đang làm việc của mình ở ngoài.
- Chi tiết mở đường cho cảnh sau thì tốt hơn chi tiết chỉ để lạ.

## Sổ manh mối không lộ đáp án

Ba mức chữ, ba việc khác nhau:

| Mức | Được nói | Không được nói |
|---|---|---|
| `hint` (chưa biết) | **nên tìm ở đâu**, nên làm động tác gì | dữ kiện, người gây ra, kết luận |
| `inferred` (đang ngờ) | điều An đang nghĩ, còn lảng | câu chắc chắn |
| `confirmed` | điều người chơi **đã tự xác nhận** | bài học, chủ đề |

- Tiêu đề hiện từ đầu nên cũng là chỗ lộ. "Tin lạ" đạt. "Tin An tự gửi" hỏng.
- Dây nối chỉ hiện khi cả hai đầu ít nhất "đang ngờ". Đừng dùng chữ để nói hộ dây.
- Sổ không thay thao tác xác nhận: người chơi vẫn phải tự so hai đồng hồ.

## Ví dụ từ dữ liệu

**Tỉnh dậy**

- **ĐẠT** — `loop.wake.v5.01`: "Tay An tự với sang công tắc đèn trước khi mắt kịp mở." Trí nhớ nằm ở bàn tay, và dòng này đứng một mình được.
- **CHƯA ĐẠT** (tự đặt): "Đây đã là vòng lặp thứ năm. Mình vẫn nhớ tất cả, còn họ thì không." Giảng luật, ai cũng biết rồi.

**Đồng đội**

- **ĐẠT** — Linh: "Cậu bỏ bước hỏi đường rồi. Cậu đi đây bao giờ chưa?" Không nhớ, nhưng nhận ra An lạ, theo đúng kiểu đếm bước của Linh.
- **CHƯA ĐẠT** (tự đặt) — Linh: "Lần trước cậu cũng chết ở chỗ này." Linh không có cách nào biết.
- **CẦN SỬA** — `loop.mate.son.*` cho Sơn nói "tao–mày" ("Mày chỉ, tao đỡ."). Theo `voices.json` và `xung-ho.md`, cặp An ↔ Sơn là tớ–cậu;
  "tao–mày" là của riêng Quang ↔ Sơn. Tình trạng lúc soạn skill; đọc lại trước khi dẫn.

**Máy thu**

- **ĐẠT** — "Số đếm không quên. Vạch bút chì trên vỏ máy cũng còn." Vật nhớ thay người.
- **CHƯA ĐẠT** (tự đặt): "Máy thu: tiếng Hà gọi An." Không phát lại tiếng Hà ở bất kỳ tuyến nào.

**Sổ manh mối**

- **ĐẠT** — `clue.hours.hint`: "Trước ngã rẽ thứ hai, so các con số chỉ giờ có trong kho." Chỉ việc và chỗ, không nói kết quả so.
- **CHƯA ĐẠT** (tự đặt): "Đồng hồ tường đứng ở 23:59 còn máy pin vẫn chạy." Giải hộ manh mối bắt buộc.

## Không biến vòng lặp thành hình phạt

- Không chế giễu, không đếm số lần thua ở chỗ người chơi không hỏi. Con số nếu có thì thuộc về An ("Mười ba. An gạch một gạch nữa…").
- Không lấy lại điều người chơi đã **hiểu**: chứng cứ không tụt mức.
- Không bắt xem lại, không bắt nói chuyện lại mới được đi.
- Không khóa cảnh hay sau số lần chết. Người chơi giỏi và người chơi chậm đều gặp đủ truyện; chết chỉ đổi **cách kể**.
- Từ lần thứ ba kẹt một phòng, giúp thật: mẹo cụ thể như Thư, "Khoan chạy. Nhìn nó đi hết một lượt đã.", hoặc nhắc rằng đổi mức khó được ở HAMIC.
- Cái chết không bị xem nhẹ, cũng không thành cực hình để câu nước mắt. An mệt, An buộc dây giày, An đi tiếp.

## Lỗi thường gặp

- Dùng `$deaths` = n đúng bằng: người chơi chết hai lần ở chỗ khác sẽ không bao giờ thấy câu. Dùng `seen` để xếp hàng.
- Thiếu `else`, hoặc `else` là một câu nói: tới lần mười sẽ nghe câu ấy mãi.
- Để An thú lỗi ở điểm quay về: câu nặng nhất truyện bị phát lại mỗi lần thua.
- Viết mười câu cùng một ý "lại nữa rồi". Mỗi câu phải khác **việc**, không chỉ khác chữ.
- Quên rằng xưng hô đã đổi thì không quay lại cách cũ sau khi gục.
- Lẫn `$deaths` (tổng) với `$roomDeaths` (liên tiếp ở phòng này) và số vòng của khu (`ZoneEntry.loop`).

## Kiểm

```bash
npx tsx tools/check-content.ts
npx tsx tools/trace-routes.ts                 # có phép dò lose-each-room-once: giữ gì, mất gì
npx tsx tools/check-strings.ts
```

Trace không cho biết câu nào được chọn ở lần chết thứ n. Tự lập bảng 0 → 12 lần chết cho mỗi điểm quay về: `lần · nút được chọn · vì điều kiện nào`.
Không câu nào lặp trong bốn lần liên tiếp. Với `loop.*`, lập bảng theo số vòng 1 → 14. Phần nối vòng lặp vào app còn đang được viết: xem trong game rồi mới nói "đã chạy".

## Checklist

- [ ] Bảng 0 → 12 lần chết đã lập, `else` câm.
- [ ] Mỗi câu trả lời được "người này biết từ đâu".
- [ ] Giữ/mất đúng bảng; D1/D2 không bị nhắc như thứ chọn lại được.
- [ ] Cảnh `gap_lai` ≤ ba nút chữ; mỗi dòng `loop.*` đứng một mình được và có vòng để hiện.
- [ ] `hint` và tiêu đề manh mối không chứa đáp án.
- [ ] Không tiếng Hà, không lời tha thứ, không ám chỉ Hà gặp nạn.
- [ ] Thoại ≤ 90 ký tự một nút.

## Đầu ra

Patch chuỗi/nút, bảng số lần chết, danh sách câu dựa vào trí nhớ của nhân vật kèm nguồn, điều cần người duyệt.

## Giới hạn

Cảm giác "bị phạt" hay "được đón về" chỉ đo được với người chơi thật. Câu đùa sau lần chết thứ năm cần người khác người viết đọc thử.
