# Nâng cấp cốt truyện: bài học, hi sinh, nhân vật, cú lật, kịch tính

Đề xuất, **chưa sửa nội dung game**. Mã nút lấy theo bản chụp `content/story` tối 24/12/2026; ba người khác đang sửa song song nên phải đối chiếu mã trước khi làm.
Ký hiệu: `[có sẵn]` làm được bằng JSON và chữ, không cần mã. `[mã Mx]` cần lập trình, xem bảng ở mục 7.3. Cảnh mới đặt tên cảnh mới (`a1.dungkhi`, `a1.mat`, `a1.hetbang`…) để không đụng số nút cũ. Lời thoại trong tài liệu là bản nháp, còn phải qua biên tập.

## 1. Chẩn đoán

Câu chữ từng cảnh tiết chế và có nghề. Vấn đề nằm ở khung: người chơi gần như không thể làm sai, không thể mất gì, và biết đáp án của bí ẩn chính ngay từ mở đầu.

**Bài học: có, nhưng chưa được chơi**
- Có sẵn: chủ đề "khoảng trống do người khác để lại không phải lỗi cần điền", lặp ở dòng trống của Lộc, phiếu trắng (`c2.phieu`), ô 00:03 (`c2.lich.47`).
- Thiếu: người chơi hiếm khi trả giá để giữ khoảng trống ấy. Chọn sai thì nút dội về chỗ cũ: `a1.ngan.46`, `c1.tranhap.34`, `c1.tubuoc.29`, `c2.ket.05`, `b1.giay.42`. Thử hết các nút là qua.
- Hệ quả: bài học thành câu đố có đáp án đúng. Sáu tuyến minh họa cùng một điều, chưa phải sáu câu trả lời.

**Hi sinh: có nêu giá, chưa bắt trả**
- Có sẵn: tờ can cháy (`a.phoi_can`), mất suất diễn (`b1.ket.03`), hủy ra mắt (`c1.ket.10`), rời quản trị (`c2.ket.11`).
- Thiếu: giá phần lớn được kể trong đoạn kết, sau khi hết chơi. Sổ, đội, nâng cấp, màn HAMIC không đổi gì.
- `b1.anten.16` để pin máy thu tự cạn. Đây là mất mát lớn nhất tuyến B1 và không ai làm ra nó.
- Vòng lặp giữ lại gần hết mọi thứ quan trọng, nên người chơi học được rằng ở đây không gì mất hẳn.

**Phát triển nhân vật: An có, đồng đội gần như không**
- Có sẵn: An từ "điện thoại nhảy giờ" (`pro.nua.19`) tới "Tớ viết" (`c1.thang.30`). Yến với người ngồi cuối (`c1.tubuoc.03–17`) là cung trọn vẹn nhất game.
- Lỗi của An bị ép: `pro.mic.07` chỉ có một nút sáng. Người chơi không chọn nên khó thấy đó là lỗi của mình.
- Lỗi do người chơi làm mà có hậu quả lâu dài chỉ có một: tẩy vệt mờ `a2.ghep.14`, trả giá ở `a2.khoa_sau.14`. Đó là mẫu tốt nhất để nhân ra.
- Quang, Linh, Sơn: 63 lượt lời ở mở đầu, sau đó mỗi scope 3–18 lượt, phần lớn là ba bản của cùng một ý. Không ai trong ba người đổi khác.
- Người quanh An sửa sai quá nhanh: Tín bỏ bảng trong một cảnh (`a.diem.17–18`), Chi đã gạch phiếu trước khi ta gặp (`a.ky.07`).

**Plot twist: chưa có**
- Cú lộ "người gửi là An" không bất ngờ: `pro.nua.14` đã ghi "Người gửi: An". Sáu cảnh lộ tin chỉ xác nhận điều đã thấy.
- Cú lộ "Hà tự rời phòng" mạnh hơn, nhưng cũng được báo trước bằng việc Hà nhắn tin bình thường (`b.tin.11` "Quán xôi. Hết ghế, đang ăn đứng").
- Chưa có gì bắt người chơi nhìn lại việc chính tay mình làm: gục, bật lại, đánh trùm.
- Mầm tốt đang bỏ phí: `ui.story.collapse` "An khởi động lại từ đầu băng", `pro.hub.07–09` "Cứ sập là bạn bật lại ngay à?" – "Tại cái nút nó to", `loop.tape.06` "Vạch bút chì trên vỏ máy cũng còn", `a2.tay.31–32` "Mấy lần rồi?" – "Tớ không đếm".

**Kịch tính: mối nguy đến từ trùm, ít khi từ người**
- Đối đầu thật: `c1.thang.26–32`, `b1.chon.09–14`. Còn lại phần lớn là từ chối lịch sự (`a1.khoa.12`, `a2.phoi.05`, `b2.tach.04`), An chấp nhận ngay.
- Đếm ngược: chỉ `room.c2.vang_giu_cua` có giới hạn giờ. "Pin còn đúng bốn phút" (`b1.song.03`) chỉ là lời nói.
- Không có phản bội hay nghi ngờ nào trong đội.
- Điểm "mất hết" mờ: sau cú lộ 00:03, An thường được giúp ngay ở nút kế.
- Quãng lặng sau trùm cuối có ở cả sáu tuyến và viết tốt. Giữ.

**Kết luận.** Không cần viết lại. Cần ba thứ: một việc sai người chơi tự tay chọn, một cú lật đổi nghĩa nút khởi động lại, mỗi tuyến một thứ mất thật.

## 2. Bài học

**Luận đề:** *Sửa một việc sai không phải là làm cho nó như chưa từng xảy ra; là chịu mất thứ mình đang giữ để người bị mình làm sai được quyền quyết định.*

Luận đề này nằm sẵn trong truyện: An nói "để tớ sửa" suốt game, và mọi lần "sửa" đều nhằm cho không ai thấy. **Không nhân vật nào được nói câu trên.**

Câu hỏi chung: **để trả lại điều đã lấy của người khác, An chịu mất gì?**

| Tuyến | Câu trả lời | Cái giá | Điều vẫn chưa ổn |
|---|---|---|---|
| A1 Hai chìa khóa | Mất quyền mở một mình | Lời giải thích của An nằm trong ngăn An không mở được | Vắng một người là người đọc về không (`a1.hocky.14`) |
| A2 Bản in khuyết | Mất bản gốc và cái tên sạch | Không còn gì để so; tên An đứng cạnh lỗi in | Bản sai đã đi qua mấy khóa (`a2.khoa_sau`) |
| B1 Bốn phút trực tiếp | Mất buổi diễn và cái máy nhớ hộ | Không còn băng làm chứng cho chính lời thú nhận | Khôi và cả nhóm mất lây |
| B2 Tần số im lặng | Mất bằng chứng minh oan | Tin đồn còn đó, An không cãi được | Hà cũng chịu tin đồn (`b2.ket.03–05`) |
| C1 Người ngồi cuối | Mất công trình và sức của mình | Kho đề hủy; An vào trận cuối tay không | Có người cần kho đề thật |
| C2 Ca trực cuối cùng | Mất chỗ đứng | Hết quyền quản trị; có thể mất người đi cùng | Việc vẫn dồn vào người không biết từ chối |

**Chơi ra bài học bằng bốn việc:**
1. *Chọn sai vì tiện*: cảnh mở đầu cho người chơi thử con đường đúng, thấy nó lâu, rồi tự bấm nút nhanh (mục 4.1).
2. *Bấm khởi động lại*: từ thói quen thành việc phải hỏi người khác trước khi làm (mục 5).
3. *Giữ tay lâu hơn mức dễ chịu*: các thao tác mất mát dài 4–6 giây, nhả ra là dừng, luôn dừng được.
4. *Không bấm*: thao tác cuối cùng của vòng lặp là để yên cho băng chạy hết.

**Lời giảng đạo hoặc nói hộ kết luận, nên cắt hay sửa.** Không nhiều; thứ tự theo mức nặng:

| Nút | Vấn đề | Đề xuất |
|---|---|---|
| `clue.two_buttons.confirmed` | "Hai việc khác hẳn nhau." kết luận hộ; `b.khoi.16` đã có Khôi nói | Còn "Hà xin xóa bản thu. Mình xóa tên." |
| `pro.thu.41` | Thư nói thẳng chủ đề | Cắt; để Thư gõ bút lên chỗ bị cắt |
| `pro.thu.35–36` | Giải thích xong mới cho xem | Thư chỉ nói tới "cũng là câu hỏi…" |
| `c.doichieu.11` | Lặp điều người chơi vừa tự ghép ở `.07` | Cắt; Yến hỏi luôn `.12` |
| `c.d2.36–37` | Sơn tóm tắt bài học tuyến C2 | Giữ "Người giữ cửa sẽ mỏi.", cắt `.37`, dời ý sang hành động ở mục 4.2 |
| `a.gap_lai.14` | Thư chẩn đoán An quá gọn | Thư quay úp cái đồng hồ xuống, không nói |
| `b1.giay.09` | Câu của Linh hay nhưng giải nghĩa hộ | Còn "“Xảy ra” thì ai bấm?" |
| `c1.tubuoc.11`, `c2.baban.14`, `c2.hubthu.05`, `a.ba_to.17`, `b2.van.08` | Hơi giải thích | Đọc thành tiếng, bớt một vế |

## 3. Hi sinh

Quy tắc chung: xảy ra trong tay người chơi; nhãn nút nói rõ sẽ mất gì; nhả tay là dừng; đã xong thì không cách nào lấy lại trong lượt chơi ấy. Mất mát không chặn đường tới kết và không đụng tới mức khó hay trợ năng. Không ai chết.

Thứ phải bỏ để vòng lặp dừng là **quyền bật lại**. Mỗi tuyến bỏ theo một cách ở cảnh `hetbang`, ngay sau trùm cuối (B1 thì ngay trước).

### A1. Ngăn không mở được một mình
- **Cảnh** `a1.mat`, nối sau `a1.ngan.27`, thay `.45–.46`. An có hai thứ: cuộn nhật ký, và tờ An vừa viết để giải thích với Hà.
- **Tay:** đặt từng thứ vào ngăn 240, rồi `pair_hold` 4 giây cùng Tín để sập khóa. Nhãn: "Sập ngăn 240 / Từ giờ một mình cậu không mở được."
- **Mất:** ba mục `clue.tin_0003`, `clue.after_0003`, `clue.two_buttons` đổi thành "Trong ngăn 240. Cần hai người." `[mã M1]`
- **Về sau:** mở sổ gặp khóa. Ở `a1.hocky.03` Hà đã rút cuộn ấy, nên An không bao giờ đọc lại được. Tờ giải thích của An còn nguyên trong ngăn, chưa ai mở: thêm một dòng ở `a1.hocky`.
- **Bỏ quyền bật lại** `a1.hetbang`, sau `a1.chieu.31`: An tháo phím khởi động lại, đưa Thư. Kim giây nhích (`a1.chieu.14`).

### A2. Tờ duy nhất
- **Cảnh** sửa `a.phoi_can` (`a.d2.34`): giữ 6 giây thay cho 1,5. Mực nhạt theo năm nấc; vẫn nhả ra được như hiện nay. `[có sẵn]` phần thời gian, hình nhạt dần cần `[mã M7]`.
- **Mất:** `clue.blank`, `clue.fold` thành ô cháy sém "Còn nhớ. Không còn bản để so." `[mã M1]`
- **Người:** từ `a2.phoi.10` tới `a2.tay.30`, gục rồi tỉnh dậy thì ghế Thư trống, vì `a2.phoi.10` là lúc Thư ra ngoài. Không có vạch chì, không có lời nhắc đòn. Cần nhánh mới ở `a2.gap_lai`. `[có sẵn]`
- **Tên:** `a2.tay.36–37` An lại hẹn "In xong tớ ghi." Lần này máy cho ký thật: `a2.mat`, `stamp` tên An vào ô người soạn của tờ đính chính. Tên ấy là thứ khóa sau lật thấy ở `a2.khoa_sau`.
- **Bỏ quyền bật lại** `a2.hetbang`, sau `a2.lan.32`: cuộn băng hết, An không lật mặt.

### B1. Pin của cái máy nhớ hộ
- **Cảnh** `b1.mat`, đặt giữa `b1.anten.09` và trận `room.b1.xs_cuoi`. Bảng điện đang chạy câu giả, máy phát còn vài giây điện. Kiên: "Còn một cục pin. Đang nằm trong máy thu."
- **Tay:** `hold` 5 giây rút pin khỏi máy thu, `place` sang máy phát. Thay cho việc pin tự cạn ở `b1.anten.16`.
- **Mất:** máy duy nhất nhớ các vòng trước. Các dòng `loop.tape.*` ở màn tỉnh dậy không hiện nữa `[mã M3]`. Gục trong trận cuối thì Kiên giở sổ hỏi "Lượt này là lượt đầu à?", vì sổ của Kiên chép theo máy (`b1.ve.07`).
- **Về sau:** không ai chứng minh được An đã nhận lỗi, ngoài mười mấy người có mặt. Suất diễn mất (`b1.ket.03`, giữ).
- **Bỏ quyền bật lại:** chính là cục pin. Sau trận, nút khởi động lại bấm không sáng.

### B2. Bản sao cuối cũng là bản minh oan
- **Cảnh** `b2.mat`, thay `b2.tangmot.49`. Bản cuối là bản duy nhất còn thấy vết ghép, tức là chứng cớ Hà không hề cười ai.
- Kiên qua bộ đàm: "Giữ lại một bản, khóa kỹ thôi. Không thì Hà mang tiếng cả năm đấy." Ngữ: "Hà bảo xóa." Cả hai đều có lý.
- **Tay:** `press` [Hỏi Hà; Tháo bản cuối]. Hỏi thì Hà trả lời bằng tin nhắn tự chọn gửi: "Xóa." Sau đó `hold` 6 giây.
- **Mất:** `clue.laugh`, `clue.cuts` thành "Đã xóa theo yêu cầu." `[mã M1]`
- **Về sau:** ở `b2.ket.05`, trước `.06`, thêm `press` trong nhóm chat: nút "Gửi bằng chứng" xám, lý do "Đã xóa ở tầng một." Người chơi chạm được vào chỗ trống của thứ mình đã bỏ. `[có sẵn]`
- **Bỏ quyền bật lại** `b2.hetbang`, sau `b2.mach.15`: xóa nốt tin chờ "Đừng xuống tầng một". Lượt sau không còn gì để phát.

### C1. Lấy sức mình làm bậc
- **Cảnh** `c1.mat`, nối sau `c1.caugioihan.06`, trước checkpoint `.11`. Cầu hở, trong lớp còn người chưa sang.
- **Tay:** `place` từng nâng cấp đang có xuống làm bậc; mỗi bậc một người bước qua, có dáng riêng. Bậc cuối cùng là máy thu.
- **Mất:** toàn bộ nâng cấp trong lượt `[mã M2]`; đánh `room.c1.gt_cuoi` bằng bộ đòn gốc. Bù lại mỗi người đã sang đứng giữ một bậc trong trận. Không có nâng cấp nào thì đặt áo khoác và chai nước.
- **Về sau:** kho đề hủy (`c1.ket.10`, giữ). Mục kho đề trong sổ ghi "Đã hủy."
- **Bỏ quyền bật lại:** máy thu nằm lại trên cầu. An là người sang sau cùng (`c1.caugioihan.14`, giữ).

### C2. Cho người ta về
- **Cảnh** `c2.mat`, đặt sau `c2.giangduong.07`, trước trận `room.c2.xs_cuoi`. Thẻ của người đi cùng còn trên lịch.
- **Tay:** `place` thẻ vào [Ca cuối, cùng An; Đã về]. **Cả hai đều được nhận.**
  - *Đã về:* người ấy ký giờ, chào, đi. `companion: null` `[có sẵn]`. An đánh trận cuối một mình.
  - *Ca cuối:* người ấy ở lại đánh. Ở `c2.camoi` ghế họ trống, cột giờ về không ghi gì. Mai: "Hôm qua về muộn quá, nay nghỉ."
  - Đi một mình: thẻ là của Duy; giữ Duy lại thì mất chỗ nghỉ hồi máu trước trận.
- **Mất ở cả hai nhánh:** quyền quản trị (`c2.ket.11`), và bản thu do Hà tự lấy về (`c2.camoi.04`).
- **Bỏ quyền bật lại** `c2.hetbang`: trên tờ lịch, dưới dòng "Hà. Ra ca: 00:03", An tự ký "An. Ra ca: 00:04." Tắt đèn (`c2.tat_den`, giữ).

## 4. Phát triển nhân vật

### 4.1 An: một lỗi do chính người chơi làm

**Khuyết điểm:** An coi sự khó chịu của người khác là lỗi kỹ thuật, và sửa cho hết dấu vết trước khi hỏi. Câu cửa miệng: "Để tớ sửa."

**Cảnh lỗi ở mở đầu**, thay `pro.mic.07` bằng bốn nhịp `[có sẵn]`:
1. Bảng có ba mục: *Xóa bản thu* (xám: "Đang dùng cho buổi ra mắt"), *Gỡ khỏi bản demo trước*, *Xóa tên tác giả*.
2. Chọn "Gỡ khỏi bản demo": `hold`, thanh nhích tới 4%. Khôi nhắn: "Khách tới cổng rồi. Xong chưa An?"
3. Hỏi lại: [Gỡ tiếp; Để sau, xóa tên trước]. Gỡ tiếp thì lên 7%, Khôi nhắn lần nữa.
4. Sớm hay muộn vẫn phải bấm nút nhanh thì truyện mới có. Nhưng người chơi biết nút đúng ở đâu và biết vì sao mình bỏ. Ghi cờ `pro.da_biet_nut_dung`; các cảnh lộ tin thêm một dòng nếu cờ bật.

Nói thẳng: đây vẫn là lựa chọn bị dồn. Khác biệt là người chơi thấy cám dỗ và cái giá, thay vì thấy một nút duy nhất.

**Lỗi thứ hai ở nhánh B và C**, theo mẫu `a2.ghep.14` (tùy chọn, trả giá muộn):
- B: `b.khoi.11` đã có. Tăng hậu quả: nói dối thì Khôi mang nguyên câu "lỗi kỹ thuật" ra nói với khách, và câu ấy chạy trên bảng điện ở `b1.anten`, hoặc hiện trong nhóm chat ở `b2.ket`.
- C: `c.doichieu.20`. Lật trang (`.19`) thì người ngồi cuối ghi "h.n. với ai?". Cho dòng ấy quay lại trên bảng ở `c1.phan` hoặc trên phiếu ở `c2.phieu`, đúng nét chữ.

### 4.2 Bảng cung nhân vật

| Nhân vật | Muốn | Cần | Tin sai lúc đầu | Điểm vỡ | Cuối truyện | Hành động chứng minh | Đổi trong lối chơi / câu lúc đánh |
|---|---|---|---|---|---|---|---|
| **An** | Mọi thứ như cũ | Để người khác quyết | Không ai thấy thì coi như đã sửa | Thấy "Dừng khi: Hà ở lại" do tay mình điền (mục 5) | Dừng tay khi chưa xong | Để băng chạy hết, không bấm | Trước: "Để tớ sửa." Sau: "Lại nhé?" |
| **Linh** | Làm đúng quy trình | Dám làm khi chưa đủ dữ kiện | Đủ bước thì không ai bị hại (từng vội, hỏng mẫu, `a.d2.18`) | Quy trình đủ mà vẫn có người bị bỏ lại | Bỏ một bước để chạy tới chỗ người | A: đỡ tờ giấy khi chưa đeo găng. B: rút dây trước khi đếm. C: rời chỗ đếm để giữ bậc | "Một, nhìn." → "Nhìn cậu. Đánh đi." |
| **Quang** | Được vui, được nghe | Chịu được im lặng | Ồn lên thì không ai buồn | Biết tiếng cười mình góp nằm trong bản ghép (`pro.thu.51`) | Đứng yên được một lúc | Ngồi im cạnh người đang buồn tới hết quãng lặng (`b2.tach.21` là mầm) | Sau điểm vỡ, câu lúc đánh ngắn lại và có lúc im |
| **Sơn** | Đỡ cho mọi người | Nói ra khi mỏi | Mình chịu được thì không phải việc | Tay trượt, có người suýt ngã vì Sơn không báo | Nhờ người khác | "Đỡ tớ với.", và An là người đỡ | Khiên cạn thì gọi "Đổi." thay vì gồng |
| **Thư** | Không để mất gì | Tôn trọng người muốn mất | Giữ lại là tử tế | Tấm ảnh của mình nuôi PARADOX (mục 5.4) | Người giữ khóa, không phải người giữ bản sao | A: tự xóa ảnh. B, C: gấp sổ khi được nhờ | Trước: đếm nhịp trùm hộ An. Sau: hỏi "Có muốn tớ đếm không?" |
| **Lộc** (1995, băng) | Được hỏi mà không bị nhận ra | Có người hỏi cùng | Hỏi là phiền lớp | Viết ra rồi tự lau (`c1.tranhap.27`) | Vẫn giấu tên, nhưng dặn chừa một dòng | Trao tờ giấy cho Miên giữ (`a.nho.12–15`) | Không tham chiến; nếp gấp là món che của Lộc |
| **Khôi** | Buổi diễn đông | Giữ lời với người đã đến | Lỗi nhỏ thì giấu được | Câu mình gửi sớm thành "ba nguồn" | Nói thẳng dù mất khách | B: tự ra sân nói "Tớ gửi nhầm." C1: giữ `.10` | B: còn chặn cửa (`b1.chon.56`) nếu được nghe thật |
| **Kiên** | Có log cho mọi việc | Chấp nhận việc không có log | Ghi lại thì không ai bị oan | B2: phải xóa bằng chứng. B1: máy tắt | Làm chứng bằng lời mình | B2: tự tắt màn hình log trong lúc An xóa | Sau khi tắt, lời báo đòn thành "Tôi đoán là trái." |
| **Yến** | Không ai bị bỏ lại | Để người ta tự đi | Kéo lên là giúp | Gặp lại học trò cũ (`c1.tubuoc.08`) | Ngồi cuối phòng (`c1.phan.05`) | C1 giữ nguyên. C2: không đọc phiếu cuối thành tiếng (`c2.phieu.23` là mầm) | Trước: tự kéo An dậy. Sau: chìa tay, chờ người chơi bấm |
| **Người ngồi cuối** | Hiểu, theo nhịp mình | Có người chờ | Hỏi là làm chậm lớp | Bị kéo lên lần nữa | C1: đứng bảng. C2: ra ca đúng giờ | `c1.phan.07`, `c2.quyve.13` (giữ) | Giữ một bậc trong trận C1 |
| **Chi** | Không ký hộ ai nữa | Chịu trách nhiệm chung | Từ chối là đủ sạch | A1: không ai giữ mảnh hai vì mình bỏ đi | Ký tên mình, một lần | Ghi phiếu phản đối, rồi vẫn ở lại giữ đèn | Không |
| **Mai** | Có ích | Nghỉ | Mỏi là lỗi của mình | Đỡ cửa chậm một nhịp (`c2.lich.02`) | Người cầm chìa khóa (`c2.camoi.02`) | "Ô ấy tớ không nhận nữa." (`c2.lich.17`, giữ) | C2: sau cảnh này Mai không tự nhảy vào đỡ hộ |

**Hà không có cung.** Hà biết mình muốn gì từ phút đầu và không đổi ý. Người phải đổi là An.

**Đất diễn cho ba bạn đi cùng.** Mỗi người cần một điểm vỡ chơi được, chỉ hiện khi đang đi cùng, đặt ngay sau cú lộ 00:03 của tuyến (mục 5.3). Lúc ấy An phải trả lời một người cụ thể rằng mình đã bắt họ làm lại bao nhiêu lần.

## 5. Plot twist

### 5.1 Ba phương án

| | Nội dung | Được | Mất |
|---|---|---|---|
| **X. Điều kiện dừng** (chọn) | Không ai bị máy nhốt. Vòng lặp tự hết khi băng qua 00:03. Chính An bật lại, từ trước lượt 1 của người chơi, với điều kiện "dừng khi Hà ở lại" | Đổi nghĩa việc người chơi làm nhiều nhất; mầm có sẵn; không đụng sáu tuyến; Hà vẫn đứng ngoài | An khó thương hơn; phải viết kỹ để không thành chuyện bám đuổi |
| Y. An là bản chép | An ta điều khiển do PARADOX dựng; An thật đang ở ngoài | Sốc nhất | Xóa trách nhiệm của An, làm hỏng cả sáu đoạn kết ngoài đời, mô-típ quen |
| Z. Hà điều khiển vòng lặp | Hà, hoặc người ngồi cuối là Hà, dựng ra để An tự hiểu | Nối gọn mọi bí ẩn | Biến người đã xin rút lui thành người phải dạy An. Trái luật "Hà không ở trong bản dựng" |

**Chọn X** vì cú lật nằm trong tay người chơi. Y và Z đều chuyển lỗi sang chỗ khác.

### 5.2 X trả lời những gì

- **Vì sao gục là về 23:59:** tay An bấm. Dòng "An khởi động lại từ đầu băng" (`ui.story.collapse`) nói thật ngay từ lần gục đầu.
- **Vì sao đồng hồ kẹt:** An đặt điểm quay về ở phút cuối cùng Hà còn trong phòng.
- **Vì sao lời Hà luôn bị che:** Hà đã rút quyền. An bật lại bao nhiêu lần, chỗ ấy vẫn trống. Đó là thứ duy nhất máy không điền được.
- **Vì sao có ba trùm:** ba ô cài đặt An đã đánh dấu. Mỗi trùm là một kiểu "làm cho giống lúc trước", vẫn là ba môn tách riêng:
  - *Giải tích*: "Càng sát càng tốt" → tiến mãi mà không tới.
  - *Đại số tuyến tính*: "Gộp các câu tương đương" → mọi người thành một.
  - *Xác suất*: "Loại lượt lỗi" → bỏ đi lượt có người rời phòng.
- **Vì sao bật lại nhiều mà không thành:** Hà đã về nhà từ lượt đầu tiên. Lượt nào cũng là phòng trống.
- **Vì sao An không nói với người chơi:** An có nói, theo lối né: "Điện thoại tớ nhảy giờ", "Tại cái nút nó to", "Tớ không đếm". Chơi lần hai, những câu này là lời khai.

Luật cứng khi viết: **không bao giờ cho thấy một "Hà" do máy dựng**, không câu ghép, không bóng dáng. Chỉ có số đếm và chữ "Không đạt".

### 5.3 Mầm và cảnh lộ

| # | Manh mối chơi được | Đặt ở đâu | Vào sổ thế nào |
|---|---|---|---|
| 1 | Ba ô cài đặt đã đánh dấu sẵn; ô thứ tư "Dừng khi: ▇▇▇" xám, lý do "Đã đặt từ trước" | Màn mới ngay sau `pro.nua.12`; người chơi phải chạm đủ ba ô mới chạy tiếp được | Mục mới `clue.vach`, tên "Vạch trên vỏ máy"; `ev.many_restarts` mức đang ngờ: "Ô thứ tư ai đặt?" |
| 2 | Vỏ máy thu có **mười một** vạch chì, trong khi góc màn HAMIC ghi "23:59 · vòng 1" | Sửa `pro.ham.41`; soi vạch bằng `press` | Cùng mục: "Mười một vạch. Mình mới bắt đầu mà." |
| 3 | Tay đặt sẵn trên phím; phím khởi động lại mòn bóng, các phím khác còn mới | `pro.hub.09`, `c.hubthu.10`, `loop.wake.v5.01` | Không ghi; để người chơi tự nối |
| 4 | Vạch cắt **thứ tám**: giữa `pro.mic.12` và `pro.nua.01` màn hình đen kèm đúng tiếng cắt sẽ nghe lại ở bảy vạch của `pro.thu.52` | Chuyển cảnh, có phụ đề "(tiếng băng đứt)" | Khi lộ: `clue.cuts` thêm "Và một chỗ nữa, trước 23:59." |
| 5 | Nhật ký khởi động: "Ghi chú: thử lại." lặp nhiều dòng hơn số lần gục | `b1.ve.04`, thêm bản tương tự ở `a.gap_lai` và `c.hub` | Không ghi |

Mầm 1 và 2 nằm trên đường bắt buộc: `pro.ham.40` hiện là tùy chọn, nên thêm số vạch vào `pro.nua.22` khi An quàng máy lên vai. Mầm 4 là thứ người chơi lần hai sẽ giật mình.

**Cảnh lộ `dungkhi`**, đặt ngay sau cú lộ 00:03 của từng tuyến, mỗi nơi một vật, 5–7 chuỗi, có 1–2 thao tác:

| Tuyến | Sau nút | Vật | Tay làm | Ai có mặt |
|---|---|---|---|---|
| A1 | `a1.ngan.25` | Mặt sau tờ phiếu: 11 dòng "Không đạt" | `align` 11 dòng với 11 vạch | Thư |
| A2 | `a2.tay.31` | Thư đặt máy thu lên khay, tự đếm vạch thay câu "Tớ không đếm" | `press` lật vỏ máy | Thư, Chi, Mộc |
| B1 | `b1.chon.52` | Màn hình lớn: "Dừng khi: Hà ở lại" trước cả lớp | `hold` rút dây màn hình. Rút được, nhưng họ đã đọc | Ngữ, lớp |
| B2 | `b2.tangmot.15` | Bộ đếm lượt trong tủ cuối | `press` mở ô thứ tư, một mình | Kiên qua bộ đàm, im lặng |
| C1 | `c1.thang.32` | Dải giấy dài xuống hết cầu thang | `hold` kéo dải giấy, đếm bậc | Người ngồi cuối |
| C2 | `c2.lich.34` | 11 tờ lịch cũ, tờ nào cũng "An: trực cầu thang" | `place` xếp chồng, chữ trùng khít | Yến, Duy |

**Sau khi lộ, lối chơi đổi** (lợi nhất so với công):
- Số vòng trên màn tỉnh dậy nhảy từ `n` thành `n + 11` `[mã M4]`.
- Nút "Đi tiếp" thành "Khởi động lại", phải giữ. Trước đó An hỏi người đi cùng "Lại nhé?" và họ trả lời. Đi một mình thì hỏi người ở lại phòng. `[mã M4]`
- Gục **không** bị phạt thêm. Người chơi yếu không được thấy có lỗi vì gục nhiều; lời trả lời luôn là đồng ý, hoặc "Uống nước đã."
- Sau trùm cuối, `hetbang` có [Khởi động lại; Để băng chạy hết]. Bấm khởi động lại thì vỏ máy thêm một vạch và cảnh lặp lại; số vạch cuối cùng được nhắc trong kết. `[có sẵn]`

### 5.4 Hai cú lật nhỏ

**Nhánh A: tấm ảnh của Thư.** PARADOX viết được chữ "chép" có móc của Lộc, trong khi lớp dưới của tờ can chưa bao giờ qua máy quét. Nguồn là tấm ảnh Thư chụp.
- Mầm: `pro.nep.16` "Thế thì càng phải chụp lại."; tiếng chụp ở `a.giong.07`; chữ có móc hiện trên màn hình máy sau `a.gap_so`.
- Lộ ở `a.anh` (mới), trước `a.d2.01`. Thư: "Tớ chụp để có cái mà cãi khi nó điền bậy." An: "Nó điền bậy từ đúng tấm ấy." Thư tự giữ nút xóa.
- Làm `a2.khoa_sau.13` "Bản gốc đâu còn nữa mà so" đau hơn: từng có một tấm ảnh.

**Nhánh B: Khôi đã gửi rồi.** Khôi phát câu "Mình hiểu bước hai" cho ba nhóm từ chiều, trước khi hỏi An.
- Mầm: `b.khoi.09`; "ba bản Khôi gửi tôi" (`b1.anten.05`); người nghe đã thuộc câu ấy trước giờ phát.
- Lộ ở `b.d2`, sau `.12`: tới lượt Khôi cũng có thứ để quay màn hình ra. Hai người cùng nói dối nhau một câu "sắp xong".

**Nhánh C không thêm cú lật**, chỉ có nghi phản bội: cả lớp phát hiện mic của An vẫn thu từ đầu buổi (mầm `pro.ham.12` "Cứ để đấy đã").

## 6. Kịch tính

Thang 0–5 là cách đọc của người viết, **chưa thử với người chơi**. Mỗi số là một chặng theo thứ tự truyện.

| Scope | Nay | Sau | Đổi ở đâu |
|---|---|---|---|
| pro | 1 2 1 2 2 3 1 | 2 3 1 3 2 4 2 | Nút nhanh; tám vạch cắt; ba ô cài đặt |
| a | 1 2 2 2 2 2 | 1 2 3 2 4 3 | Tấm ảnh của Thư trước D2 |
| a1 | 2 3 2 3 2 3 1 | 2 3 2 5 1 4 1 | Lộ; Thư cầm nửa của mình đi; sập ngăn |
| a2 | 3 3 2 3 3 3 1 | 4 3 2 3 5 4 1 | Giữ 6 giây; ghế Thư trống; đếm vạch |
| b | 1 2 2 3 2 3 | 1 2 2 4 2 4 | Lời nói dối đi xa; Khôi đã gửi |
| b1 | 2 2 4 2 3 3 1 | 2 2 5 3 4 5 1 | Cả lớp đọc "Dừng khi"; đồng hồ bốn phút; rút pin |
| b2 | 2 2 2 3 4 3 2 | 2 2 3 3 5 3 2 | Kiên và Ngữ tranh bản cuối |
| c | 1 2 2 2 3 2 | 1 2 2 4 3 3 | Mic còn bật |
| c1 | 2 3 4 2 3 3 1 | 2 3 5 2 3 5 1 | Dải giấy; lấy nâng cấp làm bậc |
| c2 | 2 3 3 2 2 3 1 | 2 4 3 2 4 4 1 | Chồng lịch; Mai nổi cáu; cho về hay giữ lại |

### Từng tuyến

| | Đối đầu, cả hai đều đúng | Đếm ngược bằng cơ chế | Phản bội hoặc nghi | Mất hết trước trùm cuối | Lặng sau đó |
|---|---|---|---|---|---|
| **A1** | Thư: "Cậu dựng lại Hà mười một lần, giờ cậu xin tớ nửa chìa?" An: "Vì thế nên tớ mới xin." | `room.a1.kho_song_song` 90 giây, theo ngọn nến | Tấm ảnh của Thư | Thư cầm nửa của mình ra ngoài; An còn một mảnh, một ngăn không mở được | Tín ngồi quay lưng, "không đếm gì đâu" (`a1.ngan.08`, dời xuống) |
| **A2** | Thư: "Mấy lần rồi?" (giữ), rồi tự đếm | `room.a2.gian_phoi`: mực khô 24 giây, đã có `hold` | Tấm ảnh; An lại hẹn "in xong tớ ghi" | Tờ can đã vụn, bản in sai, tên máy điền là Hà | Mộc: "Mực này ba ngày mới phai." (giữ) |
| **B1** | Khôi: "Mười hai người ngoài kia là tớ mời." An: "Nên tớ mới phải nói." | **240 giây chung** qua `ban_nhap` → `giu_song` `[mã M5]` | Khôi đã gửi trước | Vừa thú nhận xong thì bảng điện chạy câu giả, khán giả đứng dậy | Ba giây không tiếng sau khi rút pin |
| **B2** | Kiên muốn giữ một bản để minh oan; Ngữ đòi xóa đúng lời Hà | `room.b2.co_lap` giới hạn 100 giây trước khi máy sao thêm một bản | Kiên im trên bộ đàm: có đang giữ lại một bản không? | Một mình ở tầng một, cửa sập, bộ đàm im | Khôi chèn cửa, "tớ mỏi chân" (giữ) |
| **C1** | Người ngồi cuối ở `c1.thang.26–36` (giữ, thêm dải giấy) | `room.c1.hanh_lang_co` 75 giây | Mic còn bật | Cầu hở, An hết sạch nâng cấp | Người ngồi cuối đặt ghế, ngồi (`.04`, giữ) |
| **C2** | Mai: "Cậu chia ca mà ca nào cũng có tớ." An: "Cậu có nói gì đâu." Mai: "Cậu có hỏi đâu." | `room.c2.vang_giu_cua` 80 giây (đã có) | Mic còn bật; người đi cùng xin về | Mai ngủ, người ngồi cuối ra ca, bạn đi cùng về | Một nhịp thở với Duy (`c2.lich.57`, giữ) |

**Mic còn bật**, `c.mic` (mới), sau `c.den.24`, trước D2. Nhóm bàn đầu thấy đèn đỏ. Họ muốn tắt máy; An cần máy vì nó là thứ duy nhất đếm được giờ (`c.den.21`). Cả hai đều đúng. Lối ra: máy vẫn chạy, còn dây mic thì **An tự tay rút**. Đúng việc Hà đã làm; người chơi chỉ nhận ra khi đọc "mic ngắt từ phía người nói" ở cảnh lộ.

**Lưu ý đếm ngược.** Hết giờ trong `timeLimitSeconds` hiện tính là thua phòng (`src/sim/sim.ts:205`) và giới hạn không đổi theo mức khó. Trước khi dùng thêm phải có hệ số cho mức dễ và một nấc tắt trong trợ năng `[mã M5]`. Các con số giây ở trên là giả thuyết để thử.

**Chỗ nên đổi thoại thành cảnh chơi**

| Thoại hiện nay | Thay bằng |
|---|---|
| `a.d2.05–.21` giải thích hai bàn | Thử cắt và thử phơi bằng giấy nháp, thấy hậu quả rồi mới chọn |
| `b1.anten.05–.10` Kiên giải thích một gốc | Người chơi tự lần ba dây trên sân; Kiên chỉ xác nhận |
| `b2.ket.07–.10` lịch mười chín nhóm | Phòng ngắn: ba lượt gặp, mỗi lượt một câu hỏi khó, đồng hồ chỉ thứ Năm |
| `c.d2.14–.17` hỏi hai nhóm | Đi dọc lớp, người muốn về và người muốn ở tự đứng sang hai phía |
| `c2.lich.29–.31` Mai nói mình vẫn được | Người chơi giữ cửa thay Mai 20 giây rồi mới xếp lịch |

## 7. Danh sách thay đổi

### 7.1 Thứ tự ưu tiên

| Bậc | Việc | Vì sao trước | Chuỗi mới |
|---|---|---|---|
| **1** | Cảnh lỗi mở đầu + mầm 1, 2, 4 | Mọi thứ sau dựa vào đây; gần như không cần mã | ~30 |
| **2** | Sáu cảnh `dungkhi`, đổi nút và số vòng ở màn tỉnh dậy | Đổi nghĩa toàn bộ lượt chơi trước | ~60 |
| **3** | Sáu mất mát `mat` + `hetbang` | Biến giá được kể thành giá phải trả | ~85 |
| 4 | Ba cảnh người với người: `a.anh`, Khôi đã gửi, `c.mic` | Thêm đối đầu và nghi ngờ trước D2 | ~45 |
| 5 | Điểm vỡ của Quang, Linh, Sơn | Người chơi ở với họ lâu nhất | ~50 |
| 6 | Đếm ngược, câu lúc đánh, năm chỗ đổi thoại thành cảnh | Tốt nhưng tốn mã và cân bằng | ~55 |

Tổng khoảng 325 chuỗi, so với 2.203 chuỗi thoại hiện có. **Bậc 1–3 (khoảng 175 chuỗi) đã lo xong bài học, hi sinh, cú lật và cung của An.** Kịch tính cần thêm bậc 4; cung của ba bạn đi cùng cần bậc 5.

### 7.2 Theo scope

| Scope | Thêm | Sửa | Cắt | Cờ, manh mối | Chuỗi |
|---|---|---|---|---|---|
| **pro** | `pro.goddemo` (hai lần giữ), `pro.caidat` (bốn ô) | `mic.07`, `nua.22`, `ham.41`, `hub.09`, chuyển cảnh `mic.12`→`nua.01` | `thu.41`, nửa sau `thu.36` | `pro.da_biet_nut_dung`, `ev.many_restarts` (đang ngờ), `clue.vach` | 30 |
| **a** | `a.anh` | `giong.07`, `gap_so`, `d2.34` giữ 6 giây | `gap_lai.14` | `a.thu_xoa_anh` | 28 |
| **a1** | `a1.dungkhi`, `a1.mat`, `a1.hetbang` | `ngan.28–.36`, `chieu.10` (Thư không còn đứng cạnh), `hocky.03` | `ngan.45–.46` | `a1.trong_ngan` | 36 |
| **a2** | `a2.dungkhi`, `a2.mat` (ký tên), `a2.hetbang` | `gap_lai` (ghế trống), `tay.32`, `tay.36–.37`, `khoa_sau.09/.30` (thấy tên An) | – | `a2.ghe_thu_trong`, `a2.ky_ten` | 34 |
| **b** | Đoạn Khôi đã gửi trong `b.d2` | `khoi.23` (câu "lỗi kỹ thuật" đi xa) | – | `b.khoi_da_gui` | 22 |
| **b1** | `b1.dungkhi`, `b1.mat` | `chon.50–.53`, `ve.*` (Kiên không còn log), `anten.09` | `anten.16` (thay bằng rút pin), nửa sau `giay.09` | `b1.het_pin` | 38 |
| **b2** | `b2.dungkhi`, `b2.mat`, `b2.hetbang`, nút xám trong nhóm chat | `tangmot.49`, `ket.05–.06` | – | `b2.xoa_minh_oan` | 34 |
| **c** | `c.mic` | `hubthu.10`, `doichieu.19` | `doichieu.11`, `d2.37` | `c.rut_day_mic` | 26 |
| **c1** | `c1.dungkhi`, `c1.mat` | `thang.31–.32`, `caugioihan.06–.14`, `phan` | – | `c1.dat_bac` | 34 |
| **c2** | `c2.dungkhi`, `c2.mat`, `c2.hetbang` | `lich.29–.31`, `lich.34`, `camoi.02/.12` | nửa sau `baban.14` | `c2.cho_ve` / `c2.giu_lai` | 38 |

Dòng riêng của từng tuyến cộng lại 320; phần chung (màn tỉnh dậy, trạng thái sổ) thêm khoảng 5–10.

**Ảnh hưởng tới phần đang có**
- **D1, D2:** không đổi giá trị hay thứ tự. `a.anh` và `c.mic` phải kết thúc trước checkpoint đứng trước khóa D2.
- **Khu rộng:** không thêm khu. Cảnh mới nằm trong cửa điểm mốc đang có: `ngan_240`, `muc_tren_tay`, `hau_truong`, `tang_mot`. Mỗi lần vào lại khu vẫn cần checkpoint không điều kiện.
- **Vòng lặp:** giữ nguyên luật còn/mất. Mất mát chỉ là hiển thị của sổ và nâng cấp; **mức bằng chứng không bao giờ hạ**, nên kiểm tra trước trùm cuối vẫn đạt.
- **Trùm:** thứ tự và cơ chế cuối giữ nguyên. C1 tay không và C2 một mình cần cân bằng lại; mọi trận vốn đã phải qua được khi đi một mình.
- **Tỷ lệ chữ/thao tác:** hiện 5,1–6,5, trần 7. `a` (6,14), `b1` (6,11), `c` (6,47) sát nhất; cảnh thêm ở ba nơi này phải có ít nhất một thao tác cho mỗi năm chuỗi.
- **Bible §3, §4** đã sửa (25/12/2026): "lượt trước" thành "nhiều lượt trước". §11 không có chỗ cần sửa.

### 7.3 Việc cho lập trình

| Mã | Việc | Nơi | Cỡ | Bắt buộc cho |
|---|---|---|---|---|
| **M1** | Trạng thái thứ tư của mục sổ: `lostFlag` + `lostKey`. Vẽ khác, không tính là "chưa biết", không làm mất tiến độ hồ sơ | `src/ui/journal.ts`, `clues.json` | Nhỏ | A1, A2, B2 |
| **M2** | Effect bỏ toàn bộ nâng cấp trong lượt | `src/contract/story.ts`, `core.ts` | Nhỏ | C1 |
| **M3** | Ẩn các dòng `loop.tape.*` theo cờ | `src/app/loop.ts`, `story-flow.ts` | Nhỏ | B1 |
| **M4** | Màn tỉnh dậy đọc cờ truyện: cộng 11 vào số vòng, đổi nút thành giữ, thêm câu hỏi và câu đáp | `src/ui/wake.ts`, `src/ui/hud.ts:124`, `story-flow.ts` | Vừa | Cú lật chính |
| **M5** | Đồng hồ chung nhiều phòng; hệ số theo mức khó; nấc tắt trong trợ năng | `src/sim/sim.ts`, trạng thái truyện | Vừa | Bậc 6 |
| **M6** | Câu lúc đánh theo người đi cùng và cờ truyện. Không tìm thấy hệ nào như vậy trong `src` và `content` | Mới | Vừa | Bậc 6 |
| **M7** | Hình đổi theo tiến độ khi giữ (mực nhạt dần) | `src/ui/interactions/hold.ts` | Nhỏ | A2, có thì tốt |

Thêm trường mới cho trạng thái truyện thì để giá trị mặc định, khỏi tăng phiên bản save. Bộ kiểm `src/story/trace.ts` so `recruited` trước và sau khi gục: C2 chỉ đặt `companion: null`, không xóa `recruited`, nên không vướng.

### 7.4 Sáu kết

Giữ cả sáu tên; tên đang đúng với cái giá mới. Đổi câu tóm:

| Kết | Câu tóm đề xuất |
|---|---|
| Hai chìa khóa | Lời giải thích của An nằm trong một ngăn mà An không tự mở được. |
| Bản in khuyết | Ai cũng cầm được một bản. Chỗ sai có tên người làm sai. |
| Bốn phút trực tiếp | An nói xong thì hết pin. Không còn máy nào nhớ hộ. |
| Tần số im lặng | Bản thu đã xóa thật. Người ta vẫn hỏi, và An không có gì để đưa ra. |
| Người ngồi cuối | Không còn kho đề. Có một người đang viết bảng, chậm. |
| Ca trực cuối cùng | Tên An không còn ở dòng quản trị. Đèn tắt, và mọi người đi về. |

## 8. Rủi ro và điều người ra đề phải quyết

1. **Cú lật "Điều kiện dừng" có được dùng không?** Nó làm An nặng tội hơn: bật lại mười một lần để giữ một người đã đi. *Khuyến nghị: dùng.* Nếu thấy quá tay, giảm còn ba lần; cơ chế không đổi. **Đã chốt 25/12/2026: dùng (bible §14.1).**
2. **Ranh giới với Hà.** Việc An làm có thể bị đọc thành bám đuổi, nhất là nếu người chơi hiểu hai người là một đôi. **Đã chốt 25/12/2026 (bible §14.2–4):** bạn thân nhất từ nhỏ, trên tình bạn dưới tình yêu, ai cũng tưởng là một đôi; truyện không gọi tên tình cảm, không thành đôi; không cho thấy Hà do máy dựng. Giữ: không ai khen An "vì quan tâm".
3. **Giới tính của Hà.** **Đã chốt 25/12/2026: nam** (bible §14.2).
4. **Đồng đội rời đội hẳn ở C2.** Có người sẽ bực vì mất bạn ngay trước trận cuối. *Khuyến nghị: cho phép, vì là lựa chọn có báo trước và cả hai lối đều tới kết.* (25/12/2026: giữ ở mức đề xuất, bible §14.5.)
5. **C1 lấy hết nâng cấp trước trận cuối.** Có thể quá khó. *Khuyến nghị: làm, kèm người giữ bậc hỗ trợ; ở mức dễ cho giữ lại một món. Phải thử với người chơi trước khi chốt.* (25/12/2026: giữ ở mức đề xuất, thử độ khó trước, bible §14.5.)
6. **Mất mát có quá nặng cho game sinh viên?** *Khuyến nghị: giữ mức hiện tại:* mất đồ, mất suất, mất quyền, mất bằng chứng; không ai chết, không ai bị đuổi học, không kết nào là hình phạt.
7. **CLB HAMIC cần duyệt trước:** cảnh thành viên CLB giữ bản thu trái ý người khác, và việc CLB mất suất diễn ở B1. *Khuyến nghị: gửi riêng hai đoạn này cho CLB trước khi viết thoại chính thức.*
8. **Phạm vi.** Ba agent đang sửa cùng các tệp này. *Khuyến nghị: duyệt bậc 1–3 trước, chờ ba người kia xong, rồi làm `pro` và một tuyến mẫu (B2, ít mã nhất) trước khi nhân ra sáu tuyến.* **Đã chốt 25/12/2026: làm `pro` và B2 làm mẫu trước (bible §14.7).**
