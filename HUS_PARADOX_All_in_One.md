# HUS: PARADOX — Oán Niệm Đại Cương
## Master prompt cho Claude Fable · Bản hợp nhất 3 · 24/12/2026

**Cách dùng** — Đính kèm duy nhất tệp này và gửi “Đọc hết bản hợp nhất, đánh giá năng lực rồi thực hiện từ giai đoạn số 0. Ưu tiên cấu trúc sáu đường kết, lõi chơi được, tách chuỗi và bàn giao đúng phần chưa tự tin.”

Đây là đề bài và tài liệu nền chưa được duyệt. Không có mã nguồn hay hình ảnh hoàn chỉnh đi kèm. Mục 1–8 quy định trải nghiệm, 9–11 quy định đầu ra và đạo diễn, 12–14 quy định sản xuất, chữ, hình ảnh và chuyển giao. Hai phụ lục cuối là mẫu duyệt và sổ vấn đề ban đầu.

## 1. Prompt điều hành cho Claude Fable

Bạn phụ trách thiết kế game, biên kịch và nghiên cứu kỹ thuật cho một dự án game sinh viên. Hãy phát triển bản thiết kế dưới đây thành tài liệu đủ cụ thể để lập trình viên, họa sĩ, người viết thoại và người kiểm thử cùng triển khai được một bản chơi thử. Tự làm nghiên cứu và viết nội dung thực tế trong cùng lượt. Một danh sách ý tưởng hoặc kế hoạch nghiên cứu riêng lẻ chưa đủ.

**Quyền sáng tạo.** Bạn được chủ động bổ sung bất kỳ chương, nhân vật, vật phẩm, bí mật, cơ chế, tài liệu kỹ thuật hoặc tiêu chí kiểm thử nào còn thiếu. Được đổi tên tạm, hợp nhất ý trùng, thay chi tiết yếu và phát hiện hướng mới ngoài danh sách gợi ý. Không cần xin phép cho từng bổ sung. Khi thiếu thông tin, dùng giả định có thể sửa và ghi rõ. Nếu ý mới mâu thuẫn với mục 2, giữ mục 2 và trình bày ý mới ở phần phương án tùy chọn. Ghi tóm tắt các thay đổi lớn và lý do ở cuối.

**Cách tiến hành**

1. Đọc cả tệp. Lập bảng ngắn các điểm đã chốt, khoảng trống và mâu thuẫn. Giải quyết ngay trong bản thiết kế, kể cả vấn đề cân bằng, trùng tên, mốc thời gian và điều kiện kết thúc.
2. Dùng web nếu có. Tra nguồn tiếng Việt, Anh và nguồn gốc tiếng Nhật khi phù hợp. Ưu tiên trang trường, đề cương có năm/khóa, tài liệu engine, GitHub releases, bài viết nhà phát triển, talk và video gameplay có mốc thời gian. Dùng diễn đàn, blog, báo, cộng đồng sinh viên để tìm ý tưởng và kiểm tra xem câu đùa còn hợp thời. Phân biệt trải nghiệm cá nhân với thông tin chính thức.
3. Với mỗi phát hiện đáng dùng, ghi điều quan sát được, URL, ngày truy cập, giới hạn nguồn và quyết định thiết kế bị ảnh hưởng. Nếu không có web, ghi phần chưa kiểm chứng rồi tiếp tục thiết kế. Không bịa trích dẫn, kết quả benchmark hay trạng thái đã cài skill.
4. Tìm sự đa dạng trong hành động của người chơi. Mỗi khu vực mới cần làm thay đổi ít nhất một lựa chọn, cách di chuyển, phối hợp, nhịp chiến đấu hoặc cách hiểu câu chuyện. Thay tên và đổi màu không đủ. Đánh dấu ý tưởng dùng lại được tài nguyên hiện có.
5. Viết lời thoại ngắn, có nhịp nói của sinh viên Việt Nam. Đọc thử thành tiếng. Giữ khoảng lặng cho cảnh nghiêm túc. Dùng môi trường, diễn hoạt và âm thanh để truyền đạt những gì người chơi có thể tự nhận ra.
6. Hoàn thành đầu ra ở mục 9. Nếu dung lượng có hạn, ưu tiên bản chơi thử hoàn chỉnh, tuyến truyện chính, luật PvP, nguồn và phần có thể kiểm thử. Ghi rõ phần còn lại thay vì gọi bản nháp là đã hoàn tất. Không tự cài công cụ, phát hành game hay liên hệ bất kỳ trường hoặc CLB nào trong nhiệm vụ nghiên cứu.

## 2. Những yêu cầu đã chốt

- Game hành động đi cảnh ngang 2D, roguelite, chạy trực tiếp trên trình duyệt. Nhịp chiến đấu nhanh, điều khiển chính xác, có né, đỡ đúng lúc, đổi build và lý do để chơi lại.
- HUS thuộc ĐHQGHN là trung tâm. Nhân vật chính là sinh viên thuộc CLB Toán Tin HAMIC. Dàn nhân vật gồm đại diện các khoa HUS và một lựa chọn HAMIC riêng.
- Đúng hai chế độ chính là **Cốt truyện** một người và **Đối kháng** hai người. PvP là 1 người đấu 1 người, mỗi bên chọn 2 nhân vật khác nhau. Mỗi bên điều khiển một người trên sân, người dự bị có thể vào hỗ trợ ngắn hoặc đổi chỗ. Không biến thành bốn người điều khiển hay hai bot tự đánh.
- Ba trùm cuối độc lập là Giải tích, Đại số tuyến tính và Xác suất thống kê. Không có boss chung Toán cao cấp. Nỗi sợ trượt môn là chuyện đùa chung trong thế giới game. Không khẳng định mọi chương trình đào tạo giống nhau hoặc mọi sinh viên thật đều ghét toán.
- Trục duy nhất là Đại học Tổng hợp Hà Nội và ĐHQGHN. Đủ 12 trường trong danh sách tuyển sinh đại học 2026. HCMUS chỉ gửi một bưu thiếp, HUST chỉ có giáo trình Giải tích I. Không mở bản đồ ngoài ĐHQGHN. Giữ Toán cao cấp VNU.
- Tham khảo nhịp chơi và cách kể chuyện từ game, anime. Tạo nhân vật, tạo hình, chiêu thức, âm nhạc, hình ảnh và lời thoại nguyên bản. Không sao chép màn chơi, cảnh phim, nhân vật nhận diện được hay tài nguyên của thương hiệu khác.
- Đây là dự án ý tưởng. Không tự nhận trường hay HAMIC bảo trợ. Nhân vật và sự kiện đều hư cấu. Không gán lời nói hoặc hành vi tiêu cực cho người thật.

## 3. Trang giấy không được chấm

### Mốc thật và phần sáng tác

Đại học Tổng hợp Hà Nội có lịch sử từ 1956 đến 1995. Ngày 10/12/1993, Nghị định 97/CP thành lập ĐHQGHN. Tháng 9/1995, Đại học Tổng hợp Hà Nội tách thành ĐH Khoa học Tự nhiên và ĐH Khoa học Xã hội và Nhân văn. Hai mốc này khác nhau. Không kể rằng cả 12 trường hiện nay đều tách ra từ Tổng hợp. Đối chiếu [lịch sử do HUS công bố](https://hus.vnu.edu.vn/gioi-thieu/lich-su-phat-trien).

Những nhân vật, sổ tay, băng ghi âm và nhóm học dưới đây đều hư cấu. An trở lại quá khứ qua ký ức tái dựng, có thể thao tác trong cảnh nhưng không sửa lịch sử thật. Dùng nét chì đứt cho phần suy diễn, mực liền cho chứng cứ. Mỗi lần tái dựng sai, cho người chơi thấy chỗ sai qua hành động.

### Điều An muốn giấu

An hứa với Hà, bạn cùng HAMIC, rằng buổi chữa đề sẽ dành chỗ cho những lời giải dở. Hà chỉ đồng ý cho dùng bài của mình trong phòng hôm ấy. Sợ bản demo chạy chậm, An tải cả thư mục vào PARADOX rồi lọc bỏ lời giải chưa ra đáp số. Đến tối, Hà nhắn “Xóa hộ tớ bản thu nhé”. An bấm xóa tên tác giả. Hai việc ấy khác nhau. Người chơi thấy chính tay mình chọn nút này ở mở đầu, khi vẫn tưởng đó là thao tác vô hại.

23:59. Hà biến mất khỏi danh sách nhóm học. Tin nhắn từ số của An lúc 00:03 bảo “Đừng xuống tầng một”. An tin chỉ cần phục hồi tên Hà. Thư bên USSH chỉ ra một điều lạ. Trong bản ghi, cả lớp cười trước khi người kể chuyện mở miệng. Phần bị cắt luôn là câu hỏi của người khác.

### Hai người trong cuốn sổ

Năm 1993, Lộc học Toán, Miên học Văn. Lộc viết lời giải tắt để kịp chép cho cả nhóm. Miên ngồi cuối lớp, ghi những lúc có người ngắt lời. Lộc sợ câu hỏi vụng của mình sẽ bị in lại. Miên sợ người đọc sau này tưởng chỉ cần thông minh là hiểu ngay. Cả hai đều có lý. Họ thống nhất dùng hai lớp giấy can, một lớp được chuyền tay, lớp kia chỉ mở khi người viết cho phép.

Tháng 9/1995, hai người sắp đi hai hướng. Họ dành buổi cuối để chép lại đúng một bài. Miên để trống một dòng theo yêu cầu của Lộc. Khi số hóa, PARADOX coi khoảng trống là lỗi cần điền. Nó thử mọi câu nói có thể có, chấm điểm từng bản rồi bắt lớp học làm lại. Lời giải hoàn hảo nhất xóa luôn người đặt câu hỏi. Sự tách trường là bối cảnh của lời chia tay, không phải nguyên nhân thảm họa.

### Cảnh mẫu — Một dòng ở mép giấy

> Miên đặt thước lên dòng cuối. Lộc kéo tờ giấy ra một chút.  
> **Miên** — Tớ ghi “có bạn hỏi” thôi nhé?  
> **Lộc** — Cả phòng hôm ấy có ba đứa.  
> Miên nhấc thước. Mực đọng một chấm ở đầu dòng.  
> **Miên** — Vậy chừa mấy dòng?  
> **Lộc** — Một thôi. Tớ còn phải chép bài sau.

Người chơi tự gấp mép giấy. Khi trở lại hiện tại, chính nếp gấp đó chắn một tia quét. Không có lời thuyết minh giải thích biểu tượng.

### Cấu trúc chiến dịch — ba ngả, sáu hồi kết độc lập

Đây là khung cốt truyện đề xuất để Claude phát triển thành cảnh chơi được. Giữ nguyên nguyên tắc phân nhánh. Mọi nhân vật đều có thể từ chối An. Đừng tạo một kết thúc “đúng” bằng cách làm năm kết thúc kia thành hình phạt.

**Quy tắc thời gian.** Đồng hồ treo tường bị kẹt ở 23:59. Máy thu dùng pin chạy tiếp. Ở lượt trước, lúc 00:03 An thấy Hà tự rút dây mic và bỏ đi sau khi lời hứa bị phá vỡ. Vì xấu hổ, An gửi lời cảnh báo rồi khởi động lại bản dựng. Hàng đợi của máy thu phát tin vào đầu lượt kế tiếp. Ở cả ba đường, để người chơi tự so hai đồng hồ bằng một manh mối khác nhau. Hà vẫn đang hành động bên ngoài lớp mô phỏng. Đừng biến Hà thành phần thưởng giải cứu.

~~~mermaid
flowchart TD
  S["23:59 · Buổi chữa đề"] --> D{"D1 · Nối nguồn cho đâu?"}
  D --> A["A · Phòng lưu trữ"]
  D --> B["B · Đường truyền"]
  D --> C["C · Lớp học"]
  A --> A1["A1 · Hai chìa khóa"]
  A --> A2["A2 · Bản in khuyết"]
  B --> B1["B1 · Bốn phút trực tiếp"]
  B --> B2["B2 · Tần số im lặng"]
  C --> C1["C1 · Người ngồi cuối"]
  C --> C2["C2 · Ca trực cuối cùng"]
~~~

**D1 ở phút 36.** Sau hướng dẫn chiến đấu, đổi người và cảnh gấp giấy ngắn, cầu dao bật tung. Người chơi tự mang bộ lưu điện qua một trong ba hành lang. Cho xem trên sơ đồ thiết bị nào sẽ tắt, ai đang đợi và dữ liệu nào sẽ không còn. Được quay đầu trước khi cắm. Khi cấp điện, hai nơi còn lại chuyển sang trạng thái riêng. Đừng âm thầm bốc thăm hay dùng tổng điểm thiện cảm để quyết định đường đi.

**D2 ở khoảng phút 96.** Mỗi nhánh có một hành động không thể làm cùng lúc với hành động còn lại. Trước lúc khóa, cho bạn đồng hành phản đối hoặc đưa lý do cụ thể. Sau D2, còn khoảng 120 phút chơi với chuỗi nhiệm vụ riêng. Không gộp các tuyến về một căn phòng, cùng boss cuối hoặc cùng lựa chọn rồi chỉ thay đoạn phim.

#### A · Ai có quyền giữ lại một câu hỏi?

Thư muốn cứu bản gốc vì ký ức của những người ít nói thường biến mất đầu tiên. Tại phòng đọc, hai người phải cùng giữ tờ can mới thấy chữ. Một dấu ngày tháng trùng với băng tua lúc 00:03. Thư nhận ra người xin giấu tên vẫn có thể bị nhận ra từ nét chữ. Năm 1995, Miên đã bọc phần riêng bằng giấy gấp. **D2-A** cho người chơi dùng tờ can duy nhất để làm khóa đối chiếu hoặc bản in lược danh. Giải thích trước công dụng, không cho nhân bản tờ giấy.

- **A1 · Hai chìa khóa.** Làm khóa → tìm hai người giữ hai nửa bản mục lục → hộ tống hai đường xe sách qua tầng giá xoay → tách các bản trùng ở kho song song → đấu Đại số tuyến tính trong hai căn phòng chiếu lên nhau. Đổi người để đưa từng phần về đúng cơ sở. Lưu được phương pháp nhưng không ai, kể cả Thư, mở được bản riêng một mình. Học kỳ sau một độc giả đến đúng ngày người giữ chìa thứ hai vắng mặt. Thư kéo ghế ngồi giải lại bài cùng bạn. Người chơi tự đặt chiếc ghế cuối.
- **A2 · Bản in khuyết.** In phần được phép → chạy qua xưởng in tái dựng năm 1995 → ghép lại sơ đồ từ các bản in thử → chặn máy tự điền tên trong buồng sấy → đấu Giải tích bằng cách chia khoảng chạy của con lăn. Bản gốc không cứu được. Lộc vẫn được giữ kín câu hỏi. Một lỗi trong bản in tồn tại nhiều khóa vì thiếu ghi chú nguồn. Cảnh cuối cho người chơi đóng dấu đính chính cạnh tên An, lần đầu An tự nhận trách nhiệm bằng tên mình.

#### B · Một lời xin lỗi có phải phát cho cả trường?

Khoa phục hồi tín hiệu, Ngữ nghe thấy ba người trong một câu. Người chơi chỉnh lệch hai băng âm để tách tiếng bấm máy khỏi tiếng chuông. Khôi đã hứa buổi phát công khai sẽ bắt đầu lúc nửa đêm. Hà nhắn riêng “Chuyện cậu làm thì cậu cứ kể. Đừng phát tiếng của tớ.” **D2-B** đặt cuộn dây duy nhất vào đường phát lời An hoặc đường thu hồi các bản sao. Không tuyến nào được dùng lại tiếng của Hà.

- **B1 · Bốn phút trực tiếp.** Nối máy phát → leo giàn tín hiệu → chọn bằng chứng có thể công bố → giữ sóng qua bốn phút đồng hồ pin → đấu Xác suất thống kê trên sân anten. Cắt nguồn các mẫu phụ thuộc để khán giả biết ba bản ghi đến từ cùng một đoạn. An thừa nhận lỗi trước khi buổi demo diễn ra. Nhóm mất suất trình diễn. Người chơi gỡ từng tấm biển sân khấu cùng Khôi. Hà gửi hóa đơn mua dây mic mới, không có lời tha thứ soạn sẵn.
- **B2 · Tần số im lặng.** Rút máy phát → lần theo từng bộ nhớ đệm dưới T1 → phối hợp robot và tay kéo để cô lập bản sao → đấu Đại số tuyến tính trong mạng chuyển mạch bằng cách vô hiệu hóa phép chiếu sai. Xóa được giọng ghép nhưng lời đồn vẫn lan vì không có buổi đính chính. Người chơi dán lịch gặp riêng từng nhóm. Ghế đầu tiên đã có người ngồi, chính là người từng tin bản thu giả.

#### C · Một buổi học thành công khi nào?

Yến đưa An vào lớp tháng 12/1993. Muốn người cuối đi qua, phải biến mỗi bước chứng minh thành một nền đủ lâu cho họ tự bước. Lớp chỉ còn điện tới lúc máy pin chạm 00:03. **D2-C** tháo bảng làm cầu đưa cả lớp ra hoặc dùng nó giữ phòng cho nhóm tự nguyện ở lại viết tiếp. Cả hai đường đều có lối thoát an toàn. Ai muốn ra về có quyền về.

- **C1 · Người ngồi cuối.** Làm cầu → đi ngược đoàn người trong hành lang co ngắn → tìm đoạn lời giải mà Lộc đã lược → vượt một phòng không được nhảy thay bạn → đấu Giải tích trên cầu giới hạn. Thay vì bám theo nền nhanh nhất, giữ bậc để bạn qua. Lớp tan đúng giờ. Kho đề không ra mắt. Tuần sau người ngồi cuối tự trả lại An chiếc ghế đầu, rồi xin đứng bảng. Người chơi chuyển phấn sang tay họ.
- **C2 · Ca trực cuối cùng.** Giữ bảng → lập lịch đổi ca → đi qua ba phiên bản buổi học còn thiếu người nghỉ sớm → tìm những tờ phiếu trắng bị loại → đấu Xác suất thống kê giữa giảng đường bằng cách đưa các vị trí vắng mặt vào mẫu. Chỉ lưu những lời giải được tự nguyện gửi. An rời quyền quản trị. Khi ca mới bắt đầu, Hà lấy lại bản ghi của mình và gạch tên khỏi lịch trực. Người chơi tắt đèn, lần đầu hệ thống không khởi động lại.

### Ba môn độc lập và thứ tự đối đầu

Cả sáu tuyến đều gặp đủ ba trùm. Sau D2 dùng thứ tự **A1 GT→XS→ĐS, A2 ĐS→XS→GT, B1 ĐS→GT→XS, B2 XS→GT→ĐS, C1 XS→ĐS→GT, C2 GT→ĐS→XS**. Hai cuộc đối đầu đầu tiên nằm trong nhiệm vụ riêng của tuyến, thay mục tiêu arena theo vật đang bảo vệ. Trận cuối dùng cơ chế độc quyền mô tả trên. Không có trùm hợp thể thứ tư. Toán cao cấp VNU chỉ còn là tên vật phẩm.

| Môn | Động cơ và thế giới | Quái, mini boss, hai pha và cách đọc | Âm thanh, vật phẩm, bí mật |
|---|---|---|---|
| GT · Giải tích | Muốn tiến sát một đáp án hoàn hảo. Nền là những dải giấy chia đôi. | Vi phân, mini boss Tiếp Tuyến. Pha 1 đoán vận tốc, báo bằng đường nét đứt, đổi hướng sau nhịp gõ. Pha 2 tích lũy vùng mực, tháo lớp can để mở khoảng trống. | Dây kéo dài, Thước chia khoảng. Chỉ ẩn +C ở nguyên hàm. |
| ĐS · Đại số tuyến tính | Muốn quy mọi người về một cách biểu diễn. Phòng chiếu có các trục màu và dấu hình học. | Hàng phụ, mini boss Khử Gauss. Pha 1 xoay nền báo bằng trục sáng. Pha 2 ép chiều, Tag sang trục độc lập để khôi phục lối. | Hai bè lệch nhịp, Kính đổi cơ sở. Bóng người biến mất dưới phép chiếu. |
| XS · Xác suất thống kê | Chỉ nghe những người còn ở lại. Ghế trống xuất hiện sau mỗi lượt lấy mẫu. | Mẫu lặp, mini boss Thiên lệch. Pha 1 đạn theo vùng có xác suất hiển thị kèm tín hiệu chắc chắn trước lúc trúng. Pha 2 cùng nguồn bị đếm nhiều lần, nối bản trùng hoặc khôi phục mẫu thiếu. | Nhịp gõ hụt, Hộp phiếu. Phiếu trắng mở lời kể bị cắt. Không dùng RNG buộc người chơi chịu sát thương. |

### Kiểm chứng nhánh và thời lượng

- Mỗi tuyến mục tiêu 36 phút mở đầu + 60 phút nhánh lớn + 85 phút nhiệm vụ riêng sau D2 + 35 phút cao trào và hậu quả = **216 phút**. Chơi sâu trên chính tuyến đó thêm 48 phút ký ức, 54 phút quan hệ, 48 phút thử nghiệm cơ chế, 36 phút hệ quả = **402 phút**. Không cộng thời lượng sáu tuyến. Đây là dự toán chưa đo.
- Claude viết mission ID, điều kiện vào/ra, thất bại, checkpoint, scene ID và nội dung chơi cụ thể cho từng khoảng. Cắt nhiệm vụ nếu không làm đổi quan hệ, tri thức hoặc thao tác. Không dùng lời kết để bù phần chưa viết. Đường ngắn vẫn trả lời tin 00:03.
- Lưu routeId, hai lựa chọn, trạng thái bằng chứng, quyền dùng bản ghi, phiên bản save và seed. Tử trận giữ quyết định, làm mới phòng chiến đấu trong tuyến. Chỉ cho rẽ lại bằng bản lưu riêng hoặc lượt mới. Không tự mở lại D1 sau khi chết.
- Test chạy đủ sáu đường từ đầu, phục hồi save trước/sau hai ngã rẽ, chặn chuyển tuyến trái phép, kiểm tra cả sáu cặp giá trị D1/D2 hợp lệ, không đọc thoại nhánh khác. Nếu xóa phim kết mà hai hành trình không phân biệt được, viết lại màn chơi. Không có menu chọn ending.

## 4. Chín nhân vật nền

Tên tạm. Với mỗi nhân vật, bổ sung động lực, khuyết điểm, hình dáng dễ nhận ở kích thước nhỏ, màu và biểu tượng, đòn thường, hai kỹ năng, nội tại, tuyệt kỹ, Assist, cách khắc chế, tương tác khám phá và câu thoại trước/sau một biến cố.

| Đại diện | Tên | Lối chơi | Assist và khám phá |
|---|---|---|---|
| HAMIC | An | Lặp đòn trước, đặt điểm quay về | Phân thân phản đòn, sửa lỗi bản đồ |
| Toán – Cơ – Tin học | Minh | Song kiếm vector, phản xạ đạn | Kiếm xuyên sân, đọc cấu trúc ẩn |
| Vật lý | Quang | Tích động lượng, hút mục tiêu | Kéo địch, chuyển vật nặng |
| Hóa học | Linh | Đặt vùng hóa chất rồi kích hoạt | Xúc tác, mở vách bị ăn mòn |
| Sinh học | Vy | Bào tử, biến đổi hình thái | Hồi máu xám, mở đường hữu cơ |
| Địa lý | Dương | Đặt tọa độ, tạo nền | Cổng ngắn, tìm phòng ẩn |
| Địa chất | Sơn | Khiên tinh thể, địa chấn | Chặn đòn, phá tường nứt |
| Môi trường | Lam | Dây leo, thanh tẩy | Giải hiệu ứng, đi qua vùng nhiễm |
| Khí tượng Thủy văn và Hải dương học | Phong | Không chiến, lốc xoáy | Hất tung, tạo luồng khí đi lên |

An thuộc một CLB nên có thể đồng thời thuộc một khoa. Giải thích vì sao An có lối chơi riêng so với Minh. Đừng để khả năng sao chép biến An thành lựa chọn luôn thắng.

## 5. Mười hai trường cùng giải một vụ việc

Theo [danh sách tuyển sinh ĐHQGHN 2026](https://css.vnu.edu.vn/diem-chuan-diem-trung-tuyen-dai-hoc-chinh-quy-nam-2026/). Đây là các nhân vật trong truyện, chưa mặc định tất cả chơi được trong PvP. HUS và USSH xuyên suốt. Những người khác làm việc theo nhóm, gặp qua hành động trước khi hiện tên. Không tổ chức mười hai màn điểm danh.

| Trường | Nhân vật và hành động | Hệ quả |
|---|---|---|
| ĐH Khoa học Tự nhiên | An, Hà và tám đại diện khoa. Hà cố ý rời bàn để vượt khỏi vùng thu. | Người chơi phải học cách ngừng ghi. |
| ĐH KHXH&NV | Thư đọc dấu tẩy. Ban đầu cô cũng muốn công bố mọi thứ vì sợ mất tư liệu. | Chính Thư gấp sổ khi nhận ra giọng Lộc. |
| ĐH Công nghệ | Khoa viết bộ nối âm thanh, nhận ra lỗi do mình chọn bỏ khoảng lặng. | Mở thao tác tháo từng lớp âm. |
| ĐH Ngoại ngữ | Ngữ nghe chữ “mình” bị dịch cố định thành một người. | Đổi phụ đề để lộ câu thực ra do cả nhóm nói. |
| ĐH Kinh tế | Lâm từng thưởng điểm cho số đề đã số hóa. | Chấp nhận bỏ bảng xếp hạng, mở lựa chọn trả bản gốc mà không mất điểm. |
| ĐH Giáo dục | Yến nhờ người chơi giảng lại bước bị bỏ qua cho người đi sau. | Cầu tự dựng chỉ tồn tại khi người thứ hai hiểu cách đi. |
| ĐH Y Dược | Duy từng bị hiểu nhầm vì bản thu cắt mất lúc nghỉ. | Giữ nhịp thở làm mốc đồng bộ và chỉ ra chỗ ghép. |
| ĐH Việt Nhật | Mai thử phương án di tản trên hai bản vẽ hành lang. | Nhận ra cửa thoát năm 1995 bị che bởi kiến trúc hiện tại. |
| ĐH Luật | Chi từng ký thay nhóm, nay yêu cầu từng người đánh dấu quyền sử dụng. | Mở lựa chọn tách sơ đồ khỏi giọng nói. |
| Trường Quốc tế | Nhi giữ đề cương Toán cao cấp VNU cùng mã MAT1092 với Giải tích 2 trong một chương trình HUS. | Giúp Khoa phát hiện lỗi ghép theo một mã duy nhất. Đây là lỗi hư cấu của PARADOX. |
| Trường Quản trị và Kinh doanh | Khôi hứa công bố bản demo đúng giờ, phải quyết định có tự đứng ra hoãn. | Nếu biết sự thật sớm, Khôi giữ cửa lúc 00:03 để An quay lại. |
| Trường Khoa học liên ngành và Nghệ thuật | Mộc dựng sân khấu giấy can, vô tình tô kín dòng trống. | Tháo lớp màu thành màn chắn ở trận cuối. |

Ngoài ĐHQGHN chỉ thoáng qua. Trên bàn là cuốn Giải tích I HUST kẹp bưu thiếp của Hạ, sinh viên HCMUS, ghi “Gửi trả sách. Cái vé xe ở trang 42 là của cậu đấy.” Không mở tuyến hay nhiệm vụ riêng.

## 6. Luật chơi cần thử nghiệm

**Story.** An đi cùng một sinh viên đã chiêu mộ, có thể đổi người. Chọn nhánh, vượt phòng, chọn nâng cấp, gặp NPC, đánh trùm rồi quay lại phòng CLB. Chết mất build của lượt nhưng giữ ký ức, nhật ký và đồng đội. Đường chính trong từng nhánh không được khóa vì thiếu một đồng đội tùy chọn. Vật phẩm nguyền rủa phải cho xem cả lợi ích và chi phí trước khi nhận.

**Duel.** Mở sẵn các nhân vật đã hoàn thiện, hai bên được trùng đội hình. Mỗi người có HP riêng, năng lượng dùng chung trong đội. Đổi người hồi sau 6 giây, Assist sau 12 giây. Combo Tag tốn năng lượng để nối đòn. Emergency Tag tốn nhiều hơn để thoát đòn. Chỉ hồi một phần máu xám khi dự bị. Hạ cả hai là thắng. Sau 120 giây so tổng tỷ lệ máu còn lại của hai thành viên mỗi đội, người bị loại tính 0. Đề xuất xử lý hòa, KO đồng thời, đòn đánh trúng đúng lúc Tag, mất tay cầm, mất kết nối, vòng lặp combo vô hạn và tình trạng cố kéo giờ. Không đem chỉ số Story sang PvP. Các con số là giả thuyết để playtest.

**Phối hợp.** Quang hút địch để An lặp đòn trên không. Phong cuốn vùng hóa chất của Linh thành mây. Dương đặt nền cho Sơn dựng tường. Nghiên cứu hệ thuộc tính dùng chung để tránh phải vẽ riêng mọi cặp. Chín người tạo 36 cặp chưa tính thứ tự. Nếu mở rộng đến 24 thì có 276 cặp. Tách nhân vật khách mời khỏi đội hình bắt buộc của HUS.

**Trải nghiệm.** Pixel art dễ đọc ở 480 × 270 nội bộ, hỗ trợ toàn màn hình, font đủ dấu Việt. Menu chính chỉ cần Cốt truyện, Đối kháng, Cài đặt. Dạy qua hành động. Tránh chữ dài trong trận. Cho tắt rung, giảm chớp, đổi phím, phân biệt tín hiệu bằng hình và âm thanh ngoài màu. Kiểm thử hai người chung bàn phím và tay cầm. Có phương án khi bàn phím không nhận đủ phím đồng thời.

## 7. Nghiên cứu sáng tạo mở

Phân tích sâu một số tham chiếu và tự tìm thêm game, anime, game jam, dự án sinh viên hoặc tác phẩm Việt Nam đáng học. Ghi từng kết quả theo mẫu “quan sát → lý do hiệu quả → chuyển hóa ở HUS → rủi ro → phép thử”. Không cần nhét tất cả vào game.

| Câu hỏi | Điểm xuất phát |
|---|---|
| Làm sao người chơi nhận ra một phản ứng trước khi đọc mô tả? | Genshin Impact, thử cặp gió và bào tử |
| Làm sao NPC có vẻ nhớ người chơi qua nhiều lần chết? | Hades, Steins;Gate, Re:Zero |
| Làm sao lore ẩn thay đổi đường đi? | Outer Wilds, Hollow Knight, Frieren |
| Làm sao đổi đồng đội tạo khoảnh khắc phối hợp? | Zenless Zone Zero, Haikyuu!! |
| Cách biến một món đồ tưởng vô dụng thành build mạnh? | Balatro, Slay the Spire, Vampire Survivors |
| Làm sao dẫn người chơi khám phá đồ vật đời thường? | Honkai: Star Rail, Terraria, Dungeon Meshi |
| Làm sao trộn hài, tình bạn và áp lực thi mà không chế giễu người học yếu? | Persona, Bocchi the Rock!, truyện sinh viên Việt Nam |

Tự tìm thêm hướng khác nếu chúng làm phong phú thế giới. Ví dụ một lượt đi tìm người mất tích bằng âm thanh, một vụ tranh chấp quyền tác giả lời giải, một nhiệm vụ có thể thắng mà không đánh ai. Đề xuất cách để sinh viên ngoài HUS hiểu trò đùa ngay cả khi không biết mã môn.

## 8. Kỹ thuật và công cụ cần kiểm chứng lại

- Phương án ban đầu là Phaser 4 + TypeScript strict + Vite, Tiled, Aseprite, WebGL, IndexedDB, Vitest và Playwright. So với ít nhất một giải pháp khác cho cùng cảnh thử nghiệm. Kiểm tra bản ổn định, giấy phép, giới hạn trình duyệt, kích thước tải và tài liệu tương ứng trước khi chốt.
- Tách mô phỏng combat khỏi renderer. Thử fixed timestep 60 Hz, input theo tick, seed tái hiện phòng, replay và đối chiếu trạng thái. Timestep cố định chưa tự đảm bảo tính tất định. Đo thời gian khung hình, độ trễ điều khiển và bộ nhớ trên thiết bị ghi rõ cấu hình.
- Story và PvP local dùng hosting tĩnh trước. Online 1v1 là hướng tiếp theo. Đánh giá Colyseus, máy chủ xác thực, dự đoán, rollback, đồng bộ sau mất mạng và chi phí vận hành. Nêu rõ phần nào thực sự cần backend.
- Thiết kế nội dung bằng dữ liệu có ID ổn định. Đưa ví dụ JSON hợp lệ cho nhiệm vụ, trang bị, Easter egg và đội hình. Kiểm tra trùng ID, tham chiếu hỏng, điều kiện không thể đạt, vòng phản ứng vô tận và save cũ. Tránh xây framework riêng trước khi hai tình huống cụ thể thực sự cần nó.
- Rà soát skill và công cụ theo ngày nghiên cứu. Ghi ngày release ổn định gần nhất, commit có ý nghĩa, khả năng dùng với môi trường Claude hiện có, giấy phép, chi phí context, quyền truy cập và giải pháp thay thế. Phân biệt skill, CLI và plugin. Không dùng số sao hoặc ngày crawler làm bằng chứng dự án còn duy trì.
- Ưu tiên Phaser Official Skills cho engine, Impeccable cho menu/HUD, Humanizer kết hợp đọc soát tiếng Việt, Ponytail cho phạm vi code, Superpowers cho debug, RTK lọc log, Caveman cho báo cáo kỹ thuật ngắn và Playwright CLI để test. So sánh thêm công cụ mới. Nạp theo việc, không bật đồng loạt. Đo token đầu vào, đầu ra và số lỗi bỏ sót trên cùng một tác vụ trước và sau tối ưu.
- Nếu thiếu công cụ chuyên game, đề xuất nội dung skill nội bộ cho game feel, frame data, pixel art, cân bằng Tag, lời thoại sinh viên và kiểm thử tự động. Ghi rõ đây là đề xuất tự viết.

## 9. Đầu ra Claude cần trả về

**Bắt buộc giao ba tài liệu riêng sau mỗi vòng sản xuất**, bên cạnh mã nguồn, asset, skill và prompt bàn giao nếu có, cùng số phiên bản. Dùng hai phụ lục cuối tệp làm mẫu. Nếu thiếu, tự dựng lại từ hướng dẫn dưới đây. Không được chỉ trả bản thiết kế. Nếu không ghi tệp được, xuất ba khối Markdown độc lập có tên rõ ràng.

- HUS_PARADOX_Chua_chac_chan_v4.md tổng hợp TẤT CẢ điều bạn không tự tin, kể cả mâu thuẫn giữa nguồn, suy luận, chi tiết lịch sử, cách gọi nội bộ, quyền dùng tài sản, cảm nhận văn hóa, logic truyện, kỹ thuật và các ước lượng. Với từng ID ghi đoạn liên quan, phát biểu cụ thể, lý do, bằng chứng và giới hạn, hậu quả nếu sai, cách kiểm tra, người phù hợp xác nhận, phương án tạm, trạng thái và mức cần xử lý. Đừng dùng phần trăm tự tin tùy đoán. Giữ lịch sử mục đã giải quyết kèm bằng chứng. Nếu thực sự không có mục mới, vẫn tạo tệp nêu phạm vi đã kiểm tra. Đánh dấu hư cấu riêng.
- HUS_PARADOX_Bao_cao_CLB_v4.md là bản duyệt độc lập, đọc được khi không có GDD. Phải chứa toàn bộ nội dung game hiện có, kể cả spoiler, cảnh phụ, mọi biến thể thoại, nhân vật, kỹ năng, mô tả vật phẩm, nhiệm vụ, điều kiện, bí mật, hình ảnh và âm thanh dự kiến, credit, trích nguồn, rủi ro và thay đổi. Dùng phụ lục ngay trong báo cáo cho nội dung dài. Không chỉ tóm tắt hay trỏ sang GDD. Mỗi mục có ID, trạng thái, mã nghi vấn tương ứng và chỗ để CLB ghi duyệt, sửa, hoãn hoặc bỏ. Đối chiếu danh sách ID giữa GDD và báo cáo, bổ sung mọi mục thiếu trước khi trả. Không tự duyệt thay CLB.
- HUS_PARADOX_GDD_v4.md là tài liệu triển khai chi tiết theo các yêu cầu sau.

Tạo một bản Markdown mới tên HUS_PARADOX_GDD_v4.md. Nếu môi trường không ghi tệp được, trả nội dung Markdown hoàn chỉnh trong chat. Giữ nguyên tệp bàn giao gốc. Không yêu cầu người đọc tự ghép các phần từ lịch sử chat.

1. **Tóm tắt thiết kế** trong một trang, kèm những quyết định mới có tác động lớn nhất.
2. **Kịch bản chơi thử 10–15 phút** theo từng phút, từ mở game đến chọn phần thưởng sau boss. Viết thoại thật, bố trí phòng, tín hiệu hình/âm, lần thất bại đầu và điều thay đổi khi quay lại. Có một lượt PvP mẫu mô tả đổi người, Assist, phản công và kết quả.
3. **Cốt truyện hoàn chỉnh** gồm timeline, vai trò HAMIC, sơ đồ nhánh, điều kiện kết thúc, cách gợi trước và giải đáp bí mật. Chỉ rõ manh mối nào không thể bỏ lỡ.
4. **Danh mục nội dung** đủ chín nhân vật và đủ 12 trường ĐHQGHN, ba tuyến HUS–USSH, nhóm phục dựng bản thu và nhóm bảo vệ quyền lựa chọn. Mỗi tuyến có ít nhất một nhiệm vụ hoàn chỉnh, lựa chọn, hậu quả và tương tác trở lại HUS. Thêm nội dung nguyên bản ngoài danh sách gợi ý. Mốc gợi ý cho vòng nghiên cứu đầu là 12 NPC, 20 vật phẩm, 12 Easter egg mới và 6 kết hợp liên khoa. Đặt tên và mô tả hiệu ứng cụ thể, gộp các mục chơi giống nhau.
5. **Combat và cân bằng** gồm vòng đời đòn đánh, bảng startup/active/recovery ở 60 tick, luật ngắt chiêu, Tag, Assist, hitstun, phản công, giới hạn combo và các ca biên. Phân biệt số liệu đề xuất với kết quả đo.
6. **Mỹ thuật, âm thanh và UX** gồm bố cục menu, chọn đội, HUD bốn thanh máu, nguyên tắc sprite, bảng màu, tín hiệu nguy hiểm và danh sách asset tối thiểu.
7. **Kỹ thuật và tiến độ** gồm stack, sơ đồ luồng dữ liệu, mẫu JSON, bảng so sánh skill, bài test, rủi ro, chi phí nội dung và thứ tự triển khai. Chia rõ bản thử, bản phát hành và kho ý tưởng dài hạn.
8. **Nguồn và nhật ký thay đổi** gồm dữ kiện có nguồn, giả định, hư cấu, mâu thuẫn đã giải quyết, ý tưởng được thêm và ý tưởng bị loại cùng lý do.

**Phạm vi thử nghiệm gợi ý.** An, Quang, Linh, Sơn. Một hành lang T1, phòng HAMIC, một trùm có hai pha, một bí mật liên trường, một sân PvP local. Bốn nhân vật phải tạo đủ sáu cặp. Các tuyến còn lại vẫn được viết trong GDD và lên lịch sau. Ưu tiên một trận đánh thực sự hấp dẫn hơn yêu cầu sản xuất hàng trăm asset ngay từ đầu.

**Tự kiểm trước khi giao.** Người mới có hiểu nút đầu tiên cần bấm? Có tình huống nào buộc chọn lại chỉ vì thiếu một NPC? Thử bỏ từng đồng đội xem đường chính có kẹt không. Mỗi bí mật có manh mối không? Có thể đấu PvP mà chưa chơi Story không? Có định dạng nào thiếu dấu tiếng Việt? Nguồn có thật sự hỗ trợ tuyên bố đi kèm? Có vô tình biến trò đùa thành nhận xét về một trường thật không? Sửa trực tiếp những lỗi tìm được.

## 10. Nguồn khởi đầu để tra cứu

Các đường dẫn giúp bắt đầu nghiên cứu. Kiểm tra lại nội dung, ngày, phạm vi chương trình và phiên bản tại thời điểm sử dụng.

- [HUS – Khoa trực thuộc](https://hus.vnu.edu.vn/gioi-thieu/co-cau-to-chuc/khoa-truc-thuoc) · [Hội Sinh viên và danh sách CLB](https://hus.vnu.edu.vn/gioi-thieu/co-cau-to-chuc/dang-doan-the/hoi-sinh-vien)
- [HUS – Chương trình Hóa học, xem bảng học phần](https://hus.vnu.edu.vn/DATA/IMAGES/2022/09/kct_ctdt_hoa-hoc.pdf#page=10) · [VNU-IS – Chương trình có MAT1092](https://www.is.vnu.edu.vn/wp-content/uploads/2024/04/5175_CTDT-DH-nganh-KT-phan-tich-va-kiem-toan_0001.pdf#page=11)
- [HUST – MI1111](https://fami.hust.edu.vn/wp-content/uploads/MI1111-Decuong-Giaitich1-Tainang.pdf) · [Thư viện Tạ Quang Bửu](https://library.hust.edu.vn/vi/node/309)
- [UET – Kỹ thuật Robot](https://fet.uet.vnu.edu.vn/wp-content/uploads/2021/03/Gioi-thieu-Bo-mon-Ky-thuat-Robot_UET_2022_.pdf) · [USSH – Bảo tàng Nhân học](https://ma.ussh.vnu.edu.vn/vi/nghien-cuu/gioi-thieu-chung/gioi-thieu-chung-1.html)
- [Phaser releases](https://phaser.io/download/phaser4) · [Phaser skills](https://github.com/phaserjs/phaser/tree/master/skills) · [Colyseus](https://docs.colyseus.io/)
- [Ponytail](https://github.com/DietrichGebert/ponytail/releases) · [Humanizer](https://github.com/blader/humanizer/releases) · [Impeccable](https://github.com/pbakaus/impeccable/releases) · [Superpowers](https://github.com/obra/superpowers/releases)
- [RTK](https://github.com/rtk-ai/rtk/releases) · [Caveman](https://github.com/JuliusBrussee/caveman/releases) · [Playwright CLI](https://github.com/microsoft/playwright-cli/releases)
## 11. Bộ chỉ dẫn đạo diễn dành cho Claude

Các mục dưới là skill nội bộ đề xuất. Mỗi lần làm một cảnh chỉ nạp vai trò cần thiết. Không giả định đã cài plugin. Có thể tự thêm kỹ năng nếu nêu rõ vấn đề và sản phẩm đầu ra.

| Vai trò | Việc phải bàn giao | Phép thử |
|---|---|---|
| Creative director | Một câu về chủ đề và ba điều cần cắt | Bỏ yếu tố tên trường, câu chuyện còn có sức nặng không? |
| Narrative director | Chuỗi nguyên nhân, hành động, cái giá cho sáu tuyến | Đảo hai chương có làm đứt quan hệ nhân quả? |
| Historical researcher | Hồ sơ từng đạo cụ và địa điểm theo năm, ghi mức chắc chắn | Không để điện thoại, HAMIC hiện đại hay tên trường hiện nay lọt vào 1993 ngoài dụng ý mô phỏng. |
| Character director | Mỗi người muốn gì, giấu gì, làm gì khi An vắng mặt | Hà có quyền từ chối ngay cả ở kết thúc tốt nhất? |
| Quest director | Đồ thị trạng thái và đường lui khi bỏ nhánh | Bỏ 186 phút phụ vẫn giải được tin 00:03. |
| Gameplay director | Chuyển chủ đề thành động tác gấp, tách, giữ, đổi | Người bỏ qua thoại vẫn hiểu cách thắng. |
| Level director | Vẽ cùng hành lang ở hai thời điểm, ba mốc định hướng | Người chơi nhận ra nơi cũ qua hình dáng. |
| Cinematic director | Storyboard sáu khung cho cảnh mép giấy, đánh dấu lúc trả điều khiển | Tắt lời kể vẫn hiểu ai vừa đổi ý. |
| Art director | Mẫu giấy, ánh sáng, nét mực, silhouette từng thời | Kiểm tra ở độ phân giải gốc và thang xám. |
| Sound director | Ba biến thể nhịp bút, băng tua và khoảng lặng | Mỗi tín hiệu bắt buộc có bản nhìn thấy. |
| Dialogue director | Đọc vai, cắt câu thừa, ghi ưu tiên thoại sau mỗi lần chết | Che tên vẫn nhận ra ai nói, không lặp lời thú tội. |
| Continuity editor | Bảng ai biết gì, khi nào, ai có quyền nghe | Không ai nhắc tới chứng cứ chưa tìm. |
| Playtest director | Đo thời gian thực, lỗi hiểu nhầm, cảnh người chơi muốn kể lại | Báo cáo riêng nhịp truyện và thời gian chết. |

### Đọc thêm và áp dụng

- [GDC – Breathing Life into Greek Myth](https://gdcvault.com/play/1026975/) để thiết kế hàng đợi hội thoại theo lần trở về. Áp dụng cho ba lần gặp lại Thư.
- [Writing with ink](https://github.com/inkle/ink/blob/master/Documentation/WritingWithInk.md) để thử hội thoại phân nhánh và hội tụ. Viết mẫu cho lựa chọn giữ hay xóa bản thu trước khi quyết định tích hợp.
- [The Level Design Book](https://book.leveldesignbook.com/) để dựng thử hành lang và thử đường đi trước khi vẽ pixel art.
- [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/) để rà soát tín hiệu âm thanh, phím bấm và chữ nhỏ.
- Mẫu skill bên ngoài để đọc và đối chiếu trước khi dùng gồm [Narrative Designer](https://github.com/realityworks/gamedevteam/blob/main/.agents/skills/narrative-designer/SKILL.md), [Game Narrative Director](https://github.com/AlterLab-IEU/AlterLab_GameForge/blob/main/skills/agents/game-narrative-director/SKILL.md) và [Game Design Director](https://github.com/ronkenx9/game-design-director/blob/main/SKILL.md). Chưa xác nhận mức duy trì hay tương thích. Kiểm tra commit, giấy phép và nội dung lệnh trước khi đề xuất sử dụng.
- Tìm thêm tư liệu gốc qua [ĐHQGHN](https://vnu.edu.vn/), [HUS](https://hus.vnu.edu.vn/) và [USSH](https://ussh.vnu.edu.vn/). Ưu tiên ảnh có chú thích, kỷ yếu, hồi ức có tác giả. Không biến lời thoại sáng tác thành trích dẫn lịch sử.

**Bắt đầu từ số 0.** Chưa có repo, asset hoặc prototype được xác nhận. Hãy làm trước bản giấy của cảnh gấp trang, một sơ đồ nhân quả và một cảnh đối kháng. Trước khi lên lịch sản xuất toàn bộ, kiểm tra người chơi có hiểu vì sao Lộc muốn giữ khoảng trống và vì sao An phải trả lại bản thu. Nếu họ chỉ nhớ cú lật trang, viết lại cảnh trước khi thêm nội dung.
## 12. Hợp đồng sản xuất từ số 0

**Trình tự ưu tiên khi có khác biệt trong tài liệu.** Mục 2 và 3 quyết định nội dung. Mục 12–14 quyết định cách triển khai và bàn giao. Các ví dụ còn lại để tham khảo. Một file này là toàn bộ đầu vào. Không đòi người dùng tìm tài liệu v2.

**Tự đánh giá trước khi bắt đầu.** Trả lời thẳng “Bạn có thực sự tự tin hoàn thành từng phần không? Bạn có trực tiếp tạo và kiểm tra hình ảnh, chạy mã và đọc thử thoại Việt được không?”. Lập bảng năng lực theo nghiên cứu, lịch sử, phân nhánh, combat, web, đồ họa, animation, giọng Việt, âm thanh và QA. Ghi mức cao, vừa, thấp, cần công cụ hoặc cần người kiểm tra, căn cứ và giới hạn. Không bịa khả năng gọi model khác. Sau đó làm ngay phần trong khả năng.

1. Kiểm tra workspace, không giả định đã có repo. Chốt sơ đồ trạng thái, ID, quy cách asset và gói chuỗi. Nếu có quyền ghi và chạy mã, dựng lõi game web thực sự với hình khối tạm, không dừng ở GDD. Không tự công bố, gửi dữ liệu ra ngoài hoặc mua dịch vụ.
2. Lõi tối thiểu cần khởi động được trên browser, di chuyển, va chạm, né, đánh, HP, Tag, Assist, một phòng có địch, local PvP 2 đội, một cảnh thoại từ dữ liệu, lưu/tải và bộ chạy sáu tuyến bằng nội dung thử. Tách rõ cảnh thử khỏi nội dung game hoàn chỉnh. Có lệnh chạy, test, phiên bản và kết quả thực. Chưa chạy được thì ghi blocker, cung cấp mã và cách kiểm tra, không tự đánh dấu xong.
3. Sau khi lõi đã kiểm tra, khóa phiên bản hợp đồng giao tiếp để làm hình ảnh và thoại. Tự làm phần đủ tự tin. Nếu thiếu tự tin, tạo prompt đã điền dữ liệu thực ở mục 14. Nếu chưa chạy được lõi, ghi bàn giao dự thảo đang chờ kiểm chứng. Không nhờ model khác làm thay toàn bộ lõi.
4. Sau khi nhận lại sản phẩm, so với ID và hợp đồng. Kiểm tra bằng game, ghi kết quả, cập nhật sổ nghi vấn và hồ sơ CLB. Không khẳng định đã có bàn giao liên model nếu mới chỉ soạn prompt.

### Mỹ thuật và sản phẩm

Claude trực tiếp thiết kế hình ảnh nếu có khả năng. Đề xuất ba hướng, mỗi hướng có palette, chất liệu giấy, font tiếng Việt, silhouette, ánh sáng và mockup cùng một cảnh. So sánh khả năng đọc đòn, công sức animation và hiệu năng. Chọn một hướng và sản xuất bộ mẫu nhất quán.

- Character sheet cho An, tám đại diện khoa, NPC ĐHQGHN, Lộc, Miên và ba boss. Có mặt trước, nghiêng, sau, biểu cảm, pose chính, vũ khí, tỉ lệ và bản pixel ở kích thước trong game.
- Môi trường gồm 334 Nguyễn Trãi, T1, phòng HAMIC, giảng đường, lớp 1993, buổi chia tay 1995, ba thế giới môn học và sáu đấu trường cuối. Không lấy hình hiện đại làm chứng cứ lịch sử.
- Mockup tiêu đề, menu, chọn đội, HUD bốn thanh máu, map, kho đồ, nâng cấp, thoại, giới thiệu boss, thắng/thua, cài đặt và các cảnh kết. Không vẽ chữ cố định vào texture. Để vùng trống cho UI dựng chữ theo locale.
- Chia theo đợt. Trước hết thử An và một đồng đội, một boss, một nền, một HUD. Xuất riêng concept, asset dùng được và prompt chờ tạo. Ghi kích thước, alpha, pivot, hướng nhìn, frame grid, FPS, vùng an toàn và giấy phép. Kiểm tra sprite trượt chân, sai tỉ lệ, độ tương phản, dấu Việt và cảnh thật trong engine.

## 13. Hội thoại tiếng Việt và tách toàn bộ chuỗi khỏi mã

**Bắt buộc.** Thêm bộ skill biên tập lời thoại vào dự án Claude. Kiểm tra Humanizer trước khi dùng, không phụ thuộc vào khả năng xử lý tiếng Việt của nó. Tự viết SKILL.md cho từng kỹ năng sau nếu thiếu. Mỗi skill có điều kiện kích hoạt, đầu vào, quy trình, ví dụ đạt/chưa đạt và checklist. Chỉ nạp skill cần cho cảnh hiện tại.

- **Vietnamese dialogue editor** — lập hồ sơ cách xưng hô cho từng cặp theo mức thân, tuổi, thời kỳ và tình huống. Xem cách nói Hà Nội thập niên 1990 riêng với nhóm chat hiện tại. Tránh ép tiếng lóng hoặc cho mọi nhân vật dùng cùng phép ví von.
- **Subtext and scene acting** — mỗi cảnh ghi điều muốn nói, điều đang giấu, điều cần người kia làm. Cho nhân vật lảng tránh, sửa lời, bỏ dở, cắt ngang hoặc im lặng khi hợp lý. Không để nhân vật kể lại thứ cả hai đều biết.
- **Table read and continuity** — đọc theo vai cả lượt thoại liền nhau. Che tên thử phân biệt giọng. Kiểm tra kiến thức từng nhánh, nhịp sau combat, độ dài chữ trên màn hình, câu lặp khi chết. Người Việt thật cần đọc lại cảnh nhạy cảm trước khi duyệt.
- Ví dụ nên sửa “Tôi cảm thấy bạn đã không tôn trọng quyết định của tôi” thành cảnh Hà chỉ đèn mic rồi hỏi “Cậu xóa cái gì rồi?” An đáp “Tên cậu.” Hà rút dây. “Tớ bảo xóa đoạn thu.” Giữ câu giải thích khi nó thật sự cần. Không biến mọi cảnh thành câu cụt.

### Quy ước triển khai bắt buộc

Mọi chuỗi hướng tới người chơi nằm ngoài source code. Gồm menu, phím, thông báo, lỗi, tên, mô tả, lựa chọn, lời nói, barks, thoại nền, phụ đề âm thanh, tin nhắn, biển hiệu, tutorial, loading, credits, achievement, nhãn trợ năng và lời kết. Cho phép ID kỹ thuật, đường dẫn, enum và log nội bộ. Không dùng câu Việt làm ID, không có chữ dự phòng viết tay trong code, không ghép các mảnh câu. Chuỗi trong tài liệu này là bản thảo để nhập vào gói ngôn ngữ.

~~~text
content/story/nodes.json       # sự kiện, điều kiện, nhánh, speakerId, textKey
content/characters/voices.json # giọng, quan hệ, kiến thức, giới hạn từng thời kỳ
locales/vi/dialogue.json       # thoại theo key ổn định
locales/vi/ui.json             # UI, lỗi, trợ năng
locales/vi/content.json        # tên riêng, môi trường, vật phẩm, nhiệm vụ
locales/vi/subtitles.json      # phụ đề, mô tả âm thanh
audio/vi/manifest.json         # voiceId, key, tệp âm, thời điểm
locales/en/                    # chỉ thêm khi có bản dịch
~~~

Ví dụ hai tệp độc lập, phần đầu là đoạn trích của đồ thị lớn hơn.

~~~json
{"id":"scene.mic.03","speakerId":"ha","textKey":"mic.ha.03","next":"scene.mic.04","voiceId":"ha_mic_03"}
~~~

~~~json
{"mic.ha.03":"Tớ bảo xóa đoạn thu.","ui.hp":"Máu còn {hp}/{maxHp}"}
~~~

Ví dụ trên minh họa hai key. Khi xuất, đặt ui.hp ở ui.json. Renderer chỉ gọi t(key, params). Dùng UTF-8 NFC, định dạng biến theo locale, khóa ổn định kể cả khi sửa câu. Save chỉ lưu ID, biến và trạng thái. Fallback locale mặc định vi, thiếu cả vi thì CI thất bại, dev hiện key để debug. Không dùng văn bản dịch để quyết định nhánh. Chỉ cho phép markup liệt kê trước. Không thực thi lệnh từ văn bản. Có thể thay gói thoại mà không sửa logic hay phá save.

Kiểm tra tự động key thiếu hoặc trùng, placeholder đổi tên, key mồ côi, hardcode ở UI/canvas/HTML, biến thể số, dấu Việt, chữ tràn, phụ đề không khớp voice và thoại lọt nhánh. Thử thay một câu trong JSON, tải lại gói, kiểm tra save cũ và ảnh màn hình. Chỉ xuất key người chơi được phép đọc ở thời điểm đó cho người biên tập nếu cần tránh spoiler.

## 14. Prompt bàn giao có điều kiện

Claude tự điền các trường trong ngoặc bằng thông tin đã kiểm tra. Xuất prompt có thể copy dùng ngay kèm danh sách tệp cần gửi. Nếu không kết nối model khác, chuyển prompt cho người dùng, không tuyên bố đã gửi. Không cung cấp khóa, dữ liệu riêng tư hay bản thu thật. Phân công Gemini phụ trách văn phong, GPT Astra phụ trách hình ảnh hoặc phần chuyên môn còn yếu sau lõi. Chỉ giao việc đúng khả năng thực của từng môi trường.

### GPT Astra · sau khi làm lõi

~~~text
Bạn tiếp nhận HUS: PARADOX tại [phiên bản, trạng thái test và cách chạy]. Claude đã làm [phần có bằng chứng]. Hãy hoàn thành [hạng mục chưa tự tin và lý do]. Đọc [danh sách file, manifest, ảnh gameplay, palette, quy ước camera, API]. Xác nhận khả năng tạo và kiểm tra sản phẩm trong phiên này. Không viết lại lõi hoặc đổi hợp đồng dữ liệu.
Nếu nhiệm vụ là mỹ thuật, tạo trực tiếp [asset ID, nhân vật, cảnh, nhánh, mục tiêu biểu cảm, kích thước, frame, pivot, alpha]. Tách nền, sprite và chữ. Ưu tiên một mẫu có thể đặt vào build trước khi mở rộng. Kiểm tra ở kích thước thật. Không chép tài sản thương hiệu khác. Nếu nhiệm vụ ngoài mỹ thuật, làm đúng [phạm vi, tiêu chí nghiệm thu, bài test]. Trả sản phẩm, manifest, hướng dẫn tích hợp, kết quả đã thử và điều chưa chắc. Nếu thiếu công cụ, phân biệt rõ phần đã làm với phần còn là mô tả.
~~~

### Gemini · biên tập tiếng Việt

~~~text
Bạn là biên kịch hội thoại tiếng Việt cho HUS: PARADOX. Đọc [voice bible, quan hệ, năm, nơi chốn, routeId, cảnh trước/sau, điều mỗi người biết, ý ngầm, điều cấm tiết lộ, giới hạn UI]. Sửa [key cụ thể] để lời thoại nghe như người thật đang cần điều gì đó từ nhau. Giữ đúng tuổi, xưng hô, nhịp, khoảng lặng, sự hài hước và quyền từ chối của Hà. Tránh giảng đạo, meme ép buộc, văn dịch, thoại kể lại hành động. Đọc thử cả đoạn trước khi trả.
Chỉ thay value tiếng Việt của key được giao. Giữ nguyên key, placeholder, markup, số dòng thoại có ID, lựa chọn, ý nghĩa phân nhánh và dữ kiện. Không thay logic, speakerId hay điều kiện. Trả một JSON patch dạng key → câu mới, sau đó ghi riêng key còn nghi ngờ và đề xuất cần thêm/bớt lượt lời. Không tự thêm key vào patch. Không gửi lại toàn bộ code.
~~~

Sau bàn giao, Claude kiểm tra diff theo allowlist, đọc lại cảnh hoàn chỉnh, chạy test, ghi tác giả công cụ và trạng thái chờ duyệt. Nếu không ổn, giữ bản trước và ghi lý do vào sổ.

## Phụ lục A · Phiếu duyệt HAMIC

Hồ sơ độc lập phải chép đủ nội dung đã phát triển, không yêu cầu CLB đọc code. Chọn Pending Review, Approved, Revision Requested, Rejected hoặc Deferred. Mọi hàng mặc định Pending Review. Ghi phiên bản, lý do, người duyệt và ngày. Bổ sung từng ID chi tiết, không chỉ duyệt theo nhóm.

| Mã | Phạm vi | Điểm mở | Ý kiến CLB |
|---|---|---|---|
| C01 | Lịch sử, tên trường, CLB | U01–05 | … |
| C02 | D1, D2 và A1–C2, cả spoiler | U06–08, U13 | … |
| C03 | Nhân vật, thoại, vật phẩm và bí mật | U04–05, U14 | … |
| C04 | Ba môn, Story và PvP | U09–10 | … |
| C05 | Hình, âm, công cụ và credit | U11–12, U15 | … |

## Phụ lục B · Sổ chưa chắc chắn khởi tạo

24/12/2026 · Tiền sản xuất. Tất cả mục bên dưới đang mở. Nhóm phụ trách chỉ là đề xuất. A cần xử lý trước khi công bố, B cần thử trước khi khóa thiết kế, C cần kiểm tra trước khi dùng công cụ. Chưa có quyết định của CLB.

| ID và phạm vi | Điểm chưa chắc, căn cứ và hậu quả nếu sai | Cách xử lý, người kiểm tra và phương án tạm |
|---|---|---|
| U01 A · §5 | Danh mục tuyển sinh 2026 ghi 12 trường. Không đủ căn cứ kết luận bao gồm mọi đơn vị đào tạo khác hoặc cơ cấu tương lai. | Đối ngoại đối chiếu danh bạ ĐHQGHN trước khi công bố. Ghi đúng phạm vi tuyển sinh đại học 2026. |
| U02 A · §3 | Có mốc 1993 và 1995, chưa có nguồn cho phòng cụ thể, băng thu, giấy can, tên ngành từng năm hay việc học chung. Dễ khiến người chơi tưởng là tư liệu thật. | Biên kịch tìm ảnh, kỷ yếu, chú thích năm và người giữ tư liệu. Dùng không gian hư cấu, không gắn số phòng lịch sử. |
| U03 A · §3–5 | Chưa có xác nhận về hoạt động nội bộ HAMIC, quyền dùng biểu trưng, tên dự án và tư cách đại diện. Cốt truyện có việc dùng bản thu sai phạm vi. | Ban chủ nhiệm duyệt cách mô tả. Ghi rõ dự án hư cấu, chưa dùng logo, không dùng giọng thật hoặc dữ liệu sinh viên thật. |
| U04 A · §5 | MAT1092 có tên khác ở hai chương trình, không chứng minh lỗi thật hay tên hiện hành chung. MI1111 cũng có bối cảnh chương trình cụ thể. | Ban chuyên môn lưu trang, năm, khóa của từng đề cương ở §10. Chỉ mô tả lỗi của PARADOX. |
| U05 A · §4–5 | Chưa thử phản ứng với tên nhân vật, định kiến ngành, câu đùa trượt môn và cách thể hiện Hà. | Mời đại diện sinh viên đọc thử khi được phép. Đổi tên nếu dễ nhận diện người thật. Giữ quyền từ chối của Hà. |
| U06 B · §3 | Chưa kiểm chứng vì sao tin lúc 00:03 tới 23:59, vai trò của hai An và khoảng cách giữa mất tên và tự rời phòng. Có nguy cơ người chơi hiểu Hà đã chết. | Biên kịch vẽ timeline hai lượt. Kiểm thử hàng đợi gửi lại tin khi khởi động, thể hiện ghế trống và bản ghi độc lập. |
| U07 B · §3 | 216 và 402 phút là tổng dự toán. Chưa có playtest, có thể nhánh dài lặp cảnh hoặc thiếu nội dung. | Đạo diễn đo trung vị lượt đầu, tách retry, cắt cảnh trùng. Không quảng bá số giờ như cam kết. |
| U08 B · §3–5 | Chưa khóa thứ tự cứu tám bạn, đủ thoại, điều kiện từng nhánh và việc làm đủ bộ chiêu. Có nguy cơ thiếu manh mối. | Thiết kế nhiệm vụ chạy đường ngắn, bỏ từng đồng đội và từng chứng cứ. Luôn cho gấp trang bằng An và một bạn bất kỳ. |
| U09 B · §6 | Hồi chiêu, máu xám, combo, hòa, mất kết nối chưa thử. 36 cặp chưa cân bằng. | Nhóm combat thử sáu cặp đầu, kiểm tra KO cùng tick và khóa combo. Chỉ ghi thông số tạm. |
| U10 B · §8 | Chưa biết cấu hình đích, FPS, giới hạn đồng phím, độ trễ mạng hay chi phí server. | Kỹ thuật đo bản web local với hai thiết bị nhập. Chưa hứa online, 60 FPS hay chi phí bằng 0. |
| U11 C · §8, §11 | Chưa đánh giá lại commit, giấy phép, tương thích Claude, lợi ích token và độ tin cậy của từng skill ngoài. | Kỹ thuật kiểm tra từng repo, so thử cùng tác vụ. Không cài mặc định. Các vai trò đạo diễn là nội dung tự soạn. |
| U12 A · §7–8 | Chưa có danh mục asset, nhạc, giọng, ảnh trường, font và phạm vi sử dụng. | Mỹ thuật lập sổ nguồn, tác giả, giấy phép và quyền sửa trước khi phát hành. Tạm dùng hình khối và âm thanh tự tạo. |
| U13 B · §3 | Sáu tuyến độc lập tăng mạnh chi phí và chưa có test save. | Chạy sáu trace đường đi trước khi làm asset, dự toán riêng phần dùng lại. |
| U14 B · §13 | Chưa có người bản ngữ duyệt giọng từng thời kỳ. | Đọc theo vai, đánh dấu câu thiếu căn cứ, dùng Gemini theo từng cảnh nếu cần. |
| U15 C · §14 | Chưa biết GPT Astra và Gemini có sẵn công cụ cần thiết không. | Kiểm tra ở phiên đích rồi mới xác nhận kết quả. |

Nguồn đối chiếu ban đầu gồm [ĐHQGHN](https://css.vnu.edu.vn/diem-chuan-diem-trung-tuyen-dai-hoc-chinh-quy-nam-2026/), [HUS](https://hus.vnu.edu.vn/gioi-thieu/lich-su-phat-trien), [đề cương HUS](https://hus.vnu.edu.vn/DATA/IMAGES/2022/09/kct_ctdt_hoa-hoc.pdf#page=10) và [VNU-IS](https://www.is.vnu.edu.vn/wp-content/uploads/2024/04/5175_CTDT-DH-nganh-KT-phan-tich-va-kiem-toan_0001.pdf#page=11).

Nhật ký xác nhận đang trống. Chỉ đóng mục khi có ngày, người xác nhận hoặc nguồn, kết quả và đoạn đã sửa. Tên nhân vật, nhóm học, lời thoại và sự cố đều do biên kịch sáng tác.
