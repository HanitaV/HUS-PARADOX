# tools/trailer

Dựng trailer 1080p60 từ chính game: renderer, sim, nhạc và tiếng của game. Không ảnh AI, không dịch vụ trả tiền, không quay màn hình.

| Lệnh | Việc |
|---|---|
| `npx tsx tools/trailer/run.ts --sheet` | Ba khung mỗi cảnh, ra `sheet.png` để duyệt trước |
| `npx tsx tools/trailer/run.ts` | Dựng đủ, ra `node_modules/.trailer/hus_paradox_trailer.mp4` |
| `npx tsx tools/trailer/run.ts --only 14` | Chỉ quay lại cảnh 14, ghép với các cảnh đã có |
| `npx tsx tools/trailer/scout.ts <phòng> an,quang [linh,son]` | Cho bot chơi, in tick có nhiều đòn, tuyệt kỹ, đổi pha |

Cần `ffmpeg` trong PATH và Chromium của Playwright.

- **Sửa kịch bản:** chỉ sửa `shots.ts` (cảnh, thời lượng, lời, tiếng, nhạc). Lời thoại lấy theo khóa trong `locales/vi`.
- **Đổi hình hoặc số liệu đòn:** chạy lại đủ, trailer tự có hình mới. Đổi số liệu đòn thì trận diễn khác đi, nên dùng `scout.ts` tìm lại `from`.
- **Phóng hình** chỉ theo 4 lần (toàn cảnh) hoặc 8 lần (`close`), để điểm ảnh luôn vuông.
- **Không tiết lộ** ai gửi tin 00:03 và vì sao Hà đi. Không vẽ Hà.
