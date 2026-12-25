# HUS: PARADOX

Game hành động 2D trên trình duyệt, tiếng Việt: truyện sáu tuyến, khu rộng, ba trùm môn học và một trùm cuối gộp cả ba và đối kháng 2v2.

> **Truyện hư cấu.** Bối cảnh đặt ở năm 2067. Nhân vật, sự kiện và lời thoại đều được sáng tác. Dự án được **CLB Toán Tin HAMIC**, thuộc Trường Đại học Khoa học Tự nhiên, ĐHQGHN, bảo trợ. Tên trường và tên câu lạc bộ chỉ dùng làm bối cảnh, không nói thay cho nơi nào. Trường, khoa và Hội Sinh viên không bảo trợ dự án.

## Cài và chạy

Cần Node.js và npm. Bản đang dùng để phát triển là Node.js 26; bản thấp hơn chưa thử.

```bash
npm install
npx vite
```

Mở địa chỉ mà Vite in ra. `?debug=1` bật số đo và nút phát lại trận gần nhất (trong màn Đối kháng). `?gfx=off` mở lại hình vẽ tạm cũ để so; hình mới bật mặc định.

Bản phát hành: `npm run build`, rồi `npm run preview` để xem thử.

Lần đầu mở, game hỏi bố cục phím và mời chơi hướng dẫn. Menu có năm mục: Cốt truyện, Đối kháng, Cài đặt, Hướng dẫn, Giới thiệu.

Phông Be Vietnam Pro (OFL 1.1) đi kèm game. Giấy phép phát hành của mã và hình **chưa quyết**.

## Kiểm

| Lệnh | Kiểm gì |
|---|---|
| `npm run typecheck` | Kiểu TypeScript |
| `npm run test` | Test đơn vị, mô phỏng và truyện |
| `npm run check:strings` | Chuỗi hiển thị: thiếu, trùng, quá dài, viết cứng trong mã |
| `npm run check:content` | Nội dung và đường đi của truyện |
| `npm run check:zones` | Khu rộng |
| `npm run check:assets` | Hình |
| `npx tsx tools/trace-routes.ts` | Chơi thử sáu tuyến bằng máy |
| `npm run test:e2e` | Trình duyệt thật (lần đầu cần `npx playwright install chromium`) |

`npm run check` chạy năm lệnh kiểu, chuỗi, nội dung, khu và test liền nhau.

## Tài liệu

- `docs/CONTRACT.md`: quy ước giữa các phần của mã.
- `docs/STORY_BIBLE.md`: luật của truyện. **Lộ toàn bộ cốt truyện.**
- `docs/handoff/README.md`: các gói bàn giao.
- `AGENTS.md`: luật cho phần hình.
