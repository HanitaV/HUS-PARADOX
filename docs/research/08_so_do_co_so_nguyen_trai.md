# Bố cục cơ sở 334 Nguyễn Trãi và những gì mượn được từ webgame-hamic

Ngày xem: 25/12/2026. Hình: [`08_so_do_nguyen_trai.svg`](08_so_do_nguyen_trai.svg) (tự vẽ, đúng thứ tự, không đúng tỷ lệ).

## 1. Kết luận ngắn

- **Bố cục tương đối khá chắc**, vì mô hình 3D trong kho dựng theo sơ đồ chỉ dẫn của trường và khớp ảnh vệ tinh, ảnh chụp từ trên cao. Từ phố vào: cổng → T1 (chữ U) → T2 (nằm trong lòng chữ U) → sân trong → T3–T4 (dãy cuối). T5 đứng bên phải sân, nối T1 với T4. Căng tin bên trái sân.
- **Một vòng hành lang liền trong nhà:** T1 cánh Đông → T5 → T4 → T3. Đây là thứ đáng mượn nhất cho map.
- **Thứ tự từng phòng thì chưa có căn cứ.** Kho tự ghi rằng thứ tự phòng dọc hành lang do máy xếp. Chỉ tầng của phòng ban, vị trí sảnh, thang và nhà vệ sinh là lấy từ sơ đồ trường.
- Mô hình chỉ để tham khảo và chưa đầy đủ (lời người ra đề). Game được tự chỉnh bố cục; lệch so với thật không phải lỗi.

## 2. Kho và mô hình

- **Kho:** https://github.com/HanitaV/webgame-hamic, tài khoản cá nhân, commit `adda22d` ngày 02/11/2026. Người ra đề xác nhận là chủ kho và cho dùng (25/12/2026). README ghi là webgame "Đêm Toán Tin" của CLB HAMIC. Không có LICENSE chung.
- **Mô hình:** `campus_blockout.glb`, 1.197 node, 1.117 mesh, không texture. Script Python của kho sinh ra từ `campus.layout.json`. Không phải bản quét hay bản đo.
- **Kho tự ghi:** `mapVerified: false`; kích thước là ước lượng; mặt bằng HUS lấy từ sơ đồ chỉ dẫn rồi phóng ngang 1,3 lần; lối từ cổng vào sân được nới rộng để dễ chơi.
- **Nội thất:** có hành lang, thang bộ, phòng và bàn ghế mẫu ở mọi tầng nhà HUS. Nhà USSH là khối kín.

### Cách phân tích

```sh
node tools/research/glb-campus.mjs <tệp.glb> summary
node tools/research/glb-campus.mjs <tệp.glb> nodes '^HUS_T5'
node tools/research/glb-campus.mjs <tệp.glb> ortho ra.png south '^HUS_T1' 6
node tools/research/ve-so-do-334.mjs docs/research/08_so_do_nguyen_trai.svg
```

Script đọc GLB bằng Node thuần: phần JSON, cây node, ma trận, hộp bao từ min/max của POSITION. Không cài gói, không chạy mã của kho, không dùng Blender. OpenStreetMap không tải được (máy chủ không trả lời), nên chưa đối chiếu với OSM lần này.

### Nguồn đối chiếu

| Mã | Nguồn |
|---|---|
| M | Mô hình và `campus.layout.json` của kho |
| S | Sơ đồ chỉ dẫn của trường, hai phiên bản trong kho (`docs/map/hus.png`, `hus_directory.png`). Cùng loại với S1 ở `06_tham_chieu_T5.md`. Không ghi năm |
| A | Ảnh từ trên cao có nhãn nhà, [thông báo thi của HUS năm 2021](https://hus.vnu.edu.vn/thong-bao/huong-dan-thi-sinh-va-phu-huynh-dua-don-thi-sinh-tai-diem-thi-tuyen-sinh-lop-10-truong-thpt-chuyen-khoa-hoc-tu-nhien-nam-2021-74961.html) |
| V | Ảnh chụp màn hình bản đồ vệ tinh trong kho (bản quyền ghi 2026) |
| E | Ảnh sảnh T1, [bài nhập học K70 của HUS, 2025](https://hus.vnu.edu.vn/tin-tuc-su-kien/cong-tac-sinh-vien/tan-sinh-vien-truong-dai-hoc-khoa-hoc-tu-nhien-142211) |
| L | [Danh sách phòng thí nghiệm mở cửa, vnu.edu.vn, 2014](https://vnu.edu.vn/danh-sach-cac-phong-thi-nghiem-mo-cua-cua-truong-dai-hoc-khoa-hoc-tu-nhien-post16276.html), xem qua dữ liệu của kho, chưa mở lại trang gốc |

## 3. Các tòa nhà

"Trái", "phải" tính khi đứng ở cổng nhìn vào. Phía ấy thật ra là hướng tây bắc; mô hình gọi trái là Tây, phải là Đông cho gọn. Số tầng là tầng cao nhất thấy trên bảng S, và mô hình chép theo bảng này.

| Nhà | Vị trí và kề với gì | Tầng | Hình dáng | Mức chắc |
|---|---|---|---|---|
| **T1** | Chữ U hướng ra phố. Dãy ngang ở giữa, hai cánh hai đầu. Cánh Đông chạm T5 | 4 (S, M) | Sảnh trắng nhô ra giữa, mái ngói tầng; tường vàng, chân đỏ, mái đỏ dốc (A, E) | Vị trí: chắc (S, A, V) |
| **T2** | Dãy ngang trong lòng chữ U, song song T1. Sảnh nhô về phía sân | ít nhất 5 (S) | Mái đỏ dốc, nhô cao hơn T1 (A) | Vị trí: chắc |
| **T3** | Nửa trái của dãy cuối sân | ít nhất 5 (S) | Chung một dãy với T4; hành lang ngoài hướng ra sân (S, A) | Chắc |
| **T4** | Nửa phải dãy cuối, chạm T5 | 5 (S) | Như T3, có một sảnh bo tròn ở cửa bên phải (S) | Chắc |
| **T5** | Đứng dọc bên phải sân, một đầu chạm T4, một đầu chạm T1 | 7 (S, M); ít nhất 8 theo S10 ở tệp 06 | Khối vàng cao nhất, mái gần phẳng (A) | Vị trí: chắc. Số tầng: khá chắc |
| **Căng tin** | Dải hẹp bên trái sân, trước T3 | 1 (M) | Có trên `hus.png`; `hus_directory.png` vẽ vườn ở đúng chỗ này; V thấy một mái dài | Khá chắc |
| **Nhà Chuyên đề** | Góc phải sát phố, ngoài hàng rào trên S | 4 (S) | Khối nhỏ | Vị trí: khá chắc |
| **Hiệu sách** | Sát phố, cạnh nhà xe phải | 1 (M) | | S |
| **Hai nhà xe, phòng bảo vệ** | Hai bên cổng; một phòng bảo vệ nữa ở lối sang USSH | | | S |

Sân trong có bốn ô vườn, lối đi chữ thập (S); ảnh vệ tinh thấy cây phủ gần kín. T2 với T3–T4 cách nhau một sân rộng, T1 với T2 chỉ cách một khe hẹp (V).

### Tầng nào có gì (bảng S)

| Nhà | Từ dưới lên |
|---|---|
| T1 | 1 Kế hoạch – Tài chính · 2 văn phòng khoa Vật lý · 3 Đoàn, Hội, Ban Giám hiệu, phòng truyền thống · 4 Đào tạo, Sau đại học, văn phòng khoa Sinh học và Địa lý |
| T2 | 2 văn phòng khoa Môi trường · 5 trung tâm Nano và Năng lượng |
| T3 | 2 khoa Khí tượng – Thủy văn – Hải dương học · **3 văn phòng khoa Toán – Cơ – Tin học** · 5 giảng đường |
| T4 | 1–5 giảng đường · 1–3 trung tâm nghiên cứu môi trường |
| T5 | 1 tính toán hiệu năng cao · 1–5 giảng đường · 6 văn phòng khoa Địa chất · **7 giảng đường lớn và thư viện** |

Số phòng cho biết tầng, không cho biết phòng nào cạnh phòng nào. Trang Hội Sinh viên ghi một phòng 419 ở T1, còn bảng S ghi 309, nên phòng ban đã có lúc đổi chỗ.

## 4. Ai nối với ai

```text
            T3 ═════ T4 ═════╗
            ┊        ┊       ║
 căng tin ┊┊ SÂN TRONG ┊┊┊  T5
   ┊        ┊                ║
 USSH ┊┊┊  T2                ║
            ┊ (khe hẹp)      ║
 T1 Tây ══ sảnh T1 ══ T1 Đông╝
            ┊
          CỔNG ┊┊ phố        ═ hành lang trong nhà   ┊ lối ngoài trời
```

- **Trong nhà (S):** T1 Tây – sảnh T1 – T1 Đông – T5 – T4 – T3. S vẽ tầng trệt; các tầng trên nối ra sao thì chưa có nguồn. Mô hình cho nối ở mọi tầng chung.
- **T1–T2:** mô hình có mái che và cầu kín ở tầng 2–3. S không vẽ, V có một vật nhạt màu giữa hai nhà nhưng bị nhãn che. **Chưa xác nhận.**
- **Trục giữa:** cổng → sảnh T1 → T2 → sân → T3–T4 (mũi tên trên S).
- **Lối sang USSH:** giữa cánh Tây T1 và căng tin, có phòng bảo vệ (S).
- **Thang bộ (S):** T1 có bốn (đầu trong cánh Tây, hai góc chữ U, cạnh sảnh); T2 có hai; dãy T3–T4 có ba; T5 có hai.
- **Thang máy (S):** đầu phải T2 và giữa T5.

## 5. Mô hình thiếu hoặc sơ sài chỗ nào

| Thiếu / khác | Bù bằng |
|---|---|
| Thang máy T2, T5 | S |
| Thang cạnh sảnh T1, thang giữa T2 (ngược lại, mô hình thêm một thang ở đầu trong cánh Đông T1 mà S không vẽ) | S |
| Sảnh nhô của T5 và T2, sảnh bo tròn của T4 | S |
| **Hành lang ngoài có cột của T3–T4**: mô hình vẽ tường kín, cửa sổ đều | S và A |
| Mặt đứng thật: cửa sổ các nhà là một mẫu lặp lại | A, E cho T1; T2 và T5 chỉ thấy một phần |
| Phòng y tế T5, phòng máy gia tốc ở cánh Tây T1, quầy ăn ở cánh Đông T1 | S (chỉ là ký hiệu) |
| Thứ tự phòng, công năng của phần lớn phòng | Không có nguồn |
| Tầng hầm, lối lên mái, tầng 8 của T5 | Không có nguồn cho hầm và lối mái; tầng 8 theo S10 tệp 06 |
| Đường sắt trên cao: mô hình đặt sát vỉa hè trường | V: chạy giữa đường Nguyễn Trãi |

Tệp `trailer_v3/asset_inventory.json` của kho ghi nhãn khác hẳn ("T1 · Hoá học", "Hội trường Nguyễn Văn Đạo"). Chúng trái với bảng S, đừng dùng.

## 6. So với `06_tham_chieu_T5.md`

- **Khớp:** hành lang giữa, phòng hai bên; sảnh nhô ra sân đối diện lõi thang; thang phụ đầu gần T1; nối hẹp với T1; đầu kia chạm T4; hội trường và thư viện ở tầng 7. Cùng một họ sơ đồ nên đây không phải bằng chứng độc lập.
- **Bổ sung:** tệp 06 ghi chưa thấy mặt ngoài T5. Ảnh A cho thấy tường vàng, đầu hồi phía phố gần như trơn, dãy cửa sổ nhỏ phía sân, mái tối gần phẳng.
- **Khác:** mô hình bỏ thang máy và sảnh nhô.

## 7. Gợi ý map: bố cục đã chỉnh cho đi cảnh ngang

Ý chính: **trải vòng hành lang thành một dải ngang**, sân trong nằm giữa làm lối tắt. Đi hết dải thì về lại sảnh T1, hợp với vòng lặp thời gian.

```text
 tầng                       ┌─ mái T5 ─┐
  7                         │ hội trường│
                            │ + kho sách│
 4–5   ┌mái ngói┐           │  T5: leo  │──── T4 ──── T3 ──┐
 2–3   │   T1   │─cánh Đông─│   dọc     │  hành lang ngoài │
  1  cổng─sảnh──┴───────────┴───────────┴──────────────────┴─ căng tin ─ T1 Tây ─┐
         └────────── T2 ─── sân trong (lối tắt, thấy cả dải) ────────────────────┘
        ▼ hầm cáp (hư cấu)                              (về sảnh T1) ◄────────────┘
```

| Chỗ chỉnh | Vì sao |
|---|---|
| Vòng vuông thành dải thẳng, góc rẽ thành cửa chuyển khu | Đi cảnh ngang không rẽ góc được |
| T5 thành khu leo dọc duy nhất, các nhà khác chủ yếu đi ngang | T5 cao nhất nên nhìn là nhận ra; mỗi khu có một kiểu đi riêng |
| Giữ tỷ lệ cao thấp T1 < T2, T3, T4 < T5, không giữ số mét | Bóng dãy nhà đủ để người quen trường nhận ra |
| Hành lang kéo dài, bớt phòng, chỉ giữ cửa có việc để làm | Tránh rộng mà rỗng |
| Cầu T1–T2 ở tầng 2 được dùng, dù chưa xác nhận | Có đường đi tiếp mà không xuống tầng một, đúng lời nhắn "Đừng xuống tầng một" |
| Căng tin nối thẳng sang T1 Tây | Khép vòng; ngoài đời phải ra sân |
| Thêm hầm cáp và lối lên mái | Truyện cần; ghi rõ là bản dựng của PARADOX |

**Chuỗi đi nên thử:** cổng → sảnh T1 → hành lang T1 tầng 2 → góc cánh Đông → leo T5 → mái → xuống T4 → T3 → căng tin → về sảnh T1.

### Mười hai điểm mốc

1. **Cổng và nhà xe:** cảnh kết, tiễn khán giả.
2. **Bậc đỏ trước sảnh T1:** "Bậc thang ra cổng".
3. **Sảnh T1:** nơi vòng lặp khép lại.
4. **Góc chữ U có cầu thang:** chiếu nghỉ, bậc thứ 13.
5. **Khe hẹp T1–T2:** cầu tạm, cảnh bắc bảng.
6. **Sảnh T2 nhìn ra sân:** ngã ba.
7. **Bốn ô vườn sân trong:** sân anten, chỗ thở.
8. **Hành lang ngoài T3–T4:** lớp học, dòng người ra về.
9. **Ba cầu thang của dãy T3–T4:** ba lớp thiếu người.
10. **Lõi thang T5:** giếng leo.
11. **Hội trường và thư viện cạnh nhau ở tầng 7 T5:** kho, sân khấu giấy can.
12. **Dải căng tin và lối sang USSH:** quán đổi đồ, đường Thư mang sổ sang.

## 8. Chỗ game có thể mượn thứ tự thật

`content/zones` hiện có **18 khu** (17 khu truyện và `zone.test.t5`), không phải 21. Truyện chỉ gắn tên thật với T1; phần lớn khu còn lại không nói ở đâu, nên các ô dưới là đề nghị, không phải sửa lỗi.

| Khu | Đang đặt ở | Có thể mượn |
|---|---|---|
| `pro.t1` | Hành lang T1, tầng hai | Hành lang một bên phòng, cửa sổ nhìn ra cổng; `chieu_nghi` ở góc chữ U; `exit` ở cuối cánh Đông |
| `pro.hamic` | Dãy HAMIC, không rõ nhà | Giữ hư cấu, không số phòng. `nga_ba` có thể gợi góc T1–T5 có ba hướng, hợp với ba ổ cắm D1 |
| `a.luu_tru` | Phòng lưu trữ | Tầng 7 T5: thư viện sát hội trường, khớp chuỗi `phong_doc` → `san_khau` |
| `a1.gia_xoay` | Cùng kho | Như trên, đi sâu hơn |
| `a1.kho_song_song` | Hai phòng một bóng | Hai cánh T1 gần đối xứng, cùng góc nhưng lật gương |
| `a2.xuong_in`, `a2.buong_say` | Xưởng in 1995 | Không gắn nhà thật |
| `b.duong_truyen` | Phòng máy | Tầng 1 T5, chỉ mượn ý "phòng máy" |
| `b1.gian_anten` | Hậu trường, giàn cao | Leo lõi thang T5; `soi_duong` ở bậc đỏ và cổng |
| `b1.san_anten` | Sân anten | Sân trong, bốn phía là bóng T1–T5 |
| `b2.ham_cap` | Dưới T1 | Hư cấu. Cho miệng hầm nằm ở khe T1–T2 |
| `b2.mang_chuyen` | Tầng dưới cùng | Mạch nối theo vòng T1–T5–T4–T3 |
| `c.lop_hoc` | Lớp 12/1993 | Kiểu hành lang ngoài của T3–T4, **không gọi tên nhà** vì chưa biết nhà có từ năm nào |
| `c1.bac_cau` | Lớp sắp tan | Khe hẹp kiểu T1–T2 |
| `c1.nguoc_dong` | Đoàn người 1995 | Dòng ra: dãy cuối → sân → cổng; An đi ngược |
| `c2.ba_lop` | Ba lớp | Một dãy, ba cầu thang |
| `c2.phieu_trang` | Giảng đường | Giảng đường lớn; bản 1995 không gắn T5 |
| `test.t5` | Nhà giảng đường | Đã gần: sảnh, phòng máy tầng một, hội trường và thư viện trên cao, mái |

Hai chỗ người quen trường dễ để ý:

- **`arena.t1_san_thuong` "Sân thượng T1":** T1 mái ngói đỏ dốc (A, V). Có thể chuyển trận lên mái T5, hoặc giữ T1 và vẽ sống mái ngói.
- **Nền trời:** nhìn từ sân, T5 cao ở bên phải, T3–T4 là dải ngang thấp hơn. Dùng đúng bóng này cho parallax là đủ gợi trường.

## 9. Bảng tận dụng

| Thứ trong kho | Mức | Dùng vào đâu |
|---|---|---|
| Mô hình khuôn viên, `renders/` | Chuyển đổi | `bong_day_nha_*` làm lớp xa parallax; `mat_dung_*` làm nhịp cửa sổ. T3–T4 phải vẽ lại hành lang ngoài |
| Vị trí, tên nơi (`map.json`, `campus.layout.json`) | Chuyển đổi | Bản đồ khu, thứ tự khu |
| 10 phòng mẫu (`models/rooms`) | Chuyển đổi | Danh sách đồ và cách bày: lớp, giảng đường, thí nghiệm, thư viện, phòng máy |
| Bảng màu trong `campus.layout.json` | Chuyển đổi | Tường `#E9C977`, chân `#9C4A3C`, mái `#A85343`, mái xám `#8C9590`. Phải ép tối cho cảnh đêm rồi thêm tên vào `palette.json` |
| Vân bề mặt (`surfaces.ts`) | Tham khảo | Công thức vân ngói, gạch, vữa; là shader GLSL, phải viết lại cho canvas |
| Âm tổng hợp (`audio.ts`, `ending-score.ts`) | Tham khảo | Công thức chuông, tiếng gió, va chạm. Game đã có âm thủ tục riêng |
| Luật câu đố (`puzzles/logic`) | Tham khảo | Tia sáng qua ma trận hợp trùm Đại số; giới hạn và chuỗi hợp Giải tích. Chưa chạy hay kiểm lại đáp án |
| 15 kỷ vật ẩn, 19 lời dưới chân đèn | Tham khảo | Ý cho Easter egg: vịt cao su phòng máy, mèo ngủ ở sảnh T5, trà đá căng tin. Đều là hư cấu |
| Dữ kiện lịch sử (1956, 1995) | Đã có | Tệp `01_du_kien_lich_su_va_truong.md` có nguồn tốt hơn |
| Cốt truyện, NPC | Không dùng | Có nhân vật tên An, Hà, Linh, dễ lẫn với PARADOX |

Không thấy tư liệu có nguồn về CLB HAMIC ngoài tên và tên ban. Hồ sơ soát nội dung của kho vẫn để trống các ô chờ CLB duyệt.

### Bên thứ ba trong kho (không chép)

| Thứ | Gốc và quyền |
|---|---|
| 5 bản nhạc nền | Tải từ YouTube của NCS (`music.json` ghi `license: NCS`). Hồ sơ soát của kho lại ghi "CC0, OpenGameArt": **hai chỗ mâu thuẫn**, chủ kho nên sửa |
| Giọng đọc trailer | ElevenLabs, giọng "Phan Hưng"; quyền tùy gói tài khoản |
| Trailer và video có nhạc hoặc giọng trên | Theo hai dòng trên |
| Logo HUS, HAMIC, Đoàn, Hội, Khoa; ảnh áo đồng phục | Của từng đơn vị. Luật dự án cấm đưa vào hình |
| Sơ đồ, ảnh của HUS và USSH | Của hai trường, chưa thấy giấy phép dùng lại |
| Ảnh chụp Google Maps | Google và bên cấp ảnh |
| Bìa giáo trình Giải tích Bách khoa, ảnh đá UET | Chưa rõ quyền |
| Bộ skill `.agents`, `.claude`, `.aider-desk` | Có giấy phép riêng; bộ gamedev là Apache-2.0 |
| Be Vietnam Pro, KaTeX, three.js | Gói npm có giấy phép riêng, không chép |

## 10. Mục đề nghị cho sổ "Chưa chắc chắn"

Chưa tự chép vào sổ. Số là số tạm. Mục đầu nên gộp với U17 và U68 (số tạm ở tệp 06).

> ### U69 (số tạm) · Vẽ khu chơi gợi theo mặt bằng trường thật
>
> - **Câu hỏi:** Trường có đồng ý cho dựng khu có đánh nhau gợi theo T1–T5 không? Có nơi nào không nên vẽ không?
> - **Vì sao quan trọng:** Lối thoát, phòng máy và phòng thí nghiệm là chuyện an toàn. Người học sẽ nhận ra nơi này.
> - **Đang giả định:** Chỉ mượn thứ tự và bóng nhà. Không số phòng, không tên phòng ban, không biển, không logo.
> - **Bằng chứng:** Sơ đồ chỉ dẫn và ảnh do trường công bố. Công bố không có nghĩa là cho dùng lại.
> - **Ai trả lời được:** nhà trường, CLB HAMIC
> - **Việc cần làm để đóng:** Gửi sơ đồ đã chỉnh ở mục 7, hỏi hai câu trên.
> - **Trạng thái:** Mở

> ### U70 (số tạm) · Vài chỗ của khuôn viên chưa xác nhận
>
> - **Câu hỏi:** T1 và T2 có cầu nối không, ở tầng nào? Các tầng trên của T1, T5, T4 có thông nhau không? Dải bên trái sân nay là căng tin hay vườn? T5 có mấy tầng? T3–T4 có từ năm nào?
> - **Vì sao quan trọng:** Quyết định chỗ nào ghi là "mượn thật", chỗ nào là hư cấu, và có được gọi tên nhà trong cảnh 1993–1995 không.
> - **Đang giả định:** Có cầu ở tầng 2, vòng hành lang thông nhau; cả hai được coi là phần game tự chỉnh.
> - **Bằng chứng:** Mô hình tham khảo có cầu; sơ đồ trường không vẽ; hai bản sơ đồ khác nhau ở chỗ căng tin.
> - **Ai trả lời được:** người ra đề, sinh viên đang học ở 334
> - **Việc cần làm để đóng:** Đi một vòng, ghi lại năm câu trả lời.
> - **Trạng thái:** Mở

> ### U71 (số tạm) · Tài sản bên thứ ba trong webgame-hamic
>
> - **Câu hỏi:** Có cần dùng nhạc, giọng đọc hay logo nào từ kho đó không?
> - **Vì sao quan trọng:** Người ra đề cho phép dùng phần mình làm, nhưng không thể cho phép thay NCS, ElevenLabs, trường hay CLB.
> - **Đang giả định:** Không dùng thứ nào trong nhóm này.
> - **Bằng chứng:** `music.json` ghi NCS; hồ sơ soát của kho ghi CC0.
> - **Ai trả lời được:** người ra đề, CLB HAMIC
> - **Việc cần làm để đóng:** Xác nhận "không dùng", hoặc nêu thứ cần dùng để tra điều khoản.
> - **Trạng thái:** Mở
