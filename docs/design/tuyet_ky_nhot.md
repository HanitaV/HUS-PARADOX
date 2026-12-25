# Tuyệt kỹ của trùm: Trang Riêng

> 25/12/2026. **Đã chạy cho ba trùm môn.** Giải tích, Đại số tuyến tính và Xác suất thống kê bật ở mọi phòng của mình trên cả sáu tuyến (18 phòng, danh sách `rooms` trong `content/combat/nhot.json`), trừ phòng dạy chơi `room.pro.gt`. Toán Cao Cấp làm riêng, xem khối `boss.tcc`. Mã ở `src/sim/ext/nhot*.ts`, `src/render/nhot.ts`; hợp đồng ở CONTRACT §4.1. Mọi con số về nhịp, sát thương, thời lượng là giả thuyết chờ người chơi thật. 60 tick = 1 giây.
> Riêng phần toán đã kiểm: script tạm (ngoài kho) sinh 10.000 đề cho mỗi mẫu ở từng mức, tính lại đáp án bằng cách thứ hai, không sai đề nào (mục 3.6).
> Tên mã: `nhot`. Tên người chơi thấy, đề xuất: **Trang Riêng**. GT = Giải tích, ĐS = Đại số tuyến tính, XS = Xác suất thống kê, TCC = Toán Cao Cấp.

Lời chủ dự án:

> "các boss sẽ có 1 kỹ năng tối thượng là nhốt người chơi như chiêu cuối của moderkaiser trong liên minh huyền thoại và người chơi phải giải các phép theo tương ứng từng môn, nghiêm cứu để người chơi phải tính toán mới qua được màn và chỉnh theo mức khó, nếu không phải mức khó thì sau khi người chơi nhặt được biểu thức thì có thể đánh thường để bay vào boss và trừ giáp của boss nếu có, khi hết giáp là về bình thường còn mức khó nhất phải cận chiến. nghiêm cứu sfx và animation để chuyển sang không gian khác đẹp"

## 1. Tóm tắt và cách hiểu

Khi máu trùm xuống tới một mốc, nó gấp căn phòng lại thành một tờ giấy riêng, trong đó chỉ có nó và người đang đánh. Trùm mặc giáp nhiều nấc, đòn thường không làm mất máu. Trên bảng hiện một phép tính của đúng môn đó, dưới sân có 3–4 mảnh mang các đáp án. Nhặt mảnh đúng rồi đánh thường: mảnh bay vào trùm, vỡ một nấc giáp. Ở mức Nghịch lý, phải mang mảnh tới sát trùm và đánh trúng bằng cận chiến. Hết giáp thì tờ giấy mở ra, trùm loạng choạng, trận đánh tiếp tục như cũ. Đề luôn đổi sau mỗi lần thử, nên không loại trừ dần được.

Chỉ mượn ý cơ chế "kéo vào cõi riêng, một chọi một". Tên, hình, tiếng và hiệu ứng đều dựng từ giấy, mực và ba môn học của game này.

**Chỗ chưa rõ và cách tôi chọn**

| Chỗ chưa rõ | Đã chọn | Lý do |
|---|---|---|
| "mức khó nhất" là mức nào | `paradox` (Nghịch lý). Thử thách vẫn ném | Bốn mức, Nghịch lý đứng cuối |
| "biểu thức" nhặt là gì | Mảnh mang **kết quả** (số hoặc phân số). Bảng mang phép tính | Chữ trên mảnh phải ngắn để đọc được khi đang né |
| "giáp nếu có" | Giáp chỉ tồn tại trong Trang Riêng | Trùm hiện nay không có giáp; thêm giáp ngoài trận sẽ đổi cân bằng cả sáu tuyến |
| "nhốt" có tránh được không | Báo trước, không tránh được, không gây sát thương. Đánh mạnh lúc báo thì trùm vào với giáp nứt sẵn một nấc | Tránh được thì sẽ có người không bao giờ phải tính |
| Gọi là "nhốt" trong game? | Không. Là trùm gấp trang giấy | `STORY_BIBLE.md` §14.1: máy không giam ai |
| Người chơi không biết môn đó | Có dòng nhắc công thức ở hai mức đầu; có tùy chọn hỗ trợ | Game không được khóa cứng |

## 2. Vòng chơi

### 2.1 Khi nào

| Trận | Mốc máu | Số lần | Nấc giáp |
|---|---|---|---|
| Giữa tuyến (dừng ở 50%) | 75% | 1 | bảng mục 4, cột "giữa" |
| Trận cuối môn | 30%, trong pha 2 | 1 | cột "cuối" |
| TCC, hai phòng | một lần mỗi phòng, ở pha 2 và pha 4 | 2 | cột "cuối" |
| `room.pro.gt` (dạy chơi) | không có | 0 | |

- Theo mốc máu, không ngẫu nhiên. Máu bị kẹp ở mốc cho tới khi Trang Riêng xong, nên dồn sát thương không bỏ qua được. Trùm XS đang kẹp máu kiểu này ở mốc pha 2.
- Chờ trạng thái sạch mới bắt đầu: ĐS phải trả phòng về cũ sau khi ép; XS không còn bản sao và khoan nhân bản khi máu đã chạm mốc; không vùng nguy hiểm nào đang sống. Mực trên sàn và con lăn của GT là cảnh của phòng, không tính.
- `room.c1.gt_cuoi` (cầu hội tụ): qua cầu là thắng, máu trùm có thể không xuống tới mốc, nên ở đó trang mở khi cầu đã nối tới bậc `bridgePageStep` (4), hoặc khi máu chạm mốc, cái nào tới trước. Ra trang thì bậc sắp tan được báo lại từ đầu.
- Gục rồi đánh lại từ đầu phòng thì có lại, với đề khác vì seed khác.

### 2.2 Trình tự

| Bước | Tick (Vừa sức) | Trong sim | Người chơi thấy |
|---|---|---|---|
| 1. Báo | 90 (`nhotWarn`, nhân hệ số `warn` của mức) | Trùm đứng yên, không tấn công. Nhận tổng ≥ 3% máu tối đa hoặc bị parry một lần: `crack = 1` | Mép phòng cong lên, khung thu dần về phía trùm, chữ "Trùm đang gấp trang" |
| 2. Vào | 78 | Mọi người bất tử, khóa phím. Lưu hình học, dọn vùng nguy hiểm, đổi sang sân phẳng 480 px | Mục 6 |
| 3. Ra đề | 75 | Sinh đề, chọn bố cục đất. Nứt 30 tick, đất bay lên 40 tick. Mảnh chưa nhặt được | Bảng hiện trước, sàn nứt, bệ dâng lên, biển đáp án hiện sau cùng (mục 2.5) |
| 4. Khoảng lặng | 360 | Trùm chỉ đi lại, không ra đòn | Đọc, tính, bắt đầu leo |
| 5. Giao tranh | tới khi nộp hoặc hết giờ | Mỗi 210 tick một đòn báo trước, chọn từ bộ đòn cũ của chính trùm đó | Vừa né vừa đi lấy mảnh |
| 6a. Đúng | 40 | Giáp −1, trùm khựng, đất hạ xuống, về bước 3 với đề mới. Nấc cuối cũng qua bước này rồi mới ra, để không ai đang đứng trên bệ lúc trả phòng | Mảnh khớp vào hình trên tường, vỡ một tấm giáp |
| 6b. Sai | 60 khóa nhặt | Phạt theo mục 4, về bước 3 với đề mới | Mảnh gãy đôi, bảng chỉ ra kết quả đúng trong 60 tick |
| 6c. Hết trần (Nhẹ nhàng, Vừa sức) | 56 | Trang khép, dọn vùng nguy hiểm. Tick 24: trùm phản kích, mất một phần trăm máu tối đa rồi về bước 7 | Năm phiến giấy trên lưng trùm lao vào người chơi, chữ "Hết giờ. Trang khép, trùm phản kích." |
| 7. Ra | 40 | Bất tử, trả hình học, đặt lại chỗ đứng cũ | Mục 6 |
| 8. Thưởng | 150; bị khép giữa chừng thì 150 × phần giáp đã vỡ, ít nhất 60 | Trùm đứng hở, ăn đòn bình thường. Giáp chỉ tồn tại trong trang nên hết trang là hết giáp | Đánh thoải mái |

Khoảng lặng bắt đầu lại sau mỗi đề. Đó là chỗ để tính; phần giao tranh giữ cho trận vẫn là trận đánh.

### 2.3 Nhặt, đổi, nộp

- Chạm là nhặt, giữ được **một** mảnh. Đang giữ mà muốn đổi: đứng ở mảnh khác, bấm Tương tác. Thả: giữ Xuống + Tương tác. Không cần nút mới (16 bit nút đã dùng hết).
- Mảnh nằm rải trên sàn và trên các bệ đất, chỗ đứng bốc theo seed ở mỗi đề (mục 2.5). Phải đứng đúng tầng với mảnh mới nhặt được.
- **Nhẹ nhàng, Vừa sức, Thử thách:** bấm đánh thường ở bất cứ đâu, mảnh rời tay ở khung ra đòn, bay 18 tick và luôn trúng. Ai cũng ném được như nhau, tầm tay của nhân vật không thành lợi thế.
- **Nghịch lý:** đòn thường phải trúng trùm khi hai tâm cách nhau ≤ 44 px. Đòn trúng từ xa (đạn, tiếng vang) không tính, mảnh vẫn còn. Bị trúng đòn thì rơi mảnh, nhặt lại được.
- Kỹ năng, chiêu cuối, dụng cụ vẫn dùng để né và đỡ nhưng không vỡ giáp. Năng lượng không tăng trong Trang Riêng.

### 2.4 Đồng đội, gục, hết giờ

- **Một chọi một:** Tag và Assist bị từ chối, đồng đội đứng ngoài, thời gian của họ ngừng.
- **Người trong trang gục mà còn đồng đội:** đồng đội được gấp vào thay, giáp giữ nguyên, có khoảng lặng mới. Vẫn một chọi một. Nếu gục là được thoát thì hy sinh một người sẽ thành cách bỏ qua phép tính.
- **Gục hết:** đúng vòng lặp hiện có, tỉnh lại ở HAMIC.
- **Hết giờ một đề (Thử thách, Nghịch lý):** trùm đánh một đòn nặng có báo, đề đổi, giáp không mọc lại. Không thua vì hết giờ.
- **Hết giờ cả trang (Nhẹ nhàng, Vừa sức):** chủ dự án chốt 25/12/2026: hai mức này có trần thời gian, *"nếu để time out thì sẽ bị phản kích 1 phần máu"*. Đồng hồ đếm từ đề đầu tiên, không tính đoạn chuyển cảnh. Hết trần thì trang khép và trùm phản kích một lần. Đòn này chỉ trúng người đang ở trong trang, luôn chừa ít nhất 1 máu, toàn bộ thành máu xám nên đổi người ra là hồi được. Trận tiếp tục, không phải làm lại phép tính. Mảnh ném đi trước giây cuối vẫn được tính.
- **Báo phản kích:** 5 giây cuối, trùm xòe một quạt phiến giấy nhọn trên lưng, mỗi giây thêm một phiến, kèm một tiếng và phụ đề. Quạt không trùng dáng tín hiệu nào và không nhấp nháy; bản giảm chuyển động bỏ đoạn phiến bay. Bảng đề đổi sang "Trùm phản kích sau N giây", thanh giờ dày lên.
- **Đứng im bên ngoài:** đợt địch, vật cần giữ, mực, đồng hồ cơ chế trận cuối. Không ai mất đồ vì đang ngồi tính.
- **Tạm dừng:** bảng đề úp lại trong menu. Ai cần thêm giờ thì có tùy chọn ở mục 4.2, không phải bấm dừng để lách.

### 2.5 Đất bay và đáp án quanh sân

Mỗi đề, từng mảng sàn nứt ra (30 tick), bay lên (40 tick) rồi đứng lại thành bệ một chiều thật; biển đáp án treo trên cọc, cách mặt đứng 43 px, chỉ hiện trong 15 tick cuối để không chồng nhau lúc bệ còn đang bay. Nộp xong thì bệ hạ xuống, đề sau dùng bố cục khác.

**Bố cục** khai trong `content/combat/nhot.json` (`fields`), mỗi trùm bốn cái, không lặp lại cái vừa dùng:

| Trùm | Bố cục | Kiểu bệ riêng |
|---|---|---|
| ĐS | `bac_thang`, `hai_thap`, `dao_giua`, `so_le` | trượt ngang theo ray |
| GT | `cung_len`, `vong_xuong`, `song`, `tiem_can` | nâng lên hạ xuống |
| XS | `hai_hang`, `thap_giua`, `hai_dao`, `cau_dut` | nháy: có mặt ≥ 180 tick, vắng ≤ 90 tick, sắp vắng thì báo bằng **hình** |

**Leo được với mọi đấu sĩ.** Mỗi bậc cao tối đa 40 px (người nhảy thấp nhất lên được khoảng 49 px), bậc kê chân không bao giờ là bệ nháy, bệ chạy không quá 0,6 px mỗi tick và chở người theo. `checkField` kiểm các điều này lúc nạp dữ liệu; test cho 17 đấu sĩ leo cả 12 bố cục bằng đi và nhảy.

**Công bằng**

- Chỗ của mảnh đúng bốc ngẫu nhiên, không có quy luật "đáp án đúng ở trên cao".
- Trùm nhịn đòn khi người chơi đang ở trên bệ, tối đa `nhotHold` tick; ở Nghịch lý không nhịn.
- Nhẹ nhàng làm mờ một mảnh sai sau 8 giây (`nhotDim`).
- "Giảm chớp" cho mọi bệ đứng yên (`SimConfig.calm`), đọc lúc vào phòng.
- Sân vẫn đúng một màn 480 px nên mọi mảnh luôn nằm trong khung; không cần mũi tên chỉ ra mép.

| | Nhẹ nhàng | Vừa sức | Thử thách | Nghịch lý |
|---|---|---|---|---|
| Bệ (`nhotField`) | 1: chỉ bệ thấp | 2: đủ tầng, đứng yên | 3: có bệ chuyển động | 3 |
| Trùm nhịn khi người chơi trên cao (`nhotHold`) | 10 giây | 8 giây | 1,5 giây | không |
| Làm mờ một mảnh sai (`nhotDim`) | sau 8 giây | không | không | không |

Vì phải leo, khoảng lặng dài hơn bản đầu (6/4/3/2 giây thành 7/6/4/2,5 giây). Giờ mỗi đề, khóa nhặt và phạt sai giữ nguyên.

## 3. Các phép tính

### 3.1 Nguyên tắc

1. **Phép tính là cách đánh, không phải câu hỏi chen ngang.** Thí nghiệm của [Habgood và Ainsworth, 2011](https://eprints.nottingham.ac.uk/10385) với 58 học sinh 7–11 tuổi cho thấy bản game gắn toán vào cơ chế chính giúp học được nhiều hơn bản để toán bên ngoài. [Cutting và Iacovides, 2022](https://eprints.whiterose.ac.uk/189921/1/LearningByDoingCuttingAndIacovides090822.pdf) làm lại, quy phần lợi cho sự chú ý hơn là động lực (tôi chỉ đọc được tóm tắt). Cả hai làm với trẻ nhỏ; áp cho sinh viên là suy luận của tôi.
2. **Đáp án có nghĩa trong hình.** Tường sau vẽ đúng đối tượng của đề. Nộp đúng thì hình hoàn thành.
3. **Mảnh sai là lỗi thật.** Dấu, hệ số, nhầm hàng với cột. Có ít nhất một mảnh là lỗi điển hình; thiếu thì bù bằng kết quả lệch một hai đơn vị. Danh sách lỗi là kinh nghiệm dạy học thông thường, chưa có số liệu của sinh viên mình.
4. **Ba lựa chọn là đủ ở mức thường.** Tổng hợp của [Rodriguez, 2005](https://u.osu.edu/cvmofficeofteachingandlearning/2018/02/02/how-many-options-should-a-multiple-choice-question-have-maybe-just-3/) kết luận ba phương án tốt nhất trong đa số trường hợp; chất lượng mảnh sai quan trọng hơn số lượng.
5. **Mục tiêu 5–12 giây ở Vừa sức.** Đây là mục tiêu, chưa đo. Phép tính nhiều bước chiếm [trí nhớ làm việc](https://link.springer.com/content/pdf/10.3758/BF03195737.pdf), nên có khoảng lặng.

Bậc đề: **1** (Nhẹ nhàng), **2** (Vừa sức), **3** (Nghịch lý). Thử thách trộn đều bậc 2 và 3. Trong bảng ví dụ, số trong ngoặc là bậc; mảnh sai đánh dấu `~` là kết quả lệch vài đơn vị, còn lại là lỗi điển hình.

### 3.2 Giải tích

Tường là giấy kẻ ô với đường cong vẽ từ tham số của đề. Nộp đúng thì nét đứt thành nét liền.

| Mẫu | Đề và đáp án | Miền tham số (bậc 1 / 2 / 3) | Lỗi điển hình | Nghĩa trong hình |
|---|---|---|---|---|
| `gt.doc` | y = ax² + bx, độ dốc tại x = c: **2ac + b** | a=1, b=0, c 1..6 / a 1..3, b ±5, c 1..4 / a −3..4, b ±7, c ±4 | quên hệ số 2; lấy giá trị y; sai dấu b; quên nhân c | Thước tiếp tuyến: đi 1 ô ngang thì lên bấy nhiêu ô |
| `gt.dien_tich` | ∫₀ᶜ (ax + b) dx: **ac²/2 + bc** | a=1, b=0, c chẵn 2..8 / a 2;4, b 1..5, c 2..4 / a 2;4;6, b −3..6, c 2..5 | quên chia 2; lấy chiều cao cuối; bỏ b | Số ô mực dưới đường (dưới trục thì trừ) |
| `gt.tich_phan` | ∫ₚ^q 2ax dx: **a(q² − p²)** | a=1, p=0, q 2..6 / a 1..3, p 1..3, q 2..5 / p từ −3 | cộng hai cận; quên cận dưới; (q − p)² | Phần mực giữa hai vạch |
| `gt.gioi_han` | lim khi x→a của (x² − (a+b)x + ab)/(x − a): **a − b** | a 1..5, b −4..−1 / b=−a / a, b khác 0 trong ±6 | "0/0 = 0"; a + b; ngược dấu | Chiều cao của cái lỗ trên đường |
| `gt.cuc_tri` | y = ax² − 2ahx + k thấp nhất tại x = ? : **h** | a=1, h 1..6, k=0 / h −6..7, k 1..9 / a 2;3 | quên chia 2; sai dấu; lấy 0; lấy k | Cột có đáy của thung lũng |
| `gt.day_chuyen` (từ bậc 2) | y = (ax + b)², độ dốc tại c: **2a(ac + b)** | a=2, b ±3 / a 2..4, b ±5, c 1..3 | quên đạo hàm bên trong; quên 2; lấy giá trị y | Như `gt.doc`, thước dốc hơn |

| Mẫu | Ba đề cụ thể → đáp án (mảnh sai) |
|---|---|
| `gt.doc` | (1) y=x² tại 2 → **4** (2; 3~) · (2) y=2x²−x tại 3 → **11** (3; 13) · (3) y=x²−4x tại −1 → **−6** (−2; −7~; 7~) |
| `gt.dien_tich` | (1) ∫₀⁴ x dx → **8** (4; 7~) · (2) ∫₀² (4x+5) dx → **18** (26; 19~) · (3) ∫₀⁵ (6x−1) dx → **70** (29; 69~; 75) |
| `gt.tich_phan` | (1) ∫₀³ 2x dx → **9** (6; 8~) · (2) ∫₁⁵ 4x dx → **48** (52; 50) · (3) ∫₋₂⁵ 6x dx → **63** (42; 62~; 75) |
| `gt.gioi_han` | (1) (x²−x−6)/(x−3), x→3 → **5** (1; 3) · (2) (x²−25)/(x−5), x→5 → **10** (0; −10) · (3) (x²−3x−10)/(x−5), x→5 → **7** (5; 10; 8~) |
| `gt.cuc_tri` | (1) x²−10x → **5** (10; −5) · (2) x²−8x+3 → **4** (3; 8) · (3) 3x²+30x+3 → **−5** (−30; −15; 5) |
| `gt.day_chuyen` | (2) (2x+2)² tại 1 → **16** (6; 8) · (3) (2x−3)² tại 2 → **4** (5; −5~; 6~) · (3) (3x−1)² tại 1 → **12** (4; 6; 5) |

### 3.3 Đại số tuyến tính

Tường là lưới ô. Ma trận trong đề làm lưới nghiêng thật theo đúng hai cột của nó. Nộp đúng thì lưới khóa lại.

| Mẫu | Đề và đáp án | Miền tham số (bậc 1 / 2 / 3) | Lỗi điển hình | Nghĩa trong hình |
|---|---|---|---|---|
| `ds.dinh_thuc` | det [a b; c d]: **ad − bc** | 0..4 / 1..6 / −5..7; định thức khác 0 | ad + bc; bc − ad; chỉ ad; a + d | Số ô mà khung nghiêng phủ (âm: khung bị lật) |
| `ds.nhan` | [a b; c d]·(x, y), tọa độ thứ nhất: **ax + by** | hệ số 0..3 / −2..5 / −5..6 | nhầm hàng với cột; lấy hàng dưới; sai dấu | Ô mà mũi tên đáp xuống |
| `ds.vuong_goc` | (a, b) ⟂ (k, c): **k = −bc/a** | a=1, b 1..4, c ±4 / a 1..4, b 1..6, c ±6 / a, c ±6, b ±8, \|a\| > 1; luôn chia hết, đáp án có cả hai dấu | sai dấu; quên chia a; nhầm vai a và b | Hai thanh thước khớp góc vuông |
| `ds.suy_bien` | det [a b; c k] = 0: **k = bc/a** | a=1, b 1..4, c ±4 / a, b 1..6, c ±6 / ±8, \|a\| > 1; luôn chia hết, đáp án có cả hai dấu | sai dấu; quên chia a; b + c − a | Khung bẹp thành một đường |
| `ds.he` | mx + y = s, x − y = d: **x** | m=1 / m 1;2 / m 2..4, nghiệm âm | lấy y; cộng xong quên chia; sai dấu | Chỗ hai thanh cắt nhau |
| `ds.tri_rieng` (bậc 3) | [a b; c d], biết một trị riêng a + b, tìm trị riêng kia: **a − c** | a 1..7, b 1..5, c 1..6, a ≠ c | lấy vết; lấy lại trị đã cho; lấy định thức | Hướng còn lại giãn mấy lần |

| Mẫu | Ba đề cụ thể → đáp án (mảnh sai) |
|---|---|
| `ds.dinh_thuc` | (1) [2 2; 2 4] → **4** (12; 3~) · (2) [6 4; 1 3] → **14** (9; −14) · (3) [6 −3; 4 1] → **18** (6; −18; −22) |
| `ds.nhan` | (1) [1 3; 0 2]·(3,1) → **6** (2; 16) · (2) [−1 1; 5 2]·(−1,4) → **5** (21; 6~) · (3) [−5 1; 0 6]·(−3,−2) → **13** (−12; 12~; 11~) |
| `ds.vuong_goc` | (1) (1,2) ⟂ (k,−3) → **6** (−6; 5~) · (2) (4,6) ⟂ (k,−6) → **9** (−9; 36) · (3) (5,−4) ⟂ (k,5) → **4** (−4; 20; −5) |
| `ds.suy_bien` | (1) [1 1; 4 k] → **4** (−4; 1) · (2) [1 5; 1 k] → **5** (1; 4~) · (3) [−5 5; −2 k] → **2** (8; 3; 4~) |
| `ds.he` | (1) x+y=9, x−y=1 → **5** (10; 8) · (2) 2x+y=5, x−y=1 → **2** (6; 4) · (3) 4x+y=33, x−y=2 → **7** (35; 31; −7) |
| `ds.tri_rieng` | (3) [7 2; 6 3], đã biết 9 → **1** (10; 9; 2~) · (3) [5 1; 2 4], đã biết 6 → **3** (9; 6; −3) · (3) [2 3; 4 1], đã biết 5 → **−2** (3; 5; 2) |

### 3.4 Xác suất thống kê

Tường là khay hạt: hạt tròn hoặc vuông, đặc hoặc rỗng, phân biệt bằng hình và độ sẫm. Số hạt đúng bằng số trong đề. Nộp đúng thì hạt rơi vào ô.

| Mẫu | Đề và đáp án | Miền tham số (bậc 1 / 2 / 3) | Lỗi điển hình | Nghĩa trong hình |
|---|---|---|---|---|
| `xs.rut_hai` | n hạt, r hạt sẫm. Bậc 1: rút 1, P(sẫm) = **r/n**. Bậc 2: rút 2 không trả lại, P(cả hai sẫm) = **r(r−1)/(n(n−1))**. Bậc 3: P(đúng một sẫm) = **2r(n−r)/(n(n−1))** | n 3..8 / 3..6 / 4..7 | có trả lại; rút một; quên hai thứ tự | Khay hạt thật, đếm được |
| `xs.ky_vong` | X nhận vài giá trị với xác suất phần tư: **Σ x·p**, luôn nguyên | 2 giá trị, ½–½ / 2 giá trị, ¼–¾ / 3 giá trị | trung bình cộng thường; giá trị hay gặp nhất; gán nhầm trọng số | Điểm thăng bằng của thanh hạt |
| `xs.to_hop` | Chọn k trong n: **C(n,k)**. Bậc 3: phải có hạt đánh dấu, **C(n−1,k−1)** | n 3..6, k=2 / n 4..8, k 2;3 / n 7..10, k 3;4, luôn có hạt đánh dấu | tính cả thứ tự; nhân n·k; quên điều kiện | Số khung chọn được |
| `xs.it_nhat` (từ bậc 2) | Mỗi lượt sáng với xác suất 1/m, k lượt độc lập, P(ít nhất một): **1 − ((m−1)/m)ᵏ** | m 2..6, k=2 / m 2;3, k 3..5, mᵏ ≤ 36 | cộng xác suất; quên lấy phần bù; P(mọi lượt) | Khay kết quả, phần trống là phần bù |
| `xs.dieu_kien` | Bảng 2×2, P(sẫm khi đã biết là tròn): **a/(a + c)** | ô 1..3 / 1..5 / 1..8 | chia theo hàng; chia cho tổng; P(giao) | Chỉ nhìn cột "tròn" |
| `xs.ghe_trong` | Biết trung bình của cả dãy, tìm số ở ghế trống: **(n+1)·TB − tổng** | 2 số / 3 số ≤ 8 / 3 số ≤ 12 | lấy luôn trung bình; quên đếm ghế trống; lấy cả tổng | Người vắng vẫn được tính, đúng chủ đề của trùm XS |

| Mẫu | Ba đề cụ thể → đáp án (mảnh sai) |
|---|---|
| `xs.rut_hai` | (1) 7 hạt, 5 sẫm, rút 1 → **5/7** (2/7; 6/7~) · (2) 5 hạt, 4 sẫm, cả hai sẫm → **3/5** (4/5; 3/4) · (3) 5 hạt, 2 sẫm, đúng một sẫm → **3/5** (3/10; 1/10; 7/10~) |
| `xs.ky_vong` | (1) 3 và 5, mỗi giá trị ½ → **4** (3; 2~) · (2) 1 (¼), 5 (¾) → **4** (3; 2) · (3) 1 (¼), 6 (½), 3 (¼) → **4** (10/3; 10; 3~) |
| `xs.to_hop` | (1) 2 trong 6 → **15** (30; 8) · (2) 2 trong 8 → **28** (16; 10) · (3) 3 trong 7, có hạt đánh dấu → **15** (35; 20; 14~) |
| `xs.it_nhat` | (2) 1/5, 2 lượt → **9/25** (16/25; 1/25) · (3) 1/2, 3 lượt → **7/8** (1/8; 3/8; 3/4~) · (3) 1/3, 3 lượt → **19/27** (8/27; 1/27; 20/27~) |
| `xs.dieu_kien` | (1) [1 3; 2 3] → **1/3** (1/4; 1/9) · (2) [1 2; 5 5] → **1/6** (5/6; 1/3) · (3) [8 7; 2 3] → **4/5** (8/15; 2/5; 1/5) |
| `xs.ghe_trong` | (1) 3, 6, ?, TB 5 → **6** (5; 15) · (2) 2, 3, 5, ?, TB 5 → **10** (5; 6) · (3) 12, 2, 7, ?, TB 9 → **15** (36; 16~; 17~) |

Bảng 2×2: hàng là sẫm/nhạt, cột là tròn/vuông, viết [a b; c d].

### 3.5 Toán Cao Cấp: mỗi đề nối hai môn

| Mẫu | Cầu nối | Đề và đáp án | Lỗi điển hình | Nghĩa trong hình |
|---|---|---|---|---|
| `tcc.dan_dien_tich` | GT×ĐS | Miền dưới y = 2kx, 0 ≤ x ≤ q, qua ma trận A. Diện tích mới: **kq²·\|det A\|** | quên nhân định thức; ad + bc; cộng thay vì nhân; dùng vết | Vệt mực nằm trên lưới bị giãn |
| `tcc.mat_do` | GT×XS | Mật độ f(x) = 2x/c² trên [0, c]. P(X ≤ k) = **k²/c²**; bậc 3: P(X ≥ k) = **1 − k²/c²** | coi như phân bố đều; lấy phần bù; lấy f(k) | Phần mực là xác suất |
| `tcc.mot_buoc` | ĐS×XS | A có x hạt, B có y. Mỗi bước, tỉ lệ s ở A giữ lại, tỉ lệ m ở B sang A. Số hạt kỳ vọng ở A sau một bước: **sx + my** | dùng nhầm cột ma trận; quên phần từ B; lấy số ở B | Hạt chảy giữa hai ô |
| `tcc.chieu` | ĐS×XS | Hai mẫu y = (y₁, y₂), hướng x = (x₁, x₂). k để kx gần y nhất: **(x·y)/(x·x)** | quên chia x·x; cộng thẳng; nhân chéo | Bóng của mũi tên trên thanh |
| `tcc.phuong_sai` | ĐS×XS | Hiệp phương sai [a b; b d]. Var(X+Y) = **a + d + 2b**; bậc 3: Var(X−Y) = **a + d − 2b** | quên 2b; chỉ cộng một b; sai dấu; lấy định thức | Độ xòe của đám hạt theo đường chéo |

| Mẫu | Ba đề cụ thể → đáp án (mảnh sai) |
|---|---|
| `tcc.dan_dien_tich` | (1) y=2x, tới 4, [1 0; 0 2] → **32** (16; 18) · (2) y=4x, tới 3, [3 0; 2 1] → **54** (18; 36) · (3) y=4x, tới 3, [2 1; 1 2] → **54** (18; 90; 36) |
| `tcc.mat_do` | (1) 2x/16, X ≤ 3 → **9/16** (3/4; 3/8) · (2) 2x/25, X ≤ 2 → **4/25** (1/5; 3/25~) · (3) 2x/64, X ≥ 6 → **7/16** (9/16; 3/16; 1/2~) |
| `tcc.mot_buoc` | (1) 4 và 12, giữ ¾, sang ½ → **9** (6; 10~) · (2) 24 và 8, giữ ½, sang ¼ → **14** (12; 16) · (3) 24 và 8, giữ ¾, sang ½ → **22** (18; 10; 23~) |
| `tcc.chieu` | (1) y=(6,2), x=(1,1) → **4** (2; 3~) · (2) y=(2,6), x=(1,1) → **4** (8; −4) · (3) y=(6,−2), x=(1,−1) → **4** (8; 6; −8) |
| `tcc.phuong_sai` | (1) [4 1; 1 1], X+Y → **7** (6; 8~) · (2) [9 3; 3 8], X+Y → **23** (63; 11) · (3) [9 −2; −2 2], X−Y → **15** (7; 14; 16~) |

Đề TCC dài hơn. Bảng đồng hồ ở mục 4 cộng thêm 50% cho TCC.

### 3.6 Đã kiểm gì

23 mẫu. Mỗi mẫu ở mỗi mức chạy 10.000 seed bằng script tạm ngoài kho; test thật phải viết lại khi làm (mục 8.5).

| Kiểm | Kết quả |
|---|---|
| Đáp án tính lại bằng cách khác (sai phân, tích phân số, đếm hết trường hợp, diện tích đa giác, thử nghiệm) | 0 sai |
| Mảnh sai trùng đáp án, hoặc hai mảnh sai bằng nhau (so phân số tối giản) | 0 |
| Cùng seed cho cùng đề | đúng hết |
| 10.000 trận × 12 đề, theo từng môn và mức | 0 đề trùng trong một trận |
| Chiến thuật mù "luôn lấy số nhỏ nhất / lớn nhất / giữa" | trúng cao nhất 41% khi có 3 mảnh, 35% khi có 4 mảnh |

Từ đợt bật ba trùm, `tests/sim/nhot_math.test.ts` duyệt **toàn miền tham số** (miền lớn thì lấy cách quãng), không chỉ theo seed. Test chặn bốn lỗi người soát toán đã nêu:

- Hình trên tường: mọi nét, kể cả nét chỉ hiện khi nộp đúng, nằm trong khung 184×124. `src/render/nhot-figure.ts` tính tỉ lệ từ tất cả các điểm sẽ vẽ; quá dẹt thì giãn riêng từng trục.
- `ds.vuong_goc`, `ds.suy_bien`: đáp án có cả hai dấu; có mảnh trái dấu thì cũng có mảnh sai cùng dấu với đáp án.
- `xs.to_hop` bậc 3: luôn có điều kiện, đáp án ở giữa miền lớn hơn bậc 2.
- Đáp án nguyên thì mọi mảnh nguyên; đáp án phân số thì mọi mảnh phân số.

Hai điều rút ra:

- **Phải trộn thứ hạng.** Bản nháp đầu chọn mảnh sai theo thứ tự cố định, và ở ĐS chỉ cần lấy số có trị tuyệt đối nhỏ nhất là trúng khoảng 54%. Bộ sinh phải rút trước thứ hạng của đáp án đúng, rồi mới chọn mảnh sai cho khớp.
- **Vài mẫu có ít đề.** `xs.it_nhat` bậc 2 chỉ có 4 đề, `xs.to_hop` bậc 1 có 4, `gt.dien_tich` bậc 1 có 4. Trong một trận không trùng, nhưng người chơi nhiều vòng sẽ gặp lại. Chấp nhận được: nhớ được đáp án là đã học được.

Các ví dụ thứ hai và thứ ba ở những mẫu chỉ có hai bậc (`gt.day_chuyen`, `ds.tri_rieng`, `xs.it_nhat`) được chọn tay và tính tay.

### 3.7 Hiện phép tính trên màn hình

Chữ và số do lớp DOM vẽ, theo luật "không chữ trong hình" của `AGENTS.md`. Canvas chỉ vẽ đường cong, lưới, hạt.

- **Bảng đề:** góc trên phải, chỗ của dòng mục tiêu (dòng này ẩn trong Trang Riêng), rộng tối đa khoảng 260 px, cao tối đa 60 px. Giữa màn hình phía trên đã vướng thanh đội (rộng 196 px từ mép trái).
- **Mảnh:** nhãn DOM bám theo mảnh, cùng cách với nhãn `.chance` hiện có. Tối thiểu 26×16 px; phân số cao khoảng 24 px.
- **Bố cục toán:** phân số, ma trận 2×2, tích phân, tổ hợp dựng bằng lưới CSS, mỗi loại một khuôn. Không dùng MathML: [trình duyệt hỗ trợ rộng từ 2023](https://developer.mozilla.org/en-US/docs/Web/MathML), nhưng nét chữ khó khớp HUD và cách trình đọc màn hình xử lý không đều.
- **Cỡ Rất lớn (×1,3):** chữ khoảng 11 px, hai tầng khoảng 26 px, còn vừa bảng theo tính toán. Đề TCC có cả tích phân và ma trận là chỗ chật nhất, phải chụp thử.
- **Dấu âm** dùng "−" rộng bằng chữ số, không dùng gạch nối.
- **Trình đọc màn hình:** phần nhìn đặt `aria-hidden`, kèm một câu đầy đủ từ locales, đọc một lần khi ra đề. Ví dụ: "Định thức ma trận hai nhân hai. Hàng một: 6, âm 3. Hàng hai: 4, 1. Mảnh từ trái sang: âm 22, 18, 6, âm 18."

## 4. Theo mức khó

### 4.1 Bảng

| | Nhẹ nhàng | Vừa sức | Thử thách | Nghịch lý |
|---|---|---|---|---|
| Bậc đề | 1 | 2 | 2 và 3 | 3 |
| Số mảnh (đúng + sai) | 1 + 2 | 1 + 3 | 1 + 3 | 1 + 3 |
| Nấc giáp giữa tuyến / cuối | 2 / 2 | 2 / 3 | 2 / 3 | 4 / 4 |
| Giờ mỗi đề | không có | không có | 30 giây | 20 giây |
| Trần của cả trang | 25 giây | 30 giây | không có | không có |
| Hết trần: phản kích | 6% máu tối đa | 8% máu tối đa | không có | không có |
| Khoảng lặng đầu đề | 7 giây | 6 giây | 7 giây (GT 10) | 2,5 giây |
| Nhịp đòn của trùm | 300 tick | 210 | 300 | 110 |
| Nộp sai | đề mới, khóa nhặt 1 giây | thêm một đòn phạt, giáp mọc 1 nấc | như trái, khóa nhặt dài dần | như trái |
| Khóa nhặt sau chuỗi sai | 1 giây | 3, 4, 5 giây | 1, 2, 3 giây | 2, 3, 4 giây |
| Cách nộp | đánh thường, mảnh bay | đánh thường, mảnh bay | đánh thường, mảnh bay | **cận chiến** |
| Bị trúng đòn khi giữ mảnh | giữ | giữ | giữ | rơi |
| Dòng nhắc công thức | luôn hiện | lần đầu gặp mỗi mẫu, và sau 3 lần sai | sau 4 lần sai | không |

Bảng là số của ĐS. Sau khi đo bằng bot, hai trùm kia khác vài chỗ: XS ở Vừa sức nhịp đòn 240, nhịn 6 giây; GT ở Vừa sức nhịn 4 giây. Thử thách nhịn 8 giây khi người chơi ở trên bệ, GT nhịn 10. Trùm chỉ nứt giáp sẵn khi ăn đủ 4,5% máu (`crackAt`) lúc báo.

Giáp không mọc quá số nấc ban đầu. Toàn bộ khác biệt là tham số trong `difficulty.json`, kể cả `nhotMelee: 1`; trong mã không có câu "nếu là Nghịch lý".

### 4.2 Tùy chọn "Hỗ trợ phép tính"

Nằm trong Cài đặt, dùng được ở mọi mức, **mặc định Tắt**.

| Lựa chọn | Tác dụng | Còn phải tính không |
|---|---|---|
| Tắt | Theo mức khó | Có |
| Thêm giờ và gợi ý | Bỏ mọi đồng hồ, kể cả trần của trang, luôn hiện công thức, sau 10 giây làm mờ một mảnh sai | Có |
| Đánh thay phép tính | Mỗi 500 sát thương cũng làm vỡ một nấc | **Không** |

Lựa chọn thứ ba bỏ yêu cầu "phải tính mới qua". Tôi đề xuất vẫn giữ: có người khó tính nhẩm, và truyện không nên bị khóa sau một kỹ năng. Người chơi phải tự bật, game không nhắc nhở, không trừ gì. Bỏ đồng hồ cũng khớp [WCAG 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html). Cài đặt được đọc lúc vào phòng, vì sim phải lặp lại được.

## 5. Chống đoán mò và công bằng

Tính bằng chuỗi Markov trên số nấc giáp:

| Trường hợp | Chọn bừa: qua ngay không sai | Chọn bừa: qua trong 10 lần | Chọn bừa: số lần trung bình | Làm đúng 90%: số lần trung bình |
|---|---|---|---|---|
| Nhẹ nhàng | 11,1% | 89,6% | 6 | 2,2 |
| Vừa sức, giữa / cuối | 11,1% / 3,7% | 57,7% / 23,0% | 12 / 33 | 2,3 / 3,6 |
| Thử thách, giữa / cuối | 6,3% / 1,6% | 38,8% / 10,8% | 20 / 72 | 2,3 / 3,6 |
| Nghịch lý, giữa / cuối | 1,6% / 0,4% | 10,8% / 2,8% | 72 / 232 | 3,6 / 4,8 |

- **Nhẹ nhàng vẫn đoán mò được.** Đây là chủ ý: sai không mọc giáp. Muốn chặt hơn thì cho mọc giáp, trung bình thành 12 lần.
- Ở Vừa sức, đoán mò tốn số lần thử gấp khoảng 5 (giữa tuyến) tới 9 lần (trận cuối) so với người tính đúng 90%, và mỗi lần sai kèm một đòn phạt. Mức cao hơn thì chênh hơn nữa.
- Nếu ai đó tìm ra mẹo trúng 45%, trận cuối Vừa sức vẫn cần trung bình 15 lần.
- Bấm liên tục vô ích: mảnh khóa 75 tick đầu, chỉ giữ được một mảnh, đề đổi sau mỗi lần nộp.

**Đo lại 25/12/2026** (cặp An + Quang; bot chậm và giỏi 32 seed, đoán bừa 64 seed; ở mức có trần, "qua" nghĩa là phá hết giáp trước khi trang khép):

- Bot chậm, có trang so với tắt trang: Nhẹ nhàng 100% ở cả 18 phòng, thêm 20–37 giây. Vừa sức giảm nhiều nhất 6 điểm, thêm 32–38 giây.
- Thử thách: trận cuối môn còn 41–81%, thêm 51–76 giây (chưa đạt đích 45). `a2.gt_cuoi` tụt 47 điểm, `c1.gt_cuoi` tụt 38 (chưa đạt đích 20). Phòng giữa tuyến tụt nhiều nhất 6 điểm, thêm 36–46 giây.

**Không chết oan**

1. Mọi đòn trong Trang Riêng là đòn cũ của trùm, dùng tín hiệu cũ, báo trước ít nhất 24 tick. Không thêm tín hiệu nguy hiểm mới.
2. Đòn phạt, đòn hết giờ và đòn phản kích lúc trang khép dừng ở 1 máu. Đòn thường của trùm vẫn có thể hạ người chơi.
3. Mỗi lúc chỉ có một đòn; vùng nguy hiểm không phủ quá nửa sân.
4. Vào, ra và lúc đồng đội thay chỗ đều bất tử; ra khỏi trang có thêm 60 tick an toàn.
5. Nộp sai thì bảng hiện kết quả đúng của đề vừa rồi, để biết mình sai ở đâu.

## 6. Hình chuyển cảnh

### 6.1 Cách dựng

Chụp khung hình hiện tại vào một canvas ẩn, cắt thành ô 16 px (30 cột × 17 hàng, tối đa 510 ô), rồi vẽ lại từng ô theo tọa độ nguyên. Mỗi ô có một ngưỡng, ô nào tới lượt thì lật sang nền mới. Đây là ý "mặt nạ quyết định thứ tự hiện" của [bộ sinh wipe này](https://c.eev.ee/particle-wipe-generator/), làm theo ô nên không cần shader, không đọc điểm ảnh, không làm mờ. Thứ tự ô là chỗ mỗi môn có nét riêng:

| Cõi | Thứ tự và kiểu gấp | Nền trong cõi | Màu nền | Vật ở sân |
|---|---|---|---|---|
| GT | Cột ô trượt lên xuống theo một đường cong, từ trùm lan ra hai bên | Giấy kẻ ô thưa, một đường cong lớn | `c.bg.gt.*` | Mảnh là miếng giấy can có mép cong |
| ĐS | Cả lưới nghiêng theo hai cột ma trận rồi khóa vuông lại | Lưới ô to, bốn khung lớn | `c.bg.ds.*` | Mảnh là ô vuông có khấc |
| XS | Ô rơi thành hạt, đậu lại thành hàng | Khay hạt, dãy ghế trống | `c.bg.xs.*` | Mảnh là khay nhỏ đựng hạt |
| TCC | Ba dải chạy cùng lúc, mỗi dải một kiểu, đan qua nhau | Ba lớp mỏng: đường cong, lưới, hạt | tông trung tính + kem `#fff3c4` ở giữa | Mảnh có ba khấc |

Nền theo luật nền yên (`docs/art/09`): lớp xa sáng, ít tương phản, tối đa tám vật lớn, hoa văn chênh không quá 8 L*. Chỗ sau bảng đề và sau mảnh để trống. Hà không xuất hiện dưới bất kỳ dạng nào; ghế trống ở cõi XS chỉ là ghế.

### 6.2 Vào: 78 tick

| Tick | Hình | Tiếng |
|---|---|---|
| 0–11 | Mọi thứ đứng im. Mép giấy quanh màn hình hiện một viền mực 4 px | Nhạc hạ xuống, còn một nốt ngân |
| 12–47 | Ô lật theo thứ tự của môn, bắt đầu từ trùm. Hai nhân vật giữ nguyên, không bị cắt | Tiếng gấp riêng của môn |
| 48–59 | Nền mới đủ. Sàn vạch một nét từ giữa ra hai bên | Tiếng giấy căng |
| 60–77 | Giáp hiện từng tấm trên thân trùm, bảng đề mở ra | Mỗi tấm một tiếng cài, cao dần |

### 6.3 Ra: 40 tick

| Tick | Hình | Tiếng |
|---|---|---|
| 0–9 | Tấm giáp cuối vỡ. Hình trên tường hoàn chỉnh, đứng yên | Tiếng vỡ, rồi lặng 6 tick |
| 10–33 | Ô lật ngược từ mép về trùm, nhanh hơn lúc vào | Tiếng giấy mở, chạy ngược |
| 34–39 | Phòng cũ nguyên vẹn, trùm quỳ | Nhạc trở lại đủ lớp |

### 6.4 Bản giảm chuyển động và nhấp nháy

Bật cùng `reduceFlash`: không trượt, không nghiêng, không rung. Khung cũ giữ 12 tick, đổi thẳng sang nền mới, viền mực và chữ báo đứng yên đủ thời gian còn lại. Số tick của sim không đổi. Cả lượt chuyển chỉ đổi độ sáng toàn màn hình một lần, dưới ngưỡng ba lần một giây của [WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html).

### 6.5 Khóa hình cần thêm

| Khóa | Nội dung |
|---|---|
| `bg/{gt,ds,xs,tcc}/far_rieng`, `mid_rieng` | 8 lớp nền (theme của phòng giữ nguyên, chỉ đổi biến thể) |
| `tile/rieng/solid`, `platform` | Sàn giấy; màu theo môn |
| `prop/prop.nhot.manh_{gt,ds,xs,tcc}` | Mảnh: `idle`, `held`, `fly`, `right`, `wrong` |
| `boss/boss.{gt,ds,xs,tcc}` thêm `cast.nhot`, `nhot.stagger` | Dáng gấp trang, dáng loạng choạng |
| `prop/prop.nhot.giap` | Tấm giáp: `on`, `crack`, `break`; gắn theo tâm trùm |

Thiếu hình thì game tự lùi về hình vẽ bằng mã. Nền cõi phải nạp ngay lúc vào phòng, vì khung đầu của một nền mới hiện dùng ảnh chưa xử lý ánh sáng.

**Hiệu năng, ước lượng chưa đo:** hai canvas ẩn 480×270 tốn khoảng 1 MB; tối đa 510 lần `drawImage` nhỏ mỗi khung trong khoảng 36 tick. Theo khuyến nghị của [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas): vẽ sẵn ra canvas ẩn, tọa độ nguyên. Ngưỡng nhận: không khung nào quá 16 ms trên máy yếu nhất đang dùng để thử.

## 7. Tiếng

Tất cả tổng hợp bằng Web Audio theo khuôn `sfx.json` có sẵn. Không giọng người, không tệp thu. Âm lượng dưới đây là mức so sánh, phải chuẩn lại bằng bộ đo của dự án. Trạng thái: đề xuất, chưa ai nghe.

| Cue | Khi nào | Cách tạo | Dài | Âm lượng | Phụ đề |
|---|---|---|---|---|---|
| `cue.sim.nhot_bao` | Bắt đầu báo | tam giác 98→147 Hz, vào chậm 0,3 s; nhiễu lọc dải 400→1600 Hz | 1,4 s | 0,35 | (Mép giấy cong lên) |
| `cue.sim.nhot_nut` | Giáp nứt sẵn | nhiễu ngắn, cộng hưởng 1500 và 2700 Hz | 0,15 s | 0,3 | (Giáp nứt một nấc) |
| `cue.sim.nhot_vao_gt` | Vào cõi GT | răng cưa 110→440 Hz trượt liền, lọc thấp 900 Hz; tiếng giấy | 1,1 s | 0,35 | (Căn phòng uốn thành đường cong) |
| `cue.sim.nhot_vao_ds` | Vào cõi ĐS | tam giác 147 rồi 220 rồi 330 Hz, ba nấc rời; tiếng khớp gỗ | 1,1 s | 0,35 | (Căn phòng nghiêng rồi khóa vuông) |
| `cue.sim.nhot_vao_xs` | Vào cõi XS | 14 tiếng hạt 1200–2600 Hz, thưa rồi dày, thời điểm cố định | 1,1 s | 0,3 | (Hạt rơi, xếp thành hàng) |
| `cue.sim.nhot_vao_tcc` | Vào cõi TCC | ba lớp trên ở mức nhỏ, lệch nhau 0,12 s | 1,4 s | 0,35 | (Ba tiếng gấp đan vào nhau) |
| `cue.sim.nhot_giap` | Mỗi tấm giáp cài | gõ 700 Hz, mỗi tấm cao thêm một bậc | 0,1 s | 0,25 | (Trùm mặc giáp) |
| `cue.sim.nhot_de` | Ra đề | giấy lật, sin 587 Hz | 0,25 s | 0,2 | (Đề mới) |
| `cue.sim.nhot_dat_nut` | Sàn nứt | theo `sfx.json` | | | (Mặt sàn nứt) |
| `cue.sim.nhot_dat_len` | Bệ bay lên | theo `sfx.json` | | | (Đất bay lên thành bệ) |
| `cue.sim.nhot_dat_ha` | Bệ hạ xuống | theo `sfx.json` | | | (Bệ đất hạ xuống) |
| `cue.sim.nhot_nhat` | Nhặt, đổi mảnh | giấy 3200→1800 Hz, tam giác 600→800 Hz | 0,12 s | 0,2 | (Nhặt mảnh) |
| `cue.sim.nhot_nem` | Mảnh bay | nhiễu lọc dải 900→3000 Hz | 0,3 s | 0,25 | (Mảnh bay đi) |
| `cue.sim.nhot_dung` | Đáp án đúng | tam giác 440 + 660 Hz, thêm 880 Hz sau 0,08 s | 0,4 s | 0,3 | (Khớp: giáp vỡ một nấc) |
| `cue.sim.nhot_sai` | Đáp án sai | tam giác 262 + 277 Hz, tiếng gãy khô | 0,3 s | 0,25 | (Lệch: mảnh gãy) |
| `cue.sim.nhot_gio` | Còn 5 giây | gõ gỗ 500 Hz, mỗi giây một tiếng | 0,08 s | 0,2 | (Sắp hết giờ) |
| `cue.sim.nhot_quat` | Mỗi giây trong 5 giây cuối của trần | nhiễu lọc dải 700→1500 Hz, gõ khô 390 và 910 Hz | 0,2 s | theo `sfx.json` | (Trùm xòe phiến giấy, sắp phản kích) |
| `cue.sim.nhot_khep` | Trùm phản kích lúc trang khép | nhiễu 2400→400 Hz, hai tiếng đập 130 Hz, tam giác 150→70 Hz | 0,35 s | theo `sfx.json` | (Trang khép, trùm phản kích) |
| `cue.sim.nhot_ra` | Hết giáp, mở trang | nhiễu 500→4000 Hz mở dần, quãng năm 220 + 330 Hz | 0,7 s | 0,4 | (Trang giấy mở ra) |

**Nhạc trong cõi.** Giữ đúng bài và nhịp của trùm, bỏ trống và lớp căng thẳng, hạ lọc thấp xuống khoảng 1200 Hz, rồi thêm một lớp nền nhỏ. Người chơi vẫn nghe mình ở trong cùng trận.

| Cõi | Lớp nền | Nhịp |
|---|---|---|
| GT | Một nốt trượt rất chậm quanh nốt gốc | liền, không vạch nhịp |
| ĐS | Hai nốt cách quãng năm, tắt mở theo ô | đều, vuông |
| XS | Tiếng hạt thưa, thỉnh thoảng hụt một nhịp | lệch, thưa |
| TCC | Ba lớp trên, mỗi lớp một phần ba | xen kẽ |

**Không gian.** Bộ trộn chưa có vang. Thêm một đường gửi vang ngắn cho kênh `sfx`: xung vang tự sinh từ nhiễu tắt dần, lọc khoảng 500–5000 Hz, đưa vào `ConvolverNode` ([cách làm](https://blog.gskinner.com/archives/2019/02/reverb-web-audio-api.html), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/ConvolverNode)). Không gửi kênh tín hiệu vào vang, để tiếng báo đòn luôn khô và rõ.

**Không lẫn với tín hiệu nguy hiểm.** Tín hiệu có mức ưu tiên 3 và tự dìm nhạc; cue ở đây tối đa mức 2. Tránh 1568 Hz ngân cao (đỡ được), răng cưa rè 118 Hz lặp hai lần (không đỡ được), 988 Hz ba tiếng gắt (chắc chắn trúng), và lách cách 2300 Hz (có thể trúng). Tiếng hạt cõi XS gần nhất với tín hiệu cuối này, nên chỉ kêu khi chuyển cảnh, lúc không có đòn nào.

## 8. Dữ liệu và mã

### 8.1 Dữ liệu

```jsonc
// content/combat/nhot.json (mới)
{
  "rules": { "in": 78, "out": 40, "deal": 45, "fly": 18, "reward": 150, "crackAt": 0.03, "meleeRange": 44, "spots": [72, 184, 296, 408] },
  "bosses": {
    "boss.ds": { "subject": "ds", "at": { "skirmish": 0.75, "final": 0.3 }, "attacks": ["sweep", "gap"],
                 "types": ["ds.dinh_thuc", "ds.nhan", "ds.vuong_goc", "ds.suy_bien", "ds.he", "ds.tri_rieng"] }
  },
  "types": { "ds.dinh_thuc": { "minTier": 1, "ranges": { "2": { "a": [1, 6], "b": [1, 4], "c": [1, 4], "d": [1, 6] } } } }
}
```

Tham số theo mức đi vào `difficulty.json` như mọi tham số trùm: `nhotWarn`, `nhotTier`, `nhotWrongN`, `nhotArmorMid`, `nhotArmorFinal`, `nhotClock`, `nhotCap`, `nhotTimeoutDmg`, `nhotQuiet`, `nhotGap`, `nhotRegrow`, `nhotMelee`, `nhotDrop`, `nhotHintAfter`. Chỉ `nhotWarn` có đuôi `Warn` nên được nhân hệ số báo trước.

### 8.2 Chỗ móc trong sim

| Tệp | Việc |
|---|---|
| `src/sim/ext/nhot_math.ts` (mới) | Sinh đề, tính đáp án, sinh mảnh sai. Hàm thuần, số nguyên và phân số tối giản, không dùng `Math.pow`, `**` hay số thực để so đáp án |
| `src/sim/ext/nhot.ts` (mới) | Máy trạng thái `bao → vao → de → danh → dung/sai → ra → thuong`, giữ trong `room.nhot`, dữ liệu thuần |
| `src/sim/sim.ts` | Gọi `stepNhot(w)` trước vòng tick địch. Khi đang ở trong cõi: bỏ qua tick thường của trùm, `gimmick.tick`, `stepWaves` và mục tiêu phòng |
| Nộp mảnh | Mức ném: bắt khung ra đòn của đòn thường trong `stepNhot`. Nghịch lý: `hitHooks`, kiểm đòn thường và khoảng cách |
| Khóa máu | Trong `hitHooks`: trả lại máu trùm nếu đang có giáp, và kẹp máu ở mốc kích hoạt. Hàm này chạy trước khi xét hạ gục |
| `src/sim/team.ts` | Từ chối Tag và Assist bằng `deny(...)` sẵn có; đồng đội vào thay thì đặt lại khoảng lặng |
| Hình học | Lưu rồi thay `solids`, `platforms`, chiều rộng phòng, vị trí; trả lại lúc ra. ĐS đang làm việc này khi ép phòng |
| Bộ đòn | Mỗi trùm mở hàm "ra một đòn đơn" từ mã đòn hiện có, không viết đòn mới |

**Ngẫu nhiên:** dòng riêng, khởi từ seed phòng + mã trùm + lần thứ mấy. Không rút từ `s.rng`, nếu không mọi trận cũ sẽ đổi diễn biến và làm hỏng test cân bằng.

### 8.3 Snapshot, HUD, cài đặt

```ts
// ĐỀ NGHỊ SỬA HỢP ĐỒNG: SimSnapshot.nhot?, SimConfig.mathHelp?
interface NhotView {
  step: 'bao' | 'vao' | 'de' | 'danh' | 'dung' | 'sai' | 'khep' | 'ra' | 'thuong';
  t: number; total: number; subject: 'gt' | 'ds' | 'xs' | 'tcc';
  armor: number; armorMax: number; melee: boolean;
  q: { type: string; params: number[] } | null;
  pieces: { ix: number; value: [number, number]; x: number; y: number }[];
  held: number | null; clock: number | null; hint: 0 | 1 | 2; dim: number | null;
  cap: { left: number; total: number } | null;   // trần của cả trang, null = mức này không có
  reveal: [number, number] | null;   // chỉ có ở bước 'sai'
}
```

Snapshot không có cờ "mảnh nào đúng", nên giao diện và bot không thể vô tình lộ đáp án. HUD thêm bảng đề, nhãn mảnh, hàng nấc giáp trên thanh máu trùm (khấc có hình, không chỉ màu). Cài đặt thêm `mathHelp: 'off' | 'time' | 'fight'`.

### 8.4 Chữ

| Tệp | Khóa |
|---|---|
| `locales/vi/ui.json` | `ui.nhot.ten`, `ui.nhot.bao`, `ui.nhot.nem`, `ui.nhot.can_chien`, `ui.nhot.nhac.<mẫu>`, `ui.nhot.de.<mẫu>`, `settings.mathHelp*` |
| như trên | `a11y.nhot.<mẫu>`: câu đọc đầy đủ, một khóa có `{a}`, `{b}`…; `a11y.nhot.so_am`, `a11y.nhot.phan_so`, `a11y.nhot.manh` |
| `locales/vi/subtitles/sfx.json` | `sub.sim.nhot_*`, một khóa cho mỗi cue |
| `content/combat/cues.json`, `content/audio/sfx.json` | cue và patch tương ứng |

Trùm không nói. Câu bark nếu có, dưới 40 ký tự, không chê người tính sai.

### 8.5 Bot và test

- **Bot:** thêm `thinkNhot` đứng đầu chuỗi suy nghĩ. Nó đọc `q.params`, tự tính đáp án bằng **cách thứ hai** (như script kiểm), chờ một thời gian giả lập (bot tốt 5 giây, bot chậm 12 giây), đi lấy mảnh, nộp. Bot chậm trả lời sai 15%. Nhờ vậy sáu tuyến vẫn tới kết và công thức trong sim được kiểm chéo ở mỗi lượt chạy.
- **Test:** 10.000 seed cho mỗi mẫu và mức (đáp án đúng, mảnh khác nhau, có ít nhất một lỗi điển hình); 12 đề liên tiếp không trùng; chiến thuật mù không quá 45%; cùng seed và phím cho cùng kết quả; hình học và vật cần giữ y nguyên sau khi ra; không phím nào làm kẹt trong cõi; tắt `nhot` thì các trận cũ không đổi một tick.
- **Cân bằng:** `play()` đang giới hạn 180–240 giây; trận cuối XS của bot tốt đã 123 giây ở Vừa sức và 142 ở Nghịch lý. Phải đo lại, có thể nâng giới hạn.

**Thời lượng thêm, ước lượng** (giả sử 14 giây một lần thử, đúng 90%, Vừa sức): giữa tuyến khoảng 36 giây, trận cuối khoảng 55 giây. Một tuyến có ba trùm thêm khoảng 2 phút; có TCC thì khoảng 4 phút. Nếu quá dài, giảm nấc giáp trước, không giảm giờ tính.

### 8.6 Thứ tự làm

1. **Thử trên ĐS, phòng `room.b2.mach_chuyen`.** B2 là tuyến mẫu; đáp án ĐS luôn là số nguyên nên chưa cần khuôn phân số; định thức là số ô, nhìn ra ngay; mã ĐS đã biết đổi rồi trả lại hình học. Chỉ dùng `ds.dinh_thuc`, `ds.nhan`, `ds.suy_bien`, hình tạm bằng mã, chuyển cảnh bản đơn giản.
2. Cho vài người chơi thử, đo ba số: thời gian tính, tỉ lệ đúng, số lần chết trong cõi. **Dừng lại sửa ở đây** nếu người chơi thấy như bị bắt làm bài kiểm tra.
3. Đủ mẫu ĐS, mức khó, tùy chọn hỗ trợ, bot, test.
4. GT, rồi XS (thêm khuôn phân số).
5. Chuyển cảnh, tiếng và nền hoàn chỉnh.
6. TCC, sau khi `boss.tcc` có trong mã.

## 9. Rủi ro và câu hỏi

| Rủi ro | Giảm bằng |
|---|---|
| Thành bài kiểm tra chen vào trận đánh | Hình trên tường gắn với đáp án, trùm vẫn đánh, thử với người thật ở bước 2 |
| Người chưa học ĐS hoặc XS bị kẹt | Dòng nhắc công thức, đề không giới hạn số lần, tùy chọn hỗ trợ |
| Bảng đề chật ở cỡ chữ Rất lớn | Chụp thử mọi mẫu ở ba cỡ chữ trước khi làm hình |
| Đổi rồi trả hình học sai ở phòng rộng (`hall`, `bridge`, `twin`) | Test so sánh phòng trước và sau; làm phòng `arena` trước |
| Đấu sĩ có đòn thường tầm xa bị thiệt ở Nghịch lý | Đo từng đấu sĩ; nới `meleeRange` nếu có ai không với tới |
| Trận dài thêm | Bảng thời lượng 8.5, giảm nấc giáp |

**Cần chủ dự án quyết**

1. **Có giữ lựa chọn "Đánh thay phép tính" không?** Nó cho phép qua màn mà không tính. *Đề xuất: giữ, mặc định tắt.*
2. **Mỗi trùm một lần, hay chỉ trận cuối của mỗi tuyến?** *Đề xuất: mỗi trùm một lần, trận giữa tuyến ít nấc giáp hơn.* Phương án kia bớt khoảng 1 phút mỗi tuyến.
3. **Gục trong cõi mà còn đồng đội: đồng đội vào thay, hay cả hai được thoát ra?** *Đề xuất: vào thay, giáp giữ nguyên.*
4. **Tên hiện cho người chơi là "Trang Riêng"?** *Đề xuất: có*, vì chữ "nhốt" trái với luật truyện "máy không giam ai".
5. **Nhẹ nhàng có cần chặn đoán mò không?** *Đề xuất: không*, để người chơi vì truyện đi tiếp được.
