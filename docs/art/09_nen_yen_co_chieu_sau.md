# Nền yên mà có chiều sâu

Áp dụng cho `assets/gfx/shapes/bg/**` và `tile/**`, sinh bởi `tools/gfx/tiles/calm.mjs`. L* là độ sáng CIELAB, 0 đen, 100 trắng. "Một bậc" = 10 L*.

| # | Luật | Số đo |
|---|---|---|
| 1 | **Mỗi lớp một dải sáng.** Nền giữ phần sáng, vật chơi được giữ phần tối. | Trung vị L*: far 74–86, mid 67–77, near 68–72, gạch 47. Đấu sĩ và quái trung bình 40–68 |
| 2 | **Quái cách nền chừng hai bậc.** | Trung vị nền sau người (y 140–236): 74–86; trung bình quái 42–56. Cặp sát nhất 18. **Đấu sĩ chưa đạt**: trung bình 55–68, có chỗ chỉ cách nền 6; họ tách nền nhờ viền mực và màu đậm |
| 3 | **Xa thì nhạt và ngả màu trời.** Lá ở far L* 75, lá ở near L* 65; bóng của cây xa ngả xanh. | far sáng hơn near ít nhất 5 L* |
| 4 | **Ba sắc cho một khối, một hướng nắng** từ trên trái xuống phải: mặt chính, mặt sáng, mặt khuất. | Sáng +4 đến +8, khuất −7 đến −10. Mặt khuất đổi cả tông, không chỉ tối đi |
| 5 | **Bóng là mảng to**: má cửa, lòng vòm, dưới trần, nửa tường khuất nắng. | Không bóng lấm tấm; không bán trong suốt |
| 6 | **Bản sắc nằm ở hình dáng**: vòm, cửa chớp mở, lan can, mái ngói, gạch bông; bàng tán tầng, phượng tán dù, sấu tán đặc. | Bôi một màu vẫn gọi được tên |
| 7 | **Ít vật.** | ≤ 8 vật lớn mỗi màn, trong đó mid 2–3, near 0–2 |
| 8 | **Hoa văn thì gần như cùng sắc.** Nan chớp, gạch bông, con tiện. | Chênh ≤ 8 L*, nét ≥ 2 px, không viền mực |
| 9 | **Đậm đà để dành cho vật chơi được.** | Độ rực C* của tường, sàn, đồ nền ≤ 37 (đo trên bảng màu). Viền mực và mép trắng chỉ có ở bục, đồ, người |
| 10 | **Một mặt trời.** Lớp far vẽ đúng một bản theo chiều dọc; phần hở kéo dài hàng trên cùng. | `farCuts`, có test |

**Chữ trên cảnh.** Mọi chữ nổi dùng chung tấm `--hud-plate`; chữ đạt ≥ 4,5:1 trên nền trắng nhất và nền đêm (`tests/gfx/hud-plate.test.ts`).

**Cửa sổ đêm** (HAMIC) là ngoại lệ duy nhất của luật 1: trời L* 31, chỉ trong khung cửa, để trăng và quái cùng nổi.

**Trạng thái phòng.** `far_<trạng thái>` thay `far` khi `content/art/lighting.json` gán phòng vào trạng thái ấy. Đang có `hamic/far_dawn`, `signal/far_dawn`.

**Đêm sáng ấm (đã vẽ, CHƯA bật).** `far_night`, `mid_night`, `near_night` của `t1`, `t5`, `signal`, `archive`, `cache`: đúng hình ban ngày, tô bằng dải `c.bg.eve.*`, thêm trăng tròn, ô cửa sáng và đèn vách. Bản này theo dải sáng riêng thay cho luật 1: trung vị L* sau người 55–70, trời chàm 58–73. Theme không có bản đêm thì giữ bản ngày; phòng đã gán `dawn` vẫn là `dawn`.
Bật mọi phòng bằng một dòng, trong `mood()` của `src/render/light.ts`: thêm `?? 'night'` vào cuối biểu thức `lightOf(...).id.split('.')[1]`. Xem trước mà không cần bật: `npx tsx tools/gfx/night.mts` ra `docs/art/maps/bg_night.png`.

**Hai sân trùm.** `gt` là sân thượng nối hai nhà học (mái vòm và lan can theo một parabol, khe lấy sáng dài ngắn như tổng Riemann, đài quan sát). `ds` là giếng trời triển lãm (vách kính lưới ô đều, nắng qua lưới in thành ô xiên trên sàn).

## Nguồn

Các con số là của dự án, đo trên hình thật; nguồn chỉ cho nguyên tắc.

- Luật 1, 9: nền chỉ dùng hai sắc sáng, khối đứng được dùng sắc tối, vật tương tác có viền: [GB Studio Central](https://gbstudiocentral.com/?p=2101).
- Luật 1, 2 và phép thử xám: tách nền, mặt đứng, nhân vật theo độ sáng; nhiều tương phản quá cũng rối: [Game Developer](https://gamedeveloper.com/design/how-to-reduce-visual-confusion-in-your-game).
- Luật 3, 4: lớp xa sáng hơn, nhạt hơn, ngả màu trời, ít chi tiết hơn: [SLYNYRD, Pixelblog 62](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds).
- Luật 8: màu trong nền tan vào nhau, nền và khối va chạm tương phản mạnh: [Dead Cells, Game Developer](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-).
- Luật 6: mái ngói, kiến trúc Đông Dương của tòa nhà Đại học Tổng hợp cũ: [Nhân Dân](https://nhandan.vn/cong-trinh-co-kien-truc-dong-duong-dau-tien-o-ha-noi-post842416.html). Vòm, cửa chớp, cây sân trường lấy theo yêu cầu của chủ dự án, không có nguồn xác nhận cho tòa nhà cụ thể.
