# Tự kiểm

Ngày chạy: 24/12/2026. Chạy lại từ gốc repo:

```text
node docs/art/gen/build.mjs            # sinh lại, GHI ĐÈ assets/
node docs/art/gen/check.mjs            # kiểm tệp và số đo
node docs/art/gen/render.mjs <thư mục> # mở bằng Chromium của Playwright, xuất ảnh 2×
```

## Kết luận

| Việc | Kết quả |
|---|---|
| Mở tệp | Chromium 161.0.8219.4: mở được 62, hỏng 0. Mọi SVG qua DOMParser, không có `<text>`; mọi PNG đúng chữ ký, CRC và kích thước trong manifest |
| Alpha, lưới, 24 màu, tọa độ nguyên | Đạt, 0 lỗi cứng |
| Tín hiệu ở thang xám | 28/28 cặp khác hình; cặp gần nhất lệch 38% số điểm ảnh |
| Chân | Pivot không nhảy. Vẫn trượt 0,2–1,4 px mỗi khung ở tốc độ tối đa |
| Trong engine | **Chưa thử.** Renderer chưa có khi kiểm |
| Người khác xem | **Chưa.** Chưa thử với người chơi, chưa thử với người mù màu |

## Điều chưa đạt hoặc cần biết

1. **Màu thấp tương phản.** `amber` và `redL` dưới 3:1 trên mọi tường; Quang chỉ 2,80 trên chân tường. Chúng dựa vào viền `ink`. Renderer không được vẽ vùng nguy hiểm chỉ bằng `redL` mà thiếu viền `red` hoặc `ink`.
2. **Độ xám của An và Sơn bằng nhau (92).** Khi mất màu, phân biệt hai người hoàn toàn nhờ bề ngang, mũ và khiên. Silhouette idle của các cặp còn trùng 0,68–0,78, nên cần người lạ thử.
3. **Viền mực chìm ở vài chỗ của dải người chơi.** Phòng HAMIC thấp nhất 1,00 (kệ, ghế `ink`), chấp nhận vì là phòng không chiến đấu. Hành lang thấp nhất 1,51 ở phần khung cửa và gờ.
4. **Tầm đòn Quang và Sơn.** Hình ngắn hơn box 4 px (Quang) và 7 px (Sơn) vì chạm nửa khung 32 px. Cần sprite vệt đòn riêng. Số đo ở mục 4 bên dưới.
5. **Run chỉ có 4 khung** và chạy ở 15 khung hình mỗi giây (Sơn 12) để khớp bước, nên trông gấp. Bản phát hành cần 8 khung.
6. **Mục 5 (ghép ngang)** có 43–44 điểm khác giữa cột cuối và cột đầu vì mép ô gạch rơi đúng đó. Đã xem ảnh ghép hai nền: không thấy đường nối.
7. IoU là số tham khảo. Ngưỡng 15% điểm ảnh lệch dùng cho lỗi cứng do người dựng tự đặt, không phải chuẩn.

## Đã nhìn bằng ảnh render

Người dựng (Claude) đã mở ảnh phóng 2×–4× của: ba hướng và bản xám; toàn bộ khung của bốn đấu sĩ, ba quái và trùm; ba nền; tám tín hiệu; HUD; cả 37 wireframe và sơ đồ; storyboard; một ảnh đông nhân vật ở thang xám.

Lỗi thấy được và đã sửa: khung 48 px cắt vũ khí của An và Quang; trùm bản đầu trông như chồng đá nên vẽ lại; lòng vòm cầu thang nuốt viền nhân vật; bậc thang lòi dưới sàn; giáo của trùm chạm mép khung; khiên Sơn ngắn hơn tầm đòn 16 px; cử chỉ ngón tay ở storyboard khung 5; góc đánh dấu lệch ở cầu giới hạn; màu đỏ dùng sai cho phích nước và đèn máy thu.

Đây là một mô hình tự xem hình của mình. Nó không thay cho mắt người.

## Đầu ra nguyên văn của `check.mjs`

### 1. Tệp
PNG 20, SVG 42, chờ vẽ 32. Số màu: H1 24, H2 18, H3 10 (trong tệp mockup: 18/17/10)

### 2. Tương phản WCAG (màu với màu)
| Màu | tường paper2 | chân tường paper3 | sáng paper1 | tường 1993 | tường 1995 |
|---|---|---|---|---|---|
| ink | 12.75 | 10.89 | 15.00 | 12.21 | 12.54 |
| an | 5.18 | 4.43 | 6.10 | 4.96 | 5.10 |
| quang | 3.27 | 2.80 | 3.85 | 3.13 | 3.22 |
| linh | 4.13 | 3.53 | 4.86 | 3.95 | 4.06 |
| son | 5.20 | 4.45 | 6.12 | 4.98 | 5.12 |
| red | 4.62 | 3.95 | 5.44 | 4.42 | 4.54 |
| redL | 1.78 | 1.53 | 2.10 | 1.71 | 1.76 |
| cyan | 4.39 | 3.75 | 5.16 | 4.20 | 4.31 |
| amber | 1.76 | 1.50 | 2.07 | 1.68 | 1.73 |
| mist | 2.34 | 2.00 | 2.75 | 2.24 | 2.30 |

| H2: màu / nền board1 | tỉ lệ | H3: màu / giấy stock | tỉ lệ |
|---|---|---|---|
| chalk1 | 12.12 | black | 15.48 |
| an | 4.96 | blue | 7.10 |
| quang | 6.39 | pink | 3.19 |
| warn | 4.45 | pink2 | 1.46 |
| safe | 8.89 | yellow | 1.34 |

Dải người chơi đứng (y 190..223), tỉ lệ điểm nền mà viền ink đạt ≥ 3:1 / ≥ 4,5:1, và thấp nhất:
- bg.t1_hanh_lang: 96.4% / 96.4%, thấp nhất 1.51
- bg.t1_hanh_lang_1995: 93.5% / 79.0%, thấp nhất 1.51
- bg.hamic: 85.5% / 78.5%, thấp nhất 1.00

### 3. Tín hiệu ở thang xám, trên nền paper2
28 cặp. IoU silhouette cao nhất (giống nhất): sig.unblockable–sig.parryable 0.65; sig.unblockable–sig.zone 0.61; sig.strike–sig.unblockable 0.56
Tỉ lệ điểm ảnh lệch ≥ 48/255 mức xám, thấp nhất: sig.strike–sig.certain 38%; sig.parryable–sig.probable 39%; sig.probable–sig.objective 43%
Silhouette đấu sĩ, khung idle 0 (IoU): an–quang 0.71; an–linh 0.72; an–son 0.70; quang–linh 0.74; quang–son 0.78; linh–son 0.68
Idle so với startup (IoU, thấp = dễ thấy sắp ra đòn): an 0.58; quang 0.66; linh 0.64; son 0.69
Độ xám màu áo: an 92, quang 123, linh 107, son 92

### 4. Chân và tỉ lệ
| Nhân vật | hàng thấp nhất 4 khung run | chân trụ dịch mỗi khung (px) | quãng chạy mỗi khung (px) | trượt | cao idle / AABB | % cao màn hình |
|---|---|---|---|---|---|---|
| an | 47,47,47,47 | 9, 9 | 10.4 (4 tick) | 1.4, 1.4 | 31 / 30 | 11.5 |
| quang | 47,47,47,47 | 9, 9 | 9.2 (4 tick) | 0.2, 0.2 | 32 / 31 | 11.9 |
| linh | 47,47,47,47 | 9, 9 | 9.6 (4 tick) | 0.6, 0.6 | 30 / 29 | 11.1 |
| son | 47,47,47,47 | 11, 11 | 9.8 (5 tick) | -1.3, -1.3 | 32 / 32 | 11.9 |
Tầm khung active / tầm box (px trước pivot): an 31 / 30; quang 31 / 35; linh 23 / đạn, không có box; son 30 / 37

### 5. Ghép ngang
bg.t1_hanh_lang: cột 479→0 khác 43/270 điểm; trung bình hai cột kề 20.5
bg.t1_hanh_lang_1995: cột 479→0 khác 44/270 điểm; trung bình hai cột kề 24.1

### 6. Khung có điểm chạm mép (nguy cơ bị cắt): không

Lỗi cứng: 0
