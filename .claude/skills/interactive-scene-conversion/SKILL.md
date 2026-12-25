---
name: interactive-scene-conversion
description: Dùng khi một cảnh HUS PARADOX dài toàn thoại hoặc lời kể, khi người chơi chỉ bấm tiếp mà không được làm gì, khi cần chọn kiểu thao tác tay, dựng phòng khám phá, nhiệm vụ phụ hay Easter egg, hoặc khi một thao tác thấy như bấm cho có.
---

# Chuyển cảnh kể thành cảnh chơi

> Skill **tự soạn** của dự án HUS: PARADOX.

Luật gốc (bible §10): điều gì người chơi có thể **tự tìm, tự so, tự mở** thì làm thành phòng, thao tác hoặc vật khám phá.
Thoại chỉ còn để phản ứng với việc người chơi vừa làm. Mở rộng truyện bằng việc làm, không bằng thêm lời.

## Khi nào nạp / không nạp

- **Nạp:** cảnh có chuỗi chữ dài; thêm `interact`, phòng `objective: none`, nhiệm vụ `optional`, Easter egg.
- **Không nạp:** câu đúng chỗ nhưng dở → `subtext-scene-acting`, `vi-dialogue-editor`. Bố cục khu → `zone-level-design`.
  Cảnh cần khung hình và nhịp im → `storyboard-beats`.
- **Để nguyên lời:** lúc sắp chọn D1/D2 (phải nói rõ mất gì), luật chơi mới, quyền dùng bản ghi. Cảnh mẫu "Một dòng ở mép giấy" đã khóa từng chữ.

## Đầu vào cần có

1. Cả cảnh theo thứ tự nút: `content/story/<scope>.json` + `locales/vi/dialogue/<scope>.json`.
2. Việc cảnh phải đổi được: quan hệ, tri thức hay thao tác.
3. Chứng cứ cảnh trao (`effects.evidence`) và mức trước đó.
4. `interactions.<scope>.json` để không lặp một động tác vừa dùng ở cảnh trước.

## Đo trước, đo sau

```bash
node .claude/skills/interactive-scene-conversion/do-tuong-tac.mjs          # mọi scope
node .claude/skills/interactive-scene-conversion/do-tuong-tac.mjs b1       # một scope
```

| Số đo | Ngưỡng | Cách tính |
|---|---|---|
| Tỷ lệ chữ / tương tác | ≤ **7** mỗi scope | (`line` + `narrate`) / (`room` + `interact` + `choice`) |
| Chuỗi chữ liên tiếp | ≤ **12** | đường dài nhất giữa hai lần người chơi được làm gì đó |

Ảnh chụp 24/12/2026: tỷ lệ từ 5,47 (`b2`) tới 7,00 (`c`, sát trần). Ba chuỗi vượt 12: `pro.son.16` (15), `a2.khoa_sau.06` (13), `b1.giay.15` (13).
Script đã tách câu riêng của từng đồng đội, nhưng điều kiện theo cờ vẫn tính là "có thể thấy", nên số in ra là cận trên. Chạy lại trước khi dẫn.

Đạt ngưỡng chưa phải là hay. Một `press` vô nghĩa cũng kéo tỷ lệ xuống.

## Quy trình

1. **Gạch động từ.** Đọc cảnh, gạch mọi việc nhân vật làm với một vật: giữ, xé, đặt, so, rút, che. Đó là ứng viên thao tác.
2. **Chọn việc đổi nghĩa cảnh.** Hỏi: *nếu An không làm việc này thì cảnh có khác không?* Không khác thì để nó là `narrate`.
3. **Chọn kind** theo bảng dưới. Tay người chơi làm đúng động tác của An.
4. **Đặt thao tác trước câu giải thích.** Làm → thấy → mới có người nói. Rồi cắt câu nào kể lại việc vừa làm.
5. **Viết outcome sai.** Mỗi đích sai cho **một** nút phản ứng có thông tin, rồi quay về thao tác. Không phạt, không "thử lại nhé".
6. **Cắt chữ.** Mỗi thao tác thêm vào phải thay được ít nhất hai câu. Không thay được câu nào là đang bấm cho có.
7. **Đo lại**, chạy kiểm, đọc cả cảnh.

## Bảy kind và khi nào dùng

Số lần dùng lúc soạn skill (230 thao tác) cho thấy `hold` đang bị lạm.

| Kind | Động tác thật | Hợp khi | Tránh khi | Đang có |
|---|---|---|---|---|
| `press` | chọn một nút, một món | có 2–5 thứ khác nhau, mỗi thứ cho biết một điều; nút xám kèm lý do | chỉ có một nút | 61 |
| `hold` | giữ khoảng 1,5 s, nhả thì lùi dần | việc **khó buông tay**: rút dây, xóa, tắt đèn, tô chì; `cancellable` khi được đổi ý | mở cửa, lật trang thường | 83 |
| `fold` | kéo mép tới nếp | giấy, bản đồ, thẻ; che hoặc làm hai điểm trùng nhau | vật không gấp được | 5 |
| `align` | trượt cho khớp hai lớp | **so sánh** hai nguồn: hai băng, hai tờ can, bóng và vật | chọn đúng/sai rời rạc | 16 |
| `pair_hold` | giữ → đổi người → giữ tiếp | việc một mình không làm được; cảnh về tin nhau | không có người thứ hai trong cảnh | 6 |
| `place` | đặt một vật vào một trong các chỗ | quyết định *cái này thuộc về đâu*: nhãn, ghế, giấy trả lại | thứ tự hoặc thời điểm mới là điều quan trọng | 58 |
| `stamp` | hạ dấu xuống | cam kết có tên người chịu trách nhiệm | mọi việc nhỏ khác. Giữ cho hiếm | 1 |

- Nghĩa nằm ở động tác. Xóa bản thu là `hold`: phải giữ, và nhả ra được. Đổi thành `press` là mất cảnh.
- Hai thao tác liền nhau trong một cảnh nên khác kind.
- `titleKey` gọi tên việc; `hintKey` nói **động tác**, không nói đáp án: "Giữ mép bên này. Người kia giữ mép bên kia."
- Mọi kind đều dùng được bằng phím, chuột và tay cầm. Đừng thiết kế thứ chỉ chuột làm nổi.

## Phòng khám phá

Phòng `objective: none` với nhiều `interacts`; mỗi cái một `outcome` `look.<ten>` dẫn tới cảnh 1–4 nút rồi quay lại chính phòng đó; một cái có outcome `leave`.

- 4–7 vật. Ít hơn thì làm một `press`. Nhiều hơn thì người chơi quét cho hết như làm bài.
- Cờ `<scope>.look.*` để vật đã xem không lặp lời. Lần hai: im hoặc một hành động câm.
- `leave` thấy được ngay, không bắt xem đủ mới cho đi. Thứ bắt buộc thì đặt trên đường chính, không giấu trong phòng này.
- Ít nhất một vật **làm được**, không chỉ xem được.

**ĐẠT** — `room.a.ban_doc` có bảy chỗ: phích, đèn bàn, quyển vở, sổ mượn, đồng hồ, ô kính, và lối ra. Quyển vở kẹp giấy "5 phút nữa quay lại".
Dời nó thì: "An dời vở lên bàn. Vừa quay đi, nó đã nằm lại trên ghế." Không ai trách, và người chơi đã hiểu.

## Nhiệm vụ phụ

Đủ cả bốn, thiếu một thì nó chỉ là việc vặt:

1. **Đổi cách chơi**: nghe thay vì đánh, chắn thay vì diệt, dẫn thay vì chạy. "Hạ thêm mười con" không tính.
2. **Có người thật cần nó**, và người ấy có thể nói không.
3. **Có hệ quả nhỏ về sau**: một cờ `<scope>.side.*` mà cảnh khác đọc lại.
4. **`optional: true`**, có trong `missions.<scope>.json`; đường chính không đọc cờ của nó để mở lối.

**ĐẠT** — `M-B-09` "Nhịp thở sau cánh cửa": tắt đèn, nghe sáu cánh cửa, tìm cửa Duy đang ngồi, không đánh ai.
**ĐẠT** — `M-C2-07` giữ chỗ cho quyển vở; ở `c2.camoi.24` có cái kẹo dưới ngăn bàn: "Cảm ơn đã giữ chỗ."
**CHƯA ĐẠT** (tự đặt): "Nhặt đủ 10 tờ nháp cho Thư, nhận 50 trang nháp." Không đổi cách chơi, không ai nhớ.

## Easter egg

- Tìm bằng **hành động lạ mà có lý**, không bằng bấm vào điểm sáng: cúi chào lại, ngồi yên, rót cốc thứ ba, đếm bậc lúc đi xuống.
- Có manh mối trước đó. Viết được câu "người chơi có thể nghi vì thấy…".
- Cờ `<scope>.egg.*` và một mục nhật ký. Không khóa kết, không bắt buộc, không dùng giọng hay đồ của Hà.
- Hiểu được khi chưa từng học HUS.

**ĐẠT** — `pro.egg.ban_nhap`: tờ nháp giơ tay như xin hỏi; phòng `room.pro.t1_do` nhận cả outcome `chao` lẫn `win`.
**CHƯA ĐẠT** (tự đặt): bấm vào bức tranh ba lần thì nhận đồ. Không gì gợi ý, không gì để hiểu.

## Ví dụ chuyển cảnh

**Trước** (tự đặt, kiểu kể):

> **Kiên** — Đồng hồ treo tường đứng ở 23:59 rồi, còn máy thu chạy pin thì vẫn đếm.
> **An** — Nghĩa là hai cái chạy theo hai giờ khác nhau.

**Sau** (rút từ `b.haibang`):

1. `align` `ix.b.hai_bang`: kéo băng dưới tới khi hai thứ tiếng rời nhau.
2. `narrate` số đếm máy thu tăng; đồng hồ tường chỉ lên cót; `beat` 1600 ms; **Kiên** — "Chuông đâu?"
3. `press` `ix.b.so_dong_ho`. Chọn kim: "Kim phút nằm im ở 23:59." rồi quay lại. Chọn số đếm: An vạch phấn, "vừa nhấc tay, số đã nhảy qua vạch."
4. Lúc này mới đặt `ev.two_clocks: confirmed`. Không ai nói ra kết luận.

Vì sao được: hai kind khác nhau, đích sai vẫn cho một dữ kiện, chứng cứ đến **sau** tay người chơi.

## Lỗi thường gặp

- Chèn `hold` "giữ để nghe tiếp" giữa hai câu thoại. Đó là nút bấm tiếp đội lốt.
- Người khác nói luôn đáp án trước khi người chơi kịp thử, hoặc nhắc lại sau khi họ vừa làm xong.
- Mọi đích đều dẫn tới cùng một nút: người chơi nhận ra ngay lần thứ hai.
- `hint` chứa đáp án, hoặc nhãn đích đúng dài và cụ thể hơn hẳn nhãn sai.
- Đặt chứng cứ bắt buộc trong phòng khám phá hoặc nhiệm vụ phụ.
- Outcome khai trong `interactions` nhưng nút `interact` không nhận, hoặc ngược lại.
- Biến việc của Hà thành thao tác của An. Hà tự gạch tên mình, tự lấy băng về.

## Kiểm

```bash
npx tsx tools/check-content.ts        # outcome, tham chiếu, luật truyện
npx tsx tools/trace-routes.ts         # sáu tuyến vẫn tới kết, không cần nút optional
npx tsx tools/check-strings.ts
```

## Checklist

- [ ] Tỷ lệ ≤ 7 và chuỗi ≤ 12 ở scope vừa sửa; ghi số trước và sau.
- [ ] Mỗi thao tác trả lời được "nếu An không làm thì khác gì".
- [ ] Không hai thao tác cùng kind liền nhau nếu không cố ý.
- [ ] Mọi outcome sai có phản ứng riêng và đường quay lại.
- [ ] Đã cắt lời kể lại việc vừa làm.
- [ ] Nhiệm vụ phụ đủ bốn điều; Easter egg có manh mối.
- [ ] Đường chính không đọc `*.side.*`, `*.egg.*` để mở lối.

## Đầu ra

Nút và thao tác mới (JSON), chuỗi mới, bảng `số đo trước → sau`, danh sách câu đã cắt, cờ mới kèm nơi đọc lại.

## Giới hạn

Script đếm nút, không đếm phút, không biết thao tác có vui hay không. Người chơi hiểu động tác trước khi đọc hướng dẫn hay chưa: chỉ playtest trả lời được.
