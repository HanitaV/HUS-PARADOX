# 03 · Tham chiếu sáng tạo và đề xuất nội dung nguyên bản

Ngày làm: 24/12/2026. Phục vụ đề bài §7 và mốc nội dung §9.4. Đây là đề xuất, chưa duyệt, chưa chơi thử.

## 0. Tình trạng công cụ và cách đọc

**Công cụ web hoạt động** (WebSearch và WebFetch), có giới hạn:

- Một số trang chặn hoặc lỗi: Hollow Knight Wiki, NIH, PMC, Polygon, Rock Paper Shotgun, Kotaku, Nintendo Life, Icy Veins, Fextralife, Mizuumi.
- WebFetch trả về bản tóm tắt do một mô hình nhỏ đọc trang. Câu trích tiếng Anh dưới đây đi qua lớp ấy, nên **phải mở trang gốc đối chiếu trước khi in vào GDD hay báo cáo CLB**.
- Chưa xem video nào, nên tệp này **không có mốc thời gian video**.

Nhãn nguồn:

| Nhãn | Nghĩa |
|---|---|
| **[Mở]** | Đã mở trang và đọc qua WebFetch |
| **[Trích đoạn]** | Chỉ thấy trong kết quả tìm kiếm, chưa mở được trang |
| **[Hiểu biết]** | Kiến thức sẵn có, chưa kiểm chứng trong phiên này |

Mã `[S..]` trỏ tới danh sách nguồn ở mục 6. Mọi URL truy cập ngày 24/12/2026. Mọi con số đề xuất cho game là **giả thuyết để playtest**. "Hiện có" nghĩa là đã thấy trong repo lúc viết (`content/combat/*`, `src/contract/*`, `src/audio/sounds.ts`). Repo đang được nhiều người sửa song song, nên cần đối chiếu lại trước khi làm.

---

## 1. Bảy câu hỏi của đề bài §7

### 1.1 Nhận ra phản ứng trước khi đọc mô tả

#### a) Genshin Impact: phản ứng để lại một vật trên sân

- **Quan sát.** Bloom sinh ra một lõi nằm trên sân và tự nổ sau khoảng năm giây. Lửa chạm lõi thì nổ ngay (Burgeon). Điện chạm lõi thì lõi thành đạn đuổi mục tiêu (Hyperbloom). [S1, Mở]
- **Lý do hiệu quả** (suy luận). Phản ứng đi qua hai bước nhìn thấy được. Người chơi thấy vật lạ nằm chờ, thử đánh thêm, rồi tự nối nguyên nhân với kết quả. Tên phản ứng đến sau.
- **Chuyển hóa ở HUS: PARADOX.** Hệ tag hiện có đã theo hướng này: `obj.chem_zone`, `obj.chem_residue`, `obj.crystal` đều là vật nằm trên sân. Đề xuất một luật chung: *mỗi tag có một hình dạng và một kiểu chuyển động riêng, phản ứng phải giữ lại cả hai dấu vết*.

  | Tag | Hình đọc được khi chuyển thang xám | Chuyển động |
  |---|---|---|
  | `kinetic` | vòng cung hở | kéo vào tâm |
  | `chem` | vũng có mép răng cưa | sủi lên |
  | `crystal` | khối góc nhọn | đứng yên rồi vỡ |
  | `echo` | nét đôi lệch nhau | lặp lại chậm một nhịp |
  | `wind` | vạch dài song song | trôi ngang hoặc lên |
  | `spore` | chùm chấm tròn | lơ lửng |

  **Phong + Vy:** Vy để lại đám chấm tròn nằm im sát đất. Gió của Phong đi qua thì *chính đám chấm ấy* nhấc lên và trôi theo vạch gió. Vùng dưới đất trở thành mây ngang tầm nhảy (chi tiết ở 5.3, KH1).
- **Rủi ro.** Màn 480 × 270 dễ rối. `spore` và `chem` cùng là vùng nên dễ lẫn. Người chơi Genshin có thể mang theo kỳ vọng sẵn: theo hiểu biết của người viết, gió ở game đó không khuếch tán Dendro [Hiểu biết]. Đây là lý do nên để hình ảnh tự dạy thay vì dựa vào trí nhớ từ game khác.
- **Phép thử.** Cho 5 người xem sáu đoạn 3 giây, tắt chữ và tắt màu. Hỏi "vật nào vừa làm vật nào thay đổi?". Đạt khi ít nhất 4/5 người trả lời đúng ít nhất 5/6 đoạn. Riêng gió + bào tử: tạm dừng ngay trước lúc chạm và hỏi "chuyện gì sắp xảy ra?".

#### b) The Legend of Zelda: Breath of the Wild: ít luật, áp dụng khắp nơi

- **Quan sát.** Bài tường thuật talk GDC 2017 ghi ba luật: nguyên tố đổi trạng thái vật liệu, nguyên tố đổi trạng thái nhau, vật liệu không đổi trạng thái nhau. Diễn giả gọi đây là bộ tính *trạng thái* theo luật. [S2, Mở]
- **Lý do hiệu quả.** Ba câu thì nhớ được. Theo bài tường thuật, người chơi chấp nhận luật của game khi luật nhất quán.
- **Chuyển hóa.** Viết luật cho người làm nội dung: *"Tag chạm vật thì đổi vật. Tag chạm tag thì sinh phản ứng. Vật chạm vật thì không có gì."* `reactions.json` đã tra theo cặp tag và có hai kiểu `aura`, `object`. Chỉ cần giữ kỷ luật này khi thêm năm người còn lại. Dùng cùng luật cho đồ vật khám phá: gió đẩy đám bào tử trong trận thì cũng đẩy được tờ giấy trên bàn.
- **Rủi ro.** Chuỗi phản ứng vô tận. `rules.json` hiện chặn bằng `maxChain: 2` và `maxInWindow: 5` trong 300 tick. Đừng để phản ứng mới lách giới hạn này.
- **Phép thử.** Bot ngẫu nhiên chạy mọi cặp tag trong 60 giây mỗi cặp. Không cặp nào vượt `maxChain`. Người chơi mới đoán đúng một phản ứng chưa từng thấy sau khi đã học hai phản ứng khác.

### 1.2 NPC có vẻ nhớ người chơi qua nhiều lần chết

#### a) Hades: ưu tiên câu cụ thể nhất

- **Quan sát.** Bài phân tích trên DTF, dựa trên chia sẻ của Greg Kasavin, mô tả mỗi câu thoại có mức ưu tiên. Chết ở một khu thì có lời nhắc tới khu ấy, nhưng chết trước trùm của khu thì câu về trùm thắng. Có câu hiếm cần điều kiện riêng [S3, Mở]. Famitsu tường thuật talk GDC 2021: khoảng 21.000 câu, 305.433 từ, 30 nhân vật; các câu nói ngắn phát ngẫu nhiên tới khi hết rồi mới lặp [S4, Mở]. Kasavin nói mục tiêu ban đầu là làm việc chết bớt đau [S5, Mở].
- **Lý do hiệu quả** (suy luận). Người chơi đánh giá trí nhớ của NPC bằng *một chi tiết đúng*, không bằng số lượng câu.
- **Chuyển hóa.** Đội nhỏ không thể viết 21.000 câu. Dùng một nút `branch` xét từ cụ thể tới chung, bằng đúng điều kiện đã có trong hợp đồng:

  | Ưu tiên | Điều kiện | Ví dụ việc Thư *làm* |
  |---|---|---|
  | 1 | vừa đạt chứng cứ mới và chưa `seen` | Đặt tờ mới cạnh tờ cũ, xoay cho khớp mép |
  | 2 | `$roomDeaths` ≥ 3 | Đẩy ghế ra: "Ngồi đã. Băng còn chạy mà." |
  | 3 | `$companion` = X và chưa `seen` | Hỏi chuyện X, không hỏi An |
  | 4 | `$deaths` = 1, 2, 3 | Ba lần gặp lại, xem dưới |
  | 5 | mặc định, xoay vòng | Hành động câm, không thoại |

  **Ba lần gặp lại Thư.** Thư *không* nhớ các lượt trước. Thư đọc dấu vết còn trên máy thu và cuốn sổ. Lần 1: để ý mép giấy sờn hơn mức một buổi tối. Lần 2: đã kẻ sẵn một vạch đếm mà không biết ai kẻ. Lần 3: đưa bút cho An, để An tự kẻ vạch. Không lần nào Thư nói hộ `ev.msg_from_an` khi chứng cứ còn `unknown`.
- **Rủi ro.** Câu ưu tiên cao có thể che mất cảnh bắt buộc. Thư biết quá nhiều sẽ phá bảng "ai biết gì" trong Story Bible §4.
- **Phép thử.** Chạy tự động 0–12 lần chết ở mỗi checkpoint và in câu được chọn. Không câu nào lặp trong 4 lần liên tiếp, không câu nào nhắc chứng cứ chưa đạt. Hỏi người chơi "Thư có nhớ bạn không, sao bạn biết?". Mong câu trả lời nêu được một *vật*.

#### b) Steins;Gate và Re:Zero: chỉ một người mang ký ức

- **Quan sát.** Trong Steins;Gate, chỉ nhân vật chính nhận ra dòng thời gian đã đổi [S6, Trích đoạn]. Trong bài phỏng vấn về một game Re:Zero, tác giả Nagatsuki nói không thể để cái chết bị xem nhẹ chỉ vì đây là game [S7, Mở].
- **Lý do hiệu quả** (suy luận). Khoảng lệch giữa người nhớ và người không nhớ tạo ra cô đơn, và cám dỗ dùng hiểu biết ấy để điều khiển người khác.
- **Chuyển hóa.** Đây đúng là chỗ An đang giấu chuyện. Ở lần chết 2–3, thêm một lựa chọn thoại: trả lời Thư *trước khi* Thư hỏi xong. Thư dừng bút: "Mình đã hỏi đâu?" An lộ ra bằng hành vi, không cần thú nhận.
- **Rủi ro.** Lặp mô típ "nhân vật chính khổ vì nhớ". Có thể biến cái chết thành cực hình câu khách.
- **Phép thử.** Bỏ lời thoại này thì người chơi còn nghi An trước cảnh lộ tin 00:03 không? Nếu tỷ lệ nghi không đổi, cắt.

### 1.3 Lore ẩn làm đổi đường đi

#### a) Outer Wilds: tri thức là chìa khóa

- **Quan sát.** Alex Beachum nói nhóm bỏ đồ sưu tầm và nâng cấp hữu hình, để tri thức là thứ duy nhất có giá trị, và lý do duy nhất để khám phá là tò mò. Beachum cũng nói không thể mong người chơi tò mò về một thứ cụ thể khi họ chưa hiểu xung quanh mình. [S8, Mở]
- **Lý do hiệu quả.** Cánh cửa vốn không khóa. Người chơi đi lại chỗ cũ bằng con mắt mới.
- **Chuyển hóa.** Ba lớp cho mỗi bí mật lore:
  1. **Thấy.** Nét chì đứt vẽ một bậc thang. An bước lên thì lọt qua.
  2. **Hiểu.** Ở chỗ khác, người chơi thấy vật *mực liền* đổ bóng, còn vật *nét chì* thì không.
  3. **Dùng.** Quay lại, tìm vật không đổ bóng trong một bức tường và đi xuyên qua. Không cần chìa hay cờ mở khóa.

  **Hai đồng hồ:** một cửa điện chỉ mở khi số đếm băng ở một khoảng nhất định. Nhìn đồng hồ tường (đứng ở 23:59) thì cửa có vẻ đóng mở ngẫu nhiên. Nhìn máy pin thì có nhịp. Ai hiểu `ev.two_clocks` sẽ canh được cửa.
- **Rủi ro.** `ev.two_clocks` là bắt buộc trước D2 nên không được giấu sau câu đố khó. Người chơi lại từ đầu có thể đi tắt và gây mâu thuẫn trạng thái.
- **Phép thử.** Đường chính có ba nấc gợi ý, nấc cuối gần như chỉ thẳng. Đường tắt chạy trọn từ save mới mà không cần cờ. Đo tỷ lệ người tự nói ra "tường không có bóng".

#### b) Hollow Knight và Frieren: chấp nhận bị bỏ lỡ, để vật già đi

- **Quan sát.** Báo chí tường thuật Team Cherry không ngại người chơi bỏ sót bí mật, và phòng ẩn nằm sau tường vỡ được [S9, Trích đoạn]. Ari Gibson nói về tinh thần thả người chơi vào thế giới: "Here's the world. Off you go!" [S10, Mở]. Bài sản xuất về Frieren chỉ ra cùng con đường, tủ đồ, bia mộ được vẽ cũ dần qua nhiều năm [S11, Mở].
- **Lý do hiệu quả.** Bí mật đáng giá vì có thể trượt. Thời gian hiện trên *đồ vật*, nên không cần ai nói "đã lâu rồi".
- **Chuyển hóa.** Vẽ một hành lang ở hai thời điểm với ba mốc không đổi: bậu cửa mẻ góc, vệt phấn, bản lề lệch. Cửa thoát 1995 mà Mai tìm ra (đề bài §5) đọc được bằng bản lề lệch còn sót trên tường mới.
- **Rủi ro.** Nhầm "có thể bỏ lỡ" với "không có manh mối".
- **Phép thử.** Với mỗi bí mật, người thiết kế viết một câu "người chơi có thể nghi vì thấy…". Không viết được thì bỏ bí mật ấy.

### 1.4 Đổi đồng đội tạo khoảnh khắc phối hợp

#### a) Zenless Zone Zero: đổi người vừa là phòng thủ vừa là phần thưởng

- **Quan sát.** Nhà sản xuất Zhenyu Li viết rằng Chain Attack biến ý tưởng "né + bullet time" thành hành động tấn công, còn Perfect Assist đưa đỡ đòn vào việc đổi người để cả công lẫn thủ đều đã tay. Li mô tả cảm giác đồng đội lao vào cạnh mình là "không đơn độc trong trận". [S12, Mở] Bài phỏng vấn khác tả game nhắc đổi người bằng tín hiệu trên màn hình và Perfect Assist tiêu điểm hỗ trợ [S13, Mở].
- **Lý do hiệu quả.** Tín hiệu, một nút, rồi hình ảnh hai người cùng khung. Người chơi nhớ *cặp đôi*, không nhớ thao tác menu.
- **Chuyển hóa.** Hiện có hồi Tag 360 tick (6 s), Assist 720 tick (12 s), Combo Tag 25 năng lượng, Emergency Tag 50, i-frame Tag 12 tick. Đề xuất ba lớp cảm giác:
  - **Tag thường:** người ra chạm tay người vào, hai silhouette chồng nhau khoảng 6 tick.
  - **Combo Tag:** người vào tiếp đúng độ cao của mục tiêu. Tối đa một câu bark ≤ 40 ký tự, không lặp trong cùng phòng.
  - **Đỡ thay** (chỉ Story, ý mới): Tag trong lúc `sig.parryable` hiện thì người vào ở thế đỡ. Vẫn cần hồi hoặc năng lượng như cũ, không thêm thanh tài nguyên mới.
- **Rủi ro.** Đổi người thành "nút miễn chết". Slow-motion trong Duel làm hỏng nhịp hai người. Hồi 6 s có thể quá dài để cảm giác phối hợp xuất hiện đều.
- **Phép thử.** Ghi log lý do Tag trong 10 trận: nối đòn, cứu, hồi máu xám, bấm nhầm. Không lý do nào vượt 60%. Thử A/B hồi 5 s, 6 s và 8 s.

#### b) BlazBlue Cross Tag Battle và Skullgirls: giá của cứu nguy và chống vô hạn

- **Quan sát.** Sách hướng dẫn chính thức BBTAG: gọi đồng đội *trong khi đang ra đòn* tốn 50% Cross Gauge; Cross Burst thoát đòn tốn 100%; đổi người thường chỉ làm được trên mặt đất [S14, Mở]. Skullgirls có hệ thống nhận ra combo lặp và cho người chịu đòn cơ hội thoát [S15, Trích đoạn; nguồn cộng đồng].
- **Lý do hiệu quả.** Thoát đòn đắt hơn nối đòn, nên người cầm năng lượng luôn phải chọn. Chống vô hạn theo *độ lặp* vẫn để combo sáng tạo sống.
- **Chuyển hóa.** Tỷ lệ 25:50 hiện có cũng theo nguyên tắc "thoát đắt gấp đôi nối". Lưới an toàn hiện có: tối đa 14 đòn, 300 tick, sát thương và hitstun giảm dần. Đề xuất thêm nếu test lộ vòng lặp: cùng `moveId` lần thứ ba trong một combo thì hitstun giảm thêm. An cần luật này nhất vì echo lặp đòn.
- **Rủi ro.** Hai lớp luật khó giải thích. Hỗ trợ và echo có thể lách bộ đếm.
- **Phép thử.** Bot tìm combo dài nhất cho sáu cặp hiện có, gồm Tag và Assist, chạy trên hai góc sân. Báo mọi chuỗi quay lại đúng trạng thái cũ mà năng lượng không giảm.

#### c) Haikyuu!!: một chiêu của hai người

- **Quan sát.** Furudate nói sẽ giữ cú tấn công nhanh là chiêu đặc biệt duy nhất do mình nghĩ ra. Bài viết giải thích chiêu ấy quan trọng vì cách hai nhân vật vận hành cùng nhau. [S16, Mở]
- **Lý do hiệu quả.** Người chuyền và người đập đều phải *tin* người kia đã vào vị trí.
- **Chuyển hóa.** Mỗi cặp chỉ cần **một** hình ảnh phối hợp đáng nhớ, không cần 36 chiêu riêng. Phản ứng theo tag lo phần luật, tư thế giao nhau lo phần cảm xúc.
- **Rủi ro.** Dễ rơi vào nhại thể thao. Không dùng tư thế, khẩu hiệu hay bố cục nhận diện được từ truyện.
- **Phép thử.** Sau 15 phút, hỏi người chơi kể lại một pha đáng nhớ. Đạt khi câu kể có tên hoặc vai của **cả hai** nhân vật.

### 1.5 Biến món tưởng vô dụng thành build mạnh

#### a) Balatro và Vampire Survivors: món yếu là một câu hỏi

- **Quan sát.** LocalThunk xem cân bằng là việc liên tục, phần lớn chỉ là đổi một con số, và xem lại những lá "tệ tới mức hầu như không có lý do để lấy". Hướng thiết kế nêu ra là *synergy lái người chơi sang hướng thú vị* [S17, Mở]. Trong Vampire Survivors, nhiều vũ khí tiến hóa khi có đúng vật phẩm bị động đi kèm [S18, Trích đoạn].
- **Lý do hiệu quả.** Món lạ đặt câu hỏi "khi nào thứ này đáng lấy?". Có câu trả lời thì người chơi thấy mình giỏi.
- **Chuyển hóa.** Mỗi món "tưởng vô dụng" phải có **điều kiện kỳ quặc nhưng đếm được**. "Vé xe trang 42" chờ đúng đòn thứ 42. "Toán cao cấp VNU" tự nó không làm gì, nhưng tính là món của cả ba môn. Hiện bộ đếm trên HUD để người chơi thấy mình đang tới gần.
- **Rủi ro.** Phần thưởng chỉ có ba lựa chọn, nên một món vô dụng thật làm hỏng cả lượt chọn. Mỗi lượt chỉ đưa tối đa một món loại này.
- **Phép thử.** Ba build xoay quanh ba món này phải thắng được trùm thử. Người chơi mới gặp lần hai chọn chúng nhiều hơn lần một.

#### b) Slay the Spire: đo xem món nào bị bỏ

- **Quan sát.** Nhóm phát triển theo dõi tần suất lá bài được chọn khi được đưa ra. Giovannetti nói lá bị chọn quá ít thì coi như không có trong game. Khi sửa Dual Wield, họ vô tình tạo combo vô hạn và phải giới hạn lại. [S19, Mở]
- **Lý do hiệu quả.** Dữ liệu cho biết *món nào* có vấn đề. Người thiết kế quyết định *vì sao*.
- **Chuyển hóa.** Replay tất định có sẵn trong hợp đồng, nên chỉ cần ghi cục bộ `offered`, `picked`, `won`. Không gửi dữ liệu người chơi ra ngoài. Điều này cũng hợp chủ đề đồng thuận của game.
- **Rủi ro.** Mẫu CLB nhỏ, dễ kết luận sai. Người chơi giỏi làm lệch số liệu, đúng kiểu mini boss Thiên lệch.
- **Phép thử.** Sau 30 lượt chơi, món nào được chọn dưới 10% thì phỏng vấn lý do trước khi tăng số.

### 1.6 Dẫn người chơi khám phá đồ vật đời thường

#### a) Honkai: Star Rail: thùng rác chịu đáp lời

- **Quan sát.** Trưởng nhóm thiết kế Chengnan An nói đội đã biết trước về trò đùa thùng rác từ đợt thử beta, nơi người chơi bàn tán rất nhiều [S20, Mở]. PC Gamer tả bấm lại nhiều lần thì mở ra lựa chọn kỳ quặc hơn [S21, Trích đoạn].
- **Lý do hiệu quả.** Lần bấm thứ hai được trả công. Người chơi học rằng game có để ý tới mình.
- **Chuyển hóa.** Phòng HAMIC: mỗi vật có **ba nấc**. Nấc 1 tả vật. Nấc 2 cho An tự lộ một chút. Nấc 3 đổi trạng thái vật thật (nắp bút đậy lại, ghế được đẩy vào). Trạng thái ấy còn nguyên ở lần chết sau.
- **Rủi ro.** Chữ dài và hài lạc giọng. Nhại cảnh thùng rác sẽ thành sao chép, nên không làm trò đùa thùng rác.
- **Phép thử.** Không chỉ dẫn, đếm số vật mỗi người bấm lần hai trong 3 phút ở phòng HAMIC.

#### b) Dungeon Meshi và Terraria: hỏi "thứ này làm được gì?"

- **Quan sát.** Ryoko Kui kể mình đi từ tầng một, nhìn quái ở mỗi tầng rồi hỏi có thể thành món gì, và tham chiếu sinh thái thật để thế giới không xa thực tế [S22, Mở]. Trong Terraria, đưa một vật cho NPC Guide thì xem được các công thức dùng vật ấy [S23, Mở].
- **Lý do hiệu quả.** Khám phá bắt đầu từ *vật đang cầm*, không bắt đầu từ danh sách nhiệm vụ.
- **Chuyển hóa.** Bàn học: mang một vật tới hỏi từng người. Linh nhìn cốc trà thấy dung dịch, Sơn thấy cặn, Quang thấy thứ đổ được. Mỗi người mở một cách dùng khác. **Căng-tin:** cốc trà nóng làm mờ kính, hơi nước lộ dấu tay cũ.
- **Rủi ro.** Số câu bằng số vật nhân số người. Giới hạn 6 vật × 4 người, và chỉ viết những ô có ý.
- **Phép thử.** Bỏ dấu lấp lánh khỏi một nửa số vật. Nếu người chơi vẫn chạm vào chúng thì hình dáng và ánh sáng đang làm đúng việc.

### 1.7 Trộn hài, tình bạn và áp lực thi mà không chế giễu người học yếu

#### a) Bocchi the Rock! và Persona 5: trò đùa nhìn từ bên trong

- **Quan sát.** Đạo diễn Saitō nói sự trưởng thành hiện rõ khi nhân vật làm lại *cùng một việc* ở tập đầu và tập cuối [S24, Mở]. Katsura Hashino nói điều quan trọng nhất là người chơi đồng cảm với nhân vật, hiểu chuyện riêng của họ và muốn giúp [S25, Mở].
- **Lý do hiệu quả** (suy luận). Ta cười vì nhận ra nỗi sợ của mình, và bạn bè trong truyện phản ứng bằng cách ở lại.
- **Chuyển hóa.** Ba luật viết hài:
  1. Người đùa là người đang sợ.
  2. Sau câu đùa, có người làm một việc nhỏ có ích.
  3. Không ai bị cười vì *không biết*.

  Lặp một việc ở đầu và cuối: ở mở đầu An giật phấn viết hộ. Ở C1, An đưa phấn cho bạn.
- **Rủi ro.** Biến lo âu thành trò diễn. Điểm số trở thành thước đo giá trị con người.
- **Phép thử.** Đọc cảnh cho ba người từng học lại một môn. Hỏi "ai đang bị cười?". Có một người trả lời "người học kém" thì viết lại.

#### b) *Phía trước là bầu trời* (2001): ví dụ Việt Nam

- **Quan sát.** Biên kịch viết kịch bản khi còn là sinh viên, dựa trên bạn bè thật. Đạo diễn Đỗ Thanh Hải chưa từng ở trọ nên đến các xóm trọ trò chuyện, đọc báo *Hoa học trò* và *Sinh viên*. Bể nước chung được chủ ý dựng làm nơi sinh hoạt. Đoàn ưu tiên diễn tự nhiên [S26, Mở; bài báo năm 2018 dẫn lại Zing]. Trong bài năm 2001, đạo diễn nói về nhọc nhằn của sinh viên xa nhà và những chi phí nhỏ như trả tiền nghe điện thoại [S27, Mở].
- **Lý do hiệu quả** (suy luận). Hài đến từ việc sống chung chật chội và tiền nong. Mọi người dùng một bể nước nên không ai đứng trên ai.
- **Chuyển hóa.** Phòng HAMIC cần một "bể nước chung": **ấm nước và dãy cốc dán tên**. Ai cũng phải đi qua nó. Mâu thuẫn, xin lỗi và đùa đều xảy ra quanh đó. Áp lực thi hiện bằng việc nhỏ: chia nhau một bộ sạc, in chung tài liệu, trông balo.
- **Rủi ro.** Dùng khuôn "sinh viên tỉnh lẻ" hoặc hoài cổ hóa cái nghèo. Không dùng tên nhân vật, câu thoại hay bối cảnh phim.
- **Phép thử.** Bỏ hết chữ "thi", "trượt", "điểm" khỏi cảnh. Người đọc vẫn thấy áp lực thì cảnh đứng được.

---

## 2. Tham chiếu tự tìm thêm

### 2.1 Tìm người bằng âm thanh: Unheard (NEXT Studios)

- **Quan sát.** Người chơi đi trong mặt bằng, chỉ thấy vị trí người bằng dấu tròn, nghe được người ở gần, tua và dừng thời gian, rồi gán tên cho giọng nói. Hội thoại ở phòng khác vẫn chạy song song. Nhóm phát triển nói cảm hứng gồm kịch nhập vai và chuyện nhiều góc nhìn; đổi độ dài thoại khi dịch buộc họ dựng lại từng màn. [S28, Mở]
- **Lý do hiệu quả.** *Vị trí đứng* của người chơi trở thành thao tác nghe.
- **Chuyển hóa.** Nhiệm vụ "Nhịp thở sau cánh cửa" (5.4, NV1). Mỗi nguồn âm có **bản nhìn thấy**: vòng sóng quanh cửa, nhịp phập phồng khác nhau. Dùng âm tổng hợp hiện có (`steps`, `bell`, `static`, `water`), không cần giọng thu nên không vướng bài toán dịch.
- **Rủi ro.** Loại người chơi khiếm thính. Loa laptop kém. Có thể bị hiểu là đi tìm Hà, trái Story Bible.
- **Phép thử.** Chơi trọn khi tắt tiếng, rồi chơi trọn khi che bản nhìn thấy. Cả hai phải xong, thời gian chênh nhau không quá 1,5 lần.

### 2.2 Đồng thuận dữ liệu: câu chuyện Henrietta Lacks và bộ gen HeLa

- **Quan sát.** Bài của Ewen Callaway (7/8/2013): sau khi trình tự gen HeLa bị công bố rồi gỡ xuống, gia đình và NIH thống nhất cấp quyền theo từng yêu cầu. Hội đồng xét có người của gia đình. Người dùng dữ liệu không được liên hệ gia đình và phải ghi nhận Henrietta Lacks. Cháu gái Jeri Lacks-Whye nói đó là thông tin riêng tư [S29, Mở]. Tế bào được lấy khi bà không biết và không đồng ý; cuốn *The Immortal Life of Henrietta Lacks* (Rebecca Skloot, 2010) kể chuyện này [S30, Trích đoạn].
- **Lý do hiệu quả.** Câu chuyện không dừng ở "công bố hay xóa". Có lựa chọn thứ ba: *ai xét, cho việc gì, ghi nhận thế nào*.
- **Chuyển hóa.** `PermissionState` hiện có `unasked | room_only | granted | revoked` đã đủ để nói "được phép trong phạm vi nào". Đưa thành thao tác: ở nhánh A, Chi trải phiếu và mỗi người đánh dấu *riêng* cho sơ đồ, chữ viết, giọng nói. "Không phản đối" không được tính là một dấu.
- **Rủi ro.** So sánh một chuyện có thật về chủng tộc và y khoa với một bản thu lớp học là khập khiễng. Chỉ học *cấu trúc quyền*. Không nhắc bà Lacks trong game, không dùng làm trò đùa.
- **Phép thử.** Sau cảnh, hỏi "Hà đã đồng ý điều gì?". Đạt khi người chơi nói được "chỉ trong phòng hôm ấy".

### 2.3 Thắng mà không đánh ai: Undertale

- **Quan sát.** Toby Fox kể mình làm một hệ thống trận đánh có thể nói chuyện để thuyết phục đối thủ, rồi ý tưởng đi hết game mà không giết ai nảy ra tự nhiên [S31, Mở]. Fox cũng tự phê bình phần hành động hòa bình thường thành thử sai và chưa vui bằng mong muốn [S32, Mở].
- **Lý do hiệu quả.** Không đánh là một *động từ*, không phải việc bỏ bớt nút.
- **Chuyển hóa.** Hợp đồng đã có `noKillWin` và `SimResult.dealtDamage`. Làm cho hòa bình cũng cần tay: né, đỡ, dẫn, che, giữ nhịp. Xem "Trả chỗ" (5.4, NV2).
- **Rủi ro.** Đúng lỗi Fox nêu: đoán xem nút nào. Hoặc trừng phạt người đã lỡ đánh.
- **Phép thử.** Người chơi không đọc chữ vẫn hiểu cách làm sau một lần thất bại. Lỡ đánh một đòn vẫn hoàn thành được, chỉ khác câu đáp.

### 2.4 Phạm vi của người làm nhỏ: Phở Anh Hai và các game jam sinh viên Việt Nam

- **Quan sát.** VietNamNet (5/11/2025): một sinh viên năm cuối Đại học Bách khoa Hà Nội làm *Phở Anh Hai* trong khoảng một tháng, bắt đầu 10/9 và đăng 23/10. Trước đó có khoảng 200 dự án ít ai biết. Người chơi vận hành một quán phở; bối cảnh có ghế nhựa, ống đũa, biển hiệu cũ. Dung lượng nặng buộc phải nén, gây lỗi trên máy yếu [S33, Mở]. Game Jam RMIT 2024: 48 giờ, 17 đội; đội thắng kể họ chia nhỏ việc và đặt mốc kiểm lỗi [S34, Mở]. Game Jam BUV 2025: đội thắng toàn sinh viên năm nhất, dựa trên một ý tưởng vận động là nhân vật một chân lết khỏi ốc sên [S35, Mở].
- **Lý do hiệu quả.** Một địa điểm, một vòng việc, chi tiết địa phương dày.
- **Chuyển hóa.** Hành lang T1 là "quán phở" của nhóm: một nơi, quay lại nhiều lần, mỗi lần đổi. Đặt **trần dung lượng tải** ngay từ đầu, vì game chạy trên trình duyệt. Mỗi ý trong tệp này phải trả lời "một câu vận động là gì?".
- **Rủi ro.** Đọc nhầm thành "một người một tháng là đủ". Dự án này có sáu tuyến, lớn hơn nhiều lần. Bài báo không nói hết công sức và không phải postmortem.
- **Phép thử.** Cắt còn một hành lang, một trùm, bốn nhân vật. Người chơi có tự xin chơi lại không? Nếu không, chưa làm thêm tuyến.

### 2.5 Parry và né trong action 2D: Nine Sols, Dead Cells, Hollow Knight, Sekiro

- **Quan sát.** Red Candle nói mục tiêu là tái tạo trải nghiệm tập trung vào gạt đòn của Sekiro trong 2D, và đã thử, sửa chiến đấu lõi trong khoảng năm năm [S36, Mở]. Dead Cells có khoảng 30–40 thủ thuật ẩn: nhảy trễ sau khi rời mép, chỉnh điểm đáp, tự quay mặt về phía địch, hủy đòn. Khi tắt hết, game trở nên bất công [S37, Mở].

  | Game | Số liệu tìm được | Độ tin |
  |---|---|---|
  | Dead Cells | Lăn kéo dài 0,4 s, hồi 0,37 s [S38, Mở] | Wiki cộng đồng. Trang không ghi i-frame hay cửa sổ parry |
  | Hollow Knight | Parry bằng đinh cho 0,25 s bất tử [S39, Trích đoạn] | Wiki cộng đồng, chưa mở được trang |
  | Sekiro | Một wiki ghi 30 frame, một bài khác ghi 12 frame ở 60 fps [S40, Trích đoạn] | **Mâu thuẫn, không dùng** |
  | Nine Sols | Một bài dẫn wiki ghi 0,133 s [S41, Trích đoạn] | Nguồn hạng hai, chưa mở được. **Không dùng để chốt số** |

  Không tìm thấy con số nào do nhà phát triển công bố.
- **Lý do hiệu quả** (suy luận). Parry sướng khi đòn đọc được, sai một chút vẫn có đường sống, và đúng thì đổi được thế trận.
- **Chuyển hóa.** Bản hiện tại dùng `parryWindow: 7` tick (≈ 117 ms), khóa 24 tick, né 22 tick với bất tử từ tick 1 tới trước tick 14, đệm phím 6 tick, coyote 6 tick. Giữ đỡ vẫn chặn được nên parry trượt không mất hết. Đề xuất: (1) coi 7 tick là *mức khó*, không phải mặc định đã chốt; (2) thêm tùy chọn trợ năng Story 10–12 tick; (3) Duel dùng một giá trị chung cho hai bên; (4) thêm tự quay mặt khi đánh ở cự ly gần.
- **Rủi ro.** Trình duyệt, bàn phím và màn hình thêm trễ, nên 7 tick trên giấy có thể hẹp hơn khi chơi. Nới quá tay thì parry thắng mọi lựa chọn khác.
- **Phép thử.** Đo trễ từ lúc bấm tới lúc hiện hình. Mỗi người đỡ 30 đòn ở các mức 7, 9, 11 tick mà không biết mức nào. Vẽ phân bố bấm sớm và trễ rồi mới chọn.

### 2.6 Trùm đọc được và trùm trừu tượng

#### a) Trùm như một câu hỏi

- **Quan sát.** Mike Stout đề nghị nghĩ về địch qua *câu hỏi nó đặt cho người chơi*, và báo trước đòn bằng nhiều kênh: diễn hoạt, âm, hiệu ứng [S42, Mở]. Trùm Psychonauts 2 dựng từ mô-đun theo nhịp báo, đánh, hồi [S43, Mở]. Itay Keren có talk GDC 2018 về nền tảng đánh trùm, hữu ích để xem tiếp [S44, Mở trang giới thiệu, chưa xem talk].
- **Lý do hiệu quả.** Trúng đòn mà biết mình đã trả lời sai câu nào thì muốn thử lại.
- **Chuyển hóa.** Một câu hỏi cho mỗi môn, hiểu được khi không biết toán:

  | Trùm | Câu hỏi bằng lời thường | Đọc bằng mắt | Đọc bằng tai |
  |---|---|---|---|
  | Giải tích | "Nó sắp tới *đâu*, không phải đang ở đâu?" | nét đứt kéo dài theo hướng đi | dây ngân cao dần |
  | Đại số tuyến tính | "Nhìn từ *phía nào* thì có lối?" | trục sáng, bóng dẹt thành vạch | hai bè lệch rồi khớp |
  | Xác suất thống kê | "*Ai* chưa được đếm?" | ghế trống, bản trùng chung một viền | nhịp gõ hụt một tiếng |

- **Rủi ro.** Quá nhiều chỉ báo cùng lúc. Xác suất hiển thị khiến người chơi thấy mình xui.
- **Phép thử.** Che HUD. Sau ba lần đấu, người chơi tả được câu hỏi của trùm bằng lời mình. Mỗi lần trúng đòn, hỏi ngay "vì sao trúng?", ít nhất 80% trả lời đúng.

#### b) Patrick's Parabox và Baba Is You: dạy khái niệm bằng tay

- **Quan sát.** Traynor nói cách làm là tạo *phiên bản dễ nhất vẫn còn ý tưởng thú vị*, chấp nhận người chơi qua được mà chưa hiểu hẳn, vì bài sau sẽ củng cố. Người viết phỏng vấn nhắc cả việc minh họa vô hạn [S45, Mở]. Teikari cảnh báo màn chơi dễ quá tải khi số luật đang bật tăng lên [S46, Mở].
- **Lý do hiệu quả.** Người chơi *cầm* khái niệm trước khi gọi tên nó.
- **Chuyển hóa.** Trước mỗi pha trùm có một phòng nhỏ chỉ chứa một ý. Trước ĐS pha 2: một cái ghế, một ngọn đèn, một khe tường. Ghế dẹt thành vạch bóng và lọt qua khe. Vào trận thì người chơi đã biết "dẹt đi thì qua được".
- **Rủi ro.** Biến game thành bài giảng. Người học toán soi lỗi ẩn dụ.
- **Phép thử.** Một người không học toán thắng được. Một người học toán đọc lại và không thấy điều gì *sai hẳn*, chỉ thấy đơn giản hóa.

---

## 3. Bài học nên áp dụng trước

1. Phản ứng để lại vật trên sân, giữ dấu của cả hai tag. [S1, S2]
2. Chọn thoại từ cụ thể nhất tới chung nhất. Một chi tiết đúng hơn mười câu chung. [S3]
3. Tri thức mở đường, không cần chìa. Vật nét chì không đổ bóng. [S8]
4. Thoát đòn đắt hơn nối đòn. Đổi người luôn có hình ảnh hai người. [S12, S14]
5. Món lạ cần điều kiện đếm được. Đo món bị bỏ rồi mới tăng số. [S17, S19]
6. Trùm là một câu hỏi, báo bằng cả hình và âm. [S42]
7. Hòa bình phải là động từ có kỹ năng. [S31, S32]
8. Một địa điểm, một vòng việc, chi tiết địa phương dày. Chặn dung lượng từ đầu. [S33]

---

## 4. Cách để sinh viên ngoài HUS hiểu trò đùa

Quy tắc **"thấy trước, tên sau"**: trò đùa phải chạy bằng tình huống nhìn thấy được. Mã môn chỉ là lớp thưởng cho người biết.

1. **Thay mã bằng hậu quả.** "Hai môn chung một mã" thành: hai phích nước dán cùng nhãn, một cái trà, một cái nước lã. PARADOX rót nhầm. Ai cũng hiểu, còn người biết MAT1092 cười thêm lần nữa.
2. **Người lạ trong cảnh hỏi hộ.** Thư (USSH) hoặc Khôi (HSB) hỏi "cái đấy là gì?". Người trả lời dùng ví von ≤ 90 ký tự, không định nghĩa.
3. **Nỗi sợ chung.** Trễ hạn nộp, in lỗi trang cuối, quên lưu, hết pin lúc 23:59. Trường nào cũng có.
4. **Nhật ký hai dòng.** Dòng 1 luôn hiện: ý nghĩa thường. Dòng 2 mở khi bấm: nguồn gốc môn học.
5. **Hình thay ký hiệu.** Ô vuông trống nhỏ thay cho "+C", bóng dẹt thay cho "phép chiếu", ghế trống thay cho "mẫu thiếu".
6. **Phép thử 10 giây.** Ba người ngoài HUS, trong đó một người không học khối tự nhiên, xem cảnh và nói vì sao buồn cười. Dưới 2/3 hiểu thì viết lại. Hiểu nhưng thấy bị cười thì bỏ.

| Trò đùa nội bộ | Bản ai cũng hiểu |
|---|---|
| Quên +C | An dán mẩu giấy "đừng quên" lên trán, rồi quên gỡ |
| "Hiển nhiên" trong chứng minh | Hướng dẫn lắp tủ nhảy từ bước 2 sang bước 9 |
| Ma trận suy biến | Chụp ảnh nhóm mà ai cũng đứng thẳng sau lưng nhau, ảnh ra một người |
| Mẫu lệch | Hỏi "ai vắng giơ tay" rồi kết luận lớp đủ |

---

## 5. Đề xuất nội dung nguyên bản

Nhãn tài nguyên: **♻** dùng lại hoàn toàn thứ hiện có · **♻+** cần thêm ít hình, dữ liệu hoặc hook · **✚** cần cơ chế mới.

### 5.1 Mười hai Easter egg

| # | Tên | Hành vi cụ thể | Manh mối | Người ngoài HUS hiểu nhờ | Tài nguyên |
|---|---|---|---|---|---|
| EE1 | **Vé xe trang 42** | Mở cuốn sách trên bàn, lật đúng trang 42 thì vé rơi ra. Nhận vật phẩm VP2. Lật trang khác chỉ thấy vệt gấp. | Bưu thiếp của Trúc ghi rõ số trang | Ai cũng từng kẹp vé vào sách | ♻+ `interact: place`, tiếng `ui.paper` |
| EE2 | **Ô trống cuối dòng** | Trên hai tấm bảng, chỉ bảng có dấu ∫ không ghi hai số ở đầu và chân mới có ô vuông mờ. Viết +C vào thì bảng trượt lộ kệ nhỏ. Bảng kia không phản ứng. | Bụi phấn chỉ đọng dưới một bảng. Mẩu giấy: "Số cộng thêm nào cũng được, miễn đừng quên nó" | Nhìn thấy ô trống, không cần tính | ♻+ `press`, `chalk` |
| EE3 | **Bóng gầy như sợi chỉ** | Đứng đúng trục đèn chiếu, bóng An dẹt thành vạch. Vạch lọt khe tường và kéo công tắc phía sau. | Một cái ghế có bóng đã nằm bên kia khe | Trò bóng tay trên tường | ♻+ template `twin`, cờ `Layer2` |
| EE4 | **Vết hằn trên phiếu trắng** | Để phiếu dưới đèn xiên, tô chì lên thì hiện nét bút của tờ từng nằm trên: "Tớ về sớm, đừng tính tớ là vắng". | Đèn bàn đặt nghiêng khác thường, bút chì gọt sẵn | Trò tô chì hiện chữ hồi bé | ♻+ `Stage.mode: pencil`, `hold` |
| EE5 | **Quyển vở giữ chỗ** | Có vở đặt trên ghế. Không dời nó và ngồi ghế khác thì lần quay lại sau có viên kẹo trên bàn An. Dời đi thì vở về chỗ cũ, không ai trách. | Vở có mẩu giấy "5 phút nữa quay lại" | Giữ chỗ bằng vở là chuyện ở đâu cũng có | ♻+ cờ truyện, `place` |
| EE6 | **Bật nhầm đúng quạt** | Ba công tắc trong bản dựng nối lệch nhau. Bật theo thứ tự *tiếng* quạt trầm dần thì gió thổi bay xấp giấy, lộ hình vẽ mặt sau. | Ba sợi dây buộc cánh quạt dài ngắn khác nhau | Ai cũng từng bật nhầm công tắc | ♻+ `wind`, `click` |
| EE7 | **Ngồi yên một lát** | Không bấm gì 40 giây cạnh máy thu. Phụ đề hiện dần từng âm: băng quay, nước nhỏ giọt, ghế cọt kẹt. Âm cuối là tiếng An thở ra. Bấm lúc nào cũng thoát. | Nhãn trên máy: "Bản này dài hơn cậu nghĩ" | Bài học là kiên nhẫn, không phải kiến thức | ♻ `tape`, `water`, `steps`, lớp phụ đề |
| EE8 | **Cốc trà thứ ba** | Rót đủ ba cốc thay vì hai. Sau lần chết kế, một cốc đã vơi. Không ai nhận. | Khay có ba vệt tròn, chỉ có hai cốc | Rót nước cho cả người chưa tới | ♻+ `$deaths`, `place` |
| EE9 | **Dành cho bạn đọc** | Sách bài tập ghi "phần còn lại dành cho bạn đọc". Lật tiếp thì thấy năm nét chữ khác nhau đã viết tiếp qua nhiều năm. An thêm được một nét. | Gáy sách mòn đúng một chỗ | Câu "bạn đọc tự làm" ai học gì cũng gặp | ♻+ `Stage.mode: ink`, `press` |
| EE10 | **Bốn chấm phấn** | Bốn phòng, mỗi phòng một chấm phấn đánh số. Đứng lên bốn chấm theo thứ tự thì trên sơ đồ hiện hình con mèo ngủ. | Bản đồ có bốn chấm cùng cỡ, chấm số 1 ngay phòng HAMIC | Trò nối số | ♻+ sơ đồ, `chalk` |
| EE11 | **Bản nháp biết chào** | Gặp quái Bản nháp đầu phòng, thu tay và cúi hai lần. Nó tự gấp thành máy bay giấy rồi bay đi. Phòng vẫn tính hoàn thành. | Bản nháp đứng một mình *cúi trước*, không có tín hiệu đánh | Cúi chào đáp lễ | ♻+ `enemy.ban_nhap`, `dealtDamage` |
| EE12 | **Bậc thứ mười ba** | Đi lên nghe 12 tiếng chân, đi xuống nghe 13. Bậc thừa không đổ bóng. Đứng lên nó thì tia quét đi xuyên qua An. | Phụ đề đếm nhịp bước, bậc vẽ nét chì đứt | Đếm bậc cầu thang trong bóng tối | ♻+ `steps`, `scan`, `sig.safe` |

Ràng buộc chung: không bắt buộc cho đường chính, không khóa kết, không dùng giọng hay đồ của Hà. EE8 không được gợi ý rằng Hà uống nước. Nếu người thử nghĩ vậy, đổi vệt cốc sang màu của Duy.

### 5.2 Hai mươi vật phẩm và nâng cấp

Không tính ba món đã có: Thước chia khoảng, Dây kéo dài, Mực chưa khô. Cột "Mô tả" viết sẵn ≤ 120 ký tự để dùng làm `up.*.desc`.

**Luật bộ môn mới, một câu:** *mang hai món cùng môn (GT, ĐS hoặc XS) thì phản ứng trả thêm 5 năng lượng.* Đây là nền cho VP1.

| # | Tên · ID gợi ý · nhóm | Mô tả (lợi ích) | Vì sao đổi cách chơi | Cách biết | Tài nguyên |
|---|---|---|---|---|---|
| VP1 | **Toán cao cấp VNU** · `up.toan_cao_cap_vnu` · basic · *tưởng vô dụng* | Rất nặng. Tính là một món của cả ba môn. | Tự nó không làm gì, nhưng kích ngay cả ba bộ môn | Gáy sách ba màu, HUD sáng ba ô | ♻+ đếm bộ |
| VP2 | **Vé xe trang 42** · `up.ve_xe_42` · basic · *tưởng vô dụng* | Đòn trúng thứ 42 trong phòng: hồi ngay Tag và Assist, thêm 42 năng lượng. | Đánh nhiều đòn nhỏ, echo của An thành động cơ | Bộ đếm trên HUD, EE1 | ♻+ hook đòn trúng |
| VP3 | **Bưu thiếp chuyền tay** · `up.buu_thiep` · basic · *tưởng vô dụng* | Đổi người xong, đòn đầu mang thuộc tính của người vừa rời sân. | Một người tự nổ phản ứng, thứ tự Tag thành công thức | Bưu thiếp đổi viền theo tag | ♻+ tag và aura |
| VP4 | **Phiếu trắng** · `up.phieu_trang` · xs · *tưởng vô dụng* | Để yên một kỹ năng 10 giây: lần dùng kế tiếp mạnh hơn 40%. | Thưởng cho khoảng trống, ngược thói xả chiêu | Ô kỹ năng trắng dần | ♻+ hook hồi chiêu |
| VP5 | **Hộp phiếu** · `up.hop_phieu` · xs | Trúng bằng 5 chiêu khác nhau: hộp mở, choáng mọi địch gần trong 1 giây. | Bắt đa dạng chiêu, ngược VP2 | 5 khe phiếu sáng dần | ♻+ đếm `moveId` |
| VP6 | **Kính đổi cơ sở** · `up.kinh_doi_co_so` · ds | Trong 2 giây sau khi đổi người, lực đẩy ngang thành hất lên. | Tag mở combo trên không | Trục mờ xoay 90° | ♻+ `kb` |
| VP7 | **Tờ giấy than** · `up.giay_than` · ds | Assist lặp lại một lần nữa với 40% sức, mang thuộc tính vọng. | Assist thành ngòi phản ứng với An | Hình hỗ trợ có nét đôi | ♻+ `echo`, scale |
| VP8 | **Cục tẩy mòn** · `up.cuc_tay` · gt | Né sát đòn: xóa đạn địch quanh mình. | Né *vào* đạn thay vì né ra | Vệt tẩy để lại vòng tròn sạch | ♻ `dodge.perfect` + xóa đạn |
| VP9 | **Bút chì gọt hai đầu** · `up.but_chi_hai_dau` · basic | Đòn thứ ba của chuỗi đánh cả phía sau lưng. | Đứng giữa đám đông có lợi | Vệt chì hai phía | ♻+ thêm hộp đòn |
| VP10 | **Cốc trà đá đầy tràn** · `up.tra_da` · basic | Năng lượng nhận quá mức tối đa sẽ hồi máu xám cho người dự bị. | Có lý do giữ năng lượng đầy | Cốc trên HUD tràn sang chân dung | ♻+ `grey`, `energy` |
| VP11 | **Thẻ gửi xe** · `up.the_gui_xe` · basic | Emergency Tag để lại một thẻ. Nhặt trong 3 giây: hoàn nửa năng lượng. | Sau khi thoát phải quay lại chỗ nguy hiểm | Thẻ rơi nhấp nháy theo giây | ♻ `pickup`, `tag` |
| VP12 | **Áo mưa dùng chung** · `up.ao_mua` · basic | Đổi người xong, chặn một viên đạn trong 3 giây. | Tag để đi xuyên màn đạn | Viền áo quanh nhân vật | ♻+ `blocks: shot` |
| VP13 | **Chuông hết tiết** · `up.chuong_het_tiet` · gt | Cứ 20 giây chuông reo. Đòn trúng trong 1 giây sau đó hồi chiêu ngay. | Chơi theo nhịp, để dành đòn | Vòng đếm và tiếng chuông | ♻ `bell` |
| VP14 | **Thời khóa biểu chép chung** · `up.thoi_khoa_bieu` · ds | Dùng Tag thì Assist hồi nhanh thêm 2 giây, và ngược lại. | Xen kẽ hai nút thay vì giữ | Hai ô nối nhau bằng mũi tên | ♻ `tagCd`, `assistCd` |
| VP15 | **Nhãn vở dán trùng** · `up.nhan_vo` · xs | Phản ứng đầu tiên mỗi phòng lặp lại sau 1 giây với nửa sức. | Chọn kỹ phản ứng mở màn | Nhãn thứ hai bong ra khi lặp | ♻+ reaction, tôn trọng `maxChain` |
| VP16 | **Bài trình bày sạch** · `up.bai_sach` · gt | Đỡ đúng lúc: kỹ năng kế tiếp không mất hồi chiêu. | Parry để tấn công | Gạch chân dưới ô kỹ năng | ♻ sự kiện `parry` |

**Bốn món nguyền rủa** (`cursed: true`, hiện cả hai cột trước khi nhận):

| # | Tên · ID · nhóm | Lợi ích | Chi phí (`costKey`) | Vì sao đáng cân nhắc | Tài nguyên |
|---|---|---|---|---|---|
| VP17 | **Cà phê lúc 23:59** · `up.ca_phe_2359` · basic | Chạy nhanh hơn 15%, hồi chiêu nhanh hơn 25%. | Sau 45 giây trong phòng, sát thương phải chịu tăng 5% mỗi 10 giây, tối đa 30%. | Tốt cho phòng ngắn, tệ cho phòng giữ chỗ | ♻+ `speed`, `cooldown`, `taken` |
| VP18 | **Nhận làm hết phần nhóm** · `up.lam_het` · boss | Người đang trên sân gây thêm 30% sát thương. | Đổi người hồi lâu gấp đôi (12 giây). | Mạnh khi đơn độc, yếu đúng lúc cần bạn | ♻ `damage`, `tagCd` |
| VP19 | **Đề cương không ghi nguồn** · `up.khong_ghi_nguon` · basic | Nhân đôi tác dụng của món nhận ngay trước nó. | Năng lượng nhận được giảm 30%. | Lấy đúng lúc thì rất mạnh | ♻+ `energyGain`, danh sách loại trừ |
| VP20 | **Bản sao chưa hỏi** · `up.ban_sao_chua_hoi` · boss | Địch bị hạ để lại bản sao đánh giúp trong 5 giây. | Không gọi được Assist khi có bản sao trên sân. | Đông địch thì lời, đánh trùm thì phí | ♻+ `enemy.*`, `denied` |

**Đã gộp hoặc bỏ.** Ba ý "tăng máu", "giảm sát thương", "tăng năng lượng" phẳng: bỏ vì không đổi cách chơi. "Ô che mưa" gộp vào VP12. "Bùa điểm 10" bỏ vì biến điểm số thành vận may. "Máy tính cầm tay tự bấm" gộp vào VP7. "Tai nghe chống ồn" bỏ vì tắt mất tín hiệu nguy hiểm.

**Ca biên cần khóa.** VP18 phải tắt chi phí ở phòng bắt buộc đổi người (`g.a1.twin_basis`, hộ tống hai làn). VP19 không nhân đôi VP2, VP20 và món nguyền rủa. VP16 đi cùng VP13 cần trần số lần. VP20 giữ `maxAlive: 10`. Không món nào vào Duel.

### 5.3 Sáu kết hợp liên khoa

Dùng các tag đã khai trong `reactions.json`: `wind`, `spore`, `coord`, `vine`, `vector`. Luật vẫn tra theo cặp tag nên người khác mang cùng tag cũng kích được.

| # | Tên · cặp tag | Người tiêu biểu | Kích hoạt | Hiệu ứng | Đọc trước khi có chữ | Tài nguyên |
|---|---|---|---|---|---|---|
| KH1 | **Mưa phấn hoa** · `wind` + `spore` | Phong + Vy | Gió đi qua đám bào tử | Đám chấm nhấc lên, trôi ngang tầm nhảy 3 s. Địch trong mây chậm 25%. Đồng đội bay qua hồi chút máu xám | Chính các chấm cũ bay lên theo vạch gió | ♻+ effect `drag`, thêm vật bào tử |
| KH2 | **Đường nối hai điểm** · `vector` + `coord` | Minh + Dương | Kiếm khí chạm một mốc tọa độ | Kiếm khí ra từ mốc kia và quay về phía địch gần nhất, tối đa một lần chuyển | Nét đứt nối sẵn hai mốc khi kiếm khí tới gần | ✚ chuyển đạn, cần hai mốc |
| KH3 | **Giàn leo tinh thể** · `vine` + `crystal` | Lam + Sơn | Dây chạm khối tinh thể | Khối thành giàn cao gấp đôi trong 4 s: phe mình leo được, đạn vẫn bị chặn | Dây quấn dần từ chân lên | ♻+ `obj.crystal`, nền tạm |
| KH4 | **Mẻ lên men** · `spore` + `chem` | Vy + Linh | Bào tử rơi vào vùng hóa chất | Vùng ngừng ăn mòn, phồng 45 tick rồi hất tung mọi địch bên trên | Bọt to dần, ba nhịp sủi | ♻+ `obj.chem_zone`, effect `lift` |
| KH5 | **Dây căng** · `vine` + `kinetic` | Lam + Quang | Lực hút trúng địch đang dính dây | Địch bị kéo tới rồi bật ngược về gốc dây, va địch khác thì cả hai choáng | Dây mảnh và sáng dần khi căng | ♻+ `pull`, aura `vine` |
| KH6 | **Nét chép ngược** · `vector` + `echo` | Minh + An | Vọng của An trùng với kiếm khí | Đường kiếm hiện lại theo chiều ngược, 60% sức, đánh từ sau lưng | Nét đôi, đầu mũi tên quay lại | ♻ effect `redetonate`, đảo hướng |

Đã loại "Phong + Dương: gió đi qua mốc rồi ra mốc kia" vì chơi giống KH2.

Mẫu dữ liệu cho KH1, theo lược đồ hiện tại:

```json
{ "id": "reaction.mua_phan_hoa", "nameKey": "reaction.mua_phan_hoa.name", "a": "wind", "b": "spore",
  "trigger": "object", "objects": ["obj.spore_patch"], "effect": "drag", "cooldown": 120,
  "params": { "ticks": 180, "speed": 1.6 } }
```

`obj.spore_patch` chưa tồn tại. Effect `drag` hiện viết cho vùng hóa chất, nên phần nâng mây, làm chậm và hồi máu xám cần SIM xác nhận hoặc thêm.

### 5.4 Năm nhiệm vụ phụ đổi cách chơi

**NV1 · Nhịp thở sau cánh cửa** (*tìm người bằng âm thanh*; nhánh B, dưới T1) · ♻+
- **Chuyện.** Mất điện. Duy ngồi nghỉ sau một trong sáu cánh cửa và gõ nhẹ để báo mình ổn. Duy *muốn* được tìm. Nhiệm vụ này không liên quan tới Hà.
- **Cách chơi.** Đứng yên thì nghe rõ hơn, chạy thì tiếng chân mình át hết. Mỗi cửa có nhịp riêng: quạt, nước nhỏ giọt, đồng hồ, nhịp thở có chỗ nghỉ. Gõ ba tiếng thì chỉ người mới gõ đáp lại *lệch nhịp*, còn máy thì đều.
- **Bản nhìn thấy.** Vòng sóng trên cửa. Máy là vòng đều, người có khoảng nghỉ.
- **Kết quả.** Duy chỉ ra chỗ ghép trong bản thu: ở đó không ai thở. Thêm một mục nhật ký.
- **Thất bại.** Mở nhầm cửa thì gặp Tia quét ngắn, các nhịp đổi chỗ. Không mất tiến độ.
- **Dùng lại.** Hành lang T1, `water`, `clock`, `steps`, phụ đề, `interact`.

**NV2 · Trả chỗ** (*thắng không đánh ai*; mở đầu hoặc nhánh C) · ♻+
- **Chuyện.** Các Bản nháp chạy loạn vì PARADOX xé chúng khỏi trang gốc.
- **Cách chơi.** Mỗi Bản nháp có một mép rách. Dẫn nó tới tờ giấy có mép khớp bằng cách để nó đuổi theo, đỡ để đẩy nhẹ, né để đổi hướng. Khớp thì nó nằm xuống thành trang.
- **Luật.** `noKillWin`, `objective: sort`. Lỡ đánh thì nó co lại và chạy nhanh hơn 5 giây, vẫn hoàn thành được.
- **Kết quả.** Các tờ ghép thành một lời giải dở mà *không ai đòi làm xong*.
- **Dùng lại.** `enemy.ban_nhap`, `prop.fold`, `ui.paper`, cờ `dealtDamage`.

**NV3 · Ba tờ giống nhau** (*tranh chấp tác giả*; nhánh A) · ♻+
- **Chuyện.** Ba người cùng nói tờ lời giải là của mình. Cả ba đều nói thật: một người nghĩ ra, một người sửa, một người chép cho cả nhóm.
- **Cách chơi.** Điều tra bằng tay: soi vết hằn, lật mặt sau, xếp thứ tự nét đè lên nhau. Sau đó đặt **ba loại nhãn** (nghĩ, sửa, chép) thay vì chọn một người thắng.
- **Lựa chọn.** Một người xin không ghi tên. Người chơi hỏi lại rồi để trống. Tự điền tên thì người ấy tự gạch.
- **Kết quả.** Mở cách ghi công nhiều dòng trong nhật ký, gợi trước con dấu ở kết A2.
- **Dùng lại.** `align`, `place`, `stamp`, chế độ `pencil`/`ink`.

**NV4 · Giảng chậm thôi** (*dẫn đường cho người khác*; nhánh C, với Yến) · ✚
- **Cách chơi.** An đi trước, đường đi được ghi thành vệt vọng. Bạn học lặp lại *đúng* vệt ấy nhưng nhảy thấp hơn và không né được. Đi nhanh nhất thì bạn rơi. Phải chọn đường nhiều bậc hơn, đặt điểm dừng, chờ.
- **Tương phản.** Lần hai đổi vai: bạn chọn đường, An phải theo. Bạn tìm được lối An không thấy.
- **Kết quả.** Bạn tự đi đoạn cuối, không cần vệt. Chuẩn bị cơ chế "giữ bậc" của C1.
- **Dùng lại.** Hình `obj.echo`, template `bridge`. Cần bộ ghi và phát lại đường đi.

**NV5 · Gấp đôi bản đồ** (*đổi cách đi lại*; Mai và Dương, nhánh A hoặc C) · ✚
- **Cách chơi.** Mở sơ đồ và gấp theo một trong ba nếp. Hai nửa chồng lên nhau thì hai cửa trùng vị trí nối thành một. Mỗi lần gấp mở một lối và đóng một lối. Không có quái trong 90 giây đầu.
- **Manh mối.** Bản lề lệch trên tường mới, trùng cửa thoát năm 1995.
- **Kết quả.** Biết thêm một lối thoát, xuất hiện lại ở đường về phòng CLB.
- **Dùng lại.** Tương tác `fold`, template `twin`, hành lang T1 hai thời kỳ. Phần nối cửa là mới.

**Thứ tự nên làm:** NV2 trước vì rẻ và kiểm chủ đề ngay từ đầu, rồi NV1, NV3. NV4 và NV5 để sau bản chơi thử.

### 5.5 Việc cần hỏi các mô-đun khác

- **SIM:** xác nhận hook nâng cấp cho đòn trúng, đổi người, parry, né sát, hồi chiêu. Xác nhận `obj.spore_patch`, chuyển đạn, nền tạm.
- **APP:** bộ đếm vật phẩm trên HUD, vòng sóng âm, viền bưu thiếp theo tag.
- **WRITER:** cờ cho EE5 và EE8, thứ tự ưu tiên thoại của Thư.
- **Hợp đồng:** bộ nhớ trạng thái đồ vật ở hub qua các lần chết có thể đi bằng `flags`, chưa thấy cần đổi kiểu dữ liệu. "Đỡ thay" ở 1.4 cần quyết định thiết kế trước.

---

### 5.6 Tự kiểm: có vô tình nhận xét về trường thật không?

| Ý ban đầu | Vấn đề | Đã sửa |
|---|---|---|
| EE6: công tắc quạt giảng đường đấu sai | Đọc thành chê cơ sở vật chất | Ghi rõ công tắc lệch *trong bản dựng*, do PARADOX ghép sai |
| VP1: sách "vô dụng" | Đọc thành chê một môn hoặc một giáo trình | "Tưởng vô dụng" chỉ là nhãn nội bộ. Mô tả trong game chỉ nói sách nặng, và món này rất mạnh khi vào bộ |
| VP10: trà căng-tin "nhạt" | Chê căng-tin thật | Bỏ tính từ, không gắn địa điểm |
| Đùa về hai môn chung mã | Đọc thành lỗi của trường | Đổi thành hai phích chung nhãn. Lỗi thuộc về PARADOX |
| VP19: đề cương không ghi nguồn | Có thể gợi một khoa hoặc giảng viên | Không ghi tên môn, tên người, tên trường. Chi phí thuộc về người *dùng* |
| VP17: thức đêm được thưởng | Cổ vũ thức trắng | Chi phí tăng theo thời gian và luôn hiện trước |
| NV4: "bạn học chậm" | Chế giễu người học yếu | Bạn *đi khác* An. Lần hai bạn dẫn và tìm ra lối An không thấy |
| EE12: cầu thang thừa bậc | Có thể đọc là lỗi công trình | Bậc thừa vẽ nét chì, thuộc bản dựng |

Còn cần người ngoài nhóm đọc: sinh viên USSH, UET và một trường ngoài ĐHQGHN. Bảng trên chỉ là tự kiểm của người viết.

---

## 6. Nguồn

Tất cả truy cập 24/12/2026.

| Mã | Nguồn | Loại · trạng thái · giới hạn |
|---|---|---|
| S1 | https://sg.news.yahoo.com/genshin-impact-guide-dendro-elemental-reactions-040526814.html | Báo, hướng dẫn chơi, 24/8/2022 · Mở · theo phiên bản thời đó |
| S2 | https://www.thumbsticks.com/gdc-17-breath-of-the-wild-science-lies | Báo tường thuật talk GDC 2017 · Mở · không phải bản ghi talk |
| S3 | https://dtf.ru/837145 | Bài phân tích tiếng Nga dẫn Kasavin, 24/8/2021 · Mở · nguồn thứ cấp |
| S4 | https://www.famitsu.com/news/202107/25228163.html | Báo Nhật tường thuật talk GDC 2021 · Mở · không mô tả hệ ưu tiên |
| S5 | https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death | Báo ngành dẫn phỏng vấn RPS, 13/2/2020 · Mở |
| S6 | https://wikipedia.com/wiki/Rintaro_Okabe | Bách khoa mở · Trích đoạn |
| S7 | https://www.animenewsnetwork.com/interview/2020-10-19/re-zero-creator-tappei-nagatsuki-and-illustrator-shinichirou-otsuka/.165020 | Phỏng vấn tác giả, 19/10/2020 · Mở · về một game chuyển thể |
| S8 | https://www.gamedeveloper.com/design/live-die-repeat-how-i-outer-wilds-i-piques-curiosity-in-an-ambivalent-solar-system | Phỏng vấn nhà phát triển, 18/6/2019 · Mở |
| S9 | https://kotaku.com/the-makers-of-hollow-knight-are-fine-with-players-missi-1828721254 | Báo dẫn nhà phát triển · Trích đoạn (403) |
| S10 | https://www.acmi.net.au/stories-and-ideas/from-ludum-dare-to-pharloom/ | Phỏng vấn của bảo tàng ACMI · Mở |
| S11 | https://blog.sakugabooru.com/2023/10/05/crafting-a-tangible-aging-world-frieren-beyond-journeys-end-production-notes-01-04/ | Blog chuyên về sản xuất anime, 5/10/2023 · Mở · phân tích của người viết blog |
| S12 | https://www.hoyolab.com/article/27972591 | Bài của nhà sản xuất, khoảng 4/2024 (trang không ghi ngày) · Mở |
| S13 | https://geekculture.co/geek-interview-hoyoverse-zenless-zone-zero-street-fighter | Phỏng vấn, 19/6/2024 · Mở · phần cơ chế là lời người viết |
| S14 | https://www.blazblue.jp/tag/manual-ps4/en/action/index.html | Sách hướng dẫn chính thức · Mở · có thể khác bản vá sau |
| S15 | https://skullgirls.fandom.com/wiki/Advanced_Mechanics | Wiki cộng đồng · Trích đoạn |
| S16 | https://www.thepopverse.com/haikyuu-special-moves-volleyball-haruichi-furudate-quick-attack/ | Báo dẫn tác giả, 15/5/2024 · Mở · không rõ phỏng vấn gốc |
| S17 | https://rogueliker.com/balatro-interview/ | Phỏng vấn nhà phát triển, 7/3/2024 · Mở |
| S18 | https://en.wikipedia.org/wiki/Vampire_Survivors | Bách khoa mở, kèm hướng dẫn trong kết quả tìm · Trích đoạn |
| S19 | https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder | Phỏng vấn nhà phát triển, 27/2/2018 · Mở |
| S20 | https://gaming-age.com/2025/04/a-chat-with-honkai-star-rails-lead-game-designer-chengnan-an/amp | Phỏng vấn nhà phát triển, 4/2025 · Mở |
| S21 | https://www.pcgamer.com/everyone-is-lining-up-to-talk-to-a-trash-can-in-honkai-star-rail | Báo · Trích đoạn |
| S22 | https://anitrendz.net/news/2024/06/29/exploring-delicious-in-dungeon-with-manga-author-ryoko-kui/ | Phỏng vấn tác giả, 29/6/2024 · Mở |
| S23 | https://terraria.wiki.gg/wiki/The_Guide | Wiki chính thức do cộng đồng viết · Mở một phần |
| S24 | https://animenewsnetwork.com/interview/2024-07-12/bocchi-the-rock-staff-reflect-on-growth-and-change/.213092 | Phỏng vấn đạo diễn, 12/7/2024 · Mở |
| S25 | https://vice.com/en/article/precious-moments-hype-and-high-school-a-conversation-with-persona-5-director-katsura-hashino | Phỏng vấn đạo diễn · Mở · không nói về thi cử |
| S26 | https://baohatinh.vn/nhung-chuyen-chua-ke-ve-bo-phim-phia-truoc-la-bau-troi-sau-17-nam-post153865.html | Báo Việt, 4/5/2018, dẫn Zing · Mở · hồi tưởng sau 17 năm |
| S27 | https://vnexpress.net/do-thanh-hai-thich-lam-phim-ve-tuoi-tre-1871638.html | Phỏng vấn đạo diễn, 2001 · Mở |
| S28 | https://www.gamespark.jp/article/2019/04/14/88935.html | Báo Nhật, có phỏng vấn nhà phát triển, 14/4/2019 · Mở |
| S29 | https://www.scientificamerican.com/article/deal-reached-with-nih-over-henrietta-lacks-cell-line/ | Báo khoa học (Nature), 7/8/2013 · Mở |
| S30 | https://www.nih.gov/news/health/aug2013/nih-07.htm | Thông cáo chính thức NIH · Trích đoạn (403) · phần về cuốn sách lấy từ kết quả tìm |
| S31 | https://www.gamedeveloper.com/design/how-i-undertale-i-makes-you-think-hard-before-killing-monsters | Phỏng vấn nhà phát triển, 27/10/2015 · Mở |
| S32 | https://gamedeveloper.com/design/game-design-deep-dive-i-undertale-i-s-action-based-rpg-battles | Bài của nhà phát triển, 30/10/2015 · Mở |
| S33 | https://vietnamnet.vn/nam-sinh-bach-khoa-ha-noi-lam-game-gay-bao-pho-anh-hai-2459726.html | Báo Việt, 5/11/2025 · Mở · không phải postmortem |
| S34 | https://www.rmit.edu.vn/vi/tin-tuc/tat-ca-tin-tuc/2024/sep/thoa-suc-sang-tao-cung-game-jam-rmit | Trang trường, 30/9/2024 · Mở · mang tính truyền thông |
| S35 | https://e.vnexpress.net/news/news/education/international-university-students-create-impressive-games-in-just-48-hours-4905270.html | Báo Việt tiếng Anh, 24/6/2025 · Mở · mang tính giới thiệu |
| S36 | https://intoindiegames.com/features/nine-sols-an-interview-with-red-candle-games/ | Phỏng vấn nhà phát triển · Mở |
| S37 | https://dtf.ru/51865-kak-dead-cells-meshaet-vam-umeret | Bài tiếng Nga tóm video GameSpot với nhà phát triển · Mở · thứ cấp |
| S38 | https://deadcells.wiki.gg/wiki/Mechanics | Wiki cộng đồng · Mở |
| S39 | https://hollowknight.wiki.fextralife.com/Combat | Wiki cộng đồng · Trích đoạn (lỗi kết nối) |
| S40 | https://sekiroshadowsdietwice.wiki.fextralife.com/Deflection | Wiki cộng đồng · Trích đoạn · mâu thuẫn với https://www.switchbladegaming.com/beast-of-reincarnation/parry-timing/ |
| S41 | https://www.switchbladegaming.com/action-rpg/vs-sekiro-2/ | Bài so sánh dẫn wiki · Trích đoạn (hết giờ kết nối) |
| S42 | https://gamedeveloper.com/design/enemy-attacks-and-telegraphing | Blog người làm nghề (Mike Stout), 2/9/2015 · Mở |
| S43 | https://www.gamedeveloper.com/marketing/using-a-modular-system-of-maneuvers-to-design-i-psychonauts-2-i-s-boss-fights-in-a-hurry | Báo tường thuật talk GDC, 21/3/2023 · Mở |
| S44 | https://www.gamedeveloper.com/design/video-boss-battle-design-fundamentals | Giới thiệu talk GDC 2018 của Itay Keren · Mở trang, chưa xem talk |
| S45 | https://gamedeveloper.com/design/patrick-s-parabox- | Phỏng vấn nhà phát triển, 18/1/2023 · Mở |
| S46 | https://www.gamedeveloper.com/design/designing-i-baba-is-you-i-s-delightfully-innovative-rule-writing-system | Phỏng vấn nhà phát triển, 8/5/2019 · Mở |

## 7. Điều chưa kiểm chứng

1. **Câu trích.** Mọi câu trích đi qua bản tóm tắt tự động. Cần đối chiếu trang gốc.
2. **Hades.** Hệ ưu tiên thoại dựa trên bài thứ cấp S3. Chưa xem talk GDC (https://gdcvault.com/play/1026975/) nên chưa biết cách cài đặt thật.
3. **Số liệu parry và i-frame.** Không có số nào từ nhà phát triển. Sekiro mâu thuẫn. Hollow Knight và Nine Sols chỉ thấy qua trích đoạn. Chưa có i-frame của Dead Cells.
4. **Genshin.** Việc gió không khuếch tán Dendro là hiểu biết sẵn có. Không tìm được phát biểu của nhà phát triển về cách làm phản ứng dễ nhận ra.
5. **Steins;Gate, Vampire Survivors, Skullgirls, Hollow Knight (bí mật), sách của Skloot.** Chỉ dựa trên trích đoạn.
6. **Persona.** Không có nguồn về thiết kế kỳ thi. **Bocchi:** một câu trả lời của đạo diễn về không biến lo âu thành hài thuần túy chỉ thấy trên trang sao chép đáng ngờ, nên **không dùng**.
7. **Game Việt Nam.** Không tìm được postmortem do sinh viên viết. S33–S35 là báo và truyền thông trường.
8. **Marvel vs. Capcom.** Chưa nghiên cứu, thay bằng BBTAG và Skullgirls.
9. **Mọi mục "suy luận"** về lý do hiệu quả là nhận định của người viết.
10. **Mọi con số đề xuất** (vật phẩm, kết hợp, ngưỡng phép thử) chưa mô phỏng và chưa chơi thử. Nhãn ♻ dựa trên dữ liệu và kiểu, chưa chạy thử trong sim.
11. **Tính nguyên bản.** Chưa tra trùng tên hoặc trùng cơ chế với game khác cho từng đề xuất.
12. **Độ hợp thời của hài.** Chưa có sinh viên HUS hay trường khác đọc thử.
