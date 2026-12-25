# Trùm cuối: Toán Cao Cấp

> 25/12/2026. **Đã dựng ngày 25/12/2026** (`src/sim/ext/boss_tcc.ts`, `content/combat/boss_tcc.json`, `tools/gfx/bosses/tcc.ts`, nút `<tuyến>.tcc.*`). Số đang chạy nằm trong JSON; số dưới đây là đề xuất ban đầu, tính bằng tick (60 tick = 1 giây) và pixel, ở mức Vừa sức.
> ID đề xuất: `boss.tcc`. Tên hiển thị: **Toán Cao Cấp**.
> Viết tắt: GT = Giải tích, ĐS = Đại số tuyến tính, XS = Xác suất thống kê.

## 0. Quyết định đang theo

Chủ dự án, 25/12/2026: *"ý tôi là 3 con kia chưa phải boss cuối mà toán cao cấp là boss cuối nhưng mà hus không có môn nào tên 'toán cao cấp' nên phải giải thích là 3 môn gộp"*.

Quyết định này **thay** luật "không trùm hợp thể" trong đề bài (§2, §3) và `STORY_BIBLE.md` §0b. Phần còn lại của luật cũ giữ nguyên: ba trùm vẫn độc lập, vẫn đúng thứ tự theo tuyến, vẫn có cơ chế riêng. Chúng chỉ không còn là trùm cuối. Ở HUS vẫn không có môn nào tên "Toán cao cấp", và game phải nói rõ điều đó (mục 3). Các chỗ phải sửa theo nằm ở mục 9.

## 1. Tóm tắt

Hạ xong trùm thứ ba, máy hết cách thử từng môn. Nó gộp cả ba lại, dán chung một cái nhãn lấy từ bìa một tập đề cương, và "Toán Cao Cấp" hiện ra: một sợi dây ba màu thắt nút, giữa nút là khoảng trống. Trận có bốn pha. Ba pha đầu, mỗi pha là một **cầu nối có thật** giữa hai môn; pha cuối là định lý cần cả ba. Người chơi thắng bằng thứ đã học từ ba trùm trước, dùng hai thứ cùng lúc. Hạ xong, ba sợi rời nhau và lấy lại ba cái tên. Sau đó cảnh hết băng và kết của tuyến chạy y như cũ.

**Kết luận nghiên cứu**

1. "Toán cao cấp" **không có nội dung chung cho mọi trường**. Hai đề cương đọc được ([ĐH Cần Thơ, TN006](https://cns.ctu.edu.vn/images/upload/daotao/decuong/TN006.pdf); [ĐH Kinh tế – Luật](https://maths.uel.edu.vn/Resources/Docs/SubDomain/maths/DeCuong_ToanCaoCap4.0.pdf)) chỉ gồm đại số tuyến tính và giải tích, **không** có xác suất thống kê. Vì vậy câu "gộp ba môn" phải là cách gọi **trong game**, không viết như sự thật về mọi trường.
2. Ba mảng nối nhau thật, ở những chỗ biến được thành luật chơi (mục 2).
3. Trùm cuối nên là bài kiểm tra kỹ năng đã dạy: chia pha, có chỗ nghỉ, có điểm lưu, không kéo dài bằng máu, không giới thiệu luật lạ (mục 4.1).

## 2. Bảy cầu nối toán học

Mọi đòn của trùm lấy từ bảng này. Cột "Phát biểu" ghi đủ điều kiện để người học toán đọc không thấy sai.

| # | Cầu nối | Phát biểu | Thành cơ chế | Nguồn |
|---|---|---|---|---|
| 1 | GT×ĐS · **Định thức là hệ số giãn** | Đổi biến khả vi, một–một: dx dy = \|det J\| du dv. Mật độ khối lượng bị giãn k lần thì loãng đi k lần, tổng giữ nguyên | Ô nền giãn thì cột mực thấp, ô co thì cột cao; diện tích mực mỗi ô bằng nhau | [MIT](https://www.mit.edu/~ashrstnv/change-of-variables.html), [Paul's Notes](https://tutorial.math.lamar.edu/classes/calciii/changeofvariables.aspx) |
| 2 | GT×ĐS · **Yên ngựa** | Tại điểm dừng của hàm C², Hesse có trị riêng trái dấu thì đó là điểm yên ngựa: theo hướng này là đáy, theo hướng kia là đỉnh | Vùng kéo người chơi vào giữa theo chiều ngang rồi phóng cột theo chiều dọc | kiến thức chuẩn, chưa dẫn nguồn |
| 3 | ĐS×XS · **Trục chính của đám mẫu** | Ma trận hiệp phương sai đối xứng, nửa xác định dương. Vectơ riêng của nó vuông góc nhau được; trị riêng là phương sai dọc theo hướng ấy | Trùm chép vị trí người chơi, vẽ elip theo đám điểm rồi chém dọc trục dài | [Berkeley CS189](https://people.eecs.berkeley.edu/~jrs/189s22/lec/08.pdf) |
| 4 | ĐS×XS · **Bình phương tối thiểu là phép chiếu** | Nghiệm bình phương tối thiểu cho hình chiếu vuông góc của b lên không gian cột của A; phần dư vuông góc với không gian ấy | Trùm hạ đường vuông góc từ người chơi xuống trục rồi đâm theo đường đó | [Cornell CS4220](https://www.cs.cornell.edu/courses/cs4220/2026sp/lec/2026-02-20.html) |
| 5 | ĐS×XS (có giới hạn) · **Xích Markov** | Xích hữu hạn, bất khả quy, không tuần hoàn: Pⁿ hội tụ, mọi hàng tiến về cùng phân phối dừng, xuất phát ở đâu cũng vậy | Quân nhảy giữa ba ổ; cột xác suất sau mỗi bước là đúng hàng của Pᵏ | [UT Austin M346](https://web.ma.utexas.edu/users/rav/M346.S13/M346.LectureNotes.9.pdf) |
| 6 | XS×GT · **Xác suất là diện tích** | Biến ngẫu nhiên có mật độ f: P(a≤X≤b) là tích phân của f từ a tới b. Trung vị chia đôi diện tích; kỳ vọng là ∫x f(x)dx nếu tích phân hội tụ tuyệt đối | Mực dâng từ trái sang phải; đầy một nửa ở đâu thì đòn rơi ở đó | kiến thức chuẩn, chưa dẫn nguồn |
| 7 | **Cả ba** · Định lý giới hạn trung tâm nhiều chiều | Vectơ ngẫu nhiên độc lập, cùng phân phối, hiệp phương sai hữu hạn: √n(X̄−μ) hội tụ theo phân phối về N(0,Σ) | Elip bao quanh trung bình; mỗi lần số mẫu gấp bốn thì mọi bán trục còn một nửa | [Wisconsin Stat 609](https://pages.stat.wisc.edu/~shao/stat609/stat609-20.pdf), chứng minh một chiều bằng Taylor: [Harvard](https://people.math.harvard.edu/~knill/teaching/math154/handouts/lecture19.pdf) |

Cầu nối 7 là trái tim của trận: giới hạn là của GT, ma trận Σ là của ĐS, mẫu là của XS. Bỏ môn nào định lý cũng không viết ra được.

**Đã thử lại bằng máy** (numpy): ba ô rộng 128 cao 25 và ba ô rộng 32 cao 100 có cùng diện tích 3.200, tổng rộng đúng 480; phần dư bình phương tối thiểu vuông góc; phương sai dọc vectơ riêng khớp trị riêng; bảng Markov ở mục 4.4.

**Hình của trùm cũng là toán.** Sơ đồ chuẩn của nút ba lá có ba cung, tô được ba màu sao cho chỗ giao nào cũng gặp đủ ba màu, mà cả nút chỉ là **một sợi dây** ([Tricolorability](https://en.wikipedia.org/wiki/Tricolorability)).

## 3. Giải thích cái tên trong game (bắt buộc)

Người chơi phải biết ba điều, kể cả khi bỏ qua thoại: đây không phải một môn ở HUS; đây là tên gọi chung; ba môn là những môn nào.

### 3.1 Dòng mô tả dưới tên trùm

Hiện 180 tick cùng tên trùm lúc vào trận, và xem lại được ở màn tạm dừng. Mỗi câu ≤ 90 ký tự.

| Phương án | Câu 1 | Câu 2 |
|---|---|---|
| **M1 (khuyến nghị)** | Ba môn gộp làm một: Giải tích, Đại số tuyến tính, Xác suất thống kê. | Ở HUS không có môn nào tên thế này. |
| M2 | Sự kết hợp của ba môn Giải tích, Đại số tuyến tính và Xác suất thống kê. | Tên gọi chung thôi, không phải một môn ở HUS. |
| M3 | Không phải một môn. Là Giải tích, Đại số tuyến tính và Xác suất thống kê. | Máy gộp cả ba, dán chung một nhãn. |

M1 nói thứ người chơi cần trước, rồi mới đính chính. M2 sát lời chủ dự án nhất. M3 có thêm lý do trong truyện nhưng khô hơn.

### 3.2 Hai câu thoại, mỗi tuyến một người hỏi

Người hỏi là người **đang có mặt** ở cảnh ấy, và phần lớn là người trường khác nên hỏi thật chứ không hỏi hộ người chơi.

| Tuyến | Người hỏi | An (hoặc Kiên) đáp |
|---|---|---|
| A1 | Tín: Trường bạn có môn tên thế à? | An: Không. Ba môn đấy. Nó dán chung một nhãn. |
| A2 | Thư: Toán Cao Cấp… Bên cậu học môn này à? | An: Bên tớ không có. Đấy là ba môn, nó gộp vào. |
| B1 | Nhi: Ơ, tên môn của tớ. Bên cậu đâu có! | An: Không có. Nó lấy bìa của cậu dán cho cả ba môn. |
| B2 | Ngữ: “Toán Cao Cấp” là môn nào trong ba môn? | Kiên: Không môn nào. Là cả ba. Nó lại ghép theo nhãn rồi. |
| C1 | Yến (từ đầu cầu bên kia): Trường em có môn ấy à? | An: Không có chị ạ. Ba môn gộp lại đấy. |
| C2 | Mai: Ừm… lịch học bên cậu làm gì có môn này? | An: Không có thật. Nó gộp ba môn làm một. |

### 3.3 Sổ manh mối và đồ giám

| Khóa | Chữ |
|---|---|
| `clue.tcc.title` | Cái nhãn chung |
| `clue.tcc.hint` | Hạ trùm thứ ba xong, đọc dòng máy in ra. |
| `clue.tcc.inferred` | Máy gọi cả ba bằng một tên. HUS làm gì có môn ấy. |
| `clue.tcc.confirmed` | Toán Cao Cấp là ba môn: Giải tích, Đại số tuyến tính, Xác suất thống kê. |
| `up.toan_cao_cap_vnu.desc` | Giữ nguyên. Tập đề cương này chính là nguồn của cái nhãn |

Game chưa có đồ giám trùm; mục sổ manh mối làm luôn việc ấy.

### 3.4 Vì sao ba thứ riêng gộp thành một ở cuối đêm

Dựa hoàn toàn vào ba điều đã có trong truyện:

1. **Ba trùm là ba ô cài đặt An đã đánh dấu** (`pro.caidat`, `story_upgrade.md` §5.2): "Càng sát càng tốt", "Gộp các câu tương đương", "Loại lượt lỗi".
2. **PARADOX ghép theo nhãn, không đọc ruột.** Ở nhánh B nó đã ghim đề cương của Nhi vào Giải tích 2 chỉ vì trùng mã (`b.cungma`).
3. **Tập "Đề cương Toán cao cấp" đã nằm trong kho** (vật phẩm, kệ đề cương cũ).

Ghép lại: từng ô một đều thất bại, máy bật cả ba cùng lúc, cần một cái tên cho thư mục gộp, và lấy chữ trên bìa tập đề cương. **Cái tên là lỗi của máy. Các mối nối giữa ba môn thì có thật.** Đó là chỗ trận đấu vừa nói đúng về trường, vừa tôn trọng toán.

**Hàng rào**

- Lỗi gốc vẫn của An: An tải cả thư mục, An đánh dấu ba ô. Không ai khác gây ra trùm này.
- **Nhà Khép vắng mặt** từ lúc trùm hiện tới hết kết.
- Trùm không nhắc Hà, không có giọng hay bóng người, không điền chỗ lời Hà bị che.
- Trùm chỉ hiện sau cảnh `dungkhi`, nên không lộ cú lật.
- Hạ trùm **không** làm băng chạy qua 00:03 và không tắt vòng lặp. Việc ấy vẫn là của An ở cảnh hết băng.
- Không chế giễu môn học, người dạy hay người học yếu. Trùm không nói; chỉ có dòng thông báo của máy.

## 4. Thiết kế trận

### 4.1 Nguyên tắc rút từ nghiên cứu

| Điều đọc được | Áp dụng |
|---|---|
| Trùm là bài kiểm tra kỹ năng đã học; nếu phải dạy điều mới thì dạy sớm, ở chỗ an toàn ([Game Developer](https://www.gamedeveloper.com/design/boss-battle-design-and-structure)) | Đòn đầu của mỗi pha là bản chậm, một mình, báo trước dài hơn 25% |
| Kết hợp cơ chế đã có thay vì thêm cơ chế lạ; kéo dài bằng máu là khó giả tạo ([Boss Design guide](https://kistofe.github.io/Boss-Design)) | Mỗi đòn mới = hai động tác cũ. Máu từng phòng ngang một trùm cũ |
| Trùm nhiều pha mà không có điểm lưu, hoặc dùng đòn chưa từng thấy, bị chê nặng ([Game Informer](https://gameinformer.com/b/features/archive/2016/04/22/stop-making-terrible-final-bosses)) | Tách hai phòng, có checkpoint ở giữa |
| Đánh lại y nguyên trùm cũ hay bị coi là độn giờ ([GamesRadar](https://gamesradar.com/the-7-worst-ways-to-pad-a-game/3), đọc qua trích đoạn) | Không gọi lại ba trùm, không chép nguyên bộ đòn |

**Một điều dễ bỏ sót:** ở mỗi tuyến, hai trùm đầu chỉ là chạm trán và rút khi còn nửa máu. Người chơi mới thấy **pha 1** của cả ba, và pha 2 của đúng một trùm. Vì vậy trận này chỉ coi ngôn ngữ pha 1 là "đã học": đường ngắm bẻ theo nhịp gõ, chia đôi nền, báo trục, quét dọc trục, cột xác suất, chỗ trung bình, nhát đỡ được.

### 4.2 Khung

| | Phòng I | Phòng II |
|---|---|---|
| Pha | Hai pha cầu nối | Pha cầu nối thứ ba, rồi pha Hội Tụ |
| Máu mỗi pha | 4.200 + 4.600 = 8.800 | 4.600 + 4.000 = 8.600 |
| Dáng trùm | Nút thắt chặt | Nút đã mở |
| Kết phòng | Nút lỏng ra, checkpoint | Ba sợi rời nhau |

Để so: trùm thứ ba hiện có 8.800 / 13.300 / 14.600 máu (GT / ĐS / XS).

- **Sân:** một màn hình 480 px, mẫu `arena`, hai bục cao 46 px. Hộp va chạm trùm 34×52 như ba trùm cũ.
- **Thời lượng mục tiêu:** 4–5 phút cho lần thắng đầu, không tính thử lại. Ước từ bot giỏi đánh `b1.xs_cuoi` (14.600 máu, 123 giây): khoảng 2,5 phút cho bot. **Chưa đo.**
- **Nhịp một pha:** ba đòn, rồi trùm xẹp thành một vạch và hở **120 tick**. Đỡ đúng lúc nhát đỡ được thì hở thêm 100.
- **Chuyển pha:** 120 tick bất tử, xóa hết vùng báo, không đòn nào.
- Không khóa máu: pha nào cũng đánh trùm được từ đầu tới cuối.

### 4.3 Thứ tự pha theo tuyến

Ba pha cầu nối xếp theo **đúng thứ tự trùm của tuyến**: cặp hai trùm đầu, cặp hai trùm sau, rồi cặp nối vòng về đầu. Sáu tuyến ra đúng sáu thứ tự khác nhau, không cần thêm đòn nào.

| Tuyến | Ba trùm đã hạ | Pha 1 | Pha 2 | Pha 3 | Pha 4 |
|---|---|---|---|---|---|
| A1 | GT→XS→ĐS | XS×GT | ĐS×XS | GT×ĐS | Hội Tụ |
| A2 | ĐS→XS→GT | ĐS×XS | XS×GT | GT×ĐS | Hội Tụ |
| B1 | ĐS→GT→XS | GT×ĐS | XS×GT | ĐS×XS | Hội Tụ |
| B2 | XS→GT→ĐS | XS×GT | GT×ĐS | ĐS×XS | Hội Tụ |
| C1 | XS→ĐS→GT | ĐS×XS | GT×ĐS | XS×GT | Hội Tụ |
| C2 | GT→ĐS→XS | GT×ĐS | ĐS×XS | XS×GT | Hội Tụ |

Pha đứng thứ nhất dùng báo trước ×1,15. Máu tính theo vị trí, không theo cặp.

### 4.4 Bộ đòn

Tín hiệu lấy nguyên từ bộ tám hình đang có; không thêm hình mới. Sát thương nằm trong khung 50–110 của ba trùm cũ. An có 1.000 máu.

**Pha GT×ĐS · Lưới Giãn**

| Đòn | Ý toán | Tín hiệu | Báo trước / nổ | Sát thương | Thoát | Đã học ở |
|---|---|---|---|---|---|---|
| **Ô giãn, ô co** | Cầu 1. Sáu ô xen kẽ: ba ô rộng 128 cao 25, ba ô rộng 32 cao 100 | `sig.zone`, gạch chéo đúng chiều cao thật | 72 / 6 | 70 | Sang ô rộng rồi nhảy qua cột thấp, hoặc né | chia đôi nền (GT), nền trượt (ĐS) |
| **Lao theo trục** | Đạo hàm theo hướng: trùm lao dọc trục vừa báo | trục sáng, rồi `sig.strike` nét đứt | 60, ngắm 46, khóa 34 / 6 | 85 | Chờ tiếng gõ rồi đổi hướng; đỡ được | cú lao (GT), báo trục (ĐS) |
| **Nhát chấm** | như cũ | `sig.parryable` | 42 / 4, thu 30 | 68 | Đỡ đúng lúc | GT |
| **Yên ngựa** (từ Thử thách) | Cầu 2. Kéo ngang vào giữa 0,8 px/tick, rồi phóng cột rộng 48 | `sig.unblockable`, gạch chéo | 64 / 5 | 80 | Đi ngược lực kéo; ai cũng đi nhanh hơn lực này | phép chiếu (ĐS) |

**Pha ĐS×XS · Trục Dài**

| Đòn | Ý toán | Tín hiệu | Báo trước / nổ | Sát thương | Thoát | Đã học ở |
|---|---|---|---|---|---|---|
| **Chém trục chính** | Cầu 3. 18 điểm, mỗi điểm cách 10 tick, là chỗ người chơi vừa đứng. Chém dọc trục dài, 36 tick sau chém trục ngắn | chấm điểm, rồi `sig.strike` trên dải | 60 / 5 | 80, rồi 60 | Bước ra theo phía hẹp. Chạy ít thì elip bé; chạy dài thì elip dài | trung bình (XS), quét trục (ĐS) |
| **Nhát chiếu** | Cầu 4. Đâm vuông góc từ trục tới người chơi | `sig.parryable` | 44 / 5, thu 40 | 75 | Đỡ đúng lúc | gạt (ĐS), gõ bút (XS) |
| **Quân nhảy ổ** | Cầu 5. Ba ổ, bốn bước, cột hiện đúng hàng của Pᵏ | `sig.probable`, rồi `sig.certain` | 4×24, khóa 36 / 5 | 70 | Rời ổ giữa; khi đã khóa thì rời ổ bị khóa | cột xác suất (XS) |

Bảng chuyển: ổ bên ở lại 0,3, sang giữa 0,6, sang bên kia 0,1; ổ giữa ở lại 0,8, sang mỗi bên 0,1. Xuất phát từ ổ trái, cột (trái, giữa, phải) lần lượt là 0,30/0,60/0,10 → 0,16/0,72/0,12 → 0,13/0,74/0,12 → 0,13/0,75/0,12. Phân phối dừng: 0,125/0,75/0,125.

Dải chém: dài bằng bốn độ lệch chuẩn, kẹp trong 80–260; dày kẹp trong 20–52. Kẹp để đứng yên không ra dải rỗng và nhảy lên vẫn thoát được.

**Pha XS×GT · Diện Tích Đầy**

| Đòn | Ý toán | Tín hiệu | Báo trước / nổ | Sát thương | Thoát | Đã học ở |
|---|---|---|---|---|---|---|
| **Nửa diện tích** | Cầu 6. Mực dâng từ trái qua phải dưới bảy cột; đầy một nửa thì dừng và nổ, rộng 76 | mép mực chạy; chỗ dừng `sig.certain` | 84, khóa 36 / 4 | 90 | Nhìn cột cao dồn về đâu, đứng xa chỗ chia đôi | chỗ trung bình (XS) |
| **Chia mịn dần** | Tổng Riemann: 4 cột rộng 120, rồi 8 cột 60, rồi 16 cột 30. Cột cao quá vạch ngang thì nổ | `sig.zone` trên cột vượt vạch | 78, 48, 48 / 5 | 60 mỗi nhịp, trúng tối đa một nhịp | Đứng ở cột thấp, dịch dần khi cột chia nhỏ | chia đôi nền (GT), cột (XS) |
| **Gõ bút** | như cũ | `sig.parryable` | 40 / 4, thu 38 | 75 | Đỡ đúng lúc | XS |
| **Ghế trống** (thưởng, không bắt buộc) | Tổng phải bằng 1: thêm người vắng thì các cột khác thấp xuống | `sig.objective` | đứng 60 tick | không | Lấp đủ hai ghế thì trùm hở 180 tick, nhận ×1,5 | ghế trống (XS) |

**Pha 4 · Hội Tụ (cả ba)**

| Đòn | Ý toán | Tín hiệu | Báo trước / nổ | Sát thương | Thoát |
|---|---|---|---|---|---|
| **Một, bốn, mười sáu** | Cầu 7. Elip quanh trung bình chỗ người chơi đã đứng. Bán trục dài 150 → 75 → 38, bán trục ngắn 26 → 13 → 7 | `sig.strike` trên dải, viền theo hướng trục | 84, 60, 48 / 5 | 85, 70, 60, trúng tối đa một nhịp | Thoát theo **phía hẹp**: trục nằm ngang thì nhảy, trục đứng thì bước sang |
| **Ba nhát ba môn** | Nhát chấm, nhát chiếu, gõ bút nối nhau | `sig.parryable` | 42, 44, 40, cách nhau 30 | 60 mỗi nhát | Đỡ cả ba thì hở 150 |

Nhịp cố định: Một-bốn-mười sáu → Ba nhát → hở 120 → lặp. Dưới nửa máu của pha, chèn một đòn lớn của pha 1 tuyến ấy vào giữa. Chỗ thử thách là đọc **hướng** (ĐS), **nhịp co lại** (GT) và **mình vừa đứng đâu** (XS) cùng lúc, bằng đúng một câu hỏi: thoát về phía nào.

### 4.5 Công bằng

- Sàn báo trước 24 tick giữ nguyên. Ngắn nhất ở Nghịch lý là khóa của cú lao: 34 × 0,8 ≈ 27.
- Không tung xúc xắc lúc trúng. Quân nhảy và cột quyết ngay khi báo; khóa ít nhất 36 tick trước khi nổ, không nhân theo mức khó.
- Dải ngang cao nhất chạm 41 px trên mặt đất. Tính từ lực nhảy hiện có, An nhảy khoảng 59 px, Sơn (thấp nhất) khoảng 49.
- Vùng 76 px: người chậm nhất (1,95 px/tick) cần khoảng 24 tick để ra từ giữa, ít hơn 36 tick khóa.
- "Chia mịn dần" phải chừa một chỗ an toàn rộng từ 30 px trong vòng 90 px quanh người chơi. Cần test canh.
- Không hai đòn lớn chồng nhau. Không gọi quái.

### 4.6 Đổi người và Assist

- **Đổi người xóa đám điểm.** Người vào là một mẫu mới, nên elip co về cỡ nhỏ nhất. Đây là chỗ dạy lại giá trị của việc đổi người, vốn là biến lớn nhất ở trùm cũ (`balance.md`).
- **Đi một mình vẫn thắng được:** đứng trong một khoảng hẹp 3 giây cũng làm elip nhỏ lại.
- **Assist** đáng dùng nhất lúc trùm hở; người hỗ trợ không bị tính vào đám điểm.
- C1 (An tay không theo thiết kế nâng cấp) và C2 (có thể mất đồng đội) là hai ca phải đo riêng.

### 4.7 Mức khó

| | Nhẹ nhàng | Vừa sức | Thử thách | Nghịch lý |
|---|---|---|---|---|
| Hệ số chung | theo `difficulty.json` | ×1 | theo tệp | theo tệp |
| Lưới Giãn | không Yên ngựa | không Yên ngựa | có Yên ngựa | Yên ngựa ngay sau Ô giãn |
| Trục Dài | chỉ chém trục dài | cả hai trục | cả hai trục | thêm lần chém thứ hai với điểm mới |
| Diện Tích Đầy | chia tới 8 cột | tới 16 cột | tới 16 cột | phân phối hai đỉnh |
| Hội Tụ | hai nhịp | ba nhịp | ba nhịp | ba nhịp, trục xoay giữa các nhịp |
| Checkpoint giữa trận | có | có | có | có |

Đích đo bằng bot, tính riêng từng phòng: bot chậm ≥ 95% ở Nhẹ nhàng, 75–95% ở Vừa sức, 30–60% ở Thử thách, ≤ 30% ở Nghịch lý; bot giỏi ≥ 90% ở Thử thách, 50–85% ở Nghịch lý. Hai phòng cùng tuyến lệch không quá 25 điểm.

Đo 25/12/2026, 32 seed, phòng I / phòng II (%). Bot giỏi 100% từ Nhẹ nhàng tới Thử thách; bot chậm 100% ở Nhẹ nhàng, 0% ở Nghịch lý.

| Tuyến | Chậm, Vừa sức | Chậm, Thử thách | Giỏi, Nghịch lý |
|---|---|---|---|
| A1 | 94 / 100 | 44 / 50 | 75 / 72 |
| A2 | 91 / 94 | 69 / 25 | 72 / 63 |
| B1 | 91 / 81 | 59 / 34 | 72 / 72 |
| B2 | 97 / 91 | 59 / 81 | 78 / 78 |
| C1 | 100 / 84 | 56 / 31 | 59 / 75 |
| C2 | 88 / 91 | 38 / 50 | 50 / 91 |
| C1, An một mình | 100 / 100 | 31 / 59 | 59 / 94 |
| C2, An một mình | 97 / 97 | 44 / 78 | 66 / 97 |

Chưa đạt: A2 và C2 (Nghịch lý) lệch hai phòng quá 25 điểm; vài ô nằm ngoài dải. An một mình được bù bằng `story.soloTaken` 0,37 (trước là 0,65), áp cho mọi phòng đi một mình; `rival.solo` được nhân bù để phòng đấu bạn cũ không đổi. Hệ số `power` tăng mạnh nên một đòn trúng ở Vừa sức mất khoảng 12–23% máu An (Thử thách tới 32%, Nghịch lý tới 35%): cần người chơi thử.

## 5. Đặt ở đâu trên từng tuyến

Luật chung: **sau** trùm thứ ba và câu phản ứng ngay sau nó, **trước** cảnh hết băng. D1, D2 đã khóa từ lâu nên không đổi.

| Tuyến | Trùm thứ ba | Chèn giữa | Sau trận nối vào | Lý do |
|---|---|---|---|---|
| A1 | ĐS · `a1.chieu.12` | `a1.chieu.13` → `a1.hetbang.01` | Thư ở cửa, trao phím | "Mỗi giá sách còn đúng một cái bóng" là lúc máy tưởng đã yên |
| A2 | GT · `a2.lan.14` | `a2.lan.15` → `a2.hetbang.01` | Băng còn 239 | Con lăn dừng, dòng cuối vẫn trắng |
| B1 | XS · `b1.anten.11` | `b1.anten.24` → `b1.anten.16` | Cục pin cạn nốt | An và Khôi đã nói xong; trận không cắt lời thú nhận |
| B2 | ĐS · `b2.mach.10` | `b2.mach.12` → `b2.mach.13` | Hai nút, An xóa bản thu | Việc xóa bản thu phải là việc cuối, không để trận đè lên |
| C1 | GT · `c1.caugioihan.12` | `c1.caugioihan.14` → `c1.caugioihan.18` | An bước qua cái máy | Mọi người đã qua cầu, không ai bị giữ lại vì trận |
| C2 | XS · `c2.giangduong.14` | `c2.giangduong.15` → `c2.giangduong.16` | Màn chiếu tắt | "Chưa đủ để kết luận", máy thử lần cuối |

**Sáu kết không đổi một câu nào.** Hành động cuối của người chơi (đặt ghế, đóng dấu, gỡ biển, dán lịch, trao phấn, tắt đèn) vẫn là thao tác cuối trước màn kết. Trùm cuối không cho thưởng truyện, không mở kết mới.

**Thời lượng thêm mỗi tuyến:** trận 4–5 phút, cảnh vào, giữa và ra khoảng 1 phút: **khoảng 5–6 phút** khi thắng ngay, tức thêm chừng 4% so với 122–142 phút công cụ đang ước. Người thua vài lần sẽ lâu hơn; chưa có số đo.

### Thua thì về đâu

**Không bao giờ phải đánh lại ba trùm.** Mỗi tuyến có hai checkpoint mới.

| Thua ở | Về | Mất | Giữ |
|---|---|---|---|
| Phòng I | cảnh gục ngắn, rồi `<tuyến>.tcc.cp1`, ngay trước phòng I | nâng cấp và dụng cụ của lượt, như mọi lần gục | mọi quyết định, chứng cứ, ba trùm đã hạ |
| Phòng II | cảnh gục ngắn, rồi `<tuyến>.tcc.cp2`, ngay trước phòng II | như trên | như trên, và phòng I đã qua |

- Vẫn đúng luật vòng lặp: sau cú lật, bật lại là việc An cố ý, nút vẫn phải giữ. An tỉnh ở 23:59, đi lại đoạn đã thuộc; game chỉ cắt thẳng tới cửa phòng. Riêng B1, hết chỗ tua thì Khôi kéo An dậy tại sân, theo `b1.guc`.
- Cảnh gục tối đa ba nút, xếp theo `seen`, có `else` câm. Dòng giới thiệu trùm không phát lại.
- Vì nâng cấp mất sau mỗi lần gục, đặt một nút **chọn một trong ba nâng cấp** ngay sau mỗi checkpoint. Nếu không, lần thử thứ hai khó hơn lần đầu.
- Từ lần thua thứ ba: một mẹo bằng lời nhân vật, và nhắc đổi được mức khó ở HAMIC.

## 6. Hình

Nét chung của ba trùm cũ, xem ở `docs/art/shots/trum_ba_con_canh_an_3x.png`: GT là con rồng uốn vòm, ĐS là khung vuông chứa chín ô, XS là đống hạt có hai tay. Cả ba **dùng chung màu kem `#fff3c4`** cho mắt và lõi. Trùm cuối lấy đúng màu chung ấy làm tâm.

**Bóng dáng.** Một sinh vật giả tưởng: sợi dây ba thùy thắt nút, giữa là khoảng trống có đốm sáng kem. Không mặt người, không tay chân. Ba đoạn dây khác nhau cả **vân** lẫn màu, vì hổ phách và xanh gần bằng độ sáng:

| Đoạn | Màu thân (L*) | Vân, mượn từ trùm cũ |
|---|---|---|
| GT | `c.boss.gt.tone` `#3685b8` (53) | đốt vòng như thân rồng |
| ĐS | `c.boss.ds.tone` `#7d4bb4` (42) | khối vuông nối nhau |
| XS | `c.boss.xs.tone` `#c07a22` (57) | chuỗi hạt tròn |
| Tâm | `#fff3c4` (96) | chỉ là đốm nhỏ, luôn có viền mực vì nền cũng sáng |

Nền sau người có L* 74–86, nên phải dùng tông `tone` đậm. Màu chính nhạt hơn (70 / 61 / 76) sẽ chìm.

**Kích thước.** Khung 112×84, neo (56, 84), hộp va chạm 34×52. Khung đòn 160×84. Cần thử bóng ở 1× cạnh An và ba trùm cũ.

**Ba trạng thái**

1. **Nút** (phòng I): ba thùy khép chặt, xoay chậm. Đang ở pha cặp nào thì hai đoạn ấy sáng, đoạn thứ ba lặn ra sau.
2. **Nút mở** (phòng II, dùng họ `.p2` sẵn có): ba thùy bung thành một đường cong hình chuông chạy ngang, tâm sáng to hơn.
3. **Ba sợi** (`ko`): ba dải rời nhau, nằm song song. Không vỡ, không cháy.

**Sân đấu, một khoảnh khắc riêng.** Cả game diễn ra lúc 23:59; sân này là **ban ngày**. Máy gộp mọi giờ trong kho nên ra một giờ mà băng không có. Dãy nhà tường vàng, cửa chớp mở, nắng từ trên trái xuống, nền giấy can kẻ ô. Theo `09_nen_yen_co_chieu_sau.md`: mỗi lớp một dải sáng, tối đa tám vật lớn, một mặt trời. Pha 4 không đổi nền; lưới ô trên sàn nhạt dần. Không chữ, không công thức trong hình. Hà không xuất hiện dưới bất kỳ dạng nào.

**Khóa hình sẽ cần**

- `boss/boss.tcc/` và `boss/boss.tcc.p2/`: `idle`, `run`, `hitstun`, `ko`, `stagger`, `open`, `phase.startup`; `spawn` chỉ ở bản đầu.
- Ba nhát đỡ được, mỗi nhát `.startup`, `.active`, `.recovery`: `cham`, `chieu`, `go`.
- Dáng niệm: `cast.o_gian`, `cast.yen_ngua`, `cast.truc_chinh`, `cast.nhay_o`, `cast.nua_dien_tich`, `cast.chia_min`, `cast.hoi_tu`; và `lao` đủ ba pha đòn.
- `prop/prop.tcc.diem` (điểm mẫu), `prop/prop.tcc.quan` (quân nhảy), `prop/prop.tcc.o` (ổ). Ghế trống dùng lại `prop.xs.ghe_trong`.
- `bg/tcc/far`, `mid`, `near`; `tile/tcc/solid`, `platform`.
- `cast/boss_tcc` nếu muốn trùm đứng trong cảnh thoại.

**Âm thanh.** Ba mô-típ sẵn có (tiếng ngân tiến sát, hai bè lệch, nhịp gõ hụt) chơi cùng lúc, tới pha 4 mới khớp nhịp.

## 7. Truyện và chữ

**Câu xoay.** Trước cảnh, mọi người tưởng ba thứ đã xong. Sau cảnh, người chơi thấy máy gọi cả ba bằng một cái tên sai.

### Cảnh vào (chung khung, khác lời hỏi)

| # | Nút | Chữ | Âm |
|---|---|---|---|
| 1 | narrate | Ba ô cài đặt nhấp nháy. Rồi cả ba cùng sáng. | ba tiếng tách, tiếng cuối trễ |
| 2 | PARADOX | Từng phương pháp: không đạt. Đang gộp làm một. | |
| 3 | PARADOX | Lấy nhãn theo bìa đề cương: TOÁN CAO CẤP. | |
| 4 | người hỏi | theo bảng 3.2 | |
| 5 | An hoặc Kiên | theo bảng 3.2 | |
| 6 | checkpoint, chọn nâng cấp, vào phòng I | dòng mô tả 3.1 hiện dưới tên trùm | ba mô-típ chồng nhau |

### Giữa hai phòng

- narrate: Nút lỏng ra một vòng. Ở giữa vẫn hổng.
- Bạn đồng hành (Linh): Gỡ được một nửa rồi. Đừng kéo mạnh.
- Bạn đồng hành (Quang): Còn cỡ một nửa. Nửa này khó hơn đấy.
- Đi một mình: chỉ có câu narrate.

### Lời trong trận (≤ 40 ký tự)

- Ô rộng thì mực thấp. Nhảy ô ấy!
- Nó vẽ theo chân cậu đấy.
- Thoát phía hẹp!
- Nửa diện tích là nó dừng.

### Cảnh hạ

| # | Nút | Chữ |
|---|---|---|
| 1 | narrate | Nút tuột ra. Ba sợi nằm cạnh nhau, sợi nào màu nấy. |
| 2 | PARADOX | Không có đáp án chung. Trả về ba thư mục, ba tên. |
| 3 | An | Ừ. Vốn là ba mà. |
| 4 | beat 900 | ba ô cài đặt tắt |
| 5 | nối thẳng vào cảnh cũ của tuyến | |

Không diễn văn, không câu tổng kết. Câu nặng nhất đêm vẫn thuộc về cảnh hết băng.

### Cảnh gục (mẫu)

- An: Làm lại từ chỗ cái nút nhé?
- Linh: Ừ. Ba con kia xong rồi, khỏi đụng lại.

Hai câu này cũng báo cho người chơi biết không phải đánh lại ba trùm. Mọi câu ở mục 3 và 7 cần người biên tập thoại đọc lại.

## 8. Chi phí

| Vùng | Việc |
|---|---|
| Hợp đồng `src/contract/content.ts` | thêm `boss.tcc` vào `BossId`, bậc trận mới (đề xuất `summit`), `FINAL_BOSS`, theme `tcc`, thứ tự pha theo tuyến. `BOSS_ORDER` và `FINAL_GIMMICK` **giữ nguyên** |
| Sim | `src/sim/ext/boss_tcc.ts` cùng ba hoặc bốn tệp theo pha; bot riêng; `content/combat/boss_tcc.json`; `params` cho hai mức cao trong `difficulty.json` |
| Dùng lại được | cú lao và chia nền (`boss_gt.ts`), báo trục (`ds_field.ts`), cột xác suất và ghế (`boss_xs.ts`, `xs_common.ts`). Phần lớn đang đọc tham số theo ID trùm của mình, nên phải tách hàm chung trước |
| Truyện | sáu tệp tuyến: cảnh vào, giữa, hạ, gục; 12 phòng (hai mỗi tuyến); nhiệm vụ; mục sổ manh mối; thoại và nội dung trong `locales/vi` |
| Kiểm luật truyện `src/story/validate.ts` | luật `BOSS_ORDER` và `BOSS_TIER` hiện **từ chối** trùm thứ tư ở mọi tuyến; phải sửa thành ba trùm cũ rồi hai phòng `boss.tcc`. Chứng cứ bắt buộc cũng áp cho bậc mới |
| Giao diện | dòng mô tả dưới tên trùm; vạch chia pha trên thanh máu. HUD hiện chỉ có tên và thanh |
| Hình, âm | mục 6; đi qua `tools/gfx/inventory.ts` và gói bàn giao hình |

**Test phải thêm hoặc sửa:** `tests/sim/boss_tcc.test.ts` (công thức elip, diện tích ô, bảng Markov, sàn báo trước, chỗ an toàn, một lượt trúng một lần); `rooms.test.ts`, `difficulty.test.ts`, `balance.test.ts`; `tests/story/validate.test.ts`, `trace.test.ts` và dữ liệu mẫu; thua ở phòng II quay về đúng `cp2`; đi một mình cả sáu tuyến; test hình.

## 9. Tài liệu phải cập nhật (chưa sửa tệp nào)

| Tệp | Chỗ | Đổi |
|---|---|---|
| `docs/STORY_BIBLE.md` | §0b | Giữ "HUS không có môn tên này"; bỏ "không trùm hợp thể"; thêm quyết định 25/12/2026 |
| | §6, dòng "Sau D2" và "Thứ tự ba trùm" | Bỏ "Không có trùm thứ tư"; ghi ngoại lệ cho "không gộp về một trùm" |
| | mục mới §19 | Nguồn gốc cái nhãn và hàng rào ở 3.4 |
| `HUS_PARADOX_GDD_v4.md` | bảng 1.5, 3.4, 4.9, 5.8, 5.10, 8.5, 8.6, §11 | Ba trùm + trùm cuối; "trùm hợp thể" chuyển từ mục đã loại sang đã thêm |
| `HUS_PARADOX_Chua_chac_chan_v4.md` | U22 (đang "Đã đóng"), U38 | Mở lại rồi đóng theo quyết định mới; thêm máu trùm cuối |
| `docs/CONTRACT.md` | §6, dòng `BOSS_ORDER` | Thêm luật trùm cuối |
| `README.md` | dòng 3 | "ba trùm môn học" |
| `.claude/skills/storyboard-beats`, `route-qa` | đoạn "không cảnh nào gộp chúng"; checklist trùm | Ngoại lệ cho `boss.tcc` |
| `docs/handoff/gemini_van_phong.md` | luật 7 | Thêm ngoại lệ tên trùm |
| `docs/handoff/hinh_anh/`, `gpt_astra_hinh_anh.md` | mục ba trùm | Thêm lot trùm cuối |
| `docs/design/antagonists.md`, `story_upgrade.md` | chỗ gọi trùm thứ ba là "trùm cuối" | Đổi thành "trùm thứ ba" |
| `HUS_PARADOX_Bao_cao_CLB_v4.md` | cả tệp | **Sinh lại bằng công cụ**, không sửa tay. Dòng "Không gộp thành Toán cao cấp" phải đổi ở nguồn |

`HUS_PARADOX_All_in_One.md` để nguyên theo lệ. Nó còn trái với quyết định mới ở dòng 28, 86 ("cùng boss cuối") và 111; ghi ngoại lệ ở bible và GDD.

## 10. Rủi ro

| Rủi ro | Giảm bằng |
|---|---|
| Sáu tuyến cùng gặp một trùm, kết bớt khác nhau. Đề bài từng cấm "cùng boss cuối" | Thứ tự pha, lời hỏi và chỗ đứng khác theo tuyến; cảnh hết băng và hành động cuối giữ nguyên. `trace-routes` sẽ báo mức giống về kiểu chơi tăng từ 41–44% |
| Hai trận trùm liền nhau làm người chơi mệt | Checkpoint, chọn nâng cấp, máu mỗi phòng thấp. Nếu người thử vẫn mệt thì cắt pha cầu nối thứ ba trước, không cắt Hội Tụ |
| Trùm thứ ba thành "áp chót", mất sức nặng | Giữ pha 2 và cơ chế riêng; giữ câu phản ứng ngay sau nó |
| Trận lớn đè cảnh hết băng | Cảnh hạ chỉ ba câu; máy không nhắc 00:03 hay Hà |
| Người đọc hiểu là HUS có môn này, hoặc trường nào cũng gộp ba môn | Mục 3, và không khẳng định gì ngoài truyện |
| Cân bằng trùm cũ đang lệch sẵn (`balance.md`) | Đo trùm cuối riêng, đủ sáu thứ tự pha, cả đi một mình |
| Nút ba lá trông giống biểu trưng có sẵn | Vẽ thành sinh vật bất đối xứng; soát trước khi duyệt hình |

## 11. Việc cần chủ dự án quyết

1. **Dòng mô tả:** M1, M2 hay M3? Khuyến nghị M1.
2. **Hai phòng có checkpoint ở giữa**, hay một trận liền bốn pha? Khuyến nghị hai phòng.
3. **Tuyến làm mẫu trước:** khuyến nghị B2, cùng tuyến mẫu của truyện, rồi mới nhân ra năm tuyến.
4. **Sân ban ngày giữa truyện 23:59** có được không? Nếu không, dùng nền của trùm thứ ba ở từng tuyến.
5. **C1 tay không:** áp cho cả trùm cuối, hay An nhặt lại đồ sau cầu? Khuyến nghị quyết sau khi có số đo của bot.
