# Prompt bàn giao mỹ thuật cho GPT Astra

> **Trạng thái: đã soạn, CHƯA gửi cho ai.** Các ô `[ĐIỀN: …]` do điều phối điền từ lần chạy mới nhất. Chưa điền xong thì chưa gửi.

~~~text
Bạn tiếp nhận HUS: PARADOX tại phiên bản [ĐIỀN: phiên bản build và mã commit], trạng thái test [ĐIỀN: kết quả typecheck/test/check:content/check:strings lần chạy mới nhất], cách chạy [ĐIỀN: lệnh cài và chạy, địa chỉ mở].

BỐI CẢNH
Game hành động 2D đi cảnh ngang trên trình duyệt. Pixel art ở 480×270 nội bộ, phóng nguyên lần, không làm mượt. Nhân vật và sự kiện hư cấu. CLB Toán Tin HAMIC bảo trợ dự án.

CLAUDE ĐÃ LÀM (dựng bằng mã, không dùng công cụ sinh ảnh)
- Ba hướng mỹ thuật và mockup cùng một cảnh. Đã chọn hướng 1 "Giấy can dưới đèn tuýp".
- Placeholder dùng được: bốn đấu sĩ (mỗi người 15 khung), ba quái, trùm Giải tích (8 khung), ba nền, khung HUD, tám tín hiệu.
- Wireframe UI, sơ đồ khối môi trường, storyboard sáu khung.
- Script kiểm tệp, tương phản, lưới khung, trượt chân. Kết quả thật ở docs/art/06_tu_kiem.md.

HÃY HOÀN THÀNH, vì Claude không có công cụ vẽ chất lượng phát hành và chưa có người chơi nào xem hình
Sprite, nền và chân dung chất lượng phát hành cho danh sách bên dưới. Không viết lại lõi, không đổi hợp đồng dữ liệu, không đổi asset ID, không sửa tệp ngoài assets/.

ĐỌC TRƯỚC
docs/art/01, 02, 03, 04, 06; assets/manifest.json; assets/palette_huong_1.json; các PNG/SVG trong danh sách gửi kèm; ảnh gameplay [ĐIỀN: tệp ảnh chụp từ build, hoặc "chưa có"].
API: renderer đọc EntityView.state trong src/contract/sim.ts ('idle', 'run', 'jump', 'fall', 'dodge', 'guard', 'hitstun', 'ko', 'move:<moveId>:<startup|active|recovery>').

VIỆC ĐẦU TIÊN
Trả lời: trong phiên này bạn có tạo được tệp PNG đúng từng điểm ảnh và tự mở lại để kiểm không? Nếu không, nói rõ và chỉ giao mô tả, ghi là mô tả.

PALETTE (24 màu, không thêm)
ink #17202E, ink2 #2F3E55, slate #55677F, mist #8597A8, haze #AFBEC6, paper3 #C9D5D6, paper2 #DCE5E2, paper1 #F3F6EF, night #243B5A, skin #E3A77C, skin2 #A9674A, an #1F55C4, anL #86AAEE, quang #CF5614, quangL #F5B26B, linh #0B7A5E, linhL #7FD1B0, son #7443AC, sonL #C3A6E6, red #C4183A, redL #F0909A, amber #E3A008, cyan #0A6F96, wood #8A6A3F.
Năm 1993 thay haze #C0AF8A, paper3 #D8C9A2, paper2 #E9DEBE, paper1 #FAF5E1, night #4A4036.
Năm 1995 thay haze #C4ADB0, paper3 #DCC6C2, paper2 #EFDED5, paper1 #FFF4E6, night #A8566A.
red và redL chỉ cho nguy hiểm và PARADOX. Ngoại lệ: con dấu ở kết A2, dấu chi phí của vật nguyền rủa.

QUY ƯỚC CHUNG
- Camera ngang, trực diện, không phối cảnh. Mặt sàn y = 224. HUD chiếm y 0–48.
- PNG RGBA 8 bit, alpha chỉ 0 hoặc 255. Viền ink 1 px bao kín nhân vật. Nhìn phải; engine lật ngang.
- Lưới khít, không khoảng cách. Tách riêng nền, sprite, chữ. KHÔNG vẽ chữ, số, logo.
- Chì đứt mist 1 px = suy diễn. Mực liền ink = chứng cứ.

ĐỢT 1 — LÀM TRƯỚC, DỪNG CHỜ DUYỆT SAU MỤC 1
1. final.an — khung 64×48, pivot (32,48), AABB 14×30. 65 khung: idle 4, run 8, jump 3, fall 2, đòn 5+5+7, kỹ năng 8+8, né 4, đỡ 2, đỡ đúng lúc 2, trúng 2, ko 5. Biểu cảm: vội, lảng mắt. Giữ kẹp tóc ngoặc, balô, thước dấu ngoặc.
2. final.quang (AABB 15×31), final.linh (14×29), final.son (18×32) — cùng khung, pivot, số khung. Giữ băng trán và quả nặng; kính, áo choàng và bình; mũ vành, khiên tinh thể.
3. final.boss.gt — khung 128×80, pivot (64,80), AABB 34×52. Hai pha: idle 4, đi 4, báo tiếp tuyến 3, đâm 3, thu 3, chuyển pha 6, idle pha hai 4, vùng mực 4, trúng 2, thua 6. Không mặt người. Chấm giới hạn không bao giờ chạm dải giấy.
4. final.bg.t1 — ba lớp 480×270 lặp ngang: xa, tường, cận cảnh. Ba mốc giữ tọa độ: cửa đôi x 49–115, đồng hồ tâm (250,72), vòm cầu thang x 300–372.

ĐỢT 2 — CHỈ KHI ĐỢT 1 ĐÃ VÀO BUILD
spr.minh, spr.vy, spr.duong, spr.lam, spr.phong; spr.npc.thu, kien, ngu, tin, yen, duy, mai, chi, nhi, khoi, moc, loc, mien; spr.enemy.hang_phu, spr.enemy.mau_lap, spr.mini.tiep_tuyen, spr.mini.khu_gauss, spr.mini.thien_lech, spr.boss.ds, spr.boss.xs. Theo docs/art/02.
prop.ha_seat: ghế trống và dây mic. KHÔNG vẽ Hà, không bóng mờ, không gợi mất tích.
Sáu khung storyboard: vẽ lại theo docs/art/04, giữ nguyên thứ tự hành động và chỗ trả điều khiển.

NGHIỆM THU
- docs/art/gen/check.mjs chạy trên manifest đã cập nhật, 0 lỗi cứng.
- Không quá 24 màu. Viền ink bao kín. Bàn chân trụ nằm đúng hàng cuối của khung.
- Run của An: tổng quãng lùi của chân trụ lệch không quá 1 px mỗi khung so với 2,6 px mỗi tick.
- Khung startup khác idle ngay ở silhouette. Khung active vươn đúng tầm hits[].box của chiêu trong content/combat/moves.json. Tầm đòn thường của Quang (35 px) và Sơn (37 px) vượt nửa khung 32 px: vẽ phần vượt thành sprite vệt đòn riêng, không cắt và không đổi cỡ khung.
- Nhìn ở 480×270 phóng 2× và ở thang xám vẫn nhận ra bốn đấu sĩ và tám tín hiệu.
- Đặt vào build, chụp một cảnh hai đấu sĩ, ba quái và một vùng nguy hiểm.
- Không sao chép tạo hình thương hiệu. Không giống người có thật. Không vật hiện đại trong cảnh 1993/1995.

TRẢ VỀ
Tệp PNG, manifest cập nhật (giữ mọi trường, ghi công cụ đã dùng và điều khoản quyền sử dụng), hướng dẫn tích hợp, kết quả đã thử thật, điều chưa chắc. Phân biệt rõ phần đã vẽ với phần còn là mô tả.
~~~

## Tệp gửi kèm

- `docs/art/01_ba_huong_my_thuat.md`, `02_character_sheets.md`, `03_moi_truong_va_ui.md`, `04_storyboard_mep_giay.md`, `06_tu_kiem.md`
- `docs/art/gen/*.mjs`
- `assets/manifest.json`, `assets/palette_huong_1.json`
- `assets/sprites/*.png`, `assets/bg/*.png`, `assets/ui/hud_frame.png`, `assets/signals/*.png`
- `assets/mockups/huong_1.svg`, `huong_chon_gray.svg`, `storyboard_mep_giay.svg`, `ui_hud.svg`, `dau_truong_*.svg`, `khoi_*.svg`
- `src/contract/sim.ts`, `content/combat/fighters.json`, `enemies.json`, `moves.json`, `boss_gt.json`, `boss_ds.json`, `boss_xs.json`
- [ĐIỀN: ảnh gameplay nếu có]

`docs/art/02`–`04` lộ một phần cốt truyện và sáu kết. Nếu cần giấu, chỉ gửi mục đợt 1. Trước khi gửi, rà để không kèm khóa, `.env`, bản thu thật, tên người dùng Git hay đường dẫn máy cá nhân.

## Khi nhận lại

1. Đối chiếu ID và kích thước với manifest, chạy `node docs/art/gen/check.mjs`. `build.mjs` sẽ **ghi đè** `assets/`, nên đừng chạy lại sau khi đã chép tranh thật vào.
2. Xem ở kích thước gốc và thang xám, rồi đặt vào build.
3. Ghi công cụ, ngày, quyền sử dụng, trạng thái chờ duyệt. Hỏng thì giữ placeholder.
