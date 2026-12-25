# Sổ quái: sinh vật của máy, theo môn học

> 25/12/2026. 19 quái thường và 4 trùm nhỏ mới. **Đã chạy trong game:** 12 quái thường, 2 trùm nhỏ. **Còn là thiết kế:** 7 quái thường, 2 trùm nhỏ (ghi rõ ở từng mục).
> Số liệu gốc nằm ở `content/combat/enemies_bestiary.json`; tài liệu này lệch thì tệp dữ liệu đúng. Mọi số là giả thuyết chờ người chơi thật.
> Code: `src/sim/ext/beasts_{gt,ds,xs,lab}.ts`. Test: `tests/sim/bestiary.test.ts`. Chỉ dùng trong **khu rộng**; phòng truyện giữ nguyên địch cũ.

## 1. Luật chung

**Chúng là gì.** Máy gặp chỗ trống thì điền cho kín. Quái là thứ nó điền vào: những con vật chưa từng có, gấp bằng giấy nháp và mực nguội. Chúng không độc ác, cũng không đại diện cho ai. Mỗi họ là một kiểu "điền" mượn từ một môn học.

**Bốn điều cấm** (hỏi từng con trước khi duyệt):

1. Không hình người, không đứng thẳng hai chân kiểu người, không quần áo, không đồ nghề của một nghề.
2. Không gợi tới giảng viên, giám thị, cán bộ, sinh viên, một nhóm người, một trường, một khoa hay một CLB.
3. Tên không chơi chữ để chê. Tên = con vật + khái niệm, đọc lên thấy tò mò chứ không thấy bị trêu.
4. Khái niệm không bị đem ra làm trò cười. Con quái *hoạt động theo* khái niệm; ai hiểu khái niệm thì đánh nó dễ hơn.

**Ngôn ngữ hình.** Giấy và mực xám nguội; thân nào cũng có **một khe đen** với **con trỏ sáng** bên trong. Con trỏ chạy đầy khe theo đà lấy chiêu: đầy khe là ra đòn. Khe nằm ở đâu là một phần dáng riêng của từng con. Màu chỉ để phụ, bóng dáng phải tự nói được ở 1×.

**Luật công bằng** (test canh giữ):

- Đòn nào cũng báo trước ít nhất 24 tick, kể cả ở mức cao nhất.
- Trúng một nhịp thì các nhịp còn lại của con đó tan, nên chuỗi vùng không thành khóa choáng.
- Đánh gãy đòn thì vùng đang báo cũng tắt.
- Tín hiệu luôn dùng bộ cũ, không thêm hình mới: `strike` chém thường, `parryable` parry được, `unblockable` phải nhảy hoặc né, `zone` bước ra khỏi vùng, `probable`/`certain` có thể/chắc chắn rơi.

**Tinh nhuệ.** Trong game, mọi con đều nhận luật tinh nhuệ chung sẵn có (dày máu hơn, có giáp lúc lấy đà). Dòng "Tinh nhuệ" dưới đây là nét riêng của từng loài. Mười loài **đã làm** (`src/sim/ext/beasts_gt.ts`, `beasts_ds.ts`, `beasts_xs.ts`, `beasts_lab.ts`); dòng nào ghi **chưa làm** thì con ấy mới chỉ có luật chung. Tinh nhuệ chỉ ra ở mức Thử thách và Nghịch lý. Chưa ai thử xem nét riêng có dễ nhận không.

Khung chiêu ghi `lấy đà / ra đòn / hồi`, tính bằng tick (60 tick = 1 giây), ở mức thường.

## 2. Họ Giải tích: *điền cho liền*

Chỗ đứt, chỗ hở, chỗ chưa tới: họ này lấp bằng cách tiến thêm một chút, rồi một chút nữa.

### Sên Tiệm Cận · `enemy.tiem_can` · đã làm
- **Là gì:** con sên giấy dẹt, dài, kéo theo vệt mực ướt. Nó tò mò với bất cứ thứ gì đứng yên, nhưng nhút nhát khi bị lại gần.
- **Khái niệm thành hành vi:** mỗi nhịp trườn **nửa quãng còn lại**, nên cứ gần mãi mà không tự chạm. Đủ sát và đủ lâu thì cuộn thân bật tới.
- **Đòn:** bật 36/14/42, 60 sát thương, `parryable`.
- **Yếu:** bước hẳn vào sát nó trước, nó giật lùi và mất đà. Parry cú bật cũng ăn.
- **Vai trong bầy:** kẻ canh chừng, phạt ai đứng yên quá lâu.
- **Khu:** hành lang mở màn, buồng sấy, giàn ăng ten, ngược dòng.
- **Tinh nhuệ:** **chưa làm** · vệt mực ở lại 2 giây, đi qua thì chậm chân.
- **Hình:** bóng thấp như dấu ngã nằm ngang; khe đen chạy dọc sống lưng, con trỏ bò từ đuôi lên đầu. Thứ duy nhất thấp hơn đầu gối mà dài.

### Cuốn Chiếu Dựng Cột · `enemy.cuon_chieu` · đã làm
- **Là gì:** cuốn chiếu nhiều đốt giấy gấp. Nó cắm chân xuống nền, nền trồi lên thành cột.
- **Khái niệm thành hành vi:** xấp xỉ bằng cột: năm cột **nối tiếp, cột sau cao hơn cột trước**, sập từ gần ra xa.
- **Đòn:** 46/44/40, mỗi cột 60, cách nhau 9 tick, `zone`.
- **Yếu:** cột đầu sập xong là chỗ an toàn: đi **ngược về phía nó**. Khi dựng cột, nó không quay đầu được.
- **Vai:** pháo binh chậm, đẩy bạn vào tầm con khác.
- **Khu:** lưu trữ, buồng sấy, ngược dòng, ba lớp.
- **Tinh nhuệ:** **đã làm** · dựng xong một loạt cột thì dội thêm một loạt từ xa về gần.
- **Hình:** thân dài nhiều đốt đều nhau, khe đen cắt ngang từng đốt và sáng lần lượt.

### Đom Đóm Hội Tụ · `enemy.hoi_tu` · đã làm
- **Là gì:** con đom đóm bụng giấy, thích đậu đúng một điểm và không đổi ý.
- **Khái niệm thành hành vi:** chốt một **điểm tới hạn**, bay tới bằng bốn bước ngắn dần rồi nổ ở đó.
- **Đòn:** 64/6/10, vòng nổ bán kính 32, 75 sát thương, `zone`. Vụ nổ trúng **cả bầy của nó**.
- **Yếu:** rời điểm đã chốt. Đánh trúng lúc nó đang bay là tắt. Khéo hơn: dụ nó chốt vào giữa bầy.
- **Vai:** quấy rối trên không, biến thành vũ khí của bạn nếu đứng đúng chỗ.
- **Khu:** xen kẽ ở các khu Giải tích, từ khu mở màn.
- **Tinh nhuệ:** **đã làm** · để lại đốm sáng nổ lần hai sau một giây (60 tick).
- **Hình:** hạt tròn nhỏ có hai cánh mảnh; khe đen là khuyên tròn quanh bụng, con trỏ xoáy vào tâm.

### Kỳ Nhông Gián Đoạn · `enemy.gian_doan` · đã làm
- **Là gì:** kỳ nhông có một khoảng trống giữa thân: nửa trước và nửa sau không nối nhau, vậy mà vẫn chạy cùng nhịp.
- **Khái niệm thành hành vi:** **điểm gián đoạn**: tan ở bờ bên này, hiện ở bờ bên kia của bạn. Chỗ hiện được vẽ trước, và hiện xong mới lấy đà.
- **Đòn:** nhảy chỗ 32/2/12 (không gây sát thương); cắn 34/4/34, 55, `parryable`.
- **Yếu:** nhìn khung vẽ trước, quay lưng lại và chờ. Có tường chắn giữa thì nó không nhảy qua được.
- **Vai:** ép bạn quay mặt, phá thế đứng một phía.
- **Khu:** gia xoay, buồng sấy, hầm cáp, ngược dòng.
- **Tinh nhuệ:** **đã làm** · vẽ hai chỗ hiện, một chỗ là bóng giả, vô hại.
- **Hình:** thân đứt đôi ở giữa, khe đen **chính là** khoảng trống đó.

### Dê Cực Trị · `enemy.cuc_tri` · thiết kế
- **Là gì:** dê núi giấy, chân cao, chỉ yên lòng khi đứng ở chỗ cao nhất quanh đó.
- **Khái niệm thành hành vi:** leo tới **cực đại địa phương** (bệ cao nhất trong tầm) rồi bổ xuống. Ở đỉnh nó dừng hẳn một nhịp.
- **Đòn (dự kiến):** bổ 40/12/48, 70, `strike`, vạch rơi vẽ trước.
- **Yếu:** đánh lúc nó dừng ở đỉnh, hoặc chiếm chỗ cao trước nó.
- **Vai:** ép dùng chiều dọc. **Khu:** nơi nhiều tầng (giàn ăng ten, bắc cầu).
- **Tinh nhuệ:** **chưa làm** · bổ xong dội lên bệ khác.
- **Hình:** bốn chân cao mảnh, sừng cong thành vòm, khe đen theo đường cong sừng.
- **Còn thiếu:** cần tìm đường lên bệ một cách tất định trong khu ghép ngẫu nhiên.

## 3. Họ Đại số tuyến tính: *điền cho đủ hàng đủ cột*

Họ này không thích chỗ lệch. Nó xoay, che, chia lại cho tới khi mọi thứ ngay ngắn.

### Cua Chuyển Vị · `enemy.chuyen_vi` · đã làm
- **Là gì:** cua mai vuông, một càng dài đứng, một càng dài ngang.
- **Khái niệm thành hành vi:** kẻ một **cột** qua chỗ bạn đứng rồi **lật thành hàng**. Hàng nổ trước, cột nổ sau.
- **Đòn:** 72/38/40, mỗi đường 60. Hàng `unblockable`, cột `zone` sau đó 34 tick.
- **Yếu:** nhảy qua hàng, và **lái ra khỏi cột ngay trên không**.
- **Vai:** đặt câu đố nhịp cho cả bầy tận dụng.
- **Khu:** kho song song, xưởng in, giàn ăng ten, mảng chuyển, ba lớp.
- **Tinh nhuệ:** **đã làm** · một nửa số lần thì cột nổ trước hàng.
- **Hình:** hai càng vuông góc làm thành góc chữ L; khe đen gập góc theo.

### Ốc Dựng Vách · `enemy.oc_vach` · đã làm
- **Là gì:** ốc vỏ phẳng nhiều nếp, đi tới đâu nhả giấy cứng tới đó.
- **Khái niệm thành hành vi:** **siêu phẳng chia đôi không gian**: dựng một vách, đồ ném từ phía bạn dừng ở vách.
- **Đòn:** dựng vách 36/4/34 (35 khi trồi, `zone`); húc 40/5/38, 50, `parryable`. Vách 90 máu, tự tan sau 7 giây.
- **Yếu:** phá vách, hoặc nhảy qua và đánh từ phía sau.
- **Vai:** lá chắn, đi trước pháo binh.
- **Khu:** lưu trữ, kho song song, giàn ăng ten, mảng chuyển, bắc cầu.
- **Tinh nhuệ:** **đã làm** · vách bò theo nó chầm chậm.
- **Hình:** vỏ bẹt dựng đứng như trang sách mở, khe đen thẳng đứng giữa vỏ.

### Nấm San Đều · `enemy.nam_san` · đã làm
- **Là gì:** cây nấm biết đi, tán rộng, thả sợi sang các con bên cạnh.
- **Khái niệm thành hành vi:** **chiếu về trung bình**: kéo tỉ lệ máu cả bầy về cùng một mức. Con sắp gục khỏe lại, con đang khỏe yếu đi.
- **Đòn:** san 64/4/44 (không gây sát thương, `objective`); phun bụi 42/6/40, 45, bán kính 36, `zone`.
- **Yếu:** đánh trúng nó một cú là sợi đứt. Hoặc đánh **đều** cả bầy: đã đều thì không có gì để san. Trùm nhỏ không bị san.
- **Vai:** hỗ trợ; đổi thứ tự ưu tiên của bạn.
- **Khu:** kho song song, sân ăng ten, mảng chuyển, phiếu trắng.
- **Tinh nhuệ:** **đã làm** · phải đánh hai cú mới đứt sợi.
- **Hình:** tán phẳng rộng trên chân ngắn, khe đen vòng dưới vành tán.

### Cá Đuối Trị Riêng · `enemy.tri_rieng` · thiết kế
- **Khái niệm thành hành vi:** chỉ bơi theo **một phương cố định**; mỗi lượt không đổi hướng mà chỉ **dài thêm**.
- **Đòn (dự kiến):** lướt 36/20/30, 50, `strike`; dài thêm một nửa mỗi lượt, tối đa ba lượt rồi co lại và nghỉ 90 tick.
- **Yếu:** đứng lệch phương của nó. Đánh lúc nó co. **Vai:** kẻ làn di chuyển. **Khu:** kho song song, mảng chuyển.
- **Tinh nhuệ:** **chưa làm** · hai phương vuông góc, luân phiên.
- **Hình:** hình thoi dẹt, đuôi dài thẳng băng chỉ đúng phương; khe đen nằm dọc phương đó.

### Sâu Đôi Phụ Thuộc · `enemy.phu_thuoc` · thiết kế
- **Khái niệm thành hành vi:** hai con **phụ thuộc tuyến tính**: con này suy ra được từ con kia. Hạ một con, sau 3 giây nó dựng lại từ con còn lại.
- **Đòn (dự kiến):** quật 34/5/32, 45, `parryable`, hai con lệch nhịp ít nhất 40 tick.
- **Yếu:** hạ cả hai trong 3 giây, hoặc kéo chúng xa nhau thì sợi nối đứt. **Vai:** buộc chia đều sát thương. **Khu:** mảng chuyển.
- **Tinh nhuệ:** **chưa làm** · ba con, bất kỳ hai con nào còn là dựng lại được con thứ ba.
- **Hình:** hai thân soi gương nối bằng một sợi; khe đen hai con sáng ngược pha.

### Trai Định Thức · `enemy.dinh_thuc` · thiết kế
- **Khái niệm thành hành vi:** khép lại thì thể tích bằng không, **không có gì để đánh**; mở ra đánh mới có thể bị đánh.
- **Đòn (dự kiến):** phun ngọc 44/6/60, 55, `strike`.
- **Yếu:** bắt nó mở bằng cách đứng trong tầm, né, rồi đánh lúc hồi. **Vai:** nhịp chờ. **Khu:** kho song song, ba lớp.
- **Tinh nhuệ:** **chưa làm** · khép sớm hơn nếu bị đánh quá ba cú.
- **Hình:** hai mảnh vỏ vát chéo; khi khép, khe đen chỉ còn một vạch.

## 4. Họ Xác suất thống kê: *điền bằng điều hay xảy ra*

Họ này đoán. Đoán gần đúng nhiều lần thì trông giống biết trước, nhưng lần nào cũng để lộ cách đoán.

### Tê Tê Xúc Xắc · `enemy.te_te` · đã làm
- **Là gì:** tê tê vảy giấy; cuộn lại thì tròn, mặt vảy ngửa lên có một, hai hoặc ba khe sáng.
- **Khái niệm thành hành vi:** gieo **một biến ngẫu nhiên** rồi làm đúng từng ấy cú nhảy, sau đó nằm choáng.
- **Đòn:** mỗi cú 34/22/10, đáp 60, `strike`, chỗ đáp vẽ trước. Choáng 64 tick.
- **Yếu:** đếm. Đủ số thì lao vào.
- **Vai:** xông xáo, dễ đọc. **Khu:** gia xoay, xưởng in, đường truyền, sân ăng ten, hầm cáp, bắc cầu.
- **Tinh nhuệ:** **đã làm** · lăn tối đa bốn lần thay vì ba, choáng dài gấp 1,4.
- **Hình:** quả cầu vảy với đuôi chìa ra; số khe đen trên lưng chính là số cú nhảy.

### Diệc Ngoại Lai · `enemy.ngoai_lai` · đã làm
- **Là gì:** chim diệc giấy chân rất cao, luôn đứng tách khỏi bầy.
- **Khái niệm thành hành vi:** **điểm ngoại lai**: một mình nó lệch hẳn và kéo mọi con số theo. Còn bầy để so thì lông rất đau; hết bầy thì yếu một nửa.
- **Đòn:** bắn lông 54/4/46, 84 khi còn bầy, 42 khi một mình, `strike`, vạch ngắm nằm ngang. Mỗi lúc chỉ một con ngắm.
- **Yếu:** nhảy qua vạch; dọn bầy trước, hoặc áp sát vì nó lùi chậm. Vách hay tường chặn được lông.
- **Vai:** xạ thủ, câu hỏi về thứ tự ưu tiên. **Khu:** đường truyền, sân ăng ten, phiếu trắng.
- **Tinh nhuệ:** **chưa làm** · bắn hai chiếc ở hai độ cao, cách nhau một nhịp nhảy.
- **Hình:** bóng cao và mảnh nhất trong sổ; khe đen dọc cổ, con trỏ chạy lên mỏ.

### Sứa Rải Chuông · `enemy.sua_chuong` · đã làm
- **Là gì:** sứa giấy lơ lửng, năm chùm tua.
- **Khái niệm thành hành vi:** **phân phối hình chuông**: tua giữa rơi với xác suất 95%, hai bên 50%, ngoài rìa 15%. Trước khi rơi 36 tick, tua nào thật thì đổi sang tín hiệu `certain`.
- **Đòn:** 88/6/90, mỗi tua 60, `probable` rồi `certain`.
- **Yếu:** đứng ở rìa, hoặc chờ `certain` rồi bước ra. Rải xong nó **sà xuống thấp**, đánh lúc đó.
- **Vai:** chia vùng từ trên cao. **Khu:** xưởng in, sân ăng ten, bắc cầu, phiếu trắng.
- **Tinh nhuệ:** **đã làm** · đỉnh chuông lệch một bên.
- **Hình:** mũ vòm rộng, tua giữa dài nhất, hai bên ngắn dần; khe đen vòng quanh vành mũ.

### Bầy Dơi Còn Lại · `enemy.con_lai` · thiết kế
- **Khái niệm thành hành vi:** **chỉ thấy những con sống sót**: bầy càng ít thì mỗi con còn lại càng nhanh. Đánh lẻ tẻ là tự làm khó mình.
- **Đòn (dự kiến):** bổ nhào 30/8/30, 30, `strike`, tối đa hai con cùng lúc.
- **Yếu:** gom cả bầy rồi quét một lượt. **Vai:** thưởng cho đòn diện rộng. **Khu:** sân ăng ten, phiếu trắng.
- **Tinh nhuệ:** **chưa làm** · con cuối cùng phát sáng, rơi thưởng.
- **Hình:** bốn mẩu giấy hình chữ V; khe đen mỗi con rộng thêm khi bầy bớt đi.

## 5. Họ mượn nhẹ: Lý, Hóa, Sinh, Tin

### Trùng Phân Bào · `enemy.phan_bao` · Sinh · đã làm
*Điền bằng cách nhân lên.*
- **Là gì:** giọt mực sống, mềm, thỉnh thoảng phồng lên sắp chia.
- **Khái niệm thành hành vi:** đánh lúc nó **phồng** thì nó chia thật: tổng máu không tăng nhưng thêm một miệng. Chờ xẹp thì nó nằm thở. Tối đa hai đời, bốn con.
- **Đòn:** nuốt 36/5/34, 50, `parryable`. Phồng 78 tick, xẹp 70 tick.
- **Yếu:** kiên nhẫn. **Vai:** phạt đánh loạn. **Khu:** lớp học, bắc cầu, ba lớp, phiếu trắng.
- **Tinh nhuệ:** **đã làm** · con tách ra phồng lại sớm hơn (còn 0,45 thời gian).
- **Hình:** hai thùy bầu; khe đen là đường thắt ở giữa, sáng dần khi phồng.

### Bọ Dây Chuyền · `enemy.day_chuyen` · Hóa · đã làm
*Điền bằng cách châm sang chỗ bên cạnh.*
- **Là gì:** bọ nhỏ bụng tròn. Hiền khi còn sống, đáng ngại khi đã gục.
- **Khái niệm thành hành vi:** **phản ứng dây chuyền**: gục rồi cháy ngòi 48 tick và nổ, trúng cả hai phe; con khác gục vì nổ thì châm tiếp. Gục sát nhau cùng lúc thì chung một ngòi.
- **Đòn:** cắn 30/4/30, 35, `parryable`; nổ 70, bán kính 40, `zone`.
- **Yếu:** hạ nó giữa bầy của nó rồi lùi ra. **Vai:** thùng nổ biết đi. **Khu:** hầm cáp, mảng chuyển.
- **Tinh nhuệ:** **đã làm** · ngòi còn 0,8 (không dưới 24 tick), nổ rộng gấp 1,3.
- **Hình:** bụng tròn to hơn đầu, khe đen là sợi ngòi cong trên lưng.

### Con Lắc Dao Động · `enemy.dao_dong` · Lý · thiết kế
- **Khái niệm thành hành vi:** ốc treo dưới sợi giấy, **đung đưa theo cung**, nhanh ở đáy và đứng lại ở hai đầu.
- **Đòn (dự kiến):** quét cung, 55, `strike`, cung vẽ trước 40 tick, chu kỳ 120 tick.
- **Yếu:** đánh ở hai đầu cung; cắt sợi thì nó rơi và choáng. **Vai:** nhịp của địa hình. **Khu:** bắc cầu, hầm cáp.
- **Tinh nhuệ:** **chưa làm** · biên độ tăng dần mỗi lượt.
- **Hình:** giọt nặng dưới sợi thẳng, khe đen nằm ngang như mực nước nghiêng theo đà.

### Rắn Vòng Lặp · `enemy.vong_lap` · Tin · thiết kế
- **Khái niệm thành hành vi:** lặp **đúng ba động tác theo thứ tự**, không bao giờ tự dừng. Đánh trúng đầu ở động tác cuối thì vòng lặp gãy và nó duỗi ra nằm im.
- **Đòn (dự kiến):** trườn, quật đuôi 34/6/20 (45, `parryable`), phun 40/5/36 (45, `zone`).
- **Yếu:** thuộc nhịp rồi chen vào động tác thứ ba. **Vai:** dạy đọc mẫu. **Khu:** đường truyền, mảng chuyển.
- **Tinh nhuệ:** **chưa làm** · vòng bốn động tác.
- **Hình:** thân cuộn thành vòng hở; khe đen chạy quanh vòng, con trỏ chạy theo.

## 6. Trùm nhỏ

Xuất hiện hiếm (trọng số 0,35) ở dải sâu của các khu cuối tuyến, không ở khu đầu.

### Rùa Tổng Riêng · `mini.rua_tong` · Giải tích · đã làm
- **Khái niệm thành hành vi:** **tổng riêng**: mỗi lần dậm cộng thêm một tấm mai và một đợt sóng: 1, 2, 3, rồi 4 đợt. Tới tổng thứ tư thì mai quá nặng, nó **lật ngửa** 170 tick.
- **Đòn:** dậm 50/8/30, mỗi sóng 55, cách 40 tick, `unblockable` (nhảy); húc 44/5/40, 75, `parryable`. Trúng một sóng thì các sóng còn lại tan.
- **Yếu:** đếm sóng, nhảy đủ, dồn đòn lúc nó ngửa bụng. **Khu:** buồng sấy, ngược dòng.
- **Hình:** mai xếp chồng, mỗi lần dậm cao thêm một tấm; khe đen là các kẽ giữa những tấm mai.

### Bạch Tuộc Ba Trạng Thái · `mini.xich_ba` · Xác suất · đã làm
- **Khái niệm thành hành vi:** **xích Markov**: đòn kế chỉ phụ thuộc đòn vừa rồi. 20% lặp lại, 60% sang đòn kế trong vòng, 20% sang đòn còn lại, và luôn khoe tín hiệu ít nhất 40 tick trước khi lấy đà. Ba đòn thì hết mực, nghỉ 110 tick.
- **Đòn:** quật 38/5/34, 70, `parryable`; hàng mực 54/8/32, 65, `unblockable`; cột mực 50/8/32, 65, `zone`.
- **Yếu:** nhớ đòn vừa rồi để đoán đòn tới; đánh lúc hết mực. **Khu:** sân ăng ten, phiếu trắng.
- **Hình:** đầu bầu, ba nhóm tua ba dáng (chéo, ngang, đứng); nhóm sắp dùng thì sáng khe.

### Bọ Ngựa Trực Giao · `mini.truc_giao` · Đại số · thiết kế
- **Khái niệm thành hành vi:** chỉ đau khi bị đánh theo phương **vuông góc** với hướng càng đang giơ: càng ngang thì đánh từ trên, càng đứng thì đánh từ bên.
- **Đòn (dự kiến):** chém ngang 44/6/40 và bổ dọc 46/6/42, 75, `strike`.
- **Khu:** kho song song, mảng chuyển. **Hình:** hai càng luôn vuông góc, khe đen gập theo.

### Kỳ Đà Cân Bằng · `mini.can_bang` · Hóa · thiết kế
- **Khái niệm thành hành vi:** **chuyển dịch cân bằng**: làm nhiều một kiểu thì nó chống lại kiểu ấy. Đánh gần mãi thì vảy trước dày lên, đánh xa mãi thì nó áp sát. Đổi kiểu là vảy mỏng lại.
- **Đòn (dự kiến):** quật đuôi 42/6/40, 75, `parryable`; phun hơi 50/20/40, 60, `zone`.
- **Khu:** hầm cáp. **Hình:** hai dải vảy sáng tối đổi chỗ như cán cân; khe đen nằm giữa hai dải.

## 7. Đã loại vì dễ bị hiểu là châm biếm

| Ý bị loại | Vì sao |
|---|---|
| Bóng cầm danh sách gọi tên, con mắt đi giữa các dãy bàn | Gợi giám thị |
| Áo choàng trên bục, cây thước biết quát, viên phấn có miệng | Gợi giảng viên |
| Con dấu biết đi, chồng đơn từ có tay, quầy một cửa | Gợi cán bộ, phòng ban |
| Zombie ôm sách, con lười trên giảng đường, cú mắt thâm | Chế sinh viên |
| Vẹt chỉ biết nhại | Dễ bị đọc là "học vẹt", chê người học |
| Ma "trượt môn", quỷ "học lại", quái điểm số | Lấy nỗi lo thật của người học làm trò |
| Tên chơi chữ kiểu "Giải Tích Tắc", "Xác Suất Xỉu" | Chế môn học, mà người dạy và học môn đó sẽ bị vạ lây |
| Quái mang màu hoặc linh vật của một khoa, trường, CLB | Nhại đơn vị |
| Quái đặt tên theo nhà toán học | Biến người thật thành quái. Trùm nhỏ mới không theo lối đặt tên này. **Ngoại lệ duy nhất: "Khử Gauss"** (`enemy.khu_gauss`), vì đề bài chỉ định đúng tên ấy; tên gọi phép khử, không gọi người. Không lấy nó làm tiền lệ |
| Dơi "Thiên Lệch Sống Sót" | "Sống sót" nghe nặng khi cạnh chuyện thi cử; đổi thành "Bầy Dơi Còn Lại" |

Rà lại toàn bộ 23 con: không con nào gợi người, nghề hay đơn vị.
"Nấm San Đều" đã cân nhắc, và giữ vì "san đều" ở đây là máu của bầy, không nói về ai.

## 8. Việc cho người vẽ và người dựng hình

- **Đã làm:** 12 quái thường, 2 trùm nhỏ và hai vật `obj.beast.*` có hình riêng vẽ bằng mã ở `src/render/beasts.ts`, đủ trạng thái dưới đây; test ở `src/render/beasts.test.ts`.
- **Chưa làm:** rig hoặc PNG do họa sĩ vẽ, và hình cho các con còn là thiết kế. Danh sách dưới đây là yêu cầu cho lượt vẽ ấy.
- Mỗi quái cần `idle`, `run`, từng đòn (`.startup`, `.active`, `.recovery`), `hitstun`, `ko`. Trạng thái thêm: `rest` (te_te, phan_bao, rua_tong, xich_ba), `swell` (phan_bao), `turn` (tiem_can).
- `mini.rua_tong` và `enemy.te_te` có `meter` từ 0 tới 1 (số tấm mai, số cú nhảy) để vẽ khe đếm.
- Hai vật: `obj.beast.vach` 10×40, `obj.beast.long_vu` 14×6.
