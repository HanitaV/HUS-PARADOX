# Spike: Canvas 2D hay Phaser 4.3.0

Đo ngày 24/12/2026. Mã ở `spikes/phaser4/`, số thô đã tổng hợp ở `spikes/phaser4/results.json`, ảnh ở `spikes/phaser4/shots/`.

## 1. Kết luận

**Giữ Canvas 2D, nhưng sửa cách vẽ thực thể trong `src/render/world.ts` trước khi thêm nhiều quái.** Chưa có lý do hiệu năng để chuyển sang Phaser 4.

- Renderer hiện tại chạy ổn ở cảnh thật: trận trùm nặng nhất đo được (trung bình 15, cao nhất 20 thực thể) mất 1,4–2,1 ms mỗi lần vẽ.
- Ở mức ×10 (khoảng 150 thực thể), nó tụt còn khoảng 21–23 khung/giây, trong khi Phaser giữ khoảng 160.
- Nguyên nhân không phải Canvas 2D. Bản Canvas 2D vẽ đúng cảnh khối của Phaser cũng giữ khoảng 160 khung/giây ở ×10.
- Phaser thêm khoảng **408 KB gzip** (1,55 MB thô), khoảng 4,5 MB heap sau GC, và khởi động chậm hơn.

Điều kiện đảo quyết định nằm ở mục 7.

## 2. Ba biến thể

| Tên | Là gì | Dùng để trả lời |
|---|---|---|
| `canvas` | `CanvasWorldRenderer` của dự án, nguyên trạng, hình nhân vật chi tiết | Hiện nay tốn bao nhiêu |
| `phaser` | `PhaserWorldRenderer`, cùng interface `WorldRenderer`, thực thể hình khối | Phaser tốn bao nhiêu |
| `blocks` | Canvas 2D vẽ **đúng danh sách hình** của `phaser` | Tách phần do engine khỏi phần do hình vẽ |

**Không được so thẳng `canvas` với `phaser` để kết luận về engine**, vì hai bên vẽ hình khác nhau. So engine phải dùng `blocks` với `phaser`.

Cả ba dùng sim thật, cùng seed, cùng bot. Cảnh:

- **duel**: AI đấu AI ở `arena.t1_san_thuong`, 3600 tick.
- **boss**: `room.c2.xs_cuoi` (Xác suất thống kê, tier final) do `makeStoryBot` chơi, 3600 tick. Trận đầu xong sớm nên chạy tiếp trận seed kế. Trung bình 15,2 thực thể và 1,5 vùng báo; cao nhất 20 và 8.
- **boss ×10**: nhân snapshot ở lớp vẽ, sim không đổi. Trung bình 152 thực thể và 15 vùng báo; cao nhất 200 và 80.

## 3. Điều kiện đo

| | |
|---|---|
| Máy | AMD Ryzen 7 5800H (16 luồng), 15,4 GB RAM, Windows 11 Home 10.0.26300 |
| Trình duyệt | Chromium 161.0.8219.4 của Playwright, khung nhìn 1440×810, DPR 1 |
| Headed | NVIDIA RTX 3060 Laptop qua ANGLE D3D11; Canvas 2D và WebGL đều tăng tốc phần cứng; màn hình 165 Hz |
| Headless | **SwiftShader** (WebGL phần mềm), Canvas 2D cũng chạy phần mềm, 60 Hz |
| Đồng hồ | Trang cách ly nguồn (`crossOriginIsolated`) để `performance.now` mịn hơn |

Ba điều làm giảm độ tin cậy:

1. **Máy không rảnh.** Tiến trình khác chạy song song; CPU toàn máy bận 63–100% trong các lượt headed 60 giây. Số tuyệt đối vì thế nhiều khả năng cao hơn máy rảnh, và đuôi p99/tối đa nhiễu. Hai lượt headed chạy theo thứ tự đảo nhau để lộ độ dao động.
2. **Số headless không đại diện máy thật**, cho cả WebGL lẫn Canvas.
3. **`src/` được người khác sửa trong lúc đo.** Mỗi bảng dùng một bản build chung cho cả ba biến thể nên so trong bảng là hợp lệ. Mục 4.1–4.2 dùng bản build đầu, mục 4.3 bản thứ hai, kích thước và ảnh bản cuối. Bản cuối còn đổi lớp vẽ của vùng `zone` trong cảnh khối; chưa đo lại thời gian sau thay đổi đó.

## 4. Số đo

### 4.1 Headed, 60 giây thời gian thật

Hai số là hai lượt. Thống kê bỏ 60 khung đầu; mỗi lượt có 8286–9801 khung, riêng `canvas` boss ×10 chỉ có 1293 và 1194 khung vì quá chậm (dưới mức 3000 yêu cầu).

"Vẽ" là `performance.now` quanh `draw()`. Với Phaser, `draw()` gọi luôn `game.step()` nên gồm cả gửi lệnh WebGL. Việc GPU làm sau đó **không** nằm trong số này; cột "khoảng cách khung" mới cho thấy.

| Cảnh | Biến thể | Vẽ TB (ms) | p95 | p99 | Tối đa | Khoảng cách khung TB (ms) | Khung vẽ > 16,7 ms | Khoảng cách > 16,7 ms |
|---|---|---|---|---|---|---|---|---|
| duel | canvas | 0,69 / 1,03 | 1,00 / 2,49 | 1,57 / 5,17 | 8,1 / 13,5 | 6,10 / 6,10 | 0 / 0 | 6 / 7 |
| | blocks | 0,28 / 0,31 | 0,54 / 0,62 | 0,78 / 0,94 | 2,2 / 2,9 | 6,08 / 6,11 | 0 / 0 | 2 / 7 |
| | phaser | 0,46 / 0,55 | 0,80 / 0,82 | 1,42 / 1,54 | 180 / 180 | 6,09 / 6,15 | 4 / 4 | 5 / 6 |
| boss | canvas | 1,43 / 2,07 | 2,44 / 3,99 | 3,57 / 6,38 | 21,6 / 14,5 | 6,38 / 7,15 | 1 / 0 | 5 / 14 |
| | blocks | 0,38 / 0,45 | 0,66 / 0,98 | 1,02 / 2,36 | 3,7 / 10,1 | 6,08 / 6,13 | 0 / 0 | 4 / 12 |
| | phaser | 0,71 / 0,83 | 1,58 / 1,81 | 3,20 / 3,54 | 35,6 / 53,5 | 6,12 / 6,18 | 3 / 6 | 9 / 20 |
| boss ×10 | canvas | 12,0 / 12,1 | 17,5 / 17,5 | 20,6 / 20,8 | 29,9 / 25,8 | **44,3 / 47,6** | 88 / 91 | 1292 / 1194 (gần như mọi khung) |
| | blocks | 1,30 / 1,17 | 2,91 / 2,51 | 4,84 / 3,40 | 32,5 / 8,0 | 6,32 / 6,28 | 3 / 0 | 15 / 9 |
| | phaser | 1,50 / 1,66 | 3,84 / 4,21 | 6,02 / 7,07 | 54,6 / 82,5 | 6,20 / 6,38 | 6 / 10 | 12 / 32 |

- Với cùng hình, Phaser tốn thời gian JS mỗi lần vẽ hơn Canvas 2D ở cả ba cảnh.
- Phaser có vài khung giật 36–180 ms ở mọi lượt. Tôi đoán là biên dịch shader khi gặp loại hình mới, nhưng chưa truy vết.

### 4.2 Headless (SwiftShader, 60 Hz), một lượt, chỉ để tham khảo cho CI

| Cảnh | canvas TB / p99 (ms) | blocks TB / p99 | phaser TB / p99 |
|---|---|---|---|
| duel | 2,38 / 5,54 | 0,24 / 0,77 | 0,98 / 5,05 |
| boss | 12,3 / 19,4 | 0,47 / 2,00 | 0,92 / 5,49 |
| boss ×10 | 141,8 / 227,9 | 1,16 / 4,26 | 1,64 / 5,72 |

`canvas` boss ×10 chỉ có 661 khung và `canvas` boss có 2857 khung, dưới 3000. Hệ quả: khi máy không có GPU, renderer hiện tại đã sát ngân sách 16,7 ms ngay ở cảnh trùm thật.

### 4.3 Tắt vsync, tìm ngưỡng (headed)

Khoảng cách khung trung bình, gồm cả sim và áp lực GPU. Một lượt mỗi ô; 1440 khung cho ×1 và ×10, 540 khung cho ×30 và ×100.

| Mức nhân (thực thể / vùng báo TB) | canvas | blocks | phaser |
|---|---|---|---|
| ×1 (15 / 1,6) | 3,7 ms | 0,97 | 0,96 |
| ×10 (150 / 16) | 46,4 ms | 1,8 | 1,6 |
| ×30 (410 / 55) | 96,9 ms | 6,1 | 4,2 |
| ×100 (1366 / 184) | 395,8 ms | **22,5** | **12,5** |

Phaser chỉ thắng rõ Canvas 2D cùng hình từ khoảng ×30. Ở ×100, trung bình của Phaser dưới 16,7 ms nhưng p99 vẫn là 67 ms.

**Phần nào của renderer hiện tại tốn?** (boss ×10, 600 tick, tắt vsync, khoảng cách khung)

| | canvas | blocks | phaser |
|---|---|---|---|
| Tất cả | 28,8 ms | 2,9 | 2,0 |
| Chỉ thực thể | **28,3** | 1,6 | 1,1 |
| Chỉ vùng báo | 2,3 | 2,1 | 1,5 |

Gần như toàn bộ chi phí nằm ở thực thể. Theo mã, mỗi thực thể mỗi khung dùng hai bộ đệm 288×288, tô bóng bằng `source-in`, rồi vẽ chồng năm lần để tạo viền. `blocks` thì nướng hình một lần rồi `drawImage`.

### 4.4 Khởi động, bộ nhớ, kích thước

| | canvas | blocks | phaser |
|---|---|---|---|
| Tới khung đầu, headed (trung vị 10 lần) | 95 ms | 104 ms | **283 ms** |
| Tới khung đầu, headless (trung vị 10 lần) | 126 ms | 127 ms | 301 ms |
| Lần `draw()` đầu, tiến trình trình duyệt mới, headed (6 lần) | 13–62 ms | 8–93 ms | **389–607 ms** |
| Heap JS sau 60 giây, headed | 6–11 MB | 8–11 MB | 27–45 MB |
| Heap sau khi ép GC | 4,3–4,6 MB | 4,4–4,6 MB | 9,0–9,3 MB |
| JS sau `vite build`, thô | 798.004 B | 763.199 B | 2.311.941 B |
| JS, gzip mức 9 | 158.672 B | 147.918 B | **555.527 B** |
| JS, brotli | 128.981 B | 119.118 B | 445.130 B |

- Khởi động đo qua localhost, cache HTTP lạnh, trình duyệt đã nóng, nên **chưa gồm thời gian tải** thêm 0,4 MB. Dòng "lần `draw()` đầu" cho thấy lần mở đầu tiên thật sự tệ hơn; nhiều khả năng do cache shader còn trống.
- Gói đo gồm sim, toàn bộ `content/` và `locales/`, không gồm UI. Chênh lệch `phaser` trừ `blocks` là **407.609 B gzip, 1.548.742 B thô**.
- Heap không tính bộ nhớ GPU.

### 4.5 Tính tất định

**Đạt.** `sim.hash()` được ghi ở mỗi tick. Chuỗi 3600 hash giống hệt nhau giữa ba renderer, cả headed (165 Hz) lẫn headless (60 Hz), cả ×1 lẫn ×10. SHA-256 rút gọn của chuỗi: duel `af914628f7b8c4f4`, boss `fa68f1725e0590fc`.

### 4.6 Điểm ảnh

Ảnh 480×270 ở cùng tick. "Khác" là lệch hơn 2/255 ở ít nhất một kênh; "khác rõ" là lệch hơn 32/255.

| Tick | blocks ↔ phaser: khác / khác rõ | canvas ↔ phaser: khác / khác rõ |
|---|---|---|
| duel 900 | 0,70% / 0,06% | 2,04% / 1,51% |
| boss 560 (cột xác suất) | 0,27% / 0,03% | 6,29% / 5,55% |
| boss 1500 | 0,08% / 0,03% | 5,67% / 5,00% |
| boss 2260 | 0,28% / 0,11% | 7,61% / 5,83% |
| boss 2980 | 0,16% / 0,04% | 6,15% / 5,40% |

- `canvas ↔ phaser` khác nhiều vì hình nhân vật khác nhau, không phải lỗi điểm ảnh.
- `blocks ↔ phaser` chỉ lệch ở hình tròn và nét chéo: Canvas 2D khử răng cưa, Phaser với `pixelArt` + `hardEdges` thì không. Ở điểm này Phaser **đúng chất pixel art hơn**: duel 900 có 31 màu, so với 72 của `blocks` và 576 của `canvas`.
- Phóng nguyên lần: ở DPR 1; 1,25; 1,5 và 2 (Playwright giả lập), cả ba biến thể đều có **0%** khối điểm ảnh bị méo. Phaser đạt vì `resize()` tự tính hệ số theo điểm ảnh thật; xem bẫy số 3.

## 5. Công sức

Số dòng không trống:

| | Dòng |
|---|---|
| `phaser-renderer.ts` | 122 |
| `blocks-renderer.ts` | 78 |
| `block-scene.ts`, dùng chung cho hai bản trên | 310 |
| `src/render` hiện tại (world, actors, props, signals, backgrounds, palette) | 1296 |

Phaser không làm mã ngắn hơn ở cảnh này, vì hình vẫn do dự án tự vẽ. Chưa ghi giờ công. Nếu chuyển thật, phải nướng `actors.ts` và `props.ts` thành texture hoặc viết lại, và sửa cả `scene.ts` cùng các canvas trong UI.

## 6. Bẫy Phaser 4 đã gặp

1. **Khởi động bất đồng bộ.** `WorldRenderer` hiện được tạo đồng bộ trong `runBattle`; bản Phaser cần `await PhaserWorldRenderer.create()`.
2. **`postBoot` chạy trước `loop.start()`.** Gọi `game.loop.stop()` ngay trong `postBoot` sẽ vô hiệu. Phải đợi một microtask, rồi tự gọi `game.step(time, delta)`.
3. **`MAX_ZOOM` tính theo điểm ảnh CSS, không theo DPR** (đọc từ `ScaleManager.getMaxZoom`, chưa chụp ảnh lỗi). Ở DPR 1,25 nó sẽ cho hệ số lẻ. Spike dùng `Scale.NONE` và `setZoom(floor(raw) / dpr)`.
4. **`Graphics` không có nét đứt và không có clip như Canvas 2D.** Phải tự chia đoạn và tự cắt họa tiết theo vùng.
5. **Mỗi `Graphics` là một lớp.** Muốn xen hình vector giữa các sprite phải tách nhiều `Graphics`. Lỗi thứ tự lớp này làm hai bản lệch nhau ở vòng đầu, đã sửa.
6. **`game.destroy()` chỉ chạy ở bước kế tiếp.** Khi đã tắt vòng lặp, phải tự gọi thêm một `game.step()`.
7. `hardEdges: true` được đặt tường minh cho `Graphics` để hình SDF không có viền mờ.

## 7. Khi nào đảo quyết định

Chuyển sang Phaser 4 nếu có **ít nhất một** điều sau:

| Điều kiện | Ngưỡng | Cơ sở |
|---|---|---|
| Số thực thể cùng lúc | Thường xuyên trên khoảng **400** thực thể kèm khoảng 50 vùng báo | Đo: Phaser nhanh hơn `blocks` khoảng 1,5 lần ở ×30, 1,8 lần ở ×100. Dưới mức này Canvas 2D nướng sẵn là đủ |
| Shader, ánh sáng động, normal map, hậu kỳ toàn màn hình | Mỹ thuật chốt là **bắt buộc** | Chưa đo. Đây là lý do mạnh nhất vì Canvas 2D không có shader |
| Tilemap lớn, nhiều lớp, hạt dày | Có thiết kế cụ thể và Canvas vượt 16,7 ms p95 trên máy đích | Chưa đo |
| Sau khi nướng sprite, Canvas vẫn chậm | p95 khoảng cách khung > 16,7 ms ở cảnh nặng nhất trên máy đích 60 Hz | Cần đo sau khi sửa |

Đổi lại phải chấp nhận khoảng 408 KB gzip và khởi động chậm hơn. Nếu lý do chỉ là tốc độ, nên đo PixiJS trước, như `02_ky_thuat_va_cong_cu.md` §1.3 đã đề xuất.

**Việc nên làm trước với Canvas 2D** (thuộc `src/render`, ngoài phạm vi spike): lưu sẵn hình thực thể kèm viền theo (nhân vật, dáng, nấc hoạt cảnh), hoặc ít nhất thu bộ đệm 288×288 về sát kích thước thực thể. Hướng này được `blocks` ủng hộ, nhưng **chưa thử với hình nhân vật thật**: hoạt cảnh theo từng tick có thể làm bộ nhớ đệm phình to. Trước khi sửa, nên giữ dưới khoảng 40 thực thể vẽ cùng lúc. Con số 40 là suy từ khoảng 0,3–0,4 ms mỗi thực thể trên máy này, không phải phép đo trực tiếp; máy yếu hơn sẽ thấp hơn.

## 8. Chưa đo

| Phép đo | Lý do |
|---|---|
| Máy rảnh, máy yếu, GPU tích hợp, điện thoại, Firefox, Safari | Chỉ có một máy và máy đang chạy việc khác |
| Thời gian GPU riêng, bộ nhớ GPU | Không dùng bộ đếm GPU; chỉ thấy gián tiếp qua khoảng cách khung |
| Độ trễ phím → hình | Cần quay 240 fps |
| Heap sau 10 phút, sau 20 lần đổi phòng; rò rỉ khi `destroy()` | Mỗi lượt chỉ chạy một phòng trong 60 giây |
| Khởi động qua mạng thật | Chỉ đo localhost |
| Phaser với hình nhân vật thật, atlas, ánh sáng, tilemap, hạt | Spike chỉ vẽ hình khối |
| PixiJS | Ngoài phạm vi, không thêm dependency |

## 9. Chạy lại

```
node spikes/phaser4/measure.mjs                 # tất cả; các lượt 60 giây chiếm phần lớn thời gian
node spikes/phaser4/measure.mjs size,shots      # từng phần: size env boot run free split shots
npx vite -c spikes/phaser4/vite.config.ts       # xem tay, cổng 5199
```

Trang xem tay: `/spikes/phaser4/index.html?renderer=phaser|canvas|blocks&scene=duel|boss&copies=10`.

Các phần đo dùng bản build trong `node_modules/.spike-phaser4/`, nên phải chạy `size` ít nhất một lần trước và chạy lại sau mỗi lần sửa mã. Đóng ứng dụng khác, và giữ cửa sổ Chromium mở khi đo headed.
